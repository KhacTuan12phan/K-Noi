"""Mạng ngữ nghĩa: nối người bệnh với quyền lợi, nguồn tiền, bếp và xe bằng quan hệ có nghĩa.

Vì sao cần mạng, không chỉ tìm đoạn văn bản:
- Quyền lợi phải suy qua nhiều bước: giấy tờ, nhóm đối tượng, điều khoản, khoản phải trả.
- Điều khoản có ngày hiệu lực. Bản cũ và bản mới viết gần giống nhau, tìm theo chữ dễ lấy nhầm.
- Mỗi kết luận phải chỉ ra được đường đi, để nhân viên kiểm tra lại từng bước.

Phần học máy (đọc tín hiệu từ lời nói, đọc giấy tờ) chỉ tạo ra nút và cạnh. Phần suy luận
ở đây là luật xác định: cùng dữ liệu, cùng ngày thì luôn ra cùng kết quả.
"""

from __future__ import annotations

import json
from dataclasses import asdict, dataclass
from datetime import date, timedelta
from functools import lru_cache
from typing import Iterable, Sequence

import networkx as nx

from .models import DATA_DIR, Case, Rider, RuleError, Vehicle, round_half_up

BASE_RATE = 80  # mức chung của BHYT, dùng làm mốc cho phần cùng chi trả
CHILD_AGE = 16
HEAVY = 7  # tự chấm nặng lòng từ mức này thì người thật gọi


@lru_cache
def ontology() -> dict:
    return json.loads((DATA_DIR / "ontology.json").read_text(encoding="utf-8"))


@dataclass(frozen=True)
class Hop:
    """Một bước trên đường suy luận."""

    source: str
    relation: str
    target: str


@dataclass(frozen=True)
class Finding:
    """Một kết luận kèm đường đi. ok=False là ứng viên bị loại, reason nói vì sao."""

    kind: str
    target: str
    label: str
    ok: bool
    path: tuple[Hop, ...]
    reason: str = ""
    amount: int = 0
    basis: str = ""
    url: str = ""


class SemanticNetwork:
    """Đồ thị có hướng, mỗi cạnh mang một quan hệ trong ontology.json."""

    def __init__(self) -> None:
        self.g = nx.MultiDiGraph()
        self.schema = ontology()
        self._load_knowledge()

    # ---- xây mạng -------------------------------------------------------------------

    def add(self, node: str, kind: str, label: str, **props) -> str:
        if kind not in self.schema["node_types"]:
            raise RuleError(f"Loại nút '{kind}' không có trong ontology")
        self.g.add_node(node, kind=kind, label=label, **props)
        return node

    def link(
        self, source: str, relation: str, target: str, start: str | None = None, end: str | None = None, **props
    ) -> None:
        """Nối hai nút. Ontology quy định quan hệ nào được nối loại nút nào với loại nút nào."""
        if relation not in self.schema["relations"]:
            raise RuleError(f"Quan hệ '{relation}' không có trong ontology")
        _, domain, range_ = self.schema["relations"][relation]
        kinds = self.g.nodes[source]["kind"], self.g.nodes[target]["kind"]
        allowed = range_ if isinstance(range_, list) else [range_]
        if kinds[0] != domain or kinds[1] not in allowed:
            raise RuleError(f"Quan hệ '{relation}' không nối được {kinds[0]} với {kinds[1]}")
        self.g.add_edge(source, target, key=relation, start=start, end=end, **props)

    def _load_knowledge(self) -> None:
        s = self.schema
        for key, label in s["groups"].items():
            self.add(f"group:{key}", "group", label)
        for key, label in s["costs"].items():
            self.add(f"cost:{key}", "cost", label)
        for label, group in s["papers"].items():
            self.add(f"paper:{label}", "paper", label)
            self.link(f"paper:{label}", "proves", f"group:{group}")
        for c in s["clauses"]:
            node = self.add(f"clause:{c['id']}", "clause", c["label"], rate=c["rate"], basis=c["basis"], url=c["url"])
            self.link(f"group:{c['group']}", "entitled", node, c["from"], c["to"])
            self.link(node, "reduces", "cost:copay")
        for c in s["clauses"]:
            if c.get("replaces"):
                self.link(f"clause:{c['id']}", "replaces", f"clause:{c['replaces']}")
        for src in s["sources"]:
            node = self.add(f"source:{src['id']}", "source", src["label"], needs_consent=src.get("needs_consent", False))
            for cost in src["pays"]:
                self.link(node, "pays", f"cost:{cost}")
            for rule in src["accepts"]:
                target = rule if rule.startswith("group:") else self._diagnosis(rule.removeprefix("dx:"))
                self.link(node, "accepts", target)
        for key, label in s["supports"].items():
            self.add(f"support:{key}", "support", label)
        for key, (label, supports) in s["signals"].items():
            self.add(f"signal:{key}", "signal", label)
            for support in supports:
                self.link(f"signal:{key}", "calls_for", f"support:{support}")
        # Dịch vụ VNPT chỉ đưa thông tin vào mạng. Luật suy luận không đi qua các nút này.
        for key, service in s["services"].items():
            node = self.add(f"service:{key}", "service", service["label"])
            for relation, targets in service["links"].items():
                for target in targets:
                    self.link(node, relation, target)

    def _verified_by(self, node: str) -> None:
        """Xe và bếp nào cũng phải có người đứng tên được kiểm qua eKYC."""
        for key, service in self.schema["services"].items():
            if self.g.nodes[node]["kind"] in service.get("every", []):
                self.link(f"service:{key}", "verifies", node)

    def _diagnosis(self, name: str) -> str:
        node = f"dx:{name}"
        return node if node in self.g else self.add(node, "diagnosis", name[0].upper() + name[1:])

    def _day(self, day: date) -> str:
        node = f"day:{day.isoformat()}"
        return node if node in self.g else self.add(node, "day", f"{day.day}/{day.month}/{day.year}")

    def _simple(self, kind: str, name: str) -> str:
        node = f"{kind}:{name}"
        label = self.schema["routes"].get(name, name) if kind == "route" else name
        return node if node in self.g else self.add(node, kind, label)

    def add_kitchens(self, kitchens: Iterable[dict]) -> None:
        for k in kitchens:
            node = self.add(f"kitchen:{k['name']}", "kitchen", k["name"])
            for diet in k["diets"]:
                self.link(node, "cooks", self._simple("diet", diet))
            self._verified_by(node)

    def add_vehicles(self, vehicles: Iterable[Vehicle], today: date) -> None:
        for v in vehicles:
            node = self.add(
                f"vehicle:{v.id}", "vehicle", v.name, reclining=v.reclining_seats, verified=v.verified, seats=v.seats
            )
            self.link(node, "serves", self._simple("route", v.route))
            self.link(node, "runs_for", self._day(today + timedelta(days=v.visit_in_days)))
            self._verified_by(node)

    def add_case(self, case: Case, today: date) -> None:
        node = self.add(
            f"case:{case.id}", "case", case.name, reclining=case.reclining_seats, consent=case.share_consent
        )
        if case.paper:
            paper = f"paper:{case.paper}"
            if paper not in self.g:
                self.add(paper, "paper", case.paper)
            self.link(node, "has_paper", paper, end=case.paper_valid_to or None)
        if case.age < CHILD_AGE:
            self.link(node, "in_group", "group:tre-em")
        self.link(node, "owes", "cost:copay", amount=case.copay)
        self.link(node, "owes", "cost:selfpay", amount=case.cost - case.insurance_paid - case.copay)
        self.link(node, "diagnosed", self._diagnosis(case.diagnosis))
        self.link(node, "needs_diet", self._simple("diet", case.diet))
        self._trip(node, case.route, today + timedelta(days=case.visit_in_days))
        answers = {
            "tien": case.money_worry > 0,
            "di_lai": case.travel_difficulty > 1,
            "tinh_than": case.distress >= HEAVY,
            "dung": case.stop_intent > 0,
        }
        for signal in (key for key, yes in answers.items() if yes):
            self.link(node, "says", f"signal:{signal}", confidence=1.0)

    def add_rider(self, rider: Rider, today: date) -> None:
        """Người chỉ đăng ký đi xe, phòng chưa mở hồ sơ."""
        node = self.add(f"case:{rider.id}", "case", rider.id, reclining=rider.reclining_seats, consent=False)
        self._trip(node, rider.route, today + timedelta(days=rider.visit_in_days))

    def _trip(self, node: str, route: str, day: date) -> None:
        self.link(node, "on_route", self._simple("route", route))
        self.link(node, "visits", self._day(day))

    def add_signals(self, case_id: str, found: Iterable[dict]) -> None:
        """Nối kết quả của mô hình đọc lời nói vào mạng, bên cạnh bốn câu trả lời đã có."""
        for s in found:
            self.link(f"case:{case_id}", "says", f"signal:{s['signal']}", confidence=s["confidence"])

    # ---- đi trên mạng ---------------------------------------------------------------

    def out(self, node: str, relation: str) -> list[tuple[str, dict]]:
        return [(t, d) for _, t, k, d in self.g.out_edges(node, keys=True, data=True) if k == relation]

    def into(self, node: str, relation: str) -> list[str]:
        return [s for s, _, k in self.g.in_edges(node, keys=True) if k == relation]

    def label(self, node: str) -> str:
        return self.g.nodes[node]["label"]

    def visit_day(self, case_id: str) -> date:
        return date.fromisoformat(self.out(self._case(case_id), "visits")[0][0].removeprefix("day:"))

    def _case(self, case_id: str) -> str:
        node = f"case:{case_id}"
        if node not in self.g:
            raise RuleError(f"Mạng chưa có ca {case_id}")
        return node

    # ---- suy luận -------------------------------------------------------------------

    def entitlements(self, case_id: str, on: date | None = None) -> list[Finding]:
        """Người bệnh, giấy tờ, nhóm, điều khoản, khoản phải trả: bốn bước, có xét ngày khám."""
        case, on = self._case(case_id), on or self.visit_day(case_id)
        copay = next((d["amount"] for t, d in self.out(case, "owes") if t == "cost:copay"), 0)
        found = []
        for paper, held in self.out(case, "has_paper"):
            for group, _ in self.out(paper, "proves"):
                start = (Hop(case, "has_paper", paper), Hop(paper, "proves", group))
                if not _valid(held, on):
                    found.append(
                        Finding("clause", group, self.label(group), False, start, f"Giấy hết hạn ngày {_vn(held['end'])}")
                    )
                    continue
                for clause, term in self.out(group, "entitled"):
                    info = self.g.nodes[clause]
                    path = (*start, Hop(group, "entitled", clause), Hop(clause, "reduces", "cost:copay"))
                    ok, reason = _valid(term, on), ""
                    if not ok:
                        reason = (
                            f"Hết hiệu lực ngày {_vn(term['end'])}"
                            if term["end"] and on.isoformat() > term["end"]
                            else f"Có hiệu lực từ ngày {_vn(term['start'])}"
                        )
                    amount = round_half_up(copay * (info["rate"] - BASE_RATE) / (100 - BASE_RATE)) if ok else 0
                    found.append(
                        Finding("clause", clause, info["label"], ok, path, reason, amount, info["basis"], info["url"])
                    )
        return found

    def sources(self, case_id: str, on: date | None = None) -> list[Finding]:
        """Nguồn nào được chi cho phần còn phải trả sau khi đã rà quyền lợi BHYT."""
        case, found = self._case(case_id), []
        owed = {t: d["amount"] for t, d in self.out(case, "owes")}
        owed["cost:copay"] = owed.get("cost:copay", 0) - max(
            (f.amount for f in self.entitlements(case_id, on) if f.ok), default=0
        )
        mine = {t: k for k in ("diagnosed", "in_group") for t, _ in self.out(case, k)}
        for source in (n for n, d in self.g.nodes(data=True) if d["kind"] == "source"):
            costs = [t for t, _ in self.out(source, "pays") if owed.get(t, 0) > 0]
            wanted = [t for t, _ in self.out(source, "accepts")]
            matched = [t for t in wanted if t in mine]
            reason = ""
            if wanted and not matched:
                reason = "Chỉ nhận: " + ", ".join(self.label(t).lower() for t in wanted)
            elif not costs:
                reason = "Không còn khoản nào thuộc diện chi"
            elif self.g.nodes[source]["needs_consent"] and not self.g.nodes[case]["consent"]:
                reason = "Người bệnh chưa đồng ý chia sẻ hoàn cảnh"
            path = [h for c in costs for h in (Hop(case, "owes", c), Hop(source, "pays", c))]
            if matched:
                path += [Hop(source, "accepts", matched[0]), Hop(case, mine[matched[0]], matched[0])]
            amount = 0 if reason else sum(owed[c] for c in costs)
            found.append(Finding("source", source, self.label(source), not reason, tuple(path), reason, amount))
        return found

    def kitchens(self, case_id: str) -> list[Finding]:
        case, found = self._case(case_id), []
        diets = [t for t, _ in self.out(case, "needs_diet")]
        for kitchen in (n for n, d in self.g.nodes(data=True) if d["kind"] == "kitchen"):
            for diet in diets:
                ok = kitchen in self.into(diet, "cooks")
                path = (Hop(case, "needs_diet", diet), *((Hop(kitchen, "cooks", diet),) if ok else ()))
                reason = "" if ok else f"Không nấu món {self.label(diet)}"
                found.append(Finding("kitchen", kitchen, self.label(kitchen), ok, path, reason))
        return found

    def vehicles(self, case_id: str) -> list[Finding]:
        """Ràng buộc cứng cho bước ghép xe: đúng tuyến, đúng ngày, đã xác thực, đủ ghế ngả."""
        case, found = self._case(case_id), []
        route, day = self.out(case, "on_route")[0][0], self.out(case, "visits")[0][0]
        for v in (n for n, d in self.g.nodes(data=True) if d["kind"] == "vehicle"):
            info, reason = self.g.nodes[v], ""
            if v not in self.into(route, "serves"):
                reason = f"Chạy {self.label(self.out(v, 'serves')[0][0])}"
            elif v not in self.into(day, "runs_for"):
                reason = f"Chạy cho lịch hẹn ngày {self.label(self.out(v, 'runs_for')[0][0])}"
            elif not info["verified"]:
                reason = "Tài xế chưa xác thực"
            elif info["reclining"] < self.g.nodes[case]["reclining"]:
                reason = "Không đủ ghế ngả"
            path = (Hop(case, "on_route", route), Hop(v, "serves", route), Hop(case, "visits", day), Hop(v, "runs_for", day))
            found.append(Finding("vehicle", v, self.label(v), not reason, path if not reason else path[:1], reason))
        return found

    def supports(self, case_id: str) -> list[Finding]:
        """Từ lời người bệnh nói tới việc cần lo. Chỉ là gợi ý cho nhân viên."""
        case = self._case(case_id)
        return [
            Finding("support", support, self.label(support), True, (Hop(case, "says", signal), Hop(signal, "calls_for", support)))
            for signal, _ in self.out(case, "says")
            for support, _ in self.out(signal, "calls_for")
        ]

    def reason(self, case_id: str, on: date | None = None) -> dict:
        """Gộp mọi nhánh thành một gói để nhân viên xem và duyệt."""
        clauses = self.entitlements(case_id, on)
        return {
            "case": case_id,
            "on": (on or self.visit_day(case_id)).isoformat(),
            "extra_benefit": max((f.amount for f in clauses if f.ok), default=0),
            "clauses": [self.view(f) for f in clauses],
            "sources": [self.view(f) for f in self.sources(case_id, on)],
            "kitchens": [self.view(f) for f in self.kitchens(case_id)],
            "vehicles": [self.view(f) for f in self.vehicles(case_id)],
            "supports": [self.view(f) for f in self.supports(case_id)],
        }

    def view(self, f: Finding) -> dict:
        return {**asdict(f), "path": [asdict(h) for h in f.path], "why": self.explain(f)}

    def explain(self, f: Finding) -> str:
        """Đọc đường đi thành câu. Mô hình ngôn ngữ chỉ được diễn đạt lại câu này, không thêm ý."""
        names = self.schema["relations"]
        steps = "; ".join(f"{self.label(h.source)} {names[h.relation][0]} {self.label(h.target)}" for h in f.path)
        return f"{steps}. {f.reason}." if f.reason else f"{steps}."

    def size(self) -> dict:
        used = {d["kind"] for _, d in self.g.nodes(data=True)}
        return {
            "nodes": self.g.number_of_nodes(),
            "edges": self.g.number_of_edges(),
            "node_types": len(self.schema["node_types"]),
            "node_types_used": len(used),
            "relations": len(self.schema["relations"]),
        }


def _valid(term: dict, on: date) -> bool:
    day = on.isoformat()
    return (term.get("start") is None or term["start"] <= day) and (term.get("end") is None or day <= term["end"])


def _vn(day: str) -> str:
    y, m, d = day.split("-")
    return f"{int(d)}/{int(m)}/{y}"


def build(
    cases: Sequence[Case], today: date, kitchens: Iterable[dict] = (), vehicles: Iterable[Vehicle] = (), riders: Iterable[Rider] = ()
) -> SemanticNetwork:
    net = SemanticNetwork()
    net.add_kitchens(kitchens)
    net.add_vehicles(vehicles, today)
    for case in cases:
        net.add_case(case, today)
    for rider in riders:
        net.add_rider(rider, today)
    return net


def ride_candidates(net: SemanticNetwork, riders: Iterable[Rider]) -> dict[str, set[str]]:
    """Xe nào được phép chở ai. Bước ghép xe chỉ chọn trong tập này."""
    return {
        r.id: {f.target.removeprefix("vehicle:") for f in net.vehicles(r.id) if f.ok} for r in riders
    }
