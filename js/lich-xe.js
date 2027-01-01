/* Theo dõi chuyến xe 0đ trên bản đồ: xe chạy theo đường thật, dừng đón và điểm danh từng người.
   Bản chạy thử mô phỏng vị trí xe. Khi triển khai, vị trí lấy từ điện thoại tài xế. */

/* Tọa độ gần đúng của trung tâm nơi đón, không phải nhà người bệnh */
const TOA = {
  'Bù Đăng': [11.804, 107.229],
  'Nghĩa Trung': [11.708, 107.121],
  'Đồng Xoài': [11.527, 106.892],
  'Phú Giáo': [11.293, 106.794],
  'Tân Biên': [11.544, 106.003],
  'Tân Ninh': [11.314, 106.097],
  'Gò Dầu': [11.083, 106.266],
  'Vũng Tàu': [10.36, 107.085],
  'Bà Rịa': [10.497, 107.169],
  'Phú Mỹ': [10.588, 107.053],
};
const VIEN = [10.8704, 106.8093]; /* Bệnh viện Ung Bướu TP.HCM cơ sở II, đường 400, phường Tăng Nhơn Phú */
/* Đường ô tô lấy từ OSRM, dữ liệu © OpenStreetMap, đã giản lược */
const DUONG = {
  QL14: '11.804,107.229 11.809,107.23 11.812,107.239 11.798,107.212 11.797,107.188 11.762,107.159 11.747,107.158 11.736,107.145 11.725,107.139 11.712,107.14 11.708,107.121 11.709,107.099 11.688,107.08 11.683,107.067 11.669,107.065 11.649,107.054 11.644,107.044 11.62,107.03 11.604,107.006 11.601,106.989 11.584,106.976 11.556,106.945 11.539,106.916 11.538,106.902 11.527,106.892 11.517,106.894 11.506,106.887 11.464,106.883 11.438,106.864 11.412,106.851 11.403,106.83 11.386,106.825 11.367,106.833 11.334,106.821 11.319,106.822 11.293,106.794 11.276,106.787 11.256,106.758 11.249,106.759 11.244,106.756 11.236,106.736 11.215,106.721 11.185,106.723 11.182,106.731 11.155,106.743 11.131,106.743 11.121,106.747 11.094,106.776 11.062,106.797 11.052,106.782 11.044,106.778 11.029,106.775 11.019,106.777 11.001,106.765 10.992,106.765 10.987,106.77 10.977,106.765 10.967,106.78 10.951,106.787 10.943,106.804 10.926,106.806 10.913,106.797 10.898,106.82 10.89,106.821 10.871,106.809',
  QL22: '11.544,106.003 11.499,106.019 11.371,106.048 11.329,106.08 11.314,106.097 11.297,106.106 11.279,106.107 11.264,106.118 11.251,106.12 11.241,106.137 11.219,106.151 11.19,106.152 11.184,106.163 11.184,106.183 11.156,106.237 11.103,106.261 11.083,106.266 11.075,106.277 11.058,106.325 11.045,106.341 11.048,106.352 11.033,106.364 11.003,106.435 10.981,106.464 10.934,106.551 10.842,106.615 10.862,106.65 10.859,106.71 10.876,106.754 10.867,106.791 10.861,106.795 10.871,106.809',
  QL51: '10.36,107.085 10.363,107.082 10.368,107.085 10.364,107.097 10.378,107.106 10.411,107.157 10.438,107.162 10.448,107.173 10.472,107.168 10.487,107.175 10.492,107.168 10.497,107.169 10.501,107.154 10.498,107.107 10.503,107.094 10.568,107.057 10.588,107.053 10.617,107.057 10.673,107.031 10.724,106.997 10.736,106.981 10.756,106.964 10.766,106.959 10.786,106.895 10.786,106.846 10.797,106.793 10.82,106.791 10.839,106.812 10.858,106.788 10.871,106.809',
};
Object.keys(DUONG).forEach((k) => (DUONG[k] = DUONG[k].split(' ').map((p) => p.split(',').map(Number))));

const tramXe = (v) => {
  const m = {};
  v.p.forEach((k) => (m[k.don] ??= { t: k.don, km: k.km, p: [] }).p.push(k));
  return Object.values(m).sort((a, b) => b.km - a.km);
};
const daLen = (v) => v.p.filter((k) => S.picked[k.id]).reduce((s, k) => s + k.pp, 0);
/* số thứ tự điểm xe phải tới tiếp theo, bằng số điểm đón khi chỉ còn về viện */
const dich = (v) => {
  const t = tramXe(v),
    i = t.findIndex((s) => s.p.some((k) => !S.picked[k.id] && !S.tre[k.id]));
  return i < 0 ? t.length : i;
};
const kc = (a, b) => Math.hypot(a[0] - b[0], (a[1] - b[1]) * 0.94);
/* cắt đường thành từng chặng giữa hai điểm đón */
const chang = (v) => {
  const g = DUONG[v.tuyen],
    gan = (p) => g.reduce((m, q, i) => (kc(q, p) < kc(g[m], p) ? i : m), 0),
    d = [...tramXe(v).map((s) => gan(TOA[s.t])), g.length - 1];
  return d.slice(1).map((e, i) => g.slice(d[i], e + 1));
};
/* vị trí và hướng xe tại q: phần nguyên là chặng, phần lẻ là đoạn đã đi trong chặng */
const xeO = (cs, q) => {
  const i = Math.min(Math.floor(q), cs.length - 1),
    c = cs[i],
    dai = c.slice(1).map((p, j) => kc(p, c[j]));
  let x = (q - i) * dai.reduce((a, b) => a + b, 0),
    j = 0;
  while (j < dai.length - 1 && x > dai[j]) x -= dai[j++];
  const f = Math.min(1, x / (dai[j] || 1)),
    [a, b] = [c[j], c[j + 1]],
    p = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  return { p, goc: (Math.atan2((b[1] - a[1]) * 0.94, b[0] - a[0]) * 180) / Math.PI, qua: [...cs.slice(0, i).flat(), ...c.slice(0, j + 1), p] };
};
const phut = (t) => +t.slice(0, 2) * 60 + +t.slice(3);
const tinXe = (v) => {
  const t = tramXe(v),
    n = t.length,
    q = S.viTri[v.id] || 0,
    d = dich(v),
    km = (i) => (i < n ? t[i].km : 0),
    g = (i) => phut(i < n ? pickup(t[i].km) : '17:00'),
    i = Math.min(Math.floor(q), n - 1),
    f = q - i,
    con = Math.max(0, Math.round(km(i) + (km(i + 1) - km(i)) * f - km(d))),
    bay = Math.round(g(i) + (g(i + 1) - g(i)) * f),
    hm = (m) => String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'),
    ten = d < n ? t[d].t : 'bệnh viện';
  return S.toi[v.id]
    ? { a: 'Xe đã tới Bệnh viện Ung bướu cơ sở II', b: `${daLen(v)} người đã xuống xe`, gio: '17:00' }
    : q >= d
      ? { a: d < n ? `Đang đón khách tại ${ten}` : 'Xe đang vào viện', b: `Giờ đón ${hm(g(d))}`, gio: hm(bay) }
      : { a: `Xe đang tới ${ten}`, b: `Còn ${con} km, tới lúc ${hm(g(d))}`, gio: hm(bay) };
};

const hangKhach = (v, s, k) => {
          const r = S.picked[k.id],
            t = S.tre[k.id];
          return `<li><span><b>${k.n}</b><small>${[k.pp > 1 ? `đi cùng ${k.pp - 1} người nhà` : 'đi một mình', k.nga ? 'cần ghế ngả' : '', k.tam ? 'giữ chỗ tạm' : ''].filter(Boolean).join(', ')}</small></span>${
            r
              ? `<button class="da" data-id="len-${k.id}" data-a="len" data-v="${k.id}" data-k="${v.id}" aria-label="Bỏ điểm danh ${k.n}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10.500l4 4 8-9"/></svg>Lên xe ${pickup(s.km)}</button>`
              : `<span class="nut-dd"><button class="b p" data-id="len-${k.id}" data-a="len" data-v="${k.id}" data-k="${v.id}" aria-label="${k.n} đã lên xe">Đã lên xe</button>${t ? '<b class="hi">Chưa tới, chị Thu đang gọi</b>' : `<button class="b" data-id="tre-${k.id}" data-a="tre" data-v="${k.id}" data-k="${v.id}" aria-label="${k.n} chưa tới">Chưa tới</button>`}</span>`
          }</li>`;
        };

const lichDon = (v) => {
  const tr = tramXe(v),
    len = daLen(v),
    ke = tr.find((s) => s.p.some((k) => !S.picked[k.id] && !S.tre[k.id])),
    toi = S.toi[v.id];
  return `<ol class="lich">${tr
    .map((s) => {
      const xong = s.p.every((k) => S.picked[k.id] || S.tre[k.id]);
      return `<li class="${xong ? 'xong' : s === ke ? 'ke' : ''}"><time>${pickup(s.km)}</time><div><h3>${s.t}</h3><small>Cách viện ${s.km} km</small><ul>${s.p
        .map((k) => hangKhach(v, s, k))
        .join('')}</ul></div></li>`;
    })
    .join('')}<li class="${toi ? 'xong' : ke ? '' : 'ke'}"><time>17:00</time><div><h3>Bệnh viện Ung bướu cơ sở II</h3>${toi ? `<small>${len} người đã vào khu lưu trú, sáng hôm sau vào khám.</small>` : `<small>Nghỉ lại một đêm, sáng hôm sau vào khám.</small>`}</div></li></ol>`;
};
const bangXe = (v) => {
  const t = tramXe(v),
    s = t[dich(v)],
    x = tinXe(v),
    toi = S.toi[v.id];
  return `<p class="tt"><b data-tt="a">${x.a}</b><span data-tt="b">${x.b}</span></p>
${oLoiXe(v.id)}
<div class="tai">${mat(MAT.tai)}<div><b>Tài xế tình nguyện</b><small>${v.t}, ${chuXe(v)}</small></div></div>
<p class="dem"><b>${daLen(v)}/${v.s}</b> người đã lên xe</p>
${s ? `<h3>Đón tại ${s.t}</h3><ul>${s.p.map((k) => hangKhach(v, s, k)).join('')}</ul>` : `<p>${toi ? 'Mọi người nghỉ tại khu lưu trú, sáng hôm sau vào khám.' : 'Đã đón đủ, xe đang về viện.'}</p>`}
<button class="b p chay" id="chay-${v.id}" data-a="chay" data-k="${v.id}">${toi ? 'Xem lại chuyến xe' : S.chay[v.id] === 1 ? 'Tạm dừng' : 'Cho xe chạy thử'}</button>`;
};
/* xe nhà mang tên người góp, có thể là tên tự gõ hoặc tên từ Google nên phải lọc ký tự lạ */
const chuXe = (v) => (v.nha ? 'xe nhà của ' + E(goiThuong(v.own)) : v.own);
const theXe = (v) => {
  const d = tramXe(v).map((s) => TOA[s.t].join(',')),
    q = encodeURIComponent,
    mo = `https://www.google.com/maps/dir/?api=1&origin=${q(d[0])}&destination=${q(VIEN.join(','))}${d[1] ? '&waypoints=' + q(d.slice(1).join('|')) : ''}&travelmode=driving`;
  return `<article class="trip"><h2>${TUYEN[v.tuyen]}, ${thuong(dm(truoc(v.h)))}</h2><small>${v.t}, ${chuXe(v)}. ${v.s}/${v.seat} ghế, ${v.g}/${v.nga} ghế ngả.</small>
<div class="theo-doi"><div class="khung"><div class="ban-do" id="bd-${v.id}" data-k="${v.id}" role="region" aria-label="Bản đồ chuyến xe ${TUYEN[v.tuyen]}"></div><span class="cham">Chạm vào bản đồ để kéo</span><b class="dong-ho" data-gio="${v.id}">${tinXe(v).gio}</b><div class="nut-bd"><button data-a="ngam" data-k="${v.id}" data-v="0">Toàn tuyến</button><button data-a="ngam" data-k="${v.id}" data-v="1">Theo xe</button>${NN.tieng() === 'en' ? '' : `<button data-a="tiengxe">${GIONG_XE.dangCam() ? 'Bật tiếng' : 'Tắt tiếng'}</button>`}</div></div><aside id="bang-${v.id}">${bangXe(v)}</aside></div>
<div class="duoi"><a class="b" href="${mo}" target="_blank" rel="noopener">Mở chỉ đường trong Google Maps</a><small>Vị trí xe trong bản chạy thử là mô phỏng. Google Maps chỉ nhận điểm đón, không nhận tên ai.</small></div>
<details><summary>Xem cả lịch đón và điểm danh</summary><div id="lich-${v.id}">${lichDon(v)}</div></details></article>`;
};

/* xe 16 chỗ nhìn từ trên xuống, đầu xe hướng lên */
const XE_TREN =
  '<svg viewBox="0 0 34 64" aria-hidden="true"><rect x="1" y="14" width="4" height="7" rx="2" fill="#173a30"/><rect x="29" y="14" width="4" height="7" rx="2" fill="#173a30"/><rect x="3" y="2" width="28" height="60" rx="9" fill="#fff" stroke="#0b7a5b" stroke-width="2"/><path d="M7 17c0-6 4-8 10-8s10 2 10 8l-2 4H9z" fill="#24483d"/><rect x="7" y="23" width="20" height="30" rx="4" fill="#0b7a5b"/><path d="M17 45c-5-3.600-7-6-7-9a3.800 3.800 0 0 1 7-2 3.800 3.800 0 0 1 7 2c0 3-2 5.400-7 9z" fill="#ffb45e"/><path d="M9 56h16l-1 3H10z" fill="#24483d"/><path d="M6 6l4-2M28 6l-4-2" stroke="#ffd37a" stroke-width="3" stroke-linecap="round"/></svg>';
const BD = {}; /* bản đồ đang mở, theo mã xe */
let taiL;
const taiLeaflet = () =>
  (taiL ??= new Promise((ok, hong) => {
    const goc = 'https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet',
      c = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: goc + '.css', crossOrigin: '', integrity: 'sha384-sHL9NAb7lN7rfvG5lfHpm643Xkcjzp4jFvuavGOndn6pjVqS6ny56CAt3nsEVT4H' }),
      j = Object.assign(document.createElement('script'), { src: goc + '.js', crossOrigin: '', integrity: 'sha384-cxOPjt7s7Iz04uaHJceBmS+qpjv2JkIHNVcuOrM+YHwZOmJGBXI00mdUXEq65HTH' });
    let n = 0;
    c.onload = j.onload = () => ++n === 2 && ok();
    c.onerror = j.onerror = () => ((taiL = null), hong());
    document.head.append(c, j);
  }));
const xeTheo = (id) => ghepXe().xe.find((x) => x.id === id);
const moBanDo = async () => {
  if (!$('.ban-do')) return chayXe(); /* màn hình bác tài không có bản đồ nhưng xe vẫn chạy */
  try {
    await taiLeaflet();
  } catch {
    document.querySelectorAll('.ban-do').forEach((e) => (e.innerHTML = '<p>Chưa tải được bản đồ. Kiểm tra kết nối mạng rồi mở lại trang này.</p>'));
    return;
  }
  document.querySelectorAll('.ban-do').forEach((e) => {
    if (e._leaflet_id) return;
    const v = xeTheo(e.dataset.k),
      cs = chang(v),
      m = L.map(e, { scrollWheelZoom: false, dragging: !L.Browser.mobile, minZoom: 8, maxZoom: 14, maxBounds: [[8.800, 104.200], [13.400, 109]], maxBoundsViscosity: 1 });
    BD[v.id]?.m.remove();
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(m);
    m.attributionControl.setPrefix('');
    m.fitBounds(cs.flat(), { paddingTopLeft: [40, 46], paddingBottomRight: [185, 40] });
    L.polyline(cs.flat(), { color: '#fff', weight: 9 }).addTo(m);
    L.polyline(cs.flat(), { color: '#74b8a2', weight: 5 }).addTo(m);
    const qua = L.polyline([], { color: '#0b7a5b', weight: 6 }).addTo(m);
    const cho = tramXe(v).map((s, i) =>
      L.marker(cs[i][0], { icon: L.divIcon({ className: 'tram', html: `<i></i><span>${s.t} <b>${pickup(s.km)}</b></span>`, iconSize: [0, 0] }), interactive: false }).addTo(m),
    );
    L.marker(VIEN, { icon: L.divIcon({ className: 'tram vien', html: '<i></i><span>BV Ung bướu cơ sở II <b>17:00</b></span>', iconSize: [0, 0] }), interactive: false }).addTo(m);
    const xe = L.marker(cs[0][0], { icon: L.divIcon({ className: 'xe-bd', html: `<u></u><div>${XE_TREN}</div>`, iconSize: [0, 0] }), interactive: false, zIndexOffset: 900 }).addTo(m);
    /* điện thoại: vuốt qua bản đồ vẫn cuộn trang, chạm một cái mới kéo được bản đồ */
    if (L.Browser.mobile) m.on('click', () => (m.dragging.enable(), e.parentNode.classList.add('keo')));
    m.on('dragstart', () => (BD[v.id].theo = 0));
    BD[v.id] = { m, cs, qua, xe, cho, theo: 0 };
    datXe(v);
  });
  chayXe();
};
const datXe = (v) => {
  const b = BD[v.id];
  if (!b) return;
  const q = S.viTri[v.id] || 0,
    o = xeO(b.cs, q),
    x = tinXe(v),
    bang = $('#bang-' + v.id);
  b.xe.setLatLng(o.p);
  b.xe.getElement().querySelector('div').style.transform = `rotate(${o.goc}deg)`;
  b.xe.getElement().classList.toggle('dung', !(q < dich(v)));
  b.qua.setLatLngs(o.qua);
  b.cho.forEach((c, i) => c.getElement().classList.toggle('xong', i < dich(v)));
  $(`[data-gio="${v.id}"]`).textContent = x.gio;
  bang.querySelector('[data-tt=a]').textContent = x.a;
  bang.querySelector('[data-tt=b]').textContent = x.b;
  return o;
};
/* chuyến trên điện thoại bác tài: chỉ đổi chữ và vạch đường, không vẽ lại cả màn hình */
const datDon = (v, e) => {
  const x = tinXe(v);
  for (const [o, t] of [['[data-tt=a]', x.a], ['[data-tt=b]', x.b], ['.xc-gio', x.gio]]) {
    const c = e.querySelector(o);
    if (c.textContent !== t) c.textContent = t;
  }
  e.querySelector('.xc-duong i').style.width = ((S.viTri[v.id] || 0) / tramXe(v).length) * 100 + '%';
};
const LUC = {}; /* xe nào được làm việc kế tiếp lúc nào */
let khung = 0,
  truocDo = 0;
const chayXe = () => {
  if (khung || !Object.values(S.chay).some(Boolean)) return;
  truocDo = performance.now();
  khung = requestAnimationFrame(nhip);
};
const nhip = (t) => {
  khung = 0;
  const dt = Math.max(0, Math.min(0.1, (t - truocDo) / 1000));
  truocDo = t;
  if (!$('.ban-do, .xe-chay')) return; /* rời màn hình thì xe đứng chờ */
  Object.keys(S.chay).forEach((id) => {
    const v = xeTheo(id),
      b = $('#bd-' + id) && BD[id],
      don = $(`.xe-chay[data-k="${id}"]`),
      x = (LUC[id] ??= { luc: 0 });
    if (!S.chay[id] || !(b || don) || !v?.p.length) return;
    const tr = tramXe(v),
      n = tr.length,
      d = dich(v),
      q = Math.min(d, S.viTri[id] || 0);
    S.viTri[id] = q;
    GIONG_XE.theo(v);
    const doc = GIONG_XE.con(id);
    if (q < d) {
      const i = Math.floor(q),
        km = tr[i].km - (tr[i + 1]?.km || 0);
      /* câu đang đọc dài hơn đoạn đường thì xe đi chậm lại, để tới nơi là vừa đọc xong */
      S.viTri[id] = Math.min(d, q + dt * Math.min(1 / Math.max(4, km / 7), doc ? (d - q) / (doc + 0.4) : 1));
      x.luc = t + 900;
      if (don) datDon(v, don);
      const o = b && datXe(v);
      if (b?.theo && !(t < b.lia)) {
        b.lia = t + 600;
        b.m.panTo(o.p, { duration: 0.6, easeLinearity: 1 });
      }
    } else if (d === n) {
      S.chay[id] = 0;
      if (!b) return draw(); /* tới viện thì bác tài tự bấm Tới viện rồi để báo phòng */
      S.toi[id] = 1;
      veLich({ k: id });
    } else if (!b) datDon(v, don); /* chờ bác tài đánh dấu từng người lên xe */
    else if (S.chay[id] === 2) S.chay[id] = 0;
    else if (doc) x.luc = t + 500; /* đọc tên khách xong mới điểm danh */
    else if (t > x.luc) {
      x.luc = t + 900;
      S.picked[tr[d].p.find((k) => !S.picked[k.id] && !S.tre[k.id]).id] = true;
      veLich({ k: id });
    }
  });
  chayXe();
};
const ngamXe = (id, theo) => {
  const b = BD[id];
  if (!b) return;
  b.theo = theo;
  if (theo) b.m.setView(b.xe.getLatLng(), 10);
  else b.m.fitBounds(b.cs.flat(), { paddingTopLeft: [40, 46], paddingBottomRight: [185, 40] });
};
/* điểm danh chỉ vẽ lại bảng và lịch, không tải lại bản đồ */
const veLich = (d, id) => {
  const v = xeTheo(d.k),
    a = id || document.activeElement?.dataset.id || document.activeElement?.id,
    trong = document.activeElement?.closest('details');
  if ((S.viTri[d.k] || 0) > dich(v)) S.viTri[d.k] = dich(v);
  $('#bang-' + d.k).innerHTML = bangXe(v);
  $('#lich-' + d.k).innerHTML = lichDon(v);
  datXe(v);
  if (a) ((trong && document.querySelector(`#lich-${d.k} [data-id="${a}"]`)) || document.querySelector(`[data-id="${a}"]`) || document.getElementById(a))?.focus({ preventScroll: true });
};
/* cuộn trang đi chỗ khác thì khóa kéo lại, để lần vuốt sau không mắc trong bản đồ */
addEventListener(
  'scroll',
  () =>
    Object.values(BD).forEach(({ m }) => {
      const e = m.getContainer();
      if (!e.parentNode?.classList.contains('keo')) return;
      const r = e.getBoundingClientRect();
      if (r.bottom > 80 && r.top < innerHeight - 160) return;
      m.dragging.disable();
      e.parentNode.classList.remove('keo');
    }),
  { passive: true },
);
