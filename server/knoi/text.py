"""Chuẩn hóa tiếng Việt, dùng chung cho phần đọc tín hiệu và phần tra cứu."""

from __future__ import annotations

import re
import unicodedata

_WORD = re.compile(r"\w+")


def normalize(text: str) -> str:
    """Chữ thường, Unicode dựng sẵn. 'ề' gõ tổ hợp và 'ề' dựng sẵn thành một."""
    return unicodedata.normalize("NFC", text).lower()


def strip_accents(text: str) -> str:
    """Bỏ dấu, để đọc được tin nhắn gõ không dấu."""
    text = normalize(text).replace("đ", "d")
    decomposed = unicodedata.normalize("NFD", text)
    return "".join(c for c in decomposed if not unicodedata.combining(c))


def words(text: str) -> list[str]:
    return _WORD.findall(normalize(text))


def plain_words(text: str) -> list[str]:
    return _WORD.findall(strip_accents(text))


def ngrams(tokens: list[str], sizes: tuple[int, ...] = (1, 2)) -> list[str]:
    return [" ".join(tokens[i : i + n]) for n in sizes for i in range(len(tokens) - n + 1)]
