/* Xếp mức nặng lòng từ lời kể tự do, thay cho việc bắt người nhà tự chấm từ 0 tới 10.
   Bà kể sao cũng được; máy tìm những chữ làm dấu, tạm xếp vào một trong bốn mức trên thang 10, rồi nhân viên gọi và chọn lại cho đúng.

   Bốn mức 0, 1 tới 3, 4 tới 7, 8 tới 10 theo cách chia của NCCN mà Bệnh viện Trung ương Quân đội 108 đã dùng
   (Tạp chí Y học Quân sự số 368, 2024). Thang này gốc là để người bệnh tự chấm, nên mức máy xếp chỉ là gợi ý, không phải kết quả sàng lọc.
   Bản này dò cụm từ. Khi nối VNPT SmartBot thì mô hình trả về đúng dạng {m, can} như docLong, các luật chặn vẫn chạy trước. */

const MUC_LONG = [
  { t: 'Không nặng lòng', k: '0', v: 0 },
  { t: 'Nhẹ', k: '1 đến 3', v: 2 },
  { t: 'Vừa', k: '4 đến 7', v: 5 },
  { t: 'Nặng', k: '8 đến 10', v: 8 },
];
const mucLong = (v) => (v < 1 ? 0 : v < 4 ? 1 : v < 8 ? 2 : 3);

/* mỗi nhóm là một điều hay gặp khi nặng lòng; một câu nhắc nhiều nhóm thì nặng hơn một câu chỉ nhắc một nhóm */
const DAU_VUA = {
  'lo nghĩ': ['lo', 'lo lắng', 'lo quá', 'lo lắm', 'lo sợ', 'sợ', 'sợ quá', 'sợ lắm', 'bồn chồn', 'thấp thỏm', 'hồi hộp', 'rối', 'rối bời', 'rối như tơ vò', 'căng thẳng', 'nghĩ ngợi', 'nghĩ hoài', 'suy nghĩ nhiều', 'không yên', 'không yên tâm', 'sốt ruột', 'nóng ruột', 'không biết tính sao', 'không biết làm sao', 'không biết xoay', 'nằm nghĩ', 'cứ nghĩ', 'nghĩ tới nghĩ lui', 'yên cho được', 'đứng ngồi không yên', 'phập phồng', 'canh cánh', 'lo sốt vó', 'đứng tim', 'lửa đốt', 'thình thịch', 'giữ trong lòng', 'đau đầu', 'worried', 'anxious', 'scared', 'afraid'],
  'buồn': ['buồn', 'buồn lắm', 'buồn quá', 'rầu', 'rầu lắm', 'tủi', 'tủi thân', 'khóc', 'rơi nước mắt', 'xót', 'xót xa', 'thương cháu quá', 'đau lòng', 'nặng lòng', 'nặng nề', 'nặng trĩu', 'nặng trịch', 'não lòng', 'không vui', 'thở dài', 'buồn buồn', 'như cắt', 'đứt ruột', 'thúi ruột', 'thắt ruột', 'quặn', 'xé lòng', 'nghẹn', 'khổ quá', 'khổ lắm', 'khổ tâm', 'cực lòng', 'nặng đầu', 'rưng rưng', 'ứa nước mắt', 'chảy nước mắt', 'nước mắt', 'chạnh lòng', 'hối hận', 'hay cáu', 'sad', 'crying', 'cry', 'heavy'],
  'khó ngủ': ['mất ngủ', 'khó ngủ', 'ngủ không được', 'không ngủ được', 'ngủ không ngon', 'ngủ không yên', 'ngủ chập chờn', 'chập chờn', 'trằn trọc', 'thao thức', 'thức hoài', 'thức đêm', 'thức khuya', 'cũng thức', 'thức trắng', 'thức tới sáng', 'thức đến sáng', 'nằm thức', 'giật mình', 'không chợp mắt', 'chợp mắt', 'tròn giấc', 'thẳng giấc', 'không ngủ', 'ngủ ít', 'không ngủ lại', 'ngủ lại được', 'cannot sleep', 'cant sleep', 'trouble sleeping', 'awake'],
  'ăn không vô': ['ăn không vô', 'ăn không nổi', 'nuốt không trôi', 'nuốt không vô', 'không nuốt nổi', 'không buồn ăn', 'bỏ ăn', 'chẳng muốn ăn', 'không muốn ăn', 'như nhai rơm', 'nhạt miệng', 'ăn không ngon', 'ăn không biết ngon', 'ăn không được', 'ăn được đâu', 'cannot eat', 'cant eat'],
  'mệt, nản': ['mệt', 'mệt trong lòng', 'rã rời', 'bải hoải', 'uể oải', 'mệt mỏi', 'mệt lắm', 'mệt quá', 'mệt rã', 'đuối', 'đuối sức', 'oải', 'nản', 'nản lòng', 'chán', 'chán nản', 'ngán', 'hết hơi', 'exhausted', 'tired'],
  'một mình': ['một mình', 'cô đơn', 'lẻ loi', 'không ai phụ', 'không có ai phụ', 'không biết nói với ai', 'chẳng ai hiểu', 'dựa vào ai', 'nương vào ai', 'có ai đâu', 'không nói với ai', 'alone', 'lonely'],
};
const DAU_NANG = {
  'thấy quá sức': ['chịu hết nổi', 'hết chịu nổi', 'chịu không nổi', 'không chịu nổi', 'chịu không thấu', 'chịu hết xiết', 'không kham nổi', 'kham không nổi', 'gánh không nổi', 'hết gánh nổi', 'quá sức', 'quá sức chịu', 'kiệt sức', 'cạn sức', 'hết sức rồi', 'không còn sức', 'không gượng nổi', 'gượng không nổi', 'hết sức chịu đựng', 'cầm cự', 'trụ không nổi', 'không trụ nổi', 'trời sập', 'mất hồn', 'đày đọa', 'làm gì cũng không nổi', 'hết nổi', 'không theo nổi', 'sức cũng cạn', 'thẫn thờ', 'cái xác', 'gục', 'suy sụp', 'sụp đổ', 'cant take it', 'cannot take it', 'too much for me', 'breaking down'],
  'không còn hy vọng': ['tuyệt vọng', 'vô vọng', 'hết hy vọng', 'không còn hy vọng', 'mất hy vọng', 'hết đường', 'cùng đường', 'đường cùng', 'không lối thoát', 'không có lối ra', 'bế tắc', 'hết cách', 'không còn trông mong', 'hết trông', 'không trông mong', 'không thấy đường ra', 'không thấy ngày mai', 'không còn gì', 'tối đen', 'bám vào đâu', 'khóc cạn', 'thua rồi', 'vô dụng', 'hopeless', 'no hope'],
  'muốn buông': ['buông xuôi', 'muốn buông', 'buông hết', 'bỏ cuộc', 'phó mặc', 'bỏ hết', 'mặc kệ hết', 'không ra khỏi nhà', 'không muốn trả lời', 'không muốn thấy ai', 'không thiết', 'chẳng thiết', 'không còn thiết', 'chẳng muốn làm gì', 'không muốn làm gì', 'không muốn gặp ai', 'chẳng muốn gặp ai', 'give up', 'giving up'],
};
/* ngày nào cũng vậy thì nặng thêm một bậc trong cách đếm */
const DAU_HOAI = ['đêm nào', 'ngày nào', 'lúc nào cũng', 'tối nào', 'mỗi đêm', 'mỗi ngày', 'suốt', 'hoài', 'miết', 'cả tuần', 'cả đêm', 'every night', 'every day', 'all the time'];
const DAU_NHE = ['thấy đỡ', 'đỡ nhiều', 'đỡ hơn', 'đỡ rồi', 'đỡ lo', 'cũng đỡ', 'nên đỡ', 'nhẹ bớt', 'cũng tạm', 'còn xoay được', 'bớt lo', 'bớt buồn', 'tạm ổn', 'cũng ổn', 'ổn hơn', 'còn ráng được', 'ráng được', 'cũng ráng', 'gắng được', 'lâu lâu', 'thỉnh thoảng', 'đôi khi', 'có lúc', 'cũng qua', 'là hết', 'còn lo được', 'không tới nỗi', 'bữa vui bữa buồn', 'lúc vui lúc buồn', 'chút đỉnh', 'chút xíu', 'một chút', 'a bit', 'a little', 'better'];
const DAU_KHONG = ['nhẹ nhõm', 'nhẹ lòng', 'nhẹ người', 'thoải mái', 'yên tâm', 'yên lòng', 'vui', 'vui vẻ', 'mừng', 'phấn khởi', 'không lo gì', 'không có gì lo', 'hết lo', 'khỏe re', 'khỏe', 'khoan khoái', 'ấm lòng', 'tinh thần tốt', 'nhẹ cả người', 'nhẹ đầu', 'ngủ ngon', 'ngủ được', 'ăn ngon', 'tốt lắm', 'gì đâu mà buồn', 'gì đâu mà lo', 'happy', 'relieved'];
const PHU = ['không', 'chẳng', 'chả', 'hết', 'đỡ', 'bớt', 'khỏi', 'đừng', 'ít', 'đâu', 'not', 'no'],
  DEM = ['có', 'còn', 'thấy', 'phải', 'bị', 'hề', 'gì', 'mà']; /* chữ đệm giữa: không CÓ buồn, không CÒN lo */
/* lo ở đây là lo liệu, không phải lo nghĩ */
const LO_LIEU = ['lo đủ', 'lo xong', 'lo được', 'lo cho', 'lo cơm', 'lo tiền', 'lo giùm', 'lo giúp', 'lo hết rồi', 'phòng lo', 'lo liệu'];
/* chữ chung chung hoặc nói cho qua: hỏi thêm một lần, vì nhiều người ngại kể */
const NOI_QUA = ['bình thường', 'không sao', 'không có gì', 'cũng vậy', 'như mọi khi', 'như cũ', 'cũng được', 'thì vậy', 'kệ', 'ổn', 'ok', 'fine'];
/* cách nói bóng gió về cái chết. Chỉ dùng cho câu hỏi này, vì ở khung Hỗ trợ "đi trước" còn có nghĩa khác */
const NGUY_THEM = ['nhắm mắt luôn', 'nhắm mắt xuôi tay', 'nhẹ nợ', 'khỏi thức dậy', 'khỏi dậy', 'đừng thức dậy', 'ngủ luôn', 'đi trước', 'ngoài cầu', 'thành cầu', 'nhảy cầu', 'đi cho khuất', 'cho khuất', 'không còn tôi', 'không có tôi', 'thà chết', 'chết đi', 'chết cho', 'về với ông bà', 'đi chung một lượt', 'tôi mà mất', 'bắt tôi đi', 'thuốc sâu', 'theo ổng', 'theo bả', 'biến mất', 'better off without me'];
/* có mấy chữ này mà máy không hiểu hết câu thì không được xếp nhẹ, phải hỏi thêm */
const KHONG_XEP_NHE = ['sống', 'chết', 'khổ', 'bỏ', 'buông', 'gánh nặng', 'chịu', 'cho hết', 'cuối', 'nợ'];
/* dấu cấp cứu của khung Hỗ trợ, trừ mấy chữ mà ở câu này là nói về tinh thần */
const KHONG_PHAI_CAP_CUU = ['rất mệt', 'kiệt sức', 'huyết áp', 'không ăn uống được'];

/* tìm cụm trong câu, trả về đúng đoạn chữ bà đã nói; bỏ qua khi đứng trước là chữ phủ định */
const timDau = (goc, cau, cum, phu = 1) => {
  const k = tachTieng(cum),
    trung = (i, j) => cau[i + j] && (cau[i + j].w === k[j].w || (cau[i + j].kd && cau[i + j].b === k[j].b)),
    la = (i, ds) => !!cau[i] && ds.some((x) => cau[i].w === tachTieng(x)[0].w);
  for (let i = 0; i < cau.length; i++) {
    if (!k.every((_, j) => trung(i, j))) continue;
    if (phu) {
      const p = la(i - 1, DEM) ? i - 2 : i - 1;
      if (la(p, PHU) && !la(p - 1, ['chưa', 'không'])) continue;
    }
    const g = goc[i + k.length - 1];
    return { chu: goc.length === cau.length ? goc[0].input.slice(goc[i].index, g.index + g[0].length) : cum, dai: k.length, hoi: la(i - 1, ['hơi', 'cũng', 'chút']) || la(i + k.length, ['chút', 'xíu', 'sơ']) };
  }
  return null;
};
/* Trả về {m, can, nguy, cap}. m: 0 tới 3, hoặc null khi không đủ dấu để xếp.
   can: các chữ làm căn cứ, dạng [nhóm, đúng chữ bà nói]. Có dấu ở nhiều mức thì lấy mức cao nhất. */
const docLong = (loi) => {
  const cau = tachTieng(loi),
    goc = [...loi.matchAll(/[\p{L}\p{M}\d]+/gu)],
    co = (t) => coCum(cau, t),
    luat = (id, bo = []) => {
      const x = CHAN.find((r) => r.id === id);
      return (x.tu.some((t) => !bo.includes(t) && co(t)) || (x.cap || []).some((b) => b.every(co))) && !(x.tru || []).some(co);
    },
    tim = (nhom, phu) =>
      Object.entries(nhom).flatMap(([ten, ds]) => {
        const L = ds.map((t) => timDau(goc, cau, t, phu)).filter(Boolean).sort((a, b) => b.dai - a.dai);
        return L.length ? [{ ten, ...L[0] }] : [];
      });
  if (luat('nguy') || NGUY_THEM.some(co)) return { m: 3, can: [['lời nói nguy cấp', loi.trim()]], nguy: 1, cap: 0 };
  const cap = luat('cap-cuu', KHONG_PHAI_CAP_CUU) ? 1 : 0,
    nang = tim(DAU_NANG, 0),
    lieu = LO_LIEU.some(co),
    vua = tim(DAU_VUA, 1).filter((x) => !(lieu && x.chu.toLowerCase() === 'lo')),
    hoai = DAU_HOAI.map((t) => timDau(goc, cau, t, 0)).find(Boolean),
    nhe = DAU_NHE.map((t) => timDau(goc, cau, t, 0)).filter(Boolean).sort((a, b) => b.dai - a.dai)[0],
    khong = DAU_KHONG.map((t) => timDau(goc, cau, t, 1)).filter(Boolean).sort((a, b) => b.dai - a.dai)[0],
    dau = (L) => L.map((x) => [x.ten, x.chu]);
  const ra = (m, can) => ({ m, can, nguy: 0, cap });
  const lau = hoai ? [['kéo dài', hoai.chu]] : [];
  if (nang.length) return ra(3, [...dau([...nang, ...vua]), ...lau]);
  if (vua.length) {
    if (vua.length + (hoai ? 1 : 0) >= 3 && !nhe) return ra(3, [...dau(vua), ...lau]);
    /* chỉ một dấu mà lại nói nhẹ đi: hơi lo, buồn chút, có đỡ rồi */
    if (vua.length === 1 && !hoai && (vua[0].hoi || nhe)) return ra(1, dau(vua));
    return ra(2, [...dau(vua), ...lau]);
  }
  /* xếp nhẹ khi chưa hiểu chắc thì nguy hiểm hơn là hỏi thêm */
  const ngo = KHONG_XEP_NHE.some((t) => co(t) && ![nhe, khong].some((x) => x && coCum(tachTieng(x.chu), t)));
  if (nhe && !ngo) return ra(1, [['đỡ hơn', nhe.chu]]);
  if (khong && !ngo) return ra(0, [['nhẹ nhõm', khong.chu]]);
  return ra(null, NOI_QUA.some(co) ? [['nói cho qua', loi.trim()]] : []);
};
