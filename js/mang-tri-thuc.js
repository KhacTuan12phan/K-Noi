/* Mạng ngữ nghĩa trên web: cùng tri thức và cùng luật suy luận với server/knoi/graph.py. */

const iso = (d) => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
const ngay = (s) => s.split('-').reverse().map(Number).join('/');
const conHan = (t, on) => (!t.tu || t.tu <= on) && (!t.den || on <= t.den);

/* nut: id sang {k: loại, t: tên}. canh: [từ, quan hệ, đến, thuộc tính] */
const dungMang = () => {
  const nut = new Map(),
    canh = [],
    them = (id, k, t, x = {}) => (nut.has(id) || nut.set(id, { k, t, ...x }), id),
    noi = (a, r, b, x = {}) => {
      const [, tu, den] = TT.relations[r];
      if (nut.get(a).k !== tu || ![den].flat().includes(nut.get(b).k)) throw new Error(`Quan hệ ${r} nối sai loại nút`);
      canh.push([a, r, b, x]);
    },
    benh = (t) => them('dx:' + t, 'diagnosis', t[0].toUpperCase() + t.slice(1)),
    ngayHen = (n) => them('day:' + iso(at(n)), 'day', ngay(iso(at(n)))),
    tuyen = (t) => them('route:' + t, 'route', TT.routes[t]),
    mon = (t) => them('diet:' + t, 'diet', t);

  Object.entries(TT.groups).forEach(([k, t]) => them('group:' + k, 'group', t));
  Object.entries(TT.costs).forEach(([k, t]) => them('cost:' + k, 'cost', t));
  Object.entries(TT.papers).forEach(([t, g]) => noi(them('paper:' + t, 'paper', t), 'proves', 'group:' + g));
  TT.clauses.forEach((c) => {
    const id = them('clause:' + c.id, 'clause', c.label, { muc: c.rate, can: c.basis, url: c.url });
    noi('group:' + c.group, 'entitled', id, { tu: c.from, den: c.to });
    noi(id, 'reduces', 'cost:copay');
  });
  TT.clauses.filter((c) => c.replaces).forEach((c) => noi('clause:' + c.id, 'replaces', 'clause:' + c.replaces));
  TT.sources.forEach((s) => {
    const id = them('source:' + s.id, 'source', s.label, { dongY: s.needs_consent });
    s.pays.forEach((k) => noi(id, 'pays', 'cost:' + k));
    s.accepts.forEach((r) => noi(id, 'accepts', r.startsWith('dx:') ? benh(r.slice(3)) : r));
  });
  Object.entries(TT.supports).forEach(([k, t]) => them('support:' + k, 'support', t));
  Object.entries(TT.signals).forEach(([k, [t, v]]) => {
    them('signal:' + k, 'signal', t);
    v.forEach((s) => noi('signal:' + k, 'calls_for', 'support:' + s));
  });
  /* dịch vụ VNPT chỉ đưa thông tin vào mạng, luật suy luận không đi qua các nút này */
  Object.entries(TT.services).forEach(([k, s]) => {
    const id = them('service:' + k, 'service', s.label);
    Object.entries(s.links).forEach(([r, L]) => L.forEach((x) => noi(id, r, x)));
  });
  const kiem = (id) => Object.entries(TT.services).forEach(([k, s]) => s.every?.includes(nut.get(id).k) && noi('service:' + k, 'verifies', id));

  BEP.forEach((b) => {
    const id = them('kitchen:' + b.t, 'kitchen', b.t);
    b.mon.forEach((m) => noi(id, 'cooks', mon(m)));
    kiem(id);
  });
  S.veh.forEach((v) => {
    const id = them('vehicle:' + v.id, 'vehicle', v.t, { nga: v.nga, ok: v.ok });
    noi(id, 'serves', tuyen(v.tuyen));
    noi(id, 'runs_for', ngayHen(v.h));
    kiem(id);
  });
  S.cases.forEach((c) => {
    const id = them('case:' + c.id, 'case', c.n, { nga: c.nga, dongY: c.share });
    noi(id, 'has_paper', them('paper:' + c.giay, 'paper', c.giay), { den: c.hl.split('/').reverse().join('-') });
    if (c.age < 16) noi(id, 'in_group', 'group:tre-em');
    noi(id, 'owes', 'cost:copay', { v: c.cct });
    noi(id, 'owes', 'cost:selfpay', { v: Math.round(c.cost - c.bh - c.cct) });
    noi(id, 'diagnosed', benh(c.dx));
    noi(id, 'needs_diet', mon(c.diet));
    noi(id, 'on_route', tuyen(c.tuyen));
    noi(id, 'visits', ngayHen(c.h));
    tinHieu(c).forEach((s) => noi(id, 'says', 'signal:' + s));
  });
  EXT.forEach((k) => {
    const id = them('case:' + k.id, 'case', k.id, { nga: k.nga });
    noi(id, 'on_route', tuyen(k.tuyen));
    noi(id, 'visits', ngayHen(k.h));
  });
  return {
    nut,
    canh,
    ten: (id) => nut.get(id).t,
    ra: (id, r) => canh.filter((e) => e[0] === id && e[1] === r),
    vao: (id, r) => canh.filter((e) => e[2] === id && e[1] === r).map((e) => e[0]),
    /* dịch vụ VNPT đưa thông tin này vào mạng: [mã, quan hệ, nút] */
    boi: (id) => canh.filter((e) => e[2] === id && e[0].startsWith('service:')),
    loai: (k) => [...nut].filter(([, n]) => n.k === k).map(([id]) => id),
  };
};

/* Bốn câu trả lời của buổi hỏi thăm, đổi thành tín hiệu trong mạng. */
const tinHieu = (c) =>
  [
    [c.xoay > 0, 'tien'],
    [c.di > 1, 'di_lai'],
    [c.dis >= 7, 'tinh_than'],
    [c.stop > 0, 'dung'],
  ]
    .filter((x) => x[0])
    .map((x) => x[1]);

/* Mỗi kết luận: {id, t: tên, ok, d: đường đi [từ, quan hệ, đến], vi: lý do bị loại, v: số tiền} */
const quyenCua = (c, on, G) => {
  const cct = G.ra(c, 'owes').find((e) => e[2] === 'cost:copay')[3].v;
  return G.ra(c, 'has_paper').flatMap(([, , p, han]) =>
    G.ra(p, 'proves').flatMap(([, , g]) => {
      const dau = [
        [c, 'has_paper', p],
        [p, 'proves', g],
      ];
      if (!conHan(han, on)) return [{ id: g, t: G.ten(g), ok: false, d: dau, vi: 'Giấy hết hạn ngày ' + ngay(han.den), v: 0 }];
      return G.ra(g, 'entitled').map(([, , k, ky]) => {
        const n = G.nut.get(k),
          ok = conHan(ky, on);
        return {
          id: k,
          t: n.t,
          ok,
          d: [...dau, [g, 'entitled', k], [k, 'reduces', 'cost:copay']],
          vi: ok ? '' : ky.den && on > ky.den ? 'Hết hiệu lực ngày ' + ngay(ky.den) : 'Có hiệu lực từ ngày ' + ngay(ky.tu),
          v: ok ? Math.round((cct * (n.muc - 80)) / 20) : 0,
          can: n.can,
          url: n.url,
        };
      });
    }),
  );
};
const nguonCua = (c, no, G) => {
  const cua = Object.fromEntries(['diagnosed', 'in_group'].flatMap((r) => G.ra(c, r).map((e) => [e[2], r])));
  return G.loai('source').map((s) => {
    const chi = G.ra(s, 'pays').map((e) => e[2]).filter((k) => no[k] > 0),
      nhan = G.ra(s, 'accepts').map((e) => e[2]),
      khop = nhan.find((x) => cua[x]),
      d = chi.flatMap((k) => [
        [c, 'owes', k],
        [s, 'pays', k],
      ]);
    let vi = '';
    if (nhan.length && !khop) vi = 'Chỉ nhận: ' + nhan.map((x) => G.ten(x).toLowerCase()).join(', ');
    else if (!chi.length) vi = 'Không còn khoản nào thuộc diện chi';
    else if (G.nut.get(s).dongY && !G.nut.get(c).dongY) vi = 'Người bệnh chưa đồng ý chia sẻ hoàn cảnh';
    if (khop) d.push([s, 'accepts', khop], [c, cua[khop], khop]);
    return { id: s, t: G.ten(s), ok: !vi, d, vi, v: vi ? 0 : chi.reduce((t, k) => t + no[k], 0) };
  });
};
const bepCua = (c, G) =>
  G.loai('kitchen').flatMap((b) =>
    G.ra(c, 'needs_diet').map(([, , m]) => {
      const ok = G.vao(m, 'cooks').includes(b),
        d = [[c, 'needs_diet', m]];
      if (ok) d.push([b, 'cooks', m]);
      return { id: b, t: G.ten(b), ok, d, vi: ok ? '' : 'Không nấu món ' + G.ten(m), v: 0 };
    }),
  );
const xeCua = (c, G) => {
  const tuyen = G.ra(c, 'on_route')[0][2],
    hen = G.ra(c, 'visits')[0][2];
  return G.loai('vehicle').map((v) => {
    const n = G.nut.get(v),
      d = [[c, 'on_route', tuyen]];
    let vi = '';
    if (!G.vao(tuyen, 'serves').includes(v)) vi = 'Chạy ' + G.ten(G.ra(v, 'serves')[0][2]);
    else if (!G.vao(hen, 'runs_for').includes(v)) vi = 'Chạy cho lịch hẹn ngày ' + G.ten(G.ra(v, 'runs_for')[0][2]);
    else if (!n.ok) vi = 'Tài xế chưa xác thực';
    else if (n.nga < G.nut.get(c).nga) vi = 'Không đủ ghế ngả';
    if (!vi) d.push([v, 'serves', tuyen], [c, 'visits', hen], [v, 'runs_for', hen]);
    return { id: v, t: n.t, ok: !vi, d, vi, v: 0 };
  });
};
const viecCua = (c, G) =>
  G.ra(c, 'says').flatMap(([, , s]) =>
    G.ra(s, 'calls_for').map(([, , k]) => {
      const d = [
        [c, 'says', s],
        [s, 'calls_for', k],
      ];
      return { id: k, t: G.ten(k), ok: true, d, vi: '', v: 0 };
    }),
  );

const suyLuan = (id, on, G = dungMang()) => {
  const c = 'case:' + id,
    no = Object.fromEntries(G.ra(c, 'owes').map((e) => [e[2], e[3].v])),
    quyen = quyenCua(c, (on ||= G.ra(c, 'visits')[0][2].slice(4)), G),
    giam = Math.max(0, ...quyen.map((q) => q.v));
  return {
    on,
    giam,
    no,
    quyen,
    nguon: nguonCua(c, { ...no, 'cost:copay': no['cost:copay'] - giam }, G),
    bep: bepCua(c, G),
    xe: xeCua(c, G),
    viec: viecCua(c, G),
  };
};

/* Quyền lợi bổ sung lấy từ mạng, không ghi sẵn trong hồ sơ. */
const raQuyen = () => {
  const G = dungMang();
  S.cases.forEach((c) => (c.ben = Math.max(0, ...quyenCua('case:' + c.id, G.ra('case:' + c.id, 'visits')[0][2].slice(4), G).map((q) => q.v))));
};
raQuyen();
