/* Phần tâm sự của người bệnh, nằm trong khung Hỗ trợ 24/7 (js/ho-tro.js), mở bằng nút Gặp chị Thu hoặc nút Hỗ trợ: một chỗ để kể nỗi lo, lúc nào cũng có, khi bác sĩ và điều dưỡng chưa kịp ngồi nghe.
   VNPT SmartBot trả lời; chưa nối được thì dùng câu soạn sẵn ở dưới.

   Thứ tự không đổi: luật chặn xét trước, SmartBot đứng sau. Lời nguy cấp, cấp cứu, muốn bỏ điều trị, hỏi thuốc
   thì không để máy tự nghĩ câu trả lời. Chị Thu chỉ biết khi người kể nhờ, hoặc khi có lời nguy cấp.
   Lời kể chỉ nằm trong bộ nhớ của trang, không vào sessionStorage, không vào nhật ký, không đổi điểm ưu tiên.

   Lời soạn sẵn và lời dặn SmartBot là bản nháp, cần người làm tâm lý lâm sàng rà lại. */

const TS_MOI = () => ({ ai: '', tin: [], doc: 0, cho: 0, khan: '', moi: 0, daMoi: 0, phieu: 0, chiaSe: 0, daXin: 0, daGhi: 0, tho: 0, luot: (TS?.luot || 0) + 1 });
var TS; /* var: TS_MOI đọc TS ngay lần đầu */
TS = TS_MOI();

/* ba: bà ngoại kể, tam: An Tâm kể, khac: con cái, vợ chồng hay người nhà khác, máy gọi là anh chị. vai: tên vai gửi máy chủ */
const TS_AI = {
  ba: {
    vai: 'nha',
    chao: 'Dạ, con là máy, con không thay chị Thu được. Trong lúc chờ chị, bà muốn kể thì con nghe.',
    cho: 'Bà nói sao, gõ vậy',
    mo: ['Tôi lo quá, đêm không ngủ được', 'Mệt mà không biết nói với ai', 'Tôi sợ cháu đau', 'Tôi chỉ muốn có người nghe'],
  },
  khac: {
    vai: 'nguoi_nha',
    chao: 'Dạ, em là máy, em không thay chị Thu được. Trong lúc chờ chị, anh chị muốn kể thì em nghe.',
    cho: 'Anh chị nói sao, gõ vậy',
    mo: ['Tôi lo cho người nhà quá', 'Chăm người bệnh hoài, tôi đuối rồi', 'Tôi buồn mà không dám nói với ai trong nhà', 'Tôi chỉ muốn có người nghe'],
  },
  tam: {
    vai: 'be',
    chao: 'Chào em, mình là máy, mình không thay chị Thu được. Trong lúc chờ chị, em muốn kể gì thì mình nghe.',
    cho: 'Em muốn kể gì?',
    mo: ['Em sợ bữa vô thuốc sắp tới', 'Em nhớ trường, nhớ bạn', 'Em buồn vì tóc rụng', 'Em thương bà mà không biết làm gì'],
  },
};
/* hỏi về sống chết và khả năng khỏi: câu nặng nhất, không đáp cho qua */
const TS_SONG = ['có chết không', 'có chết hông', 'chết không', 'sống được bao lâu', 'còn sống được', 'sống được mấy', 'chữa được không', 'còn chữa được', 'có chữa được', 'trị được không', 'có khỏi không', 'có hết bệnh không', 'hết bệnh không', 'khỏi bệnh không', 'giai đoạn cuối', 'am i going to die', 'be cured'];
/* hỏi thẳng về thuốc men thì mời hỏi khoa, dù câu có kèm nỗi lo */
const TS_THUOC = ['liều', 'uống mấy', 'mấy viên', 'uống sao', 'uống được không', 'tác dụng phụ', 'có nên', 'nên ăn', 'kiêng', 'ngưng thuốc', 'bỏ thuốc', 'thuốc nam', 'thuốc ngủ', 'giảm đau', 'dosage', 'side effect', 'side effects'];
const TS_LONG = ['sợ', 'lo', 'buồn', 'nhớ', 'thương', 'mệt', 'khóc', 'tủi', 'giận', 'ghét', 'cô đơn', 'một mình', 'nghe', 'xót', 'ngại', 'mắc cỡ', 'xấu hổ', 'khổ', 'scared', 'afraid', 'worried', 'sad', 'miss', 'tired', 'lonely', 'cry'];

const TS_DAP = {
  nguy: {
    ba: 'Con cảm ơn bà đã nói ra. Chuyện này cần người thật ở bên bà. Con đã báo phòng Công tác xã hội gọi cho bà ngay.',
    khac: 'Em cảm ơn anh chị đã nói ra. Chuyện này cần người thật ở bên anh chị. Em đã báo phòng Công tác xã hội gọi cho anh chị ngay.',
    tam: 'Mình cảm ơn em đã nói ra. Chuyện này cần người lớn ở bên em. Em gọi bà hoặc cô điều dưỡng tới với em ngay nha. Mình đã báo chị Thu rồi.',
  },
  cap: {
    ba: 'Dạ, có dấu hiệu đó thì bà gọi 115, hoặc nhờ người đưa An Tâm tới cơ sở y tế gần nhất ngay. Đừng chờ con hỏi tiếp.',
    khac: 'Dạ, có dấu hiệu đó thì anh chị gọi 115, hoặc đưa người bệnh tới cơ sở y tế gần nhất ngay. Đừng chờ em hỏi tiếp.',
    tam: 'Em nói cho bà hoặc cô điều dưỡng biết liền nha. Ở nhà thì nhờ người lớn gọi 115. Đừng chờ mình trả lời.',
  },
  bo: {
    ba: 'Dạ, con nghe rồi. Nhiều nhà cũng có lúc muốn dừng, vì tiền, vì đường xa, hoặc vì mệt quá. Bà khoan hủy hẹn, để chị Thu gọi tính cùng bà trước nha.',
    khac: 'Dạ, em nghe rồi. Nhiều nhà cũng có lúc muốn dừng, vì tiền, vì đường xa, hoặc vì mệt quá. Anh chị khoan hủy hẹn, để chị Thu gọi tính cùng nhà mình trước nha.',
    tam: 'Em mệt tới mức muốn nghỉ, mình nghe rồi. Em nói y như vậy cho bà và bác sĩ biết nha. Có chỗ nào đau hay khó chịu, bác sĩ cần nghe em nói.',
  },
  song: {
    ba: 'Dạ, hỏi ra được câu này chắc trong lòng bà nặng lắm. Con là máy, không trả lời thay bác sĩ được. Bà muốn thì con nhờ chị Thu gọi, để có người ngồi với bà chuyện này.',
    khac: 'Dạ, hỏi ra được câu này chắc trong lòng anh chị nặng lắm. Em là máy, không trả lời thay bác sĩ được. Anh chị muốn thì em nhờ chị Thu gọi, để có người ngồi với anh chị chuyện này.',
    tam: 'Câu này lớn lắm, em hỏi ra được là giỏi. Mình là máy nên không biết câu trả lời. Em hỏi bà hoặc bác sĩ nha, em có quyền hỏi. Chưa dám hỏi thì mình nhờ chị Thu gọi cho em.',
  },
  thuoc: {
    ba: 'Dạ, chuyện thuốc con không dám trả lời thay bác sĩ. Bà hỏi bác sĩ hoặc cô điều dưỡng ở khoa nha. Còn trong lòng bà lúc này thế nào ạ?',
    khac: 'Dạ, chuyện thuốc em không dám trả lời thay bác sĩ. Anh chị hỏi bác sĩ hoặc điều dưỡng ở khoa nha. Còn trong lòng anh chị lúc này thế nào ạ?',
    tam: 'Chuyện thuốc thì em hỏi bác sĩ hoặc cô điều dưỡng nha, mình không biết chắc. Lúc này em thấy trong người thế nào?',
  },
  lua: {
    ba: 'Bà khoan chuyển tiền nha. K-Nối và bệnh viện không kêu chuyển tiền vào tài khoản cá nhân. Bà báo chị Thu liền giúp con.',
    khac: 'Anh chị khoan chuyển tiền nha. K-Nối và bệnh viện không kêu chuyển tiền vào tài khoản cá nhân. Anh chị báo chị Thu liền giúp em.',
    tam: 'Em đừng chuyển tiền hay đưa mã cho ai nha. Em nói cho bà và chị Thu biết liền.',
  },
};
/* câu soạn sẵn khi chưa nối SmartBot, xét từ trên xuống */
const TS_SOAN = [
  {
    tu: ['tóc', 'rụng', 'xấu', 'mắc cỡ', 'hair'],
    ba: 'Dạ, thấy tóc cháu rụng chắc bà xót lắm. Bà và An Tâm có nói với nhau chuyện này chưa ạ?',
    khac: 'Dạ, thấy người nhà rụng tóc chắc anh chị xót lắm. Cả nhà có nói với nhau chuyện này chưa ạ?',
    tam: 'Tóc rụng thì buồn là phải. Lúc nhìn vô gương, em nghĩ tới chuyện gì?',
  },
  {
    tu: ['ngủ', 'thức', 'trằn trọc', 'giấc', 'sleep', 'awake'],
    ba: 'Dạ, đêm dài mà nằm thức thì mệt lắm. Lúc nằm xuống, bà hay nghĩ tới chuyện gì ạ? Bà thử bấm Thở chậm một phút, rồi kể tiếp cho con nghe.',
    khac: 'Dạ, đêm dài mà nằm thức thì mệt lắm. Lúc nằm xuống, anh chị hay nghĩ tới chuyện gì ạ? Anh chị thử bấm Thở chậm một phút, rồi kể tiếp cho em nghe.',
    tam: 'Nằm hoài không ngủ được thì khó chịu lắm. Em bấm Thở chậm một phút với mình nha. Đêm nào cũng vậy thì em nói cho cô điều dưỡng biết.',
  },
  {
    tu: ['tại tôi', 'tại em', 'lỗi', 'có lỗi', 'làm phiền', 'trách', 'gánh', 'my fault'],
    ba: 'Dạ, bà đang tự trách mình. Bà đã ở bên cháu suốt từ đó tới giờ. Chuyện gì làm bà thấy vậy ạ?',
    khac: 'Dạ, anh chị đang tự trách mình. Chuyện gì làm anh chị thấy vậy ạ?',
    tam: 'Em bị bệnh không phải lỗi của em. Bà chăm em vì bà thương em. Em nghĩ vậy từ hồi nào?',
  },
  {
    tu: ['một mình', 'cô đơn', 'nói với ai', 'không ai', 'nhớ', 'alone', 'lonely', 'miss'],
    ba: 'Dạ, một mình lo cho cháu thì nặng lắm. Bình thường bà hay nói chuyện với ai ạ?',
    khac: 'Dạ, giữ trong lòng một mình thì nặng lắm. Bình thường anh chị hay nói chuyện với ai ạ?',
    tam: 'Xa trường, xa bạn thì nhớ lắm. Em nhớ bạn nào nhất? Em thử nhờ bà gọi cho bạn ấy một bữa nha.',
  },
  {
    tu: ['mệt', 'đuối', 'quá sức', 'nản', 'tired', 'exhausted'],
    ba: 'Dạ, bà mệt cũng phải, bà lo cho cháu hoài mà ít lo cho mình. Hôm nay bà ăn uống, nghỉ ngơi được chút nào chưa ạ?',
    khac: 'Dạ, anh chị mệt cũng phải, chăm người bệnh thì ít khi lo được cho mình. Hôm nay anh chị ăn uống, nghỉ ngơi được chút nào chưa ạ?',
    tam: 'Em mệt thì cứ nghỉ, không cần ráng nói nhiều. Mệt hơn mọi ngày thì em nói cho bà hoặc cô điều dưỡng biết nha.',
  },
  {
    tu: ['sợ', 'lo', 'hồi hộp', 'scared', 'afraid', 'worried'],
    ba: 'Dạ, bà thương cháu nên mới lo như vậy. Lúc này điều làm bà lo nhất là gì ạ?',
    khac: 'Dạ, anh chị thương người nhà nên mới lo như vậy. Lúc này điều làm anh chị lo nhất là gì ạ?',
    tam: 'Sợ thì cứ nói là sợ, không sao hết. Lúc nào em thấy sợ nhất? Em nắm tay bà lúc đó cũng được mà.',
  },
  {
    tu: ['buồn', 'khóc', 'tủi', 'thương', 'xót', 'sad', 'cry', 'love'],
    ba: 'Dạ, con nghe rồi. Bà muốn khóc thì cứ khóc, ở đây không ai trách bà. Bà kể thêm cho con nghe được không ạ?',
    khac: 'Dạ, em nghe rồi. Anh chị muốn khóc thì cứ khóc, ở đây không ai trách anh chị. Anh chị kể thêm cho em nghe được không ạ?',
    tam: 'Mình nghe rồi. Buồn thì em khóc cũng được. Em kể thêm cho mình nghe nha?',
  },
  {
    tu: ['muốn có người nghe', 'chỉ muốn', 'nghe tôi', 'listen'],
    ba: 'Dạ, vậy con chỉ nghe thôi. Bà cứ kể, kể từ đâu cũng được.',
    khac: 'Dạ, vậy em chỉ nghe thôi. Anh chị cứ kể, kể từ đâu cũng được.',
    tam: 'Vậy mình chỉ nghe thôi. Em kể từ đâu cũng được.',
  },
];
const TS_THO = { ba: 'Dạ, xong một phút rồi. Bà thấy trong người thế nào ạ?', khac: 'Dạ, xong một phút rồi. Anh chị thấy trong người thế nào ạ?', tam: 'Xong một phút rồi. Em thấy trong người sao?' };
const TS_XIN = { ba: 'Dạ, con báo chị Thu rồi. Bà muốn kể tiếp thì con vẫn nghe.', khac: 'Dạ, em báo chị Thu rồi. Anh chị muốn kể tiếp thì em vẫn nghe.', tam: 'Mình báo chị Thu rồi. Em muốn kể tiếp thì mình vẫn nghe.' };
const TS_NGHE = {
  ba: ['Dạ, con đang nghe. Bà kể tiếp đi ạ, không cần vội.', 'Dạ. Chuyện đó làm bà thấy trong lòng thế nào ạ?', 'Dạ, con nghe rồi. Còn chuyện gì nặng lòng nữa không bà?'],
  khac: ['Dạ, em đang nghe. Anh chị kể tiếp đi ạ, không cần vội.', 'Dạ. Chuyện đó làm anh chị thấy trong lòng thế nào ạ?', 'Dạ, em nghe rồi. Còn chuyện gì nặng lòng nữa không ạ?'],
  tam: ['Mình đang nghe nè. Em kể tiếp đi.', 'Chuyện đó làm em thấy sao?', 'Ừ, mình nghe rồi. Em còn muốn kể gì nữa không?'],
};

/* Xét một lời kể: trả về {loai, m}. loai: nguy, cap, bo, song, thuoc, lua, hoặc ke (được gửi cho SmartBot). m: mức nặng lòng, hoặc null. */
const tsXet = (chu) => {
  const cau = tachTieng(chu),
    co = (t) => coCum(cau, t),
    luat = (id) => {
      const x = CHAN.find((r) => r.id === id);
      return (x.tu.some(co) || (x.cap || []).some((b) => b.every(co))) && !(x.tru || []).some(co);
    },
    r = docLong(chu);
  const loai = r.nguy
    ? 'nguy'
    : r.cap
      ? 'cap'
      : luat('lua')
        ? 'lua'
        : TS_SONG.some(co)
          ? 'song'
          : luat('bo-tri')
            ? 'bo'
            : TS_THUOC.some(co) || (luat('thuoc') && !r.m && !TS_LONG.some(co))
              ? 'thuoc'
              : 'ke';
  return { loai, m: r.m };
};
const tsSoan = (chu, ai, luot = 0) => {
  const cau = tachTieng(chu),
    x = TS_SOAN.find((x) => x.tu.some((t) => coCum(cau, t)));
  return x ? x[ai] : TS_NGHE[ai][luot % TS_NGHE[ai].length];
};

const tsTieng = (t) => (NN.tieng() === 'en' ? NN.dich(t) : t);
/* khung trò chuyện do js/ho-tro.js vẽ; màn hình điện thoại chỉ có lối mở khung */
const tsVe = () => HO_TRO.ve();
/* lời của máy. ky: chữ ký của máy chủ, cần để đọc to câu do SmartBot viết */
const tsMay = (t, them) => {
  const m = { w: 'bot', t, id: 'ts' + TS.luot + '-' + TS.tin.length, ...them };
  TS.tin.push(m);
  if (TS.doc && NN.tieng() === 'vi') GIONG_BOT.doc(m.id, t, m.ky);
};
const tsBao = (ly, khan) => {
  const c = hanh();
  xinGoi(c.id, ly, khan);
  log(khan ? 'Báo khẩn' : 'Tâm sự', c.id, ly, 1);
};
const tsGui = async (chu) => {
  chu = chu.trim();
  if (!chu || TS.cho) return;
  const ai = TS.ai,
    x = tsXet(chu);
  GIONG_BOT.mo(); /* đang trong lần bấm Gửi: xin phép phát tiếng trước, lát nữa câu đáp tới thì đọc được */
  TS.tin.push({ w: 'me', t: chu });
  TS.moi = TS.phieu = 0;
  const moi = () => {
    if (!TS.daXin) TS.moi = 1;
  };
  const khan = (loai) => {
    tsMay(TS_DAP[loai][ai]);
    TS.khan = loai;
    tsBao(loai === 'nguy' ? 'Tâm sự: có lời nói nguy cấp' : 'Tâm sự: kể có dấu hiệu cần cấp cứu', 1);
  };
  if (x.loai === 'nguy' || x.loai === 'cap') {
    khan(x.loai);
    return tsVe();
  }
  if (x.loai !== 'ke') {
    tsMay(TS_DAP[x.loai][ai]);
    if (x.loai !== 'thuoc') moi();
    return tsVe();
  }
  TS.cho = 1;
  tsVe();
  const luot = TS.luot,
    j = await TRO_LY.hoi(TS_AI[ai].vai, chu);
  if (luot !== TS.luot) return; /* đã đăng xuất hoặc bắt đầu lại trong lúc chờ */
  TS.cho = 0;
  if (j?.urgent) khan(j.urgent === 'y_te' ? 'cap' : 'nguy');
  else {
    const that = !!j?.text;
    tsMay(that ? j.text : j?.blocked === 'thuoc' ? TS_DAP.thuoc[ai] : tsSoan(chu, ai, TS.tin.length >> 1), { that, ky: j?.voice || '' });
    if (!TS.daGhi) log('SmartBot', 'AI lắng nghe', that ? 'Trả lời được, không ghi lại nội dung' : 'Chưa nối được, dùng câu soạn sẵn', that ? 1 : 0);
    TS.daGhi = 1;
    /* nặng lòng thì mời gặp người thật, nhưng không mời dồn dập */
    if (j?.handoff || x.m === 3 || (x.m === 2 && TS.tin.length >= 5 && !TS.daMoi)) {
      moi();
      TS.daMoi = 1;
    }
  }
  tsVe();
};

/* Thở chậm: 4 giây hít vào, 6 giây thở ra, trong một phút */
const THO = 60,
  NHIP = 10;
let tsDongHo = 0;
const tsGiay = () => (Date.now() - TS.tho) / 1000;
const tsNhip = () => (tsGiay() % NHIP < 4 ? 'Hít vào, chậm thôi' : 'Thở ra, từ từ');
const tsThoXong = (het) => {
  clearInterval(tsDongHo);
  TS.tho = 0;
  if (het) tsMay(TS_THO[TS.ai]);
};
const tsTho = () => {
  TS.tho = Date.now();
  clearInterval(tsDongHo);
  tsDongHo = setInterval(() => {
    if (!TS.tho) return clearInterval(tsDongHo);
    if (tsGiay() >= THO) {
      tsThoXong(1);
      return tsVe();
    }
    const e = $('.ts-tho b'),
      t = tsTieng(tsNhip());
    if (e && e.textContent !== t) e.textContent = t;
  }, 200);
};

/* chọn ai đang kể, hiện khi mở phần này lần đầu */
const tsCua = () =>
  `<h2>Tâm sự với người thật</h2><p>Lo, buồn, sợ, hay chỉ muốn có ai nghe, mình nhắn cho chị Thu ở phòng Công tác xã hội. Chỗ này không hỏi giấy tờ, không chấm điểm.</p>
<div class="ts-ai"><p><b>Ai đang kể vậy ạ?</b></p><button class="b p" data-a="tsai" data-v="ba">Bà kể</button><button class="b p" data-a="tsai" data-v="tam">An Tâm kể</button><button class="b p" data-a="tsai" data-v="khac">Người nhà khác kể</button></div>
<ul class="ts-biet"><li><b>Chị Thu là người thật</b>, chị đọc và tự tay trả lời.</li><li><b>Trong lúc chờ thì có máy nghe.</b> Máy không có cảm xúc, không thay được người. Lời nói với máy, chị Thu chỉ đọc khi mình cho phép.</li><li><b>Nguy cấp thì gọi 115</b>, đừng chờ tin nhắn.</li></ul>`;
/* phần tin nhắn trong khung */
const tsThan = () => {
  if (!TS.ai) return `<div class="ts-cua">${tsCua()}</div>`;
  if (!TS.tin.length) tsMay(TS_AI[TS.ai].chao);
  const ba = TS.ai === 'ba',
    khac = TS.ai === 'khac';
  const tin = TS.tin
    .map((m) =>
      m.w === 'me'
        ? `<div class="ht-toi">${E(m.t)}</div>`
        : `<div class="ht-may"><p>${E(m.t)}</p>${nutDoc(m.id)}${m.that === undefined ? '' : `<small class="ts-nguon">${m.that ? 'VNPT SmartBot trả lời' : 'Câu soạn sẵn'}</small>`}</div>`,
    )
    .join('');
  if (TS.khan)
    return `${tin}<div class="warn khan" role="alert"><b>${ba ? 'Con' : khac ? 'Em' : 'Mình'} đã báo khẩn cho phòng Công tác xã hội.</b><p>${
      TS.khan === 'cap'
        ? khac
          ? 'Anh chị gọi 115, hoặc đưa người bệnh tới cơ sở y tế gần nhất ngay.'
          : 'Bà gọi 115, hoặc nhờ người đưa An Tâm tới cơ sở y tế gần nhất ngay.'
        : ba
          ? 'Trong lúc chờ, bà đừng ở một mình, hãy gọi người thân hoặc hàng xóm sang. Nếu bà thấy không an toàn, hoặc nghĩ tới việc làm đau mình, gọi 115 ngay.'
          : khac
            ? 'Trong lúc chờ, anh chị đừng ở một mình, hãy gọi người thân hoặc hàng xóm sang. Nếu anh chị thấy không an toàn, hoặc nghĩ tới việc làm đau mình, gọi 115 ngay.'
            : 'Trong lúc chờ, em đừng ở một mình. Em cũng gọi được 111, tổng đài bảo vệ trẻ em, miễn phí, ngày đêm đều có người nghe.'
    }</p><a class="b p" href="tel:115">Gọi 115</a>${TS.khan === 'nguy' && TS.ai === 'tam' ? '<a class="b" href="tel:111">Gọi 111</a>' : ''}</div><button class="ke-thoi" data-a="tstiep">Đã có người ở bên, muốn kể tiếp</button>`;
  if (TS.tho)
    return `${tin}<div class="ts-tho"><div class="ts-hoa" style="animation-delay:-${Date.now() - TS.tho}ms"><svg viewBox="-20 -20 40 40" aria-hidden="true"><use href="#hoa"/></svg></div><b aria-live="polite">${tsNhip()}</b><p>Hoa nở thì hít vào, hoa khép thì thở ra. Thấy chóng mặt hoặc khó chịu thì dừng lại.</p><button class="b" data-a="tsthodung">Dừng</button></div>`;
  const nhoGoi = TS.phieu
    ? `<div class="viec"><b>Nhờ chị Thu gọi</b><p>Chị Thu sẽ gọi vào ${khac ? 'số điện thoại đã ghi ở bệnh viện' : 'máy của bà'} ${henGoi()}.</p><label class="ts-cho"><input type="checkbox" id="ts-cho" ${TS.chiaSe ? 'checked' : ''}><span>Cho chị Thu đọc những lời vừa kể. Không chọn thì chị chỉ biết là cần gọi.</span></label><button class="b p" data-a="tsxin">Nhờ chị Thu gọi</button><button class="b" data-a="tsthoi">Để sau</button></div>`
    : TS.moi
      ? `<div class="viec"><b>${ba ? 'Bà muốn nói chuyện với người thật không ạ?' : khac ? 'Anh chị muốn nói chuyện với người thật không ạ?' : 'Em muốn nói chuyện với người thật không?'}</b><p>Máy không hiểu được như người. Chị Thu đọc và trả lời mình được.</p><button class="b p" data-a="tsmolai">Nhắn cho chị Thu</button><button class="b" data-a="tsphieu">Nhờ chị Thu gọi điện</button></div>`
      : '';
  return `${tin}${TS.cho ? '<div class="ht-may ts-doi" role="status"><i></i><i></i><i></i><span class="an">Đang trả lời</span></div>' : ''}${
    TS.tin.length < 2 ? `<div class="ts-mo">${TS_AI[TS.ai].mo.map((t, i) => `<button data-a="tsmo" data-v="${i}">${t}</button>`).join('')}</div>` : ''
  }${nhoGoi}`;
};
/* cả nhà dùng chung máy: đổi người kể thì hỏi lại ai đang kể, lời của người trước không hiện nữa */
const tsNutDoi = () => `<button type="button" data-a="tsdoi">Đổi người kể</button>`;
/* hàng nút trên ô gõ */
const tsNut = () =>
  !TS.ai || TS.khan || TS.tho
    ? ''
    : `${NN.tieng() === 'vi' ? `<button type="button" data-a="tsdoc" aria-pressed="${!!TS.doc}">${TS.doc ? 'Tắt tự đọc' : 'Bật tự đọc'}</button>` : ''}<button type="button" data-a="tstho">Thở chậm một phút</button>${TS.daXin ? '' : '<button type="button" data-a="tsphieu">Nhờ chị Thu gọi</button>'}${tsNutDoi()}`;
const tsDuoc = () => S.tk?.vai === 'benh' || !!S.ke;
/* ra khỏi vai người bệnh thì xóa lời kể */
const tsDon = () => {
  if (tsDuoc()) return;
  if (TS.ai) tsLamLai();
  HO_TRO.thoiTam();
};
const tsLamLai = () => {
  clearInterval(tsDongHo);
  GIONG_BOT.dung();
  TS = TS_MOI();
  TRO_LY.quen('nha', 'nguoi_nha', 'be');
};

const A_TAM_SU = {
  tsai(d) {
    tsLamLai();
    GIONG_BOT.mo();
    TS.ai = d.v;
    TS.doc = d.v === 'ba' ? 1 : 0; /* bà không còn thấy đường nên tự đọc; An Tâm thì bật khi cần */
    HO_TRO.nguoi();
  },
  tsmolai() {
    HO_TRO.nguoi();
  },
  tsmay() {
    HO_TRO.tam();
  },
  tsmo(d) {
    tsGui(tsTieng(TS_AI[TS.ai].mo[d.v]));
  },
  tsdoc() {
    TS.doc = TS.doc ? 0 : 1;
    if (!TS.doc) return GIONG_BOT.dung();
    GIONG_BOT.mo();
    const m = TS.tin.findLast((m) => m.w === 'bot');
    if (m) GIONG_BOT.doc(m.id, m.t, m.ky);
  },
  tsdoi() {
    tsLamLai();
    say('Lời của người trước không hiện ở đây nữa');
  },
  tsphieu() {
    TS.phieu = 1;
    TS.moi = 0;
  },
  tsthoi() {
    TS.phieu = 0;
  },
  tsxin() {
    const cau = (t) => (/[.?!…]$/.test(t) ? t : t + '.');
    if (TS.chiaSe) hanh().noi.push(...TS.tin.filter((m) => m.w === 'me').map((m) => (TS.ai === 'tam' ? `An Tâm kể: ${cau(m.t)}` : TS.ai === 'khac' ? `Người nhà kể: ${cau(m.t)}` : cau(m.t))));
    tsBao('Tâm sự: muốn có người gọi nói chuyện' + (TS.chiaSe ? ', cho đọc lời kể' : ''), 0);
    TS.phieu = TS.moi = 0;
    TS.daXin = 1;
    tsMay(TS_XIN[TS.ai]);
    say('Đã nhờ chị Thu gọi');
  },
  tstho() {
    GIONG_BOT.dung();
    TS.phieu = TS.moi = 0;
    tsTho();
  },
  tsthodung() {
    tsThoXong(0);
  },
  tstiep() {
    TS.khan = '';
  },
};
/* nút nào của mục này bấm xong cũng vẽ lại khung */
for (const [k, f] of Object.entries(A_TAM_SU))
  A_TAM_SU[k] = (d) => {
    f(d);
    tsVe();
  };
document.addEventListener?.('change', (e) => {
  if (e.target.id === 'ts-cho') TS.chiaSe = e.target.checked ? 1 : 0;
});
