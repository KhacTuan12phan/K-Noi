/* Màn hình Mạng tri thức: nhánh nào nở hoa là dùng được, nhánh nét đứt là đã loại. */

const trieu = (v) => (v ? (v / M).toLocaleString('vi-VN', { maximumFractionDigits: 2 }) + ' triệu' : '0đ');
const XET = '2025-12-20'; /* ngày giả định, trước khi mức hưởng đổi */

/* Xếp mạng của một người thành các nhánh: điều đã biết, điều suy ra, kết luận. */
const nhanhCua = (c, r, G) => {
  const k = 'case:' + c.id,
    biet = (q, x = () => '') => G.ra(k, q).map((e) => ({ id: e[2], tren: TT.relations[q][0] + x(e), t: G.ten(e[2]) })),
    nhom = [...new Set(r.quyen.map((q) => q.d[1][2]))].map((id) => ({ id, tren: 'chứng nhận', t: G.ten(id) })),
    chua = (f, id) => f.d.filter((h) => h[0] === f.id || h[2] === f.id).map((h) => (h[0] === f.id ? h[2] : h[0])).concat(id ? [id] : []),
    dx = G.ra(k, 'diagnosed')[0][2],
    tu = G.ra(k, 'on_route')[0][2],
    mon = G.ra(k, 'needs_diet')[0][2];
  return [
    {
      lop: 'quyen',
      trai: biet('has_paper'),
      giua: nhom,
      phai: r.quyen.length
        ? r.quyen
            .map((q) => (q.id.startsWith('clause:') ? q : { ...q, id: 'het-han', t: 'Quyền lợi theo giấy này' }))
            .map((q) => ({ ...q, tu: [q.d[1][2]], t: q.t.split(' theo ')[0], phu: q.ok ? 'Giảm thêm ' + trieu(q.v) : q.vi }))
        : [{ id: 'giu', t: 'Giữ mức BHYT đang hưởng', phu: 'Giấy này không chứng nhận nhóm nào', tu: [G.ra(k, 'has_paper')[0][2]], trung: 1 }],
    },
    {
      lop: 'tien',
      trai: [
        ...biet('owes', (e) => ' ' + trieu(e[3].v)).map((x) =>
          x.id === 'cost:copay' && r.giam ? { ...x, tren: `phải trả ${trieu(r.no[x.id])}, còn ${trieu(r.no[x.id] - r.giam)}` } : x,
        ),
        ...biet('diagnosed'),
        ...biet('in_group'),
      ],
      phai: r.nguon.map((f) => ({
        ...f,
        tu: f.ok ? chua(f) : [/^Chỉ nhận/.test(f.vi) ? dx : 'cost:selfpay'],
        phu: f.ok ? 'Thuộc diện được chi' : f.vi,
      })),
    },
    { lop: 'an', trai: biet('needs_diet'), phai: r.bep.map((f) => ({ ...f, tu: [mon], phu: f.ok ? 'Nấu được món ' + c.diet : f.vi })) },
    {
      lop: 'di',
      trai: [...biet('on_route'), ...biet('visits')],
      phai: r.xe.map((f) => ({ ...f, tu: f.ok ? chua(f) : [/lịch hẹn/.test(f.vi) ? G.ra(k, 'visits')[0][2] : tu], phu: f.ok ? 'Đúng tuyến, đúng ngày hẹn' : f.vi })),
    },
    {
      lop: 'tam',
      trai: biet('says'),
      phai: [...new Set(r.viec.map((f) => f.id))].map((id) => {
        const f = r.viec.filter((x) => x.id === id);
        return { ...f[0], d: f.flatMap((x) => x.d), tu: f.map((x) => x.d[0][2]), phu: 'Gợi ý để nhân viên gọi' };
      }),
    },
  ].filter((b) => b.trai.length);
};

const COT = { trai: [21, 23.5], giua: [50, 16], phai: [73, 27] }; /* phần trăm: lề trái, bề rộng */
const CAO = 52,
  HO = 8,
  CACH = 26;

/* nhãn nhỏ: dịch vụ VNPT nào đưa thông tin này vào */
const nhanDv = (G, id) => G.boi(id).map((e) => `<i class="dv">${G.ten(e[0]).replace('VNPT ', '')}</i>`).join('');

const veMang = (c, B, chon, G) => {
  const vt = {},
    o = [];
  let y = 0;
  B.forEach((b) => {
    const n = Math.max(b.trai.length, b.phai.length, b.giua?.length || 0),
      h = n * (CAO + HO) - HO;
    ['trai', 'giua', 'phai'].forEach((cot) => {
      const L = b[cot] || [],
        dau = y + (h - (L.length * (CAO + HO) - HO)) / 2;
      L.forEach((x, i) => {
        vt[x.id] = { x: COT[cot][0], w: COT[cot][1], y: dau + i * (CAO + HO) + CAO / 2 };
        o.push([cot, x, b.lop]);
      });
    });
    y += h + CACH;
  });
  const cao = y - CACH,
    goc = { x: 0, w: 12.5, y: cao / 2 },
    noi = (a, b, lop) => {
      const x1 = (a.x + a.w) * 10,
        x2 = b.x * 10,
        m = (x2 - x1) * 0.5;
      return `<path class="${lop}" d="M${x1} ${a.y}C${x1 + m} ${a.y} ${x2 - m} ${b.y} ${x2} ${b.y}"/>`;
    },
    tren = new Set(chon ? chon.d.map((h) => [h[0], h[2]].sort().join()) : []),
    sang = (a, b) => tren.has([a, b].sort().join());
  const k = 'case:' + c.id,
    day = [];
  B.forEach((b) => {
    b.trai.forEach((x) => day.push([sang(k, x.id) ? 2 : 1, noi(goc, vt[x.id], sang(k, x.id) ? 'sang' : 'than')]));
    b.giua?.forEach((x) => day.push([sang(b.trai[0].id, x.id) ? 2 : 1, noi(vt[b.trai[0].id], vt[x.id], sang(b.trai[0].id, x.id) ? 'sang' : 'than')]));
    b.phai.forEach((f) =>
      f.tu.forEach((t) => vt[t] && day.push([f === chon ? 2 : 0, noi(vt[t], vt[f.id], (f === chon ? 'sang ' : '') + (f.ok || f.trung ? 'than' : 'bo'))])),
    );
  });
  return `<div class="mang" style="height:${cao}px"><svg viewBox="0 0 1000 ${cao}" preserveAspectRatio="none" aria-hidden="true">${day
    .sort((a, b) => a[0] - b[0])
    .map((x) => x[1])
    .join('')}</svg><div class="goc" style="top:${goc.y}px">${mat(MAT[c.id])}<b>${c.n}</b><small>${c.age} tuổi, ${c.que ? 'quê ' + c.que : c.tinh}</small></div>${o
    .map(([cot, x, lop]) => {
      const p = `style="left:${COT[cot][0]}%;width:${COT[cot][1]}%;top:${vt[x.id].y - CAO / 2}px"`;
      if (cot !== 'phai') return `<div class="nut ${lop}" ${p}><small>${E(x.tren)}</small><span>${E(x.t)}</span>${nhanDv(G, x.id)}</div>`;
      if (x.trung) return `<div class="ket trung" ${p}><b>${E(x.t)}</b><small>${E(x.phu)}</small></div>`;
      return `<button class="ket ${lop} ${x.ok ? 'no' : 'bo'}" id="n-${E(x.id)}" data-a="nut" data-v="${E(x.id)}" aria-pressed="${x === chon}" ${p}>${x.ok ? '<svg viewBox="-20 -20 40 40" aria-hidden="true"><use href="#hoa"/></svg>' : ''}<b>${/^Hết hiệu/.test(x.vi) ? `<s>${E(x.t)}</s>` : E(x.t)}</b><small>${E(x.phu)}</small>${nhanDv(G, x.id)}</button>`;
    })
    .join('')}</div>`;
};

/* dịch vụ VNPT nào góp thông tin cho kết luận đang xem */
const dvCua = (G, f) => {
  const L = [...new Set([f.id, ...f.d.flatMap((h) => [h[0], h[2]])])].flatMap((id) => (G.nut.has(id) ? G.boi(id) : []));
  return L.length
    ? `<h3>API VNPT góp thông tin</h3><ul class="mv dv-gop">${L.map((e) => `<li><b>${G.ten(e[0])}</b> ${TT.relations[e[1]][0]}: ${E(G.ten(e[2]))}</li>`).join('')}</ul><p class="s">API chỉ đưa thông tin vào. Được hay không là do luật xét và nhân viên duyệt.</p>`
    : '';
};

V.mang = () => {
  const c = cur(),
    G = dungMang(),
    hen = G.ra('case:' + c.id, 'visits')[0][2].slice(4),
    r = suyLuan(c.id, S.xet || hen, G),
    B = nhanhCua(c, r, G),
    het = B.flatMap((b) => b.phai).filter((f) => !f.trung),
    chon = het.find((f) => f.id === S.nut) || het.find((f) => f.ok) || het[0],
    goc = [...r.quyen, ...r.nguon].find((f) => f.id === chon.id);
  return (
    (khu === 'phong'
      ? H('Căn cứ xét hỗ trợ', 'Vì sao người này được hưởng quyền lợi, quỹ, bếp hay chuyến xe đó. Nhánh có hoa là dùng được. Nhánh nét đứt là không, có ghi lý do.', '<a class="b" href="#ca">Về hồ sơ</a>')
      : H('Mạng tri thức', 'Giấy tờ, quyền lợi, nguồn tiền, bếp và xe được nối thành một mạng. Máy đi theo từng mối nối để tìm phần hỗ trợ phù hợp. Nhánh có hoa là dùng được. Nhánh nét đứt là không, có ghi lý do.')) +
    `<div class="chon-nguoi" role="group" aria-label="Chọn người bệnh">${S.cases
      .map((x) => `<button data-a="sel" data-v="${x.id}" aria-pressed="${x === c}">${mat(MAT[x.id])}<span>${x.n}</span></button>`)
      .join('')}</div>
 <div class="row xet" role="group" aria-label="Ngày để xét hiệu lực"><span>Xét quyền lợi theo ngày khám</span>${[
   ['', ngay(hen)],
   [XET, 'giả sử ' + ngay(XET)],
 ]
   .map((x) => `<button class="b" data-a="xet" data-v="${x[0]}" id="xet-${x[0] || 'hen'}" aria-pressed="${(S.xet || '') === x[0]}">${x[1]}</button>`)
   .join('')}<small>Đổi ngày thì mức hưởng đổi theo luật đang có hiệu lực hôm đó.</small></div>
 <div class="mang-cuon" tabindex="0" role="region" aria-label="Mạng của ${c.n}">${veMang(c, B, chon, G)}</div>
 <section class="cmp"><div class="vi-sao ${chon.ok ? '' : 'loai'}"><h2>${chon.ok ? 'Vì sao được' : 'Vì sao không được'}: ${E(goc?.t || chon.t)}</h2><ol>${chon.d
   .filter((h, i) => i === chon.d.findIndex((x) => x.join() === h.join()))
   .map((h) => `<li>${E(G.ten(h[0]))} <b>${TT.relations[h[1]][0]}</b> ${E(G.ten(h[2])[0].toLowerCase() + G.ten(h[2]).slice(1)).replace(/^bHYT/, 'BHYT').replace(/^quốc/, 'Quốc')}</li>`)
   .join('')}${chon.ok ? '' : `<li><b>${E(chon.vi)}</b></li>`}</ol>${dvCua(G, chon)}${goc?.can ? `<p class="s">Căn cứ: <a href="${goc.url}">${goc.can}</a>. Bộ phận BHYT xác nhận trước khi áp dụng.</p>` : ''}</div>
 ${khu === 'phong' ? '</section>' : `<div><h2>Máy đọc, luật xét, người duyệt</h2><ul class="mv"><li>Mô hình học máy đọc lời nói và giấy tờ, rồi đưa vào mạng.</li><li>Luật đi theo các mối nối để biết ai được gì. Cùng hồ sơ, cùng ngày thì lúc nào cũng ra một đáp án.</li><li>Bếp và xe chỉ được chọn trong các nhánh còn lại, nên không xếp nhầm món hay nhầm tuyến.</li><li>Nhân viên xem lý do rồi mới duyệt.</li></ul></div></section>
 <section><h2>Bốn API VNPT nằm ở đâu trong mạng</h2><table class="stack"><thead><tr><th>API</th><th>Đưa gì vào mạng</th><th>Ai chốt</th><th>Mối nối</th></tr></thead><tbody>${API_VNPT.map((a) => `<tr><td data-l="API"><b>VNPT ${a.ten}</b></td><td data-l="Đưa gì vào mạng">${a.mang}</td><td data-l="Ai chốt">${a.chot}</td><td data-l="Mối nối">${G.canh.filter((e) => e[0] === 'service:' + a.k).length}</td></tr>`).join('')}</tbody></table><p class="s">Mỗi API đọc một thứ khác nhau, không thứ gì bị hai API cùng đọc. <a href="#ai">Xem mỗi API làm gì và không làm gì</a></p></section>
 <section class="fig do"><div><b>${G.nut.size}</b><small>nút, thuộc ${Object.keys(TT.node_types).length} loại</small></div><div><b>${G.canh.length}</b><small>mối nối, thuộc ${Object.keys(TT.relations).length} loại quan hệ</small></div><div><b>20/20</b><small>tình huống chọn đúng điều khoản theo ngày khám. Tìm theo chữ đúng 12/20, thêm bộ lọc ngày đúng 16/20. Các tình huống do nhóm tự soạn.</small></div></section>`}
 <p class="s">Quỹ, bếp và xe là dữ liệu mẫu. Điều khoản BHYT do nhóm tóm tắt, chưa được cán bộ BHYT rà soát.</p>`
  );
};
