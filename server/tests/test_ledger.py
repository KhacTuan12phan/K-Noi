from dataclasses import replace

import pytest

from knoi.ledger import Donations, Ledger
from knoi.models import RuleError


@pytest.fixture
def book():
    return Donations(Ledger())


def test_editing_an_old_line_is_detected(book):
    for amount in (100_000, 200_000, 300_000):
        book.pledge("KN-0142", amount, gap=1_000_000)
    entries = list(book.ledger.entries)
    assert Ledger(entries).first_broken() is None
    entries[1] = replace(entries[1], data={**entries[1].data, "amount": 9_000_000})
    assert Ledger(entries).first_broken() == 1
    assert Ledger([entries[0], entries[2]]).first_broken() == 1


def test_cannot_pledge_more_than_the_gap(book):
    book.pledge("KN-0142", 700_000, gap=1_000_000)
    with pytest.raises(RuleError):
        book.pledge("KN-0142", 400_000, gap=1_000_000)
    book.pledge("KN-0142", 300_000, gap=1_000_000)


def test_reconcile(book):
    first = book.pledge("KN-0142", 500_000, gap=2_000_000)
    second = book.pledge("KN-0142", 700_000, gap=2_000_000)
    lines = [
        {"ref": "FT1", "amount": 500_000, "note": f"{first.code.lower()} ung ho"},
        {"ref": "FT2", "amount": 100_000, "note": second.code},
        {"ref": "FT3", "amount": 50_000, "note": "chuc benh nhan mau khoe"},
        {"ref": "FT4", "amount": 500_000, "note": first.code},
    ]
    result = book.reconcile(lines, "Kế toán")
    assert [p.code for p in result["matched"]] == [first.code]
    assert [r["ref"] for r in result["needs_review"]] == ["FT2", "FT3", "FT4"]
    assert second.status == "cho_doi_soat"


def test_same_statement_twice_counts_once(book):
    pledge = book.pledge("KN-0142", 500_000, gap=500_000)
    line = [{"ref": "FT1", "amount": 500_000, "note": pledge.code}]
    assert len(book.reconcile(line, "Kế toán")["matched"]) == 1
    assert book.reconcile(line, "Kế toán")["matched"] == []
    assert sum(e.kind == "da_nhan_tien" for e in book.ledger.entries) == 1
