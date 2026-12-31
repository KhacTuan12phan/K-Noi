/* Đăng nhập theo vai. Không có ô mật khẩu ở bất cứ đâu: hoặc Google, Facebook, hoặc mã 6 số gửi tới điện thoại, email.
   Có mã trong cau-hinh.js thì Google và SMS chạy thật. Chưa có thì mô phỏng: mã ngẫu nhiên hiện lên như một tin nhắn, có ghi là tin mẫu. */

/* cách vào của từng vai. Màn hình có hồ sơ người bệnh thì không dùng tài khoản mạng xã hội cá nhân. */
const VAO = {
  tam: { cach: ['google', 'facebook'], o: 'sdt', mau: 'Anh Minh', loi: 'Vào để góp viện phí và xem lại biên lai.' },
  bep: { cach: ['google', 'facebook'], o: 'sdt', mau: 'Cô Sáu, Bếp Cổng Phụ', loi: 'Vào để nhận bữa đang thiếu và quét phiếu cơm.' },
  xe: { cach: ['google', 'facebook'], o: 'sdt', mau: 'Bác Hòa, Nhà xe mẫu A', loi: 'Vào để nhận tuyến và xem danh sách đón.' },
  benh: {
    cach: [],
    o: 'sdt',
    mau: 'Bà ngoại An Tâm',
    loi: 'Dùng số điện thoại đã ghi ở bệnh viện. Người nhà vào giúp bằng số của mình cũng được.',
    vi: 'Ở đây không dùng Google hay Facebook, để chuyện bệnh của gia đình được kín đáo.',
  },
  phong: {
    cach: [],
    o: 'thu',
    mau: 'Chị Thu',
    loi: 'Dùng email bệnh viện cấp. Quản trị của bệnh viện mở tài khoản cho anh chị.',
    vi: 'Nhân viên không dùng Google hay Facebook cá nhân, vì bên trong có hồ sơ người bệnh.',
  },
};
const VIEC = { tam: 'góp viện phí', bep: 'nấu cơm', xe: 'đưa đón' };
const TEN_CACH = { google: 'Google', facebook: 'Facebook' };
/* điều cần biết thêm khi đăng ký mới, chỉ dành cho bên đến giúp */
const DK = {
  tam: { o: [['ten', 'Anh chị muốn được gọi là gì?', 'Anh Minh']], sau: 'Đăng ký xong là góp được ngay. Người bệnh không biết tên anh chị.', xong: 'Khi chạy thật, anh chị góp được ngay sau bước này.' },
  bep: {
    o: [
      ['ten', 'Tên bếp', 'Bếp Cổng Phụ'],
      ['suc', 'Mỗi bữa nấu được khoảng bao nhiêu suất?', '200'],
    ],
    sau: 'Phòng Công tác xã hội xem giấy an toàn thực phẩm rồi mới mở phần nhận bữa.',
    xong: 'Khi chạy thật, phòng Công tác xã hội gọi để xem giấy an toàn thực phẩm.',
  },
  xe: {
    o: [
      ['ten', 'Tên nhà xe hoặc tên bác tài', 'Nhà xe mẫu A'],
      ['suc', 'Xe mấy chỗ?', '16'],
    ],
    sau: 'Phòng Công tác xã hội xem giấy tờ xe và bằng lái rồi mới mở phần nhận tuyến.',
    xong: 'Khi chạy thật, phòng Công tác xã hội gọi để xem giấy tờ xe và bằng lái.',
  },
};
const O_NHAP = {
  sdt: { nhan: 'Số điện thoại', go: '0901 234 567', loai: 'tel', dung: (v) => /^0\d{9}$/.test(v.replace(/[\s.]/g, '')), sai: 'Số điện thoại gồm 10 số, bắt đầu bằng số 0' },
  thu: { nhan: 'Email bệnh viện', go: 'ten@benhvien.vn', loai: 'email', dung: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), sai: 'Email chưa đúng dạng, ví dụ ten@benhvien.vn' },
};
const vaoVoi = (ten, cach, anh = '') => {
  S.tk = { vai: S.vaiVao, ten, cach, anh };
  S.dn = dnMoi();
  log('Đăng nhập', LUONG[S.tk.vai].ten, cach, /mẫu|thử/.test(cach) ? 0 : 1);
  catTin();
  go(LUONG[S.tk.vai].o);
};
const NHOM = [
  ['Tôi cần giúp', ['benh']],
  ['Tôi muốn giúp', ['tam', 'bep', 'xe']],
  ['Tôi làm ở bệnh viện', ['phong']],
];
const HINH_O = {
  sdt: '<path d="M6.500 2.500h7a1.500 1.500 0 0 1 1.500 1.500v12a1.500 1.500 0 0 1-1.500 1.500h-7A1.500 1.500 0 0 1 5 16V4a1.500 1.500 0 0 1 1.500-1.500zM9 14.800h2"/>',
  thu: '<path d="M2.500 5h15v10.500h-15zM2.500 5.500l7.500 5.500 7.500-5.500"/>',
  ma: '<path d="M5 9h10v7.500H5zM7 9V6.500a3 3 0 0 1 6 0V9"/>',
  ten: '<path d="M10 9.500a3.200 3.200 0 1 0 0-6.400 3.200 3.200 0 0 0 0 6.400zM3.500 17c.5-3.500 3-5 6.500-5s6 1.500 6.500 5"/>',
  suc: '<path d="M4 5h12M4 10h12M4 15h7"/>',
};
const oNhap = (k, nhan, goi, loai = 'text', them = '') =>
  `<label class="o-nhap" for="n-${k}"><span>${nhan}</span><i><svg viewBox="0 0 20 20" aria-hidden="true">${HINH_O[k]}</svg><input id="n-${k}" data-n="${k}" type="${loai}" value="${E(S.dn.o[k] || '')}" placeholder="${goi}" ${them}></i></label>`;

/* một thẻ trắng ở giữa: chọn vai, nhập số hoặc email, hoặc vào nhanh bằng Google, Facebook */
V['dang-nhap'] = () => {
  const k = S.vaiVao,
    v = VAO[k],
    d = S.dn,
    o = O_NHAP[v.o],
    moi = d.moi && DK[k];
  const thu = `<button class="b vao-thu" data-a="vaothu"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M1.800 10S4.800 4.500 10 4.500 18.200 10 18.200 10 15.200 15.500 10 15.500 1.800 10 1.800 10zM10 12.300a2.300 2.300 0 1 0 0-4.600 2.300 2.300 0 0 0 0 4.600z"/></svg>Vào xem thử ngay</button>`;
  const ten = '<svg class="ten-mui" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12M11 5l5 5-5 5"/></svg>';
  /* Facebook chỉ hiện khi đã bật thật: Meta bắt xác minh doanh nghiệp mới cho người ngoài đội đăng nhập */
  const cach = v.cach.filter((c) => c !== 'facebook' || that(c)),
    mot = cach.length === 1;
  const nhanh = cach.length
    ? `<p class="hoac"><span>${mot ? 'Hoặc' : 'Hoặc tiếp tục nhanh bằng'}</span></p><div class="hang-mxh${mot ? ' mot' : ''}">${cach
        .map((c) => `<button class="b mxh ${c}" data-a="mxh" data-v="${c}"><img src="img/${c}.svg" alt="" width="20" height="20">${mot ? 'Tiếp tục với ' : ''}${TEN_CACH[c]}</button>`)
        .join('')}</div>`
    : '';
  const chon = `<label class="o-nhap" for="chon-vai"><span>Bạn là</span><i>${net(LUONG[k].hinh)}<select id="chon-vai">${NHOM.map(([t, ds]) => `<optgroup label="${t}">${ds.map((x) => `<option value="${x}" ${x === k ? 'selected' : ''}>${LUONG[x].ten}${VIEC[x] ? ', ' + VIEC[x] : ''}</option>`).join('')}</optgroup>`).join('')}</select></i></label>`;
  let dau = ['Đăng nhập tài khoản', 'Bạn cần giúp, hay muốn giúp một tay?'],
    b;
  if (d.xong) {
    dau = ['Đăng ký thử xong', `Cảm ơn ${E(d.o.ten || v.mau)}. ${DK[k].xong}`];
    b = `<p class="luu-y"><b>Đây là bản chạy thử.</b> Đăng ký này chưa gửi đi đâu và sẽ không có ai gọi.</p>${thu}`;
  } else if (d.cho) {
    dau = ['Tiếp tục với ' + TEN_CACH[d.cho], `Khi chạy thật, cửa sổ của ${TEN_CACH[d.cho]} mở ra ở bước này. K-Nối không thấy mật khẩu của bạn.`];
    b = `<p class="luu-y">K-Nối chỉ xin tên, email và ảnh đại diện. Không xin danh sách bạn bè, không tự đăng bài.</p>
 <button class="b p" data-a="vaomau">Vào với tên mẫu: ${v.mau}${ten}</button><button class="b lui" data-a="dnlui">Quay lại</button>`;
  } else if (d.ma) {
    const sms = v.o === 'sdt',
      t = sms && that('sdt');
    dau = ['Nhập mã 6 số', t ? `Mã đã gửi tới <b>${E(d.o[v.o].trim())}</b>.` : `Mã cho <b>${E(d.o[v.o].trim())}</b> nằm trong ${sms ? 'tin nhắn' : 'email'} mẫu hiện trên màn hình. Bản chạy thử chưa gửi ${sms ? 'SMS' : 'email'} thật.`];
    b = `${oNhap('ma', sms ? 'Mã trong tin nhắn' : 'Mã trong email', '6 số', 'text', 'inputmode="numeric" autocomplete="one-time-code" maxlength="6"')}
 <button class="b p" data-a="xacma" ${d.dang ? 'disabled' : ''}>${d.dang ? 'Đang kiểm mã' : 'Vào K-Nối' + ten}</button>
 <p class="doi-the"><button id="gui-lai" data-a="guilai" ${Date.now() - d.luc < 6e4 ? 'disabled' : ''}>Gửi lại mã</button></p><p class="doi-the"><button data-a="dnlui">${sms ? 'Đổi số khác' : 'Đổi email khác'}</button></p>`;
  } else {
    if (moi) dau = ['Đăng ký tài khoản', DK[k].sau];
    b = `<div class="hai-the" role="group" aria-label="Đăng nhập hoặc đăng ký"><button data-a="dnmoi" data-v="0" aria-pressed="${!moi}">Đăng nhập</button><button data-a="dnmoi" data-v="1" aria-pressed="${!!moi}" ${DK[k] ? '' : 'disabled'}>Đăng ký mới</button></div>
 ${chon}${moi ? DK[k].o.map(([x, n, g]) => oNhap(x, n, g, 'text', x === 'suc' ? 'inputmode="numeric"' : '')).join('') : ''}${oNhap(v.o, o.nhan, o.go, o.loai, 'autocomplete="off"')}
 <button class="b p" data-a="${moi ? 'dangky' : 'nhanma'}" ${d.dang ? 'disabled' : ''}>${d.dang ? 'Đang gửi mã' : (moi ? 'Gửi đăng ký' : 'Nhận mã đăng nhập') + ten}</button>${v.vi ? `<p class="vi-sao">${v.vi}</p>` : ''}${nhanh}${thu}
 ${DK[k] ? `<p class="doi-the">${moi ? 'Đã có tài khoản? <button data-a="dnmoi" data-v="0">Đăng nhập</button>' : 'Chưa có tài khoản? <button data-a="dnmoi" data-v="1">Đăng ký miễn phí</button>'}</p>` : `<p class="doi-the">${k === 'phong' ? 'Chưa có tài khoản? Hỏi quản trị của bệnh viện.' : 'Số chưa có ở bệnh viện? Hỏi phòng Công tác xã hội.'}</p>`}`;
  }
  return `<div class="vao">${NN.nut()}<section class="the-vao" aria-live="polite"><a class="vao-logo" href="#trang-chu" aria-label="K-Nối, về trang đầu">${LOGO}</a><h1>${dau[0]}</h1><p class="vao-phu">${dau[1]}</p>
 ${b}
 <p class="dieu-khoan">Bằng cách tiếp tục, bạn đồng ý với <a href="#rieng-tu">Điều khoản và Quyền riêng tư</a> của K-Nối.<br>${that('sdt') ? 'Số điện thoại chỉ dùng để gửi mã đăng nhập.' : that('google') ? 'Bản chạy thử không lưu thông tin của bạn. Mã qua điện thoại còn là mẫu, xin đừng điền số thật.' : 'Đây là bản chạy thử, xin đừng điền thông tin thật.'}</p></section><a class="ve-dau" href="#trang-chu">Về trang đầu</a></div>`;
};
const dnMoi = () => ({ moi: 0, cho: '', ma: 0, maThu: '', luc: 0, dang: 0, xong: 0, o: {} });

/* cách này có chạy thật với vai đang chọn không */
const that = (cach) => CAU_HINH.vai.includes(S.vaiVao) && (cach === 'google' ? !!CAU_HINH.google : !!CAU_HINH.firebase && !!CAU_HINH.bat[cach]);
const cheSo = (t) => t.replace(/\D/g, '').replace(/^(\d{3})\d+(\d{3})$/, '$1 *** $2');
let fb, /* Firebase đã mở */
  phien; /* lần gửi mã gần nhất, dùng để kiểm mã */
const moFirebase = () =>
  (fb ??= (async () => {
    const g = `https://www.gstatic.com/firebasejs/${CAU_HINH.phienBan}/`,
      [{ initializeApp }, A] = await Promise.all([import(g + 'firebase-app.js'), import(g + 'firebase-auth.js')]),
      auth = A.getAuth(initializeApp(CAU_HINH.firebase));
    auth.languageCode = 'vi';
    return { A, auth };
  })().catch((e) => {
    fb = null;
    throw e;
  }));
const LOI_DN = {
  'auth/invalid-phone-number': 'Số điện thoại chưa đúng',
  'auth/invalid-verification-code': 'Mã chưa đúng, bạn xem lại tin nhắn',
  'auth/code-expired': 'Mã đã hết hạn, bạn bấm Gửi lại mã',
  'auth/too-many-requests': 'Bạn thử nhiều lần quá, chờ một lúc rồi thử lại',
  'auth/quota-exceeded': 'Hôm nay đã hết lượt gửi tin nhắn',
  'auth/operation-not-allowed': 'Cách đăng nhập này chưa được mở',
  'auth/billing-not-enabled': 'Chưa bật thanh toán cho dịch vụ gửi tin nhắn',
  'auth/unauthorized-domain': 'Địa chỉ web này chưa được khai trong Firebase',
  'auth/captcha-check-failed': 'Chưa kiểm tra được trình duyệt, bạn tải lại trang',
  'auth/popup-blocked': 'Trình duyệt chặn cửa sổ mới, bạn cho phép rồi bấm lại',
  'auth/popup-closed-by-user': 'Bạn đã đóng cửa sổ đăng nhập',
  'auth/network-request-failed': 'Mạng đang yếu, bạn thử lại',
  'google/popup_failed_to_open': 'Trình duyệt chặn cửa sổ mới, bạn cho phép rồi bấm lại',
  'google/popup_closed': 'Bạn đã đóng cửa sổ đăng nhập',
  'google/access_denied': 'Bạn chưa đồng ý cho Google gửi tên và email',
};
const baoLoi = (e) => {
  console.error(e);
  say(LOI_DN[e?.code] || 'Chưa đăng nhập được, bạn thử lại sau ít phút');
};
/* gửi SMS thật. Firebase tự kiểm trình duyệt để chặn máy gửi hàng loạt. */
const guiSms = async () => {
  const so = S.dn.o.sdt.replace(/\D/g, '');
  S.dn.dang = 1;
  draw();
  let robot;
  try {
    const { A, auth } = await moFirebase();
    $('#cho-robot').innerHTML = '<div></div>';
    robot = new A.RecaptchaVerifier(auth, $('#cho-robot > div'), { size: 'invisible' });
    phien = await A.signInWithPhoneNumber(auth, '+84' + so.slice(1), robot);
    S.dn.ma = 1;
    demLui();
  } catch (e) {
    robot?.clear?.();
    baoLoi(e);
  }
  S.dn.dang = 0;
  draw();
};
const kiemSms = async () => {
  S.dn.dang = 1;
  draw();
  try {
    await phien.confirm(S.dn.o.ma.trim());
    return vaoVoi(cheSo(S.dn.o.sdt), 'Mã SMS');
  } catch (e) {
    baoLoi(e);
  }
  S.dn.dang = 0;
  draw();
};
/* Google Identity Services: mở đúng bảng chọn tài khoản của Google.
   K-Nối chỉ nhận tên, email, ảnh đại diện; dùng xong là bỏ, không lưu mã truy cập. */
let gg;
const moGoogle = () =>
  (gg ??= new Promise((duoc, hong) => {
    const s = document.createElement('script');
    s.src = 'https://accounts.google.com/gsi/client';
    s.onload = duoc;
    s.onerror = () => {
      gg = null;
      s.remove();
      hong({ code: 'auth/network-request-failed' });
    };
    document.head.append(s);
  }));
const quaGoogle = async () => {
  try {
    /* đã tải sẵn từ lúc mở trang đăng nhập, nên cửa sổ mở ngay trong lần bấm và không bị chặn */
    if (!window.google?.accounts?.oauth2) await moGoogle();
    const ma = await new Promise((duoc, hong) =>
      google.accounts.oauth2
        .initTokenClient({
          client_id: CAU_HINH.google,
          scope: 'openid email profile',
          prompt: 'select_account',
          callback: (r) => (r.access_token ? duoc(r.access_token) : hong({ code: 'google/' + r.error })),
          error_callback: (e) => hong({ code: 'google/' + e.type }),
        })
        .requestAccessToken(),
    );
    const r = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', { headers: { Authorization: 'Bearer ' + ma } });
    if (!r.ok) throw new Error('Google trả mã ' + r.status);
    const n = await r.json();
    vaoVoi(n.name || n.email, 'Google', /^https:\/\/[\w.-]+\.googleusercontent\.com\//.test(n.picture) ? n.picture : '');
  } catch (e) {
    baoLoi(e);
  }
};
const quaMxh = async (c) => {
  if (c === 'google') return quaGoogle();
  try {
    const { A, auth } = await moFirebase(),
      r = await A.signInWithPopup(auth, new A.FacebookAuthProvider());
    vaoVoi(r.user.displayName || r.user.email || TEN_CACH[c], TEN_CACH[c]);
  } catch (e) {
    baoLoi(e);
  }
};
/* bản chạy thử: mã ngẫu nhiên hiện lên như tin nhắn vừa tới, luôn ghi rõ là tin mẫu */
let choTin;
const guiMau = () => {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  S.dn.maThu = String(a[0] % 1e6).padStart(6, '0');
  S.dn.ma = 1;
  demLui();
  clearTimeout(choTin);
  choTin = setTimeout(() => {
    if (!S.dn.ma) return;
    const e = $('#tin-nhan');
    e.innerHTML = `<span><b>${VAO[S.vaiVao].o === 'sdt' ? 'Tin nhắn mẫu' : 'Email mẫu'}</b><small>bây giờ</small></span><p>K-Nối: <strong>${S.dn.maThu}</strong> là mã đăng nhập của bạn. Đừng đưa mã này cho ai.</p><button data-a="dienma">Điền mã này</button>`;
    e.classList.add('on');
  }, 900);
};
const catTin = () => {
  clearTimeout(choTin);
  $('#tin-nhan').classList.remove('on');
};
/* 60 giây mới được xin gửi lại */
let dem;
const demLui = () => {
  S.dn.luc = Date.now();
  clearInterval(dem);
  const ve = () => {
    const n = 60 - Math.floor((Date.now() - S.dn.luc) / 1000),
      e = $('#gui-lai');
    if (e) {
      e.disabled = n > 0;
      e.textContent = n > 0 ? `Gửi lại mã sau ${n} giây` : 'Gửi lại mã';
    }
    if (n <= 0) clearInterval(dem);
  };
  dem = setInterval(ve, 500);
};

V['rieng-tu'] = () =>
  H('Điều khoản và quyền riêng tư', 'Bản nháp cho bản chạy thử. Trước khi dùng với người thật, bệnh viện và người có chuyên môn pháp lý cần duyệt.') +
  `<section class="chu-dai"><h2>K-Nối lấy gì khi bạn đăng nhập</h2><p>Với Google: tên, email và ảnh đại diện. Với số điện thoại: chính số đó. K-Nối không thấy mật khẩu, không lấy danh sách bạn bè hay danh bạ, không tự đăng bài.</p>
<h2>Ai thấy thông tin của ai</h2><p>Nhà hảo tâm không thấy tên, ảnh, quê quán hay ngày vào viện của người bệnh. Bếp chỉ thấy mã phiếu, số suất và loại món. Bác tài chỉ thấy tên gọi, điểm đón và loại ghế. Người bệnh không biết ai đã góp. Nhân viên công tác xã hội thấy hồ sơ để xét hỗ trợ.</p>
<h2>Người bệnh tự quyết định</h2><p>Người bệnh tắt việc kể hoàn cảnh cho nhà hảo tâm lúc nào cũng được. Cơm, xe và tiền từ quỹ bệnh viện không vì thế mà mất.</p>
<h2>Tiền góp</h2><p>Tiền vào thẳng tài khoản bệnh viện hoặc quỹ hợp pháp. K-Nối không giữ tiền và không thu phí của người bệnh hay người góp.</p>
<h2>Xóa thông tin</h2><p>${CAU_HINH.firebase ? 'Số điện thoại, tên và email dùng để đăng nhập được giữ ở dịch vụ Firebase của Google. Mọi thứ khác trong bản chạy thử không được lưu, đóng trang là mất.' : 'Bản chạy thử không lưu gì, đóng trang là mất.'} Khi chạy thật, bạn yêu cầu xóa tài khoản ở phòng Công tác xã hội nơi đã đăng ký.</p></section>`;
