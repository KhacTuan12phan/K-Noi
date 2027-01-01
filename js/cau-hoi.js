/* Bốn câu hỏi thăm và lời đọc to của từng câu.
   Cũng là lời đọc phiếu và điểm đón. Câu nào có chỗ trống (ngày, giờ, nơi, số tiền) thì cong-cu/xuat-loi-dap.js chép khuôn
   sang máy chủ, để máy chủ chỉ đọc những câu này. Sửa xong thì chạy lại lệnh đó. */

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

/* câu khép lại sau bốn câu hỏi. khi: lúc chị Thu sẽ gọi */
const LOI_KET = (khi) =>
  `Con cảm ơn bà đã nói thật. Chị Thu ở phòng Công tác xã hội sẽ gọi cho bà ${khi} để tính cùng hai bà cháu. Nếu An Tâm sốt, khó thở hoặc chảy máu, bà gọi 115 hoặc nhờ người đưa cháu tới cơ sở y tế gần nhất ngay.`;

/* Lời đọc phiếu: cơm ở đâu, xe đón mấy giờ, viện phí còn thiếu bao nhiêu */
const LOI_PHIEU = {
  dau: () => 'Dạ, con đọc phiếu của hai bà cháu.',
  com: (x) => `Phiếu cơm có ${x.suat} suất, món ${x.mon}, ở ${x.bep}. Ăn từ chiều ${x.ngay}.`,
  xe: (x) => `Xe miễn phí đón hai bà cháu ở ${x.noi}, lúc ${x.gio}, ${x.ngay}.`,
  xeCho: () => 'Xe thì phòng đang xếp chuyến, có giờ là con báo bà ngay.',
  thieu: (x) => `Viện phí còn thiếu ${x.tien}, phòng đang mời nhà hảo tâm góp tiếp. Bà cứ đưa An Tâm vào viện đúng hẹn.`,
  du: () => 'Viện phí lần này nhà mình không phải đóng thêm.',
  cho: () => 'Viện phí đang chờ phòng xem căn cước của bà. Bà cứ đưa An Tâm vào viện đúng hẹn.',
  ban: () => 'Sẽ có người gọi trò chuyện với bà. Lúc nào không muốn nữa, bà cứ nói.',
  cuoi: () => 'Có gì chưa rõ, bà bấm Gặp chị Thu nha.',
};
/* x: { com, xe, tien, ban }, phần nào không có thì bỏ trống */
const loiPhieu = (x) =>
  [
    LOI_PHIEU.dau(),
    x.com && LOI_PHIEU.com(x.com),
    x.xe && (x.xe.gio ? LOI_PHIEU.xe(x.xe) : LOI_PHIEU.xeCho()),
    x.tien && LOI_PHIEU[x.tien.k](x.tien),
    x.ban && LOI_PHIEU.ban(),
    LOI_PHIEU.cuoi(),
  ]
    .filter(Boolean)
    .join(' ');
/* giờ 14:30 thành "14 giờ 30 phút", ngày thành "thứ Hai, ngày 4 tháng 1", để máy đọc đúng */
const docGio = (t) => {
  const [g, p] = t.split(':').map(Number);
  return p ? `${g} giờ ${p} phút` : `${g} giờ`;
};
const docNgayThu = (d) => `${THU[d.getDay()].toLowerCase().replace(/ (hai|ba|tư|năm|sáu|bảy)$/, (x) => ' ' + x[1].toUpperCase() + x.slice(2))}, ngày ${d.getDate()} tháng ${d.getMonth() + 1}`;
/* Lời đọc cho bác tài: đang lái thì không nhìn điện thoại. Chỉ có tên gọi, nơi và giờ đón, không có bệnh */
const LOI_DON = {
  ke: (k) => `Điểm đón kế tiếp: ${k.noi}, lúc ${k.gio}.`,
  keXa: (k) => `Điểm đón kế tiếp: ${k.noi}, còn ${k.km} cây số, tới lúc ${k.gio}.`,
  cho: (k) => `Có ${k.nha} gia đình chờ ở đó.`,
  toi: (k) => `Tới ${k.noi} rồi, ${k.gio}.`,
  don: (k) => `Đón ${k.ten}, ${k.cho} chỗ.`,
  nga: () => 'Khách cần ghế ngả.',
  het: () => 'Đã đón đủ khách. Bác tài đi thẳng tới viện.',
  hetSot: () => 'Đã qua hết điểm đón. Bác tài đi thẳng tới viện.',
  vien: () => 'Đã tới bệnh viện. Cảm ơn bác tài.',
};
/* k: 'ke' đang đi tới điểm kế tiếp, 'toi' vừa tới điểm đón, 'het' đã đón xong, 'vien' tới viện.
   x: { noi, gio, km, khach: [{ten, cho, nga}], sot: có người chưa tới } */
const loiDon = (k, x = {}) => {
  if (k === 'vien') return LOI_DON.vien();
  if (k === 'het') return x.sot ? LOI_DON.hetSot() : LOI_DON.het();
  const g = { ...x, gio: docGio(x.gio), nha: x.khach.length };
  if (k === 'ke' && x.km > 0) return LOI_DON.keXa(g) + ' ' + LOI_DON.cho(g); /* đang chạy: nói gọn, tới nơi mới đọc tên từng người */
  return [k === 'toi' ? LOI_DON.toi(g) : x.km > 0 ? LOI_DON.keXa(g) : LOI_DON.ke(g), ...x.khach.flatMap((p) => [LOI_DON.don(p), p.nga && LOI_DON.nga()])].filter(Boolean).join(' ');
};

if (typeof module !== 'undefined') module.exports = { HOI, dap, loiDoc, LOI_KET, LOI_PHIEU, loiPhieu, LOI_DON, loiDon, docGio };
