/* Bên đến giúp. Nhà hảo tâm góp lẻ từng lần: tiền viện phí, tiền suất cơm, hoặc một chuyến xe nhà. Bếp 0đ và Xe 0đ làm đều theo lịch. */

/* lời nhắn chọn sẵn, để không ai vô tình làm người bệnh chạnh lòng */
const LOI = ['Phần này để tôi lo cùng bạn.', 'Chúc bạn hôm nay đỡ mệt.', 'Cảm ơn bạn đã cho tôi góp một tay.'];
const GH = ['trưa', 'chiều'];
const nguoiGiau = (c) => `Một người bệnh ${c.age < 18 ? 'dưới 18' : 'ngoài ' + Math.floor(c.age / 10) * 10} tuổi, ở ${VUNG[c.tinh]}`;
const nutHuy = (k, v) => `<button class="b" data-a="huy" data-k="${k}" data-v="${v}">Tôi đổi ý</button>`;

/* Chuyến đang chạy trên điện thoại bác tài: bấm một lần lúc khởi hành, sau đó máy tự đọc từng điểm (js/giong-xe.js) */
const dangDi = (v) => {
  const x = tinXe(v),
    n = tramXe(v).length,
    q = S.viTri[v.id] || 0;
  return `<div class="xe-chay" data-k="${v.id}"><div class="xc-dau"><p class="tt"><b data-tt="a">${x.a}</b><span data-tt="b">${x.b}</span></p><b class="xc-gio">${x.gio}</b></div>
<div class="xc-duong" aria-hidden="true"><i style="width:${(q / n) * 100}%"></i>${tramXe(v).map((_, i) => `<u style="left:${(i / n) * 100}%"></u>`).join('')}<u style="left:100%"></u></div>
${oLoiXe(v.id)}${q < n ? `<button class="b p" data-a="chaydon" data-k="${v.id}" id="chaydon">${S.chay[v.id] ? 'Tạm dừng' : q ? 'Chạy tiếp' : 'Bắt đầu chuyến'}</button>` : ''}
${NN.tieng() === 'en' ? '' : `<div class="xc-duoi"><small>Máy tự đọc theo xe, bác tài không phải bấm.</small><button class="doc-to" data-a="docdon" data-v="${v.id}" data-doc="don-${v.id}" data-nghi="Nghe lại">${LOA}<span>${GIONG_BOT.nhan('don-' + v.id, 'Nghe lại')}</span></button></div>`}</div>`;
};
/* Một chuyến xe nhìn từ người lái: chờ phòng xem giấy tờ, danh sách đón, tới viện. Xe 0đ và xe nhà dùng chung. */
const chuyen = (v, goi) => {
  const L = [...v.p].sort((x, y) => y.km - x.km),
    xong = L.every((k) => S.picked[k.id] || S.tre[k.id]);
  return `<p><b>${TUYEN[v.tuyen]}</b><br>${hoa(thuong(dm(truoc(v.h))))}</p>${
    !v.ok
      ? gtGui(v) + nutHuy('xe', v.id)
      : !L.length
        ? '<p>Phòng Công tác xã hội đang xếp khách. Xếp xong, danh sách đón hiện ở đây.</p>'
        : S.toi[v.id]
          ? `<p><b>Đã báo tới viện.</b> ${daLen(v)} người đã tới nơi. Cảm ơn ${goi}.</p>`
          : `<p>${L.filter((k) => S.picked[k.id]).length}/${L.length} gia đình đã lên xe.</p>${dangDi(v)}${L.map((k) => `<div class="don"><label class="sw"><span><b>${pickup(k.km)} ${k.don}</b><br>${k.n}, ${k.pp} chỗ${k.nga ? ', ghế ngả' : ''}</span><input type="checkbox" id="p-${k.id}" data-p="${k.id}" ${S.picked[k.id] ? 'checked' : ''}></label>${S.picked[k.id] ? '' : S.tre[k.id] ? '<small class="hi">Chưa tới, phòng đang gọi cho gia đình</small>' : `<button class="chua" data-a="chuatoi" data-v="${k.id}">Chưa tới điểm đón</button>`}</div>`).join('')}<button class="b p" style="width:100%;margin-top:14px" data-a="toivien" data-v="${v.id}" ${xong ? '' : 'disabled'}>Tới viện rồi</button><p class="s" style="margin-top:12px">Có người mệt trên đường: dừng xe, gọi 115 rồi báo phòng Công tác xã hội.</p><p class="s">Vị trí xe trong bản chạy thử là mô phỏng.</p>`
  }`;
};
/* các tuyến còn người chưa có chỗ; nut: nút đăng ký của từng vai */
const theTuyen = (mine, nut) => {
  const by = {};
  thieuXe().forEach((k) => (by[k.tuyen] ??= []).push(k));
  return (
    Object.entries(by)
      .map(
        ([t, k]) =>
          `<div class="give"><b>${TUYEN[t]}</b><p>${hoa(thuong(dm(truoc(k[0].h))))}, ${k.reduce((s, x) => s + x.pp, 0)} người chưa có chỗ. Đón ở ${[...new Set(k.map((x) => x.don))].join(', ')}.</p>${mine.some((x) => !x.ok && x.tuyen === t) ? '<b>Anh chị đã đăng ký tuyến này. Xem ở mục chuyến của mình.</b>' : nut(t)}</div>`,
      )
      .join('') || '<p><b>Tuyến nào cũng đủ xe rồi.</b></p>'
  );
};

/* Nhà hảo tâm có ba cách góp: viện phí của một người, suất cơm của một bữa, hoặc một chuyến xe nhà.
   Cách nào cũng qua phòng Công tác xã hội: tiền vào tài khoản bệnh viện, xe thì xem giấy tờ trước. */
const CACH_GOP = [
  ['tien', 'Viện phí'],
  ['com', 'Suất cơm'],
  ['xe', 'Xe nhà'],
];
const DANG_THIEU = {
  tien: () =>
    S.cases
      .filter((c) => c.ok && !c.choTien && c.share && left(c) > 0)
      .sort((a, b) => risk(b) - risk(a))
      .map((c) => {
        const l = Math.max(0, left(c) - c.hold);
        return `<div class="give">${gapCuaTam(c)}<b>${nguoiGiau(c)}</b><br><small>${hoa(c.dx)}${dotCua(c) ? `, đã xong ${dotCua(c)[0] - 1} trên ${dotCua(c)[1]} đợt` : ''}. ${c.h <= 3 ? 'Cần trong vài ngày tới' : 'Cần trong tuần tới'}. Bệnh viện đã kiểm tra giấy tờ.</small><div class="pg"><span style="width:${(1 - l / c.cost) * 100}%"></span></div>${l ? `<p>Còn thiếu <b>${fm(l)}</b> trên ${fm(c.cost)}.</p><div class="opts">${l > 5e5 ? `<button class="b" data-a="gop" data-k="${c.id}" data-v="500000">Góp 500 nghìn</button>` : ''}<button class="b p" data-a="gop" data-k="${c.id}" data-v="${l}">Góp đủ ${fm(l)}</button></div>` : '<p><b>Đã có người nhận góp đủ.</b></p>'}</div>`;
      })
      .join('') || '<p><b>Hôm nay không còn ai thiếu viện phí.</b></p><p>Khi có người cần, phòng Công tác xã hội sẽ đưa lên đây.</p>',
  com: () => {
    const L = thieuCom()
      .map((x) => ({ ...x, l: x.n - comChoBep(x.i, x.m) }))
      .filter((x) => x.l > 0)
      .sort((a, b) => b.l - a.l)
      .slice(0, 5);
    return L.length
      ? `<p>Anh chị góp tiền gạo và thức ăn, Bếp 0đ nấu. Một suất ${fm(GIA_COM)}.</p>${L.map((x) => {
          const nut = (n, p) => `<button class="b ${p}" data-a="gopsuat" data-k="${x.i}-${x.m}" data-v="${n}">Góp ${n} suất, ${fm(n * GIA_COM)}</button>`;
          return `<div class="give"><b>${hoa(GH[x.m])} ${thuong(dm(at(x.i + 1)))}</b><div class="pg"><span style="width:${(1 - x.l / x.c) * 100}%"></span></div><p>Còn thiếu <b>${so(x.l)} suất</b> trên ${so(x.c)}.</p><div class="opts">${x.l > 20 ? nut(20, '') : ''}${nut(Math.min(50, x.l), 'p')}</div></div>`;
        }).join('')}<p class="s">Bữa đó đủ suất rồi thì tiền chuyển sang bữa thiếu gần nhất. Giá một suất là số mẫu.</p>`
      : '<p><b>Tuần này bữa nào cũng có người lo rồi.</b></p>';
  },
  xe: () =>
    `<p>Anh chị có xe nhà, rảnh một chuyến cũng được. Phòng xem bằng lái, đăng kiểm và bảo hiểm xe rồi mới xếp khách.</p>${theTuyen(
      xeNha(),
      (t) => `<div class="opts">${[4, 7].map((n) => `<button class="b ${n > 4 ? 'p' : ''}" data-a="xenha" data-k="${t}" data-v="${n}">Tôi chạy xe ${n} chỗ, chở ${n - 1} người</button>`).join('')}</div>`,
    )}`,
};
const theGop = (p) => {
  const c = p.com ? null : C(p.id),
    k = p.com;
  const sau = () =>
    k
      ? `<p>${k.nau >= k.n ? `${BEP[0].t} đã nhận nấu bữa này.` : k.nau ? `Bếp đã nhận nấu ${so(k.nau)} trên ${so(k.n)} suất.` : thieuCom().some((x) => x.i === k.i && x.m === k.m) ? 'Đang chờ bếp nhận nấu bữa này.' : 'Bữa này vừa đủ suất, phòng dùng tiền cho bữa thiếu gần nhất.'}</p>`
      : S.loi[c.id]
        ? `<p class="viet">${S.loi[c.id]}</p>`
        : `<small>Anh chị muốn nhắn vài chữ không?</small><div class="opts">${LOI.map((x) => `<button class="b viet" data-a="nhan" data-k="${c.id}" data-v="${x}">${x}</button>`).join('')}</div>`;
  return `<div class="give"><b>${k ? `${so(k.n)} suất cơm, ${fm(p.v)}` : fm(p.v)}</b><br><small>${k ? `${hoa(GH[k.m])} ${thuong(dm(at(k.i + 1)))}` : nguoiGiau(c)}</small>${!k && (dangMo(c) || c.hgap) ? gapCuaTam(c) : ''}${
    p.ok
      ? `<p><b>Bệnh viện đã nhận tiền.</b> Biên lai BL-${1041 + p.so}.</p>${sau()}`
      : p.ck
        ? '<p>Đang chờ bệnh viện xác nhận đã nhận tiền.</p>' + nutHuy('tien', p.so)
        : canXmTam()
          ? '<p>Xác minh xong thì nội dung chuyển khoản hiện ở đây.</p>' + nutHuy('tien', p.so)
          : `<p>Chuyển vào tài khoản bệnh viện, nội dung ghi <b>${p.ma}</b>.</p><div class="opts"><button class="b p" data-a="ck" data-v="${p.so}">Tôi chuyển tiền rồi</button>${nutHuy('tien', p.so)}</div>`
  }</div>`;
};
V['nha-hao-tam'] = () => {
  const P = daNhan(S.pl).reverse(),
    X = xeNha(),
    n = P.length + X.length,
    xe = X.length ? ghepXe().xe : [];
  const b =
    S.ttab === 'thieu'
      ? `<div class="chon-gop" role="group" aria-label="Anh chị muốn góp gì?">${CACH_GOP.map(([k, t]) => `<button data-a="tab" data-k="tloai" data-v="${k}" aria-pressed="${S.tloai === k}">${ic(k)}<span>${t}</span></button>`).join('')}</div>${DANG_THIEU[S.tloai]()}`
      : n
        ? (canXmTam() ? `<div class="give"><b>Xác minh người góp</b><p>Anh chị đã nhận góp tổng ${fm(tongGop())}. Từ ${fm(NGUONG_GOP)} trở lên, phòng cần biết ai góp. Người bệnh vẫn không biết tên anh chị.</p>${gtGui(hoSo('tam'))}</div>` : '') + X.map((x) => `<div class="give"><small>Xe nhà, ${thuong(x.t)}</small>${chuyen(xe.find((v) => v.id === x.id), 'anh chị')}</div>`).join('') + P.map(theGop).join('')
        : '<p><b>Anh chị chưa góp khoản nào.</b></p><button class="b p" style="width:100%" data-a="tab" data-k="ttab" data-v="thieu">Xem đang thiếu gì</button>';
  return vaiDuo(
    'tam',
    'Góp đúng chỗ đang thiếu',
    'Viện phí, suất cơm hay chỗ ngồi trên xe, thiếu gì thì hiện nấy. Người bệnh không phải kể khổ hay đăng ảnh lên mạng.',
    `<div class="ph">${SB()}<header>${LK}<small>Nhà hảo tâm</small></header><div class="in" id="scr">${b}</div>${tabs('ttab', [
      ['thieu', 'Đang thiếu'],
      ['toi', 'Phần đã góp' + (n ? ` (${n})` : '')],
    ])}</div>`,
    '<p class="noi-khac">Bếp nấu đều mỗi tuần thì vào <a href="#vao-bep">Bếp 0đ</a>. Nhà xe, nhóm xe chạy thường xuyên thì vào <a href="#vao-xe">Xe 0đ</a>.</p>',
  );
};

/* bếp: bữa đang thiếu, lịch của bếp, phát cơm */
V['bep-0d'] = () => {
  const G = daNhan(S.gc),
    w = S.moves.map((m, j) => ({ ...m, j })).filter((m) => m.st === 'cho' && CA[m.i][0] === 0);
  let b = '';
  if (S.btab === 'thieu') {
    const cho = (i, m) => G.filter((x) => !x.ok && x.i === i && x.m === m).reduce((s, x) => s + x.n, 0),
      L = grid(S.moves)
        .flatMap((d, i) => d.map((x, m) => ({ i, m, n: x.c - x.s - cho(i, m), t: comChoBep(i, m, 1) })))
        .filter((x) => x.n > 0)
        .sort((a, b) => !!b.t - !!a.t || b.n - a.n) /* bữa đã có người góp tiền thì xếp trước */
        .slice(0, 5);
    b =
      (L.length ? '<p>Tuần này các bữa sau thiếu nhiều nhất:</p>' : '<p><b>Tuần này đủ cơm rồi.</b> Cảm ơn cô chú.</p>') +
      L.map(
        (x) =>
          `<div class="give"><b>${hoa(GH[x.m])} ${thuong(dm(at(x.i + 1)))}</b><p>Còn thiếu ${so(x.n)} suất.${x.t ? ` <b>Đã có người góp tiền cho ${so(Math.min(x.t, x.n))} suất.</b>` : ''}</p><div class="opts">${x.n > 50 ? `<button class="b" data-a="gopcom" data-k="${x.i}-${x.m}" data-v="50">Nấu 50 suất</button>` : ''}<button class="b p" data-a="gopcom" data-k="${x.i}-${x.m}" data-v="${x.n}">Nấu đủ ${so(x.n)} suất</button></div></div>`,
      ).join('');
  }
  if (S.btab === 'lich') {
    const m = {};
    CA.forEach(([bp, d, k, n], i) => {
      if (bp) return;
      const doi = S.moves.find((x) => x.i === i && x.st === 'ok'),
        [D, B] = doi ? doi.to : [idx(d), k];
      m[D * 2 + B] = (m[D * 2 + B] || 0) + n;
    });
    b = `${w.length ? `<h2>Phòng nhờ đổi ngày</h2>${w.map((x) => `<div class="give"><p>Dời <b>${CA[x.i][3]} suất</b> từ ${GH[CA[x.i][2]]} ${thuong(TH[CA[x.i][1]])} sang <b>${GH[x.to[1]]} ${thuong(dm(at(x.to[0] + 1)))}</b>.</p><div class="row"><button class="b p" data-a="mv" data-v="${x.j}" data-k="ok">Đổi được</button><button class="b" data-a="mv" data-v="${x.j}" data-k="no">Không đổi được</button></div></div>`).join('')}` : ''}
${G.length ? `<h2>Bữa nhận thêm</h2>${G.map((x) => `<div class="give"><b>${so(x.n)} suất, ${GH[x.m]} ${thuong(dm(at(x.i + 1)))}</b><p>${x.ok ? 'Phòng đã xác nhận.' : 'Đang chờ phòng xác nhận.'}</p>${x.ok ? '' : nutHuy('com', x.so)}</div>`).join('')}${!daXM('bep') && bepDoi() ? `<h2>Người đại diện của bếp</h2>${gtGui(hoSo('bep'))}` : ''}${!atpCon() && bepDoi() ? `<h2>Giấy an toàn thực phẩm</h2>${gtGui(hoSo('atp'))}` : ''}` : ''}
<h2>Lịch nấu 7 ngày tới</h2><ul class="mv">${Object.entries(m)
      .sort((a, b) => a[0] - b[0])
      .map(([k, n]) => `<li><span>${hoa(GH[k % 2])} ${thuong(dm(at(Math.floor(k / 2) + 1)))}</span><b>${so(n)} suất</b></li>`)
      .join('')}</ul>`;
  }
  if (S.btab === 'phat')
    b = S.xongBua
      ? `<div class="fig" style="border:0;padding-top:0"><div><b>${S.scan}</b><small>phiếu đã nhận hôm nay</small></div></div><p><b>Đã báo xong bữa.</b> Phòng Công tác xã hội nhận được số này rồi.</p>`
      : `<div class="fig" style="border:0;padding-top:0"><div><b>${S.scan}</b><small>phiếu đã nhận hôm nay</small></div></div><button class="b p" style="width:100%;min-height:56px" data-a="scan">Quét phiếu cơm</button>${S.last ? `<p style="margin-top:10px" role="status"><b class="${S.last.ok ? '' : 'hi'}">${S.last.t}</b></p>` : ''}<button class="b" style="width:100%;margin-top:14px" data-a="xongbua">Báo xong bữa</button>`;
  return vaiDuo(
    'bep',
    'Bếp 0đ',
    'Màn hình ít chữ, nút to, để cô chú đang nấu vẫn bấm được.',
    `<div class="ph">${SB()}<header class="co">${mat(MAT.bep)}<div><b>${BEP[0].t}</b><small>Hôm nay, ${thuong(dm(T0))}</small></div></header><div class="in" id="scr">${b}</div>${tabs('btab', [
      ['thieu', 'Bữa thiếu'],
      ['lich', 'Lịch của bếp' + (w.length ? ` (${w.length})` : '')],
      ['phat', 'Phát cơm'],
    ])}</div>`,
  );
};

/* xe: tuyến đang thiếu, chuyến của tôi */
V['xe-0d'] = () => {
  const mine = S.veh.filter((x) => x.toi && !x.huy),
    v = ghepXe().xe.find((x) => x.id === xeToi().id);
  let b = '';
  if (S.xtab === 'thieu') b = theTuyen(mine, (t) => `<button class="b p" data-a="gopxe" data-v="${t}">Tôi có xe 7 chỗ đi tuyến này</button>`);
  else
    b = `${mine.length > 1 ? `<div class="row chon-xe">${mine.map((x) => `<button class="b" data-a="xemxe" data-v="${x.id}" aria-pressed="${x.id === v.id}">${x.t}</button>`).join('')}</div>` : ''}${chuyen(v, 'bác tài')}`;
  return vaiDuo(
    'xe',
    'Xe 0đ',
    'Bác tài mở ra là biết đón ai, ở đâu, mấy giờ.',
    `<div class="ph">${SB()}<header class="co">${mat(MAT.tai)}<div><b>${v.own}</b><small>${v.t}</small></div></header><div class="in" id="scr">${b}</div>${tabs('xtab', [
      ['thieu', 'Tuyến thiếu xe'],
      ['toi', 'Chuyến của tôi'],
    ])}</div>`,
  );
};
