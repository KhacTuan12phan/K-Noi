/* Khung Hỗ trợ 24/7 nổi ở góc phải, có trên mọi màn hình. Lời đáp và luật chặn nằm ở js/hoi-dap.js.
   Câu người dùng gõ chỉ nằm trong bộ nhớ của trang, không ghi vào nhật ký, không gửi đi đâu. */

/* chữ K có trái tim, cùng nét với biểu tượng của K-Nối */
const K_TIM = '<svg viewBox="-2 -4 76 108" aria-hidden="true"><rect width="18" height="100" rx="9" fill="var(--kt1)"/><path d="M20.5 49C20 24 36 3 69 -1C65 24 46 43 20.5 50Z" fill="var(--kt2)"/><path d="M20.5 51C20 76 36 97 69 101C65 76 46 57 20.5 50Z" fill="var(--kt3)"/><g class="tim" fill="var(--kt4)" transform="translate(51 50) scale(1.300)"><path d="M0 0Q7.700 -.4 15.300 1A7.300 7.300 0 1 0 10.400 -11.300Q5.900 -5 0 0Z"/><path d="M0 0Q5.900 5 10.400 11.300A7.300 7.300 0 1 0 15.300 -1Q7.700 .4 0 0Z"/><path d="M0 0L17-5V5Z"/></g></svg>';
const HOA_NHO = '<svg class="ht-hoa" viewBox="-20 -20 40 40" aria-hidden="true"><use href="#hoa"/></svg>';
const HO_TRO = (() => {
  const VAI = ['benh', 'tam', 'bep', 'xe', 'phong'];
  let mo = 0,
    vai = '',
    khuCu = '',
    tin = [];
  const nut = document.createElement('button'),
    o = document.createElement('section');
  nut.id = 'ht-nut';
  nut.type = 'button';
  nut.setAttribute('aria-controls', 'ht');
  nut.setAttribute('aria-expanded', 'false');
  nut.innerHTML = `<span class="ht-k">${K_TIM}${HOA_NHO}</span><span><b>Hỗ trợ 24/7</b><small>Anh chị cứ hỏi ạ</small></span>`; /* cỡ gọn vẫn giữ chữ "Hỗ trợ 24/7" */
  o.id = 'ht';
  o.hidden = true;
  o.setAttribute('role', 'dialog');
  o.setAttribute('aria-label', 'Hỗ trợ 24/7');
  o.innerHTML = `<header><span class="ht-k">${K_TIM}${HOA_NHO}</span><div><b>Hỗ trợ 24/7</b><small>Trợ lý tự động, trả lời ngay</small></div><button type="button" data-ht="dong" aria-label="Đóng khung hỗ trợ"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15"/></svg></button></header>
<div class="ht-hai"><a href="tel:115"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 3h3l1.500 4L7.500 8.500c1 2 2 3 4 4L13 10.500l4 1.500v3c0 1-1 2-2 2C8.500 16.500 3.500 11.500 3 5c0-1 1-2 2-2z"/></svg>Nguy cấp, gọi 115</a><button type="button" data-ht="nguoi"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 9.500a3.200 3.200 0 1 0 0-6.400 3.200 3.200 0 0 0 0 6.400zM3.500 17c.5-3.500 3-5 6.500-5s6 1.500 6.500 5"/></svg>Gặp người thật</button></div>
<div class="ht-tin" role="log" aria-live="polite" tabindex="0" aria-label="Các câu đã hỏi và trả lời"></div>
<div class="ht-goi" role="group" aria-label="Câu hay hỏi"></div>
<form class="ht-nhap"><input id="ht-chu" autocomplete="off" maxlength="300" placeholder="Anh chị muốn hỏi gì ạ?" aria-label="Anh chị muốn hỏi gì ạ?"><button aria-label="Gửi câu hỏi"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10L17 3.500 13 17l-3.500-5.200zM9.500 11.800L17 3.500"/></svg></button></form>
<p class="ht-ghi">Máy trả lời từ câu soạn sẵn. Anh chị đừng gửi tên hay giấy tờ bệnh ở đây ạ.</p>`;
  document.body.append(nut, o);

  const tim = (q) => o.querySelector(q),
    cauHoi = (id) => Object.values(HOI_DAP).flat().find((x) => x.id === id);
  const nutCau = (x) => `<button type="button" data-ht="cau" data-v="${x.id}">${x.h}</button>`;
  const matHang = () =>
    `<div class="ht-mat" role="group" aria-label="Anh chị hỏi về phần nào?">${VAI.map((k) => `<button type="button" class="${k}" data-ht="vai" data-v="${k}" aria-pressed="${vai === k}"><i>${matVai(k)}</i><span>${GUONG[k][0]}</span></button>`).join('')}<button type="button" class="duan" data-ht="vai" data-v="duan" aria-pressed="${vai === 'duan'}"><i>${K_TIM}</i><span>Về K-Nối</span></button></div>`;
  const oNhan = () =>
    `<form class="ht-nhan"><label>Tên hoặc cách xưng hô<input name="ten" autocomplete="off" maxlength="60"></label><label>Số điện thoại hoặc email<input name="so" autocomplete="off" maxlength="80"></label><label>Lời nhắn<textarea name="chu" rows="2" maxlength="500"></textarea></label><small>Bản chạy thử chưa gửi lời nhắn đi đâu, anh chị đừng điền số thật ạ.</small><button class="b p">Để lại lời nhắn</button></form>`;
  const veTin = (m) =>
    m.w === 'toi'
      ? `<div class="ht-toi">${E(m.t)}</div>`
      : `<div class="ht-may ${m.goi ? 'gap' : ''}"><p>${m.t.replace(/K-Nối/g, 'K-\u2060Nối')}</p>${m.goi ? '<a class="b goi-115" href="tel:115">Gọi 115</a>' : ''}${m.di ? `<a class="b" data-ht="di" href="${m.di[0]}">${m.di[1]}</a>` : ''}${m.L ? `<div class="ht-gan">${m.L.map(nutCau).join('')}</div>` : ''}${m.mat ? matHang() : ''}${m.nhan ? oNhan() : ''}</div>`;
  const ve = () => {
    if (!tin.length) return; /* chưa mở lần nào, chỉ đổi tiếng */
    const h = tim('.ht-tin');
    h.innerHTML = tin.map(veTin).join('');
    /* vừa nói chuyện nguy cấp, bỏ điều trị hay đang viết lời nhắn thì cất hàng câu gợi ý, tránh chen chuyện khác vào */
    const im = tin.at(-1).im || tin.at(-1).nhan;
    tim('.ht-goi').innerHTML = vai && !im ? HOI_DAP[vai].map(nutCau).join('') : '';
    tim('.ht-goi').dataset.vai = vai;
    /* cuộn tới đầu câu đáp mới nhất, để đọc từ chữ đầu tiên */
    const L = h.children,
      e = L[L.length - 1],
      gap = [...L].slice(-2).find((x) => x.classList.contains('gap')); /* câu có nút Gọi 115 thì phải thấy trọn câu và nút */
    if (tin.length > 1) h.scrollTop = (gap || (e.previousElementSibling.className === 'ht-toi' ? e.previousElementSibling : e)).offsetTop - 10;
  };
  const dap = (x) => tin.push({ w: 'may', t: x.d, di: x.di, goi: x.goi, im: CHAN.includes(x) });
  const gapNguoi = () => tin.push({ w: 'may', t: 'Dạ vâng ạ. Anh chị hoặc người nhà đang điều trị thì gặp phòng Công tác xã hội của bệnh viện, ở đó có người thật trong giờ làm việc. Muốn nhắn đội K-Nối thì anh chị viết vào đây ạ.', nhan: 1 });
  const hoi = (chu) => {
    tin.push({ w: 'toi', t: chu });
    const r = timDap(chu, vai);
    if (r.c) dap(r.c);
    else if (r.loai === 'nguoi') gapNguoi();
    else {
      tin.push({ w: 'may', t: KHONG_CHAC, goi: 1, im: 1 });
      if (r.L) tin.push({ w: 'may', t: 'Dạ, hay anh chị muốn hỏi một trong mấy câu này ạ?', L: r.L, im: 1 });
    }
  };
  const bat = (x) => {
    mo = x;
    o.hidden = !x;
    nut.setAttribute('aria-expanded', !!x);
    document.body.classList.toggle('mo-ht', !!x);
    if (x) {
      const k = HOI_DAP[khu] ? khu : '';
      if (!tin.length) tin.push({ w: 'may', t: 'Dạ, em chào anh chị ạ. Em là trợ lý tự động của đội K-Nối. Anh chị muốn hỏi về phần nào ạ?', mat: 1 });
      if (k && k !== khuCu) vai = k;
      khuCu = k;
      ve();
      if (matchMedia('(min-width: 761px)').matches) tim('#ht-chu').focus();
      else tim('[data-ht=dong]').focus();
    } else nut.focus();
  };
  nut.addEventListener('click', () => bat(1));
  o.addEventListener('click', (e) => {
    const b = e.target.closest('[data-ht]');
    if (!b) return;
    const { ht, v } = b.dataset;
    if (ht === 'dong') return bat(0);
    if (ht === 'di') return nho.matches ? bat(0) : undefined; /* điện thoại: khung che gần hết màn hình, đi tiếp thì đóng lại */
    if (ht === 'vai') {
      vai = v;
      tin = tin.filter((m) => !m.mat);
      tin.push({ w: 'may', t: 'Dạ vâng ạ. Anh chị bấm một câu bên dưới, hoặc gõ câu của mình. Muốn đổi phần thì chọn lại ở đây ạ.', mat: 1 });
    }
    if (ht === 'cau') {
      const x = cauHoi(v);
      tin.push({ w: 'toi', t: NN.tieng() === 'en' ? NN.dich(x.h) : x.h });
      dap(x);
    }
    if (ht === 'nguoi') gapNguoi();
    ve();
    if (ht === 'vai') tim(`.ht-mat [data-v=${v}]`)?.focus({ preventScroll: true });
  });
  o.addEventListener('submit', (e) => {
    e.preventDefault();
    if (e.target.matches('.ht-nhap')) {
      const i = tim('#ht-chu'),
        t = i.value.trim();
      if (!t) return i.focus();
      i.value = '';
      hoi(t);
      return ve();
    }
    const chu = e.target.elements.chu.value.trim();
    if (!chu) return e.target.elements.chu.focus();
    tin = tin.filter((m) => !m.nhan);
    tin.push({ w: 'toi', t: chu });
    /* lời nhắn cũng có thể là lời kêu cứu, nên vẫn qua luật chặn */
    const r = timDap(chu, vai);
    if (r.loai === 'chan') dap(r.c);
    tin.push({ w: 'may', t: 'Dạ, em cảm ơn anh chị ạ. Đây là bản chạy thử nên lời nhắn chưa gửi đi đâu và chưa có ai gọi lại. Cần giúp thật thì anh chị tới phòng Công tác xã hội của bệnh viện đang điều trị ạ.' });
    ve();
  });
  document.addEventListener('keydown', (e) => e.key === 'Escape' && mo && bat(0));
  /* thanh kể chuyện cao thấp tùy bước, nút hỗ trợ luôn nằm trên nó */
  new ResizeObserver(() => document.body.style.setProperty('--ke', $('#guide').offsetHeight + 'px')).observe($('#guide'));
  return { mo: () => bat(1), ve };
})();
