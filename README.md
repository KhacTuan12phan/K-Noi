<picture>
  <source media="(prefers-color-scheme: dark)" srcset="logo/K-Noi_logo_nen_toi.svg">
  <img src="logo/K-Noi_logo.svg" alt="K-Nối" width="320">
</picture>

# K-Nối

> Chữa bệnh đã đủ mệt rồi. Phần còn lại, mình lo cùng nhau.

Trợ lý AI cho phòng Công tác xã hội bệnh viện: phát hiện sớm người bệnh ung thư có nguy cơ bỏ điều trị và kết nối họ với đúng nguồn hỗ trợ.

Đây là prototype bấm được, dự thi VNPT AI Hackathon 2026, Track 1 The Dreamer, đề số 2 (khám chữa bệnh, vận hành bệnh viện, trải nghiệm người bệnh).

**Xem bản chạy thật:** https://knoi.io.vn

**Video demo (3 phút 47 giây):** https://www.youtube.com/watch?v=XqEjeYBoSgc

[![Xem video demo K-Nối trên YouTube](https://img.youtube.com/vi/XqEjeYBoSgc/maxresdefault.jpg)](https://www.youtube.com/watch?v=XqEjeYBoSgc)

Giọng đọc trong video là giọng máy, dùng dữ liệu VAIS-1000 (CC BY 4.0).

> Mọi người bệnh, bếp, xe và số tiền trong prototype là dữ liệu mẫu. Không nhập thông tin người bệnh thật.

## Chạy trên máy

Chỉ xem giao diện: tải về rồi mở `index.html` bằng trình duyệt.

Chạy cả máy chủ, cần Python 3.11 trở lên:

```bash
cd server
pip install -r requirements.txt
uvicorn knoi.api:app
```

Mở http://localhost:8000 để xem giao diện, http://localhost:8000/docs để thử từng API.

## Kịch bản demo 7 bước

Ở trang đầu, bấm **Đi cùng chị Hạnh qua 7 bước**, rồi bấm **Chạy bước này** ở thanh dưới cùng để đi hết vòng của một người bệnh mẫu.

| Bước | Màn hình | Điều xảy ra |
|---|---|---|
| 1 | Người bệnh | Trả lời bốn câu hỏi ngắn, nguy cơ tăng từ 38 lên 77 |
| 2 | Người cần giúp | Đọc hai giấy tờ, chỉ ra một trường cần người đối chiếu |
| 3 | Người cần giúp | Rà quyền lợi BHYT, duyệt gói viện phí, cơm, xe, tinh thần |
| 4 | Bếp 0đ | Dàn lại lịch nấu, suất thiếu giảm từ 2.140 còn 503 |
| 5 | Chuyến xe 0đ | Ghép 18/26 người vào hai xe theo tuyến và ngày hẹn |
| 6 | Nhà hảo tâm | Góp phần viện phí còn thiếu, không thấy tên và ảnh người bệnh |
| 7 | Viện phí | Đối soát, xuất biên lai, so sánh hai cách ghép tiền |

## Cách K-Nối nói với người bệnh

- **Chữ viết tay chỉ dành cho lời của người thật.** Lời của máy luôn là chữ thường, để người bệnh biết mình đang nói với ai.
- **Luôn có lối gặp người thật.** Nút "Gặp chị Thu" nằm sẵn trên mọi màn hình của người bệnh.
- **Ghi nhận bằng việc cụ thể, không hô hào.** Trợ lý nói "Chuyện tiền để phòng cùng tính với chị", không nói "Cố lên".
- **Mỗi đợt điều trị đã qua là một bông đào nở**, đợt sắp tới là nụ.

Logo cũng theo ý đó: hai chiếc lá ở chữ K là hai bàn tay, dấu nối là trái tim, dấu mũ là mái nhà, chữ i nở một bông đào.

## Kiến trúc

```mermaid
flowchart LR
  A[Người bệnh<br>nói hoặc nhắn] --> V[SmartVoice<br>chép lời]
  V --> P[Che số giấy tờ,<br>điện thoại, tên]
  P --> T[Đọc tín hiệu:<br>tiền, đi lại, tinh thần, ý dừng]
  T --> N{{Nhân viên<br>xác nhận}}
  G[Giấy tờ] --> R[SmartReader] --> N
  N --> K[Chấm nguy cơ]
  N --> Q[Tra quyền lợi BHYT]
  K --> D[Bếp, xe, viện phí]
  Q --> D
  D --> S[(Sổ đối soát)]
```

## Phần nào đã chạy thật

| Phần | Trên trang web | Trên máy chủ |
|---|---|---|
| Chấm nguy cơ, dàn lịch bếp, ghép xe, chia quỹ | Chạy thật | Chạy thật, kiểm thử khớp với bản web |
| Đối soát | Chạy thật | Chạy thật, khớp mã góp với sao kê, sổ chống sửa |
| Đọc tín hiệu từ lời người bệnh | Mô phỏng | Chạy thật, mô hình tự huấn luyện |
| Tra quyền lợi BHYT | Mô phỏng | Chạy thật phần tìm điều khoản, chưa có LLM viết câu trả lời |
| Chép lời (VNPT SmartVoice) | Mô phỏng | Có lớp kết nối, chờ API ở Vòng 2 |
| Đọc giấy tờ (VNPT SmartReader) | Mô phỏng | Có lớp kết nối, chờ API ở Vòng 2 |
| Hội thoại (VNPT SmartBot), xác thực tài xế (VNPT eKYC) | Mô phỏng | Chưa làm |

Trang web hiện chưa gọi máy chủ. Hai phần chạy độc lập và dùng chung dữ liệu mẫu.

## Kết quả đo

Đo bằng câu tự soạn, chưa có lời người bệnh thật. Bảng đầy đủ: [server/ml/report.md](server/ml/report.md).

- **Đọc tín hiệu:** F1 trung bình 0,74, cách dò từ khóa đạt 0,60. Riêng tín hiệu "có ý dừng điều trị" đạt 0,87, so với 0,45.
- **Tra quyền lợi:** đúng ngay kết quả đầu 0,82 trên 22 câu hỏi. Từ chối đúng cả 6 câu ngoài phạm vi, gồm câu hỏi về liều thuốc.
- **Dàn lịch bếp:** đạt trung bình 98,7% mức cải thiện tối đa trên 60 lịch ngẫu nhiên, so với lời giải tối ưu có cùng số lần đổi ca.
- **Ghép xe:** ưu tiên người nguy cơ cao chở được 18 người, lấp đầy xe thì được 19. Nhóm chọn cách đầu.

Chưa tốt: mô hình còn báo nhầm 39% số câu không có tín hiệu, và chưa hơn dò từ khóa ở hai tín hiệu "thiếu tiền" và "khó đi lại". Vì vậy kết quả chỉ dùng để nhắc nhân viên gọi lại.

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
- Nhà hảo tâm chỉ thấy hoàn cảnh ẩn danh khi người bệnh đồng ý: không tên, không ảnh, không tỉnh, không ngày vào viện.
- K-Nối không chẩn đoán và không kê thuốc.

## Kiểm thử

```bash
cd server
pip install -r requirements-dev.txt
python -m pytest            # kiểm thử, cần Node.js để so với bản web
python -m ml.train_signals  # huấn luyện lại mô hình đọc tín hiệu
python -m ml.evaluate       # đo lại và ghi ml/report.md
```

GitHub tự chạy kiểm thử mỗi khi có thay đổi trên nhánh `main`.

## Cấu trúc mã nguồn

```
index.html, css/, js/        Giao diện, HTML, CSS và JavaScript thuần
  js/loi-tinh-toan.js        Lõi tính toán bản web
  js/man-hinh-*.js           Từng màn hình, bắt đầu từ man-hinh-trang-chu.js
  js/tranh-ve.js             Tranh minh họa và chân dung, vẽ bằng SVG
logo/                        Logo nền sáng, nền tối và biểu tượng
server/knoi/                 Máy chủ, Python và FastAPI
  risk.py                    Chấm nguy cơ, kèm lý do
  kitchen.py                 Dàn lịch bếp: bản nhanh và bản tối ưu
  rides.py, funding.py       Ghép xe, chia tiền và duyệt gói
  signals.py                 Đọc tín hiệu, bắt dấu hiệu nguy cấp
  policy.py                  Tra quyền lợi, không có nguồn thì không trả lời
  privacy.py                 Che thông tin định danh
  ledger.py                  Sổ đối soát chống sửa
  vnpt.py                    Lớp kết nối VNPT AI
  api.py                     Các API
server/ml/                   Dữ liệu huấn luyện, huấn luyện, đo chất lượng
server/tests/                Kiểm thử
```

Các tệp trong `js/` dùng chung biến toàn cục, nên phải nạp đúng thứ tự ghi trong `index.html`.

## Còn thiếu trước khi dùng thật

- Đăng nhập cho nhân viên và người bệnh. Hiện chỉ có một khóa chung cho nhân viên.
- Cơ sở dữ liệu. Hiện dữ liệu nằm trong bộ nhớ và mất khi tắt máy chủ.
- Cán bộ BHYT rà lại các điều khoản trong `policies.json`.
- Câu nói thật của người bệnh, có đồng ý và đã che danh tính, để huấn luyện và đo lại.
