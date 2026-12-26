/* Chạy lõi tính toán của giao diện web trong Node, in kết quả ra JSON để so với bản Python. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const web = path.resolve(__dirname, '../../js');
const files = ['tien-ich', 'du-lieu-mau', 'tri-thuc', 'mang-tri-thuc', 'loi-tinh-toan'];
const source = files.map((f) => fs.readFileSync(path.join(web, f + '.js'), 'utf8')).join('\n');

const NOW = '2026-12-25T12:00:00';
class FixedDate extends Date {
  constructor(...args) {
    super(...(args.length ? args : [NOW]));
  }
}
const context = { Date: FixedDate, document: { querySelector: () => null }, Intl };
vm.createContext(context);
vm.runInContext(
  source +
    `
S.ghep = 1;
const gon = (x) => ({ target: x.id, label: x.t, ok: x.ok, reason: x.vi, amount: x.v, path: x.d });
const suy = (id, on) => {
  const r = suyLuan(id, on);
  return { extra: r.giam, clauses: r.quyen.map(gon), sources: r.nguon.map(gon), kitchens: r.bep.map(gon), vehicles: r.xe.map(gon), supports: r.viec.map(gon) };
};
const plan = danLich(), rides = ghepXe(), split = sim();
globalThis.out = {
  risk: Object.fromEntries(S.cases.map((c) => [c.id, risk(c)])),
  shortage: [thieu(grid([])), thieu(grid(plan))],
  moves: plan.map((m) => [m.i, ...m.to]),
  trips: rides.xe.map((v) => v.p.map((p) => p.id)),
  waiting: rides.con.map((p) => p.id),
  covered: [split.A, split.B],
  excess: Math.round(split.du),
  knowledge: TT,
  size: [dungMang().nut.size, dungMang().canh.length],
  benefit: Object.fromEntries(S.cases.map((c) => [c.id, c.ben])),
  reason: Object.fromEntries([undefined, '2025-12-20'].map((on) => [on || 'hen', Object.fromEntries(S.cases.map((c) => [c.id, suy(c.id, on)]))])),
};`,
  context,
);
console.log(JSON.stringify(context.out));
