/* Hàm chạy trên Vercel: đọc to câu hỏi của trợ lý bằng VNPT SmartVoice.
   Khóa nằm ở biến môi trường của Vercel, không bao giờ xuống tới trình duyệt.

   Đặc tả: tài liệu hướng dẫn tích hợp VNPT Smart Voice, mục Text to Speech
   (smartvoice.vnpt.vn/docs). Chưa gọi thử với khóa thật thì xem README, mục SmartVoice.

   GET /api/doc-to?q=0&ngay=2027-01-04&dot=3
   GET /api/doc-to?q=1&truoc=2
   GET /api/doc-to?q=2&them=1 */

const { loiDoc } = require('../js/cau-hoi.js');

const HAN = 9000; /* quá 9 giây thì thôi, trang web chuyển sang tệp đọc sẵn */
const doi = (ms) => new Promise((r) => setTimeout(r, ms));

function cauHinh(env = process.env) {
  /* không đặt khóa SmartVoice riêng thì dùng khóa SmartBot: VNPT cho khóa đó gọi giọng đọc (đã thử 1/1/2027) */
  const nha = env.KNOI_SMARTVOICE_ACCESS_TOKEN?.trim() ? 'KNOI_SMARTVOICE_' : 'KNOI_SMARTBOT_',
    id = env[nha + 'TOKEN_ID']?.trim(),
    key = env[nha + 'TOKEN_KEY']?.trim(),
    /* trang quản lý token có khi chép ra sẵn chữ "bearer " ở đầu */
    ma = env[nha + 'ACCESS_TOKEN']?.trim().replace(/^bearer\s+/i, '');
  if (!id || !key || !ma) return null;
  return {
    url: env.KNOI_SMARTVOICE_TTS_URL?.trim() || 'https://api.idg.vnpt.vn/tts-service/v2/standard',
    giong: env.KNOI_SMARTVOICE_GIONG?.trim() || 'female_north',
    dau: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + ma, 'Token-id': id, 'Token-key': key },
  };
}

async function goi(url, dau, than, het) {
  const r = await fetch(url, {
    method: 'POST',
    headers: dau,
    body: JSON.stringify(than),
    signal: AbortSignal.timeout(Math.max(1, het - Date.now())),
  });
  const j = await r.json().catch(() => null);
  if (!r.ok || !j?.object) throw new Error(`SmartVoice trả mã ${r.status}${j?.message ? ', ' + j.message : ''}`);
  return j.object;
}

/* trả về tệp âm thanh của một câu */
async function taoGiong(text, ch) {
  const het = Date.now() + HAN,
    than = { text, text_split: false, region: ch.giong, speed: '1.0', audio_format: 'mp3', domain: 'general' };
  if (!/\/grpc$/.test(ch.url)) than.model = 'books'; /* giọng đọc sách; bản cơ bản không có trường model */
  let o = await goi(ch.url, ch.dau, than, het);
  const xong = () => o.code !== 'pending' && o.playlist?.some((p) => p.audio_link);
  while (!xong()) {
    if (o.code === 'error' || !o.text_id) throw new Error('SmartVoice không tạo được âm thanh');
    if (Date.now() + 500 > het) throw new Error('SmartVoice xử lý quá lâu');
    const id = o.text_id;
    await doi(500);
    o = { text_id: id, ...(await goi(new URL('/tts-service/v1/check-status', ch.url).href, ch.dau, { text_id: id }, het)) };
  }
  const phan = [...o.playlist].sort((a, b) => a.idx - b.idx);
  if (phan.length > 1) throw new Error('SmartVoice trả nhiều đoạn dù đã yêu cầu một đoạn');
  const r = await fetch(phan[0].audio_link, { signal: AbortSignal.timeout(Math.max(1, het - Date.now())) });
  if (!r.ok) throw new Error('Không tải được tệp âm thanh, mã ' + r.status);
  const tep = Buffer.from(await r.arrayBuffer());
  if (tep.length < 1000) throw new Error('Tệp âm thanh rỗng');
  return { tep, loai: tep.subarray(0, 4).toString('latin1') === 'RIFF' ? 'audio/wav' : 'audio/mpeg' };
}

module.exports = async (req, res) => {
  const p = new URL(req.url, 'http://knoi').searchParams,
    so = (k, m) => (p.has(k) ? Number(p.get(k)) : m),
    ngay = p.get('ngay') || '',
    text = loiDoc(so('q', NaN), so('truoc', 0), ngay, so('dot', 0), so('them', 0)),
    xa = ngay ? (Date.parse(ngay) - Date.now()) / 864e5 : 0;
  const loi = (ma, chu) => {
    res.statusCode = ma;
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ loi: chu }));
  };
  if (req.method !== 'GET') return loi(405, 'Chỉ nhận GET');
  if (!text || xa < -2 || xa > 60) return loi(400, 'Không có câu này');
  const ch = cauHinh();
  if (!ch) return loi(503, 'Chưa đặt khóa SmartVoice');
  try {
    const { tep, loai } = await taoGiong(text, ch);
    res.statusCode = 200;
    res.setHeader('Content-Type', loai);
    res.setHeader('Content-Length', tep.length);
    /* mỗi câu chỉ gọi VNPT một lần, các lần sau lấy bản Vercel đã giữ */
    res.setHeader('Cache-Control', 'public, max-age=3600, s-maxage=604800');
    res.end(tep);
  } catch (e) {
    console.error('doc-to:', e.name === 'TimeoutError' ? 'SmartVoice xử lý quá lâu' : e.message);
    loi(502, 'SmartVoice chưa trả lời');
  }
};
module.exports.taoGiong = taoGiong;
module.exports.cauHinh = cauHinh;
