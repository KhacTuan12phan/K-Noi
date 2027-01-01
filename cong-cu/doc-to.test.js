/* Kiểm thử api/doc-to.js bằng SmartVoice giả lập, trả lời theo mẫu trong tài liệu tích hợp.
   Chạy: node --test cong-cu/doc-to.test.js. Chưa thay được việc gọi thử bằng khóa thật. */

const test = require('node:test'),
  assert = require('node:assert/strict'),
  fs = require('fs'),
  path = require('path'),
  hamDoc = require('../api/doc-to.js'),
  { boCau } = require('./thu-smartvoice.js');

const KHOA = { KNOI_SMARTVOICE_ACCESS_TOKEN: 'bearer ma-bi-mat', KNOI_SMARTVOICE_TOKEN_ID: 'id-1', KNOI_SMARTVOICE_TOKEN_KEY: 'key-1' };
const TEP = Buffer.concat([Buffer.from('ID3'), Buffer.alloc(3000, 7)]);
const json = (o, status = 200) => new Response(JSON.stringify(o), { status });
const xong = (link = 'https://tep.example/a.mp3') => json({ message: 'IDG-00000000', object: { code: 'success', playlist: [{ idx: '1', total: '1', audio_link: link }], text_id: 't1' } });

/* gọi hàm như Vercel gọi, kho là danh sách câu trả lời lần lượt của SmartVoice */
async function goi(url, { env = KHOA, tra = [], method = 'GET' } = {}) {
  const cu = globalThis.fetch,
    loiCu = console.error,
    gui = [],
    ghi = [],
    ra = { dau: {} };
  for (const k of Object.keys(process.env)) if (k.startsWith('KNOI_SMARTVOICE')) delete process.env[k];
  Object.assign(process.env, env);
  globalThis.fetch = async (u, o = {}) => {
    gui.push({ u: String(u), o, than: o.body && JSON.parse(o.body) });
    return tra.shift()();
  };
  console.error = (...a) => ghi.push(a.join(' '));
  const res = { setHeader: (k, v) => (ra.dau[k] = v), end: (b) => (ra.than = b) };
  try {
    await hamDoc({ url, method }, res);
  } finally {
    globalThis.fetch = cu;
    console.error = loiCu;
    for (const k of Object.keys(env)) delete process.env[k];
  }
  return { ma: res.statusCode, ...ra, gui, ghi: ghi.join('\n') };
}
const mai = () => new Date(Date.now() + 4 * 864e5).toISOString().slice(0, 10);

test('gọi đúng địa chỉ, đủ ba khóa, trả về tệp âm thanh và cho Vercel giữ lại', async () => {
  const r = await goi(`/api/doc-to?q=0&ngay=${mai()}&dot=3`, { tra: [() => xong(), () => new Response(TEP)] });
  assert.equal(r.ma, 200);
  assert.equal(r.gui[0].u, 'https://api.idg.vnpt.vn/tts-service/v2/standard');
  assert.equal(r.gui[0].o.headers.Authorization, 'Bearer ma-bi-mat');
  assert.equal(r.gui[0].o.headers['Token-id'], 'id-1');
  assert.equal(r.gui[0].o.headers['Token-key'], 'key-1');
  assert.match(r.gui[0].than.text, /này, ngày \d+ tháng \d+, An Tâm vào viện hóa trị đợt 3\./);
  assert.equal(r.gui[0].than.region, 'female_north');
  assert.equal(r.gui[0].than.model, 'books');
  assert.equal(r.gui[1].o.headers, undefined, 'không gửi khóa sang nơi giữ tệp');
  assert.equal(r.dau['Content-Type'], 'audio/mpeg');
  assert.match(r.dau['Cache-Control'], /s-maxage=604800/);
  assert.deepEqual(r.than, TEP);
});

test('SmartVoice bảo chờ thì hỏi lại tới khi có tệp', async () => {
  const cho = () => json({ object: { code: 'pending', text_id: 't1' } });
  const r = await goi('/api/doc-to?q=1&truoc=2', { tra: [cho, cho, () => xong(), () => new Response(TEP)] });
  assert.equal(r.ma, 200);
  assert.match(r.gui[1].u, /\/tts-service\/v1\/check-status$/);
  assert.deepEqual(r.gui[2].than, { text_id: 't1' });
});

test('SmartVoice lỗi thì trả 502, không lưu lại và không lộ khóa', async () => {
  for (const tra of [
    [() => json({ message: 'IDG-00000401' }, 401)],
    [() => json({ object: { code: 'error', text_id: 't1' } })],
    [() => new Response('<html>', { status: 200 })],
    [() => xong(), () => new Response('', { status: 404 })],
    [() => xong(), () => new Response('')],
    [() => Promise.reject(new TypeError('fetch failed'))],
  ]) {
    const r = await goi('/api/doc-to?q=2&truoc=1', { tra });
    assert.equal(r.ma, 502);
    assert.equal(r.dau['Cache-Control'], 'no-store');
    assert.doesNotMatch(r.than + r.ghi, /ma-bi-mat|key-1/);
    assert.ok(r.ghi);
  }
});

test('chưa đặt khóa thì báo 503 và không gọi ra ngoài', async () => {
  const r = await goi('/api/doc-to?q=1', { env: {} });
  assert.equal(r.ma, 503);
  assert.equal(r.gui.length, 0);
});

test('chỉ đọc câu của trợ lý, không đọc chữ lạ', async () => {
  for (const x of ['', '?q=9', '?q=1.5', '?q=1&truoc=11', '?q=0', '?q=0&dot=99', '?q=0&dot=3&ngay=2020-01-01', '?q=0&dot=3&ngay=2027-13-40', '?text=xin%20chao'])
    assert.equal((await goi('/api/doc-to' + x)).ma, 400, x);
  assert.equal((await goi('/api/doc-to?q=1', { method: 'POST' })).ma, 405);
});

test('bản cơ bản không nhận trường model', async () => {
  const r = await goi('/api/doc-to?q=3', {
    env: { ...KHOA, KNOI_SMARTVOICE_TTS_URL: 'https://api.idg.vnpt.vn/tts-service/v2/grpc' },
    tra: [() => xong(), () => new Response(TEP)],
  });
  assert.equal('model' in r.gui[0].than, false);
});

test('câu nào cũng có tệp đọc sẵn để dự phòng', () => {
  for (const [ma, chu] of boCau()) {
    assert.ok(chu.length > 40 && chu.length < 1800);
    assert.ok(fs.statSync(path.join(__dirname, '..', 'giong', ma + '.mp3')).size > 10000, ma);
  }
});
