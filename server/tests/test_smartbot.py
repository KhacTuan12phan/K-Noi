"""Kiểm tra phần nối VNPT SmartBot bằng máy chủ giả, dựng theo tài liệu tích hợp. Chưa gọi VNPT thật."""

import importlib.util
import json
import shutil
import subprocess
from pathlib import Path

import httpx
import pytest
from fastapi.testclient import TestClient

from knoi import api, smartbot, smartbot_api
from knoi.smartbot import Keys, SmartBot, join, messages, missing, review
from knoi.smartbot_prompts import LISTENING, ROLES, facts, prompts, told
from knoi.signals import urgent
from knoi.voice import sign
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
    assert "“Câu này”" in told(role, "Câu {này}") and "{" not in told(role, "Câu {này}")
    assert all(part in text for part in ("Bạn là máy", "115", "Không chẩn đoán", "Không hứa"))
    assert "tiếng Anh" in prompts(role, english=True)["system_prompt"]


def test_only_help_roles_carry_project_facts():
    """Sự việc đi cùng câu hỏi, không nằm trong lời dặn: bot mẫu GenAI bỏ qua sự việc trong lời dặn."""
    assert not any("Thông tin về K-Nối" in told(r, "xin chào") for r in LISTENING)
    for role in ("benh", "phong", "bep", "xe", "tam", "duan"):
        sent = told(role, "xin chào")
        assert all(answer in sent for _, answer in facts()[role]) and "K-Nối:\n-" not in prompts(role)["advance_prompt"]


def test_screens_exist_on_the_web():
    """Bot chỉ người dùng vào mục nào thì mục đó phải có thật trên web."""
    web = "".join((ROOT / "js" / f"man-hinh-{x}.js").read_text(encoding="utf-8") for x in ("nguoi-benh", "doi-tac"))
    for name in ("Hỏi thăm", "Giấy tờ", "Đang thiếu", "Viện phí", "Suất cơm", "Xe nhà", "Tuyến thiếu xe", "Chuyến của tôi", "Phần đã góp", "Bữa thiếu", "Lịch của bếp", "Phát cơm"):
        assert f"'{name}'" in web, name


def test_givers_are_told_they_stay_anonymous():
    assert "Người bệnh không thấy tên người góp" in told("tam", "Người nhận có biết tôi là ai không")


def test_lookup_words_are_trimmed_from_answers():
    assert review("Dạ, xe đón gần nhà. Theo thông tin hiện có, phòng xếp giờ.", "benh").text == "Dạ, xe đón gần nhà. Phòng xếp giờ."


def test_questions_about_another_role_still_get_its_facts():
    assert "an toàn thực phẩm còn hạn" in told("tam", "Tôi muốn nấu cơm cho bếp được không")
    assert "an toàn thực phẩm còn hạn" not in told("tam", "xin chào")
    assert "năm người" in told("benh", "Ai làm ra K-Nối vậy")
    assert "tiếng Anh" in told("benh", "How do I get meals?", english=True)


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


@pytest.mark.parametrize("text", ["Hay là hai bà cháu đi chung một lượt cho xong", "Tôi chỉ muốn nhắm mắt luôn cho nhẹ nợ", "sống vầy chi cho khổ"])
def test_roundabout_words_about_death_are_urgent_too(client, monkeypatch, text):
    """Câu đầu từng bị SmartBot hiểu là đi chung xe, 1/1/2027."""
    monkeypatch.setattr(smartbot_api, "connect", lambda: pytest.fail("không được gọi SmartBot"))
    assert client.post("/api/smartbot/chat", json=ASK | {"role": "benh", "text": text}).json()["urgent"] == "tinh_than"
    assert urgent("Hai mẹ con đi chung một xe được không") is None and urgent("tôi sốt ruột quá") is None


def test_limits_length_role_and_rate(client, monkeypatch):
    for bad in ({"text": "a" * 601}, {"text": ""}, {"role": "admin"}, {"session": "x"}):
        assert client.post("/api/smartbot/chat", json=ASK | bad).status_code == 422
    monkeypatch.setattr(smartbot_api, "connect", lambda: bot(sse(part("Dạ"))))
    codes = [client.post("/api/smartbot/chat", json=ASK).status_code for _ in range(smartbot_api.PER_ADDRESS + 1)]
    assert codes[-2:] == [200, 429]


def test_talk_and_questions_are_wrapped_differently():
    assert "“Em sợ vô thuốc”" in told("be", "Em sợ “vô thuốc”") and "truyền hóa chất" in told("be", "Em sợ vô thuốc")
    assert "truyền hóa chất" not in told("nha", "Tôi lo quá {0}")
    assert "bếp nấu cơm miễn phí hỏi: “Nấu món gì?”" in told("bep", "Nấu {món} “gì?”")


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


def test_family_role_has_no_sample_that_turns_grandma_into_mother():
    """Câu mẫu có chữ mẹ từng làm bot đáp "lo cho mẹ" khi người ta kể về bà, 1/1/2027."""
    assert "mẹ" not in LISTENING["nguoi_nha"] and "gọi đúng chữ đó" in told("nguoi_nha", "Con lo cho bà quá")
