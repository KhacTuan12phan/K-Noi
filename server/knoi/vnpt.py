"""Phần dùng chung cho các lớp nối dịch vụ VNPT: lỗi, một trường đọc được, và hàm gửi yêu cầu.

Mỗi dịch vụ nằm riêng: eKYC ở ekyc.py, SmartBot ở smartbot.py, SmartReader ở reader.py, SmartVoice ở voice.py.
"""

from __future__ import annotations

import time
from dataclasses import dataclass

REVIEW_BELOW = 0.85


class ServiceError(RuntimeError):
    """Dịch vụ ngoài lỗi hoặc trả về dữ liệu không đọc được."""


@dataclass(frozen=True)
class DocumentField:
    name: str
    value: str
    confidence: float | None  # None: dịch vụ không cho biết độ chắc, nên người phải xem

    @property
    def needs_review(self) -> bool:
        return self.confidence is None or self.confidence < REVIEW_BELOW


def post(client, url: str, retries: int, pause: float, **kwargs):
    """Gửi POST, thử lại khi mạng lỗi hoặc máy chủ quá tải, không thử lại khi sai yêu cầu."""
    import httpx

    reason = ""
    for attempt in range(retries + 1):
        if attempt:
            time.sleep(pause * 2 ** (attempt - 1))
        try:
            response = client.post(url, **kwargs)
        except httpx.TransportError as error:
            reason = type(error).__name__
            continue
        if response.status_code == 429 or response.status_code >= 500:
            reason = f"mã {response.status_code}"
            continue
        return response
    raise ServiceError(f"Dịch vụ không phản hồi sau {retries + 1} lần: {reason}")
