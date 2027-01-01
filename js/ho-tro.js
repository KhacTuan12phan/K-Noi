/* Khung Hỗ trợ 24/7 nổi ở góc phải, có trên mọi màn hình. Lời đáp và luật chặn nằm ở js/hoi-dap.js.
   Thứ tự trả lời câu gõ tự do: luật chặn, câu soạn sẵn khớp rõ, VNPT SmartBot theo vai, rồi mới tới câu "em chưa hiểu chắc".
   Câu người dùng gõ chỉ nằm trong bộ nhớ của trang, không ghi vào nhật ký. Câu qua được luật chặn mà không có sẵn lời đáp thì gửi SmartBot. */

/* chữ K có trái tim, cùng nét với biểu tượng của K-Nối */
const K_TIM = '<svg viewBox="-2 -4 76 108" aria-hidden="true"><rect width="18" height="100" rx="9" fill="var(--kt1)"/><path d="M20.5 49C20 24 36 3 69 -1C65 24 46 43 20.5 50Z" fill="var(--kt2)"/><path d="M20.5 51C20 76 36 97 69 101C65 76 46 57 20.5 50Z" fill="var(--kt3)"/><g class="tim" fill="var(--kt4)" transform="translate(51 50) scale(1.300)"><path d="M0 0Q7.700 -.4 15.300 1A7.300 7.300 0 1 0 10.400 -11.300Q5.900 -5 0 0Z"/><path d="M0 0Q5.900 5 10.400 11.300A7.300 7.300 0 1 0 15.300 -1Q7.700 .4 0 0Z"/><path d="M0 0L17-5V5Z"/></g></svg>';
const HOA_NHO = '<svg class="ht-hoa" viewBox="-20 -20 40 40" aria-hidden="true"><use href="#hoa"/></svg>';
const HO_TRO = (() => {
  const VAI = ['benh', 'tam', 'bep', 'xe', 'phong'];
  let mo = 0,
    vai = '',
    khuCu = '',
    che = '' /* '': hỏi đáp; 'nguoi': nhắn với chị Thu (js/nguoi-that.js); 'tam': AI lắng nghe (js/tam-su.js) */,
    dem = 0,
    tin = [];
  const nut = document.createElement('button'),
    o = document.createElement('section');
  nut.id = 'ht-nut';
  nut.type = 'button';
  nut.setAttribute('aria-controls', 'ht');
  nut.setAttribute('aria-expanded', 'false');
  nut.innerHTML = `<span class="ht-k">${K_TIM}${HOA_NHO}</span><span><b>Hỗ trợ 24/7</b><small>Anh chị cứ hỏi ạ</small></span><i class="ht-cham" hidden></i>`; /* cỡ gọn vẫn giữ chữ "Hỗ trợ 24/7" */
  o.id = 'ht';
  o.hidden = true;
  o.setAttribute('role', 'dialog');
  o.setAttribute('aria-label', 'Hỗ trợ 24/7');
  o.innerHTML = `<header><span class="ht-k">${K_TIM}${HOA_NHO}</span><div><b>Hỗ trợ 24/7</b><small>Trợ lý tự động, trả lời ngay</small></div><button type="button" data-ht="dong" aria-label="Đóng khung hỗ trợ"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15"/></svg></button></header>
<div class="ht-che" role="group" aria-label="Chọn mục" hidden><button type="button" data-ht="che" data-v="nguoi">Người tâm sự<i hidden></i></button><button type="button" data-ht="che" data-v="tam">AI lắng nghe</button><button type="button" data-ht="che" data-v="">Hỏi đáp</button></div>
<div class="ht-hai"><a href="tel:115"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 3h3l1.500 4L7.500 8.500c1 2 2 3 4 4L13 10.500l4 1.500v3c0 1-1 2-2 2C8.500 16.500 3.500 11.500 3 5c0-1 1-2 2-2z"/></svg>Nguy cấp, gọi 115</a><button type="button" data-ht="nguoi"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 9.500a3.200 3.200 0 1 0 0-6.400 3.200 3.200 0 0 0 0 6.400zM3.500 17c.5-3.500 3-5 6.500-5s6 1.500 6.500 5"/></svg>Gặp người thật</button></div>
<div class="ht-tin" role="log" aria-live="polite" tabindex="0" aria-label="Các câu đã hỏi và trả lời"></div>
<div class="ht-goi" role="group" aria-label="Câu hay hỏi"></div>
<form class="ht-nhap"><input id="ht-chu" autocomplete="off" maxlength="600" placeholder="Anh chị muốn hỏi gì ạ?" aria-label="Anh chị muốn hỏi gì ạ?"><span class="ht-noi" hidden></span><button aria-label="Gửi câu hỏi"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10L17 3.500 13 17l-3.500-5.200zM9.500 11.800L17 3.500"/></svg></button></form>
<p class="ht-ghi">Máy trả lời, có thể sai. Câu gõ tự do được gửi tới VNPT SmartBot, anh chị đừng ghi tên hay giấy tờ bệnh ạ.</p>`;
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
      : m.cho
        ? '<div class="ht-may ts-doi"><i></i><i></i><i></i><span class="an">Đang trả lời</span></div>'
      : `<div class="ht-may ${m.goi ? 'gap' : ''}"><p>${(m.bot ? E(m.t).replace(/\n/g, '<br>') : m.t).replace(/K-Nối/g, 'K-\u2060Nối')}</p>${nutDoc((m.id ||= 'ht' + ++dem))}${m.bot ? '<small class="ts-nguon">VNPT SmartBot trả lời</small>' : ''}${m.tamsu ? '<button type="button" class="b" data-ht="tamsu">Nhắn cho chị Thu</button>' : ''}${m.goi ? '<a class="b goi-115" href="tel:115">Gọi 115</a>' : ''}${m.di ? `<a class="b" data-ht="di" href="${m.di[0]}">${m.di[1]}</a>` : ''}${m.L ? `<div class="ht-gan">${m.L.map(nutCau).join('')}</div>` : ''}${m.mat ? matHang() : ''}${m.nhan ? oNhan() : ''}</div>`;
  const GHI = 'Máy trả lời, có thể sai. Câu gõ tự do được gửi tới VNPT SmartBot, anh chị đừng ghi tên hay giấy tờ bệnh ạ.';
  const dat = (e, t) => e.textContent !== t && (e.textContent = t);
  const veTam = () => {
    const h = tim('.ht-tin'),
      ai = TS_AI[TS.ai],
      ng = che === 'nguoi',
      cu = h.dataset.so;
    if (ng && mo) {
      ntKhachDoc();
      cham();
    }
    h.innerHTML = ng ? ntThan() : tsThan();
    const p = ng && ntMa() && ntPhong(ntMa()),
      moi = ng ? ['ng', p && p.ma, p && p.tin.length, p && p.khan].join() : [TS.luot, TS.tin.length, TS.cho, !!TS.tho, TS.khan].join();
    tim('.ht-goi').innerHTML = ng ? ntNut() : tsNut();
    tim('.ht-goi').dataset.vai = 'benh';
    tim('.ht-nhap').hidden = ng ? !p : !ai || !!TS.khan || !!TS.tho;
    o.querySelector('#ht-chu').placeholder = ng ? 'Nhắn cho chị Thu' : ai ? ai.cho : '';
    /* có tin mới mới cuộn: cho thấy câu vừa gửi và trọn lời đáp; báo khẩn thì nút gọi phải nằm trong tầm mắt */
    if (cu === moi) return;
    h.dataset.so = moi;
    if (ng) return void (h.scrollTop = p && p.tin.length ? h.scrollHeight : 0);
    const e = TS.khan ? null : TS.tho ? h.querySelector('.ts-tho') : [...h.querySelectorAll('.ht-toi')].pop();
    h.scrollTop = TS.khan ? h.scrollHeight : e ? e.offsetTop - 10 : 0;
  };
  /* chấm đỏ khi chị Thu đã trả lời mà chưa đọc */
  const cham = () => {
    const n = ntKhachChuaDoc();
    nut.querySelector('.ht-cham').hidden = !n;
    const i = tim('.ht-che i');
    i.hidden = !n;
    dat(i, n ? String(n) : '');
  };
  const ve = () => {
    if (!tin.length) return; /* chưa mở lần nào, chỉ đổi tiếng */
    const h = tim('.ht-tin'),
      tam = che === 'tam',
      ng = che === 'nguoi',
      coNguoi = vai === 'benh' || (vai && vai === ntVai());
    o.classList.toggle('tam', tam);
    o.classList.toggle('ng', ng);
    o.classList.toggle('co-che', coNguoi);
    tim('.ht-che').hidden = !coNguoi;
    tim('.ht-che [data-v=tam]').hidden = vai !== 'benh';
    /* bà gõ chữ không được thì nói, máy gõ giúp vào ô này */
    const noi = tim('.ht-noi');
    noi.hidden = vai !== 'benh' || NN.tieng() === 'en';
    if (!noi.hidden && !noi.innerHTML) noi.innerHTML = nutNoi('ht-chu');
    cham();
    o.querySelectorAll('.ht-che button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === che));
    dat(tim('header b'), ng ? 'Nói chuyện với người thật' : tam ? 'AI lắng nghe' : 'Hỗ trợ 24/7');
    dat(tim('header small'), ng ? 'Chị Thu đọc và tự tay trả lời' : tam ? 'Máy nghe trong lúc chờ chị Thu' : 'Trợ lý tự động, trả lời ngay');
    dat(tim('.ht-ghi'), ng ? 'Bản thử: tin chỉ chuyền giữa các cửa sổ của trình duyệt này, chưa qua mạng. Nguy cấp thì gọi 115, đừng chờ tin nhắn.' : tam ? 'Máy trả lời, có thể sai. Chị Thu chỉ đọc lời kể khi mình cho phép; có lời nguy cấp thì chị được báo để gọi ngay.' : GHI);
    tim('.ht-nhap').hidden = false;
    o.querySelector('#ht-chu').placeholder = 'Anh chị muốn hỏi gì ạ?';
    if (tam || ng) return veTam();
    h.dataset.so = '';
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
  const sang = (c) => {
    if ((c === 'tam' && !tsDuoc()) || (c === 'nguoi' && !ntVai())) {
      /* chưa vào vai người bệnh thì qua màn hình của vai đó trước */
      bat(0);
      return go('nguoi-benh');
    }
    che = c;
    GIONG_BOT.dung();
    ve();
  };
  const dap = (x) => tin.push({ w: 'may', t: x.d, di: x.di, goi: x.goi, im: CHAN.includes(x) });
  const gapNguoi = () => tin.push({ w: 'may', t: HT_LOI.nguoi, nhan: 1 });
  const hoi = (chu) => {
    tin.push({ w: 'toi', t: chu });
    const r = timDap(chu, vai);
    if (r.loai === 'nguoi') return ntVai() ? ((vai = ntVai()), (che = 'nguoi')) : gapNguoi();
    if (r.c && !(r.loai === 'dap' && r.phu < 0.5)) return dap(r.c);
    hoiBot(chu, r);
  };
  const hoiBot = async (chu, r) => {
    const o = { w: 'may', cho: 1, t: '' };
    tin.push(o);
    const v = vai && vai !== 'duan' ? vai : doanVai(chu),
      j = await TRO_LY.hoi(v, chu),
      i = tin.indexOf(o),
      /* người bệnh, người nhà đang nặng lòng thì chỉ thêm lối nhắn cho chị Thu */
      tamsu = v === 'benh' && docLong(chu).m >= 2,
      chuaRo = /chưa (?:nói )?rõ|(?:chưa|không) có (?:\S+ )?thông tin|not (?:sure|have)/i.test(j?.text || '');
    if (j && !j.urgent) log('SmartBot', 'Hỏi đáp', j.text ? 'Trả lời được, không ghi lại nội dung' : 'Câu trả lời không đạt, không đưa lên', 1);
    const ra = [];
    if (j?.urgent) {
      const c = CHAN.find((x) => x.id === (j.urgent === 'y_te' ? 'cap-cuu' : 'nguy'));
      ra.push({ w: 'may', t: c.d, goi: 1, im: 1 });
    } else if (j?.text && !(chuaRo && r.c)) {
      ra.push({ w: 'may', t: j.text, ky: j.voice, bot: 1, tamsu });
      /* máy nói chưa rõ thì đưa luôn mấy câu gần giống, để người hỏi không phải đi tìm */
      if (chuaRo && r.L) ra.push({ w: 'may', t: HT_LOI.gan, L: r.L, im: 1 });
    }
    else if (j?.blocked === 'thuoc') ra.push({ w: 'may', t: CHAN.find((x) => x.id === 'thuoc').d, im: 1 });
    else if (r.c) ra.push({ w: 'may', t: r.c.d, di: r.c.di });
    else {
      ra.push({ w: 'may', t: KHONG_CHAC, goi: 1, im: 1, tamsu });
      if (r.L) ra.push({ w: 'may', t: HT_LOI.gan, L: r.L, im: 1 });
    }
    if (j?.handoff && !j.urgent) ra.push({ w: 'may', t: HT_LOI.nguoi, nhan: 1 });
    tin.splice(i, 1, ...ra);
    ve();
  };
  const bat = (x) => {
    mo = x;
    o.hidden = !x;
    nut.setAttribute('aria-expanded', !!x);
    document.body.classList.toggle('mo-ht', !!x);
    if (!x) GIONG_BOT.dung();
    if (x) {
      const k = HOI_DAP[khu] ? khu : '';
      if (!tin.length) tin.push({ w: 'may', t: HT_LOI.chao, mat: 1 });
      if (k && k !== khuCu) vai = k;
      khuCu = k;
      ve();
      if (matchMedia('(min-width: 761px)').matches) tim('#ht-chu').focus();
      else tim('[data-ht=dong]').focus();
    } else nut.focus();
  };
  nut.addEventListener('click', () => bat(1));
  /* chuột thường chỉ lăn dọc: lăn trên hàng nút thì cuộn ngang */
  tim('.ht-goi').addEventListener('wheel', (e) => {
    const g = e.currentTarget;
    if (e.deltaX || g.scrollWidth <= g.clientWidth) return;
    g.scrollLeft += e.deltaY;
    e.preventDefault();
  }, { passive: false });
  o.addEventListener('click', (e) => {
    const d = e.target.closest('[data-doc]');
    if (d) {
      const m = [...tin, ...TS.tin, ...(NT.get(ntMa())?.tin || [])].find((m) => m.id === d.dataset.doc);
      return GIONG_BOT.bam(m.id, m.t, m.ky);
    }
    const b = e.target.closest('[data-ht]');
    if (!b) return;
    const { ht, v } = b.dataset;
    if (ht === 'dong') return bat(0);
    if (ht === 'di') return nho.matches ? bat(0) : undefined; /* điện thoại: khung che gần hết màn hình, đi tiếp thì đóng lại */
    if (ht === 'tamsu') return sang('nguoi');
    if (ht === 'che') return sang(v);
    /* đã vào đúng vai thì nhắn thẳng được; khách ngoài thì để lại lời nhắn như cũ */
    if (ht === 'nguoi' && (vai === 'benh' || ntVai())) {
      if (ntVai()) vai = ntVai();
      return sang('nguoi');
    }
    if (ht === 'vai') {
      vai = v;
      tin = tin.filter((m) => !m.mat);
      tin.push({ w: 'may', t: HT_LOI.chon, mat: 1 });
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
      if (che === 'tam' && TS.cho) return; /* chờ đáp xong câu trước, chữ đang gõ vẫn còn */
      i.value = '';
      if (che === 'tam') return tsGui(t);
      if (che === 'nguoi') return ntGui(t);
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
    tin.push({ w: 'may', t: HT_LOI.nhan });
    ve();
  });
  document.addEventListener('keydown', (e) => e.key === 'Escape' && mo && bat(0));
  /* thanh kể chuyện cao thấp tùy bước, nút hỗ trợ luôn nằm trên nó */
  new ResizeObserver(() => document.body.style.setProperty('--ke', $('#guide').offsetHeight + 'px')).observe($('#guide'));
  return {
    mo: () => bat(1),
    ve,
    cham,
    sang,
    /* mở thẳng mục AI lắng nghe, hoặc mục Người tâm sự */
    tam() {
      che = 'tam';
      bat(1);
      vai = 'benh';
      ve();
    },
    nguoi() {
      che = 'nguoi';
      bat(1);
      vai = ntVai() || 'benh';
      ve();
    },
    thoiTam() {
      if (!che || (che === 'nguoi' && ntVai())) return;
      che = '';
      ve();
    },
  };
})();
