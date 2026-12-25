"""Đọc tập câu có nhãn."""

from pathlib import Path

DATA = Path(__file__).parent / "data"


def load(name: str) -> list[tuple[str, set[str]]]:
    rows = []
    for line in (DATA / name).read_text(encoding="utf-8").splitlines():
        if not line.strip() or line.startswith("#"):
            continue
        labels, text = line.split("|", 1)
        labels = labels.strip()
        rows.append((text.strip(), set() if labels == "-" else set(labels.split(","))))
    return rows
