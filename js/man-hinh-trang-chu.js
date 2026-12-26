/* Trang đầu: nói với người bệnh trước, rồi mới nói về sản phẩm. */

const CUA = [
  ['nguoi-benh', 'c1n', 'hanh', 'Tôi đang điều trị', 'Trả lời vài câu ngắn, xem phiếu cơm, vé xe và ai đang lo cùng mình.'],
  ['nha-hao-tam', 'c2n', 'gop', 'Tôi muốn giúp một tay', 'Góp đúng phần còn thiếu: viện phí, bữa cơm hay chuyến xe.'],
  ['ca', 'c3n', 'thu', 'Tôi làm ở bệnh viện', 'Biết hôm nay nên gọi cho ai trước, và duyệt gói hỗ trợ trong một lần.'],
];
const BON = [
  ['tien', 'Viện phí', 'Rà lại bảo hiểm trước, rồi tới quỹ bệnh viện và người góp.'],
  ['com', 'Bữa cơm', 'Phiếu ăn cho cả người nhà. Khó nuốt thì có món mềm.'],
  ['xe', 'Chuyến xe', 'Đón gần nhà, tới viện đúng lịch truyền thuốc.'],
  ['tam', 'Người trò chuyện', 'Khi lòng nặng quá, người thật gọi cho bạn, không phải máy.'],
];
/* bốn mảnh của logo và ý nghĩa; mỗi mảnh lấy thẳng từ logo thật */
const mieng = (vb, ...k) => `<svg viewBox="${vb}" aria-hidden="true">${k.map((x) => $('#lk .' + x).outerHTML).join('')}</svg>`;
const Y_NGHIA = [
  [['16 -4 58 108', 'lk-a', 'lk-b'], 'Hai chiếc lá là hai bàn tay', 'Một của người bệnh, một của người tới giúp. Hai sắc xanh khác nhau, vì trước đó họ là người lạ.'],
  [['46 32 40 36', 'lk-t'], 'Dấu nối là một trái tim', 'Người mình hay gọi ung thư là bệnh K. Đứng ngay sau chữ K phải là một tấm lòng.'],
  [['201 -10 60 38', 'lk-mu'], 'Dấu mũ là một mái nhà', 'Nhà thì xa, viện thì lạ. Ai cũng cần một chỗ để tựa vào.'],
  [['273 -9 36 36', 'lk-h'], 'Chữ i nở một bông đào', 'Mỗi đợt điều trị đi qua là một bông hoa nở, như cành đào của chị Hạnh.'],
];
V['trang-chu'] = () => `<div class="nha">
<div class="mo"><img class="tranh" src="img/mam-com.jpg" alt="Sáu người ngồi quanh bàn ăn dưới cành đào. Người phụ nữ đội khăn màu san hô ôm bát cháo nóng, nhân viên công tác xã hội và một người bạn đồng cảnh ngồi sát bên. Cô bếp bưng nồi cháo, một người lớn tuổi trao phong bì có trái tim, bác tài ngồi cùng, chiếc xe đỗ phía sau. Phía trước còn một chiếc bát trống.">
 <header><a href="#trang-chu" aria-label="K-Nối"><svg class="lon" viewBox="0 -30 309 132" aria-hidden="true">${$('#lk').innerHTML}</svg></a><nav aria-label="Lối vào nhanh"><a href="#ca">Nhân viên</a><a href="#bep">Bếp 0đ</a><a href="#xe">Chuyến xe 0đ</a><a href="#ai">Bên trong AI</a></nav></header>
 <div class="loi-mo"><h1><span>Không ai phải chống&nbsp;chọi với ung&nbsp;thư một&nbsp;mình.</span></h1>
 <p>Viện phí, bữa cơm, chuyến xe, một người để trò chuyện. K-Nối giúp phòng Công tác xã hội bệnh viện nhận ra sớm ai sắp phải dừng điều trị, rồi gọi mọi người cùng tới.</p>
 <button class="b p" data-a="ke">Đi cùng chị Hạnh qua 7 bước</button></div>
</div>
<div class="cua">${CUA.map(([h, k, m, t, p]) => `<a class="${k}" href="#${h}"><img src="img/${m}.jpg" alt="" width="132" height="132"><span><b>${t}</b>${p}</span></a>`).join('')}</div>
<section class="bon"><h2>Bốn việc được lo cùng một lúc</h2><p>Có tiền mà không có xe thì vẫn không tới được viện. Nên <span class="nb">K-Nối</span> gom bốn việc vào một gói, để người bệnh không phải đi xin từng nơi.</p>
 <svg class="noi" viewBox="0 0 1120 96" aria-hidden="true"><path d="M-10 74C190 88 330 44 560 58S940 70 1130 34L1130 36C940 76 780 70 560 65S190 98-10 84Z" fill="var(--go)"/>${[[60, 80], [345, 60], [630, 61], [915, 59]].map(([x, y], i) => `<path d="M${x - 12} ${y}Q${x - 4} ${y - 14} ${x} ${y - 26}" fill="none" stroke="var(--go)" stroke-width="3.500" stroke-linecap="round"/><g transform="translate(${x} ${y - 30}) scale(1.500) rotate(${i * 21})"><use href="#hoa"/></g>`).join('')}</svg>
 <ul>${BON.map(([k, t, p]) => `<li><h3>${ic(k)}${t}</h3><p>${p}</p></li>`).join('')}</ul></section>
<section class="y"><div class="y-lon"><svg viewBox="0 -30 309 132" role="img" aria-label="Logo K-Nối"><use href="#lk"/></svg></div><div><h2>Trong chữ <span class="nb">K-Nối</span> có gì</h2><ul>${Y_NGHIA.map(([m, a, b]) => `<li><i>${mieng(...m)}</i><div><h3>${a}</h3><p>${b}</p></div></li>`).join('')}</ul></div></section>
<section class="thu"><div class="la-thu"><p>Gửi bạn đang điều trị,</p><p>Chúng mình không biết hết những đêm bạn mất ngủ. Nhưng tiền viện phí, bữa cơm, quãng đường ra viện là những thứ có thể chia ra để cùng gánh.</p><p>Hôm nào khó quá, bạn không cần tỏ ra mạnh mẽ. Chúng mình làm <span class="nb">K-Nối</span> để khi bạn chỉ nói một câu, đã có người thật gọi lại.</p><p>Đội <span class="nb">K-Nối</span></p></div>
 <div><h2>Điều K-Nối giữ với người bệnh</h2><dl><div><dt>Không lộ tên, không đăng ảnh</dt><dd>Nhà hảo tâm chỉ thấy hoàn cảnh chung và số tiền còn thiếu, khi người bệnh đồng ý.</dd></div><div><dt>Người thật quyết định</dt><dd>AI nghe, đọc và tính. Nhân viên công tác xã hội là người duyệt.</dd></div><div><dt>Không giữ tiền của ai</dt><dd>Tiền đi thẳng vào bệnh viện hoặc quỹ hợp pháp, có biên lai.</dd></div><div><dt>Luôn có lối gặp người thật</dt><dd>Ở màn hình nào của người bệnh cũng có nút gọi nhân viên.</dd></div></dl></div></section>
<footer><p><b>Bạn đang cần giúp thật?</b> Trang này là bản chạy thử, chưa nhận hồ sơ. Hãy tới phòng Công tác xã hội của bệnh viện bạn đang điều trị. Cấp cứu gọi <a href="tel:115">115</a>.</p><p>Bài dự thi VNPT AI Hackathon 2026. Mọi người, số tiền và bệnh viện trong bản này là dữ liệu mẫu. Ảnh do AI tạo, không phải người bệnh thật. <a href="https://github.com/KhacTuan12phan/K-Noi">Mã nguồn</a></p></footer>
</div>`;
