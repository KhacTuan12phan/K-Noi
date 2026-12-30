/* Màn hình của người bệnh: hỏi thăm, phiếu cơm và xe, quyền riêng tư. */

const Q = () => {
  const c = hanh();
  return [
    {
      t: `Chào bà, con là trợ lý tự động của phòng Công tác xã hội. ${dm(hen(c.h))} An Tâm vào ${c.dot}. Tiền viện phí đợt này nhà mình lo được chưa bà?`,
      o: ['Lo đủ rồi', 'Còn thiếu một ít', 'Chưa biết xoay đâu'],
      f: (i) => (c.xoay = [0, 0.6, 0.9][i]),
      v: ['', 'Tiền còn thiếu một ít.', 'Tiền viện phí chưa biết xoay đâu.'],
    },
    {
      t: 'Từ Đồng Xoài lên viện lần này hai bà cháu đi bằng gì?',
      o: ['Có người nhà đưa', 'Đi xe khách', 'Chưa có cách đi'],
      f: (i) => (c.di = [0.4, 1, 1.5][i]),
      v: ['', 'Hai bà cháu đi xe khách.', 'Chưa có cách đi.'],
    },
    { t: 'Tuần qua lòng bà nặng tới mức nào? 0 là nhẹ nhõm, 10 là quá sức.', k: 1 },
    {
      t: 'Có lúc nào bà nghĩ tới cho An Tâm dừng điều trị không?',
      o: ['Không', 'Có lúc', 'Đang định dừng'],
      f: (i) => (c.stop = [0, 0.5, 1][i]),
      v: ['', 'Có lúc bà nghĩ tới cho cháu dừng.', 'Bà đang định cho cháu dừng.'],
    },
  ];
};
const ask = {
  'Xe đón tôi lúc nào?': () => {
    const c = hanh(),
      v = ghepXe().xe.find((v) => v.p.some((p) => p.id === c.id));
    if (c.ok && !c.want.xe) return 'Gói lần này không có phần xe. Nếu hai bà cháu cần xe, bà bấm Gặp chị Thu để phòng xem lại.';
    return c.ok && v
      ? `Xe ${v.t.toLowerCase().replace('xe ', '')} đón hai bà cháu ở ${c.don} lúc ${pickup(c.km)}, ${dm(truoc(c.h)).toLowerCase()}. Tài xế sẽ gọi trước 30 phút.`
      : c.ok
        ? 'Hai bà cháu đã được duyệt đi xe 0đ. Phòng đang xếp chuyến, có giờ là con nhắn bà ngay.'
        : 'Phòng đang xem hồ sơ của An Tâm. Có xe con sẽ nhắn giờ đón.';
  },
  'Tôi ăn ở đâu?': () => {
    const c = hanh();
    if (c.ok && !c.want.com) return 'Gói lần này không có phần cơm. Nếu cần, bà bấm Gặp chị Thu để phòng xem lại.';
    return c.ok
      ? `Hai bà cháu có ${suat(c)} suất ở ${bepCho(c).t}. Bà mở mục Phiếu, đưa mã cho bếp là được.`
      : 'Khi gói được duyệt, phiếu cơm sẽ hiện ở mục Phiếu.';
  },
  'Thuốc này uống thế nào?': () =>
    'Câu này con không trả lời thay bác sĩ được. Con đã chuyển câu hỏi cho điều dưỡng khoa, họ sẽ gọi lại cho bà.',
  'Tôi muốn gặp người thật': () =>
    'Dạ, con đã báo chị Thu ở phòng Công tác xã hội. Chị Thu sẽ gọi cho bà ' + henGoi() + '.',
};
const END = () =>
  'Cảm ơn bà đã nói thật với con. Chuyện này hai bà cháu không phải lo một mình. Chị Thu ở phòng Công tác xã hội sẽ gọi bà ' + henGoi() + '. Nếu An Tâm sốt, khó thở hoặc chảy máu, hãy gọi 115 hoặc tới cơ sở y tế gần nhất ngay.';
/* câu đáp ngắn sau mỗi câu trả lời: ghi nhận việc cụ thể, không hô hào */
const dap = (n, i) =>
  [
    ['', 'Dạ, con ghi lại rồi. Phần thiếu để phòng cùng tính với bà. ', 'Dạ, con ghi lại rồi. Chuyện tiền để phòng cùng tính với bà. '],
    ['', 'Dạ, đi xe khách lúc cháu đang mệt vất vả lắm. Để phòng tìm xe cho hai bà cháu. ', 'Dạ, để phòng tìm xe cho hai bà cháu. '],
  ][n]?.[i] || (n === 2 && i >= 7 ? i + ' trên 10 là nặng lắm. Cảm ơn bà đã nói ra. ' : '');
const LONG = (v) => ['Nhẹ nhõm', 'Hơi mệt', 'Nặng lòng', 'Rất nặng', 'Quá sức'][v <= 2 ? 0 : v <= 4 ? 1 : v <= 6 ? 2 : v <= 8 ? 3 : 4];
/* trời trong lòng: nắng, mây, mưa theo mức 0 tới 10 */
const troi = (v) => {
  const k = v / 10,
    mix = (a, b) => a.map((x, i) => Math.round(x + (b[i] - x) * k)).join(' '),
    may = (x, y, s, o) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${o}"><path d="M-34 12C-46 12-46-6-32-7C-30-24-6-27 0-13C10-22 28-14 25-2C40-3 41 12 30 12Z" fill="rgb(${mix([255, 255, 255], [118, 136, 146])})"/></g>`;
  return `<svg viewBox="0 0 320 104" aria-hidden="true"><rect width="320" height="104" fill="rgb(${mix([255, 236, 205], [196, 208, 215])})"/><g transform="translate(160 ${46 + 34 * k})" opacity="${(1.15 - k).toFixed(2)}"><circle r="34" fill="#ffd27a" opacity=".45"/><circle r="22" fill="#f6b73c"/></g>${v > 1 ? may(112, 44, 0.8 + k * 0.5, cl(k * 1.6)) : ''}${v > 3 ? may(206, 40, 0.8 + k * 0.6, cl(k * 1.5 - 0.3)) : ''}${v > 5 ? may(160, 34, 1.5, cl(k * 2 - 0.9)) : ''}${v > 6 ? [...Array((v - 6) * 6)].map((_, i) => `<path d="M${62 + ((i * 47) % 200)} ${62 + ((i * 29) % 26)}l-3 11" stroke="#6d8a98" stroke-width="2.400" stroke-linecap="round"/>`).join('') : ''}<path d="M0 104V92C60 82 120 96 180 88S280 84 320 92V104Z" fill="rgb(${mix([157, 205, 180], [126, 158, 146])})"/></svg>`;
};
const ans = (i) => {
  const q = Q()[S.q],
    c = hanh(),
    b = risk(c);
  S.chat.push({ w: 'bot', t: S.dap + q.t }, { w: 'me', t: q.k ? i + ' trên 10' : q.o[i] });
  S.dap = dap(S.q, +i);
  if (q.k) c.dis = +i;
  else {
    q.f(i);
    if (q.v[i]) c.noi.push(q.v[i]);
  }
  S.q++;
  log('SmartBot', `Câu ${S.q}/4 của ${c.id}`, `Ghi nhận “${q.k ? i + '/10' : q.o[i]}”`);
  log('Chấm nguy cơ', c.id, `${b} lên ${risk(c)}`.replace(/(\d+) lên \1$/, 'giữ $1'), 1);
  if (canKhan(c) && !goiDang(c.id)?.khan) {
    xinGoi(c.id, `Mức nặng lòng ${c.dis}/10${c.stop >= 1 ? ', đang định dừng điều trị' : ''}`, 1);
    log('Báo khẩn', c.id, 'Chuyển người thật gọi ngay', 1);
  }
  if (S.q === 4) {
    S.chat.push({ w: 'bot', t: END() });
    xinGoi(c.id, `Trả lời xong hỏi thăm, nguy cơ ${risk(c)}/100`);
  }
};
const side = (f, t) =>
  `<div><h2>${t}</h2><div class="log">${
    S.log
      .filter(f)
      .slice(0, 6)
      .map(
        (l) =>
          `<div><b>${l.m}</b><span class="tag">${l.r ? 'chạy thật' : 'mô phỏng'}</span><br>${E(l.i)}: ${E(l.o)}</div>`,
      )
      .join('') || '<div>Chưa có xử lý nào. Hãy thao tác trên điện thoại.</div>'
  }</div></div>`;
const TI = {
  hoi: 'M3 4h14v9H9l-4 3.5V13H3z',
  ben: 'M7 9a2.600 2.600 0 1 0 0-5.200A2.600 2.600 0 0 0 7 9zM13.500 10a2.200 2.200 0 1 0 0-4.400 2.200 2.200 0 0 0 0 4.400zM2.500 16c.3-3 2-4.500 4.500-4.500s4.200 1.500 4.500 4.500M13 12.500c2.500-.3 4.200 1 4.500 3.500',
  phieu: 'M2.5 5h15v3.2a1.8 1.8 0 0 0 0 3.6V15h-15v-3.2a1.8 1.8 0 0 0 0-3.6zM12 5v10',
  rieng: 'M5 9h10v7.5H5zM7 9V6.5a3 3 0 0 1 6 0V9',
  tien: 'M2.5 5h15v10h-15zM2.5 8.5h15M5.5 12h3',
  com: 'M2.5 9.5h15c0 4.5-3 7-5.5 7H8c-2.5 0-5.5-2.5-5.5-7zM7 6.5c0-1.5 1-1.5 1-3M11.5 6.5c0-1.5 1-1.5 1-3',
  xe: 'M2.5 5h11l4 4.5V14h-15zM2.5 9.5h15M8.5 5v4.5M5 14v2M15 14v2',
};
const chao = () => {
  const h = new Date().getHours();
  return h < 11 ? 'Chào buổi sáng' : h < 14 ? 'Chào buổi trưa' : h < 18 ? 'Chào buổi chiều' : 'Chào buổi tối';
};
/* chữ viết tay chỉ dành cho lời của người thật */
const tay2 = (k, ten, loi) => `<div class="nguoi">${mat(MAT[k])}<div><small>${ten}</small><p class="viet">${E(loi)}</p></div></div>`;
const tabs = (k, a) =>
  `<nav>${a.map(([v, t]) => `<button data-a="tab" data-k="${k}" data-v="${v}" aria-pressed="${S[k] === v}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="${TI[v]}"/></svg>${t}</button>`).join('')}</nav>`;
V['nguoi-benh'] = () => {
  const c = hanh(),
    q = Q()[S.q],
    v = ghepXe().xe.find((v) => v.p.some((p) => p.id === c.id));
  let b = '';
  if (S.ptab === 'hoi')
    b =
      '<p class="ai-day">Trợ lý tự động đang hỏi thăm. Muốn nói với người thật, bà bấm Gặp chị Thu.</p>' +
      S.chat.map((m) => (m.w === 'thu' ? tay2('thu', 'Chị Thu, phòng Công tác xã hội', m.t) : `<div class="${m.w}">${m.h || ''}${E(m.t)}</div>`)).join('') +
      (q
        ? `<div class="bot">${S.dap}${q.t}<button class="doc-to" data-a="docto"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 7.500h3L10.500 4v12L6 12.500H3zM13 7.500q2 2.500 0 5M15.300 5.200q4 4.800 0 9.600"/></svg>Đọc to cho bà nghe</button></div>${q.k ? `<div class="long"><div id="troi">${troi(6)}</div><b id="lo">${LONG(6)}</b></div><input type="range" id="dis" min="0" max="10" value="6" aria-label="Mức nặng lòng"><button class="b p" style="width:100%" data-a="dis">Gửi mức <span id="disv">6</span></button>` : `<div class="opts">${q.o.map((o, i) => `<button class="b" data-a="ans" data-v="${i}">${o}</button>`).join('')}</div>`}`
        : `<div class="opts">${Object.keys(ask)
            .map((k) => `<button class="b" data-a="ask" data-v="${k}">${k}</button>`)
            .join('')}<button class="b" data-a="voice">Gửi tin thoại mẫu</button></div>`) +
      /* đặt cuối để luôn nằm trong tầm mắt khi khung chat tự cuộn xuống */
      (goiDang(c.id)?.khan
        ? '<div class="warn khan" role="alert"><b>Con đã báo khẩn cho phòng Công tác xã hội.</b><p>Trong lúc chờ, bà đừng ở một mình, hãy gọi người thân hoặc hàng xóm sang. Nếu bà thấy không an toàn, hoặc nghĩ tới việc làm đau mình, gọi 115 ngay.</p><a class="b p" href="tel:115">Gọi 115</a></div>'
        : '');
  if (S.ptab === 'phieu')
    b = c.ok
      ? `${c.want.com ? `<div class="t com"><h3>${ic('com')}Phiếu cơm</h3><div class="big">${suat(c)} suất, món ${c.diet}</div><p>${bepCho(c).t}. Bắt đầu chiều ${dm(truoc(c.h)).toLowerCase()}.</p><p class="ma">Mã phiếu<b>${c.mc}</b></p></div>` : ''}
  ${c.want.xe && c.km >= 50 && c.di >= 1 ? `<div class="t"><h3>${ic('xe')}Vé xe 0đ</h3><div class="big">${v ? pickup(c.km) + ', ' + c.don : 'Đang xếp chuyến'}</div><p>${dm(truoc(c.h))}, ${c.pp} chỗ. Tới viện khoảng 17:00.</p><p class="ma">Mã vé<b>${c.mx}</b></p></div>` : ''}
  <div class="t tron"><h3>${ic('tien')}Viện phí</h3><div class="big">${left(c) ? 'Còn thiếu ' + fm(left(c)) : 'Đã đủ'}</div><p>${left(c) ? 'Phòng đang mời nhà hảo tâm góp tiếp. Bà cứ đưa An Tâm vào viện đúng hẹn.' : 'Đợt này nhà mình không phải đóng thêm.'}</p></div>
  ${c.want.tam ? `<div class="t tron"><h3>${ic('tam')}Người trò chuyện</h3><div class="big">${c.dis >= 7 ? 'Tham vấn viên sẽ gọi' : c.dis >= 4 ? 'Gia đình cùng cảnh' : 'Hỏi thăm mỗi tuần'}</div><p>Bà có thể từ chối bất cứ lúc nào.</p></div>` : ''}`
      : '<p><b>Chưa có phiếu.</b></p><p>Khi phòng Công tác xã hội duyệt gói hỗ trợ, phiếu cơm và vé xe sẽ hiện ở đây.</p><button class="b p" style="width:100%" data-a="tab" data-k="ptab" data-v="hoi">Trả lời hỏi thăm</button>';
  if (S.ptab === 'ben') {
    const L = [['thu', 'Chị Thu, phòng Công tác xã hội', c.ok ? c.note : 'Có gì khó bà cứ nhắn, không phiền đâu.']];
    if (c.ok) {
      if (c.want.com) L.push(['bep', 'Cô bếp, ' + bepCho(c).t, 'Cô nấu món mềm cho An Tâm. Con ăn được bao nhiêu thì ăn, đừng ép con.']);
      if (c.want.xe && v) L.push(['tai', 'Bác tài, đón hai bà cháu ' + pickup(c.km), 'Lên xe mệt thì hai bà cháu cứ ngủ, tới nơi bác gọi.']);
      if (c.want.tam) L.push(['ban', c.dis >= 7 ? 'Cô Vân, tham vấn viên' : 'Chị Mai, có con cùng bệnh', c.dis >= 7 ? 'Tối nay cháu gọi. Bà không cần chuẩn bị gì đâu.' : 'Con của cháu đi qua đợt sáu rồi. Đêm nào khó ngủ thì bà nhắn cháu.']);
      if (c.got || c.hold) L.push(['gop', 'Một người góp viện phí, xin giấu tên', S.loi[c.id] || 'Gửi An Tâm phần còn thiếu của đợt này.']);
    }
    b = `<h2>${c.ok ? L.length + ' người đang lo cùng hai bà cháu' : 'Chị Thu đang ở đây với bà'}</h2><div class="vong">${L.map((x) => tay2(...x)).join('')}</div>${c.ok ? '' : '<p class="s">Khi gói hỗ trợ được duyệt, cô bếp, bác tài và người trò chuyện sẽ hiện thêm ở đây.</p>'}`;
  }
  if (S.ptab === 'rieng')
    b = `<p><b>Bà quyết định ai được biết gì về An Tâm.</b></p><label class="sw"><span>Phòng Công tác xã hội dùng hồ sơ để xét hỗ trợ<br><small>Bắt buộc để nhận gói</small></span><input type="checkbox" checked disabled></label><label class="sw"><span>Kể hoàn cảnh ẩn danh cho nhà hảo tâm<br><small>Không có tên, ảnh hay số điện thoại</small></span><input type="checkbox" id="share" ${c.share ? 'checked' : ''}></label><p class="s" style="margin-top:14px">Tắt mục này thì ca biến mất ngay khỏi ứng dụng nhà hảo tâm. Phần cơm, xe và quỹ bệnh viện không bị ảnh hưởng.</p>`;
  return (
    H('Người bệnh', 'Điện thoại của bà ngoại cháu An Tâm. Bà không còn thấy đường, nên mỗi câu hỏi đều có nút đọc to và An Tâm bấm giúp bà.') +
    `<div class="duo"><div class="ph">${SB()}<header>${LK}<button class="goi" data-a="gap"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 3h3l1.500 4L7.500 8.500c1 2 2 3 4 4L13 10.500l4 1.500v3c0 1-1 2-2 2C8.500 16.500 3.500 11.500 3 5c0-1 1-2 2-2z"/></svg>Gặp chị Thu</button></header><div class="hanh">${mat(MAT[c.id])}<p>${chao()}, hai bà cháu<br><b>An Tâm đã đi qua ${dotCua(c)[0] - 1} trên ${dotCua(c)[1]} đợt</b><br>Đợt ${dotCua(c)[0]} vào viện ${dm(hen(c.h))}</p>${canh(c)}</div><div class="in" id="scr">${b}</div>${tabs(
      'ptab',
      [
        ['hoi', 'Hỏi thăm'],
        ['phieu', 'Phiếu'],
        ['ben', 'Bên bà'],
        ['rieng', 'Riêng tư'],
      ],
    )}</div><div><div class="note">Nguy cơ bỏ điều trị của An Tâm lúc này là <b>${risk(c)}/100</b>. Gia đình không nhìn thấy điểm này, chỉ nhân viên thấy.</div>${side((l) => /SmartBot|SmartVoice|nguy cơ/.test(l.m), 'Phía sau màn hình')}</div></div>`
  );
};
