"""Kiểm tra phần đọc giấy bằng máy chủ giả, trả lời đúng dạng trong tài liệu SmartReader (details=true)."""

import importlib.util
import io
import json
from datetime import date
from pathlib import Path

import httpx
import pytest
from fastapi.testclient import TestClient
from PIL import Image

from knoi import api, reader_api
from knoi.reader import KINDS, Keys, SmartReader, missing, money, parse
from knoi.vnpt import ServiceError

ROOT = Path(__file__).resolve().parents[2]
ENV = {"KNOI_SMARTREADER_TOKEN_ID": "id-thu", "KNOI_SMARTREADER_TOKEN_KEY": "key-thu", "KNOI_SMARTREADER_ACCESS_TOKEN": "Bearer ma-thu"}
ON = date(2027, 1, 4)


def page(lines=(), tables=(), score=0.99, notes=()):
    """Dựng phần object như SmartReader: lines là List chứa Phrase, bảng là Table có html và cells."""
    phrases = [{"text": t, "confidence_score": s, "type": "Phrase", "page_id": 1} for t, s in ((x, score) if isinstance(x, str) else x for x in lines)]
    boxes = []
    for rows in tables:
        html = "".join("<tr>" + "".join(f'<td colspan="{c[1]}">{c[0]}</td>' if isinstance(c, tuple) else f"<td>{c}</td>" for c in r) + "</tr>" for r in rows)
        cells = [{"text": c[0] if isinstance(c, tuple) else c, "confidence_score": score, "type": "Cell"} for r in rows for c in r]
        boxes.append({"type": "Table", "text": "Not available, please check attribution 'html'", "html": f"<html><body><table>{html}</table></body></html>", "cells": cells, "confidence_score": 0.02})
    return {
        "lines": [{"type": "List", "cells": phrases, "confidence_score": 1.0}],
        "paragraphs": [{"type": "List", "cells": boxes, "confidence_score": 1.0}],
        "warning_messages": list(notes),
        "num_of_pages": 1,
    }


def read(kind, body, name="An Tâm", on=ON):
    paper = KINDS[kind][1](parse(body), name, on)
    return {f.name: f.value for f in paper.fields}, {c.name: c.ok for c in paper.checks}, paper


HEAD = ["STT", "Nội dung", "ĐVT", "SL", "Đơn giá", "Thành tiền", "Quỹ BHYT", "Cùng chi trả", "Tự trả"]
ROWS = [
    HEAD,
    ["1", "Thuốc hóa trị", "lọ", "4", "3.000.000", "12.000.000", "9.400.000", "2.600.000", "0"],
    ["2", "Xét nghiệm", "lần", "2", "1.200.000", "2.400.000", "2.400.000", "0", "0"],
    ["3", "Thuốc ngoài danh mục", "lọ", "2", "3.500.000", "7.000.000", "0", "0", "7.000.000"],
    [("Tổng cộng", 5), "21.400.000", "11.800.000", "2.600.000", "7.000.000"],
]
SUMS = [
    "Họ tên người bệnh: Nguyễn An Tâm   Năm sinh: 2016",
    "Tổng chi phí cả đợt điều trị: 21.400.000 đồng",
    "Trong đó, số tiền do:",
    "- Quỹ BHYT thanh toán: 11.800.000 đồng",
    "- Người bệnh trả: 9.600.000 đồng, trong đó:",
    "+ Cùng trả trong phạm vi BHYT: 2.600.000 đồng",
    "+ Các khoản phải trả khác: 7.000.000 đồng",
    "- Nguồn khác: 0 đồng",
]
BILL = {"tong": 21_400_000, "bhyt": 11_800_000, "nguoi_benh": 9_600_000, "cung_tra": 2_600_000, "tu_tra": 7_000_000}


def test_bill_is_read_and_adds_up():
    fields, checks, paper = read("bang_ke", page(SUMS, [ROWS]))
    assert fields == BILL
    assert checks == {"cong_tong": True, "cong_benh": True, "cong_dong": True, "hai_cho": True, "ten": True}
    assert paper.to_review == []


def test_amount_may_sit_on_the_next_line_and_table_order_does_not_matter():
    split = [x for line in SUMS for x in (line.replace(" đồng", "").split(": ") if "00" in line and ":" in line else [line])]
    assert read("bang_ke", page(split))[0]["tong"] == 21_400_000
    fields, checks, _ = read("bang_ke", page(SUMS[:1] + ["Ghi chú"] + SUMS[1:]))
    assert fields == BILL and checks["cong_dong"] is None  # không có bảng thì nói là chưa kiểm được


def test_a_misread_digit_is_caught_by_arithmetic_even_when_ocr_is_sure():
    wrong = [s.replace("11.800.000", "17.800.000") for s in SUMS]
    fields, checks, paper = read("bang_ke", page(wrong, [ROWS]))
    assert fields["bhyt"] == 17_800_000 and checks["cong_tong"] is False
    assert {"tong", "bhyt", "nguoi_benh"} <= set(paper.to_review)
    assert next(c for c in paper.checks if c.name == "cong_tong").off == -6_000_000


def test_printed_total_that_does_not_match_the_rows_is_flagged():
    wrong = [s.replace("21.400.000", "22.400.000") for s in SUMS]
    _, checks, paper = read("bang_ke", page(wrong, [ROWS[:-1]]))
    assert checks["cong_dong"] is False and "tong" in paper.to_review


def test_total_written_differently_in_two_places_goes_to_a_person():
    wrong = [s.replace("21.400.000", "2.400.000") for s in SUMS]
    fields, checks, paper = read("bang_ke", page(wrong, [ROWS]))
    assert fields["tong"] == 21_400_000  # số làm cả tờ giấy cộng khớp
    assert checks["hai_cho"] is False and "tong" in paper.to_review


def test_group_lines_are_not_added_twice():
    rows = [HEAD, [("1. Thuốc", 5), "19.000.000", "", "", ""], *ROWS[1:2], ROWS[3], [("2. Xét nghiệm", 5), "2.400.000", "", "", ""], ROWS[2], ROWS[4]]
    assert read("bang_ke", page(SUMS, [rows]))[1]["cong_dong"] is True


def test_low_confidence_and_missing_numbers_go_to_a_person():
    lines = [(s, 0.7 if "BHYT thanh" in s else 0.99) for s in SUMS if "phải trả khác" not in s]
    fields, checks, paper = read("bang_ke", page(lines))
    assert fields["tu_tra"] is None and checks["cong_benh"] is None
    assert set(paper.to_review) == {"bhyt", "tu_tra"}


TITLE = "GIẤY CHỨNG NHẬN HỘ NGHÈO, HỘ CẬN NGHÈO"
FAMILY = ["Hộ gia đình ông/bà: Lê Thị Mẫu   Dân tộc: Kinh", "Nguyễn An Tâm"]


def ticked(near=True, year=2027):
    return [[(f"NĂM {year}", 2)], ["Hộ nghèo", "" if near else "X"], ["Hộ cận nghèo", "X" if near else ""]]


@pytest.mark.parametrize("near, kind", [(True, "Hộ cận nghèo"), (False, "Hộ nghèo")])
def test_kind_comes_from_the_tick_not_the_title(near, kind):
    fields, checks, paper = read("giay_ho", page([TITLE, *FAMILY], [ticked(near)]))
    assert fields == {"ho_ten": "Lê Thị Mẫu", "loai_ho": kind, "hieu_luc_den": "31/12/2027"}
    assert checks == {"ten": True, "con_han": True}
    assert paper.to_review == ["hieu_luc_den"]  # giấy chỉ ghi năm, ngày là máy suy ra


def test_title_alone_never_decides_the_kind():
    for tables in ([], [[["Hộ nghèo", ""], ["Hộ cận nghèo", ""]]], [[["Hộ nghèo", "X"], ["Hộ cận nghèo", "X"]]]):
        fields, _, paper = read("giay_ho", page([TITLE, *FAMILY], tables))
        assert fields["loai_ho"] is None and "loai_ho" in paper.to_review


@pytest.mark.parametrize(
    "line, kind",
    [
        ("xác nhận hộ gia đình trên thuộc diện hộ cận nghèo năm 2027.", "Hộ cận nghèo"),
        ("xác nhận hộ gia đình trên thuộc diện hộ nghèo năm 2027.", "Hộ nghèo"),
        ("X Hộ nghèo", "Hộ nghèo"),
        ("☒ Hộ cận nghèo ☐ Hộ nghèo", "Hộ cận nghèo"),
        ("Hộ nghèo: Hộ cận nghèo: X", "Hộ cận nghèo"),
    ],
)
def test_kind_from_a_plain_sentence_or_inline_tick(line, kind):
    assert read("giay_ho", page([TITLE, line]))[0]["loai_ho"] == kind


def test_latest_year_wins_and_expired_paper_is_flagged():
    fields, checks, _ = read("giay_ho", page([TITLE, *FAMILY], [ticked(False, 2025) + ticked(True, 2026)]))
    assert fields["loai_ho"] == "Hộ cận nghèo" and fields["hieu_luc_den"] == "31/12/2026"
    assert checks["con_han"] is False


@pytest.mark.parametrize(
    "line, until",
    [
        ("Giấy này có giá trị đến hết ngày 31/12/2027.", "31/12/2027"),
        ("Có giá trị từ ngày 01/01/2027 đến ngày 31/12/2027", "31/12/2027"),
        ("có hiệu lực đến ngày 05 tháng 6 năm 2028", "05/06/2028"),
        ("Giấy có giá trị đến 31/02/2027", None),
    ],
)
def test_expiry_written_on_the_paper(line, until):
    fields, _, paper = read("giay_ho", page([TITLE, line]))
    assert fields["hieu_luc_den"] == until
    assert ("hieu_luc_den" in paper.to_review) is (until is None)


def test_name_must_be_whole_words():
    assert read("giay_ho", page(["Nguyễn An Tâm"]))[1]["ten"] is True
    assert read("giay_ho", page(["Nguyễn An Tâmm", "Trần Văn Tâm"]))[1]["ten"] is False
    assert read("giay_ho", page(["x"]), name="")[1]["ten"] is None


def test_kitchen_certificate():
    lines = ["GIẤY CHỨNG NHẬN", "CƠ SỞ ĐỦ ĐIỀU KIỆN AN TOÀN THỰC PHẨM", "Cơ sở: Bếp Cổng Phụ", "Chủ cơ sở: Nguyễn Thị Sáu", "Địa chỉ: 12 đường Mẫu, phường Mẫu   Điện thoại: 000", "Ngày 10 tháng 5 năm 2026", "Có hiệu lực 03 năm kể từ ngày ký"]
    fields, checks, paper = read("atp", page(lines), name="Bếp Cổng Phụ")
    assert fields == {"co_so": "Bếp Cổng Phụ", "dia_chi": "12 đường Mẫu, phường Mẫu", "hieu_luc_den": "10/05/2029"}
    assert checks == {"ten": True, "con_han": True} and paper.to_review == ["hieu_luc_den"]


def test_plain_answer_without_details_is_still_read_but_all_goes_to_a_person():
    fields, _, paper = read("bang_ke", {"lines": [SUMS], "phrases": [], "paragraphs": []})
    assert fields == BILL and set(paper.to_review) == set(BILL)


def test_money():
    assert [money(x) for x in ("12.345.678,00 đồng", "1,234,567", "0 đồng", "(1)", "2016", "12/10/2026")] == [12_345_678, 1_234_567, 0, None, 2016, None]


# ---- gọi VNPT ----


def photo():
    out = io.BytesIO()
    Image.new("RGB", (60, 80), "white").save(out, "JPEG")
    return out.getvalue()


def service(*answers, seen=None):
    queue = list(answers)

    def reply(request):
        if seen is not None:
            seen.append(request)
        return queue.pop(0)

    return SmartReader(Keys.from_env(ENV), httpx.Client(transport=httpx.MockTransport(reply)), pause=0)


def ok(body):
    return httpx.Response(200, json={"message": "IDG-00000000", "status": "OK", "statusCode": 200, "object": body})


SENT = ok({"hash": "idg/IDG01_1", "fileType": "jpg"})


@pytest.mark.parametrize("kind, path", [("bang_ke", "scan-table"), ("giay_ho", "scan-table"), ("atp", "scan")])
def test_sends_what_the_document_asks_for(kind, path):
    seen = []
    service(SENT, ok(page(SUMS)), seen=seen).read(kind, photo(), "An Tâm", ON)
    upload, scan = seen
    assert upload.url.path == "/file-service/v1/addFile" and b'filename="giay.jpg"' in upload.content
    assert scan.url.path == "/rpa-service/aidigdoc/v1/ocr/" + path
    for request in seen:
        assert request.headers["authorization"] == "Bearer ma-thu"
        assert (request.headers["token-id"], request.headers["token-key"]) == ("id-thu", "key-thu")
        assert "mac-address" in request.headers
    body = json.loads(scan.content)
    assert body["file_hash"] == "idg/IDG01_1" and body["file_type"] == "jpg" and body["details"] is True and body["token"]
    assert "An Tâm".encode() not in upload.content + scan.content


@pytest.mark.parametrize(
    "answers",
    [
        [httpx.Response(401, json={"message": "IDG-00000401", "errors": "No permission to access api"})],
        [SENT, httpx.Response(401, json={"message": "IDG-00000401"})],
        [SENT, httpx.Response(200, text="<html>")],
        [SENT, httpx.Response(200, json={"message": "IDG-00000000"})],
        [ok({})],
        [httpx.Response(503), httpx.Response(503)],
    ],
)
def test_failures_are_service_errors_without_keys(answers):
    with pytest.raises(ServiceError) as error:
        service(*answers).read("bang_ke", photo())
    assert "ma-thu" not in str(error.value) and "key-thu" not in str(error.value)


@pytest.fixture
def client(monkeypatch):
    for name in (*ENV, "KNOI_SMARTREADER_URL"):
        monkeypatch.delenv(name, raising=False)
    monkeypatch.setattr(reader_api, "limiter", reader_api.Limiter())
    return TestClient(api.app)


def ask(client, **data):
    return client.post("/api/smartreader/read", data={"kind": "bang_ke", **data}, files={"file": ("a.jpg", photo())})


def test_status_names_what_is_missing_but_never_the_values(client, monkeypatch):
    assert client.get("/api/smartreader/status").json() == {"ready": False, "missing": list(ENV)}
    assert ask(client).status_code == 503
    for name, value in ENV.items():
        monkeypatch.setenv(name, value)
    answer = client.get("/api/smartreader/status")
    assert answer.json() == {"ready": True, "missing": []} and "ma-thu" not in answer.text
    assert missing(ENV) == []
    with pytest.raises(ServiceError):
        Keys.from_env(ENV | {"KNOI_SMARTREADER_URL": "http://api.idg.vnpt.vn"})


def test_out_of_quota_is_not_reported_as_wrong_keys(client, monkeypatch):
    full = httpx.Response(401, json={"message": "IDG-00000401", "errors": "Rate limit exceed"})
    monkeypatch.setattr(reader_api, "connect", lambda: service(SENT, full))
    answer = ask(client)
    assert answer.status_code == 429 and "hết lượt" in answer.text and "khóa" not in answer.text


def test_tilted_photo_keeps_rows_apart():
    """Nghiêng cỡ 7 độ: cuối dòng này nằm ngang với đầu dòng kế tiếp."""

    def box(text, x, row, wide=0.1):
        top = 0.2 + row * 0.024 + 0.1 * x
        return {"text": text, "type": "Phrase", "confidence_score": 0.95, "bboxes": {"1": [x, top, x + wide, top + 0.018]}}

    cells = [
        *(box(t, x, 0) for t, x in (("STT", 0.05), ("Họ và tên", 0.2), ("Quan hệ với chủ hộ", 0.5), ("Năm sinh", 0.8))),
        *(box(t, x, 1) for t, x in (("1", 0.05), ("Lê Thị Mẫu", 0.2), ("Chủ hộ", 0.5), ("1956", 0.8))),
        *(box(t, x, 2) for t, x in (("2", 0.05), ("Nguyễn An Tâm", 0.2), ("Cháu", 0.5), ("2016", 0.8))),
        box("NĂM 2027", 0.45, 4),
        *(box(t, x, 5) for t, x in (("Hộ nghèo", 0.05), ("X", 0.8))),
        box("Hộ cận nghèo", 0.05, 6),
    ]
    lines = [x.text for x in parse({"phrases": [{"type": "List", "cells": cells}]}).lines]
    assert "Hộ nghèo X" in lines and "Hộ cận nghèo" in lines and "1 Lê Thị Mẫu Chủ hộ 1956" in lines


def test_measured_numbers_stay_true():
    """Chấm lại câu trả lời thật của VNPT đã lưu: không được có lỗi nào lọt mà máy không báo."""
    from ml.papers.evaluate import HERE, score

    answers = json.loads((HERE / "answers.json").read_text(encoding="utf-8"))
    truth = [t for t in json.loads((HERE / "truth.json").read_text(encoding="utf-8")) if t["file"] in answers]
    fields = [r for r in score(truth, answers) if r["review"] is not None]
    assert sum(r["ok"] for r in fields) / len(fields) >= 0.85
    assert [r for r in fields if not r["ok"] and not r["review"]] == []


def test_answer_has_fields_and_checks_but_not_the_whole_paper(client, monkeypatch):
    monkeypatch.setattr(reader_api, "connect", lambda: service(SENT, ok(page([*SUMS, "Chẩn đoán: bí mật"], [ROWS], notes=["Giấy tờ bị nghiêng"]))))
    answer = ask(client, name="An Tâm", until="2027-01-04")
    body = answer.json()
    assert {f["name"]: f["value"] for f in body["fields"]} == BILL
    assert [c["ok"] for c in body["checks"]] == [True] * 5 and body["notes"] == ["Giấy tờ bị nghiêng"]
    assert "bí mật" not in answer.text and "Nguyễn" not in answer.text


def test_refuses_other_files_kinds_and_floods(client, monkeypatch):
    monkeypatch.setattr(reader_api, "connect", lambda: service(SENT, ok(page(SUMS))))
    assert client.post("/api/smartreader/read", data={"kind": "bang_ke"}, files={"file": ("a.pdf", b"%PDF-1.7")}).status_code == 415
    assert ask(client, kind="can_cuoc").status_code == 422
    codes = [ask(client).status_code for _ in range(reader_api.PER_ADDRESS + 1)]
    assert codes[-2:] == [200, 429]


def test_vercel_function_only_has_smartreader(client):
    spec = importlib.util.spec_from_file_location("vercel_smartreader", ROOT / "api" / "smartreader.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    web = TestClient(module.app)
    for path in ("/api/smartreader/status", "/api/smartreader?ten=status"):
        assert web.get(path).json()["ready"] is False
    for path in ("/api/cases", "/docs", "/openapi.json", "/api/ekyc/status", "/api/smartbot/status"):
        assert web.get(path).status_code == 404


