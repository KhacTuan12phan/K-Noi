/* Chạy lõi tính toán của giao diện web trong Node, in kết quả ra JSON để so với bản Python. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const web = path.resolve(__dirname, '../../js');
const files = ['tien-ich', 'du-lieu-mau', 'loi-tinh-toan'];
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
const plan = danLich(), rides = ghepXe(), split = sim();
globalThis.out = {
  risk: Object.fromEntries(S.cases.map((c) => [c.id, risk(c)])),
  shortage: [thieu(grid([])), thieu(grid(plan))],
  moves: plan.map((m) => [m.i, ...m.to]),
  trips: rides.xe.map((v) => v.p.map((p) => p.id)),
  waiting: rides.con.map((p) => p.id),
  covered: [split.A, split.B],
  excess: Math.round(split.du),
};`,
  context,
);
console.log(JSON.stringify(context.out));
