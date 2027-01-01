"""Địa chỉ nghe và nói, dùng chung cho máy chủ trên máy và Vercel (api/smartvoice.py).

Người bệnh không có khóa nên địa chỉ này mở cho mọi người. Bù lại: mỗi lần nói tối đa một phút, chỉ đọc câu do K-Nối
soạn hoặc câu máy chủ vừa viết, và mỗi địa chỉ mạng có số lượt tối đa mỗi phút. Không ghi lại tiếng và chữ.
"""

from __future__ import annotations

from functools import lru_cache
from typing import Annotated, Literal

from fastapi import APIRouter, File, HTTPException, Request, Response, UploadFile
from pydantic import BaseModel, Field

from . import smartbot, voice
from .signals import urgent
from .smartbot_api import Limiter, address

MAX_SOUND = 4 * 1024 * 1024  # Vercel nhận tối đa 4,5 MB
HEAR_EACH, HEAR_ALL = 30, 200  # lượt mỗi phút
SAY_EACH, SAY_ALL = 40, 240
PERSON_TEXT = 400  # lời chị Thu nhắn, đọc to cho người không thấy đường
PERSON_EACH, PERSON_ALL = 10, 60
limiter = Limiter()


class Spoken(BaseModel):
    text: str = Field(min_length=1, max_length=voice.MAX_TEXT, examples=["Dạ, con đang nghe. Bà kể tiếp đi ạ, không cần vội."])
    region: Literal["nam", "trung", "bac"] = Field("nam", description="Giọng nữ miền Nam, Trung hay Bắc")
    slow: bool = Field(True, description="Đọc chậm hơn một chút, tốc độ 0.9")
    voice: str = Field("", max_length=64, description="Chữ ký đi kèm câu máy chủ vừa viết. Câu soạn sẵn thì bỏ trống")
    person: bool = Field(False, description="Lời của nhân viên nhắn cho người bệnh: không có chữ ký nên chỉ nhận câu ngắn, ít lượt")


@lru_cache(maxsize=4)
def listener(keys: voice.Keys) -> voice.Listener:
    return voice.Listener(keys)


@lru_cache(maxsize=4)
def speaker(keys: voice.Keys) -> voice.Speaker:
    return voice.Speaker(keys)


def need(job: str) -> voice.Keys:
    keys = voice.keys_for(job)
    if keys is None:
        raise HTTPException(503, "Chưa nối SmartVoice, còn thiếu: " + ", ".join(voice.missing()))
    return keys


def check_limit(request: Request, kind: str, each: int, total: int) -> None:
    if not limiter.allow(f"{kind} {address(request)}", each) or not limiter.allow(kind, total):
        raise HTTPException(429, "Nhiều người đang dùng giọng nói cùng lúc, thử lại sau một phút")


router = APIRouter(prefix="/api/smartvoice", tags=["VNPT SmartVoice"])


@router.get("/status", summary="Đã đủ khóa nghe và nói chưa")
def status() -> dict:
    """Chỉ nói mỗi chiều đang dùng bộ biến nào, không trả khóa nào."""
    hear, say = voice.keys_for("STT"), voice.keys_for("TTS")
    return {
        "hear": {"ready": bool(hear), "keys": hear.source if hear else ""},
        "say": {"ready": bool(say), "keys": say.source if say else ""},
        "missing": [] if hear and say else voice.missing(),
    }


@router.post("/hear", summary="Nghe ra chữ (Speech to Text)")
def hear(request: Request, file: Annotated[UploadFile, File(description="Tệp wav 16 bit một kênh, hoặc mp3, tối đa một phút")]) -> dict:
    """read_back: câu máy đọc lại để người nói xác nhận, kèm chữ ký voice để gọi /say. urgent khác null: lời nguy cấp, dừng hỏi và báo người thật."""
    keys = need("STT")
    check_limit(request, "hear", HEAR_EACH, HEAR_ALL)
    data = file.file.read(MAX_SOUND + 1)
    if len(data) > MAX_SOUND:
        raise HTTPException(413, "Tệp tiếng nói quá 4 MB")
    try:
        heard = listener(keys).hear(data)
    except ValueError as error:
        raise HTTPException(415, str(error)) from error
    except voice.Busy as error:
        raise HTTPException(429, str(error)) from error
    again = voice.read_back(heard.text) if heard.text else ""
    return {
        "text": heard.text,
        "urgent": urgent(heard.text) if heard.text else None,
        "read_back": again,
        "voice": voice.sign(keys, again) if again else "",
        "seconds": heard.seconds,
        "length": heard.length,
    }


@router.post("/say", summary="Nói ra tiếng (Text to Speech)", response_class=Response)
def say(spoken: Spoken, request: Request) -> Response:
    """Giọng nữ đọc sách, bản Nâng cao. Trả về tệp mp3."""
    keys = need("TTS")
    known = voice.may_read((keys, voice.keys_for("STT"), smartbot.Keys.from_env()), spoken.text, spoken.voice)
    if not known and not (spoken.person and len(spoken.text) <= PERSON_TEXT):
        raise HTTPException(403, "Chỉ đọc câu do K-Nối soạn, câu trả lời của trợ lý và lời nhắn ngắn của nhân viên")
    check_limit(request, "say", SAY_EACH, SAY_ALL) if known else check_limit(request, "person", PERSON_EACH, PERSON_ALL)
    try:
        audio = speaker(keys).say(spoken.text, spoken.region, spoken.slow)
    except voice.Busy as error:
        raise HTTPException(429, str(error)) from error
    return Response(audio, media_type="audio/mpeg", headers={"Cache-Control": "no-store"})
