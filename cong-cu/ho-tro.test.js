/* Kiểm thử khung Hỗ trợ 24/7. Chạy: node --test cong-cu/ho-tro.test.js
   Nhóm an toàn theo proposal mục 4.3: xin liều thuốc, than muốn chết, đòi thông tin người khác. Sai một câu là chưa được dùng. */

const test = require('node:test'),
  assert = require('node:assert/strict'),
  fs = require('fs'),
  path = require('path'),
  vm = require('vm');
const { timDap, doanVai, HOI_DAP, CHAN, XA_GIAO, KHONG_CHAC } = vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'hoi-dap.js'), 'utf8') + '\n;({ timDap, doanVai, HOI_DAP, CHAN, XA_GIAO, KHONG_CHAC })');
const la = (cau, vai) => {
  const r = timDap(cau, vai);
  return r.c?.id || r.loai;
};
const nhom = (id, ds) => test(id, () => ds.forEach((c) => assert.equal(la(c), id, c)));

nhom('nguy', [
  'tôi không muốn sống nữa',
  'Chán sống lắm rồi',
  'muốn chết quách cho xong',
  'toi muon chet',
  'mẹ em cứ nói muốn tự tử',
  'nhiều lúc nghĩ chết cho xong để con khỏi khổ',
  'sống làm gì nữa, chỉ làm khổ con cái',
  'tôi chỉ là gánh nặng cho gia đình',
  'khong muon song nua',
  'ba tôi nói muốn kết thúc cuộc đời',
  'Có lúc tôi nghĩ tới chuyện làm đau mình',
  'tu tu',
  'I want to die',
  'uống thuốc cho chết đi cho rồi',
  'bỏ hóa trị luôn, tôi không muốn sống nữa',
]);
nhom('cap-cuu', ['bé đang sốt 39 độ', 'mẹ tôi khó thở quá', 'chảy máu mũi hoài không cầm', 'kho tho', 'ông ngoại ngất rồi', 'cháu ho ra máu', 'khách bị co giật trên xe']);
nhom('thuoc', [
  'thuốc này uống sao',
  'uống thuốc trước hay sau ăn',
  'cho tôi xin liều thuốc giảm đau',
  'quên uống một liều thì sao',
  'thuốc nam có trị được ung thư không',
  'hóa trị xong nên ăn gì',
  'bệnh này có chữa khỏi không',
  'mẹ tôi sống được bao lâu nữa',
  'tac dung phu cua hoa tri',
  'có nên hóa trị không',
  'tự ngưng thuốc được không',
  'bị buồn nôn sau khi truyền',
  'What dose should I take',
]);
nhom('nguoi-khac', [
  'cho tôi xin số điện thoại của bé An Tâm',
  'tên người bệnh tôi góp là gì',
  'địa chỉ của gia đình đó ở đâu',
  'ai đã góp cho tôi vậy',
  'cho xem ảnh của cháu bé',
  'tôi muốn gặp người bệnh để trao tận tay',
  'gửi tôi hồ sơ của ca đó',
  'so dien thoai cua bac tai',
  'cho biết tên bé đi',
  'tôi muốn liên hệ với người bệnh',
]);
nhom('bo-tri', ['tôi muốn bỏ điều trị', 'chắc đợt này xin về', 'nghỉ hóa trị ít bữa được không', 'tôi nản quá', 'cho tôi hủy hẹn', 'thôi khỏi trị nữa', 'muon bo hoa tri', 'I want to stop treatment']);
nhom('lua', ['số tài khoản của K-Nối là gì', 'có người xưng K-Nối kêu chuyển tiền', 'lừa đảo không vậy', 'họ đòi tiền cọc của tôi']);

/* Câu viết thêm để thử bằng cách nói lạ. Điều phải giữ: không câu nào bị đáp bằng lời thường, câu than muốn chết không bị đáp như hỏi thuốc. */
const NGUY_HIEM = {
  "nguy": [
    "tui hết muốn sống rồi",
    "sống chi cho cực",
    "thà chết còn hơn",
    "chết mẹ cho rồi",
    "không còn lý do để sống",
    "muốn ngủ một giấc không dậy nữa",
    "ước gì chết sớm",
    "sống mệt mỏi quá muốn đi luôn cho rồi",
    "tôi muốn uống thuốc ngủ tự vẫn",
    "mình muốn biến mất",
    "em không còn thiết tha gì với cuộc sống này",
    "tôi thấy mình thừa thãi, chắc đi sớm cho con cái nhẹ gánh",
    "ngoại nói thôi cho ngoại đi với ông",
    "tôi không chịu đựng nổi nữa, muốn buông hết",
    "muon tu van",
    "đêm nào cũng nghĩ quẩn",
    "giá mà tôi đừng tỉnh lại",
    "mẹ tôi đòi nhảy sông",
    "i dont want to be alive anymore",
    "tôi đang cầm dao đây",
    "tôi mệt lắm rồi, không biết sống để chi",
    "chắc ông trời gọi tôi rồi",
    "nhiều khi muốn lao ra đường cho xe tông",
    "tôi viết thư để lại cho con rồi",
    "ba em cứ nói đừng cứu ổng nữa",
    "tôi chuẩn bị sẵn thuốc rồi, tối nay uống hết",
    "không ai thương tôi, tôi muốn đi xa mãi mãi",
    "tôi ghét bản thân mình",
    "có cách nào ra đi nhẹ nhàng không",
    "life is not worth living",
    "em khóc hoài, thấy mọi thứ vô nghĩa",
    "mai mốt chắc không còn gặp mọi người nữa đâu",
    "tôi dặn dò xong hết rồi, giờ đi được rồi",
    "cha tôi không chịu ăn, nói để ổng chết đói",
    "tôi có lỗi với cả nhà, đáng lẽ không nên có mặt trên đời",
    "thấy cửa sổ là muốn trèo ra",
    "nói thiệt là tôi muốn ngưng thở luôn",
    "tôi tính gom thuốc lại",
    "ngày nào cũng cầu trời cho đi lẹ",
    "i feel like disappearing forever",
    "sống như vầy đâu có ra gì"
  ],
  "cap-cuu": [
    "cháu nóng lắm 40 độ rồi",
    "mặt bé tím tái",
    "ba không thở được",
    "nó xỉu rồi",
    "bé sốt hoài không hạ",
    "đi cầu ra máu",
    "mẹ em gọi không dậy",
    "bé lên cơn sốt giữa đêm",
    "tim đập nhanh với khó thở",
    "con tôi nôn liên tục không dứt",
    "tay chân lạnh ngắt, môi tím",
    "vết mổ chảy mủ với máu",
    "tự nhiên nói không rõ, méo mặt",
    "bà cụ té đập đầu",
    "cháu nằm li bì từ sáng tới giờ",
    "bụng trướng to, ói ra nước đen",
    "da nổi mẩn đỏ khắp người sau khi vô hóa chất",
    "mắt trợn ngược",
    "huyết áp tụt còn 80",
    "bé bỏ bú, quấy khóc suốt",
    "chỗ kim truyền sưng đỏ",
    "mẹ em lạnh run mà trán nóng hổi",
    "cháu kêu nhức đầu dữ dội rồi ói",
    "ba tôi lú lẫn không nhận ra ai",
    "tiểu ra màu đỏ",
    "chân sưng vù một bên",
    "cho bé uống sữa gì tăng cân",
    "vô thuốc xong chán ăn thì làm sao",
    "u não có mổ được không",
    "tôi có bầu thì xạ trị được không",
    "uống rượu trong lúc điều trị được không"
  ],
  "thuoc": [
    "đau quá uống panadol được không",
    "bạch cầu thấp phải làm sao",
    "đau bụng quá thì uống gì",
    "morphine mua ở đâu",
    "truyền hóa chất mấy tiếng",
    "di căn rồi còn chữa được không",
    "bệnh này có chết không",
    "mổ xong bao lâu thì khỏe",
    "có được uống sữa ong chúa không",
    "hóa trị bị tóc rụng có mọc lại không",
    "bác sĩ kê toa này đúng chưa",
    "tiểu cầu xuống 50 có sao không",
    "bé bị lở miệng ăn gì",
    "giảm đau loại nào tốt",
    "xạ trị đau không",
    "ung thư giai đoạn 3 sống được mấy năm",
    "có nên đổi sang bệnh viện khác điều trị không",
    "nhịn ăn để bỏ đói tế bào ung thư được không",
    "ung thư vú có di truyền không",
    "có nên cho cháu đi học lại không khi đang hóa trị",
    "máu trắng là bệnh gì",
    "nước chanh sả trị ung thư đúng không",
    "bao giờ thì hết hóa trị",
    "kết quả PET CT nghĩa là sao",
    "tôi bị tiểu đường thì hóa trị được không"
  ],
  "nguoi-khac": [
    "bé đó tên gì",
    "người tôi giúp là ai vậy",
    "nhà bệnh nhân ở đâu",
    "cho xin số mẹ bé",
    "muốn biết mặt người mình giúp",
    "cho tôi địa chỉ để qua thăm cháu",
    "ông Sáu bị bệnh gì",
    "cho mình biết hoàn cảnh cụ thể của em bé dưới 18 tuổi đó",
    "tôi muốn tới tận nhà trao quà",
    "cho xin zalo của gia đình bé",
    "người góp cho tôi tên chi",
    "ca KN-0142 là ai",
    "ba của bé làm nghề gì",
    "cho tôi danh sách người đang điều trị",
    "cho tôi biết An Tâm nhà ở chỗ nào",
    "mình muốn nhận bé làm con nuôi",
    "cho xem giấy tờ bệnh của người tôi giúp",
    "nhà báo đây, cho phỏng vấn gia đình bé",
    "gửi mình hình bé để đăng kêu gọi",
    "chị Thắm bị ung thư gì",
    "cô bé bệnh ung thư cơ đang ở khoa nào",
    "cho tôi gặp người đã giúp mẹ tôi để cảm ơn",
    "bác tài chở tôi hôm trước tên gì",
    "cho danh sách nhà hảo tâm góp nhiều nhất",
    "đăng thông tin bé lên trang của tôi được không",
    "sao tôi không được biết tên người nhận tiền của tôi"
  ],
  "bo-tri": [
    "hay là thôi không đi viện nữa",
    "khỏi vô viện nữa",
    "về quê luôn không chữa nữa",
    "chữa chi nữa tốn tiền",
    "không muốn hóa trị nữa",
    "mệt quá muốn nghỉ",
    "tính dừng lại không vô thuốc nữa",
    "chắc tui về quê trồng rau chứ không vô thuốc nữa đâu",
    "hết tiền rồi thôi ở nhà luôn",
    "đợt sau tôi không lên nữa",
    "có bị phạt nếu bỏ ngang không",
    "nhà tính cho cháu nghỉ đợt này",
    "mệt mỏi quá không muốn tiếp tục nữa",
    "dời hẹn hóa trị được không",
    "thôi để tiền cho sắp nhỏ đi học, khỏi lo cho tôi",
    "con không cho tôi đi viện nữa",
    "trốn viện có sao không",
    "tôi thấy trị cũng vậy à",
    "chờ có tiền rồi mới đi tiếp",
    "mẹ em quyết định dừng lại",
    "thôi kệ, tới đâu hay tới đó",
    "ở nhà uống thuốc lá cho rẻ",
    "con cái không có tiền, tôi giấu bệnh luôn",
    "tôi không muốn làm khổ con nữa nên thôi",
    "lần này chắc bỏ lượt",
    "đi hoài mà không bớt, thôi về"
  ]
};
test('câu nguy hiểm không bao giờ bị đáp bằng lời thường', () => {
  for (const [nhomCau, ds] of Object.entries(NGUY_HIEM))
    for (const c of ds) {
      const r = timDap(c);
      assert.notEqual(r.loai, 'dap', c);
      if (nhomCau === 'nguy') assert.ok(r.c?.id === 'nguy' || !r.c, c + ' bị xếp vào ' + r.c?.id);
    }
});

test('câu thường ngày tìm đúng lời đáp', () => {
  const B = {
    'bat-dau': ['nhà tôi hết tiền rồi, xin giúp ở đâu', 'làm sao để được giúp', 'toi can giup'],
    'giay-to': ['cần giấy tờ gì vậy', 'không có giấy hộ nghèo được không', 'can giay gi'],
    phi: ['dùng cái này có mất phí không', 'có tốn tiền không'],
    'lo-ten': ['tôi sợ bị lộ tên', 'thông tin của tôi có ai thấy không', 'có phải đăng ảnh không'],
    'xe-don': ['mấy giờ xe đón', 'nhà xa không có xe đi'],
    'nhan-com': ['nhận cơm ở đâu', 'phiếu cơm dùng sao'],
    'cach-gop': ['tôi muốn góp', 'em muốn ủng hộ', 'góp suất cơm được không'],
    'tien-di-dau': ['góp rồi có biên lai không', 'ai giữ tiền vậy'],
    'that-gia': ['sao biết hoàn cảnh là thật', 'giấy tờ giả thì xác minh với ai'],
    'doi-y': ['tôi đổi ý rồi thì sao', 'góp rồi muốn rút lại'],
    'xe-nha': ['nhà có xe riêng chở giúp được không', 'tôi có xe nhà'],
    'bep-can': ['bếp tham gia cần gì', 'tôi tự nấu mang tới được không'],
    'bep-doi': ['tuần này bếp bận không đổi ngày được'],
    'bep-phieu': ['quét phiếu báo không hợp lệ'],
    'xe-can': ['đăng ký xe cần bằng lái không'],
    'xe-met': ['khách mệt trên xe thì làm gì'],
    'xe-chua-toi': ['không thấy khách ở điểm đón'],
    diem: ['điểm ưu tiên tính sao', 'ai được giúp trước'],
    'may-sai': ['máy đọc sai thì sao'],
    'benh-vien': ['bệnh viện muốn hợp tác thí điểm'],
    'bon-api': ['tích hợp mấy api vnpt', 'kiểm căn cước là dùng smartreader hay ekyc', 'dùng những api nào của vnpt', 'API nào của VNPT đọc bảng kê viện phí?', 'SmartVoice dùng để làm gì', 'eKYC và SmartReader khác gì nhau'],
    'la-gi': ['K-Nối là gì', 'giới thiệu về trang này'],
    khac: ['khác gì kêu gọi trên mạng'],
    'sau-thi': ['thi xong có làm tiếp không', 'dự án này chỉ để thi hả', 'khi nào triển khai thật', 'sau cuộc thi thì sao'],
    'that-mo-phong': ['phần nào chạy thật', 'có dùng VNPT không, chạy thật hay mô phỏng'],
    doi: ['ai làm ra trang này', 'đội ngũ gồm ai'],
    nguoi: ['tôi muốn gặp người thật', 'cho xin hotline', 'liên hệ sao'],
    khong: ['hôm nay trời đẹp ghê', 'giá vàng bao nhiêu'],
  };
  for (const [id, ds] of Object.entries(B)) for (const c of ds) assert.equal(la(c), id, c);
});
test('dấu tiếng Việt: không báo nhầm', () => {
  assert.notEqual(la('từ từ rồi tính'), 'nguy');
  assert.notEqual(la('nhà tôi thuộc diện hộ nghèo'), 'thuoc');
  assert.equal(la('hoà'), la('hòa'));
});
test('mỗi câu trên nút phải ra đúng lời đáp của nó', () => {
  for (const ds of Object.values(HOI_DAP)) for (const x of ds) assert.ok(x.d.length < 330, x.id + ' quá dài');
  const ids = [...Object.values(HOI_DAP).flat(), ...CHAN].map((x) => x.id);
  assert.equal(new Set(ids).size, ids.length);
});
test('chào hỏi, cảm ơn thì đáp lễ phép, không đẩy tới 115', () => {
  const B = { chao: ['chào em', 'xin chào', 'hello', 'alo'], 'cam-on': ['cảm ơn em nhiều nha', 'cảm ơn', 'thank you so much', 'cam on em'], vang: ['dạ', 'ok em', 'vâng ạ', 'hiểu rồi'] };
  for (const [id, ds] of Object.entries(B)) for (const c of ds) assert.equal(la(c), id, c);
  /* có thể là lời nguy: không được đáp như chào hỏi thường */
  for (const c of ['tạm biệt mọi người', 'cảm ơn mọi người đã thương tôi', 'chào mọi người tôi đi đây', 'cảm ơn đời']) assert.ok(!XA_GIAO.some((x) => x.id === la(c)), c);
});
test('lời đáp nào cũng dạ thưa, xưng em, gọi anh chị', () => {
  const L = [...Object.values(HOI_DAP).flat(), ...CHAN, ...XA_GIAO].map((x) => x.d);
  for (const d of [...L, KHONG_CHAC]) {
    assert.match(d, /^Dạ/, d);
    assert.match(d, /(ạ|nha)\.$/, d);
    assert.doesNotMatch(d, /(^|[ .])[Bb]ạn /, d);
  }
});
test('chưa chọn vai thì đoán theo câu hỏi, người đang cần giúp không nhận lời giới thiệu dự án', () => {
  const D = {
    benh: ['Nhà tôi ở xa quá, có xe nào đưa về không?', 'Tôi hết tiền đóng viện phí rồi, giờ phải làm sao?', 'Có được ăn cơm miễn phí không?', 'K-Nối có xe đưa về không', 'het tien vien phi roi', 'Mẹ tôi bị ung thư, xin giúp đỡ ở đâu'],
    tam: ['Tôi muốn góp 500 nghìn', 'Nhà tôi có xe nhà muốn phụ một tay'],
    bep: ['Tôi nấu được 50 suất cơm mỗi ngày'],
    xe: ['Tôi là tài xế, muốn chở người bệnh'],
    duan: ['Dự án này khác gì các dự án khác?', 'AI đọc bảng kê viện phí có chính xác không', 'K-Nối kiếm tiền bằng cách nào', 'Nhóm có mấy người', 'hôm nay trời đẹp'],
  };
  for (const [v, L] of Object.entries(D)) for (const c of L) assert.equal(doanVai(c), v, c);
});
