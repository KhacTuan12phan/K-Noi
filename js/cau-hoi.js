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
  /* câu hỏi mở: bà kể sao cũng được, máy tạm xếp mức ở js/doc-long.js. them: hỏi thêm một lần khi lời kể chưa đủ để xếp */
  {
    t: () => 'Tuần rồi trong lòng bà thế nào ạ? Bà kể sao cũng được, con ghi lại cho chị Thu.',
    them: 'Dạ, bà kể thêm chút được không ạ? Bà ăn ngủ ra sao, có chuyện gì làm bà lo không?',
  },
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
    /* 0 tới 3 là mức máy tạm xếp, không nói mức cho bà nghe; 4 là bà chưa muốn kể; 5 là máy chưa hiểu */
    ['', '', 'Dạ con ghi lại rồi. Chị Thu sẽ hỏi thăm bà thêm. ', 'Dạ, con cảm ơn bà đã nói ra. Chị Thu sẽ gọi nói chuyện với bà. ', 'Dạ không sao đâu bà. Khi nào muốn nói thì bà bấm Gặp chị Thu. ', 'Dạ, con chưa hiểu hết nên chuyển nguyên lời bà cho chị Thu. Thấy không ổn thì bà gọi 115, hoặc nhờ người thân qua liền nha. '],
  ][n]?.[i] || '';

const THU = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

/* Lời đọc của câu q. truoc là câu trả lời ngay trước đó, ngay dạng 2027-01-04, them = 1 là câu hỏi thêm.
   Trả về '' khi tham số lạ, để không ai mượn đường này đọc chữ khác. */
const loiDoc = (q, truoc = 0, ngay = '', dot = 0, them = 0) => {
  if (!Number.isInteger(q) || !HOI[q] || !Number.isInteger(truoc) || truoc < 0 || truoc > 5) return '';
  if (them) return HOI[q].them || '';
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
    (o ? ` Bà chọn giúp con: ${o.slice(0, -1).join(', ')}, hay ${o.at(-1)}.` : ' Bà cứ nói, hoặc nhờ An Tâm gõ giúp nha.')
  );
};

if (typeof module !== 'undefined') module.exports = { HOI, dap, loiDoc };
