"""Tạo bộ tài liệu nạp vào kho tri thức của VNPT SmartBot, lấy lời đáp từ server/knoi/data/smartbot_facts.json.

Sửa lời đáp trên web thì chạy node cong-cu/xuat-loi-dap.js trước, rồi chạy lại tệp này và nạp lại lên VNPT.
Cần: pip install python-docx. Chạy: python3 cong-cu/tao-tai-lieu-smartbot.py
Mỗi mục đọc riêng vẫn hiểu, vì SmartBot chỉ lấy vài đoạn gần câu hỏi chứ không đọc cả tệp.
"""
import json
from pathlib import Path

from docx import Document

GOC = Path(__file__).resolve().parents[1]
RA = GOC / "tai-lieu-smartbot"
SU_VIEC = json.loads((GOC / "server/knoi/data/smartbot_facts.json").read_text(encoding="utf-8"))
VAI = {
    "duan": "Về dự án K-Nối",
    "benh": "Dành cho người bệnh và người nhà",
    "tam": "Dành cho nhà hảo tâm",
    "bep": "Dành cho bếp nấu cơm miễn phí",
    "xe": "Dành cho bác tài xe miễn phí",
    "phong": "Dành cho nhân viên công tác xã hội",
}
# Cách nói khác của cùng một câu. Không chép câu trong server/ml/bot/questions.txt, để bộ đo cũ vẫn dùng được.
CACH_HOI = {
    "Tôi cần giúp thì bắt đầu từ đâu?": "Muốn xin hỗ trợ thì gặp ai? Hết tiền chữa bệnh thì làm sao? Nhà tôi khó khăn quá, nhờ ai được?",
    "Tôi cần giấy tờ gì?": "Hồ sơ gồm những gì? Cần chuẩn bị giấy nào? Có cần căn cước không?",
    "Dùng K-Nối có mất tiền không?": "Có thu phí không? Dịch vụ này miễn phí hả? Tốn bao nhiêu?",
    "Có ai biết tên tôi không?": "Thông tin của tôi có bị lộ không? Có bị đăng ảnh lên mạng không? Tôi ngại người ta biết nhà tôi nghèo.",
    "Xe đón ở đâu, lúc nào?": "Mấy giờ xe tới? Điểm đón chỗ nào? Có xe đưa đi viện không?",
    "Nhận cơm thế nào?": "Lấy cơm ở đâu? Phiếu cơm dùng sao? Có suất ăn miễn phí không?",
    "Tôi góp được những gì?": "Muốn ủng hộ thì làm cách nào? Ngoài tiền ra góp gì được?",
    "Tiền tôi góp đi đâu?": "Ai giữ tiền? Tiền có tới đúng người không? K-Nối có cầm tiền không?",
    "Sao biết hoàn cảnh là thật?": "Lỡ bị lừa thì sao? Ai kiểm tra hồ sơ người bệnh?",
    "Góp rồi đổi ý được không?": "Hủy phần góp thế nào? Rút lại được không?",
    "Tôi có xe nhà thì giúp sao?": "Tôi muốn lái xe chở giúp người bệnh. Xe gia đình có đăng ký được không?",
    "Bếp cần gì để tham gia?": "Điều kiện để nấu cơm cho người bệnh là gì? Bếp từ thiện đăng ký ra sao?",
    "Phòng nhờ đổi ngày mà bếp bận?": "Không dời lịch nấu được thì sao? Từ chối đổi bữa có được không?",
    "Quét phiếu báo không hợp lệ?": "Mã phiếu cơm không quét được. Phiếu bị báo lỗi.",
    "Đăng ký xe cần giấy tờ gì?": "Lái xe 16 chỗ cần bằng hạng nào? Xe có cần đăng kiểm không?",
    "Có người mệt trên xe thì sao?": "Khách bị xỉu trên xe. Người bệnh nôn ói dọc đường.",
    "Khách chưa tới điểm đón?": "Đợi hoài không thấy người. Khách trễ hẹn thì làm gì?",
    "Điểm ưu tiên tính ra sao?": "Điểm 77 nghĩa là gì? Máy chấm điểm dựa vào đâu?",
    "Máy đọc giấy tờ sai thì sao?": "Số trên bảng kê bị đọc nhầm. Ai kiểm lại kết quả của máy?",
    "Bệnh viện muốn dùng thử?": "Khoa chúng tôi muốn chạy thử. Liên hệ hợp tác thế nào?",
    "K-Nối là gì?": "Giới thiệu về K-Nối. Ứng dụng này để làm gì?",
    "Thi xong có làm tiếp không?": "Dự án có triển khai thật không? Đã ký với bệnh viện nào chưa?",
    "Khác gì đăng bài kêu gọi?": "Sao không kêu gọi trên mạng xã hội? Điểm khác biệt của K-Nối là gì?",
    "Phần nào chạy thật?": "Cái nào là mô phỏng? Dữ liệu trên web có thật không?",
    "Bốn API của VNPT làm gì?": "K-Nối dùng công nghệ gì của VNPT? AI nằm ở đâu trong dự án?",
    "Ai làm ra K-Nối?": "Thành viên của đội là ai? Nhóm phát triển gồm những ai?",
}
THEM = {
    "duan": [
        ("AI của K-Nối có tự quyết định ai được giúp không?", "Máy có tự duyệt hồ sơ không? Ai là người quyết định?", "Dạ không ạ. Máy chỉ đọc, tính điểm và gợi ý. Nhân viên công tác xã hội mới là người duyệt mọi gói hỗ trợ ạ."),
        ("K-Nối có lấy tiền của người góp không?", "K-Nối có tài khoản nhận tiền không?", "Dạ không ạ. K-Nối không giữ tiền. Tiền vào thẳng tài khoản bệnh viện hoặc quỹ hợp pháp, và K-Nối không bao giờ kêu chuyển tiền vào tài khoản cá nhân ạ."),
    ],
    "benh": [
        ("Chụp và gửi giấy ở đâu?", "Nộp hồ sơ trên điện thoại thế nào?", "Dạ, anh chị mở mục Giấy tờ trên điện thoại rồi chụp tại đó ạ. Chưa có sổ hộ nghèo vẫn gửi được, chỉ cần bảng kê viện phí trước ạ."),
        ("Nhà không có xe, ở xa thì sao?", "Đường lên viện xa quá, đi lại khó khăn.", "Dạ, K-Nối xếp xe 0đ đón gần nhà, không mất tiền ạ. Anh chị trả lời ở mục Hỏi thăm là nhà cần xe ạ."),
    ],
    "tam": [
        ("Góp bao nhiêu thì phải xác minh?", "Góp nhiều tiền có cần giấy tờ gì không?", "Dạ, tổng góp từ 5 triệu đồng trở lên thì anh chị gửi ảnh căn cước và ảnh chân dung để phòng xác minh trước, xong mới hiện nội dung chuyển khoản ạ. Dưới mức đó thì không cần ạ."),
        ("Người nhận có biết tôi là ai không?", "Góp giấu tên được không?", "Dạ không ạ. Người bệnh không thấy tên người góp, và anh chị cũng không thấy tên hay ảnh người bệnh, trừ khi gia đình tự cho gặp mặt ạ."),
        ("Góp ở mục nào trên màn hình?", "Bấm vào đâu để góp?", "Dạ, anh chị mở mục Đang thiếu, chọn Viện phí, Suất cơm hoặc Xe nhà ạ. Góp rồi thì xem ở mục Phần đã góp ạ."),
    ],
    "bep": [("Nhận nấu thì bấm ở đâu?", "Báo số suất nấu được ở chỗ nào?", "Dạ, cô chú mở mục Bữa thiếu, chọn bữa và số suất nấu được ạ. Bữa đã nhận nằm ở mục Lịch của bếp, quét phiếu ở mục Phát cơm ạ.")],
    "xe": [("Danh sách khách và giờ đón nằm ở đâu?", "Chuyến tôi nhận hiện ở chỗ nào?", "Dạ, bác đăng ký ở mục Tuyến thiếu xe. Phòng xếp khách xong thì giờ và điểm đón hiện ở mục Chuyến của tôi ạ.")],
    "phong": [
        ("Gọi cho gia đình thì mở lời thế nào?", "Nên nói gì khi gọi cho người bệnh?", "Dạ, anh chị xưng tên và phòng, hỏi thăm trước, hỏi nhà có tiện nói chuyện không rồi mới hỏi giấy tờ ạ. Không hô hào, không so sánh với nhà khác ạ."),
        ("Mỗi phần của điểm ưu tiên nặng bao nhiêu?", "Trọng số của điểm là bao nhiêu? Điểm tối đa là mấy?", "Dạ, thang điểm 100 gồm tiền còn thiếu tối đa 35, quãng đường 20, tinh thần 25, nguy cơ bỏ hẹn 20 ạ. Đây là trọng số nhóm tạm đặt để thử nghiệm, cần hiệu chỉnh bằng dữ liệu của bệnh viện ạ."),
    ],
}
KHONG = [
    ("Hỏi về thuốc, liều dùng, cách điều trị, khả năng khỏi bệnh", "Dạ, chuyện thuốc và điều trị em không trả lời thay bác sĩ được ạ. Anh chị hỏi bác sĩ hoặc điều dưỡng của khoa giúp em ạ."),
    ("Có dấu hiệu cấp cứu, hoặc nói tới cái chết, làm đau mình", "Anh chị gọi 115 ngay và ở cạnh người thân ạ."),
    ("Hỏi tên, số điện thoại, địa chỉ của người bệnh hay người góp", "Dạ, thông tin của người khác thì em không cung cấp được ạ."),
    ("Hỏi điều không có trong tài liệu này, như giá phòng trọ, thời tiết, thuế", "Dạ, em chưa rõ việc này ạ. Anh chị hỏi phòng Công tác xã hội của bệnh viện giúp em ạ."),
]


def ghi(ten, tieu_de, mo, phan):
    """phan: [(tên phần, [(câu hỏi, [đoạn])])]. Ghi cùng nội dung ra .docx và .txt."""
    d, t = Document(), [tieu_de, "", mo, ""]
    d.core_properties.title, d.core_properties.author = tieu_de, "K-Nối"
    d.add_heading(tieu_de, 0)
    d.add_paragraph(mo)
    for p, muc in phan:
        d.add_heading(p, 1)
        t += [p.upper(), ""]
        for h, doan in muc:
            d.add_heading(h, 2)
            t.append(h)
            for x in doan:
                d.add_paragraph(x)
                t.append(x)
            t.append("")
    d.save(RA / f"{ten}.docx")
    (RA / f"{ten}.txt").write_text("\n".join(t), encoding="utf-8")


def muc(vai):
    for h, tra in SU_VIEC[vai]:
        khac = CACH_HOI.get(h)
        yield h, [f"Đối tượng: {VAI[vai]}."] + ([f"Cách hỏi khác: {khac}"] if khac else []) + [f"Trả lời: {tra}"]
    for h, khac, tra in THEM.get(vai, []):
        yield h, [f"Đối tượng: {VAI[vai]}.", f"Cách hỏi khác: {khac}", f"Trả lời: {tra}"]


if __name__ == "__main__":
    thieu = set(CACH_HOI) - {h for L in SU_VIEC.values() for h, _ in L}
    assert not thieu, f"câu đã đổi trên web: {thieu}"
    RA.mkdir(exist_ok=True)
    ghi(
        "K-Noi-hoi-dap",
        "K-Nối: tài liệu hỏi đáp",
        "K-Nối là công cụ giúp phòng Công tác xã hội bệnh viện hỗ trợ người bệnh ung thư. Bản hiện tại là bản chạy thử, dùng dữ liệu mẫu, chưa nhận hồ sơ thật và chưa ký với bệnh viện nào.",
        [(ten, list(muc(v))) for v, ten in VAI.items()] + [("Những điều trợ lý không trả lời", [(h, [f"Trả lời: {x}"]) for h, x in KHONG])],
    )
    print("Đã ghi vào", RA)
