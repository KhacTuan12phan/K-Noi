"""Sổ đối soát: ghi thêm được, không sửa và không xóa được mà không bị phát hiện.

Mỗi dòng chứa mã băm của dòng trước. Sửa một dòng cũ thì mọi dòng sau nó không còn khớp.
K-Nối không giữ tiền. Sổ chỉ ghi lời hứa góp và xác nhận của bệnh viện khi tiền đã về.
"""

from __future__ import annotations

import hashlib
import json
import re
from dataclasses import asdict, dataclass
from datetime import datetime, timezone

from .models import RuleError

GENESIS = "0" * 64


@dataclass(frozen=True)
class Entry:
    index: int
    at: str
    kind: str
    actor: str
    data: dict
    previous: str
    digest: str


def _digest(index: int, at: str, kind: str, actor: str, data: dict, previous: str) -> str:
    body = json.dumps([index, at, kind, actor, data, previous], ensure_ascii=False, sort_keys=True)
    return hashlib.sha256(body.encode("utf-8")).hexdigest()


class Ledger:
    def __init__(self, entries: list[Entry] | None = None) -> None:
        self._entries = list(entries or [])

    @property
    def entries(self) -> tuple[Entry, ...]:
        return tuple(self._entries)

    def append(self, kind: str, actor: str, **data) -> Entry:
        at = datetime.now(timezone.utc).isoformat(timespec="seconds")
        index = len(self._entries)
        previous = self._entries[-1].digest if self._entries else GENESIS
        digest = _digest(index, at, kind, actor, data, previous)
        entry = Entry(index, at, kind, actor, data, previous, digest)
        self._entries.append(entry)
        return entry

    def first_broken(self) -> int | None:
        """Vị trí dòng đầu tiên bị sửa, hoặc None nếu sổ còn nguyên."""
        previous = GENESIS
        for position, e in enumerate(self._entries):
            expected = _digest(e.index, e.at, e.kind, e.actor, e.data, e.previous)
            if e.index != position or e.previous != previous or e.digest != expected:
                return position
            previous = e.digest
        return None

    def dump(self) -> list[dict]:
        return [asdict(e) for e in self._entries]


@dataclass
class Pledge:
    code: str
    case_id: str
    amount: int
    status: str = "cho_doi_soat"


class Donations:
    """Nhận lời hứa góp và khớp với sao kê của bệnh viện."""

    def __init__(self, ledger: Ledger) -> None:
        self.ledger = ledger
        self.pledges: dict[str, Pledge] = {}
        self._seen: set[str] = set()

    def reserved(self, case_id: str) -> int:
        return sum(
            p.amount for p in self.pledges.values() if p.case_id == case_id and p.status == "cho_doi_soat"
        )

    def pledge(self, case_id: str, amount: int, gap: int) -> Pledge:
        """Giữ chỗ một khoản góp. Không cho góp quá phần còn thiếu, để không dồn tiền vào một ca."""
        open_gap = gap - self.reserved(case_id)
        if amount <= 0:
            raise RuleError("Số tiền phải lớn hơn 0")
        if amount > open_gap:
            raise RuleError(f"Ca này chỉ còn thiếu {open_gap:,} đồng".replace(",", "."))
        code = f"KNOI{len(self.pledges) + 1:05d}"
        pledge = self.pledges[code] = Pledge(code, case_id, amount)
        self.ledger.append("hua_gop", "nha_hao_tam", code=code, case_id=case_id, amount=amount)
        return pledge

    def reconcile(self, statement: list[dict], actor: str) -> dict:
        """Khớp sao kê với lời hứa góp theo mã và số tiền.

        Mỗi dòng sao kê gồm ref (mã giao dịch), amount và note (nội dung chuyển khoản).
        Dòng không khớp được trả lại để người xử lý, không tự đoán.
        """
        matched, review = [], []
        for line in statement:
            ref, amount, note = str(line["ref"]), int(line["amount"]), str(line.get("note", ""))
            if ref in self._seen:
                review.append({"ref": ref, "reason": "Giao dịch này đã được đối soát"})
                continue
            found = re.search(r"KNOI\s?(\d{5})(?!\d)", note.upper())
            pledge = self.pledges.get(f"KNOI{found.group(1)}") if found else None
            if pledge is None:
                review.append({"ref": ref, "reason": "Không thấy mã góp trong nội dung chuyển khoản"})
            elif pledge.status != "cho_doi_soat":
                review.append({"ref": ref, "reason": f"Mã {pledge.code} đã nhận tiền trước đó"})
            elif pledge.amount != amount:
                review.append({"ref": ref, "reason": f"Mã {pledge.code} hứa {pledge.amount}, nhận {amount}"})
            else:
                pledge.status = "da_nhan"
                self._seen.add(ref)
                self.ledger.append(
                    "da_nhan_tien", actor, code=pledge.code, case_id=pledge.case_id, amount=amount, ref=ref
                )
                matched.append(pledge)
        return {"matched": matched, "needs_review": review}
