/* Năm vai, mỗi vai một luồng 5 bước. Định nghĩa một chỗ; trang đầu, thanh bước và trang Về dự án cùng lấy từ đây.
   Hai bên: người bệnh là bên cần giúp; nhà hảo tâm, bếp, xe là bên đến giúp. Phòng Công tác xã hội dùng chính, nối hai bên.
   Mỗi việc chỉ thuộc một vai: tiền là nhà hảo tâm, cơm là bếp, đưa đón là xe, quyết định là nhân viên. */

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
      ['Gửi ảnh giấy tờ', 'Bảng kê viện phí, và giấy hộ nghèo hoặc cận nghèo nếu có.'],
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
    gioi: 'Góp tiền viện phí đúng người đang thiếu, có biên lai.',
    mo: 'Muốn góp tiền viện phí',
    dong: 'Có biên lai của bệnh viện',
    khong: 'Tên, ảnh, quê quán, ngày vào viện của người bệnh',
    buoc: [
      ['Xem ai đang thiếu', 'Chỉ có độ tuổi, vùng, bệnh và số tiền. Không có tên hay ảnh.'],
      ['Nhận phần góp', 'Phần đã nhận được giữ lại, người khác không góp trùng.'],
      ['Chuyển tiền', 'Vào thẳng tài khoản bệnh viện, ghi mã góp ở nội dung.'],
      ['Chờ bệnh viện xác nhận', 'Kế toán khớp mã góp với số tiền nhận được.'],
      ['Nhận biên lai', 'Muốn thì nhắn người bệnh một câu, giấu tên cả hai bên.'],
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
      ['Chờ phòng xác nhận', 'Phòng xem giấy an toàn thực phẩm rồi đưa vào lịch.'],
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
      ['Đăng ký xe', 'Nhận một tuyến, ghi loại xe.'],
      ['Chờ phòng xác nhận', 'Phòng xem giấy tờ xe, rồi xếp khách vào xe.'],
      ['Đón khách', 'Tới từng điểm đón, ai lên xe thì chạm để đánh dấu.'],
      ['Tới viện, báo xong', 'Phòng Công tác xã hội biết khách đã tới nơi.'],
    ],
  },
};

/* phần còn hiệu lực, kèm số thứ tự gốc để hủy hoặc xác nhận đúng dòng */
const daNhan = (L) => L.map((p, so) => ({ ...p, so })).filter((p) => !p.huy);
/* bước đang làm của từng vai, đếm từ 0; bằng 5 là đã xong cả luồng */
const buocBenh = (c) => (c === hanh() && S.q < 4 ? 0 : !c.gui ? 1 : !c.ok ? 2 : c.dong ? 5 : c.den ? 4 : 3);
const xeToi = () => {
  const L = S.veh.filter((v) => v.toi && !v.huy);
  return L.find((v) => v.id === S.xeXem) || L[0];
};
const BUOC = {
  benh: () => buocBenh(hanh()),
  tam: () => {
    const p = daNhan(S.pl).pop();
    return S.ttab === 'thieu' || !p ? 0 : p.ok ? 5 : p.ck ? 3 : 2;
  },
  bep: () => (S.btab === 'thieu' ? 0 : S.btab === 'phat' ? (S.xongBua ? 5 : 3) : S.moves.some((m) => m.st === 'cho' && CA[m.i][0] === 0) ? 1 : daNhan(S.gc).some((x) => !x.ok) ? 2 : 3),
  xe: () => {
    if (S.xtab === 'thieu') return 0;
    const v = ghepXe().xe.find((x) => x.id === xeToi().id);
    return !v.ok || !v.p.length ? 2 : S.toi[v.id] ? 5 : v.p.every((k) => S.picked[k.id] || S.tre[k.id]) ? 4 : 3;
  },
};
const thanhBuoc = (k) => {
  const n = BUOC[k]();
  return `<div class="thanh-buoc" aria-label="Năm bước của ${thuong(LUONG[k].ten)}"><p class="dang-o">${n > 4 ? 'Đã xong cả 5 bước' : `Bước ${n + 1} trên 5<i>: ${thuong(LUONG[k].buoc[n][0])}</i>`}</p><ol>${LUONG[k].buoc.map(([t, p], i) => `<li class="${i < n ? 'xong' : i === n ? 'nay' : ''}" ${i === n ? 'aria-current="step"' : ''}><b>${t}</b><span>${p}</span></li>`).join('')}</ol></div>`;
};

/* Khi các vai chạm nhau: [tình huống, ai với ai, cách xử lý, đã có trên web hay chưa] */
const CHAM = [
  ['Hai người cùng góp cho một ca', 'Nhà hảo tâm, nhà hảo tâm', 'Ai nhận trước thì phần đó được giữ. Người sau chỉ thấy phần còn thiếu.', 1],
  ['Nhận góp rồi đổi ý', 'Nhà hảo tâm, bếp, xe', 'Hủy được khi chưa ai xác nhận. Phần đó mở lại cho người khác.', 1],
  ['Người bệnh không muốn kể hoàn cảnh nữa', 'Người bệnh, nhà hảo tâm', 'Tắt một nút là nhà hảo tâm không còn thấy. Phần đã góp, cơm, xe và quỹ bệnh viện giữ nguyên.', 1],
  ['Muốn nói chuyện với nhau', 'Người bệnh, nhà hảo tâm', 'Không có số điện thoại hay ô chat. Nhà hảo tâm chọn một câu nhắn soạn sẵn. Việc khác thì qua nhân viên.', 1],
  ['Bếp không đổi ngày được', 'Nhân viên, bếp', 'Bữa đó hiện lại ở mục đang thiếu để bếp khác nhận.', 1],
  ['Khách chưa tới điểm đón', 'Xe, nhân viên, người bệnh', 'Bác tài bấm chưa tới, nhân viên gọi cho gia đình. Bác tài không phải tự tìm.', 1],
  ['Giấy tờ mờ hoặc nhầm', 'Người bệnh, nhân viên', 'Người bệnh quay lại bước 2. Nhà hảo tâm chưa thấy ca này.', 1],
  ['Nhận góp mà 24 giờ chưa chuyển tiền', 'Nhà hảo tâm, nhân viên', 'Tự mở lại phần đó, báo cho người đã nhận.', 0],
  ['Người bệnh không tới viện', 'Tất cả', 'Không đóng ca. Nhân viên gọi trong ngày, chỗ xe và suất cơm chuyển cho người khác.', 0],
];
