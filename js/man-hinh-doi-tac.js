/* Bên đến giúp: nhà hảo tâm góp tiền, bếp lo cơm, xe lo đưa đón. Ba màn hình riêng, không vai nào làm việc của vai khác. */

/* lời nhắn chọn sẵn, để không ai vô tình làm người bệnh chạnh lòng */
const LOI = ['Phần này để tôi lo cùng bạn.', 'Chúc bạn hôm nay đỡ mệt.', 'Cảm ơn bạn đã cho tôi góp một tay.'];
const GH = ['trưa', 'chiều'];
const nguoiGiau = (c) => `Một người bệnh ${c.age < 18 ? 'dưới 18' : 'ngoài ' + Math.floor(c.age / 10) * 10} tuổi, ở ${VUNG[c.tinh]}`;
const nutHuy = (k, v) => `<button class="b" data-a="huy" data-k="${k}" data-v="${v}">Tôi đổi ý</button>`;

/* nhà hảo tâm: chỉ góp viện phí */
V['nha-hao-tam'] = () => {
  const P = daNhan(S.pl);
  let b = '';
  if (S.ttab === 'thieu')
    b =
      S.cases
        .filter((c) => c.ok && c.share && left(c) > 0)
        .sort((a, b) => risk(b) - risk(a))
        .map((c) => {
          const l = Math.max(0, left(c) - c.hold);
          return `<div class="give"><b>${nguoiGiau(c)}</b><br><small>${hoa(c.dx)}${dotCua(c) ? `, đã xong ${dotCua(c)[0] - 1} trên ${dotCua(c)[1]} đợt` : ''}. ${c.h <= 3 ? 'Cần trong vài ngày tới' : 'Cần trong tuần tới'}. Bệnh viện đã kiểm tra giấy tờ.</small><div class="pg"><span style="width:${(1 - l / c.cost) * 100}%"></span></div>${l ? `<p>Còn thiếu <b>${fm(l)}</b> trên ${fm(c.cost)}.</p><div class="opts">${l > 5e5 ? `<button class="b" data-a="gop" data-k="${c.id}" data-v="500000">Góp 500 nghìn</button>` : ''}<button class="b p" data-a="gop" data-k="${c.id}" data-v="${l}">Góp đủ ${fm(l)}</button></div>` : '<p><b>Đã có người nhận góp đủ.</b></p>'}</div>`;
        })
        .join('') || '<p><b>Hôm nay không còn ai thiếu viện phí.</b></p><p>Khi có người cần, phòng Công tác xã hội sẽ đưa lên đây.</p>';
  else
    b = P.length
      ? [...P]
          .reverse()
          .map((p) => {
            const c = C(p.id);
            return `<div class="give"><b>${fm(p.v)}</b><br><small>${nguoiGiau(c)}</small>${
              p.ok
                ? `<p><b>Bệnh viện đã nhận tiền.</b> Biên lai BL-${1041 + p.so}.</p>${S.loi[c.id] ? `<p class="viet">${S.loi[c.id]}</p>` : `<small>Anh chị muốn nhắn vài chữ không?</small><div class="opts">${LOI.map((x) => `<button class="b viet" data-a="nhan" data-k="${c.id}" data-v="${x}">${x}</button>`).join('')}</div>`}`
                : p.ck
                  ? '<p>Đang chờ bệnh viện xác nhận đã nhận tiền.</p>' + nutHuy('tien', p.so)
                  : `<p>Chuyển vào tài khoản bệnh viện, nội dung ghi <b>${p.ma}</b>.</p><div class="opts"><button class="b p" data-a="ck" data-v="${p.so}">Tôi chuyển tiền rồi</button>${nutHuy('tien', p.so)}</div>`
            }</div>`;
          })
          .join('')
      : '<p><b>Anh chị chưa góp khoản nào.</b></p><button class="b p" style="width:100%" data-a="tab" data-k="ttab" data-v="thieu">Xem ai đang thiếu</button>';
  return vaiDuo(
    'tam',
    'Góp đúng người đang thiếu',
    'Người bệnh không phải kể khổ hay đăng ảnh lên mạng. Ai hiện ở đây cũng đã được bệnh viện kiểm tra giấy tờ.',
    `<div class="ph">${SB()}<header>${LK}<small>Nhà hảo tâm</small></header><div class="in" id="scr">${b}</div>${tabs('ttab', [
      ['thieu', 'Đang thiếu'],
      ['toi', 'Phần đã góp' + (P.length ? ` (${P.length})` : '')],
    ])}</div>`,
    '<p class="noi-khac">Anh chị có bếp thì vào <a href="#vao-bep">Bếp 0đ</a>, có xe thì vào <a href="#vao-xe">Xe 0đ</a>.</p>',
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
        .flatMap((d, i) => d.map((x, m) => ({ i, m, n: x.c - x.s - cho(i, m) })))
        .filter((x) => x.n > 0)
        .sort((a, b) => b.n - a.n)
        .slice(0, 5);
    b =
      (L.length ? '<p>Tuần này các bữa sau thiếu nhiều nhất:</p>' : '<p><b>Tuần này đủ cơm rồi.</b> Cảm ơn cô chú.</p>') +
      L.map(
        (x) =>
          `<div class="give"><b>${hoa(GH[x.m])} ${thuong(dm(at(x.i + 1)))}</b><p>Còn thiếu ${so(x.n)} suất.</p><div class="opts">${x.n > 50 ? `<button class="b" data-a="gopcom" data-k="${x.i}-${x.m}" data-v="50">Nấu 50 suất</button>` : ''}<button class="b p" data-a="gopcom" data-k="${x.i}-${x.m}" data-v="${x.n}">Nấu đủ ${so(x.n)} suất</button></div></div>`,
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
${G.length ? `<h2>Bữa nhận thêm</h2>${G.map((x) => `<div class="give"><b>${so(x.n)} suất, ${GH[x.m]} ${thuong(dm(at(x.i + 1)))}</b><p>${x.ok ? 'Phòng đã xác nhận.' : 'Đang chờ phòng xác nhận.'}</p>${x.ok ? '' : nutHuy('com', x.so)}</div>`).join('')}` : ''}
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
  if (S.xtab === 'thieu') {
    const by = {};
    thieuXe().forEach((k) => (by[k.tuyen] ??= []).push(k));
    b =
      Object.entries(by)
        .map(([t, k]) => {
          const cho = mine.some((x) => !x.ok && x.tuyen === t);
          return `<div class="give"><b>${TUYEN[t]}</b><p>${hoa(thuong(dm(truoc(k[0].h))))}, ${k.reduce((s, x) => s + x.pp, 0)} người chưa có chỗ. Đón ở ${[...new Set(k.map((x) => x.don))].join(', ')}.</p>${cho ? '<b>Anh chị đã đăng ký, phòng đang xem giấy tờ xe.</b>' : `<button class="b p" data-a="gopxe" data-v="${t}">Tôi có xe 7 chỗ đi tuyến này</button>`}</div>`;
        })
        .join('') || '<p><b>Tuyến nào cũng đủ xe rồi.</b></p>';
  } else {
    const L = [...v.p].sort((x, y) => y.km - x.km),
      xong = L.every((k) => S.picked[k.id] || S.tre[k.id]);
    b = `${mine.length > 1 ? `<div class="row chon-xe">${mine.map((x) => `<button class="b" data-a="xemxe" data-v="${x.id}" aria-pressed="${x.id === v.id}">${x.t}</button>`).join('')}</div>` : ''}<p><b>${TUYEN[v.tuyen]}</b><br>${hoa(thuong(dm(truoc(v.h))))}</p>${
      !v.ok
        ? '<p>Đang chờ phòng xem giấy tờ xe.</p>' + nutHuy('xe', v.id)
        : !L.length
          ? '<p>Phòng Công tác xã hội đang xếp khách. Xếp xong, danh sách đón hiện ở đây.</p>'
          : S.toi[v.id]
            ? `<p><b>Đã báo tới viện.</b> ${daLen(v)} người đã tới nơi. Cảm ơn bác tài.</p>`
            : `<p>${L.filter((k) => S.picked[k.id]).length}/${L.length} gia đình đã lên xe.</p>${L.map((k) => `<div class="don"><label class="sw"><span><b>${pickup(k.km)} ${k.don}</b><br>${k.n}, ${k.pp} chỗ${k.nga ? ', ghế ngả' : ''}</span><input type="checkbox" id="p-${k.id}" data-p="${k.id}" ${S.picked[k.id] ? 'checked' : ''}></label>${S.picked[k.id] ? '' : S.tre[k.id] ? '<small class="hi">Chưa tới, phòng đang gọi cho gia đình</small>' : `<button class="chua" data-a="chuatoi" data-v="${k.id}">Chưa tới điểm đón</button>`}</div>`).join('')}<button class="b p" style="width:100%;margin-top:14px" data-a="toivien" data-v="${v.id}" ${xong ? '' : 'disabled'}>Tới viện rồi</button><p class="s" style="margin-top:12px">Có người mệt trên đường: dừng xe, gọi 115 rồi báo phòng Công tác xã hội.</p>`
    }`;
  }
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
