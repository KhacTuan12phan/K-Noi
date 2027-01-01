"""Nơi giữ trạng thái đang chạy, nằm trong bộ nhớ và mất khi tắt máy chủ.

Bản thử nghiệm chỉ dùng dữ liệu mẫu nên chưa cần cơ sở dữ liệu. Khi dùng thật, thay lớp
này bằng PostgreSQL đặt trong bệnh viện: các phần khác chỉ gọi qua những hàm dưới đây.
"""

from __future__ import annotations

import threading
from dataclasses import replace
from datetime import date

from . import funding, graph, rides, risk
from .ekyc import DriverCheck
from .ledger import Donations, Ledger
from .models import Case, RuleError, Vehicle, load_sample


class NotFound(KeyError):
    pass


class Store:
    def __init__(self) -> None:
        self._lock = threading.RLock()
        self.reset()

    def reset(self) -> None:
        with self._lock:
            data = load_sample()
            self.data = data
            self.cases: dict[str, Case] = {c.id: c for c in data["cases"]}
            self.fund: int = data["hospital_fund"]
            self.ledger = Ledger()
            self.donations = Donations(self.ledger)
            self.driver_checks: dict[str, DriverCheck] = {}
            self._mark_seats()

    def _mark_seats(self) -> None:
        """Ca đã duyệt phần xe mà chưa có chỗ thì đường xa vẫn là nguy cơ."""
        cases = list(self.cases.values())
        riders = rides.riders_from_cases(cases) + self.data["other_riders"]
        trips, _ = rides.match(riders, self.data["vehicles"], graph.ride_candidates(self.network(), riders))
        seated = {r.id for t in trips for r in t.riders}
        for c in cases:
            waiting = c.approved and bool(c.wants.get("ride")) and c.id not in seated
            if waiting != c.ride_waiting:
                self.cases[c.id] = replace(c, ride_waiting=waiting)

    def get(self, case_id: str) -> Case:
        try:
            return self.cases[case_id]
        except KeyError:
            raise NotFound(case_id) from None

    def by_risk(self) -> list[Case]:
        with self._lock:
            return sorted(self.cases.values(), key=lambda c: -risk.score(c))

    def check_in(self, case_id: str, **answers: int) -> Case:
        with self._lock:
            before = self.get(case_id)
            self.cases[case_id] = risk.apply_check_in(before, **answers)
            self._mark_seats()
            after = self.cases[case_id]
            self.ledger.append(
                "hoi_tham", "tro_ly", case_id=case_id, before=risk.score(before), after=risk.score(after)
            )
            return after

    def network(self, today: date | None = None) -> graph.SemanticNetwork:
        """Mạng ngữ nghĩa dựng từ trạng thái hiện tại. Vài chục ca thì dựng lại nhanh hơn là đồng bộ."""
        with self._lock:
            d = self.data
            return graph.build(
                list(self.cases.values()), today or date.today(), d["kitchens"], d["vehicles"], d["other_riders"]
            )

    def approve(self, case_id: str, reviewer: str, use_extra_benefit: bool) -> Case:
        with self._lock:
            case = self.get(case_id)
            # Quyền lợi phải suy ra được từ giấy tờ và điều khoản còn hiệu lực, không lấy số ghi sẵn.
            benefit = max((f.amount for f in self.network().entitlements(case_id) if f.ok), default=0)
            case = replace(case, benefit_applied=use_extra_benefit, extra_benefit=benefit)
            case, self.fund = funding.approve(case, self.fund, reviewer)
            self.cases[case_id] = case
            self._mark_seats()
            case = self.cases[case_id]
            self.ledger.append("duyet_goi", case.approved_by, case_id=case_id, fund_paid=case.fund_paid)
            return case

    @staticmethod
    def open_to_donors(case: Case) -> bool:
        return case.approved and case.share_consent and not case.flag

    def set_consent(self, case_id: str, agreed: bool) -> Case:
        """Người bệnh đổi ý lúc nào cũng được, có hiệu lực ngay."""
        with self._lock:
            case = self.cases[case_id] = replace(self.get(case_id), share_consent=agreed)
            self.ledger.append("dong_y_chia_se", "nguoi_benh", case_id=case_id, agreed=agreed)
            return case

    def pledge(self, case_id: str, amount: int):
        with self._lock:
            case = self.get(case_id)
            if not self.open_to_donors(case):
                raise RuleError("Chỉ nhận góp cho ca đã được duyệt và người bệnh đồng ý chia sẻ")
            return self.donations.pledge(case_id, amount, case.gap)

    def vehicle(self, vehicle_id: str) -> Vehicle:
        for v in self.data["vehicles"]:
            if v.id == vehicle_id:
                return v
        raise NotFound(vehicle_id, "xe")

    def register_vehicle(self, **info) -> Vehicle:
        """Xe mới luôn chưa xác thực, nên chưa được xếp chở ai."""
        with self._lock:
            routes = {r.route for r in [*self.cases.values(), *self.data["other_riders"]]}
            if info["route"] not in routes:
                raise RuleError("Chưa có người bệnh nào ở tuyến này, chọn một trong: " + ", ".join(sorted(routes)))
            vehicle = Vehicle(id=f"X{len(self.data['vehicles']) + 1}", verified=False, **info)
            self.data["vehicles"].append(vehicle)
            self.ledger.append("dang_ky_xe", vehicle.owner, vehicle_id=vehicle.id)
            return vehicle

    def save_driver_check(self, vehicle_id: str, check: DriverCheck) -> None:
        """Giữ kết quả để duyệt, bỏ giá trị các trường: số giấy tờ và ngày sinh không cần lưu."""
        with self._lock:
            self.vehicle(vehicle_id)
            self.driver_checks[vehicle_id] = replace(check, fields=[replace(f, value="") for f in check.fields])

    def verify_vehicle(self, vehicle_id: str, reviewer: str, note: str) -> Vehicle:
        """Nhân viên đã đối chiếu bản gốc và nhận xe. Từ đây xe mới được xếp chở người bệnh."""
        with self._lock:
            vehicle, check = self.vehicle(vehicle_id), self.driver_checks.get(vehicle_id)
            if check is None:
                raise RuleError("Xe này chưa kiểm giấy tờ tài xế")
            verified = replace(vehicle, verified=True)
            self.data["vehicles"] = [verified if v.id == vehicle_id else v for v in self.data["vehicles"]]
            self._mark_seats()
            self.ledger.append(
                "duyet_xe",
                reviewer,
                vehicle_id=vehicle_id,
                warnings=check.warnings,
                simulated=check.simulated,
                note=note,
            )
            return verified

    def reconcile(self, statement: list[dict], actor: str) -> dict:
        with self._lock:
            result = self.donations.reconcile(statement, actor)
            for p in result["matched"]:
                case = self.cases[p.case_id]
                self.cases[p.case_id] = replace(case, donated=case.donated + p.amount)
            return result
