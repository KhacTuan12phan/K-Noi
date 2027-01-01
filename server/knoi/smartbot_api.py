"""Địa chỉ hỏi VNPT SmartBot, dùng chung cho máy chủ trên máy và Vercel (api/smartbot.py).

Người bệnh không có khóa nên địa chỉ này mở cho mọi người. Bù lại: trình duyệt chỉ chọn được vai, lời dặn
nằm ở máy chủ; câu hỏi có độ dài tối đa; mỗi địa chỉ mạng có số lượt tối đa mỗi phút.
Câu hỏi và câu trả lời không được ghi lại.
"""

from __future__ import annotations

import time
from collections import defaultdict, deque
from functools import lru_cache
from typing import Literal

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, Field

from . import smartbot, voice
from .signals import urgent

PER_ADDRESS = 40  # lượt mỗi phút; cả khoa có thể chung một địa chỉ wifi
OVERALL = 240


class Limiter:
    """Đếm trong bộ nhớ. Trên Vercel mỗi máy đếm riêng, nên đây là hàng rào thô, không phải hạn mức chính xác."""

    def __init__(self, clock=time.monotonic) -> None:
        self.clock, self.hits = clock, defaultdict(deque)

    def allow(self, key: str, limit: int) -> bool:
        now, hits = self.clock(), self.hits[key]
        while hits and now - hits[0] > 60:
            hits.popleft()
        if len(hits) >= limit:
            return False
        hits.append(now)
        if len(self.hits) > 5000:
            self.hits = defaultdict(deque, {k: v for k, v in self.hits.items() if v and now - v[-1] <= 60})
        return True


limiter = Limiter()


class Question(BaseModel):
    role: Literal["nha", "nguoi_nha", "be", "nhap_ba", "nhap_be", "nhap", "benh", "phong", "bep", "xe", "tam", "duan"] = Field(
        description="nha: bà ngoại tâm sự, nguoi_nha: người nhà khác tâm sự, be: em nhỏ tâm sự, nhap...: viết nháp cho nhân viên. Còn lại là khung Hỗ trợ của từng vai"
    )
    text: str = Field(min_length=1, max_length=600, examples=["Tôi lo quá, đêm nằm cứ trằn trọc"])
    session: str = Field(pattern=r"^[A-Za-z0-9-]{8,64}$", description="Mã ngẫu nhiên của cuộc trò chuyện", examples=["thu-nghiem-1"])
    lang: Literal["vi", "en"] = "vi"


@lru_cache(maxsize=4)
def service(keys: smartbot.Keys) -> smartbot.SmartBot:
    return smartbot.SmartBot(keys)


def current_keys() -> smartbot.Keys:
    keys = smartbot.Keys.from_env()
    if keys is None:
        raise HTTPException(503, "Chưa nối SmartBot, còn thiếu: " + ", ".join(smartbot.missing()))
    return keys


def connect() -> smartbot.SmartBot:
    return service(current_keys())


def check_limit(request: Request) -> None:
    if not limiter.allow(address(request), PER_ADDRESS) or not limiter.allow("*", OVERALL):
        raise HTTPException(429, "Nhiều người đang hỏi cùng lúc, thử lại sau một phút")


def address(request: Request) -> str:
    return request.headers.get("x-real-ip") or (request.client.host if request.client else "?")


router = APIRouter(prefix="/api/smartbot", tags=["VNPT SmartBot"])


@router.get("/status", summary="Đã đủ khóa SmartBot chưa")
def status() -> dict:
    """Chỉ nói còn thiếu biến nào, không trả khóa nào."""
    left = smartbot.missing()
    return {"ready": not left, "missing": left}


@router.post("/chat", summary="Hỏi SmartBot theo vai")
def chat(question: Question, request: Request) -> dict:
    """urgent khác null: lời nguy cấp, không gửi cho SmartBot, màn hình phải đưa tới người thật."""
    found = urgent(question.text)
    if found:
        return {"text": "", "urgent": found, "handoff": True, "blocked": "", "voice": ""}
    check_limit(request)
    # Tên người bệnh mẫu không rời máy chủ. Phân biệt chữ hoa, vì "an tâm" còn là một từ thường.
    text = question.text.replace("An Tâm", "cháu")
    bot = connect()
    reply = bot.ask(question.role, text, question.session, question.lang == "en")
    return {
        "text": reply.text,
        "urgent": None,
        "handoff": reply.handoff,
        "blocked": reply.blocked,
        "voice": voice.sign(bot.keys, reply.text) if reply.text else "",
    }
