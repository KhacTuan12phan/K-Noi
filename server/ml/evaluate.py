"""Đo chất lượng các phần AI và thuật toán, ghi ra ml/report.md và ml/report.json.

Chạy từ thư mục server:  python -m ml.evaluate
"""

from __future__ import annotations

import json
import random
import statistics
from pathlib import Path

from knoi import kitchen, policy, rides, signals
from knoi.models import Shift, load_sample

from .dataset import DATA, load

HERE = Path(__file__).parent


def _scores(predicted: list[set[str]], truth: list[set[str]]) -> dict:
    out, f1s = {}, []
    for label in signals.LABELS:
        tp = sum(label in p and label in t for p, t in zip(predicted, truth))
        fp = sum(label in p and label not in t for p, t in zip(predicted, truth))
        fn = sum(label not in p and label in t for p, t in zip(predicted, truth))
        f1 = 2 * tp / (2 * tp + fp + fn) if tp else 0.0
        out[label] = {
            "precision": round(tp / (tp + fp), 2) if tp + fp else 0.0,
            "recall": round(tp / (tp + fn), 2) if tp + fn else 0.0,
            "f1": round(f1, 2),
        }
        f1s.append(f1)
    quiet = [p for p, t in zip(predicted, truth) if not t]
    return {
        "labels": out,
        "macro_f1": round(statistics.mean(f1s), 3),
        "false_alarm_rate": round(sum(bool(p) for p in quiet) / len(quiet), 2),
    }


def eval_signals() -> dict:
    rows = load("test.txt")
    truth = [t for _, t in rows]
    model = [{s["signal"] for s in signals.analyse(text)["signals"]} for text, _ in rows]
    baseline = [signals.keyword_baseline(text) for text, _ in rows]
    return {
        "train_size": signals.load_model()["train_size"],
        "test_size": len(rows),
        "model": _scores(model, truth),
        "keywords": _scores(baseline, truth),
    }


def eval_policy() -> dict:
    top1 = top3 = answerable = refused = out_of_scope = 0
    for line in (DATA / "policy_questions.txt").read_text(encoding="utf-8").splitlines():
        if not line.strip() or line.startswith("#"):
            continue
        expected, question = (part.strip() for part in line.split("|", 1))
        found = [hit["id"] for hit in policy.search(question, limit=3)]
        if expected == "-":
            out_of_scope += 1
            refused += not found
        else:
            answerable += 1
            top1 += found[:1] == [expected]
            top3 += expected in found
    return {
        "answerable": answerable,
        "recall_at_1": round(top1 / answerable, 2),
        "recall_at_3": round(top3 / answerable, 2),
        "out_of_scope": out_of_scope,
        "refused": refused,
    }


def eval_kitchen(trials: int = 60) -> dict:
    data = load_sample()
    need = kitchen.needs(data["lunch_need"], today=5, dinner_ratio=data["dinner_ratio"])
    shifts = data["shifts"]
    before = kitchen.shortage(need, kitchen.supply(shifts, 5))
    greedy = kitchen.plan_greedy(shifts, need, 5)
    after = kitchen.shortage(need, kitchen.supply(shifts, 5, greedy))
    same_moves, _ = kitchen.plan_optimal(shifts, need, 5, max_moves=len(greedy))
    best, best_moves = kitchen.plan_optimal(shifts, need, 5)

    rng, gaps, cut = random.Random(7), [], []
    for _ in range(trials):
        lunch = [rng.randrange(250, 600, 10) for _ in range(7)]
        demand = kitchen.needs(lunch, 5)
        random_shifts = [
            Shift(rng.randrange(3), rng.choice([0, 0, 6, 6, 1, 2, 3, 4, 5]), rng.randrange(2), rng.choice([150, 200, 250, 300]))
            for _ in range(22)
        ]
        start = kitchen.shortage(demand, kitchen.supply(random_shifts, 5))
        moves = kitchen.plan_greedy(random_shifts, demand, 5)
        got = kitchen.shortage(demand, kitchen.supply(random_shifts, 5, moves))
        limit, _ = kitchen.plan_optimal(random_shifts, demand, 5, max_moves=len(moves))
        gaps.append(got - limit)
        cut.append((start - got) / (start - limit) if start > limit else 1.0)
    return {
        "sample": {
            "before": before, "greedy": after, "greedy_moves": len(greedy),
            "optimal_same_moves": same_moves, "optimal": best, "optimal_moves": len(best_moves),
        },
        "random": {
            "trials": trials,
            "share_of_optimal_gain": round(statistics.mean(cut), 3),
            "worst_share": round(min(cut), 3),
            "mean_extra_shortage": round(statistics.mean(gaps), 1),
        },
    }


def eval_rides() -> dict:
    data = load_sample()
    riders = rides.riders_from_cases(data["cases"]) + data["other_riders"]
    trips, _ = rides.match(riders, data["vehicles"])
    full = [rides.fill_first(riders, v) for v in data["vehicles"]]
    return {
        "people_waiting": sum(r.party_size for r in riders),
        "by_risk": sum(t.people for t in trips),
        "fill_first": sum(r.party_size for g in full for r in g),
        "seats": sum(v.seats for v in data["vehicles"]),
    }


def vn(value: float) -> str:
    return f"{value:g}".replace(".", ",")


def markdown(r: dict) -> str:
    s, p, k, x = r["signals"], r["policy"], r["kitchen"], r["rides"]
    m, b = s["model"], s["keywords"]
    lines = [
        "# Kết quả đo",
        "",
        "Sinh bởi `python -m ml.evaluate`. Mọi câu thử và câu hỏi đều do nhóm tự soạn với trợ giúp của AI, "
        "**không phải lời người bệnh thật**. Các con số cho biết quy trình đo chạy được, chưa chứng minh chất lượng khi dùng ở bệnh viện.",
        "",
        "## Đọc tín hiệu từ lời người bệnh",
        "",
        f"Huấn luyện trên {s['train_size']} câu, kiểm tra trên {s['test_size']} câu soạn riêng.",
        "",
        "| Tín hiệu | Đúng khi báo | Bắt được | F1 mô hình | F1 dò từ khóa |",
        "|---|---|---|---|---|",
    ]
    for key, name in signals.LABELS.items():
        a = m["labels"][key]
        lines.append(f"| {name} | {vn(a['precision'])} | {vn(a['recall'])} | {vn(a['f1'])} | {vn(b['labels'][key]['f1'])} |")
    lines += [
        f"| **Trung bình** | | | **{vn(m['macro_f1'])}** | **{vn(b['macro_f1'])}** |",
        "",
        f"Tỷ lệ báo nhầm trên câu không có tín hiệu: mô hình {vn(m['false_alarm_rate'])}, dò từ khóa {vn(b['false_alarm_rate'])}.",
        "",
        "## Tra cứu quyền lợi",
        "",
        f"- Câu hỏi trong phạm vi: {p['answerable']}. Đúng ngay kết quả đầu: {vn(p['recall_at_1'])}. Có trong 3 kết quả đầu: {vn(p['recall_at_3'])}.",
        f"- Câu hỏi ngoài phạm vi: {p['out_of_scope']}. Từ chối trả lời đúng: {p['refused']}.",
        "",
        "## Dàn lịch bếp",
        "",
        "| Cách làm | Suất thiếu trong 7 ngày | Số lần đổi ca |",
        "|---|---|---|",
        f"| Lịch cũ | {k['sample']['before']} | 0 |",
        f"| Thuật toán đang dùng | {k['sample']['greedy']} | {k['sample']['greedy_moves']} |",
        f"| Tối ưu, cùng số lần đổi | {k['sample']['optimal_same_moves']} | {k['sample']['greedy_moves']} |",
        f"| Tối ưu, không giới hạn | {k['sample']['optimal']} | {k['sample']['optimal_moves']} |",
        "",
        f"Trên {k['random']['trials']} lịch ngẫu nhiên, thuật toán đang dùng đạt trung bình {vn(round(k['random']['share_of_optimal_gain'] * 100, 1))}% "
        f"mức cải thiện tối đa với cùng số lần đổi ca, thấp nhất {vn(round(k['random']['worst_share'] * 100, 1))}%.",
        "",
        "## Ghép xe",
        "",
        f"Ưu tiên nguy cơ chở được {x['by_risk']}/{x['people_waiting']} người. Nếu chỉ lo lấp đầy xe thì được {x['fill_first']} người. "
        "Nhóm chọn ưu tiên nguy cơ và chấp nhận phần chênh này.",
        "",
    ]
    return "\n".join(lines)


def main() -> None:
    report = {"signals": eval_signals(), "policy": eval_policy(), "kitchen": eval_kitchen(), "rides": eval_rides()}
    (HERE / "report.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    text = markdown(report)
    (HERE / "report.md").write_text(text, encoding="utf-8")
    print(text)


if __name__ == "__main__":
    main()
