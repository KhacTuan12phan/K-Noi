/* Chép lời soạn sẵn của web sang máy chủ:
   server/knoi/data/smartbot_facts.json   lời đáp của khung Hỗ trợ, để SmartBot chỉ nói những điều K-Nối đã viết
   server/knoi/data/spoken.json           mọi câu trợ lý có thể nói, để máy chủ chỉ đọc to những câu này
   Chạy lại mỗi khi sửa js/hoi-dap.js hoặc js/tam-su.js: node cong-cu/xuat-loi-dap.js
   Kiểm xem đã chép chưa: node cong-cu/xuat-loi-dap.js --kiem */
const fs = require('fs'),
  path = require('path'),
  vm = require('vm');
const GOC = path.join(__dirname, '..'),
  DL = path.join(GOC, 'server', 'knoi', 'data');
const W = vm.runInNewContext(
  ['hoi-dap.js', 'doc-long.js', 'tam-su.js'].map((f) => fs.readFileSync(path.join(GOC, 'js', f), 'utf8')).join('\n') +
    '\n;({ HOI_DAP, CHAN, XA_GIAO, KHONG_CHAC, HT_LOI, TS_AI, TS_DAP, TS_SOAN, TS_NGHE, TS_XIN, TS_THO })',
  { document: {} },
);
const hai = (x) => [x.ba, x.tam];
const TEP = {
  'smartbot_facts.json': Object.fromEntries(Object.entries(W.HOI_DAP).map(([k, L]) => [k, L.map((x) => [x.h, x.d])])),
  'spoken.json': [
    ...new Set([
      ...Object.values(W.HOI_DAP).flat().map((x) => x.d),
      ...W.CHAN.map((x) => x.d),
      ...W.XA_GIAO.map((x) => x.d),
      W.KHONG_CHAC,
      ...Object.values(W.HT_LOI),
      ...Object.values(W.TS_AI).map((x) => x.chao),
      ...[...Object.values(W.TS_DAP), ...W.TS_SOAN, W.TS_XIN, W.TS_THO].flatMap(hai),
      ...hai(W.TS_NGHE).flat(),
    ]),
  ],
};
for (const [ten, du] of Object.entries(TEP)) {
  const dich = path.join(DL, ten),
    chu = JSON.stringify(du, null, 1) + '\n';
  if (!process.argv.includes('--kiem')) {
    fs.writeFileSync(dich, chu);
    console.log('Đã ghi', path.relative(GOC, dich));
  } else if (!fs.existsSync(dich) || fs.readFileSync(dich, 'utf8').replace(/\r\n/g, '\n') !== chu) {
    console.error(ten + ' chưa khớp với web, chạy: node cong-cu/xuat-loi-dap.js');
    process.exitCode = 1;
  }
}
