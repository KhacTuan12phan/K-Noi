/* Nói chuyện với người thật: người bệnh, bếp, tài xế, nhà hảo tâm nhắn cho chị Thu ở phòng Công tác xã hội, chị đọc và trả lời.
   Máy không có cảm xúc nên không thay được phần này; máy chỉ nghe trong lúc chờ (js/tam-su.js).

   Tin nằm trong bộ nhớ của trang và chuyền giữa các cửa sổ của cùng một trình duyệt bằng BroadcastChannel: mở hai cửa sổ,
   một bên là người bệnh, một bên là chị Thu, thì nhắn qua lại ngay được. Chưa có nơi lưu chung nên hai máy khác nhau chưa thấy tin của nhau. */

const NT = new Map(); /* mã phòng -> { ma, vai, ai, ten, tin, docNv, docKh, khan, ban } */
let ntChon = ''; /* phòng chị Thu đang mở */
const ntNhap = {}; /* chữ chị Thu đang gõ dở cho từng phòng */
let ntGoiY = ''; /* mã phòng đang chờ máy viết nháp */
const NT_VAI = ['benh', 'tam', 'bep', 'xe'];
const ntVai = () => (S.ke ? 'benh' : NT_VAI.includes(S.tk?.vai) ? S.tk.vai : '');
/* bà, An Tâm và người nhà khác mỗi người một phòng, người này không đọc được lời người kia */
const ntMa = () => (ntVai() === 'benh' ? TS.ai && 'benh-' + TS.ai : ntVai());
const ntPhong = (ma) =>
  NT.get(ma) || { ma, vai: ma.split('-')[0], ai: ma.split('-')[1] || '', ten: ma === 'benh-ba' ? 'Bà ngoại An Tâm' : ma === 'benh-tam' ? 'An Tâm' : ma === 'benh-khac' ? 'Người nhà An Tâm' : S.tk?.ten || '', tin: [], docNv: 0, docKh: 0, khan: 0, ban: 0 };
const ntMoiNv = (p) => p.tin.slice(p.docNv).filter((m) => m.w === 'kh').length;
const ntMoiKh = (p) => p.tin.slice(p.docKh).filter((m) => m.w === 'nv').length;
const ntChuaDoc = () => [...NT.values()].filter(ntMoiNv).length;
const ntKhachChuaDoc = () => (ntMa() && NT.has(ntMa()) ? ntMoiKh(NT.get(ntMa())) : 0);

const ntKenh = (() => {
  try {
    return new BroadcastChannel('knoi-nguoi-that');
  } catch {
    return null; /* trình duyệt cũ: vẫn dùng được khi đổi vai trong một cửa sổ */
  }
})();
const ntGhi = (p) => {
  p.ban++;
  NT.set(p.ma, p);
  ntKenh?.postMessage({ k: 'phong', p });
};
const ntVeLai = () => {
  HO_TRO.ve();
  HO_TRO.cham();
  if (now === 'tin-nhan') {
    draw();
    const e = $('#nt-chu');
    if (e && document.activeElement === e) e.setSelectionRange(e.value.length, e.value.length);
  } else if (now && khu === 'phong') veKhung(now);
};
ntKenh?.addEventListener('message', ({ data: d }) => {
  if (d?.k === 'xin') return NT.forEach((p) => ntKenh.postMessage({ k: 'phong', p }));
  const p = d?.k === 'phong' && d.p,
    cu = p && NT.get(p.ma);
  if (!p || (cu && cu.ban >= p.ban)) return;
  NT.set(p.ma, p);
  const moi = p.tin.length > (cu?.tin.length || 0) && p.tin.at(-1);
  if (moi && moi.w === 'kh' && S.tk?.vai === 'phong') say('Tin mới từ ' + goiThuong(p.ten));
  if (moi && moi.w === 'nv' && p.ma === ntMa()) ntCoTra(moi);
  ntVeLai();
});
ntKenh?.postMessage({ k: 'xin' });
/* chị Thu vừa trả lời: bà không thấy đường thì đọc to */
const ntCoTra = (m) => {
  say('Chị Thu vừa trả lời');
  if (TS.doc && ntMa() === 'benh-ba' && NN.tieng() === 'vi') GIONG_BOT.doc(m.id, m.t);
};
const ntMaTin = () => 'nt' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

/* phía người nhắn */
const ntGui = (chu) => {
  const p = ntPhong(ntMa()),
    x = tsXet(chu);
  GIONG_BOT.mo();
  p.tin.push({ w: 'kh', t: chu, g: gio(), id: ntMaTin() });
  p.docKh = p.tin.length;
  /* lời nguy cấp vẫn tới chị Thu, nhưng không bắt ai ngồi chờ tin nhắn */
  if (x.loai === 'nguy' || x.loai === 'cap') {
    p.khan = x.loai;
    if (p.vai === 'benh') tsBao(x.loai === 'nguy' ? 'Tâm sự: có lời nói nguy cấp' : 'Tâm sự: kể có dấu hiệu cần cấp cứu', 1);
  }
  ntGhi(p);
  ntVeLai();
};
const NT_LOI = {
  ba: 'Bà cứ nhắn, chị Thu đọc và trả lời bà ở đây. Chị là người thật.',
  tam: 'Em cứ nhắn, chị Thu đọc và trả lời em ở đây. Chị là người thật.',
  '': 'Anh chị cứ nhắn, chị Thu đọc và trả lời ở đây. Chị là người thật.',
};
const ntThan = () => {
  if (!ntMa()) return `<div class="ts-cua">${tsCua()}</div>`;
  const p = ntPhong(ntMa()),
    cuoi = p.tin.at(-1);
  const dau = `<div class="nt-dau">${mat(MAT.thu)}<div><b>Chị Thu</b><small>Phòng Công tác xã hội</small><p>${NT_LOI[p.ai] || NT_LOI['']}</p>${p.tin.length ? '' : `<p class="s">Chị trả lời chậm nhất ${henGoi()}.</p>`}</div></div>`;
  const tin = p.tin
    .map((m) => (m.w === 'kh' ? `<div class="ht-toi">${E(m.t)}</div>` : `<div class="nt-thu">${mat(MAT.thu)}<div><p class="viet">${E(m.t)}</p>${nutDoc(m.id)}<small>${m.g}</small></div></div>`))
    .join('');
  const cho = cuoi?.w === 'kh' && !p.khan ? `<p class="nt-cho">${p.docNv >= p.tin.length ? 'Chị Thu đã đọc' : `Đã gửi lúc ${cuoi.g}, chị Thu chưa đọc`}</p>` : '';
  const khan = p.khan
    ? `<div class="warn khan" role="alert"><b>Đừng chờ tin nhắn.</b><p>${p.khan === 'cap' ? 'Có dấu hiệu nguy hiểm thì gọi 115 ngay, hoặc tới cơ sở y tế gần nhất.' : 'Lúc này đừng ở một mình, gọi một người thân qua liền. Thấy không an toàn thì gọi 115 ngay.'} Tin đã tới chị Thu.</p><a class="b p" href="tel:115">Gọi 115</a>${p.ai === 'tam' ? '<a class="b" href="tel:111">Gọi 111</a>' : ''}</div>`
    : '';
  return dau + tin + cho + khan;
};
const ntNut = () => {
  const p = ntMa() && ntPhong(ntMa());
  if (p?.vai !== 'benh') return '';
  return `${p.tin.length && p.tin.at(-1).w === 'kh' ? '<button type="button" data-a="ntmay">AI lắng nghe trong lúc chờ</button>' : ''}<button type="button" data-a="ntgoi">Nhờ chị Thu gọi điện</button><button type="button" data-a="ntban">Xin gặp người cùng cảnh</button>${tsNutDoi()}`;
};
/* người nhắn đang mở phòng thì tính là đã đọc */
const ntKhachDoc = () => {
  const p = NT.get(ntMa());
  if (!p || p.docKh >= p.tin.length) return;
  p.docKh = p.tin.length;
  ntGhi(p);
};

/* phía chị Thu */
V['tin-nhan'] = () => {
  const L = [...NT.values()].filter((p) => p.tin.length).sort((a, b) => !!b.khan - !!a.khan || ntMoiNv(b) - ntMoiNv(a) || b.ban - a.ban),
    dau = H('Tin nhắn', 'Người bệnh và các bên giúp nhắn tới đây. Câu trả lời là của anh chị, máy chỉ viết nháp khi anh chị bấm.');
  if (!L.length)
    return (
      dau +
      '<div class="note"><b>Chưa có ai nhắn.</b><p>Muốn thử: mở thêm một cửa sổ của trình duyệt này, vào vai Người bệnh, bấm Gặp chị Thu rồi nhắn một câu. Tin hiện ở đây ngay.</p><p>Bản thử chuyền tin giữa các cửa sổ trên cùng một máy, chưa chuyền qua mạng.</p></div>'
    );
  const p = L.find((x) => x.ma === ntChon) || L[0];
  ntChon = p.ma;
  if (p.docNv < p.tin.length) {
    p.docNv = p.tin.length;
    ntGhi(p);
    queueMicrotask(() => veKhung(now)); /* số chưa đọc trên menu */
  }
  return (
    dau +
    `<div class="two nt"><div class="list" role="group" aria-label="Người nhắn">${L.map((x) => `<button data-a="ntmo" data-v="${x.ma}" aria-pressed="${x === p}"><i class="nt-vai ${x.vai}">${matVai(x.vai)}</i><span><b>${E(x.ten)}</b><small>${E(x.tin.at(-1).t.slice(0, 60))}</small></span>${ntMoiNv(x) && x !== p ? `<strong>${ntMoiNv(x)}</strong>` : ''}</button>`).join('')}</div>
<section class="nt-phong"><h2>${E(p.ten)}</h2>${p.khan ? `<div class="warn khan"><b>${p.khan === 'nguy' ? 'Có lời nói nguy cấp. Gọi điện ngay, đừng chỉ nhắn.' : 'Kể có dấu hiệu cần cấp cứu. Gọi điện ngay.'}</b><p>Màn hình bên kia đang hiện nút gọi 115.</p><button class="b" data-a="ntxong">Đã gọi, tắt báo khẩn</button></div>` : ''}
<div class="nt-dong" id="nt-dong">${p.tin.map((m) => (m.w === 'kh' ? `<div class="ht-may"><p>${E(m.t)}</p><small>${m.g}</small></div>` : `<div class="nt-minh"><p class="viet">${E(m.t)}</p><small>${m.g}</small></div>`)).join('')}</div>
<label class="ke-nhan" for="nt-chu">Trả lời ${E(goiThuong(p.ten))}</label><textarea id="nt-chu" class="viet" rows="3" maxlength="600" placeholder="Viết như đang nói chuyện">${E(ntNhap[p.ma] || '')}</textarea>${nutNoi('nt-chu')}
<div class="row"><button class="b p" data-a="nttra">Gửi</button><button class="b" data-a="ntnhap" ${ntGoiY ? 'disabled' : ''}>${ntGoiY === p.ma ? 'Máy đang viết nháp…' : 'Máy viết nháp giúp'}</button></div><p class="s">Bản nháp do VNPT SmartBot viết, chưa gửi cho ai. Anh chị đọc, sửa theo ý mình rồi mới gửi.</p></section></div>`
  );
};
const A_NGUOI_THAT = {
  ntmay() {
    HO_TRO.sang('tam');
  },
  ntgoi() {
    tsBao('Tâm sự: muốn có người gọi nói chuyện', 0);
    say('Đã nhờ chị Thu gọi, chị gọi ' + henGoi());
  },
  ntban() {
    tsBao('Tâm sự: xin gặp người cùng cảnh', 0);
    say('Chị Thu sẽ hỏi và giới thiệu người cùng cảnh');
  },
  ntmo(d) {
    ntChon = d.v;
  },
  nttra() {
    const p = NT.get(ntChon),
      t = (ntNhap[ntChon] || '').trim();
    if (!t) return $('#nt-chu').focus();
    const m = { w: 'nv', t, g: gio(), id: ntMaTin() };
    p.tin.push(m);
    p.docNv = p.tin.length;
    ntNhap[ntChon] = '';
    ntGhi(p);
    log('Trả lời tin nhắn', p.ten, 'Người thật trả lời, không ghi lại nội dung', 1);
  },
  ntxong() {
    const p = NT.get(ntChon);
    p.khan = 0;
    ntGhi(p);
  },
  async ntnhap() {
    const p = NT.get(ntChon),
      hoi = p.tin.filter((m) => m.w === 'kh').at(-1)?.t;
    if (!hoi) return;
    ntGoiY = p.ma;
    const j = await TRO_LY.hoi(p.ai === 'ba' ? 'nhap_ba' : p.ai === 'tam' ? 'nhap_be' : 'nhap', hoi);
    ntGoiY = '';
    if (j?.urgent) say('Lời này nguy cấp, anh chị gọi điện ngay, đừng nhắn');
    else if (!j?.text) say('Máy chưa viết được, anh chị tự viết giúp nha');
    else if ((ntNhap[p.ma] || '').trim()) say('Anh chị đang viết dở nên giữ nguyên, không chèn bản nháp');
    else ntNhap[p.ma] = j.text;
    ntVeLai();
  },
};
document.addEventListener('input', (e) => {
  if (e.target.id === 'nt-chu') ntNhap[ntChon] = e.target.value;
});
