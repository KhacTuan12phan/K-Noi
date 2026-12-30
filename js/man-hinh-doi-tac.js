/* Màn hình của nhà hảo tâm, bếp và tài xế. */

/* lời nhắn chọn sẵn, để không ai vô tình làm người bệnh chạnh lòng */
const LOI = ['Phần này để tôi lo cùng bạn.', 'Mong bạn có một ngày nhẹ nhàng.', 'Cảm ơn bạn đã cho tôi góp một tay.'];
V['nha-hao-tam'] = () => {
  let b = '';
  const g = grid(S.moves),
    { con } = ghepXe();
  if (S.dtab === 'tien') {
    const o = S.cases.filter((c) => c.ok && c.share && left(c) > 0).sort((a, b) => risk(b) - risk(a));
    b =
      o
        .map((c) => {
          const l = Math.max(0, left(c) - c.hold);
          return `<div class="give"><b>Người bệnh ${c.age < 18 ? 'dưới 18' : 'ngoài ' + Math.floor(c.age / 10) * 10} tuổi, ${VUNG[c.tinh]}</b><br><small>${c.dx[0].toUpperCase() + c.dx.slice(1)}${dotCua(c) ? `, đã qua ${dotCua(c)[0] - 1} trên ${dotCua(c)[1]} đợt` : ''}. ${c.h <= 3 ? 'Cần sớm' : 'Cần trong tuần tới'}. Giấy tờ đã đối chiếu.</small><div class="pg"><span style="width:${(1 - left(c) / c.cost) * 100}%"></span></div><p>Còn thiếu <b>${fm(left(c))}</b> trên ${fm(c.cost)}${c.hold ? `, trong đó ${fm(c.hold)} đang chờ bệnh viện xác nhận` : ''}.</p><div class="opts">${l > 5e5 ? `<button class="b" data-a="gop" data-k="${c.id}" data-v="500000">Góp 500 nghìn</button>` : ''}${l ? `<button class="b p" data-a="gop" data-k="${c.id}" data-v="${l}">Góp đủ ${fm(l)}</button>` : `<b>Đã có người góp đủ. Cảm ơn anh chị.</b>${S.pl.some((p) => p.id === c.id) ? (S.loi[c.id] ? `<p class="viet">${S.loi[c.id]}</p>` : `<small>Gửi kèm một lời, nếu anh chị muốn:</small>${LOI.map((x) => `<button class="b viet" data-a="nhan" data-k="${c.id}" data-v="${x}">${x}</button>`).join('')}`) : ''}`}</div></div>`;
        })
        .join('') ||
      '<p><b>Các ca đã duyệt đều đủ viện phí.</b></p><p>Anh chị có thể góp cơm hoặc góp xe.</p>';
  }
  if (S.dtab === 'com') {
    const w = g
      .flatMap((d, i) => d.map((x, m) => ({ i, m, n: x.c - x.s })))
      .filter((x) => x.n > 0)
      .sort((a, b) => b.n - a.n)
      .slice(0, 4);
    b =
      '<p>Những bữa đang thiếu nhiều nhất trong tuần:</p>' +
      w
        .map(
          (x) =>
            `<div class="give"><b>Bữa ${['trưa', 'chiều'][x.m]} ${dm(at(x.i + 1)).toLowerCase()}</b><p>Thiếu ${so(x.n)} suất, khoảng ${fm(x.n * 25000)} tiền nguyên liệu nếu tính 25 nghìn mỗi suất.</p><button class="b" data-a="tin" data-v="Đã nhắn phòng Công tác xã hội: anh chị muốn góp cơm bữa này.">Tôi muốn góp bữa này</button></div>`,
        )
        .join('');
  }
  if (S.dtab === 'xe') {
    const by = {};
    con.forEach((k) => (by[k.tuyen] ??= []).push(k));
    b = S.ghep
      ? Object.entries(by)
          .map(([t, k]) => {
            const p = S.veh.some((v) => !v.ok && v.tuyen === t);
            return `<div class="give"><b>${TUYEN[t]}</b><p>${dm(truoc(k[0].h))}, ${k.reduce((s, x) => s + x.pp, 0)} người chưa có chỗ. Điểm đón: ${[...new Set(k.map((x) => x.don))].join(', ')}.</p>${p ? '<b>Đã gửi đăng ký xe, chờ phòng xác nhận.</b>' : `<button class="b p" data-a="gopxe" data-v="${t}">Tôi có xe 7 chỗ đi tuyến này</button>`}</div>`;
          })
          .join('') || '<p><b>Các tuyến đã đủ xe.</b></p>'
      : '<p>Phòng Công tác xã hội đang ghép chuyến. Tuyến nào thiếu xe sẽ hiện ở đây.</p>';
  }
  return (
    H('Nhà hảo tâm', 'Giúp đúng chỗ đang thiếu mà người bệnh không phải kể khổ, không phải đưa ảnh lên mạng.') +
    `<div class="duo"><div class="ph">${SB()}<header>${LK}<small>Góp đúng chỗ đang thiếu</small></header><div class="in" id="scr">${b}</div>${tabs(
      'dtab',
      [
        ['tien', 'Góp viện phí'],
        ['com', 'Góp cơm'],
        ['xe', 'Góp xe'],
      ],
    )}</div><div><h2>Khoản góp của anh chị</h2>${S.pl.length ? `<ul class="mv">${S.pl.map((p, i) => `<li><span><b>${fm(p.v)}</b><br><small>Mã góp ${p.ma}</small></span><b>${p.ok ? 'Có biên lai BL-' + (1041 + i) : 'Chờ bệnh viện xác nhận'}</b></li>`).join('')}</ul>` : '<p>Chưa có khoản nào trong lần demo này.</p>'}<div class="note" style="margin-top:18px"><b>Nhà hảo tâm không thấy:</b> tên, ảnh, quê quán, ngày vào viện và số lượt chia sẻ. Ai cần gấp hơn thì hiện trước. Riêng người góp xe thấy ngày đi và điểm đón của cả tuyến, không kèm tên hay bệnh.</div></div></div>`
  );
};

/* bếp và tài xế */
V['doi-tac'] = () => {
  const w = S.moves.map((m, j) => ({ ...m, j })).filter((m) => m.st === 'cho'),
    { xe } = ghepXe(),
    v = xe.find((x) => x.id === 'X1'),
    st = v.p.length ? [...v.p].sort((a, b) => b.km - a.km) : [];
  return (
    H('Bếp và tài xế', 'Hai màn hình tối giản cho người đang bận tay nấu và lái.') +
    `<div class="cmp"><div class="ph">${SB()}<header class="co">${mat(MAT.bep)}<div><b>Bếp 0đ</b><small>Hôm nay, ${dm(T0).toLowerCase()}</small></div></header><div class="in"><div class="fig" style="border:0;padding-top:0"><div><b>${S.scan}</b><small>phiếu đã nhận hôm nay</small></div></div><button class="b p" style="width:100%;min-height:56px" data-a="scan">Quét phiếu mẫu</button>${S.last ? `<p style="margin-top:10px" role="status"><b class="${S.last.ok ? '' : 'hi'}">${S.last.t}</b></p>` : ''}
 <h2 style="margin-top:20px">Đề nghị đổi ca</h2>${
   w.length
     ? w
         .map((m) => {
           const [b, d, k, n] = CA[m.i];
           return `<div class="give"><b>${BEP[b].t}</b><p>${n} suất, từ ${['trưa', 'chiều'][k]} ${TH[d].toLowerCase()} sang <b>${['trưa', 'chiều'][m.to[1]]} ${dm(at(m.to[0] + 1)).toLowerCase()}</b>.</p><div class="row"><button class="b p" data-a="mv" data-v="${m.j}" data-k="ok">Đổi được</button><button class="b" data-a="mv" data-v="${m.j}" data-k="no">Không được</button></div></div>`;
         })
         .join('')
     : `<p>${S.moves.length ? 'Đã trả lời hết các đề nghị.' : 'Chưa có đề nghị nào. Nhân viên cần bấm dàn lịch ở màn hình Bếp 0đ.'}</p>`
 }</div></div>
 <div class="ph">${SB()}<header class="co">${mat(MAT.tai)}<div><b>Tài xế, ${v.t.toLowerCase()}</b><small>${TUYEN[v.tuyen]}, ${dm(truoc(v.h)).toLowerCase()}</small></div></header><div class="in">${st.length ? `<p>${st.filter((k) => S.picked[k.id]).length}/${st.length} gia đình đã lên xe.</p>` + st.map((k) => `<label class="sw"><span><b>${pickup(k.km)} ${k.don}</b><br>${k.n}, ${k.pp} chỗ${k.nga ? ', ghế ngả' : ''}</span><input type="checkbox" id="p-${k.id}" data-p="${k.id}" ${S.picked[k.id] ? 'checked' : ''}></label>`).join('') + '<p class="s" style="margin-top:12px">Có người mệt trên đường: dừng xe, gọi 115 rồi báo phòng Công tác xã hội.</p>' : '<p><b>Chưa có danh sách đón.</b></p><p>Nhân viên cần bấm ghép chuyến ở màn hình Chuyến xe 0đ.</p>'}</div></div></div>`
  );
};
