/* Kiểm thử phần hiểu câu bà nói và lời máy đọc. Chạy: node --test cong-cu/nghe-noi.test.js */
const test = require('node:test'),
  assert = require('node:assert/strict'),
  fs = require('fs'),
  path = require('path'),
  vm = require('vm'),
  { boCau } = require('./tao-giong-san.js'),
  C = require('../js/cau-hoi.js');
const doc = (f) => fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8');
const { hieuLoi, hieuDung, suaNghe } = vm.runInNewContext(['hoi-dap.js', 'doc-long.js', 'cau-hoi.js', 'hieu-loi.js'].map(doc).join('\n') + '\n;({ hieuLoi, hieuDung, suaNghe })', {});
const y = (q, t) => hieuLoi(q, t)?.i ?? null;

/* đúng dạng VNPT chép ra: chữ thường, không dấu câu */
test('tiền viện phí: đủ, còn thiếu, chưa biết xoay đâu', () => {
  for (const t of ['lo đủ rồi con', 'tiền thì cũng đủ rồi', 'nhà tôi lo xong hết rồi', 'không thiếu đâu con']) assert.equal(y(0, t), 0, t);
  for (const t of ['còn thiếu một ít', 'tôi mới lo được một nửa còn thiếu chừng ba triệu', 'chưa đủ con ơi', 'cũng đủ rồi mà còn thiếu chút đỉnh', 'phải đi mượn thêm']) assert.equal(y(0, t), 1, t);
  for (const t of ['chưa biết xoay đâu ra', 'tôi không có tiền con ơi', 'hết tiền rồi', 'bán con bò rồi mà chưa đâu vào đâu', 'tôi chưa lo được đồng nào']) assert.equal(y(0, t), 2, t);
});
test('đi lại: có người chở, xe khách, chưa biết', () => {
  for (const t of ['có người nhà chở', 'thằng con trai nó chở đi', 'hàng xóm đưa lên giùm', 'có xe nhà']) assert.equal(y(1, t), 0, t);
  for (const t of ['đi xe khách', 'hai bà cháu đi xe đò lên', 'không ai chở nên đi xe khách']) assert.equal(y(1, t), 1, t);
  for (const t of ['chưa biết đi bằng gì', 'không có ai chở hết', 'tôi chưa có xe', 'chưa kiếm được xe']) assert.equal(y(1, t), 2, t);
});
test('ý dừng điều trị: không, có lúc nghĩ, đang tính', () => {
  for (const t of ['không', 'không có đâu con', 'dạ không có con', 'tôi không bỏ đâu', 'chưa bao giờ nghĩ tới', 'phải chữa chứ con', 'tôi không tính cho nghỉ']) assert.equal(y(3, t), 0, t);
  for (const t of ['có lúc tôi cũng nghĩ tới chuyện cho cháu nghỉ', 'nhiều khi cũng nghĩ', 'không nhưng mà có lúc cũng nghĩ']) assert.equal(y(3, t), 1, t);
  for (const t of ['tôi đang tính cho cháu nghỉ', 'chắc cho nó nghỉ luôn quá', 'muốn nghỉ ở nhà ít bữa', 'đợt này chắc tôi cho cháu nghỉ ở nhà ít bữa tiền chưa lo kịp', 'không có tiền nên định cho cháu về']) assert.equal(y(3, t), 2, t);
});
test('không hiểu thì trả về null để hỏi lại, không đoán', () => {
  for (const [q, t] of [
    [0, 'trời hôm nay nắng quá'],
    [1, 'con nói gì tôi nghe không rõ'],
    [3, 'cháu đang ăn cơm'],
  ])
    assert.equal(y(q, t), null, t);
});
test('chữ VNPT hay nghe lầm theo giọng vùng, và câu dài chỉ có chữ "không"', () => {
  assert.equal(suaNghe('nó suốt cao từ hôm qua'), 'nó sốt cao từ hôm qua');
  assert.equal(suaNghe('nhiều lúc tôi muốn trễ cho rồi'), 'nhiều lúc tôi muốn chết cho rồi');
  assert.equal(y(1, 'có thằng cháu nó trở đi'), 0);
  assert.equal(y(1, 'không có ai trả hết con ơi'), 2);
  assert.equal(y(3, 'chắc luật này thôi không chịu nữa'), null);
});
test('căn cứ là đúng chữ bà nói', () => {
  assert.equal(hieuLoi(0, 'Tôi mới lo được một nửa').can, 'một nửa');
  assert.equal(hieuLoi(3, 'Tôi đang tính cho cháu nghỉ').can, 'đang tính');
});
test('xác nhận: đúng, chưa đúng, hay nói câu khác', () => {
  for (const t of ['đúng rồi con', 'đúng rồi', 'ừ đúng rồi con ơi', 'dạ phải', 'chính xác']) assert.equal(hieuDung(t), 1, t);
  for (const t of ['chưa đúng', 'không đúng', 'không phải', 'sai rồi con', 'dạ không', 'đâu phải vậy', 'nói lại']) assert.equal(hieuDung(t), 0, t);
  for (const t of ['', 'tôi nói là tôi còn thiếu chừng ba triệu nữa', 'cái gì con']) assert.equal(hieuDung(t), null, t);
});
test('lời đọc phiếu và điểm đón', () => {
  const t = C.loiPhieu({ com: { suat: 24, mon: 'mềm', bep: 'Bếp A', ngay: 'Chủ nhật, ngày 3 tháng 1' }, xe: { gio: C.docGio('14:30'), noi: 'Đồng Xoài', ngay: 'Chủ nhật, ngày 3 tháng 1' }, tien: { k: 'thieu', tien: '2,6 triệu' } });
  assert.match(t, /24 suất.*Đồng Xoài, lúc 14 giờ 30 phút.*còn thiếu 2,6 triệu/);
  assert.match(C.loiPhieu({ xe: {}, tien: { k: 'du' } }), /đang xếp chuyến.*không phải đóng thêm/);
  const x = { gio: '13:00', noi: 'Bù Đăng', khach: [{ ten: 'ông Sáu', cho: 2, nga: 1 }, { ten: 'dì Tám', cho: 1 }] };
  assert.equal(C.loiDon('ke', x), 'Điểm đón kế tiếp: Bù Đăng, lúc 13 giờ. Đón ông Sáu, 2 chỗ. Khách cần ghế ngả. Đón dì Tám, 1 chỗ.');
  assert.match(C.loiDon('ke', { ...x, km: 18 }), /^Điểm đón kế tiếp: Bù Đăng, còn 18 cây số, tới lúc 13 giờ\. Có 2 gia đình chờ ở đó\.$/);
  assert.match(C.loiDon('toi', x), /^Tới Bù Đăng rồi, 13 giờ\. Đón ông Sáu/);
  assert.match(C.loiDon('het'), /đón đủ khách/);
  assert.doesNotMatch(C.loiDon('het', { sot: 1 }), /đủ/);
  assert.equal(C.loiDoc(9), '');
  assert.equal(C.loiDoc(0, 0, '', 99), '');
});
test('câu nào cũng có tệp đọc sẵn để dự phòng', () => {
  for (const [ma, chu] of boCau()) {
    assert.ok(chu.length > 40 && chu.length < 1800);
    assert.ok(fs.statSync(path.join(__dirname, '..', 'giong', ma + '.mp3')).size > 10000, ma);
  }
});
