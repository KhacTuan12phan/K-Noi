# K-Nối

Trợ lý AI cho phòng Công tác xã hội bệnh viện: phát hiện sớm người bệnh ung thư có nguy cơ bỏ điều trị và kết nối họ với đúng nguồn hỗ trợ.

Đây là prototype bấm được, dự thi VNPT AI Hackathon 2026, Track 1 The Dreamer, đề số 2 (khám chữa bệnh, vận hành bệnh viện, trải nghiệm người bệnh).

**Xem bản chạy thật:** https://k-noi.vercel.app

**Video demo (3 phút 47 giây):** https://www.youtube.com/watch?v=XqEjeYBoSgc

[![Xem video demo K-Nối trên YouTube](https://img.youtube.com/vi/XqEjeYBoSgc/maxresdefault.jpg)](https://www.youtube.com/watch?v=XqEjeYBoSgc)

Giọng đọc trong video là giọng máy, dùng dữ liệu VAIS-1000 (CC BY 4.0).

> Mọi người bệnh, bếp, xe và số tiền trong prototype là dữ liệu mẫu. Không nhập thông tin người bệnh thật.

## Chạy trên máy

Dự án là một trang tĩnh, không cần cài đặt hay build.

```bash
python3 -m http.server 8000
```

Sau đó mở http://localhost:8000. Mở thẳng `index.html` bằng trình duyệt cũng được.

## Kịch bản demo 7 bước

Bấm **Chạy bước này** ở thanh dưới cùng để đi hết vòng của một người bệnh mẫu.

| Bước | Màn hình | Điều xảy ra |
|---|---|---|
| 1 | Người bệnh | Trả lời bốn câu hỏi ngắn, nguy cơ tăng từ 38 lên 77 |
| 2 | Ca cần giúp | Đọc hai giấy tờ, chỉ ra một trường cần người đối chiếu |
| 3 | Ca cần giúp | Rà quyền lợi BHYT, duyệt gói viện phí, cơm, xe, tinh thần |
| 4 | Bếp 0đ | Dàn lại lịch nấu, suất thiếu giảm từ 2.140 còn 503 |
| 5 | Chuyến xe 0đ | Ghép 18/26 người vào hai xe theo tuyến và ngày hẹn |
| 6 | Nhà hảo tâm | Góp phần viện phí còn thiếu, không thấy tên và ảnh người bệnh |
| 7 | Viện phí | Đối soát, xuất biên lai, so sánh hai cách ghép tiền |

## Phần chạy thật và phần mô phỏng

| Chạy thật trong trang | Đang mô phỏng, chờ gắn API |
|---|---|
| Chấm nguy cơ và xếp thứ tự ca | Chép lời tin thoại (VNPT SmartVoice) |
| Chia quỹ, so sánh hai cách ghép tiền | Hiểu câu trả lời tự do (VNPT SmartBot) |
| Dàn lịch bếp | Đọc ảnh giấy tờ (VNPT SmartReader) |
| Ghép chuyến xe | Xác thực tài xế (VNPT eKYC) |
| Đối soát và số liệu báo cáo | Tra điều khoản BHYT, viết nháp báo cáo (LLM) |

## Cách tính

**Nguy cơ bỏ điều trị**, thang 0 đến 100, cộng từ bốn yếu tố:

| Yếu tố | Tối đa | Cách tính |
|---|---|---|
| Tiền còn thiếu | 35 | So với thu nhập ba tháng của gia đình |
| Quãng đường | 20 | Theo số km tới viện và cách đi lại |
| Tinh thần | 25 | Mức nặng lòng người bệnh tự chấm, 0 đến 10 |
| Nguy cơ bỏ hẹn | 20 | Số lần trễ hẹn và ý định dừng điều trị |

Các trọng số là giả định ban đầu, cần hiệu chỉnh bằng dữ liệu của bệnh viện.

- **Dàn lịch bếp:** tìm kiếm tham lam. Mỗi vòng chọn một ca nấu và chuyển sang bữa làm giảm số suất thiếu nhiều nhất. Tổng số suất không đổi, bếp có quyền từ chối.
- **Ghép chuyến xe:** xếp người theo nguy cơ giảm dần, với ràng buộc cùng tuyến, cùng ngày hẹn, đủ ghế và đủ ghế ngả.
- **Chia tiền:** rà quyền lợi BHYT trước, quỹ bệnh viện sau, nhà hảo tâm cuối cùng.

## Nguyên tắc

- AI chỉ đề xuất, nhân viên công tác xã hội duyệt mọi gói hỗ trợ.
- Trường nào AI đọc dưới 85% độ chắc thì người phải đối chiếu bản gốc.
- K-Nối không giữ tiền. Tiền vào thẳng tài khoản bệnh viện hoặc quỹ hợp pháp.
- Nhà hảo tâm chỉ thấy hoàn cảnh ẩn danh khi người bệnh đồng ý.
- K-Nối không chẩn đoán và không kê thuốc.

## Cấu trúc mã nguồn

HTML, CSS và JavaScript thuần, không dùng framework. Thư viện ngoài duy nhất là phông chữ Be Vietnam Pro từ Google Fonts.

```
index.html                   Khung trang, thanh điều hướng, logo và hình SVG
css/style.css                Màu, chữ, bố cục, nền sáng và nền tối
js/tien-ich.js               Hàm dùng chung: định dạng tiền, ngày giờ, biểu tượng
js/du-lieu-mau.js            Dữ liệu mẫu: ca bệnh, bếp, xe, tuyến đường
js/loi-tinh-toan.js          Chấm nguy cơ, dàn lịch bếp, ghép xe, so sánh cách ghép tiền
js/man-hinh-nhan-vien.js     Ca cần giúp, Bếp 0đ, Chuyến xe 0đ, Viện phí, Báo cáo
js/man-hinh-nguoi-benh.js    Hỏi thăm, phiếu cơm và xe, quyền riêng tư
js/man-hinh-doi-tac.js       Nhà hảo tâm, bếp và tài xế
js/man-hinh-ai.js            Bên trong AI, dành cho giám khảo
js/kich-ban-demo.js          Kịch bản demo 7 bước
js/ung-dung.js               Vẽ màn hình, xử lý thao tác, khởi động
```

Các tệp trong `js/` dùng chung biến toàn cục, nên phải nạp đúng thứ tự ghi trong `index.html`.

Dự án chưa có máy chủ, cơ sở dữ liệu và chưa gọi API thật.
