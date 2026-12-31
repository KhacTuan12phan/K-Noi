/* Đội ngũ K-Nối: ảnh nhóm và vai trò. x, y là đỉnh đầu mỗi người trong ảnh, tính theo phần trăm. */
const DOI = [
  { x: 21, y: 20, ten: 'Thanh Giang', chuc: 'CTO', ho: 'Nguyễn Vũ Thanh Giang', lo: 'Phân tích dữ liệu để thấu hiểu nỗi đau và trăn trở của từng người bệnh.', vi: 'Sau mỗi con số là một con người, không để ai bị bỏ lại.' },
  { x: 36, y: 11, ten: 'Anh Tuấn', chuc: 'Founder', ho: 'Phan Khắc Anh Tuấn', lo: 'Xây ứng dụng và AI giúp nhận ra sớm người có nguy cơ bỏ điều trị.', vi: 'Công nghệ chỉ có ý nghĩa khi giúp được người bệnh.' },
  { x: 51, y: 20, ten: 'Minh Châu', chuc: 'CEO', ho: 'Dịp Minh Châu', lo: 'Đại diện K-Nối làm việc với đối tác trong nước và quốc tế.', vi: 'Cất lời thay những nỗi niềm người bệnh K chưa thể giãi bày.' },
  { x: 65, y: 12, ten: 'Đình Quang', chuc: 'COO', ho: 'Phạm Đình Quang', lo: 'Kết nối bếp ăn, chuyến xe và nhà hảo tâm qua các kênh số.', vi: 'Thêm một người biết tới, người bệnh thêm một chỗ dựa.' },
  { x: 80, y: 20, ten: 'Đường Nghi', chuc: 'CFO', ho: 'Nguyễn Ngọc Đường Nghi', lo: 'Xây mô hình tài chính minh bạch và bền vững cho viện phí.', vi: 'Giữ chữ TÍN trong từng đồng, để một ngày không phác đồ nào phải dừng lại vì thiếu tiền.' },
];
V['doi-ngu'] = () => {
  const c = DOI[S.nguoi];
  return (
    H('<span class="ten-doi">Đội ngũ <svg viewBox="0 -30 309 132" role="img" aria-label="K-Nối"><use href="#lk"/></svg></span>', '<b class="tam-long">5 tấm lòng <mark>nhỏ</mark> - 1 tầm nhìn <mark class="to">to</mark></b>') +
    `<div class="doi"><figure class="doi-trai"><div class="doi-anh"><div><img src="img/doi-ngu.jpg" width="411" height="404" alt="Ảnh nhóm K-Nối. Hàng trước từ trái qua: Thanh Giang, Minh Châu, Đường Nghi. Hàng sau từ trái qua: Anh Tuấn, Đình Quang">${c ? `<b class="ghim" style="left:${c.x}%;top:${c.y}%">${c.ten}</b>` : ''}</div></div><figcaption>Có <b>TÂM</b> ắt có <b>TẦM</b></figcaption></figure>
 <ul class="doi-vai">${DOI.map((d, i) => `<li><button data-a="nguoi" data-v="${i}" id="nguoi-${i}" aria-pressed="${S.nguoi === i}"><b>${d.ho} <strong>${d.chuc}</strong></b><span>${d.lo}</span><em>${d.vi}</em></button></li>`).join('')}</ul></div>
<section class="y"><div class="y-lon"><svg viewBox="0 -30 309 132" role="img" aria-label="Logo K-Nối"><use href="#lk"/></svg></div><div><h2>Trong chữ <span class="nb">K-Nối</span> có gì</h2><ul>${Y_NGHIA.map(([m, a, b]) => `<li><i>${mieng(...m)}</i><div><h3>${a}</h3><p>${b}</p></div></li>`).join('')}</ul></div></section>`
  );
};
