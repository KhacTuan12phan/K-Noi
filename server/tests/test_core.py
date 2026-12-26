from dataclasses import replace

import pytest

from knoi import funding, kitchen, rides, risk
from knoi.models import RuleError, Shift, Vehicle, load_sample, round_half_up


@pytest.fixture
def data():
    return load_sample()


@pytest.fixture
def hanh(data):
    return data["cases"][0]


def test_round_like_the_browser():
    assert [round_half_up(x) for x in (0.5, 1.5, 2.5, 2.4)] == [1, 2, 3, 2]


def test_demo_story_of_one_patient(hanh):
    """Bảy con số trong video demo: 38, 49, 55, 67, 77 khi hỏi thăm, rồi 41 và 33 khi được giúp."""
    seen = [risk.score(hanh)]
    for change in ({"money_worry": 0.9}, {"travel_difficulty": 1.5}, {"distress": 8}, {"stop_intent": 0.5}):
        hanh = replace(hanh, **change)
        seen.append(risk.score(hanh))
    hanh = replace(hanh, benefit_applied=True)
    hanh, fund_left = funding.approve(hanh, 20_000_000, "Chị Thu")
    seen.append(risk.score(hanh))
    assert (hanh.fund_paid, hanh.gap, fund_left) == (3_500_000, 3_500_000, 16_500_000)
    seen.append(risk.score(replace(hanh, donated=hanh.gap)))
    assert seen == [38, 49, 55, 67, 77, 41, 33]


def test_risk_stays_in_range_and_adds_up(data):
    for case in data["cases"]:
        for answers in ((0, 0, 0, 0), (2, 2, 10, 2)):
            money, travel, distress, stop = answers
            worst = risk.apply_check_in(case, money=money, travel=travel, distress=distress, stop=stop)
            result = risk.explain(worst)
            assert 0 <= result["score"] <= 100
            assert abs(sum(r["points"] for r in result["reasons"]) - result["score"]) <= 1


@pytest.mark.parametrize("field, value", [("money", 3), ("travel", -1), ("distress", 11), ("stop", 9)])
def test_bad_answers_are_rejected(hanh, field, value):
    answers = {"money": 0, "travel": 0, "distress": 0, "stop": 0, field: value}
    with pytest.raises(RuleError):
        risk.apply_check_in(hanh, **answers)


def test_family_without_income_is_scored_not_crashed(hanh):
    assert risk.factors(replace(hanh, monthly_income=0))[0].level == 1.0


def test_check_in_does_not_change_the_original(hanh):
    risk.apply_check_in(hanh, money=2, travel=2, distress=8, stop=1)
    assert risk.score(hanh) == 38


def test_only_a_named_person_can_approve(hanh):
    with pytest.raises(funding.ApprovalError):
        funding.approve(hanh, 20_000_000, "   ")


def test_flagged_or_approved_case_cannot_be_approved(data, hanh):
    flagged = next(c for c in data["cases"] if c.flag)
    with pytest.raises(funding.ApprovalError):
        funding.approve(flagged, 20_000_000, "Chị Thu")
    done, _ = funding.approve(hanh, 20_000_000, "Chị Thu")
    with pytest.raises(funding.ApprovalError):
        funding.approve(done, 20_000_000, "Chị Thu")


def test_fund_never_goes_negative(data):
    fund = 5_000_000
    for case in data["cases"]:
        if not case.flag and not case.approved:
            _, fund = funding.approve(case, fund, "Chị Thu")
            assert fund >= 0


def test_kitchen_keeps_total_portions(data):
    need = kitchen.needs(data["lunch_need"], 5, data["dinner_ratio"])
    moves = kitchen.plan_greedy(data["shifts"], need, 5)
    total = lambda rows: sum(map(sum, rows))
    assert total(kitchen.supply(data["shifts"], 5, moves)) == total(kitchen.supply(data["shifts"], 5)) == 5150
    assert len({m.shift for m in moves}) == len(moves)


@pytest.mark.parametrize("today", range(7))
def test_kitchen_result_does_not_depend_on_the_day(data, today):
    need = kitchen.needs(data["lunch_need"], today, data["dinner_ratio"])
    moves = kitchen.plan_greedy(data["shifts"], need, today)
    assert kitchen.shortage(need, kitchen.supply(data["shifts"], today, moves)) == 503


def test_kitchen_leaves_a_good_plan_alone():
    need = [[100, 100] for _ in range(7)]
    shifts = [Shift(0, (day + 1) % 7, meal, 100) for day in range(7) for meal in range(2)]
    assert kitchen.plan_greedy(shifts, need, today=0) == []


def test_optimal_is_never_worse_than_greedy(data):
    pytest.importorskip("scipy")
    need = kitchen.needs(data["lunch_need"], 5, data["dinner_ratio"])
    moves = kitchen.plan_greedy(data["shifts"], need, 5)
    greedy = kitchen.shortage(need, kitchen.supply(data["shifts"], 5, moves))
    best, _ = kitchen.plan_optimal(data["shifts"], need, 5)
    assert best <= greedy


def test_rides_respect_every_limit(data):
    riders = rides.riders_from_cases(data["cases"]) + data["other_riders"]
    trips, waiting = rides.match(riders, data["vehicles"])
    for t in trips:
        assert t.people <= t.vehicle.seats
        assert t.reclining_used <= t.vehicle.reclining_seats
        assert {(r.route, r.visit_in_days) for r in t.riders} <= {(t.vehicle.route, t.vehicle.visit_in_days)}
    assert sum(len(t.riders) for t in trips) + len(waiting) == len(riders)
    assert sum(t.people for t in trips) == 18


def test_unverified_vehicle_carries_nobody(data):
    riders = rides.riders_from_cases(data["cases"]) + data["other_riders"]
    van = Vehicle("X9", "Xe 7 chỗ", "Chưa xác thực", "Đông", 5, 6, 1, verified=False)
    trips, waiting = rides.match(riders, [van])
    assert trips[0].people == 0 and len(waiting) == len(riders)


def test_pickup_time():
    assert rides.pickup_time(155) == "13:30"
