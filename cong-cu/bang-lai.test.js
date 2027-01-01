/* Bằng lái hợp với xe nào. Chạy: node --test cong-cu/bang-lai.test.js */
const test = require('node:test'),
  assert = require('node:assert/strict'),
  { hangTuMay, ngayTuMay, xetBang } = require('../js/bang-lai.js');
const BAY = { khach: 6, xe: 'Xe 7 chỗ', ngayDi: '2027-01-03', han: '2030-01-01' },
  MUOI_SAU = { ...BAY, khach: 15, xe: 'Xe 16 chỗ' };
test('xe 7 chỗ: hạng B trở lên, kể cả B1, B2 cấp trước 2025', () => {
  for (const hang of ['B', 'B2', 'B1 cấp trước 1/1/2025', 'C1', 'C', 'D1', 'D2', 'D', 'E']) assert.ok(xetBang({ ...BAY, hang }).ok, hang);
  for (const hang of ['A1', 'A', 'A2', 'A3', 'B1 cấp từ 1/1/2025']) assert.ok(!xetBang({ ...BAY, hang }).ok, hang);
  assert.match(xetBang({ ...BAY, hang: 'A1' }).loi[0], /không lái được ô tô.*Xe 7 chỗ cần bằng hạng B trở lên/);
});
test('xe 16 chỗ: cần D1 trở lên', () => {
  for (const hang of ['D1', 'D2', 'D', 'E']) assert.ok(xetBang({ ...MUOI_SAU, hang }).ok, hang);
  for (const hang of ['A1', 'B', 'B2', 'C']) assert.ok(!xetBang({ ...MUOI_SAU, hang }).ok, hang);
  assert.match(xetBang({ ...MUOI_SAU, hang: 'B2' }).loi[0], /tới 8 khách.*D1, D2, D hoặc E/);
});
test('phải còn hạn tới ngày đi, và phải đủ hai ô', () => {
  assert.ok(xetBang({ ...BAY, hang: 'B', han: '2027-01-03' }).ok);
  assert.match(xetBang({ ...BAY, hang: 'B', han: '2027-01-02' }).loi[0], /hết hạn trước ngày đi/);
  for (const x of [{ hang: '' }, { hang: 'B', han: '' }, { hang: 'Z9' }]) assert.deepEqual(xetBang({ ...BAY, ...x }), { ok: false, thieu: true, loi: [] });
  assert.equal(xetBang({ ...BAY, hang: 'A1', han: '' }).loi.length, 1, 'sai hạng thì báo ngay, khỏi chờ nhập ngày');
});
test('đổi kết quả VNPT đọc sang danh sách', () => {
  assert.equal(hangTuMay('a1'), 'A1');
  assert.equal(hangTuMay('B1', '05/05/2022'), 'B1 cấp trước 1/1/2025');
  assert.equal(hangTuMay('B1', '05/05/2026'), 'B1 cấp từ 1/1/2025');
  assert.equal(hangTuMay('B1'), '', 'không rõ ngày cấp thì để nhân viên chọn');
  assert.equal(hangTuMay('X'), '');
  assert.equal(hangTuMay('A1, B2'), 'B2', 'nhiều hạng thì lấy hạng chở nhiều khách nhất');
  assert.equal(hangTuMay('A1, B1'), '', 'B1 chưa rõ ngày cấp thì không được tự lấy A1');
  assert.equal(ngayTuMay('5/5/2027'), '05/05/2027');
  assert.equal(ngayTuMay('Không thời hạn'), '');
});
