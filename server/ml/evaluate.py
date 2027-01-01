"""Đo chất lượng các phần AI và thuật toán, ghi ra ml/report.md và ml/report.json.

Chạy từ thư mục server:  python -m ml.evaluate
"""

from __future__ import annotations

import json
import random
import statistics
import time
from dataclasses import replace
from datetime import date
from pathlib import Path

from knoi import graph, kitchen, policy, rides, signals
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
            "tp": tp, "fp": fp, "fn": fn, "tn": len(truth) - tp - fp - fn,
        }
        f1s.append(f1)
    quiet = [p for p, t in zip(predicted, truth) if not t]
    needy = [p for p, t in zip(predicted, truth) if t]
    return {
        "labels": out,
        "macro_f1": round(statistics.mean(f1s), 3),
        "false_alarm_rate": round(sum(bool(p) for p in quiet) / len(quiet), 2),
        "false_alarms": sum(bool(p) for p in quiet),
        "quiet": len(quiet),
        "missed": sum(not p for p in needy),
        "needy": len(needy),
    }


def _intervals(predicted: list[set[str]], truth: list[set[str]], rounds: int = 2000) -> dict:
    """Khoảng tin cậy 95% của F1: bốc lại tập thử có hoàn lại nhiều lần. Ít câu thử thì khoảng này rộng."""
    rng, n, draws = random.Random(7), len(truth), {"macro": [], **{k: [] for k in signals.LABELS}}
    for _ in range(rounds):
        pick = [rng.randrange(n) for _ in range(n)]
        f1s = []
        for label in signals.LABELS:
            hit = sum(label in predicted[i] and label in truth[i] for i in pick)
            wrong = sum((label in predicted[i]) != (label in truth[i]) for i in pick)
            f1s.append(2 * hit / (2 * hit + wrong) if hit else 0.0)
            draws[label].append(f1s[-1])
        draws["macro"].append(statistics.mean(f1s))
    return {k: [round(sorted(v)[int(rounds * q)], 2) for q in (0.025, 0.975)] for k, v in draws.items()}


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
        "interval_95": _intervals(model, truth),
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


def eval_network() -> dict:
    """Chọn đúng điều khoản theo ngày khám: tìm theo chữ so với đi trên mạng ngữ nghĩa."""
    rows = [
        [part.strip() for part in line.split("|")]
        for line in (DATA / "entitlement_cases.txt").read_text(encoding="utf-8").splitlines()
        if line.strip() and not line.startswith("#")
    ]
    clauses = {c["id"]: c for c in graph.ontology()["clauses"]}
    data = load_sample()
    sample = data["cases"][0]
    changed = right_text = right_dated = right_graph = right_text_changed = right_dated_changed = 0
    for day, paper, expected, question in rows:
        on, want = date.fromisoformat(day), clauses[expected]["policy"]
        top = lambda **k: [h["id"] for h in policy.search(question, limit=1, **k)] == [want]
        net = graph.build([replace(sample, paper=paper, paper_valid_to="")], on)
        found = [f.target for f in net.entitlements(sample.id, on) if f.ok]
        text, dated = top(check_dates=False), top(on=on)
        right_text += text
        right_dated += dated
        right_graph += found == [f"clause:{expected}"]
        if clauses[expected]["to"] or clauses[expected].get("replaces"):
            changed += 1
            right_text_changed += text
            right_dated_changed += dated

    many = [replace(random.Random(i).choice(data["cases"]), id=f"T{i}") for i in range(1000)]
    start = time.perf_counter()
    net = graph.build(many, date(2026, 12, 26), data["kitchens"], data["vehicles"])
    built = time.perf_counter() - start
    start = time.perf_counter()
    for case in many[:200]:
        net.reason(case.id)
    size = graph.build(data["cases"], date(2026, 12, 26), data["kitchens"], data["vehicles"], data["other_riders"]).size()
    return {
        "scenarios": len(rows), "changed": changed,
        "text": right_text, "text_changed": right_text_changed,
        "text_with_dates": right_dated, "text_with_dates_changed": right_dated_changed,
        "network": right_graph, "size": size,
        "build_1000_cases_ms": round(built * 1000), "reason_one_case_ms": round((time.perf_counter() - start) * 5, 1),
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
    s, p, n, k, x = r["signals"], r["policy"], r["network"], r["kitchen"], r["rides"]
    m, b = s["model"], s["keywords"]

    def span(key: str) -> str:
        return " đến ".join(vn(v) for v in s["interval_95"][key])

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
        "| Tín hiệu | Đúng khi báo | Bắt được | F1 mô hình | Khoảng tin cậy 95% | F1 dò từ khóa |",
        "|---|---|---|---|---|---|",
    ]
    for key, name in signals.LABELS.items():
        a = m["labels"][key]
        lines.append(f"| {name} | {vn(a['precision'])} | {vn(a['recall'])} | {vn(a['f1'])} | {span(key)} | {vn(b['labels'][key]['f1'])} |")
    lines += [
        f"| **Trung bình** | | | **{vn(m['macro_f1'])}** | {span('macro')} | **{vn(b['macro_f1'])}** |",
        "",
        f"Tỷ lệ báo nhầm trên câu không có tín hiệu: mô hình {vn(m['false_alarm_rate'])}, dò từ khóa {vn(b['false_alarm_rate'])}.",
        "",
        "### Ma trận nhầm lẫn của mô hình",
        "",
        f"Mỗi dòng đếm đủ {s['test_size']} câu. Một câu có thể mang nhiều tín hiệu.",
        "",
        "| Tín hiệu | Bắt đúng (TP) | Báo nhầm (FP) | Bỏ sót (FN) | Đúng khi không báo (TN) |",
        "|---|---|---|---|---|",
        *(
            f"| {name} | {c['tp']} | {c['fp']} | {c['fn']} | {c['tn']} |"
            for name, c in ((name, m["labels"][key]) for key, name in signals.LABELS.items())
        ),
        "",
        f"- Báo nhầm: {m['false_alarms']}/{m['quiet']} câu không có tín hiệu bị báo có ít nhất một tín hiệu.",
        f"- Bỏ sót hoàn toàn: {m['missed']}/{m['needy']} câu có tín hiệu nhưng mô hình không báo gì.",
        "",
        "Bộ thử tăng từ 56 lên 150 câu ngày 1/1/2027 theo góp ý của mentor. 94 câu mới được gắn nhãn trước khi cho mô hình đọc, 12 câu gần giống "
        "tập huấn luyện đã bị thay, và chỉ đo một lần; mô hình và ngưỡng giữ nguyên. Trên 56 câu cũ, trung bình là 0,736 và ý dừng điều trị là 0,87: "
        "thêm câu thử không làm mô hình giỏi hơn, chỉ làm con số đáng tin hơn.",
        "",
        "Nhãn do nhóm tự gắn, chưa được người có chuyên môn rà soát.",
        "",
        "## Tra cứu quyền lợi",
        "",
        f"- Câu hỏi trong phạm vi: {p['answerable']}. Đúng ngay kết quả đầu: {vn(p['recall_at_1'])}. Có trong 3 kết quả đầu: {vn(p['recall_at_3'])}.",
        f"- Câu hỏi ngoài phạm vi: {p['out_of_scope']}. Từ chối trả lời đúng: {p['refused']}.",
        "",
        "## Mạng ngữ nghĩa",
        "",
        f"{n['scenarios']} tình huống tự soạn, mỗi tình huống có một ngày khám. {n['changed']} tình huống thuộc nhóm đổi mức hưởng từ 01/01/2026.",
        "",
        "| Cách chọn điều khoản | Đúng | Đúng ở nhóm đổi mức hưởng |",
        "|---|---|---|",
        f"| Tìm theo chữ, không xét ngày | {n['text']}/{n['scenarios']} | {n['text_changed']}/{n['changed']} |",
        f"| Tìm theo chữ, có lọc ngày hiệu lực | {n['text_with_dates']}/{n['scenarios']} | {n['text_with_dates_changed']}/{n['changed']} |",
        f"| Đi trên mạng ngữ nghĩa | {n['network']}/{n['scenarios']} | {n['changed'] if n['network'] == n['scenarios'] else '-'}/{n['changed']} |",
        "",
        "Mạng nhận loại giấy tờ, hai cách kia nhận câu hỏi. Mạng đúng hết là do luật được khai đúng, nên con số này đo cái giá của việc "
        "chỉ tìm theo chữ, không đo chất lượng đọc giấy tờ. Sai sót khi dùng thật sẽ đến từ bước đọc giấy tờ và bước nhập điều khoản.",
        "",
        f"Mạng của dữ liệu mẫu có {n['size']['nodes']} nút, {n['size']['edges']} cạnh, {n['size']['node_types']} loại nút, {n['size']['relations']} loại quan hệ (gồm 4 nút dịch vụ VNPT, không tham gia suy luận). "
        f"Dựng mạng cho 1.000 ca mất {n['build_1000_cases_ms']} ms, suy luận một ca mất {vn(n['reason_one_case_ms'])} ms trên máy đo.",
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
    report = {"signals": eval_signals(), "policy": eval_policy(), "network": eval_network(), "kitchen": eval_kitchen(), "rides": eval_rides()}
    (HERE / "report.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    text = markdown(report)
    (HERE / "report.md").write_text(text, encoding="utf-8")
    print(text)


if __name__ == "__main__":
    main()
