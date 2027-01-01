# Đọc giấy bằng VNPT SmartReader: kết quả đo

23 ảnh giấy mẫu do đội tự tạo (`make.py`), có ảnh nghiêng, mờ, thiếu sáng và con dấu đè lên chữ. VNPT SmartReader đọc thật. Luật lấy trường được chỉnh trên một bộ 30 ảnh khác rồi mới chấm bộ này. Còn 7 ảnh chưa đo vì hết lượt gọi VNPT.

Chưa có giấy thật của người bệnh. Ảnh được làm nghiêng, làm mờ bằng máy tính chứ không phải chụp bằng điện thoại, nên số này chưa thay được thử nghiệm ở bệnh viện.

| Chỉ số | Kết quả |
|---|---|
| Trường đọc đúng | 87/99 |
| Trường phải nhờ người xem | 30/99 |
| Đọc sai mà máy không báo | 0 |
| Phép kiểm cho kết luận đúng | 71/76 |
| Thời gian mỗi trang | giữa 1.4 giây, lâu nhất 4.7 giây |

## Theo từng trường

| Giấy | Trường | Đúng | Nhờ người xem |
|---|---|---|---|
| Giấy hộ nghèo, cận nghèo | Chủ hộ | 4/8 | 5 |
| Giấy hộ nghèo, cận nghèo | Loại hộ | 6/8 | 2 |
| Giấy hộ nghèo, cận nghèo | Hiệu lực đến | 6/8 | 6 |
| Bảng kê viện phí | Tổng chi phí | 15/15 | 3 |
| Bảng kê viện phí | BHYT trả | 15/15 | 3 |
| Bảng kê viện phí | Người bệnh trả | 14/15 | 7 |
| Bảng kê viện phí | Cùng chi trả | 13/15 | 2 |
| Bảng kê viện phí | Tự trả | 14/15 | 2 |

## Theo chất lượng ảnh

| Ảnh | Đúng |
|---|---|
| Rõ, thẳng | 20/21 |
| Nghiêng 5 đến 8 độ | 12/21 |
| Mờ | 21/21 |
| Thiếu sáng | 17/18 |
| Nghiêng, mờ, thiếu sáng | 17/18 |

## Chỗ sai

- `giay_ho-02.jpg`, loai_ho: cần Hộ nghèo, máy ra None, có báo
- `giay_ho-02.jpg`, hieu_luc_den: cần 31/12/2027, máy ra None, có báo
- `giay_ho-02.jpg`, kiem:con_han: cần True, máy ra None
- `giay_ho-04.jpg`, ho_ten: cần Ngô Hữu Lan, máy ra Ngô Hữu Lan n, có báo
- `giay_ho-05.jpg`, ho_ten: cần Bùi Minh Dũng, máy ra Bùi Minh Dũn T, có báo
- `giay_ho-06.jpg`, ho_ten: cần Võ Minh Lan, máy ra Võ Minh Lan I, có báo
- `giay_ho-07.jpg`, ho_ten: cần Trần Minh Sơn, máy ra Trần Minh Sơn D, có báo
- `giay_ho-07.jpg`, loai_ho: cần Hộ nghèo, máy ra None, có báo
- `giay_ho-07.jpg`, hieu_luc_den: cần 31/12/2027, máy ra None, có báo
- `giay_ho-07.jpg`, kiem:con_han: cần True, máy ra None
- `bang_ke-07.jpg`, nguoi_benh: cần 13792800, máy ra None, có báo
- `bang_ke-07.jpg`, cung_tra: cần 1882800, máy ra 0, có báo
- `bang_ke-07.jpg`, tu_tra: cần 11910000, máy ra None, có báo
- `bang_ke-07.jpg`, kiem:cong_tong: cần True, máy ra None
- `bang_ke-07.jpg`, kiem:cong_benh: cần True, máy ra None
- `bang_ke-12.jpg`, cung_tra: cần 3044600, máy ra 7440000, có báo
- `bang_ke-12.jpg`, kiem:cong_benh: cần True, máy ra False
