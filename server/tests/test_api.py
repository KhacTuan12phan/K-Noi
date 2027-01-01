import pytest
from fastapi.testclient import TestClient

from knoi import api

CASE = "KN-0142"


@pytest.fixture
def client(monkeypatch):
    monkeypatch.delenv("KNOI_STAFF_KEY", raising=False)
    api.store.reset()
    return TestClient(api.app)


def test_full_loop(client):
    """Đi hết vòng: hỏi thăm, duyệt, góp tiền, đối soát, hết thiếu."""
    answers = {"money": 2, "travel": 2, "distress": 8, "stop": 1}
    assert client.post(f"/api/cases/{CASE}/check-in", json=answers).json() == {"before": 38, "after": 77}
    assert client.get("/api/cases").json()[0]["id"] == CASE

    assert CASE not in [c["id"] for c in client.get("/api/donors/cases").json()]
    approved = client.post(f"/api/cases/{CASE}/approve", json={"reviewer": "Chị Thu"}).json()
    assert (approved["gap"], approved["risk"]["score"]) == (3_500_000, 41)

    pledge = client.post("/api/donors/pledges", json={"case_id": CASE, "amount": 3_500_000})
    assert pledge.status_code == 201
    assert CASE not in [c["id"] for c in client.get("/api/donors/cases").json()]

    line = {"ref": "FT1", "amount": 3_500_000, "note": pledge.json()["code"]}
    done = client.post("/api/reconcile", json={"actor": "Kế toán", "lines": [line]}).json()
    assert len(done["matched"]) == 1
    case = next(c for c in client.get("/api/cases").json() if c["id"] == CASE)
    assert (case["gap"], case["risk"]["score"]) == (0, 33)

    book = client.get("/api/ledger").json()
    assert book["intact"]
    assert [e["kind"] for e in book["entries"]] == ["hoi_tham", "duyet_goi", "hua_gop", "da_nhan_tien"]


def test_donors_never_see_identity(client):
    body = client.get("/api/donors/cases")
    names = [c.name.split()[-1] for c in api.store.cases.values()]
    assert body.json() and not any(n in body.text for n in names)
    assert set(body.json()[0]) == {"id", "age_group", "course", "gap", "verified_by_hospital"}


def test_patient_can_withdraw_consent(client):
    client.post(f"/api/cases/{CASE}/approve", json={"reviewer": "Chị Thu"})
    visible = lambda: CASE in [c["id"] for c in client.get("/api/donors/cases").json()]
    assert visible()
    client.put(f"/api/cases/{CASE}/consent", json={"agreed": False})
    assert not visible()
    assert client.post("/api/donors/pledges", json={"case_id": CASE, "amount": 1000}).status_code == 422


def test_cannot_donate_to_an_unapproved_case(client):
    assert client.post("/api/donors/pledges", json={"case_id": CASE, "amount": 1000}).status_code == 422


def test_staff_key_protects_staff_pages(client, monkeypatch):
    monkeypatch.setenv("KNOI_STAFF_KEY", "khoa-thu-nghiem")
    for path in ("/api/cases", "/api/ledger", "/api/kitchen/plan", "/api/rides/plan", "/api/funding/compare"):
        assert client.get(path).status_code == 401
        assert client.get(path, headers={"X-Staff-Key": "sai"}).status_code == 401
    assert client.get("/api/donors/cases").status_code == 200


def test_staff_key_accepts_the_right_key(client, monkeypatch):
    monkeypatch.setenv("KNOI_STAFF_KEY", "khoa-thu-nghiem")
    assert client.get("/api/cases", headers={"X-Staff-Key": "khoa-thu-nghiem"}).status_code == 200


def test_unknown_case_and_bad_input(client):
    assert client.post("/api/cases/KHONG-CO/approve", json={"reviewer": "Chị Thu"}).status_code == 404
    bad = {"money": 5, "travel": 0, "distress": 0, "stop": 0}
    assert client.post(f"/api/cases/{CASE}/check-in", json=bad).status_code == 422
    assert client.post("/api/messages/analyse", json={"text": ""}).status_code == 422


def test_message_is_masked_before_analysis(client):
    body = client.post("/api/messages/analyse", json={"text": "Tôi hết tiền rồi, gọi tôi số 0912345678"}).json()
    assert body["masked"] == {"DIEN_THOAI": 1} and "0912345678" not in body["text"]
    assert body["signals"][0]["signal"] == "tien"




def test_plans(client):
    kitchen = client.get("/api/kitchen/plan").json()
    assert (kitchen["shortage_before"], kitchen["shortage_after"]) == (2140, 503)
    assert sum(t["people"] for t in client.get("/api/rides/plan").json()["trips"]) == 18
    compared = client.get("/api/funding/compare").json()
    assert (compared["covered_by_popularity"], compared["covered_by_risk"]) == (1, 5)


def test_serves_the_website_but_not_the_server_files(client):
    assert "K-Nối" in client.get("/").text
    assert client.get("/js/ung-dung.js").status_code == 200
    for path in ("/server/knoi/api.py", "/js/../server/requirements.txt", "/js/%2e%2e/server/requirements.txt"):
        assert client.get(path).status_code == 404


def test_risk_of_distance_stays_until_there_is_a_seat(client):
    """Tuyến Vũng Tàu chưa có xe, nên duyệt gói không được làm giảm điểm đường đi."""

    def distance(case):
        return next(r["points"] for r in case["risk"]["reasons"] if r["key"] == "distance")

    before = next(c for c in client.get("/api/cases").json() if c["id"] == "KN-0125")
    after = client.post("/api/cases/KN-0125/approve", json={"reviewer": "Chị Thu"}).json()
    assert distance(after) == distance(before) > 0


def test_browser_rechecks_web_files(client):
    """Thiếu no-cache thì sửa web xong, trình duyệt vẫn chạy bản đã lưu."""
    for path in ("/", "/js/man-hinh-doi-tac.js", "/css/style.css"):
        assert client.get(path).headers["cache-control"] == "no-cache"
    assert "cache-control" not in client.get("/api/smartbot/status").headers
