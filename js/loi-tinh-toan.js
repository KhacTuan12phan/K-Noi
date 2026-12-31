/* Lõi tính toán: chấm điểm ưu tiên, dàn lịch bếp, ghép xe, so sánh hai cách ghép tiền. */

const C = (id) => S.cases.find((c) => c.id === id),
  cur = () => C(S.sel),
  hanh = () => C('KN-0142');
const left = (c) => Math.max(0, c.cost - c.bh - (c.benOn ? c.ben : 0) - (c.ok ? c.fund : 0) - c.got);
/* đã được xếp chỗ trên một chuyến xe thật, không phải chỉ mới đăng ký */
const coCho = (c) => !!(S.ghep && ghepXe().xe.some((v) => v.p.some((p) => p.id === c.id)));
const hetHan = (c) => {
  const d = docNgay(c.hl);
  return !d || d < hen(c.h);
};
const parts = (c) => {
  const g = left(c);
  return [
    ['Tiền còn thiếu so với thu nhập 3 tháng', 35, g ? cl(Math.max(g / (c.inc * 3), c.ok ? 0 : c.xoay)) : 0],
    ['Quãng đường và cách đi lại', 20, cl((c.km / 180) * c.di) * (c.ok && c.want.xe && coCho(c) ? 0.2 : 1)],
    [c.long?.xn ? 'Mức nặng lòng, nhân viên đã chọn' : 'Mức nặng lòng, máy tạm xếp', 25, c.dis / 10],
    ['Từng trễ hẹn, từng tính bỏ điều trị', 20, cl(c.miss * 0.3 + c.stop)],
  ];
};
const risk = (c) => Math.round(parts(c).reduce((s, p) => s + p[1] * p[2], 0));
const muc = (r) => (r >= 65 ? 'cao' : r >= 40 ? 'vừa' : 'thấp');
const quyCho = (c) =>
  Math.min(S.quy, 4 * M, Math.round((c.cost - c.bh - (c.benOn ? c.ben : 0) - c.got) / 2 / 1e5) * 1e5);
const suat = (c) => c.pp * 2 * c.days;
const bepCho = (c) => {
  const k = bepCua('case:' + c.id, dungMang()).find((x) => x.ok);
  return BEP.find((b) => 'kitchen:' + b.t === k.id);
};
const pickup = (km) => {
  let m = 17 * 60 - Math.round(((km / 45) * 60) / 15) * 15;
  return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
};
const idx = (dow) => (dow - T0.getDay() + 6) % 7; /* 0 là ngày mai: bếp cần được báo trước ít nhất một ngày */
const grid = (mv) => {
  const g = [...Array(7)].map((_, i) => {
    const q = CAU[at(i + 1).getDay()];
    return [
      { c: q, s: 0 },
      { c: Math.round(q * 0.7), s: 0 },
    ];
  });
  CA.forEach(([b, d, m, n], i) => {
    const k = mv.find((x) => x.i === i && x.st !== 'no');
    const [D, B] = k ? k.to : [idx(d), m];
    g[D][B].s += n;
  });
  S.gc.forEach((x) => x.ok && (g[x.i][x.m].s += x.n));
  return g;
};
const thieu = (g) => g.flat().reduce((s, x) => s + Math.max(0, x.c - x.s), 0),
  du = (g) => g.flat().reduce((s, x) => s + Math.max(0, x.s - x.c), 0);
/* Góp suất cơm là góp tiền gạo, thức ăn; vẫn phải có bếp nhận nấu thì bữa đó mới hết thiếu.
   p.com = {i: ngày, m: bữa, n: số suất, nau: số suất đã có bếp nhận nấu} */
const gopCom = () => S.pl.filter((p) => p.com && !p.huy);
/* số suất đã có người góp tiền mà chưa có bếp nấu; chac: chỉ tính khoản bệnh viện đã nhận */
const comChoBep = (i, m, chac = 0) => gopCom().filter((p) => p.com.i === i && p.com.m === m && (!chac || p.ok)).reduce((s, p) => s + p.com.n - p.com.nau, 0);
const thieuCom = () => grid(S.moves).flatMap((d, i) => d.map((x, m) => ({ i, m, c: x.c, n: x.c - x.s }))).filter((x) => x.n > 0);
/* bếp vừa được nhận nấu n suất: dùng khoản góp trước, ai góp trước tính trước */
const chiaChoBep = (i, m, n) =>
  gopCom().forEach((p) => {
    if (p.com.i !== i || p.com.m !== m) return;
    const v = Math.min(n, p.com.n - p.com.nau);
    p.com.nau += v;
    n -= v;
  });
const danLich = () => {
  const mv = [];
  for (let k = 0; k < 14; k++) {
    const now = thieu(grid(mv));
    let best = null;
    CA.forEach((x, i) => {
      if (mv.some((m) => m.i === i)) return;
      for (let d = 0; d < 7; d++)
        for (let m = 0; m < 2; m++) {
          const v = thieu(grid([...mv, { i, to: [d, m] }]));
          if (v < now - 40 && (!best || v < best.v)) best = { v, i, to: [d, m] };
        }
    });
    if (!best) break;
    mv.push({ i: best.i, to: best.to, st: 'cho' });
  }
  return mv;
};
const khach = () => [
  ...S.cases
    .filter((c) => c.km >= 50 && !c.flag && c.want.xe && c.di >= 1)
    .map((c) => ({ ...c, r: risk({ ...c, ok: 0 }), tam: !c.ok })),
  ...EXT,
];
/* đã góp viện phí cho ai thì không được xếp chở người đó, để hai bên vẫn không biết nhau */
const daGopCho = (v, k) => !!v.nha && S.pl.some((p) => !p.huy && p.id === k.id);
const ghepXe = () => {
  const cho = khach().sort((a, b) => b.r - a.r),
    xe = S.veh.filter((v) => !v.huy).map((v) => ({ ...v, p: [], s: 0, g: 0 })),
    G = dungMang();
  const con = cho.filter((k) => {
    /* mạng tri thức cho biết xe nào được phép chở, ở đây chỉ còn đếm chỗ */
    const duoc = xeCua('case:' + k.id, G).filter((x) => x.ok).map((x) => x.id),
      v = S.ghep && xe.find((v) => duoc.includes('vehicle:' + v.id) && v.s + k.pp <= v.seat && v.g + k.nga <= v.nga && !daGopCho(v, k));
    if (!v) return true;
    v.p.push(k);
    v.s += k.pp;
    v.g += k.nga;
    return false;
  });
  return { xe, con };
};
/* tuyến còn thiếu chỗ, tính cả khi nhân viên chưa bấm xếp xe */
const thieuXe = () => {
  const cu = S.ghep;
  S.ghep = 1;
  const { con } = ghepXe();
  S.ghep = cu;
  return con;
};
const sim = () => {
  const cs = S.cases
      .filter((c) => !c.flag)
      .map((c) => ({ c, g: c.cost - c.bh, r: risk({ ...c, ok: 0, got: 0, benOn: 0 }) })),
    P = S.pool * M,
    tot = cs.reduce((s, x) => s + x.c.sh, 0);
  const a = cs.map((x) => ({ n: x.c.n, g: x.g, v: (P * x.c.sh) / tot }));
  let r = P;
  const b = [...cs]
    .sort((x, y) => y.r - x.r)
    .map((x) => {
      const v = Math.min(r, x.g);
      r -= v;
      return { n: x.c.n, g: x.g, v };
    });
  return {
    a,
    b,
    A: a.filter((x) => x.v >= x.g - 1).length,
    B: b.filter((x) => x.v >= x.g - 1).length,
    du: a.reduce((s, x) => s + Math.max(0, x.v - x.g), 0),
    n: cs.length,
  };
};
/* Yêu cầu gọi lại: mỗi ca chỉ giữ một thẻ đang mở, lý do mới gộp vào thẻ đó. */
const goiDang = (id) => S.goi.find((g) => g.id === id && !g.xong);
const xinGoi = (id, ly, khan = 0) => {
  const g = goiDang(id);
  if (!g) S.goi.unshift({ id, t: gio(), ly: [ly], khan, xong: 0 });
  else {
    if (!g.ly.includes(ly)) g.ly.push(ly);
    if (khan) g.khan = 1;
  }
};
/* Lời nói nguy cấp tính là 10. Mức nặng lòng từ 9, hoặc từ 7 kèm ý định dừng, thì báo khẩn. Ngưỡng này cần chuyên gia tâm lý duyệt. */
const canKhan = (c) => c.dis >= 9 || (c.dis >= 7 && c.stop >= 1);
/* Bếp quét phiếu: chỉ nhận phiếu có thật, đã duyệt phần cơm, và chưa nhận suất của bữa này. */
const quetPhieu = (ma) => {
  const c = S.cases.find((x) => x.mc === ma);
  if (!c) return { ok: 0, t: `Phiếu ${ma} không có trong hệ thống` };
  if (!c.ok || !c.want.com) return { ok: 0, t: `Phiếu ${ma} chưa được duyệt` };
  if (c.nhan) return { ok: 0, t: `Phiếu ${ma} đã nhận suất bữa này` };
  c.nhan = 1;
  return { ok: 1, t: `Phiếu ${ma} hợp lệ, ${c.pp} suất món ${c.diet}` };
};
const log = (m, i, o, r = 0) => S.log.unshift({ t: gio(), m, i, o, r });
