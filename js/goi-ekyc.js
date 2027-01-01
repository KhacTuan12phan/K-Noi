/* Gọi máy chủ kiểm giấy tờ (VNPT eKYC) và chuẩn bị ảnh. Dùng chung cho khu Xe 0đ, khu nhân viên và trang kiem-giay-to.html.
   Trình duyệt không bao giờ thấy khóa VNPT. Khóa nhân viên chỉ nằm trong thẻ đang mở, đóng thẻ là mất. */
const EKYC = (() => {
  /* Vercel nhận tối đa 4,5 MB mỗi lần gửi, hai ảnh cạnh dài 2000 điểm vẫn dưới mức này */
  const CANH_DAI = 2000,
    O = 'knoi-khoa-nv';
  const khoa = {
    doc: () => {
      try {
        return sessionStorage.getItem(O) || '';
      } catch {
        return '';
      }
    },
    ghi: (v) => {
      try {
        sessionStorage.setItem(O, v.trim());
      } catch {
        /* trình duyệt chặn lưu thì nhập lại sau khi tải trang */
      }
    },
  };
  /* dung: lỗi khiến gọi tiếp cũng vô ích (sai khóa, mất máy chủ). saiKhoa: để chỉ đúng ô cần sửa. */
  const loi = (chu, them) => Object.assign(new Error(chu), them);

  async function goi(duong, than) {
    const k = khoa.doc();
    if (than && /[^\x21-\x7e]/.test(k)) throw loi('Khóa nhân viên chỉ gồm chữ không dấu, số và ký hiệu, không có khoảng trắng.', { dung: 1, saiKhoa: 1 });
    let r;
    try {
      r = await fetch('/api/ekyc/' + duong, than ? { method: 'POST', body: than, headers: { 'X-Staff-Key': k } } : {});
    } catch {
      throw loi('Không gọi được máy chủ kiểm giấy tờ.', { dung: 1 });
    }
    const j = await r.json().catch(() => null);
    if (r.ok && j) return j;
    if (r.status === 401) throw loi('Khóa nhân viên chưa đúng.', { dung: 1, saiKhoa: 1 });
    if (r.status === 413) throw loi('Ảnh quá nặng, chọn ảnh nhẹ hơn.');
    if (r.status === 504) throw loi('VNPT trả lời quá lâu nên máy chủ đã dừng. Thử lại sau ít phút.');
    if (r.status === 404 && (!j || j.detail === 'Not Found')) throw loi('Máy chủ này chưa có phần kiểm giấy tờ.', { dung: 1 });
    if (j?.technical) throw loi(j.detail, { kyThuat: j.technical }); /* VNPT không đọc được bằng lái: không phải lỗi, nhân viên chọn hạng */
    throw loi(typeof j?.detail === 'string' ? j.detail : `Máy chủ báo lỗi, mã ${r.status}.`);
  }

  const khung = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  /* mở tệp ảnh, xoay theo hướng ghi trong ảnh và thu nhỏ */
  async function mo(tep) {
    let hinh;
    try {
      hinh = await createImageBitmap(tep, { imageOrientation: 'from-image' });
    } catch {
      throw loi('Không mở được tệp này. Chọn ảnh JPG hoặc PNG.');
    }
    const tl = Math.min(1, CANH_DAI / Math.max(hinh.width, hinh.height)),
      c = khung(Math.round(hinh.width * tl), Math.round(hinh.height * tl)),
      g = c.getContext('2d');
    g.fillStyle = '#fff';
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(hinh, 0, 0, c.width, c.height);
    return c;
  }
  /* xoay trái 90 độ */
  function xoay(cu) {
    const c = khung(cu.height, cu.width),
      g = c.getContext('2d');
    g.translate(0, c.height);
    g.rotate(-Math.PI / 2);
    g.drawImage(cu, 0, 0);
    return c;
  }
  const tep = (c) => new Promise((xong) => c.toBlob(xong, 'image/jpeg', 0.9));
  const cheSo = (v) => (v.length < 5 ? v : '•'.repeat(v.length - 3) + v.slice(-3));
  return { khoa, goi, mo, xoay, tep, cheSo };
})();
