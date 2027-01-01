"""Đọc giấy tờ bằng VNPT SmartReader, rồi lấy đúng những trường K-Nối cần.

SmartReader trả chữ và bảng (addFile, rồi ocr/scan hoặc ocr/scan-table), không biết đâu là "phần BHYT trả".
Phần hiểu giấy nằm ở đây: ba loại giấy, mỗi loại vài trường, kèm các phép kiểm mà con số tự nói ra được
(tổng có cộng khớp không, giấy còn hạn tới ngày hẹn không, tên người bệnh có trên giấy không).

Máy chỉ đọc và chỉ ra chỗ đáng ngờ. Nhân viên đối chiếu bản gốc rồi số mới vào hồ sơ. Không kết luận giấy thật giả.
Không lưu ảnh, không lưu chữ đọc được; chỉ trả về các trường dưới đây, không trả nguyên văn giấy.
"""

from __future__ import annotations

import os
import re
import time
import unicodedata
import uuid
from dataclasses import dataclass, field
from datetime import date
from html.parser import HTMLParser
from typing import Callable, Iterator, Mapping

from .text import strip_accents
from .vnpt import REVIEW_BELOW, ServiceError, post

URL = "https://api.idg.vnpt.vn"
NAMES = ("TOKEN_ID", "TOKEN_KEY", "ACCESS_TOKEN")
SUCCESS = "IDG-00000000"
SCAN, TABLE = "/rpa-service/aidigdoc/v1/ocr/scan", "/rpa-service/aidigdoc/v1/ocr/scan-table"


class Busy(ServiceError):
    """VNPT báo hết lượt. Trả lời này cũng mang mã 401 như sai khóa, nên phải tách ra để không đi sửa khóa nhầm."""


@dataclass(frozen=True)
class Keys:
    token_id: str
    token_key: str
    access_token: str
    url: str = URL

    @classmethod
    def from_env(cls, env: Mapping[str, str] | None = None) -> "Keys | None":
        env = os.environ if env is None else env
        if missing(env):
            return None
        token_id, token_key, access = (env[f"KNOI_SMARTREADER_{n}"].strip() for n in NAMES)
        url = (env.get("KNOI_SMARTREADER_URL", "").strip() or URL).rstrip("/")
        if not url.startswith("https://"):
            raise ServiceError("KNOI_SMARTREADER_URL phải dùng https, vì giấy tờ của người bệnh đi qua đây")
        return cls(token_id, token_key, re.sub(r"^bearer\s+", "", access, flags=re.IGNORECASE), url)

    @property
    def headers(self) -> dict[str, str]:
        return {
            "Authorization": f"Bearer {self.access_token}",
            "Token-id": self.token_id,
            "Token-key": self.token_key,
            "mac-address": "KNOI-WEB-API",
        }


def missing(env: Mapping[str, str] | None = None) -> list[str]:
    """Tên các biến còn trống. Chỉ trả tên, không bao giờ trả giá trị."""
    env = os.environ if env is None else env
    return [f"KNOI_SMARTREADER_{n}" for n in NAMES if not env.get(f"KNOI_SMARTREADER_{n}", "").strip()]


# ---- chữ và bảng VNPT trả về ----


@dataclass(frozen=True)
class Line:
    text: str
    confidence: float | None

    @property
    def plain(self) -> str:
        """Bỏ dấu, chữ thường, giữ nguyên độ dài để vị trí khớp với text."""
        return strip_accents(self.text)


@dataclass
class Page:
    lines: list[Line] = field(default_factory=list)
    tables: list[list[list[Line]]] = field(default_factory=list)  # bảng > hàng > ô
    notes: list[str] = field(default_factory=list)  # VNPT nhắc về ảnh: nghiêng, mất góc...


class _Rows(HTMLParser):
    """Bảng dạng HTML của SmartReader thành hàng và ô. Ô gộp cột thì chèn ô trống để cột bên dưới vẫn thẳng hàng."""

    def __init__(self) -> None:
        super().__init__()
        self.rows: list[list[str | None]] = []
        self.span, self.open = 1, False

    def handle_starttag(self, tag, attrs):
        if tag == "tr":
            self.rows.append([])
        elif tag in ("td", "th"):
            if not self.rows:
                self.rows.append([])
            self.rows[-1].append("")
            span = dict(attrs).get("colspan") or "1"
            self.span, self.open = int(span) if span.isdigit() else 1, True
        elif tag == "br" and self.open:
            self.rows[-1][-1] += " "

    def handle_endtag(self, tag):
        if tag in ("td", "th") and self.open:
            self.rows[-1] += [None] * (min(self.span, 30) - 1)
            self.open = False

    def handle_data(self, data):
        if self.open:
            self.rows[-1][-1] += data


def _clean(text: object) -> str:
    return re.sub(r"\s+", " ", unicodedata.normalize("NFC", str(text or ""))).strip()


def _score(item: dict) -> float | None:
    value = item.get("confidence_score")
    return float(value) if isinstance(value, (int, float)) and not isinstance(value, bool) else None


def _walk(node: object) -> Iterator[dict]:
    if isinstance(node, dict):
        yield node
        for value in node.values():
            if isinstance(value, (dict, list)):
                yield from _walk(value)
    elif isinstance(node, list):
        for value in node:
            yield from _walk(value)


def _lines(part: object) -> list[Line]:
    """Cả hai kiểu: details=true trả từng ô có độ chắc, details=false trả danh sách chữ."""
    found = [Line(_clean(x["text"]), _score(x)) for x in _walk(part) if isinstance(x.get("text"), str) and x.get("type") != "Table"]
    if not found:
        stack = list(part) if isinstance(part, list) else []
        while stack:
            x = stack.pop(0)
            if isinstance(x, list):
                stack = x + stack
            elif isinstance(x, str):
                found.append(Line(_clean(x), None))
    return [x for x in found if x.text]


@dataclass(frozen=True)
class _Box:
    line: Line
    page: int
    left: float
    top: float
    right: float
    bottom: float

    @property
    def x(self) -> float:
        return (self.left + self.right) / 2

    @property
    def y(self) -> float:
        return (self.top + self.bottom) / 2


def _boxes(part: object) -> list[_Box]:
    found = []
    for x in _walk(part):
        where = x.get("bboxes")
        if not isinstance(x.get("text"), str) or not _clean(x["text"]) or not isinstance(where, dict) or len(where) != 1:
            continue
        ((number, box),) = where.items()
        if str(number).isdigit() and isinstance(box, list) and len(box) == 4 and all(isinstance(v, (int, float)) for v in box):
            found.append(_Box(Line(_clean(x["text"]), _score(x)), int(number), *map(float, box)))
    return found


def _tilt(boxes: list[_Box], high: float) -> float:
    """Dòng chữ dốc bao nhiêu (y tăng theo x). Chọn độ dốc làm nhiều cụm chữ nằm thẳng hàng nhất, ưu tiên cụm đứng gần nhau."""
    pairs = [(abs(b.x - a.x), (b.y - a.y) * (1 if b.x > a.x else -1)) for i, a in enumerate(boxes) for b in boxes[i + 1 :] if (b.left > a.right or a.left > b.right) and abs(b.y - a.y) < 0.15]
    best, most = 0.0, -1.0
    for step in range(-80, 81):
        slope = step / 400
        score = sum(max(0.0, 1 - abs(dy - slope * dx) / (0.4 * high)) / (0.15 + dx) for dx, dy in pairs) * (1 - abs(slope) * 0.5)
        if score > most:
            best, most = slope, score
    return best


def _rows_of(boxes: list[_Box]) -> list[list[_Box]]:
    """Xếp cụm chữ thành dòng theo tọa độ. Ảnh nghiêng vài độ thì cách ghép dòng của VNPT lẫn hai dòng kề nhau."""
    rows: list[list[_Box]] = []
    for number in sorted({b.page for b in boxes}):
        part = [b for b in boxes if b.page == number]
        high = sorted(b.bottom - b.top for b in part)[len(part) // 4]  # cụm dài bị nghiêng có khung cao hơn chữ thật
        slope = _tilt(part, high)
        level = lambda b: b.y - slope * b.x  # noqa: E731
        fresh: list[list[_Box]] = []
        for b in sorted(part, key=level):
            last = fresh[-1] if fresh else []
            if last and level(b) - sum(map(level, last)) / len(last) < 0.55 * high:
                last.append(b)
            else:
                fresh.append([b])
        rows += [sorted(r, key=lambda b: b.left) for r in fresh]
    return rows


def _grid(rows: list[list[_Box]]) -> list[list[Line]]:
    """Bảng kê: lấy dòng có chữ "Thành tiền" làm đầu cột, xếp các dòng dưới vào cột gần nhất."""
    start = next((i for i, r in enumerate(rows) if any("thanh tien" in b.line.plain for b in r)), None)
    if start is None or len(rows[start]) < 4:
        return []
    head, table = rows[start], [[b.line for b in rows[start]]]
    for row in rows[start + 1 :]:
        cells = [[] for _ in head]
        for b in row:
            cells[min(range(len(head)), key=lambda c: abs(head[c].x - b.x))].append(b.line)
        table.append([row_text(c) if c else Line("", None) for c in cells])
    return table


def parse(answer: dict) -> Page:
    page = Page(notes=[_clean(x) for x in answer.get("warning_messages") or [] if x])
    boxes = _boxes(answer.get("phrases"))
    if len(boxes) >= 4:
        rows = _rows_of(boxes)
        page.lines = [row_text([b.line for b in r]) for r in rows]
        page.tables = [t for t in [_grid(rows)] if t]
        return page
    page.lines = _lines(answer.get("lines")) or _lines(answer.get("phrases"))
    for item in _walk(answer.get("paragraphs")):
        if item.get("type") != "Table" or not isinstance(item.get("html"), str):
            continue
        reader = _Rows()
        reader.feed(item["html"])
        scores = iter([_score(c) for c in item.get("cells") or [] if isinstance(c, dict)])
        rows = [[Line("", None) if c is None else Line(_clean(c), next(scores, None)) for c in row] for row in reader.rows]
        page.tables.append([row for row in rows if row])
    return page


# ---- lấy trường ----


@dataclass(frozen=True)
class Found:
    """value: tiền là số nguyên, ngày là dd/mm/yyyy, còn lại là chữ. guess: máy suy ra chứ giấy không ghi thẳng."""

    name: str
    value: str | int | None
    confidence: float | None = None
    guess: bool = False

    @property
    def review(self) -> bool:
        return self.value in (None, "") or self.guess or self.confidence is None or self.confidence < REVIEW_BELOW


@dataclass(frozen=True)
class Check:
    """ok: True đạt, False lệch, None thiếu số nên chưa kiểm được."""

    name: str
    ok: bool | None
    fields: tuple[str, ...] = ()
    off: int = 0  # lệch bao nhiêu đồng


MONEY = re.compile(r"(?<![\d.,/])(?:\d{1,3}(?:[.,]\s?\d{3})+(?:[.,]\d{1,2})?|\d{4,}|0)(?![\d/])")
DATE = r"(?:ngay\s*)?(\d{1,2})\s*(?:/|-|\.|thang)\s*(\d{1,2})\s*(?:/|-|\.|nam)\s*(20\d{2})"


def money(text: str) -> int | None:
    m = MONEY.search(text)
    if not m:
        return None
    digits = re.sub(r"\s", "", m[0])
    digits = re.sub(r"[.,]\d{1,2}$", "", digits)
    return int(re.sub(r"\D", "", digits))


def as_date(day: str, month: str, year: str) -> date | None:
    try:
        return date(int(year), int(month), int(day))
    except ValueError:
        return None


def show(d: date) -> str:
    return d.strftime("%d/%m/%Y")


def row_text(row: list[Line]) -> Line:
    cells = [c for c in row if c.text]
    known = [c.confidence for c in cells if c.confidence is not None]
    return Line(" ".join(c.text for c in cells), min(known) if known else None)


def everything(page: Page) -> list[Line]:
    return page.lines + [row_text(r) for t in page.tables for r in t if any(c.text for c in r)]


def amount(page: Page, name: str, label: str, skip: str = "") -> Found:
    """Số tiền đứng sau nhãn, cùng dòng hoặc ngay dòng dưới. Các dòng tổng nằm cuối giấy nên lấy lần gặp sau cùng."""
    best = Found(name, None)
    lines = everything(page)
    for i, line in enumerate(lines):
        for m in re.finditer(label, line.plain):
            if skip and re.search(skip, line.plain):
                continue
            after = line.text[m.end() :]
            value, score = money(after), line.confidence
            if value is None and i + 1 < len(lines) and re.fullmatch(r"[\s:.…-]*" + MONEY.pattern + r"\s*(?:dong|vnd|d)?[\s.]*", lines[i + 1].plain):
                value = money(lines[i + 1].text)
                scores = [s for s in (line.confidence, lines[i + 1].confidence) if s is not None]
                score = min(scores) if scores else None
            if value is not None:
                best = Found(name, value, score)
    return best


STOP = r"(?:\s{2,}|dan toc|ngay sinh|nam sinh|gioi tinh|tuoi\b|so cccd|so cmnd|so dinh danh|ma ho|ngay cap|ma so|ma nguoi benh|so dien thoai|dien thoai|so the|dia chi|noi thuong tru|noi cu tru|$)"


LETTERS = re.compile(r"[^\W\d_]+(?:[ '’-][^\W\d_]+)*")
PEOPLES = r"(?:kinh|hoa|khmer|kho me|cham|tay|thai|muong|nung|dao|hmong|mong|e ?de|ba ?na|gia ?rai|co ?ho|xtieng|s?tieng|mnong|cho ?ro|ra ?glai)"


def head_of_house(lines: list[Line], said: Found) -> Found:
    """Tên chủ hộ nằm ở dòng đầu giấy và ở danh sách thành viên. Chỉ coi là chắc khi hai chỗ giống nhau."""
    listed = None
    for line in lines:
        m = re.search(r"^\W*\d{0,2}\W*(?P<v>\D+?)\s+(?:" + PEOPLES + r"\s+)?chu ho\b", line.plain)
        if m and len(m["v"].split()) >= 2 and "ho va ten" not in m["v"]:
            listed = Found("ho_ten", line.text[m.start("v") : m.end("v")].strip(" .:;,"), line.confidence)
            break
    if said.value is None:
        return Found("ho_ten", listed.value, listed.confidence, guess=True) if listed else said
    m = LETTERS.match(str(said.value))
    clean = m[0] if m else str(said.value)
    if listed and strip_accents(listed.value) == strip_accents(clean):
        return Found("ho_ten", listed.value, said.confidence, guess=listed.value != clean)
    odd = any(w[1:] != w[1:].lower() and w != w.upper() for w in clean.split())  # "MaiI": nét kẻ bị đọc thành chữ
    if odd and listed:
        return Found("ho_ten", listed.value, listed.confidence, guess=True)
    return Found("ho_ten", clean, said.confidence, guess=odd or clean != said.value or listed is not None)


def words_after(lines: list[Line], name: str, label: str) -> Found:
    """Chữ đứng sau nhãn, dừng khi gặp nhãn kế tiếp trên cùng dòng."""
    for i, line in enumerate(lines):
        m = re.search(rf"(?:{label})" + r"\s*[:.]?\s*(?P<v>.*?)\s*" + STOP, line.plain)
        if not m:
            continue
        value, score = line.text[m.start("v") : m.end("v")].strip(" .:;,…-"), line.confidence
        if not value and i + 1 < len(lines) and ":" not in lines[i + 1].text:
            value, score = lines[i + 1].text.strip(" .:;,…-"), lines[i + 1].confidence
        if value:
            return Found(name, value, score)
    return Found(name, None)


def valid_until(lines: list[Line]) -> Found:
    """Ngày hết hạn. Giấy chỉ ghi năm, hoặc ghi thời hạn mấy năm, thì suy ra và để người xem lại."""
    for line in lines:
        if not re.search(r"hieu luc|gia tri|thoi han|het han", line.plain):
            continue
        m = re.search(r"(?:den|toi|het)\s*(?:het\s*)?" + DATE, line.plain) or re.search(r"het han\D{0,12}" + DATE, line.plain)
        if m and (d := as_date(*m.groups()[-3:])):
            return Found("hieu_luc_den", show(d), line.confidence)
    signed = None
    for line in lines:
        m = re.search(DATE, line.plain)
        if m and not re.search(r"nghi dinh|thong tu|can cu|quyet dinh so|sinh", line.plain):
            signed = as_date(*m.groups()) or signed
    for line in lines:
        m = re.search(r"(?:hieu luc|gia tri|thoi han)\D{0,30}0?(\d)\s*(?:\(\w+\)\s*)?nam\b", line.plain)
        if m and signed:
            years = int(m[1])
            day = min(signed.day, 28) if signed.month == 2 else signed.day
            return Found("hieu_luc_den", show(date(signed.year + years, signed.month, day)), line.confidence, guess=True)
    return Found("hieu_luc_den", None)


TICK = r"(?:\[\s*[xv]\s*\]|\bx\b|☒|☑|✓|✔|✗|✘)"
KIND = r"ho (can )?ngheo"


def household(page: Page) -> tuple[Found, Found]:
    """Loại hộ, và ngày hết hạn suy từ năm xếp loại.

    Mẫu của xã in sẵn tiêu đề "hộ nghèo, hộ cận nghèo" cho mọi nhà, nên không được lấy theo tiêu đề:
    phải có dấu X ở một trong hai ô, hoặc câu nói thẳng hộ này thuộc diện nào.
    """
    hits: list[tuple[int, int, str, float | None]] = []  # năm, mức tin cậy của luật, loại, độ chắc

    def add(year: int, rank: int, near: str | None, score: float | None) -> None:
        hits.append((year, rank, "Hộ cận nghèo" if near else "Hộ nghèo", score))

    for table in page.tables:
        year = 0
        for r, row in enumerate(table):
            for c, cell in enumerate(row):
                if m := re.search(r"\bnam (20\d{2})\b", cell.plain):
                    year = int(m[1])
                if not re.fullmatch(r"\W*(?:la )?" + KIND + r"\W*", cell.plain):
                    continue
                near = re.search(KIND, cell.plain)[1]
                beside = [row[c + 1]] if c + 1 < len(row) else []
                below = [t[c] for t in table[r + 1 : r + 2] if c < len(t)]
                for other in beside + below:
                    if re.fullmatch(r"\W*(?:" + TICK + r")\W*", other.plain):
                        add(year, 3, near, min((s for s in (cell.confidence, other.confidence) if s is not None), default=None))
    year = 0
    for line in everything(page):
        if m := re.search(r"\bnam (20\d{2})\b", line.plain):
            year = int(m[1])
        kinds = {m[1] for m in re.finditer(KIND, line.plain)}
        for m in re.finditer(TICK + r"\s*" + KIND, line.plain):
            add(year, 2, m[1], line.confidence)
        for m in re.finditer(KIND + r"\s*[:|]?\s*" + TICK, line.plain):
            add(year, 2, m[1], line.confidence)
        if len(kinds) == 1 and re.search(r"(?:thuoc|dien|xep loai|phan loai|cong nhan|xac nhan|la)\b[^.]{0,40}" + KIND, line.plain):
            add(year, 1, kinds.pop(), line.confidence)
    if not hits:
        return Found("loai_ho", None), Found("hieu_luc_den", None)
    top = max((y, k) for y, k, _, _ in hits)
    chosen = [h for h in hits if (h[0], h[1]) == top]
    if len({h[2] for h in chosen}) > 1:
        return Found("loai_ho", None), Found("hieu_luc_den", None)  # hai ô cùng có dấu: để người xem
    year, _, kind, score = chosen[0]
    until = Found("hieu_luc_den", f"31/12/{year}", score, guess=True) if year else Found("hieu_luc_den", None)
    return Found("loai_ho", kind, score), until


def name_on_paper(page: Page, name: str) -> Check:
    """Tên trong hồ sơ có trên giấy không. Giấy hộ nghèo ghi tên chủ hộ, người bệnh thường nằm ở danh sách thành viên."""
    wanted = strip_accents(_clean(name))
    if not wanted:
        return Check("ten", None)
    if any(re.search(rf"(?<!\w){re.escape(wanted)}(?!\w)", x.plain) for x in everything(page)):
        return Check("ten", True)
    # Dòng ghi tên quá mờ thì nói là chưa đọc được, không nói là tên khác.
    lines = everything(page)
    blurred = any(x.confidence is not None and x.confidence < REVIEW_BELOW for x in lines)
    clear = any(re.search(r"ho (?:va )?ten (?:nguoi benh|benh nhan)|ong/ba", x.plain) and (x.confidence or 0) >= REVIEW_BELOW for x in lines)
    return Check("ten", None if blurred and not clear else False)


def in_date(until: Found, on: date | None) -> Check:
    m = re.fullmatch(r"(\d{2})/(\d{2})/(\d{4})", str(until.value or ""))
    return Check("con_han", (as_date(*m.groups()) >= on) if m and on else None, ("hieu_luc_den",))


def adds_up(name: str, whole: Found, parts: list[Found], optional: tuple[str, ...] = ()) -> Check:
    used = tuple(f.name for f in [whole, *parts])
    if whole.value is None or any(p.value is None and p.name not in optional for p in parts):
        return Check(name, None, used)
    off = int(whole.value) - sum(int(p.value or 0) for p in parts)
    return Check(name, abs(off) <= 2, used, off)  # bệnh viện làm tròn từng dòng nên cho lệch 2 đồng


def table_total(page: Page, total: Found) -> Check:
    """Cộng cột Thành tiền, so với tổng ghi trên giấy. Dòng nhóm và dòng tổng không được cộng lẫn với dòng chi tiết."""
    if total.value is None:
        return Check("cong_dong", None, ("tong",))
    sums = []
    for table in page.tables:
        col = next((c for row in table[:4] for c, x in enumerate(row) if "thanh tien" in x.plain), None)
        if col is None:
            continue
        items = groups = 0
        for row in table:
            value = money(row[col].text) if col < len(row) else None
            head = " ".join(c.plain for c in row[:2])
            if value is None or "thanh tien" in row[col].plain or re.search(r"\btong\b", head):
                continue
            counted = any(re.fullmatch(r"\d+(?:[.,]\d+)?", c.text) for c in row[2:col])  # có số lượng thì là dòng chi tiết
            if counted:
                items += value
            else:
                groups += value
        sums.append((items, groups))
    if not sums:
        return Check("cong_dong", None, ("tong",))
    items, groups = (sum(x) for x in zip(*sums))
    off = min((int(total.value) - s for s in (items, groups, items + groups) if s), key=abs, default=None)
    return Check("cong_dong", None if off is None else abs(off) <= 2 * 50, ("tong",), off or 0)


COLUMNS = {"tong": r"thanh tien", "bhyt": r"bhyt|bao hiem", "cung_tra": r"cung (?:chi )?tra", "tu_tra": r"tu tra|phai tra khac"}


def total_row(page: Page) -> dict[str, Found]:
    """Dòng "Tổng cộng" cuối bảng: cùng những con số với phần tóm tắt bên dưới, nên dùng để đối chiếu."""
    found: dict[str, Found] = {}
    for table in page.tables:
        head = next((row for row in table[:4] if any("thanh tien" in x.plain for x in row)), None)
        last = next((row for row in reversed(table) if re.search(r"\btong cong\b", " ".join(x.plain for x in row)) and sum(money(x.text) is not None for x in row) >= 2), None)
        if not head or not last:
            continue
        for name, label in COLUMNS.items():
            col = next((c for c, x in enumerate(head) if re.search(label, x.plain)), None)
            if col is not None and col < len(last) and (value := money(last[col].text)) is not None:
                found[name] = Found(name, value, last[col].confidence)
    return found


def cross(said: Found, table: Found | None) -> Found:
    """Hai chỗ trên cùng tờ giấy ghi một số. Giống nhau thì chắc hơn; khác nhau thì giữ số ở phần tóm tắt và nhờ người xem."""
    if table is None or table.value is None:
        return said
    if said.value is None:
        return table
    if said.value == table.value:
        return Found(said.name, said.value, max((c for c in (said.confidence, table.confidence) if c is not None), default=None))
    return Found(said.name, said.value, said.confidence, guess=True)


@dataclass
class Paper:
    kind: str
    fields: list[Found]
    checks: list[Check]
    notes: list[str]
    seconds: float = 0.0

    @property
    def to_review(self) -> list[str]:
        """Trường nhân viên phải xem bản gốc: đọc không chắc, suy ra, hoặc dính tới phép kiểm bị lệch."""
        off = {name for c in self.checks if c.ok is False for name in c.fields}
        return [f.name for f in self.fields if f.review or f.name in off]


def read_bill(page: Page, name: str = "", on: date | None = None) -> Paper:
    total = amount(page, "tong", r"tong chi phi|tong cong chi phi|tong so tien")
    if total.value is None:
        total = amount(page, "tong", r"tong cong")
    insurer = amount(page, "bhyt", r"(?:quy )?(?:bhyt|bao hiem y te)(?: thanh toan| chi tra| tra)", skip=r"cung (?:chi )?tra")
    patient = amount(page, "nguoi_benh", r"nguoi benh (?:phai )?(?:tra|thanh toan)", skip=r"cung (?:chi )?tra|tu tra")
    shared = amount(page, "cung_tra", r"cung (?:chi )?tra(?: trong pham vi(?: quyen loi)?(?: bhyt)?)?")
    own = amount(page, "tu_tra", r"cac khoan phai tra khac|nguoi benh tu tra|tu tra ngoai")
    other = amount(page, "nguon_khac", r"nguon khac")
    row = total_row(page)
    twice = [(f, row[f.name]) for f in (total, insurer, shared, own) if f.value is not None and f.name in row]
    apart = [(f.name, int(f.value) - int(t.value)) for f, t in twice if f.value != t.value]
    shared, own = cross(shared, row.get("cung_tra")), cross(own, row.get("tu_tra"))
    # Một chữ số đọc rớt làm tổng sai hẳn. Số nào làm cả giấy cộng khớp thì đáng tin hơn, nhưng vẫn nhờ người xem.
    table, extra = row.get("tong"), int(other.value or 0)
    both = None if shared.value is None or own.value is None else shared.value + own.value
    insurer = cross(insurer, row.get("bhyt"))
    if table and table.value != total.value and insurer.value is not None and table.value == insurer.value + (both if both is not None else patient.value or 0) + extra:
        total = Found("tong", table.value, table.confidence, guess=True)
    total = cross(total, table)
    if both is not None and patient.value != both and (patient.value is None or (None not in (total.value, insurer.value) and total.value - insurer.value - extra == both)):
        patient = Found("nguoi_benh", both, None, guess=True)
    checks = [
        adds_up("cong_tong", total, [insurer, patient, other], optional=("nguon_khac",)),
        adds_up("cong_benh", patient, [shared, own]),
        table_total(page, total),
        Check("hai_cho", not apart if twice else None, tuple(n for n, _ in apart), apart[0][1] if apart else 0),
        name_on_paper(page, name),
    ]
    return Paper("bang_ke", [total, insurer, patient, shared, own], checks, page.notes)


def read_household(page: Page, name: str = "", on: date | None = None) -> Paper:
    lines = everything(page)
    kind, by_year = household(page)
    until = valid_until(lines)
    if until.value is None:
        until = by_year
    head = words_after(lines, "ho_ten", r"ho gia dinh (?:ong/ba|ong \(ba\)|ong|ba)|ho (?:va )?ten chu ho|chu ho(?=\s*:)")
    head = head_of_house(lines, head)
    return Paper("giay_ho", [head, kind, until], [name_on_paper(page, name), in_date(until, on)], page.notes)


def read_kitchen(page: Page, name: str = "", on: date | None = None) -> Paper:
    lines = everything(page)
    place = words_after(lines, "co_so", r"^(?:\W*ten )?\W*co so(?: kinh doanh| san xuat)?(?=\s*:)")
    where = words_after(lines, "dia_chi", r"dia chi(?: san xuat| kinh doanh| co so)?(?=\s*:)")
    until = valid_until(lines)
    return Paper("atp", [place, where, until], [name_on_paper(page, name), in_date(until, on)], page.notes)


KINDS: dict[str, tuple[str, Callable[..., Paper]]] = {
    "bang_ke": (TABLE, read_bill),
    "giay_ho": (TABLE, read_household),
    "atp": (SCAN, read_kitchen),
}


class SmartReader:
    def __init__(self, keys: Keys, client=None, retries: int = 1, pause: float = 0.5) -> None:
        import httpx

        self.keys, self.retries, self.pause = keys, retries, pause
        self.client = client or httpx.Client(timeout=httpx.Timeout(50.0, connect=8.0))

    def read(self, kind: str, photo: bytes, name: str = "", on: date | None = None) -> Paper:
        start = time.monotonic()
        path, rule = KINDS[kind]
        paper = rule(parse(self.scan(path, photo)), name, on)
        paper.seconds = round(time.monotonic() - start, 1)
        return paper

    def scan(self, path: str, photo: bytes) -> dict:
        png = photo.startswith(b"\x89PNG")
        name, mime = ("giay.png", "image/png") if png else ("giay.jpg", "image/jpeg")
        sent = self._call(
            "gửi ảnh",
            "/file-service/v1/addFile",
            files={"file": (name, photo, mime)},
            data={"title": "K-Noi", "description": "K-Noi"},
        )
        if not sent.get("hash"):
            raise ServiceError("VNPT SmartReader không nhận ảnh")
        return self._call(
            "đọc chữ",
            path,
            json={
                "file_hash": sent["hash"],
                "file_type": sent.get("fileType") or ("png" if png else "jpg"),
                "token": uuid.uuid4().hex,
                "client_session": f"WEB_KNOI_1_Device_1.0_{uuid.uuid4().hex[:12]}_{int(time.time() * 1000)}",
                "details": True,
            },
        )

    def _call(self, step: str, path: str, **kwargs) -> dict:
        answer = post(self.client, self.keys.url + path, self.retries, self.pause, headers=self.keys.headers, **kwargs)
        try:
            body = answer.json()
        except ValueError:
            body = None
        if not isinstance(body, dict):
            raise ServiceError(f"VNPT SmartReader không trả về JSON ở bước {step}, mã {answer.status_code}")
        code = str(body.get("message") or "")
        if answer.status_code >= 400 or code not in ("", SUCCESS) or not isinstance(body.get("object"), dict):
            errors = body.get("errors") or body.get("error") or body.get("status") or ""
            detail = "; ".join(map(str, errors)) if isinstance(errors, list) else str(errors)
            if re.search(r"limit exceed|quota", detail, re.IGNORECASE):
                raise Busy("VNPT SmartReader báo đã hết lượt đọc trong hạn mức của gói")
            hint = ". Kiểm lại ba khóa KNOI_SMARTREADER_* và hạn gói cước" if answer.status_code in (401, 403, 404) else ""
            raise ServiceError(f"VNPT SmartReader báo lỗi ở bước {step}, {answer.status_code} {code} {detail[:200]}{hint}".strip())
        return body["object"]
