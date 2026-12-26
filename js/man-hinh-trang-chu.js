/* Trang đầu: nói với người bệnh trước, rồi mới nói về sản phẩm. */

const BON = [
  ['tien', 'Viện phí', 'Kiểm tra lại bảo hiểm trước, rồi tới quỹ bệnh viện và người ủng hộ kinh phí.'],
  ['com', 'Bữa cơm', 'Phiếu ăn cho bệnh nhân K. Tất cả thực đơn đều đặt cái Tâm của đầu bếp.'],
  ['xe', 'Chuyến xe', 'Đúng lịch tái khám theo phác đồ, tận tâm trên từng nẻo đường.'],
  ['tam', 'Người trò chuyện', 'Khi lòng nặng quá, đã có chúng tôi. Thứ mà AI không thay thế được là <b>ĐỒNG CẢM</b> và <b>THẤU HIỂU</b>.'],
];
/* bốn mảnh của logo và ý nghĩa; mỗi mảnh lấy thẳng từ logo thật */
const mieng = (vb, ...k) => `<svg viewBox="${vb}" aria-hidden="true">${k.map((x) => $('#lk .' + x).outerHTML).join('')}</svg>`;
const Y_NGHIA = [
  [['16 -4 58 108', 'lk-a', 'lk-b'], 'Hai chiếc lá là hai bàn tay', 'Một của người bệnh, một của người tới giúp. Hai sắc xanh khác nhau, vì trước đó họ là người lạ.'],
  [['46 32 40 36', 'lk-t'], 'Dấu nối là một trái tim', 'Người mình hay gọi ung thư là bệnh K. Đứng ngay sau chữ K phải là một tấm lòng.'],
  [['201 -10 60 38', 'lk-mu'], 'Dấu mũ là một mái nhà', 'Nhà thì xa, viện thì lạ. Ai cũng cần một chỗ để tựa vào.'],
  [['273 -9 36 36', 'lk-h'], 'Chữ i nở một bông đào', 'Mỗi đợt điều trị đi qua là một bông hoa nở, như cành đào của cháu An Tâm.'],
];
/* hình nền đầu trang: hai chiếc lá và trái tim của logo, phóng lớn */
const NEN = `<svg class="nen" viewBox="0 0 1200 800" preserveAspectRatio="xMaxYMin meet" aria-hidden="true"><defs><linearGradient id="n1" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#0b7a5b" stop-opacity=".3"/><stop offset=".45" stop-color="#3dbb90"/><stop offset="1" stop-color="#c8f2da"/></linearGradient><linearGradient id="n2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b7a5b" stop-opacity=".15"/><stop offset=".6" stop-color="#075641"/><stop offset="1" stop-color="#04382b"/></linearGradient><linearGradient id="n3" gradientUnits="userSpaceOnUse" x1="0" y1="-8" x2="24" y2="12"><stop offset="0" stop-color="#ffd9b8"/><stop offset=".5" stop-color="#ffa68c"/><stop offset="1" stop-color="#e8674a"/></linearGradient></defs><g transform="translate(690 -118) scale(5.900)"><path d="M20.5 49C20 24 36 3 69 -1C65 24 46 43 20.5 50Z" fill="url(#n1)"/><path d="M20.5 51C20 76 36 97 69 101C65 76 46 57 20.5 50Z" fill="url(#n2)"/><g><g fill="url(#n3)" transform="translate(51 50) scale(1.3)"><path d="M0.0 0.0Q7.7 -0.4 15.3 1.0A7.3 7.3 0 1 0 10.4 -11.3Q5.9 -5.0 0.0 0.0Z"/><path d="M0.0 0.0Q5.9 5.0 10.4 11.3A7.3 7.3 0 1 0 15.3 -1.0Q7.7 0.4 0.0 0.0Z"/><path d="M0 0L17-5V5Z"/></g></g></svg>`;
V['trang-chu'] = () => `<div class="nha">
<div class="mo">${NEN}
 <header><a href="#trang-chu" aria-label="K-Nối"><svg class="lon" viewBox="0 -30 309 132" aria-hidden="true">${$('#lk').innerHTML}</svg></a><nav aria-label="Lối vào nhanh"><a href="#ca">Nhân viên CTXH</a><a href="#bep">Bếp 0đ</a><a href="#xe">Chuyến xe 0đ</a><a href="#ai">Bên trong AI</a><a href="#doi-ngu">Đội ngũ</a></nav></header>
 <div class="loi-mo"><h1><span>Không ai phải chống&nbsp;chọi với ung&nbsp;thư một&nbsp;mình.</span></h1>
 <div><p class="nhoi">Một đợt hóa trị: <b>21,4 triệu</b>.<br>Lương cả nhà: <b>5,5 triệu</b> một tháng.</p>
 <p>Tiền chưa xoay được, mai con có còn quay lại không?</p>
 <button class="b p" data-a="ke">Đi cùng cháu An Tâm qua 7 bước</button><small>Cháu An Tâm là nhân vật hư cấu. Chuyện thật: <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8464564">68% gia đình người bệnh ung thư ở Việt Nam</a> kiệt quệ tài chính ngay trong năm đầu.</small></div></div>
</div>
<section class="bon"><h2>Bốn việc được lo cùng một lúc</h2><p>Có tiền mà không có xe thì vẫn không tới được viện. Nên <span class="nb">K-Nối</span> gom bốn việc vào một gói, để người bệnh không phải đi xin từng nơi.</p>
 <svg class="noi" viewBox="0 0 1120 96" aria-hidden="true"><path d="M-10 74C190 88 330 44 560 58S940 70 1130 34L1130 36C940 76 780 70 560 65S190 98-10 84Z" fill="var(--go)"/>${[[60, 80], [345, 60], [630, 61], [915, 59]].map(([x, y], i) => `<path d="M${x - 12} ${y}Q${x - 4} ${y - 14} ${x} ${y - 26}" fill="none" stroke="var(--go)" stroke-width="3.500" stroke-linecap="round"/><g transform="translate(${x} ${y - 30}) scale(1.500) rotate(${i * 21})"><use href="#hoa"/></g>`).join('')}</svg>
 <ul>${BON.map(([k, t, p]) => `<li><h3>${ic(k)}${t}</h3><p>${p}</p></li>`).join('')}</ul></section>
<section class="y"><div class="y-lon"><svg viewBox="0 -30 309 132" role="img" aria-label="Logo K-Nối"><use href="#lk"/></svg></div><div><h2>Trong chữ <span class="nb">K-Nối</span> có gì</h2><ul>${Y_NGHIA.map(([m, a, b]) => `<li><i>${mieng(...m)}</i><div><h3>${a}</h3><p>${b}</p></div></li>`).join('')}</ul></div></section>
<section class="thu"><div class="la-thu"><p>Gửi bạn đang điều trị,</p><p>Chúng mình không biết hết những đêm bạn mất ngủ. Nhưng tiền viện phí, bữa cơm, quãng đường lên viện là những thứ có thể chia ra để cùng gánh.</p><p>Hôm nào khó quá, bạn không cần tỏ ra mạnh mẽ. Chúng mình làm <span class="nb">K-Nối</span> để khi bạn chỉ nói một câu, đã có người thật gọi lại.</p><p><a href="#doi-ngu">Đội ngũ <span class="nb">K-Nối</span></a></p></div>
 <div><h2>Điều K-Nối giữ với người bệnh</h2><dl><div><dt>Không lộ tên, không đăng ảnh</dt><dd>Nhà hảo tâm chỉ thấy hoàn cảnh chung và số tiền còn thiếu, khi người bệnh đồng ý.</dd></div><div><dt>Người thật quyết định</dt><dd>AI nghe, đọc và tính. Nhân viên công tác xã hội là người duyệt.</dd></div><div><dt>Không giữ tiền của ai</dt><dd>Tiền đi thẳng vào bệnh viện hoặc quỹ hợp pháp, có biên lai.</dd></div><div><dt>Luôn có lối gặp người thật</dt><dd>Ở màn hình nào của người bệnh cũng có nút gọi nhân viên.</dd></div></dl></div></section>
<footer><p><b>Bạn đang cần giúp thật?</b> Trang này là bản chạy thử, chưa nhận hồ sơ. Hãy tới phòng Công tác xã hội của bệnh viện bạn đang điều trị. Cấp cứu gọi <a href="tel:115">115</a>.</p><p>Bài dự thi VNPT AI Hackathon 2026. Bản chạy thử lấy bối cảnh Bệnh viện Ung Bướu TP.HCM cơ sở II, chưa phải hệ thống chính thức của bệnh viện. Mọi người và số tiền là dữ liệu mẫu. Ảnh do AI tạo, không phải người bệnh thật. <a href="https://github.com/KhacTuan12phan/K-Noi">Mã nguồn</a></p></footer>
</div>`;
