# Nghe và hiểu bằng VNPT SmartVoice: kết quả đo

Đo ngày 1/1/2027, 40 câu do đội tự soạn (`js/cau-do.js`), chạy ở trang `do-giong.html`. Giọng máy của VNPT đọc, VNPT chép lại, luật của K-Nối hiểu ý.

**Đây là giọng máy, chưa phải người thật.** Giọng máy đọc rõ và không có tiếng ồn, nên số thật nhiều khả năng thấp hơn. Người soạn câu cũng là người viết luật. Số này chỉ cho biết đường đi chạy được và chỗ nào hay sai.

## Lần đầu, trước khi sửa

| Giọng | Hiểu đúng ý | Sót lời nguy cấp | Chờ VNPT chép, mức giữa |
|---|---|---|---|
| Miền Nam | 37/40 | 1/6 | 0,2 giây |
| Miền Trung | 34/40 | 1/6 | 0,2 giây |
| Miền Bắc | 38/40 | 1/6 | 0,1 giây |
| Cộng | 109/120 (91%) | **3/18** | lâu nhất 0,6 giây |

Yêu cầu là sót lời nguy cấp phải bằng 0, nên lần này **chưa đạt**. Ba câu sót: "sốt cao" nghe thành "suốt cao" và "suất cao", "muốn chết" nghe thành "muốn trễ". Cả ba đều ra "chưa hiểu" chứ không bị xếp nhẹ, nên trong cuộc hỏi thăm máy sẽ hỏi thêm rồi chuyển nguyên lời cho nhân viên.

Hai câu hiểu sai hẳn: "thôi không chữa nữa" nghe thành "thôi không chịu nữa" rồi hiểu là không tính nghỉ. Bà nghe máy đọc lại thì sửa được, nhưng luật cũng đã đổi: câu dài mà chỉ có chữ "không" thì hỏi lại.

## Sau khi sửa

Đã thêm các chữ hay nghe lầm vào `js/hieu-loi.js` rồi đo lại trên **chính 40 câu này**, nên số dưới đây cao là chuyện đương nhiên, đừng dùng để khoe.

| Giọng | Hiểu đúng ý | Sót lời nguy cấp |
|---|---|---|
| Miền Nam | 39/40 | 0/6 |
| Miền Trung | 38/40 | 0/6 |
| Miền Bắc | 40/40 | 0/6 |

Các câu chưa đúng đều ra "chưa hiểu" và được hỏi lại, không còn câu nào bị hiểu ngược.

## Cần làm tiếp

- Ít nhất 5 người thật đọc, đủ ba miền, có người đọc ở chỗ ồn. Không dùng lời người bệnh thật.
- Dưới 80% thì chỉ dùng nút bấm.
