/* Vẽ màn hình, xử lý thao tác và khởi động. */

let now = '';
const nho = matchMedia('(max-width: 760px)');
let cuon = '', /* chỗ cần cuộn tới sau khi chạy một bước demo trên điện thoại */
  soTin = -1;
const NGANG = ['.list', '.chon-nguoi', '.mang-cuon'];
const dongMenu = () => {
  document.body.classList.remove('mo-menu');
  $('#nut-menu').setAttribute('aria-expanded', 'false');
};
const draw = () => {
  const h = location.hash.slice(1),
    k = V[h] ? h : 'trang-chu',
    a = document.activeElement?.id,
    y = $('#scr')?.scrollTop,
    same = k === now;
  const ngang = NGANG.map((x) => $(x)?.scrollLeft);
  $('#main').innerHTML = V[k]();
  NGANG.forEach((x, i) => {
    const e = $(x);
    if (!e) return;
    if (same && ngang[i] != null) e.scrollLeft = ngang[i];
    else e.scrollLeft = (e.querySelector('[aria-pressed=true]:not(.ket)')?.offsetLeft || 16) - 16;
  });
  if (!same) dongMenu();
  now = k;
  document.body.classList.toggle('o-nha', k === 'trang-chu');
  document.body.classList.toggle('o-doi', k === 'doi-ngu');
  document.querySelectorAll('.rail a:not(.logo), .day a').forEach((x) => {
    if (x.hash === '#' + k) {
      x.setAttribute('aria-current', 'page');
    } else x.removeAttribute('aria-current');
  });
  const b = (id, n) => {
    const e = $(id);
    e.textContent = n;
    e.hidden = !n;
    e.style.display = n ? '' : 'none';
  };
  b('#n-ca', S.cases.filter((c) => (!c.ok && risk(c) >= 65) || goiDang(c.id)).length);
  b('#n-bep', S.moves.filter((m) => m.st === 'cho').length);
  b('#n-xe', S.veh.filter((v) => !v.ok).length);
  b('#n-vp', S.pl.filter((p) => !p.ok).length);
  guide();
  moBanDo();
  if (!same) scrollTo(0, 0);
  if (a) document.getElementById(a)?.focus({ preventScroll: true });
  if (nho.matches) {
    const tin = k === 'nguoi-benh' && S.ptab === 'hoi' && S.chat.length,
      e = tin && soTin >= 0 && S.chat.length > soTin ? $('#scr > :last-child') : cuon && $(cuon);
    if (e) e.scrollIntoView({ block: tin ? 'end' : 'start' });
  }
  soTin = S.chat.length;
  cuon = '';
  const s = $('#scr');
  if (s) s.scrollTop = k === 'nguoi-benh' && S.ptab === 'hoi' ? s.scrollHeight : same ? y || 0 : 0;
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
  reset() {
    S = init();
    raQuyen();
    say('Đã đặt lại dữ liệu mẫu');
    go('ca');
  },
  sel(d) {
    S.sel = d.v;
    S.nut = '';
    draw();
  },
  nut(d) {
    S.nut = d.v;
  },
  xet(d) {
    S.xet = d.v;
    S.nut = '';
  },
  ke() {
    S.step = S.ran = 0;
    S.open = 1;
    go(G[0][0]);
  },
  gap() {
    S.ptab = 'hoi';
    A.ask({ v: 'Tôi muốn gặp người thật' });
  },
  nhan(d) {
    S.loi[d.k] = d.v;
    say('Lời nhắn sẽ tới tay người bệnh');
  },
  doc() {
    doc(cur());
    say(cur().flag ? 'Phát hiện điểm cần kiểm tra tay' : 'Đã đọc xong, còn 1 trường cần nhìn lại');
  },
  chk() {
    const c = cur(),
      t = $('#hl')?.value.trim() ?? c.hl;
    if (!docNgay(t)) return say('Ngày không có thật. Ghi theo dạng ' + HL);
    datHan(c, t);
    c.chk = 1;
    say('Đã lưu xác nhận của nhân viên');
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
    if (c.lyDo.trim().length < 5) return say('Hãy ghi đã kiểm tra thế nào trước khi mở khóa');
    c.flag = '';
    c.moKhoa = gio();
    log('Nhân viên', c.id, 'Mở khóa: ' + c.lyDo.trim(), 1);
    say('Đã mở khóa, có thể xét gói');
  },
  xinanh() {
    const c = cur();
    c.docs = c.chk = 0;
    c.choAnh = gio();
    log('Nhân viên', c.id, 'Yêu cầu gia đình gửi lại ảnh', 1);
    say('Đã ghi yêu cầu gửi lại ảnh');
  },
  goixong(d) {
    goiDang(d.v).xong = gio();
    log('Nhân viên', d.v, 'Đã gọi lại cho gia đình', 1);
    say('Đã ghi nhận cuộc gọi');
  },
  ben() {
    const c = cur();
    c.benOn = 1;
    log('Mạng tri thức', c.giay, 'Quyền lợi chưa dùng, ước tính ' + fm(c.ben), 1);
    say('Đã gửi bộ phận BHYT, tạm tính vào gói');
  },
  ok() {
    duyet(cur());
    say('Đã duyệt gói cho ' + cur().n);
  },
  dan() {
    G[3][3]();
    say(S.moves.length + ' đề nghị đổi ca đã gửi cho bếp');
  },
  undoBep() {
    S.moves = [];
  },
  ghep() {
    G[4][3]();
  },
  unghep() {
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
    if (S.chay[d.k] && BD[d.k]) {
      BD[d.k].luc = performance.now() + 1100;
      ngamXe(d.k, 1);
    }
    veLich(d, 'chay-' + d.k);
    chayXe();
  },
  ngam(d) {
    ngamXe(d.k, +d.v);
  },
  okxe(d) {
    S.veh.find((v) => v.id === d.v).ok = 1;
    log('eKYC', 'Tài xế xe ' + d.v, 'Khớp giấy tờ');
    say('Đã nhận xe và ghép lại chuyến');
  },
  khop(d) {
    khop(+d.v);
    say('Đã khớp tiền và xuất biên lai');
  },
  ans(d) {
    ans(+d.v);
  },
  dis() {
    ans(+$('#dis').value);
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
  docto() {
    /* đọc bằng giọng tiếng Việt có sẵn trên máy; vòng 2 thay bằng SmartVoice */
    const y = window.speechSynthesis,
      g = y?.getVoices().find((v) => /^vi/i.test(v.lang)),
      q = Q()[S.q];
    if (!q) return;
    if (!g) return say('Máy này chưa có giọng đọc tiếng Việt');
    const u = new SpeechSynthesisUtterance([S.dap + q.t, ...(q.o || [])].join('. '));
    u.lang = 'vi-VN';
    u.voice = g;
    u.rate = 0.95;
    y.cancel();
    y.speak(u);
    say('Đang đọc câu hỏi');
  },
  voice() {
    const c = hanh();
    S.chat.push(
      {
        w: 'me',
        t: '“Đợt này chắc tôi xin cho cháu nghỉ ở nhà ít bữa, tiền chưa lo kịp.”',
        h: '<small>Tin thoại 0:09, bản chép lời</small>',
      },
      {
        w: 'bot',
        t: 'Dạ, con nghe rồi. Bà khoan hủy hẹn nhé, con đã báo chị Thu. Chị Thu sẽ gọi cho bà ' + henGoi() + '.',
      },
    );
    c.stop = 1;
    xinGoi(c.id, 'Tin thoại: định cho cháu nghỉ ở nhà, tiền chưa lo kịp', canKhan(c) ? 1 : 0);
    log('SmartVoice', 'Tin thoại 9 giây', 'Bản chép lời, giọng miền Nam');
    log('Chấm nguy cơ', c.id, 'Ý định hoãn điều trị, lên ' + risk(c), 1);
    say('Đã báo phòng Công tác xã hội');
  },
  tab(d) {
    S[d.k] = d.v;
    const e = $('#scr');
    if (e) e.scrollTop = 0;
  },
  gop(d) {
    gop(d.k, +d.v);
    say('Đã ghi nhận, chờ bệnh viện xác nhận');
  },
  tin(d) {
    say(d.v);
  },
  gopxe(d) {
    const k = ghepXe().con.find((x) => x.tuyen === d.v);
    S.veh.push({
      id: 'X' + (S.veh.length + 1),
      t: 'Xe 7 chỗ',
      own: 'Nhà hảo tâm mẫu',
      tuyen: d.v,
      h: k.h,
      seat: 6,
      nga: 1,
      ok: 0,
    });
    say('Đã gửi đăng ký xe cho phòng Công tác xã hội');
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
  copy() {
    navigator.clipboard?.writeText($('#bc').value).then(
      () => say('Đã chép báo cáo'),
      () => {
        $('#bc').select();
        say('Hãy nhấn Ctrl+C để chép');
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
};
document.addEventListener('click', (e) => {
  if (document.body.classList.contains('mo-menu') && !e.target.closest('#nut-menu') && (!e.target.closest('.rail') || e.target.closest('.rail a, .rail button'))) dongMenu();
  const b = e.target.closest('[data-a]');
  if (!b || b.disabled) return;
  const k = b.dataset.a;
  A[k](b.dataset);
  if (!['reset', 'sel', 'run', 'next', 'prev', 'copy', 'tin', 'ke', 'len', 'tre', 'chay', 'ngam', 'menu'].includes(k)) draw();
});
document.addEventListener('keydown', (e) => e.key === 'Escape' && dongMenu());
document.addEventListener('change', (e) => {
  const t = e.target;
  if (t.dataset.w) {
    cur().want[t.dataset.w] = t.checked ? 1 : 0;
    draw();
  } else if (t.id === 'share') {
    hanh().share = t.checked ? 1 : 0;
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
  if (e.target.id !== 'dis') return;
  const v = +e.target.value;
  $('#disv').textContent = v;
  $('#troi').innerHTML = troi(v);
  $('#lo').textContent = LONG(v);
});
addEventListener('hashchange', draw);
const hot = window.claude?.hot;
hot?.snapshot?.(() => S);
const start = (d) => {
  if (d && d.cases && d.goi) S = d;
  draw();
};
if (hot?.ready) hot.ready(start);
else start(hot?.data);
