"""Giao diện web và máy chủ phải tính ra cùng một kết quả trên cùng dữ liệu mẫu."""

import json
import shutil
import subprocess
from datetime import date
from pathlib import Path

import pytest

from knoi import funding, graph, kitchen, rides, risk, signals
from knoi.models import load_sample

ROOT = Path(__file__).resolve().parents[2]
FRIDAY = 5
TODAY = date(2026, 12, 25)  # đúng thứ Sáu này, web_core.cjs cũng đặt như vậy


@pytest.fixture(scope="module")
def web():
    if not shutil.which("node"):
        pytest.skip("Cần Node.js để chạy bản web")
    script = Path(__file__).with_name("web_core.cjs")
    done = subprocess.run(["node", str(script)], capture_output=True, text=True, encoding="utf-8", check=True)
    return json.loads(done.stdout)


@pytest.fixture(scope="module")
def data():
    return load_sample()


def test_risk(web, data):
    assert {c.id: risk.score(c) for c in data["cases"]} == web["risk"]


def test_kitchen(web, data):
    need = kitchen.needs(data["lunch_need"], FRIDAY, data["dinner_ratio"])
    moves = kitchen.plan_greedy(data["shifts"], need, FRIDAY)
    assert [[m.shift, *m.to] for m in moves] == web["moves"]
    before = kitchen.shortage(need, kitchen.supply(data["shifts"], FRIDAY))
    after = kitchen.shortage(need, kitchen.supply(data["shifts"], FRIDAY, moves))
    assert [before, after] == web["shortage"]


def test_rides(web, data):
    riders = rides.riders_from_cases(data["cases"]) + data["other_riders"]
    trips, waiting = rides.match(riders, data["vehicles"])
    assert [[r.id for r in t.riders] for t in trips] == web["trips"]
    assert [r.id for r in waiting] == web["waiting"]


def test_funding(web, data):
    result = funding.compare(data["cases"], data["simulated_donation"])
    assert [result["covered_by_popularity"], result["covered_by_risk"]] == web["covered"]
    assert result["excess_by_popularity"] == web["excess"]


def test_web_uses_the_same_knowledge(web):
    """Hỏng ở đây nghĩa là đã sửa ontology.json mà quên chạy: python -m knoi.export_web"""
    assert web["knowledge"] == graph.ontology()


@pytest.mark.parametrize("key, on", [("hen", None), ("2025-12-20", date(2025, 12, 20))])
def test_semantic_network(web, data, key, on):
    """Mọi kết luận, đường đi, số tiền và lý do loại phải giống hệt nhau trên cả chín ca."""
    net = graph.build(data["cases"], TODAY, data["kitchens"], data["vehicles"], data["other_riders"])
    assert [net.size()["nodes"], net.size()["edges"]] == web["size"]
    for case in data["cases"]:
        mine = {"extra": net.reason(case.id, on)["extra_benefit"]}
        for kind in ("clauses", "sources", "kitchens", "vehicles", "supports"):
            mine[kind] = [
                {
                    **{k: f[k] for k in ("target", "label", "ok", "reason", "amount")},
                    "path": [[h["source"], h["relation"], h["target"]] for h in f["path"]],
                }
                for f in net.reason(case.id, on)[kind]
            ]
        assert mine == web["reason"][key][case.id]


def test_measured_figures_of_each_api():
    """Số đo từng API trên web phải có trong báo cáo."""
    page = (ROOT / "js" / "api-vnpt.js").read_text(encoding="utf-8")
    for folder, web, report in (
        ("voice", "109/120", "| Cộng | 109/120 (91%) | **3/18** |"),
        ("bot", "22/24", "nêu đúng ý chính | 22/24 |"),
        ("bot", "6/6 câu", "thay vì đoán | 6/6 |"),
        ("papers", "87/99", "| Trường đọc đúng | 87/99 |"),
        ("papers", "30 trường nhờ người xem", "| Trường phải nhờ người xem | 30/99 |"),
    ):
        assert web in page and report in (ROOT / "server" / "ml" / folder / "report.md").read_text(encoding="utf-8"), (folder, web)


def test_saved_smartbot_answers_still_give_the_reported_score():
    from ml.bot import evaluate

    saved = json.loads((evaluate.HERE / "answers.json").read_text(encoding="utf-8"))
    assert evaluate.markdown(evaluate.questions(), saved) == (evaluate.HERE / "report.md").read_text(encoding="utf-8")


def test_measured_figures_on_the_web_match_the_report():
    """Đo lại mà quên sửa trang thì test này báo."""
    page = (ROOT / "js" / "man-hinh-ai.js").read_text(encoding="utf-8")
    s = json.loads((ROOT / "server" / "ml" / "report.json").read_text(encoding="utf-8"))["signals"]
    model, vn = s["model"], lambda v: f"{v:.2f}".replace(".", ",")
    for key, name in signals.LABELS.items():
        c = model["labels"][key]
        assert f"['{name}', {c['tp']}, {c['fp']}, {c['fn']}, {c['tn']}]" in page
    for f1, words, key in (
        (model["labels"]["dung"]["f1"], s["keywords"]["labels"]["dung"]["f1"], "dung"),
        (model["macro_f1"], s["keywords"]["macro_f1"], "macro"),
    ):
        low, high = s["interval_95"][key]
        assert f"'F1 {vn(f1)}', 'dò từ khóa {vn(words)}', '{s['test_size']} câu thử, khoảng tin cậy 95%: {vn(low)} đến {vn(high)}" in page
    assert f"báo nhầm {model['false_alarms']}/{model['quiet']}</b>" in page
    assert f"bỏ sót hoàn toàn {model['missed']}/{model['needy']}</b>" in page
