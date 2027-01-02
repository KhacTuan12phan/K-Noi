/* Vẽ màn hình, xử lý thao tác và khởi động. */

let now = '';

/* Giữ thao tác trong thẻ trình duyệt đang mở: tải lại trang vẫn còn, đóng thẻ là mất, không gửi đi đâu.
   Không giữ phần đang điền ở trang đăng nhập (số điện thoại, mã). Sang ngày mới hoặc khi cấu trúc dữ liệu đổi thì bắt đầu lại. */
const KHO = 'knoi-phien';
const BAN_DU_LIEU = 3; /* đổi hình dạng dữ liệu ở bên trong (phần góp, chuyến xe, lịch bếp) thì tăng số này lên */
const dauKho = () => {
  const d = init();
  return [BAN_DU_LIEU, T0.toDateString(), Object.keys(d), Object.keys(d.cases[0]), d.cases.map((c) => c.id)].join('|');
};
/* dữ liệu mang từ lần mở trước phải có đủ phần mà bản này cần, thiếu một phần là bỏ */
const duPhan = (s) => {
  const d = init();
  return !!s?.cases?.length && Object.keys(d).every((k) => k === 'dn' || k in s) && Object.keys(d.cases[0]).every((k) => k in s.cases[0]);
};
const DAU = dauKho();
const luuPhien = () => {
  try {
    sessionStorage.setItem(KHO, JSON.stringify({ dau: DAU, s: { ...S, dn: undefined, chay: {} } }));
  } catch {
    /* trình duyệt chặn bộ nhớ thì web vẫn chạy, chỉ là tải lại sẽ mất */
  }
};
const moPhien = () => {
  try {
    const k = JSON.parse(sessionStorage.getItem(KHO));
    return k?.dau === DAU && duPhan(k.s) ? { ...k.s, dn: dnMoi() } : null;
  } catch {
    return null;
  }
};
const nho = matchMedia('(max-width: 760px)');
let cuon = '', /* chỗ cần cuộn tới sau khi chạy một bước demo trên điện thoại */
  soTin = -1;
const NGANG = ['.list', '.chon-nguoi', '.mang-cuon'];
const dongMenu = () => {
  document.body.classList.remove('mo-menu');
  $('#nut-menu')?.setAttribute('aria-expanded', 'false');
};
/* Khu của vai nào thì đăng nhập vai đó mới vào được; câu chuyện của An Tâm đi qua nhiều vai nên không chặn.
   Đây chỉ là chặn trên giao diện, dữ liệu mẫu vẫn nằm trong trang. Dữ liệu thật phải kiểm tra quyền ở máy chủ. */
const duocVao = (x) => !VAO[x] || !!S.ke || S.tk?.vai === x;
/* Một màn hình vẽ hỏng thì mở lại từ dữ liệu mẫu ban đầu, vẫn giữ người đang đăng nhập, để không ai bấm mà trang đứng im. */
const veManHinh = (k) => {
  try {
    return V[k]();
  } catch (loi) {
    reportError(loi);
    S = Object.assign(init(), { tk: S.tk, vaiVao: VAO[S.vaiVao] ? S.vaiVao : 'tam', ke: S.ke });
    raQuyen();
    say('Trang vừa được làm mới, bạn thao tác lại giúp nha');
    return V[k]();
  }
};
let veSau = ''; /* màn hình định mở trước khi bị đưa về trang đăng nhập */
const draw = () => {
  if (NC.bat && !(location.hash === '#nguoi-benh' && S.ptab === 'hoi' && duocVao('benh'))) ncDung(); /* rời màn hình thì tắt micro */
  const h = DIA_CHI_CU[location.hash.slice(1)] || location.hash.slice(1),
    vao = h.startsWith('vao-') && VAO[h.slice(4)] ? h.slice(4) : '';
  if (vao && vao !== S.vaiVao) {
    S.vaiVao = vao;
    S.dn = dnMoi();
    catTin();
  }
  if (vao && S.tk?.vai === vao) return (location.hash = LUONG[vao].o);
  const k = vao ? 'dang-nhap' : V[h] ? h : 'trang-chu',
    a = document.activeElement?.id,
    y = $('#scr')?.scrollTop,
    same = k === now;
  const x = khuCua(k);
  if (!duocVao(x) && k !== 'mang') {
    veSau = k;
    history.replaceState(null, '', '#vao-' + x);
    say('Bạn đăng nhập đúng vai để vào khu này');
    return draw();
  }
  if (k !== 'dang-nhap') veSau = '';
  khu = duocVao(x) ? x : 'duan'; /* mạng tri thức thuộc cả hai khu, chưa đăng nhập thì xem ở phần Về dự án */
  const ngang = NGANG.map((x) => $(x)?.scrollLeft);
  docXem(k);
  $('#main').innerHTML = veManHinh(k);
  NGANG.forEach((x, i) => {
    const e = $(x);
    if (!e) return;
    if (same && ngang[i] != null) e.scrollLeft = ngang[i];
    else e.scrollLeft = (e.querySelector('[aria-pressed=true]:not(.ket)')?.offsetLeft || 16) - 16;
  });
  if (!same) dongMenu();
  now = k;
  veKhung(k);
  donGiayTo();
  tsDon();
  if (k === 'tin-nhan' && $('#nt-dong')) $('#nt-dong').scrollTop = 1e6;
  guide();
  moBanDo();
  hoiNoiApi();
  if (k !== 'dang-nhap') catTin();
  else {
    /* tải sẵn để cửa sổ đăng nhập mở ngay khi bấm, không bị trình duyệt chặn */
    if (that('google')) moGoogle().catch(() => {});
    if (that('sdt')) moFirebase().catch(() => {});
  }
  if (!same) scrollTo(0, 0);
  if (h === 'vai') $('#vai').scrollIntoView();
  if (a) document.getElementById(a)?.focus({ preventScroll: true });
  if (nho.matches) {
    const tin = k === 'nguoi-benh' && S.ptab === 'hoi' && S.chat.length,
      mo = tin && $('.ke') && [...document.querySelectorAll('#scr > .bot')].pop() /* câu hỏi mở dài: cho thấy câu hỏi trước */,
      e = tin && soTin >= 0 && S.chat.length > soTin ? mo || $('#scr > :last-child') : cuon && $(cuon);
    if (e) e.scrollIntoView({ block: tin && !mo ? 'end' : 'start' });
  } else if (cuon && $(cuon)) {
    /* máy tính: kết quả của bước nằm khuất bên dưới thì cuộn tới cho thấy */
    const t = $(cuon).getBoundingClientRect().top;
    if (t > innerHeight * 0.5) scrollBy(0, t - 110);
  }
  soTin = S.chat.length;
  cuon = '';
  const s = $('#scr');
  if (s && k === 'nguoi-benh' && S.ptab === 'hoi' && S.chat.length) {
    /* hỏi thăm xong thì dừng ở câu trả lời cuối để đọc được lời đáp; đang báo khẩn thì luôn cho thấy số gọi */
    const me = $('.ke') ? [...s.querySelectorAll('.bot')].pop() : S.q > 3 && !goiDang(hanh().id)?.khan && [...s.querySelectorAll('.me')].pop();
    s.scrollTop = me ? me.offsetTop - s.offsetTop - 12 : s.scrollHeight;
  } else if (s) s.scrollTop = same ? y || 0 : 0;
  luuPhien();
};
let tm;
const say = (t) => {
  const e = $('#toast');
  e.textContent = t;
  e.classList.add('on');
  clearTimeout(tm);
  tm = setTimeout(() => e.classList.remove('on'), 2800);
};
const go = (v) => {
  if (location.hash === '#' + v) draw();
  else location.hash = v;
};
const datHan = (c, t) => {
  if (c.hl !== t) c.boHan = 0;
  c.hl = t;
  raQuyen();
  if (!c.ben) c.benOn = 0;
};
const A = {
  ...A_GIAY_TO,
  ...A_ATP,
  ...A_DOC_GIAY,
  ...A_TAM_SU,
  ...A_NOI,
  ...A_NGUOI_THAT,
  ...A_GAP,
  reset() {
    S = Object.assign(init(), { tk: S.tk });
    raQuyen();
    say('Đã trở về dữ liệu ban đầu');
    go('ca');
  },
  /* đăng nhập */
  google() {
    return quaGoogle();
  },
  vaothu() {
    vaoVoi(VAO[S.vaiVao].mau, 'Xem thử');
  },
  dnlui() {
    S.dn.ma = 0;
    delete S.dn.o.ma;
    catTin();
  },
  dnmoi(d) {
    S.dn.moi = +d.v;
  },
  nhanma() {
    const o = O_NHAP[VAO[S.vaiVao].o];
    if (!o.dung((S.dn.o[VAO[S.vaiVao].o] || '').trim())) return say(o.sai);
    if (VAO[S.vaiVao].o === 'sdt' && that('sdt')) return guiSms();
    guiMau();
  },
  guilai() {
    delete S.dn.o.ma;
    if (VAO[S.vaiVao].o === 'sdt' && that('sdt')) return guiSms();
    catTin();
    guiMau();
  },
  dienma() {
    S.dn.o.ma = S.dn.maThu;
    catTin();
  },
  xacma() {
    const ma = (S.dn.o.ma || '').trim();
    if (!/^\d{6}$/.test(ma)) return say('Mã gồm 6 số');
    if (VAO[S.vaiVao].o === 'sdt' && that('sdt')) return kiemSms();
    if (ma !== S.dn.maThu) return say('Mã chưa đúng, bạn xem lại tin mẫu');
    vaoVoi(VAO[S.vaiVao].mau, 'Mã 6 số, tên mẫu');
  },
  dangky() {
    const v = VAO[S.vaiVao],
      o = O_NHAP[v.o],
      thieu = DK[S.vaiVao].o.find(([x]) => !(S.dn.o[x] || '').trim());
    if (thieu) return say('Còn thiếu: ' + thuong(thieu[1]));
    if (!o.dung((S.dn.o[v.o] || '').trim())) return say(o.sai);
    S.dn.xong = 1;
  },
  thoattk() {
    const v = S.tk.vai;
    fb?.then(({ auth }) => auth.signOut()).catch(() => {});
    S.tk = null;
    S.dn = dnMoi();
    say('Đã đăng xuất');
    go('vao-' + v);
  },
  sel(d) {
    S.sel = d.v;
    S.nut = '';
    draw();
  },
  /* mở hồ sơ từ thẻ báo gọi: hồ sơ đang mở sẵn thì vẫn cuộn tới và nháy sáng, để người bấm thấy có đáp lại */
  xemhs(d) {
    A.sel(d);
    const e = $('#ct .hs');
    e.classList.add('vua-mo');
    e.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    const h = e.querySelector('h2');
    h.tabIndex = -1;
    h.focus({ preventScroll: true });
  },
  nut(d) {
    S.nut = d.v;
  },
  xet(d) {
    S.xet = d.v;
    S.nut = '';
  },
  ke() {
    S = Object.assign(init(), { tk: S.tk }); /* luôn kể lại từ đầu, không lẫn thao tác trước đó */
    raQuyen();
    S.ke = 1;
    go(G[0][0]);
  },
  gap() {
    /* đang hỏi thăm dở hay chưa cũng vậy: bấm là nhắn được với chị Thu ngay */
    HO_TRO.nguoi();
  },
  nhan(d) {
    S.loi[d.k] = d.v;
    say('Đã gửi lời nhắn cho người bệnh');
  },
  doc() {
    doc(cur());
    say(cur().flag ? 'Giấy tờ này cần kiểm tra lại' : 'Đã đọc xong, còn một chỗ cần xem lại');
  },
  chk() {
    const c = cur(),
      t = $('#hl')?.value.trim() ?? c.hl;
    if (!docNgay(t)) return say('Ngày không có thật. Ghi theo dạng ' + HL);
    datHan(c, t);
    c.chk = 1;
    say('Đã ghi là đối chiếu xong');
  },
  suahl() {
    cur().chk = cur().boHan = 0;
  },
  bohan() {
    const c = cur();
    c.boHan = 1;
    log('Nhân viên', c.id, 'Giấy hết hạn, xét gói không tính quyền lợi theo giấy', 1);
  },
  mokhoa() {
    const c = cur();
    if (c.lyDo.trim().length < 5) return say('Anh chị ghi lại đã kiểm tra thế nào rồi mới mở khóa');
    c.flag = '';
    c.moKhoa = gio();
    log('Nhân viên', c.id, 'Mở khóa: ' + c.lyDo.trim(), 1);
    say('Đã mở khóa, xét gói được rồi');
  },
  xinanh() {
    const c = cur();
    c.docs = c.chk = 0;
    const h = S.xm['giay:' + c.id];
    if (h) {
      gtXoa(h.gm);
      Object.assign(h, { gt: null, ok: '', xin: gio() });
    }
    if (c === hanh()) {
      c.gui = 0;
      S.chat.push({ w: 'bot', t: 'Dạ bà ơi, ảnh giấy tờ lần trước chưa dùng được. Bà nhờ An Tâm chụp gửi lại giúp con nha.' });
    }
    c.choAnh = gio();
    log('Nhân viên', c.id, 'Yêu cầu gia đình gửi lại ảnh', 1);
    say('Đã nhắn gia đình gửi lại ảnh');
  },
  /* chỉ để đưa tới phần giấy tờ, xem data-toi ở chỗ bắt cú bấm */
  toigiay() {},
  goixong(d) {
    goiDang(d.v).xong = gio();
    log('Nhân viên', d.v, 'Đã gọi lại cho gia đình', 1);
    say('Đã ghi lại cuộc gọi');
  },
  ben() {
    const c = cur();
    c.benOn = 1;
    log('Mạng tri thức', c.giay, 'Quyền lợi chưa dùng, ước tính ' + fm(c.ben), 1);
    say('Đã gửi bộ phận BHYT, tạm tính vào gói');
  },
  ok() {
    duyet(cur());
    say(cur().choTien ? 'Đã duyệt, tiền quỹ chờ xác minh người nhận' : 'Đã duyệt gói cho ' + thuong(cur().n));
  },
  dan() {
    G[3][3]();
    say('Đã gửi ' + S.moves.length + ' lời nhờ đổi ngày cho các bếp');
  },
  undoBep() {
    S.moves = [];
  },
  ghep() {
    G[4][3]();
  },
  unghep() {
    GIONG_XE.tat();
    S.ghep = 0;
    S.picked = {};
    S.tre = {};
    S.toi = {};
    S.viTri = {};
    S.chay = {};
  },
  len(d) {
    S.picked[d.v] = !S.picked[d.v];
    delete S.tre[d.v];
    if (!S.picked[d.v]) delete S.toi[d.k];
    if (!S.chay[d.k]) GIONG_XE.bat(d.k);
    if (!S.chay[d.k]) S.chay[d.k] = 2; /* đủ người thì xe tự đi tiếp tới điểm sau */
    veLich(d, 'len-' + d.v);
    chayXe();
  },
  tre(d) {
    S.tre[d.v] = 1;
    veLich(d, 'len-' + d.v);
    say('Đã báo chị Thu gọi cho gia đình');
  },
  chay(d) {
    if (S.toi[d.k]) {
      delete S.toi[d.k];
      S.viTri[d.k] = 0;
      xeTheo(d.k).p.forEach((k) => (delete S.picked[k.id], delete S.tre[k.id]));
      S.chay[d.k] = 0;
    }
    S.chay[d.k] = S.chay[d.k] === 1 ? 0 : 1;
    if (S.chay[d.k]) GIONG_XE.bat(d.k);
    else GIONG_XE.tat();
    if (S.chay[d.k] && BD[d.k]) {
      LUC[d.k] = { luc: performance.now() + 1100 };
      ngamXe(d.k, 1);
    }
    veLich(d, 'chay-' + d.k);
    chayXe();
  },
  ngam(d) {
    ngamXe(d.k, +d.v);
  },
  chaydon(d) {
    S.chay[d.k] = S.chay[d.k] ? 0 : 1;
    if (S.chay[d.k]) GIONG_XE.bat(d.k);
    else GIONG_XE.tat();
  },
  tiengxe() {
    GIONG_XE.tatTieng();
    document.querySelectorAll('[data-a=tiengxe]').forEach((b) => (b.textContent = GIONG_XE.dangCam() ? 'Bật tiếng' : 'Tắt tiếng'));
  },
  khop(d) {
    khop(+d.v);
    say('Đã khớp tiền và xuất biên lai');
  },
  ans(d) {
    ncBam();
    ans(+d.v);
  },
  /* câu hỏi mở về tinh thần: tin thoại mẫu, lời gõ, hoặc chưa muốn kể */
  kemau(d) {
    ncBam();
    keLong(LOI_MAU[d.v]);
  },
  guike() {
    const t = S.loiKe.trim();
    if (t) return ncBam(), keLong(t);
    say('Bà chưa gõ gì, hoặc bấm Bà chưa muốn kể');
    $('#loi-ke').focus();
  },
  kethoi() {
    ncBam();
    keLong('');
  },
  /* nhân viên gọi rồi, chọn lại mức nặng lòng cho đúng */
  long(d) {
    const c = cur(),
      m = +d.v;
    c.long = { ...(c.long || { m: mucLong(c.dis), can: [], thoi: 0, cap: 0, truoc: 1 }), chon: m, xn: gio() };
    if (mucLong(c.dis) !== m) c.dis = MUC_LONG[m].v;
    log('Xếp mức nặng lòng', c.id, `Nhân viên chọn mức ${thuong(MUC_LONG[m].t)}`, 1);
  },
  ask(d) {
    S.chat.push({ w: 'me', t: d.v }, { w: 'bot', t: ask[d.v]() });
    if (/người thật/.test(d.v)) xinGoi(hanh().id, 'Người nhà muốn gặp người thật');
    if (/Thuốc/.test(d.v)) xinGoi(hanh().id, 'Hỏi về thuốc, cần điều dưỡng khoa trả lời');
    log(
      'SmartBot',
      '“' + d.v + '”',
      /Thuốc|người thật/.test(d.v) ? 'Chuyển người thật' : 'Trả lời từ dữ liệu gói',
    );
  },
  tieng(d) {
    NN.chon(d.v);
  },
  docto() {
    if (S.q < 4) docCauHoi(S.q);
  },
  tab(d) {
    S[d.k] = d.v;
    const e = $('#scr');
    if (e) e.scrollTop = 0;
  },
  /* giấy mẫu: không có ảnh, không gọi VNPT */
  gui() {
    const h = S.xm['giay:' + hanh().id];
    if (h) {
      gtXoa(h.gm);
      Object.assign(h, { gt: null, ok: '', xin: '' });
    }
    hanh().docs = hanh().chk = 0;
    guiAnh(hanh());
    S.ptab = 'hoi';
    say('Đã gửi giấy tờ cho phòng Công tác xã hội');
  },
  den() {
    const c = hanh();
    c.den = gio();
    S.chat.push({ w: 'me', t: 'Hai bà cháu tới viện rồi' }, { w: 'bot', t: 'Dạ, con báo chị Thu rồi. Chúc An Tâm đợt này nhẹ nhàng nha.' });
    log('Người bệnh', c.id, 'Báo đã tới viện', 1);
    say('Đã báo cho phòng Công tác xã hội');
  },
  dongca() {
    dongCa(cur());
    say('Đã đóng ca');
  },
  gop(d) {
    gop(d.k, +d.v);
    S.ttab = 'toi';
    S.tloai = 'tien';
    say('Đã giữ phần này cho anh chị');
  },
  gopsuat(d) {
    const [i, m] = d.k.split('-').map(Number);
    gopTienCom(i, m, +d.v);
    S.ttab = 'toi';
    S.tloai = 'com';
    say('Đã giữ phần này cho anh chị');
  },
  /* xe nhà đi một chuyến: phòng xem giấy tờ xong mới xếp khách, y như xe của nhà xe */
  xenha(d) {
    const k = thieuXe().find((x) => x.tuyen === d.k);
    S.veh.push({ id: 'X' + (S.veh.length + 1), t: `Xe ${d.v} chỗ`, own: S.tk?.vai === 'tam' ? S.tk.ten : VAO.tam.mau, tuyen: d.k, h: k.h, seat: d.v - 1, nga: 1, ok: 0, nha: 1 });
    S.ttab = 'toi';
    S.tloai = 'xe';
    say('Cảm ơn anh chị. Phòng Công tác xã hội đã nhận đăng ký xe');
  },
  tin(d) {
    say(d.v);
  },
  gopxe(d) {
    const k = thieuXe().find((x) => x.tuyen === d.v);
    S.veh.push({
      id: 'X' + (S.veh.length + 1),
      t: 'Xe 7 chỗ',
      own: 'Nhà xe thiện nguyện Miền Đông',
      tuyen: d.v,
      h: k.h,
      seat: 6,
      nga: 1,
      ok: 0,
      toi: 1,
    });
    S.xeXem = S.veh.at(-1).id;
    S.xtab = 'toi';
    say('Cảm ơn anh chị. Phòng Công tác xã hội đã nhận đăng ký xe');
  },
  scan() {
    /* lần lượt: phiếu của An Tâm, bác Tư, ông Sáu, bác Tư quét lại, một phiếu giả */
    const ma = [hanh().mc, C('KN-0139').mc, C('KN-0121').mc, C('KN-0139').mc, 'CM-00000000'][S.luot++ % 5];
    S.last = quetPhieu(ma);
    if (S.last.ok) S.scan++;
  },
  mv(d) {
    S.moves[+d.v].st = d.k;
  },
  gopcom(d) {
    const [i, m] = d.k.split('-').map(Number);
    S.gc.push({ i, m, n: +d.v, ok: 0 });
    S.btab = 'lich';
    say('Cảm ơn anh chị. Phòng Công tác xã hội sẽ gọi xác nhận');
  },
  ck(d) {
    if (canXmTam()) return;
    S.pl[+d.v].ck = 1;
    say('Cảm ơn anh chị. Đang chờ bệnh viện xác nhận');
  },
  xongbua() {
    S.xongBua = 1;
    log('Bếp 0đ', 'Báo xong bữa', so(S.scan) + ' phiếu', 1);
    say('Đã báo xong bữa. Cảm ơn cô chú');
  },
  xemxe(d) {
    S.xeXem = d.v;
  },
  chuatoi(d) {
    S.tre[d.v] = 1;
    say('Đã báo phòng Công tác xã hội gọi cho gia đình');
  },
  toivien(d) {
    GIONG_XE.tat();
    const v = xeTheo(d.v);
    S.toi[v.id] = 1;
    S.chay[v.id] = 0;
    S.viTri[v.id] = tramXe(v).length;
    log(v.nha ? 'Nhà hảo tâm' : 'Xe 0đ', v.t, `Đã đưa ${daLen(v)} người tới viện`, 1);
    say(v.nha ? 'Đã báo tới viện. Cảm ơn anh chị' : 'Đã báo tới viện. Cảm ơn bác tài');
  },
  okcom(d) {
    const x = S.gc[+d.v];
    if (!bepDu()) return;
    x.ok = 1;
    chiaChoBep(x.i, x.m, x.n);
    log('Lịch bếp', 'Bếp nhận nấu thêm', so(S.gc[+d.v].n) + ' suất', 1);
    say('Đã nhận bữa này vào lịch bếp');
  },
  /* đổi ý trước khi được xác nhận: phần đó mở lại cho người khác */
  huy(d) {
    const x = d.k === 'xe' ? S.veh.find((v) => v.id === d.v) : (d.k === 'com' ? S.gc : S.pl)[+d.v];
    if (x.ok) return;
    x.huy = 1;
    if (d.k === 'tien' && x.id) C(x.id).hold -= x.v;
    say('Đã hủy. Phần này mở lại cho người khác góp');
  },
  copy() {
    navigator.clipboard?.writeText($('#bc').value).then(
      () => say('Đã chép thư'),
      () => {
        $('#bc').select();
        say('Nhấn Ctrl+C để chép');
      },
    );
  },
  run() {
    const g = G[S.step];
    g[3]();
    S.ran = 1;
    cuon = g[4] || '';
    go(g[0]);
  },
  next() {
    S.step++;
    S.ran = 0;
    go(G[S.step][0]);
  },
  prev() {
    S.step--;
    S.ran = 0;
    go(G[S.step][0]);
  },
  nguoi(d) {
    S.nguoi = S.nguoi === +d.v ? -1 : +d.v;
    cuon = '.doi-anh';
  },
  menu() {
    const mo = document.body.classList.toggle('mo-menu');
    $('#nut-menu').setAttribute('aria-expanded', mo);
    if (mo) $('.rail a:not(.logo)').focus({ preventScroll: true });
  },
  hide() {
    S.open = S.open ? 0 : 1;
  },
  thoat() {
    S.ke = 0;
    if (!duocVao(khu)) location.hash = 'trang-chu';
  },
};
document.addEventListener('click', (e) => {
  if (document.body.classList.contains('mo-menu') && !e.target.closest('#nut-menu') && (!e.target.closest('.rail') || e.target.closest('.rail a, .rail button'))) dongMenu();
  const b = e.target.closest('[data-a]');
  if (!b || b.disabled) return;
  const k = b.dataset.a,
    { toi, giu } = b.dataset,
    cao = giu && $(giu)?.getBoundingClientRect().top;
  A[k](b.dataset);
  if (!['docto', 'docphieu', 'docdon', 'vungthu', 'ncdung', 'ncxong', 'noivao', 'reset', 'sel', 'xemhs', 'run', 'next', 'prev', 'copy', 'tin', 'ke', 'len', 'tre', 'chay', 'ngam', 'tiengxe', 'menu', 'vaothu', 'thoattk', 'tieng'].includes(k)) draw();
  if (toi) $(toi)?.scrollIntoView({ block: 'center' });
  else if (giu && $(giu)) scrollBy(0, $(giu).getBoundingClientRect().top - cao);
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') dongMenu();
  /* gõ xong nhấn Enter thì bấm nút chính của thẻ đăng nhập */
  if (e.key === 'Enter' && e.target.dataset?.n) $('.the-vao .b.p')?.click();
});
document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.dataset.w) {
    cur().want[t.dataset.w] = t.checked ? 1 : 0;
    draw();
  } else if (t.name === 'chon-vai') {
    location.hash = 'vao-' + t.value;
  } else if (t.id === 'share') {
    hanh().share = t.checked ? 1 : 0;
    if (!t.checked && hanh().gapMat) choGap(hanh(), 0); /* không kể hoàn cảnh thì cũng không gặp */
    draw();
  } else if (t.id === 'gap-mat') {
    choGap(hanh(), t.checked);
    draw();
  } else if (t.id === 'pool') {
    S.pool = +t.value;
    draw();
  } else if (t.id === 'hl') {
    /* không vẽ lại ở đây, nếu không cú bấm vào nút bên cạnh sẽ bị mất */
    const ok = !!docNgay(t.value);
    t.setAttribute('aria-invalid', !ok);
    if (ok) datHan(cur(), t.value.trim());
    else say('Ngày không có thật. Ghi theo dạng ' + HL);
  }
  else if (t.id === 'note') cur().note = t.value;
  else if (t.dataset.p) {
    S.picked[t.dataset.p] = t.checked;
    draw();
  }
});
document.addEventListener('input', (e) => {
  if (e.target.id === 'lydo') cur().lyDo = e.target.value;
  if (e.target.dataset.n) S.dn.o[e.target.dataset.n] = e.target.value;
  if (e.target.id === 'loi-ke') S.loiKe = e.target.value;
});
addEventListener('hashchange', draw);
addEventListener('pagehide', luuPhien); /* ghi chú, điểm danh xe: những thao tác không vẽ lại cả trang */
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ dau: DAU, s: S }));
const start = (d) => {
  const cu = d?.dau === DAU && duPhan(d.s) ? d.s : moPhien();
  if (cu) S = cu;
  NN.batDau();
  draw();
};
if (hot?.ready) hot.ready(start);
else start(hot?.data);
