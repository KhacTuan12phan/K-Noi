/* Chuyển ngữ Việt sang Anh.
   Các màn hình vẫn viết bằng tiếng Việt. Khi chọn EN, tệp này thay từng câu vừa hiện ra theo từ điển ở js/tieng-anh.js.
   Mở thẳng bản tiếng Anh: thêm ?lang=en vào địa chỉ, ví dụ knoi.io.vn/?lang=en

   Ký hiệu trong từ điển, dùng ở cả hai vế:
     #   một con số hoặc mã (#d: hiểu là ngày/tháng, #=: giữ nguyên)      $   số tiền
     @   thứ trong tuần, có thể kèm ngày                  {}  tên người, tên nơi, hoặc một cụm đã có trong từ điển
     [person|people]       số ít | số nhiều, tùy con số đứng trước
     <a>…</>, <b>…</>  phần chữ đậm hay liên kết trong câu, đặt theo thứ tự xuất hiện
   Cần đổi thứ tự thì đánh số ở vế tiếng Anh: #2, $1, {2}. */

const NN = (() => {
  const TRONG = new Set(['B', 'I', 'EM', 'STRONG', 'SPAN', 'SMALL', 'A', 'BR', 'CODE', 'U', 'MARK']),
    THUOC = ['aria-label', 'placeholder', 'title', 'alt', 'data-l'],
    NGAY = { Hai: 'Monday', Ba: 'Tuesday', Tư: 'Wednesday', Năm: 'Thursday', Sáu: 'Friday', Bảy: 'Saturday', nhật: 'Sunday' },
    THANG = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    /* thứ trong tuần | số tiền | mã | số. "Bếp 0đ", "Xe 0đ" là tên gọi, không phải số tiền. */
    MANH =
      /((?:[Tt]hứ (?:Hai|Ba|Tư|Năm|Sáu|Bảy)|[Cc]hủ nhật)(?: \d{1,2}\/\d{1,2}(?![\d\/]))?)|(\d[\d.,]*\d? (?:triệu|nghìn)(?!\p{L})|(?<!(?:[Bb]ếp|[Xx]e|[Cc]ơm) )\d[\d.]*đ(?!\p{L}))|((?:GOP|CM|XE|BL|KN)-[A-Z0-9]+|\d+(?:[.,:\/]\d+)*)/gu,
    O = (i) => String.fromCharCode(0xe000 + i),
    CO_O = /[\ue000-\uf8ff]/g;
  const phay = (n) => (/^\d{1,3}(\.\d{3})+$/.test(n) ? n.replace(/\./g, ',') : /^\d+,\d+$/.test(n) ? n.replace(',', '.') : n);
  const doiNgay = (t) => {
    const [d, m, y] = t.split('/');
    return THANG[m - 1] && +d < 32 ? `${+d} ${THANG[m - 1]}${y ? ' ' + y : ''}` : t;
  };
  const DOI = {
    '@': (t) => {
      const [, thu, ngay] = /(\S+?)(?: (\d+\/\d+))?$/.exec(t);
      return ngay ? `${NGAY[thu].slice(0, 3)} ${doiNgay(ngay)}` : NGAY[thu];
    },
    $: (t) => {
      const n = phay(t.replace(/ .*|đ/, ''));
      return (/triệu/.test(t) ? n + ' million' : /nghìn/.test(t) ? (+n.replace(/,/g, '') * 1000).toLocaleString('en-US') : n) + ' VND';
    },
    '#': (t) => (/^\d+\/\d+\/\d{4}$/.test(t) ? doiNgay(t) : phay(t)),
  };
  /* tách câu thành khung chữ và các mảnh số, tiền, ngày */
  const tach = (t) => {
    const m = [];
    const o = t.replace(MANH, (x, thu, tien) => {
      m.push({ k: thu ? '@' : tien ? '$' : '#', t: x });
      return O(m.length - 1);
    });
    return { o, m, k: o.replace(CO_O, (c) => m[c.charCodeAt(0) - 0xe000].k) };
  };

  const D = new Map(),
    MAU = [],
    sot = new Set(); /* câu chưa có bản dịch, để kiểm thử */
  const nap = (chu) => {
    for (const dong of chu.split('\n')) {
      const i = dong.indexOf(' => ');
      if (i < 0) continue;
      const vi = dong.slice(0, i).trim(),
        en = dong.slice(i + 4).trim();
      if (!vi.includes('{}')) {
        D.set(vi, en);
        continue;
      }
      const loai = [];
      const re = vi.replace(/\{\}|[#$@]|[.*+?^()|[\]\\\/]/g, (x) => {
        if (x === '{}' || /^[#$@]$/.test(x)) loai.push(x);
        return x === '{}' ? '(.+?)' : /^[#$@]$/.test(x) ? '([\ue000-\uf8ff])' : '\\' + x;
      });
      MAU.push({ re: new RegExp(`^${re}$`, 'u'), loai, en, dai: vi.length });
    }
    MAU.sort((a, b) => b.dai - a.dai); /* mẫu dài khớp trước mẫu ngắn */
  };
  const ghep = (en, kho) => {
    const dem = { '#': 0, $: 0, '@': 0, '{}': 0 };
    return en.replace(/\{(\d?)\}|([#$@])([d=]?)(\d?)/g, (x, so1, k, kieu, so2) => {
      const loai = k || '{}',
        i = so1 || so2 ? +(so1 || so2) - 1 : dem[loai]++,
        v = kho[loai][i];
      if (v == null) return x;
      return loai === '{}' || kieu === '=' ? v : kieu ? doiNgay(v) : DOI[loai](v);
    }).replace(/(\d[\d.,]*)(\D*?)\[([^|\]]*)\|([^\]]*)\]/g, (x, n, giua, mot, nhieu) => n + giua + (n === '1' ? mot : nhieu));
  };
  const hoaDau = (t) => t && t[0].toUpperCase() + t.slice(1),
    thuongDau = (t) => (/^[A-Z][a-z]/.test(t) && !/^(Mr|Ms|Mrs|An Tâm|Highway|Little|I |K-)/.test(t) ? t[0].toLowerCase() + t.slice(1) : t);

  /* câu tiếng Việt mở đầu bằng chữ hoa thì câu tiếng Anh cũng vậy */
  const hoaTheo = (vi, en) => (/^(<.>)*\p{Lu}/u.test(vi) ? en.replace(/^((?:<.>)*)([a-z])/, (x, t, c) => t + c.toUpperCase()) : en);

  /* dịch một câu, trả về null nếu chưa có trong từ điển */
  const tim = (t, sau = 0) => {
    const { o, m, k } = tach(t);
    const kho = () => {
      const r = { '#': [], $: [], '@': [], '{}': [] };
      m.forEach((x) => r[x.k].push(x.t));
      return r;
    };
    if (D.has(k)) return ghep(D.get(k), kho());
    const doi = k[0] === k[0]?.toLowerCase() ? hoaDau(k) : k[0].toLowerCase() + k.slice(1);
    if (D.has(doi)) return (k[0] === k[0].toLowerCase() ? thuongDau : hoaDau)(ghep(D.get(doi), kho()));
    if (!/\p{L}/u.test(k)) return ghep(k, kho());
    if (sau > 5) return null;
    let tam = null; /* khớp mẫu nhưng có phần do người dùng tự gõ, thì giữ nguyên phần đó */
    const mo = (s) => s.replace(CO_O, (c) => m[c.charCodeAt(0) - 0xe000].t);
    for (const g of MAU) {
      const x = g.re.exec(o);
      if (!x) continue;
      const r = { '#': [], $: [], '@': [], '{}': [] };
      let duoc = true;
      g.loai.forEach((l, i) => {
        const v = x[i + 1];
        if (l === '{}') {
          const e = tim(mo(v), sau + 1);
          if (e == null) duoc = false;
          r[l].push(e ?? mo(v));
        } else {
          const q = m[v.charCodeAt(0) - 0xe000];
          if (q.k !== l) duoc = false;
          r[l].push(q.t);
        }
      });
      if (duoc) return ghep(g.en, r);
      if (g.dai > 5) tam ??= [ghep(g.en, r), t];
    }
    if (/[^.]\.$/.test(t)) {
      const e = tim(t.slice(0, -1), sau + 1);
      if (e != null) return e + '.';
    }
    /* câu ghép từ nhiều câu, nhiều vế đã biết */
    for (const [cat, noi] of [
      [/(?<=[.?!]”?)(?<!TP\.) /, ' '],
      [/: /, ': '],
      [/, /, ', '],
    ]) {
      const p = t.split(cat);
      if (p.length < 2) continue;
      const e = p.map((s) => tim(s, sau + 1));
      if (e.every((s) => s != null)) return e.join(noi);
    }
    if (tam && !sau) {
      sot.add(tam[1]);
      return tam[0];
    }
    return null;
  };

  const nho = new Map();
  const dich = (t) => {
    const g = t.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim(); /* \u2060: dấu giữ chữ K-Nối trên một dòng */
    if (!g || g.length > 1500 || !/[\p{L}\d]/u.test(g)) return t; /* dài hơn thế là chữ người dùng dán vào */
    if (!nho.has(g)) {
      if (nho.size > 4000) nho.clear();
      const e = tim(g);
      nho.set(g, e && hoaTheo(g, e));
    }
    const e = nho.get(g);
    if (e == null) sot.add(g);
    return e == null ? t : t.match(/^\s*/)[0] + e + t.match(/\s*$/)[0];
  };

  const xong = new WeakMap(), /* nút chữ đã dịch, khỏi dịch hai lần */
    goc = new Map(); /* thuộc tính tiếng Việt của phần khung có sẵn trong index.html */
  const dichChu = (n) => {
    if (xong.get(n) === n.data || !n.data.trim()) return;
    const p = n.parentElement;
    if (p?.tagName === 'TEXTAREA') n.data = n.data.split('\n').map(dich).join('\n');
    else n.data = dich(n.data);
    if (p?.closest('.fig')) n.data = n.data.replace(' million VND', 'M VND'); /* ô số lớn, chữ dài thì vỡ dòng */
    xong.set(n, n.data);
  };
  /* câu có chữ đậm, liên kết xen giữa: dịch cả câu để đúng trật tự từ tiếng Anh */
  const dichKhoi = (e) => {
    const con = [];
    const doc = (q) =>
      [...q.childNodes]
        .map((x) => {
          if (x.nodeType === 3) return x.data;
          if (x.nodeType !== 1) return '';
          if (x.tagName === 'BR') return '<br>';
          con.push(x);
          const ten = String.fromCharCode(96 + con.length);
          return `<${ten}>${doc(x)}</>`;
        })
        .join('');
    const cau = doc(e).replace(/\s+/g, ' ').trim();
    if (con.length > 9) return false;
    const { m, k } = tach(cau);
    let en = D.get(k);
    if (en != null) {
      const r = { '#': [], $: [], '@': [], '{}': [] };
      m.forEach((x) => r[x.k].push(x.t));
      en = ghep(en, r);
    } else if (MAU.some((g) => g.en.includes('</>') && g.re.test(tach(cau).o))) en = tim(cau, 5) ?? tim(cau);
    if (en == null || !en.includes('</>')) return false;
    en = hoaTheo(cau, en);
    const ngan = [e];
    e.textContent = '';
    con.forEach((x) => (x.textContent = ''));
    for (const p of en.split(/(<[a-z]>|<\/>|<br>)/)) {
      if (!p) continue;
      if (p === '</>') ngan.pop();
      else if (p === '<br>') ngan.at(-1).append(document.createElement('br'));
      else if (/^<[a-z]>$/.test(p)) {
        const x = con[p.charCodeAt(1) - 97];
        ngan.at(-1).append(x);
        ngan.push(x);
      } else {
        const n = document.createTextNode(p);
        xong.set(n, p);
        ngan.at(-1).append(n);
      }
    }
    return true;
  };
  const coChu = (e) => [...e.childNodes].some((x) => x.nodeType === 3 && x.data.trim()),
    laTrong = (e) => TRONG.has(e.tagName);
  const dichCay = (g) => {
    if (g.nodeType === 3) g = g.parentElement;
    if (!g?.isConnected || /^(SCRIPT|STYLE)$/.test(g.tagName)) return;
    while (laTrong(g) && g.parentElement && coChu(g.parentElement)) g = g.parentElement;
    const chu = [],
      w = document.createTreeWalker(g, NodeFilter.SHOW_TEXT);
    while (w.nextNode()) {
      const n = w.currentNode;
      if (!/^(SCRIPT|STYLE)$/.test(n.parentNode.tagName) && n.data.trim() && xong.get(n) !== n.data) chu.push(n);
    }
    const thu = new Set();
    for (const n of chu) {
      let e = n.parentElement;
      if (!e || !n.isConnected) continue;
      while (laTrong(e) && e.parentElement && coChu(e.parentElement)) e = e.parentElement;
      if (e.children.length && !thu.has(e)) {
        thu.add(e);
        if ([...e.querySelectorAll('*')].every(laTrong) && dichKhoi(e)) continue;
      }
      if (n.isConnected) dichChu(n);
    }
    for (const e of [g, ...g.querySelectorAll(THUOC.map((a) => `[${a}]`).join())]) THUOC.forEach((a) => dichThuoc(e, a));
  };
  const dichThuoc = (e, a) => {
    const v = e.getAttribute(a);
    if (!v) return;
    const d = goc.get(e) || {};
    if (d[a]?.en === v) return;
    const en = dich(v);
    goc.set(e, { ...d, [a]: { vi: v, en } });
    if (en !== v) e.setAttribute(a, en);
  };

  const mat = new MutationObserver((r) => {
    const g = new Set(r.map((x) => (x.type === 'characterData' ? x.target.parentElement : x.target)));
    g.forEach((e) => e && dichCay(e));
    goc.forEach((_, e) => e.isConnected || goc.delete(e));
    mat.takeRecords();
  });
  let tieng = 'vi';
  const dau = () => [document.querySelector('title'), ...document.querySelectorAll('meta[name=description],meta[property^="og:"]')];
  const bat = (l) => {
    tieng = l;
    document.documentElement.lang = l;
    for (const e of dau()) {
      const k = e.tagName === 'TITLE' ? 'textContent' : 'content';
      e._vi ??= e[k];
      e[k] = l === 'en' ? dich(e._vi) : e._vi;
    }
    if (l === 'en') {
      mat.observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: THUOC });
      dichCay(document.body);
      mat.takeRecords();
    } else {
      mat.disconnect();
      goc.forEach((d, e) => Object.entries(d).forEach(([a, x]) => e.getAttribute(a) === x.en && e.setAttribute(a, x.vi)));
      goc.clear();
    }
  };
  const giu = (f) => {
    try {
      return f();
    } catch {
      return null; /* trình duyệt chặn bộ nhớ thì thôi, lần sau mở lại tiếng Việt */
    }
  };
  /* đổi tiếng rồi vẽ lại màn hình đang xem */
  const chon = (l) => {
    if (l === tieng) return;
    giu(() => localStorage.setItem('knoi-tieng', l));
    giu(() => {
      const u = new URL(location.href);
      if (u.searchParams.has('lang')) {
        u.searchParams.set('lang', l);
        history.replaceState(null, '', u);
      }
    });
    bat(l);
    $('#toast').classList.remove('on');
    draw();
    if (typeof HO_TRO !== 'undefined') HO_TRO.ve();
  };
  const nut = () =>
    `<span class="tieng" role="group" aria-label="Ngôn ngữ">${[
      ['vi', 'VN', 'Tiếng Việt'],
      ['en', 'EN', 'English'],
    ]
      .map(([k, t, d]) => `<button data-a="tieng" data-v="${k}" lang="${k}" title="${d}" aria-pressed="${tieng === k}">${t}</button>`)
      .join('')}</span>`;
  const batDau = () => {
    const l = new URLSearchParams(location.search).get('lang') || giu(() => localStorage.getItem('knoi-tieng'));
    if (l === 'en') bat('en');
  };
  return { nap, dich, chon, nut, batDau, sot, tieng: () => tieng };
})();
