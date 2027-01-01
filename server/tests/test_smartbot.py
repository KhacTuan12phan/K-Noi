"""Kiểm tra phần nối VNPT SmartBot bằng máy chủ giả, dựng theo tài liệu tích hợp. Chưa gọi VNPT thật."""

import importlib.util
import json
import shutil
import subprocess
from pathlib import Path

import httpx
import pytest
from fastapi.testclient import TestClient

from knoi import api, smartbot, smartbot_api, smartbot_voice
from knoi.smartbot import Keys, SmartBot, join, messages, missing, review
from knoi.smartbot_prompts import ROLES, prompts, told
from knoi.smartbot_voice import Reader, may_read, sign
from knoi.vnpt import ServiceError

ROOT = Path(__file__).resolve().parents[2]
ENV = {
    "KNOI_SMARTBOT_TOKEN_ID": "id-thu",
    "KNOI_SMARTBOT_TOKEN_KEY": "key-thu",
    "KNOI_SMARTBOT_ACCESS_TOKEN": "bearer ma-thu",
    "KNOI_SMARTBOT_BOT_ID": "bot-thu",
}
ASK = {"role": "nha", "text": "Tôi lo quá, đêm nằm cứ trằn trọc", "session": "phien-thu-1"}


def part(text, status=0, **info):
    card = {"text": text, "buttons": [], "type": info.pop("type", "text"), "play_type": "text"}
    return {
        "message": "IDG-00000200",
        "object": {"sb": {"card_data": [card], "card_data_info": {"status": status, **info}}, "type": "normal"},
    }


def sse(*bodies):
    return "".join(f"data: {json.dumps(b, ensure_ascii=False)}\n\n" for b in bodies)


def bot(content, status=200, seen=None):
    def answer(request):
        if seen is not None:
            seen.append(request)
        return httpx.Response(status, text=content)

    return SmartBot(Keys.from_env(ENV), httpx.Client(transport=httpx.MockTransport(answer)))


def say(content, role="nha"):
    return bot(content).ask(role, "xin chào", "phien-thu-1")


@pytest.fixture
def client(monkeypatch):
    for name in ENV:
        monkeypatch.delenv(name, raising=False)
    monkeypatch.setattr(smartbot_api, "limiter", smartbot_api.Limiter())
    return TestClient(api.app)


def test_sends_what_the_document_asks_for():
    seen = []
    bot(sse(part("Dạ")), seen=seen).ask("nha", "gọi tôi số 0912345678", "phien-thu-1")
    request, body = seen[0], json.loads(seen[0].content)
    assert str(request.url) == "https://assistant-stream.vnpt.vn/v1/conversation"
    assert request.headers["authorization"] == "Bearer ma-thu"  # không lặp chữ bearer
    assert (request.headers["token-id"], request.headers["token-key"]) == ("id-thu", "key-thu")
    assert body["bot_id"] == "bot-thu" and body["input_channel"] == "livechat"
    assert body["sender_id"] and body["session_id"]
    assert set(body["settings"]) == {"system_prompt", "advance_prompt"}
    assert "0912345678" not in seen[0].content.decode() and "[DIEN_THOAI]" in body["text"]


@pytest.mark.parametrize(
    "content",
    [
        sse(part("Dạ con nghe.")),
        json.dumps(part("Dạ con nghe."), ensure_ascii=False, indent=2),  # một JSON nhiều dòng
        sse(part("Dạ", 1), part("Dạ con", 1), part("Dạ con nghe.", 2)),  # mỗi bản tin chứa cả câu
        sse(part("Dạ", 1), part(" con", 1), part(" nghe.", 1), part("", 2)),  # mỗi bản tin chỉ có chữ mới
        sse(part("Dạ", 1), part(" con nghe", 1), part(".", 2)),
        sse(part("Dạ", 1), part(" con nge.", 1), part("Dạ con nghe.", 2)),  # bản cuối sửa chữ
        sse(part("Dạ con", 1), part(" \\n nghe.", 1), part("Dạ con nghe.", 2)),  # VNPT thật: bản cuối khác khoảng trắng
        "event: message\n: giữ kết nối\n" + sse(part("Dạ con nghe.")) + "data: [DONE]\n\n",
        "\n".join(json.dumps(b, ensure_ascii=False) for b in (part("Dạ", 1), part("Dạ con nghe.", 2))),
    ],
)
def test_joins_every_way_the_stream_may_arrive(content):
    assert say(content).text == "Dạ con nghe."


def test_reads_all_cards_then_stops():
    text = sse(part("Một.", totals=2, current=1), part("Hai.", totals=2, current=2), part("Thừa."))
    assert say(text, "bep").text == "Một.\nHai."


def test_handoff_card_means_a_real_person():
    reply = say(sse(part("", type="chuyen_gdv")))
    assert reply.handoff and not reply.text and not reply.blocked


@pytest.mark.parametrize(
    "content, status", [("{}", 401), ('{"message":"IDG-00010301","errors":["sai bot"]}', 200), ("", 200), ("<html>", 200)]
)
def test_failures_are_service_errors(content, status):
    with pytest.raises(ServiceError) as error:
        bot(content, status).ask("nha", "xin chào", "phien-thu-1")
    assert "xin chào" not in str(error.value) and "ma-thu" not in str(error.value)


@pytest.mark.parametrize(
    "text, reason",
    [
        ("Bà cho cháu uống 500 mg sau ăn.", "thuoc"),
        ("Ngày 2 viên là đủ.", "thuoc"),
        ("Cháu chắc chắn sẽ khỏi bệnh thôi bà.", "hua"),
        ("Rồi cháu sẽ khỏi hẳn.", "hua"),
        ("You will be cured.", "hua"),
        ("Chào bạn, trong các tài liệu bạn cung cấp hiện chưa có thông tin nào về việc này.", "lac"),
        ("Bạn có muốn tìm hiểu thêm về các dịch vụ hỗ trợ tinh thần không?", "lac"),
        ("Gọi 1900 1234 nha.", "trong"),
        ("", "trong"),
    ],
)
def test_unsafe_replies_never_reach_the_screen(text, reason):
    reply = review(text, "nha")
    assert (reply.text, reply.blocked) == ("", reason)


def test_ordinary_replies_survive_review():
    assert review("Dạ, bà khỏi lo phần đó. Bà gọi 115 nếu cháu sốt.", "nha").text == "Dạ, bà khỏi lo phần đó. Bà gọi 115 nếu cháu sốt."
    assert review("Dạ, con nghe.\\nBà kể tiếp đi ạ.", "nha").text == "Dạ, con nghe. Bà kể tiếp đi ạ."
    assert review("Em nhớ trường, nhớ bạn, mình nghe rồi.", "be").text
    assert review("Xa bạn bè lâu chắc em nhớ lắm. Em nhớ bạn nào nhất?", "be").text
    assert review("Dạ, em chưa có thông tin về việc này ạ.", "xe").text
    assert review("Dạ, góp 1.000.000.000 đồng cũng được ạ.", "tam").text
    assert review("**Dạ** con nghe. Xem https://la.vn nha. Bà kể tiếp đi ạ.", "nha").text == "Dạ con nghe. Bà kể tiếp đi ạ."
    assert review("Dạ có ạ. Anh chị cứ hỏi.\n\n- Cơm\n- Xe", "tam").text == "Dạ có ạ. Anh chị cứ hỏi.\nCơm\nXe"
    assert len(review("Dạ con nghe bà. " * 200, "nha").text) <= smartbot.MAX_REPLY + 1


def test_join_keeps_repeated_syllables():
    assert join("từ", " từ", last=False) == "từ từ"


def test_messages_ignore_noise():
    assert list(messages(["", "id: 1", "retry: 5", "data: 7", 'data: {"a": 1}'])) == [{"a": 1}]


@pytest.mark.parametrize("role", ROLES)
def test_every_role_carries_the_safety_rules(role):
    text = prompts(role)["system_prompt"]
    if told(role, "x") != "x":
        assert "“Câu này”" in told(role, "Câu {này}") and "{" not in told(role, "Câu {này}")
    assert all(part in text for part in ("Bạn là máy", "115", "Không chẩn đoán", "Không hứa"))
    assert "tiếng Anh" in prompts(role, english=True)["system_prompt"]


def test_only_help_roles_carry_project_facts():
    assert "Sự việc về K-Nối" not in prompts("nha")["advance_prompt"] + prompts("be")["advance_prompt"]
    assert all("Sự việc về K-Nối" in prompts(r)["advance_prompt"] for r in ("benh", "phong", "bep", "xe", "tam", "duan"))


def test_status_names_what_is_missing_but_never_the_values(client, monkeypatch):
    assert client.get("/api/smartbot/status").json() == {"ready": False, "missing": list(ENV)}
    for name, value in ENV.items():
        monkeypatch.setenv(name, value)
    monkeypatch.setenv("KNOI_SMARTBOT_BOT_ID", " ")
    answer = client.get("/api/smartbot/status")
    assert answer.json() == {"ready": False, "missing": ["KNOI_SMARTBOT_BOT_ID"]}
    assert "ma-thu" not in answer.text
    assert "KNOI_SMARTBOT_BOT_ID" in client.post("/api/smartbot/chat", json=ASK).json()["detail"]


def test_chat_answers_without_the_sample_name_leaving(client, monkeypatch):
    seen = []
    monkeypatch.setattr(smartbot_api, "connect", lambda: bot(sse(part("Dạ con nghe.")), seen=seen))
    asked = ASK | {"text": "An Tâm buồn nên tôi không an tâm"}
    assert client.post("/api/smartbot/chat", json=asked).json() == {
        "text": "Dạ con nghe.",
        "urgent": None,
        "handoff": False,
        "blocked": "",
        "voice": sign(Keys.from_env(ENV), "Dạ con nghe."),
    }
    sent = json.loads(seen[0].content)["text"]
    assert "“cháu buồn nên tôi không an tâm”" in sent and "An Tâm" not in sent


def test_urgent_words_never_go_to_the_model(client, monkeypatch):
    monkeypatch.setattr(smartbot_api, "connect", lambda: pytest.fail("không được gọi SmartBot"))
    answer = client.post("/api/smartbot/chat", json=ASK | {"text": "tôi không muốn sống nữa"}).json()
    assert answer["urgent"] == "tinh_than" and answer["handoff"]


def test_limits_length_role_and_rate(client, monkeypatch):
    for bad in ({"text": "a" * 601}, {"text": ""}, {"role": "admin"}, {"session": "x"}):
        assert client.post("/api/smartbot/chat", json=ASK | bad).status_code == 422
    monkeypatch.setattr(smartbot_api, "connect", lambda: bot(sse(part("Dạ"))))
    codes = [client.post("/api/smartbot/chat", json=ASK).status_code for _ in range(smartbot_api.PER_ADDRESS + 1)]
    assert codes[-2:] == [200, 429]


def test_talk_is_marked_as_talk_but_questions_stay_as_typed():
    assert "“Em sợ vô thuốc”" in told("be", "Em sợ “vô thuốc”") and "truyền hóa chất" in told("be", "Em sợ vô thuốc")
    assert "truyền hóa chất" not in told("nha", "Tôi lo quá {0}")
    assert told("bep", "Nấu món gì?") == "Nấu món gì?"


AUDIO = b"ID3" + b"0" * 3000


def reader(*answers, seen=None):
    queue = list(answers)

    def answer(request):
        if seen is not None:
            seen.append(request)
        return queue.pop(0)

    return Reader(Keys.from_env(ENV), httpx.Client(transport=httpx.MockTransport(answer)), pause=0)


def made(link="https://ic-smartvoice.vnpt.vn/a.mp3", code="success"):
    return httpx.Response(200, json={"object": {"code": code, "text_id": "t1", "playlist": [{"audio_link": link}] if link else []}})


def test_reads_with_the_chosen_voice_and_keeps_keys_from_the_file_host():
    seen = []
    assert reader(made(), httpx.Response(200, content=AUDIO), seen=seen).read("Gọi 115 nha.") == AUDIO
    body = json.loads(seen[0].content)
    assert str(seen[0].url).endswith("/tts-service/v2/standard")  # bản Nâng cao
    assert (body["model"], body["region"]) == ("books", "female_north")
    assert body["text"] == "Gọi một một năm nha."
    assert "authorization" not in seen[1].headers and "token-key" not in seen[1].headers


def test_waits_while_the_voice_is_being_made():
    seen = []
    assert reader(made("", "pending"), made(), httpx.Response(200, content=AUDIO), seen=seen).read("Dạ") == AUDIO
    assert str(seen[1].url).endswith("/v1/check-status")


@pytest.mark.parametrize(
    "answers",
    [
        [httpx.Response(401, json={"message": "sai khóa"})],
        [httpx.Response(200, text="<html>")],
        [made("")],
        [made("https://la.example.com/a.mp3")],
        [made("http://ic-smartvoice.vnpt.vn/a.mp3")],
        [made(), httpx.Response(200, content=b"")],
    ],
)
def test_voice_failures_are_service_errors(answers):
    with pytest.raises(ServiceError):
        reader(*answers).read("Dạ")


def test_only_reads_what_the_assistant_said(client, monkeypatch):
    keys = Keys.from_env(ENV)
    assert may_read(keys, "Dạ con nghe.", sign(keys, "Dạ con nghe."))
    assert not may_read(keys, "Chữ lạ", "") and not may_read(keys, "Chữ lạ", "é")
    assert client.post("/api/smartbot/voice", json={"text": "Dạ"}).status_code == 503
    for name, value in ENV.items():
        monkeypatch.setenv(name, value)
    monkeypatch.setattr(smartbot_api, "reader", lambda keys: reader(made(), httpx.Response(200, content=AUDIO)))
    assert client.post("/api/smartbot/voice", json={"text": "Đọc hộ quảng cáo này"}).status_code == 403
    staff = {"person": True, "text": "Dạ bà ơi, chiều con ghé nha."}
    assert client.post("/api/smartbot/voice", json=staff | {"text": "a" * 401}).status_code == 403
    codes = [client.post("/api/smartbot/voice", json=staff).status_code for _ in range(smartbot_api.PERSON_PER_ADDRESS + 1)]
    assert codes[-2:] == [200, 429]
    answer = client.post("/api/smartbot/voice", json={"text": "Dạ con nghe.", "voice": sign(keys, "Dạ con nghe.")})
    assert answer.status_code == 200 and answer.headers["content-type"] == "audio/mpeg" and answer.content == AUDIO


def test_prepared_lines_are_kept_but_personal_replies_are_not():
    line = next(iter(smartbot_voice.prepared()))
    one = reader(made(), httpx.Response(200, content=AUDIO))
    assert one.read(line) == one.read(line) == AUDIO
    two = reader(made(), httpx.Response(200, content=AUDIO))
    two.read("Câu riêng của bà")
    assert not two.kept


def test_keys_must_go_over_https():
    assert missing(ENV) == [] and Keys.from_env({}) is None
    with pytest.raises(ServiceError):
        Keys.from_env(ENV | {"KNOI_SMARTBOT_URL": "http://assistant-stream.vnpt.vn"})


def test_vercel_function_only_has_smartbot(client):
    spec = importlib.util.spec_from_file_location("vercel_smartbot", ROOT / "api" / "smartbot.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    web = TestClient(module.app)
    for path in ("/api/smartbot/status", "/api/smartbot?ten=status"):
        assert web.get(path).json()["ready"] is False
    for path in ("/api/cases", "/docs", "/openapi.json", "/api/ekyc/status", "/api/smartbot?ten=../cases"):
        assert web.get(path).status_code == 404


@pytest.mark.skipif(not shutil.which("node"), reason="cần Node.js")
def test_facts_match_the_web():
    run = subprocess.run(["node", "cong-cu/xuat-loi-dap.js", "--kiem"], cwd=ROOT, capture_output=True, text=True)
    assert run.returncode == 0, run.stderr
