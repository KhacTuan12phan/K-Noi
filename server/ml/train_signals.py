"""Huấn luyện mô hình đọc tín hiệu và xuất trọng số ra JSON.

Chạy từ thư mục server:  python -m ml.train_signals

Độ mạnh của điều chuẩn (C) và ngưỡng được chọn bằng kiểm định chéo trên tập huấn luyện.
Tập kiểm tra không được đụng tới ở bước này.
"""

import json
import warnings

import numpy as np
from sklearn.feature_extraction import DictVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import f1_score
from sklearn.model_selection import KFold, cross_val_predict
from sklearn.multiclass import OneVsRestClassifier

from knoi.models import DATA_DIR
from knoi.signals import LABELS, features

from .dataset import load

SEED = 7


def build(c: float) -> OneVsRestClassifier:
    return OneVsRestClassifier(LogisticRegression(C=c, class_weight="balanced", max_iter=2000))


def main() -> None:
    warnings.filterwarnings("ignore", category=FutureWarning)
    rows, names = load("train.txt"), list(LABELS)
    vectorizer = DictVectorizer()
    x = vectorizer.fit_transform([features(t) for t, _ in rows])
    y = np.array([[int(n in labels) for n in names] for _, labels in rows])
    folds = KFold(5, shuffle=True, random_state=SEED)

    best = (-1.0, 0.0, 0.0)
    for c in (1, 3, 10, 30, 100):
        p = cross_val_predict(build(c), x, y, cv=folds, method="predict_proba")
        for threshold in (0.35, 0.4, 0.45, 0.5, 0.55):
            f1 = f1_score(y, p >= threshold, average="macro", zero_division=0)
            if f1 > best[0] + 1e-9:
                best = (f1, c, threshold)
    f1, c, threshold = best
    print(f"Kiểm định chéo 5 phần: F1 trung bình {f1:.3f}, C={c}, ngưỡng={threshold}")

    model = build(c).fit(x, y)
    keys = vectorizer.get_feature_names_out()
    out = {
        "note": "Sinh bởi ml/train_signals.py. Huấn luyện trên câu tự soạn, chưa dùng cho người bệnh thật.",
        "threshold": threshold,
        "cv_macro_f1": round(f1, 3),
        "train_size": len(rows),
        "labels": {
            name: {
                "bias": round(float(m.intercept_[0]), 5),
                "weights": {k: round(float(w), 4) for k, w in zip(keys, m.coef_[0]) if abs(w) >= 0.02},
            }
            for name, m in zip(names, model.estimators_)
        },
    }
    path = DATA_DIR / "signal_model.json"
    path.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"Đã ghi {path.name}, {path.stat().st_size // 1024} KB")


if __name__ == "__main__":
    main()
