"""Dàn lại lịch nấu của các bếp 0đ để bớt bữa dư, bớt bữa thiếu.

Tổng số suất không đổi, chỉ đổi ngày và bữa. Mỗi thay đổi là một đề nghị, bếp có
quyền từ chối.

Có hai cách giải:
- plan_greedy: chạy trong thời gian thực, từng bước giải thích được cho bếp.
- plan_optimal: quy hoạch nguyên, cho biết mức tốt nhất có thể đạt. Chỉ dùng để
  đánh giá, cần cài scipy.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Sequence

from .models import Shift, round_half_up

DAYS, MEALS = 7, 2
MIN_GAIN = 40  # bớt được từ 40 suất thiếu trở xuống thì không làm phiền bếp
MAX_MOVES = 14

Slot = tuple[int, int]  # (số ngày kể từ ngày mai, bữa)


@dataclass(frozen=True)
class Move:
    shift: int
    to: Slot


def slot_of(weekday: int, today: int) -> int:
    """Vị trí của một thứ trong 7 ngày tới. 0 là ngày mai, vì bếp cần được báo trước."""
    return (weekday - today - 1) % DAYS


def needs(lunch_need: Sequence[int], today: int, dinner_ratio: float = 0.7) -> list[list[int]]:
    rows = []
    for day in range(DAYS):
        lunch = lunch_need[(today + 1 + day) % DAYS]
        rows.append([lunch, round_half_up(lunch * dinner_ratio)])
    return rows


def supply(shifts: Sequence[Shift], today: int, moves: Sequence[Move] = ()) -> list[list[int]]:
    moved = {m.shift: m.to for m in moves}
    rows = [[0] * MEALS for _ in range(DAYS)]
    for i, s in enumerate(shifts):
        day, meal = moved.get(i, (slot_of(s.weekday, today), s.meal))
        rows[day][meal] += s.portions
    return rows


def shortage(need: list[list[int]], have: list[list[int]]) -> int:
    return sum(max(0, need[d][m] - have[d][m]) for d in range(DAYS) for m in range(MEALS))


def surplus(need: list[list[int]], have: list[list[int]]) -> int:
    return sum(max(0, have[d][m] - need[d][m]) for d in range(DAYS) for m in range(MEALS))


def plan_greedy(shifts: Sequence[Shift], need: list[list[int]], today: int) -> list[Move]:
    """Mỗi vòng chọn một lần đổi ca giảm được nhiều suất thiếu nhất."""
    moves: list[Move] = []
    while len(moves) < MAX_MOVES:
        have = supply(shifts, today, moves)
        now = shortage(need, have)
        best: tuple[int, Move] | None = None
        done = {m.shift for m in moves}
        for i, s in enumerate(shifts):
            if i in done:
                continue
            origin = (slot_of(s.weekday, today), s.meal)
            for d in range(DAYS):
                for m in range(MEALS):
                    after = now + _delta(need, have, origin, (d, m), s.portions)
                    if after < now - MIN_GAIN and (best is None or after < best[0]):
                        best = (after, Move(i, (d, m)))
        if best is None:
            break
        moves.append(best[1])
    return moves


def _delta(need, have, origin: Slot, target: Slot, portions: int) -> int:
    """Số suất thiếu thay đổi bao nhiêu nếu chuyển một ca. Chỉ hai ô bị ảnh hưởng."""
    if origin == target:
        return 0

    def short(slot: Slot, extra: int) -> int:
        d, m = slot
        return max(0, need[d][m] - have[d][m] - extra)

    return (
        short(origin, -portions) - short(origin, 0) + short(target, portions) - short(target, 0)
    )


def plan_optimal(
    shifts: Sequence[Shift], need: list[list[int]], today: int, max_moves: int | None = None
) -> tuple[int, list[Move]]:
    """Ít suất thiếu nhất có thể, và cách đạt được nó với ít lần đổi ca nhất.

    max_moves giới hạn số lần đổi ca, để so công bằng với plan_greedy.
    """
    import numpy as np
    from scipy.optimize import Bounds, LinearConstraint, milp

    slots = [(d, m) for d in range(DAYS) for m in range(MEALS)]
    n, k = len(shifts), len(slots)
    size = n * k + k  # biến gán ca, rồi tới biến số suất thiếu của từng bữa
    cost = np.zeros(size)
    cost[n * k :] = 1.0
    for i, s in enumerate(shifts):
        origin = (slot_of(s.weekday, today), s.meal)
        for j, slot in enumerate(slots):
            if slot != origin:
                cost[i * k + j] = 1.0 / (n + 1)  # tổng phạt đổi ca luôn nhỏ hơn 1 suất
    one_slot = np.zeros((n, size))
    for i in range(n):
        one_slot[i, i * k : (i + 1) * k] = 1
    cover = np.zeros((k, size))
    for j in range(k):
        for i, s in enumerate(shifts):
            cover[j, i * k + j] = s.portions
        cover[j, n * k + j] = 1
    demand = np.array([need[d][m] for d, m in slots], dtype=float)
    rules = [LinearConstraint(one_slot, 1, 1), LinearConstraint(cover, demand, np.inf)]
    if max_moves is not None:
        changed = np.where((cost > 0) & (cost < 1), 1.0, 0.0)
        rules.append(LinearConstraint(changed[None, :], 0, max_moves))
    upper = np.concatenate([np.ones(n * k), np.full(k, np.inf)])
    result = milp(
        cost,
        constraints=rules,
        integrality=np.concatenate([np.ones(n * k), np.zeros(k)]),
        bounds=Bounds(np.zeros(size), upper),
        options={"time_limit": 20},
    )
    if result.x is None:
        raise RuntimeError(f"Không giải được bài toán xếp lịch: {result.message}")
    moves = []
    for i, s in enumerate(shifts):
        j = int(np.argmax(result.x[i * k : (i + 1) * k]))
        if slots[j] != (slot_of(s.weekday, today), s.meal):
            moves.append(Move(i, slots[j]))
    return shortage(need, supply(shifts, today, moves)), moves
