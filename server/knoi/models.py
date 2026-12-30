"""Các kiểu dữ liệu dùng chung. Tiền luôn tính bằng đồng, số nguyên."""

from __future__ import annotations

import json
import math
from dataclasses import dataclass, field, fields
from functools import lru_cache
from pathlib import Path

DATA_DIR = Path(__file__).parent / "data"
MILLION = 1_000_000


class RuleError(ValueError):
    """Yêu cầu hợp lệ về hình thức nhưng vi phạm quy tắc nghiệp vụ. API trả về mã 422."""


def clamp(value: float, low: float = 0.0, high: float = 1.0) -> float:
    return min(high, max(low, value))


def round_half_up(value: float) -> int:
    """Làm tròn giống Math.round của trình duyệt.

    Hàm round() của Python làm tròn về số chẵn (round(2.5) == 2), nên dùng nó thì
    điểm nguy cơ trên máy chủ và trên giao diện có thể lệch nhau 1 điểm.
    """
    return math.floor(value + 0.5)


@dataclass
class Case:
    """Một người bệnh đang được phòng Công tác xã hội theo dõi."""

    id: str
    name: str
    age: int
    province: str
    pickup: str
    km: int
    route: str
    diagnosis: str
    course: str
    visit_in_days: int
    cost: int
    insurance_paid: int
    monthly_income: int
    missed_visits: int
    distress: int
    party_size: int
    reclining_seats: int
    diet: str
    days: int
    online_shares: int
    extra_benefit: int
    flag: str = ""

    # Đọc từ giấy tờ gia đình gửi, là đầu vào của mạng ngữ nghĩa.
    paper: str = ""
    paper_valid_to: str = ""
    copay: int = 0  # phần cùng chi trả trong danh mục BHYT

    wants: dict[str, bool] = field(default_factory=dict)
    share_consent: bool = False  # chưa hỏi thì coi như chưa đồng ý

    # Ba yếu tố dưới đây đến từ buổi hỏi thăm.
    money_worry: float = 0.0
    travel_difficulty: float = 1.0
    stop_intent: float = 0.0

    # Phần hỗ trợ đã được người duyệt hoặc bệnh viện xác nhận.
    benefit_applied: bool = False
    approved: bool = False
    approved_by: str = ""
    fund_paid: int = 0
    donated: int = 0
    ride_waiting: bool = False  # đã duyệt phần xe nhưng chưa có chỗ trên chuyến nào

    @property
    def gap(self) -> int:
        """Số tiền còn thiếu sau BHYT, quyền lợi bổ sung, quỹ và nhà hảo tâm."""
        paid = self.insurance_paid + self.donated
        if self.benefit_applied:
            paid += self.extra_benefit
        if self.approved:
            paid += self.fund_paid
        return max(0, self.cost - paid)

    @classmethod
    def from_dict(cls, raw: dict) -> "Case":
        known = {f.name for f in fields(cls)}
        return cls(**{k: v for k, v in raw.items() if k in known})


@dataclass(frozen=True)
class Rider:
    id: str
    pickup: str
    km: int
    route: str
    visit_in_days: int
    party_size: int
    reclining_seats: int
    risk: int


@dataclass(frozen=True)
class Vehicle:
    id: str
    name: str
    owner: str
    route: str
    visit_in_days: int
    seats: int
    reclining_seats: int
    verified: bool


@dataclass(frozen=True)
class Shift:
    """Một ca nấu. weekday: 0 là Chủ nhật. meal: 0 là bữa trưa, 1 là bữa chiều."""

    kitchen: int
    weekday: int
    meal: int
    portions: int


@lru_cache
def _raw_sample() -> str:
    return (DATA_DIR / "sample.json").read_text(encoding="utf-8")


def load_sample() -> dict:
    """Đọc dữ liệu mẫu và trả về bản mới mỗi lần gọi, để nơi gọi được phép sửa."""
    raw = json.loads(_raw_sample())
    return {
        "cases": [Case.from_dict(c) for c in raw["cases"]],
        "other_riders": [Rider(**r) for r in raw["other_riders"]],
        "vehicles": [Vehicle(**v) for v in raw["vehicles"]],
        "shifts": [Shift(**s) for s in raw["shifts"]],
        "kitchens": raw["kitchens"],
        "lunch_need": raw["lunch_need_by_weekday"],
        "dinner_ratio": raw["dinner_ratio"],
        "hospital_fund": raw["hospital_fund"],
        "simulated_donation": raw["simulated_donation"],
    }
