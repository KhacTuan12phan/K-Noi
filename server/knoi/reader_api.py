"""Địa chỉ đọc giấy bằng VNPT SmartReader, dùng chung cho máy chủ trên máy và Vercel (api/smartreader.py).

Người nhà gửi ảnh xong là máy đọc ngay nên địa chỉ này không đòi khóa nhân viên. Bù lại: chỉ nhận ba loại giấy,
chỉ trả về vài trường chứ không trả nguyên văn, và mỗi địa chỉ mạng có số lượt tối đa mỗi phút.
Ảnh và kết quả không được ghi lại ở máy chủ của K-Nối.
"""

from __future__ import annotations

from datetime import date
from functools import lru_cache
from typing import Annotated, Literal

from fastapi import APIRouter, File, Form, HTTPException, Request, UploadFile

from . import reader
from .ekyc_api import read_photo
from .smartbot_api import Limiter, address

PER_ADDRESS, OVERALL = 12, 60  # lượt mỗi phút
limiter = Limiter()


@lru_cache(maxsize=4)
def service(keys: reader.Keys) -> reader.SmartReader:
    return reader.SmartReader(keys)


def connect() -> reader.SmartReader:
    keys = reader.Keys.from_env()
    if keys is None:
        raise HTTPException(503, "Chưa nối SmartReader, còn thiếu: " + ", ".join(reader.missing()))
    return service(keys)


router = APIRouter(prefix="/api/smartreader", tags=["VNPT SmartReader"])


@router.get("/status", summary="Đã đủ khóa SmartReader chưa")
def status() -> dict:
    """Chỉ nói còn thiếu biến nào, không trả khóa nào."""
    left = reader.missing()
    return {"ready": not left, "missing": left}


@router.post("/read", summary="Đọc một tờ giấy")
def read(
    request: Request,
    kind: Annotated[
        Literal["bang_ke", "giay_ho", "atp"],
        Form(description="bang_ke: bảng kê viện phí, giay_ho: giấy hộ nghèo hoặc cận nghèo, atp: giấy an toàn thực phẩm"),
    ],
    file: Annotated[UploadFile, File(description="Ảnh JPG hoặc PNG, một trang")],
    name: Annotated[str, Form(max_length=80, description="Tên trong hồ sơ, để dò có trên giấy không. Không gửi tên này sang VNPT")] = "",
    until: Annotated[date | None, Form(description="Ngày hẹn vào viện, giấy phải còn hạn tới ngày này")] = None,
) -> dict:
    """review: trường nhân viên phải xem bản gốc. checks.ok: true đạt, false lệch, null chưa đủ số để kiểm."""
    photo = read_photo(file, "Ảnh giấy tờ")
    if not limiter.allow(address(request), PER_ADDRESS) or not limiter.allow("*", OVERALL):
        raise HTTPException(429, "Nhiều người đang gửi giấy cùng lúc, thử lại sau một phút")
    try:
        return view(connect().read(kind, photo, name, until))
    except reader.Busy as error:
        raise HTTPException(429, f"{error}. Nhân viên nhập tay theo ảnh, hoặc đọc lại sau") from error


def view(paper: reader.Paper) -> dict:
    again = set(paper.to_review)
    return {
        "kind": paper.kind,
        "fields": [
            {"name": f.name, "value": f.value, "confidence": f.confidence, "guess": f.guess, "review": f.name in again}
            for f in paper.fields
        ],
        "checks": [{"name": c.name, "ok": c.ok, "fields": list(c.fields), "off": c.off} for c in paper.checks],
        "notes": paper.notes,
        "seconds": paper.seconds,
    }
