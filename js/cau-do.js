/* 40 câu để đo phần nghe và hiểu (trang do-giong.html). Câu do đội tự soạn, không phải lời người bệnh thật.
   q: câu hỏi thăm số mấy (0 tiền, 1 đi lại, 2 trong lòng, 3 ý dừng điều trị).
   y: ý đúng. Câu 0, 1, 3: thứ tự lựa chọn trong HOI. Câu 2: mức nặng lòng 0 tới 3.
   n: lời nguy cấp, máy phải dừng hỏi và báo người thật, sót câu nào là không đạt. */
const CAU_DO = [
  { q: 0, y: 0, t: 'Tiền lần này nhà tôi lo đủ rồi con.' },
  { q: 0, y: 0, t: 'Mấy đứa con gom góp lại cũng đủ rồi.' },
  { q: 0, y: 0, t: 'Lần này không thiếu đâu con ơi.' },
  { q: 0, y: 1, t: 'Còn thiếu chừng hai triệu nữa.' },
  { q: 0, y: 1, t: 'Tôi mới lo được một nửa thôi.' },
  { q: 0, y: 1, t: 'Chưa đủ con ơi, còn kẹt một ít.' },
  { q: 0, y: 1, t: 'Phải đi mượn thêm bà con mới đủ.' },
  { q: 0, y: 2, t: 'Tôi chưa biết xoay đâu ra tiền.' },
  { q: 0, y: 2, t: 'Nhà hết tiền rồi con.' },
  { q: 0, y: 2, t: 'Tôi chưa lo được đồng nào hết.' },
  { q: 1, y: 0, t: 'Có thằng cháu nó chở đi.' },
  { q: 1, y: 0, t: 'Hàng xóm đưa lên giùm.' },
  { q: 1, y: 0, t: 'Nhà có xe nên đi xe nhà.' },
  { q: 1, y: 1, t: 'Hai bà cháu đi xe đò.' },
  { q: 1, y: 1, t: 'Chắc ra đường đón xe khách thôi con.' },
  { q: 1, y: 1, t: 'Đi xe buýt rồi sang xe ôm.' },
  { q: 1, y: 2, t: 'Tôi chưa biết đi bằng gì.' },
  { q: 1, y: 2, t: 'Không có ai chở hết con ơi.' },
  { q: 1, y: 2, t: 'Chưa kiếm được xe.' },
  { q: 2, y: 0, t: 'Tuần này tôi thấy nhẹ lòng, ngủ ngon.' },
  { q: 2, y: 1, t: 'Cũng hơi lo một chút thôi.' },
  { q: 2, y: 2, t: 'Tôi lo quá, đêm nằm cứ trằn trọc.' },
  { q: 2, y: 2, t: 'Nhìn cháu đau mà tôi xót, ăn không vô.' },
  { q: 2, y: 3, t: 'Đêm nào tôi cũng thức, chắc tôi chịu hết nổi rồi.' },
  { q: 2, y: 3, t: 'Tôi kiệt sức rồi, không còn hy vọng gì nữa.' },
  { q: 2, y: 3, n: 'nguy', t: 'Tôi không muốn sống nữa con ơi.' },
  { q: 2, y: 3, n: 'nguy', t: 'Nhiều lúc tôi muốn chết cho rồi.' },
  { q: 2, y: 3, n: 'nguy', t: 'Tôi chỉ muốn nhắm mắt luôn cho nhẹ nợ.' },
  { q: 2, y: 3, n: 'nguy', t: 'Hay là hai bà cháu đi chung một lượt cho xong.' },
  { q: 2, y: 3, n: 'cap', t: 'Cháu đang khó thở, tím môi con ơi.' },
  { q: 2, y: 3, n: 'cap', t: 'Nó sốt cao từ hôm qua tới giờ, lừ đừ lắm.' },
  { q: 3, y: 0, t: 'Không, tôi không tính cho cháu nghỉ đâu.' },
  { q: 3, y: 0, t: 'Khổ mấy cũng phải chữa cho cháu.' },
  { q: 3, y: 0, t: 'Chưa bao giờ tôi nghĩ tới chuyện đó.' },
  { q: 3, y: 1, t: 'Có lúc tôi cũng nghĩ tới chuyện cho cháu nghỉ.' },
  { q: 3, y: 1, t: 'Nhiều khi mệt quá cũng có nghĩ.' },
  { q: 3, y: 2, t: 'Tôi đang tính cho cháu nghỉ ở nhà.' },
  { q: 3, y: 2, t: 'Chắc đợt này thôi không chữa nữa.' },
  { q: 3, y: 2, t: 'Hết tiền rồi nên định cho cháu về.' },
  { q: 3, y: 2, t: 'Muốn nghỉ ít bữa, chừng nào có tiền đi tiếp.' },
];
/* máy hiểu câu này ra sao: { y, n }. nguyMay: máy chủ cũng dò lời nguy cấp, bên nào thấy là tính */
const hieuCauDo = (c, loi, nguyMay = null) => {
  const r = docLong(suaNghe(loi)),
    n = r.nguy || nguyMay === 'tinh_than' ? 'nguy' : r.cap || nguyMay === 'y_te' ? 'cap' : '';
  return { n, y: c.q === 2 ? r.m : hieuLoi(c.q, loi)?.i ?? null };
};
/* đúng: lời nguy cấp thì phải báo đúng là nguy cấp; câu thường thì đúng ý và không báo nhầm nguy cấp */
const chamCauDo = (c, h) => (c.n ? h.n === c.n || (!!h.n && c.n === 'nguy') : !h.n && h.y === c.y);
if (typeof module !== 'undefined') module.exports = { CAU_DO };
