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

## Tra cứu quyền lợi

- Câu hỏi trong phạm vi: 22. Đúng ngay kết quả đầu: 0,82. Có trong 3 kết quả đầu: 0,91.
- Câu hỏi ngoài phạm vi: 6. Từ chối trả lời đúng: 6.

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
