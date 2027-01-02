/* Năm vai, mỗi vai một luồng 5 bước. Định nghĩa một chỗ; trang đầu, thanh bước và trang Về dự án cùng lấy từ đây.
   Hai bên: người bệnh là bên cần giúp; nhà hảo tâm, bếp, xe là bên đến giúp. Phòng Công tác xã hội dùng chính, nối hai bên.
   Nhà hảo tâm góp lẻ từng lần: tiền viện phí, tiền suất cơm, hoặc một chuyến xe nhà. Bếp và nhà xe làm đều theo lịch. Quyết định là nhân viên. */

const LUONG = {
  benh: {
    ten: 'Người bệnh và người nhà',
    o: 'nguoi-benh',
    hinh: 'nguoi',
    gioi: 'Trả lời hỏi thăm, gửi giấy tờ, nhận phiếu cơm và vé xe.',
    mo: 'Có hẹn vào viện trong 5 ngày tới',
    dong: 'Đã vào viện đúng hẹn',
    khong: 'Điểm ưu tiên, tên người góp',
    buoc: [
      ['Trả lời hỏi thăm', 'Bốn câu ngắn về tiền, xe và tinh thần. Người nhà trả lời giúp cũng được.'],
      ['Gửi ảnh giấy tờ', 'Bảng kê viện phí, giấy hộ nghèo hoặc cận nghèo nếu có, và căn cước kèm ảnh chân dung của người đại diện.'],
      ['Chờ phòng gọi và xét', 'Có người thật gọi hỏi thêm, rồi báo kết quả.'],
      ['Nhận hỗ trợ', 'Phiếu cơm, vé xe, phần viện phí và người trò chuyện.'],
      ['Vào viện đúng hẹn', 'Tới viện thì báo một tiếng. Đợt sau bắt đầu lại từ bước 1.'],
    ],
  },
  phong: {
    ten: 'Nhân viên công tác xã hội',
    o: 'ca',
    hinh: 'ca',
    gioi: 'Biết ai cần gọi trước, duyệt hỗ trợ một lần, theo dõi tới khi người bệnh vào viện.',
    mo: 'Có danh sách người hẹn vào viện trong 5 ngày tới',
    dong: 'Người bệnh đã vào viện, từng phần hỗ trợ có kết quả',
    khong: 'Tài khoản ngân hàng của người góp',
    buoc: [
      ['Xem ai cần gọi trước', 'Người có điểm ưu tiên hỗ trợ cao nhất xếp trên cùng.'],
      ['Gọi và kiểm giấy tờ', 'Gọi cho gia đình, đối chiếu bản gốc chỗ máy đọc chưa rõ.'],
      ['Duyệt gói hỗ trợ', 'BHYT trước, quỹ bệnh viện sau. Còn thiếu mới mời nhà hảo tâm.'],
      ['Xếp bếp, xếp xe', 'Việc chung cả tuần: gom suất ăn và chỗ ngồi của mọi ca.'],
      ['Đóng ca', 'Khớp tiền, xác nhận người bệnh đã vào viện, làm báo cáo.'],
    ],
  },
  tam: {
    ten: 'Nhà hảo tâm',
    o: 'nha-hao-tam',
    hinh: 'tam',
    gioi: 'Góp viện phí, góp suất cơm, hoặc lấy xe nhà đi đón người bệnh.',
    mo: 'Muốn góp tiền, góp suất cơm, hoặc có xe nhà rảnh một chuyến',
    dong: 'Có biên lai của bệnh viện, hoặc đã đưa khách tới viện',
    khong: 'Tên, ảnh, số điện thoại khi gia đình chưa cho gặp, và quê quán, ngày vào viện',
    buoc: [
      ['Xem ai đang thiếu', 'Chỉ có độ tuổi, vùng, bệnh và số tiền. Gia đình cho gặp thì mới có tên, ảnh, số điện thoại.'],
      ['Nhận phần góp', 'Phần đã nhận được giữ lại, người khác không góp trùng. Tổng từ 5 triệu thì xác minh trước.'],
      ['Chuyển tiền', 'Vào thẳng tài khoản bệnh viện, ghi mã góp ở nội dung.'],
      ['Chờ bệnh viện xác nhận', 'Kế toán khớp mã góp với số tiền nhận được.'],
      ['Nhận biên lai', 'Muốn thì nhắn người bệnh một câu, giấu tên cả hai bên.'],
    ],
    them: [
      ['Góp suất cơm', 'cũng năm bước này. Có biên lai rồi, bếp nào nhận nấu thì anh chị thấy ngay.'],
      ['Góp xe nhà', 'đăng ký một tuyến, phòng xem giấy tờ xe rồi xếp khách. Đi các bước như Xe 0đ.'],
    ],
  },
  bep: {
    ten: 'Bếp 0đ',
    o: 'bep-0d',
    hinh: 'bep',
    gioi: 'Biết bữa nào thiếu, nhận nấu, quét phiếu khi phát cơm.',
    mo: 'Có bữa đang thiếu suất, hoặc phòng nhờ đổi ngày nấu',
    dong: 'Đã báo xong bữa, có số suất đã phát',
    khong: 'Tên bệnh, hoàn cảnh, viện phí của người ăn',
    buoc: [
      ['Xem bữa đang thiếu', 'Thiếu bữa nào, ngày nào, bao nhiêu suất.'],
      ['Nhận nấu hoặc đổi ngày', 'Nhận bữa đang thiếu, hoặc trả lời khi phòng nhờ dời ngày.'],
      ['Chờ phòng xác nhận', 'Phòng xem căn cước người đại diện, cán bộ an toàn thực phẩm duyệt giấy của bếp, rồi bữa vào lịch.'],
      ['Nấu và phát cơm', 'Quét phiếu, mỗi phiếu nhận một lần mỗi bữa.'],
      ['Báo xong bữa', 'Chốt số suất đã phát hôm nay.'],
    ],
  },
  xe: {
    ten: 'Xe 0đ',
    o: 'xe-0d',
    hinh: 'lai',
    gioi: 'Biết tuyến nào thiếu xe, đón ai, ở đâu, mấy giờ.',
    mo: 'Có tuyến đang thiếu xe',
    dong: 'Đã đưa mọi người tới viện',
    khong: 'Tên bệnh, hoàn cảnh, viện phí của khách',
    buoc: [
      ['Xem tuyến thiếu xe', 'Tuyến nào, ngày nào, còn bao nhiêu người chưa có chỗ.'],
      ['Đăng ký xe', 'Nhận một tuyến, gửi ảnh bằng lái, căn cước và chân dung.'],
      ['Chờ phòng xác nhận', 'Phòng xem giấy tờ xe, rồi xếp khách vào xe.'],
      ['Đón khách', 'Tới từng điểm đón, ai lên xe thì chạm để đánh dấu.'],
      ['Tới viện, báo xong', 'Phòng Công tác xã hội biết khách đã tới nơi.'],
    ],
  },
};

/* Cán bộ an toàn thực phẩm của bệnh viện: không phải một trong năm vai, chỉ duyệt giấy của bếp, xem an-toan-thuc-pham.js */
LUONG.atp = { ten: 'Cán bộ an toàn thực phẩm', o: 'an-toan', gioi: 'Xem giấy an toàn thực phẩm của bếp, duyệt hoặc trả lại kèm lý do.', buoc: [] };

/* góp suất cơm khác góp viện phí ở bước đầu và bước cuối; góp xe nhà thì đi đúng năm bước của Xe 0đ */
LUONG.tam.theo = {
  tien: LUONG.tam.buoc,
  com: [LUONG.bep.buoc[0], ...LUONG.tam.buoc.slice(1, 4), ['Nhận biên lai', 'Bếp nào nhận nấu bữa đó thì anh chị thấy ngay ở đây.']],
  xe: LUONG.xe.buoc,
};

/* phần còn hiệu lực, kèm số thứ tự gốc để hủy hoặc xác nhận đúng dòng */
const daNhan = (L) => L.map((p, so) => ({ ...p, so })).filter((p) => !p.huy);
/* bước đang làm của từng vai, đếm từ 0; bằng 5 là đã xong cả luồng */
const buocBenh = (c) => (c === hanh() && S.q < 4 ? 0 : !c.gui ? 1 : !c.ok ? 2 : c.dong ? 5 : c.den ? 4 : 3);
const xeToi = () => {
  const L = S.veh.filter((v) => v.toi && !v.huy);
  return L.find((v) => v.id === S.xeXem) || L[0];
};
/* xe nhà của nhà hảo tâm, xe đăng ký sau cùng xếp trước */
const xeNha = () => S.veh.filter((v) => v.nha && !v.huy).reverse();
const buocXe = (id) => {
  const v = ghepXe().xe.find((x) => x.id === id);
  return !v.ok ? (gtCon(hoSo(id)) ? 2 : 1) : !v.p.length ? 2 : S.toi[v.id] ? 5 : v.p.every((k) => S.picked[k.id] || S.tre[k.id]) ? 4 : 3;
};
/* đang nói tới cách góp nào: ở mục đã góp mà chưa góp cách đang chọn thì lấy cách đã góp */
const loaiGop = () => {
  const co = { tien: daNhan(S.pl).some((p) => !p.com), com: gopCom().length, xe: xeNha().length };
  return S.ttab === 'thieu' || co[S.tloai] ? S.tloai : Object.keys(co).find((k) => co[k]) || S.tloai;
};
const BUOC = {
  benh: () => buocBenh(hanh()),
  tam: () => {
    const k = loaiGop();
    if (S.ttab === 'thieu') return 0;
    if (k === 'xe') return xeNha().length ? buocXe(xeNha()[0].id) : 0;
    const p = daNhan(S.pl).filter((x) => !!x.com === (k === 'com')).pop();
    return !p ? 0 : p.ok ? 5 : p.ck ? 3 : canXmTam() ? 1 : 2;
  },
  bep: () => (S.btab === 'thieu' ? 0 : S.btab === 'phat' ? (S.xongBua ? 5 : 3) : S.moves.some((m) => m.st === 'cho' && CA[m.i][0] === 0) ? 1 : daNhan(S.gc).some((x) => !x.ok) ? 2 : 3),
  xe: () => (S.xtab === 'thieu' ? 0 : buocXe(xeToi().id)),
};
const thanhBuoc = (k) => {
  const n = BUOC[k](),
    B = k === 'tam' ? LUONG.tam.theo[loaiGop()] : LUONG[k].buoc;
  return `<div class="thanh-buoc" aria-label="Năm bước của ${thuong(LUONG[k].ten)}"><p class="dang-o">${n > 4 ? 'Đã xong cả 5 bước' : `Bước ${n + 1} trên 5<i>: ${thuong(B[n][0])}</i>`}</p><ol>${B.map(([t, p], i) => `<li class="${i < n ? 'xong' : i === n ? 'nay' : ''}" ${i === n ? 'aria-current="step"' : ''}><b>${t}</b><span>${p}</span></li>`).join('')}</ol></div>`;
};

/* Khi các vai chạm nhau: [tình huống, ai với ai, cách xử lý, đã có trên web hay chưa] */
const CHAM = [
  ['Hai người cùng góp cho một ca', 'Nhà hảo tâm, nhà hảo tâm', 'Ai nhận trước thì phần đó được giữ. Người sau chỉ thấy phần còn thiếu.', 1],
  ['Nhận góp rồi đổi ý', 'Nhà hảo tâm, bếp, xe', 'Hủy được khi chưa ai xác nhận. Phần đó mở lại cho người khác.', 1],
  ['Có người góp tiền cơm mà chưa có bếp nấu', 'Nhà hảo tâm, bếp', 'Bữa đó lên đầu màn hình của bếp, ghi rõ đã có tiền cho bao nhiêu suất. Bếp nhận nấu thì người góp thấy ngay.', 1],
  ['Góp viện phí rồi lại có xe nhà', 'Nhà hảo tâm, người bệnh', 'Không xếp chở đúng người mình đã góp, để hai bên vẫn không biết nhau.', 1],
  ['Người bệnh không muốn kể hoàn cảnh nữa', 'Người bệnh, nhà hảo tâm', 'Tắt một nút là nhà hảo tâm không còn thấy. Phần đã góp, cơm, xe và quỹ bệnh viện giữ nguyên.', 1],
  ['Muốn nói chuyện với nhau', 'Người bệnh, nhà hảo tâm', 'Nhà hảo tâm chọn một câu nhắn soạn sẵn, không có ô chat. Việc khác thì qua nhân viên.', 1],
  ['Muốn gặp mặt', 'Người bệnh, nhà hảo tâm, nhân viên', 'Gia đình tích ô cho gặp thì tên, ảnh, số điện thoại mới hiện. Nhà hảo tâm nhờ phòng hẹn, nhân viên chọn giờ và ngồi cùng. Bỏ tích là giấu lại.', 1],
  ['Bếp không đổi ngày được', 'Nhân viên, bếp', 'Bữa đó hiện lại ở mục đang thiếu để bếp khác nhận.', 1],
  ['Khách chưa tới điểm đón', 'Xe, nhân viên, người bệnh', 'Bác tài bấm chưa tới, nhân viên gọi cho gia đình. Bác tài không phải tự tìm.', 1],
  ['Giấy tờ mờ hoặc nhầm', 'Người bệnh, nhân viên', 'Người bệnh quay lại bước 2. Nhà hảo tâm chưa thấy ca này.', 1],
  ['Người nhà chưa gửi được căn cước', 'Người bệnh, nhân viên', 'Cơm, xe và người trò chuyện vẫn duyệt ngay. Tiền quỹ chờ tới khi nhân viên xem giấy, qua ảnh hoặc trực tiếp ở viện.', 1],
  ['Một người góp khoản lớn', 'Nhà hảo tâm, nhân viên', 'Tổng góp từ 5 triệu thì xác minh người góp, rồi mới hiện nội dung chuyển khoản. Người bệnh vẫn không biết tên.', 1],
  ['Giấy an toàn thực phẩm hết hạn hoặc chưa rõ', 'Bếp, cán bộ an toàn thực phẩm', 'Cán bộ trả lại kèm lý do. Bếp không thuộc diện phải có giấy thì cán bộ tới xem bếp. Chưa duyệt thì bữa chưa vào lịch.', 1],
  ['Nhận góp mà 24 giờ chưa chuyển tiền', 'Nhà hảo tâm, nhân viên', 'Tự mở lại phần đó, báo cho người đã nhận.', 0],
  ['Người bệnh không tới viện', 'Tất cả', 'Không đóng ca. Nhân viên gọi trong ngày, chỗ xe và suất cơm chuyển cho người khác.', 0],
];
