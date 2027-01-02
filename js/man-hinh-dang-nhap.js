/* Đăng nhập theo vai. Không có ô mật khẩu ở bất cứ đâu: hoặc Google, hoặc mã 6 số gửi tới điện thoại, email.
   Có mã trong cau-hinh.js thì Google và SMS chạy thật. Chưa có thì mô phỏng: mã ngẫu nhiên hiện lên như một tin nhắn, có ghi là tin mẫu. */

/* cách vào của từng vai. Màn hình có hồ sơ người bệnh thì không dùng tài khoản Google cá nhân. */
const VAO = {
  tam: { google: 1, o: 'sdt', mau: 'Anh Minh', loi: 'Vào để góp viện phí, suất cơm, hoặc đăng ký xe nhà.' },
  bep: { google: 1, o: 'sdt', mau: 'Cô Sáu, Bếp Cổng Phụ', loi: 'Vào để nhận bữa đang thiếu và quét phiếu cơm.' },
  xe: { google: 1, o: 'sdt', mau: 'Bác Hòa, Nhà xe thiện nguyện Miền Đông', loi: 'Vào để nhận tuyến và xem danh sách đón.' },
  benh: {
    o: 'sdt',
    mau: 'Bà ngoại An Tâm',
    loi: 'Dùng số điện thoại đã ghi ở bệnh viện. Người nhà vào giúp bằng số của mình cũng được.',
    vi: 'Ở đây không đăng nhập qua Google, để chuyện bệnh của gia đình được kín đáo.',
  },
  phong: {
    o: 'thu',
    mau: 'Chị Thu',
    loi: 'Dùng email bệnh viện cấp. Quản trị của bệnh viện mở tài khoản cho anh chị.',
    vi: 'Nhân viên không dùng tài khoản Google cá nhân, vì bên trong có hồ sơ người bệnh.',
  },
  atp: {
    o: 'thu',
    mau: 'Chị Hà, Khoa Dinh dưỡng',
    loi: 'Dùng email bệnh viện cấp.',
    vi: 'Vai này chỉ thấy giấy an toàn thực phẩm của bếp, không thấy căn cước hay hồ sơ người bệnh.',
  },
};
/* điều cần biết thêm khi đăng ký mới, chỉ dành cho bên đến giúp */
const DK = {
  tam: { o: [['ten', 'Anh chị muốn được gọi là gì?', 'Anh Minh']], sau: 'Đăng ký xong là góp tiền được ngay. Có xe nhà thì phòng xem giấy tờ xe trước. Người bệnh không biết ai đã góp tiền.', xong: 'Khi chạy thật, anh chị góp được ngay sau bước này.' },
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
      ['ten', 'Tên nhà xe hoặc tên bác tài', 'Nhà xe thiện nguyện Miền Đông'],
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
  go(KHU[S.tk.vai].man.some((m) => m[0] === veSau) ? veSau : LUONG[S.tk.vai].o);
};
/* năm gương mặt để chọn vai: cắt phần đầu từ đúng hình ở trang chủ, tên gọi ngắn cho vừa một hàng */
const GUONG = { benh: ['Người bệnh', '46 2 124 124'], tam: ['Nhà hảo tâm', '24 7 74 74'], bep: ['Bếp 0đ', '16 0 80 80'], xe: ['Xe 0đ', '26 2 86 86'], phong: ['Nhân viên CTXH', '36 6 88 88'], atp: ['An toàn thực phẩm', '36 6 88 88'] };
/* ba mảng, cùng tên và cùng thứ tự với khu ba bên ở trang chủ: người nối đứng giữa */
const MANG = [
  ['can', 'Bên cần giúp', ['benh']],
  ['noi', 'Người nối hai bên', ['phong']],
  ['giup', 'Bên đến giúp', ['tam', 'bep', 'xe']],
];
const matVai = (k) => NGUOI[k].replace(/viewBox="[^"]+"/, `viewBox="${GUONG[k][1]}"`);
/* chiếc lá của logo, phóng lớn làm nền sau lưng nhân vật */
const LA_NEN = '<svg class="la-nen" viewBox="18 -4 54 108" aria-hidden="true"><path d="M20.5 49C20 24 36 3 69 -1C65 24 46 43 20.5 50Z"/><path d="M20.5 51C20 76 36 97 69 101C65 76 46 57 20.5 50Z"/></svg>';
let vaiVe = ''; /* vai vừa vẽ, để chỉ khi đổi vai hình mới nhô lên */
const HINH_O = {
  sdt: '<path d="M6.500 2.500h7a1.500 1.500 0 0 1 1.500 1.500v12a1.500 1.500 0 0 1-1.500 1.500h-7A1.500 1.500 0 0 1 5 16V4a1.500 1.500 0 0 1 1.500-1.500zM9 14.800h2"/>',
  thu: '<path d="M2.500 5h15v10.500h-15zM2.500 5.500l7.500 5.500 7.500-5.500"/>',
  ma: '<path d="M5 9h10v7.500H5zM7 9V6.500a3 3 0 0 1 6 0V9"/>',
  ten: '<path d="M10 9.500a3.200 3.200 0 1 0 0-6.400 3.200 3.200 0 0 0 0 6.400zM3.500 17c.5-3.500 3-5 6.500-5s6 1.500 6.500 5"/>',
  suc: '<path d="M4 5h12M4 10h12M4 15h7"/>',
};
const oNhap = (k, nhan, goi, loai = 'text', them = '') =>
  `<label class="o-nhap" for="n-${k}"><span>${nhan}</span><i><svg viewBox="0 0 20 20" aria-hidden="true">${HINH_O[k]}</svg><input id="n-${k}" data-n="${k}" type="${loai}" value="${E(S.dn.o[k] || '')}" placeholder="${goi}" ${them}></i></label>`;

/* nửa màu có hình của vai đang chọn, nửa trắng là chỗ điền. Đổi vai thì cả trang đổi màu theo. */
V['dang-nhap'] = () => {
  const k = S.vaiVao,
    v = VAO[k],
    d = S.dn,
    o = O_NHAP[v.o],
    moi = d.moi && DK[k];
  const thu = `<button class="b vao-thu" data-a="vaothu"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M1.800 10S4.800 4.500 10 4.500 18.200 10 18.200 10 15.200 15.500 10 15.500 1.800 10 1.800 10zM10 12.300a2.300 2.300 0 1 0 0-4.600 2.300 2.300 0 0 0 0 4.600z"/></svg>Vào xem thử ngay</button>`;
  const ten = '<svg class="ten-mui" viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h12M11 5l5 5-5 5"/></svg>';
  const nhanh = that('google')
    ? `<p class="hoac"><span>Hoặc</span></p><button class="b mxh google" data-a="google"><img src="img/google.svg" alt="" width="20" height="20">Tiếp tục với Google</button>`
    : '';
  const mat = (x) => `<label class="${x}"><input type="radio" name="chon-vai" id="v-${x}" value="${x}" ${x === k ? 'checked' : ''}><i>${matVai(x)}</i><span>${GUONG[x][0]}</span></label>`;
  const chon = `<fieldset class="chon-vai"><legend>Bạn ở bên nào?</legend><div>${MANG.map(([m, t, ds]) => `<div class="mang-${m}${ds.includes(k) ? ' dang' : ''}" role="group" aria-labelledby="mang-${m}"><b id="mang-${m}">${t}</b><p>${ds.map(mat).join('')}</p></div>`).join('')}</div></fieldset>`;
  let dau = ['Đăng nhập tài khoản', ''],
    b;
  if (d.xong) {
    dau = ['Đăng ký thử xong', `Cảm ơn ${E(d.o.ten || v.mau)}. ${DK[k].xong}`];
    b = `<p class="luu-y"><b>Đây là bản chạy thử.</b> Đăng ký này chưa gửi đi đâu và sẽ không có ai gọi.</p>${thu}`;
  } else if (d.ma) {
    const sms = v.o === 'sdt',
      t = sms && that('sdt');
    dau = ['Nhập mã 6 số', t ? `Mã đã gửi tới <b>${E(d.o[v.o].trim())}</b>.` : `Mã cho <b>${E(d.o[v.o].trim())}</b> nằm trong ${sms ? 'tin nhắn' : 'email'} mẫu hiện trên màn hình. Bản chạy thử chưa gửi ${sms ? 'SMS' : 'email'} thật.`];
    b = `${oNhap('ma', sms ? 'Mã trong tin nhắn' : 'Mã trong email', '6 số', 'text', 'inputmode="numeric" autocomplete="one-time-code" maxlength="6"')}
 <button class="b p" data-a="xacma" ${d.dang ? 'disabled' : ''}>${d.dang ? 'Đang kiểm mã' : 'Vào K-Nối' + ten}</button>
 <p class="doi-the"><button id="gui-lai" data-a="guilai" ${Date.now() - d.luc < 6e4 ? 'disabled' : ''}>Gửi lại mã</button></p><p class="doi-the"><button data-a="dnlui">${sms ? 'Đổi số khác' : 'Đổi email khác'}</button></p>`;
  } else {
    if (moi) dau[0] = 'Đăng ký tài khoản';
    b = `${chon}${DK[k] ? `<div class="hai-the" role="group" aria-label="Đăng nhập hoặc đăng ký"><button data-a="dnmoi" data-v="0" aria-pressed="${!moi}">Đăng nhập</button><button data-a="dnmoi" data-v="1" aria-pressed="${!!moi}">Đăng ký mới</button></div>` : ''}
 ${moi ? `<p class="sau-dk">${DK[k].sau}</p>${DK[k].o.map(([x, n, g]) => oNhap(x, n, g, 'text', x === 'suc' ? 'inputmode="numeric"' : '')).join('')}` : ''}${oNhap(v.o, o.nhan, o.go, o.loai, 'autocomplete="off"')}
 <button class="b p" data-a="${moi ? 'dangky' : 'nhanma'}" ${d.dang ? 'disabled' : ''}>${d.dang ? 'Đang gửi mã' : (moi ? 'Gửi đăng ký' : 'Nhận mã đăng nhập') + ten}</button>${v.vi ? `<p class="vi-sao">${v.vi}</p>` : ''}${nhanh}${thu}
 ${DK[k] ? '' : `<p class="doi-the">${k === 'phong' ? 'Chưa có tài khoản? Hỏi quản trị của bệnh viện.<br><a href="#vao-atp">Cán bộ an toàn thực phẩm vào ở đây</a>' : k === 'atp' ? 'Chưa có tài khoản? Hỏi quản trị của bệnh viện.' : 'Số chưa có ở bệnh viện? Hỏi phòng Công tác xã hội.'}</p>`}`;
  }
  const doi = vaiVe !== k;
  vaiVe = k;
  return `<div class="vao ${k} ${k === 'atp' ? 'phong' : ''} ${doi ? 'moi-doi' : ''}"><div class="vao-hinh"><a class="vao-logo" href="#trang-chu" aria-label="K-Nối, về trang đầu">${LOGO}</a><p class="vao-mang">${MANG.find((m) => m[2].includes(k))?.[1] || 'Chuyên môn của bệnh viện'}</p><p class="vao-ten">${LUONG[k].ten}</p><p class="vao-gioi">${LUONG[k].gioi}</p>${LA_NEN}${NGUOI[k]}</div>${NN.nut()}
 <section class="the-vao" aria-live="polite"><h1>${dau[0]}</h1>${dau[1] ? `<p class="vao-phu">${dau[1]}</p>` : ''}
 ${b}
 <p class="dieu-khoan">Bằng cách tiếp tục, bạn đồng ý với <a href="#rieng-tu">Điều khoản và Quyền riêng tư</a> của K-Nối.<br>${that('sdt') ? 'Số điện thoại chỉ dùng để gửi mã đăng nhập.' : that('google') ? 'Bản chạy thử chỉ giữ thông tin trong thẻ trình duyệt này, đóng thẻ là mất. Mã qua điện thoại còn là mẫu, xin đừng điền số thật.' : 'Đây là bản chạy thử, xin đừng điền thông tin thật.'}</p><a class="ve-dau" href="#trang-chu">Về trang đầu</a></section></div>`;
};
const dnMoi = () => ({ moi: 0, ma: 0, maThu: '', luc: 0, dang: 0, xong: 0, o: {} });

/* cách này có chạy thật với vai đang chọn không */
const that = (cach) => CAU_HINH.vai.includes(S.vaiVao) && !!(cach === 'google' ? CAU_HINH.google : CAU_HINH.firebase);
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

/* ai thấy gì, không thấy gì: cùng nội dung với mục "Không thấy" của từng vai ở luong.js */
const AI_THAY = [
  ['tam', ['Độ tuổi', 'Vùng', 'Bệnh', 'Số tiền còn thiếu'], ['Tên', 'Ảnh', 'Số điện thoại', 'Quê quán', 'Ngày vào viện']],
  ['bep', ['Mã phiếu', 'Số suất', 'Loại món'], ['Tên bệnh', 'Hoàn cảnh', 'Viện phí']],
  ['xe', ['Tên gọi', 'Điểm đón', 'Loại ghế'], ['Tên bệnh', 'Hoàn cảnh', 'Viện phí']],
  ['benh', ['Phiếu cơm, vé xe của mình', 'Phần viện phí đã lo'], ['Ai đã góp tiền', 'Điểm ưu tiên']],
  ['phong', ['Hồ sơ để xét hỗ trợ', 'Căn cước gửi để xác minh'], ['Tài khoản ngân hàng của người góp']],
  ['atp', ['Giấy an toàn thực phẩm của bếp'], ['Căn cước người đại diện', 'Hồ sơ người bệnh']],
];
const dsNhan = (c, L) => `<ul class="nhan-ds ${c}">${L.map((x) => `<li>${x}</li>`).join('')}</ul>`;
V['rieng-tu'] = () =>
  H('Điều khoản và quyền riêng tư', 'Bản nháp cho bản chạy thử. Trước khi dùng với người thật, bệnh viện và người có chuyên môn pháp lý cần duyệt.') +
  `<div class="rt">
<section class="rt-lay"><h2>K-Nối lấy gì khi bạn đăng nhập</h2><div><div><h3>Có lấy</h3>${dsNhan('co', ['Tên', 'Email', 'Ảnh đại diện', 'Hoặc số điện thoại'])}</div><div><h3>Không lấy</h3>${dsNhan('khong', ['Mật khẩu', 'Danh bạ', 'Thư và tệp', 'Quyền đăng bài'])}</div></div></section>
<section class="rt-thay"><h2>Ai thấy thông tin của ai</h2><div class="rt-dau" aria-hidden="true"><span></span><span>Thấy</span><span>Không thấy</span></div>${AI_THAY.map(([k, co, khong]) => `<article class="${k === 'atp' ? 'phong' : k}"><h3><i>${matVai(k)}</i>${LUONG[k].ten}</h3><div><b>Thấy</b>${dsNhan('co', co)}</div><div><b>Không thấy</b>${dsNhan('khong', khong)}</div></article>`).join('')}<p>Nhà hảo tâm lấy xe nhà đi đón thì thấy như bác tài, và <b>không được xếp chở người mình đã góp viện phí</b>.</p></section>
<section class="rt-o hong"><h2>Người bệnh tự quyết định</h2><p><b>Tắt lúc nào cũng được</b> việc kể hoàn cảnh cho nhà hảo tâm. Cơm, xe và tiền từ quỹ bệnh viện không vì thế mà mất.</p><p>Gia đình muốn gặp nhà hảo tâm thì tích thêm một ô. <b>Khi đó tên, ảnh và số điện thoại mới hiện</b>, bỏ tích là giấu lại.</p></section>
<section class="rt-o vang"><h2>Tiền góp</h2><p>Vào thẳng <b>tài khoản bệnh viện hoặc quỹ hợp pháp</b>. K-Nối không giữ tiền và không thu phí của người bệnh hay người góp.</p></section>
<section class="rt-o troi"><h2>Xóa thông tin</h2><p>${CAU_HINH.firebase ? 'Số điện thoại, tên và email dùng để đăng nhập được giữ ở dịch vụ Firebase của Google. Mọi thứ khác chỉ nằm trong thẻ trình duyệt này.' : 'Bản chạy thử chỉ giữ thông tin trong thẻ trình duyệt này, không gửi về máy chủ của K-Nối. Riêng ảnh giấy tờ, câu hỏi cho trợ lý và lời nói thì đi qua máy chủ tới VNPT, xem các mục bên.'} <b>Đóng thẻ là mất.</b> Khi chạy thật, bạn yêu cầu xóa tài khoản ở phòng Công tác xã hội nơi đã đăng ký.</p></section>
<section class="rt-o vang"><h2>Giấy tờ để xác minh</h2><p>Ảnh căn cước, chân dung (kèm bằng lái nếu là tài xế) nằm trong thẻ trình duyệt này. Khi nhân viên bấm kiểm, ảnh đi qua máy chủ của K-Nối tới VNPT để đọc và so khuôn mặt. <b>K-Nối không lưu ảnh.</b> VNPT giữ ảnh bao lâu là theo quy định của VNPT. Bảng kê viện phí và giấy hộ nghèo: người nhà đánh dấu đồng ý rồi bấm gửi thì ảnh tới VNPT để máy đọc chữ ngay, nhân viên đối chiếu xong là xóa. Giấy an toàn thực phẩm chỉ gửi VNPT khi bếp chọn. Không muốn gửi ảnh thì đưa giấy cho nhân viên xem trực tiếp.</p></section>
<section class="rt-o xanh"><h2>Nhắn tin và khung Hỗ trợ 24/7</h2><p>Câu bạn gõ <b>K-Nối không lưu</b>, tải lại trang là hết. Câu không có sẵn lời đáp được gửi tới VNPT SmartBot để trả lời, sau khi che số điện thoại, số giấy tờ và email. Máy không tự nhận ra tên người, nên bạn đừng ghi tên. Lời nguy cấp được luật nhận ra thì không gửi cho máy mà đưa ngay tới người thật. VNPT giữ câu chat bao lâu là theo quy định của VNPT. Tin nhắn với chị Thu chỉ nằm trong các cửa sổ đang mở của trình duyệt này; bấm đọc to thì câu đó được gửi tới VNPT. Nói chuyện bằng giọng thì lời nói cũng được gửi tới VNPT để chép ra chữ, K-Nối không giữ tiếng.</p></section></div>`;
