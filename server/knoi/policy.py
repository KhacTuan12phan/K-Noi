"""Tra cứu quyền lợi: tìm đoạn văn bản liên quan và luôn kèm căn cứ.

Đây là nửa "truy hồi" của RAG, chạy bằng BM25 trên tiếng Việt không dấu. Nửa "sinh câu
trả lời" chờ gắn mô hình ngôn ngữ. Nguyên tắc: không tìm được nguồn thì không trả lời, và
không bao giờ trả về điều khoản đã hết hiệu lực vào ngày được hỏi.
"""

from __future__ import annotations

import json
import math
from collections import Counter
from datetime import date
from functools import lru_cache

from .models import DATA_DIR
from .text import ngrams, plain_words

K1, B = 1.4, 0.6
MIN_SCORE = 5.0

STOPWORDS = set(
    "la va cua co khong duoc thi cho toi em anh chi bac minh nay do o voi ma cac nhung mot hay phai "
    "bao nhieu gi sao nao may khi tu den ra vao da se bi trong ngoai tren duoi nguoi theo tai mua ngay".split()
)


def tokens(text: str) -> list[str]:
    kept = [w for w in plain_words(text) if w not in STOPWORDS]
    return ngrams(kept, (1, 2))


@lru_cache
def _index():
    raw = json.loads((DATA_DIR / "policies.json").read_text(encoding="utf-8"))
    items = raw["items"]
    docs = [Counter(tokens(f"{i['title']} {i['title']} {i['text']} {i['keywords']}")) for i in items]
    frequency = Counter(term for d in docs for term in d)
    average = sum(sum(d.values()) for d in docs) / len(docs)
    return raw["note"], items, docs, frequency, average


def in_force(item: dict, on: date) -> bool:
    day = on.isoformat()
    return item.get("valid_from", "") <= day <= item.get("valid_to", "9999-12-31")


def search(question: str, limit: int = 3, on: date | None = None, check_dates: bool = True) -> list[dict]:
    """Các điều khoản liên quan nhất. Danh sách rỗng nghĩa là không đủ căn cứ.

    check_dates=False chỉ dùng khi đo, để biết tìm theo chữ mà bỏ qua ngày hiệu lực thì sai bao nhiêu.
    """
    on = on or date.today()
    _, items, docs, frequency, average = _index()
    query = set(tokens(question))
    ranked = []
    for item, doc in zip(items, docs):
        if check_dates and not in_force(item, on):
            continue
        length, total = sum(doc.values()), 0.0
        for term in query:
            tf = doc.get(term, 0)
            if tf:
                n = frequency[term]
                idf = math.log(1 + (len(docs) - n + 0.5) / (n + 0.5))
                total += idf * tf * (K1 + 1) / (tf + K1 * (1 - B + B * length / average))
        if total >= MIN_SCORE:
            ranked.append((total, item))
    ranked.sort(key=lambda pair: -pair[0])
    return [
        {"score": round(s, 2), **{k: i[k] for k in ("id", "title", "text", "basis", "url")}}
        for s, i in ranked[:limit]
    ]


def answer(question: str) -> dict:
    hits = search(question)
    if not hits:
        return {
            "found": False,
            "message": "Không tìm thấy điều khoản phù hợp. Đã chuyển câu hỏi cho nhân viên.",
            "sources": [],
        }
    return {"found": True, "message": hits[0]["text"], "sources": hits, "note": _index()[0]}
