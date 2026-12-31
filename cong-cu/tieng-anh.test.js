/* Kiểm thử bộ chuyển ngữ Việt sang Anh. Chạy: node --test cong-cu/tieng-anh.test.js */

const test = require('node:test'),
  assert = require('node:assert/strict'),
  fs = require('fs'),
  path = require('path'),
  vm = require('vm');

const JS = path.join(__dirname, '..', 'js'),
  doc = (f) => fs.readFileSync(path.join(JS, f), 'utf8');
const NN = vm.runInNewContext(`${doc('ngon-ngu.js')}\n${doc('tieng-anh.js')}\nNN`, {
  MutationObserver: class {},
});

test('số, tiền, ngày đổi sang cách viết tiếng Anh', () => {
  assert.equal(NN.dich('Còn thiếu 2.140 suất.'), '2,140 meals short.');
  assert.equal(NN.dich('Góp đủ 9,6 triệu'), 'Cover all 9.6 million VND');
  assert.equal(NN.dich('Góp 500 nghìn'), 'Give 500,000 VND');
  assert.equal(NN.dich('Đợt 3 vào viện thứ Hai 4/1'), 'Round 3 starts Mon 4 Jan');
  assert.equal(NN.dich('Hết hiệu lực ngày 31/12/2025'), 'Expired on 31 Dec 2025');
  assert.equal(NN.dich('3/6'), '3/6');
});
test('số ít và số nhiều', () => {
  assert.equal(NN.dich('1 người'), '1 person');
  assert.equal(NN.dich('2 người'), '2 people');
});
test('tên người, tên nơi nằm trong câu', () => {
  assert.equal(NN.dich('Duyệt gói cho anh Dũng'), 'Approve support for Mr. Dũng');
  assert.equal(NN.dich('Xe đang tới Đồng Xoài'), 'On the way to Đồng Xoài');
});
test('câu ghép từ nhiều câu', () => {
  assert.equal(
    NN.dich('Dạ con ghi lại rồi. Chuyện tiền để phòng tính cùng bà. Lần này hai bà cháu từ Đồng Xoài lên viện bằng gì ạ?'),
    "Thank you, I've noted that. The office will work out the money with you. How will you two get to the hospital from Đồng Xoài this time?",
  );
});
test('chữ người dùng tự gõ thì giữ nguyên', () => {
  assert.equal(NN.dich('Mở khóa: đã gọi hỏi, ảnh gửi nhầm'), 'Unlocked: đã gọi hỏi, ảnh gửi nhầm');
  assert.equal(NN.dich('một câu chưa từng có'), 'một câu chưa từng có');
});
test('từ điển không lặp câu, và hai vế đủ mảnh', () => {
  const da = new Set();
  for (const dong of doc('tieng-anh.js').split('\n')) {
    const i = dong.indexOf(' => ');
    if (i < 0 || dong.startsWith(' ')) continue;
    const vi = dong.slice(0, i),
      en = dong.slice(i + 4);
    assert.ok(!da.has(vi), 'lặp: ' + vi);
    da.add(vi);
    for (const k of [/#/g, /\$/g, /@/g, /\{\d?\}/g]) assert.ok((en.match(k) || []).length <= (vi.match(k) || []).length, 'thừa mảnh: ' + dong);
    assert.ok(en.trim(), 'thiếu vế tiếng Anh: ' + vi);
  }
  assert.ok(da.size > 900);
});
