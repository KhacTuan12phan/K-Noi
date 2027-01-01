"""In từng lượt gọi VNPT eKYC ra cửa sổ đang chạy máy chủ, để dò lỗi.

Chỉ in: bước nào, gửi mã loại giấy gì, kích thước ảnh, VNPT trả mã lỗi gì, mất bao lâu. Đọc được thì in thêm loại giấy,
hạng và ngày hết hạn. Không in khóa, mã ảnh, họ tên, số giấy tờ, nên chụp màn hình gửi VNPT được.

Chạy trên Vercel thì tắt. Muốn bật hay tắt ở nơi khác: đặt KNOI_CALL_LOG là 1 hoặc 0.
"""

from __future__ import annotations

import io
import os
import sys
import time

from PIL import Image

SAFE_ERROR_KEYS = ("message", "errors", "error", "status", "statusCode", "server_version")
SAFE_PAPER_KEYS = ("type_id", "back_type_id", "card_type", "rank", "valid_date")
SHOWN_BODY_KEYS = ("type", "step_id", "crop_param", "validate_postcode")


def enabled() -> bool:
    choice = os.environ.get("KNOI_CALL_LOG", "").strip()
    return choice != "0" if choice else not os.environ.get("VERCEL")


def say(text: str) -> None:
    if not enabled():
        return
    line = f"{time.strftime('%H:%M:%S')} [eKYC] {text}"
    try:
        print(line, flush=True)
    except UnicodeEncodeError:  # cửa sổ lệnh cũ của Windows không in được chữ có dấu
        coding = sys.stdout.encoding or "ascii"
        print(line.encode(coding, "replace").decode(coding), flush=True)


def request(path: str, kwargs: dict) -> None:
    if not enabled():
        return
    if files := kwargs.get("files"):
        name, photo, _ = files["file"]
        try:
            width, height = Image.open(io.BytesIO(photo)).size
            size = f"{width}x{height}"
        except OSError:
            size = "không rõ kích thước"
        return say(f"GỬI   {path}  {name}, {size}, {len(photo) // 1024} KB")
    body = kwargs.get("json") or {}
    shown = {k: body[k] for k in SHOWN_BODY_KEYS if k in body}
    if path.endswith("/ocr/id") and "type" not in body:
        shown["type"] = "không gửi"
    say(f"GỬI   {path}  {shown or ''}".rstrip())


def answer(path: str, status: int, body: dict | None, seconds: float) -> None:
    if not enabled():
        return
    if body is None:
        return say(f"TRẢ   {path}  HTTP {status}, không phải JSON, {seconds:.1f} giây")
    good = status < 400 and str(body.get("message") or "") in ("", "IDG-00000000")
    paper = body.get("object")
    found = {k: paper[k] for k in SAFE_PAPER_KEYS if k in paper} if isinstance(paper, dict) else {}
    told = {} if good else {k: body[k] for k in SAFE_ERROR_KEYS if k in body}
    say(f"TRẢ   {path}  HTTP {status} {'ĐƯỢC' if good else 'LỖI'}, {seconds:.1f} giây  {told or ''}{found or ''}".rstrip())
