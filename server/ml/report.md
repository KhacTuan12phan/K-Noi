# Kết quả đo

Sinh bởi `python -m ml.evaluate`. Mọi câu thử và câu hỏi đều do nhóm tự soạn với trợ giúp của AI, **không phải lời người bệnh thật**. Các con số cho biết quy trình đo chạy được, chưa chứng minh chất lượng khi dùng ở bệnh viện.

## Đọc tín hiệu từ lời người bệnh

Huấn luyện trên 224 câu, kiểm tra trên 150 câu soạn riêng.

| Tín hiệu | Đúng khi báo | Bắt được | F1 mô hình | Khoảng tin cậy 95% | F1 dò từ khóa |
|---|---|---|---|---|---|
| Thiếu tiền điều trị | 0,82 | 0,62 | 0,71 | 0,56 đến 0,82 | 0,66 |
| Khó đi lại | 0,77 | 0,82 | 0,79 | 0,67 đến 0,9 | 0,69 |
| Đang nặng lòng | 0,71 | 0,65 | 0,68 | 0,51 đến 0,82 | 0,36 |
| Có ý dừng điều trị | 0,86 | 0,76 | 0,81 | 0,68 đến 0,9 | 0,4 |
| **Trung bình** | | | **0,747** | 0,68 đến 0,8 | **0,528** |

Tỷ lệ báo nhầm trên câu không có tín hiệu: mô hình 0,31, dò từ khóa 0,5.

### Ma trận nhầm lẫn của mô hình

Mỗi dòng đếm đủ 150 câu. Một câu có thể mang nhiều tín hiệu.

| Tín hiệu | Bắt đúng (TP) | Báo nhầm (FP) | Bỏ sót (FN) | Đúng khi không báo (TN) |
|---|---|---|---|---|
| Thiếu tiền điều trị | 23 | 5 | 14 | 108 |
| Khó đi lại | 23 | 7 | 5 | 115 |
| Đang nặng lòng | 17 | 7 | 9 | 117 |
| Có ý dừng điều trị | 25 | 4 | 8 | 113 |

- Báo nhầm: 15/48 câu không có tín hiệu bị báo có ít nhất một tín hiệu.
- Bỏ sót hoàn toàn: 22/102 câu có tín hiệu nhưng mô hình không báo gì.

Bộ thử tăng từ 56 lên 150 câu ngày 1/1/2027 theo góp ý của mentor. 94 câu mới được gắn nhãn trước khi cho mô hình đọc, 12 câu gần giống tập huấn luyện đã bị thay, và chỉ đo một lần; mô hình và ngưỡng giữ nguyên. Trên 56 câu cũ, trung bình là 0,736 và ý dừng điều trị là 0,87: thêm câu thử không làm mô hình giỏi hơn, chỉ làm con số đáng tin hơn.

Nhãn do nhóm tự gắn, chưa được người có chuyên môn rà soát.

## Tra cứu quyền lợi

- Câu hỏi trong phạm vi: 22. Đúng ngay kết quả đầu: 0,86. Có trong 3 kết quả đầu: 0,91.
- Câu hỏi ngoài phạm vi: 6. Từ chối trả lời đúng: 6.

## Mạng ngữ nghĩa

20 tình huống tự soạn, mỗi tình huống có một ngày khám. 12 tình huống thuộc nhóm đổi mức hưởng từ 01/01/2026.

| Cách chọn điều khoản | Đúng | Đúng ở nhóm đổi mức hưởng |
|---|---|---|
| Tìm theo chữ, không xét ngày | 12/20 | 6/12 |
| Tìm theo chữ, có lọc ngày hiệu lực | 16/20 | 10/12 |
| Đi trên mạng ngữ nghĩa | 20/20 | 12/12 |

Mạng nhận loại giấy tờ, hai cách kia nhận câu hỏi. Mạng đúng hết là do luật được khai đúng, nên con số này đo cái giá của việc chỉ tìm theo chữ, không đo chất lượng đọc giấy tờ. Sai sót khi dùng thật sẽ đến từ bước đọc giấy tờ và bước nhập điều khoản.

Mạng của dữ liệu mẫu có 80 nút, 144 cạnh, 15 loại nút, 22 loại quan hệ (gồm 4 nút dịch vụ VNPT, không tham gia suy luận). Dựng mạng cho 1.000 ca mất 21 ms, suy luận một ca mất 0,7 ms trên máy đo.

## Dàn lịch bếp

| Cách làm | Suất thiếu trong 7 ngày | Số lần đổi ca |
|---|---|---|
| Lịch cũ | 2140 | 0 |
| Thuật toán đang dùng | 503 | 8 |
| Tối ưu, cùng số lần đổi | 503 | 8 |
| Tối ưu, không giới hạn | 341 | 13 |

Trên 60 lịch ngẫu nhiên, thuật toán đang dùng đạt trung bình 98,7% mức cải thiện tối đa với cùng số lần đổi ca, thấp nhất 92,6%.

## Ghép xe

Ưu tiên nguy cơ chở được 18/26 người. Nếu chỉ lo lấp đầy xe thì được 19 người. Nhóm chọn ưu tiên nguy cơ và chấp nhận phần chênh này.
