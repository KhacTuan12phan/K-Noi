# Kết quả đo

Sinh bởi `python -m ml.evaluate`. Mọi câu thử và câu hỏi đều do nhóm tự soạn với trợ giúp của AI, **không phải lời người bệnh thật**. Các con số cho biết quy trình đo chạy được, chưa chứng minh chất lượng khi dùng ở bệnh viện.

## Đọc tín hiệu từ lời người bệnh

Huấn luyện trên 224 câu, kiểm tra trên 56 câu soạn riêng.

| Tín hiệu | Đúng khi báo | Bắt được | F1 mô hình | F1 dò từ khóa |
|---|---|---|---|---|
| Thiếu tiền điều trị | 0,73 | 0,57 | 0,64 | 0,67 |
| Khó đi lại | 0,67 | 0,91 | 0,77 | 0,8 |
| Đang nặng lòng | 0,64 | 0,7 | 0,67 | 0,5 |
| Có ý dừng điều trị | 0,91 | 0,83 | 0,87 | 0,45 |
| **Trung bình** | | | **0,736** | **0,605** |

Tỷ lệ báo nhầm trên câu không có tín hiệu: mô hình 0,39, dò từ khóa 0,56.

### Ma trận nhầm lẫn của mô hình

Mỗi dòng đếm đủ 56 câu. Một câu có thể mang nhiều tín hiệu.

| Tín hiệu | Bắt đúng (TP) | Báo nhầm (FP) | Bỏ sót (FN) | Đúng khi không báo (TN) |
|---|---|---|---|---|
| Thiếu tiền điều trị | 8 | 3 | 6 | 39 |
| Khó đi lại | 10 | 5 | 1 | 40 |
| Đang nặng lòng | 7 | 4 | 3 | 42 |
| Có ý dừng điều trị | 10 | 1 | 2 | 43 |

- Báo nhầm: 7/18 câu không có tín hiệu bị báo có ít nhất một tín hiệu.
- Bỏ sót hoàn toàn: 7/38 câu có tín hiệu nhưng mô hình không báo gì.

Số câu còn ít và nhãn chưa được người có chuyên môn rà soát.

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
