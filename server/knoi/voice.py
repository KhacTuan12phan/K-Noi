"""Nghe và nói bằng VNPT SmartVoice, theo "Tài liệu mô tả API Speech to Text" và "API Text-to-Speech" của Ban tổ chức.

Nghe (Speech to Text): POST /stt-service/v1/grpc/standard, gửi một tệp tiếng, nhận chữ.
Nói (Text to Speech): POST /tts-service/v2/standard, gửi chữ, nhận đường dẫn tệp mp3.

Không giữ tiếng nói, không giữ chữ chép được. Tài liệu VNPT không có tham số "không lưu", nên VNPT giữ bao lâu
là theo quy định của VNPT.

Khóa: mỗi chiều dùng bộ KNOI_SMARTVOICE_STT_* hoặc KNOI_SMARTVOICE_TTS_* nếu có, không thì bộ chung KNOI_SMARTVOICE_*,
không nữa thì bộ KNOI_SMARTBOT_*.
"""

from __future__ import annotations

import hashlib
import hmac
import io
import json
import os
import re
import time
import unicodedata
import uuid
import wave
from collections import OrderedDict
from dataclasses import dataclass
from functools import lru_cache
from typing import Mapping
from urllib.parse import urlsplit

from .models import DATA_DIR
from .vnpt import ServiceError, post

URL = "https://api.idg.vnpt.vn"
NAMES = ("TOKEN_ID", "TOKEN_KEY", "ACCESS_TOKEN")
SUCCESS = "IDG-00000000"

LONGEST = 60.0  # giây cho một lần nói; VNPT khuyên 3 tới 10 giây
MAX_TEXT = 1800
TIME_LIMIT = 20.0
REGIONS = {"nam": "female_south", "trung": "female_central", "bac": "female_north"}
# Chữ viết tắt và số gọi: để nguyên thì máy đọc thành "một trăm mười lăm"
SAY = {"K-Nối": "Ca Nối", "115": "một một năm", "111": "một một một", "24/7": "hai bốn trên bảy", "0đ": "không đồng"}


class Busy(ServiceError):
    """VNPT báo hết phút hoặc hết ký tự của gói. Trả lời này cũng mang mã 401 như sai khóa nên phải tách ra."""


@dataclass(frozen=True)
class Keys:
    token_id: str
    token_key: str
    access_token: str
    source: str = ""  # lấy từ bộ biến nào, để trang trạng thái nói cho người cài biết

    @property
    def headers(self) -> dict[str, str]:
        return {"Authorization": f"Bearer {self.access_token}", "Token-id": self.token_id, "Token-key": self.token_key}


def keys_for(job: str, env: Mapping[str, str] | None = None) -> Keys | None:
    """job: STT hoặc TTS."""
    env = os.environ if env is None else env
    for source in (f"KNOI_SMARTVOICE_{job}", "KNOI_SMARTVOICE", "KNOI_SMARTBOT"):
        found = [env.get(f"{source}_{name}", "").strip() for name in NAMES]
        if all(found):
            return Keys(found[0], found[1], re.sub(r"^bearer\s+", "", found[2], flags=re.IGNORECASE), source)
    return None


def missing() -> list[str]:
    return [f"KNOI_SMARTVOICE_{name}" for name in NAMES]


def explain(step: str, response) -> dict:
    """Lấy phần object của câu trả lời, hoặc báo lỗi bằng lời người cài đọc hiểu."""
    try:
        body = response.json()
    except ValueError:
        body = None
    body = body if isinstance(body, dict) else {}
    made = body.get("object")
    if response.status_code < 400 and str(body.get("message") or SUCCESS) == SUCCESS and isinstance(made, dict):
        return made
    errors = body.get("errors") or body.get("error") or body.get("status") or ""
    detail = "; ".join(map(str, errors)) if isinstance(errors, list) else str(errors)
    if re.search(r"exceed|quota", detail, re.IGNORECASE):
        raise Busy(f"VNPT SmartVoice báo đã hết hạn mức của gói ở bước {step}")
    hint = ". Kiểm lại ba khóa KNOI_SMARTVOICE_* và hạn gói cước" if response.status_code in (401, 403, 404) else ""
    raise ServiceError(f"VNPT SmartVoice báo lỗi ở bước {step}, {response.status_code} {body.get('message') or ''} {detail[:200]}{hint}".strip())


# ---- nghe ----


@dataclass(frozen=True)
class Heard:
    text: str  # rỗng: có tiếng nhưng VNPT không nghe ra chữ nào
    seconds: float  # thời gian chờ VNPT
    length: float | None  # tiếng dài bao nhiêu giây


def sound(data: bytes) -> tuple[str, float | None]:
    """Loại tệp và độ dài. Báo ValueError khi không phải tiếng nói dùng được."""
    if data[:3] == b"ID3" or data[:2] in (b"\xff\xfb", b"\xff\xf3", b"\xff\xf2"):
        return "mp3", None
    try:
        with wave.open(io.BytesIO(data)) as file:
            length = file.getnframes() / file.getframerate()
            if file.getsampwidth() != 2 or file.getnchannels() != 1:
                raise ValueError("Tệp wav phải là 16 bit, một kênh")
    except (wave.Error, EOFError, ZeroDivisionError) as error:
        raise ValueError("Chỉ nhận tệp wav hoặc mp3") from error
    if not 0.3 <= length <= LONGEST:
        raise ValueError(f"Mỗi lần nói từ nửa giây tới {LONGEST:.0f} giây")
    return "wav", length


class Listener:
    def __init__(self, keys: Keys, client=None, retries: int = 1, pause: float = 0.4) -> None:
        import httpx

        self.keys, self.retries, self.pause = keys, retries, pause
        self.client = client or httpx.Client(timeout=httpx.Timeout(40.0, connect=8.0))

    def hear(self, data: bytes) -> Heard:
        kind, length = sound(data)
        start = time.monotonic()
        # Giữ nguyên lời nói: để VNPT tự đổi chữ thành số thì "một mình" ra "1 mình", "ba triệu" ra "3.000.000"
        custom = {"invert_text": "0", **({"convert_format": "mp3"} if kind == "mp3" else {})}
        form = {"clientSession": uuid.uuid4().hex, "customConfiguration": json.dumps(custom)}
        answer = post(
            self.client,
            URL + "/stt-service/v1/grpc/standard",
            self.retries,
            self.pause,
            headers=self.keys.headers,
            files={"audioFile": (f"loi.{kind}", data, "audio/mpeg" if kind == "mp3" else "audio/wav")},
            data=form,
        )
        made = explain("chép lời", answer)
        parts = []
        for result in made.get("results") or made.get("result") or []:
            best = (result.get("alternatives") or [{}])[0] if isinstance(result, dict) else {}
            parts.append(str(best.get("transcript") or ""))
        text = unicodedata.normalize("NFC", re.sub(r"\s+", " ", " ".join(parts))).strip()
        return Heard(text, round(time.monotonic() - start, 1), None if length is None else round(length, 1))


def read_back(text: str) -> str:
    """Câu máy đọc lại để bà xác nhận. Bà không xem được chữ nên bước này bắt buộc."""
    return f"Con nghe bà nói là: {text.rstrip(' .,;:')}. Đúng không ạ?"


# ---- nói ----


@lru_cache
def prepared() -> frozenset[str]:
    """Câu soạn sẵn, chép từ web bằng cong-cu/xuat-loi-dap.js."""
    return frozenset(json.loads((DATA_DIR / "spoken.json").read_text(encoding="utf-8")))


@lru_cache
def forms() -> re.Pattern:
    """Câu soạn sẵn có chỗ trống cho giờ, nơi, số tiền. Chỗ trống chỉ nhận chữ, số và vài dấu, tối đa 60 ký tự."""
    lines = json.loads((DATA_DIR / "spoken_forms.json").read_text(encoding="utf-8"))
    one = "|".join(r"[\w ,:/\-]{1,60}?".join(re.escape(part) for part in line.split("{}")) for line in lines)
    return re.compile(rf"(?:{one})(?: (?:{one}))*")


def sign(keys, text: str) -> str:
    return hmac.new(keys.token_key.encode(), b"doc-to:" + text.encode(), hashlib.sha256).hexdigest()[:32]


def may_read(signers, text: str, signature: str = "") -> bool:
    """Chỉ đọc câu do K-Nối soạn, hoặc câu máy chủ vừa viết (có chữ ký), để người ngoài không mượn khóa đọc chữ tùy ý."""
    if text in prepared() or (len(text) <= 900 and forms().fullmatch(text)):
        return True
    return any(hmac.compare_digest(sign(k, text).encode(), signature.encode()) for k in signers if k)


class Speaker:
    """Giọng đọc sách, bản Nâng cao. Chỉ giữ tệp của câu soạn sẵn, không giữ câu trả lời riêng của ai."""

    def __init__(self, keys: Keys, client=None, pause: float = 0.5) -> None:
        import httpx

        self.keys, self.pause = keys, pause
        self.client = client or httpx.Client(timeout=12.0)
        self.kept: OrderedDict[tuple, bytes] = OrderedDict()

    def say(self, text: str, region: str = "bac", slow: bool = False) -> bytes:
        voice = {"model": "books", "region": REGIONS[region], "speed": "0.9" if slow else "1.0"}
        name = (text, region, slow)
        if name in self.kept:
            return self.kept[name]
        import httpx

        try:
            audio = self._make(text, voice)
        except httpx.HTTPError as error:
            raise ServiceError(f"Không gọi được giọng đọc VNPT: {type(error).__name__}") from error
        if text in prepared():
            self.kept[name] = audio
            if len(self.kept) > 150:
                self.kept.popitem(last=False)
        return audio

    def _make(self, text: str, voice: dict) -> bytes:
        said = text
        for short, full in SAY.items():
            said = said.replace(short, full)
        end = time.monotonic() + TIME_LIMIT
        made = self._call("/v2/standard", {"text": said, "text_split": False, "audio_format": "mp3", "domain": "general", **voice})
        while made.get("code") == "pending" and made.get("text_id") and time.monotonic() < end:
            time.sleep(self.pause)
            made = {"text_id": made["text_id"], **self._call("/v1/check-status", {"text_id": made["text_id"]})}
        links = [p.get("audio_link") or "" for p in made.get("playlist") or []]
        if len(links) != 1:
            raise ServiceError("Giọng đọc VNPT không trả về tệp âm thanh")
        place = urlsplit(links[0])
        if place.scheme != "https" or not (place.hostname or "").endswith(".vnpt.vn"):
            raise ServiceError("Giọng đọc VNPT trả về địa chỉ lạ")
        answer = self.client.get(links[0])  # nơi giữ tệp, không gửi kèm khóa
        if answer.status_code != 200 or len(answer.content) < 1000:
            raise ServiceError("Không tải được tệp âm thanh của VNPT")
        return answer.content

    def _call(self, path: str, body: dict) -> dict:
        response = self.client.post(URL + "/tts-service" + path, headers={**self.keys.headers, "Accept": "application/json"}, json=body)
        return explain("đọc ra tiếng", response)
