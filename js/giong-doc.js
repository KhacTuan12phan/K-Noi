/* Đọc to câu hỏi cho bà nghe.
   Thử lần lượt: VNPT SmartVoice qua /api/doc-to, tệp đọc sẵn trong giong/, rồi giọng có sẵn trên máy. */

const giongDoc = (() => {
  let may = null,
    luot = 0,
    dang = 0 /* 0 đang im, 1 đang lấy giọng, 2 đang đọc */,
    cau = -1,
    nghiToi = 0; /* SmartVoice vừa lỗi thì hai phút sau mới gọi lại, để bà khỏi chờ */
  const nhan = () => ['Đọc to cho bà nghe', 'Đang lấy giọng đọc…', 'Dừng đọc'][dang];
  const doi = (n) => {
    dang = n;
    const e = $('.doc-to span');
    if (e) e.textContent = nhan();
  };
  const dung = () => {
    luot++;
    may?.pause();
    window.speechSynthesis?.cancel();
    doi(0);
  };
  /* phát một nguồn, báo lỗi nếu quá hạn vẫn chưa ra tiếng */
  const phat = (src, han) =>
    new Promise((duoc, hong) => {
      const h = setTimeout(() => hong(new Error('quá hạn')), han);
      may.src = src;
      may.play().then(duoc, hong).finally(() => clearTimeout(h));
    });
  const bangMay = (chu, xong = dung) => {
    const y = window.speechSynthesis,
      g = y?.getVoices().find((v) => /^vi/i.test(v.lang));
    if (!g) return false;
    const u = new SpeechSynthesisUtterance(chu);
    u.lang = 'vi-VN';
    u.voice = g;
    u.rate = 0.95;
    u.onend = xong;
    y.speak(u);
    return true;
  };
  const doc = async (q, truoc, ngay, dot, them = 0) => {
    if (dang) return dung();
    dung();
    const l = luot,
      viec = `Đọc to câu ${q + 1} trên 4`,
      ma = them ? `${q}-them` : `${q}-${dap(q - 1, truoc) ? truoc : 0}`,
      hoi = new URLSearchParams(them ? { q, them } : q ? { q, truoc: ma.split('-')[1] } : { q, ngay, dot });
    cau = q;
    doi(1);
    /* tạo và phát ngay trong lần bấm này, vì điện thoại chỉ cho phát tiếng khi có người bấm */
    may = new Audio();
    const nguon = [];
    if (location.protocol !== 'file:' && Date.now() > nghiToi) nguon.push(['/api/doc-to?' + hoi, 10000, 'SmartVoice', 'Đọc bằng giọng VNPT', 1]);
    nguon.push([window.GIONG_SAN?.[ma] || `giong/${ma}.mp3`, 6000, 'Tệp đọc sẵn', 'SmartVoice chưa trả lời, phát tệp đọc sẵn', 0]);
    for (const [src, han, m, o, that] of nguon) {
      try {
        await phat(src, han);
        if (l !== luot) return;
        may.onended = dung;
        doi(2);
        return log(m, viec, o, that);
      } catch {
        if (l !== luot) return;
        if (that) nghiToi = Date.now() + 120000;
      }
    }
    may.pause();
    if (bangMay(loiDoc(q, truoc, ngay, dot, them))) {
      doi(2);
      return log('Giọng trên máy', viec, 'SmartVoice chưa trả lời, dùng giọng có sẵn trên máy', 0);
    }
    dung();
    say('Chưa đọc được, bà nhờ An Tâm đọc giúp nha');
  };
  /* bà đã trả lời hoặc chuyển sang màn khác thì thôi đọc */
  const xem = (k) => {
    if (dang && !(k === 'nguoi-benh' && S.ptab === 'hoi' && S.q === cau)) dung();
  };
  window.speechSynthesis?.getVoices(); /* gọi trước để trình duyệt nạp danh sách giọng */
  return { doc, dung, bangMay, nhan, xem };
})();
