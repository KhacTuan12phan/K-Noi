"""Lớp kết nối tới các dịch vụ VNPT AI.

TRẠNG THÁI: chưa gọi thử với VNPT. Ban tổ chức cấp tài nguyên API ở Vòng 2, và nhóm
chưa có tài liệu đặc tả chính thức. Vì vậy:
- Địa chỉ, tên trường gửi đi và chỗ lấy kết quả đều nằm trong biến môi trường, không
  viết cứng một địa chỉ đoán mò.
- Khi chưa cấu hình, hệ thống dùng bản mô phỏng và luôn ghi rõ simulated = True.

Phần nghiệp vụ chỉ biết hai hàm transcribe và read_document. Đổi nhà cung cấp hay đổi
đặc tả thì chỉ sửa tệp này. VNPT eKYC đã có tài liệu chính thức nên nằm riêng ở ekyc.py.
"""

from __future__ import annotations

import os
import time
from dataclasses import dataclass, field
from typing import Any, Mapping, Protocol

REVIEW_BELOW = 0.85


class ServiceError(RuntimeError):
    """Dịch vụ ngoài lỗi hoặc trả về dữ liệu không đọc được."""


@dataclass(frozen=True)
class Transcript:
    text: str
    simulated: bool


@dataclass(frozen=True)
class DocumentField:
    name: str
    value: str
    confidence: float | None  # None: dịch vụ không cho biết độ chắc, nên người phải xem

    @property
    def needs_review(self) -> bool:
        return self.confidence is None or self.confidence < REVIEW_BELOW


@dataclass(frozen=True)
class Document:
    fields: list[DocumentField]
    simulated: bool

    @property
    def to_review(self) -> list[str]:
        return [f.name for f in self.fields if f.needs_review]


class SpeechToText(Protocol):
    def transcribe(self, audio: bytes) -> Transcript: ...


class DocumentReader(Protocol):
    def read_document(self, image: bytes) -> Document: ...


class SimulatedVoice:
    def transcribe(self, audio: bytes) -> Transcript:
        return Transcript("Đợt này chắc tôi xin nghỉ ở nhà ít bữa, tiền chưa lo kịp.", simulated=True)


class SimulatedReader:
    def read_document(self, image: bytes) -> Document:
        return Document(
            [
                DocumentField("loai_giay_to", "Giấy xác nhận hộ cận nghèo", 0.97),
                DocumentField("ngay_cap", "05/01/2026", 0.93),
                DocumentField("het_han", "31/12/2026", 0.71),
            ],
            simulated=True,
        )


@dataclass(frozen=True)
class Endpoint:
    """Cấu hình một dịch vụ, đọc từ biến môi trường KNOI_<TEN>_*."""

    url: str
    headers: dict[str, str] = field(default_factory=dict)
    file_field: str = "file"
    result_path: str = ""
    timeout: float = 20.0

    @classmethod
    def from_env(cls, name: str, env: Mapping[str, str] | None = None) -> "Endpoint | None":
        env = os.environ if env is None else env
        prefix = f"KNOI_{name}_"
        url = env.get(prefix + "URL", "").strip()
        if not url:
            return None
        if not url.startswith("https://"):
            raise ServiceError(f"{prefix}URL phải dùng https, vì dữ liệu gửi đi là dữ liệu sức khỏe")
        headers = {}
        for pair in filter(None, env.get(prefix + "HEADERS", "").split(";")):
            key, _, value = pair.partition("=")
            headers[key.strip()] = value.strip()
        return cls(
            url=url,
            headers=headers,
            file_field=env.get(prefix + "FILE_FIELD", "file"),
            result_path=env.get(prefix + "RESULT_PATH", ""),
        )


def dig(payload: Any, path: str) -> Any:
    """Lấy giá trị theo đường dẫn kiểu 'object.items.0.text'."""
    for part in filter(None, path.split(".")):
        try:
            payload = payload[int(part)] if isinstance(payload, list) else payload[part]
        except (KeyError, IndexError, ValueError, TypeError) as error:
            raise ServiceError(f"Kết quả không có trường '{path}'") from error
    return payload


def post(client, url: str, retries: int, pause: float, **kwargs):
    """Gửi POST, thử lại khi mạng lỗi hoặc máy chủ quá tải, không thử lại khi sai yêu cầu."""
    import httpx

    reason = ""
    for attempt in range(retries + 1):
        if attempt:
            time.sleep(pause * 2 ** (attempt - 1))
        try:
            response = client.post(url, **kwargs)
        except httpx.TransportError as error:
            reason = type(error).__name__
            continue
        if response.status_code == 429 or response.status_code >= 500:
            reason = f"mã {response.status_code}"
            continue
        return response
    raise ServiceError(f"Dịch vụ không phản hồi sau {retries + 1} lần: {reason}")


class HttpService:
    """Gửi một tệp và lấy kết quả theo cấu hình trong biến môi trường."""

    def __init__(self, endpoint: Endpoint, client=None, retries: int = 2, pause: float = 0.5) -> None:
        import httpx

        self.endpoint, self.retries, self.pause = endpoint, retries, pause
        self.client = client or httpx.Client(timeout=endpoint.timeout)

    def send(self, content: bytes, filename: str) -> Any:
        response = post(
            self.client,
            self.endpoint.url,
            self.retries,
            self.pause,
            headers=self.endpoint.headers,
            files={self.endpoint.file_field: (filename, content)},
        )
        if response.status_code >= 400:
            raise ServiceError(f"Dịch vụ từ chối yêu cầu, mã {response.status_code}")
        try:
            return dig(response.json(), self.endpoint.result_path)
        except ValueError as error:
            raise ServiceError("Dịch vụ không trả về JSON") from error


class SmartVoice(HttpService):
    def transcribe(self, audio: bytes) -> Transcript:
        text = self.send(audio, "audio.wav")
        if not isinstance(text, str):
            raise ServiceError("RESULT_PATH của SmartVoice phải trỏ tới một chuỗi")
        return Transcript(text, simulated=False)


class SmartReader(HttpService):
    def read_document(self, image: bytes) -> Document:
        rows = self.send(image, "document.jpg")
        try:
            fields = [DocumentField(str(r["name"]), str(r["value"]), float(r["confidence"])) for r in rows]
        except (TypeError, KeyError, ValueError) as error:
            raise ServiceError("Cần ánh xạ lại các trường của SmartReader theo tài liệu chính thức") from error
        return Document(fields, simulated=False)


def voice_service(env: Mapping[str, str] | None = None) -> SpeechToText:
    endpoint = Endpoint.from_env("SMARTVOICE", env)
    return SmartVoice(endpoint) if endpoint else SimulatedVoice()


def reader_service(env: Mapping[str, str] | None = None) -> DocumentReader:
    endpoint = Endpoint.from_env("SMARTREADER", env)
    return SmartReader(endpoint) if endpoint else SimulatedReader()
