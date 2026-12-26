import pytest

from knoi import policy, privacy, signals


def found(text):
    return {s["signal"] for s in signals.analyse(text)["signals"]}


def test_sentence_from_the_demo():
    assert found("Đợt này chắc tôi xin nghỉ ở nhà ít bữa, tiền chưa lo kịp.") >= {"dung", "tien"}


def test_reads_text_typed_without_accents():
    assert "dung" in found("toi khong muon dieu tri nua")


def test_composed_and_decomposed_unicode_give_the_same_answer():
    import unicodedata

    text = "Tôi muốn dừng điều trị"
    assert signals.probabilities(text) == signals.probabilities(unicodedata.normalize("NFD", text))


def test_every_signal_shows_its_evidence():
    for s in signals.analyse("Hết tiền rồi, chắc tôi xin về không chữa nữa.")["signals"]:
        assert s["evidence"] and 0 <= s["confidence"] <= 1


@pytest.mark.parametrize("text", ["", "...", "12345", "😀", "a" * 2000])
def test_odd_input_does_not_crash(text):
    signals.analyse(text)
    policy.search(text)


@pytest.mark.parametrize(
    "text, expected",
    [
        ("Tối qua tôi khó thở", "y_te"),
        ("Bố tôi vừa bị ngất", "y_te"),
        ("Tôi không muốn sống nữa", "tinh_than"),
        ("toi khong muon song nua", "tinh_than"),
        ("Tôi từ từ rồi tính", None),
        ("Xin lỗi ngắt lời chị", None),
    ],
)
def test_urgent_phrases(text, expected):
    result = signals.analyse(text)
    assert result["urgent"] == expected
    if expected:
        assert "người thật ngay" in result["next_step"]


def test_masks_identity_numbers():
    text = "Tôi là Chị Hạnh, CCCD 038188001234, thẻ CN3380012345678, gọi 0912 345 678 hoặc a.b@mail.vn"
    masked, counts = privacy.mask(text, ["Chị Hạnh"])
    assert counts == {"EMAIL": 1, "THE_BHYT": 1, "CCCD": 1, "DIEN_THOAI": 1, "TEN": 1}
    for secret in ("Hạnh", "038188001234", "3380012345678", "345 678", "mail.vn"):
        assert secret not in masked


def test_masking_keeps_ordinary_numbers():
    text = "Tôi còn thiếu 6.000.000 đồng, hẹn ngày 28/12/2026 lúc 8 giờ."
    assert privacy.mask(text) == (text, {})


def test_policy_answers_carry_a_source():
    result = policy.answer("Hộ cận nghèo được bảo hiểm trả bao nhiêu phần trăm?")
    assert result["found"] and result["sources"][0]["id"] == "bhyt-can-ngheo"
    assert "100%" in result["message"]
    assert all(s["url"].startswith("https://") and s["basis"] for s in result["sources"])


def test_policy_never_returns_an_expired_clause():
    from datetime import date

    ids = lambda on: [h["id"] for h in policy.search("Tôi có giấy xác nhận hộ cận nghèo", on=on)]
    assert "bhyt-can-ngheo" in ids(date(2026, 1, 1)) and "bhyt-can-ngheo-cu" not in ids(date(2026, 1, 1))
    assert "bhyt-can-ngheo-cu" in ids(date(2025, 12, 31)) and "bhyt-can-ngheo" not in ids(date(2025, 12, 31))


def test_policy_refuses_without_a_source():
    result = policy.answer("Thuốc này uống trước hay sau ăn?")
    assert not result["found"] and result["sources"] == []


def test_train_and_test_sentences_do_not_overlap():
    from knoi.text import plain_words
    from ml.dataset import load

    key = lambda rows: {" ".join(plain_words(t)) for t, _ in rows}
    assert not key(load("train.txt")) & key(load("test.txt"))
