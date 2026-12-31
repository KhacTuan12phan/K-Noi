/* Hàm dùng chung: chọn phần tử, định dạng tiền, ngày giờ, biểu tượng. */

const $ = (s) => document.querySelector(s),
  M = 1e6;
const E = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
/* chữ hoa, chữ thường đầu câu; tên người nói trong cuộc hỏi thăm */
const hoa = (s) => s[0].toUpperCase() + s.slice(1),
  thuong = (s) => s[0].toLowerCase() + s.slice(1),
  tenNha = (c) => (c.nha ? `${thuong(c.n)} và ${c.nha}` : (c.age < 18 ? 'mẹ ' : '') + thuong(c.n));
/* "Anh Minh" đứng giữa câu thành "anh Minh"; tên riêng thì giữ nguyên */
const goiThuong = (t) => (/^(Anh|Chị|Cô|Chú|Bác|Ông|Bà|Dì) /.test(t) ? thuong(t) : t);
const so = (x) => Math.round(x).toLocaleString('vi-VN');
const fm = (x) =>
  x <= 0
    ? '0đ'
    : x >= M
      ? (x / M).toLocaleString('vi-VN', { maximumFractionDigits: 1 }) + ' triệu'
      : so(x / 1e3) + ' nghìn';
const T0 = new Date();
T0.setHours(0, 0, 0, 0);
const TH = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
const at = (n) => {
  const d = new Date(T0);
  d.setDate(d.getDate() + n);
  return d;
};
const hen = (n) => {
  const d = at(n);
  if (!d.getDay()) d.setDate(d.getDate() + 1);
  return d;
};
const truoc = (n) => {
  const d = hen(n);
  d.setDate(d.getDate() - 1);
  return d;
};
const dm = (d) => TH[d.getDay()] + ' ' + d.getDate() + '/' + (d.getMonth() + 1);
const gio = () => {
  const d = new Date();
  return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
};
/* mã ngẫu nhiên, không suy ra được từ mã ca */
const maMoi = (dau) => {
  const chu = '23456789ABCDEFGHJKMNPQRSTUVWXYZ',
    b = globalThis.crypto?.getRandomValues ? [...crypto.getRandomValues(new Uint8Array(8))] : [...Array(8)].map(() => Math.random() * 256);
  return dau + '-' + b.map((x) => chu[Math.floor(x) % chu.length]).join('');
};
/* đọc ngày dd/mm/yyyy, trả về null nếu ngày không có thật */
const docNgay = (t) => {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(t).trim());
  if (!m) return null;
  const d = new Date(+m[3], m[2] - 1, +m[1]);
  return d.getFullYear() === +m[3] && d.getMonth() === m[2] - 1 && d.getDate() === +m[1] ? d : null;
};
/* giờ làm việc giả định: thứ Hai tới thứ Sáu, 7:30 tới 16:30, nghỉ lễ theo ngày dương */
const NGHI_LE = ['1/1', '30/4', '1/5', '2/9'];
const ngayLam = (d) => d.getDay() % 6 !== 0 && !NGHI_LE.includes(d.getDate() + '/' + (d.getMonth() + 1));
const henGoi = (x = new Date()) => {
  const p = x.getHours() * 60 + x.getMinutes();
  if (ngayLam(x) && p < 16 * 60) return 'trong hôm nay';
  const d = new Date(x);
  do d.setDate(d.getDate() + 1);
  while (!ngayLam(d));
  return 'vào sáng ' + thuong(dm(d));
};
const HL = '31/12/' + (T0.getFullYear() + 1);
const IC = {
  tien: '<path d="M3 6h20v14H3zM3 10h20M7 16h5"/>',
  com: '<path d="M3 12h20c0 6-4 9-7 9h-6c-3 0-7-3-7-9zM6 12c0-4 3-6 7-6s7 2 7 6M16 4l5-3"/>',
  xe: '<path d="M3 6h16l4 6v7H3zM3 12h20M11 6v6"/><circle cx="8" cy="20" r="2.4"/><circle cx="18" cy="20" r="2.4"/>',
  tam: '<path d="M3 5h20v13H12l-5 4v-4H3zM8 10h10M8 14h6"/>',
  gop: '<path d="M13 22.500C6.500 18 3 14.500 3 10a5.200 5.200 0 0 1 10-2.200A5.200 5.200 0 0 1 23 10c0 4.500-3.500 8-10 12.500z"/>',
  goi: '<path d="M6 4h4l2 5-2.500 2c1.300 2.800 3 4.500 5.500 5.500l2-2.500 5 2v4c0 1-1 2-2 2C11.500 22 4 14.500 4 6c0-1 1-2 2-2z"/>',
};
const ic = (k) =>
  `<svg viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${IC[k]}</svg>`;
