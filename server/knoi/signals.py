"""Đọc tín hiệu cần giúp từ lời người bệnh nói hoặc nhắn.

Bốn tín hiệu: thiếu tiền, khó đi lại, nặng lòng, có ý dừng điều trị.

Mô hình là hồi quy logistic trên cụm từ, huấn luyện bằng ml/train_signals.py rồi xuất
trọng số ra JSON. Khi chạy chỉ cần Python thuần, không cần scikit-learn, nên triển khai
nhẹ và mỗi kết luận đều chỉ ra được cụm từ nào dẫn tới nó.

Kết quả chỉ là gợi ý để nhân viên gọi lại, không tự ghi vào hồ sơ và không tự đổi điểm.
Dấu hiệu nguy cấp không dùng mô hình mà dùng danh sách cụm từ: thà báo thừa còn hơn sót.
"""

from __future__ import annotations

import json
import math
from collections import Counter
from functools import lru_cache

from .models import DATA_DIR
from .text import ngrams, normalize, plain_words, strip_accents, words

LABELS = {
    "tien": "Thiếu tiền điều trị",
    "di_lai": "Khó đi lại",
    "tinh_than": "Đang nặng lòng",
    "dung": "Có ý dừng điều trị",
}


@lru_cache
def urgent_phrases() -> dict:
    """Cùng danh sách với web (CHAN trong js/hoi-dap.js), chép bằng cong-cu/xuat-loi-dap.js.
    Gõ, nói hay gọi thẳng máy chủ thì một lời nguy cấp đều bị chặn như nhau."""
    rules = json.loads((DATA_DIR / "urgent_phrases.json").read_text(encoding="utf-8"))
    rules["tinh_than"]["tu"] += ["hổng muốn sống", "chẳng thiết sống"]  # giọng miền Nam, web bắt bằng cụm khác
    return rules


def features(text: str) -> dict[str, float]:
    """Cụm 1 và 2 tiếng, cả bản có dấu lẫn không dấu. Dùng chung cho lúc học và lúc chạy."""
    marked, plain = words(text), plain_words(text)
    counts = Counter(f"d:{g}" for g in ngrams(marked))
    counts.update(f"k:{g}" for g in ngrams(plain, (1, 2, 3)))
    norm = math.sqrt(sum(v * v for v in counts.values())) or 1.0
    return {k: v / norm for k, v in counts.items()}


@lru_cache
def load_model() -> dict:
    return json.loads((DATA_DIR / "signal_model.json").read_text(encoding="utf-8"))


def probabilities(text: str) -> dict[str, float]:
    model, feats, result = load_model(), features(text), {}
    for label, part in model["labels"].items():
        z = part["bias"] + sum(part["weights"].get(k, 0.0) * v for k, v in feats.items())
        result[label] = 1 / (1 + math.exp(-z))
    return result


def _evidence(text: str, label: str, top: int = 3) -> list[str]:
    weights = load_model()["labels"][label]["weights"]
    scored = [(weights.get(k, 0.0) * v, k[2:]) for k, v in features(text).items() if k.startswith("d:")]
    return [phrase for value, phrase in sorted(scored, reverse=True)[:top] if value > 0]


def urgent(text: str) -> str | None:
    """Trả về 'tinh_than', 'y_te' hoặc None.

    Câu gõ có dấu thì so có dấu, để "từ từ" không bị hiểu thành "tự tử" và "ngắt lời"
    không bị hiểu thành "ngất". Câu gõ không dấu thì chấp nhận báo thừa.
    """
    typed_plain = strip_accents(text) == normalize(text)
    padded = f" {' '.join(words(text))} "

    def has(phrase: str) -> bool:
        return f" {strip_accents(phrase) if typed_plain else normalize(phrase)} " in padded

    for kind in ("tinh_than", "y_te"):
        rule = urgent_phrases()[kind]
        hit = any(map(has, rule["tu"])) or any(all(map(has, pair)) for pair in rule["cap"])
        if hit and not any(map(has, rule["tru"])):
            return kind
    return None


def analyse(text: str) -> dict:
    model = load_model()
    found = []
    for label, p in probabilities(text).items():
        if p >= model["threshold"]:
            found.append(
                {
                    "signal": label,
                    "label": LABELS[label],
                    "confidence": round(p, 2),
                    "evidence": _evidence(text, label),
                }
            )
    found.sort(key=lambda f: -f["confidence"])
    emergency = urgent(text)
    if emergency:
        action = "Chuyển người thật ngay, không để trợ lý tự trả lời"
    elif found:
        action = "Nhân viên gọi lại, xác nhận với người bệnh rồi mới cập nhật hồ sơ"
    else:
        action = "Không cần xử lý thêm"
    return {"urgent": emergency, "signals": found, "next_step": action}


def keyword_baseline(text: str) -> set[str]:
    """Cách làm đơn giản nhất: dò từ khóa. Dùng làm mốc để biết mô hình có đáng dùng không."""
    keywords = {
        "tien": ("tien", "vien phi", "no", "vay", "dat", "mac qua"),
        "di_lai": ("xe", "xa", "di lai", "duong"),
        "tinh_than": ("buon", "lo", "khoc", "so", "met moi", "tuyet vong", "ngu"),
        "dung": ("dung", "nghi", "bo", "khong chua", "ve nha"),
    }
    padded = f" {' '.join(strip_accents(text).replace(',', ' ').replace('.', ' ').split())} "
    return {label for label, ks in keywords.items() if any(f" {k} " in padded for k in ks)}
