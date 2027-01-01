/* Khu của cán bộ an toàn thực phẩm (Khoa Dinh dưỡng của bệnh viện): duyệt giấy của bếp, hoặc ghi lại là đã tới xem bếp.
   Tách khỏi nhân viên công tác xã hội vì việc này cần chuyên môn.
   Bếp đồng ý thì VNPT SmartReader đọc và điền sẵn ngày (doc-giay.js); cán bộ vẫn là người xem ảnh, đánh dấu và duyệt.
   Cán bộ chỉ thấy giấy của bếp, không thấy căn cước người đại diện hay hồ sơ người bệnh.

   Hồ sơ là S.xm.atp, dùng chung cách gửi và giữ ảnh với xac-minh.js, thêm:
   mien (bếp báo không thuộc diện phải có giấy), tick (mục đã kiểm), han (ngày hết hạn, hoặc ngày xem lại bếp), ly (lý do trả lại), ai (người duyệt).
   Danh mục kiểm là bản nháp của đội, cần Khoa Dinh dưỡng duyệt trước khi dùng thật. */

const ATP_KIEM = {
  giay: ['Tên và địa chỉ trên giấy đúng với bếp đang nấu', 'Giấy do cơ quan có thẩm quyền cấp, không có dấu sửa', 'Phạm vi trên giấy phù hợp với việc nấu suất ăn'],
  mien: ['Tôi đã tới xem bếp, đủ điều kiện nấu suất ăn', 'Nguồn thực phẩm rõ ràng, có lưu mẫu món ăn 24 giờ', 'Người nấu đã được tập huấn an toàn thực phẩm'],
};
/* bữa xa nhất bếp đã nhận mà chưa vào lịch: giấy phải còn hạn tới ngày đó */
const buaXa = () => at(Math.max(0, ...daNhan(S.gc).filter((x) => !x.ok).map((x) => x.i + 1)));
const atpCon = () => {
  const d = daXM('atp') && docNgay(S.xm.atp.han);
  return !!d && d >= buaXa();
};
/* bếp được đưa bữa vào lịch khi cả hai phần đã xong: người đại diện và an toàn thực phẩm */
const bepDu = () => daXM('bep') && atpCon();
const bepDoi = () => daNhan(S.gc).some((x) => !x.ok);

/* dòng trạng thái ở màn hình của nhân viên */
const atpDong = () => {
  const h = hoSo('atp');
  return `<div class="note"><p><b>Giấy an toàn thực phẩm của ${BEP[0].t}:</b> ${
    atpCon() ? `đã duyệt lúc ${h.ok}, hiệu lực đến ${h.han}.` : h.ok ? `đã duyệt nhưng chỉ tới ${h.han}, không kịp bữa nấu.` : gtCon(h) ? 'đang chờ cán bộ an toàn thực phẩm duyệt.' : h.ly ? 'đã trả lại, chờ bếp gửi giấy khác.' : 'bếp chưa gửi.'
  }</p><p class="s">Phần này cần người có chuyên môn, nhân viên công tác xã hội không duyệt thay. <a href="#vao-atp">Cán bộ an toàn thực phẩm vào ở đây</a></p></div>`;
};

V['an-toan'] = () => {
  const h = hoSo('atp'),
    g = gtCua(h),
    con = gtCon(h),
    mien = h.gt?.mien,
    L = ATP_KIEM[mien ? 'mien' : 'giay'],
    tick = (h.tick ||= {}),
    bua = daNhan(S.gc).filter((x) => !x.ok);
  const dau = H('Duyệt an toàn thực phẩm', 'Bếp 0đ nhận nấu thêm thì giấy của bếp hiện ở đây. Duyệt xong, phòng Công tác xã hội mới đưa bữa vào lịch.');
  if (atpCon())
    return `${dau}<div class="note"><p><b>${BEP[0].t}: đã duyệt lúc ${h.ok}.</b> ${h.gt?.mien ? `Đã tới xem bếp, xem lại trước ${h.han}.` : `Giấy có hiệu lực đến ${h.han}.`}</p><button class="b" data-a="atpmo">Xét lại bếp này</button></div>`;
  if (!con) return `${dau}<div class="note"><p><b>Chưa có giấy nào chờ duyệt.</b></p>${h.ly ? `<p>Đã trả lại lúc ${h.xin}. Lý do: ${E(h.ly)}</p>` : ''}</div>`;
  return `${dau}<div class="note gt-phong atp">
${bua.length ? bua.map((x) => `<p><b>${BEP[0].t}</b> nhận nấu ${so(x.n)} suất, ${GH[x.m]} ${thuong(dm(at(x.i + 1)))}.</p>`).join('') : `<p><b>${BEP[0].t}</b></p>`}
${mien ? '<p><b>Bếp báo không thuộc diện phải có giấy chứng nhận.</b> Bếp vẫn phải đủ điều kiện an toàn thực phẩm, nên cần người tới xem.</p>' : h.gt.mau ? '<p><b>Giấy mẫu, không có ảnh thật.</b></p>' : `<div class="gt-xem"><button data-a="gtxem" data-v="atp" data-k="atp" aria-label="Phóng to: Giấy an toàn thực phẩm"><img src="${g.anh.atp.url}" alt=""><small>Bấm vào ảnh để phóng to</small></button></div>${dgAtp(h)}`}
<fieldset class="atp-kiem"><legend>Đã kiểm</legend>${L.map((t, i) => `<label class="gt-dy"><input type="checkbox" id="atp-${i}" data-atp="${i}" ${tick[i] ? 'checked' : ''}><span>${t}</span></label>`).join('')}</fieldset>
<label class="gt-khoa"><span>${mien ? 'Xem lại bếp trước ngày' : 'Giấy có hiệu lực đến'}</span><input id="atp-han" data-atph="han" inputmode="numeric" placeholder="31/12/2028" value="${E(h.han || '')}"><small>Ghi theo dạng ngày/tháng/năm.</small></label>
<div class="row"><button class="b p" data-a="atpduyet">${mien ? 'Duyệt bếp này' : 'Duyệt giấy này'}</button></div>
<label class="viet-kem"><span>Chưa đạt thì ghi lý do để bếp biết cần bổ sung gì.</span><textarea id="atp-ly" data-atph="nhap" rows="2">${E(h.nhap || '')}</textarea></label>
<div class="row"><button class="b" data-a="atptra">Trả lại cho bếp</button></div></div>
<p class="s">Danh mục kiểm là bản nháp, cần Khoa Dinh dưỡng của bệnh viện duyệt trước khi dùng thật.</p>`;
};

const A_ATP = {
  /* bếp báo không thuộc diện phải có giấy: cán bộ tới xem thay vì xem ảnh */
  atpmien() {
    const h = hoSo('atp');
    gtXoa(h.gm);
    Object.assign(h, { gt: { luc: gio(), mien: 1 }, xin: '', ly: '', tick: {}, han: '' });
    log('Bếp 0đ', BEP[0].t, 'Báo không thuộc diện phải có giấy, nhờ tới xem bếp', 1);
    say('Đã báo cán bộ an toàn thực phẩm');
  },
  atpduyet() {
    const h = hoSo('atp'),
      L = ATP_KIEM[h.gt.mien ? 'mien' : 'giay'],
      d = docNgay(h.han || '');
    if (!L.every((_, i) => h.tick[i])) return say('Còn mục chưa kiểm, anh chị đánh dấu đủ rồi duyệt');
    if (!d) return say('Ngày không có thật. Ghi theo dạng ' + HL);
    if (d < buaXa()) return say('Ngày này hết trước bữa bếp đã nhận nấu');
    h.han = h.han.trim();
    Object.assign(h, { ok: gio(), ai: S.tk?.ten || '', ly: '', nhap: '' });
    log('An toàn thực phẩm', BEP[0].t, `Đã duyệt, đến ${h.han}`, 1);
    say('Đã duyệt. Phòng Công tác xã hội được báo');
  },
  atptra() {
    const h = hoSo('atp'),
      ly = (h.nhap || '').trim();
    if (ly.length < 5) return say('Ghi lý do để bếp biết cần bổ sung gì');
    gtXoa(h.gm);
    Object.assign(h, { gt: null, xin: gio(), ly, nhap: '', tick: {}, han: '' });
    log('An toàn thực phẩm', BEP[0].t, 'Trả lại giấy, kèm lý do', 1);
    say('Đã trả lại cho bếp');
  },
  /* xét lại: giấy cũ đã xóa ảnh nên bếp phải gửi lại */
  atpmo() {
    Object.assign(hoSo('atp'), { ok: '', gt: null, xin: gio(), ly: 'Cần xét lại giấy của bếp', tick: {}, han: '' });
    say('Đã nhờ bếp gửi lại giấy');
  },
};
document.addEventListener('change', (e) => {
  if (e.target.dataset.atp) hoSo('atp').tick[e.target.dataset.atp] = e.target.checked ? 1 : 0;
});
document.addEventListener('input', (e) => {
  if (e.target.dataset.atph) hoSo('atp')[e.target.dataset.atph] = e.target.value;
});
