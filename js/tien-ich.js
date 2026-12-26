/* Hàm dùng chung: chọn phần tử, định dạng tiền, ngày giờ, biểu tượng. */

const $ = (s) => document.querySelector(s),
  M = 1e6;
const E = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
/* chữ hoa, chữ thường đầu câu; tên người nói trong cuộc hỏi thăm */
const hoa = (s) => s[0].toUpperCase() + s.slice(1),
  thuong = (s) => s[0].toLowerCase() + s.slice(1),
  tenNha = (c) => (c.nha ? `${thuong(c.n)} và ${c.nha}` : (c.age < 18 ? 'mẹ ' : '') + thuong(c.n));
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
const HL = '31/12/' + (T0.getFullYear() + 1);
const IC = {
  tien: '<path d="M3 6h20v14H3zM3 10h20M7 16h5"/>',
  com: '<path d="M3 12h20c0 6-4 9-7 9h-6c-3 0-7-3-7-9zM6 12c0-4 3-6 7-6s7 2 7 6M16 4l5-3"/>',
  xe: '<path d="M3 6h16l4 6v7H3zM3 12h20M11 6v6"/><circle cx="8" cy="20" r="2.4"/><circle cx="18" cy="20" r="2.4"/>',
  tam: '<path d="M3 5h20v13H12l-5 4v-4H3zM8 10h10M8 14h6"/>',
};
const ic = (k) =>
  `<svg viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${IC[k]}</svg>`;
