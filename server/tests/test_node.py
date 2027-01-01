"""Các luật và bộ chuyển ngữ viết bằng JavaScript, nên gọi kiểm thử của Node ở đây để GitHub cũng chạy."""

import shutil
import subprocess
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[2]


@pytest.mark.skipif(not shutil.which("node"), reason="cần Node.js")
@pytest.mark.parametrize("name", ["nghe-noi", "tieng-anh", "ho-tro", "tam-su", "bang-lai"])
def test_node(name):
    run = subprocess.run(["node", "--test", f"cong-cu/{name}.test.js"], cwd=ROOT, capture_output=True, text=True)
    assert run.returncode == 0, run.stdout + run.stderr
