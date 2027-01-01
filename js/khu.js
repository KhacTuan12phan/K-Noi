/* Năm vai, năm khu riêng. Người ở khu này không thấy menu, số liệu hay câu chữ của khu khác. */

const BT = {
  ca: 'M4 5h12M4 10h12M4 15h7',
  bep: 'M2.5 9.5h15c0 4.5-3 7-5.5 7H8c-2.5 0-5.5-2.5-5.5-7zM7 6.5c0-1.5 1-1.5 1-3M11.5 6.5c0-1.5 1-1.5 1-3',
  xe: 'M2.5 5h11l4 4.5V14h-15zM2.5 9.5h15M8.5 5v4.5M5 14v2M15 14v2',
  phi: 'M4.5 2.5h11v15l-2.7-1.8L10 17.5l-2.8-1.8-2.7 1.8zM7.5 7h5M7.5 10.5h5',
  bao: 'M3.5 16.5v-5M8 16.5v-9M12.5 16.5v-6M17 16.5v-13',
  mang: 'M5.2 9L14 4.7M5.2 11l8.8 4.3M3.2 12.2a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4zM16 6a2.2 2.2 0 1 0 0-4.4A2.2 2.2 0 0 0 16 6zM16 18.4a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4z',
  nguoi: 'M10 9.5a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4zM3.5 17c.5-3.5 3-5 6.5-5s6 1.5 6.5 5',
  tam: 'M10 16.5C5 13 2.5 10.5 2.5 7.5c0-4 5.5-5 7.5-1.5 2-3.5 7.5-2.5 7.5 1.5 0 3-2.5 5.5-7.5 9z',
  lai: 'M10 17.5a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15zM10 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM3 8.5l5.2.7M17 8.5l-5.2.7M10 12v5',
  hoi: 'M10 17.5a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15zM7.8 7.8a2.2 2.2 0 1 1 3 2c-.6.3-.8.7-.8 1.4M10 13.8v.2',
  ai: 'M5.5 5.5h9v9h-9zM8 5.5v-3M12 5.5v-3M8 17.5v-3M12 17.5v-3M5.5 8h-3M5.5 12h-3M17.5 8h-3M17.5 12h-3',
  so: 'M5 3h10v14H5zM7.5 7h5M7.5 10h5M7.5 13h3',
  doi: 'M7 9.5a2.7 2.7 0 1 0 0-5.4 2.7 2.7 0 0 0 0 5.4zM1.8 16c.4-3 2.4-4.3 5.2-4.3s4.8 1.3 5.2 4.3M13 4.3a2.6 2.6 0 0 1 0 5M14.8 12c2 .5 3.1 1.8 3.4 4',
  vai: 'M4 7h11l-3-3M16 13H5l3 3',
  tin: 'M3 4h14v9H9l-4 3.500V13H3zM6.500 7.500h7M6.500 10h4',
  khoa: 'M5 9h10v7.500H5zM7 9V6.500a3 3 0 0 1 6 0V9',
  ra: 'M8 3.500H4v13h4M8.500 10H17M13.500 6.500L17 10l-3.500 3.500',
  menu: 'M3.5 5.5h13M3.5 10h13M3.5 14.5h13',
};
const net = (k) => `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${BT[k]}"/></svg>`;

/* man: [địa chỉ, tên trong menu, hình, tên ngắn trên điện thoại, số đếm]. gon: khu chỉ có một hai màn hình, không cần thanh bên. */
const KHU = {
  benh: { ten: 'Người bệnh và người nhà', gon: 1, man: [['nguoi-benh', 'Người bệnh', 'nguoi']] },
  tam: { ten: 'Nhà hảo tâm', gon: 1, man: [['nha-hao-tam', 'Nhà hảo tâm', 'tam']] },
  bep: { ten: 'Bếp 0đ', gon: 1, man: [['bep-0d', 'Bếp 0đ', 'bep']] },
  xe: { ten: 'Xe 0đ', gon: 1, man: [['xe-0d', 'Xe 0đ', 'lai']] },
  phong: {
    ten: 'Phòng Công tác xã hội',
    man: [
      ['ca', 'Người cần giúp', 'ca', 'Cần giúp', () => S.cases.filter((c) => (!c.ok && risk(c) >= 65) || goiDang(c.id)).length],
      ['tin-nhan', 'Tin nhắn', 'tin', 'Tin nhắn', () => ntChuaDoc()],
      ['bep', 'Lịch bếp 0đ', 'bep', 'Lịch bếp', () => S.moves.filter((m) => m.st === 'cho').length + S.gc.filter((x) => !x.ok && !x.huy).length],
      ['xe', 'Chuyến xe 0đ', 'xe', 'Chuyến xe', () => S.veh.filter((v) => !v.ok && !v.huy).length],
      ['vien-phi', 'Viện phí', 'phi', 'Viện phí', () => S.pl.filter((p) => !p.ok && !p.huy).length],
      ['bao-cao', 'Báo cáo', 'bao', 'Báo cáo'],
      ['mang', 'Căn cứ xét hỗ trợ', 'mang', 'Căn cứ'],
    ],
  },
  /* không thuộc năm vai: chuyên môn của bệnh viện, chỉ duyệt an toàn thực phẩm của bếp */
  atp: { ten: 'An toàn thực phẩm', gon: 1, man: [['an-toan', 'Duyệt an toàn thực phẩm', 'so']] },
  duan: {
    ten: 'Về dự án',
    man: [
      ['luong', 'Năm vai, năm luồng', 'vai', 'Năm vai'],
      ['vi-sao', 'Vì sao cần K-Nối', 'hoi', 'Vì sao'],
      ['ai', 'AI làm việc gì', 'ai', 'AI'],
      ['mang', 'Mạng tri thức', 'mang', 'Mạng'],
      ['nhat-ky', 'Nhật ký xử lý', 'so', 'Nhật ký'],
      ['rieng-tu', 'Điều khoản, riêng tư', 'khoa', 'Riêng tư'],
      ['doi-ngu', 'Đội ngũ', 'doi', 'Đội ngũ'],
    ],
  },
};
const DIA_CHI_CU = { 'doi-tac': 'bep-0d', 'nha-bep': 'bep-0d', 'nha-xe': 'xe-0d' }; /* đường dẫn của bản trước, giữ để liên kết cũ không hỏng */
let khu = '';
/* màn hình thuộc hai khu thì ở lại khu đang đứng */
const khuCua = (k) => (KHU[khu]?.man.some((m) => m[0] === k) ? khu : Object.keys(KHU).find((x) => KHU[x].man.some((m) => m[0] === k)) || '');

const LOGO = '<svg viewBox="0 -30 309 132" aria-hidden="true"><use href="#lk"/></svg>';
/* góc tài khoản: đang đăng nhập thì có tên và nút ra, chưa thì có lối đăng nhập đúng vai. Đang kể chuyện thì chỉ để lối đổi vai. */
const taiKhoan = () =>
  S.ke || khu === 'duan'
    ? `<a class="doi-vai-nut" href="#vai">${net('vai')}<span>Đổi vai</span></a>`
    : S.tk?.vai === khu
      ? `<span class="ten-tk">${S.tk.anh ? `<img src="${E(S.tk.anh)}" alt="" width="28" height="28" referrerpolicy="no-referrer">` : ''}${E(S.tk.ten)}</span><button class="doi-vai-nut" data-a="thoattk">${net('ra')}<span>Đăng xuất</span></button>`
      : `<a class="doi-vai-nut" href="#vao-${khu}">${net('nguoi')}<span>Đăng nhập</span></a>`;
/* vẽ thanh trên, thanh bên và thanh dưới đúng theo khu */
const veKhung = (k) => {
  const x = KHU[khu],
    b = document.body.classList;
  b.toggle('o-nha', k === 'trang-chu');
  b.toggle('o-doi', k === 'doi-ngu');
  b.toggle('o-vao', k === 'dang-nhap');
  b.toggle('khu-gon', !!x?.gon);
  b.toggle('khu-lam', khu === 'phong');
  b.toggle('dang-ke', !!S.ke && !!x);
  if (!x) return ['#tren', '#menu', '#day'].forEach((e) => ($(e).innerHTML = ''));
  const lk = (m, ten) => {
    const n = m[4]?.() || 0;
    return `<a href="#${m[0]}" ${m[0] === k ? 'aria-current="page"' : ''}>${net(m[2])}<span>${ten}</span>${n ? `<i>${n}</i>` : ''}</a>`;
  };
  $('#tren').innerHTML = `<a class="ve-nha" href="#trang-chu" aria-label="K-Nối, về trang đầu">${LOGO}</a><b>${x.ten}</b>${x.gon && x.man.length > 1 ? `<nav aria-label="Các màn hình của ${thuong(x.ten)}">${x.man.map((m) => lk(m, m[1])).join('')}</nav>` : ''}${NN.nut()}${taiKhoan()}`;
  $('#menu').innerHTML = x.gon
    ? ''
    : `<a class="logo" href="#trang-chu" aria-label="K-Nối, về trang đầu">${LOGO}</a><b>${x.ten}</b>${x.man.map((m) => lk(m, m[1])).join('')}<p>Bản chạy thử, dùng dữ liệu mẫu.</p>${NN.nut()}${taiKhoan()}${khu === 'phong' ? '<button data-a="reset">Làm lại từ đầu</button>' : ''}`;
  $('#day').innerHTML = x.gon
    ? ''
    : x.man.slice(0, 4).map((m) => lk(m, m[3])).join('') +
      `<button data-a="menu" id="nut-menu" aria-expanded="${b.contains('mo-menu')}" aria-controls="menu">${net('menu')}<span>Thêm</span></button>`;
};
