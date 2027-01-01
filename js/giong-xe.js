/* Xe chạy tới đâu, máy tự đọc tới đó: bác tài đang cầm lái thì không bấm loa và không nhìn điện thoại.
   Dùng chung cho bản đồ của nhân viên (js/lich-xe.js) và màn hình của bác tài, người có xe nhà (js/man-hinh-doi-tac.js).

   Mỗi mốc đọc một lần: xe rời điểm đón thì đọc điểm kế tiếp, còn bao xa, mấy giờ tới; xe tới nơi thì đọc tên khách.
   Đang đọc thì xe chờ: giờ trong câu đọc luôn khớp với đồng hồ trên màn hình.
   Bản chạy thử lấy vị trí từ mô phỏng. Khi triển khai, vị trí lấy từ điện thoại của bác tài, các mốc giữ nguyên. */
const GIONG_XE = (() => {
  const CHO_TOI_DA = 7000; /* lấy giọng lâu hơn chừng này thì cho xe chạy tiếp, không bắt xe đứng đợi mạng */
  let xe = '' /* mã xe đang được đọc, mỗi lúc chỉ một xe */,
    moc = '',
    chu = '',
    luot = 0,
    dang = 0,
    luc = 0,
    cam = 0;
  const giong = () => ({ region: S.vung || 'nam', slow: true });
  const im = () => cam || NN.tieng() === 'en'; /* giọng VNPT chỉ đọc tiếng Việt */
  /* mốc hiện tại của xe */
  const mocCua = (v) => {
    const q = S.viTri[v.id] || 0,
      d = dich(v),
      n = tramXe(v).length;
    return q >= d ? (d === n ? 'vien' : 'toi:' + d) : d === n ? 'het' : 'ke:' + d;
  };
  const loi = (v, m) => {
    const t = tramXe(v),
      [k, i] = m.split(':'),
      s = t[+i];
    if (!s) return loiDon(k, { sot: v.p.some((k) => S.tre[k.id]) });
    const q = S.viTri[v.id] || 0,
      a = Math.min(Math.floor(q), t.length - 1),
      km = Math.round(t[a].km - (t[a].km - (t[a + 1]?.km || 0)) * (q - a) - s.km);
    return loiDon(k, {
      noi: s.t,
      gio: pickup(s.km),
      km: q || S.chay[v.id] ? km : 0,
      khach: s.p.filter((k) => !S.picked[k.id] && !S.tre[k.id]).map((k) => ({ ten: thuong(k.n), cho: k.pp, nga: k.nga })),
    });
  };
  const ve = () => document.querySelectorAll('[data-loi-xe]').forEach((e) => (e.innerHTML = e.dataset.loiXe === xe && chu ? LOA + `<span>${E(chu)}</span>` : ''));
  /* gọi mỗi khung hình khi xe đang chạy: sang mốc mới thì đọc */
  const theo = (v) => {
    if (v.id !== xe) return;
    const m = mocCua(v);
    if (m === moc) return;
    moc = m;
    if (im()) return;
    const l = ++luot;
    chu = loi(v, m);
    dang = 1;
    luc = performance.now();
    ve();
    GIONG_BOT.doc('chay-' + v.id, chu, '', { giong: giong(), bao: (may, o, that) => log(may, 'Tự đọc cho bác tài khi xe chạy', o, that) }).then(() => {
      if (l === luot) dang = 0;
    });
  };
  /* còn bao nhiêu giây nữa thì đọc xong; 0 là xe chạy bình thường */
  const con = (id) => {
    if (id !== xe || !dang) return 0;
    const x = GIONG_BOT.con();
    return x ?? (performance.now() - luc > CHO_TOI_DA ? 0 : chu.length / 12);
  };
  const tat = () => {
    if (GIONG_BOT.dangDoc().startsWith('chay-')) GIONG_BOT.dung();
    luot++;
    dang = 0;
    xe = moc = chu = '';
    ve();
  };
  return {
    theo,
    con,
    tat,
    /* gọi ngay trong lần bấm cho xe chạy, để trình duyệt cho phép phát tiếng */
    bat(id) {
      tat();
      xe = id;
      if (!im()) GIONG_BOT.mo();
    },
    /* lời của lúc này, cho nút Nghe lại */
    nay: (v) => loi(v, !S.viTri[v.id] && !S.chay[v.id] ? mocCua(v).replace('toi', 'ke') : mocCua(v)),
    giong,
    chu: (id) => (id === xe && chu ? LOA + `<span>${E(chu)}</span>` : ''),
    tatTieng() {
      cam = cam ? 0 : 1;
      if (!cam) return;
      if (GIONG_BOT.dangDoc().startsWith('chay-')) GIONG_BOT.dung();
      chu = '';
      ve();
    },
    dangCam: () => cam,
  };
})();
/* chỗ hiện câu máy đang đọc, để người không nghe được vẫn theo dõi được */
const oLoiXe = (id) => (NN.tieng() === 'en' ? '' : `<p class="loi-xe" data-loi-xe="${id}">${GIONG_XE.chu(id)}</p>`);
