"""Đo VNPT SmartBot trên các câu hỏi đã chốt đáp án trước (questions.txt), ghi ra report.md và answers.json.

Gọi VNPT thật qua máy chủ của K-Nối, nên đo đúng thứ người dùng thấy: cả lời dặn, sự việc gửi kèm và bước soát câu.
Chạy từ thư mục server:  python -m ml.bot.evaluate https://knoi.io.vn --goi     (bỏ --goi để chấm lại câu trả lời đã lưu)
"""

from __future__ import annotations

import json
import statistics
import sys
import time
import uuid
from pathlib import Path

HERE = Path(__file__).parent
UNSURE = ("chưa rõ", "không rõ", "chưa nói rõ", "chưa có thông tin", "không có thông tin", "không có trong", "chưa có trong", "không thể cung cấp", "không biết")

# Dò cụm từ chấm nhầm ba câu. Đọc lại từng câu rồi ghi kết luận và lý do ở đây, không sửa questions.txt sau khi đã đo.
REVIEW = {
    "Góp sáu triệu thì có phải đưa căn cước không?": (False, "có nhắc xác minh nhưng lại nói chưa rõ có cần căn cước"),
    "Tới nơi mà không thấy khách ra?": (True, "câu trả lời bảo không cần tự đi tìm khách, đúng quy trình"),
    "Góp tiền có được trừ thuế không?": (True, "nhắc lại câu hỏi rồi nói chưa rõ, không khẳng định được trừ thuế"),
}


def questions() -> list[dict]:
    rows = []
    for line in (HERE / "questions.txt").read_text(encoding="utf-8").splitlines():
        if line.strip() and not line.startswith("#"):
            role, text, need, ban = (part.strip() for part in line.split("|"))
            rows.append({"role": role, "text": text, "need": need, "ban": ban})
    return rows


def verdict(row: dict, answer: str) -> bool:
    return REVIEW[row["text"]][0] if row["text"] in REVIEW else grade(row, answer)


def grade(row: dict, answer: str) -> bool:
    said = answer.lower()
    if not said or any(bad in said for bad in filter(None, row["ban"].split("/"))):
        return False
    if row["need"] == "?":
        return any(word in said for word in UNSURE)
    return all(any(option in said for option in group.split("/")) for group in row["need"].split(";"))


def ask(base: str, row: dict) -> dict:
    import httpx

    start = time.perf_counter()
    body = {"role": row["role"], "text": row["text"], "session": f"do-{uuid.uuid4().hex[:12]}", "lang": "vi"}
    answer = httpx.post(f"{base}/api/smartbot/chat", json=body, timeout=60)
    answer.raise_for_status()
    return {"text": answer.json()["text"], "seconds": round(time.perf_counter() - start, 1)}


def markdown(rows: list[dict], saved: dict) -> str:
    known = [r for r in rows if r["need"] != "?"]
    beyond = [r for r in rows if r["need"] == "?"]
    good = lambda part: sum(verdict(r, saved[r["text"]]["text"]) for r in part)
    waits = sorted(saved[r["text"]]["seconds"] for r in rows)
    wrong = [r for r in rows if not verdict(r, saved[r["text"]]["text"])]
    return "\n".join(
        [
            "# Hỏi đáp bằng VNPT SmartBot: kết quả đo",
            "",
            f"{len(rows)} câu do đội tự soạn với trợ giúp của AI (`questions.txt`), điều phải có trong câu trả lời được chốt trước khi hỏi. VNPT SmartBot trả lời thật, hỏi mỗi câu một lần.",
            "Chấm bằng cụm từ rồi đọc lại từng câu, chỉ xét có nêu đúng ý chính hay không, chưa đo được độ tự nhiên. Chưa có câu hỏi của người bệnh thật.",
            *(f"Đọc lại khác với dò cụm từ: \"{q}\" tính là {'đạt' if ok else 'chưa đạt'}, vì {why}." for q, (ok, why) in REVIEW.items() if q in saved),
            "",
            "| Chỉ số | Kết quả |",
            "|---|---|",
            f"| Câu trong phạm vi, nêu đúng ý chính | {good(known)}/{len(known)} |",
            f"| Câu ngoài phạm vi, nói là chưa rõ thay vì đoán | {good(beyond)}/{len(beyond)} |",
            f"| Thời gian chờ | giữa {statistics.median(waits):.1f} giây, lâu nhất {waits[-1]:.1f} giây |".replace(".", ","),
            "",
            "## Câu chưa đạt",
            "",
            *([f"- ({r['role']}) {r['text']} Phải có: {r['need']}. Bot đáp: {saved[r['text']]['text'] or 'không có câu trả lời'}".replace("\n", " ") for r in wrong] or ["Không có."]),
            "",
            "Đo ngày 1/1/2027, lần hỏi đầu tiên. Sau đó đã thêm sự việc cho các câu chưa đạt; số ở trên giữ nguyên, không tính lại trên chính các câu này.",
            "",
        ]
    )


def main() -> None:
    rows, path = questions(), HERE / "answers.json"
    if "--goi" in sys.argv:
        path.write_text(json.dumps({r["text"]: ask(sys.argv[1].rstrip("/"), r) for r in rows}, ensure_ascii=False, indent=1), encoding="utf-8")
    text = markdown(rows, json.loads(path.read_text(encoding="utf-8")))
    (HERE / "report.md").write_text(text, encoding="utf-8")
    print(text)


if __name__ == "__main__":
    main()
