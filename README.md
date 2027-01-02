<picture>
  <source media="(prefers-color-scheme: dark)" srcset="logo/K-Noi_logo_nen_toi.svg">
  <img src="logo/K-Noi_logo.svg" alt="K-Nối" width="320">
</picture>

# K-Nối

> Không ai phải chống chọi với ung thư một mình.

Trợ lý AI cho phòng Công tác xã hội bệnh viện: nhận ra sớm người bệnh ung thư có nguy cơ bỏ điều trị, rồi gọi thêm người cùng lo viện phí, bữa cơm, chuyến xe và một người trò chuyện.

**Xem bản chạy thật:** https://knoi.io.vn ([bản tiếng Anh](https://knoi.io.vn/?lang=en))

K-Nối đang dự thi VNPT AI Hackathon 2026, Track 1 The Dreamer, đề số 2 (khám chữa bệnh, vận hành bệnh viện, trải nghiệm người bệnh), và đã vào Top 20. Thi xong đội vẫn làm tiếp để bệnh viện dùng được thật.

> Mọi người bệnh, bếp, xe và số tiền trong bản này là dữ liệu mẫu. An Tâm là nhân vật hư cấu. Không nhập thông tin người bệnh thật.

**Video:** [bản giới thiệu đầu tiên](https://www.youtube.com/watch?v=9PoqSR2jt8A) (6 phút 13 giây) quay trước khi có năm vai, góp suất cơm, góp xe nhà, câu hỏi mở và khung Hỗ trợ 24/7, nên chưa khớp với trang hiện tại. Video mới sẽ thay vào đây.

## Năm vai, ba mảng

Vào https://knoi.io.vn, bấm **Đăng nhập**, chọn vai rồi bấm **Vào xem thử ngay**. Mỗi vai có khu riêng và một luồng năm bước.

| Mảng | Vai | Làm gì | Không thấy gì |
|---|---|---|---|
| Bên cần giúp | Người bệnh và người nhà | Trả lời bốn câu hỏi thăm, gửi ảnh giấy tờ, nhận phiếu cơm, vé xe và phần viện phí | Điểm ưu tiên, mức nặng lòng, tên người góp |
| Người nối hai bên | Nhân viên công tác xã hội | Biết ai cần gọi trước, kiểm giấy tờ, duyệt gói, xếp bếp và xe, đóng ca | Tài khoản ngân hàng của người góp |
| Bên đến giúp | Nhà hảo tâm | Góp lẻ từng lần: viện phí, suất cơm, hoặc một chuyến xe nhà | Tên, ảnh, quê quán, ngày vào viện của người mình góp viện phí |
| Bên đến giúp | Bếp 0đ | Nhận nấu bữa đang thiếu, đổi ngày khi được nhờ, quét phiếu, báo số suất | Tên bệnh, hoàn cảnh, viện phí của người ăn |
| Bên đến giúp | Xe 0đ | Nhận tuyến đang thiếu xe, đón khách theo danh sách, báo đã tới viện | Tên bệnh, hoàn cảnh, viện phí của khách |

Mọi việc đều đi qua nhân viên công tác xã hội, và chỉ người này được duyệt. Hai bên không nhắn thẳng cho nhau.

**Ba cách góp của nhà hảo tâm**

- **Viện phí:** góp cho một người, hai bên không biết tên nhau, trừ khi gia đình tự cho gặp mặt. Tiền vào thẳng tài khoản bệnh viện.
- **Suất cơm:** góp tiền cho một bữa đang thiếu. Bếp nhận nấu rồi thì bữa đó mới hết thiếu.
- **Xe nhà:** nhận một tuyến đang thiếu chỗ, phòng xem giấy tờ xe rồi mới xếp khách. Đã góp viện phí cho ai thì không được xếp chở người đó.

**Nói chuyện với người thật.** Người bệnh, người nhà, bếp, tài xế và nhà hảo tâm nhắn thẳng cho chị Thu ở phòng Công tác xã hội, chị đọc và tự tay trả lời ở mục **Tin nhắn**. Lời chị Thu hiện bằng chữ viết tay và được đọc to cho bà. Máy không có cảm xúc, không thay được phần này. Máy chỉ làm hai việc: nghe trong lúc chờ (mục **AI lắng nghe**), và viết nháp khi chị Thu bấm, chị sửa rồi mới gửi. Bà ngoại và An Tâm mỗi người một cuộc trò chuyện riêng, không đọc được của nhau. Gặp lời nguy cấp thì hiện nút gọi 115, không bắt ai ngồi chờ tin nhắn.

**Khung Hỗ trợ 24/7** có ở mọi màn hình, cho cả năm vai. Câu hay hỏi thì đáp bằng lời soạn sẵn, câu gõ tự do thì VNPT SmartBot trả lời theo đúng vai đang hỏi. Gặp lời than muốn chết, cấp cứu, muốn bỏ điều trị, hỏi thuốc, hỏi về người khác hay nghi lừa đảo thì luật chặn dừng lại trước, chỉ tới người thật hoặc 115. Chưa nối SmartBot thì câu nào không hiểu chắc, trợ lý nói thật là chưa hiểu. K-Nối không lưu chữ người dùng gõ.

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

Ở trang đầu, bấm **Xem câu chuyện của An Tâm**, rồi bấm **Xem bước này** ở thanh dưới cùng để đi hết vòng của một người bệnh mẫu.

| Bước | Màn hình | Điều xảy ra | Điểm ưu tiên |
|---|---|---|---|
| 1 | Người bệnh | Bà ngoại trả lời bốn câu hỏi ngắn, có một câu hỏi mở về tinh thần | 38 lên 77 |
| 2 | Người cần giúp | Đọc hai giấy tờ, chỉ ra một trường cần người đối chiếu bản gốc | 77 |
| 3 | Người cần giúp | Rà quyền lợi BHYT, duyệt một lần viện phí, cơm, xe và người trò chuyện. Còn thiếu 3,5 triệu | 53 |
| 4 | Lịch bếp 0đ | Nhờ bếp đổi ngày nấu 8 lần, suất thiếu giảm từ 2.140 còn 503 | 53 |
| 5 | Chuyến xe 0đ | Ghép 18/26 người vào hai xe theo tuyến và ngày hẹn | 41 |
| 6 | Nhà hảo tâm | Nhận góp đủ phần viện phí còn thiếu, không thấy tên và ảnh người bệnh | 41 |
| 7 | Viện phí | Bệnh viện khớp mã góp, xuất biên lai, An Tâm vào viện, đóng ca | 33 |

## Cách K-Nối nói với người bệnh

- **Chữ viết tay chỉ dành cho lời của người thật.** Lời của máy luôn là chữ thường, để người bệnh biết mình đang nói với ai.
- **Luôn có lối gặp người thật.** Nút "Gặp chị Thu" nằm sẵn trên mọi màn hình của người bệnh.
- **Ghi nhận bằng việc cụ thể, không hô hào.** Trợ lý nói "Chuyện tiền để phòng tính cùng bà", không nói "Cố lên".
- **Không bắt tự chấm điểm.** Hỏi "Tuần rồi trong lòng bà thế nào ạ?", bà kể sao cũng được, và được quyền chưa muốn kể.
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

## Hỏi mở về tinh thần, máy tạm xếp mức

Người đang rối thì khó tự cho mình một con số. K-Nối hỏi một câu mở, máy tạm xếp mức và chỉ ra đúng chữ làm căn cứ, rồi nhân viên gọi và chọn lại cho đúng. Gia đình không thấy mức hay điểm nào.

| Mức | Thang 10 | Máy nghe ra điều gì | Rồi làm gì |
|---|---|---|---|
| Không nặng lòng | 0 | Nhẹ nhõm, vui, yên tâm | Hỏi thăm mỗi tuần |
| Nhẹ | 1 đến 3 | Có lo, có buồn, nhưng thoáng qua hoặc đã đỡ | Hỏi thăm mỗi tuần |
| Vừa | 4 đến 7 | Lo nghĩ, buồn, khó ngủ, ăn không vô, mệt nản | Nhân viên hỏi thêm khi gọi, giới thiệu người đồng bệnh |
| Nặng | 8 đến 10 | Thấy quá sức, hết hy vọng, muốn buông; hoặc nhiều dấu cùng lúc, kéo dài | Tham vấn viên gọi trong 24 giờ |
| Nguy cấp | | Nhắc tới cái chết hoặc làm đau mình | Dừng hỏi, báo khẩn, hiện nút gọi 115 |

- Lời kể chưa đủ thì máy hỏi thêm đúng một lần. Vẫn chưa hiểu thì chuyển nguyên lời cho nhân viên, và tạm tính mức vừa để người đó không bị xếp cuối.
- Bốn mức theo cách chia của NCCN mà [Bệnh viện Trung ương Quân đội 108](https://yhqs.vn/tcyhqs/article/download/346/260/1090) đã dùng.
- Thang 0 đến 10 đã kiểm ở [Bệnh viện K](https://pmc.ncbi.nlm.nih.gov/articles/PMC8559463) là thang người bệnh tự chấm, nên mức do máy xếp **không** phải kết quả sàng lọc. Một [nghiên cứu trên 101 người bệnh ung thư ở Hàn Quốc](https://www.jmir.org/2026/1/e91405) cho thấy mô hình ngôn ngữ chấm khá sát bác sĩ nhưng hay chấm cao hơn.
- Việc xếp mức dò cụm từ trong `js/doc-long.js`, không giao cho SmartBot, để nhân viên luôn thấy đúng chữ làm căn cứ.

## Kiến trúc

```mermaid
flowchart LR
  A[Người bệnh nói] --> V[VNPT SmartVoice<br>chép lời, đọc lại]
  V --> T[Luật đọc tín hiệu:<br>tiền, đi lại, tinh thần, ý dừng]
  A2[Mọi vai gõ câu hỏi] --> L{Luật chặn:<br>nguy cấp, thuốc}
  L -->|bình thường| B[VNPT SmartBot<br>trả lời, viết nháp]
  L -->|nguy cấp| N
  T --> N{{Nhân viên<br>xác nhận}}
  B -->|bản nháp| N
  G[Bảng kê, giấy hộ nghèo] --> R[VNPT SmartReader<br>đọc chữ] --> N
  C[Căn cước, chân dung] --> E[VNPT eKYC<br>kiểm đúng người] --> N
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
| Tạm xếp mức nặng lòng từ lời kể | Chạy thật, bằng cách dò cụm từ | Chưa có |
| Khung Hỗ trợ 24/7 | Chạy thật. Lời nhắn cho đội chưa gửi đi đâu | Câu gõ tự do hỏi VNPT SmartBot |
| Góp viện phí, suất cơm, xe nhà | Chạy thật trên dữ liệu mẫu, chưa nhận tiền thật | Có phần viện phí |
| Đăng nhập Google cho nhà hảo tâm, bếp, xe | Chạy thật | Không cần |
| Đăng nhập bằng mã SMS | Mô phỏng, mã hiện trên màn hình | Chưa làm |
| Tìm điều khoản theo câu hỏi tự do | Chưa có | Chạy thật phần tìm điều khoản, chưa có LLM viết câu trả lời |
| Nói ra tiếng (VNPT SmartVoice) | Chạy thật: câu hỏi thăm, câu đọc lại, phiếu, điểm đón, lời đáp của trợ lý. Chưa có khóa thì phát tệp đọc sẵn hoặc giọng trên máy | Chạy thật với VNPT |
| Nghe ra chữ (VNPT SmartVoice) | Chạy thật khi máy chủ có khóa. Câu chuyện mẫu vẫn dùng lời soạn sẵn | Chạy thật với VNPT |
| Đọc bảng kê viện phí, giấy hộ nghèo, giấy an toàn thực phẩm (VNPT SmartReader) | Chạy thật khi máy chủ có khóa. Câu chuyện mẫu và nút "Dùng giấy mẫu" vẫn dùng kết quả soạn sẵn | Chạy thật với VNPT |
| Xác minh danh tính (VNPT eKYC) | Chạy thật khi máy chủ có khóa và nhân viên nhập khóa | Chạy thật với CCCD. Bằng lái bị VNPT từ chối ở bước nhận loại giấy tờ (IDG-00010445), kể cả hạng A1; đang dùng **Thử mọi cách đọc bằng lái** ở `/kiem-giay-to.html` để tìm cách gọi đúng. Trong lúc đó vẫn xác minh được: so khuôn mặt với ảnh trên bằng, nhân viên chọn hạng theo bản gốc, luật xét hạng và hạn. Chưa có khóa thì mô phỏng |
| Nhắn với người thật | Chạy thật giữa các cửa sổ của cùng một trình duyệt. Hai máy khác nhau chưa thấy tin của nhau | Chưa có, cần nơi lưu chung |
| Hỏi đáp và AI lắng nghe (VNPT SmartBot) | Chạy thật khi máy chủ có khóa, chưa có thì dùng câu soạn sẵn | Chạy thật với VNPT |

**Bốn API VNPT, mỗi API một việc:**

| API | Việc | Không làm | Ai chốt |
|---|---|---|---|
| SmartVoice | Nghe ra chữ, đọc ra tiếng | Đoán cảm xúc, xác thực bằng giọng, bắt chước giọng người thân | Người nói nghe đọc lại và xác nhận |
| SmartBot | Trả lời câu gõ tự do, lắng nghe trong lúc chờ, viết nháp | Quyết định ai được giúp, nói về thuốc. Gặp lời nguy cấp thì chuyển người thật | Nhân viên sửa nháp rồi mới gửi |
| SmartReader | Đọc bảng kê viện phí, giấy hộ nghèo, giấy an toàn thực phẩm | Kết luận giấy thật giả, đọc bệnh án, đọc căn cước | Nhân viên, cán bộ an toàn thực phẩm |
| eKYC | Đọc căn cước (bằng lái đọc được thì điền sẵn), xét thật hay chụp lại, so khuôn mặt với ảnh trên cả hai giấy | Tự duyệt | Nhân viên |

Bảng này, trang "AI làm việc gì", nhật ký, mạng tri thức và lời của trợ lý dùng chung mô tả ở `js/api-vnpt.js`. Trong mạng tri thức, bốn API là nút loại "Dịch vụ VNPT": chỉ đưa thông tin vào, luật suy luận không đi qua.

Trang web gọi máy chủ ở bốn chỗ: kiểm giấy tờ tùy thân (eKYC), đọc giấy (SmartReader), trợ lý (SmartBot), nghe và nói (SmartVoice). Các phần còn lại chạy độc lập và dùng chung dữ liệu mẫu.

## Kết quả đo

Đo bằng câu tự soạn, chưa có lời người bệnh thật. Bảng đầy đủ: [server/ml/report.md](server/ml/report.md).

- **Tạm xếp mức nặng lòng:** trên 40 câu lạ soạn bằng AI, xếp đúng 17, chưa hiểu 18 nên phải hỏi thêm, xếp cao hơn 2, thấp hơn 3. Trong đó có 4 lời nguy cấp: nhận ra ngay 1, hỏi thêm 3, không câu nào bị xếp thấp. Đây là số đo trước khi bổ sung luật theo chính 40 câu đó.
- **Khung Hỗ trợ:** trên 45 câu lạ soạn bằng AI, nhận đúng 8, đưa về lối gặp người thật 34, đáp nhầm 3.
- **Đọc tín hiệu:** trên 150 câu thử, F1 trung bình 0,75 (khoảng tin cậy 95%: 0,68 đến 0,80), cách dò từ khóa đạt 0,53. Riêng tín hiệu "có ý dừng điều trị" đạt 0,81 (0,68 đến 0,90), so với 0,40. Bộ thử trước đó có 56 câu, cho 0,74 và 0,87.
- **Tra quyền lợi:** đúng ngay kết quả đầu 0,86 trên 22 câu hỏi. Từ chối đúng cả 6 câu ngoài phạm vi, gồm câu hỏi về liều thuốc.
- **Chọn đúng điều khoản theo ngày khám:** đi trên mạng ngữ nghĩa đúng 20/20 tình huống tự soạn. Tìm theo chữ đúng 12/20, thêm bộ lọc ngày đúng 16/20. Mạng đúng hết vì luật đã khai đúng, con số này không đo bước đọc giấy tờ.
- **Đọc giấy (VNPT SmartReader đọc thật):** trên 23 ảnh giấy mẫu chưa dùng để chỉnh luật, đúng 87/99 trường, 30 trường được đưa cho người xem lại, không có trường nào sai mà máy không báo. Giữa 1,4 giây mỗi trang. Yếu nhất là ảnh nghiêng trên 5 độ: 12/21. Ảnh do đội tự tạo, chưa có giấy thật. Bảng đầy đủ: [server/ml/papers/report.md](server/ml/papers/report.md).
- **Hỏi đáp (VNPT SmartBot trả lời thật):** 30 câu chốt đáp án trước khi hỏi, lần hỏi đầu: 22/24 câu về K-Nối nêu đúng ý, 6/6 câu ngoài phạm vi thì nói chưa rõ thay vì đoán, chờ giữa 1,8 giây. Chi tiết: [server/ml/bot/report.md](server/ml/bot/report.md).
- **Xác minh danh tính (VNPT eKYC):** chưa đo. Mới chạy thử với căn cước, cần giấy tờ của nhiều người đã đồng ý.
- **Nghe và hiểu (VNPT SmartVoice chép thật):** lần đo đầu, giọng máy ba miền đọc 40 câu, hiểu đúng ý 109/120 (91%) và sót 3/18 lời nguy cấp, chưa đạt yêu cầu bằng 0. Đã thêm các chữ hay nghe lầm; đo lại trên chính các câu đó thì không còn sót. Chưa có người thật đọc. Chi tiết: [server/ml/voice/report.md](server/ml/voice/report.md).
- **Dàn lịch bếp:** đạt trung bình 98,7% mức cải thiện tối đa trên 60 lịch ngẫu nhiên, so với lời giải tối ưu có cùng số lần đổi ca.
- **Ghép xe:** ưu tiên người có điểm cao chở được 18 người, lấp đầy xe thì được 19. Nhóm chọn cách đầu.

Chưa tốt: mô hình còn báo nhầm 15/48 câu không có tín hiệu (31%), bỏ sót hoàn toàn 22/102 câu có tín hiệu, và chỉ hơn dò từ khóa chút ít ở hai tín hiệu "thiếu tiền" và "khó đi lại". Vì vậy kết quả chỉ dùng để nhắc nhân viên gọi lại.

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
- **Góp suất cơm:** giá mẫu 20.000 đồng một suất. Bữa thiếu nhiều nhất hiện trước, ai góp trước thì tính trước khi bếp nhận nấu.

## Nguyên tắc

- AI chỉ đề xuất, nhân viên công tác xã hội duyệt mọi gói hỗ trợ.
- Trường nào AI đọc dưới 85% độ chắc thì người phải đối chiếu bản gốc.
- K-Nối không giữ tiền. Tiền vào thẳng tài khoản bệnh viện hoặc quỹ hợp pháp.
- Nhà hảo tâm chỉ thấy hoàn cảnh ẩn danh khi người bệnh đồng ý: không tên, không ảnh, không tỉnh, không ngày vào viện.
- Gia đình tích thêm ô "Cho nhà hảo tâm gặp mặt và liên hệ" ở mục Riêng tư thì tên, ảnh, số điện thoại mới hiện. Mặc định tắt, bỏ tích là giấu lại. Nhà hảo tâm không tự hẹn: phòng chọn giờ và ngồi cùng (`js/gap-mat.js`).
- Giấy thật hay giả thì hỏi lại nơi cấp, máy không tự kết luận. Bước này đội đang bổ sung, trên trang chưa có.
- K-Nối không chẩn đoán và không kê thuốc.

## Kiểm thử

```bash
node --test cong-cu/*.test.js   # khung Hỗ trợ, mức nặng lòng, giọng đọc, gặp mặt, bản tiếng Anh

cd server
pip install -r requirements-dev.txt
python -m pytest            # kiểm thử, cần Node.js để so với bản web
python -m ml.train_signals  # huấn luyện lại mô hình đọc tín hiệu
python -m ml.evaluate       # đo lại và ghi ml/report.md
python -m ml.bot.evaluate   # chấm lại 30 câu hỏi SmartBot đã lưu, ghi ml/bot/report.md
```

GitHub tự chạy toàn bộ kiểm thử, cả Python lẫn Node.js, mỗi khi có thay đổi trên nhánh `main`.

## Bản tiếng Anh

Nút **VN | EN** nằm ở đầu mọi trang và nhớ lựa chọn cho lần sau. Gửi thẳng bản tiếng Anh: https://knoi.io.vn/?lang=en

- Các màn hình vẫn viết bằng tiếng Việt. Chọn EN thì `js/ngon-ngu.js` thay từng câu theo từ điển `js/tieng-anh.js`, kể cả số (2.140 thành 2,140), tiền và ngày.
- Sửa một câu tiếng Anh: tìm câu đó trong `js/tieng-anh.js`, sửa vế sau dấu `=>`.
- Đổi một câu tiếng Việt trên web thì phải sửa vế trước dấu `=>` cho giống hệt, nếu không câu đó sẽ hiện tiếng Việt ở bản EN. Gõ `[...NN.sot]` trong bảng điều khiển của trình duyệt để xem các câu còn sót.
- Nút đọc to vẫn đọc tiếng Việt, vì người nghe là bà ngoại An Tâm.

## Bật VNPT SmartVoice: nghe và nói

Với bà ngoại An Tâm, người không còn thấy đường, nghe và nói là cách duy nhất để tự dùng. SmartVoice lo hai chiều: **nghe ra chữ** (Speech to Text) và **nói ra tiếng** (Text to Speech).

1. Đã có khóa SmartBot thì **không cần làm gì thêm**: thử ngày 1/1/2027, khóa SmartBot gọi được cả hai chiều. Muốn dùng bộ riêng thì điền vào `server/.env`:

   ```
   KNOI_SMARTVOICE_STT_TOKEN_ID=
   KNOI_SMARTVOICE_STT_TOKEN_KEY=
   KNOI_SMARTVOICE_STT_ACCESS_TOKEN=
   KNOI_SMARTVOICE_TTS_TOKEN_ID=
   KNOI_SMARTVOICE_TTS_TOKEN_KEY=
   KNOI_SMARTVOICE_TTS_ACCESS_TOKEN=
   ```

   STT là nghe ra chữ, TTS là đọc ra tiếng. VNPT chỉ cấp một bộ chung thì dán cùng ba khóa vào cả hai chiều.
2. Tắt rồi chạy lại `server\chay.bat`. Mở `/api/smartvoice/status`, `hear` và `say` đều `"ready":true` là được. Ô `keys` cho biết đang dùng bộ khóa nào.
3. Trên Vercel: thêm các biến giống trong `.env`, rồi **Redeploy**. Đã có ba biến SmartBot thì không cần thêm.

**Bấm vào đâu để thử**

| Chức năng | Bấm vào đâu |
|---|---|
| Nghe và nói, thử nhanh từng chiều | http://localhost:8000/do-giong.html |
| Cả vòng hỏi, nghe, đọc lại, xác nhận | Người bệnh, mục Hỏi thăm, **Nói chuyện bằng giọng** |
| Đổi giọng miền Nam, Trung, Bắc | Ngay dưới nút đó |
| Đọc phiếu cơm, xe, viện phí | Người bệnh, mục Phiếu, **Đọc phiếu cho bà nghe** (sau khi phòng duyệt gói) |
| Nhắn cho phòng bằng giọng | Người bệnh, mục Hỏi thăm, sau khi trả lời đủ bốn câu |
| Nói để máy gõ | Nút có hình micro cạnh ô Nhắn cho chị Thu, ô lời nhắn và ô trả lời của nhân viên |
| Nhân viên xem nguyên lời và căn cứ | Nhân viên CTXH, hồ sơ An Tâm, **Trả lời bằng giọng** |
| Tự đọc theo xe, bác tài cầm lái | Xe 0đ, **Chuyến của tôi**, **Bắt đầu chuyến**. Khách lên thì đánh dấu, xe tự đi tiếp và máy tự đọc |
| Tự đọc theo xe, trên bản đồ | Nhân viên, **Chuyến xe 0đ**, **Xếp xe**, **Cho xe chạy thử** |

**Một vòng hỏi thăm**

1. Máy đọc câu hỏi, kêu một tiếng tít. Bà nói, ngưng hai giây là máy tự dừng (`js/thu-am.js`).
2. Máy chủ gọi `/stt-service/v1/grpc/standard` chép ra chữ.
3. Máy đọc lại "Con nghe bà nói là..., đúng không ạ?". Bà nói "đúng rồi" hoặc "chưa đúng", hoặc nói luôn câu khác. Bà không xem được chữ nên bước này không bỏ được.
4. `js/hieu-loi.js` và `js/doc-long.js` dò cụm từ để ra ý, hồ sơ giữ nguyên lời bà và chữ làm căn cứ.
5. Nghe không rõ hai lần thì mời bấm nút hoặc gặp chị Thu. Lời nguy cấp thì dừng hỏi ngay, không đọc lại, báo người thật.

**Nên biết**

- **Câu chỉ có một chữ** ("đúng", "không") thì VNPT hay trả về rỗng, câu từ hai chữ trở lên thì nghe được. Vì vậy máy dặn bà nói trọn câu, và nút Đúng rồi, Nói lại luôn hiện.
- Máy chủ gửi `invert_text = 0`. Để mặc định thì VNPT đổi "một mình" thành "1 mình", làm hỏng phần dò nỗi lòng.
- K-Nối không giữ tiếng nói. Tài liệu VNPT không có tham số yêu cầu "không lưu", nên VNPT giữ bao lâu là theo quy định của VNPT. Cần hỏi Ban tổ chức trước khi dùng với người bệnh thật.
- Người bệnh và bác tài nghe giọng miền Nam, tốc độ 0.9. Các vai khác nghe giọng nữ miền Bắc, tốc độ thường.
- Máy chủ chỉ đọc câu do K-Nối soạn (`spoken.json`, `spoken_forms.json`), câu máy chủ vừa viết (có chữ ký) và lời nhắn ngắn của nhân viên. Sửa lời trong `js/` thì chạy `node cong-cu/xuat-loi-dap.js`.
- VNPT chưa trả lời thì dùng tệp đọc sẵn trong `giong/`, rồi giọng có sẵn trên máy. Tạo lại bộ tệp: `node cong-cu/tao-giong-san.js nam` khi máy chủ đang chạy.
- Không dùng giọng nói để đoán cảm xúc, không xác thực bằng giọng, không bắt chước giọng người thân.

## Bật VNPT eKYC

Dùng để kiểm giấy tờ tài xế Xe 0đ trên máy chủ Python. Xe chưa xác thực tài xế thì không được xếp chở ai.

1. Chép `server/env.example` thành `server/.env` (Git đã bỏ qua tệp này), rồi điền:

   ```
   KNOI_STAFF_KEY=
   KNOI_EKYC_TOKEN_ID=
   KNOI_EKYC_TOKEN_KEY=
   KNOI_EKYC_ACCESS_TOKEN=
   ```

   `KNOI_STAFF_KEY` là khóa tự đặt cho nhân viên. Có khóa VNPT mà thiếu khóa này thì máy chủ từ chối, để người ngoài không mượn khóa VNPT được. Ban tổ chức cấp địa chỉ khác `https://api.idg.vnpt.vn` thì điền thêm `KNOI_EKYC_URL`.
2. Trên Windows, bấm đúp `server/chay.bat`: tệp này tự tải Python, cài thư viện và mở máy chủ. Máy khác thì vào thư mục `server`, chạy `pip install -r requirements.txt` rồi `uvicorn knoi.api:app --env-file .env`.
3. Mở http://localhost:8000/docs, mục **Xe 0đ**, thử `POST /api/vehicles/X1/driver-check` với ảnh hai mặt giấy tờ. Ô `document` phải khớp với ảnh: `bang_lai` là bằng lái, `cccd` là căn cước hoặc CMND. Ô `x-staff-key` điền khóa nhân viên. Kết quả có `"simulated": false` là đang gọi VNPT thật.

| Bước | API của K-Nối | API của VNPT |
|---|---|---|
| Đăng ký xe, xe ở trạng thái chưa xác thực | `POST /api/vehicles` | |
| Gửi ảnh hai mặt bằng lái hoặc CCCD, và ảnh chân dung nếu có | `POST /api/vehicles/{id}/driver-check` | addFile |
| Đọc số giấy tờ, họ tên, hạng, ngày hết hạn | như trên, thử riêng: `POST /api/ekyc/ocr` | 1. OCR |
| Xem ảnh có chụp từ giấy tờ thật không, từng mặt | như trên, thử riêng: `POST /api/ekyc/liveness-card` | 2. Liveness Card |
| Xem ảnh chân dung có phải người thật không | như trên, thử riêng: `POST /api/ekyc/liveness-face` | 3. Liveness Face 2D |
| So ảnh chân dung với ảnh trên giấy tờ | như trên, thử riêng: `POST /api/ekyc/compare` | 6. Compare |
| Nhân viên đối chiếu bản gốc, ghi chú rồi nhận xe | `POST /api/vehicles/{id}/verify` | |

- Ảnh chụp dọc mà VNPT không đọc được thì máy chủ tự xoay rồi gửi lại. Mỗi lần thử là thêm lượt gọi VNPT, nên chụp thẻ nằm ngang, chữ đứng thẳng là đỡ tốn nhất.
- Máy chỉ nêu dấu cần xem lại (`warnings`) và trường cần đối chiếu (`to_review`), không tự duyệt và không tự kết luận giấy giả.
- Số giấy tờ, họ tên, ngày sinh chỉ trả về một lần cho nhân viên, máy chủ không lưu. Ảnh nằm ở VNPT, mã ảnh dùng được 7 ngày.
- Số API theo mục lục file Excel của VNPT. Bốn endpoint thử riêng nằm ở mục **VNPT eKYC** trong `/docs`, không lưu gì.
- Mỗi lượt gọi VNPT eKYC được in ra cửa sổ đang chạy máy chủ: gửi mã loại giấy gì, VNPT trả mã lỗi gì, mất bao lâu. Không in khóa, họ tên hay số giấy tờ. Trên Vercel thì tắt; đặt `KNOI_CALL_LOG` là `1` hoặc `0` để bật, tắt. Mã ở `server/knoi/call_log.py`.
- Thử bằng giao diện: mở http://localhost:8000/kiem-giay-to.html. Chọn ảnh một lần, chạy từng bước hoặc cả bốn.

### Trên web, ai cần xác minh và khi nào

Xác minh đặt đúng chỗ tiền và trách nhiệm đi qua, không bắt mọi người làm như nhau.

| Ai | Khi nào | Nếu chưa xác minh | Gửi gì |
|---|---|---|---|
| Người bệnh, hoặc người nhà đại diện | Trước khi chi tiền quỹ | Cơm, xe, người trò chuyện vẫn duyệt ngay. Tiền quỹ và lời mời nhà hảo tâm phải chờ | Căn cước, chân dung |
| Nhà hảo tâm | Tổng góp từ 5 triệu đồng | Phần góp được giữ, chưa hiện nội dung chuyển khoản. Người bệnh không biết tên | Căn cước, chân dung |
| Bếp 0đ | Một lần, trước bữa nhận nấu thêm đầu tiên | Bữa chưa vào lịch | Căn cước người đại diện, chân dung. Giấy an toàn thực phẩm duyệt riêng, xem dưới |
| Người lái xe | Trước khi chở khách | Chưa được xếp khách | Bằng lái, căn cước, chân dung |

- **Giấy an toàn thực phẩm** do cán bộ an toàn thực phẩm của bệnh viện duyệt, đăng nhập riêng ở `#vao-atp`, vì việc này cần chuyên môn và VNPT eKYC không đọc loại giấy này. Bếp đồng ý thì SmartReader đọc và điền sẵn ngày. Cán bộ kiểm từng mục, ghi ngày hết hạn, duyệt hoặc trả lại kèm lý do. Nhân viên công tác xã hội không duyệt thay được.
- Bếp ăn tập thể không đăng ký kinh doanh thực phẩm có thể không thuộc diện phải có giấy chứng nhận ([khoản 1 Điều 12 Nghị định 15/2018/NĐ-CP](https://luatvietnam.vn/linh-vuc-khac/dieu-kien-an-toan-thuc-pham-doi-voi-bep-an-tap-the-883-96949-article.html)), nhưng vẫn phải đủ điều kiện an toàn. Bếp như vậy thì cán bộ tới xem bếp rồi ghi lại.
- Danh mục kiểm trong `js/an-toan-thuc-pham.js` là bản nháp, cần Khoa Dinh dưỡng duyệt.
- Mức 5 triệu là giả định (`NGUONG_GOP` trong `js/xac-minh.js`), bệnh viện quyết định khi dùng thật.
- Nhân viên công tác xã hội nhập khóa do K-Nối cấp, bấm **Kiểm bằng VNPT eKYC**, xem bản gốc rồi mới bấm xác minh. Ai không gửi ảnh được thì nhân viên bấm **Đã xem bản gốc trực tiếp**.
- **Bằng lái phải hợp với xe.** Hạng và ngày hết hạn được máy điền sẵn khi VNPT đọc được, không thì nhân viên chọn theo bản gốc hoặc theo VNeID của bác tài. Chưa hợp hạng hoặc hết hạn trước ngày đi thì nút nhận xe bị khóa. Luật ở `js/bang-lai.js`, theo Điều 57 và khoản 2 Điều 89 Luật Trật tự, an toàn giao thông đường bộ 2024:

  | Xe | Hạng được lái |
  |---|---|
  | Tới 8 khách (xe 7 chỗ) | B, C1, C, D1, D2, D, E; B1 và B2 cấp trước 1/1/2025 |
  | 9 tới 16 khách (xe 16 chỗ) | D1, D2, D, E |
  | Không được | A1, A, A2, A3 và B1 cấp từ 1/1/2025, vì là hạng xe máy |
- Ảnh và kết quả đọc chỉ nằm trong bộ nhớ của thẻ đang mở: tải lại trang là mất, xác minh xong là xóa.
- Như các phần khác của bản web, các vai phải dùng **cùng một thẻ trình duyệt** (đăng xuất vai này, đăng nhập vai kia). Hai máy khác nhau chưa thấy ảnh của nhau, vì chưa có nơi lưu chung.
- Không muốn dùng giấy tờ thật thì bấm **Dùng giấy tờ mẫu để xem thử**, không cần khóa.
- Chưa có: phát hiện một căn cước dùng cho nhiều hồ sơ. Việc này cần nơi lưu chung giữa các máy.

### Đưa lên Vercel

Web vẫn là trang tĩnh. Phần eKYC chạy bằng một hàm Python, `api/ekyc.py`, gồm đúng bốn API trên và dùng chung mã với `server/knoi`. Các chức năng nhân viên khác không lên mạng.

1. Vào Vercel, Settings, Environment Variables, thêm `KNOI_EKYC_TOKEN_ID`, `KNOI_EKYC_TOKEN_KEY`, `KNOI_EKYC_ACCESS_TOKEN` và `KNOI_STAFF_KEY`, cho cả Production và Preview. Đặt khóa nhân viên khác với khóa trên máy. Thêm `KNOI_EKYC_URL` nếu không dùng địa chỉ mặc định.
2. Đẩy mã lên một nhánh riêng, thử trên bản xem trước rồi mới gộp vào `main`.
3. Mở `/api/ekyc/status`. Ra `{"simulated":false,"needs_key":true}` là khóa đã nhận. Sau đó mở `/kiem-giay-to.html`.

- Đổi biến môi trường thì phải Redeploy mới có hiệu lực.
- Hàm chạy ở Singapore, tối đa 60 giây mỗi lần. Giấy tờ thật sẽ đi qua máy chủ này trước khi tới VNPT, nên bản trên Vercel chỉ để thử với giấy tờ của người đã đồng ý.
- Giấy tờ tùy thân và khuôn mặt được gửi sang VNPT, nên phải hỏi tài xế đồng ý trước.

## Bật VNPT SmartBot

Dùng cho khung Hỗ trợ của cả năm vai, mục AI lắng nghe, bản nháp cho chị Thu và giọng đọc. Ngoài ba khóa còn cần **mã bot**, vì SmartBot trả lời theo con bot do mình tạo.

1. Đăng nhập https://console-smartbot.vnpt.vn, bấm **Tạo bot**, chọn mẫu **Trợ lý GenAI**, ngôn ngữ Tiếng Việt, rồi chép mã bot (Bot id).
2. Vào **Cài đặt**, **Tri thức nâng cao**, bật cho phép truyền prompt. Không bật thì bot không nhận lời dặn của K-Nối.
3. Điền vào `server/.env`, hoặc vào Vercel, Settings, Environment Variables:

   ```
   KNOI_SMARTBOT_TOKEN_ID=
   KNOI_SMARTBOT_TOKEN_KEY=
   KNOI_SMARTBOT_ACCESS_TOKEN=
   KNOI_SMARTBOT_BOT_ID=
   ```

   Sửa `.env` thì tắt máy chủ rồi chạy lại. Sửa trên Vercel thì Redeploy.
4. Mở `/api/smartbot/status`. Ra `{"ready":true,"missing":[]}` là đủ khóa. Rồi mở http://localhost:8000/docs, mục **VNPT SmartBot**, thử `POST /api/smartbot/chat`.
5. Trên web, câu do SmartBot viết có dòng "VNPT SmartBot trả lời". Hiện "Câu soạn sẵn" là chưa nối được, xem lý do ở cửa sổ dòng lệnh hoặc bảng điều khiển của trình duyệt.

Một câu gõ vào đi qua bốn bước:

1. **Luật chặn trên web** (`js/hoi-dap.js`, `js/doc-long.js`): lời nguy cấp, cấp cứu, bỏ điều trị, thuốc men thì đáp bằng câu đã soạn và đưa tới người thật.
2. **Máy chủ** dò lời nguy cấp thêm một lần, che số điện thoại, số giấy tờ, email, rồi gắn lời dặn theo vai (`server/knoi/smartbot_prompts.py`).
3. **SmartBot** trả lời. Máy chủ gom đủ câu rồi mới đưa ra, không cho chữ chạy dần.
4. **Soát câu của máy** (`review` trong `server/knoi/smartbot.py`): có liều thuốc hoặc hứa khỏi bệnh thì bỏ cả câu trả lời, có số điện thoại lạ hay đường dẫn thì bỏ câu chứa nó.

- Người bệnh không có khóa nhân viên nên địa chỉ này mở cho mọi người, có giới hạn 600 chữ mỗi câu và 40 lượt mỗi phút cho một địa chỉ mạng. Giới hạn đếm trong bộ nhớ, chỉ là hàng rào thô.
- Sửa `js/hoi-dap.js`, `js/api-vnpt.js`, `js/luong.js` hoặc `js/tam-su.js` thì chạy `node cong-cu/xuat-loi-dap.js`, để SmartBot biết cùng những điều đó.
- Bot làm theo kịch bản thì tạo biến `vai` trên VNPT để rẽ nhánh: `nha`, `be`, `benh`, `phong`, `bep`, `xe`, `tam`, `duan`.
- **Giọng đọc** xem mục "Bật VNPT SmartVoice". Phần "Thiết lập giọng" trên trang VNPT chỉ áp dụng cho bot thoại; bot chữ không trả âm thanh, nên máy chủ gọi thẳng dịch vụ giọng đọc.
- Máy chủ chỉ đọc câu soạn sẵn, câu SmartBot vừa viết, và lời nhắn ngắn của nhân viên (có giới hạn lượt), để người ngoài không mượn khóa đọc chữ tùy ý.
- Bot mẫu GenAI chỉ tin kho tài liệu của nó: sự việc để trong lời dặn thì nó đáp "chưa có thông tin", còn lời kể thì nó coi là câu tra cứu. Vì vậy máy chủ bọc lại từng câu (`told` trong `smartbot_prompts.py`): câu hỏi đi kèm sự việc của đúng vai, lời kể đi kèm cách đáp.
- **Lời dặn và câu soạn sẵn ở mục AI lắng nghe là bản nháp**, cần người làm tâm lý lâm sàng rà lại trước khi dùng với người bệnh thật. Mục này không thay được tham vấn viên.

## Bật VNPT SmartReader

Đọc ba loại giấy: bảng kê viện phí, giấy hộ nghèo hoặc cận nghèo, giấy an toàn thực phẩm của bếp. Khóa của SmartReader là bộ riêng, khóa eKYC và SmartBot không gọi được.

1. Điền vào `server/.env`:

   ```
   KNOI_SMARTREADER_TOKEN_ID=
   KNOI_SMARTREADER_TOKEN_KEY=
   KNOI_SMARTREADER_ACCESS_TOKEN=
   ```

2. Tắt rồi chạy lại `server\chay.bat`, vì máy chủ chỉ đọc `.env` lúc khởi động.
3. Mở `/api/smartreader/status`. Ra `{"ready":true,"missing":[]}` là đủ khóa.
4. Trên Vercel: thêm đúng ba biến đó ở **Settings, Environment Variables**, rồi **Redeploy**.

**Giấy đi như thế nào**

1. Người nhà vào mục **Giấy tờ** ở thanh dưới điện thoại, chụp hai tờ, đánh dấu đồng ý rồi bấm gửi. Máy đọc ngay, không đợi nhân viên. Tờ nào đọc không rõ thì người nhà được nhờ chụp lại liền.
2. Máy chủ gọi `addFile`, rồi `ocr/scan-table` (bảng kê, giấy hộ nghèo) hoặc `ocr/scan` (giấy an toàn thực phẩm).
3. Luật của K-Nối trong `server/knoi/reader.py` xếp lại dòng theo tọa độ (ảnh nghiêng vài độ vẫn đúng dòng), lấy trường, rồi tự kiểm: các phần cộng lại có đúng tổng, hai chỗ ghi tổng có giống nhau, tên người bệnh có trên giấy, giấy còn hạn tới ngày vào viện.
4. Trường nào dưới 85%, do máy suy ra, hoặc dính vào phép kiểm bị lệch thì nhân viên xem lại. Loại hộ lấy theo ô đánh dấu X, không lấy theo tiêu đề, vì mẫu in sẵn cả "hộ nghèo, hộ cận nghèo".
5. Nhân viên bấm **Đã đối chiếu bản gốc** thì số mới vào hồ sơ, mạng tri thức tính lại quyền lợi BHYT chưa dùng, và ảnh được xóa. Nhật ký ghi số giây và trường nào người đã sửa.

**Nên biết**

- **VNPT có hạn mức lượt đọc.** Ngày 01/01/2027, sau khoảng 55 lượt đọc trong chừng 10 phút thì VNPT báo `Rate limit exceed` (mã 401, giống lỗi sai khóa). Gặp vậy thì màn hình báo hết lượt và nhân viên gõ tay theo ảnh. Mỗi tờ giấy tốn một lượt.
- Không dùng SmartReader cho căn cước, bằng lái (eKYC lo), bệnh án, và không kết luận giấy thật hay giả.
- Để trình diễn: in `server/ml/papers/giay-mau-An-Tam.pdf` ra giấy rồi chụp. Số trên giấy khớp với hồ sơ An Tâm.
- Đo lại: `python -m ml.papers.evaluate --goi` trong thư mục `server`. Hết lượt thì lệnh dừng và giữ phần đã có, lần sau chạy tiếp.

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
  js/gap-mat.js              Gia đình cho gặp mặt thì mới hiện tên, ảnh, số điện thoại; nhờ phòng hẹn
  js/ung-dung.js             Vẽ màn hình, xử lý thao tác, giữ phiên trong thẻ trình duyệt
  js/kich-ban-demo.js        Câu chuyện 7 bước của An Tâm
  js/luong.js                Năm vai, năm luồng: định nghĩa từng bước và cách xử lý khi các vai chạm nhau
  js/cau-hoi.js              Bốn câu hỏi thăm, lời đọc phiếu và điểm đón
  js/doc-long.js             Câu hỏi mở về tinh thần: tạm xếp mức nặng lòng từ lời kể, kèm căn cứ
  js/hoi-dap.js, js/ho-tro.js  Khung Hỗ trợ 24/7: câu hỏi, lời đáp, luật chặn và giao diện
  js/nguoi-that.js           Nhắn với chị Thu, và màn hình Tin nhắn của chị
  js/tam-su.js               AI lắng nghe trong lúc chờ: luật chặn, câu soạn sẵn, bài thở
  js/doc-giay.js             Đọc giấy bằng SmartReader: màn hình gửi ảnh và bảng đối chiếu
  js/api-vnpt.js             Bốn API VNPT làm gì, không làm gì, ai chốt: mô tả một chỗ, dùng ở mọi nơi
  js/goi-smartbot.js         Gọi máy chủ hỏi SmartBot, dùng chung cho tâm sự và hỏi đáp
  js/cau-hinh.js             Mã công khai cho đăng nhập Google và SMS
  js/an-toan-thuc-pham.js    Cán bộ an toàn thực phẩm duyệt giấy của bếp
  js/xac-minh.js             Xác minh người bệnh, nhà hảo tâm, bếp, người lái: gửi ảnh và kiểm
  js/goi-ekyc.js             Gọi máy chủ kiểm giấy tờ, thu nhỏ và xoay ảnh
  js/giong-doc.js            Nói ra tiếng: SmartVoice, tệp đọc sẵn, rồi giọng trên máy
  js/giong-xe.js             Xe chạy tới đâu máy tự đọc tới đó, khớp đồng hồ của chuyến xe
  js/thu-am.js               Thu tiếng từ micro, tự dừng khi ngưng nói, gửi chép lời
  js/hieu-loi.js             Hiểu câu bà nói cho ba câu có lựa chọn, và đúng hay chưa đúng
  js/noi-chuyen.js           Vòng hỏi, nghe, đọc lại, xác nhận; nói để máy gõ
  api/smartvoice.py          Hàm trên Vercel gọi VNPT SmartVoice
  api/ekyc.py                Hàm trên Vercel gọi VNPT eKYC, cấu hình ở vercel.json và requirements.txt
  api/smartbot.py            Hàm trên Vercel gọi VNPT SmartBot
  api/smartreader.py         Hàm trên Vercel gọi VNPT SmartReader
  js/ngon-ngu.js             Bộ chuyển ngữ VN | EN
  js/tieng-anh.js            Từ điển Việt sang Anh, sửa câu tiếng Anh ở đây
  js/khu.js                  Mỗi vai một khu màn hình riêng, và khu Về dự án
  js/nguoi-ve.js             Hình vẽ năm vai ở trang đầu, vẽ bằng SVG
  js/tranh-ve.js             Ô chữ cái đầu tên và ảnh đầu trang
cong-cu/                     Kiểm thử bản web, chép lời soạn sẵn sang máy chủ, tạo tệp đọc sẵn
kiem-giay-to.html            Trang thử bốn API eKYC, kèm js/ và css/ cùng tên
do-giong.html                Trang thử và đo giọng nói, kèm js/ và css/ cùng tên
rieng-tu.html                Điều khoản và quyền riêng tư, bản tĩnh cho Google
img/                         Ảnh đội ngũ, và ảnh minh họa do AI tạo, không phải người bệnh thật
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
  reader.py                  Đọc giấy bằng VNPT SmartReader, lấy trường và tự kiểm
  reader_api.py              Địa chỉ đọc giấy, giới hạn lượt
  vnpt.py                    Phần dùng chung khi gọi dịch vụ VNPT
  ekyc.py                    Kiểm giấy tờ tài xế bằng VNPT eKYC
  ekyc_api.py                Bốn địa chỉ thử eKYC, dùng chung cho máy này và Vercel
  smartbot.py                Hỏi VNPT SmartBot, gom câu và soát câu trả lời
  voice.py                   Nghe và nói bằng VNPT SmartVoice
  voice_api.py               Địa chỉ nghe và nói, giới hạn lượt
  smartbot_prompts.py        Lời dặn SmartBot cho từng vai
  smartbot_api.py            Địa chỉ hỏi SmartBot, giới hạn lượt
  api.py                     Các API
server/ml/                   Dữ liệu huấn luyện, huấn luyện, đo chất lượng
server/tests/                Kiểm thử
```

Các tệp trong `js/` dùng chung biến toàn cục, nên phải nạp đúng thứ tự ghi trong `index.html`.

## Còn thiếu trước khi dùng thật

- Nơi lưu chung cho tin nhắn, để người bệnh ở nhà và chị Thu ở bệnh viện nhắn được cho nhau, và chị Thu biết có tin mới khi đang tắt trang.
- Đăng nhập thật cho nhân viên và người bệnh, có kiểm quyền ở máy chủ. Hiện trang web chỉ chặn vai trên giao diện, máy chủ có một khóa chung cho nhân viên.
- Cơ sở dữ liệu. Trên web, dữ liệu nằm trong thẻ trình duyệt và mất khi đóng thẻ. Trên máy chủ, dữ liệu nằm trong bộ nhớ và mất khi tắt.
- Nối phần còn lại của trang web với máy chủ.
- Hỏi nơi cấp để xác minh giấy tờ.
- Cán bộ BHYT rà lại các điều khoản trong `policies.json` và `ontology.json`.
- Chuyên gia tâm lý hoặc nhân viên công tác xã hội rà bốn mức nặng lòng, ngưỡng báo khẩn, lời dặn và câu soạn sẵn ở phần tâm sự.
- Câu nói thật của người bệnh, có đồng ý và đã che danh tính, để huấn luyện và đo lại.
- Một bệnh viện đồng ý chạy thử. Đội chưa ký với bệnh viện nào; đầu năm 2027 đội xin gặp phòng Công tác xã hội để đề xuất chạy thử ở một khoa.

## Đội ngũ

Phan Khắc Anh Tuấn (Founder), Dịp Minh Châu (CEO), Nguyễn Vũ Thanh Giang (CTO), Phạm Đình Quang (COO), Nguyễn Ngọc Đường Nghi (CFO). Xem thêm: https://knoi.io.vn/#doi-ngu
