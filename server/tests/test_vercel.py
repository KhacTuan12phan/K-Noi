"""Hàm Vercel api/ekyc.py: đúng bốn API eKYC, không lộ chức năng nhân viên khác."""

import importlib.util
import json
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from test_ekyc import EACH, ENV

ROOT = Path(__file__).resolve().parents[2]


@pytest.fixture
def client(monkeypatch):
    for name in ("KNOI_STAFF_KEY", *ENV, "KNOI_EKYC_URL"):
        monkeypatch.delenv(name, raising=False)
    spec = importlib.util.spec_from_file_location("vercel_ekyc", ROOT / "api" / "ekyc.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return TestClient(module.app)


@pytest.mark.parametrize("name", EACH)
def test_answers_at_both_the_original_and_the_rewritten_address(client, name):
    for path in (f"/api/ekyc/{name}", f"/api/ekyc?ten={name}"):
        assert client.post(path, files=EACH[name]).json()["simulated"]


def test_status_says_what_is_needed_without_leaking_keys(client, monkeypatch):
    assert client.get("/api/ekyc/status").json() == {"simulated": True, "needs_key": False}
    for name, value in ENV.items():
        monkeypatch.setenv(name, value)
    assert client.get("/api/ekyc/status").status_code == 503
    monkeypatch.setenv("KNOI_STAFF_KEY", "khoa-thu-nghiem")
    answer = client.get("/api/ekyc/status")
    assert answer.json() == {"simulated": False, "needs_key": True}
    assert client.post("/api/ekyc/ocr", files=EACH["ocr"]).status_code == 401
    monkeypatch.setenv("KNOI_EKYC_TOKEN_KEY", "")
    assert "KNOI_EKYC_TOKEN_KEY" in client.get("/api/ekyc/status").json()["detail"]


def test_other_staff_functions_are_not_on_vercel(client):
    for path in ("/api/cases", "/api/ledger", "/docs", "/openapi.json", "/api/ekyc", "/api/ekyc?ten=../cases"):
        assert client.get(path).status_code == 404


def test_vercel_config_points_to_files_that_exist():
    config = json.loads((ROOT / "vercel.json").read_text(encoding="utf-8"))
    assert all((ROOT / path).exists() for path in config["functions"])
    assert config["framework"] is None  # thấy FastAPI mà tự nhận thì Vercel bỏ web tĩnh
