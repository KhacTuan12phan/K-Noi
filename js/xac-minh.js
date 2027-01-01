/* Xác minh danh tính (VNPT eKYC), đặt đúng chỗ tiền và trách nhiệm đi qua:
   - xe: người lái, trước khi được chở khách.
   - benh: người bệnh hoặc người nhà đại diện, trước khi chi tiền quỹ. Cơm, xe và người trò chuyện không phải chờ.
   - tam: nhà hảo tâm có tổng góp từ NGUONG_GOP, trước khi chuyển tiền. Người bệnh vẫn không biết tên.
   - bep: người đại diện bếp, một lần, trước bữa nhận nấu thêm đầu tiên.
   - atp: giấy an toàn thực phẩm của bếp. Không phải danh tính: cán bộ có chuyên môn duyệt, xem an-toan-thuc-pham.js.
   Ai không gửi ảnh được thì nhân viên xem giấy trực tiếp. Máy không tự duyệt.

   Ảnh và kết quả đọc chỉ nằm trong biến GT: không ghi vào bộ nhớ của trình duyệt, tải lại trang là mất, xác minh xong là xóa.
   Hồ sơ (S.veh với xe, S.xm với các vai khác) chỉ giữ: gm (mã nối tới GT), gt (giờ gửi, có phải giấy mẫu), xn (nhân viên đã xem bản gốc),
   bang (hạng và ngày hết hạn của bằng lái, chỉ với xe), ly (lý do giấy chưa đạt), xin (giờ xin gửi lại), ok (đã xác minh), truc (xem giấy trực tiếp). */

const NGUONG_GOP = 5 * M; /* mức giả định, bệnh viện quyết định khi dùng thật */
const GT_O = [
  ['bl1', 'Bằng lái, mặt trước'],
  ['bl2', 'Bằng lái, mặt sau'],
  ['cc1', 'Căn cước, mặt trước'],
  ['cc2', 'Căn cước, mặt sau'],
  ['mat', 'Ảnh chân dung'],
  ['atp', 'Giấy an toàn thực phẩm'],
  ['bk', 'Bảng kê viện phí'],
  ['hn', 'Giấy hộ nghèo, cận nghèo'],
];
const tongGop = () => daNhan(S.pl).reduce((t, p) => t + p.v, 0);
/* dau: dòng đầu ở màn hình nhân viên; moi: lời mời gửi ảnh; chua: khi chưa có ảnh; xn: điều nhân viên xác nhận */
const XM = {
  xe: {
    moi: 'Gửi ảnh giấy tờ để phòng kiểm. Xong phòng mới xếp khách.',
    dau: (v) => `<p><b>${v.nha ? 'Có xe nhà đăng ký' : 'Có xe mới đăng ký'}:</b> ${v.nha ? `${v.t} của ${E(goiThuong(v.own))}` : v.t}, ${thuong(TUYEN[v.tuyen])}, ${thuong(dm(truoc(v.h)))}.</p>`,
    can: (v) => `${v.t} cần bằng ${canHang(v.seat)}, còn hạn tới ngày đi.${v.seat <= 8 ? ' B1, B2 cấp trước năm 2025 vẫn dùng được.' : ''} Bằng A1, A2 không lái được ô tô.`,
    chua: 'Người lái chưa gửi ảnh giấy tờ.',
    xn: 'Tôi đã xem bản gốc bằng lái, căn cước, đăng kiểm và bảo hiểm xe.',
    nhan: 'Nhận xe này',
    bao: 'Đã nhận xe và xếp lại chuyến',
    ten: (v) => 'Xe ' + v.id,
    ai: (v) => (v.nha ? 'Nhà hảo tâm' : 'Xe 0đ'),
  },
  benh: {
    moi: 'Gửi ảnh căn cước và một ảnh chân dung của bà, người đại diện cho An Tâm.',
    dau: () => '<p><b>Xác minh người nhận hỗ trợ.</b> Người bệnh, hoặc người nhà đại diện nếu người bệnh nhỏ tuổi.</p>',
    chua: 'Gia đình chưa gửi ảnh căn cước. Cơm, xe và người trò chuyện vẫn duyệt được, chỉ tiền quỹ phải chờ.',
    xn: 'Tôi đã xem bản gốc căn cước, và đúng là người bệnh hoặc người đại diện.',
    nhan: 'Xác minh xong',
    bao: 'Đã xác minh người nhận hỗ trợ',
    ten: (h) => h.id.slice(5),
    ai: () => 'Người bệnh',
  },
  tam: {
    moi: 'Gửi ảnh căn cước và một ảnh chân dung để phòng xác minh.',
    dau: () => `<p><b>Cần xác minh người góp:</b> ${E(goiThuong(tenTam()))}, tổng góp ${fm(tongGop())}.</p>`,
    chua: 'Người góp chưa gửi ảnh căn cước. Nội dung chuyển khoản chưa hiện cho họ.',
    xn: 'Tôi đã đối chiếu căn cước với người góp. Không báo tên này cho người bệnh.',
    nhan: 'Xác minh xong',
    bao: 'Đã xác minh người góp, mở phần chuyển tiền',
    ten: () => 'Người góp',
    ai: () => 'Nhà hảo tâm',
  },
  bep: {
    moi: 'Lần đầu nhận nấu, phòng cần biết người đại diện của bếp. Gửi ảnh căn cước và một ảnh chân dung.',
    dau: () => `<p><b>Cần xác minh người đại diện:</b> ${BEP[0].t}.</p>`,
    chua: 'Bếp chưa gửi ảnh căn cước của người đại diện.',
    xn: 'Tôi đã xem bản gốc căn cước, và đúng là người đại diện của bếp.',
    nhan: 'Xác minh xong',
    bao: 'Đã xác minh người đại diện của bếp',
    ten: () => BEP[0].t,
    ai: () => 'Bếp 0đ',
  },
  atp: {
    moi: 'Gửi ảnh giấy chứng nhận đủ điều kiện an toàn thực phẩm. Cán bộ an toàn thực phẩm của bệnh viện xem và duyệt.',
    ten: () => BEP[0].t,
    ai: () => 'Bếp 0đ',
  },
  /* bảng kê viện phí và giấy hộ nghèo: không phải danh tính, chỉ dùng chung chỗ giữ ảnh. Xem doc-giay.js */
  giay: {
    ten: (h) => h.id.slice(5),
    ai: () => 'Người bệnh',
  },
};
const tenTam = () => hoSo('tam').ten || VAO.tam.mau;
/* id: mã xe như X3, hoặc benh:KN-0142, giay:KN-0142, tam, bep, atp */
const hoSo = (id) => S.veh.find((v) => v.id === id) || (S.xm[id] ??= { id });
const loaiXM = (h) => XM[h.id.split(':')[0]] || XM.xe;
/* ảnh mỗi vai cần gửi. Giấy an toàn thực phẩm, bảng kê và giấy hộ nghèo do SmartReader đọc, không qua eKYC. */
const GT_VAI = new Map([
  [XM.xe, ['bl1', 'bl2', 'cc1', 'cc2', 'mat']],
  [XM.atp, ['atp']],
  [XM.giay, ['bk', 'hn']],
]);
const gtCan = (h) => GT_O.filter(([o]) => (GT_VAI.get(loaiXM(h)) || ['cc1', 'cc2', 'mat']).includes(o));
const daXM = (id) => !!S.xm[id]?.ok;
const canXmTam = () => !daXM('tam') && tongGop() >= NGUONG_GOP;
/* đã gửi ảnh, đang chờ nhân viên */
const choXM = (id) => !!S.xm[id]?.gt && !daXM(id);
const GT_TRUONG = [
  ['ho_ten', 'Họ tên'],
  ['ngay_sinh', 'Ngày sinh'],
  ['so_giay_to', 'Số giấy tờ'],
  ['hang', 'Hạng bằng'],
  ['ngay_het_han', 'Ngày hết hạn'],
];
const GT = new Map(); /* gm -> { anh: {cc1: {c, url}}, dongY, loi, dang, kq } */
let gtMay = null; /* máy chủ: null chưa hỏi, { simulated, needs_key } hoặc { loi } */

const gtCua = (v) => {
  v.gm ||= maMoi('GT');
  if (!GT.has(v.gm)) GT.set(v.gm, { anh: {} });
  return GT.get(v.gm);
};
const gtThieu = (h) => gtCan(h).filter(([o]) => !gtCua(h).anh[o]).map(([, t]) => t);
/* đã gửi mà còn dùng được: giấy mẫu, hoặc ảnh vẫn còn trong trang */
const gtCon = (v) => !!v.gt && (!!v.gt.mau || !!v.gt.mien || !gtThieu(v).length);
const gtXoa = (gm) => {
  Object.values(GT.get(gm)?.anh || {}).forEach((x) => URL.revokeObjectURL(x.url));
  GT.delete(gm);
};
/* đã xác minh, đã hủy hoặc đã làm lại từ đầu thì bỏ ảnh */
const donGiayTo = () => {
  const can = new Set([...S.veh, ...Object.values(S.xm)].filter((v) => !v.ok && !v.huy).map((v) => v.gm));
  for (const gm of [...GT.keys()]) if (!can.has(gm)) gtXoa(gm);
};
const gtDat = async (g, o, c) => {
  const url = URL.createObjectURL(await EKYC.tep(c));
  if (g.anh[o]) URL.revokeObjectURL(g.anh[o].url);
  g.anh[o] = { c, url };
  if (g.doc) delete g.doc[o]; /* ảnh mới thì kết quả đọc cũ không còn đúng */
};

/* ---- bên gửi ---- */
const gtGui = (v0) => {
  const v = hoSo(v0.id),
    g = gtCua(v),
    atp = v.id === 'atp';
  if (gtCon(v))
    return `<p><b>Đã gửi giấy tờ lúc ${v.gt.luc}.</b> ${atp ? (v.gt.mien ? 'Cán bộ an toàn thực phẩm sẽ hẹn tới xem bếp.' : 'Cán bộ an toàn thực phẩm đang xem.') : 'Phòng Công tác xã hội đang xem.'}</p><div class="opts"><button class="b" data-a="gtsua" data-v="${v.id}">Gửi lại ảnh khác</button></div>`;
  return `${v.ly ? `<p><b class="hi">Giấy chưa đạt:</b> ${E(v.ly)}</p>` : v.xin ? `<p><b class="hi">Phòng nhờ gửi lại ảnh rõ hơn.</b></p>` : v.gt ? '<p><b class="hi">Trang đã tải lại nên ảnh không còn.</b> Gửi lại giúp phòng.</p>' : ''}<p>${loaiXM(v).moi}</p>${loaiXM(v).can ? `<p>${loaiXM(v).can(v)}</p>` : ''}
<div class="gt-o">${gtCan(v).map(
    ([o, t]) =>
      `<div class="${o}"><label>${g.anh[o] ? `<img src="${g.anh[o].url}" alt="">` : '<span>Chọn ảnh</span>'}<input type="file" accept="image/*" data-gt="${o}" data-xe="${v.id}" aria-label="${t}"></label><div><small>${t}</small>${g.anh[o] ? `<button data-a="gtxoay" data-v="${v.id}" data-k="${o}">Xoay</button>` : ''}</div></div>`,
  ).join('')}</div>${g.loi ? `<p class="hi" role="alert">${E(g.loi)}</p>` : ''}${
    atp
      ? `<label class="gt-dy"><input type="checkbox" id="gt-dy-atp" data-dy="atp" ${g.dongY ? 'checked' : ''}><span>Gửi ảnh này tới VNPT để máy điền sẵn ngày và tên bếp. Không chọn thì cán bộ tự điền.</span></label><div class="opts"><button class="b p" data-a="gtgui" data-v="atp">Gửi giấy của bếp</button><button class="b" data-a="atpmien">Bếp không thuộc diện phải có giấy</button><button class="b" data-a="gtmau" data-v="atp">Dùng giấy mẫu để xem thử</button></div>`
      : `
<label class="gt-dy"><input type="checkbox" id="gt-dy-${v.id}" data-dy="${v.id}" ${g.dongY ? 'checked' : ''}><span>Tôi đồng ý để phòng Công tác xã hội gửi ảnh giấy tờ tùy thân và chân dung tới VNPT để kiểm.</span></label>
<div class="opts"><button class="b p" data-a="gtgui" data-v="${v.id}">Gửi cho phòng</button><button class="b" data-a="gtmau" data-v="${v.id}">Dùng giấy tờ mẫu để xem thử</button></div><p class="s gt-ghi">Ảnh chỉ nằm trong thẻ trình duyệt này. Phòng kiểm xong là xóa.</p>`
  }`;
};

/* ---- bên nhân viên ---- */
/* một bước kiểm: [tên, địa chỉ, ảnh cần gửi, thêm gì, câu khi không có gì bất thường] */
const GT_VIEC = [
  ['Đọc bằng lái', 'ocr', { front: 'bl1', back: 'bl2' }, { document: 'bang_lai' }, 'Đọc được'],
  ['Đọc căn cước', 'ocr', { front: 'cc1', back: 'cc2' }, { document: 'cccd' }, 'Đọc được'],
  ['Bằng lái, mặt trước', 'liveness-card', { image: 'bl1' }, {}, 'Không thấy dấu chụp lại'],
  ['Bằng lái, mặt sau', 'liveness-card', { image: 'bl2' }, {}, 'Không thấy dấu chụp lại'],
  ['Căn cước, mặt trước', 'liveness-card', { image: 'cc1' }, {}, 'Không thấy dấu chụp lại'],
  ['Căn cước, mặt sau', 'liveness-card', { image: 'cc2' }, {}, 'Không thấy dấu chụp lại'],
  ['Ảnh chân dung', 'liveness-face', { image: 'mat' }, {}, 'Không thấy dấu ảnh chụp lại'],
  ['Khuôn mặt và ảnh căn cước', 'compare', { front: 'cc1', face: 'mat' }, {}, 'Khớp'],
  ['Khuôn mặt và ảnh bằng lái', 'compare', { front: 'bl1', face: 'mat' }, {}, 'Khớp'],
];
const gtViec = (h) => {
  const co = gtCan(h).map(([o]) => o);
  return GT_VIEC.filter((x) => Object.values(x[2]).every((o) => co.includes(o)));
};
const docCua = (kq, ten) => kq.find((k) => k.ten === ten)?.doc;
const gtDoc = (tra) => Object.fromEntries(tra.fields.map((f) => [f.name, { v: f.value, xem: tra.to_review.includes(f.name) }]));
const gtChuan = (t) => (t || '').normalize('NFC').toUpperCase().replace(/\s+/g, ' ').trim();
/* bằng lái và căn cước có cùng một người không: so họ tên và ngày sinh máy đọc được.
   Không đọc được chữ trên bằng thì dựa vào khuôn mặt: ảnh trên cả hai giấy cùng khớp ảnh chân dung. */
const gtCungNguoi = (kq) => {
  const [a, b] = [docCua(kq, 'Đọc bằng lái'), docCua(kq, 'Đọc căn cước')],
    khop = (ten) => kq.some((k) => k.ten === ten && !k.loi && !k.canh.length);
  if (!a && khop('Khuôn mặt và ảnh bằng lái') && khop('Khuôn mặt và ảnh căn cước')) return { ten: 'Bằng lái và căn cước', tot: 'Ảnh trên hai giấy cùng khớp ảnh chân dung', canh: [] };
  if (!a || !b) return null;
  const lech = ['ho_ten', 'ngay_sinh'].filter((k) => !a[k]?.v || gtChuan(a[k].v) !== gtChuan(b[k]?.v));
  return { ten: 'Bằng lái và căn cước', tot: 'Cùng họ tên và ngày sinh', canh: lech.map((k) => (k === 'ho_ten' ? 'Họ tên không giống nhau' : 'Ngày sinh không giống nhau')) };
};
const gtMauKq = (h) => {
  const doc = (ten, them) => ({ ho_ten: { v: ten }, ngay_sinh: { v: '01/01/1980' }, so_giay_to: { v: '000000000000' }, ngay_het_han: { v: '01/01/2032', xem: 1 }, ...them }),
    kq = gtViec(h).map(([ten, , , , tot]) => ({
      ten,
      tot,
      canh: [],
      doc: ten === 'Đọc bằng lái' ? doc('NGUYỄN VĂN MẪU', { hang: { v: 'D', xem: 1 } }) : ten === 'Đọc căn cước' ? doc('NGUYỄN VĂN MẪU') : undefined,
    })),
    cung = gtCungNguoi(kq);
  return cung ? [...kq, cung] : kq;
};
/* ---- bằng lái có hợp với xe không (js/bang-lai.js). v.bang: { hang, han }, máy điền sẵn khi đọc được, nhân viên sửa theo bản gốc ---- */
const gtDien = (v, kq) => {
  const d = docCua(kq, 'Đọc bằng lái');
  if (!d) return;
  v.bang = { hang: v.bang?.hang || hangTuMay(d.hang?.v, d.ngay_cap?.v), han: v.bang?.han || ngayTuMay(d.ngay_het_han?.v) };
};
const gtXet = (v) => {
  const d = docNgay(v.bang?.han || '');
  return xetBang({ hang: v.bang?.hang, han: d ? iso(d) : '', khach: v.seat, xe: v.t, ngayDi: iso(truoc(v.h)) });
};
const gtHang = (v) =>
  `<fieldset class="gt-hang"><legend>Bằng có lái được xe này không</legend><p>${v.t} cần bằng ${canHang(v.seat)}. ${docCua(gtCua(v).kq || [], 'Đọc bằng lái') ? 'Máy đã điền phần đọc được, anh chị đối chiếu bản gốc.' : 'Anh chị chọn theo bản gốc, hoặc theo bằng lái trên VNeID của bác tài.'}</p>
<label class="gt-khoa"><span>Hạng bằng</span><select id="hang-${v.id}" data-bang="hang" data-v="${v.id}"><option value="">Chọn hạng</option>${HANG_BANG.map(([h]) => `<option ${h === v.bang?.hang ? 'selected' : ''}>${h}</option>`).join('')}</select></label>
<label class="gt-khoa"><span>Ngày hết hạn</span><input id="han-${v.id}" data-bang="han" data-v="${v.id}" inputmode="numeric" autocomplete="off" placeholder="31/12/2028" value="${E(v.bang?.han || '')}"><small>Ghi theo dạng ngày/tháng/năm.</small></label></fieldset>`;
/* phần cuối bảng duyệt: lời kết về bằng lái và các nút. Vẽ lại riêng khi đang gõ để không mất chỗ gõ */
const gtChot = (v) => {
  const x = loaiXM(v),
    g = gtCua(v),
    con = gtCon(v),
    b = x === XM.xe ? gtXet(v) : { ok: true, loi: [] },
    khoa = (ok) => (ok && b.ok && !g.dang ? '' : 'disabled');
  return `${x !== XM.xe || b.thieu ? '' : `<p class="gt-ket ${b.ok ? 'tot' : 'hi'}" role="status">${b.ok ? 'Bằng lái được xe này và còn hạn tới ngày đi.' : b.loi.join(' ')}</p>`}${
    con ? `<label class="gt-dy"><input type="checkbox" id="xn-${v.id}" data-xn="${v.id}" ${v.xn ? 'checked' : ''}><span>${x.xn}</span></label>` : ''
  }<div class="row">${con ? `<button class="b p" data-a="gtnhan" data-v="${v.id}" ${khoa(v.xn)}>${x.nhan}</button>` : `<button class="b" data-a="gttruc" data-v="${v.id}" ${khoa(1)}>Đã xem bản gốc trực tiếp</button>`}${
    b.loi.length ? `<button class="b" data-a="gtxin" data-v="${v.id}">Báo bác tài bằng chưa hợp</button>` : con ? `<button class="b" data-a="gtxin" data-v="${v.id}" ${g.dang ? 'disabled' : ''}>Nhờ gửi lại ảnh</button>` : ''
  }</div>`;
};
async function gtKiem(v) {
  const g = gtCua(v);
  Object.assign(g, { dang: 1, kq: [], loi: '', saiKhoa: 0 });
  draw();
  for (const [ten, duong, anh, them, tot] of gtViec(v)) {
    const f = new FormData();
    for (const [k, o] of Object.entries(anh)) f.append(k, await EKYC.tep(g.anh[o].c), o + '.jpg');
    for (const [k, x] of Object.entries(them)) f.append(k, x);
    const ra = { ten, tot, canh: [] };
    try {
      const tra = await EKYC.goi(duong, f);
      ra.canh = tra.warnings.map((w) => w.text);
      ra.thu = tra.simulated;
      if (tra.fields) ra.doc = gtDoc(tra);
    } catch (e) {
      if (e.dung) {
        Object.assign(g, { dang: 0, kq: g.kq.length ? g.kq : null, loi: e.message, saiKhoa: e.saiKhoa });
        return GT.get(v.gm) === g && draw();
      }
      ra.loi = e.message;
      ra.kyThuat = e.kyThuat;
    }
    if (GT.get(v.gm) !== g) return; /* đã hủy hoặc trang đã làm lại trong lúc chờ */
    g.kq.push(ra);
    draw();
  }
  const cung = gtCungNguoi(g.kq);
  if (cung) g.kq.push(cung);
  gtDien(v, g.kq);
  g.dang = 0;
  const xem = g.kq.filter((k) => k.canh.length || k.loi).length;
  log('eKYC', 'Giấy tờ: ' + loaiXM(v).ten(v), xem ? `${xem} mục cần xem lại` : 'Không có cảnh báo', g.kq.some((k) => k.thu) ? 0 : 1);
  draw();
}
const gtHoiMay = async () => {
  gtMay = {};
  try {
    gtMay = await EKYC.goi('status');
  } catch (e) {
    gtMay = { loi: e.message };
  }
  draw();
};
const gtBang = (kq) => {
  const cot = [
      ['Bằng lái', docCua(kq, 'Đọc bằng lái')],
      ['Căn cước', docCua(kq, 'Đọc căn cước')],
    ].filter(([, d]) => d),
    o = (d, k) => (d[k]?.v ? `<b>${E(k === 'so_giay_to' ? EKYC.cheSo(d[k].v) : d[k].v)}</b>${d[k].xem ? '<br><small class="hi">Xem bản gốc</small>' : ''}` : '');
  return cot.length
    ? `<table class="doc gt-bang"><thead><tr><th>Trường</th>${cot.map(([t]) => `<th>${t}</th>`).join('')}</tr></thead><tbody>${GT_TRUONG.filter(([k]) => cot.some(([, d]) => d[k]))
        .map(([k, t]) => `<tr><td>${t}</td>${cot.map(([, d]) => `<td>${o(d, k)}</td>`).join('')}</tr>`)
        .join('')}</tbody></table>`
    : '';
};
/* v là hồ sơ thật (S.veh hoặc S.xm), không phải bản sao */
const gtPhong = (v) => {
  const x = loaiXM(v),
    viec = gtViec(v).length,
    g = gtCua(v),
    mau = v.gt?.mau,
    con = gtCon(v);
  if (con && !mau && !gtMay) gtHoiMay();
  if (!con)
    return `<div class="note gt-phong">${x.dau(v)}<p>${v.xin ? `Đã nhờ gửi lại ảnh lúc ${v.xin}.` : v.gt ? 'Trang đã tải lại nên ảnh không còn, cần gửi lại.' : x.chua}</p>${x === XM.xe ? gtHang(v) : ''}<div id="gt-chot-${v.id}">${gtChot(v)}</div></div>`;
  const kiem = mau
    ? `<p><b>Giấy tờ mẫu, không có ảnh thật.</b> Kết quả dưới đây cũng là mẫu.</p>${g.kq ? '' : `<button class="b" data-a="gtkiem" data-v="${v.id}">Xem kết quả mẫu</button>`}`
    : `<div class="gt-xem">${gtCan(v).map(([o, t]) => `<button data-a="gtxem" data-v="${v.id}" data-k="${o}" aria-label="Phóng to: ${t}"><img src="${g.anh[o].url}" alt=""><small>${t}</small></button>`).join('')}</div>
${gtMay?.loi ? `<p class="hi">${E(gtMay.loi)} Anh chị vẫn xác minh được bằng cách xem bản gốc.</p>` : ''}${gtMay?.simulated ? '<p><b>Máy chủ chưa có khóa VNPT, kết quả là mô phỏng.</b></p>' : ''}
${gtMay?.needs_key ? `<label class="gt-khoa ${g.saiKhoa ? 'sai' : ''}"><span>Khóa nhân viên</span><input id="khoa-nv" type="password" autocomplete="off" spellcheck="false" value="${E(EKYC.khoa.doc())}"><small>K-Nối cấp riêng cho nhân viên công tác xã hội.</small></label>` : ''}
${g.loi ? `<p class="hi" role="alert">${E(g.loi)}</p>` : ''}
${gtMay?.loi ? '' : `<button class="b ${g.kq ? '' : 'p'}" data-a="gtkiem" data-v="${v.id}" ${g.dang || gtMay?.simulated == null ? 'disabled' : ''}>${g.dang ? `Đang kiểm ${Math.min(g.kq.length + 1, viec)}/${viec}` : g.kq ? 'Kiểm lại' : 'Kiểm bằng VNPT eKYC'}</button>`}`;
  const kq = g.kq?.length
    ? `<ul class="gt-kq" aria-live="polite">${g.kq.map((k) => `<li class="${k.kyThuat ? 'xem' : k.loi ? 'hong' : k.canh.length ? 'xem' : 'tot'}"><b>${k.ten}</b><div>${k.kyThuat ? `<span>Chọn hạng theo bản gốc</span><small>${E(k.loi)}</small>` : k.loi ? `<span>Chưa kiểm được</span><small>${E(k.loi)}</small>` : k.canh.length ? k.canh.map((c) => `<span>${E(c)}</span>`).join('') : `<span>${k.tot}</span>`}</div></li>`).join('')}</ul>${gtBang(g.kq)}<p class="s">Máy chỉ nêu dấu cần xem lại, người quyết định là anh chị.${x === XM.xe && !docCua(g.kq, 'Đọc bằng lái') && !g.dang ? ' VNPT không đọc được bằng lái thì vẫn xác minh được: chọn hạng theo bản gốc ở dưới, hoặc <a href="kiem-giay-to.html" target="_blank" rel="noopener">thử các cách đọc khác</a>.' : ''}</p>`
    : '';
  return `<div class="note gt-phong">${x.dau(v)}${kiem}${kq}
${x === XM.xe ? gtHang(v) : ''}<div id="gt-chot-${v.id}">${gtChot(v)}</div></div>`;
};

/* xác minh xong: ghi lại, và mở phần đang chờ của vai đó */
const xmXong = (h, truc) => {
  const x = loaiXM(h);
  Object.assign(h, { ok: x === XM.xe ? 1 : gio(), truc: truc ? 1 : 0, xin: '' });
  log('Nhân viên', x.ten(h), truc ? 'Xem giấy trực tiếp, đã xác minh' : h.gt.mau ? 'Đã xác minh bằng giấy tờ mẫu' : 'Đã xem bản gốc, đã xác minh', 1);
  const c = h.id.startsWith('benh:') && C(h.id.slice(5));
  if (c?.choTien) chiQuy(c);
  say(x.bao);
};
/* dòng ghi lại sau khi đã xác minh */
const xmGhi = (id) => {
  const h = hoSo(id);
  return `<p class="s">Đã xác minh lúc ${h.ok}${h.truc ? ', xem giấy trực tiếp' : h.gt?.mau ? ', bằng giấy tờ mẫu' : ''}.</p>`;
};

/* xe chỉ được nhận khi hạng bằng hợp với xe và còn hạn tới ngày đi */
const bangDuoc = (v) => loaiXM(v) !== XM.xe || gtXet(v).ok;

/* ---- thao tác, ghép vào A ở ung-dung.js ---- */
const A_GIAY_TO = {
  gtgui(d) {
    const v = hoSo(d.v),
      g = gtCua(v),
      t = gtThieu(v);
    g.loi = t.length ? 'Còn thiếu: ' + t.map(thuong).join('; ') : g.dongY || v.id === 'atp' ? '' : 'Đánh dấu đồng ý rồi gửi giúp phòng.';
    if (g.loi) return;
    Object.assign(v, { gt: { luc: gio() }, xin: '', xn: 0, ly: '', tick: {}, han: '', bang: null });
    if (v.id === 'tam') v.ten = S.tk?.vai === 'tam' ? S.tk.ten : '';
    if (v.id === 'atp' && g.dongY) dgGuiAtp(v);
    log(loaiXM(v).ai(v), loaiXM(v).ten(v), 'Gửi ảnh giấy tờ', 1);
    say(v.id === 'atp' ? 'Đã gửi cho cán bộ an toàn thực phẩm' : 'Đã gửi giấy tờ cho phòng Công tác xã hội');
  },
  gtmau(d) {
    const v = hoSo(d.v);
    gtXoa(v.gm);
    Object.assign(v, { gt: { luc: gio(), mau: 1 }, xin: '', xn: 0, ly: '', tick: {}, han: '', bang: null });
    say(v.id === 'atp' ? 'Đã gửi cho cán bộ an toàn thực phẩm' : 'Đã gửi giấy tờ cho phòng Công tác xã hội');
  },
  gtsua(d) {
    const v = hoSo(d.v);
    gtCua(v).kq = null;
    Object.assign(v, { gt: null, xn: 0 });
  },
  gtxoay(d) {
    const g = gtCua(hoSo(d.v));
    gtDat(g, d.k, EKYC.xoay(g.anh[d.k].c)).then(draw);
  },
  gtxem(d) {
    const h = document.createElement('dialog');
    h.className = 'gt-to';
    h.innerHTML = `<img src="${gtCua(hoSo(d.v)).anh[d.k].url}" alt="${GT_O.find(([o]) => o === d.k)[1]}"><button class="b">Đóng</button>`;
    h.onclick = () => h.close();
    h.onclose = () => h.remove();
    document.body.append(h);
    h.showModal();
  },
  gtkiem(d) {
    const v = hoSo(d.v),
      g = gtCua(v);
    if (v.gt.mau) return gtDien(v, (g.kq = gtMauKq(v)));
    if (gtMay?.needs_key && !EKYC.khoa.doc()) return Object.assign(g, { loi: 'Nhập khóa nhân viên rồi bấm kiểm.', saiKhoa: 1 });
    gtKiem(v);
  },
  gtxin(d) {
    const v = hoSo(d.v),
      loi = loaiXM(v) === XM.xe ? gtXet(v).loi : [];
    gtXoa(v.gm);
    Object.assign(v, { gt: null, xin: gio(), xn: 0, bang: null, ly: loi.length ? loi.join(' ') + ' Nhờ người lái khác có bằng hợp thì gửi giấy của người đó.' : '' });
    say(loi.length ? 'Đã báo bác tài' : 'Đã nhờ gửi lại ảnh');
  },
  gtnhan(d) {
    const v = hoSo(d.v);
    if (v.xn && gtCon(v) && bangDuoc(v)) xmXong(v);
  },
  gttruc(d) {
    const v = hoSo(d.v);
    if (bangDuoc(v)) xmXong(v, 1);
  },
};
document.addEventListener('change', async (e) => {
  const t = e.target;
  if (t.dataset.gt && t.files[0]) {
    const g = gtCua(hoSo(t.dataset.xe));
    g.loi = '';
    try {
      await gtDat(g, t.dataset.gt, await EKYC.mo(t.files[0]));
    } catch (x) {
      g.loi = x.message;
    }
    draw();
  } else if (t.dataset.dy) {
    Object.assign(gtCua(hoSo(t.dataset.dy)), { dongY: t.checked, loi: '' });
    draw();
  }
  else if (t.dataset.xn) {
    hoSo(t.dataset.xn).xn = t.checked ? 1 : 0;
    draw();
  }
});
document.addEventListener('input', (e) => {
  if (e.target.id === 'khoa-nv') EKYC.khoa.ghi(e.target.value);
  const { bang, v: id } = e.target.dataset;
  if (bang) {
    const v = hoSo(id);
    v.bang = { ...v.bang, [bang]: e.target.value };
    $('#gt-chot-' + id).innerHTML = gtChot(v);
  }
});
