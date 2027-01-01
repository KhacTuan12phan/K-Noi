/* Nghe bà nói: thu tiếng từ micro, tự dừng khi bà ngưng, gửi máy chủ để VNPT SmartVoice chép ra chữ (server/knoi/voice.py).
   Tiếng chỉ nằm trong bộ nhớ trong lúc gửi, không ghi tệp, không giữ lại.
   Dùng chung cho trang chính và trang đo giọng (do-giong.html). */
const THU_AM = (() => {
  const HZ = 16000, /* VNPT khuyên 16 kHz, 16 bit, một kênh */
    loi = (chu, them) => Object.assign(new Error(chu), them);
  let may = null /* { ctx, luong, nut, nguon } */,
    dang = null; /* lần nghe đang chạy, để dừng ngang */

  const coMicro = () => !!(navigator.mediaDevices?.getUserMedia && window.AudioWorkletNode);
  /* mở micro một lần rồi dùng cho cả cuộc nói chuyện. Phải gọi trong lần bấm nút đầu tiên */
  const mo = async () => {
    if (may) return may;
    if (!coMicro()) throw loi('Trình duyệt này chưa thu được tiếng.', { micro: 1 });
    let luong;
    try {
      luong = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    } catch (e) {
      throw loi(e.name === 'NotFoundError' ? 'Máy này không có micro.' : 'Trình duyệt chưa được phép dùng micro.', { micro: 1 });
    }
    const ctx = new AudioContext();
    await ctx.resume();
    await ctx.audioWorklet.addModule('js/thu-am-luong.js');
    const nguon = ctx.createMediaStreamSource(luong),
      nut = new AudioWorkletNode(ctx, 'thu-am');
    nguon.connect(nut);
    return (may = { ctx, luong, nut, nguon });
  };
  const dong = () => {
    dang?.huy();
    may?.luong.getTracks().forEach((t) => t.stop());
    may?.ctx.close();
    may = null;
  };
  /* một tiếng "tít" nhỏ báo tới lượt bà nói */
  const tit = async () => {
    const { ctx } = await mo(),
      o = ctx.createOscillator(),
      g = ctx.createGain(),
      t = ctx.currentTime;
    o.frequency.value = 740;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.16, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    o.connect(g).connect(ctx.destination);
    o.start(t);
    o.stop(t + 0.24);
    await new Promise((r) => setTimeout(r, 260));
  };
  /* Nghe một lần nói. im: ngưng bao nhiêu giây thì coi là xong; cho: chờ bao lâu mà chưa nói thì thôi; dai: nói tối đa.
     Trả về { wav, giay }, hoặc null khi không ai nói gì. muc(0..1) để vẽ vạch tiếng. */
  const nghe = async ({ im = 2, cho = 8, dai = 20, muc = () => {} } = {}) => {
    const { ctx, nut } = await mo(),
      hz = ctx.sampleRate;
    dang?.huy();
    return new Promise((xong) => {
      const L = [];
      let giay = 0,
        nen = 0.004 /* tiếng nền, tự dò */,
        lien = 0,
        dau = -1 /* lúc bắt đầu nói */,
        cuoi = 0; /* lần cuối còn nghe tiếng nói */
      const het = async (kq) => {
        nut.port.onmessage = null;
        dang = null;
        muc(0);
        if (!kq) return xong(null);
        /* giữ nửa giây trước và sau: câu ngắn mà cắt sát thì VNPT hay bỏ mất chữ đầu */
        const het_ = Math.min(giay, cuoi + 0.5);
        const wav = await goiWav(L, hz, Math.max(0, dau - 0.5), het_);
        xong({ wav, giay: Math.round((cuoi - dau) * 10) / 10 });
      };
      dang = { huy: () => het(0), du: () => het(dau >= 0) };
      nut.port.onmessage = ({ data }) => {
        for (const x of data) {
          L.push(x);
          giay += x.length / hz;
          let s = 0;
          for (const v of x) s += v * v;
          dang && (dang.s = (dang.s || 0) + s);
          dang && (dang.n = (dang.n || 0) + x.length);
        }
        if (!dang || dang.n < hz * 0.04) return;
        const to = Math.sqrt(dang.s / dang.n),
          buoc = dang.n / hz;
        dang.s = dang.n = 0;
        muc(Math.min(1, to * 9));
        const noi = to > Math.max(0.01, nen * 2.6);
        if (!noi) nen = nen * 0.92 + to * 0.08;
        lien = noi ? lien + buoc : 0;
        if (dau < 0 && lien > 0.12) dau = giay - lien;
        if (dau >= 0 && noi) cuoi = giay;
        if (dau < 0 ? giay > cho : giay - cuoi > im || giay - dau > dai) het(dau >= 0);
      };
    });
  };
  /* ghép các mẩu, đổi về 16 kHz, đóng thành tệp wav */
  const goiWav = async (L, hz, tu, den) => {
    const tong = L.reduce((n, x) => n + x.length, 0),
      a = new Float32Array(tong);
    let p = 0;
    for (const x of L) a.set(x, p), (p += x.length);
    const doan = a.subarray(Math.floor(tu * hz), Math.min(tong, Math.ceil(den * hz))),
      n = Math.ceil((doan.length / hz) * HZ),
      o = new OfflineAudioContext(1, n, HZ),
      b = o.createBuffer(1, doan.length, hz),
      s = o.createBufferSource();
    b.copyToChannel(doan, 0);
    s.buffer = b;
    s.connect(o.destination);
    s.start();
    const d = (await o.startRendering()).getChannelData(0),
      v = new DataView(new ArrayBuffer(44 + n * 2)),
      chu = (i, t) => [...t].forEach((c, j) => v.setUint8(i + j, c.charCodeAt(0)));
    chu(0, 'RIFF');
    v.setUint32(4, 36 + n * 2, true);
    chu(8, 'WAVEfmt ');
    v.setUint32(16, 16, true);
    v.setUint16(20, 1, true);
    v.setUint16(22, 1, true);
    v.setUint32(24, HZ, true);
    v.setUint32(28, HZ * 2, true);
    v.setUint16(32, 2, true);
    v.setUint16(34, 16, true);
    chu(36, 'data');
    v.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, d[i])) * 32767, true);
    return new Blob([v], { type: 'audio/wav' });
  };
  /* gửi chép lời. Trả về { text, urgent, read_back, voice, seconds } */
  const chep = async (wav) => {
    const f = new FormData();
    f.append('file', wav, 'loi.wav');
    let r;
    try {
      r = await fetch('/api/smartvoice/hear', { method: 'POST', body: f, signal: AbortSignal.timeout(45000) });
    } catch {
      throw loi('Chưa gọi được máy chép lời.');
    }
    const j = await r.json().catch(() => null);
    if (r.ok && j) return j;
    throw loi(r.status === 429 ? 'Máy chép lời đang hết lượt.' : r.status === 503 ? 'Máy chủ chưa nối VNPT SmartVoice.' : r.status === 404 ? 'Máy chủ này chưa có phần chép lời.' : 'Máy chép lời đang gặp lỗi.');
  };
  return { mo, dong, tit, nghe, chep, goiWav, coMicro, huy: () => dang?.huy(), du: () => dang?.du() };
})();
