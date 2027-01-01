"""Hàm Python chạy trên Vercel: đọc giấy tờ bằng VNPT SmartReader, dùng chung mã với server/knoi.

Khóa nằm ở biến môi trường của Vercel, không xuống tới trình duyệt. Hướng dẫn: README, mục "Bật VNPT SmartReader".
vercel.json chuyển /api/smartreader/<tên> về tệp này.
"""

import sys
from pathlib import Path
from urllib.parse import parse_qs

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "server"))

from fastapi import FastAPI  # noqa: E402

from knoi.ekyc_api import add_error_handlers  # noqa: E402
from knoi.reader_api import router  # noqa: E402


class RestorePath:
    """Nếu Vercel đưa vào địa chỉ đã chuyển (/api/smartreader?ten=read) thì trả lại địa chỉ gốc (/api/smartreader/read)."""

    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] == "http" and scope["path"].rstrip("/") in ("/api/smartreader", "/api/smartreader.py"):
            name = parse_qs(scope.get("query_string", b"").decode()).get("ten", [""])[0]
            path = f"/api/smartreader/{name}"
            scope = {**scope, "path": path, "raw_path": path.encode()}
        await self.app(scope, receive, send)


app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
add_error_handlers(app)
app.include_router(router)
app.add_middleware(RestorePath)
