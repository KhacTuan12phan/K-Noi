/* Trang đầu: nói với người bệnh trước, rồi mời mỗi người vào đúng màn hình của mình. */

const BON = [
  ['tien', 'Viện phí', 'Xem lại bảo hiểm y tế trước, rồi mới dùng quỹ bệnh viện. Còn thiếu thì mời nhà hảo tâm góp.'],
  ['com', 'Bữa cơm', 'Phiếu cơm 0đ cho cả người bệnh và người nhà. Bếp nấu món mềm, món nhạt theo lời dặn của khoa.'],
  ['xe', 'Chuyến xe', 'Xe đón ở gần nhà vào hôm trước ngày hẹn, đi cùng những người chung tuyến.'],
  ['tam', 'Người trò chuyện', 'Hôm nào nặng lòng, có người thật gọi cho bạn: tham vấn viên, hoặc người từng điều trị cùng bệnh.'],
  ['gop', 'Nhà hảo tâm', 'Góp phần viện phí còn thiếu, góp suất cơm, hoặc lấy xe nhà đi đón bạn.<br>Thầm lặng trao yêu thương,<br>cùng bạn thêm chặng đường.'],
];
/* năm vai chia hai bên, phòng Công tác xã hội ở giữa.
   Bước 1 tới 5 của người bệnh khớp từng bước với nhân viên, nên mỗi cặp có một sợi chỉ nối ngang. */
const MOI = { benh: 'Tôi cần giúp', phong: 'Tôi là nhân viên', tam: 'Tôi muốn góp', bep: 'Tôi nấu được', xe: 'Tôi có xe' };
const theBen = (k) =>
  `<a class="ben ${k}" href="#vao-${k}"><span class="ben-dau"><span class="ben-hinh">${NGUOI[k]}</span><h3>${LUONG[k].ten}</h3><p>${LUONG[k].gioi}</p></span><ol>${LUONG[k].buoc.map((b) => `<li><span>${b[0]}</span></li>`).join('')}</ol><span class="moi">${MOI[k]}</span></a>`;
/* ba vai đến giúp là ba tấm vé có cuống xé */
const theVe = (k) =>
  `<a class="ve ${k}" href="#vao-${k}"><span class="cuong">${NGUOI[k]}</span><span class="than"><h3>${LUONG[k].ten}</h3><p>${LUONG[k].gioi}</p><span class="moi">${MOI[k]}</span></span></a>`;
/* bốn mảnh của logo và ý nghĩa; mỗi mảnh lấy thẳng từ logo thật */
const mieng = (vb, ...k) => `<svg viewBox="${vb}" aria-hidden="true">${k.map((x) => $('#lk .' + x).outerHTML).join('')}</svg>`;
const Y_NGHIA = [
  [['16 -4 58 108', 'lk-a', 'lk-b'], 'Hai chiếc lá là hai bàn tay', 'Một của người bệnh, một của người tới giúp. Hai sắc xanh khác nhau, vì trước đó họ là người lạ.'],
  [['46 32 40 36', 'lk-t'], 'Dấu nối là một trái tim', 'Người mình hay gọi ung thư là bệnh K. Vậy thì ngay sau chữ K nên là một tấm lòng.'],
  [['201 -10 60 38', 'lk-mu'], 'Dấu mũ là một mái nhà', 'Nhà thì xa, viện thì lạ. Ai cũng cần một chỗ để tựa vào.'],
  [['273 -9 36 36', 'lk-h'], 'Chữ i nở một bông đào', 'Mỗi đợt điều trị đi qua là một bông hoa nở, như cành đào của An Tâm.'],
];
/* hình nền đầu trang: hai chiếc lá và trái tim của logo, phóng lớn */
const NEN = `<svg class="nen" viewBox="0 0 1200 800" preserveAspectRatio="xMaxYMin meet" aria-hidden="true"><defs><linearGradient id="n1" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#0b7a5b" stop-opacity=".3"/><stop offset=".45" stop-color="#3dbb90"/><stop offset="1" stop-color="#c8f2da"/></linearGradient><linearGradient id="n2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#0b7a5b" stop-opacity=".15"/><stop offset=".6" stop-color="#075641"/><stop offset="1" stop-color="#04382b"/></linearGradient><linearGradient id="n3" gradientUnits="userSpaceOnUse" x1="0" y1="-8" x2="24" y2="12"><stop offset="0" stop-color="#ffd9b8"/><stop offset=".5" stop-color="#ffa68c"/><stop offset="1" stop-color="#e8674a"/></linearGradient></defs><g transform="translate(690 -118) scale(5.900)"><path d="M20.5 49C20 24 36 3 69 -1C65 24 46 43 20.5 50Z" fill="url(#n1)"/><path d="M20.5 51C20 76 36 97 69 101C65 76 46 57 20.5 50Z" fill="url(#n2)"/><g><g fill="url(#n3)" transform="translate(51 50) scale(1.3)"><path d="M0.0 0.0Q7.7 -0.4 15.3 1.0A7.3 7.3 0 1 0 10.4 -11.3Q5.9 -5.0 0.0 0.0Z"/><path d="M0.0 0.0Q5.9 5.0 10.4 11.3A7.3 7.3 0 1 0 15.3 -1.0Q7.7 0.4 0.0 0.0Z"/><path d="M0 0L17-5V5Z"/></g></g></svg>`;
V['trang-chu'] = () => `<div class="nha">
<div class="mo">${NEN}
 <header><a href="#trang-chu" aria-label="K-Nối"><svg class="lon" viewBox="0 -30 309 132" aria-hidden="true">${$('#lk').innerHTML}</svg></a><nav aria-label="Chọn màn hình"><a href="#vao-phong" title="Nhân viên công tác xã hội">Nhân viên CTXH</a><a href="#vao-benh">Người bệnh</a><a href="#vao-tam">Nhà hảo tâm</a><a href="#vao-bep">Bếp 0đ</a><a href="#vao-xe">Xe 0đ</a><a href="#luong">Về dự án</a></nav>${NN.nut()}${S.tk ? `<a class="vao-nut" href="#${LUONG[S.tk.vai].o}">${E(S.tk.ten.split(',')[0])}</a>` : '<a class="vao-nut" href="#dang-nhap">Đăng nhập</a>'}</header>
 <div class="loi-mo"><h1><span>Không ai phải chống&nbsp;chọi với ung&nbsp;thư một&nbsp;mình.</span></h1>
 <div><p class="nhoi">Một đợt hóa trị của An Tâm tốn <b>21,4 triệu</b>.<br>Cả nhà em sống bằng <b>5,5 triệu</b> một tháng.</p>
 <p>K-Nối giúp phòng Công tác xã hội bệnh viện biết sớm nhà nào sắp phải bỏ điều trị, để kịp lo viện phí, bữa cơm, chuyến xe.</p>
 <div class="row"><button class="b p" data-a="ke">Xem câu chuyện của An Tâm</button><a class="b mo-nhat" href="#vai">Xem ai lo phần nào</a></div><small>An Tâm là nhân vật hư cấu. Ngoài đời, <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC8464564">68% gia đình có người bệnh ung thư ở Việt Nam</a> kiệt quệ tài chính ngay trong năm đầu.</small></div></div>
</div>
<section class="vai" id="vai"><h2>Mỗi người lo một phần, không ai phải lo một mình</h2><p>Bấm vào phần của bạn để bắt đầu. Phòng Công tác xã hội đứng giữa, nối người cần với người giúp.</p>
 <div class="ba-ben"><h4>Bên cần giúp</h4>${theBen('benh')}<h4 class="giua">Người nối hai bên</h4>${theBen('phong')}<h4 class="phai">Bên đến giúp</h4><div class="ba-ve">${theVe('tam')}${theVe('bep')}${theVe('xe')}</div></div></section>
<section class="bon"><h2>Năm điều K-Nối lo cùng bạn</h2><p>Có tiền mà không có xe thì vẫn lỡ hẹn. Vì vậy phòng Công tác xã hội xét chung một lần, còn thiếu thì mời nhà hảo tâm góp thêm. Bạn không phải đi xin từng nơi.</p>
 <svg class="noi" viewBox="0 0 1120 96" aria-hidden="true"><path d="M-10 74C190 88 330 44 560 58S940 70 1130 34L1130 36C940 76 780 70 560 65S190 98-10 84Z" fill="var(--go)"/>${[[58, 80], [288, 68], [517, 59], [747, 67], [976, 59]].map(([x, y], i) => `<path d="M${x - 12} ${y}Q${x - 4} ${y - 14} ${x} ${y - 26}" fill="none" stroke="var(--go)" stroke-width="3.500" stroke-linecap="round"/><g transform="translate(${x} ${y - 30}) scale(1.500) rotate(${i * 21})"><use href="#hoa"/></g>`).join('')}</svg>
 <ul>${BON.map(([k, t, p]) => `<li><h3>${ic(k)}${t}</h3><p>${p}</p></li>`).join('')}</ul></section>
<section class="thu"><div class="la-thu"><p>Gửi bạn đang điều trị,</p><p>Chúng mình không dám nói là hiểu hết những đêm bạn mất ngủ. Nhưng tiền viện phí, bữa cơm, đường lên viện là những việc có thể san ra cho nhiều người cùng lo.</p><p>Hôm nào mệt quá, bạn cứ nói. Một câu thôi cũng được, sẽ có người gọi lại cho bạn.</p><p><a href="#doi-ngu">Đội ngũ <span class="nb">K-Nối</span></a></p></div>
 <div><h2>K-Nối xin cam đoan với người bệnh</h2><dl><div><dt>Không lộ tên, không đăng ảnh</dt><dd>Nhà hảo tâm chỉ biết độ tuổi, vùng, bệnh và số tiền còn thiếu. Muốn gặp họ thì bạn tự bật, và tắt lúc nào cũng được.</dd></div><div><dt>Người thật quyết định</dt><dd>Máy chỉ đọc giấy tờ và tính toán. Giúp ai, giúp bao nhiêu là do nhân viên công tác xã hội xét.</dd></div><div><dt>Không giữ tiền của ai</dt><dd>Tiền góp vào thẳng tài khoản bệnh viện hoặc quỹ hợp pháp, có biên lai.</dd></div><div><dt>Lúc nào cũng gặp được người thật</dt><dd>Màn hình nào của người bệnh cũng có nút gọi nhân viên.</dd></div></dl></div></section>
<footer><p><b>Bạn đang cần giúp thật?</b> Trang này mới là bản chạy thử, chưa nhận hồ sơ. Bạn hãy tới phòng Công tác xã hội của bệnh viện đang điều trị. Cấp cứu gọi <a href="tel:115">115</a>.</p><p><b>Bốn API VNPT đang chạy trong K-Nối:</b> SmartVoice nghe và nói, SmartBot trả lời câu hỏi, SmartReader đọc giấy, eKYC kiểm đúng người. <a href="#ai">Xem mỗi API làm gì</a>.</p><p>K-Nối đang dự thi VNPT AI Hackathon 2026, thi xong đội vẫn làm tiếp để dùng được thật. Bản chạy thử lấy bối cảnh Bệnh viện Ung Bướu TP.HCM cơ sở II, chưa phải hệ thống chính thức của bệnh viện. Người và số tiền trong trang là dữ liệu mẫu. Ảnh do AI tạo, không phải người bệnh thật. <a href="https://github.com/KhacTuan12phan/K-Noi">Mã nguồn</a></p></footer>
</div>`;
