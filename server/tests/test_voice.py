"""Nghe và nói, kiểm bằng VNPT giả trả lời đúng dạng trong tài liệu SmartVoice."""

import importlib.util
import io
import json
import wave
from pathlib import Path

import httpx
import pytest
from fastapi.testclient import TestClient

from knoi import api, voice, voice_api
from knoi.vnpt import ServiceError
from knoi.voice import Busy, Keys, Listener, Speaker, forms, keys_for, may_read, prepared, read_back, sign, sound

ROOT = Path(__file__).resolve().parents[2]
KEYS = Keys("id", "khoa", "ma")
ENV = {"KNOI_SMARTVOICE_TOKEN_ID": "id", "KNOI_SMARTVOICE_TOKEN_KEY": "khoa", "KNOI_SMARTVOICE_ACCESS_TOKEN": "Bearer ma"}
AUDIO = b"ID3" + b"0" * 3000


def wav(seconds=2.0, rate=16000, channels=1, width=2):
    out = io.BytesIO()
    with wave.open(out, "wb") as file:
        file.setnchannels(channels)
        file.setsampwidth(width)
        file.setframerate(rate)
        file.writeframes(b"\0" * int(seconds * rate) * channels * width)
    return out.getvalue()


def client_for(*answers, seen=None):
    queue = list(answers)

    def answer(request):
        if seen is not None:
            seen.append(request)
        return queue.pop(0)

    return httpx.Client(transport=httpx.MockTransport(answer))


def heard(*texts):
    return httpx.Response(200, json={"message": "IDG-00000000", "object": {"status": "OK", "audio_duration": 2.0, "results": [{"alternatives": [{"transcript": t, "confidence": -1.1}], "channelTag": 1.0} for t in texts]}})


def made(link="https://idg-obs.vnpt.vn/a.mp3", code="success"):
    return httpx.Response(200, json={"message": "IDG-00000000", "object": {"code": code, "text_id": "t1", "playlist": [{"audio_link": link}] if link else []}})


@pytest.fixture
def client(monkeypatch):
    for name in list(__import__("os").environ):
        if name.startswith(("KNOI_SMARTVOICE", "KNOI_SMARTBOT")):
            monkeypatch.delenv(name)
    monkeypatch.setattr(voice_api, "limiter", voice_api.Limiter())
    return TestClient(api.app)


# ---- khóa ----


def test_keys_fall_back_from_own_to_shared_to_smartbot():
    bot = {k.replace("SMARTVOICE", "SMARTBOT"): v + "-bot" for k, v in ENV.items()}
    own = {k.replace("SMARTVOICE", "SMARTVOICE_STT"): v + "-stt" for k, v in ENV.items()}
    assert keys_for("STT", {}) is None
    assert keys_for("STT", bot).source == "KNOI_SMARTBOT"
    assert keys_for("STT", bot | ENV).source == "KNOI_SMARTVOICE"
    both = bot | ENV | own
    assert keys_for("STT", both).token_id == "id-stt" and keys_for("TTS", both).token_id == "id"
    assert keys_for("TTS", ENV).headers["Authorization"] == "Bearer ma"
    assert keys_for("STT", bot | {"KNOI_SMARTVOICE_TOKEN_ID": "thiếu hai ô kia"}).source == "KNOI_SMARTBOT"


# ---- nghe ----


def test_sends_the_sound_as_documented_and_joins_the_pieces():
    seen = []
    got = Listener(KEYS, client_for(heard("còn thiếu ba triệu", "đêm nào tôi cũng thức một mình"), seen=seen)).hear(wav())
    assert got.text == "còn thiếu ba triệu đêm nào tôi cũng thức một mình" and got.length == 2.0
    sent = seen[0]
    assert str(sent.url) == "https://api.idg.vnpt.vn/stt-service/v1/grpc/standard"
    assert sent.headers["token-id"] == "id" and sent.headers["authorization"] == "Bearer ma"
    assert b'name="audioFile"' in sent.content and b'name="clientSession"' in sent.content
    assert b'"invert_text": "0"' in sent.content  # không đổi "một mình" thành "1 mình"


def test_silence_is_empty_text_not_an_error():
    assert Listener(KEYS, client_for(heard(""))).hear(wav()).text == ""
    assert Listener(KEYS, client_for(httpx.Response(200, json={"message": "IDG-00000000", "object": {"results": []}}))).hear(wav()).text == ""


@pytest.mark.parametrize("bad", [b"", b"RIFF1234", wav(0.1), wav(61), wav(channels=2), wav(width=1)])
def test_refuses_what_is_not_one_short_recording(bad):
    with pytest.raises(ValueError):
        sound(bad)
    assert sound(AUDIO) == ("mp3", None)


def test_out_of_quota_is_told_apart_from_wrong_keys():
    full = httpx.Response(401, json={"message": "IDG-00000401", "errors": ["QUOTA EXCEED"]})
    with pytest.raises(Busy):
        Listener(KEYS, client_for(full)).hear(wav())
    with pytest.raises(ServiceError, match="Kiểm lại ba khóa") as error:
        Listener(KEYS, client_for(httpx.Response(401, json={"message": "IDG-00000401", "errors": ["TOKEN INVALID"]}))).hear(wav())
    assert not isinstance(error.value, Busy)


# ---- nói ----


def test_reads_with_the_chosen_region_and_keeps_keys_from_the_file_host():
    seen = []
    assert Speaker(KEYS, client_for(made(), httpx.Response(200, content=AUDIO), seen=seen), pause=0).say("Gọi 115 nha.", "nam", True) == AUDIO
    body = json.loads(seen[0].content)
    assert str(seen[0].url).endswith("/tts-service/v2/standard")
    assert (body["model"], body["region"], body["speed"]) == ("books", "female_south", "0.9")
    assert body["text"] == "Gọi một một năm nha."
    assert "authorization" not in seen[1].headers and "token-key" not in seen[1].headers


def test_waits_while_the_voice_is_being_made():
    seen = []
    assert Speaker(KEYS, client_for(made("", "pending"), made(), httpx.Response(200, content=AUDIO), seen=seen), pause=0).say("Dạ") == AUDIO
    assert str(seen[1].url).endswith("/v1/check-status")


@pytest.mark.parametrize(
    "answers",
    [
        [httpx.Response(401, json={"message": "sai khóa"})],
        [httpx.Response(200, text="<html>")],
        [made("")],
        [made("https://la.example.com/a.mp3")],
        [made("http://idg-obs.vnpt.vn/a.mp3")],
        [made(), httpx.Response(200, content=b"")],
    ],
)
def test_voice_failures_are_service_errors(answers):
    with pytest.raises(ServiceError):
        Speaker(KEYS, client_for(*answers), pause=0).say("Dạ")


def test_prepared_lines_are_kept_per_region_but_personal_replies_are_not():
    line = next(iter(prepared()))
    one = Speaker(KEYS, client_for(made(), httpx.Response(200, content=AUDIO), made(), httpx.Response(200, content=AUDIO + b"1")), pause=0)
    assert one.say(line, "nam") == one.say(line, "nam") == AUDIO
    assert one.say(line, "bac") == AUDIO + b"1"
    two = Speaker(KEYS, client_for(made(), httpx.Response(200, content=AUDIO)), pause=0)
    two.say("Câu riêng của bà")
    assert not two.kept


def test_only_reads_lines_written_by_k_noi():
    assert may_read([KEYS], "Dạ con nghe.", sign(KEYS, "Dạ con nghe.")) and may_read([None, KEYS], read_back("lo đủ rồi"), sign(KEYS, read_back("lo đủ rồi")))
    assert not may_read([KEYS], "Chữ lạ") and not may_read([KEYS], "Chữ lạ", "é")
    slip = "Dạ, con đọc phiếu của hai bà cháu. Phiếu cơm có 24 suất, món mềm, ở Bếp Cổng Phụ. Ăn từ chiều Chủ nhật, ngày 3 tháng 1. Viện phí còn thiếu 2,6 triệu, phòng đang mời nhà hảo tâm góp tiếp. Bà cứ đưa An Tâm vào viện đúng hẹn."
    assert may_read([], slip)
    assert not may_read([], slip + " Mua ngay hôm nay!") and not may_read([], "Viện phí còn thiếu " + "a" * 61 + ", phòng đang mời nhà hảo tâm góp tiếp. Bà cứ đưa An Tâm vào viện đúng hẹn.")
    assert not forms().fullmatch("Viện phí còn thiếu <b>1</b>, phòng đang mời nhà hảo tâm góp tiếp. Bà cứ đưa An Tâm vào viện đúng hẹn.")


# ---- địa chỉ ----


def test_status_names_the_key_set_but_not_the_keys(client, monkeypatch):
    assert client.get("/api/smartvoice/status").json()["hear"] == {"ready": False, "keys": ""}
    for name, value in ENV.items():
        monkeypatch.setenv(name, value)
    answer = client.get("/api/smartvoice/status")
    assert answer.json() == {"hear": {"ready": True, "keys": "KNOI_SMARTVOICE"}, "say": {"ready": True, "keys": "KNOI_SMARTVOICE"}, "missing": []}
    assert "khoa" not in answer.text


def test_hear_then_say_the_same_sentence_back(client, monkeypatch):
    send = lambda data=wav(): client.post("/api/smartvoice/hear", files={"file": ("a.wav", data)})  # noqa: E731
    assert send().status_code == 503
    for name, value in ENV.items():
        monkeypatch.setenv(name, value)
    queue = [heard("còn thiếu một ít"), heard("tôi muốn chết"), heard("")] + [httpx.Response(401, json={"errors": "QUOTA EXCEED"})]
    monkeypatch.setattr(voice_api, "listener", lambda keys: Listener(keys, client_for(queue.pop(0))))
    monkeypatch.setattr(voice_api, "speaker", lambda keys: Speaker(keys, client_for(made(), httpx.Response(200, content=AUDIO)), pause=0))
    body = send().json()
    assert body["text"] == "còn thiếu một ít" and body["urgent"] is None and body["read_back"] == "Con nghe bà nói là: còn thiếu một ít. Đúng không ạ?"
    said = client.post("/api/smartvoice/say", json={"text": body["read_back"], "voice": body["voice"], "region": "trung"})
    assert said.status_code == 200 and said.headers["content-type"] == "audio/mpeg"
    assert client.post("/api/smartvoice/say", json={"text": body["read_back"]}).status_code == 403
    assert send().json()["urgent"] == "tinh_than"
    assert send().json() | {"seconds": 0} == {"text": "", "urgent": None, "read_back": "", "voice": "", "seconds": 0, "length": 2.0}
    assert send().status_code == 429
    assert send(b"khong phai tieng").status_code == 415 if queue else True


def test_staff_messages_are_short_and_few(client, monkeypatch):
    for name, value in ENV.items():
        monkeypatch.setenv(name, value)
    monkeypatch.setattr(voice_api, "speaker", lambda keys: Speaker(keys, client_for(made(), httpx.Response(200, content=AUDIO)), pause=0))
    staff = {"person": True, "text": "Dạ bà ơi, chiều con ghé nha."}
    assert client.post("/api/smartvoice/say", json=staff | {"text": "a" * 401}).status_code == 403
    assert client.post("/api/smartvoice/say", json=staff | {"region": "tay"}).status_code == 422
    codes = [client.post("/api/smartvoice/say", json=staff).status_code for _ in range(voice_api.PERSON_EACH + 1)]
    assert codes[-2:] == [200, 429]


def test_vercel_function_only_has_smartvoice(client):
    spec = importlib.util.spec_from_file_location("vercel_smartvoice", ROOT / "api" / "smartvoice.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    web = TestClient(module.app)
    for path in ("/api/smartvoice/status", "/api/smartvoice?ten=status"):
        assert web.get(path).json()["hear"]["ready"] is False
    for path in ("/api/cases", "/docs", "/openapi.json", "/api/smartbot/status", "/api/smartreader/status"):
        assert web.get(path).status_code == 404
