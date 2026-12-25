"""Kiểm tra lớp kết nối bằng máy chủ giả. Chưa kiểm tra với dịch vụ VNPT thật."""

import httpx
import pytest

from knoi.vnpt import Endpoint, ServiceError, SmartReader, SmartVoice, reader_service, voice_service

ENV = {
    "KNOI_SMARTVOICE_URL": "https://voice.example/asr",
    "KNOI_SMARTVOICE_HEADERS": "Authorization=Bearer abc=; X-App=knoi",
    "KNOI_SMARTVOICE_RESULT_PATH": "object.sentences.0.text",
}


def voice(handler):
    client = httpx.Client(transport=httpx.MockTransport(handler))
    return SmartVoice(Endpoint.from_env("SMARTVOICE", ENV), client=client, pause=0)


def test_simulation_is_always_labelled():
    assert voice_service({}).transcribe(b"").simulated
    assert reader_service({}).read_document(b"").simulated


def test_reads_result_and_sends_headers():
    def handler(request):
        assert request.headers["authorization"] == "Bearer abc="
        assert request.headers["x-app"] == "knoi"
        return httpx.Response(200, json={"object": {"sentences": [{"text": "xin chào"}]}})

    result = voice(handler).transcribe(b"wav")
    assert (result.text, result.simulated) == ("xin chào", False)


def test_retries_when_busy_then_succeeds():
    codes = iter([503, 429, 200])

    def handler(_):
        return httpx.Response(next(codes), json={"object": {"sentences": [{"text": "ok"}]}})

    assert voice(handler).transcribe(b"").text == "ok"


def test_does_not_retry_a_rejected_request():
    calls = []

    def handler(request):
        calls.append(request)
        return httpx.Response(401)

    with pytest.raises(ServiceError):
        voice(handler).transcribe(b"")
    assert len(calls) == 1


def test_gives_up_when_the_network_is_down():
    def handler(request):
        raise httpx.ConnectError("mất mạng", request=request)

    with pytest.raises(ServiceError):
        voice(handler).transcribe(b"")


@pytest.mark.parametrize("body", [{}, {"object": {"sentences": []}}, {"object": {"sentences": [{"text": 5}]}}])
def test_unexpected_answer_is_an_error_not_a_guess(body):
    with pytest.raises(ServiceError):
        voice(lambda _: httpx.Response(200, json=body)).transcribe(b"")


def test_refuses_plain_http():
    with pytest.raises(ServiceError):
        Endpoint.from_env("SMARTVOICE", {"KNOI_SMARTVOICE_URL": "http://voice.example"})


def test_low_confidence_fields_go_to_a_person():
    rows = [{"name": "ho_ten", "value": "A", "confidence": 0.99}, {"name": "han", "value": "B", "confidence": 0.84}]
    client = httpx.Client(transport=httpx.MockTransport(lambda _: httpx.Response(200, json=rows)))
    assert SmartReader(Endpoint("https://ocr.example"), client=client).read_document(b"").to_review == ["han"]
