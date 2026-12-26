"""Chép ontology sang bản web, để hai bên dùng chung một nguồn tri thức.

Chạy từ thư mục server sau khi sửa ontology.json:  python -m knoi.export_web
"""

from __future__ import annotations

import json
from pathlib import Path

from .graph import ontology

TARGET = Path(__file__).resolve().parents[2] / "js" / "tri-thuc.js"
HEAD = "/* Tri thức của mạng ngữ nghĩa. Sinh từ server/knoi/data/ontology.json, đừng sửa tay. */\n\n"


def render() -> str:
    return f"{HEAD}const TT = {json.dumps(ontology(), ensure_ascii=False, indent=2)};\n"


if __name__ == "__main__":
    TARGET.write_text(render(), encoding="utf-8")
    print(f"Đã ghi {TARGET.name}")
