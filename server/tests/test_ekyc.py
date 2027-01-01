"""Kiểm tra phần nối VNPT eKYC bằng máy chủ giả, dựng theo tài liệu mô tả API. Chưa gọi VNPT thật."""

import io
import json

import httpx
import pytest
from fastapi.testclient import TestClient
from PIL import Image

from knoi import api, ekyc
from knoi.ekyc import Keys, VnptEkyc, ekyc_service
from knoi.models import RuleError
from knoi.vnpt import ServiceError

ENV = {
    "KNOI_EKYC_TOKEN_ID": "id-thu",
    "KNOI_EKYC_TOKEN_KEY": "key-thu",
    "KNOI_EKYC_ACCESS_TOKEN": "bearer ma-thu",
}


def photo(size=(80, 50), orientation=None, top="red"):
    """Ảnh giả: dải màu ở mép trên để biết ảnh đã xoay hướng nào."""
    image = Image.new("RGB", size, "white")
    image.paste(top, (0, 0, size[0], 12))
    exif, out = Image.Exif(), io.BytesIO()
    if orientation:
        exif[0x0112] = orientation
    image.save(out, "JPEG", exif=exif, quality=95)
    return out.getvalue()


JPG = photo()
LICENCE = {
    "msg": "OK",
    "id": "790123456789",
    "id_prob": 0.99,
    "name": "NGUYỄN VĂN THỬ",
    "name_prob": 0.97,
    "birth_day": "02/01/1980",
    "birth_day_prob": 0.99,
    "rank": "D",
    "issue_date": "05/05/2022",
    "issue_date_prob": 0.6,
    "issue_place": "-",
    "issue_place_prob": 0,
    "valid_date": "05/05/2027",
    "recent_location": "24A, Dương Quảng, Gia Lâm, Hà Nội",
    "general_warning": [],
    "tampering": {"is_legal": "yes", "warning": []},
    "expire_warning": "no",
}
REAL = {"liveness": "success", "liveness_msg": "Giấy tờ thật", "fake_liveness": "fail", "fake_print_photo": "fail"}


def ok(obj):
    return httpx.Response(200, json={"message": "IDG-00000000", "statusCode": 200, "object": obj})


FACE = {"liveness": "success", "liveness_msg": "Người thật", "is_eye_open": "yes", "blur_face": "no", "background_warning": "no"}
MATCH = {"msg": "MATCH", "result": "Khuôn mặt khớp 99,7%", "prob": 99.7, "multiple_faces": False, "match_warning": "no"}


class Vnpt:
    """VNPT giả: nhớ lại mọi lời gọi, trả lời theo đường dẫn."""

    def __init__(self, licence=LICENCE, card=None, face=FACE, match=MATCH):
        self.calls, self.licence, self.card = [], licence, card or (lambda image: REAL)
        self.face, self.match = face, match

    def __call__(self, request):
        path, body = request.url.path, request.read()
        self.calls.append((path, request.headers, body))
        if path == "/file-service/v1/addFile":
            name = next(n for n in ("front", "back", "face", "card") if f'filename="{n}.'.encode() in body)
            return ok({"hash": f"idg/{name}"})
        if path == "/ai/v1/web/card/liveness":
            return ok(self.card(json.loads(body)["img"]))
        if path == "/ai/v1/face/liveness":
            return ok(self.face)
        if path == "/ai/v1/web/face/compare":
            return ok(self.match)
        assert path == "/ai/v1/web/ocr/id"
        return ok(self.licence)

    def bodies(self, path):
        return [json.loads(b) for p, _, b in self.calls if p == path]


def service(handler):
    client = httpx.Client(transport=httpx.MockTransport(handler))
    return VnptEkyc(Keys.from_env(ENV), client=client, pause=0)


def test_follows_the_vnpt_document():
    vnpt = Vnpt()
    check = service(vnpt).check("bang_lai", JPG, JPG, JPG)
    assert sorted(p for p, _, _ in vnpt.calls) == [
        "/ai/v1/face/liveness",
        *["/ai/v1/web/card/liveness"] * 2,
        "/ai/v1/web/face/compare",
        "/ai/v1/web/ocr/id",
        *["/file-service/v1/addFile"] * 3,
    ]
    for path, headers, _ in vnpt.calls:
        assert (headers["authorization"], headers["token-id"], headers["token-key"]) == ("Bearer ma-thu", "id-thu", "key-thu")
        assert headers["mac-address"]
        kind = "multipart/form-data; boundary=" if "addFile" in path else "application/json"
        assert headers["content-type"].startswith(kind)
    ocr = vnpt.bodies("/ai/v1/web/ocr/id")[0]
    assert (ocr["img_front"], ocr["img_back"], ocr["type"]) == ("idg/front", "idg/back", 6)
    assert all(ocr[k] for k in ("client_session", "token", "crop_param")) and len(ocr["client_session"]) <= 255
    assert {b["img"] for b in vnpt.bodies("/ai/v1/web/card/liveness")} == {"idg/front", "idg/back"}
    compare = vnpt.bodies("/ai/v1/web/face/compare")[0]
    assert (compare["img_front"], compare["img_face"]) == ("idg/front", "idg/face")
    assert vnpt.bodies("/ai/v1/face/liveness")[0]["img"] == "idg/face"
    assert (check.simulated, check.warnings, check.face_match) == (False, [], True)


WRONG = httpx.Response(400, json={"message": "IDG-00010445", "errors": ["Loại giấy tờ không hợp lệ"]})


class RejectsType6(Vnpt):
    """Như VNPT thật ngày 1/1/2027: type 6 thì báo sai loại."""

    def __init__(self, auto, four=None, card_ok=True):
        super().__init__()
        self.auto, self.four, self.card_ok = auto, four, card_ok

    def __call__(self, request):
        answer = super().__call__(request) if "/ocr/" not in request.url.path else None
        path = request.url.path
        if path.endswith("/card/liveness") and not self.card_ok:
            return WRONG
        if answer:
            return answer
        body = json.loads(request.read())
        self.calls.append((path, request.headers, request.content))
        assert body["img_back"]
        if path == "/ai/v1/ocr/id":
            return httpx.Response(401, json={"message": "IDG-00000401", "errors": ["No permission to access api"]})
        reply = {-1: self.auto, 4: self.four}.get(body.get("type"))
        return ok(reply) if reply else WRONG


def test_licence_falls_back_to_other_ways_of_asking():
    licence = LICENCE | {"type_id": 4}
    for vnpt in (RejectsType6(licence), RejectsType6(None, licence), RejectsType6(licence, card_ok=False)):
        check = service(vnpt).check("bang_lai", JPG, JPG)
        assert check.kind == "bang_lai" and check.fields[3].value == "D"
        assert check.warnings == ([] if vnpt.card_ok else ["chua_xet_duoc_mat_truoc", "chua_xet_duoc_mat_sau"])


def test_an_id_card_is_never_accepted_as_a_licence():
    with pytest.raises(RuleError, match="Nhân viên xem bản gốc") as error:
        service(RejectsType6(LICENCE | {"type_id": 5, "card_type": "CĂN CƯỚC CÔNG DÂN"})).check("bang_lai", JPG, JPG)
    assert "IDG" not in str(error.value) and "không phải bằng lái" in " ".join(error.value.technical)


def test_trying_every_way_says_what_to_do_next():
    """Bảng thử chỉ có loại giấy, hạng, ngày hết hạn: chụp gửi VNPT không lộ tên và số bằng."""
    blocked = service(RejectsType6(None)).try_licence(JPG, JPG)
    assert [w["code"] for w in blocked["ways"]] == ["IDG-00010445"] * 11 + [""]
    assert "Thử thêm một bằng lái khác" in blocked["verdict"] and "No permission" in blocked["ways"][-1]["detail"]
    a1 = LICENCE | {"type_id": 4, "rank": "A1", "card_type": "GIẤY PHÉP LÁI XE"}
    found = service(RejectsType6(None, a1)).try_licence(JPG, JPG)
    assert [w["ok"] for w in found["ways"]] == [False, True]  # đọc được thì dừng, không tốn thêm lượt
    assert found["ways"][1]["rank"] == "A1" and "Type 4" in found["verdict"]
    assert "790123456789" not in str(found) and "NGUYỄN VĂN THỬ" not in str(found)
    # căn cước gửi nhầm thì không được coi là bằng lái
    card = service(RejectsType6(LICENCE | {"type_id": 5})).try_licence(JPG, JPG)
    assert not any(w["ok"] for w in card["ways"])


class NeedsUprightCard(Vnpt):
    """Chỉ đọc được khi thẻ nằm ngang, mép trên (màu đỏ) ở trên."""

    def __call__(self, request):
        if "/ocr/" in request.url.path:
            last = [b for p, _, b in self.calls if p.endswith("addFile") and b'filename="front.' in b][-1]
            start = last.index(b"\xff\xd8\xff")
            image = Image.open(io.BytesIO(last[start:]))
            r, g, _ = image.convert("RGB").getpixel((image.width // 2, 3))
            if image.width < image.height or not (r > 200 and g < 80):
                self.calls.append((request.url.path, request.headers, request.read()))
                return WRONG
        return super().__call__(request)


@pytest.mark.parametrize("turn, reads", [(Image.Transpose.ROTATE_270, 2), (Image.Transpose.ROTATE_90, 3)])
def test_sideways_photo_is_turned_until_vnpt_can_read_it(turn, reads):
    out = io.BytesIO()
    Image.open(io.BytesIO(JPG)).transpose(turn).save(out, "JPEG", quality=95)
    for kind in ("bang_lai", "cccd"):
        vnpt = NeedsUprightCard()
        assert service(vnpt).check(kind, out.getvalue(), out.getvalue()).warnings == []
        assert len(vnpt.bodies("/ai/v1/web/ocr/id")) == reads
        assert len(vnpt.bodies("/ai/v1/web/card/liveness")) == 2


def test_orientation_written_in_the_photo_is_applied_first():
    # Hướng 6: điện thoại ghi ảnh nằm, kèm lời dặn xoay phải 90 độ khi xem.
    ways = ekyc.turned(photo((80, 50), orientation=6))
    assert [Image.open(io.BytesIO(p)).size for _, p in ways] == [(50, 80), (80, 50), (80, 50)]
    assert ekyc.turned(JPG) == [("giữ nguyên hướng", JPG)]
    with pytest.raises(RuleError, match="Không mở được ảnh"):
        ekyc.turned(b"\xff\xd8\xff hong")


def test_face_is_sent_only_when_given():
    vnpt = Vnpt()
    assert service(vnpt).check("cccd", JPG, JPG).face_match is None
    assert not [p for p, _, _ in vnpt.calls if "/face/" in p]
    assert vnpt.bodies("/ai/v1/web/ocr/id")[0]["type"] == -1


def test_face_problems_become_warnings():
    face = FACE | {"liveness": "failure", "is_eye_open": "no", "multiple_faces_details": {"multiple_face_1": True}}
    match = MATCH | {"msg": "NOMATCH", "match_warning": "yes"}
    check = service(Vnpt(face=face, match=match)).check("cccd", JPG, JPG, JPG)
    assert check.face_match is False
    assert check.warnings == ["khuon_mat_khong_that", "nham_mat", "nhieu_khuon_mat", "khuon_mat_khong_khop", "khuon_mat_sat_nguong"]
    assert set(check.warnings) <= set(ekyc.WARNINGS)


class NoFaceAccess(Vnpt):
    """Khóa không được gọi địa chỉ app. web: địa chỉ web có cho gọi không."""

    def __init__(self, web):
        super().__init__()
        self.web = web

    def __call__(self, request):
        if request.url.path == "/ai/v1/web/face/liveness" and self.web:
            return ok(FACE)
        if request.url.path.endswith("/face/liveness"):
            return httpx.Response(401, json={"message": "IDG-00000401", "errors": ["Không có quyền gọi api"]})
        return super().__call__(request)


def test_face_2d_tries_the_web_address_when_refused():
    assert service(NoFaceAccess(web=True)).face_liveness(JPG).result["liveness"] == "success"
    with pytest.raises(ServiceError, match="địa chỉ web.*Không có quyền"):
        service(NoFaceAccess(web=False)).face_liveness(JPG)
    # Trong lượt kiểm tài xế thì không bỏ phần giấy tờ đã đọc được.
    check = service(NoFaceAccess(web=False)).check("cccd", JPG, JPG, JPG)
    assert check.warnings == ["chua_xet_duoc_khuon_mat"] and check.face_match is True and check.fields


@pytest.mark.parametrize("field, call", [("face", "face_liveness"), ("match", "compare")])
def test_missing_face_answer_is_an_error_not_a_pass(field, call):
    photos = (JPG,) if call == "face_liveness" else (JPG, JPG)
    with pytest.raises(ServiceError):
        getattr(service(Vnpt(**{field: {}})), call)(*photos)


def test_keeps_only_needed_fields_and_flags_unsure_ones():
    check = service(Vnpt()).check("bang_lai", JPG, JPG)
    values = {f.name: f.value for f in check.fields}
    assert values["so_giay_to"] == "790123456789" and values["hang"] == "D" and values["noi_cap"] == ""
    assert "Gia Lâm" not in str(check)
    # Hạng và ngày hết hạn: VNPT không trả độ chắc. Ngày cấp 0,6. Nơi cấp trống.
    assert check.to_review == ["hang", "ngay_cap", "noi_cap", "ngay_het_han"]


def test_card_id_confidence_is_its_weakest_digit():
    paper = {k: v for k, v in LICENCE.items() if k != "id_prob"} | {"id_probs": "[0.99, 0.5, 0.98]"}
    check = service(Vnpt(paper)).check("cccd", JPG, JPG)
    assert check.fields[0].confidence == 0.5 and "hang" not in [f.name for f in check.fields]


def test_warnings_from_every_source_are_merged():
    paper = LICENCE | {
        "general_warning": ["qua_han_mat_truoc", "ma_moi_cua_vnpt"],
        "expire_warning": "yes",
        "tampering": {"is_legal": "no", "warning": ["id_sua_xoa", "id_post_code_ko_khop"]},
        "match_front_back": {"match_id": "yes", "match_name": "no"},
        "checking_result_back": {"check_photocopied_result": "1"},
    }
    card = lambda image: REAL | ({"liveness": "failure", "fake_print_photo": True} if image == "idg/back" else {})
    assert service(Vnpt(paper, card)).check("bang_lai", JPG, JPG).warnings == [
        "khong_chup_truc_tiep_mat_sau",
        "ban_in_mau_mat_sau",
        "qua_han_mat_truoc",
        "ma_moi_cua_vnpt",
        "id_sua_xoa",
        "mat_truoc_mat_sau_khong_khop",
        "ban_photo",
    ]
    assert "ma_moi_cua_vnpt" in ekyc.describe("ma_moi_cua_vnpt")


def test_every_warning_we_create_has_words():
    made = {*ekyc.FLAGS.values(), "ban_photo"} | {f"{k}_{s}" for k in ("khong_chup_truc_tiep", "ban_in_mau", "chua_xet_duoc") for s in ("mat_truoc", "mat_sau")}
    assert made <= set(ekyc.WARNINGS)


def test_bad_photo_is_the_users_to_fix_but_bad_key_is_ours():
    def answer(status, code, errors):
        return lambda _: httpx.Response(status, json={"message": code, "errors": errors, "statusCode": status})

    with pytest.raises(RuleError, match="Mặt sau không hợp lệ"):
        service(answer(400, "IDG-00010449", ["Mặt sau giấy tờ không hợp lệ"])).check("bang_lai", JPG, JPG)
    with pytest.raises(RuleError, match="chọn document là cccd") as caught:
        service(answer(400, "IDG-00010445", ["Loại giấy tờ không hợp lệ"])).check("bang_lai", JPG, JPG)
    assert "gửi lại ảnh" not in str(caught.value) and "bước" in str(caught.value)
    with pytest.raises(ServiceError, match="Access token không đúng") as caught:
        service(answer(401, "IDG-00000401", ["Access token không đúng"])).check("bang_lai", JPG, JPG)
    assert "ma-thu" not in str(caught.value)
    with pytest.raises(ServiceError):
        service(answer(200, "IDG-00000500", [])).check("bang_lai", JPG, JPG)


@pytest.mark.parametrize("card", [{}, {"liveness": None}])
def test_missing_liveness_is_an_error_not_a_pass(card):
    with pytest.raises(ServiceError):
        service(Vnpt(card=lambda _: card)).check("bang_lai", JPG, JPG)


def test_keys_come_from_environment_only():
    assert ekyc_service({}).simulated and not ekyc_service(ENV).simulated
    assert Keys.from_env(ENV).url == "https://api.idg.vnpt.vn"
    assert not any(secret in repr(Keys.from_env(ENV)) for secret in ("id-thu", "key-thu", "ma-thu"))
    with pytest.raises(ServiceError, match="KNOI_EKYC_TOKEN_KEY"):
        ekyc_service(ENV | {"KNOI_EKYC_TOKEN_KEY": ""})
    with pytest.raises(ServiceError):
        ekyc_service(ENV | {"KNOI_EKYC_URL": "http://vnpt.example"})


# ---- Đi qua API của K-Nối ----

VAN = {"name": "Xe 7 chỗ", "owner": "Nhóm xe mẫu", "route": "QL51", "visit_in_days": 5, "seats": 6, "reclining_seats": 1}
PHOTOS = {"front": ("a.jpg", JPG), "back": ("b.jpg", JPG)}
APPROVAL = {"reviewer": "Chị Thu", "note": "Đã xem bằng lái gốc, còn hạn"}


@pytest.fixture
def client(monkeypatch):
    for name in ("KNOI_STAFF_KEY", *ENV, "KNOI_EKYC_URL"):
        monkeypatch.delenv(name, raising=False)
    api.store.reset()
    yield TestClient(api.app)
    api.store.reset()


def riders_on(client, name_route):
    trips = client.get("/api/rides/plan").json()["trips"]
    return sum(t["people"] for t in trips if t["route"] == name_route)


def test_new_vehicle_carries_people_only_after_check_and_approval(client):
    van = client.post("/api/vehicles", json=VAN)
    assert van.status_code == 201 and not van.json()["verified"]
    path = f"/api/vehicles/{van.json()['id']}"
    assert riders_on(client, "QL51") == 0
    assert client.post(f"{path}/verify", json=APPROVAL).status_code == 422

    checked = client.post(f"{path}/driver-check", files=PHOTOS).json()
    assert checked["driver_check"]["simulated"] and not checked["verified"] and checked["fields"]
    assert riders_on(client, "QL51") == 0

    assert client.post(f"{path}/verify", json=APPROVAL).json()["verified"]
    assert riders_on(client, "QL51") > 0
    book = client.get("/api/ledger").json()
    assert book["intact"] and [e["kind"] for e in book["entries"]] == ["dang_ky_xe", "duyet_xe"]


def test_real_check_keeps_no_identity_and_needs_a_staff_key(client, monkeypatch):
    real = service(Vnpt())
    monkeypatch.setattr(ekyc, "ekyc_service", lambda: real)
    assert client.post("/api/vehicles/X1/driver-check", files=PHOTOS).status_code == 503

    monkeypatch.setenv("KNOI_STAFF_KEY", "khoa-thu-nghiem")
    assert client.post("/api/vehicles/X1/driver-check", files=PHOTOS).status_code == 401
    staff = {"X-Staff-Key": "khoa-thu-nghiem"}
    answer = client.post("/api/vehicles/X1/driver-check", files=PHOTOS, headers=staff)
    assert answer.json()["fields"][0]["value"] == "790123456789" and not answer.json()["driver_check"]["simulated"]
    client.post("/api/vehicles/X1/verify", json=APPROVAL, headers=staff)
    for path in ("/api/vehicles", "/api/ledger"):
        assert "790123456789" not in client.get(path, headers=staff).text
    assert "790123456789" not in str(api.store.driver_checks)


EACH = {
    "ocr": {"front": ("a.jpg", JPG), "back": ("b.jpg", JPG)},
    "liveness-card": {"image": ("a.jpg", JPG)},
    "liveness-face": {"image": ("a.jpg", JPG)},
    "compare": {"front": ("a.jpg", JPG), "face": ("b.jpg", JPG)},
}


@pytest.mark.parametrize("name", EACH)
def test_each_vnpt_api_has_its_own_endpoint(client, monkeypatch, name):
    path = f"/api/ekyc/{name}"
    assert client.post(path, files=EACH[name]).json()["simulated"]
    real = service(Vnpt())
    monkeypatch.setattr(ekyc, "ekyc_service", lambda: real)
    assert client.post(path, files=EACH[name]).status_code == 503
    monkeypatch.setenv("KNOI_STAFF_KEY", "khoa-thu-nghiem")
    assert client.post(path, files=EACH[name]).status_code == 401
    answer = client.post(path, files=EACH[name], headers={"X-Staff-Key": "khoa-thu-nghiem"})
    assert answer.status_code == 200 and not answer.json()["simulated"] and answer.json()["warnings"] == []
    assert not api.store.driver_checks


def test_licence_ways_needs_the_staff_key(client, monkeypatch):
    files, path = EACH["ocr"], "/api/ekyc/licence-ways"
    assert client.post(path, files=files).json()["simulated"]
    real = service(RejectsType6(None))
    monkeypatch.setattr(ekyc, "ekyc_service", lambda: real)
    monkeypatch.setenv("KNOI_STAFF_KEY", "khoa-thu-nghiem")
    assert client.post(path, files=files).status_code == 401 and not real.client._transport.handler.calls
    answer = client.post(path, files=files, headers={"X-Staff-Key": "khoa-thu-nghiem"}).json()
    assert len(answer["ways"]) == 12 and not answer["simulated"]


def test_rejects_bad_requests_before_calling_vnpt(client):
    assert client.post("/api/vehicles/X99/driver-check", files=PHOTOS).json() == {"detail": "Không có xe X99"}
    assert client.post("/api/vehicles/X1/driver-check", files={**PHOTOS, "back": ("b.heic", b"abc")}).status_code == 415
    assert client.post("/api/vehicles/X1/driver-check", files={"front": ("a.jpg", JPG)}).status_code == 422
    assert client.post("/api/vehicles/X1/driver-check", files=PHOTOS, data={"document": "ho_chieu"}).status_code == 422
    assert client.post("/api/vehicles", json=VAN | {"route": "QL99"}).status_code == 422


def test_call_log_shows_codes_but_no_keys_or_personal_data(capsys, monkeypatch):
    monkeypatch.delenv("VERCEL", raising=False)
    monkeypatch.delenv("KNOI_CALL_LOG", raising=False)
    with pytest.raises(RuleError):
        service(RejectsType6(None)).ocr("bang_lai", JPG, JPG)
    service(Vnpt(LICENCE | {"type_id": 4})).ocr("bang_lai", JPG, JPG)
    log = capsys.readouterr().out
    assert "'type': 6" in log and "HTTP 400 LỖI" in log and "IDG-00010445" in log and "KẾT LUẬN" in log
    assert "ĐƯỢC" in log and "'rank': 'D'" in log
    for secret in ("id-thu", "key-thu", "ma-thu", "790123456789", "NGUYỄN VĂN THỬ", "02/01/1980", "Dương Quảng", "hash"):
        assert secret not in log
    monkeypatch.setenv("VERCEL", "1")
    service(Vnpt()).ocr("bang_lai", JPG, JPG)
    assert capsys.readouterr().out == ""
