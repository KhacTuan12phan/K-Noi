"""Mạng ngữ nghĩa: suy đúng, giải thích được, và không bao giờ vượt ràng buộc cứng."""

import random
from dataclasses import replace
from datetime import date

import pytest

from knoi import graph, rides
from knoi.models import Rider, RuleError, Vehicle, load_sample

TODAY = date(2026, 12, 26)
HANH = "KN-0142"


@pytest.fixture
def data():
    return load_sample()


@pytest.fixture
def net(data):
    return graph.build(data["cases"], TODAY, data["kitchens"], data["vehicles"], data["other_riders"])


def used(findings):
    return [f.target.split(":", 1)[1] for f in findings if f.ok]


def why_not(findings):
    return {f.target.split(":", 1)[1]: f.reason for f in findings if not f.ok}


def test_near_poor_benefit_follows_the_date_of_the_visit(net):
    """Cùng một giấy hộ cận nghèo: trước 2026 hưởng 95%, từ 2026 hưởng 100%."""
    now = net.entitlements(HANH)
    assert used(now) == ["can-ngheo-100"]
    assert why_not(now) == {"can-ngheo-95": "Hết hiệu lực ngày 31/12/2025"}
    assert max(f.amount for f in now) == 2_600_000

    before = net.entitlements(HANH, date(2025, 12, 31))
    assert used(before) == ["can-ngheo-95"]
    assert why_not(before) == {"can-ngheo-100": "Có hiệu lực từ ngày 1/1/2026"}
    assert max(f.amount for f in before) == 1_950_000


def test_only_one_clause_is_in_force_on_any_day(net, data):
    for case in data["cases"]:
        for on in (date(2020, 6, 1), date(2025, 12, 31), date(2026, 1, 1), date(2027, 6, 1)):
            found = net.entitlements(case.id, on)
            assert sum(f.ok for f in found) == (1 if found else 0)


def test_expired_paper_gives_nothing(data):
    old = replace(data["cases"][0], paper_valid_to="2026-12-01")
    found = graph.build([old], TODAY).entitlements(HANH)
    assert not used(found) and found[0].reason == "Giấy hết hạn ngày 1/12/2026"


def test_benefits_match_the_sample_records(net, data):
    assert {c.id: net.reason(c.id)["extra_benefit"] for c in data["cases"]} == {
        c.id: c.extra_benefit for c in data["cases"]
    }


def test_sources_respect_conditions_and_consent(data, net):
    hanh = net.sources(HANH)
    assert used(hanh) == ["quy-bv", "quy-nhi", "nha-hao-tam"]
    assert why_not(hanh) == {"quy-nu": "Chỉ nhận: ung thư vú, ung thư cổ tử cung"}
    assert {f.amount for f in hanh if f.ok} == {7_000_000}
    assert used(net.sources("KN-0128")) == ["quy-bv", "quy-nhi", "nha-hao-tam"]

    private = replace(data["cases"][0], share_consent=False)
    found = graph.build([private], TODAY).sources(HANH)
    assert why_not(found)["nha-hao-tam"] == "Người bệnh chưa đồng ý chia sẻ hoàn cảnh"


def test_kitchen_and_vehicle_choices(net):
    assert used(net.kitchens(HANH)) == ["Bếp Cổng Phụ", "Bếp Chùa Làng"]
    assert used(net.vehicles(HANH)) == ["X1"]
    assert why_not(net.vehicles(HANH)) == {"X2": "Chạy Quốc lộ 22 từ Tây Ninh"}


def test_every_conclusion_can_be_traced(net, data):
    """Mỗi bước trên đường đi phải là một cạnh có thật trong mạng."""
    for case in data["cases"]:
        for kind in ("clauses", "sources", "kitchens", "vehicles"):
            for f in net.reason(case.id)[kind]:
                assert f["why"] and (f["ok"] or f["reason"])
                assert all(net.g.has_edge(h["source"], h["target"], key=h["relation"]) for h in f["path"])


def test_words_become_edges_then_support(net):
    from knoi import signals

    net.add_signals(HANH, signals.analyse("Đợt này chắc tôi xin nghỉ ở nhà ít bữa, tiền chưa lo kịp.")["signals"])
    assert "Nhân viên gọi lại sớm" in [f.label for f in net.supports(HANH)]


def test_ontology_rejects_nonsense(net):
    with pytest.raises(RuleError):
        net.link(f"case:{HANH}", "cooks", "diet:mềm")
    with pytest.raises(RuleError):
        net.link(f"case:{HANH}", "khong_co", "diet:mềm")
    with pytest.raises(RuleError):
        net.add("x:1", "loai_la", "x")


def test_network_does_not_change_the_ride_plan(net, data):
    riders = rides.riders_from_cases(data["cases"]) + data["other_riders"]
    allowed = graph.ride_candidates(net, riders)
    assert rides.match(riders, data["vehicles"], allowed) == rides.match(riders, data["vehicles"])


def test_no_trip_breaks_a_hard_constraint():
    """200 tình huống ngẫu nhiên, gồm cả xe chưa xác thực và xe thiếu ghế ngả."""
    rng = random.Random(11)
    for _ in range(200):
        routes, days = ["QL14", "QL22", "QL51"], [3, 4, 5]
        vehicles = [
            Vehicle(f"X{i}", "Xe", "", rng.choice(routes), rng.choice(days), rng.choice([4, 6, 15]), rng.randrange(3), rng.random() < 0.8)
            for i in range(4)
        ]
        riders = [
            Rider(f"R{i}", "", 100, rng.choice(routes), rng.choice(days), rng.randrange(1, 4), rng.randrange(2), rng.randrange(100))
            for i in range(20)
        ]
        net = graph.build([], TODAY, vehicles=vehicles, riders=riders)
        trips, waiting = rides.match(riders, vehicles, graph.ride_candidates(net, riders))
        assert sum(len(t.riders) for t in trips) + len(waiting) == len(riders)
        for t in trips:
            assert not t.riders or t.vehicle.verified
            assert t.people <= t.vehicle.seats and t.reclining_used <= t.vehicle.reclining_seats
            assert all((r.route, r.visit_in_days) == (t.vehicle.route, t.vehicle.visit_in_days) for r in t.riders)


def test_api_reason(monkeypatch):
    from fastapi.testclient import TestClient

    from knoi import api

    monkeypatch.delenv("KNOI_STAFF_KEY", raising=False)
    api.store.reset()
    client = TestClient(api.app)
    body = {"said": "Tôi chưa biết xoay tiền ở đâu cho đợt này."}
    result = client.post(f"/api/cases/{HANH}/reason", json=body).json()
    assert result["extra_benefit"] == 2_600_000
    assert "Viện phí" in [s["label"] for s in result["supports"]]
    old = client.post(f"/api/cases/{HANH}/reason", json={"on": "2025-12-20"}).json()
    assert old["extra_benefit"] == 1_950_000
    assert client.post("/api/cases/KHONG-CO/reason", json={}).status_code == 404
    assert client.get("/api/network").json()["relations"] == 22

    monkeypatch.setenv("KNOI_STAFF_KEY", "khoa")
    assert client.post(f"/api/cases/{HANH}/reason", json={}).status_code == 401


def test_vnpt_services_bring_facts_in_but_decide_nothing(net):
    services = [n for n, d in net.g.nodes(data=True) if d["kind"] == "service"]
    assert sorted(services) == ["service:ekyc", "service:smartbot", "service:smartreader", "service:smartvoice"]
    assert all(net.g.out_degree(n) for n in services) and not any(net.g.in_degree(n) for n in services)
    # SmartReader và eKYC không đọc chung thứ gì
    reads = {t for t, _ in net.out("service:smartreader", "reads")}
    assert reads.isdisjoint(t for t, _ in net.out("service:ekyc", "verifies"))
    found = [*net.entitlements(HANH), *net.sources(HANH), *net.kitchens(HANH), *net.vehicles(HANH)]
    assert not any("service:" in hop.source + hop.target for f in found for hop in f.path)
