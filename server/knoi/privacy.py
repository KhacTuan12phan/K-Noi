"""Che thông tin định danh trước khi gửi văn bản ra ngoài bệnh viện.

Mọi đoạn văn bản đi tới SmartBot hoặc mô hình ngôn ngữ đều phải qua hàm mask().
Hàm này bắt các mẫu có quy tắc (số giấy tờ, thẻ BHYT, điện thoại, email) và các tên
đã biết trong hồ sơ. Nó không nhận ra tên lạ, nên không thay được việc rà soát.
"""

from __future__ import annotations

import re
from typing import Iterable

# Thứ tự quan trọng: mẫu dài, cụ thể đứng trước để không bị mẫu ngắn cắt ngang.
PATTERNS: tuple[tuple[str, re.Pattern[str]], ...] = (
    ("EMAIL", re.compile(r"[\w.+-]+@[\w-]+(?:\.[\w-]+)+")),
    ("THE_BHYT", re.compile(r"\b[A-Z]{2}[ -]?\d(?:[ -]?\d){12}\b", re.IGNORECASE)),
    ("CCCD", re.compile(r"(?<!\d)0\d{2}(?:[ .-]?\d{3}){3}(?!\d)")),
    ("DIEN_THOAI", re.compile(r"(?<!\d)(?:\+?84|0)[ .-]?[35789]\d(?:[ .-]?\d){7}(?!\d)")),
)


def mask(text: str, known_names: Iterable[str] = ()) -> tuple[str, dict[str, int]]:
    """Trả về văn bản đã che và số lần che của từng loại."""
    counts: dict[str, int] = {}

    def replace(kind: str, pattern: re.Pattern[str], value: str) -> str:
        value, n = pattern.subn(f"[{kind}]", value)
        if n:
            counts[kind] = counts.get(kind, 0) + n
        return value

    for kind, pattern in PATTERNS:
        text = replace(kind, pattern, text)
    for name in sorted({n.strip() for n in known_names if n.strip()}, key=len, reverse=True):
        text = replace("TEN", re.compile(rf"(?<!\w){re.escape(name)}(?!\w)", re.IGNORECASE), text)
    return text, counts
