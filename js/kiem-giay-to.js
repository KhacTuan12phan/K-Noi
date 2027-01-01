/* Trang kiem-giay-to.html: thử bốn API VNPT eKYC qua máy chủ K-Nối.
   Trình duyệt không bao giờ thấy khóa VNPT. Khóa nhân viên chỉ nằm trong thẻ đang mở, đóng thẻ là mất. */
(() => {
  const $ = (id) => document.getElementById(id);
  /* dựng phần tử bằng chữ thuần, không ghép HTML, vì nội dung đến từ VNPT */
  const el = (tag, thuoc = {}, ...con) => {
    const e = Object.assign(document.createElement(tag), thuoc);
    e.append(...con.filter((c) => c != null && c !== ''));
    return e;
  };

  const O_ANH = { front: 'Mặt trước', back: 'Mặt sau', face: 'Chân dung' };
  const TEN_TRUONG = {
    so_giay_to: 'Số giấy tờ',
    ho_ten: 'Họ tên',
    ngay_sinh: 'Ngày sinh',
    hang: 'Hạng bằng',
    ngay_cap: 'Ngày cấp',
    noi_cap: 'Nơi cấp',
    ngay_het_han: 'Ngày hết hạn',
  };
  const BUOC = [
    { id: 'ocr', api: 'OCR', ten: 'Đọc chữ trên giấy tờ', can: ['front', 'back'], tot: 'Đọc được, không có cảnh báo' },
    { id: 'liveness-card', api: 'Liveness Card', ten: 'Giấy tờ thật hay ảnh chụp lại', can: ['front', 'back'], tot: 'Không thấy dấu chụp lại hay bản in' },
    { id: 'liveness-face', api: 'Liveness Face 2D', ten: 'Người thật hay ảnh chụp lại', can: ['face'], tot: 'Không thấy dấu ảnh chụp lại' },
    { id: 'compare', api: 'Compare', ten: 'Khuôn mặt có khớp giấy tờ không', can: ['front', 'face'], tot: 'Khuôn mặt khớp' },
  ];
  /* Vercel nhận tối đa 4,5 MB mỗi lần gửi, hai ảnh cạnh dài 2000 điểm vẫn dưới mức này */
  const CANH_DAI = 2000;

  const anh = {}; /* tên ô -> canvas đã xoay đúng hướng, thu nhỏ */
  const kq = {}; /* tên bước -> { dang } hoặc { loi } hoặc { phan: [{ ten, tra }] } */
  let lan = 0; /* đổi ảnh thì kết quả của lượt gọi cũ bị bỏ */

  /* ---- khóa nhân viên ---- */
  const nho = {
    doc: () => {
      try {
        return sessionStorage.getItem('knoi-khoa-nv') || '';
      } catch {
        return '';
      }
    },
    ghi: (v) => {
      try {
        sessionStorage.setItem('knoi-khoa-nv', v);
      } catch {
        /* trình duyệt chặn lưu thì nhập lại sau khi tải trang */
      }
    },
  };
  const baoKhoa = (sai, chu) => {
    $('o-khoa').classList.toggle('sai', sai);
    $('khoa-ghi').textContent = chu || 'Là giá trị KNOI_STAFF_KEY bạn đã đặt cho máy chủ.';
  };
  $('khoa').value = nho.doc();
  $('khoa').oninput = () => {
    nho.ghi($('khoa').value.trim());
    baoKhoa(false);
    ve();
  };
  $('o-khoa').onsubmit = (e) => e.preventDefault();

  /* ---- gọi máy chủ ---- */
  async function goi(duong, than) {
    const khoa = $('khoa').value.trim();
    if (/[^\x21-\x7e]/.test(khoa)) throw new Error('Khóa nhân viên chỉ gồm chữ không dấu, số và ký hiệu, không có khoảng trắng.');
    let r;
    try {
      r = await fetch('/api/ekyc/' + duong, than ? { method: 'POST', body: than, headers: { 'X-Staff-Key': khoa } } : {});
    } catch {
      throw new Error('Không gọi được máy chủ. Trên máy thì mở chay.bat rồi vào http://localhost:8000/kiem-giay-to.html.');
    }
    const j = await r.json().catch(() => null);
    if (r.ok && j) return j;
    if (r.status === 401) {
      baoKhoa(true, 'Khóa chưa đúng. Xem lại KNOI_STAFF_KEY của máy chủ.');
      $('khoa').focus();
      throw new Error('Khóa nhân viên chưa đúng.');
    }
    if (r.status === 413) throw new Error('Ảnh quá nặng, chọn ảnh nhẹ hơn.');
    if (r.status === 504) throw new Error('VNPT trả lời quá lâu nên máy chủ đã dừng. Thử lại sau ít phút.');
    if (r.status === 404 && !j?.detail?.length) throw new Error('Máy chủ này chưa có phần eKYC.');
    throw new Error(typeof j?.detail === 'string' ? j.detail : `Máy chủ báo lỗi, mã ${r.status}.`);
  }

  async function hoiMayChu() {
    try {
      const t = await goi('status');
      $('che-do').textContent = t.simulated ? 'Đang mô phỏng, chưa có khóa VNPT' : 'Đang gọi VNPT thật';
      $('o-khoa').hidden = !t.needs_key;
    } catch (e) {
      $('che-do').textContent = e.message;
    }
    ve();
  }

  /* ---- ảnh ---- */
  async function chonAnh(o, tep) {
    let hinh;
    try {
      hinh = await createImageBitmap(tep, { imageOrientation: 'from-image' });
    } catch {
      khung[o].ghi.textContent = 'Không mở được tệp này. Chọn ảnh JPG hoặc PNG.';
      return;
    }
    const tl = Math.min(1, CANH_DAI / Math.max(hinh.width, hinh.height)),
      c = el('canvas', { width: Math.round(hinh.width * tl), height: Math.round(hinh.height * tl) }),
      g = c.getContext('2d');
    g.fillStyle = '#fff';
    g.fillRect(0, 0, c.width, c.height);
    g.drawImage(hinh, 0, 0, c.width, c.height);
    datAnh(o, c);
  }
  function xoay(o) {
    const cu = anh[o],
      c = el('canvas', { width: cu.height, height: cu.width }),
      g = c.getContext('2d');
    g.translate(0, c.height);
    g.rotate(-Math.PI / 2);
    g.drawImage(cu, 0, 0);
    datAnh(o, c);
  }
  function datAnh(o, c) {
    lan++;
    anh[o] = c;
    c.setAttribute('role', 'img');
    c.setAttribute('aria-label', 'Ảnh ' + O_ANH[o].toLowerCase());
    khung[o].ghi.textContent = o !== 'face' && c.height > c.width ? 'Ảnh đang dọc. Chữ không đứng thẳng thì bấm Xoay.' : '';
    for (const b of BUOC) if (b.can.includes(o) || kq[b.id]?.dang) delete kq[b.id];
    ve();
  }
  const tep = (o) => new Promise((xong) => anh[o].toBlob((b) => xong(b), 'image/jpeg', 0.9));

  const khung = {};
  for (const o of Object.keys(O_ANH)) {
    const chon = el('input', { type: 'file', accept: 'image/*' }),
      hop = el('label', { className: 'kg-khung' }),
      nut = el('button', { type: 'button', textContent: 'Xoay', onclick: () => xoay(o) }),
      ghi = el('small');
    chon.setAttribute('aria-label', 'Chọn ảnh ' + O_ANH[o].toLowerCase());
    nut.setAttribute('aria-label', `Xoay ảnh ${O_ANH[o].toLowerCase()} 90 độ`);
    chon.onchange = () => {
      if (chon.files[0]) chonAnh(o, chon.files[0]);
      chon.value = '';
    };
    hop.ondragover = (e) => {
      e.preventDefault();
      hop.classList.add('keo');
    };
    hop.ondragleave = () => hop.classList.remove('keo');
    hop.ondrop = (e) => {
      e.preventDefault();
      hop.classList.remove('keo');
      if (e.dataTransfer.files[0]) chonAnh(o, e.dataTransfer.files[0]);
    };
    khung[o] = { chon, hop, nut, ghi };
    $('khay').append(el('div', { className: 'kg-o ' + o }, hop, el('div', { className: 'kg-ten' }, O_ANH[o], nut), ghi));
  }
  const noi = el('div', { className: 'kg-noi' });
  $('khay').append(noi);

  /* ---- chạy từng bước ---- */
  const thieu = (b) => b.can.filter((o) => !anh[o]);
  async function chay(b) {
    const luot = lan,
      phan = [];
    kq[b.id] = { dang: true };
    ve();
    const gui = async (ten, o) => {
      const f = new FormData();
      for (const [k, v] of Object.entries(o)) f.append(k, typeof v === 'string' && anh[v] ? await tep(v) : v, ...(anh[v] ? [v + '.jpg'] : []));
      phan.push({ ten, tra: await goi(b.id, f) });
    };
    let moi;
    try {
      if (b.id === 'ocr') await gui('', { front: 'front', back: 'back', document: document.querySelector('[name=loai]:checked').value });
      if (b.id === 'liveness-card') for (const o of b.can) await gui(O_ANH[o], { image: o });
      if (b.id === 'liveness-face') await gui('', { image: 'face' });
      if (b.id === 'compare') await gui('', { front: 'front', face: 'face' });
      moi = { phan };
    } catch (e) {
      moi = { phan, loi: e.message };
    }
    if (luot !== lan) return false;
    kq[b.id] = moi;
    ve();
    return !moi.loi || !/Khóa nhân viên|Không gọi được/.test(moi.loi);
  }
  $('ca-bon').onclick = async () => {
    for (const b of BUOC) if (!thieu(b).length && !(await chay(b))) break; /* sai khóa hoặc mất máy chủ thì dừng */
  };
  for (const r of document.querySelectorAll('[name=loai]'))
    r.onchange = () => {
      lan++;
      delete kq.ocr;
      for (const b of BUOC) if (kq[b.id]?.dang) delete kq[b.id];
      ve();
    };
  $('hien-so').onchange = () => ve();

  /* ---- vẽ ---- */
  const cheSo = (v) => ($('hien-so').checked || v.length < 5 ? v : '•'.repeat(v.length - 3) + v.slice(-3));
  function bangTruong(tra) {
    const than = el('tbody');
    for (const f of tra.fields) {
      const xem = tra.to_review.includes(f.name),
        chac = f.confidence == null ? 'Máy không cho biết' : Math.round(f.confidence * 100) + '%';
      than.append(
        el(
          'tr',
          {},
          el('td', { textContent: TEN_TRUONG[f.name] || f.name }),
          el('td', {}, el('b', { textContent: f.name === 'so_giay_to' ? cheSo(f.value) : f.value || 'Không đọc được' })),
          el('td', {}, f.value ? chac : '', xem ? el('div', { className: 'hi', textContent: 'Xem bản gốc' }) : ''),
        ),
      );
    }
    const dau = el('tr', {}, el('th', { textContent: 'Trường' }), el('th', { textContent: 'Máy đọc được' }), el('th', { textContent: 'Độ chắc', style: 'text-align:right' }));
    return el('table', { className: 'doc' }, el('thead', {}, dau), than);
  }
  function vePhan(b, { ten, tra }) {
    const canh = tra.warnings,
      dau = (ten ? ten + ': ' : '') + (canh.length ? 'cần người xem lại' : b.tot.replace(/^./, (c) => (ten ? c.toLowerCase() : c))),
      goc = tra.fields ? { ...tra, fields: tra.fields.map((f) => (f.name === 'so_giay_to' ? { ...f, value: cheSo(f.value) } : f)) } : tra.result;
    return [
      el('p', { className: canh.length ? 'xem' : 'tot', textContent: dau.replace(/^./, (c) => c.toUpperCase()) + (tra.simulated ? ' (mô phỏng)' : '') }),
      canh.length ? el('ul', {}, ...canh.map((w) => el('li', { textContent: w.text }))) : '',
      b.id === 'compare' && tra.result.result ? el('div', { textContent: 'VNPT trả lời: ' + tra.result.result }) : '',
      tra.fields ? bangTruong(tra) : '',
      el('details', {}, el('summary', { textContent: 'Xem dữ liệu trả về' }), el('pre', { textContent: JSON.stringify(goc, null, 2) })),
    ];
  }
  function ve() {
    for (const o of Object.keys(O_ANH)) {
      const { chon, hop, nut } = khung[o];
      hop.classList.toggle('co', !!anh[o]);
      hop.replaceChildren(chon, anh[o] || el('span', { textContent: 'Chọn ảnh' }));
      nut.hidden = !anh[o];
    }
    const so = kq.compare?.phan?.[0]?.tra.result.msg;
    noi.className = 'kg-noi' + (so === 'MATCH' ? ' khop' : so ? ' lech' : '');

    const ban = BUOC.some((b) => kq[b.id]?.dang),
      chuaKhoa = !$('o-khoa').hidden && !$('khoa').value.trim();
    $('buoc').replaceChildren(
      ...BUOC.map((b) => {
        const k = kq[b.id],
          t = thieu(b).map((o) => O_ANH[o].toLowerCase()),
          nut = el('button', { className: 'b', type: 'button', textContent: k?.dang ? 'Đang kiểm' : k ? 'Kiểm lại' : 'Kiểm', disabled: ban || t.length > 0 || chuaKhoa, onclick: () => chay(b) });
        nut.setAttribute('aria-label', `${nut.textContent}: ${b.ten}`);
        const ghi = t.length ? `Cần thêm ảnh ${t.join(' và ')}` : chuaKhoa ? 'Cần nhập khóa nhân viên' : '',
          ra = k && !k.dang ? el('div', { className: 'kg-kq' }, ...k.phan.flatMap((p) => vePhan(b, p)), ...(k.loi ? [el('p', { className: 'hong', textContent: 'Chưa kiểm được' }), el('div', { className: 'loi', textContent: k.loi })] : [])) : '';
        const hang = el('div', { className: 'kg-b' }, el('div', { className: 'row sp' }, el('div', {}, el('h2', { textContent: b.ten }), el('small', { textContent: b.api + (ghi ? '. ' + ghi : '') })), nut), ra);
        hang.setAttribute('aria-busy', !!k?.dang);
        return hang;
      }),
    );
    $('ca-bon').disabled = ban || chuaKhoa || BUOC.every((b) => thieu(b).length);
  }
  ve();
  hoiMayChu();
})();
