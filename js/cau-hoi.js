/* Bốn câu hỏi thăm và lời đọc to của từng câu.
   Trang web và api/doc-to.js dùng chung tệp này, nên câu bà thấy và câu bà nghe luôn khớp nhau. */

const HOI = [
  {
    t: (ngay, dot) =>
      `Dạ con chào bà, con là trợ lý tự động của phòng Công tác xã hội. ${ngay} An Tâm vào viện hóa trị đợt ${dot}. Tiền viện phí lần này nhà mình lo tới đâu rồi bà?`,
    o: ['Lo đủ rồi', 'Còn thiếu một ít', 'Chưa biết xoay đâu ra'],
  },
  {
    t: () => 'Lần này hai bà cháu từ Đồng Xoài lên viện bằng gì ạ?',
    o: ['Có người nhà chở', 'Đi xe khách', 'Chưa biết đi bằng gì'],
  },
  { t: () => 'Tuần rồi trong lòng bà nặng nề cỡ nào ạ? 0 là nhẹ nhõm, 10 là quá sức chịu.' },
  {
    t: () => 'Có lúc nào bà tính cho An Tâm nghỉ điều trị không ạ?',
    o: ['Không', 'Có lúc cũng nghĩ', 'Đang tính cho nghỉ'],
  },
];

/* câu đáp ngắn sau câu trả lời thứ i của câu n: ghi nhận việc cụ thể, không hô hào */
const dap = (n, i) =>
  [
    ['', 'Dạ con ghi lại rồi. Phần còn thiếu để phòng tính cùng bà. ', 'Dạ con ghi lại rồi. Chuyện tiền để phòng tính cùng bà. '],
    ['', 'Dạ, đi xe khách lúc cháu đang mệt thì cực lắm. Để phòng tìm xe cho hai bà cháu. ', 'Dạ, để phòng tìm xe cho hai bà cháu. '],
  ][n]?.[i] || (n === 2 && i >= 7 ? i + ' trên 10 là nặng lắm rồi. Con cảm ơn bà đã nói ra. ' : '');

const THU = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

/* Lời đọc của câu q. truoc là câu trả lời ngay trước đó, ngay dạng 2027-01-04.
   Trả về '' khi tham số lạ, để không ai mượn đường này đọc chữ khác. */
const loiDoc = (q, truoc = 0, ngay = '', dot = 0) => {
  if (!Number.isInteger(q) || !HOI[q] || !Number.isInteger(truoc) || truoc < 0 || truoc > 10) return '';
  let khi = 'Sắp tới';
  if (ngay) {
    const d = new Date(ngay + 'T12:00:00Z');
    if (!/^\d{4}-\d\d-\d\d$/.test(ngay) || isNaN(d)) return '';
    khi = `${THU[d.getUTCDay()]} này, ngày ${d.getUTCDate()} tháng ${d.getUTCMonth() + 1},`;
  }
  if (q === 0 && !(Number.isInteger(dot) && dot > 0 && dot < 21)) return '';
  const o = HOI[q].o?.map((x) => x[0].toLowerCase() + x.slice(1));
  return (
    (q ? dap(q - 1, truoc) : '') +
    HOI[q].t(khi, dot) +
    (o ? ` Bà chọn giúp con: ${o.slice(0, -1).join(', ')}, hay ${o.at(-1)}.` : ' Bà kéo thanh rồi bấm gửi nha.')
  );
};

if (typeof module !== 'undefined') module.exports = { HOI, dap, loiDoc };
