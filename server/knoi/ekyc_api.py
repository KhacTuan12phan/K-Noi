"""Bốn API VNPT eKYC, mỗi API một địa chỉ, không lưu gì.

Tách khỏi api.py để Vercel chỉ chạy đúng phần này (xem api/ekyc.py ở thư mục gốc), không mở
các chức năng nhân viên khác ra mạng. Máy chủ trên máy dùng chung router này.
"""

from __future__ import annotations

import hmac
import os
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, FastAPI, File, Form, Header, HTTPException, UploadFile
from fastapi.responses import JSONResponse

from . import ekyc
from .models import RuleError
from .vnpt import ServiceError

MAX_UPLOAD = 10 * 1024 * 1024


def staff_only(x_staff_key: Annotated[str | None, Header()] = None) -> None:
    """Chặn người ngoài nếu đã đặt KNOI_STAFF_KEY. Chưa đặt thì mở, vì chỉ có dữ liệu mẫu."""
    expected = os.environ.get("KNOI_STAFF_KEY", "").strip()
    if expected and not hmac.compare_digest((x_staff_key or "").encode(), expected.encode()):
        raise HTTPException(401, "Cần khóa của nhân viên")


Staff = Depends(staff_only)
Front = Annotated[UploadFile, File(description="Mặt trước giấy tờ")]
Back = Annotated[UploadFile, File(description="Mặt sau giấy tờ")]
Kind = Annotated[
    Literal["bang_lai", "cccd"], Form(description="Phải khớp với ảnh: bang_lai là bằng lái, cccd là căn cước hoặc CMND")
]


def add_error_handlers(app: FastAPI) -> None:
    @app.exception_handler(RuleError)
    def _rule_broken(_, error: RuleError):
        # technical: nhật ký các cách đã thử, giao diện để trong mục mở ra xem
        technical = getattr(error, "technical", None)
        return JSONResponse({"detail": str(error)} | ({"technical": technical} if technical else {}), status_code=422)

    @app.exception_handler(ServiceError)
    def _service_down(_, error: ServiceError):
        return JSONResponse({"detail": str(error)}, status_code=502)


def connect() -> ekyc.DriverChecker:
    service = ekyc.ekyc_service()
    if not service.simulated and not os.environ.get("KNOI_STAFF_KEY", "").strip():
        raise HTTPException(503, "Đã có khóa VNPT eKYC thì phải đặt thêm KNOI_STAFF_KEY, để người ngoài không gọi được")
    return service


def read_photo(file: UploadFile, name: str) -> bytes:
    content = file.file.read(MAX_UPLOAD + 1)
    if len(content) > MAX_UPLOAD:
        raise HTTPException(413, f"{name}: tệp quá 10 MB")
    if not ekyc.is_photo(content):
        raise HTTPException(415, f"{name}: cần ảnh JPG hoặc PNG")
    return content


def warning_view(codes: list[str]) -> list[dict]:
    return [{"code": w, "text": ekyc.describe(w)} for w in codes]


def fields_view(check: ekyc.DriverCheck) -> list[dict]:
    return [{"name": f.name, "value": f.value, "confidence": f.confidence} for f in check.fields]


def verdict_view(verdict: ekyc.Verdict) -> dict:
    return {"simulated": verdict.simulated, "warnings": warning_view(verdict.warnings), "result": verdict.result}


router = APIRouter(prefix="/api/ekyc", tags=["VNPT eKYC"])


@router.get("/status", summary="Đang gọi VNPT thật hay mô phỏng")
def status() -> dict:
    """Không cần khóa và không trả khóa nào. Trang kiem-giay-to.html hỏi trước khi hiện ô nhập khóa."""
    return {"simulated": connect().simulated, "needs_key": bool(os.environ.get("KNOI_STAFF_KEY", "").strip())}


@router.post("/ocr", dependencies=[Staff], summary="1. OCR")
def ocr(front: Front, back: Back, document: Kind = "bang_lai") -> dict:
    """Đọc chữ trên hai mặt giấy tờ. Không gắn với xe nào và không lưu kết quả."""
    check = connect().ocr(document, read_photo(front, "Mặt trước"), read_photo(back, "Mặt sau"))
    return {
        "simulated": check.simulated,
        "warnings": warning_view(check.warnings),
        "to_review": check.to_review,
        "fields": fields_view(check),
    }


@router.post("/licence-ways", dependencies=[Staff], summary="Thử mọi cách đọc bằng lái")
def licence_ways(front: Front, back: Back) -> dict:
    """Gửi một bằng lái theo nhiều cách gọi OCR, đọc được thì dừng. Tối đa 12 lượt OCR, không trả tên hay số bằng, không lưu gì."""
    service = connect()
    return {"simulated": service.simulated, **service.try_licence(read_photo(front, "Mặt trước"), read_photo(back, "Mặt sau"))}


@router.post("/liveness-card", dependencies=[Staff], summary="2. Liveness Card")
def liveness_card(image: Annotated[UploadFile, File(description="Một mặt giấy tờ")]) -> dict:
    """Ảnh có phải chụp từ giấy tờ thật không. Không lưu kết quả."""
    return verdict_view(connect().card_liveness(read_photo(image, "Ảnh giấy tờ")))


@router.post("/liveness-face", dependencies=[Staff], summary="3. Liveness Face 2D")
def liveness_face(image: Annotated[UploadFile, File(description="Ảnh chân dung")]) -> dict:
    """Ảnh chân dung có phải chụp người thật không. Không lưu kết quả."""
    return verdict_view(connect().face_liveness(read_photo(image, "Ảnh chân dung")))


@router.post("/compare", dependencies=[Staff], summary="6. Compare")
def compare(front: Front, face: Annotated[UploadFile, File(description="Ảnh chân dung")]) -> dict:
    """Khuôn mặt trong ảnh chân dung có khớp ảnh trên giấy tờ không. Không lưu kết quả."""
    return verdict_view(connect().compare(read_photo(front, "Mặt trước"), read_photo(face, "Ảnh chân dung")))
