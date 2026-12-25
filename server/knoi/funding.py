"""Chia tiền theo thứ tự: BHYT, quyền lợi bổ sung, quỹ bệnh viện, nhà hảo tâm."""

from __future__ import annotations

from dataclasses import dataclass, replace
from typing import Sequence

from . import risk
from .models import MILLION, Case, RuleError, round_half_up

FUND_CAP = 4 * MILLION
FUND_STEP = 100_000


class ApprovalError(RuleError):
    """Ca chưa đủ điều kiện để duyệt."""


def fund_offer(case: Case, fund_balance: int) -> int:
    """Quỹ bệnh viện góp tối đa một nửa phần còn thiếu, không quá 4 triệu mỗi ca."""
    gap = replace(case, approved=False).gap
    half = round_half_up(gap / 2 / FUND_STEP) * FUND_STEP
    return max(0, min(fund_balance, FUND_CAP, half))


def approve(case: Case, fund_balance: int, reviewer: str) -> tuple[Case, int]:
    """Duyệt gói hỗ trợ. Bắt buộc có tên người duyệt: AI không được tự duyệt."""
    if not reviewer.strip():
        raise ApprovalError("Cần tên nhân viên duyệt")
    if case.flag:
        raise ApprovalError(f"Ca đang bị giữ để kiểm tra: {case.flag}")
    if case.approved:
        raise ApprovalError("Ca này đã được duyệt")
    paid = fund_offer(case, fund_balance) if case.wants.get("money") else 0
    return replace(case, approved=True, approved_by=reviewer.strip(), fund_paid=paid), fund_balance - paid


@dataclass(frozen=True)
class Allocation:
    case_id: str
    gap: int
    amount: float

    @property
    def covered(self) -> bool:
        return self.amount >= self.gap - 1


def _open_cases(cases: Sequence[Case]) -> list[Case]:
    return [
        replace(c, approved=False, donated=0, benefit_applied=False) for c in cases if not c.flag
    ]


def by_popularity(cases: Sequence[Case], pool: int) -> list[Allocation]:
    """Cách phổ biến hiện nay: ca nào được chia sẻ nhiều trên mạng thì nhận nhiều."""
    open_cases = _open_cases(cases)
    shares = sum(c.online_shares for c in open_cases)
    return [Allocation(c.id, c.gap, pool * c.online_shares / shares) for c in open_cases]


def by_risk(cases: Sequence[Case], pool: int) -> list[Allocation]:
    """Cách của K-Nối: đủ phần còn thiếu cho ca nguy cơ cao trước."""
    left, result = pool, []
    for c in sorted(_open_cases(cases), key=lambda c: -risk.score(c)):
        amount = min(left, c.gap)
        left -= amount
        result.append(Allocation(c.id, c.gap, amount))
    return result


def compare(cases: Sequence[Case], pool: int) -> dict:
    popular, needy = by_popularity(cases, pool), by_risk(cases, pool)
    return {
        "pool": pool,
        "cases": len(needy),
        "covered_by_popularity": sum(a.covered for a in popular),
        "covered_by_risk": sum(a.covered for a in needy),
        "excess_by_popularity": round(sum(max(0, a.amount - a.gap) for a in popular)),
    }
