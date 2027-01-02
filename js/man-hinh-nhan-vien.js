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
    ? canhVe(d[1], (i) => (i + 1 < d[0] ? 'hoa' : i + 1 === d[0] ? 'nu' : 'mam'), `Đã xong ${d[0] - 1} trên ${d[1]} đợt`)
    : '';
};
const LK = `<svg class="lk" viewBox="0 -30 309 132" role="img" aria-label="K-Nối"><use href="#lk"/></svg>`;
const SB = () =>
  `<div class="sb" aria-hidden="true"><span>${gio()}</span><svg viewBox="0 0 44 12"><path d="M0 9h2v3H0zM4 6h2v6H4zM8 3h2v9H8zM12 0h2v12h-2z"/><rect x="21.5" y="1.5" width="18" height="9" rx="2.5" fill="none" stroke="currentColor"/><rect x="23.5" y="3.5" width="11" height="5" rx="1"/><path d="M41 4.5h1.5v3H41z"/></svg></div>`;
const theGoi = () => {
  const L = S.goi.filter((g) => !g.xong).sort((a, b) => b.khan - a.khan);
  return L.length
    ? `<section class="goi-lai" aria-label="Cần gọi lại">${L.map((g) => {
        const c = C(g.id);
        return `<div class="${g.khan ? 'warn' : 'note'} row sp"><span><b>${g.khan ? 'KHẨN, gọi ngay' : 'Cần gọi lại'}: ${thuong(c.n)}</b><br>${g.ly.map(E).join('. ')}. Nhận lúc ${g.t}${g.khan ? '' : ', hẹn gọi ' + henGoi()}.</span><span class="row"><button class="b" data-a="xemhs" data-v="${g.id}">Xem hồ sơ</button><button class="b p" data-a="goixong" data-v="${g.id}">Đã gọi xong</button></span></div>`;
      }).join('')}</section>`
    : '';
};
/* Mức nặng lòng: máy tạm xếp và chỉ ra đúng chữ làm căn cứ, nhân viên gọi rồi chọn lại */
const theLong = (c) => {
  const L = c.long,
    ro = !L || L.xn || L.m !== null,
    m = mucLong(c.dis),
    ten = L?.xn ? 'Nhân viên đã chọn' : L && !L.truoc ? 'Máy tạm xếp' : 'Theo lần hỏi thăm trước';
  const loi = L?.xn
    ? `<p>Chọn lúc ${L.xn}.${L.m !== null && L.m !== L.chon ? ` Máy đã xếp mức ${thuong(MUC_LONG[L.m].t)}.` : ''}</p>`
    : L?.thoi
      ? '<p>Anh chị hỏi thăm khi gọi rồi chọn mức.</p>'
      : !ro
        ? '<p>Anh chị đọc lời kể ở trên rồi chọn mức. Trong lúc chờ, điểm tạm tính ở mức vừa.</p>'
        : L
          ? `<p class="can"><span>Căn cứ:</span> ${L.can.map(([n, t]) => `<span><b>“${E(t)}”</b> (${n})</span>`).join(' ')}</p>`
          : '<p>Anh chị gọi thấy khác thì chọn lại.</p>';
  return `<section class="long-nv" aria-label="Mức nặng lòng"><div class="ln-troi">${troi(ro ? c.dis : 5)}</div><div class="ln-chu"><h2>${ro ? `<small>${ten}</small> Mức ${thuong(MUC_LONG[m].t)}` : L.thoi ? 'Gia đình chưa muốn kể' : 'Máy chưa hiểu lời này'}</h2>${loi}</div><div class="bon-muc" role="group" aria-label="Chọn mức nặng lòng, thang 10">${MUC_LONG.map((x, i) => `<button class="m${i} ${ro && !L?.xn && i === m ? 'goi-y' : ''}" data-a="long" data-v="${i}" aria-pressed="${!!L?.xn && L.chon === i}"><b>${x.t}</b><small>${x.k}</small></button>`).join('')}</div><small class="ln-ghi">Thang 10. Máy chỉ gợi ý để biết nên gọi ai trước, không phải chẩn đoán.</small></section>`;
};
/* Việc còn thiếu trước khi duyệt, đặt ngay trên nút duyệt và bấm được tại chỗ, để không ai phải đoán vì sao nút đang khóa.
   toi: bấm xong thì đưa tới chỗ đó; giu: bấm xong thì giữ nguyên chỗ đang đứng. */
const truocDuyet = (c, chan) => {
  const goi = goiDang(c.id),
    nut = (a, chu, them) => `<button class="b" data-a="${a}" ${them}>${chu}</button>`,
    viec = [
      [c.docs, 'Đọc giấy tờ', giayMat(c) ? '<small>Ảnh không còn, cần gửi lại</small>' : giayThat(c) ? '<small>Máy đang đọc</small>' : c.gui ? nut('doc', 'Đọc 2 giấy tờ', 'data-toi="#ct .doc"') : '<small>Đang chờ gia đình gửi ảnh</small>'],
      [c.docs && c.chk && !c.flag && !chan, 'Đối chiếu bản gốc', c.docs ? nut('toigiay', c.flag ? 'Xem chỗ cần kiểm tra' : 'Tới phần giấy tờ', `data-toi="${c.flag ? '#ct .warn' : '#ct .doc'}"`) : ''],
      ...(S.goi.some((g) => g.id === c.id) ? [[!goi, 'Gọi cho gia đình', goi ? nut('goixong', 'Đã gọi xong', `data-v="${c.id}" data-giu="[data-a=ok]"`) : '']] : []),
    ],
    con = viec.filter((v) => !v[0]).length;
  return `<div class="truoc-duyet"><b>Còn ${con} việc trước khi duyệt</b><ul>${viec.map(([xong, ten, n]) => `<li class="${xong ? 'xong' : ''}"><i>${xong ? '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.500l3.200 3.200L13 4.800"/></svg>' : ''}</i><span>${ten}</span>${xong ? '<small>Xong</small>' : n}</li>`).join('')}</ul></div>`;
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
  const buoc = buocBenh(c),
    nm = ['Hỏi thăm', 'Giấy tờ', 'Duyệt gói', 'Nhận hỗ trợ', 'Vào viện'];
  const tam =
    c.dis >= 7
      ? [
          'Tham vấn viên gọi trong 24 giờ',
          'Lời kể cho thấy đang rất nặng lòng, nên cần người thật gọi.',
        ]
      : c.dis >= 4
        ? ['Giới thiệu người đồng bệnh', 'Người từng điều trị cùng bệnh, đã được phòng hướng dẫn cách trò chuyện.']
        : ['Hỏi thăm mỗi tuần', 'Trợ lý nhắn 4 câu ngắn, thấy điều đáng lo thì báo phòng.'];
  const tick = (k, t, big, p, dis) =>
    `<div class="pk ${c.want[k] ? '' : 'off'}"><h3>${ic(k)}${t}</h3><div class="big">${big}</div><p>${p}</p>${c.ok ? (c.want[k] && !(k === 'tien' && c.choTien) ? '<span class="dd"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3.2 3.2L13 4.8"/></svg>Đã duyệt</span>' : '') : `<label><input type="checkbox" id="w-${k}" data-w="${k}" ${c.want[k] ? 'checked' : ''} ${dis ? 'disabled' : ''}>Đưa vào gói</label>`}</div>`;
  const tr = ghepXe(),
    myx = tr.xe.find((v) => v.p.some((p) => p.id === c.id)),
    vx = S.veh.find((v) => v.ok && v.tuyen === c.tuyen && v.h === c.h);
  const han = c.docs && hetHan(c),
    chan = han && !c.boHan, /* giấy hết hạn thì phải có người quyết định trước khi duyệt */
    baoHan = han
      ? `<div class="warn"><b>Giấy hết hạn trước ngày vào viện</b><p>Giấy ghi hiệu lực đến ${E(c.hl)}, ngày vào viện là ${dm(hen(c.h))}. ${c.boHan ? 'Đã chọn xét gói mà không tính quyền lợi theo giấy này.' : 'Anh chị có thể xin giấy mới, sửa lại ngày nếu máy đọc sai, hoặc xét gói mà không tính quyền lợi theo giấy này.'}</p>${c.ok || c.boHan ? '' : '<button class="b" data-a="bohan">Xét gói, không tính quyền lợi này</button>'}</div>`
      : '';
  const duDuyet = c.docs && c.chk && !c.flag && !chan && !goiDang(c.id);
  const idXM = 'benh:' + c.id,
    XAC = !c.want.tien ? '' : ` <section><h2>Người nhận hỗ trợ</h2>${daXM(idXM) ? xmGhi(idXM) : gtPhong(hoSo(idXM))}</section>`;
  const THAT = giayThat(c),
    XONG = dgDaXong(c); /* gia đình gửi ảnh thật: xem doc-giay.js */
  const GIAY = `${THAT ? dgPhong(c) : ` <section><div class="row sp"><h2>Giấy tờ</h2>${c.docs || !c.gui ? '' : `<button class="b p" data-a="doc">Đọc 2 giấy tờ</button>`}</div>${
      c.docs
        ? `<table class="doc"><thead><tr><th>Trường</th><th>Máy đọc được</th><th style="text-align:right">Độ chắc chắn</th></tr></thead><tbody>${XONG || [
            ['Tổng chi phí đợt này', so(c.cost) + 'đ', 99],
            ['BHYT đã tính', so(c.bh) + 'đ', 98],
            [c.giay + ', người đứng tên', c.n, 96],
          ]
            .map((f) => `<tr><td>${f[0]}</td><td><b>${f[1]}</b></td><td>${f[2]}%</td></tr>`)
            .join(
              '',
            )}<tr><td>Hiệu lực đến${c.chk || XONG ? '' : '<br><small>Con dấu đè lên chữ</small>'}</td><td>${c.chk ? `<b>${E(c.hl)}</b>` : `<input id="hl" value="${E(c.hl)}" aria-label="Hiệu lực đến">`}</td><td>${c.chk ? `Người xác nhận${c.ok ? '' : '<br><button class="b" data-a="suahl">Sửa ngày</button>'}` : XONG ? 'Đang sửa' : '<span class="hi">71%</span>'}</td></tr></tbody></table>${c.chk ? '' : '<div class="row" style="margin-top:12px"><button class="b" data-a="chk">Đã đối chiếu bản gốc</button>' + (XONG ? '' : '<small>Dưới 85% thì cần xem lại bản gốc. Kết quả đọc ở đây là dữ liệu mẫu.</small>') + '</div>'}${baoHan}`
        : c.gui
          ? '<p class="s">Gia đình đã gửi ảnh bảng kê viện phí và ' + thuong(c.giay) + '.</p>'
          : '<p class="s">Đang chờ gia đình gửi ảnh bảng kê viện phí và ' + thuong(c.giay) + '.</p>'
    }</section>`}
 <section><h2>Tiền viện phí đợt này: ${fm(c.cost)}</h2>${THAT ? '<p class="s">Số đang có trong hồ sơ. Đối chiếu giấy xong thì thay bằng số trên giấy.</p>' : ''}${c.ben && c.docs && !c.benOn && !THAT ? `<div class="note"><b>Còn quyền lợi BHYT chưa dùng.</b> ${c.giay} chưa được cập nhật vào thẻ. Nếu bộ phận BHYT xác nhận, gia đình bớt được khoảng ${fm(c.ben)}. <a href="#mang">Xem căn cứ</a><div style="margin-top:8px"><button class="b" data-a="ben">Gửi bộ phận BHYT</button></div></div>` : ''}
 <div class="wf" role="img" aria-label="Các nguồn trả viện phí"><span class="c1" style="width:${w(c.bh)}"></span><span class="c2" style="width:${w(ben)}"></span><span class="c3" style="width:${w(q)}"></span><span class="c4" style="width:${w(c.got)}"></span><span class="c5" style="width:${w(l)}"></span></div>
 <div class="key">${[
   ['c1', 'BHYT', c.bh],
   ['c2', 'BHYT tìm thêm', ben],
   ['c3', 'Quỹ bệnh viện', q],
   ['c4', 'Nhà hảo tâm', c.got],
   ['c5', 'Còn thiếu', l],
 ]
   .map((k) => `<div><i class="${k[0]}"></i>${k[1]}<b>${fm(k[2])}</b></div>`)
   .join('')}</div></section>
`,
    GOI = ` <section><div class="row sp"><h2>Gói hỗ trợ</h2><a href="#mang">Xem căn cứ</a></div><div class="pks">${tick('tien', 'Viện phí', c.choTien ? 'Chờ xác minh' : c.ok ? fm(c.fund) + ' từ quỹ' : fm(quyCho(c)) + ' từ quỹ', c.choTien ? 'Xác minh người nhận xong thì chi quỹ, rồi mới mời nhà hảo tâm.' : l ? `Còn thiếu ${fm(l)}. ${c.share ? (c.gapMat ? 'Sẽ mời nhà hảo tâm góp, gia đình cho gặp mặt' : 'Sẽ mời nhà hảo tâm góp, có giấu tên') : 'Người bệnh chưa cho kể hoàn cảnh với nhà hảo tâm'}.` : 'Đã đủ, không cần mời thêm.')}
 ${tick('com', 'Bếp 0đ', suat(c) + ' suất, món ' + c.diet, `${bepCho(c).t}, ${c.pp} người ăn trưa và chiều trong ${c.days} ngày. Món ăn theo chỉ định của khoa.`)}
 ${tick('xe', 'Chuyến xe 0đ', c.km < 50 ? 'Không cần xe' : c.di < 1 ? 'Đã có người đưa' : myx ? myx.t + ', ' + pickup(c.km) : vx ? 'Còn chỗ trên xe ' + thuong(vx.t).replace('xe ', '') : 'Chưa có xe', c.km < 50 ? 'Nhà gần viện.' : (vx ? `Đón ở ${c.don}, ${thuong(dm(truoc(c.h)))}, tới viện lúc 17:00. Có sẵn phiếu cơm chiều.` : `${TUYEN[c.tuyen]} chưa có xe ${thuong(dm(truoc(c.h)))}. Đang gọi nhà xe.`) + (c.nga ? ' Cần ghế ngả.' : ''))}
 ${tick('tam', 'Người trò chuyện', tam[0], tam[1])}</div>
 ${c.ok ? tay2('thu', 'Lời nhắn đã gửi kèm', c.note || loiThu(c)) : `<label class="viet-kem"><span>Lời nhắn gửi kèm. Đây là câu gợi ý, anh chị sửa lại theo ý mình.</span><textarea class="viet" id="note" rows="2">${E(c.note || loiThu(c))}</textarea></label>${nutNoi('note')}`}
 ${c.ok || duDuyet ? '' : truocDuyet(c, chan)}
 <div class="row" style="margin-top:16px">${c.ok ? `<b>Gói đã duyệt.</b><a href="#${left(c) ? 'vien-phi' : 'bao-cao'}">${left(c) ? 'Theo dõi phần còn thiếu' : 'Xem báo cáo'}</a>` : `<button class="b p" data-a="ok" ${duDuyet ? '' : 'disabled'}>Duyệt gói cho ${thuong(c.n)}</button><small>${duDuyet ? (c.want.tien && !daXM(idXM) ? 'Chưa xác minh người nhận nên tiền quỹ sẽ chờ. Các phần khác duyệt ngay.' : 'Máy chỉ gợi ý, anh chị là người quyết định.') : 'Xong các việc ở trên thì nút này mở.'}</small>`}</div></section>`;
  const DONG = ` <section><h2>Kết thúc ca</h2>${c.dong ? `<p><b>Đã đóng ca lúc ${c.dong}.</b> ${hoa(thuong(c.n))} đã vào viện đúng hẹn.</p>` : `<div class="row"><button class="b p" data-a="dongca">Đã vào viện, đóng ca</button><small>${c.den ? `Gia đình báo đã tới viện lúc ${c.den}.` : `Bấm khi người bệnh đã vào viện. Hẹn ${thuong(dm(hen(c.h)))}.`}</small></div>`}</section>`;
  return (
    H('Người cần giúp', `${S.cases.length} người có hẹn vào viện trong 5 ngày tới. Ai có điểm ưu tiên hỗ trợ cao nhất thì xếp trên cùng để gọi trước.`) +
    theGoi() +
    theXinGap() +
    `<div class="two"><div class="list" role="group" aria-label="Danh sách ca">${L.map((x) => {
      const k = risk(x);
      return `<button data-a="sel" data-v="${x.id}" aria-pressed="${x === c}">${mat(MAT[x.id])}<span><b>${x.n}, ${x.age} tuổi</b><small>${x.que ? 'Quê ' + x.que : x.tinh}, hẹn ${thuong(dm(hen(x.h)))}</small><small>${x.dong ? 'Đã vào viện, đã đóng ca' : x.choAnh ? 'Chờ gia đình gửi lại ảnh' : !x.gui ? 'Chờ gia đình gửi giấy tờ' : x.flag ? 'Giấy tờ cần kiểm tra lại' : x.choTien ? 'Đã duyệt, chờ xác minh người nhận' : x.ok ? (left(x) ? 'Đã duyệt, còn thiếu ' + fm(left(x)) : 'Đã đủ hỗ trợ') : x.docs ? 'Chờ duyệt gói' : 'Chưa đọc giấy tờ'}</small></span><strong class="${k >= 65 ? 'hi' : ''}">${k}</strong></button>`;
    }).join('')}</div>
 <div id="ct"><div class="hs ${dotCua(c) ? '' : 'mot'}">${mat(MAT[c.id])}<div><h2>${c.n}, ${c.age} tuổi</h2><p>${c.dx[0].toUpperCase() + c.dx.slice(1)}, ${c.dot}</p><dl><div><dt>Hẹn vào viện</dt><dd>${dm(hen(c.h))}</dd></div><div><dt>Đón ở</dt><dd>${c.que ? c.don : c.tinh}, ${c.km} km</dd></div>${c.que ? `<div><dt>Quê</dt><dd>${c.que}</dd></div>` : ''}<div><dt>Số người đi</dt><dd>${c.pp} người</dd></div><div><dt>Mã hồ sơ</dt><dd>${c.id}</dd></div>${c.canhNha ? `<div class="rong"><dt>Hoàn cảnh</dt><dd>${c.canhNha}</dd></div>` : ''}</dl></div>${dotCua(c) ? `<figure>${canh(c)}<figcaption>Đã xong ${dotCua(c)[0] - 1} trên ${dotCua(c)[1]} đợt</figcaption></figure>` : ''}</div>
 ${daHenGap(c)}${c.noi.length ? `<figure class="noi-ra"><blockquote class="viet">${c.noi.map((x) => `<span>${E(x)}</span>`).join(' ')}</blockquote><figcaption>Lời của ${tenNha(c)}, ghi lại khi hỏi thăm</figcaption></figure>` : ''}
 ${c.nghe.length ? `<section class="loi-noi"><h2>Trả lời bằng giọng</h2><table class="stack"><thead><tr><th>Câu hỏi về</th><th>Nguyên lời, máy chép</th><th>Máy hiểu</th></tr></thead><tbody>${c.nghe.map((x) => `<tr><td data-l="Câu hỏi về">${['Tiền viện phí', 'Đi lại', 'Trong lòng', 'Ý dừng điều trị'][x.q]}</td><td data-l="Nguyên lời, máy chép"><b>“${E(x.loi)}”</b></td><td data-l="Máy hiểu">${x.hieu}${x.can ? `<br><small>Căn cứ: “${E(x.can)}”</small>` : ''}</td></tr>`).join('')}</tbody></table><p class="s">VNPT SmartVoice chép, bà đã nghe đọc lại và xác nhận. K-Nối không giữ tiếng.</p></section>` : ''}
 ${theLong(c)}
 <div class="rk ${r >= 65 ? 'cao' : ''}"><div class="rk1"><span>Điểm ưu tiên hỗ trợ (thử nghiệm)</span><b>${r}</b><small>trên 100, mức ${muc(r)}</small></div><div><div class="rkb" aria-hidden="true">${P.map((p, i) => `<i class="k${i}" style="width:${p[1] * p[2]}%"></i>`).join('')}</div><ul>${P.map((p, i) => `<li><i class="k${i}"></i><span>${p[0]}</span><b>${Math.round(p[1] * p[2])}<small>/${p[1]}</small></b></li>`).join('')}</ul></div></div>
 <ol class="steps">${nm.map((n, i) => `<li class="${i < buoc ? 'ok' : ''}">${n}</li>`).join('')}</ol>
 ${c.docs && c.flag ? `<div class="warn"><b>Giấy tờ cần kiểm tra lại</b><p>${c.flag} Nút duyệt đang tạm khóa. Anh chị gọi hỏi gia đình trước, có thể họ gửi nhầm ảnh.</p><label class="viet-kem"><span>Anh chị đã kiểm tra thế nào?</span><textarea id="lydo" rows="2">${E(c.lyDo)}</textarea></label><div class="row" style="margin-top:12px"><button class="b p" data-a="mokhoa">Đã kiểm tra, mở khóa</button><button class="b" data-a="xinanh">Xin gia đình gửi lại ảnh</button></div></div>` : ''}
 ${c.choAnh && !c.docs ? `<div class="note"><b>Đang chờ gia đình gửi lại ảnh.</b> Đã nhắn lúc ${c.choAnh}. ${c.gui ? 'Có ảnh mới thì bấm Đọc 2 giấy tờ.' : ''}</div>` : ''}
 ${c.moKhoa ? `<div class="note"><b>Đã mở khóa lúc ${c.moKhoa}.</b> Lý do: ${E(c.lyDo)}</div>` : ''}
${c.ok ? (c.choTien ? XAC + GOI : GOI + XAC) + DONG + GIAY : GIAY + XAC + GOI}</div></div>`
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
      'Lịch bếp 0đ',
      'Người bệnh ăn mỗi ngày, còn các bếp hay nấu dồn vào cuối tuần. Xem ngày nào thiếu rồi nhờ bếp đổi ngày.',
      HINH.bep,
    ) +
    `<div class="fig"><div><b class="${t ? 'hi' : ''}">${so(t)}</b><small>suất còn thiếu trong 7 ngày tới</small></div><div><b>${so(du(g))}</b><small>suất nấu dư</small></div><div><b>${so(CA.reduce((s, x) => s + x[3], 0))}</b><small>suất ba bếp nấu trong tuần</small></div></div>
 <div class="row" style="margin-bottom:20px">${S.moves.length ? `<button class="b" data-a="undoBep">Trở về lịch cũ</button><small>Theo lịch cũ, tuần này thiếu ${so(t0)} suất.${w ? ` Còn ${w} lời nhờ đang chờ bếp trả lời.` : ' Các bếp đã trả lời hết.'}</small>` : `<button class="b p" data-a="dan">Xếp lại lịch nấu</button><small>Tổng số suất giữ nguyên, chỉ nhờ bếp đổi ngày và bữa.</small>`}</div>
 ${bepDoi() ? (daXM('bep') ? '' : gtPhong(hoSo('bep'))) + atpDong() : ''}
 ${S.gc.map((x, i) => (x.ok || x.huy ? '' : `<div class="note row sp" style="margin-bottom:16px"><span><b>Có bếp nhận nấu thêm:</b> ${so(x.n)} suất, ${GH[x.m]} ${thuong(dm(at(x.i + 1)))}. ${bepDu() ? '' : 'Xong phần ở trên thì đưa vào lịch.'}</span><button class="b p" data-a="okcom" data-v="${i}" ${bepDu() ? '' : 'disabled'}>Đưa vào lịch</button></div>`)).join('')}
 ${thieuCom()
   .map((x) => [x, comChoBep(x.i, x.m, 1)])
   .filter(([, n]) => n)
   .map(([x, n]) => `<div class="note" style="margin-bottom:16px"><b>Đã có tiền cho ${so(n)} suất</b>, ${GH[x.m]} ${thuong(dm(at(x.i + 1)))}, chưa có bếp nhận nấu. Bữa này đang nằm đầu màn hình của bếp.</div>`)
   .join('')}
 <section class="wk"><div><b>Ngày</b><b>Bữa trưa</b><b>Bữa chiều</b></div>${g.map((d, i) => `<div><b>${dm(at(i + 1))}</b>${d.map(cell).join('')}</div>`).join('')}</section>
 ${
   S.moves.length
     ? `<section><h2>Đã nhờ các bếp</h2><ul class="mv">${S.moves
         .map((m) => {
           const [b, d, k, n] = CA[m.i];
           return `<li><span>${BEP[b].t}, ${n} suất: ${['trưa', 'chiều'][k]} ${thuong(TH[d])} sang <b>${['trưa', 'chiều'][m.to[1]]} ${thuong(dm(at(m.to[0] + 1)))}</b></span><b class="${m.st === 'no' ? 'hi' : ''}">${{ cho: 'Chờ bếp trả lời', ok: 'Bếp đồng ý', no: 'Bếp không đổi được' }[m.st]}</b></li>`;
         })
         .join('')}</ul></section>`
     : ''
 }
 <section class="cmp"><div><h2>Món hôm nay, theo chỉ định của khoa</h2>${df.map((f) => `<div class="m"><span>${f[0]}: ${so(n * f[1])} suất</span><u><span style="width:${(f[1] * 100) / 0.58}%"></span></u></div>`).join('')}</div>
 <div><h2>Bếp cần có gì để tham gia</h2><ul class="mv"><li>Giấy xác nhận an toàn thực phẩm còn hạn</li><li>Lưu mẫu món ăn 24 giờ</li><li>Ghi nhiệt độ lúc giao</li><li>Có bếp nấu thay khi bận đột xuất</li></ul></div></section>`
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
      'Xếp những người cùng tuyến, cùng ngày hẹn vào chung một xe.',
      HINH.xe,
    ) +
    `<div class="fig"><div><b>${seat}/${all}</b><small>người đã có chỗ</small></div><div><b>${act.length ? Math.round((seat / act.reduce((s, v) => s + v.seat, 0)) * 100) + '%' : '0%'}</b><small>số ghế có người ngồi</small></div><div><b>${fm(veP)}</b><small>tiền xe người bệnh không phải trả (một chiều, tính 900đ mỗi km)</small></div></div>
 ${S.veh
   .filter((v) => !v.ok && !v.huy)
   .map(gtPhong)
   .join('')}
 <div class="row" style="margin-bottom:18px">${S.ghep ? '<button class="b" data-a="unghep">Xếp lại từ đầu</button><small>Người có điểm ưu tiên cao được xếp trước, rồi mới tính số ghế và ghế ngả.</small>' : `<button class="b p" data-a="ghep">Xếp xe cho ${khach().length} gia đình</button><small>Đã có ${S.veh.filter((v) => v.ok).length} xe nhận chạy. Xếp xong sẽ thấy xe trên bản đồ và điểm danh được từng người.</small>`}</div>
 ${act.map(theXe).join('')}
 <section><h2>${S.ghep ? 'Chưa có chỗ' : 'Đang chờ xếp xe'}</h2>${
   con.length
     ? `<ul class="mv">${Object.entries(by)
         .map(
           ([t, k]) =>
             `<li><span><b>${TUYEN[t]}</b>, ${thuong(dm(truoc(k[0].h)))}: ${k.reduce((s, x) => s + x.pp, 0)} người (${k.map((x) => x.n).join(', ')})</span>${S.ghep ? `<b class="hi">Cần thêm xe ${k.reduce((s, x) => s + x.pp, 0) > 4 ? '7' : '4'} chỗ</b>` : ''}</li>`,
         )
         .join(
           '',
         )}</ul>${S.ghep ? '<p class="s" style="margin-top:10px">Tuyến thiếu xe đã hiện ở màn hình của Xe 0đ và của nhà hảo tâm có xe nhà.</p>' : ''}`
     : '<p>Mọi gia đình đã có chỗ.</p>'
 }</section>
 <section><h2>Trước khi xe chạy</h2><ul class="mv"><li>Khoa điều trị xác nhận người bệnh đủ sức đi đường</li><li>Bác tài chỉ biết tên gọi, điểm đón và loại ghế, không biết bệnh</li><li>Quá 15 phút chưa thấy khách ở điểm đón thì phòng gọi cho gia đình</li></ul></section>`
  );
};

V['vien-phi'] = () => {
  return (
    H(
      'Viện phí',
      'Tiền góp vào thẳng tài khoản bệnh viện hoặc quỹ hợp pháp. Ở đây chỉ đối chiếu từng khoản.',
    ) +
    `<div class="fig"><div><b>${fm(S.quy)}</b><small>quỹ bệnh viện còn lại</small></div><div><b>${fm(S.cases.filter((c) => c.ok).reduce((t, c) => t + left(c), 0))}</b><small>còn thiếu ở các ca đã duyệt</small></div><div><b>${S.pl.filter((p) => !p.ok && !p.huy).length}</b><small>khoản chờ kế toán xác nhận</small></div></div>
 ${canXmTam() ? gtPhong(hoSo('tam')) : daXM('tam') ? `<section><h2>Người góp</h2>${xmGhi('tam')}</section>` : ''}
 <section><h2>Đối chiếu từng khoản</h2>${S.pl.length ? `<ul class="mv">${S.pl.map((p, i) => `<li><span><b>${fm(p.v)}</b> cho ${p.com ? `${so(p.com.n)} suất cơm ${GH[p.com.m]} ${thuong(dm(at(p.com.i + 1)))}` : p.id}, lúc ${p.t}<br><small>Nội dung chuyển khoản: ${p.ma}</small>${p.com ? '<br><small>Chỉ dùng cho suất ăn, không trộn với viện phí</small>' : ''}</span>${p.huy ? '<span><b>Người góp đã hủy</b></span>' : p.ok ? `<span><b>Đã khớp</b><br><small>Biên lai BL-${String(1041 + i)}</small></span>` : !p.ck && canXmTam() ? '<span><b>Chờ xác minh người góp</b></span>' : `<button class="b p" data-a="khop" data-v="${i}">Bệnh viện đã nhận tiền</button>`}</li>`).join('')}</ul>` : '<p>Chưa có khoản mới. Nhà hảo tâm góp thì khoản đó hiện ở đây để kế toán đối chiếu.</p>'}</section>`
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
    v: o.filter((c) => c.dong).length,
    cm: gopCom().filter((p) => p.ok).reduce((s, p) => s + p.com.n, 0),
  };
};
V['bao-cao'] = () => {
  const r = rep();
  return (
    H(
      'Báo cáo',
      'Tổng hợp từ các ca đã duyệt, lịch bếp và chuyến xe.',
    ) +
    `${r.o.length ? `<div class="di-tiep"><div>${r.o.map((c) => mat(MAT[c.id])).join('')}</div><p><b>${r.o.map((c) => c.n).join(', ')}</b><br>${r.d === r.o.length ? 'đã đủ viện phí cho đợt này.' : r.d + ' người đã đủ viện phí cho đợt này, những người còn lại đang chờ góp thêm.'}</p></div>` : ''}<div class="fig"><div><b>${r.v}/${r.o.length}</b><small>người đã vào viện đúng hẹn</small></div><div><b>${r.d}/${r.o.length}</b><small>ca đã duyệt có đủ viện phí</small></div><div><b>${so(r.su)}</b><small>suất cơm đã cấp phiếu</small></div><div><b>${r.ng}</b><small>chỗ xe đã xếp</small></div><div><b>${fm(r.f + r.g + r.b)}</b><small>quỹ, nhà hảo tâm và BHYT tìm thêm</small></div></div>
 <section><h2>Điểm ưu tiên trước và sau gói hỗ trợ</h2><div class="wk">${r.o
   .map((c) => {
     const a = risk({ ...c, ok: 0, got: 0, benOn: 0 }),
       b = risk(c);
     return `<div><b>${c.n}</b><div class="m bad"><u><span style="width:${a}%"></span></u><span>Trước: ${a}</span></div><div class="m"><u><span style="width:${b}%"></span></u><span>Sau (ước tính): ${b}</span></div></div>`;
   })
   .join(
     '',
   )}</div><p class="s" style="margin-top:8px">Điểm sau chỉ là ước tính. Người bệnh có vào viện đúng hẹn hay không mới là kết quả thật.</p></section>
 <section><div class="row sp"><h2>Thư gửi nhà tài trợ, bản nháp</h2><button class="b" data-a="copy">Chép nội dung</button></div><textarea id="bc" aria-label="Bản nháp báo cáo">Kính gửi quý nhà tài trợ,

Đến ${thuong(dm(T0))}, phòng Công tác xã hội đã duyệt gói hỗ trợ cho ${r.o.length} người bệnh ung thư, trong đó ${r.d} người đã đủ viện phí cho đợt điều trị này.

Quỹ bệnh viện đã chi ${fm(r.f)}, nhà hảo tâm góp ${fm(r.g)}.${r.cm ? ` Nhà hảo tâm góp thêm tiền cho ${so(r.cm)} suất cơm.` : ''}${r.b ? ` Rà lại bảo hiểm y tế, chúng tôi tìm thêm được khoảng ${fm(r.b)} quyền lợi, đang chờ xác nhận.` : ''} Các bếp 0đ đã nhận nấu ${so(r.su)} suất cơm${r.ng ? `, và các chuyến xe 0đ có chỗ cho ${r.ng} người bệnh và người nhà` : ''}.

Khoản nào cũng có biên lai để đối chiếu. Tên người bệnh được giữ kín, đúng như chúng tôi đã hứa với họ.

Trân trọng.</textarea><p class="s">Các con số lấy từ hồ sơ. Anh chị đọc lại trước khi gửi.</p></section>`
  );
};
