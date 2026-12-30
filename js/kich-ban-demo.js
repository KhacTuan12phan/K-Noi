/* Kịch bản demo 7 bước. */

const doc = (c) => {
  c.docs = 1;
  if (c.choAnh) c.flag = c.choAnh = ''; /* ảnh mới gửi lại, mô phỏng là đã đúng */
  log('SmartReader', `2 ảnh giấy tờ của ${c.id}`, '8 trường, 1 trường dưới 85%');
  if (c.flag) log('Kiểm tra trùng', c.id, 'Ảnh trùng hồ sơ cũ, khóa nút duyệt', 0);
};
const loiThu = (c) =>
  c.age < 18
    ? `${hoa(c.nha || 'mẹ')} ${thuong(c.n)} ơi, Thu ở phòng Công tác xã hội đây. ${hoa(c.xung || 'chị')} cứ đưa cháu vào viện đúng hẹn nhé, phần còn lại phòng cùng lo.`
    : `${c.n} ơi, Thu ở phòng Công tác xã hội đây. ${hoa(c.goi)} cứ vào viện đúng hẹn nhé, phần còn lại phòng cùng lo.`;
const duyet = (c) => {
  c.fund = c.want.tien ? quyCho(c) : 0;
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
const khop = (i) => {
  const p = S.pl[i];
  if (p.ok) return;
  p.ok = 1;
  const c = C(p.id);
  c.hold -= p.v;
  c.got += p.v;
  log('Đối soát', p.id, `Khớp ${fm(p.v)}, xuất biên lai`, 1);
};
const G = [
  [
    'nguoi-benh',
    'Hỏi thăm gia đình cháu An Tâm',
    'Cháu An Tâm 10 tuổi, ung thư cơ, đang ở đợt hóa trị 3 trên 6. Mẹ nằm một chỗ, bà ngoại không còn thấy đường. Bốn câu hỏi ngắn cho thấy điều bà chưa dám nói với bác sĩ.',
    () => {
      S.ptab = 'hoi';
      while (S.q < 4) ans([2, 2, 8, 1][S.q]);
    },
  ],
  [
    'ca',
    'Đọc giấy tờ',
    'Cháu An Tâm lên đầu danh sách cần gọi. AI đọc hai giấy tờ và chỉ đúng một chỗ cần người nhìn lại.',
    () => {
      S.sel = 'KN-0142';
      if (!hanh().docs) doc(hanh());
    },
    '#ct .doc',
  ],
  [
    'ca',
    'Duyệt gói bốn phần',
    'Rà BHYT trước, rồi mới dùng quỹ. Cơm và xe vào chung một lần duyệt.',
    () => {
      const c = hanh();
      S.sel = c.id;
      if (!c.docs) doc(c);
      c.chk = 1;
      if (!c.benOn) {
        c.benOn = 1;
        log('Mạng tri thức', c.giay, 'Quyền lợi chưa dùng, ước tính ' + fm(c.ben), 1);
      }
      if (!c.ok) duyet(c);
    },
    '#ct',
  ],
  [
    'bep',
    'Dàn lịch bếp 0đ',
    'Cùng số suất, chỉ đổi ngày nấu, số bữa thiếu giảm hẳn.',
    () => {
      if (!S.moves.length) {
        S.moves = danLich();
        log('Dàn lịch bếp', '23 ca nấu, 14 bữa', `${S.moves.length} đề nghị đổi ca`, 1);
      }
    },
    '.wk',
  ],
  [
    'xe',
    'Ghép chuyến xe 0đ',
    'Một xe gom người từ Bù Đăng lên viện đúng lịch điều trị. Tuyến nào thiếu xe thì hiện ngay.',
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
  ],
  [
    'nha-hao-tam',
    'Nhà hảo tâm góp phần còn thiếu',
    'Không ảnh, không tên, không lượt chia sẻ. Chỉ có con số còn thiếu đã được xác minh.',
    () => {
      S.dtab = 'tien';
      const c = hanh(),
        l = left(c) - c.hold;
      if (c.ok && l > 0) gop(c.id, l);
    },
    '.give',
  ],
  [
    'vien-phi',
    'Đối soát và khép vòng',
    'Bệnh viện nhận tiền thì biên lai mới sinh ra. Mở Báo cáo để xem nguy cơ trước và sau.',
    () => S.pl.forEach((_, i) => khop(i)),
    '.stack',
  ],
];
const guide = () => {
  const g = G[S.step],
    xong = S.step + (S.ran ? 1 : 0);
  $('#guide').innerHTML = S.open
    ? `<div class="g">${canhVe(7, (i) => (i < xong ? 'hoa' : i === xong ? 'nu' : 'mam'), `Đã xong ${xong} trên 7 bước`)}<div><b>${g[1]}</b><small>Bước ${S.step + 1} trên ${G.length}</small><p>${g[2]}</p></div><div class="row">${S.step ? '<button class="b" data-a="prev">Lùi</button>' : ''}${S.ran ? (S.step < G.length - 1 ? '<button class="b p" data-a="next">Bước tiếp theo</button>' : '<a class="b p" href="#bao-cao">Xem báo cáo</a>') : '<button class="b p" data-a="run">Chạy bước này</button>'}<button class="b" data-a="hide">Ẩn</button></div></div>`
    : '<div class="g"><b>Câu chuyện của cháu An Tâm</b><button class="b" data-a="hide">Mở</button></div>';
};
