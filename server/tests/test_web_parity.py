"""Giao diện web và máy chủ phải tính ra cùng một kết quả trên cùng dữ liệu mẫu."""

import json
import shutil
import subprocess
from pathlib import Path

import pytest

from knoi import funding, kitchen, rides, risk
from knoi.models import load_sample

FRIDAY = 5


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
