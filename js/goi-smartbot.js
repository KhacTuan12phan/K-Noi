/* Hỏi VNPT SmartBot qua máy chủ của K-Nối. Dùng chung cho phần tâm sự và phần hỏi đáp trong khung Hỗ trợ 24/7.
   Trình duyệt không thấy khóa VNPT và không gửi kèm tên hay hồ sơ, chỉ gửi câu vừa gõ và vai đang hỏi.
   Lời dặn cho từng vai nằm ở server/knoi/smartbot_prompts.py. */
const TRO_LY = (() => {
  const HAN = 45000,
    NGHI = 60000; /* máy chủ vừa báo chưa có khóa hoặc mất mạng thì một phút sau mới hỏi lại, để người dùng khỏi chờ */
  let nghiToi = 0;
  const phien = {};
  const maPhien = (vai) => (phien[vai] ||= [...crypto.getRandomValues(new Uint8Array(16))].map((x) => x.toString(16).padStart(2, '0')).join(''));
  /* trả về {text, urgent, handoff, blocked}, hoặc null khi SmartBot chưa dùng được: nơi gọi tự chuyển sang câu soạn sẵn */
  const hoi = async (vai, chu) => {
    if (location.protocol === 'file:' || Date.now() < nghiToi) return null;
    try {
      const r = await fetch('/api/smartbot/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: vai, text: chu, session: maPhien(vai), lang: NN.tieng() }),
        signal: AbortSignal.timeout(HAN),
      });
      if (r.ok) return await r.json();
      if (r.status === 404 || r.status === 405 || r.status === 503) nghiToi = Date.now() + NGHI;
      console.warn('SmartBot:', r.status, (await r.json().catch(() => null))?.detail || '');
    } catch (e) {
      if (e.name === 'TypeError') nghiToi = Date.now() + NGHI;
      console.warn('SmartBot:', e.name);
    }
    return null;
  };
  /* quên cuộc trò chuyện cũ: lần sau SmartBot coi như người mới */
  const quen = (...vai) => vai.forEach((v) => delete phien[v]);
  return { hoi, quen };
})();

/* Đọc to lời đáp bằng giọng VNPT: nữ miền Bắc, đọc sách, bản Nâng cao (server/knoi/smartbot_voice.py).
   Chưa gọi được thì dùng giọng có sẵn trên máy, máy cũng không có thì nói thật. */
const GIONG_BOT = (() => {
  const IM = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
  let may = null,
    dang = '' /* mã câu đang đọc */,
    buoc = 0 /* 1 đang lấy giọng, 2 đang đọc */,
    luot = 0,
    url = '';
  const nhan = (id) => (id && id === dang ? ['Đọc to', 'Đang lấy giọng đọc…', 'Dừng đọc'][buoc] : 'Đọc to');
  const doi = (id, n) => {
    dang = id;
    buoc = n;
    document.querySelectorAll('[data-doc]').forEach((b) => {
      const t = nhan(b.dataset.doc),
        e = b.querySelector('span');
      if (e.textContent !== t) e.textContent = t;
    });
  };
  const dung = () => {
    luot++;
    may?.pause();
    giongDoc.dung();
    if (url) URL.revokeObjectURL(url);
    url = '';
    doi('', 0);
  };
  /* trình duyệt chỉ cho phát tiếng khi có người bấm: gọi hàm này ngay trong lần bấm */
  const mo = () => {
    dung();
    may ||= new Audio();
    may.src = IM;
    may.play().catch(() => {});
  };
  const doc = async (id, chu, ky = '') => {
    const nguoi = id.startsWith('nt'); /* lời người thật nhắn (js/nguoi-that.js) */
    dung();
    may ||= new Audio();
    const l = luot;
    doi(id, 1);
    try {
      if (location.protocol === 'file:') throw new Error('chưa có máy chủ');
      const r = await fetch('/api/smartbot/voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: chu, voice: ky || '', person: nguoi }),
        signal: AbortSignal.timeout(30000),
      });
      if (!r.ok) throw new Error(r.status + ' ' + ((await r.json().catch(() => null))?.detail || ''));
      const tep = await r.blob();
      if (l !== luot) return;
      url = URL.createObjectURL(tep);
      may.src = url;
      may.onended = dung;
      await may.play();
      if (l === luot) doi(id, 2);
    } catch (e) {
      if (l !== luot) return;
      console.warn('Giọng đọc:', e.message);
      if (giongDoc.bangMay(chu, dung)) return doi(id, 2);
      dung();
      say('Chưa đọc được câu này');
    }
  };
  /* bấm nút của một câu: đang đọc câu đó thì dừng */
  const bam = (id, chu, ky) => (dang === id ? dung() : doc(id, chu, ky));
  return { doc, bam, dung, mo, nhan };
})();
/* giọng VNPT đọc tiếng Việt, nên bản tiếng Anh không có nút này */
const nutDoc = (id) =>
  NN.tieng() === 'en'
    ? ''
    : `<button type="button" class="ht-doc" data-doc="${id}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 7.500h3L10.500 4v12L6 12.500H3zM13 7.500q2 2.500 0 5M15.300 5.200q4 4.800 0 9.600"/></svg><span>${GIONG_BOT.nhan(id)}</span></button>`;
