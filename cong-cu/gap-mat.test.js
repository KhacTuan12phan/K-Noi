/* Gặp mặt và liên hệ: gia đình chưa cho thì bên nhà hảo tâm không được lộ tên, ảnh, số điện thoại ở bất cứ chỗ nào.
   Chạy: node --test cong-cu/*.test.js */
const test = require('node:test'),
  assert = require('node:assert'),
  fs = require('fs'),
  path = require('path'),
  vm = require('vm');
const js = (f) => fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8');
const web = (ngay = '2027-01-02T09:00:00') => {
  const W = vm.runInNewContext(
    `const __D = Date; Date = class extends __D { constructor(...a) { a.length ? super(...a) : super('${ngay}'); } };
     const document = { addEventListener() {}, querySelector: () => null }, NN = { tieng: () => 'vi' };
     ` +
      ['tien-ich.js', 'du-lieu-mau.js', 'loi-tinh-toan.js'].map(js).join('\n') +
      `
     const mat = () => '<svg></svg>', MAT = {}, NGUOI = { benh: '<svg></svg>' }, noi = [], say = (t) => noi.push(t), go = (x) => noi.push(x);
     const nguoiGiau = (c) => 'Một người bệnh, ở ' + VUNG[c.tinh];
     ` +
      js('gap-mat.js') +
      '\n;({ S: () => S, C, khungGap, gapCuaTam, riengTu, theXinGap, daHenGap, lichGap, choGap, A_GAP, SDT_MAU })',
    { console },
  );
  const c = W.C('KN-0142');
  c.ok = 1;
  return { ...W, c };
};
const LO = (W, h) => h.includes('An Tâm') || h.includes(W.SDT_MAU);

test('mặc định giấu, mọi ca mẫu đều giấu', () => {
  const W = web();
  W.S().cases.forEach((c) => {
    assert.equal(c.gapMat, 0);
    const h = W.gapCuaTam(c);
    assert.ok(h.includes('đã giấu') && !h.includes(c.n) && !h.includes(W.SDT_MAU), c.id);
    assert.ok(!h.includes('gmxin'), 'chưa cho gặp thì không có nút nhờ hẹn');
  });
});
test('tích thì hiện, bỏ tích thì giấu lại', () => {
  const W = web();
  W.choGap(W.c, true);
  assert.ok(LO(W, W.gapCuaTam(W.c)) && W.gapCuaTam(W.c).includes('gmxin'));
  W.choGap(W.c, false);
  assert.ok(!LO(W, W.gapCuaTam(W.c)));
});
test('không kể hoàn cảnh thì cũng không hiện tên, dù ô kia còn tích', () => {
  const W = web();
  W.choGap(W.c, true);
  W.c.share = 0;
  assert.ok(!LO(W, W.gapCuaTam(W.c)));
  assert.match(W.riengTu(W.c), /id="gap-mat"\s+disabled/);
});
test('chưa cho gặp thì bấm nhờ hẹn cũng không tạo được lời hẹn', () => {
  const W = web();
  W.A_GAP.gmxin({ v: W.c.id });
  assert.equal(W.c.hgap, null);
});
test('nhờ hẹn, phòng chọn giờ, hai bên cùng thấy một giờ', () => {
  const W = web();
  W.choGap(W.c, true);
  W.A_GAP.gmxin({ v: W.c.id });
  assert.ok(W.theXinGap().includes('gmhen'));
  W.A_GAP.gmhen({ v: W.c.id, k: '1' });
  const g = W.lichGap(W.c)[1];
  [W.gapCuaTam(W.c), W.riengTu(W.c), W.daHenGap(W.c)].forEach((h) => assert.ok(h.includes(g)));
  assert.equal(W.theXinGap(), '');
});
test('bỏ tích khi đã hẹn thì hủy hẹn và giấu lại ngay', () => {
  const W = web();
  W.choGap(W.c, true);
  W.A_GAP.gmxin({ v: W.c.id });
  W.A_GAP.gmhen({ v: W.c.id, k: '0' });
  W.choGap(W.c, false);
  const h = W.gapCuaTam(W.c);
  assert.ok(h.includes('chưa muốn gặp') && !LO(W, h) && !h.includes('15:00'));
  assert.equal(W.daHenGap(W.c), '');
});
test('giờ hẹn luôn rơi vào ngày làm việc, mở web ngày nào cũng vậy', () => {
  for (let i = 1; i <= 14; i++) {
    const W = web(`2027-01-${String(i).padStart(2, '0')}T09:00:00`);
    W.S().cases.forEach((c) => W.lichGap(c).forEach((t) => assert.ok(!/Thứ Bảy|Chủ nhật/.test(t), t)));
  }
});
