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
