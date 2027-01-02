/* Câu chuyện của An Tâm, 7 bước. Mỗi bước: màn hình, tên, lời kể, việc chạy, chỗ cuộn tới, giai đoạn, đang xem màn hình của ai. */

const doc = (c) => {
  c.gui = c.docs = 1;
  if (c.choAnh) c.flag = c.choAnh = ''; /* ảnh mới gửi lại, mô phỏng là đã đúng */
  log('SmartReader', `2 ảnh giấy tờ của ${c.id}`, '8 trường, 1 trường dưới 85%');
  if (c.flag) log('Kiểm tra trùng', c.id, 'Ảnh trùng hồ sơ cũ, khóa nút duyệt', 0);
};
/* chị Thu xưng em với anh chị, xưng con với người lớn hơn */
const tuXung = (goi) => (/^(anh|chị)$/.test(goi) ? 'em' : 'con');
const loiThu = (c) =>
  c.age < 18
    ? `Dạ ${c.nha || 'mẹ'} ${thuong(c.n)} ơi, ${tuXung(c.xung || 'chị')} là Thu ở phòng Công tác xã hội. ${hoa(c.xung || 'chị')} cứ đưa cháu vào viện đúng hẹn nha, mấy việc còn lại phòng lo cùng ${c.xung || 'chị'}.`
    : `Dạ ${thuong(c.n)} ơi, ${tuXung(c.goi)} là Thu ở phòng Công tác xã hội. ${hoa(c.goi)} cứ vào viện đúng hẹn nha, mấy việc còn lại phòng lo cùng ${c.goi}.`;
const chiQuy = (c) => {
  c.choTien = 0;
  c.fund = quyCho(c);
  S.quy -= c.fund;
  log('Ghép nguồn', c.id, `Đã xác minh, chi quỹ ${fm(c.fund)}`, 1);
};
/* chưa xác minh người nhận thì cơm, xe, người trò chuyện vẫn duyệt; chỉ tiền quỹ và lời mời nhà hảo tâm phải chờ */
const duyet = (c) => {
  c.choTien = c.want.tien && !daXM('benh:' + c.id) ? 1 : 0;
  c.fund = c.want.tien && !c.choTien ? quyCho(c) : 0;
  S.quy -= c.fund;
  c.ok = 1;
  c.note ||= loiThu(c);
  if (c === hanh()) S.chat.push({ w: 'thu', t: c.note });
  log(
    'Ghép nguồn',
    c.id,
    `Quỹ ${fm(c.fund)}, ${c.want.com ? suat(c) : 0} suất cơm, xe ${c.want.xe && c.di >= 1 ? 'có' : 'không'}`,
    1,
  );
};
const gop = (id, v) => {
  C(id).hold += v;
  S.pl.push({ id, v, ok: 0, t: gio(), ma: maMoi('GOP') });
};
const gopTienCom = (i, m, n) => S.pl.push({ com: { i, m, n, nau: 0 }, v: n * GIA_COM, ok: 0, t: gio(), ma: maMoi('GOP') });
const khop = (i) => {
  const p = S.pl[i];
  if (p.ok || p.huy) return;
  p.ok = 1;
  if (p.com) return log('Đối soát', 'Góp suất cơm', `Khớp ${fm(p.v)}, xuất biên lai`, 1);
  const c = C(p.id);
  c.hold -= p.v;
  c.got += p.v;
  log('Đối soát', p.id, `Khớp ${fm(p.v)}, xuất biên lai`, 1);
};
/* người bệnh đã vào viện: luồng của người bệnh kết thúc ở đây */
const dongCa = (c) => {
  if (c.dong) return;
  c.dong = gio();
  log('Đóng ca', c.id, 'Đã vào viện đúng hẹn', 1);
};
const guiAnh = (c) => {
  c.gui = 1;
  c.choAnh = c.choAnh && '';
  S.chat.push({ w: 'me', t: 'Đã gửi 2 ảnh: bảng kê viện phí, giấy hộ cận nghèo', h: '<small>Ảnh mẫu</small>' }, { w: 'bot', t: 'Dạ con nhận được rồi. Phòng xem giấy tờ xong, chị Thu sẽ gọi cho bà ' + henGoi() + '.' });
  log('Người bệnh', c.id, 'Gửi 2 ảnh giấy tờ', 1);
};
const G = [
  [
    'nguoi-benh',
    'Hỏi thăm gia đình An Tâm',
    'An Tâm 10 tuổi, ung thư cơ, sắp vào hóa trị đợt 3. Mẹ nằm một chỗ, bà ngoại không còn thấy đường. Bốn câu hỏi ngắn, và bà nói ra điều chưa dám nói với bác sĩ.',
    () => {
      S.ptab = 'hoi';
      if (S.q < 4) log('SmartVoice', 'Hỏi thăm gia đình An Tâm', 'Câu chuyện mẫu, dùng lời soạn sẵn');
      while (S.q < 4) S.q === 2 ? keLong(LOI_MAU[2]) : ans([2, 2, 0, 1][S.q]);
    },
    '',
    'Người bệnh, bước 1',
    'Điện thoại của bà ngoại',
  ],
  [
    'ca',
    'Đọc giấy tờ',
    'Gia đình gửi ảnh hai giấy tờ. Máy đọc, có một chỗ mờ nên nhờ nhân viên xem lại bản gốc. An Tâm giờ đứng đầu danh sách cần gọi.',
    () => {
      S.sel = 'KN-0142';
      if (!hanh().gui) guiAnh(hanh());
      if (!hanh().docs) doc(hanh());
    },
    '#ct .doc',
    'Nhân viên CTXH, bước 2',
    'Máy của nhân viên',
  ],
  [
    'ca',
    'Duyệt gói hỗ trợ',
    'Chị Thu gọi cho bà, xác minh căn cước của bà, rồi duyệt một lần cả bốn phần. Xem lại bảo hiểm trước, còn thiếu mới dùng tới quỹ.',
    () => {
      const c = hanh();
      S.sel = c.id;
      if (!c.docs) doc(c);
      c.chk = 1;
      if (c.long && !c.long.xn) Object.assign(c.long, { chon: mucLong(c.dis), xn: gio() }); /* chị Thu gọi rồi, thấy đúng mức máy xếp */
      if (goiDang(c.id)) goiDang(c.id).xong = gio();
      if (!c.benOn) {
        c.benOn = 1;
        log('Mạng tri thức', c.giay, 'Quyền lợi chưa dùng, ước tính ' + fm(c.ben), 1);
      }
      /* bà ngoại gửi căn cước, chị Thu xem rồi mới chi quỹ; câu chuyện dùng giấy tờ mẫu */
      const h = hoSo('benh:' + c.id);
      if (!h.ok) {
        log('eKYC', 'Căn cước của bà ngoại An Tâm', 'Giấy tờ mẫu, không gọi VNPT');
        Object.assign(h, { gt: { luc: gio(), mau: 1 } });
        xmXong(h);
      }
      if (!c.ok) duyet(c);
    },
    '.pks',
    'Nhân viên CTXH, bước 3',
    'Máy của nhân viên',
  ],
  [
    'bep',
    'Xếp lại lịch bếp',
    'Vẫn từng đó suất cơm, chỉ nhờ các bếp đổi ngày nấu. Số suất thiếu trong tuần giảm hẳn.',
    () => {
      if (!S.moves.length) {
        S.moves = danLich();
        log('Dàn lịch bếp', '23 ca nấu, 14 bữa', `${S.moves.length} lần nhờ đổi ngày`, 1);
      }
    },
    '.wk',
    'Nhân viên CTXH, bước 4',
    'Máy của nhân viên',
  ],
  [
    'xe',
    'Xếp chuyến xe',
    'Một xe đón các gia đình dọc quốc lộ 14, từ Bù Đăng lên viện, vào hôm trước ngày hẹn. Tuyến nào còn thiếu xe thì thấy ngay.',
    () => {
      S.ghep = 1;
      log(
        'Ghép chuyến',
        khach().length + ' gia đình',
        ghepXe().xe.reduce((s, v) => s + v.s, 0) + ' người có chỗ',
        1,
      );
    },
    '.trip',
    'Nhân viên CTXH, bước 4',
    'Máy của nhân viên',
  ],
  [
    'nha-hao-tam',
    'Nhà hảo tâm góp phần còn thiếu',
    'Một nhà hảo tâm nhận góp đủ phần còn lại. Bà chưa cho gặp thì bên này không có tên hay ảnh của An Tâm, chỉ có số tiền còn thiếu.',
    () => {
      const c = hanh(),
        l = left(c) - c.hold;
      if (c.ok && l > 0) gop(c.id, l);
      S.ttab = 'toi';
      S.tloai = 'tien';
      S.pl.forEach((p) => (p.ck = 1));
    },
    '',
    'Nhà hảo tâm, bước 2',
    'Điện thoại của nhà hảo tâm',
  ],
  [
    'vien-phi',
    'Ra biên lai, đóng ca',
    'Bệnh viện nhận tiền, nhà hảo tâm có biên lai. Tới ngày hẹn, An Tâm vào viện, nhân viên đóng ca. Xem tiếp Báo cáo để biết điểm ưu tiên đã giảm bao nhiêu.',
    () => {
      const c = hanh();
      S.pl.forEach((_, i) => khop(i));
      if (c.ok) c.den ||= gio();
      if (c.ok) dongCa(c);
    },
    '',
    'Nhân viên CTXH, bước 5',
    'Máy của nhân viên',
  ],
];
const guide = () => {
  const e = $('#guide'),
    g = G[S.step],
    xong = S.step + (S.ran ? 1 : 0);
  if (!S.ke || !khu) return (e.innerHTML = '');
  /* đang xem phần Về dự án thì chỉ để một lối quay lại */
  if (khu === 'duan')
    return (e.innerHTML = `<div class="g"><b>Câu chuyện của An Tâm, bước ${S.step + 1} trên ${G.length}</b><a class="b p" href="#${g[0]}">Quay lại câu chuyện</a></div>`);
  e.innerHTML = S.open
    ? `<div class="g">${canhVe(7, (i) => (i < xong ? 'hoa' : i === xong ? 'nu' : 'mam'), `Đã xong ${xong} trên 7 bước`)}<div><span class="nhan"><i>${g[5]}</i><span>Đang xem ${thuong(g[6])}</span><em>Bước ${S.step + 1} trên ${G.length}</em></span><b>${g[1]}</b><small>Bước ${S.step + 1} trên ${G.length}</small><p>${g[2]} <a href="#nhat-ky">Máy làm gì ở bước này?</a></p>${API_BUOC[S.step] ? `<p class="g-api">${API_BUOC[S.step]}</p>` : ''}</div><div class="row">${S.step ? '<button class="b" data-a="prev">Quay lại</button>' : ''}${S.ran ? (S.step < G.length - 1 ? '<button class="b p" data-a="next">Bước tiếp theo</button>' : '<a class="b p" href="#bao-cao">Xem báo cáo</a>') : '<button class="b p" data-a="run">Xem bước này</button>'}<button class="b" data-a="hide">Ẩn</button></div></div>`
    : '<div class="g"><b>Câu chuyện của An Tâm</b><button class="b" data-a="hide">Mở</button><button class="b" data-a="thoat">Thoát</button></div>';
};
