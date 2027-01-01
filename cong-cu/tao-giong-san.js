/* Tạo lại bộ tệp đọc sẵn trong giong/ bằng giọng VNPT, qua máy chủ đang chạy trên máy (server/chay.bat).
   Bộ này chỉ dùng khi VNPT chưa trả lời. Chạy: node cong-cu/tao-giong-san.js [nam|trung|bac] */
const fs = require('fs'),
  path = require('path'),
  { dap, loiDoc } = require('../js/cau-hoi.js');
const GOC = path.join(__dirname, '..', 'giong');

/* câu đầu đọc "Sắp tới" thay cho ngày hẹn, vì tệp sẵn không biết trước ngày */
const boCau = () => {
  const b = [['0-0', loiDoc(0, 0, '', 3)]];
  for (const q of [1, 2, 3]) for (let i = 0; i <= (q === 3 ? 5 : 2); i++) if (!i || dap(q - 1, i)) b.push([`${q}-${i}`, loiDoc(q, i)]);
  b.push(['2-them', loiDoc(2, 0, '', 0, 1)]);
  return b;
};
async function chay(region = 'nam') {
  for (const [ma, text] of boCau()) {
    const r = await fetch('http://localhost:8000/api/smartvoice/say', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text, region, slow: true }) });
    if (!r.ok) throw new Error(`${ma}: ${r.status} ${await r.text()}`);
    const tep = Buffer.from(await r.arrayBuffer());
    fs.writeFileSync(path.join(GOC, ma + '.mp3'), tep);
    console.log(ma, Math.round(tep.length / 1024), 'KB');
  }
}
module.exports = { boCau };
if (require.main === module)
  chay(process.argv[2]).catch((e) => {
    console.error('Chưa được:', e.message);
    process.exitCode = 1;
  });
