"""Tạo 30 ảnh giấy mẫu để đo SmartReader: 15 giấy hộ nghèo, cận nghèo và 15 bảng kê viện phí.

Người, xã, bệnh viện đều bịa. Mỗi tờ in chữ "GIẤY MẪU, KHÔNG CÓ GIÁ TRỊ", con dấu chỉ ghi "MẪU".
Bố cục theo Mẫu số 03 Thông tư 07/2021/TT-BLĐTBXH và mẫu bảng kê của Bộ Y tế, rút gọn.
Chạy: python -m ml.papers.make (cần playwright và pillow). Ảnh và đáp án đã có sẵn, chỉ chạy lại khi đổi mẫu.
"""

import io
import json
import random
from pathlib import Path

from PIL import Image, ImageEnhance, ImageFilter

HERE = Path(__file__).parent
CSS = """
*{box-sizing:border-box}body{margin:0;width:1000px;padding:56px 64px;font:21px/1.5 'Liberation Serif','Times New Roman',serif;color:#111;background:#fff;position:relative}
h1{font-size:27px;text-align:center;margin:20px 0 4px}h2{font-size:21px;margin:16px 0 6px}p{margin:5px 0}.hai{display:flex;justify-content:space-between;text-align:center}
.mau{text-align:center;color:#a33;font:700 17px Arial;letter-spacing:.04em;margin:0 0 12px}table{width:100%;border-collapse:collapse;font-size:19px;margin:8px 0}td,th{border:1.5px solid #222;padding:5px 8px;text-align:left}
.so{text-align:right}.giua{text-align:center}.ky{text-align:center;margin:26px 0 0 auto;width:400px;position:relative;padding-bottom:110px}
.dau{position:absolute;width:170px;height:170px;border:5px solid #d22;border-radius:50%;color:#d22;opacity:.62;display:grid;place-items:center;font:700 40px Arial;transform:rotate(-14deg)}
"""
HO = ["Nguyễn", "Trần", "Lê", "Phạm", "Huỳnh", "Võ", "Đặng", "Bùi", "Đỗ", "Ngô"]
DEM = ["Thị", "Văn", "Ngọc", "Minh", "Thanh", "Hữu"]
TEN = ["Lan", "Hòa", "Phúc", "Tâm", "Mai", "Sơn", "Hạnh", "Dũng", "Thảo", "Quý", "Nga", "Bình"]
XA = ["Tân Lập", "Phước Hòa", "An Bình", "Long Giang", "Bàu Sen", "Thạnh Tây"]


def ten(r):
    return f"{r.choice(HO)} {r.choice(DEM)} {r.choice(TEN)}"


def tien(n):
    return f"{n:,}".replace(",", ".")


def dau_o(r, i):
    """Cứ ba tờ thì một tờ con dấu đè lên dòng chữ phía trên."""
    return r.randint(-210, -150) if i % 3 == 1 else r.randint(-70, 20)


def giay_ho(r, i):
    chu, benh, xa = ten(r), ten(r), r.choice(XA)
    can, nam = r.random() < 0.6, 2026 if i % 5 == 4 else 2027
    o = lambda co: '<td class="giua"><b>X</b></td>' if co else "<td></td>"
    loai = "Hộ cận nghèo" if can else "Hộ nghèo"
    nguoi = [(chu, "Chủ hộ"), (benh, r.choice(["Con", "Cháu"])), (ten(r), "Con")]
    bang = "".join(f'<tr><td class="giua">{k}</td><td>{t}</td><td class="giua">Kinh</td><td>{q}</td><td class="giua">{r.randint(1950, 2018)}</td></tr>' for k, (t, q) in enumerate(nguoi, 1))
    dau = f'<div class="hai"><div><b>UBND XÃ {xa.upper()}</b><br>Số: {r.randint(10, 400)}/GCN-HN.HCN</div><div><b>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</b><br>Độc lập - Tự do - Hạnh phúc</div></div>'
    than = f'<p>Hộ gia đình ông/bà: <b>{chu}</b> &emsp; Dân tộc: Kinh</p><p>Nơi thường trú: ấp {r.randint(1, 8)}, xã {xa}</p><h2>I. Danh sách thành viên trong hộ gia đình</h2><table><tr><th>STT</th><th>Họ và tên</th><th>Dân tộc</th><th>Quan hệ với chủ hộ</th><th>Năm sinh</th></tr>{bang}</table>'
    if i % 3 == 2:  # kiểu giấy xác nhận của xã: câu nói thẳng, ghi ngày hết hạn
        tieu = f"GIẤY XÁC NHẬN {loai.upper()}"
        cuoi = f"<p>Ủy ban nhân dân xã {xa} xác nhận hộ gia đình trên thuộc diện <b>{loai.lower()}</b> năm {nam}.</p><p>Giấy này có giá trị đến hết ngày 31/12/{nam}.</p>"
    else:  # mẫu 03: tiêu đề ghi cả hai loại, loại thật nằm ở ô đánh dấu
        tieu = "GIẤY CHỨNG NHẬN HỘ NGHÈO, HỘ CẬN NGHÈO"
        cuoi = f'<h2>II. Kết quả phân loại hộ gia đình</h2><table><tr><th colspan="2" class="giua">NĂM {nam}</th></tr><tr><td>Hộ nghèo</td>{o(not can)}</tr><tr><td>Hộ cận nghèo</td>{o(can)}</tr></table>'
    html = f'<p class="mau">GIẤY MẪU, KHÔNG CÓ GIÁ TRỊ</p>{dau}<h1>{tieu}</h1>{than}{cuoi}<div class="ky">{xa}, ngày {r.randint(5, 28):02d} tháng 12 năm {nam - 1}<br><b>CHỦ TỊCH</b><div class="dau" style="left:{r.randint(-60, 60)}px;top:{dau_o(r, i)}px">MẪU</div></div>'
    return html, {"kind": "giay_ho", "name": benh, "on": "2027-01-04", "fields": {"ho_ten": chu, "loai_ho": loai, "hieu_luc_den": f"31/12/{nam}"}, "checks": {"ten": True, "con_han": nam >= 2027}}


MUC = [("Ngày giường điều trị nội trú", "ngày", 250_000, 420_000), ("Xét nghiệm máu, sinh hóa", "lần", 90_000, 600_000), ("Chụp cắt lớp vi tính", "lần", 900_000, 1_700_000), ("Thuốc hóa trị trong danh mục", "lọ", 700_000, 2_400_000), ("Dịch truyền", "chai", 15_000, 60_000), ("Vật tư y tế", "bộ", 80_000, 500_000)]
NGOAI = [("Thuốc ngoài danh mục BHYT", "lọ", 900_000, 3_500_000), ("Dịch vụ theo yêu cầu", "ngày", 200_000, 800_000)]


def bang_ke(r, i, co=None):
    benh, dong, T, B, C, K = (co or {}).get("benh") or ten(r), [], 0, 0, 0, 0
    for (t, dv, a, b), trong in [(m, 1) for m in r.sample(MUC, r.randint(4, 6))] + [(m, 0) for m in r.sample(NGOAI, r.randint(1, 2))]:
        sl, gia = r.randint(1, 5), round(r.randint(a, b), -3)
        tt = sl * gia
        cung = round(tt * 0.2) if trong else 0
        dong.append((t, dv, sl, gia, tt, tt - cung if trong else 0, cung, 0 if trong else tt))
    if co:
        dong = co["dong"]
    T, B, C, K = (sum(d[k] for d in dong) for k in (4, 5, 6, 7))
    sai = not co and i % 5 == 3  # cố tình in sai tổng để thử phép cộng lại
    in_T = T + 1_000_000 if sai else T
    hang = "".join(f'<tr><td class="giua">{k}</td><td>{d[0]}</td><td class="giua">{d[1]}</td><td class="giua">{d[2]}</td>' + "".join(f'<td class="so">{tien(x)}</td>' for x in d[3:]) + "</tr>" for k, d in enumerate(dong, 1))
    html = f"""<p class="mau">GIẤY MẪU, KHÔNG CÓ GIÁ TRỊ</p><div class="hai"><div><b>BỆNH VIỆN MẪU</b><br>Khoa Nội</div><div>Mã người bệnh: {r.randint(10**7, 10**8)}<br>Số bảng kê: {r.randint(1000, 9999)}</div></div>
<h1>BẢNG KÊ CHI PHÍ KHÁM BỆNH, CHỮA BỆNH</h1><p class="giua">Điều trị nội trú</p><p>Họ tên người bệnh: <b>{benh}</b> &emsp; Năm sinh: {(co or {}).get("nam", r.randint(1950, 2018))}</p>
<table style="font-size:16.5px"><tr><th>STT</th><th>Nội dung</th><th>ĐVT</th><th>SL</th><th>Đơn giá</th><th>Thành tiền</th><th>Quỹ BHYT</th><th>Cùng chi trả</th><th>Tự trả</th></tr>{hang}<tr><td colspan="5"><b>Tổng cộng</b></td><td class="so"><b>{tien(in_T)}</b></td><td class="so"><b>{tien(B)}</b></td><td class="so"><b>{tien(C)}</b></td><td class="so"><b>{tien(K)}</b></td></tr></table>
<p>Tổng chi phí cả đợt điều trị: <b>{tien(in_T)}</b> đồng</p><p>Trong đó, số tiền do:</p><p>- Quỹ BHYT thanh toán: {tien(B)} đồng</p><p>- Người bệnh trả: {tien(C + K)} đồng, trong đó:</p><p>&emsp;+ Cùng trả trong phạm vi BHYT: {tien(C)} đồng</p><p>&emsp;+ Các khoản phải trả khác: {tien(K)} đồng</p><p>- Nguồn khác: 0 đồng</p>
<div class="ky">Ngày {r.randint(2, 28):02d} tháng 12 năm 2026<br><b>KẾ TOÁN VIỆN PHÍ</b><div class="dau" style="left:{r.randint(-60, 60)}px;top:{dau_o(r, i)}px">MẪU</div></div>"""
    return html, {"kind": "bang_ke", "name": benh, "on": "2027-01-04", "fields": {"tong": in_T, "bhyt": B, "nguoi_benh": C + K, "cung_tra": C, "tu_tra": K}, "checks": {"ten": True, "cong_tong": not sai, "cong_dong": not sai, "cong_benh": True}}


def lam_cu(im, r, i):
    """Giả ảnh chụp: nền bàn, nghiêng, mờ, thiếu sáng. Cứ 5 ảnh thì 1 ảnh để nguyên, 1 ảnh khó."""
    kieu = ["ro", "nghieng", "mo", "toi", "kho"][i % 5]
    nen = Image.new("RGB", (im.width + 160, im.height + 160), (118, 96, 78))
    nen.paste(im, (80, 80))
    goc = {"ro": 0, "nghieng": r.choice([-8, -6, 5, 7]), "mo": 1, "toi": -2, "kho": r.choice([-4, 4])}[kieu]
    nen = nen.rotate(goc, Image.BICUBIC, expand=True, fillcolor=(118, 96, 78))
    if kieu in ("mo", "kho"):
        nen = nen.filter(ImageFilter.GaussianBlur(1.5 if kieu == "mo" else 1.3))
    if kieu in ("toi", "kho"):
        bong = Image.linear_gradient("L").resize(nen.size).point(lambda v: 120 + v * 135 // 255)
        nen = Image.composite(nen, Image.new("RGB", nen.size, (28, 24, 20)), bong)
        nen = ImageEnhance.Contrast(nen).enhance(0.85)
    ra = io.BytesIO()
    nen.save(ra, "JPEG", quality=55 if kieu == "kho" else 78)
    return ra.getvalue(), kieu


# Hai tờ của An Tâm, khớp với hồ sơ mẫu trên web: 21,4 triệu, BHYT 11,8, cùng chi trả 2,6. Để in ra rồi chụp khi trình bày.
AN_TAM = {"benh": "Nguyễn An Tâm", "nam": 2016, "dong": [("Ngày giường điều trị nội trú", "ngày", 4, 350_000, 1_400_000, 1_120_000, 280_000, 0), ("Xét nghiệm máu, sinh hóa", "lần", 4, 500_000, 2_000_000, 1_600_000, 400_000, 0), ("Chụp cộng hưởng từ", "lần", 1, 2_200_000, 2_200_000, 1_760_000, 440_000, 0), ("Thuốc hóa trị trong danh mục", "lọ", 4, 1_850_000, 7_400_000, 5_920_000, 1_480_000, 0), ("Thuốc nâng bạch cầu", "ống", 2, 700_000, 1_400_000, 1_400_000, 0, 0), ("Thuốc ngoài danh mục BHYT", "lọ", 2, 3_100_000, 6_200_000, 0, 0, 6_200_000), ("Vật tư ngoài danh mục", "bộ", 1, 800_000, 800_000, 0, 0, 800_000)]}


def main():
    from playwright.sync_api import sync_playwright

    truth = []
    with sync_playwright() as p:
        b = p.chromium.launch()
        page = b.new_page(viewport={"width": 1000, "height": 1300}, device_scale_factor=1.5)
        for i in range(30):
            r = random.Random(9000 + i)
            html, dap = (giay_ho if i < 15 else bang_ke)(r, i % 15)
            page.set_content(f"<style>{CSS}</style>{html}")
            anh, kieu = lam_cu(Image.open(io.BytesIO(page.screenshot(full_page=True))).convert("RGB"), r, i)
            ten_tep = f"{dap['kind']}-{i % 15 + 1:02d}.jpg"
            (HERE / "images" / ten_tep).write_bytes(anh)
            truth.append({"file": ten_tep, "look": kieu, **dap})
        r = random.Random(1)
        ke, _ = bang_ke(r, 0, AN_TAM)
        ho = giay_ho_an_tam()
        page.set_content(f"<style>{CSS} section{{page-break-after:always}} body{{width:auto}}</style><section>{ho}</section><section>{ke}</section>")
        page.pdf(path=str(HERE / "giay-mau-An-Tam.pdf"), format="A4", print_background=True, scale=0.72)
        for ten_tep, h in (("an-tam-giay-ho.jpg", ho), ("an-tam-bang-ke.jpg", ke)):
            page.set_content(f"<style>{CSS}</style>{h}")
            page.screenshot(path=str(HERE / ten_tep), full_page=True, type="jpeg", quality=80)
        b.close()
    (HERE / "truth.json").write_text(json.dumps(truth, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")


def giay_ho_an_tam():
    return """<p class="mau">GIẤY MẪU, KHÔNG CÓ GIÁ TRỊ</p><div class="hai"><div><b>UBND XÃ MẪU</b><br>Số: 142/GCN-HN.HCN</div><div><b>CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM</b><br>Độc lập - Tự do - Hạnh phúc</div></div>
<h1>GIẤY CHỨNG NHẬN HỘ NGHÈO, HỘ CẬN NGHÈO</h1><p>Hộ gia đình ông/bà: <b>Lê Thị Mẫu</b> &emsp; Dân tộc: Kinh</p><p>Nơi thường trú: ấp 3, xã Mẫu</p><h2>I. Danh sách thành viên trong hộ gia đình</h2>
<table><tr><th>STT</th><th>Họ và tên</th><th>Dân tộc</th><th>Quan hệ với chủ hộ</th><th>Năm sinh</th></tr><tr><td class="giua">1</td><td>Lê Thị Mẫu</td><td class="giua">Kinh</td><td>Chủ hộ</td><td class="giua">1956</td></tr><tr><td class="giua">2</td><td>Nguyễn Thị Mẫu</td><td class="giua">Kinh</td><td>Con</td><td class="giua">1988</td></tr><tr><td class="giua">3</td><td>Nguyễn An Tâm</td><td class="giua">Kinh</td><td>Cháu</td><td class="giua">2016</td></tr></table>
<h2>II. Kết quả phân loại hộ gia đình</h2><table><tr><th colspan="2" class="giua">NĂM 2027</th></tr><tr><td>Hộ nghèo</td><td></td></tr><tr><td>Hộ cận nghèo</td><td class="giua"><b>X</b></td></tr></table><p>Giấy này có giá trị đến hết ngày 31/12/2027.</p>
<div class="ky">Xã Mẫu, ngày 20 tháng 12 năm 2026<br><b>CHỦ TỊCH</b><div class="dau" style="left:-20px;top:-40px">MẪU</div></div>"""


if __name__ == "__main__":
    main()
