<picture>
  <source media="(prefers-color-scheme: dark)" srcset="logo/K-Noi_logo_nen_toi.svg">
  <img src="logo/K-Noi_logo.svg" alt="K-Nối" width="320">
</picture>

# K-Nối

> Không ai phải chống chọi với ung thư một mình.

Trợ lý AI cho phòng Công tác xã hội bệnh viện: phát hiện sớm người bệnh ung thư có nguy cơ bỏ điều trị và kết nối họ với đúng nguồn hỗ trợ.

Đây là prototype bấm được, dự thi VNPT AI Hackathon 2026, Track 1 The Dreamer, đề số 2 (khám chữa bệnh, vận hành bệnh viện, trải nghiệm người bệnh).

**Xem bản chạy thật:** https://knoi.io.vn

**Video demo (6 phút 13 giây):** https://www.youtube.com/watch?v=9PoqSR2jt8A

[![Xem video demo K-Nối trên YouTube](https://img.youtube.com/vi/9PoqSR2jt8A/maxresdefault.jpg)](https://www.youtube.com/watch?v=9PoqSR2jt8A)

Giọng đọc trong video là giọng người thật thu âm.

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

Ở trang đầu, bấm **Đi cùng cháu An Tâm qua 7 bước**, rồi bấm **Chạy bước này** ở thanh dưới cùng để đi hết vòng của một người bệnh mẫu.

| Bước | Màn hình | Điều xảy ra |
|---|---|---|
| 1 | Người bệnh | Trả lời bốn câu hỏi ngắn, điểm ưu tiên tăng từ 38 lên 77 |
| 2 | Người cần giúp | Đọc hai giấy tờ, chỉ ra một trường cần người đối chiếu |
| 3 | Người cần giúp | Rà quyền lợi BHYT, duyệt gói viện phí, cơm, xe, tinh thần |
| 4 | Bếp 0đ | Dàn lại lịch nấu, suất thiếu giảm từ 2.140 còn 503 |
| 5 | Chuyến xe 0đ | Ghép 18/26 người vào hai xe theo tuyến và ngày hẹn |
| 6 | Nhà hảo tâm | Góp viện phí, góp suất cơm hoặc đăng ký xe nhà. Góp viện phí thì không thấy tên và ảnh người bệnh |
| 7 | Viện phí | Đối soát, xuất biên lai, so sánh hai cách ghép tiền |

## Cách K-Nối nói với người bệnh

- **Chữ viết tay chỉ dành cho lời của người thật.** Lời của máy luôn là chữ thường, để người bệnh biết mình đang nói với ai.
- **Luôn có lối gặp người thật.** Nút "Gặp chị Thu" nằm sẵn trên mọi màn hình của người bệnh.
- **Ghi nhận bằng việc cụ thể, không hô hào.** Trợ lý nói "Chuyện tiền để phòng cùng tính với bà", không nói "Cố lên".
- **Mỗi đợt điều trị đã qua là một bông đào nở**, đợt sắp tới là nụ.

Logo cũng theo ý đó: hai chiếc lá ở chữ K là hai bàn tay, dấu nối là trái tim, dấu mũ là mái nhà, chữ i nở một bông đào.

## Lõi: mạng ngữ nghĩa

Người bệnh, giấy tờ, quyền lợi, quỹ, bếp và xe được nối với nhau bằng quan hệ có nghĩa. K-Nối đi theo các mối nối để suy ra ai được gì, và luôn chỉ ra đường đi. Xem trực tiếp ở màn hình **Mạng tri thức**: https://knoi.io.vn/#mang

```mermaid
flowchart LR
  H[Cháu An Tâm] -->|nộp| G[Giấy xác nhận<br>hộ cận nghèo]
  G -->|chứng nhận| N[Hộ cận nghèo]
  N -->|được hưởng mức| M[BHYT trả 100%<br>từ 1/1/2026]
  N -.->|hết hiệu lực 31/12/2025| C[BHYT trả 95%]
  M -->|giảm| K[Phần cùng chi trả]
  H -->|phải trả| T[Phần tự trả<br>ngoài danh mục]
  Q[Quỹ bệnh nhi mẫu] -->|chi cho| T
  Q -->|chỉ nhận| U[Trẻ dưới 16 tuổi]
  H -->|thuộc nhóm| U
```

- **Học máy đọc, luật suy ra.** Mô hình đọc lời nói tạo ra nút và cạnh. Luật trong mạng quyết định, nên cùng hồ sơ và cùng ngày thì luôn ra một đáp án.
- **Có thời gian.** Mỗi điều khoản có ngày bắt đầu và ngày hết hiệu lực. Nghị quyết 261/2025/QH15 nâng mức hưởng của hộ cận nghèo từ 95% lên 100% kể từ 01/01/2026.
- **Ràng buộc cứng.** Bước ghép xe và chọn bếp chỉ được chọn trong tập mà mạng cho phép.
- **Có lý do loại.** Ứng viên bị loại vẫn hiện, kèm lý do, để nhân viên kiểm tra lại.

Mã nguồn: `server/knoi/graph.py` (NetworkX) và `js/mang-tri-thuc.js`, dùng chung `server/knoi/data/ontology.json`. Kiểm thử bắt hai bản phải cho cùng kết quả trên cả chín ca mẫu.

## Kiến trúc

```mermaid
flowchart LR
  A[Người bệnh<br>nói hoặc nhắn] --> V[SmartVoice<br>chép lời]
  V --> P[Che số giấy tờ,<br>điện thoại, tên]
  P --> T[Đọc tín hiệu:<br>tiền, đi lại, tinh thần, ý dừng]
  T --> N{{Nhân viên<br>xác nhận}}
  G[Giấy tờ] --> R[SmartReader] --> N
  N --> K[Chấm điểm ưu tiên]
  N --> Q[(Mạng ngữ nghĩa:<br>quyền lợi, quỹ, bếp, xe)]
  K --> D[Bếp, xe, viện phí]
  Q --> D
  D --> S[(Sổ đối soát)]
```

## Phần nào đã chạy thật

| Phần | Trên trang web | Trên máy chủ |
|---|---|---|
| Chấm điểm ưu tiên, dàn lịch bếp, ghép xe, chia quỹ | Chạy thật | Chạy thật, kiểm thử khớp với bản web |
| Mạng ngữ nghĩa: suy ra quyền lợi, quỹ, bếp, xe | Chạy thật | Chạy thật, kiểm thử khớp với bản web |
| Đối soát | Chạy thật | Chạy thật, khớp mã góp với sao kê, sổ chống sửa |
| Đọc tín hiệu từ lời người bệnh | Mô phỏng | Chạy thật, mô hình tự huấn luyện |
| Tìm điều khoản theo câu hỏi tự do | Chưa có | Chạy thật phần tìm điều khoản, chưa có LLM viết câu trả lời |
| Đọc to câu hỏi (VNPT SmartVoice) | Đã viết phần gọi ở `api/doc-to.js`, chờ khóa. Chưa có khóa thì phát tệp đọc sẵn | Không cần |
| Chép lời (VNPT SmartVoice) | Mô phỏng | Có lớp kết nối, chờ API ở Vòng 2 |
| Đọc giấy tờ (VNPT SmartReader) | Mô phỏng | Có lớp kết nối, chờ API ở Vòng 2 |
| Hội thoại (VNPT SmartBot), xác thực tài xế (VNPT eKYC) | Mô phỏng | Chưa làm |

Trang web hiện chưa gọi máy chủ Python. Hai phần chạy độc lập và dùng chung dữ liệu mẫu.

## Kết quả đo

Đo bằng câu tự soạn, chưa có lời người bệnh thật. Bảng đầy đủ: [server/ml/report.md](server/ml/report.md).

- **Đọc tín hiệu:** F1 trung bình 0,74, cách dò từ khóa đạt 0,60. Riêng tín hiệu "có ý dừng điều trị" đạt 0,87, so với 0,45.
- **Tra quyền lợi:** đúng ngay kết quả đầu 0,86 trên 22 câu hỏi. Từ chối đúng cả 6 câu ngoài phạm vi, gồm câu hỏi về liều thuốc.
- **Chọn đúng điều khoản theo ngày khám:** đi trên mạng ngữ nghĩa đúng 20/20 tình huống tự soạn. Tìm theo chữ đúng 12/20, thêm bộ lọc ngày đúng 16/20. Mạng đúng hết vì luật đã khai đúng, con số này không đo bước đọc giấy tờ.
- **Dàn lịch bếp:** đạt trung bình 98,7% mức cải thiện tối đa trên 60 lịch ngẫu nhiên, so với lời giải tối ưu có cùng số lần đổi ca.
- **Ghép xe:** ưu tiên người có điểm cao chở được 18 người, lấp đầy xe thì được 19. Nhóm chọn cách đầu.

Chưa tốt: mô hình còn báo nhầm 39% số câu không có tín hiệu, và chưa hơn dò từ khóa ở hai tín hiệu "thiếu tiền" và "khó đi lại". Vì vậy kết quả chỉ dùng để nhắc nhân viên gọi lại.

## Cách tính

**Điểm ưu tiên hỗ trợ (thử nghiệm)**, không phải xác suất bỏ điều trị, thang 0 đến 100, cộng từ bốn yếu tố:

| Yếu tố | Tối đa | Cách tính |
|---|---|---|
| Tiền còn thiếu | 35 | So với thu nhập ba tháng của gia đình |
| Quãng đường | 20 | Theo số km tới viện (180 km là đủ điểm) và cách đi lại |
| Tinh thần | 25 | Mức nặng lòng trên thang 10, máy tạm xếp từ lời kể (`js/doc-long.js`), nhân viên gọi rồi chọn lại |
| Nguy cơ bỏ hẹn | 20 | Số lần trễ hẹn và ý định dừng điều trị |

Các trọng số là giả định ban đầu, cần hiệu chỉnh bằng dữ liệu của bệnh viện.

- **Dàn lịch bếp:** tìm kiếm tham lam. Mỗi vòng chọn một ca nấu và chuyển sang bữa làm giảm số suất thiếu nhiều nhất. Tổng số suất không đổi, bếp có quyền từ chối.
- **Ghép chuyến xe:** xếp người theo điểm ưu tiên giảm dần, với ràng buộc cùng tuyến, cùng ngày hẹn, đủ ghế và đủ ghế ngả.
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

## Bản tiếng Anh

Nút **VN | EN** nằm ở đầu mọi trang và nhớ lựa chọn cho lần sau. Gửi thẳng bản tiếng Anh: https://knoi.io.vn/?lang=en

- Các màn hình vẫn viết bằng tiếng Việt. Chọn EN thì `js/ngon-ngu.js` thay từng câu theo từ điển `js/tieng-anh.js`, kể cả số (2.140 thành 2,140), tiền và ngày.
- Sửa một câu tiếng Anh: tìm câu đó trong `js/tieng-anh.js`, sửa vế sau dấu `=>`.
- Đổi một câu tiếng Việt trên web thì phải sửa vế trước dấu `=>` cho giống hệt, nếu không câu đó sẽ hiện tiếng Việt ở bản EN. Gõ `[...NN.sot]` trong bảng điều khiển của trình duyệt để xem các câu còn sót.
- Nút đọc to vẫn đọc tiếng Việt, vì người nghe là bà ngoại An Tâm.

## Bật giọng đọc SmartVoice

Nút "Đọc to cho bà nghe" thử lần lượt ba nguồn: VNPT SmartVoice, tệp đọc sẵn trong `giong/`, rồi giọng có sẵn trên máy. Nhật ký xử lý ghi rõ lần đó đọc bằng nguồn nào.

1. Đăng nhập smartvoice.vnpt.vn, vào **Quản lý token**, chọn **Text to Speech**, chép Access Token, Token ID và Token Key.
2. Thử trên máy trước. Tạo tệp `.env.local` ở thư mục gốc (Git đã bỏ qua tệp này):

   ```
   KNOI_SMARTVOICE_ACCESS_TOKEN=
   KNOI_SMARTVOICE_TOKEN_ID=
   KNOI_SMARTVOICE_TOKEN_KEY=
   ```

   rồi chạy `node --env-file=.env.local cong-cu/thu-smartvoice.js`. Được thì có tệp `thu-smartvoice.mp3` để nghe.
3. Vào Vercel, Settings, Environment Variables, thêm đúng ba biến đó, rồi Redeploy.
4. Mở màn hình người bệnh, bấm đọc, rồi xem Nhật ký xử lý. Có dòng "SmartVoice" kèm nhãn "chạy thật" là xong. Khi đó sửa lại dòng SmartVoice ở `js/man-hinh-ai.js` và bảng trên.

Hai biến tùy chọn: `KNOI_SMARTVOICE_GIONG` (mặc định `female_south`, giọng nữ miền Nam) và `KNOI_SMARTVOICE_TTS_URL` (mặc định `https://api.idg.vnpt.vn/tts-service/v2/standard`; gói cơ bản thì đổi thành `.../v2/grpc`).

Có khóa rồi thì chạy thêm `cong-cu/thu-smartvoice.js --luu` để tạo lại cả bộ tệp dự phòng bằng giọng VNPT.

- Khóa chỉ nằm ở Vercel, trình duyệt không thấy.
- Hàm chỉ đọc bốn câu hỏi của trợ lý, không nhận chữ tự do, nên không có thông tin người bệnh gửi đi và người ngoài không mượn khóa được.
- Mỗi câu đọc một lần rồi Vercel giữ lại, đỡ tốn lượt gọi.
- Phần gọi viết theo tài liệu tích hợp của VNPT, mới thử với SmartVoice giả lập, chưa thử bằng khóa thật.

Tệp đọc sẵn hiện nay tạo bằng Piper với giọng VAIS1000 (CC BY 4.0), không phải giọng VNPT.

## Bật đăng nhập Google

Bấm Google thì hiện bảng chọn tài khoản của Google. Không cần thẻ thanh toán, không cần client secret. **Đã bật ngày 31/12/2026** cho https://knoi.io.vn, dự án Google Cloud `K-Noi` (k-noi-519402). Các bước dưới đây dùng khi cần tạo lại:

1. Vào console.cloud.google.com, tạo dự án, ví dụ `K-Noi`.
2. Google Auth Platform: điền tên ứng dụng, email hỗ trợ, chọn **External**. Ở **Branding** ghi trang chủ `https://knoi.io.vn` và trang riêng tư `https://knoi.io.vn/rieng-tu.html` (Google không nhận đường dẫn có dấu #). Ở **Audience** bấm **Publish app**.
3. Mục **Clients**, tạo client loại **Web application**. Ở **Authorized JavaScript origins** thêm `https://knoi.io.vn` và `http://localhost:8000` để thử trên máy.
4. Chép **Client ID** vào `google` trong `js/cau-hinh.js`. Mã này công khai được. Không chép client secret.

Mở tệp HTML thẳng từ máy thì Google không cho đăng nhập, phải mở bằng địa chỉ đã khai ở bước 3.

## Bật mã SMS thật

Mã đang hiện lên như một tin nhắn mẫu. Để SMS chạy thật:

1. Vào console.firebase.google.com, tạo dự án, thêm một ứng dụng Web.
2. Authentication, Sign-in method: bật **Phone**.
3. Authentication, Settings: thêm `knoi.io.vn` vào **Authorized domains**, và cho phép **Vietnam** ở **SMS region policy**.
4. Chuyển dự án sang gói **Blaze** (cần thẻ thanh toán), rồi đặt cảnh báo ngân sách.
5. Dán cấu hình web vào `js/cau-hinh.js`. Cấu hình này công khai được. Không đưa khóa service account vào kho mã.

Firebase không gửi SMS khi chạy ở `localhost`, nên thử trên knoi.io.vn hoặc bản xem trước của Vercel đã khai ở bước 3. Khi triển khai ở bệnh viện, đổi sang dịch vụ SMS trong nước để số điện thoại người bệnh không ra ngoài.

## Cấu trúc mã nguồn

```
index.html, css/, js/        Giao diện, HTML, CSS và JavaScript thuần
  js/mang-tri-thuc.js        Mạng ngữ nghĩa và suy luận bản web
  js/tri-thuc.js             Tri thức, sinh từ ontology.json
  js/loi-tinh-toan.js        Lõi tính toán bản web
  js/man-hinh-*.js           Từng màn hình, bắt đầu từ man-hinh-trang-chu.js
  js/luong.js                Năm vai, năm luồng: định nghĩa từng bước và cách xử lý khi các vai chạm nhau
  js/cau-hoi.js              Bốn câu hỏi thăm và lời đọc to, dùng chung với api/doc-to.js
  js/doc-long.js             Câu hỏi mở về tinh thần: tạm xếp mức nặng lòng từ lời kể, kèm căn cứ
  js/giong-doc.js            Nút đọc to: SmartVoice, tệp đọc sẵn, rồi giọng trên máy
  api/doc-to.js              Hàm trên Vercel gọi VNPT SmartVoice
  js/ngon-ngu.js             Bộ chuyển ngữ VN | EN
  js/tieng-anh.js            Từ điển Việt sang Anh, sửa câu tiếng Anh ở đây
  js/khu.js                  Mỗi vai một khu màn hình riêng, và khu Về dự án
  js/nguoi-ve.js             Hình vẽ năm vai ở trang đầu, vẽ bằng SVG
  js/tranh-ve.js             Ô chữ cái đầu tên và ảnh đầu trang
img/                         Ảnh minh họa do AI tạo, không phải người bệnh thật
logo/                        Logo nền sáng, nền tối và biểu tượng
server/knoi/                 Máy chủ, Python và FastAPI
  graph.py                   Mạng ngữ nghĩa: suy luận, đường đi, lý do loại
  data/ontology.json         Loại nút, quan hệ, điều khoản có ngày hiệu lực
  export_web.py              Chép ontology sang bản web
  risk.py                    Chấm điểm ưu tiên, kèm lý do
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
- Cán bộ BHYT rà lại các điều khoản trong `policies.json` và `ontology.json`.
- Câu nói thật của người bệnh, có đồng ý và đã che danh tính, để huấn luyện và đo lại.
