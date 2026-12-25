/* Màn hình của người bệnh: hỏi thăm, phiếu cơm và xe, quyền riêng tư. */

const Q = () => {
  const c = hanh();
  return [
    {
      t: `Chào chị Hạnh, em là trợ lý tự động của phòng Công tác xã hội. ${dm(hen(c.h))} chị vào ${c.dot}. Tiền viện phí đợt này chị lo được chưa?`,
      o: ['Lo đủ rồi', 'Còn thiếu một ít', 'Chưa biết xoay đâu'],
      f: (i) => (c.xoay = [0, 0.6, 0.9][i]),
    },
    {
      t: 'Từ Thanh Hóa ra viện lần này chị đi bằng gì?',
      o: ['Có người nhà đưa', 'Đi xe khách', 'Chưa có cách đi'],
      f: (i) => (c.di = [0.4, 1, 1.5][i]),
    },
    { t: 'Tuần qua lòng chị nặng tới mức nào? 0 là nhẹ nhõm, 10 là quá sức.', k: 1 },
    {
      t: 'Có lúc nào chị nghĩ tới dừng điều trị không?',
      o: ['Không', 'Có lúc', 'Đang định dừng'],
      f: (i) => (c.stop = [0, 0.5, 1][i]),
    },
  ];
};
const ask = {
  'Xe đón tôi lúc nào?': () => {
    const c = hanh(),
      v = ghepXe().xe.find((v) => v.p.some((p) => p.id === c.id));
    return c.ok && v
      ? `Xe ${v.t.toLowerCase().replace('xe ', '')} đón chị ở ${c.don} lúc ${pickup(c.km)}, ${dm(truoc(c.h)).toLowerCase()}. Tài xế sẽ gọi trước 30 phút.`
      : c.ok
        ? 'Chị đã được duyệt đi xe 0đ. Phòng đang xếp chuyến, có giờ là em nhắn chị ngay.'
        : 'Phòng đang xem hồ sơ của chị. Có xe em sẽ nhắn giờ đón.';
  },
  'Tôi ăn ở đâu?': () => {
    const c = hanh();
    return c.ok
      ? `Chị và người nhà có ${suat(c)} suất ở ${bepCho(c).t}. Chị mở mục Phiếu của tôi, đưa mã cho bếp là được.`
      : 'Khi gói được duyệt, phiếu cơm sẽ hiện ở mục Phiếu của tôi.';
  },
  'Thuốc này uống thế nào?': () =>
    'Câu này em không trả lời thay bác sĩ được. Em đã chuyển câu hỏi cho điều dưỡng khoa, họ sẽ gọi lại cho chị.',
  'Tôi muốn gặp người thật': () =>
    'Dạ, em đã báo chị Thu ở phòng Công tác xã hội. Chị Thu sẽ gọi cho chị trong giờ làm việc hôm nay.',
};
const END =
  'Cảm ơn chị đã nói thật với em. Chuyện này chị không phải lo một mình. Chị Thu ở phòng Công tác xã hội sẽ gọi chị trong hôm nay. Nếu chị sốt, khó thở hoặc chảy máu, hãy gọi 115 hoặc tới cơ sở y tế gần nhất ngay.';
const ans = (i) => {
  const q = Q()[S.q],
    c = hanh(),
    b = risk(c);
  S.chat.push({ w: 'bot', t: q.t }, { w: 'me', t: q.k ? String(i) : q.o[i] });
  if (q.k) c.dis = +i;
  else q.f(i);
  S.q++;
  log('SmartBot', `Câu ${S.q}/4 của ${c.id}`, `Ghi nhận “${q.k ? i + '/10' : q.o[i]}”`);
  log('Chấm nguy cơ', c.id, `${b} lên ${risk(c)}`.replace(/(\d+) lên \1$/, 'giữ $1'), 1);
  if (S.q === 4) S.chat.push({ w: 'bot', t: END });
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
  phieu: 'M2.5 5h15v3.2a1.8 1.8 0 0 0 0 3.6V15h-15v-3.2a1.8 1.8 0 0 0 0-3.6zM12 5v10',
  rieng: 'M5 9h10v7.5H5zM7 9V6.5a3 3 0 0 1 6 0V9',
  tien: 'M2.5 5h15v10h-15zM2.5 8.5h15M5.5 12h3',
  com: 'M2.5 9.5h15c0 4.5-3 7-5.5 7H8c-2.5 0-5.5-2.5-5.5-7zM7 6.5c0-1.5 1-1.5 1-3M11.5 6.5c0-1.5 1-1.5 1-3',
  xe: 'M2.5 5h11l4 4.5V14h-15zM2.5 9.5h15M8.5 5v4.5M5 14v2M15 14v2',
};
const tabs = (k, a) =>
  `<nav>${a.map(([v, t]) => `<button data-a="tab" data-k="${k}" data-v="${v}" aria-pressed="${S[k] === v}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="${TI[v]}"/></svg>${t}</button>`).join('')}</nav>`;
V['nguoi-benh'] = () => {
  const c = hanh(),
    q = Q()[S.q],
    v = ghepXe().xe.find((v) => v.p.some((p) => p.id === c.id));
  let b = '';
  if (S.ptab === 'hoi')
    b =
      S.chat.map((m) => `<div class="${m.w}">${m.h || ''}${E(m.t)}</div>`).join('') +
      (q
        ? `<div class="bot">${q.t}</div>${q.k ? `<input type="range" id="dis" min="0" max="10" value="6" aria-label="Mức nặng lòng"><button class="b p" style="width:100%" data-a="dis">Gửi mức <span id="disv">6</span></button>` : `<div class="opts">${q.o.map((o, i) => `<button class="b" data-a="ans" data-v="${i}">${o}</button>`).join('')}</div>`}`
        : `<div class="opts">${Object.keys(ask)
            .map((k) => `<button class="b" data-a="ask" data-v="${k}">${k}</button>`)
            .join('')}<button class="b" data-a="voice">Gửi tin thoại mẫu</button></div>`);
  if (S.ptab === 'phieu')
    b = c.ok
      ? `<div class="t"><h3>${ic('com')}Phiếu cơm</h3><div class="big">${suat(c)} suất, món ${c.diet}</div><p>${bepCho(c).t}. Bắt đầu chiều ${dm(truoc(c.h)).toLowerCase()}.</p><p class="ma">Mã phiếu<b>${c.id}-C</b></p></div>
  <div class="t"><h3>${ic('xe')}Vé xe 0đ</h3><div class="big">${v ? pickup(c.km) + ', ' + c.don : 'Đang xếp chuyến'}</div><p>${dm(truoc(c.h))}, ${c.pp} chỗ. Tới viện khoảng 17:00.</p><p class="ma">Mã vé<b>${c.id}-X</b></p></div>
  <div class="t tron"><h3>${ic('tien')}Viện phí</h3><div class="big">${left(c) ? 'Còn thiếu ' + fm(left(c)) : 'Đã đủ'}</div><p>${left(c) ? 'Phòng đang mời nhà hảo tâm góp tiếp. Chị cứ vào viện đúng hẹn.' : 'Đợt này chị không phải đóng thêm.'}</p></div>
  <div class="t tron"><h3>${ic('tam')}Người trò chuyện</h3><div class="big">${c.dis >= 7 ? 'Tham vấn viên sẽ gọi' : c.dis >= 4 ? 'Bạn đồng bệnh' : 'Hỏi thăm mỗi tuần'}</div><p>Chị có thể từ chối bất cứ lúc nào.</p></div>`
      : '<p><b>Chưa có phiếu.</b></p><p>Khi phòng Công tác xã hội duyệt gói hỗ trợ, phiếu cơm và vé xe sẽ hiện ở đây.</p><button class="b p" style="width:100%" data-a="tab" data-k="ptab" data-v="hoi">Trả lời hỏi thăm</button>';
  if (S.ptab === 'rieng')
    b = `<p><b>Chị quyết định ai được biết gì.</b></p><label class="sw"><span>Phòng Công tác xã hội dùng hồ sơ để xét hỗ trợ<br><small>Bắt buộc để nhận gói</small></span><input type="checkbox" checked disabled></label><label class="sw"><span>Kể hoàn cảnh ẩn danh cho nhà hảo tâm<br><small>Không có tên, ảnh hay số điện thoại</small></span><input type="checkbox" id="share" ${c.share ? 'checked' : ''}></label><p class="s" style="margin-top:14px">Tắt mục này thì ca biến mất ngay khỏi ứng dụng nhà hảo tâm. Phần cơm, xe và quỹ bệnh viện không bị ảnh hưởng.</p>`;
  return (
    H('Người bệnh', 'Chữ to, câu ngắn, trả lời bằng cách bấm hoặc nói. Đây là điện thoại của chị Hạnh.') +
    `<div class="duo"><div class="ph">${SB()}<header>${LK}<small>Phòng Công tác xã hội</small></header><div class="hanh"><p><b>Chị đã đi qua ${dotCua(c)[0] - 1} trên ${dotCua(c)[1]} đợt</b><br>Đợt ${dotCua(c)[0]} vào viện ${dm(hen(c.h))}</p>${canh(c)}</div><div class="in" id="scr">${b}</div>${tabs(
      'ptab',
      [
        ['hoi', 'Hỏi thăm'],
        ['phieu', 'Phiếu của tôi'],
        ['rieng', 'Riêng tư'],
      ],
    )}</div><div><div class="note">Nguy cơ của chị Hạnh lúc này là <b>${risk(c)}/100</b>. Người bệnh không nhìn thấy điểm này, chỉ nhân viên thấy.</div>${side((l) => /SmartBot|SmartVoice|nguy cơ/.test(l.m), 'Phía sau màn hình')}</div></div>`
  );
};
