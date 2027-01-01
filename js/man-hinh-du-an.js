/* Khu Về dự án: vì sao cần K-Nối, nhật ký xử lý. Người bệnh, nhà hảo tâm và nhân viên không cần tới đây. */

/* năm vai, năm luồng: định nghĩa lấy từ luong.js */
V.luong = () =>
  H('Năm vai, năm luồng', 'Người bệnh ở bên cần giúp. Nhà hảo tâm, bếp và xe ở bên đến giúp. Nhân viên công tác xã hội dùng chính, đứng giữa nối hai bên. Nhà hảo tâm góp lẻ từng lần, còn bếp và nhà xe làm đều theo lịch.') +
  `<div class="cac-luong">${['benh', 'phong', 'tam', 'bep', 'xe']
    .map((k) => {
      const x = LUONG[k];
      return `<article class="luong ${k}"><header>${net(x.hinh)}<div><h2>${x.ten}</h2><small>${{ benh: 'Bên cần giúp', phong: 'Dùng chính, nối hai bên' }[k] || 'Bên đến giúp'}</small></div><a class="b" href="#${x.o}">Mở màn hình</a></header>
 <p><b>Bắt đầu khi:</b> ${thuong(x.mo)}.</p><ol>${x.buoc.map(([t, p]) => `<li><b>${t}</b><span>${p}</span></li>`).join('')}</ol>${(x.them || []).map(([t, p]) => `<p><b>${t}:</b> ${p}</p>`).join('')}<p><b>Kết thúc khi:</b> ${thuong(x.dong)}.</p><p><b>Không thấy:</b> ${thuong(x.khong)}.</p></article>`;
    })
    .join('')}<article class="luong moi-xem"><h2>Muốn xem cả năm vai làm việc với nhau?</h2><p>Câu chuyện của An Tâm đi qua 7 bước, từ lúc hỏi thăm tới lúc vào viện. Mỗi bước ghi rõ đang ở màn hình của ai.</p><button class="b p" data-a="ke">Xem câu chuyện của An Tâm</button></article></div>
 <section><h2>Khi các vai chạm nhau</h2><table class="stack va-cham"><thead><tr><th>Tình huống</th><th>Giữa ai với ai</th><th>K-Nối xử lý</th><th>Trên web</th></tr></thead><tbody>${CHAM.map(([a, b, c, d]) => `<tr><td data-l="Tình huống"><b>${a}</b></td><td data-l="Giữa ai">${b}</td><td data-l="Xử lý">${c}</td><td data-l="Trên web">${d ? 'Đã có' : 'Chưa có'}</td></tr>`).join('')}</tbody></table></section>`;

V['vi-sao'] = () => {
  const s = sim(),
    bar = (x) => {
      const m = Math.max(...s.a.map((k) => k.v), ...s.b.map((k) => k.g));
      return `<div class="m ${x.v < x.g - 1 ? 'bad' : ''}"><span>${x.n}: ${fm(x.v)} / cần ${fm(x.g)}</span><u><span style="width:${(x.v / m) * 100}%"></span><i style="left:${(x.g / m) * 100}%"></i></u></div>`;
    };
  return (
    H('Vì sao cần K-Nối', 'Có những lần lỡ hẹn không phải vì bệnh, mà vì hết tiền, không có xe, hay không ai lo cơm nước.') +
    `<ul class="mv su-that"><li><span><b>68%</b> gia đình có người bệnh ung thư ở Việt Nam kiệt quệ tài chính ngay trong năm đầu. <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8464564">Nguồn: nghiên cứu ACTION, dẫn lại trên PMC</a></span></li>
 <li><span><b>4.800–5.000 lượt mỗi ngày</b> là số cơ sở II tiếp nhận, đa số người bệnh từ miền Tây, Đông Nam Bộ và Tây Nguyên. <a href="https://tienphong.vn/benh-nhan-ung-thu-va-vat-cho-tu-sang-den-khuya-de-xa-tri-post1883955.tpo">Nguồn: Tiền Phong, 10/2026</a></span></li>
 <li><span><b>Xe miễn phí hay được nhắc tới vào dịp Tết</b>, như 13 xe chở 360 người của Bệnh viện K đầu năm 2024. <a href="https://thoibaotaichinhvietnam.vn/tien-benh-nhan-ung-thu-ve-que-don-tet-tren-chuyen-xe-yeu-thuong-0-dong-144721.html">Nguồn: Thời báo Tài chính</a></span></li>
 <li><span><b>Bếp 0đ nấu theo đợt</b>: gần bệnh viện, bếp của Mặt trận phường Tân Phú cũ nấu ba đợt mỗi tháng, mỗi đợt 400–600 suất. <a href="https://tuoitre.vn/nhung-can-nha-tro-dac-biet-cua-benh-nhi-ung-thu-20240415082910414.htm">Nguồn: Tuổi Trẻ, 2024</a></span></li></ul>
 <section><h2>Cùng ${S.pool} triệu, chia cách nào giúp được nhiều người hơn?</h2><p>Phép tính trên ${s.n} ca mẫu. Bên trái giả định tiền góp đi theo số lượt chia sẻ trên mạng. Bên phải là cách của K-Nối: ai có điểm ưu tiên cao thì giúp trước.</p>
 <label class="row" style="margin-bottom:14px">Số tiền có trong tay <input type="range" id="pool" min="10" max="50" step="5" value="${S.pool}" style="flex:1;max-width:320px;height:44px;accent-color:var(--leaf)"><b>${S.pool} triệu</b></label>
 <div class="cmp"><div><div class="fig" style="padding-bottom:10px"><div><b class="hi">${s.A}/${s.n}</b><small>ca đủ tiền nếu chia theo lượt chia sẻ, ca được chia sẻ nhiều dư ${fm(s.du)}</small></div></div>${s.a.map(bar).join('')}</div>
 <div><div class="fig" style="padding-bottom:10px"><div><b>${s.B}/${s.n}</b><small>ca đủ tiền nếu chia theo điểm ưu tiên</small></div></div>${s.b.map(bar).join('')}</div></div></section>`
  );
};

V['nhat-ky'] = () =>
  H('Nhật ký xử lý', 'Mỗi thao tác ở các màn hình để lại một dòng ở đây, kèm ghi chú đã chạy thật hay còn mô phỏng.') +
  `<div class="note">Điểm ưu tiên hỗ trợ của An Tâm lúc này: <b>${risk(hanh())}/100</b>. Chỉ nhân viên thấy điểm này, gia đình không thấy.</div>
 ${demApi()}
 <section><h2>Từng thao tác</h2><div class="log">${S.log
   .slice(0, 30)
   .map((l) => `<div>${l.t} <b>${API_VNPT.some((a) => a.ten === l.m) ? 'VNPT ' : ''}${l.m}</b><span class="tag">${l.r ? 'chạy thật' : 'mô phỏng'}</span><br>${E(l.i)}: ${E(l.o)}</div>`)
   .join('')}</div></section>`;
