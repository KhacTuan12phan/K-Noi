/* Đọc giấy bằng VNPT SmartReader: bảng kê viện phí, giấy hộ nghèo hoặc cận nghèo, và giấy an toàn thực phẩm của bếp.
   Gia đình gửi ảnh xong là máy đọc ngay, không đợi nhân viên bấm. Ảnh đọc không rõ thì gia đình được nhờ chụp lại liền,
   khi tờ giấy còn trong tay.

   Máy chỉ đọc và chỉ chỗ đáng ngờ. Số chỉ vào hồ sơ (c.cost, bh, cct, giay, hl) khi nhân viên bấm "Đã đối chiếu bản gốc";
   lúc đó mạng tri thức mới tính lại quyền lợi BHYT. Máy không kết luận giấy thật hay giả.

   Ảnh và kết quả đọc nằm trong GT (xem xac-minh.js): không ghi vào bộ nhớ trình duyệt, tải lại trang là mất, đối chiếu xong là xóa.
   g.doc[o] = { dang, kq, loi, sua }: kq là trả lời của máy chủ, sua là chữ nhân viên gõ đè lên.
   Hồ sơ S.xm['giay:<mã ca>'] chỉ giữ giờ gửi, giờ đối chiếu và tên các trường đã sửa. */

const DG_LOAI = { bk: 'bang_ke', hn: 'giay_ho', atp: 'atp' };
const DG_TEN = { bk: 'Bảng kê viện phí', hn: 'Giấy hộ nghèo, cận nghèo', atp: 'Giấy an toàn thực phẩm' };
/* [tên trường, nhãn, kiểu, bắt buộc] */
const DG_TRUONG = {
  bk: [
    ['tong', 'Tổng chi phí', 'tien', 1],
    ['bhyt', 'BHYT trả', 'tien', 1],
    ['nguoi_benh', 'Người bệnh trả', 'tien', 1],
    ['cung_tra', 'Cùng chi trả với BHYT', 'tien', 1],
    ['tu_tra', 'Ngoài danh mục BHYT', 'tien', 0],
  ],
  hn: [
    ['ho_ten', 'Chủ hộ', 'chu', 0],
    ['loai_ho', 'Loại hộ', 'loai', 1],
    ['hieu_luc_den', 'Hiệu lực đến', 'ngay', 1],
  ],
  atp: [
    ['co_so', 'Tên cơ sở', 'chu', 0],
    ['dia_chi', 'Địa chỉ', 'chu', 0],
    ['hieu_luc_den', 'Hiệu lực đến', 'ngay', 0],
  ],
};
/* thiếu các trường này thì nhờ gia đình chụp lại ngay, đừng để tới lúc nhân viên xem mới biết */
const DG_CAN = { bk: ['tong', 'bhyt'], hn: ['loai_ho'], atp: ['hieu_luc_den'] };
const DG_MEO = ['Chụp giấy in, không chụp chữ viết tay', 'Giữ máy thẳng với tờ giấy, lấy đủ bốn góc', 'Bảng kê chụp trọn bảng trong một ảnh', 'Chụp tờ giấy thật, không chụp lại từ màn hình'];

const hoSoGiay = (c) => hoSo('giay:' + c.id);
const dgO = (h, o) => ((gtCua(h).doc ||= {})[o] ||= {});
/* gia đình đã gửi ảnh thật, nhân viên chưa đối chiếu */
const giayThat = (c) => {
  const h = S.xm['giay:' + c.id];
  return !!h?.gt && !h.ok;
};
/* đã gửi ảnh thật nhưng trang tải lại nên ảnh không còn */
const giayMat = (c) => giayThat(c) && !gtCon(hoSoGiay(c));
const dgDang = (h) => gtCan(h).some(([o]) => dgO(h, o).dang);

const dgGoi = async (o, anh, ten, den) => {
  const f = new FormData(),
    hen = new AbortController(),
    gio = setTimeout(() => hen.abort(), 55e3),
    hong = (chu) => Object.assign(new Error(chu), { may: 1 });
  f.append('kind', DG_LOAI[o]);
  f.append('file', await EKYC.tep(anh), o + '.jpg');
  f.append('name', ten);
  f.append('until', den);
  let r;
  try {
    r = await fetch('/api/smartreader/read', { method: 'POST', body: f, signal: hen.signal });
  } catch {
    throw hong('Chưa gọi được máy đọc giấy.');
  } finally {
    clearTimeout(gio);
  }
  const j = await r.json().catch(() => null);
  if (r.ok && j?.fields) return j;
  throw hong(r.status === 429 ? 'Máy đọc giấy đang hết lượt.' : r.status === 503 ? 'Máy chủ chưa nối VNPT SmartReader.' : r.status === 413 ? 'Ảnh quá nặng.' : 'Máy đọc giấy đang gặp lỗi.');
};
/* đọc một ảnh. xong() chạy sau khi có kết quả và trước khi vẽ lại */
const dgDoc = async (h, o, ten, den, xong = () => {}) => {
  const g = gtCua(h),
    d = (g.doc ||= {})[o] = { dang: 1, sua: {} };
  try {
    d.kq = await dgGoi(o, g.anh[o].c, ten, den);
  } catch (e) {
    d.loi = e.may ? e.message : 'Máy đọc giấy đang gặp lỗi.';
  }
  d.dang = 0;
  if (GT.get(h.gm) !== g || g.doc[o] !== d) return; /* đã xóa hoặc đã đổi ảnh trong lúc chờ */
  const xem = d.kq?.fields.filter((f) => f.review).length;
  log('SmartReader', DG_TEN[o], d.kq ? `Đọc ${d.kq.fields.length} trường trong ${String(d.kq.seconds).replace('.', ',')} giây, ${xem || 0} trường cần người xem` : d.loi, d.kq ? 1 : 0);
  xong(d);
  /* nhân viên đang gõ dở ở ô khác thì giữ nguyên, vẽ lại khi họ rời ô */
  if (document.activeElement?.dataset?.dg) return;
  draw();
};
const dgMo = (d, o) => !!d.kq && DG_CAN[o].some((k) => !d.kq.fields.find((f) => f.name === k)?.value);

/* ---- bên gia đình ---- */
const dgNha = () => {
  const c = hanh(),
    h = hoSoGiay(c),
    g = gtCua(h);
  if (h.ok || (c.gui && !h.gt))
    return `<h2>Giấy tờ của An Tâm</h2><p><b>${h.ok ? 'Phòng đã đối chiếu xong.</b> Ảnh đã được xóa.' : 'Đã gửi giấy tờ mẫu.</b> Phòng đang xem.'}</p>`;
  if (gtCon(h) && !g.sua)
    return `<h2>Đã gửi lúc ${h.gt.luc}</h2><ul class="dg-gui" aria-live="polite">${gtCan(h)
      .map(([o, t]) => {
        const d = dgO(h, o),
          mo = dgMo(d, o);
        return `<li class="${d.dang ? 'dang' : mo ? 'mo' : 'tot'}"><img src="${g.anh[o].url}" alt=""><div><b>${t}</b><span>${d.dang ? 'VNPT SmartReader đang đọc' : mo ? 'Ảnh này chưa đọc rõ. Chụp lại giúp phòng, để máy thẳng và đủ sáng.' : d.kq ? 'Đọc rõ rồi, phòng sẽ đối chiếu' : 'Phòng đã nhận ảnh, nhân viên sẽ xem trực tiếp'}</span>${mo ? `<button class="b" data-a="dgchup" data-k="${o}">Chụp lại tờ này</button>` : ''}</div></li>`;
      })
      .join('')}</ul><button class="dg-lai" data-a="dgsua">Gửi ảnh khác</button>`;
  return `<h2>Giấy tờ của An Tâm</h2>${h.xin ? '<p><b class="hi">Phòng nhờ gửi lại ảnh rõ hơn.</b></p>' : h.gt && !g.sua ? '<p><b class="hi">Trang đã tải lại nên ảnh không còn.</b> Gửi lại giúp phòng.</p>' : '<p>An Tâm chụp giúp bà hai tờ này nha.</p>'}
<div class="gt-o dg-o">${gtCan(h)
    .map(
      ([o, t]) =>
        `<div><label>${g.anh[o] ? `<img src="${g.anh[o].url}" alt="">` : '<span>Chụp hoặc chọn ảnh</span>'}<input type="file" accept="image/*" data-gt="${o}" data-xe="${h.id}" aria-label="${t}"></label><div><small>${t}</small>${g.anh[o] ? `<button data-a="gtxoay" data-v="${h.id}" data-k="${o}">Xoay</button>` : ''}</div></div>`,
    )
    .join('')}</div>
<details class="dg-meo" ${g.anh.bk || g.anh.hn ? '' : 'open'}><summary>Chụp sao cho máy đọc được</summary><ul>${DG_MEO.map((t) => `<li>${t}</li>`).join('')}</ul></details>
${g.loi ? `<p class="hi" role="alert">${E(g.loi)}</p>` : ''}
<label class="gt-dy"><input type="checkbox" id="gt-dy-${h.id}" data-dy="${h.id}" ${g.dongY ? 'checked' : ''}><span>Tôi đồng ý để K-Nối gửi hai ảnh này tới VNPT cho máy đọc chữ.</span></label>
<div class="opts"><button class="b p" data-a="dggui">Gửi cho phòng</button><button class="b" data-a="gui">Dùng giấy mẫu để xem thử</button></div>
<p class="s gt-ghi">Không đồng ý thì bà mang giấy tới phòng, chị Thu xem trực tiếp. K-Nối không lưu ảnh.</p>`;
};

/* ---- bên nhân viên ---- */
const dgSo = (t) => {
  const s = String(t ?? '').replace(/\s|đ|đồng/gi, '');
  return /^\d{1,3}([.,]\d{3})*$|^\d+$/.test(s) ? +s.replace(/\D/g, '') : null;
};
const dgMay = (d, k) => d.kq?.fields.find((f) => f.name === k);
const dgChu = (d, k, kieu) => d.sua?.[k] ?? (dgMay(d, k)?.value == null ? '' : kieu === 'tien' ? so(dgMay(d, k).value) : String(dgMay(d, k).value));
const dgDaSua = (d, k, kieu) => {
  const s = d.sua?.[k];
  return s !== undefined && s.trim() !== (dgMay(d, k)?.value == null ? '' : kieu === 'tien' ? so(dgMay(d, k).value) : String(dgMay(d, k).value));
};
/* giá trị đang hiện trên màn hình, đã đổi sang số và ngày */
const dgGia = (h) => {
  const bk = dgO(h, 'bk'),
    hn = dgO(h, 'hn'),
    v = Object.fromEntries(DG_TRUONG.bk.map(([k]) => [k, dgSo(dgChu(bk, k, 'tien'))]));
  return { ...v, loai_ho: dgChu(hn, 'loai_ho'), han: dgChu(hn, 'hieu_luc_den').trim() };
};
/* kiểm lại theo số đang hiện, để nhân viên sửa xong là biết đã khớp chưa */
const dgKiem = (h, c) => {
  const bk = dgO(h, 'bk'),
    hn = dgO(h, 'hn'),
    v = dgGia(h),
    may = (d, k) => d.kq?.checks.find((x) => x.name === k),
    L = [],
    lech = (n) => so(Math.abs(n)) + 'đ';
  /* giấy có dòng "Nguồn khác" thì máy chủ đã cộng rồi, ở đây suy ngược lại phần đó */
  const s = (k) => dgMay(bk, k)?.value,
    khac = may(bk, 'cong_tong')?.ok ? s('tong') - s('bhyt') - s('nguoi_benh') : 0;
  if (v.tong != null && v.bhyt != null && v.nguoi_benh != null) {
    const n = v.tong - v.bhyt - v.nguoi_benh - khac;
    L.push(Math.abs(n) <= 2 ? [1, 'BHYT trả cộng người bệnh trả đúng bằng tổng'] : [0, `BHYT trả cộng người bệnh trả lệch tổng ${lech(n)}`]);
  } else L.push([null, 'Chưa đủ số để cộng lại tổng']);
  if (v.nguoi_benh != null && v.cung_tra != null && v.tu_tra != null) {
    const n = v.nguoi_benh - v.cung_tra - v.tu_tra;
    L.push(Math.abs(n) <= 2 ? [1, 'Hai phần của người bệnh cộng đúng'] : [0, `Hai phần của người bệnh cộng lệch ${lech(n)}`]);
  }
  const dong = may(bk, 'cong_dong');
  if (dong && dong.ok !== null && !dgDaSua(bk, 'tong', 'tien')) L.push(dong.ok ? [1, 'Cộng từng dòng trong bảng đúng bằng tổng'] : [0, `Cộng từng dòng trong bảng lệch tổng ${lech(dong.off)}`]);
  const hai = may(bk, 'hai_cho');
  if (hai?.ok === false && !hai.fields.some((k) => dgDaSua(bk, k, 'tien'))) L.push([0, 'Dòng tổng trong bảng và phần tóm tắt bên dưới ghi khác nhau']);
  const ten = [
    ['bảng kê', bk],
    ['giấy hộ nghèo', hn],
  ].map(([t, d]) => [t, d.kq && (may(d, 'ten')?.ok ?? null)]);
  ten.forEach(([t, ok]) => ok !== undefined && L.push(ok ? [1, `Có tên người bệnh trên ${t}`] : ok === false ? [0, `Không thấy tên người bệnh trên ${t}`] : [null, `Chưa đọc rõ tên trên ${t}`]));
  const ngayHet = docNgay(v.han);
  L.push(!ngayHet ? [null, 'Chưa có ngày hết hạn của giấy'] : ngayHet >= hen(c.h) ? [1, 'Giấy còn hạn tới ngày vào viện'] : [0, `Giấy hết hạn trước ngày vào viện ${ngay(iso(hen(c.h)))}`]);
  return L;
};
const DG_GIAY = { 'Hộ nghèo': 'Giấy xác nhận hộ nghèo', 'Hộ cận nghèo': 'Giấy xác nhận hộ cận nghèo' };
/* đưa số trên giấy vào hồ sơ. Gọi thử rồi trả lại như cũ thì dùng để tính trước phần được giảm */
const dgVao = (c, v) => Object.assign(c, { cost: v.tong, bh: v.bhyt, cct: v.cung_tra, giay: DG_GIAY[v.loai_ho], hl: v.han });
const dgThieu = (h) => {
  const v = dgGia(h);
  return ['bk', 'hn'].flatMap((o) => DG_TRUONG[o].filter(([k, , kieu, can]) => can && (kieu === 'tien' ? v[k] == null : kieu === 'ngay' ? !docNgay(v.han) : !DG_GIAY[v.loai_ho])).map(([, t]) => t));
};
const dgThu = (c, h) => {
  const v = dgGia(h);
  if (dgThieu(h).length || v.bhyt > v.tong) return null;
  const { cost, bh, cct, giay, hl, ben } = c;
  dgVao(c, v);
  raQuyen();
  const giam = c.ben;
  Object.assign(c, { cost, bh, cct, giay, hl, ben });
  return { no: v.tong - v.bhyt, giam, loai: v.loai_ho };
};
const dgHang = (h, o) => {
  const d = dgO(h, o);
  return DG_TRUONG[o]
    .map(([k, t, kieu]) => {
      const f = dgMay(d, k),
        sua = dgDaSua(d, k, kieu),
        gia = dgChu(d, k, kieu),
        xem = !sua && (!f || f.review),
        nhan = sua ? 'Người đã sửa' : !f || f.value == null ? 'Chưa đọc được' : f.guess ? 'Máy suy ra' : f.review && f.confidence >= 0.85 ? 'Số chưa khớp' : Math.min(99, Math.round((f.confidence || 0) * 100)) + '%',
        ten = `data-dg="${k}" data-o="${o}" id="dg-${o}-${k}" aria-label="${t}"`;
      return `<tr class="${xem ? 'xem' : ''}"><td>${t}</td><td>${
        kieu === 'loai'
          ? `<select ${ten}><option value="">Chưa rõ</option>${Object.keys(DG_GIAY).map((x) => `<option value="${x}" ${gia === x ? 'selected' : ''}>${x}</option>`).join('')}</select>`
          : `<input ${ten} value="${E(gia)}" ${kieu === 'chu' ? '' : 'inputmode="numeric"'} ${kieu === 'ngay' ? `placeholder="${HL}"` : ''}>`
      }</td><td>${xem ? `<b class="hi">${nhan}</b><small>Xem bản gốc</small>` : `<span>${nhan}</span>`}</td></tr>`;
    })
    .join('');
};
const dgTo = (h, o) => {
  const d = dgO(h, o),
    g = gtCua(h);
  return `<div class="dg-to"><div class="gt-xem"><button data-a="gtxem" data-v="${h.id}" data-k="${o}" aria-label="Phóng to: ${DG_TEN[o]}"><img src="${g.anh[o].url}" alt=""><small>Phóng to ảnh</small></button></div><div><h3>${DG_TEN[o]}</h3>${d.kq ? `<p class="s">VNPT SmartReader đọc trong ${String(d.kq.seconds).replace('.', ',')} giây</p>` : ''}${
    d.dang
      ? '<p role="status">VNPT SmartReader đang đọc</p>'
      : `${d.loi ? `<p class="hi">${d.loi} Anh chị nhìn ảnh rồi gõ vào, hoặc cho đọc lại.</p>` : ''}<table class="doc dg-bang"><thead><tr><th>Trường</th><th>Máy đọc được</th><th>Độ chắc chắn</th></tr></thead><tbody>${dgHang(h, o)}</tbody></table>${d.loi ? `<button class="b" data-a="dgdoc" data-k="${o}">Đọc lại</button>` : ''}`
  }</div></div>`;
};
const dgPhong = (c) => {
  const h = hoSoGiay(c);
  if (giayMat(c)) return ` <section><h2>Giấy tờ</h2><div class="note"><p><b>Trang đã tải lại nên ảnh không còn.</b> K-Nối không giữ ảnh giấy tờ, cần gia đình gửi lại.</p><button class="b" data-a="xinanh">Xin gia đình gửi lại ảnh</button></div></section>`;
  const dang = dgDang(h),
    L = dang ? [] : dgKiem(h, c),
    /* số tiền còn lệch thì chưa tính phần được giảm, tính trên số sai chỉ làm gia đình hy vọng nhầm */
    t = dang || L.some(([ok, chu]) => ok === 0 && /lệch|khác nhau/.test(chu)) ? null : dgThu(c, h);
  return ` <section class="dg"><div class="row sp"><h2>Giấy tờ</h2><small>Gia đình gửi lúc ${h.gt.luc}</small></div>${dgTo(h, 'bk')}${dgTo(h, 'hn')}${
    dang
      ? ''
      : `<ul class="dg-kiem" aria-label="Các phép kiểm">${L
          .map(([ok, chu]) => `<li class="${ok ? 'tot' : ok === 0 ? 'lech' : 'chua'}">${chu}</li>`)
          .join('')}</ul>${
          t
            ? `<div class="dg-loi"><p>${t.giam ? `<b>Gia đình có thể bớt lo khoảng ${fm(t.giam)}.</b>` : '<b>Chưa thấy quyền lợi BHYT nào thêm.</b>'}</p><p>Theo hai tờ này, sau phần BHYT nhà còn phải trả ${fm(t.no)}. ${t.giam ? `${t.loai} được BHYT trả mức cao hơn, mà bảng kê chưa tính.` : ''}</p></div>`
            : ''
        }<div class="row"><button class="b p" data-a="dgxong">Đã đối chiếu bản gốc</button><button class="b" data-a="xinanh">Xin gia đình gửi lại ảnh</button></div><p class="s">Máy đọc bằng VNPT SmartReader, không kết luận giấy thật hay giả. Bấm xong thì số mới vào hồ sơ và ảnh được xóa.</p>`
  }</section>`;
};
/* sau khi đối chiếu: không còn ảnh, mọi số đều do người xác nhận */
const dgDaXong = (c) => {
  const h = S.xm['giay:' + c.id];
  return h?.ok
    ? [
        ['tong', 'Tổng chi phí đợt này', so(c.cost) + 'đ'],
        ['bhyt', 'BHYT đã tính', so(c.bh) + 'đ'],
        ['cung_tra', 'Cùng chi trả với BHYT', so(c.cct) + 'đ'],
        ['loai_ho', 'Giấy tờ', c.giay],
      ]
        .map(([k, t, v]) => `<tr><td>${t}</td><td><b>${v}</b></td><td>${(h.sua || []).includes(k) ? 'Người đã sửa' : 'Người xác nhận'}</td></tr>`)
        .join('')
    : '';
};

/* ---- cán bộ an toàn thực phẩm ---- */
const dgGuiAtp = (h) =>
  dgDoc(h, 'atp', BEP[0].t, iso(buaXa()), (d) => {
    const v = dgMay(d, 'hieu_luc_den')?.value;
    if (v && !h.han) h.han = v;
  });
const dgAtp = (h) => {
  const d = dgO(h, 'atp'),
    o = (k) => dgMay(d, k),
    chu = (k) => (o(k)?.value ? `<b>${E(o(k).value)}</b>${o(k).review ? ' <small class="hi">Xem bản gốc</small>' : ''}` : '<span class="hi">Chưa đọc được</span>');
  if (d.dang) return '<p role="status">VNPT SmartReader đang đọc</p>';
  if (d.loi) return `<p class="hi">${d.loi} Anh chị nhìn ảnh rồi điền.</p>`;
  if (!d.kq) return '';
  const ten = d.kq.checks.find((x) => x.name === 'ten')?.ok;
  return `<dl class="dg-atp"><div><dt>Tên cơ sở</dt><dd>${chu('co_so')}</dd></div><div><dt>Địa chỉ</dt><dd>${chu('dia_chi')}</dd></div><div><dt>Hiệu lực đến</dt><dd>${chu('hieu_luc_den')}</dd></div></dl>${ten ? '' : `<p class="hi">Không thấy tên ${BEP[0].t} trên giấy.</p>`}<p class="s">VNPT SmartReader đọc và điền sẵn ngày. Anh chị so với ảnh rồi mới duyệt.</p>`;
};

/* ---- thao tác, ghép vào A ở ung-dung.js ---- */
const dgDocHai = (c, chi) => {
  const h = hoSoGiay(c);
  Promise.all(
    gtCan(h)
      .map(([o]) => o)
      .filter((o) => (chi ? o === chi : !dgO(h, o).kq))
      .map((o) =>
        dgDoc(h, o, c.n.replace(/^(Cháu|Bác|Anh|Chị|Cô|Ông|Bà|Dì|Chú) /, ''), iso(hen(c.h)), () => {
          if (!dgDang(h)) c.docs = 1;
        }),
      ),
  );
};
const A_DOC_GIAY = {
  dggui() {
    const c = hanh(),
      h = hoSoGiay(c),
      g = gtCua(h),
      t = gtThieu(h);
    g.loi = t.length ? 'Còn thiếu: ' + t[0] : g.dongY ? '' : 'Đánh dấu đồng ý rồi gửi giúp phòng.';
    if (g.loi) return;
    g.sua = 0;
    const lan2 = !!h.gt;
    Object.assign(h, { gt: { luc: gio() }, xin: '', ok: '' });
    Object.assign(c, { gui: 1, docs: 0, chk: 0, choAnh: '' });
    if (!lan2) S.chat.push({ w: 'me', t: 'Đã gửi 2 ảnh: bảng kê viện phí, giấy hộ nghèo' }, { w: 'bot', t: 'Dạ con nhận được rồi. Phòng xem giấy tờ xong, chị Thu sẽ gọi cho bà ' + henGoi() + '.' });
    log('Người bệnh', c.id, 'Gửi 2 ảnh giấy tờ', 1);
    say('Đã gửi giấy tờ cho phòng Công tác xã hội');
    dgDocHai(c);
  },
  dgsua() {
    gtCua(hoSoGiay(hanh())).sua = 1;
  },
  dgchup(d) {
    const g = gtCua(hoSoGiay(hanh()));
    URL.revokeObjectURL(g.anh[d.k].url);
    delete g.anh[d.k];
    delete g.doc[d.k];
    g.sua = 1;
  },
  dgdoc(d) {
    dgDocHai(cur(), d.k);
  },
  dgxong() {
    const c = cur(),
      h = hoSoGiay(c),
      v = dgGia(h),
      t = dgThieu(h);
    if (t.length) return say('Còn thiếu: ' + t[0]);
    if (v.bhyt > v.tong) return say('BHYT trả nhiều hơn tổng chi phí, anh chị xem lại');
    const sua = ['bk', 'hn'].flatMap((o) => DG_TRUONG[o].filter(([k, , kieu]) => dgDaSua(dgO(h, o), k, kieu))),
      lech = dgKiem(h, c).filter(([ok]) => ok === 0).length;
    dgVao(c, v);
    c.hl = v.han;
    Object.assign(c, { docs: 1, chk: 1, benOn: 0, boHan: 0 });
    raQuyen();
    Object.assign(h, { ok: gio(), sua: sua.map(([k]) => k) });
    gtXoa(h.gm);
    log('Nhân viên', c.id, `Đã đối chiếu bản gốc, sửa ${sua.length} trường${sua.length ? ': ' + sua.map(([, x]) => x).join(', ') : ''}${lech ? `. Còn ${lech} chỗ chưa khớp` : ''}`, 1);
    if (c.ben) log('Mạng tri thức', c.giay, 'Quyền lợi chưa dùng, ước tính ' + fm(c.ben), 1);
    say('Đã ghi là đối chiếu xong');
  },
};
document.addEventListener('input', (e) => {
  const { dg, o } = e.target.dataset;
  if (dg) (dgO(hoSoGiay(cur()), o).sua ||= {})[dg] = e.target.value;
});
/* rời ô thì kiểm lại; chờ một nhịp để cú bấm vào nút bên cạnh không bị mất */
document.addEventListener('change', (e) => {
  const { dg, o } = e.target.dataset;
  if (!dg) return;
  const d = dgO(hoSoGiay(cur()), o),
    n = e.target.inputMode === 'numeric' && dg !== 'hieu_luc_den' ? dgSo(e.target.value) : null;
  (d.sua ||= {})[dg] = n == null ? e.target.value : so(n);
  setTimeout(() => giayThat(cur()) && draw(), 200);
});
