/* Nói ra tiếng bằng VNPT SmartVoice (server/knoi/voice.py), cho mọi vai.
   Thử lần lượt: giọng VNPT, tệp đọc sẵn trong giong/ (chỉ có cho các câu hỏi thăm), rồi giọng có sẵn trên máy.

   Người bệnh và bác tài ở phía Nam nên mặc định giọng miền Nam, đọc chậm hơn một chút, và đổi vùng được (S.vung).
   Các vai khác giữ giọng nữ miền Bắc, tốc độ thường. */

const GIONG_VUNG = { nam: 'Miền Nam', trung: 'Miền Trung', bac: 'Miền Bắc' };
const giongCua = () => (S.ke || ['benh', 'xe'].includes(S.tk?.vai) ? { region: S.vung || 'nam', slow: true } : { region: 'bac', slow: false });

const GIONG_BOT = (() => {
  const IM = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=',
    kho = new Map(); /* câu soạn sẵn đã lấy về, để lần sau đọc ngay và đỡ tốn lượt gọi */
  let may = null,
    dang = '' /* mã câu đang đọc */,
    buoc = 0 /* 1 đang lấy giọng, 2 đang đọc */,
    luot = 0,
    tam = '' /* tệp của câu riêng, đọc xong là bỏ */,
    xong = null,
    nghiToi = 0; /* máy chủ vừa báo chưa nối được thì một phút sau mới gọi lại, để bà khỏi chờ */
  const nhan = (id, nghi = 'Đọc to') => (id && id === dang ? [nghi, 'Đang lấy giọng đọc…', 'Dừng đọc'][buoc] : nghi);
  const doi = (id, n) => {
    dang = id;
    buoc = n;
    document.querySelectorAll('[data-doc]').forEach((b) => {
      const t = nhan(b.dataset.doc, b.dataset.nghi),
        e = b.querySelector('span');
      if (e.textContent !== t) e.textContent = t;
    });
  };
  const dung = (het) => {
    luot++;
    may?.pause();
    window.speechSynthesis?.cancel();
    if (tam) URL.revokeObjectURL(tam);
    tam = '';
    doi('', 0);
    const x = xong;
    xong = null;
    x?.(het === true);
  };
  /* trình duyệt chỉ cho phát tiếng khi có người bấm: gọi hàm này ngay trong lần bấm */
  const mo = () => {
    dung();
    may ||= new Audio();
    may.src = IM;
    may.play().catch(() => {});
  };
  const lay = async (chu, ky, nguoi, g = giongCua()) => {
    const
      k = g.region + g.slow + chu;
    if (kho.has(k)) return kho.get(k);
    if (location.protocol === 'file:' || Date.now() < nghiToi) throw new Error('chưa có máy chủ');
    let r;
    try {
      r = await fetch('/api/smartvoice/say', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: chu, voice: ky || '', person: !!nguoi, ...g }),
        signal: AbortSignal.timeout(30000),
      });
    } catch (e) {
      if (e.name === 'TypeError') nghiToi = Date.now() + 60000;
      throw e;
    }
    if (!r.ok) {
      if ([404, 405, 503].includes(r.status)) nghiToi = Date.now() + 60000;
      throw new Error(r.status + ' ' + ((await r.json().catch(() => null))?.detail || ''));
    }
    const url = URL.createObjectURL(await r.blob());
    if (ky || nguoi) tam = url;
    else kho.set(k, url);
    return url;
  };
  /* đợi tới khi thật sự ra tiếng */
  const phat = (src, han = 8000) =>
    new Promise((duoc, hong) => {
      const h = setTimeout(() => hong(new Error('quá hạn')), han);
      may.src = src;
      may.play().then(duoc, hong).finally(() => clearTimeout(h));
    });
  const bangMay = (chu) => {
    const y = window.speechSynthesis,
      g = y?.getVoices().find((v) => /^vi/i.test(v.lang));
    if (!g) return false;
    const u = new SpeechSynthesisUtterance(chu);
    u.lang = 'vi-VN';
    u.voice = g;
    u.rate = 0.95;
    u.onend = () => dung(true);
    y.speak(u);
    return true;
  };
  /* Đọc một câu. Trả về true khi đọc hết câu, false khi bị dừng hoặc không đọc được.
     san: tệp đọc sẵn để dự phòng. bao(máy nào, kết quả, chạy thật): để nơi gọi ghi nhật ký */
  const doc = async (id, chu, ky = '', { san = '', giong, bao = () => {} } = {}) => {
    dung();
    may ||= new Audio();
    const l = luot,
      het = new Promise((r) => (xong = r));
    doi(id, 1);
    const nguon = [
      ['SmartVoice', 'Đọc bằng giọng VNPT', 1, () => lay(chu, ky, id.startsWith('nt') /* lời người thật nhắn, js/nguoi-that.js */, giong)],
      ...(san ? [['Tệp đọc sẵn', 'SmartVoice chưa trả lời, phát tệp đọc sẵn', 0, () => san]] : []),
    ];
    for (const [m, o, that, tim] of nguon) {
      try {
        const src = await tim();
        if (l !== luot) return het;
        await phat(src);
        if (l !== luot) return het;
        may.onended = () => dung(true);
        doi(id, 2);
        bao(m, o, that);
        return het;
      } catch (e) {
        if (l !== luot) return het;
        console.warn('Giọng đọc:', e.message);
      }
    }
    may.pause();
    if (bangMay(chu)) {
      doi(id, 2);
      bao('Giọng trên máy', 'SmartVoice chưa trả lời, dùng giọng có sẵn trên máy', 0);
      return het;
    }
    dung();
    say('Chưa đọc được câu này');
    return false;
  };
  /* bấm nút của một câu: đang đọc câu đó thì dừng */
  const bam = (id, chu, ky, them) => (dang === id ? dung() : doc(id, chu, ky, them));
  window.speechSynthesis?.getVoices(); /* gọi trước để trình duyệt nạp danh sách giọng */
  /* còn bao nhiêu giây thì đọc xong câu này; null là đang lấy giọng, hoặc giọng trên máy nên không biết trước */
  const con = () => (buoc === 2 && may?.duration > 0 && !may.paused ? may.duration - may.currentTime : null);
  return { doc, bam, dung, mo, nhan, con, dangDoc: () => dang };
})();
const LOA = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 7.500h3L10.500 4v12L6 12.500H3zM13 7.500q2 2.500 0 5M15.300 5.200q4 4.800 0 9.600"/></svg>';
/* giọng VNPT đọc tiếng Việt, nên bản tiếng Anh không có nút này */
const nutDoc = (id) => (NN.tieng() === 'en' ? '' : `<button type="button" class="ht-doc" data-doc="${id}">${LOA}<span>${GIONG_BOT.nhan(id)}</span></button>`);

/* Câu hỏi thăm số q, đúng như đang hiện trên màn hình. nc: đang trong cuộc nói chuyện, không tính là bấm lại để dừng */
const docCauHoi = (q, nc = 0) => {
  const c = hanh(),
    d = hen(c.h),
    tr = q ? S.truoc || 0 : 0,
    ma = S.them ? `${q}-them` : `${q}-${dap(q - 1, tr) ? tr : 0}`,
    chu = loiDoc(q, tr, iso(d), dotCua(c)[0], S.them),
    them = { san: `giong/${ma}.mp3`, bao: (m, o, that) => log(m, `Đọc to câu ${q + 1} trên 4`, o, that) };
  return nc ? GIONG_BOT.doc('cau', chu, '', them) : GIONG_BOT.bam('cau', chu, '', them);
};
/* bà đã trả lời hoặc chuyển sang màn khác thì thôi đọc câu hỏi cũ */
const docXem = (k) => {
  const d = GIONG_BOT.dangDoc();
  if ((d === 'cau' && !(k === 'nguoi-benh' && S.ptab === 'hoi')) || (d === 'phieu' && !(k === 'nguoi-benh' && S.ptab === 'phieu')) || (d.startsWith('don-') && !['xe-0d', 'nha-hao-tam'].includes(k))) GIONG_BOT.dung();
  if (d.startsWith('chay-') && !['xe-0d', 'nha-hao-tam', 'xe'].includes(k)) GIONG_XE.tat();
};
