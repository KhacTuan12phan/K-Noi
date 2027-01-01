/* Màn hình của người bệnh: hỏi thăm, phiếu cơm và xe, quyền riêng tư. */

/* câu chữ nằm ở js/cau-hoi.js, ở đây chỉ gắn việc cần làm khi bà trả lời */
const Q = () => {
  const c = hanh();
  return [
    { f: (i) => (c.xoay = [0, 0.6, 0.9][i]), v: ['', 'Tiền viện phí tôi còn thiếu một ít.', 'Tiền viện phí tôi chưa biết xoay đâu ra.'] },
    { f: (i) => (c.di = [0.4, 1, 1.5][i]), v: ['', 'Hai bà cháu đi xe khách.', 'Cũng chưa biết đi bằng gì.'] },
    { k: 1 },
    { f: (i) => (c.stop = [0, 0.5, 1][i]), v: ['', 'Có lúc tôi cũng nghĩ tới chuyện cho cháu nghỉ.', 'Tôi đang tính cho cháu nghỉ.'] },
  ].map((q, n) => ({ ...q, o: HOI[n].o, them: HOI[n].them, t: HOI[n].t(dm(hen(c.h)) + ' này', dotCua(c)[0]) }));
};
const ask = {
  'Mấy giờ xe đón?': () => {
    const c = hanh(),
      v = ghepXe().xe.find((v) => v.p.some((p) => p.id === c.id));
    if (c.ok && !c.want.xe) return 'Dạ lần này chưa có phần xe. Hai bà cháu cần xe thì bà bấm Gặp chị Thu, phòng xem lại cho.';
    return c.ok && v
      ? `Dạ, xe ${v.t.toLowerCase().replace('xe ', '')} đón hai bà cháu ở ${c.don} lúc ${pickup(c.km)} ${thuong(dm(truoc(c.h)))}. Trước đó 30 phút con nhắc bà.`
      : c.ok
        ? 'Dạ, hai bà cháu được đi xe 0đ rồi. Phòng đang xếp chuyến, có giờ là con nhắn bà ngay.'
        : 'Dạ, phòng đang xem hồ sơ của An Tâm. Có xe là con nhắn giờ đón cho bà.';
  },
  'Ăn cơm ở đâu?': () => {
    const c = hanh();
    if (c.ok && !c.want.com) return 'Dạ lần này chưa có phần cơm. Bà cần thì bấm Gặp chị Thu, phòng xem lại cho.';
    return c.ok
      ? `Dạ, hai bà cháu có ${suat(c)} suất ở ${bepCho(c).t}. Bà nhờ An Tâm mở mục Phiếu, đưa mã cho cô bếp là được.`
      : 'Dạ, phòng duyệt xong thì phiếu cơm hiện ở mục Phiếu.';
  },
  'Thuốc này uống sao?': () =>
    'Dạ, chuyện thuốc con không dám trả lời thay bác sĩ. Con đã chuyển câu hỏi cho điều dưỡng khoa, cô điều dưỡng sẽ gọi lại cho bà.',
  'Tôi muốn gặp người thật': () =>
    'Dạ, con đã báo chị Thu ở phòng Công tác xã hội. Chị Thu sẽ gọi cho bà ' + henGoi() + '.',
};
const END = () => LOI_KET(henGoi());
/* trời trong lòng: nắng, mây, mưa theo mức 0 tới 10. Chỉ nhân viên thấy, ở thẻ mức nặng lòng */
const troi = (v) => {
  const k = v / 10,
    mix = (a, b) => a.map((x, i) => Math.round(x + (b[i] - x) * k)).join(' '),
    may = (x, y, s, o) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}"><path d="M-34 12C-46 12-46-6-32-7C-30-24-6-27 0-13C10-22 28-14 25-2C40-3 41 12 30 12Z" fill="rgb(${mix([255, 255, 255], [118, 136, 146])})"/></g>`;
  return `<svg viewBox="0 0 320 104" aria-hidden="true"><rect width="320" height="104" fill="rgb(${mix([255, 236, 205], [196, 208, 215])})"/><g transform="translate(160 ${46 + 34 * k})" opacity="${(1.15 - k).toFixed(2)}"><circle r="34" fill="#ffd27a" opacity=".45"/><circle r="22" fill="#f6b73c"/></g>${v > 1 ? may(112, 44, 0.8 + k * 0.5, cl(k * 1.6)) : ''}${v > 3 ? may(206, 40, 0.8 + k * 0.6, cl(k * 1.5 - 0.3)) : ''}${v > 5 ? may(160, 34, 1.5, cl(k * 2 - 0.9)) : ''}${v > 6 ? [...Array((v - 6) * 6)].map((_, i) => `<path d="M${62 + ((i * 47) % 200)} ${62 + ((i * 29) % 26)}l-3 11" stroke="#6d8a98" stroke-width="2.400" stroke-linecap="round"/>`).join('') : ''}<path d="M0 104V92C60 82 120 96 180 88S280 84 320 92V104Z" fill="rgb(${mix([157, 205, 180], [126, 158, 146])})"/></svg>`;
};
/* việc chung sau mỗi câu trả lời: ghi điểm, báo khẩn nếu cần, câu cuối thì khép lại và xin gọi */
const sauCau = (c, b) => {
  log('Chấm điểm ưu tiên', c.id, `${b} lên ${risk(c)}`.replace(/(\d+) lên \1$/, 'giữ $1'), 1);
  if (canKhan(c) && !goiDang(c.id)?.khan) {
    xinGoi(c.id, `Lời kể ở mức nặng${c.stop >= 1 ? ', đang định dừng điều trị' : ''}`, 1);
    log('Báo khẩn', c.id, 'Chuyển người thật gọi ngay', 1);
  }
  if (S.q === 4) {
    S.chat.push({ w: 'bot', t: END() });
    xinGoi(c.id, `Vừa trả lời hỏi thăm, điểm ưu tiên ${risk(c)}/100`);
  }
};
/* loi, can: có khi bà trả lời bằng giọng. Hồ sơ giữ nguyên lời bà, kèm máy hiểu là gì và dựa vào chữ nào */
const NGHE_NHAN = '<small>Bà nói, VNPT SmartVoice chép lại</small>';
const ans = (i, loi = '', can = '') => {
  const q = Q()[S.q],
    c = hanh(),
    b = risk(c);
  S.chat.push({ w: 'bot', t: S.dap + q.t }, loi ? { w: 'me', t: loi, h: NGHE_NHAN } : { w: 'me', t: q.o[i] });
  if (loi) c.nghe.push({ q: S.q, loi, hieu: q.o[i], can, g: gio() });
  S.dap = dap(S.q, +i);
  S.truoc = +i;
  q.f(i);
  if (loi) c.noi.push(loi[0].toUpperCase() + loi.slice(1) + '.');
  else if (q.v[i]) c.noi.push(q.v[i]);
  S.q++;
  log('Hỏi thăm', `Câu ${S.q}/4 của ${c.id}`, `Ghi nhận “${q.o[i]}”`, 1);
  sauCau(c, b);
};
/* lời mẫu cho câu hỏi mở, để thử khi không tiện nói */
const LOI_MAU = ['Cháu ăn được, tôi cũng đỡ lo.', 'Tôi lo quá, đêm nằm cứ trằn trọc.', 'Đêm nào tôi cũng thức. Chắc tôi chịu hết nổi rồi con ơi.'];
/* Bà kể trong lòng thế nào. loi rỗng là bà chưa muốn kể.
   Máy chỉ tạm xếp mức cho nhân viên xem, không nói mức hay điểm cho bà. */
/* gặp lời nguy cấp thì dừng hỏi, đưa ngay cho người thật */
const baoNguy = (c, r) => {
  S.q = 4;
  S.chat.push({ w: 'bot', t: r.nguy ? 'Con cảm ơn bà đã nói ra. Chuyện này cần người thật ở bên bà. Con đã báo phòng Công tác xã hội gọi cho bà ngay.' : 'Dạ, có dấu hiệu đó thì bà gọi 115, hoặc nhờ người đưa An Tâm tới cơ sở y tế gần nhất ngay. Đừng chờ con hỏi tiếp.' });
  xinGoi(c.id, r.nguy ? 'Gia đình có lời nói nguy cấp' : 'Gia đình kể có dấu hiệu cần cấp cứu', 1);
  log('Báo khẩn', c.id, 'Dừng hỏi thăm, chuyển người thật gọi ngay', 1);
};
/* lời nguy cấp nghe được qua giọng, ở bất kỳ câu nào */
const nguyCap = (c, loi, r) => {
  S.chat.push({ w: 'me', t: loi, h: NGHE_NHAN });
  c.noi.push(loi[0].toUpperCase() + loi.slice(1) + '.');
  c.nghe.push({ q: S.q, loi, hieu: r.nguy ? 'Lời nói nguy cấp' : 'Dấu hiệu cần cấp cứu', can: '', g: gio() });
  if (r.nguy) c.dis = 10;
  c.long = { m: r.nguy ? 3 : null, can: [['lời nói nguy cấp', loi]], thoi: 0, cap: r.cap, xn: '' };
  baoNguy(c, r);
};
/* lời nhắn bằng giọng cho phòng, sau khi đã hỏi thăm xong */
const loiNhanPhong = (loi) => {
  const c = hanh(),
    bo = hieuLoi(3, loi)?.i === 2;
  S.chat.push({ w: 'me', t: loi, h: NGHE_NHAN }, { w: 'bot', t: 'Dạ con gửi lời bà cho chị Thu rồi. Chị sẽ gọi cho bà ' + henGoi() + '.' });
  c.noi.push(loi[0].toUpperCase() + loi.slice(1) + '.');
  if (bo) c.stop = 1;
  xinGoi(c.id, 'Lời nhắn bằng giọng: ' + loi, bo && canKhan(c) ? 1 : 0);
};
const keLong = (loi, noi = 0) => {
  const c = hanh(),
    q = Q()[S.q],
    b = risk(c),
    r = loi ? docLong(noi ? suaNghe(loi) : loi) : null;
  S.chat.push({ w: 'bot', t: S.dap + (S.them ? q.them : q.t) }, { w: 'me', t: loi || 'Tôi chưa muốn kể.', ...(noi ? { h: NGHE_NHAN } : {}) });
  if (loi) c.noi.push(noi ? loi[0].toUpperCase() + loi.slice(1) + '.' : loi);
  if (noi) c.nghe.push({ q: S.q, loi, hieu: r.m === null ? 'Chưa đủ để xếp mức' : 'Nặng lòng mức ' + thuong(MUC_LONG[r.m].t), can: r.can.map((x) => x[1]).join(', '), g: gio() });
  S.loiKe = S.dap = '';
  if (r && r.m === null && !r.cap && !S.them) {
    S.them = 1;
    return log('Xếp mức nặng lòng', c.id, 'Chưa đủ để xếp, hỏi thêm một câu', 1);
  }
  S.them = 0;
  c.long = { m: r ? r.m : null, can: r ? r.can : [], thoi: loi ? 0 : 1, cap: r ? r.cap : 0, xn: '' };
  /* chưa hiểu thì tạm tính mức vừa, để người đó không bị xếp cuối danh sách */
  if (r) c.dis = r.nguy ? 10 : r.m === null ? Math.max(c.dis, MUC_LONG[2].v) : MUC_LONG[r.m].v;
  log('Xếp mức nặng lòng', c.id, !r ? 'Bà chưa muốn kể, nhân viên hỏi khi gọi' : r.m === null ? 'Chưa hiểu, chuyển nguyên lời cho nhân viên' : `Tạm xếp mức ${thuong(MUC_LONG[r.m].t)}, chờ nhân viên xem lại`, 1);
  if (r?.nguy || r?.cap) return baoNguy(c, r);
  S.truoc = r ? (r.m ?? 5) : 4;
  S.dap = dap(S.q, S.truoc);
  S.q++;
  if (r && r.m === null) xinGoi(c.id, 'Máy chưa hiểu lời kể, cần người đọc lại');
  sauCau(c, b);
};
const MIC = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 12.500a2.700 2.700 0 0 0 2.700-2.700V5.700a2.700 2.700 0 0 0-5.400 0v4.100a2.700 2.700 0 0 0 2.700 2.700zM4.800 9.800a5.200 5.200 0 0 0 10.400 0M10 15v2.500"/></svg>';
const oKe = () =>
  `<div class="ke"><p class="ke-nhan">Không tiện nói thì bấm thử một câu mẫu:</p><div class="ke-mau">${LOI_MAU.map((t, i) => `<button data-a="kemau" data-v="${i}">${MIC}<span>${t}</span></button>`).join('')}</div><label class="ke-nhan" for="loi-ke">Hoặc An Tâm gõ giúp bà:</label><div class="ke-go"><textarea id="loi-ke" rows="2" maxlength="400" placeholder="Bà nói sao, gõ vậy">${E(S.loiKe)}</textarea><button class="b p" data-a="guike">Gửi</button></div><button class="ke-thoi" data-a="kethoi">Bà chưa muốn kể</button></div>`;
/* những điều trên phiếu, để máy đọc cho bà nghe */
const phieuCua = (c) => {
  const v = ghepXe().xe.find((v) => v.p.some((p) => p.id === c.id)),
    ngay = docNgayThu(truoc(c.h));
  return {
    com: c.want.com && { suat: suat(c), mon: c.diet, bep: bepCho(c).t, ngay },
    xe: c.want.xe && c.km >= 50 && c.di >= 1 && (v ? { gio: docGio(pickup(c.km)), noi: c.don, ngay } : {}),
    tien: { k: c.choTien ? 'cho' : left(c) ? 'thieu' : 'du', tien: fm(left(c)) },
    ban: c.want.tam,
  };
};
const TI = {
  hoi: 'M3 4h14v9H9l-4 3.5V13H3z',
  ben: 'M7 9a2.600 2.600 0 1 0 0-5.200A2.600 2.600 0 0 0 7 9zM13.500 10a2.200 2.200 0 1 0 0-4.400 2.200 2.200 0 0 0 0 4.400zM2.500 16c.3-3 2-4.500 4.500-4.500s4.200 1.500 4.500 4.500M13 12.500c2.500-.3 4.200 1 4.500 3.500',
  phieu: 'M2.5 5h15v3.2a1.8 1.8 0 0 0 0 3.6V15h-15v-3.2a1.8 1.8 0 0 0 0-3.6zM12 5v10',
  giay: 'M5 2.5h7l3.5 3.5v11.5H5zM12 2.5V6h3.500M7.5 10h5.500M7.5 13.500h5.500',
  rieng: 'M5 9h10v7.5H5zM7 9V6.5a3 3 0 0 1 6 0V9',
  thieu: 'M10 17.5a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15zM10 6v5M10 13.6v.2',
  toi: 'M5 3h10v14l-2.5-1.7L10 17l-2.5-1.7L5 17zM7.5 7h5M7.5 10.300h5',
  lich: 'M3.5 4.5h13v12h-13zM3.5 8.500h13M7 3v3M13 3v3',
  phat: 'M2.5 9.5h15c0 4.5-3 7-5.5 7H8c-2.5 0-5.5-2.5-5.5-7zM7 6.5c0-1.5 1-1.5 1-3M11.5 6.5c0-1.5 1-1.5 1-3',
};
const chao = () => {
  const h = new Date().getHours();
  return h < 11 ? 'Chào buổi sáng' : h < 14 ? 'Chào buổi trưa' : h < 18 ? 'Chào buổi chiều' : 'Chào buổi tối';
};
/* chữ viết tay chỉ dành cho lời của người thật */
const tay2 = (k, ten, loi) => `<div class="nguoi">${mat(MAT[k])}<div><small>${ten}</small><p class="viet">${E(loi)}</p></div></div>`;
/* Cành đào của hai bà cháu: mỗi người đang lo là một bông hoa. Thân cây kéo dài theo số người, gốc ở dưới, ngọn ở trên. */
const VIEC_NGUOI = { thu: 'goi', bep: 'com', tai: 'xe', ban: 'tam', gop: 'gop' };
const thanCay = (() => {
  const T = [],
    P = [];
  for (let i = 0; i <= 30; i++) {
    const t = i / 30,
      x = 32 + 2.4 * t * Math.sin(t * 11),
      w = 1.6 + 3.2 * t;
    T.push(`${(x - w).toFixed(1)} ${(t * 100).toFixed(1)}`);
    P.unshift(`${(x + w).toFixed(1)} ${(t * 100).toFixed(1)}`);
  }
  return `<svg class="cay-goc" viewBox="0 0 64 100" preserveAspectRatio="none" aria-hidden="true"><path d="M${T.join('L')}L${P.join('L')}Z" fill="var(--go)"/></svg>`;
})();
const nhanhHoa = (i, no = 1) => {
  const k = i % 2 ? 1 : -1,
    x = (d) => 32 + k * d,
    re = (a, b) => `<path d="M32 ${a}Q${x(3)} ${a - 11} ${x(b)} ${a - 18}" fill="none" stroke="var(--go)" stroke-width="3" stroke-linecap="round"/>`;
  return `<svg class="nhanh" viewBox="0 0 64 76" aria-hidden="true">${
    no
      ? `${re(46, 11)}<g transform="translate(${x(12)} 23) scale(1.120) rotate(${i * 27})"><use href="#hoa"/></g><use href="#mam" transform="translate(${x(-1)} 67) rotate(${-k * 60}) scale(1.200)"/>`
      : `${re(34, 11)}<use href="#nu" transform="translate(${x(12)} 15) rotate(${k * 24}) scale(.950)"/><path d="M32 60Q${x(-3)} 50 ${x(-10)} 45" fill="none" stroke="var(--go)" stroke-width="2.500" stroke-linecap="round"/><use href="#nu" transform="translate(${x(-11)} 45) rotate(${-k * 34}) scale(.800)"/>`
  }</svg>`;
};
const canhNguoi = (L, cho) =>
  `<div class="cay">${thanCay}<ul>${L.map(([k, ten, loi], i) => `<li>${nhanhHoa(i)}<div><div class="cay-ten">${ic(VIEC_NGUOI[k])}<small>${ten}</small></div><p class="viet">${E(loi)}</p></div></li>`).join('')}${cho ? `<li class="cho">${nhanhHoa(L.length, 0)}<p>${cho}</p></li>` : ''}</ul></div>`;
const tabs = (k, a) =>
  `<nav>${a.map(([v, t]) => `<button data-a="tab" data-k="${k}" data-v="${v}" aria-pressed="${S[k] === v}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="${TI[v]}"/></svg>${t}</button>`).join('')}</nav>`;
/* năm bước của vai bên trái, điện thoại bên phải; dùng cho mọi vai ngoài bệnh viện */
const vaiDuo = (k, t, p, may, them = '') =>
  `<div class="vai-duo"><div class="vai-loi"><h1>${t}</h1><p>${p}</p>${thanhBuoc(k)}${them}<p class="s">Bản chạy thử, dùng dữ liệu mẫu. Không có người bệnh thật.</p></div>${may}</div>`;
V['nguoi-benh'] = () => {
  const c = hanh(),
    q = Q()[S.q],
    v = ghepXe().xe.find((v) => v.p.some((p) => p.id === c.id));
  const idXM = 'benh:' + c.id,
    xmBenh = c.want.tien && !daXM(idXM);
  let b = '';
  if (S.ptab === 'tam') S.ptab = 'hoi'; /* mục Tâm sự đã gộp vào khung Hỗ trợ 24/7; phiên mở từ bản trước thì về Hỏi thăm */
  if (S.ptab === 'cccd')
    b = `<h2>Căn cước của bà</h2>${xmBenh ? gtGui(hoSo(idXM)) : '<p><b>Phòng đã xác minh xong.</b> Ảnh đã được xóa.</p>'}<button class="b" style="width:100%;margin-top:8px" data-a="tab" data-k="ptab" data-v="hoi">Quay lại hỏi thăm</button>`;
  if (S.ptab === 'giay') b = dgNha();
  if (S.ptab === 'hoi')
    b =
      '<p class="ai-day">Đây là trợ lý tự động. Muốn nói chuyện với người thật, bà bấm Gặp chị Thu.</p>' +
      S.chat.map((m) => (m.w === 'thu' ? tay2('thu', 'Chị Thu, phòng Công tác xã hội', m.t) : `<div class="${m.w}">${m.h || ''}${E(m.t)}</div>`)).join('') +
      (q
        ? `<div class="bot">${S.dap}${S.them ? q.them : q.t}${NC.bat ? '' : `<button class="doc-to" data-a="docto" data-doc="cau" data-nghi="Đọc to cho bà nghe">${LOA}<span>${GIONG_BOT.nhan('cau', 'Đọc to cho bà nghe')}</span></button>`}</div>${ncVe()}${q.k ? oKe() : `<div class="opts">${q.o.map((o, i) => `<button class="b" data-a="ans" data-v="${i}">${o}</button>`).join('')}</div>`}`
        : `${
            goiDang(c.id)?.khan
              ? '' /* đang báo khẩn thì chưa nhắc chuyện giấy tờ */
              : !c.gui || giayMat(c)
              ? '<div class="viec"><b>Việc tiếp theo: gửi ảnh giấy tờ</b><p>Bảng kê viện phí và giấy hộ cận nghèo. An Tâm chụp giúp bà nha.</p><button class="b p" data-a="tab" data-k="ptab" data-v="giay">Chụp và gửi 2 giấy tờ</button></div>'
              : giayThat(c) && gtCan(hoSoGiay(c)).some(([o]) => dgMo(dgO(hoSoGiay(c), o), o))
              ? '<div class="viec"><b>Có tờ giấy máy chưa đọc rõ</b><p>Giấy còn trong tay thì An Tâm chụp lại giúp bà nha.</p><button class="b p" data-a="tab" data-k="ptab" data-v="giay">Xem và chụp lại</button></div>'
              : xmBenh && !choXM(idXM)
                ? '<div class="viec"><b>Việc tiếp theo: gửi ảnh căn cước của bà</b><p>Phòng cần biết đúng người rồi mới chi tiền quỹ. Cơm và xe không phải chờ. Chưa có căn cước thì bà bấm Gặp chị Thu, tới viện phòng xem trực tiếp.</p><button class="b p" data-a="tab" data-k="ptab" data-v="cccd">Gửi ảnh căn cước</button></div>'
              : c.ok && !c.den
                ? '<div class="viec"><b>Tới viện rồi thì bấm cho phòng biết</b><button class="b p" data-a="den">Hai bà cháu tới viện rồi</button></div>'
                : ''
          }<div class="opts">${Object.keys(ask)
            .map((k) => `<button class="b" data-a="ask" data-v="${k}">${k}</button>`)
            .join('')}</div>${goiDang(c.id)?.khan ? '' : ncVe(1)}`) +
      /* đặt cuối để luôn nằm trong tầm mắt khi khung chat tự cuộn xuống */
      (goiDang(c.id)?.khan
        ? '<div class="warn khan" role="alert"><b>Con đã báo khẩn cho phòng Công tác xã hội.</b><p>' + (c.long?.cap ? 'Bà gọi 115, hoặc nhờ người đưa An Tâm tới cơ sở y tế gần nhất ngay.' : 'Trong lúc chờ, bà đừng ở một mình, hãy gọi người thân hoặc hàng xóm sang. Nếu bà thấy không an toàn, hoặc nghĩ tới việc làm đau mình, gọi 115 ngay.') + '</p><a class="b p" href="tel:115">Gọi 115</a></div>'
        : '');
  if (S.ptab === 'phieu')
    b = c.ok
      ? `<button class="doc-to doc-phieu" data-a="docphieu" data-doc="phieu" data-nghi="Đọc phiếu cho bà nghe">${LOA}<span>${GIONG_BOT.nhan('phieu', 'Đọc phiếu cho bà nghe')}</span></button>${c.want.com ? `<div class="t com"><h3>${ic('com')}Phiếu cơm</h3><div class="big">${suat(c)} suất, món ${c.diet}</div><p>${bepCho(c).t}. Ăn từ chiều ${thuong(dm(truoc(c.h)))}.</p><p class="ma">Mã phiếu<b>${c.mc}</b></p></div>` : ''}
  ${c.want.xe && c.km >= 50 && c.di >= 1 ? `<div class="t"><h3>${ic('xe')}Vé xe 0đ</h3><div class="big">${v ? pickup(c.km) + ', ' + c.don : 'Đang xếp chuyến'}</div><p>${dm(truoc(c.h))}, ${c.pp} chỗ. Tới viện khoảng 17:00.</p><p class="ma">Mã vé<b>${c.mx}</b></p></div>` : ''}
  <div class="t tron"><h3>${ic('tien')}Viện phí</h3><div class="big">${c.choTien ? 'Chờ xác minh' : left(c) ? 'Còn thiếu ' + fm(left(c)) : 'Đã đủ'}</div><p>${c.choTien ? 'Phòng xem căn cước của bà xong thì chi phần quỹ. Bà cứ đưa An Tâm vào viện đúng hẹn.' : left(c) ? 'Phòng đang mời nhà hảo tâm góp tiếp. Bà cứ đưa An Tâm vào viện đúng hẹn.' : 'Lần này nhà mình không phải đóng thêm.'}</p></div>
  ${c.want.tam ? `<div class="t tron"><h3>${ic('tam')}Người trò chuyện</h3><div class="big">${c.dis >= 7 ? 'Tham vấn viên sẽ gọi' : c.dis >= 4 ? 'Người đồng bệnh' : 'Hỏi thăm mỗi tuần'}</div><p>Lúc nào không muốn nữa, bà cứ nói.</p></div>` : ''}`
      : '<p><b>Chưa có phiếu.</b></p><p>Phòng Công tác xã hội duyệt xong thì phiếu cơm và vé xe hiện ở đây.</p><button class="b p" style="width:100%" data-a="tab" data-k="ptab" data-v="hoi">Trả lời hỏi thăm</button>';
  if (S.ptab === 'ben') {
    const L = [['thu', 'Chị Thu, phòng Công tác xã hội', c.ok ? c.note : 'Có gì khó bà cứ nhắn con, không phiền đâu ạ.']];
    if (c.ok) {
      if (c.want.com) L.push(['bep', 'Cô bếp, ' + bepCho(c).t, 'Cô nấu món mềm cho An Tâm nha. Con ăn được nhiêu thì ăn, không cần ráng.']);
      if (c.want.xe && v) L.push(['tai', 'Bác tài, đón hai bà cháu ' + pickup(c.km), 'Lên xe mệt thì hai bà cháu cứ ngủ, tới nơi tôi gọi.']);
      if (c.want.tam) L.push(['ban', c.dis >= 7 ? 'Cô Vân, tham vấn viên' : 'Chị Mai, có con cùng bệnh', c.dis >= 7 ? 'Con sẽ gọi cho bà. Bà không cần chuẩn bị gì đâu ạ.' : 'Con của con xong đợt sáu rồi. Đêm nào khó ngủ thì bà nhắn con.']);
      if (c.got || c.hold) L.push(['gop', 'Một người góp viện phí, xin giấu tên', S.loi[c.id] || 'Gửi An Tâm phần còn thiếu của lần này.']);
    }
    b = `<h2>${c.ok ? L.length + ' người đang lo cùng hai bà cháu' : 'Có gì bà cứ nhắn chị Thu'}</h2>${c.ok ? '<p class="s">Mỗi bông hoa là một người.</p>' : ''}${canhNguoi(L, c.ok ? '' : 'Duyệt xong thì cô bếp, bác tài và người trò chuyện cũng hiện ở đây.')}`;
  }
  if (S.ptab === 'rieng')
    b = `<p><b>Chuyện của An Tâm, kể cho ai là do bà quyết định.</b></p><label class="sw"><span>Cho phòng Công tác xã hội xem hồ sơ để xét hỗ trợ<br><small>Cần có thì phòng mới xét được</small></span><input type="checkbox" checked disabled></label><label class="sw"><span>Kể hoàn cảnh cho nhà hảo tâm, giấu tên<br><small>Không có tên, ảnh hay số điện thoại</small></span><input type="checkbox" id="share" ${c.share ? 'checked' : ''}></label><p class="s" style="margin-top:14px">Bà tắt mục này thì nhà hảo tâm không còn thấy hoàn cảnh của An Tâm nữa. Cơm, xe và tiền từ quỹ bệnh viện vẫn như cũ.</p><p class="s" style="margin-top:10px">Nhắn cho chị Thu thì chị đọc. Lời nói với máy thì chị chỉ đọc khi bà cho; có lời nguy cấp, chị được báo để gọi ngay.</p>`;
  return (
    vaiDuo(
      'benh',
      'Điện thoại của bà ngoại An Tâm',
      'Bà không còn thấy đường, nên câu nào cũng có nút đọc to. An Tâm ngồi cạnh bấm giúp bà.',
      `<div class="ph">${SB()}<header>${LK}<button class="goi" data-a="gap"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 3h3l1.500 4L7.500 8.500c1 2 2 3 4 4L13 10.500l4 1.500v3c0 1-1 2-2 2C8.500 16.500 3.500 11.500 3 5c0-1 1-2 2-2z"/></svg>Gặp chị Thu</button></header><div class="hanh">${mat(MAT[c.id])}<p>${chao()}, hai bà cháu<br><b>An Tâm đã xong ${dotCua(c)[0] - 1} trên ${dotCua(c)[1]} đợt</b><br>Đợt ${dotCua(c)[0]} vào viện ${thuong(dm(hen(c.h)))}</p>${canh(c)}</div><div class="in" id="scr">${b}</div>${tabs(
        'ptab',
        [
          ['hoi', 'Hỏi thăm'],
          ['giay', 'Giấy tờ'],
          ['phieu', 'Phiếu'],
          ['ben', 'Người giúp'],
          ['rieng', 'Riêng tư'],
        ],
      )}</div>`,
    )
  );
};
