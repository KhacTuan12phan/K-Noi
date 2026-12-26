"""Ghép người bệnh vào các chuyến xe 0đ.

Người có nguy cơ bỏ điều trị cao hơn được xếp trước. Cách này không phải lúc nào
cũng lấp đầy xe nhất, và đó là lựa chọn có chủ ý: xem hàm fill_first.
"""

from __future__ import annotations

from dataclasses import dataclass, field, replace
from itertools import combinations
from typing import Mapping, Sequence

from . import risk
from .models import Case, Rider, Vehicle

MIN_KM = 60


@dataclass
class Trip:
    vehicle: Vehicle
    riders: list[Rider] = field(default_factory=list)

    @property
    def people(self) -> int:
        return sum(r.party_size for r in self.riders)

    @property
    def reclining_used(self) -> int:
        return sum(r.reclining_seats for r in self.riders)

    def fits(self, rider: Rider) -> bool:
        v = self.vehicle
        return (
            v.verified
            and v.route == rider.route
            and v.visit_in_days == rider.visit_in_days
            and self.people + rider.party_size <= v.seats
            and self.reclining_used + rider.reclining_seats <= v.reclining_seats
        )


def riders_from_cases(cases: Sequence[Case]) -> list[Rider]:
    """Ca nào đủ xa, có đăng ký xe và chưa có người nhà đưa."""
    return [
        Rider(
            id=c.id,
            pickup=c.pickup,
            km=c.km,
            route=c.route,
            visit_in_days=c.visit_in_days,
            party_size=c.party_size,
            reclining_seats=c.reclining_seats,
            risk=risk.score(replace(c, approved=False)),
        )
        for c in cases
        if c.km >= MIN_KM and not c.flag and c.wants.get("ride") and c.travel_difficulty >= 1
    ]


def match(
    riders: Sequence[Rider], vehicles: Sequence[Vehicle], allowed: Mapping[str, set[str]] | None = None
) -> tuple[list[Trip], list[Rider]]:
    """Trả về các chuyến đã xếp và những người còn chờ xe.

    allowed là tập xe mà mạng ngữ nghĩa cho phép từng người đi (graph.ride_candidates).
    """
    trips = [Trip(v) for v in vehicles]
    waiting = []
    for rider in sorted(riders, key=lambda r: -r.risk):
        trip = next(
            (t for t in trips if (allowed is None or t.vehicle.id in allowed[rider.id]) and t.fits(rider)), None
        )
        if trip:
            trip.riders.append(rider)
        else:
            waiting.append(rider)
    return trips, waiting


def fill_first(riders: Sequence[Rider], vehicle: Vehicle) -> list[Rider]:
    """Nhóm chở được nhiều người nhất trên một xe, không xét nguy cơ.

    Chỉ dùng để so sánh: cho biết ưu tiên nguy cơ phải đánh đổi mấy chỗ ngồi.
    """
    pool = [r for r in riders if Trip(vehicle).fits(r)]
    best: tuple[Rider, ...] = ()
    for size in range(1, len(pool) + 1):
        for group in combinations(pool, size):
            seats = sum(r.party_size for r in group)
            reclining = sum(r.reclining_seats for r in group)
            if seats <= vehicle.seats and reclining <= vehicle.reclining_seats:
                if seats > sum(r.party_size for r in best):
                    best = group
    return list(best)


def pickup_time(km: int, arrive_minutes: int = 17 * 60, speed_kmh: int = 45) -> str:
    """Giờ đón để tới viện lúc 17:00 chiều hôm trước, làm tròn 15 phút."""
    minutes = arrive_minutes - int(km / speed_kmh * 60 / 15 + 0.5) * 15
    return f"{minutes // 60:02d}:{minutes % 60:02d}"
