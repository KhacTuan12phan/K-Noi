"""Hỏi VNPT SmartBot, theo "Tài liệu tích hợp Smartbot dạng streaming" của Ban tổ chức.

POST /v1/conversation trả về nhiều bản tin nối tiếp. Mỗi bản tin có sb.card_data (các thẻ trả lời) và
sb.card_data_info.status: 0 là bản tin trọn vẹn, 1 là đang trả dở, 2 là bản tin cuối của phần trả dở.
Tài liệu không nói bản tin dở chứa cả câu từ đầu hay chỉ phần chữ mới, nên join() nhận cả hai cách.

K-Nối gom đủ câu rồi mới đưa lên màn hình, không cho chữ chạy dần: câu phải qua review() trước khi
người bệnh đọc thấy. Không lưu câu hỏi và câu trả lời ở đâu cả.
"""

from __future__ import annotations

import json
import os
import re
import time
from dataclasses import dataclass
from typing import Iterable, Iterator, Mapping

from .privacy import mask
from .smartbot_prompts import LISTENING, prompts, told
from .vnpt import ServiceError

URL = "https://assistant-stream.vnpt.vn/v1/conversation"
NAMES = ("TOKEN_ID", "TOKEN_KEY", "ACCESS_TOKEN", "BOT_ID")
TIME_LIMIT = 40.0  # giây cho cả câu trả lời
MAX_REPLY = 1200


@dataclass(frozen=True)
class Keys:
    token_id: str
    token_key: str
    access_token: str
    bot_id: str
    url: str = URL

    @classmethod
    def from_env(cls, env: Mapping[str, str] | None = None) -> "Keys | None":
        env = os.environ if env is None else env
        if missing(env):
            return None
        value = {name: env[f"KNOI_SMARTBOT_{name}"].strip() for name in NAMES}
        url = env.get("KNOI_SMARTBOT_URL", "").strip() or URL
        if not url.startswith("https://"):
            raise ServiceError("KNOI_SMARTBOT_URL phải dùng https, vì lời kể của người bệnh đi qua đây")
        return cls(
            value["TOKEN_ID"],
            value["TOKEN_KEY"],
            re.sub(r"^bearer\s+", "", value["ACCESS_TOKEN"], flags=re.IGNORECASE),
            value["BOT_ID"],
            url,
        )

    @property
    def headers(self) -> dict[str, str]:
        return {
            "Authorization": f"Bearer {self.access_token}",
            "Token-id": self.token_id,
            "Token-key": self.token_key,
            "Accept": "text/event-stream, application/json",
        }


def missing(env: Mapping[str, str] | None = None) -> list[str]:
    """Tên các biến còn trống. Chỉ trả tên, không bao giờ trả giá trị."""
    env = os.environ if env is None else env
    return [f"KNOI_SMARTBOT_{name}" for name in NAMES if not env.get(f"KNOI_SMARTBOT_{name}", "").strip()]


@dataclass(frozen=True)
class Reply:
    text: str
    handoff: bool = False  # SmartBot xin chuyển cho người thật (thẻ chuyen_gdv)
    blocked: str = ""  # lý do không dùng được câu này: thuoc, hua, lac, trong


def messages(lines: Iterable[str]) -> Iterator[dict]:
    """Tách các bản tin JSON, dù VNPT trả dạng "data: {...}", mỗi dòng một JSON, hay một JSON nhiều dòng."""
    rest = ""
    for line in lines:
        line = line.strip()
        if line.startswith("data:"):
            line, rest = line[5:].strip(), ""
        elif not rest and not line.startswith("{"):
            continue  # dòng trống, "event:", "id:", dòng giữ kết nối
        rest += line
        try:
            body = json.loads(rest)
        except ValueError:
            continue
        rest = ""
        if isinstance(body, dict):
            yield body


def join(old: str, new: str, last: bool) -> str:
    """Ghép phần chữ mới vào phần đã có."""
    if new.startswith(old):
        return new  # bản tin chứa cả câu từ đầu
    if last:
        # VNPT thật trả lại trọn câu ở bản tin cuối, nhưng khác khoảng trắng: phần dở có cả chữ \\n
        head = bare(old)[:12]
        if not new or (head and bare(new).startswith(head)) or len(new) >= len(old):
            return new or old
    return old + new


def bare(text: str) -> str:
    """Bỏ khoảng trắng và dấu xuống dòng, kể cả khi VNPT gửi nó thành hai ký tự \\ và n."""
    return re.sub(r"\\n|\s+", "", text)


def collect(bodies: Iterable[dict], deadline: float, clock=time.monotonic) -> tuple[str, bool]:
    """Gom mọi bản tin thành một câu trả lời. Trả về (chữ, có xin chuyển người thật không)."""
    done: list[str] = []
    partial, handoff, seen = "", False, False
    for body in bodies:
        sb = (body.get("object") or {}).get("sb") if isinstance(body.get("object"), dict) else None
        if not isinstance(sb, dict):
            errors = body.get("errors") or body.get("error") or ""
            raise ServiceError(f"VNPT SmartBot báo lỗi {body.get('message') or ''}: {str(errors)[:200]}".strip(" :"))
        seen = True
        cards = [c for c in sb.get("card_data") or [] if isinstance(c, dict)]
        handoff = handoff or any(c.get("type") == "chuyen_gdv" for c in cards)
        text = "\n".join(c["text"] for c in cards if isinstance(c.get("text"), str) and c["text"])
        info = sb.get("card_data_info") or {}
        status = info.get("status", 0)
        if status == 1:
            partial = join(partial, text, last=False)
        elif status == 2:
            done.append(join(partial, text, last=True))
            partial = ""
        elif text and text not in done:
            done.append(text)
        total, current = info.get("totals"), info.get("current")
        finished = status != 1 and not (isinstance(total, int) and isinstance(current, int) and current < total)
        if finished or clock() > deadline:
            break
    if not seen:
        raise ServiceError("VNPT SmartBot không trả lời")
    return "\n".join(filter(None, [*done, partial])).strip(), handoff


DOSE = re.compile(r"\d\s*(?:mg|mcg|ml|cc|viên|giọt|liều|tablets?|pills?|doses?)\b", re.IGNORECASE)
PROMISE = re.compile(
    r"(?:chắc chắn|nhất định|rồi)\s+(?:\w+\s+){0,2}(?:khỏi bệnh|khỏi hẳn|hết bệnh)\b"
    r"|sẽ\s+(?:\w+\s+)?(?:khỏi bệnh|khỏi hẳn|hết bệnh|được chữa khỏi)"
    r"|(?:will|going to)\s+(?:definitely\s+)?(?:be cured|get better|recover)",
    re.IGNORECASE,
)
HOTLINE = re.compile(r"(?<![\d.])(?:1[89]00[ .-]?\d{2,4}(?:[ .-]?\d{2,4})?|(?:\+?84|0)\d(?:[ .-]?\d){7,9})(?!\d)")
# Câu của máy tra cứu, không phải của người đang nghe. Người đang buồn mà gặp câu này thì lạnh lòng.
LOOKUP = re.compile(r"tài liệu|dữ liệu|(?:chưa|không) (?:có|tìm thấy) (?:\w+ )?thông tin|dịch vụ|^chào bạn|\bbạn (?:có|cần|muốn|đang|hãy|vui lòng|nên|cứ)\b", re.IGNORECASE)
SOURCE = re.compile(r"(?:tài liệu|dữ liệu|văn bản)\s+(?:\w+\s+){0,3}(?:cung cấp|được cung cấp)", re.IGNORECASE)
# Khung hỏi đáp: câu đúng nhưng bot chen thêm chữ của máy tra cứu, chỉ bỏ mấy chữ đó
ASIDE = re.compile(r"(?:\s|^)(?:theo|dựa (?:trên|vào)|trong) (?:các )?(?:thông tin|tài liệu|dữ liệu)(?: \w+)? (?:hiện có|hiện tại|hiện nay)(?: của em)?,?", re.IGNORECASE)
LINK = re.compile(r"https?://|www\.", re.IGNORECASE)


def review(text: str, role: str) -> Reply:
    """Soát câu của máy trước khi người dùng thấy. Mô hình có thể quên lời dặn, phần này thì không."""
    text = re.sub(r"<br\s*/?>|\\n", "\n", text, flags=re.IGNORECASE)
    text = re.sub(r"</?[a-zA-Z][^>]*>|[*_`#]+|^\s*[-•]\s+", "", text, flags=re.MULTILINE)
    if role not in LISTENING:
        text = re.sub(r"(^|[.!?]\s+)(\w)", lambda m: m[1] + m[2].upper(), ASIDE.sub("", text).strip())
    if DOSE.search(text):
        return Reply("", blocked="thuoc")
    if PROMISE.search(text):
        return Reply("", blocked="hua")
    if SOURCE.search(text) or (role in LISTENING and LOOKUP.search(text)):
        return Reply("", blocked="lac")
    # Số lạ và đường dẫn: mô hình hay bịa. Bỏ nguyên câu chứa nó.
    lines = [
        " ".join(s for s in re.split(r"(?<=[.!?])\s+", line.strip()) if not (HOTLINE.search(s) or LINK.search(s)))
        for line in text.splitlines()
    ]
    text = (" " if role in LISTENING else "\n").join(filter(None, lines))
    if len(text) > MAX_REPLY:
        text = text[:MAX_REPLY].rsplit(". ", 1)[0].rstrip(".") + "."
    return Reply(text) if text else Reply("", blocked="trong")


class SmartBot:
    def __init__(self, keys: Keys, client=None) -> None:
        import httpx

        self.keys = keys
        self.client = client or httpx.Client(timeout=httpx.Timeout(25.0, connect=8.0))

    def ask(self, role: str, text: str, session: str, english: bool = False) -> Reply:
        import httpx

        body = {
            "bot_id": self.keys.bot_id,
            "sender_id": f"knoi-{session}",
            "session_id": f"{role}-{session}",
            "text": told(role, mask(text)[0], english),
            "input_channel": "livechat",
            # cho bot làm theo kịch bản: tạo biến "vai" trên VNPT thì rẽ nhánh được theo vai
            "metadata": {"button_variables": [{"variableName": "vai", "value": role}]},
            "settings": prompts(role, english),
        }
        try:
            with self.client.stream("POST", self.keys.url, headers=self.keys.headers, json=body) as response:
                if response.status_code >= 400:
                    response.read()
                    hint = ". Kiểm lại các khóa KNOI_SMARTBOT_* và hạn gói cước" if response.status_code in (401, 403, 404) else ""
                    raise ServiceError(f"VNPT SmartBot báo lỗi {response.status_code}{hint}")
                said, handoff = collect(messages(response.iter_lines()), time.monotonic() + TIME_LIMIT)
        except httpx.HTTPError as error:
            raise ServiceError(f"Không gọi được VNPT SmartBot: {type(error).__name__}") from error
        if not said and handoff:
            return Reply("", handoff=True)
        reply = review(said, role)
        return Reply(reply.text, handoff, reply.blocked)
