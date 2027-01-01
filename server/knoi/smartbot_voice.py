"""Đọc to câu trả lời bằng giọng VNPT: nữ miền Bắc, đọc sách, bản Nâng cao.

SmartBot chỉ trả chữ (audio_url luôn trống với bot chữ), nên máy chủ gọi tiếp dịch vụ giọng đọc của VNPT
bằng chính khóa SmartBot. Theo tài liệu VNPT Smart Voice, mục Text to Speech V2, và đã thử với VNPT thật.

Chỉ đọc câu do K-Nối soạn sẵn (data/spoken.json) hoặc câu SmartBot vừa viết (có chữ ký), để người ngoài
không mượn khóa đọc chữ tùy ý.
"""

from __future__ import annotations

import hashlib
import hmac
import json
import time
from collections import OrderedDict
from functools import lru_cache
from urllib.parse import urlsplit

from .models import DATA_DIR
from .smartbot import Keys
from .vnpt import ServiceError

BASE = "https://api.idg.vnpt.vn/tts-service"
VOICE = {"model": "books", "region": "female_north", "speed": "1.0"}  # đọc sách, nữ miền Bắc, tốc độ thường
MAX_TEXT = 1800
TIME_LIMIT = 20.0
# Chữ viết tắt và số gọi: để nguyên thì máy đọc thành "một trăm mười lăm"
SAY = {"K-Nối": "Ca Nối", "115": "một một năm", "111": "một một một", "24/7": "hai bốn trên bảy", "0đ": "không đồng"}


@lru_cache
def prepared() -> frozenset[str]:
    return frozenset(json.loads((DATA_DIR / "spoken.json").read_text(encoding="utf-8")))


def sign(keys: Keys, text: str) -> str:
    return hmac.new(keys.token_key.encode(), b"doc-to:" + text.encode(), hashlib.sha256).hexdigest()[:32]


def may_read(keys: Keys, text: str, signature: str) -> bool:
    return text in prepared() or hmac.compare_digest(sign(keys, text).encode(), signature.encode())


class Reader:
    def __init__(self, keys: Keys, client=None, pause: float = 0.5) -> None:
        import httpx

        self.keys, self.pause = keys, pause
        self.client = client or httpx.Client(timeout=12.0)
        self.kept: OrderedDict[str, bytes] = OrderedDict()  # chỉ giữ câu soạn sẵn, không giữ câu trả lời riêng của ai

    def read(self, text: str) -> bytes:
        if text in self.kept:
            return self.kept[text]
        import httpx

        try:
            audio = self._make(text)
        except httpx.HTTPError as error:
            raise ServiceError(f"Không gọi được giọng đọc VNPT: {type(error).__name__}") from error
        if text in prepared():
            self.kept[text] = audio
            if len(self.kept) > 100:
                self.kept.popitem(last=False)
        return audio

    def _make(self, text: str) -> bytes:
        said = text
        for short, full in SAY.items():
            said = said.replace(short, full)
        end = time.monotonic() + TIME_LIMIT
        made = self._call("/v2/standard", {"text": said, "text_split": False, "audio_format": "mp3", "domain": "general", **VOICE})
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
        response = self.client.post(BASE + path, headers={**self.keys.headers, "Accept": "application/json"}, json=body)
        try:
            answer = response.json()
        except ValueError:
            answer = {}
        made = answer.get("object") if isinstance(answer, dict) else None
        if response.status_code >= 400 or not isinstance(made, dict):
            reason = str(answer.get("message") or "")[:120] if isinstance(answer, dict) else ""
            raise ServiceError(f"Giọng đọc VNPT báo lỗi {response.status_code} {reason}".strip())
        return made
