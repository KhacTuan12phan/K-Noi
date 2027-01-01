"""Kiểm giấy tờ tài xế Xe 0đ bằng VNPT eKYC.

Số API theo mục lục tài liệu "VNPT eKYC, mô tả API 2025" (file Excel), không phải số trong bộ Postman:
   addFile: gửi ảnh, nhận mã ảnh. Mọi API dưới đây đều nhận mã ảnh này.
1. OCR: đọc chữ trên hai mặt giấy tờ.
2. Liveness Card: ảnh có phải chụp từ giấy tờ thật không, xét từng mặt.
3. Liveness Face 2D: ảnh chân dung có phải chụp người thật không.
6. Compare: khuôn mặt trong ảnh chân dung có khớp ảnh trên giấy tờ không.

TRẠNG THÁI: đã gọi VNPT thật với CCCD ngày 1/1/2027, chạy được. Bằng lái bị VNPT báo sai loại
(IDG-00010445), cả khi ảnh đã nằm ngang và với bằng A1. Theo tài liệu, mã này nghĩa là VNPT phân loại được mặt
trước nhưng ra loại khác với loại gửi lên, tức là hỏng trước bước đọc hạng. try_licence thử mọi cách gọi để tìm ra
cách dùng được, hoặc có bằng chứng gửi VNPT.

- Ba khóa chỉ nằm ở biến môi trường của máy chủ. Chưa có khóa thì mô phỏng, luôn ghi simulated = True.
- Máy chỉ nêu dấu cần xem lại. Nhân viên đối chiếu bản gốc rồi mới duyệt xe (Store.verify_vehicle).
- Không lưu ảnh và không ghi nhật ký nội dung giấy tờ. Chỉ lấy các trường cần để xếp xe,
  bỏ quê quán, nơi thường trú, dân tộc, tôn giáo.
"""

from __future__ import annotations

import io
import json
import os
import time
import uuid
from concurrent.futures import ThreadPoolExecutor
from dataclasses import dataclass, field
from functools import lru_cache
from typing import Any, Mapping, Protocol

from PIL import Image, ImageOps

from . import call_log
from .models import RuleError
from .vnpt import DocumentField, ServiceError, post

DEFAULT_URL = "https://api.idg.vnpt.vn"
SUCCESS = "IDG-00000000"

# Mã loại giấy tờ của API OCR. -1: VNPT tự nhận ra CMND, CCCD, CCCD gắn chip hay căn cước mới.
AUTO = -1
KINDS = {"bang_lai": 6, "cccd": AUTO}
LICENCE_TYPE = 4  # type_id trong kết quả OCR, khác với mã 6 lúc gửi đi
OCR_WEB, OCR_APP = "/ai/v1/web/ocr/id", "/ai/v1/ocr/id"
WRONG_KIND = "IDG-00010445"  # VNPT phân loại được mặt trước, nhưng ra loại khác với loại gửi lên

# Các cách gọi OCR để dò xem VNPT đọc bằng lái bằng cách nào: [tên, type (None: không gửi), hai ảnh gửi đi, địa chỉ].
# Mã 7, 5, 9, 2, 0 trong tài liệu là giấy tờ khác, thử để loại trừ trường hợp tài liệu ghi lệch mã.
BOTH, TURNED = ("front", "back"), ("front_180", "back_180")
LICENCE_WAYS = (
    ("Đúng tài liệu: type 6, đủ hai mặt", 6, BOTH, OCR_WEB),
    ("Type 4, mã VNPT dùng cho bằng lái trong kết quả", LICENCE_TYPE, BOTH, OCR_WEB),
    ("Type -1, để VNPT tự nhận loại", AUTO, BOTH, OCR_WEB),
    ("Không gửi type", None, BOTH, OCR_WEB),
    ("Type 6, xoay ngược ảnh 180 độ", 6, TURNED, OCR_WEB),
    ("Type 6, gửi mặt trước vào cả hai ô", 6, ("front", "front"), OCR_WEB),
    ("Type 7", 7, BOTH, OCR_WEB),
    ("Type 5", 5, BOTH, OCR_WEB),
    ("Type 9", 9, BOTH, OCR_WEB),
    ("Type 2", 2, BOTH, OCR_WEB),
    ("Type 0", 0, BOTH, OCR_WEB),
    ("Type 6, địa chỉ dành cho ứng dụng điện thoại", 6, BOTH, OCR_APP),
)
TRY_SECONDS = 45  # Vercel dừng hàm sau 60 giây

# Lỗi do ảnh, người chụp sửa được. Các mã còn lại là lỗi khóa, gói cước hoặc hệ thống.
PHOTO_ERRORS = {
    "IDG-00010003": "Ảnh chưa dùng được: mờ, bị che, hoặc hai mặt không cùng loại giấy tờ",
    "IDG-00010102": "Tệp gửi lên không phải là ảnh",
    "IDG-00010202": "Tệp gửi lên không phải là ảnh",
    "IDG-00010302": "Mặt trước: tệp gửi lên không phải là ảnh",
    "IDG-00010402": "Mặt sau: tệp gửi lên không phải là ảnh",
    "IDG-00010445": "Ảnh khác loại giấy tờ đang chọn. Ảnh căn cước thì chọn document là cccd, ảnh bằng lái thì chọn bang_lai",
    "IDG-00010446": "Ảnh có hình mờ đóng dấu, cần ảnh chụp trực tiếp",
    "IDG-00010448": "Mặt trước không hợp lệ, có thể đã gửi nhầm mặt sau",
    "IDG-00010449": "Mặt sau không hợp lệ, có thể đã gửi nhầm mặt trước",
}

# Tên bước, ghi vào câu báo lỗi để biết API nào của VNPT từ chối.
STEPS = {
    "/file-service/v1/addFile": "gửi ảnh",
    "/ai/v1/web/card/liveness": "xét giấy tờ thật",
    OCR_WEB: "đọc chữ",
    OCR_APP: "đọc chữ, địa chỉ ứng dụng",
    "/ai/v1/face/liveness": "xét khuôn mặt thật",
    "/ai/v1/web/face/liveness": "xét khuôn mặt thật, địa chỉ web",
    "/ai/v1/web/face/compare": "so khuôn mặt",
}

WARNINGS = {
    "chat_luong_anh_dau_vao_khong_dat_chuan": "Ảnh chưa đạt chất lượng",
    "anh_dau_vao_mat_goc": "Ảnh bị lóa hoặc mất góc",
    "anh_dau_vao_mo_nhoe": "Ảnh bị mờ",
    "id_mo_nhoe": "Số giấy tờ bị mờ",
    "ho_ten_mo_nhoe": "Họ tên bị mờ",
    "ngay_cap_mo_nhoe": "Ngày cấp bị mờ",
    "ngay_het_han_mo_nhoe": "Ngày hết hạn bị mờ",
    "ngay_sinh_mo_nhoe": "Ngày sinh bị mờ",
    "mat_truoc_mat_sau_khong_khop": "Thông tin mặt trước và mặt sau không khớp",
    "anh_mat_truoc_bi_che": "Mặt trước bị che",
    "qua_han_mat_truoc": "Giấy tờ đã hết hạn (theo mặt trước)",
    "qua_han_mat_sau": "Giấy tờ đã hết hạn (theo mặt sau)",
    "id_duc_lo": "Giấy tờ bị đục lỗ",
    "id_xac_suat_thap": "Máy đọc số giấy tờ chưa chắc",
    "dia_chi_thuong_tru_khong_khop_noi_cap": "Nơi thường trú không khớp nơi cấp",
    "id_sua_xoa": "Số giấy tờ có dấu sửa",
    "id_ko_hop_le": "Số giấy tờ bị che hoặc không hợp lệ",
    "id_dob_ko_khop": "Số giấy tờ không khớp năm sinh",
    "id_gender_ko_khop": "Số giấy tờ không khớp giới tính",
    "id_invalid_length": "Số giấy tờ sai độ dài",
    "invalid_dob": "Ngày sinh không hợp lệ",
    "ngay_het_han_ko_hop_le": "Ngày hết hạn không hợp lệ",
    "fake_printing": "Số giấy tờ in sai định dạng",
    "input_khong_hop_le": "Hai mặt không cùng loại giấy tờ",
    "early_issue_date": "Ngày cấp sớm hơn tuổi được cấp",
    "mrz_khong_hop_le": "Dòng mã cuối giấy tờ không hợp lệ",
    # Các mã dưới đây do K-Nối đặt, suy từ những trường khác trong kết quả của VNPT.
    "khong_chup_truc_tiep": "Có dấu không chụp từ giấy tờ thật",
    "ban_in_mau": "Có dấu là bản in",
    "khong_chup_truc_tiep_mat_truoc": "Mặt trước có dấu không chụp từ giấy tờ thật",
    "khong_chup_truc_tiep_mat_sau": "Mặt sau có dấu không chụp từ giấy tờ thật",
    "ban_in_mau_mat_truoc": "Mặt trước có dấu là bản in",
    "ban_in_mau_mat_sau": "Mặt sau có dấu là bản in",
    "ban_photo": "Có dấu là bản photo",
    "chua_xet_duoc_mat_truoc": "VNPT chưa xét được mặt trước là giấy tờ thật hay ảnh chụp lại, cần xem bản gốc",
    "chua_xet_duoc_mat_sau": "VNPT chưa xét được mặt sau là giấy tờ thật hay ảnh chụp lại, cần xem bản gốc",
    "nghi_sua_ho_ten": "Họ tên có dấu bị sửa",
    "nghi_sua_ngay_sinh": "Ngày sinh có dấu bị sửa",
    "nghi_sua_ngay_cap": "Ngày cấp có dấu bị sửa",
    "khuon_mat_khong_that": "Ảnh chân dung có dấu không chụp từ người thật",
    "khuon_mat_khong_khop": "Khuôn mặt không khớp ảnh trên giấy tờ",
    "khuon_mat_sat_nguong": "Khuôn mặt khớp sát ngưỡng, cần người nhìn lại",
    "nhieu_khuon_mat": "Có nhiều khuôn mặt trong ảnh",
    "nham_mat": "Người trong ảnh đang nhắm mắt",
    "chan_dung_mo": "Ảnh chân dung bị mờ",
    "nen_anh_loa": "Nền ảnh chân dung bị lóa hoặc có nhiều người",
    "chua_xet_duoc_khuon_mat": "VNPT chưa xét được ảnh chân dung có phải người thật không, cần xem trực tiếp",
    "chua_so_duoc_khuon_mat": "VNPT chưa so được khuôn mặt với giấy tờ, cần người đối chiếu",
    "giay_to_de_len_nhau": "Có giấy tờ đè lên nhau trong ảnh",
}
# VNPT khuyên không dùng: mã tỉnh trên số CCCD theo nơi khai sinh, không theo nguyên quán.
IGNORED = {"id_post_code_ko_khop"}

FLAGS = {
    "expire_warning": "qua_han_mat_truoc",
    "back_expire_warning": "qua_han_mat_sau",
    "corner_warning": "anh_dau_vao_mat_goc",
    "back_corner_warning": "anh_dau_vao_mat_goc",
    "id_fake_warning": "id_ko_hop_le",
    "name_fake_warning": "nghi_sua_ho_ten",
    "dob_fake_warning": "nghi_sua_ngay_sinh",
    "issuedate_fake_warning": "nghi_sua_ngay_cap",
    "dupplication_warning": "giay_to_de_len_nhau",  # VNPT viết hai chữ p
}

# Tên trường của K-Nối, trường giá trị và trường độ chắc của VNPT. None: VNPT không trả độ chắc.
FIELDS = (
    ("so_giay_to", "id", "id_prob"),
    ("ho_ten", "name", "name_prob"),
    ("ngay_sinh", "birth_day", "birth_day_prob"),
    ("hang", "rank", None),
    ("ngay_cap", "issue_date", "issue_date_prob"),
    ("noi_cap", "issue_place", "issue_place_prob"),
    ("ngay_het_han", "valid_date", None),
)


class LicenceNotRead(RuleError):
    """VNPT không đọc được bằng lái. Không phải lỗi của người gửi: nhân viên chọn hạng theo bản gốc."""

    def __init__(self, seen: list[str]) -> None:
        super().__init__("VNPT chưa đọc được bằng lái này. Nhân viên xem bản gốc rồi chọn hạng, vẫn xác minh được.")
        self.technical = seen


class PhotoError(RuleError):
    """VNPT từ chối ảnh. brief là lời gốc của VNPT, để ghép vào báo cáo khi thử nhiều cách."""

    def __init__(self, text: str, brief: str) -> None:
        super().__init__(text)
        self.brief = brief


class Refused(ServiceError):
    """VNPT không cho gọi API này: sai khóa, không có quyền hoặc sai địa chỉ."""


@dataclass(frozen=True)
class Verdict:
    """Kết quả của một API xét ảnh: nguyên phần object của VNPT và các dấu cần người xem."""

    result: dict
    warnings: list[str]
    simulated: bool = False


@dataclass(frozen=True)
class DriverCheck:
    kind: str
    fields: list[DocumentField]
    warnings: list[str]
    simulated: bool
    face_match: bool | None = None  # None: không gửi ảnh chân dung, hoặc VNPT chưa so được

    @property
    def to_review(self) -> list[str]:
        return [f.name for f in self.fields if f.needs_review]


class DriverChecker(Protocol):
    simulated: bool

    def check(self, kind: str, front: bytes, back: bytes, face: bytes | None = None) -> DriverCheck: ...
    def ocr(self, kind: str, front: bytes, back: bytes) -> DriverCheck: ...
    def try_licence(self, front: bytes, back: bytes) -> dict: ...
    def card_liveness(self, photo: bytes) -> Verdict: ...
    def face_liveness(self, photo: bytes) -> Verdict: ...
    def compare(self, front: bytes, face: bytes) -> Verdict: ...


class SimulatedEkyc:
    simulated = True

    def check(self, kind: str, front: bytes, back: bytes, face: bytes | None = None) -> DriverCheck:
        rows = [
            DocumentField("so_giay_to", "000000000000", 0.98),
            DocumentField("ho_ten", "NGUYỄN VĂN MẪU", 0.97),
            DocumentField("ngay_sinh", "01/01/1980", 0.96),
            DocumentField("ngay_cap", "01/01/2022", 0.71),
            DocumentField("noi_cap", "Nơi cấp mẫu", 0.95),
            DocumentField("ngay_het_han", "01/01/2032", None),
        ]
        if kind == "bang_lai":
            rows.insert(3, DocumentField("hang", "D", None))
        return DriverCheck(kind, rows, [], simulated=True, face_match=True if face else None)

    def ocr(self, kind: str, front: bytes, back: bytes) -> DriverCheck:
        return self.check(kind, front, back)

    def try_licence(self, front: bytes, back: bytes) -> dict:
        row = {"ok": True, "code": SUCCESS, "detail": "", "card_type": "GIẤY PHÉP LÁI XE", "rank": "D", "expiry": "01/01/2032"}
        return {"ways": [{"name": way[0], **row} for way in LICENCE_WAYS], "verdict": "Mô phỏng, chưa gọi VNPT."}

    def card_liveness(self, photo: bytes) -> Verdict:
        return Verdict({"liveness": "success", "liveness_msg": "Giấy tờ thật (mô phỏng)"}, [], simulated=True)

    def face_liveness(self, photo: bytes) -> Verdict:
        return Verdict({"liveness": "success", "liveness_msg": "Người thật (mô phỏng)"}, [], simulated=True)

    def compare(self, front: bytes, face: bytes) -> Verdict:
        return Verdict({"msg": "MATCH", "result": "Khuôn mặt khớp (mô phỏng)"}, [], simulated=True)


@dataclass(frozen=True)
class Keys:
    """Ba khóa VNPT cấp. repr giấu khóa để không lọt vào nhật ký."""

    token_id: str = field(repr=False)
    token_key: str = field(repr=False)
    access_token: str = field(repr=False)
    url: str = DEFAULT_URL

    @classmethod
    def from_env(cls, env: Mapping[str, str] | None = None) -> "Keys | None":
        env = os.environ if env is None else env
        names = ("KNOI_EKYC_TOKEN_ID", "KNOI_EKYC_TOKEN_KEY", "KNOI_EKYC_ACCESS_TOKEN")
        values = [env.get(n, "").strip() for n in names]
        if not any(values):
            return None
        if missing := [n for n, v in zip(names, values) if not v]:
            raise ServiceError("Chưa đủ khóa VNPT eKYC, còn thiếu " + ", ".join(missing))
        url = env.get("KNOI_EKYC_URL", "").strip().rstrip("/") or DEFAULT_URL
        if not url.startswith("https://"):
            raise ServiceError("KNOI_EKYC_URL phải dùng https, vì dữ liệu gửi đi là giấy tờ tùy thân")
        token_id, token_key, access = values
        # Trang quản lý token có khi chép ra sẵn chữ "bearer " ở đầu.
        if access.lower().startswith("bearer "):
            access = access[7:].strip()
        return cls(token_id, token_key, access, url)

    @property
    def headers(self) -> dict[str, str]:
        return {
            "Authorization": f"Bearer {self.access_token}",
            "Token-id": self.token_id,
            "Token-key": self.token_key,
            "mac-address": "WEB-001",
        }


class VnptEkyc:
    simulated = False

    def __init__(self, keys: Keys, client=None, retries: int = 1, pause: float = 0.5) -> None:
        import httpx

        self.keys, self.retries, self.pause = keys, retries, pause
        # VNPT tự báo bận sau 60 giây.
        self.client = client or httpx.Client(timeout=65.0)

    def check(self, kind: str, front: bytes, back: bytes, face: bytes | None = None) -> DriverCheck:
        """Cả bốn API cho một tài xế. Không có ảnh chân dung thì bỏ API 3 và 6."""
        session, face_match = new_session(), None
        with ThreadPoolExecutor(max_workers=2) as pool:
            # Đọc được chữ rồi mới xét giấy tờ thật, để ảnh hỏng không tốn thêm lượt gọi.
            paper, images = self.find_paper(kind, front, back, session, pool)
            card = self.licence_card_warnings if kind == "bang_lai" else self.card_warnings
            sides = pool.map(card, images.values(), ("mat_truoc", "mat_sau"), (session, session))
            warnings = [w for side in sides for w in side] + ocr_warnings(paper)
        if face:
            found, face_match = self.face_warnings(images["front"], face, session)
            warnings += found
        return DriverCheck(kind, ocr_fields(paper, kind), list(dict.fromkeys(warnings)), False, face_match)

    def ocr(self, kind: str, front: bytes, back: bytes) -> DriverCheck:
        """Chỉ API 1."""
        with ThreadPoolExecutor(max_workers=2) as pool:
            paper, _ = self.find_paper(kind, front, back, new_session(), pool)
        return DriverCheck(kind, ocr_fields(paper, kind), ocr_warnings(paper), False)

    def card_liveness(self, photo: bytes) -> Verdict:
        """Chỉ API 2, cho một mặt giấy tờ."""
        return self.ask_card(self.upload("card", turned(photo)[0][1]), new_session())

    def face_liveness(self, photo: bytes) -> Verdict:
        """Chỉ API 3."""
        return self.ask_face(self.upload("face", turned(photo)[0][1]), new_session())

    def compare(self, front: bytes, face: bytes) -> Verdict:
        """Chỉ API 6. Ảnh giấy tờ chụp dọc mà VNPT không thấy khuôn mặt thì thử xoay."""
        session, image, first = new_session(), self.upload("face", turned(face)[0][1]), None
        for _, photo in turned(front):
            try:
                return self.ask_compare(self.upload("front", photo), image, session)
            except PhotoError as error:
                first = first or error
        raise first

    def face_warnings(self, front: str, face: bytes, session: str) -> tuple[list[str], bool | None]:
        """API 3 và 6 trong một lượt kiểm. Hỏng phần khuôn mặt thì báo người xem, không bỏ phần giấy tờ đã đọc."""
        photo = turned(face)[0][1]
        try:
            image = self.upload("face", photo)
        except (PhotoError, ServiceError):
            return ["chua_xet_duoc_khuon_mat", "chua_so_duoc_khuon_mat"], None
        try:
            found = self.ask_face(image, session).warnings
        except (PhotoError, ServiceError):
            found = ["chua_xet_duoc_khuon_mat"]
        try:
            verdict = self.ask_compare(front, image, session)
        except (PhotoError, ServiceError):
            return found + ["chua_so_duoc_khuon_mat"], None
        return found + verdict.warnings, verdict.result["msg"] == "MATCH"

    def find_paper(self, kind: str, front: bytes, back: bytes, session: str, pool) -> tuple[dict, dict[str, str]]:
        """Đọc giấy tờ, thử lại khi VNPT từ chối ảnh. Trả về kết quả OCR và mã hai ảnh đã dùng.

        1. Gọi đúng tài liệu. Ảnh chụp dọc thì thử thêm hai hướng xoay, vì thẻ thường nằm ngang trong ảnh.
        2. Riêng bằng lái: thử mã 4 (mã VNPT trả về cho bằng lái), rồi để VNPT tự nhận loại.
        """
        fronts, backs = turned(front), turned(back)
        sent: dict[int, dict[str, str]] = {}

        def images(turn: int) -> dict[str, str]:
            if turn not in sent:
                pair = (fronts[min(turn, len(fronts) - 1)][1], backs[min(turn, len(backs) - 1)][1])
                sent[turn] = dict(zip(("front", "back"), pool.map(self.upload, ("front", "back"), pair)))
            return sent[turn]

        names = max(fronts, backs, key=len)
        tries = [(name, turn, KINDS[kind]) for turn, (name, _) in enumerate(names)]
        if kind == "bang_lai":
            # Ảnh dọc thì hướng hay gặp nhất là thẻ xoay phải, tức là cần xoay trái (vị trí 1).
            best = min(1, len(names) - 1)
            tries += [("type 4", best, LICENCE_TYPE), ("VNPT tự nhận loại", best, AUTO)]
        first, seen = None, []
        for name, turn, type_id in tries:
            used = images(turn)
            try:
                paper = self.read(type_id, used["front"], used["back"], session)
            except PhotoError as error:
                first = first or error
                seen.append(f"{name}: {error.brief}")
                continue
            except ServiceError as error:
                if first is None:
                    raise  # lỗi khóa hoặc hệ thống ngay lần đầu thì thử tiếp cũng vô ích
                seen.append(f"{name}: {error}")
                continue
            # Không gửi đúng mã 6 thì giấy tờ khác cũng đọc được, nên phải chắc đây là bằng lái.
            if type_id != KINDS[kind] and kind == "bang_lai" and str(paper.get("type_id")) != str(LICENCE_TYPE):
                seen.append(f"{name}: VNPT nhận ra loại {paper.get('type_id')} ({paper.get('card_type')}), không phải bằng lái")
                continue
            return paper, used
        if kind == "bang_lai" and first.brief.startswith(WRONG_KIND):
            call_log.say("KẾT LUẬN  VNPT không nhận bằng lái này ở bước phân loại giấy tờ, chưa tới bước đọc hạng")
            raise LicenceNotRead(seen)
        raise PhotoError(f"{first} Đã thử: " + " | ".join(seen), first.brief) if len(seen) > 1 else first

    def try_licence(self, front: bytes, back: bytes) -> dict:
        """Gửi một bằng lái theo từng cách, để biết cách nào VNPT đọc được. Đọc được thì dừng. Mỗi cách tốn một lượt OCR.

        Chỉ trả loại giấy, hạng và ngày hết hạn, không trả tên hay số, để chụp kết quả gửi VNPT được.
        """
        session, started, ways = new_session(), time.monotonic(), []
        sides = {"front": turned(front)[0][1], "back": turned(back)[0][1]}
        sides |= {f"{k}_180": upside_down(v) for k, v in sides.items()}
        sent: dict[str, str] = {}
        call_log.say(f"THỬ BẰNG LÁI  {len(LICENCE_WAYS)} cách")
        for number, (name, type_id, pair, path) in enumerate(LICENCE_WAYS, 1):
            if time.monotonic() - started > TRY_SECONDS:
                call_log.say("HẾT GIỜ  dừng, chưa thử các cách còn lại")
                break
            call_log.say(f"CÁCH {number}  {name}")
            for side in pair:
                if side not in sent:
                    sent[side] = self.upload(side.split("_")[0], sides[side])
            row = {"name": name, "ok": False, "code": SUCCESS, "detail": "", "card_type": "", "rank": "", "expiry": ""}
            try:
                paper = self.read(type_id, sent[pair[0]], sent[pair[1]], session, path)
            except PhotoError as error:
                code, _, detail = error.brief.partition(" ")
                ways.append(row | {"code": code, "detail": detail})
                continue
            except ServiceError as error:
                ways.append(row | {"code": "", "detail": str(error)})
                continue
            licence = type_id == KINDS["bang_lai"] or str(paper.get("type_id")) == str(LICENCE_TYPE)
            ways.append(
                row
                | {
                    "ok": licence,
                    "detail": "" if licence else "VNPT đọc được nhưng nhận ra giấy tờ khác, không phải bằng lái",
                    "card_type": str(paper.get("card_type") or ""),
                    "rank": str(paper.get("rank") or ""),
                    "expiry": str(paper.get("valid_date") or ""),
                }
            )
            if licence:
                break
        call_log.say("KẾT LUẬN  " + licence_verdict(ways))
        return {"ways": ways, "verdict": licence_verdict(ways)}

    def upload(self, name: str, photo: bytes) -> str:
        """Trả về mã ảnh để dùng cho các API khác. Mã dùng được 7 ngày."""
        suffix, mime = ("png", "image/png") if photo.startswith(b"\x89PNG") else ("jpg", "image/jpeg")
        # Tài liệu ghi Content-Type là application/json, nhưng thân là multipart nên để httpx tự đặt.
        answer = self._call(
            "/file-service/v1/addFile",
            files={"file": (f"{name}.{suffix}", photo, mime)},
            data={"title": name, "description": "K-Noi"},
        )
        if not isinstance(answer.get("hash"), str) or not answer["hash"]:
            raise ServiceError("VNPT eKYC nhận ảnh nhưng không trả mã ảnh")
        return answer["hash"]

    def ask_card(self, image: str, session: str) -> Verdict:
        """API 2. Dấu cho thấy ảnh không chụp từ giấy tờ thật."""
        body = {"img": image, "client_session": session, "token": uuid.uuid4().hex, "crop_param": "0,0"}
        answer = self._call("/ai/v1/web/card/liveness", json=body)
        if answer.get("liveness") not in ("success", "failure"):
            raise ServiceError("VNPT eKYC không trả kết quả xét giấy tờ thật")
        found = ["khong_chup_truc_tiep"] if answer["liveness"] == "failure" else []
        return Verdict(answer, found + (["ban_in_mau"] if _yes(answer.get("fake_print_photo")) else []))

    def ask_face(self, image: str, session: str) -> Verdict:
        """API 3. Tài liệu chỉ ghi địa chỉ /ai/v1/face/liveness. Khóa loại web bị từ chối thì thử địa chỉ web."""
        body = {"img": image, "client_session": session, "token": uuid.uuid4().hex}
        try:
            answer = self._call("/ai/v1/face/liveness", json=body)
        except Refused as first:
            try:
                answer = self._call("/ai/v1/web/face/liveness", json=body)
            except ServiceError as second:
                raise ServiceError(f"{first} | {second}") from second
        if answer.get("liveness") not in ("success", "failure"):
            raise ServiceError("VNPT eKYC không trả kết quả xét khuôn mặt thật")
        found = ["khuon_mat_khong_that"] if answer["liveness"] == "failure" else []
        if str(answer.get("is_eye_open")).lower() == "no":
            found.append("nham_mat")
        if _yes(answer.get("blur_face")):
            found.append("chan_dung_mo")
        if _yes(answer.get("background_warning")):
            found.append("nen_anh_loa")
        return Verdict(answer, found + _many_faces(answer))

    def ask_compare(self, front: str, face: str, session: str) -> Verdict:
        """API 6. So ảnh chân dung với ảnh trên mặt trước giấy tờ."""
        body = {"img_front": front, "img_face": face, "client_session": session, "token": uuid.uuid4().hex}
        answer = self._call("/ai/v1/web/face/compare", json=body)
        if answer.get("msg") not in ("MATCH", "NOMATCH"):
            raise ServiceError("VNPT eKYC không trả kết quả so khuôn mặt")
        found = ["khuon_mat_khong_khop"] if answer["msg"] == "NOMATCH" else []
        if _yes(answer.get("match_warning")):
            found.append("khuon_mat_sat_nguong")
        return Verdict(answer, found + _many_faces(answer))

    def card_warnings(self, image: str, side: str, session: str) -> list[str]:
        return [f"{code}_{side}" for code in self.ask_card(image, session).warnings]

    def licence_card_warnings(self, image: str, side: str, session: str) -> list[str]:
        """Tài liệu không nói API 2 có nhận bằng lái không. Bị từ chối thì báo người xem, không dừng cả lượt."""
        try:
            return self.card_warnings(image, side, session)
        except PhotoError:
            return [f"chua_xet_duoc_{side}"]

    def read(self, type_id: int | None, front: str, back: str, session: str, path: str = OCR_WEB) -> dict:
        """API 1. Đọc chữ trên hai mặt giấy tờ."""
        body = {
            "img_front": front,
            "img_back": back,
            "client_session": session,
            "token": uuid.uuid4().hex,
            "step_id": 0,
            "crop_param": "0,0",
            "validate_postcode": False,
        }
        if type_id is not None:
            body["type"] = type_id
        return self._call(path, json=body)

    def _call(self, path: str, **kwargs) -> dict:
        call_log.request(path, kwargs)
        started = time.monotonic()
        try:
            response = post(
                self.client, self.keys.url + path, self.retries, self.pause, headers=self.keys.headers, **kwargs
            )
        except ServiceError as error:
            call_log.say(f"TRẢ   {path}  {error}")
            raise
        try:
            body = response.json()
        except ValueError:
            body = None
        call_log.answer(path, response.status_code, body if isinstance(body, dict) else None, time.monotonic() - started)
        if not isinstance(body, dict):
            raise ServiceError(f"VNPT eKYC không trả về JSON, mã {response.status_code}")
        code = str(body.get("message") or "")
        errors = body.get("errors") or body.get("error") or body.get("status") or ""
        detail = "; ".join(map(str, errors)) if isinstance(errors, list) else str(errors)
        if code in PHOTO_ERRORS:
            text = PHOTO_ERRORS[code]
            if "/face/" in path and code == "IDG-00010003":
                text = "Không thấy rõ khuôn mặt trong ảnh"
            again = "" if code == "IDG-00010445" else " Cần chụp và gửi lại ảnh."
            raise PhotoError(f"{text}.{again} (VNPT, bước {STEPS[path]}: {code} {detail})", f"{code} {detail}")
        if response.status_code >= 400 or code not in ("", SUCCESS):
            hint = ". Kiểm lại ba khóa KNOI_EKYC_* và hạn gói cước" if response.status_code in (401, 404) else ""
            kind = Refused if response.status_code in (401, 403, 404) else ServiceError
            raise kind(f"VNPT eKYC báo lỗi ở bước {STEPS[path]}, {response.status_code} {code}: {detail}{hint}")
        if not isinstance(body.get("object"), dict):
            raise ServiceError("VNPT eKYC trả kết quả thiếu phần object")
        return body["object"]


def licence_verdict(ways: list[dict]) -> str:
    """Đọc bảng kết quả giúp người thử: lỗi ở ảnh, ở cách gọi, hay ở khóa."""
    good = [w["name"] for w in ways if w["ok"]]
    codes = {w["code"] for w in ways if not w["ok"]}
    if good:
        return f"Đọc được bằng lái. Cách dùng được: {'; '.join(good)}."
    if "IDG-00010448" in codes or "IDG-00010449" in codes:
        return "VNPT không nhận ra một mặt của giấy tờ. Xem lại có gửi nhầm mặt trước với mặt sau không, rồi chụp lại cho đủ bốn góc."
    if "IDG-00010003" in codes:
        return "Ảnh chưa đạt: mờ, lóa, bị che, hoặc hai mặt không cùng một giấy tờ. Chụp lại rồi thử tiếp."
    if WRONG_KIND in codes:
        return (
            "VNPT nhìn thấy giấy tờ nhưng không nhận là bằng lái ở cách nào. Thử thêm một bằng lái khác: cũng bị như vậy thì khóa này "
            "nhiều khả năng chưa mở phần bằng lái, gửi bảng này cho VNPT. Bằng kia đọc được thì do mẫu bằng hoặc ảnh."
        )
    return "Chưa gọi được phần đọc chữ của VNPT. Xem chi tiết ở từng dòng."


def new_session() -> str:
    """Theo cú pháp của tài liệu: nền tảng_máy_hệ điều hành_Device_phiên bản_mã thiết bị_thời điểm."""
    return f"WEB_KNOI_SERVER_Device_1.0.0_{uuid.uuid4()}_{int(time.time())}"


def turned(photo: bytes) -> list[tuple[str, bytes]]:
    """Ảnh gốc và, nếu ảnh chụp dọc, hai bản xoay ngang. Xoay theo thông tin hướng trong ảnh trước."""
    try:
        image = Image.open(io.BytesIO(photo))
        image.load()
    except (OSError, ValueError, SyntaxError, Image.DecompressionBombError) as error:
        raise RuleError("Không mở được ảnh, tệp có thể bị hỏng. Cần chụp và gửi lại ảnh.") from error

    def save(picture: Image.Image) -> bytes:
        out = io.BytesIO()
        picture.convert("RGB").save(out, "JPEG", quality=95)
        return out.getvalue()

    upright = ImageOps.exif_transpose(image)
    first = photo if image.getexif().get(0x0112, 1) == 1 else save(upright)
    ways = [("giữ nguyên hướng", first)]
    if upright.height > upright.width:
        ways += [
            ("xoay trái 90 độ", save(upright.transpose(Image.Transpose.ROTATE_90))),
            ("xoay phải 90 độ", save(upright.transpose(Image.Transpose.ROTATE_270))),
        ]
    return ways


def upside_down(photo: bytes) -> bytes:
    out = io.BytesIO()
    Image.open(io.BytesIO(photo)).convert("RGB").transpose(Image.Transpose.ROTATE_180).save(out, "JPEG", quality=95)
    return out.getvalue()


def _yes(value: Any) -> bool:
    """VNPT trả cờ dưới nhiều dạng: true, "true", "yes", "1", "Fake"; và "fail", "no", "0", "Real"."""
    return str(value).strip().lower() in ("true", "yes", "1", "fake")


def _many_faces(answer: dict) -> list[str]:
    details = _dict(answer.get("multiple_faces_details"))
    return ["nhieu_khuon_mat"] if any(map(_yes, (answer.get("multiple_faces"), *details.values()))) else []


def _dict(value: Any) -> dict:
    return value if isinstance(value, dict) else {}


def _codes(value: Any) -> list[str]:
    return [str(v) for v in value] if isinstance(value, list) else [value] if isinstance(value, str) and value else []


def _confidence(paper: dict, key: str | None) -> float | None:
    value = paper.get(key) if key else None
    if value is None and key == "id_prob":
        # CCCD không có id_prob mà có độ chắc từng chữ số, viết thành chuỗi. Lấy chữ số kém chắc nhất.
        try:
            value = min(json.loads(paper["id_probs"]) if isinstance(paper["id_probs"], str) else paper["id_probs"])
        except (KeyError, ValueError, TypeError):
            return None
    try:
        return float(value)
    except (TypeError, ValueError):
        return None


def ocr_fields(paper: dict, kind: str) -> list[DocumentField]:
    """Trường trống hoặc VNPT ghi "-" thì độ chắc là 0, để người xem lại."""
    rows = []
    for name, key, prob in FIELDS:
        if name == "hang" and kind != "bang_lai":
            continue
        value = str(paper.get(key) or "").strip().strip("-").strip()
        rows.append(DocumentField(name, value, _confidence(paper, prob) if value else 0.0))
    return rows


def ocr_warnings(paper: dict) -> list[str]:
    tampering = _dict(paper.get("tampering"))
    found = _codes(paper.get("general_warning")) + _codes(paper.get("warning")) + _codes(tampering.get("warning"))
    found += [code for key, code in FLAGS.items() if _yes(paper.get(key))]
    if str(tampering.get("is_legal")).lower() == "no" and not _codes(tampering.get("warning")):
        found.append("id_ko_hop_le")
    # VNPT chỉ tự cảnh báo khi lệch nhiều, và khuyên xem lại cả khi lệch một mục.
    if "no" in _dict(paper.get("match_front_back")).values():
        found.append("mat_truoc_mat_sau_khong_khop")
    for side in ("checking_result_front", "checking_result_back"):
        if _yes(_dict(paper.get(side)).get("check_photocopied_result")):
            found.append("ban_photo")
    return [code for code in dict.fromkeys(found) if code not in IGNORED]


def describe(code: str) -> str:
    return WARNINGS.get(code, f"VNPT cảnh báo: {code}")


def is_photo(content: bytes) -> bool:
    return content.startswith((b"\xff\xd8\xff", b"\x89PNG\r\n\x1a\n"))


_connect = lru_cache(maxsize=1)(VnptEkyc)  # giữ một kết nối cho cả máy chủ


def ekyc_service(env: Mapping[str, str] | None = None) -> DriverChecker:
    keys = Keys.from_env(env)
    return _connect(keys) if keys else SimulatedEkyc()
