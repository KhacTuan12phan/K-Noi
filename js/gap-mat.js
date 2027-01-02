/* Gặp mặt và liên hệ: gia đình tích ô ở mục Riêng tư thì nhà hảo tâm mới thấy tên, ảnh, số điện thoại. Mặc định là giấu.
   Nhà hảo tâm không tự hẹn: nhờ phòng, nhân viên chọn giờ, gặp tại phòng và có nhân viên ngồi cùng.
   c.gapMat: gia đình đang cho hay không. c.hgap: lần xin gặp gần nhất {luc, tt, v}
   tt: cho (chờ phòng), hen (đã có giờ, v là giờ nào trong lichGap), ban (phòng chưa xếp được), thoi (gia đình chưa muốn). */

const SDT_MAU = '0900 000 000'; /* số mẫu, không phải số của ai */
const KHOA_GM = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 10.5h12v9H6zM8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg>';
const dangMo = (c) => !!(c.share && c.gapMat);
/* đúng thứ nhà hảo tâm nhìn thấy; bà xem trước cũng bằng khung này nên hai bên không lệch nhau */
const khungGap = (c) =>
  dangMo(c)
    ? `<div class="gm hien"><i>${c === hanh() ? NGUOI.benh : mat(MAT[c.id])}</i><div><b>${c.n}, ${c.age} tuổi</b><small>${c.nha ? 'Người nhà: ' + c.nha : 'Người bệnh'}</small><span translate="no">${SDT_MAU}</span></div></div>`
    : `<div class="gm"><i>${KHOA_GM}</i><div><b>Tên, ảnh: đã giấu</b><small>Số điện thoại: đã giấu</small></div></div>`;

/* phòng làm việc ngày thường: chiều ngày vào viện, hoặc sáng ngày làm việc kế tiếp */
const lichGap = (c) => {
  const lam = (d) => {
      while (d.getDay() % 6 === 0) d.setDate(d.getDate() + 1);
      return d;
    },
    a = lam(hen(c.h)),
    b = new Date(a);
  b.setDate(b.getDate() + 1);
  return [`${dm(a)}, 15:00`, `${dm(lam(b))}, 9:00`];
};
const gioGap = (c) => lichGap(c)[c.hgap.v];
const choGap = (c, co) => {
  c.gapMat = co ? 1 : 0;
  if (!co && ['cho', 'hen'].includes(c.hgap?.tt)) c.hgap.tt = 'thoi';
  log('Người bệnh', c.id, co ? 'Cho nhà hảo tâm thấy tên, ảnh, số điện thoại' : 'Giấu lại tên, ảnh, số điện thoại', 1);
  say(co ? 'Nhà hảo tâm thấy tên, ảnh và số điện thoại rồi' : 'Đã giấu lại với nhà hảo tâm');
};

/* mục Riêng tư trên điện thoại của bà */
const riengTu = (c) => {
  const h = c.hgap?.tt;
  return `<p><b>Chuyện của An Tâm, kể cho ai là do bà quyết định.</b></p><label class="sw"><span>Cho phòng Công tác xã hội xem hồ sơ để xét hỗ trợ<br><small>Cần có thì phòng mới xét được</small></span><input type="checkbox" checked disabled></label><label class="sw"><span>Kể hoàn cảnh cho nhà hảo tâm, giấu tên<br><small>Không có tên, ảnh hay số điện thoại</small></span><input type="checkbox" id="share" ${c.share ? 'checked' : ''}></label><label class="sw ${c.share ? '' : 'mo-nhat'}"><span>Cho nhà hảo tâm gặp mặt và liên hệ<br><small>Hiện tên, ảnh, số điện thoại người nhà</small></span><input type="checkbox" id="gap-mat" ${dangMo(c) ? 'checked' : ''} ${c.share ? '' : 'disabled'}></label>
${h === 'cho' ? '<div class="viec"><b>Có nhà hảo tâm muốn gặp hai bà cháu</b><p>Chị Thu đang xem giờ rồi nhắn bà. Gặp ở phòng Công tác xã hội, có chị Thu ngồi cùng.</p><button class="b" data-a="gmthoi">Bà chưa muốn gặp</button></div>' : h === 'hen' ? `<div class="viec"><b>Hẹn gặp nhà hảo tâm: ${gioGap(c)}</b><p>Gặp ở phòng Công tác xã hội, có chị Thu ngồi cùng. Bà đổi ý lúc nào cũng được.</p><button class="b" data-a="gmthoi">Bà không gặp nữa</button></div>` : ''}
<div class="gm-xem" role="status"><b>${c.share ? 'Nhà hảo tâm thấy thế này' : 'Nhà hảo tâm không thấy gì về An Tâm'}</b>${c.share ? `${khungGap(c)}<small>${nguoiGiau(c)}</small>${dangMo(c) ? '<p>Bỏ tích thì giấu lại ngay, nhưng ai đã xem rồi thì K-Nối không lấy lại được.</p>' : ''}` : ''}${S.ke && c.share && c.ok && left(c) ? '<button class="b p" data-a="gmxem">Xem máy của nhà hảo tâm</button>' : ''}</div>
<p class="s" style="margin-top:14px">Bà tắt mục nào thì nhà hảo tâm không còn thấy mục đó. Cơm, xe và tiền từ quỹ bệnh viện vẫn như cũ.</p><p class="s" style="margin-top:10px">Nhắn cho chị Thu thì chị đọc. Lời nói với máy thì chị chỉ đọc khi bà cho; có lời nguy cấp, chị được báo để gọi ngay.</p>`;
};

/* trên máy nhà hảo tâm: khung của từng người, kèm nút nhờ phòng hẹn */
const gapCuaTam = (c) => {
  const h = c.hgap?.tt;
  return (
    khungGap(c) +
    (h === 'cho'
      ? `<div class="gm-hen"><p><b>Đã nhờ phòng hẹn lúc ${c.hgap.luc}.</b> Có giờ thì hiện ở đây.</p><button class="b" data-a="gmhuy" data-v="${c.id}">Để dịp khác</button></div>`
      : h === 'hen'
        ? `<div class="gm-hen"><p><b>Hẹn gặp: ${gioGap(c)}.</b> Tại phòng Công tác xã hội, có nhân viên ngồi cùng.</p></div>`
        : h === 'thoi'
          ? '<div class="gm-hen"><p><b>Gia đình chưa muốn gặp lúc này.</b> Phần góp của anh chị không đổi.</p></div>'
          : h === 'ban'
            ? '<div class="gm-hen"><p><b>Phòng chưa xếp được giờ gặp.</b> Phần góp của anh chị không đổi.</p></div>'
            : dangMo(c)
              ? `<div class="gm-hen"><p>Gia đình đồng ý gặp. Gặp tại phòng Công tác xã hội, có nhân viên ngồi cùng.</p><button class="b" data-a="gmxin" data-v="${c.id}">Nhờ phòng hẹn gặp</button></div>`
              : '')
  );
};

/* trên máy nhân viên: lời nhờ hẹn đang chờ, chọn một trong hai giờ */
const theXinGap = () => {
  const L = S.cases.filter((c) => c.hgap?.tt === 'cho');
  return L.length
    ? `<section class="goi-lai" aria-label="Nhà hảo tâm xin gặp">${L.map((c) => `<div class="note row sp"><span><b>Nhà hảo tâm xin gặp ${thuong(c.n)}</b><br>Gia đình đã cho gặp. Anh chị gọi hỏi lại gia đình rồi chọn giờ. Nhận lúc ${c.hgap.luc}.</span><span class="row">${lichGap(c).map((t, i) => `<button class="b ${i ? '' : 'p'}" data-a="gmhen" data-v="${c.id}" data-k="${i}">${t}</button>`).join('')}<button class="b" data-a="gmban" data-v="${c.id}">Chưa xếp được</button></span></div>`).join('')}</section>`
    : '';
};
const daHenGap = (c) => (c.hgap?.tt === 'hen' ? `<div class="note"><b>Hẹn nhà hảo tâm gặp gia đình: ${gioGap(c)}.</b> Tại phòng Công tác xã hội, anh chị ngồi cùng.</div>` : '');

const A_GAP = {
  gmxin(d) {
    const c = C(d.v);
    if (!dangMo(c)) return;
    c.hgap = { luc: gio(), tt: 'cho', v: 0 };
    log('Nhà hảo tâm', c.id, 'Nhờ phòng hẹn gặp gia đình');
    say('Đã nhờ phòng Công tác xã hội');
  },
  gmhuy(d) {
    C(d.v).hgap = null;
    log('Nhà hảo tâm', d.v, 'Rút lời nhờ hẹn gặp');
  },
  gmhen(d) {
    const c = C(d.v);
    Object.assign(c.hgap, { tt: 'hen', v: +d.k });
    log('Nhân viên', c.id, 'Hẹn nhà hảo tâm gặp gia đình: ' + gioGap(c), 1);
    say('Đã báo giờ cho cả hai bên');
  },
  gmban(d) {
    C(d.v).hgap.tt = 'ban';
    log('Nhân viên', d.v, 'Chưa xếp được giờ gặp', 1);
  },
  gmthoi() {
    hanh().hgap.tt = 'thoi';
    log('Người bệnh', hanh().id, 'Chưa muốn gặp nhà hảo tâm', 1);
    say('Đã báo cho phòng, bà không phải giải thích gì');
  },
  gmxem() {
    S.ttab = 'thieu';
    S.tloai = 'tien';
    go('nha-hao-tam');
  },
};
