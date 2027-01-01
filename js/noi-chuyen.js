/* Bà nói chuyện với máy bằng giọng, không cần nhìn màn hình. Một vòng cho mỗi câu hỏi thăm:
   máy đọc câu hỏi, tiếng tít, bà nói, VNPT chép ra chữ, máy đọc lại lời bà, bà nói "đúng rồi" hoặc "chưa đúng", rồi mới ghi.

   - Lời nguy cấp thì dừng hỏi ngay, không đọc lại, báo người thật (nguyCap ở man-hinh-nguoi-benh.js).
   - Nghe không rõ hai lần thì thôi, mời bấm nút hoặc gặp chị Thu.
   - An Tâm bấm nút giúp giữa chừng cũng được, máy nghe câu kế tiếp.
   VNPT hay bỏ mất câu chỉ có một chữ ("đúng", "không"), nên máy dặn bà nói trọn câu. */

const NC_CAU = {
  dau: 'Dạ, con đọc từng câu cho bà nghe. Nghe tiếng tít thì bà nói. Nói xong con đọc lại, đúng thì bà nói đúng rồi con, chưa đúng thì bà nói chưa đúng.',
  ngheLai: 'Dạ, con nghe chưa rõ. Bà nói lại giúp con, nói trọn câu thì con dễ nghe hơn.',
  noiLai: 'Dạ, vậy bà nói lại giúp con nha.',
  dungSai: 'Đúng thì bà nói: đúng rồi con. Chưa đúng thì bà nói: chưa đúng.',
  het: 'Dạ, con nghe chưa rõ, con xin lỗi bà. Bà nhờ An Tâm bấm nút giúp, hoặc bấm Gặp chị Thu để nói chuyện với người thật.',
  hong: 'Dạ, máy nghe đang trục trặc. Bà nhờ An Tâm bấm nút giúp, hoặc bấm Gặp chị Thu để nói chuyện với người thật.',
  tin: 'Dạ, nghe tiếng tít thì bà nói. Con ghi lại đúng lời bà cho phòng Công tác xã hội.',
  tinXong: 'Dạ, con gửi lời bà cho phòng Công tác xã hội rồi.',
  thu: 'Dạ, con đọc giọng này cho bà nghe nha.',
};
/* đọc lại các lựa chọn khi chưa hiểu ý */
const NC_CHON = (q) => {
  const o = HOI[q].o.map((x) => x[0].toLowerCase() + x.slice(1));
  return `Dạ, con chưa hiểu ý bà. Bà chọn giúp con: ${o.slice(0, -1).join(', ')}, hay ${o.at(-1)}.`;
};
const NC_PHA = { mo: 'Đang mở micro', doc: 'Máy đang đọc', nghe: 'Bà nói đi, con đang nghe', chep: 'Đang chép lời', hoi: 'Con đọc lại cho bà nghe', dung: 'Đúng chưa bà?' };

const NC = { bat: 0, pha: '', loi: '', hieu: '', bao: '', luot: 0, chon: null, tin: 0, bo: 0 /* số lần bỏ ngang, để lần nghe cũ biết mà thôi */ };
const ncCon = (l) => NC.bat && NC.luot === l && now === 'nguoi-benh' && S.ptab === 'hoi';
/* vẽ lại rồi kéo khung nghe vào tầm mắt, để An Tâm thấy nút Đúng rồi và Nói lại */
const ncPha = (p) => {
  NC.pha = p;
  draw();
  $('.nc.bat')?.scrollIntoView({ block: 'nearest' });
};
const ncMuc = (v) => {
  const e = $('.nc-vach i');
  if (e) e.style.transform = `scaleX(${Math.max(0.03, v)})`;
};
const ncDung = (bao = '') => {
  if (!NC.bat) return;
  Object.assign(NC, { bat: 0, pha: '', loi: '', hieu: '', bao, tin: 0, luot: NC.luot + 1 });
  NC.chon?.(null);
  NC.chon = null;
  THU_AM.dong();
  GIONG_BOT.dung();
};
const ncBo = () => {
  NC.bo++;
  GIONG_BOT.dung();
  THU_AM.huy();
};
/* An Tâm vừa bấm nút trả lời: thôi nghe câu cũ */
const ncBam = () => {
  if (!NC.bat) return;
  ncBo();
  NC.chon?.(-1);
};
const ncNoi = (chu, ky) => GIONG_BOT.doc('nc', chu, ky);

/* nghe một lần rồi chép. Trả về câu trả lời của máy chủ, hoặc null khi không nghe ra chữ nào */
const ncNghe = async (ten, them) => {
  const bo = NC.bo;
  await THU_AM.tit();
  if (bo !== NC.bo) return null;
  const r = await THU_AM.nghe({ muc: ncMuc, ...them });
  if (!r || bo !== NC.bo) return null;
  if (NC.pha === 'nghe') ncPha('chep');
  const t = await THU_AM.chep(r.wav);
  log('SmartVoice', ten, t.text ? `Chép lời trong ${String(t.seconds).replace('.', ',')} giây` : 'Có tiếng nhưng chưa nghe ra chữ', 1);
  return t.text ? t : null;
};
/* đọc lại và chờ bà xác nhận. Trả về 1 đúng, 0 chưa đúng, một câu trả lời mới, hoặc null khi vẫn chưa rõ */
const ncXacNhan = async (l, t, ten) => {
  for (let lan = 0; lan < 2 && ncCon(l); lan++) {
    ncPha('hoi');
    /* bấm Đúng hoặc Nói lại thì khỏi chờ máy đọc hết câu */
    const bam = new Promise((r) => (NC.chon = r));
    let xong = 0;
    const noi = (async () => {
      await (lan ? ncNoi(NC_CAU.dungSai) : ncNoi(t.read_back, t.voice));
      if (xong || !ncCon(l)) return null;
      ncPha('dung');
      return ncNghe(ten, { cho: 7, dai: 20, im: 1.4 });
    })();
    const r = await Promise.race([bam, noi]);
    xong = 1;
    NC.chon = null;
    if (r === -1) return null;
    if (r === 0 || r === 1) {
      ncBo();
      await noi.catch(() => 0);
      return r;
    }
    if (r?.text) {
      const d = hieuDung(r.text);
      if (d !== null) return d;
      /* không đáp đúng hay sai mà nói luôn câu khác: coi là bà nói lại */
      if (r.text.split(' ').length >= 4) return r;
    }
  }
  return null;
};
const ncNguy = (t) => {
  const r = docLong(suaNghe(t.text));
  return { nguy: r.nguy || t.urgent === 'tinh_than' ? 1 : 0, cap: r.cap || t.urgent === 'y_te' ? 1 : 0 };
};

/* hoi: 1 đi qua các câu hỏi thăm, 0 chỉ nhận một lời nhắn cho phòng */
const ncChay = async (hoi) => {
  const l = ++NC.luot;
  Object.assign(NC, { bat: 1, pha: 'mo', loi: '', hieu: '', bao: '', tin: !hoi });
  draw();
  try {
    await THU_AM.mo();
  } catch (e) {
    if (NC.luot !== l) return;
    ncDung(e.message + ' Bà nhờ An Tâm bấm nút giúp, hoặc gặp chị Thu.');
    return draw();
  }
  let hong = 0,
    doc = 1 /* cần đọc câu hỏi không */,
    sanCo = null; /* câu bà vừa nói lại lúc xác nhận */
  try {
    if (!ncCon(l)) return;
    ncPha('doc');
    await ncNoi(hoi ? NC_CAU.dau : NC_CAU.tin);
    while (ncCon(l) && (hoi ? S.q < 4 : 1)) {
      const q = S.q,
        them = S.them,
        ten = hoi ? `Câu ${q + 1} trên 4` : 'Lời nhắn cho phòng';
      Object.assign(NC, { loi: '', hieu: '' });
      let t = sanCo;
      sanCo = null;
      if (!t) {
        if (hoi && doc) {
          ncPha('doc');
          await docCauHoi(q, 1);
          if (!ncCon(l)) return;
          if (S.q !== q || S.them !== them) continue;
        }
        ncPha('nghe');
        t = await ncNghe(ten, !hoi || q === 2 ? { cho: 12, im: 2.8, dai: 45 } : { cho: 9, im: 2, dai: 20 });
        if (!ncCon(l)) return;
      }
      doc = 0;
      if (hoi && (S.q !== q || S.them !== them)) {
        doc = 1;
        hong = 0;
        continue;
      }
      if (t) {
        const g = ncNguy(t);
        if (g.nguy || g.cap) {
          nguyCap(hanh(), t.text, g);
          const loi = S.chat.at(-1).t;
          ncPha('doc');
          await ncNoi(loi);
          return;
        }
      }
      const h = !t ? null : hoi && q !== 2 ? hieuLoi(q, t.text) : { i: 0 };
      if (!h) {
        if (++hong >= 2) return void (await ncHet(l));
        ncPha('doc');
        await ncNoi(t ? NC_CHON(q) : NC_CAU.ngheLai);
        continue;
      }
      NC.loi = t.text;
      NC.hieu = hoi && q !== 2 ? HOI[q].o[h.i] : '';
      const d = await ncXacNhan(l, t, ten);
      if (!ncCon(l)) return;
      if (hoi && (S.q !== q || S.them !== them)) {
        doc = 1;
        hong = 0;
        continue;
      }
      if (d?.text) {
        sanCo = d;
        continue;
      }
      if (d !== 1) {
        if (d === null || ++hong >= 2) return void (await ncHet(l));
        ncPha('doc');
        await ncNoi(NC_CAU.noiLai);
        continue;
      }
      /* bà đã xác nhận */
      hong = 0;
      doc = 1;
      if (!hoi) {
        loiNhanPhong(t.text);
        ncPha('doc');
        await ncNoi(NC_CAU.tinXong);
        return;
      }
      if (q === 2) keLong(t.text, 1);
      else ans(h.i, t.text, h.can);
      draw();
    }
    if (ncCon(l) && S.q === 4) {
      ncPha('doc');
      await ncNoi(S.chat.at(-1).t);
    }
  } catch (e) {
    if (!ncCon(l)) return;
    console.warn('Nói chuyện:', e.message);
    NC.bao = e.message;
    ncPha('doc');
    await ncNoi(NC_CAU.hong);
    if (ncCon(l)) ncDung(e.message + ' Bà nhờ An Tâm bấm nút giúp, hoặc gặp chị Thu.');
  } finally {
    if (NC.luot === l) ncDung(NC.bao);
    draw();
  }
};
const ncHet = async (l) => {
  ncPha('doc');
  log('Hỏi thăm bằng giọng', hanh().id, 'Hai lần chưa nghe rõ, chuyển sang nút bấm', 1);
  await ncNoi(NC_CAU.het);
  if (ncCon(l)) ncDung('Nghe chưa rõ hai lần. An Tâm bấm nút giúp bà, hoặc bấm Gặp chị Thu.');
};

/* khung trên điện thoại của bà. tin: khung sau khi đã hỏi xong, chỉ nhận lời nhắn */
const ncVe = (tin = 0) => {
  const vung = `<div class="nc-vung" role="group" aria-label="Giọng đọc"><span>Giọng đọc</span>${Object.entries(GIONG_VUNG)
    .map(([k, t]) => `<button data-a="vung" data-v="${k}" aria-pressed="${S.vung === k}">${t}</button>`)
    .join('')}</div>`;
  if (!NC.bat)
    return `<div class="nc"><button class="nc-nut" data-a="${tin ? 'nctin' : 'ncbat'}">${MIC}<span><b>${tin ? 'Nhắn cho phòng bằng giọng' : 'Nói chuyện bằng giọng'}</b><small>${tin ? 'Bà nói, máy ghi lại đúng lời bà' : 'Máy hỏi, bà chỉ cần nói'}</small></span></button>${NC.bao ? `<p class="hi" role="alert">${E(NC.bao)}</p>` : ''}${tin ? '' : vung}<p class="s">Lời bà nói gửi tới VNPT để chép ra chữ. K-Nối không giữ tiếng.</p></div>`;
  const cho = NC.pha === 'hoi' || NC.pha === 'dung';
  return `<div class="nc bat ${NC.pha}"><p class="nc-pha" role="status">${NC.pha === 'nghe' || NC.pha === 'dung' ? MIC : LOA}<b>${NC_PHA[NC.pha]}</b></p><div class="nc-vach" aria-hidden="true"><i></i></div>${NC.loi ? `<p class="nc-loi"><small>Bà nói</small>“${E(NC.loi)}”${NC.hieu ? `<small>Máy hiểu là: ${NC.hieu}</small>` : ''}</p>` : ''}${cho ? '<div class="opts"><button class="b p" data-a="ncdung" data-v="1">Đúng rồi</button><button class="b" data-a="ncdung" data-v="0">Nói lại</button></div>' : NC.pha === 'nghe' ? '<button class="b" data-a="ncxong">Nói xong rồi</button>' : ''}<button class="ke-thoi" data-a="nctat">Thôi, dùng nút bấm</button></div>`;
};

/* ---- đọc để máy gõ giúp: nhân viên và người bệnh, vào một ô chữ có sẵn ---- */
const NV = { id: '', pha: '' };
const nutNoi = (id) => `<button type="button" class="nut-noi ${NV.id === id ? NV.pha : ''}" data-a="noivao" data-v="${id}" aria-pressed="${NV.id === id}">${MIC}<span>${NV.id === id ? (NV.pha === 'chep' ? 'Đang chép lời' : 'Nói xong') : 'Nói để máy gõ'}</span></button>`;
const nvVe = () =>
  document.querySelectorAll('.nut-noi').forEach((b) => {
    b.outerHTML = nutNoi(b.dataset.v);
  });
const noiVao = async (id) => {
  if (NV.id) return THU_AM.du();
  ncDung();
  GIONG_BOT.dung();
  Object.assign(NV, { id, pha: 'nghe' });
  nvVe();
  try {
    await THU_AM.mo();
    await THU_AM.tit();
    const r = await THU_AM.nghe({ cho: 8, im: 2.5, dai: 50 });
    NV.pha = 'chep';
    nvVe();
    const t = r && (await THU_AM.chep(r.wav)),
      o = document.getElementById(id);
    if (!t?.text) say('Chưa nghe ra lời nào, anh chị nói lại giúp nha');
    else if (o) {
      const chu = t.text[0].toUpperCase() + t.text.slice(1) + '.';
      o.value = (o.value.trim() ? o.value.trim() + ' ' : '') + chu;
      o.dispatchEvent(new Event('input', { bubbles: true }));
      o.dispatchEvent(new Event('change', { bubbles: true }));
      log('SmartVoice', 'Gõ giúp bằng giọng', `Chép lời trong ${String(t.seconds).replace('.', ',')} giây`, 1);
      say('Đã gõ xong, anh chị xem lại trước khi gửi');
    }
  } catch (e) {
    say(e.message);
  }
  THU_AM.dong();
  Object.assign(NV, { id: '', pha: '' });
  nvVe();
};

/* ---- thao tác, ghép vào A ở ung-dung.js ---- */
const A_NOI = {
  ncbat() {
    GIONG_BOT.mo();
    ncChay(1);
  },
  nctin() {
    GIONG_BOT.mo();
    ncChay(0);
  },
  nctat() {
    ncDung();
  },
  ncxong() {
    THU_AM.du();
  },
  ncdung(d) {
    NC.chon?.(+d.v);
  },
  vung(d) {
    S.vung = d.v;
    if (!NC.bat) GIONG_BOT.doc('thu', NC_CAU.thu);
  },
  docphieu() {
    GIONG_BOT.bam('phieu', loiPhieu(phieuCua(hanh())), '', { bao: (m, o, that) => log(m, 'Đọc to phiếu', o, that) });
  },
  docdon(d) {
    GIONG_BOT.bam('don-' + d.v, GIONG_XE.nay(xeTheo(d.v)), '', { giong: GIONG_XE.giong(), bao: (m, o, that) => log(m, 'Đọc điểm đón kế tiếp', o, that) });
  },
  noivao(d) {
    noiVao(d.v);
  },
};
if (typeof module !== 'undefined') module.exports = { NC_CAU, NC_CHON };
