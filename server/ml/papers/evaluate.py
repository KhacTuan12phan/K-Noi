"""Đo việc đọc giấy trên 30 ảnh giấy mẫu và ghi report.md.

python -m ml.papers.evaluate          chấm lại từ câu trả lời thật của VNPT đã lưu ở answers.json, không tốn lượt gọi
python -m ml.papers.evaluate --goi    gọi VNPT cho các ảnh chưa có câu trả lời (cần ba khóa KNOI_SMARTREADER_* trong server/.env).
                                      Hết lượt thì dừng, giữ phần đã có, lần sau chạy tiếp. Muốn đo lại từ đầu thì xóa answers.json.

Luật lấy trường được chỉnh trên một bộ 30 ảnh khác, rồi mới tạo bộ ảnh này. Đừng chỉnh luật theo chính bộ này rồi báo số của nó.
"""

import json
import sys
import time
from collections import defaultdict
from datetime import date
from pathlib import Path

from knoi.reader import KINDS, Busy, Keys, SmartReader, parse

HERE = Path(__file__).parent
KEEP = ("text", "type", "confidence_score", "html", "cells", "bboxes")
LOOKS = {"ro": "Rõ, thẳng", "nghieng": "Nghiêng 5 đến 8 độ", "mo": "Mờ", "toi": "Thiếu sáng", "kho": "Nghiêng, mờ, thiếu sáng"}
NAMES = {
    "giay_ho": {"ho_ten": "Chủ hộ", "loai_ho": "Loại hộ", "hieu_luc_den": "Hiệu lực đến"},
    "bang_ke": {"tong": "Tổng chi phí", "bhyt": "BHYT trả", "nguoi_benh": "Người bệnh trả", "cung_tra": "Cùng chi trả", "tu_tra": "Tự trả"},
}


def trim(node):
    """Giữ đúng những gì reader.parse dùng."""
    if isinstance(node, dict):
        return {k: trim(v) for k, v in node.items() if k in KEEP or k.isdigit()}
    if isinstance(node, list):
        return [trim(x) for x in node]
    return round(node, 4) if isinstance(node, float) else node


def call(truth, answers):
    from dotenv import dotenv_values

    keys = Keys.from_env({k: v or "" for k, v in dotenv_values(HERE.parents[1] / ".env").items()})
    if keys is None:
        raise SystemExit("Thiếu khóa KNOI_SMARTREADER_* trong server/.env")
    service = SmartReader(keys)
    for item in truth:
        if item["file"] in answers:
            continue
        start = time.monotonic()
        try:
            raw = service.scan(KINDS[item["kind"]][0], (HERE / "images" / item["file"]).read_bytes())
        except Busy as error:
            print(f"{error}. Dừng ở {item['file']}, chạy lại sau.")
            break
        answers[item["file"]] = {"seconds": round(time.monotonic() - start, 2), "warning_messages": raw.get("warning_messages", []), "phrases": trim(raw.get("phrases"))}
        print(item["file"], answers[item["file"]]["seconds"], "giây")
    (HERE / "answers.json").write_text(json.dumps(dict(sorted(answers.items())), ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")


def score(truth, answers):
    rows = []
    for item in truth:
        paper = KINDS[item["kind"]][1](parse(answers[item["file"]]), item["name"], date.fromisoformat(item["on"]))
        again, got = set(paper.to_review), {f.name: f.value for f in paper.fields}
        checks = {c.name: c.ok for c in paper.checks}
        for name, want in item["fields"].items():
            rows.append({"file": item["file"], "kind": item["kind"], "look": item["look"], "name": name, "want": want, "got": got.get(name), "ok": got.get(name) == want, "review": name in again})
        for name, want in item["checks"].items():
            rows.append({"file": item["file"], "kind": item["kind"], "look": item["look"], "name": "kiem:" + name, "want": want, "got": checks.get(name), "ok": checks.get(name) == want, "review": None})
    return rows


def report(truth, answers):
    rows = score(truth, answers)
    fields, checks = [r for r in rows if r["review"] is not None], [r for r in rows if r["review"] is None]
    count = lambda rs: f"{sum(r['ok'] for r in rs)}/{len(rs)}"
    silent = [r for r in fields if not r["ok"] and not r["review"]]
    seconds = sorted(a["seconds"] for a in answers.values())
    out = ["# Đọc giấy bằng VNPT SmartReader: kết quả đo", "", f"{len(truth)} ảnh giấy mẫu do đội tự tạo (`make.py`), có ảnh nghiêng, mờ, thiếu sáng và con dấu đè lên chữ. VNPT SmartReader đọc thật. Luật lấy trường được chỉnh trên một bộ 30 ảnh khác rồi mới chấm bộ này." + (f" Còn {30 - len(truth)} ảnh chưa đo vì hết lượt gọi VNPT." if len(truth) < 30 else ""), "", "Chưa có giấy thật của người bệnh. Ảnh được làm nghiêng, làm mờ bằng máy tính chứ không phải chụp bằng điện thoại, nên số này chưa thay được thử nghiệm ở bệnh viện.", "", "| Chỉ số | Kết quả |", "|---|---|",
           f"| Trường đọc đúng | {count(fields)} |", f"| Trường phải nhờ người xem | {sum(r['review'] for r in fields)}/{len(fields)} |",
           f"| Đọc sai mà máy không báo | {len(silent)} |", f"| Phép kiểm cho kết luận đúng | {count(checks)} |",
           f"| Thời gian mỗi trang | giữa {seconds[len(seconds) // 2]:.1f} giây, lâu nhất {seconds[-1]:.1f} giây |", "", "## Theo từng trường", "", "| Giấy | Trường | Đúng | Nhờ người xem |", "|---|---|---|---|"]
    for kind, names in NAMES.items():
        for name, label in names.items():
            part = [r for r in fields if r["kind"] == kind and r["name"] == name]
            out.append(f"| {'Giấy hộ nghèo, cận nghèo' if kind == 'giay_ho' else 'Bảng kê viện phí'} | {label} | {count(part)} | {sum(r['review'] for r in part)} |")
    out += ["", "## Theo chất lượng ảnh", "", "| Ảnh | Đúng |", "|---|---|"]
    by = defaultdict(list)
    for r in fields:
        by[r["look"]].append(r)
    out += [f"| {LOOKS[k]} | {count(v)} |" for k, v in sorted(by.items(), key=lambda x: list(LOOKS).index(x[0]))]
    wrong = [r for r in rows if not r["ok"]]
    out += ["", "## Chỗ sai", ""] + ([f"- `{r['file']}`, {r['name']}: cần {r['want']}, máy ra {r['got']}{'' if r['review'] is None else ', có báo' if r['review'] else ', **không báo**'}" for r in wrong] or ["Không có."])
    return "\n".join(out) + "\n"


def main():
    truth = json.loads((HERE / "truth.json").read_text(encoding="utf-8"))
    saved = HERE / "answers.json"
    answers = json.loads(saved.read_text(encoding="utf-8")) if saved.exists() else {}
    if "--goi" in sys.argv:
        call(truth, answers)
    truth = [t for t in truth if t["file"] in answers]
    text = report(truth, answers)
    (HERE / "report.md").write_text(text, encoding="utf-8")
    print(text)


if __name__ == "__main__":
    main()
