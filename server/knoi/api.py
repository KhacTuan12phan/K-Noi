"""API của K-Nối. Chạy: uvicorn knoi.api:app --reload, rồi mở /docs để thử."""

from __future__ import annotations

from datetime import date
from pathlib import Path
from typing import Annotated

from fastapi import FastAPI, File, HTTPException, Query, UploadFile
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from . import __version__, funding, graph, kitchen, policy, privacy, rides, risk, signals, vnpt
from .ekyc_api import (
    MAX_UPLOAD,
    Back,
    Front,
    Kind,
    Staff,
    add_error_handlers,
    connect,
    fields_view,
    read_photo,
    router as ekyc_router,
    warning_view,
)
from .models import Case, Vehicle
from .smartbot_api import router as smartbot_router
from .store import NotFound, Store

WEB = Path(__file__).resolve().parents[2]

app = FastAPI(
    title="K-Nối",
    version=__version__,
    description="Trợ lý AI cho phòng Công tác xã hội bệnh viện. Bản thử nghiệm, chỉ có dữ liệu mẫu.",
)
store = Store()
add_error_handlers(app)
app.include_router(ekyc_router)
app.include_router(smartbot_router)


@app.exception_handler(NotFound)
def _not_found(_, error: NotFound):
    key, kind = (*error.args, "ca")[:2]
    return JSONResponse({"detail": f"Không có {kind} {key}"}, status_code=404)


class CheckIn(BaseModel):
    money: int = Field(ge=0, le=2, description="0 lo đủ rồi, 1 còn thiếu một ít, 2 chưa biết xoay đâu")
    travel: int = Field(ge=0, le=2, description="0 có người đưa, 1 đi xe khách, 2 chưa có cách đi")
    distress: int = Field(ge=0, le=10, description="Mức nặng lòng tự chấm")
    stop: int = Field(ge=0, le=2, description="0 không nghĩ tới dừng, 1 có lúc, 2 đang định dừng")


class Consent(BaseModel):
    agreed: bool


class Approval(BaseModel):
    reviewer: str = Field(min_length=2, max_length=80, description="Tên nhân viên duyệt")
    use_extra_benefit: bool = True


class PledgeIn(BaseModel):
    case_id: str
    amount: int = Field(gt=0, le=1_000_000_000)


class StatementLine(BaseModel):
    ref: str = Field(min_length=1, max_length=64)
    amount: int = Field(gt=0)
    note: str = Field("", max_length=300)


class Statement(BaseModel):
    actor: str = Field(min_length=2, max_length=80)
    lines: list[StatementLine] = Field(max_length=1000)


class Message(BaseModel):
    text: str = Field(min_length=1, max_length=2000)


class ReasonIn(BaseModel):
    said: str | None = Field(None, max_length=2000, description="Câu người bệnh vừa nói, nếu có")
    on: date | None = Field(None, description="Ngày cần xét hiệu lực, bỏ trống thì lấy ngày hẹn khám")


class VehicleIn(BaseModel):
    name: str = Field(min_length=2, max_length=80, examples=["Xe 7 chỗ"])
    owner: str = Field(min_length=2, max_length=80, description="Nhà xe hoặc người có xe")
    route: str = Field(max_length=20, examples=["QL51"])
    visit_in_days: int = Field(ge=0, le=60, description="Chở cho lịch hẹn mấy ngày nữa")
    seats: int = Field(gt=0, le=60, description="Số ghế chở khách, không tính tài xế")
    reclining_seats: int = Field(0, ge=0, le=60)


class VehicleApproval(BaseModel):
    reviewer: str = Field(min_length=2, max_length=80, description="Tên nhân viên duyệt")
    note: str = Field(min_length=5, max_length=300, description="Đã đối chiếu bản gốc thế nào. Không ghi số giấy tờ")


def vehicle_view(v: Vehicle) -> dict:
    check = store.driver_checks.get(v.id)
    return {
        "id": v.id,
        "name": v.name,
        "owner": v.owner,
        "route": v.route,
        "visit_in_days": v.visit_in_days,
        "seats": v.seats,
        "reclining_seats": v.reclining_seats,
        "verified": v.verified,
        "driver_check": check
        and {
            "simulated": check.simulated,
            "document": check.kind,
            "warnings": warning_view(check.warnings),
            "to_review": check.to_review,
            "face_match": check.face_match,
        },
    }


def staff_view(case: Case) -> dict:
    return {
        "id": case.id,
        "name": case.name,
        "age": case.age,
        "course": case.course,
        "visit_in_days": case.visit_in_days,
        "gap": case.gap,
        "approved_by": case.approved_by or None,
        "flag": case.flag or None,
        "risk": risk.explain(case),
    }


def donor_view(case: Case) -> dict:
    """Nhà hảo tâm chỉ thấy hoàn cảnh ẩn danh: không tên, không ảnh, không tuổi chính xác."""
    low = case.age // 10 * 10
    return {
        "id": case.id,
        "age_group": f"{low} đến {low + 9} tuổi",
        "course": case.course,
        "gap": case.gap - store.donations.reserved(case.id),
        "verified_by_hospital": True,
    }


@app.get("/api/health", tags=["Hệ thống"])
def health() -> dict:
    return {"ok": True, "version": __version__, "sample_data": True}


@app.get("/api/cases", tags=["Nhân viên"], dependencies=[Staff])
def list_cases() -> list[dict]:
    """Danh sách ca, nguy cơ cao đứng trước, kèm lý do."""
    return [staff_view(c) for c in store.by_risk()]


@app.post("/api/cases/{case_id}/check-in", tags=["Người bệnh"])
def check_in(case_id: str, body: CheckIn) -> dict:
    """Ghi bốn câu trả lời của buổi hỏi thăm và chấm lại nguy cơ."""
    before = risk.score(store.get(case_id))
    after = store.check_in(case_id, **body.model_dump())
    return {"before": before, "after": risk.score(after)}


@app.put("/api/cases/{case_id}/consent", tags=["Người bệnh"])
def set_consent(case_id: str, body: Consent) -> dict:
    """Người bệnh cho phép hoặc thôi chia sẻ hoàn cảnh ẩn danh với nhà hảo tâm."""
    return {"share_consent": store.set_consent(case_id, body.agreed).share_consent}


@app.post("/api/cases/{case_id}/approve", tags=["Nhân viên"], dependencies=[Staff])
def approve(case_id: str, body: Approval) -> dict:
    """Duyệt gói hỗ trợ. Phải có tên người duyệt."""
    case = store.approve(case_id, body.reviewer, body.use_extra_benefit)
    return {"fund_paid": case.fund_paid, "fund_left": store.fund, **staff_view(case)}


@app.post("/api/cases/{case_id}/reason", tags=["AI"], dependencies=[Staff])
def reason(case_id: str, body: ReasonIn) -> dict:
    """Suy luận trên mạng ngữ nghĩa: quyền lợi, nguồn tiền, bếp, xe, kèm đường đi và lý do loại.

    Có câu nói của người bệnh thì mô hình học máy đọc trước, rồi nối kết quả vào mạng.
    """
    store.get(case_id)
    net = store.network()
    if body.said:
        net.add_signals(case_id, analyse_message(Message(text=body.said))["signals"])
    return net.reason(case_id, body.on)


@app.get("/api/network", tags=["AI"], dependencies=[Staff])
def network_size() -> dict:
    """Mạng đang có bao nhiêu nút, cạnh, loại nút và loại quan hệ."""
    return store.network().size()


@app.post("/api/messages/analyse", tags=["AI"])
def analyse_message(body: Message) -> dict:
    """Đọc tín hiệu cần giúp từ một câu người bệnh nói. Số giấy tờ được che trước khi xử lý."""
    text, masked = privacy.mask(body.text, [c.name for c in store.cases.values()])
    return {"text": text, "masked": masked, **signals.analyse(text)}


@app.post("/api/voice", tags=["AI"])
async def analyse_voice(file: Annotated[UploadFile, File()]) -> dict:
    """Chép lời tin thoại rồi đọc tín hiệu. Mô phỏng khi chưa cấu hình SmartVoice."""
    audio = await file.read(MAX_UPLOAD + 1)
    if len(audio) > MAX_UPLOAD:
        raise HTTPException(413, "Tệp quá 10 MB")
    transcript = vnpt.voice_service().transcribe(audio)
    return {"simulated": transcript.simulated, **analyse_message(Message(text=transcript.text))}


@app.post("/api/documents", tags=["AI"], dependencies=[Staff])
async def read_document(file: Annotated[UploadFile, File()]) -> dict:
    """Đọc giấy tờ. Trường nào dưới 85% độ chắc thì người phải đối chiếu."""
    image = await file.read(MAX_UPLOAD + 1)
    if len(image) > MAX_UPLOAD:
        raise HTTPException(413, "Tệp quá 10 MB")
    document = vnpt.reader_service().read_document(image)
    return {
        "simulated": document.simulated,
        "fields": [{"name": f.name, "value": f.value, "confidence": f.confidence} for f in document.fields],
        "to_review": document.to_review,
    }


@app.post("/api/policies/search", tags=["AI"])
def search_policy(body: Message) -> dict:
    """Tra quyền lợi BHYT và công tác xã hội. Không có nguồn thì không trả lời."""
    return policy.answer(body.text)


@app.get("/api/kitchen/plan", tags=["Điều phối"], dependencies=[Staff])
def kitchen_plan(today: Annotated[int | None, Query(ge=0, le=6)] = None) -> dict:
    """Đề nghị đổi ca nấu cho 7 ngày tới. today: 0 là Chủ nhật, bỏ trống thì lấy hôm nay."""
    if today is None:
        today = date.today().isoweekday() % 7
    d = store.data
    need = kitchen.needs(d["lunch_need"], today, d["dinner_ratio"])
    moves = kitchen.plan_greedy(d["shifts"], need, today)
    return {
        "shortage_before": kitchen.shortage(need, kitchen.supply(d["shifts"], today)),
        "shortage_after": kitchen.shortage(need, kitchen.supply(d["shifts"], today, moves)),
        "proposals": [
            {
                "kitchen": d["kitchens"][d["shifts"][m.shift].kitchen]["name"],
                "portions": d["shifts"][m.shift].portions,
                "to_day": m.to[0] + 1,
                "to_meal": ("trưa", "chiều")[m.to[1]],
            }
            for m in moves
        ],
    }


@app.get("/api/rides/plan", tags=["Điều phối"], dependencies=[Staff])
def rides_plan() -> dict:
    """Danh sách từng chuyến xe và những người còn chờ."""
    riders = rides.riders_from_cases(list(store.cases.values())) + store.data["other_riders"]
    allowed = graph.ride_candidates(store.network(), riders)
    trips, waiting = rides.match(riders, store.data["vehicles"], allowed)
    return {
        "trips": [
            {
                "vehicle": t.vehicle.name,
                "route": t.vehicle.route,
                "people": t.people,
                "seats": t.vehicle.seats,
                "stops": [
                    {"case": r.id, "pickup": r.pickup, "time": rides.pickup_time(r.km), "people": r.party_size}
                    for r in sorted(t.riders, key=lambda r: -r.km)
                ],
            }
            for t in trips
        ],
        "waiting": [{"case": r.id, "route": r.route, "people": r.party_size} for r in waiting],
    }


@app.get("/api/vehicles", tags=["Xe 0đ"], dependencies=[Staff])
def list_vehicles() -> list[dict]:
    """Các xe đã đăng ký, kèm kết quả kiểm giấy tờ tài xế nếu có."""
    return [vehicle_view(v) for v in store.data["vehicles"]]


@app.post("/api/vehicles", tags=["Xe 0đ"], status_code=201, dependencies=[Staff])
def register_vehicle(body: VehicleIn) -> dict:
    """Thêm một xe. Xe chưa xác thực tài xế thì chưa được xếp chở ai."""
    return vehicle_view(store.register_vehicle(**body.model_dump()))


@app.post("/api/vehicles/{vehicle_id}/driver-check", tags=["Xe 0đ"], dependencies=[Staff])
def check_driver(
    vehicle_id: str,
    front: Front,
    back: Back,
    document: Kind = "bang_lai",
    face: Annotated[UploadFile | None, File(description="Ảnh chân dung, không bắt buộc. Có thì xét người thật và so với giấy tờ")] = None,
) -> dict:
    """Đọc giấy tờ tài xế và tìm dấu cần xem lại bằng VNPT eKYC. Mô phỏng khi chưa có khóa.

    Máy không tự duyệt. Nhân viên đối chiếu bản gốc rồi gọi verify.
    """
    store.vehicle(vehicle_id)
    service = connect()
    photos = [read_photo(front, "Mặt trước"), read_photo(back, "Mặt sau")]
    check = service.check(document, *photos, read_photo(face, "Ảnh chân dung") if face else None)
    store.save_driver_check(vehicle_id, check)
    return {
        **vehicle_view(store.vehicle(vehicle_id)),
        "fields": fields_view(check),
    }


@app.post("/api/vehicles/{vehicle_id}/verify", tags=["Xe 0đ"], dependencies=[Staff])
def verify_vehicle(vehicle_id: str, body: VehicleApproval) -> dict:
    """Nhân viên nhận xe sau khi đối chiếu. Phải kiểm giấy tờ trước và ghi đã đối chiếu thế nào."""
    return vehicle_view(store.verify_vehicle(vehicle_id, body.reviewer, body.note))


@app.get("/api/funding/compare", tags=["Điều phối"], dependencies=[Staff])
def compare_funding(pool: Annotated[int | None, Query(ge=0)] = None) -> dict:
    """So hai cách chia cùng một khoản tiền: theo lượt chia sẻ và theo nguy cơ."""
    amount = store.data["simulated_donation"] if pool is None else pool
    return funding.compare(list(store.cases.values()), amount)


@app.get("/api/donors/cases", tags=["Nhà hảo tâm"])
def donor_cases() -> list[dict]:
    """Các ca đã duyệt, còn thiếu tiền và người bệnh đồng ý chia sẻ. Đã ẩn danh."""
    views = [donor_view(c) for c in store.by_risk() if store.open_to_donors(c)]
    return [v for v in views if v["gap"] > 0]


@app.post("/api/donors/pledges", tags=["Nhà hảo tâm"], status_code=201)
def create_pledge(body: PledgeIn) -> dict:
    """Hứa góp. Trả về mã để ghi trong nội dung chuyển khoản vào tài khoản bệnh viện."""
    pledge = store.pledge(body.case_id, body.amount)
    return {"code": pledge.code, "amount": pledge.amount, "status": pledge.status}


@app.post("/api/reconcile", tags=["Nhân viên"], dependencies=[Staff])
def reconcile(body: Statement) -> dict:
    """Khớp sao kê với lời hứa góp. Dòng không khớp được trả lại cho người xử lý."""
    result = store.reconcile([line.model_dump() for line in body.lines], body.actor)
    return {
        "matched": [{"code": p.code, "case_id": p.case_id, "amount": p.amount} for p in result["matched"]],
        "needs_review": result["needs_review"],
    }


@app.get("/api/ledger", tags=["Nhân viên"], dependencies=[Staff])
def ledger() -> dict:
    """Sổ đối soát và kết quả kiểm tra xem có dòng nào bị sửa không."""
    return {"intact": store.ledger.first_broken() is None, "entries": store.ledger.dump()}


if (WEB / "index.html").exists():
    app.mount("/css", StaticFiles(directory=WEB / "css"), name="css")
    app.mount("/img", StaticFiles(directory=WEB / "img"), name="img")
    app.mount("/js", StaticFiles(directory=WEB / "js"), name="js")
    app.mount("/logo", StaticFiles(directory=WEB / "logo"), name="logo")

    @app.get("/", include_in_schema=False)
    def home() -> FileResponse:
        return FileResponse(WEB / "index.html")

    @app.get("/kiem-giay-to.html", include_in_schema=False)
    def check_page() -> FileResponse:
        return FileResponse(WEB / "kiem-giay-to.html")
