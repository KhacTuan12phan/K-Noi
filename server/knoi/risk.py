"""Chấm nguy cơ bỏ điều trị, thang 0 đến 100.

Dùng luật có trọng số thay vì mô hình học máy, vì hai lý do:
- Chưa có dữ liệu bỏ điều trị của bệnh viện để huấn luyện.
- Nhân viên công tác xã hội phải thấy và sửa được từng yếu tố.

Các trọng số là giả định ban đầu, cần hiệu chỉnh bằng dữ liệu bệnh viện.
"""

from __future__ import annotations

from dataclasses import dataclass, replace

from .models import Case, RuleError, clamp, round_half_up

WEIGHTS = {"money": 35, "distance": 20, "distress": 25, "adherence": 20}
HIGH, MEDIUM = 65, 40

ANSWER_VALUES = {
    "money": (0.0, 0.6, 0.9),  # lo đủ rồi, còn thiếu một ít, chưa biết xoay đâu
    "travel": (0.4, 1.0, 1.5),  # có người đưa, đi xe khách, chưa có cách đi
    "stop": (0.0, 0.5, 1.0),  # không, có lúc, đang định dừng
}

FAR_KM = 180  # xa cỡ này thì tính đủ điểm quãng đường: vùng Đông Nam Bộ về TP.HCM


@dataclass(frozen=True)
class Factor:
    key: str
    label: str
    weight: int
    level: float

    @property
    def points(self) -> float:
        return self.weight * self.level


def factors(case: Case) -> list[Factor]:
    gap = case.gap
    money = 0.0
    if gap:
        # Lời người bệnh tự nói chỉ có tác dụng trước khi gói hỗ trợ được duyệt.
        worry = 0.0 if case.approved else case.money_worry
        # Không có thu nhập thì thiếu bao nhiêu cũng là thiếu hẳn.
        need = gap / (case.monthly_income * 3) if case.monthly_income else 1.0
        money = clamp(max(need, worry))
    ride_booked = case.approved and case.wants.get("ride", False) and not case.ride_waiting
    distance = clamp(case.km / FAR_KM * case.travel_difficulty) * (0.2 if ride_booked else 1)
    return [
        Factor("money", "Tiền còn thiếu so với thu nhập 3 tháng", WEIGHTS["money"], money),
        Factor("distance", "Quãng đường và cách đi lại", WEIGHTS["distance"], distance),
        Factor("distress", "Mức nặng lòng tự chấm 0 đến 10", WEIGHTS["distress"], case.distress / 10),
        Factor(
            "adherence",
            "Từng trễ hẹn, từng nghĩ tới dừng",
            WEIGHTS["adherence"],
            clamp(case.missed_visits * 0.3 + case.stop_intent),
        ),
    ]


def score(case: Case) -> int:
    return round_half_up(sum(f.points for f in factors(case)))


def level(points: int) -> str:
    return "cao" if points >= HIGH else "vừa" if points >= MEDIUM else "thấp"


def explain(case: Case) -> dict:
    """Điểm kèm lý do, yếu tố nặng nhất đứng trước."""
    points = score(case)
    ordered = sorted(factors(case), key=lambda f: -f.points)
    return {
        "score": points,
        "level": level(points),
        "reasons": [
            {"key": f.key, "label": f.label, "points": round(f.points, 1), "max": f.weight} for f in ordered
        ],
    }


def apply_check_in(case: Case, *, money: int, travel: int, distress: int, stop: int) -> Case:
    """Ghi bốn câu trả lời của buổi hỏi thăm. Trả về bản sao, không sửa ca gốc."""
    if not 0 <= distress <= 10:
        raise RuleError("Mức nặng lòng phải từ 0 đến 10")
    for name, choice in (("money", money), ("travel", travel), ("stop", stop)):
        if choice not in (0, 1, 2):
            raise RuleError(f"Câu trả lời '{name}' phải là 0, 1 hoặc 2")
    return replace(
        case,
        money_worry=ANSWER_VALUES["money"][money],
        travel_difficulty=ANSWER_VALUES["travel"][travel],
        distress=distress,
        stop_intent=ANSWER_VALUES["stop"][stop],
    )
