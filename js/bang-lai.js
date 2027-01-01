/* Bằng lái có hợp với xe và còn hạn không. Luật tính, không cần AI, kiểm bằng cong-cu/bang-lai.test.js.
   Căn cứ: Điều 57 và khoản 2 Điều 89 Luật Trật tự, an toàn giao thông đường bộ 2024 (có hiệu lực từ 1/1/2025).
   khach: số khách tối đa của ô tô được lái, không kể người lái. 0 là không được lái ô tô chở khách.
   Hạng D cấp trước 2025 chở 9 đến 29 khách, cấp từ 2025 thì trên 29; cả hai đều gồm các hạng thấp hơn. */
const HANG_BANG = [
  ['A1', 0],
  ['A', 0],
  ['A2', 0],
  ['A3', 0],
  ['B1 cấp từ 1/1/2025', 0],
  ['B1 cấp trước 1/1/2025', 8],
  ['B2', 8],
  ['B', 8],
  ['C1', 8],
  ['C', 8],
  ['D1', 16],
  ['D2', 29],
  ['D', 29],
  ['E', 99],
];
const khachCua = (hang) => HANG_BANG.find(([h]) => h === hang)?.[1];
/* hạng máy đọc được, đổi sang dòng trong danh sách. Bằng ghi nhiều hạng ("A1, B2") thì lấy hạng chở được nhiều khách nhất.
   B1 phải biết ngày cấp: cấp từ 2025 thì không còn lái được ô tô. Còn chỗ chưa rõ thì trả chuỗi rỗng để nhân viên chọn. */
const hangTuMay = (rank, ngayCap = '') => {
  const nam = +(/(\d{4})\s*$/.exec(ngayCap || '')?.[1] || 0),
    co = ((rank || '').toUpperCase().match(/[A-Z]+\d?/g) || []).map((h) => (h === 'B1' ? (nam ? (nam >= 2025 ? 'B1 cấp từ 1/1/2025' : 'B1 cấp trước 1/1/2025') : '') : khachCua(h) === undefined ? '' : h)),
    nhat = co.filter(Boolean).sort((a, b) => khachCua(b) - khachCua(a))[0] || '';
  return nhat && !khachCua(nhat) && co.includes('') ? '' : nhat;
};
/* "1/1/2032" thành "01/01/2032"; không phải ngày thì trả chuỗi rỗng */
const ngayTuMay = (t) => {
  const m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec((t || '').trim());
  return m ? [m[1].padStart(2, '0'), m[2].padStart(2, '0'), m[3]].join('/') : '';
};
/* xe chở chừng này khách thì cần hạng nào */
const canHang = (khach) => (khach <= 8 ? 'hạng B trở lên' : khach <= 16 ? 'hạng D1, D2, D hoặc E' : khach <= 29 ? 'hạng D2, D hoặc E' : 'hạng D hoặc E');
/* hang: dòng trong HANG_BANG; han, ngayDi: 'yyyy-mm-dd'; khach: số ghế khách; xe: 'Xe 7 chỗ'.
   thieu: còn ô chưa điền. Sai hạng thì báo ngay, khỏi chờ nhập ngày. */
const xetBang = ({ hang, han, khach, xe, ngayDi }) => {
  const c = khachCua(hang),
    coNgay = /^\d{4}-\d{2}-\d{2}$/.test(han || ''),
    loi = [];
  if (c < khach) loi.push(`Hạng ${hang} ${c ? `chỉ lái được ô tô tới ${c} khách` : 'không lái được ô tô'}. ${xe} cần bằng ${canHang(khach)}.`);
  if (coNgay && han < ngayDi) loi.push('Bằng hết hạn trước ngày đi.');
  const thieu = !loi.length && (c === undefined || !coNgay);
  return { ok: !loi.length && !thieu, thieu, loi };
};
if (typeof module !== 'undefined') module.exports = { HANG_BANG, hangTuMay, ngayTuMay, canHang, xetBang };
