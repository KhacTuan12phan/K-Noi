/* Màn hình của nhân viên công tác xã hội: ca, bếp, xe, viện phí, báo cáo. */

const H = (t, p, x = '') => `<div class="head"><div><h1>${t}</h1><p>${p}</p></div>${x}</div>`;
const V = {};
const dotCua = (c) => {
  const m = c.dot.match(/(\d+)\/(\d+)/);
  return m ? [+m[1], +m[2]] : null;
};
/* cành đào: hoa là đợt đã qua, nụ là đợt đang tới, mầm là đợt còn lại */
const canhVe = (b, kieu, nhan) => {
  const X = (t) => -6 + 352 * t,
    Y = (t) => 99 - 58 * t + 7 * Math.sin(t * 8.2) + 52 * Math.exp(-t * 13),
    up = [],
    dn = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40,
      w = 3.6 * (1 - t) + 0.7;
    up.push(X(t).toFixed(1) + ' ' + (Y(t) - w).toFixed(1));
    dn.unshift(X(t).toFixed(1) + ' ' + (Y(t) + w).toFixed(1));
  }
  let g = '';
  for (let i = 0; i < b; i++) {
    const t = (i + 0.62) / (b + 0.1),
      x = X(t),
      y = Y(t),
      k = i % 2 ? 1 : -1,
      done = kieu(i) === 'hoa',
      now = kieu(i) === 'nu',
      l = done ? 24 : now ? 22 : 13,
      ex = x + l * 0.42,
      ey = y + k * l;
    g += `<path d="M${(x - 3).toFixed(1)} ${y.toFixed(1)}Q${(x + 1).toFixed(1)} ${(y + k * l * 0.6).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}" fill="none" stroke="var(--go)" stroke-width="${done || now ? 2.2 : 1.7}" stroke-linecap="round"/><use href="#${done ? 'hoa' : now ? 'nu' : 'mam'}" transform="translate(${ex.toFixed(1)} ${ey.toFixed(1)}) rotate(${k < 0 ? (done ? -12 : 20) : done ? 24 : 155}) scale(${done ? 1.26 - (i % 3) * 0.08 : now ? 1.15 : 1.05})"/>`;
  }
  return `<svg class="canh" viewBox="0 0 350 138" role="img" aria-label="${nhan}"><path d="M${up.join('L')}L${dn.join('L')}Z" fill="var(--go)"/>${g}</svg>`;
};
const canh = (c) => {
  const d = dotCua(c);
  return d
    ? canhVe(d[1], (i) => (i + 1 < d[0] ? 'hoa' : i + 1 === d[0] ? 'nu' : 'mam'), `Đã đi qua ${d[0] - 1} trên ${d[1]} đợt`)
    : '';
};
const LK = `<svg class="lk" viewBox="0 -30 309 132" role="img" aria-label="K-Nối"><use href="#lk"/></svg>`;
const SB = () =>
  `<div class="sb" aria-hidden="true"><span>${gio()}</span><svg viewBox="0 0 44 12"><path d="M0 9h2v3H0zM4 6h2v6H4zM8 3h2v9H8zM12 0h2v12h-2z"/><rect x="21.5" y="1.5" width="18" height="9" rx="2.5" fill="none" stroke="currentColor"/><rect x="23.5" y="3.5" width="11" height="5" rx="1"/><path d="M41 4.5h1.5v3H41z"/></svg></div>`;
const theGoi = () => {
  const L = S.goi.filter((g) => !g.xong).sort((a, b) => b.khan - a.khan);
  return L.length
    ? `<section class="goi-lai" aria-label="Yêu cầu gọi lại">${L.map((g) => {
        const c = C(g.id);
        return `<div class="${g.khan ? 'warn' : 'note'} row sp"><span><b>${g.khan ? 'KHẨN, gọi ngay' : 'Yêu cầu gọi lại'}: ${c.n}</b><br>${g.ly.map(E).join('. ')}. Nhận lúc ${g.t}${g.khan ? '' : ', hẹn gọi ' + henGoi()}.</span><span class="row"><button class="b" data-a="sel" data-v="${g.id}">Xem ca</button><button class="b p" data-a="goixong" data-v="${g.id}">Đã gọi xong</button></span></div>`;
      }).join('')}</section>`
    : '';
};
V.ca = () => {
  const L = [...S.cases].sort((a, b) => risk(b) - risk(a)),
    c = cur(),
    r = risk(c),
    P = parts(c);
  const g0 = c.cost - c.bh,
    q = c.ok ? c.fund : c.want.tien ? quyCho(c) : 0,
    ben = c.benOn ? c.ben : 0,
    l = Math.max(0, g0 - ben - q - c.got),
    w = (x) => ((x / c.cost) * 100).toFixed(2) + '%';
  const st = [1, c.docs && c.chk, c.ok, c.ok && c.want.tam, c.ok && !left(c)],
    nm = ['Phát hiện', 'Xác minh', 'Ghép nguồn', 'Đồng hành', 'Minh bạch'];
  const tam =
    c.dis >= 7
      ? [
          'Tham vấn viên gọi trong 24 giờ',
          'Mức nặng lòng từ 7 trở lên thì người thật gọi, không để chatbot xử lý.',
        ]
      : c.dis >= 4
        ? ['Ghép bạn đồng bệnh', 'Người từng qua cùng phác đồ, đã được phòng hướng dẫn.']
        : ['Hỏi thăm mỗi tuần', 'Trợ lý nhắn 4 câu ngắn, có gì lạ thì báo nhân viên.'];
  const tick = (k, t, big, p, dis) =>
    `<div class="pk ${c.want[k] ? '' : 'off'}"><h3>${ic(k)}${t}</h3><div class="big">${big}</div><p>${p}</p>${c.ok ? (c.want[k] ? '<span class="dd"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3.2L13 4.8"/></svg>Đã duyệt</span>' : '') : `<label><input type="checkbox" id="w-${k}" data-w="${k}" ${c.want[k] ? 'checked' : ''} ${dis ? 'disabled' : ''}>Đưa vào gói</label>`}</div>`;
  const tr = ghepXe(),
    myx = tr.xe.find((v) => v.p.some((p) => p.id === c.id)),
    vx = S.veh.find((v) => v.ok && v.tuyen === c.tuyen && v.h === c.h);
  const han = c.docs && hetHan(c),
    chan = han && !c.boHan, /* giấy hết hạn thì phải có người quyết định trước khi duyệt */
    baoHan = han
      ? `<div class="warn"><b>Giấy hết hạn trước ngày vào viện</b><p>Giấy ghi hiệu lực đến ${E(c.hl)}, ngày vào viện là ${dm(hen(c.h))}. ${c.boHan ? 'Nhân viên đã chọn xét gói mà không tính quyền lợi theo giấy này.' : 'Hãy xin giấy mới, sửa lại ngày nếu AI đọc sai, hoặc xét gói mà không tính quyền lợi theo giấy này.'}</p>${c.ok || c.boHan ? '' : '<button class="b" data-a="bohan">Vẫn xét gói, không tính quyền lợi này</button>'}</div>`
      : '';
  const GIAY = ` <section><div class="row sp"><h2>Giấy tờ</h2>${c.docs ? '' : `<button class="b p" data-a="doc">Đọc 2 giấy tờ</button>`}</div>${
      c.docs
        ? `<table class="doc"><thead><tr><th>Trường</th><th>AI đọc được</th><th style="text-align:right">Độ chắc</th></tr></thead><tbody>${[
            ['Tổng chi phí đợt này', so(c.cost) + 'đ', 99],
            ['BHYT đã tính', so(c.bh) + 'đ', 98],
            [c.giay + ', người đứng tên', c.n, 96],
          ]
            .map((f) => `<tr><td>${f[0]}</td><td><b>${f[1]}</b></td><td>${f[2]}%</td></tr>`)
            .join(
              '',
            )}<tr><td>Hiệu lực đến${c.chk ? '' : '<br><small>Con dấu đè lên chữ</small>'}</td><td>${c.chk ? `<b>${E(c.hl)}</b>` : `<input id="hl" value="${E(c.hl)}" aria-label="Hiệu lực đến">`}</td><td>${c.chk ? `Người xác nhận${c.ok ? '' : '<br><button class="b" data-a="suahl">Sửa ngày</button>'}` : '<span class="hi">71%</span>'}</td></tr></tbody></table>${c.chk ? '' : '<div class="row" style="margin-top:12px"><button class="b" data-a="chk">Đã đối chiếu bản gốc</button><small>Dưới 85% thì người phải nhìn lại.</small></div>'}${baoHan}`
        : '<p class="s">Bảng kê viện phí và ' + c.giay.toLowerCase() + ' đã được gia đình chụp gửi.</p>'
    }</section>
 <section><h2>Tiền viện phí đợt này: ${fm(c.cost)}</h2>${c.ben && c.docs && !c.benOn ? `<div class="note"><b>Có quyền lợi chưa dùng.</b> ${c.giay} chưa được cập nhật vào thẻ BHYT. Ước tính giảm thêm ${fm(c.ben)}, cần bộ phận BHYT xác nhận. <a href="#mang">Xem vì sao</a><div style="margin-top:8px"><button class="b" data-a="ben">Gửi hồ sơ cập nhật</button></div></div>` : ''}
 <div class="wf" role="img" aria-label="Các nguồn trả viện phí"><span class="c1" style="width:${w(c.bh)}"></span><span class="c2" style="width:${w(ben)}"></span><span class="c3" style="width:${w(q)}"></span><span class="c4" style="width:${w(c.got)}"></span><span class="c5" style="width:${w(l)}"></span></div>
 <div class="key">${[
   ['c1', 'BHYT', c.bh],
   ['c2', 'Quyền lợi bổ sung', ben],
   ['c3', 'Quỹ bệnh viện', q],
   ['c4', 'Nhà hảo tâm', c.got],
   ['c5', 'Còn thiếu', l],
 ]
   .map((k) => `<div><i class="${k[0]}"></i>${k[1]}<b>${fm(k[2])}</b></div>`)
   .join('')}</div></section>
`,
    GOI = ` <section><div class="row sp"><h2>Gói hỗ trợ</h2><a href="#mang">Vì sao là gói này?</a></div><div class="pks">${tick('tien', 'Viện phí', c.ok ? fm(c.fund) + ' từ quỹ' : fm(quyCho(c)) + ' từ quỹ', l ? `Còn ${fm(l)} mời nhà hảo tâm góp, ${c.share ? 'thông tin đã ẩn danh' : 'người bệnh chưa cho chia sẻ hoàn cảnh'}.` : 'Đã đủ, không cần gọi thêm.')}
 ${tick('com', 'Bếp 0đ', suat(c) + ' suất, món ' + c.diet, `${bepCho(c).t}, ${c.pp} người ăn trưa và chiều trong ${c.days} ngày. Chế độ ăn do khoa chỉ định.`)}
 ${tick('xe', 'Chuyến xe 0đ', c.km < 50 ? 'Không cần xe' : c.di < 1 ? 'Đã có người đưa' : myx ? myx.t + ', ' + pickup(c.km) : vx ? vx.t + ' còn chỗ' : 'Chưa có xe', c.km < 50 ? 'Nhà gần viện.' : (vx ? `Đón ở ${c.don}, ${dm(truoc(c.h))}, tới viện 17:00. Phiếu cơm chiều mở sẵn.` : `Tuyến ${TUYEN[c.tuyen]} chưa có xe ngày ${dm(truoc(c.h))}. Đang gọi nhà xe.`) + (c.nga ? ' Cần ghế ngả.' : ''))}
 ${tick('tam', 'Tinh thần', tam[0], tam[1])}</div>
 ${c.ok ? tay2('thu', 'Lời đã gửi kèm gói', c.note || loiThu(c)) : `<label class="viet-kem"><span>Viết vài chữ gửi kèm. Dòng này do người viết, AI không viết thay.</span><textarea class="viet" id="note" rows="2">${E(c.note || loiThu(c))}</textarea></label>`}
 <div class="row" style="margin-top:16px">${c.ok ? `<b>Gói đã duyệt.</b><a href="#${left(c) ? 'vien-phi' : 'bao-cao'}">${left(c) ? 'Theo dõi phần còn thiếu' : 'Xem báo cáo'}</a>` : `<button class="b p" data-a="ok" ${c.docs && c.chk && !c.flag && !chan ? '' : 'disabled'}>Duyệt gói cho ${c.n}</button><small>${c.flag && c.docs ? 'Đang khóa vì cần kiểm tra tay.' : chan && c.chk ? 'Đang khóa vì giấy hết hạn.' : c.docs && c.chk ? 'AI chỉ đề xuất. Nhân viên là người quyết định.' : 'Cần đọc và đối chiếu giấy tờ trước.'}</small>`}</div></section>`;
  return (
    H('Người cần giúp', `${S.cases.length} người có hẹn trong 5 ngày tới. Ai dễ bỏ điều trị nhất thì nằm trên cùng, để được gọi trước.`) +
    theGoi() +
    `<div class="two"><div class="list" role="group" aria-label="Danh sách ca">${L.map((x) => {
      const k = risk(x);
      return `<button data-a="sel" data-v="${x.id}" aria-pressed="${x === c}">${mat(MAT[x.id])}<span><b>${x.n}, ${x.age} tuổi</b><small>${x.que ? 'Quê ' + x.que : x.tinh}, hẹn ${dm(hen(x.h))}</small><small>${x.choAnh ? 'Chờ gia đình gửi lại ảnh' : x.flag ? 'Cần kiểm tra tay' : x.ok ? (left(x) ? 'Đã duyệt, còn thiếu ' + fm(left(x)) : 'Đủ gói') : x.docs ? 'Chờ duyệt gói' : 'Chưa đọc giấy tờ'}</small></span><strong class="${k >= 65 ? 'hi' : ''}">${k}</strong></button>`;
    }).join('')}</div>
 <div id="ct"><div class="hs ${dotCua(c) ? '' : 'mot'}">${mat(MAT[c.id])}<div><h2>${c.n}, ${c.age} tuổi</h2><p>${c.dx[0].toUpperCase() + c.dx.slice(1)}, ${c.dot}</p><dl><div><dt>Hẹn vào viện</dt><dd>${dm(hen(c.h))}</dd></div><div><dt>Từ</dt><dd>${c.que ? c.don : c.tinh}, ${c.km} km</dd></div>${c.que ? `<div><dt>Quê</dt><dd>${c.que}</dd></div>` : ''}<div><dt>Đi</dt><dd>${c.pp} người</dd></div><div><dt>Mã ca</dt><dd>${c.id}</dd></div>${c.canhNha ? `<div class="rong"><dt>Hoàn cảnh</dt><dd>${c.canhNha}</dd></div>` : ''}</dl></div>${dotCua(c) ? `<figure>${canh(c)}<figcaption>Đã đi qua ${dotCua(c)[0] - 1} trên ${dotCua(c)[1]} đợt</figcaption></figure>` : ''}</div>
 ${c.noi.length ? `<figure class="noi-ra"><blockquote class="viet">${c.noi.map((x) => `<span>${E(x)}</span>`).join(' ')}</blockquote><figcaption>Lời của ${tenNha(c)}, ghi lại từ cuộc hỏi thăm</figcaption></figure>` : ''}
 <div class="rk ${r >= 65 ? 'cao' : ''}"><div class="rk1"><span>Nguy cơ bỏ điều trị</span><b>${r}</b><small>trên 100, mức ${muc(r)}</small></div><div><div class="rkb" aria-hidden="true">${P.map((p, i) => `<i class="k${i}" style="width:${p[1] * p[2]}%"></i>`).join('')}</div><ul>${P.map((p, i) => `<li><i class="k${i}"></i><span>${p[0]}</span><b>${Math.round(p[1] * p[2])}<small>/${p[1]}</small></b></li>`).join('')}</ul></div></div>
 <ol class="steps">${nm.map((n, i) => `<li class="${st[i] ? 'ok' : ''}">${n}</li>`).join('')}</ol>
 ${c.docs && c.flag ? `<div class="warn"><b>Cần kiểm tra tay trước khi đi tiếp</b><p>${c.flag} Hệ thống tạm khóa nút duyệt. Hãy gọi lại cho gia đình, có thể họ gửi nhầm ảnh.</p><label class="viet-kem"><span>Đã kiểm tra thế nào? Ghi lại trước khi mở khóa.</span><textarea id="lydo" rows="2">${E(c.lyDo)}</textarea></label><div class="row" style="margin-top:12px"><button class="b p" data-a="mokhoa">Đã xác minh, mở khóa</button><button class="b" data-a="xinanh">Yêu cầu gửi lại ảnh</button></div></div>` : ''}
 ${c.choAnh && !c.docs ? `<div class="note"><b>Đang chờ gia đình gửi lại ảnh.</b> Đã yêu cầu lúc ${c.choAnh}. Khi có ảnh mới, bấm Đọc 2 giấy tờ để kiểm tra lại.</div>` : ''}
 ${c.moKhoa ? `<div class="note"><b>Đã mở khóa lúc ${c.moKhoa}.</b> Lý do: ${E(c.lyDo)}</div>` : ''}
${c.ok ? GOI + GIAY : GIAY + GOI}</div></div>`
  );
};

V.bep = () => {
  const g = grid(S.moves),
    g0 = grid([]),
    mx = Math.max(...g0.flat().map((x) => x.s), ...g.flat().map((x) => x.s), 1),
    t = thieu(g),
    t0 = thieu(g0),
    w = S.moves.filter((m) => m.st === 'cho').length;
  const cell = (x) =>
    `<div class="m ${x.s < x.c ? 'bad' : ''}"><u><span style="width:${(x.s / mx) * 100}%"></span><i style="left:${(x.c / mx) * 100}%"></i></u><span>${so(x.s)} / cần ${so(x.c)}${x.s < x.c ? `, <b class="hi">thiếu ${so(x.c - x.s)}</b>` : ''}</span></div>`;
  const n = CAU[T0.getDay()] * 1.7,
    df = [
      ['thường', 0.58],
      ['mềm, dễ nuốt', 0.22],
      ['nhạt', 0.12],
      ['chay', 0.08],
    ];
  return (
    H(
      'Bếp 0đ',
      'Người bệnh cần ăn mỗi ngày, bếp thì tùy ngày có người nấu. Dữ liệu mẫu giả định các bếp dồn ca vào cuối tuần. K-Nối dự báo số suất rồi nhờ bếp đổi ca.',
      HINH.bep,
    ) +
    `<div class="fig"><div><b class="${t ? 'hi' : ''}">${so(t)}</b><small>suất còn thiếu trong 7 ngày tới</small></div><div><b>${so(du(g))}</b><small>suất nấu dư, dễ bỏ phí</small></div><div><b>${so(CA.reduce((s, x) => s + x[3], 0))}</b><small>suất 3 bếp nấu cả tuần, không đổi</small></div></div>
 <div class="row" style="margin-bottom:20px">${S.moves.length ? `<button class="b" data-a="undoBep">Trở về lịch cũ</button><small>Trước khi dàn lịch, tuần này thiếu ${so(t0)} suất.${w ? ` ${w} lần đổi ca đang chờ bếp trả lời.` : ' Các bếp đã trả lời hết.'}</small>` : `<button class="b p" data-a="dan">Dàn lại lịch nấu</button><small>Giữ nguyên tổng số suất, chỉ đề nghị đổi ngày và bữa.</small>`}</div>
 <section class="wk"><div><b>Ngày</b><b>Bữa trưa</b><b>Bữa chiều</b></div>${g.map((d, i) => `<div><b>${dm(at(i + 1))}</b>${d.map(cell).join('')}</div>`).join('')}</section>
 ${
   S.moves.length
     ? `<section><h2>Đề nghị đổi ca</h2><ul class="mv">${S.moves
         .map((m) => {
           const [b, d, k, n] = CA[m.i];
           return `<li><span>${BEP[b].t}, ${n} suất: ${['trưa', 'chiều'][k]} ${TH[d].toLowerCase()} sang <b>${['trưa', 'chiều'][m.to[1]]} ${dm(at(m.to[0] + 1)).toLowerCase()}</b></span><b class="${m.st === 'no' ? 'hi' : ''}">${{ cho: 'Chờ bếp trả lời', ok: 'Bếp đồng ý', no: 'Bếp không đổi được' }[m.st]}</b></li>`;
         })
         .join('')}</ul></section>`
     : ''
 }
 <section class="cmp"><div><h2>Món hôm nay theo chỉ định của khoa</h2>${df.map((f) => `<div class="m"><span>${f[0]}: ${so(n * f[1])} suất</span><u><span style="width:${(f[1] * 100) / 0.58}%"></span></u></div>`).join('')}</div>
 <div><h2>Điều kiện để một bếp được nhận</h2><ul class="mv"><li>Giấy xác nhận an toàn thực phẩm còn hạn</li><li>Lưu mẫu món ăn 24 giờ</li><li>Ghi nhiệt độ lúc giao</li><li>Có bếp nhận thay khi hủy ca</li></ul></div></section>
 <p class="s">Vì sao cần: ngay gần bệnh viện, tại phường Tân Phú cũ, bếp 0đ của Mặt trận nấu ba đợt mỗi tháng, mỗi đợt 400–600 suất, theo <a href="https://tuoitre.vn/nhung-can-nha-tro-dac-biet-cua-benh-nhi-ung-thu-20240415082910414.htm">Tuổi Trẻ, 2024</a>. Số trong biểu đồ là dữ liệu mẫu.</p>`
  );
};

V.xe = () => {
  const { xe, con } = ghepXe(),
    act = xe.filter((v) => v.p.length),
    seat = act.reduce((s, v) => s + v.s, 0),
    all = khach().reduce((s, k) => s + k.pp, 0),
    veP = act.flatMap((v) => v.p).reduce((s, k) => s + k.pp * k.km * 900, 0),
    by = {};
  con.forEach((k) => (by[k.tuyen] ??= []).push(k));
  return (
    H(
      'Chuyến xe 0đ',
      'Gom người cùng tuyến theo đúng lịch hẹn điều trị, chạy quanh năm chứ không chỉ dịp Tết.',
      HINH.xe,
    ) +
    `<div class="fig"><div><b>${seat}/${all}</b><small>người đã có chỗ</small></div><div><b>${act.length ? Math.round((seat / act.reduce((s, v) => s + v.seat, 0)) * 100) + '%' : '0%'}</b><small>ghế được dùng</small></div><div><b>${fm(veP)}</b><small>tiền xe một chiều người bệnh khỏi trả, tính 900đ mỗi km mỗi người</small></div></div>
 ${S.veh
   .filter((v) => !v.ok)
   .map(
     (v) =>
       `<div class="note row sp"><span><b>Có xe mới xin tham gia:</b> ${v.t}, tuyến ${TUYEN[v.tuyen]}, ${dm(truoc(v.h))}. eKYC tài xế khớp, đăng kiểm còn hạn.</span><button class="b p" data-a="okxe" data-v="${v.id}">Nhận xe này</button></div>`,
   )
   .join('')}
 <div class="row" style="margin-bottom:18px">${S.ghep ? '<button class="b" data-a="unghep">Bỏ ghép</button><small>Ưu tiên người có nguy cơ cao, rồi mới tới số ghế và ghế ngả.</small>' : `<button class="b p" data-a="ghep">Ghép chuyến cho ${khach().length} gia đình</button><small>${S.veh.filter((v) => v.ok).length} xe đã sẵn sàng. Ghép xong sẽ thấy xe trên bản đồ và điểm danh từng người.</small>`}</div>
 ${act.map(theXe).join('')}
 <section><h2>${S.ghep ? 'Chưa có chỗ' : 'Đang chờ ghép'}</h2>${
   con.length
     ? `<ul class="mv">${Object.entries(by)
         .map(
           ([t, k]) =>
             `<li><span><b>${TUYEN[t]}</b>, ${dm(truoc(k[0].h))}: ${k.reduce((s, x) => s + x.pp, 0)} người (${k.map((x) => x.n).join(', ')})</span>${S.ghep ? `<b class="hi">Cần thêm xe ${k.reduce((s, x) => s + x.pp, 0) > 4 ? '7' : '4'} chỗ</b>` : ''}</li>`,
         )
         .join(
           '',
         )}</ul>${S.ghep ? '<p class="s" style="margin-top:10px">Tuyến thiếu xe đã hiện ở mục Góp xe trong <a href="#nha-hao-tam">ứng dụng nhà hảo tâm</a>.</p>' : ''}`
     : '<p>Mọi gia đình đã có chỗ.</p>'
 }</section>
 <section><h2>Trước khi xe chạy</h2><ul class="mv"><li>Khoa điều trị xác nhận người bệnh đủ sức đi đường</li><li>Tài xế chỉ thấy tên gọi, điểm đón và loại ghế, không thấy bệnh</li><li>Trễ quá 15 phút ở điểm đón thì nhân viên gọi cho gia đình</li></ul></section>
 <p class="s">Vì sao cần: cơ sở II tiếp nhận khoảng 4.800–5.000 lượt mỗi ngày, đa số người bệnh từ miền Tây, Đông Nam Bộ và Tây Nguyên, theo <a href="https://tienphong.vn/benh-nhan-ung-thu-va-vat-cho-tu-sang-den-khuya-de-xa-tri-post1883955.tpo">Tiền Phong, 10/2026</a>. Chuyến xe miễn phí được đưa tin nhiều là dịp Tết, như 13 xe chở 360 người của Bệnh viện K đầu năm 2024 theo <a href="https://thoibaotaichinhvietnam.vn/tien-benh-nhan-ung-thu-ve-que-don-tet-tren-chuyen-xe-yeu-thuong-0-dong-144721.html">Thời báo Tài chính</a>. Giờ đón ước tính ở 45 km/giờ.</p>`
  );
};

V['vien-phi'] = () => {
  const s = sim(),
    bar = (x) => {
      const m = Math.max(...s.a.map((k) => k.v), ...s.b.map((k) => k.g));
      return `<div class="m ${x.v < x.g - 1 ? 'bad' : ''}"><span>${x.n}: ${fm(x.v)} / cần ${fm(x.g)}</span><u><span style="width:${(x.v / m) * 100}%"></span><i style="left:${(x.g / m) * 100}%"></i></u></div>`;
    };
  return (
    H(
      'Viện phí',
      'Tiền đi thẳng vào tài khoản bệnh viện hoặc quỹ hợp pháp. K-Nối chỉ ghi nhận và đối soát.',
    ) +
    `<div class="fig"><div><b>${fm(S.quy)}</b><small>quỹ bệnh viện còn lại</small></div><div><b>${fm(S.cases.filter((c) => c.ok).reduce((t, c) => t + left(c), 0))}</b><small>còn thiếu ở các ca đã duyệt</small></div><div><b>${S.pl.filter((p) => !p.ok).length}</b><small>khoản chờ kế toán xác nhận</small></div></div>
 <section><h2>Sổ đối soát</h2>${S.pl.length ? `<ul class="mv">${S.pl.map((p, i) => `<li><span><b>${fm(p.v)}</b> cho ${p.id}, lúc ${p.t}<br><small>Nội dung chuyển khoản: ${p.ma}</small></span>${p.ok ? `<span><b>Đã khớp</b><br><small>Biên lai BL-${String(1041 + i)}</small></span>` : `<button class="b p" data-a="khop" data-v="${i}">Bệnh viện đã nhận tiền</button>`}</li>`).join('')}</ul>` : '<p>Chưa có khoản mới. Khi nhà hảo tâm góp trong ứng dụng, khoản đó hiện ở đây để kế toán đối chiếu.</p>'}</section>
 <section><h2>Cùng ${S.pool} triệu, ghép cách nào giúp được nhiều người hơn?</h2><p>Mô phỏng trên ${s.n} ca mẫu. Giả định bên trái: tiền chảy đúng theo số lượt chia sẻ trên mạng.</p>
 <label class="row" style="margin-bottom:14px">Số tiền có trong tay <input type="range" id="pool" min="10" max="50" step="5" value="${S.pool}" style="flex:1;max-width:320px;height:44px;accent-color:var(--leaf)"><b>${S.pool} triệu</b></label>
 <div class="cmp"><div><div class="fig" style="padding-bottom:10px"><div><b class="hi">${s.A}/${s.n}</b><small>ca đủ tiền khi chia theo lượt chia sẻ, dư ${fm(s.du)} ở ca nổi tiếng</small></div></div>${s.a.map(bar).join('')}</div>
 <div><div class="fig" style="padding-bottom:10px"><div><b>${s.B}/${s.n}</b><small>ca đủ tiền khi K-Nối ghép theo nguy cơ</small></div></div>${s.b.map(bar).join('')}</div></div></section>`
  );
};

const rep = () => {
  const o = S.cases.filter((c) => c.ok),
    { xe } = ghepXe(),
    ng = xe.flatMap((v) => v.p).reduce((s, k) => s + k.pp, 0),
    su = o.filter((c) => c.want.com).reduce((s, c) => s + suat(c), 0);
  return {
    o,
    ng,
    su,
    f: o.reduce((s, c) => s + c.fund, 0),
    g: o.reduce((s, c) => s + c.got, 0),
    b: S.cases.reduce((s, c) => s + (c.benOn ? c.ben : 0), 0),
    d: o.filter((c) => !left(c)).length,
  };
};
V['bao-cao'] = () => {
  const r = rep();
  return (
    H(
      'Báo cáo',
      'Số lấy thẳng từ các ca, bếp và xe trong prototype. Duyệt thêm một gói là báo cáo đổi theo.',
    ) +
    `${r.o.length ? `<div class="di-tiep"><div>${r.o.map((c) => mat(MAT[c.id])).join('')}</div><p><b>${r.o.map((c) => c.n).join(', ')}</b><br>${r.d === r.o.length ? 'đã đủ viện phí để đi tiếp đợt này.' : r.d + ' người đã đủ viện phí để đi tiếp đợt này, những người còn lại đang được gọi thêm.'}</p></div>` : ''}<div class="fig"><div><b>${r.d}/${r.o.length}</b><small>ca đã duyệt có đủ viện phí</small></div><div><b>${so(r.su)}</b><small>suất cơm đã cấp phiếu</small></div><div><b>${r.ng}</b><small>chỗ xe đã xếp</small></div><div><b>${fm(r.f + r.g + r.b)}</b><small>quỹ, nhà hảo tâm và quyền lợi BHYT tìm thêm</small></div></div>
 <section><h2>Nguy cơ trước và sau gói hỗ trợ</h2><div class="wk">${r.o
   .map((c) => {
     const a = risk({ ...c, ok: 0, got: 0, benOn: 0 }),
       b = risk(c);
     return `<div><b>${c.n}</b><div class="m bad"><u><span style="width:${a}%"></span></u><span>Trước: ${a}</span></div><div class="m"><u><span style="width:${b}%"></span></u><span>Ước tính sau: ${b}</span></div></div>`;
   })
   .join(
     '',
   )}</div><p class="s" style="margin-top:8px">Con số sau là ước tính của mô hình. Thước đo thật là người bệnh có quay lại đúng hẹn hay không.</p></section>
 <section><div class="row sp"><h2>Bản nháp gửi nhà tài trợ</h2><button class="b" data-a="copy">Chép nội dung</button></div><textarea id="bc" aria-label="Bản nháp báo cáo">Kính gửi quý nhà tài trợ,

Đến ${dm(T0).toLowerCase()}, phòng Công tác xã hội đã duyệt gói hỗ trợ cho ${r.o.length} người bệnh ung thư, trong đó ${r.d} người đã đủ viện phí cho đợt điều trị này.

Quỹ bệnh viện chi ${fm(r.f)}, nhà hảo tâm góp ${fm(r.g)}, quyền lợi BHYT tìm thêm được ước tính ${fm(r.b)}. Các bếp 0đ đã cấp phiếu ${so(r.su)} suất cơm. Các chuyến xe 0đ đã xếp ${r.ng} chỗ cho người bệnh và người nhà.

Mọi khoản tiền đều có biên lai đối chiếu. Danh tính người bệnh được ẩn theo đúng điều họ đồng ý chia sẻ.

Trân trọng.</textarea><p class="s">Bản nháp chỉ dùng số trong hệ thống. Nhân viên đọc lại rồi mới gửi.</p></section>`
  );
};
