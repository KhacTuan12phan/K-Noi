/* Gọi thử VNPT SmartVoice bằng khóa thật, chạy trên máy của người giữ khóa.

   1. Tạo tệp .env.local ở thư mục gốc (đã nằm trong .gitignore), điền ba khóa KNOI_SMARTVOICE_... hoặc KNOI_SMARTBOT_...
   2. node --env-file=.env.local cong-cu/thu-smartvoice.js        nghe thử một câu
      node --env-file=.env.local cong-cu/thu-smartvoice.js --luu  tạo lại cả bộ tệp đọc sẵn trong giong/ */

const fs = require('fs'),
  path = require('path'),
  { taoGiong, cauHinh } = require('../api/doc-to.js'),
  { dap, loiDoc } = require('../js/cau-hoi.js');

const GOC = path.join(__dirname, '..', 'giong');

/* mọi câu có thể gặp; câu đầu đọc "Sắp tới" thay cho ngày hẹn, vì tệp sẵn không biết trước ngày */
const boCau = () => {
  const b = [['0-0', loiDoc(0, 0, '', 3)]];
  for (const q of [1, 2, 3])
    for (let i = 0; i <= (q === 3 ? 5 : 2); i++) if (!i || dap(q - 1, i)) b.push([`${q}-${i}`, loiDoc(q, i)]);
  b.push(['2-them', loiDoc(2, 0, '', 0, 1)]);
  return b;
};

async function chay() {
  const ch = cauHinh();
  if (!ch) throw new Error('Thiếu khóa. Cần KNOI_SMARTVOICE_ACCESS_TOKEN, KNOI_SMARTVOICE_TOKEN_ID, KNOI_SMARTVOICE_TOKEN_KEY.');
  const luu = process.argv.includes('--luu');
  console.log('Gọi', ch.url, 'giọng', ch.giong);
  for (const [ma, chu] of luu ? boCau() : boCau().slice(0, 1)) {
    const t = Date.now(),
      { tep, loai } = await taoGiong(chu, ch);
    if (luu && loai !== 'audio/mpeg') throw new Error('SmartVoice trả tệp ' + loai + ', bộ đọc sẵn cần mp3');
    const ra = luu ? path.join(GOC, ma + '.mp3') : path.resolve('thu-smartvoice.' + (loai === 'audio/wav' ? 'wav' : 'mp3'));
    fs.writeFileSync(ra, tep);
    console.log(`${path.relative('.', ra)}  ${Math.round(tep.length / 1024)} KB  ${Date.now() - t} ms`);
  }
}

module.exports = { boCau };
if (require.main === module)
  chay().catch((e) => {
    console.error('Chưa được:', e.message);
    process.exitCode = 1;
  });
