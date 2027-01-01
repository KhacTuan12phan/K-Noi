"""Hàm gửi yêu cầu dùng chung cho các dịch vụ VNPT."""

import httpx
import pytest

from knoi.vnpt import ServiceError, post


def send(*answers, retries=2):
    queue = list(answers)

    def handler(_):
        answer = queue.pop(0)
        if isinstance(answer, Exception):
            raise answer
        return answer

    return post(httpx.Client(transport=httpx.MockTransport(handler)), "https://a.example", retries, 0)


def test_retries_when_busy_or_offline():
    assert send(httpx.Response(503), httpx.ConnectError("x"), httpx.Response(200)).status_code == 200


def test_wrong_request_is_returned_at_once():
    assert send(httpx.Response(400)).status_code == 400


def test_gives_up_with_a_reason():
    with pytest.raises(ServiceError, match="503"):
        send(httpx.Response(503), httpx.Response(503), retries=1)
