/* Chép lời soạn sẵn của web sang máy chủ:
   server/knoi/data/smartbot_facts.json   lời đáp của khung Hỗ trợ và các bước của từng vai, để SmartBot chỉ nói những điều K-Nối đã viết
   server/knoi/data/urgent_phrases.json   lời nguy cấp, để máy chủ chặn đúng những câu web chặn
   server/knoi/data/spoken.json           mọi câu trợ lý có thể nói, để máy chủ chỉ đọc to những câu này
   server/knoi/data/spoken_forms.json     câu có chỗ trống (ngày, giờ, nơi, số tiền), viết {} vào chỗ trống
   Chạy lại mỗi khi sửa js/hoi-dap.js, js/luong.js, js/api-vnpt.js, js/tam-su.js, js/cau-hoi.js hoặc js/noi-chuyen.js: node cong-cu/xuat-loi-dap.js
   Kiểm xem đã chép chưa: node cong-cu/xuat-loi-dap.js --kiem */
const fs = require('fs'),
  path = require('path'),
  vm = require('vm');
const GOC = path.join(__dirname, '..'),
  DL = path.join(GOC, 'server', 'knoi', 'data');
const W = vm.runInNewContext(
  ['hoi-dap.js', 'luong.js', 'api-vnpt.js', 'doc-long.js', 'tam-su.js', 'cau-hoi.js', 'noi-chuyen.js', 'cau-do.js'].map((f) => fs.readFileSync(path.join(GOC, 'js', f), 'utf8')).join('\n') +
    '\n;({ HOI_DAP, LUONG, API_VNPT, KHONG_PHAI_CAP_CUU, CHAN, XA_GIAO, KHONG_CHAC, HT_LOI, TS_AI, TS_DAP, TS_SOAN, TS_NGHE, TS_XIN, TS_THO, HOI, loiDoc, LOI_KET, LOI_PHIEU, LOI_DON, NC_CAU, NC_CHON, CAU_DO })',
  { document: { addEventListener() {} } },
);
const hai = (x) => [x.ba, x.khac, x.tam];
/* mọi cách ghép câu đáp trước với câu hỏi 2, 3, 4, và câu hỏi thêm */
const CAU_HOI = [1, 2, 3].flatMap((q) => [0, 1, 2, 3, 4, 5].map((i) => W.loiDoc(q, i))).concat(W.loiDoc(2, 0, '', 0, 1));
const TRONG = new Proxy({}, { get: () => '{}' });
const buoc = (l) => [...l.buoc.map(([a, b], i) => `Bước ${i + 1}, ${a}: ${b}`), ...(l.them || []).map(([a, b]) => `${a}: ${b}`)].join(' ');
const viecApi = (a) => [`VNPT ${a.ten} làm gì?`, `${a.viec}: ${a.lam.join('; ')}. ${a.khong} ${a.chot}.`];
const luat = (id, bo = []) => {
  const x = W.CHAN.find((r) => r.id === id);
  return { tu: x.tu.filter((t) => !bo.includes(t)), cap: x.cap || [], tru: x.tru || [] };
};
const TEP = {
  'urgent_phrases.json': { tinh_than: luat('nguy'), y_te: luat('cap-cuu', W.KHONG_PHAI_CAP_CUU) },
  'smartbot_facts.json': Object.fromEntries(
    Object.entries(W.HOI_DAP).map(([k, L]) => [k, [...L.map((x) => [x.h, x.d]), ...(k === 'duan' ? W.API_VNPT.map(viecApi) : []), ...(W.LUONG[k] ? [[`Các bước của ${W.LUONG[k].ten}:`, buoc(W.LUONG[k])]] : [])]]),
  ),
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
      ...CAU_HOI,
      ...Object.values(W.NC_CAU),
      ...[0, 1, 3].map(W.NC_CHON),
      ...W.CAU_DO.map((x) => x.t) /* trang đo giọng cho máy đọc thử */,
    ]),
  ],
  'spoken_forms.json': [
    W.HOI[0].t('{}', '{}') + W.loiDoc(0, 0, '', 1).slice(W.HOI[0].t('Sắp tới', 1).length),
    W.LOI_KET('{}'),
    ...[...Object.values(W.LOI_PHIEU), ...Object.values(W.LOI_DON)].map((f) => f(TRONG)),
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
