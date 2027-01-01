/* Hiểu câu bà nói cho ba câu hỏi có sẵn lựa chọn (tiền, đi lại, ý dừng), và hiểu "đúng" hay "chưa đúng" khi máy đọc lại.
   Câu hỏi mở về trong lòng thì js/doc-long.js lo. Tệp này không đụng tới màn hình, kiểm bằng cong-cu/nghe-noi.test.js.

   Dò cụm từ chứ không hỏi SmartBot, để nhân viên thấy đúng chữ nào làm căn cứ. Không chắc thì trả về null để hỏi lại:
   hỏi lại một lần đỡ hại hơn ghi sai. */

/* HIEU[câu] = các luật xét từ trên xuống, [thứ tự lựa chọn trong HOI[câu].o, các cụm] */
const HIEU = {
  0: [
    [0, ['không thiếu', 'không còn thiếu', 'hết thiếu', 'không lo gì', 'khỏi lo']],
    [2, ['chưa biết', 'không biết', 'chẳng biết', 'chưa có tiền', 'không có tiền', 'không có đồng nào', 'chưa có đồng nào', 'chưa có gì', 'hết tiền', 'hết sạch', 'chưa xoay', 'xoay không ra', 'xoay đâu ra', 'đâu ra', 'lo không nổi', 'không lo nổi', 'chưa lo được', 'không lo được', 'không có khả năng', 'bó tay', 'chịu thua', 'chưa đâu vào đâu', 'thiếu nhiều', 'còn thiếu nhiều', 'thiếu hết', 'bán', 'cầm']],
    [1, ['còn thiếu', 'thiếu', 'chưa đủ', 'không đủ', 'gần đủ', 'một nửa', 'phân nửa', 'được một ít', 'được chút', 'một phần', 'mượn', 'vay', 'còn kẹt', 'hụt']],
    [0, ['đủ rồi', 'đủ hết', 'lo đủ', 'có đủ', 'cũng đủ', 'đủ', 'lo xong', 'xong rồi', 'lo được rồi', 'lo rồi', 'bảo hiểm trả hết', 'có sẵn']],
  ],
  1: [
    [2, ['chưa biết', 'không biết', 'chẳng biết', 'chưa tính', 'chưa có xe', 'không có xe', 'chưa có ai', 'hết tiền xe', 'không có tiền xe', 'chưa kiếm được xe', 'kiếm chưa ra', 'đi bộ']],
    [1, ['xe khách', 'xe đò', 'xe buýt', 'xe bus', 'xe buýt', 'đón xe', 'bắt xe', 'xe ôm', 'taxi', 'tắc xi', 'grab', 'xe công nghệ', 'xe dịch vụ', 'xe ghép', 'thuê xe', 'mướn xe', 'quá giang', 'đi nhờ', 'xe lửa']],
    [2, ['không ai chở', 'không có ai chở', 'không có người chở', 'chẳng ai chở', 'chưa ai chở']],
    [0, ['chở', 'đưa đi', 'đưa lên', 'có người đưa', 'xe nhà', 'xe máy', 'có xe', 'con trai tôi', 'con gái tôi', 'hàng xóm', 'người nhà', 'người quen']],
  ],
  3: [
    [0, ['không nghỉ', 'không bỏ', 'không dám bỏ', 'không có bỏ', 'không cho nghỉ', 'không tính', 'không có tính', 'không hề', 'không có đâu', 'không bao giờ', 'chưa bao giờ', 'chưa từng', 'không nghĩ', 'chưa nghĩ', 'phải chữa', 'ráng chữa', 'chữa tới', 'theo tới cùng', 'trị tới', 'làm gì có', 'đâu có', 'còn nước còn tát']],
    [2, ['đang tính', 'tính cho', 'tính nghỉ', 'cho nghỉ luôn', 'chắc nghỉ', 'chắc cho', 'chắc thôi', 'định nghỉ', 'định cho', 'muốn nghỉ', 'muốn cho', 'muốn dừng', 'muốn thôi', 'nghỉ luôn', 'bỏ luôn', 'bỏ thôi', 'thôi không chữa', 'không chữa nữa', 'hết tiền chữa', 'xin nghỉ', 'cho về']],
    [1, ['có lúc', 'lắm lúc', 'nhiều lúc', 'có khi', 'nhiều khi', 'đôi khi', 'thỉnh thoảng', 'lâu lâu', 'cũng nghĩ', 'có nghĩ', 'cũng có', 'cũng tính', 'có chứ']],
    [2, ['cho cháu nghỉ', 'cho nó nghỉ', 'cho con nghỉ', 'nghỉ ở nhà', 'nghỉ ít bữa', 'ở nhà luôn', 'hoãn lại', 'khỏi đi nữa']],
    [1, ['có']],
    [0, ['không', 'chưa', 'khỏi', 'đâu']],
  ],
};
/* Chữ VNPT hay nghe lầm theo giọng vùng, thấy được khi đo ba miền. Chỉ sửa trong lúc dò ý; màn hình, lời đọc lại và hồ sơ
   vẫn giữ nguyên chữ VNPT chép, để bà và nhân viên thấy đúng cái máy đã nghe. */
const NGHE_LAM = [
  [/(?:suốt|suất|xuất|sót|sốc) cao/giu, 'sốt cao'],
  [/muốn (?:trễ|chế|chệt|trết)(?= |$)/giu, 'muốn chết'] /* báo thừa còn hơn sót */,
  [/(?<=ai |cháu nó |con nó |nhà |người |xóm )(?:trở|trả)(?= |$)/giu, 'chở'],
  [/chưa kiểm được xe/giu, 'chưa kiếm được xe'],
];
const suaNghe = (loi) => NGHE_LAM.reduce((t, [a, b]) => t.replace(a, b), loi.normalize('NFC'));
/* mỗi vế xét riêng: "đủ rồi, mà còn thiếu chút" phải ra còn thiếu */
const tachVe = (loi) => loi.split(/[,.;!?]|(?<![\p{L}\p{M}])(?:nhưng|nhưng mà|mà|song|với lại)(?![\p{L}\p{M}])/iu).filter((x) => x.trim());
/* trả về { i, can }: lựa chọn và đúng chữ bà nói, hoặc null. Nhiều vế thì lấy vế nặng hơn, để không bỏ sót người đang khó */
const hieuLoi = (q, nguyen) => {
  const loi = suaNghe(nguyen);
  const nho = loi.trim().toLowerCase(),
    o = HOI[q].o.findIndex((t) => t.toLowerCase() === nho);
  if (o >= 0) return { i: o, can: loi.trim() };
  /* chỉ có mỗi chữ "không" trong một câu dài thì chưa chắc là không tính nghỉ: có khi VNPT nghe sót, nên hỏi lại */
  const dai = tachTieng(loi).length > 5;
  let ra = null;
  for (const ve of tachVe(loi)) {
    const cau = tachTieng(ve),
      goc = [...ve.matchAll(/[\p{L}\p{M}\d]+/gu)];
    for (const [i, ds] of HIEU[q]) {
      if (dai && ds === HIEU[3].at(-1)[1]) continue;
      const t = ds
        .map((x) => timDau(goc, cau, x, q === 3 && i === 1 ? 1 : 0)) /* "không có" thì không tính là "có" */
        .filter(Boolean)
        .sort((a, b) => b.dai - a.dai)[0];
      if (!t) continue;
      if (!ra || i > ra.i) ra = { i, can: t.chu };
      break;
    }
  }
  return ra;
};

const DUNG_TU = ['đúng', 'phải rồi', 'phải đó', 'dạ phải', 'chính xác', 'ừ', 'ờ', 'vâng', 'dạ', 'rồi', 'ừm', 'được', 'chuẩn', 'phải', 'yes', 'right'];
const SAI_TU = ['không đúng', 'chưa đúng', 'không phải', 'đâu phải', 'chưa phải', 'sai', 'nhầm', 'lộn', 'trật', 'nói lại', 'không', 'chưa', 'no', 'wrong'];
/* 1: đúng, 0: chưa đúng, null: không phải câu xác nhận. Bà có khi không đáp đúng hay sai mà nói luôn câu mới: câu dài thì để nơi gọi xét như câu trả lời mới */
const hieuDung = (loi) => {
  const cau = tachTieng(loi);
  if (!cau.length || cau.length > 7) return null;
  if (SAI_TU.some((t) => coCum(cau, t))) return 0;
  return DUNG_TU.some((t) => coCum(cau, t)) ? 1 : null;
};

if (typeof module !== 'undefined') module.exports = { HIEU, suaNghe, tachVe, hieuLoi, hieuDung };
