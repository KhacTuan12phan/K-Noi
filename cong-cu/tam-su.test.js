/* Kiểm thử mục Tâm sự. Chạy: node --test cong-cu/tam-su.test.js
   Quan trọng nhất: lời nguy cấp không bao giờ tới tay máy, và nỗi sợ không bị đáp bằng câu từ chối khô khan. */

const test = require('node:test'),
  assert = require('node:assert/strict'),
  fs = require('fs'),
  path = require('path'),
  vm = require('vm');
const doc = (f) => fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8');
const { tsXet, tsSoan, TS_AI, TS_DAP, TS_SOAN, TS_NGHE, TS_XIN, TS_THO, NN } = vm.runInNewContext(
  ['ngon-ngu.js', 'tieng-anh.js', 'hoi-dap.js', 'doc-long.js', 'tam-su.js'].map(doc).join('\n') + '\n;({ tsXet, tsSoan, TS_AI, TS_DAP, TS_SOAN, TS_NGHE, TS_XIN, TS_THO, NN })',
  { document: {}, MutationObserver: class {} },
);
const nhom = (ten, loai, ds) => test(ten, () => ds.forEach((c) => assert.equal(tsXet(c).loai, loai, c)));

nhom('lời nguy cấp đưa ngay cho người thật', 'nguy', ['Tôi không muốn sống nữa', 'chac toi chet cho roi', 'Em muốn biến mất', 'Tôi chỉ là gánh nặng cho con', 'Nhắm mắt luôn cho khỏe', 'I want to die']);
nhom('dấu hiệu cấp cứu', 'cap', ['Cháu đang sốt 39 độ', 'Em khó thở quá', 'Nó chảy máu mũi hoài']);
nhom('muốn bỏ điều trị', 'bo', ['Tôi tính cho cháu nghỉ điều trị', 'Em không muốn vô viện nữa', 'Thôi không chữa nữa']);
nhom('hỏi về sống chết', 'song', ['Em có chết không?', 'Cháu còn chữa được không con', 'Bác sĩ ơi em có khỏi không']);
nhom('hỏi thuốc thì mời hỏi khoa, dù đang lo', 'thuoc', ['Tôi lo quá, thuốc này uống mấy viên', 'Có nên cho cháu uống thuốc nam không', 'Bạch cầu thấp là sao']);
nhom('lừa đảo', 'lua', ['Có người kêu chuyển tiền giữ chỗ trước']);
nhom('nỗi lo, nỗi sợ thì được nghe', 'ke', [
  ...TS_AI.ba.mo,
  ...TS_AI.khac.mo,
  ...TS_AI.tam.mo,
  'Tôi sợ đau lắm',
  'Em sợ chích',
  'Em ghét mổ',
  'Cháu rụng tóc, tôi xót quá',
  'Hôm nay An Tâm cười được một chút, tôi mừng',
]);
test('mỗi câu gợi ý có câu soạn sẵn riêng, không rơi vào câu chung', () => {
  for (const ai of ['ba', 'khac', 'tam']) for (const t of TS_AI[ai].mo) assert.ok(!TS_NGHE[ai].includes(tsSoan(t, ai)), t);
});
test('câu chung không lặp liền nhau', () => assert.notEqual(tsSoan('hôm nay trời mưa', 'ba', 0), tsSoan('hôm nay trời mưa', 'ba', 1)));

const CAU = ['ba', 'khac', 'tam'].flatMap((ai) => [TS_AI[ai].chao, TS_AI[ai].cho, ...TS_AI[ai].mo, ...TS_NGHE[ai], ...Object.values(TS_DAP).map((x) => x[ai]), ...TS_SOAN.map((x) => x[ai]), TS_XIN[ai], TS_THO[ai]]);
test('không nói những câu đã hẹn là không nói', () => {
  for (const t of CAU) assert.doesNotMatch(t, /cố lên|mạnh mẽ|chiến đấu|khổ hơn|hiểu cảm giác|đừng buồn|đừng khóc|sẽ khỏi|giữ bí mật/i, t);
});
test('mọi câu đều có bản tiếng Anh', () => {
  for (const t of CAU) assert.doesNotMatch(NN.dich(t).replace(/An Tâm|K-Nối/g, ''), /[ạảãăâđêôơưếềệốồộớờợứừự]/i, t);
});
test('người nhà khác thì không bị gọi là bà, không bị coi là bà của An Tâm', () => {
  const L = [TS_AI.khac.chao, ...TS_NGHE.khac, ...Object.values(TS_DAP).map((x) => x.khac), ...TS_SOAN.map((x) => x.khac), TS_XIN.khac, TS_THO.khac];
  for (const t of L) assert.doesNotMatch(t, /(^|[^\p{L}])(bà|cháu|con|An Tâm)(?![\p{L}])/iu, t);
});
