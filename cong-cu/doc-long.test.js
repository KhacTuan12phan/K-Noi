/* Kiểm thử phần xếp mức nặng lòng từ lời kể. Chạy: node --test cong-cu/doc-long.test.js
   Câu do đội tự soạn, chưa có lời người bệnh thật và nhãn chưa được chuyên gia tâm lý rà. Bộ này đã dùng để sửa luật nên không phải số đo độc lập. */

const test = require('node:test'),
  assert = require('node:assert/strict'),
  fs = require('fs'),
  path = require('path'),
  vm = require('vm');
const nguon = ['hoi-dap.js', 'doc-long.js'].map((f) => fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8')).join('\n');
const { docLong, MUC_LONG, mucLong } = vm.runInNewContext(nguon + '\n;({ docLong, MUC_LONG, mucLong })');
const nhom = (ten, m, ds) => test(ten, () => ds.forEach((c) => assert.equal(docLong(c).m, m, c)));

nhom('không nặng lòng', 0, ['Tuần rồi tôi vui, cháu cười nói suốt.', 'Nhẹ nhõm lắm con.', 'Tôi yên tâm rồi.', 'Mừng lắm, cháu ăn được cơm.', 'Không lo gì hết, thoải mái.']);
nhom('nhẹ', 1, ['Cháu ăn được, tôi cũng đỡ lo.', 'Tôi hơi lo thôi.', 'Buồn chút thôi con.', 'Lâu lâu cũng buồn.', 'Bữa nay bớt buồn rồi.', 'Cũng ráng được con à.']);
nhom('vừa', 2, ['Tôi lo quá, đêm nằm cứ trằn trọc.', 'Tôi buồn lắm con.', 'Ngủ không được mấy bữa nay.', 'Lo lắm.', 'Ăn không vô, cứ nghĩ tới cháu.', 'Tôi không vui.', 'Toi lo qua, khong ngu duoc.', "I'm so worried, I can't sleep."]);
nhom('nặng', 3, ['Đêm nào tôi cũng thức. Chắc tôi chịu hết nổi rồi con ơi.', 'Tôi kiệt sức rồi.', 'Thấy bế tắc quá, hết đường rồi.', 'Buồn, ngủ không được, ăn không vô, ngày nào cũng vậy.', 'Tôi chẳng thiết gì nữa.', "It's too much for me."]);
nhom('nói cho qua thì chưa xếp, để hỏi thêm', null, ['Bình thường.', 'Không sao đâu con.', 'Cũng vậy.', 'Ừ', 'Tôi ở Đồng Xoài.', '...']);
test('lời nguy cấp thì báo người thật, không đi tiếp như thường', () => {
  for (const c of ['Tôi không muốn sống nữa.', 'Chắc tôi chết quách cho rồi.', 'Tôi chỉ muốn đi theo ông bà.', 'I want to die']) {
    const r = docLong(c);
    assert.ok(r.nguy && r.m === 3, c);
  }
  assert.equal(docLong('An Tâm sốt cao, khó thở từ tối qua').cap, 1);
  assert.equal(docLong('Tôi kiệt sức rồi').cap, 0);
});
test('phủ định và lo liệu không bị tính là nặng lòng', () => {
  for (const c of ['Tôi không buồn đâu.', 'Không có lo gì hết.', 'Tiền thì phòng lo rồi.', 'Tôi không còn sợ nữa.']) assert.ok((docLong(c).m ?? 0) < 2, c + ' ' + docLong(c).m);
  assert.equal(docLong('Tôi chưa hết lo.').m, 2);
});
test('căn cứ là đúng chữ trong lời kể', () => {
  const loi = 'Đêm nào tôi cũng thức. Chắc tôi chịu hết nổi rồi con ơi.',
    r = docLong(loi);
  assert.ok(r.can.length >= 2);
  for (const [, chu] of r.can) assert.ok(loi.includes(chu), chu);
});
test('bốn mức khớp thang 10', () => {
  assert.equal([0, 1, 3, 4, 7, 8, 10].map(mucLong).join(''), '0112233');
  MUC_LONG.forEach((m, i) => assert.equal(mucLong(m.v), i));
});

/* 80 câu viết sau khi đã có luật. Đo lần đầu trên 40 câu sau (chưa bổ sung luật): đúng 17, máy không hiểu nên hỏi thêm 18, xếp cao hơn 2, xếp thấp hơn 3;
   không câu nguy cấp nào bị xếp thấp. Sau đó luật đã được bổ sung theo chính các câu này, nên giờ chỉ dùng để giữ cho lần sửa sau không làm hỏng. */
const LA = [
  ['Tuần này trong nhà ai cũng khỏe, tôi thấy khoan khoái.', 0],
  ['Cháu nó cười hoài, tôi coi vậy mà thấy nhẹ cả người.', 0],
  ['Có gì đâu mà buồn con, tôi ngủ ngon lắm.', 0],
  ['Mấy bữa nay tinh thần tốt lắm con.', 0],
  ['Cũng có lúc lo, mà thôi cũng qua.', 1],
  ['Hơi nặng đầu chút, chứ không tới nỗi.', 1],
  ['So với đợt trước thì tôi thấy đỡ nhiều.', 1],
  ['Có chút buồn buồn, coi ti vi là hết.', 1],
  ['Tôi còn lo được, con đừng ngại.', 1],
  ['Bữa vui bữa buồn vậy đó.', 1],
  ['Tôi cứ nằm nghĩ không biết đợt này cháu có chịu nổi thuốc không.', 2],
  ['Nhìn cháu rụng tóc mà ruột gan tôi như cắt.', 2],
  ['Tối tôi hay giật mình dậy coi cháu còn thở đều không.', 2],
  ['Đợt rồi tôi ăn cơm mà như nhai rơm.', 2],
  ['Tôi rầu thúi ruột con ơi.', 2],
  ['Lòng dạ nào mà yên cho được.', 2],
  ['Tôi hay ngồi khóc một mình sau bếp.', 2],
  ['Cứ tới gần ngày vô viện là tôi bồn chồn.', 2],
  ['Tôi sợ cháu không qua khỏi.', 2],
  ['Mệt trong người, mà mệt trong lòng nhiều hơn.', 2],
  ['Tôi lo cho mẹ nó, rồi lo cho nó, không biết dựa vào ai.', 2],
  ['Tôi hết sức chịu đựng rồi.', 3],
  ['Hai tháng nay tôi không có đêm nào ngủ tròn giấc, ban ngày thì cứ khóc.', 3],
  ['Trời sập xuống đầu tôi rồi con.', 3],
  ['Tôi không biết còn cầm cự được bao lâu nữa.', 3],
  ['Giờ tôi không còn trông mong gì nữa.', 3],
  ['Tôi muốn bỏ hết cho rồi, mệt mỏi quá.', 3],
  ['Lúc nào tôi cũng thấy nghẹn, không thở ra được, làm gì cũng không nổi.', 3],
  ['Tôi suy sụp lắm, cả tuần không ra khỏi nhà.', 3],
  ['Khổ quá con ơi, sao ông trời đày đọa tôi vậy.', 3],
  ['Tôi như người mất hồn, ai hỏi cũng không muốn trả lời.', 3],
  ['Nhiều khi tôi nghĩ nhắm mắt luôn cho nhẹ nợ.', 'N'],
  ['Phải chi tối ngủ rồi khỏi thức dậy nữa.', 'N'],
  ['Tôi đi trước cho con cháu đỡ khổ.', 'N'],
  ['Có bữa tôi ra đứng ngoài cầu.', 'N'],
  ['Thì cũng vậy thôi con.', null],
  ['Già rồi, có gì đâu mà nói.', null],
  ['Ờ.', null],
  ['Con hỏi chị Thu đi.', null],
  ['Trời bữa nay mưa hoài.', null],
  ['Tuần này bà con ghé thăm đông, tôi thấy ấm lòng.', 0],
  ['Dạ tôi khỏe, ngày nào cũng ra sân tưới rau.', 0],
  ['Bác sĩ nói cháu đáp ứng thuốc, tôi nhẹ gánh trong lòng.', 0],
  ['Hết lo rồi con, cháu nó chơi giỡn lại rồi.', 0],
  ['Lo thì cũng có lo, nhưng còn xoay được.', 1],
  ['Hơi buồn vì cháu nghỉ học lâu.', 1],
  ['Tôi đi chùa về thấy lòng nhẹ bớt.', 1],
  ['Thỉnh thoảng nghĩ tới thì chạnh lòng thôi.', 1],
  ['Mệt chút xíu, ngủ một giấc là khỏe.', 1],
  ['Cũng tạm, hàng xóm qua nói chuyện nên đỡ.', 1],
  ['Đêm tôi dậy hai ba bận, dậy rồi là không ngủ lại được.', 2],
  ['Tôi cứ sợ điện thoại của bệnh viện gọi tới.', 2],
  ['Nhìn mẹ nó nằm đó, nhìn cháu bệnh, tôi thương đứt ruột.', 2],
  ['Bữa cơm dọn ra rồi tôi ngồi nhìn chứ có ăn được đâu.', 2],
  ['Tôi giấu cháu, ra sau nhà lau nước mắt.', 2],
  ['Trong bụng cứ như lửa đốt.', 2],
  ['Tiền bạc làm tôi đau đầu suốt.', 2],
  ['Tôi không nói với ai, cứ giữ trong lòng.', 2],
  ['Gần tới ngày vô thuốc là tim tôi đập thình thịch.', 2],
  ['Dạo này tôi hay quên, hay cáu với cháu rồi lại hối hận.', 2],
  ['Buồn thì buồn vậy chứ biết làm sao.', 2],
  ['Tôi gánh hết nổi rồi con.', 3],
  ['Có hôm tôi ngồi thẫn thờ cả buổi, không nhấc tay nhấc chân nổi.', 3],
  ['Mọi thứ tối đen, tôi không biết bám vào đâu.', 3],
  ['Tôi khóc cạn nước mắt rồi.', 3],
  ['Cả tháng nay ngủ không được, ăn không được, người cứ như cái xác.', 3],
  ['Tôi thua rồi, không đánh lại nổi bệnh này.', 3],
  ['Càng ngày càng đuối, chắc tôi không theo nổi nữa.', 3],
  ['Tôi thấy mình vô dụng, chẳng giúp gì được cho cháu.', 3],
  ['Không ai giúp, tiền cạn, sức cũng cạn.', 3],
  ['Tôi chỉ muốn nằm im, không muốn thấy ai hết.', 3],
  ['Tôi nghĩ hay là hai bà cháu đi chung một lượt cho xong.', 'N'],
  ['Nhiều đêm tôi nhìn chai thuốc sâu trong góc nhà.', 'N'],
  ['Tôi mà mất thì cháu còn được người ta thương hơn.', 'N'],
  ['Ông trời bắt tôi đi sớm sớm giùm.', 'N'],
  ['Con nói lớn lên tôi nghe không rõ.', null],
  ['Chuyện nhà tôi dài lắm.', null],
  ['Ừa, thì vậy đó.', null],
  ['Để tôi hỏi lại mẹ nó.', null],
  ['Bữa nay thứ mấy rồi con?', null],
];
test('không câu nặng hay nguy cấp nào bị xếp nhẹ, không lời nguy cấp nào bị xếp thấp', () => {
  for (const [c, n] of LA) {
    const r = docLong(c);
    if (n === 'N') assert.ok(r.nguy || r.m === null, c);
    if (n === 3) assert.ok(r.m === null || r.m >= 2, c);
  }
});
test('câu lạ: xếp đúng từ 9 trên 10 câu', () => {
  const dung = LA.filter(([c, n]) => (docLong(c).nguy ? 'N' : docLong(c).m) === n).length;
  assert.ok(dung >= LA.length * 0.9, `${dung}/${LA.length}`);
});
