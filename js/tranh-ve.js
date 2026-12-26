/* Tranh minh họa vẽ tay bằng SVG: chân dung, nhóm người, xe, bếp. Không dùng ảnh người bệnh thật. */

const DA = ['#c98f74', '#d9a489', '#b97f66', '#e2b196'];
const dau = (o) => {
  const d = DA[o.da ?? 1],
    t = o.mau || '#2b2320';
  const sau = {
    dai: `<path d="M-17-4C-20-22 20-22 17-4C19 10 21 22 17 30H-17C-21 22-19 10-17-4Z" fill="${t}"/>`,
    khan: `<path d="M12-6C20-2 24 10 21 24C15 22 10 10 9 0ZM10-4C15 6 15 18 10 27C5 20 5 6 7-2Z" fill="${t}"/><path d="M10-4C15 6 15 18 10 27C8 24 9 8 7-2Z" fill="#0002"/>`,
    bui: `<circle cx="0" cy="-21" r="8.5" fill="${t}"/>`,
  };
  const truoc = {
    dai: `<path d="M-15.500 2C-18-20-2-19 1-18C14-18 18-8 15.500 2C13-4 10-9 4-11C-4-7-12-6-15.500 2Z" fill="${t}"/>`,
    ngan: `<path d="M-15.500 0C-19-16-8-20 1-19.500C13-19 18-11 15.500 0C14-4 13-7 10-9C3-7-6-8-11-9.500C-13-7-15-4-15.500 0Z" fill="${t}"/>`,
    bac: `<path d="M-15.500 3C-18-6-16-14-9-17C-3-20 7-19 11-16C16-13 17-5 15.500 3C14 0 13.500-4 12.500-7C6-12-5-12-12-8C-13.500-5-14 0-15.500 3Z" fill="${t}"/>`,
    khan: `<path d="M-15.800-1C-19-20 19-21 15.800-1C10-8 4-10 0-10S-10-8-15.800-1Z" fill="${t}"/><path d="M-14-7C-6-14 7-14 14.500-6.500" fill="none" stroke="#fff" stroke-opacity=".34" stroke-width="1.800"/>`,
    bui: `<path d="M-15.500 1C-18-18-3-18 0-18S18-18 15.500 1C13-6 6-9 0-12C-6-9-13-6-15.500 1Z" fill="${t}"/>`,
    bep: `<path d="M-14-8C-23-12-20-25-10-24C-7-31 7-31 10-24C20-25 23-12 14-8Z" fill="${t}"/><path d="M-15.500-9H15.500V-3.500C8-6-8-6-15.500-3.500Z" fill="${t}"/><path d="M-15-8.500C-6-10.500 6-10.500 15-8.500M-5-13V-20M5-13V-20" fill="none" stroke="#0e4a40" stroke-opacity=".16" stroke-width="1.300"/>`,
    mu: `<circle cx="0" cy="-21" r="4.500" fill="#fff"/><path d="M-15.500-5C-17-23 17-23 15.500-5Z" fill="${t}"/><rect x="-17" y="-8.500" width="34" height="7" rx="3.500" fill="#fff"/><rect x="-17" y="-8.500" width="34" height="7" rx="3.500" fill="${t}" opacity=".35"/>`,
  };
  return `${sau[o.toc] || ''}<circle cx="-15" cy="2" r="3.200" fill="${d}"/><circle cx="15" cy="2" r="3.200" fill="${d}"/><path d="M-15-2C-15-18 15-18 15-2C15 9 8 16.500 0 16.500S-15 9-15-2Z" fill="${d}"/><circle cx="-8.800" cy="6.500" r="3" fill="#e8674a" opacity=".26"/><circle cx="8.800" cy="6.500" r="3" fill="#e8674a" opacity=".26"/>${o.nham ? '<path d="M-8.500 1.500Q-6-1-3.500 1.500M3.500 1.500Q6-1 8.500 1.500" fill="none" stroke="#3d2822" stroke-width="1.600" stroke-linecap="round"/>' : '<circle cx="-5.800" cy="1" r="1.550" fill="#3d2822"/><circle cx="5.800" cy="1" r="1.550" fill="#3d2822"/>'}<path d="M-4.200 8.200Q0 11.400 4.200 8.200" fill="none" stroke="#8a4a3c" stroke-width="1.500" stroke-linecap="round"/>${truoc[o.toc] || ''}${o.kinh ? '<g fill="none" stroke="#3b4a45" stroke-width="1.200"><circle cx="-5.800" cy="1.200" r="4.200"/><circle cx="5.800" cy="1.200" r="4.200"/><path d="M-1.600 1h3.200"/></g>' : ''}${o.rau ? '<path d="M-8 9.500C-4 7 4 7 8 9.500C7 16 3 19.500 0 19.500S-7 16-8 9.500Z" fill="#eceae6"/><path d="M-3.500 11Q0 13 3.500 11" fill="none" stroke="#8a4a3c" stroke-width="1.300" stroke-linecap="round"/>' : ''}`;
};
/* chân dung nhỏ cạnh tên */
const mat = (o, cls = 'mat') =>
  `<svg class="${cls}" viewBox="0 0 80 80" aria-hidden="true"><rect width="80" height="80" fill="${o.nen || '#f9d3c8'}"/><path d="M6 84C8 63 24 57 40 57S72 63 74 84Z" fill="${o.ao || '#2f9e78'}"/><path d="M33 46H47V58C45 62 35 62 33 58Z" fill="${DA[o.da ?? 1]}"/><path d="M33 52C37 56 43 56 47 52V56C43 60 37 60 33 56Z" fill="#0002"/><g transform="translate(40 36) scale(1.180)">${dau(o)}</g></svg>`;
const MAT = {
  'KN-0142': { toc: 'khan', mau: '#dd5f44', ao: '#f3b2a1', nen: '#fbe0d8' },
  'KN-0139': { toc: 'bac', mau: '#a9b0ac', ao: '#5d8aa3', nen: '#dcebf0', kinh: 1, da: 2 },
  'KN-0136': { toc: 'ngan', ao: '#3f7f6c', nen: '#d8ede3', da: 0 },
  'KN-0135': { toc: 'khan', mau: '#7a629e', ao: '#d9c9ea', nen: '#ece4f4' },
  'KN-0131': { toc: 'bui', mau: '#4a3a34', ao: '#c98a3c', nen: '#fbeccb', da: 2 },
  'KN-0128': { toc: 'mu', mau: '#3f8fb0', ao: '#f2c14e', nen: '#dcf0f5', da: 3 },
  'KN-0125': { toc: 'dai', ao: '#e58f7b', nen: '#fbe0d8', da: 3 },
  'KN-0121': { toc: 'bac', mau: '#d4d6d2', ao: '#7c6a5c', nen: '#ece6dd', rau: 1, da: 0 },
  'KN-0144': { toc: 'ngan', mau: '#3a302b', ao: '#556f8f', nen: '#dfe7f1', da: 2 },
  thu: { toc: 'bui', mau: '#33261f', ao: '#17695a', nen: '#d8ede3' },
  bep: { toc: 'bep', mau: '#fdf8f2', ao: '#f1ede6', nen: '#fbe9c9', da: 0 },
  tai: { toc: 'ngan', mau: '#2a211e', ao: '#3478a0', nen: '#dcebf0', da: 2 },
  ban: { toc: 'khan', mau: '#7a629e', ao: '#e9dff3', nen: '#ece4f4', nham: 1 },
};
/* người đứng, cao khoảng 190 đơn vị, gốc tọa độ ở mặt đất */
const tay = (p, c, d) =>
  `<path d="M${p[0]} ${p[1]}Q${p[2]} ${p[3]} ${p[4]} ${p[5]}" fill="none" stroke="${c}" stroke-width="13" stroke-linecap="round"/><circle cx="${p[6] ?? p[4]}" cy="${p[7] ?? p[5]}" r="6" fill="${d}"/>`;
const dung = (o, x, y, s) => {
  const d = DA[o.da ?? 1];
  return `<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="1" rx="34" ry="4.500" fill="#0e4a40" opacity=".13"/>${o.sau || ''}<path d="M-17-82L-15-5H-2L0-66L2-5H15L17-82Z" fill="${o.quan || '#37474b'}"/><path d="M-19 1C-19-5-12-7-2-6V1ZM19 1C19-5 12-7 2-6V1Z" fill="#2a2422"/>${o.t1 ? tay(o.t1, o.dam || o.ao, d) : ''}<path d="M-22-76C-26-104-26-136-13-143C-5-146 5-146 13-143C26-136 26-104 22-76C14-73-14-73-22-76Z" fill="${o.ao}"/>${o.them || ''}<path d="M-6.500-154H6.500V-143C4-138.500-4-138.500-6.500-143Z" fill="${d}"/><path d="M-6.500-149C-3-146 3-146 6.500-149V-145C3-142-3-142-6.500-145Z" fill="#0002"/><g transform="translate(0 -167)">${dau(o)}</g>${o.t2 ? tay(o.t2, o.dam || o.ao, d) : ''}${o.truoc || ''}</g>`;
};
/* người ngồi nhìn nghiêng sang phải, tay đưa ra phía trước */
const ngoi = (o) => {
  const d = o.da,
    hoa = o.hoa
      ? `<g fill="${o.hoa}" opacity=".75">${[[-24, -74], [-7, -98], [-30, -34], [-5, -54], [16, -24], [44, -26], [72, -20], [-9, -12], [24, -100], [84, 22], [78, 46]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3"/>`).join('')}</g>`
      : '';
  return `<path d="M70 70L98 70C108 79 122 81 126 91L68 91Z" fill="${o.giay}"/><path d="M-36 6C-40-22-12-38 20-40L84-40C106-40 108-18 104 0L99 74H69L67 10H-30Z" fill="${o.quan}"/><path d="M-38 8C-48-34-46-78-28-112C-20-128-6-138 14-138C32-136 40-120 40-98C40-70 34-44 34-14C20 2-10 12-38 8Z" fill="${o.ao}"/><path d="M7-152L26-146C28-138 30-134 33-130C24-123 9-126 3-134Z" fill="${d}"/>${hoa}<path d="M16-196C36-198 47-184 46-168C50-162 52-158 47-156C48-146 42-140 30-142C20-142 10-150 8-162Z" fill="${d}"/><circle cx="33" cy="-156" r="5" fill="#e8674a" opacity=".24"/><path d="M34-168Q38.500-172 43-168" fill="none" stroke="#3d2822" stroke-width="2.200" stroke-linecap="round"/><path d="M37-151Q42-148 45.500-152" fill="none" stroke="#8a4a3c" stroke-width="2" stroke-linecap="round"/>${o.dau}<path d="M4-122C-9-116-10-96-2-82C8-64 28-58 48-60L112-66L110-82L52-80C38-80 28-90 24-104C20-118 14-128 4-122Z" fill="${o.tay}"/><path d="M108-82C118-86 128-82 128-75C128-67 118-63 110-66Z" fill="${d}"/>`;
};
const KHAN = (a, b) =>
  `<path d="M-12-176C-14-200 6-212 26-206C40-202 47-190 46-180C36-190 22-186 14-168C10-152 2-148-6-154C-10-160-12-168-12-176Z" fill="${a}"/><path d="M-6-156C-16-150-26-134-26-116C-18-120-8-132-2-148ZM-2-152C-6-140-8-128-4-112C4-122 6-138 4-150Z" fill="${b}"/><path d="M-10-180C6-180 26-190 44-186" fill="none" stroke="#fff" stroke-width="2.200" opacity=".4"/>`;
const TOC = (a) =>
  `<circle cx="-14" cy="-178" r="13" fill="${a}"/><path d="M-10-168C-14-198 4-212 26-207C41-203 47-192 45-181C38-190 24-190 17-176C16-164 10-154 2-154C-5-156-9-160-10-168Z" fill="${a}"/>`;
const HANH_NGOI = ngoi({ da: '#d9a489', ao: '#ee9b86', tay: '#f4ae9b', quan: '#a8493a', giay: '#8d5c4c', hoa: '#fbd9cf', dau: KHAN('#dd5f44', '#c44d35') });
const THU_NGOI = ngoi({ da: '#d3997d', ao: '#17695a', tay: '#218270', quan: '#2b3f47', giay: '#2a2422', dau: TOC('#33261f') + '<path d="M-2-134C10-124 22-122 34-128" fill="none" stroke="#8fd8b8" stroke-width="3"/><path d="M24-122V-96" stroke="#8fd8b8" stroke-width="2.500"/><rect x="15" y="-98" width="19" height="23" rx="2.500" fill="#fff"/><path d="M19-90h11M19-84h8" stroke="#8fb3a4" stroke-width="2"/>' });
const XE16 = `<ellipse cx="6" cy="3" rx="196" ry="9" fill="#0e4a40" opacity=".14"/><path d="M-176-24V-118Q-176-140-154-140H70C98-140 116-128 130-104L144-80C168-76 184-66 186-44V-24Q186-14 176-14H-166Q-176-14-176-24Z" fill="#fbfdfc" stroke="#cfe3da" stroke-width="2"/><path d="M-176-62H187V-46H-176Z" fill="#e8674a"/><path d="M-160-124H-112V-80H-160ZM-102-124H-54V-80H-102ZM-44-124H4V-80H-44Z" fill="#9cc9d1"/><path d="M60-124H70C88-124 100-116 110-100L122-80H60Z" fill="#9cc9d1"/><path d="M14-126V-16M52-126V-16" stroke="#0e4a4022" stroke-width="2"/><circle cx="-112" cy="-12" r="26" fill="#26332f"/><circle cx="-112" cy="-12" r="11" fill="#c5d3cd"/><circle cx="124" cy="-12" r="26" fill="#26332f"/><circle cx="124" cy="-12" r="11" fill="#c5d3cd"/><path d="M176-60H187V-44H176Z" fill="#ffd98a"/><text x="6" y="-22" text-anchor="middle" font-size="18" font-weight="700" fill="#0e4a40">Chuyến xe 0 đồng</text>`;
const KHAY = `<path d="M-30-98H30L26-91H-26Z" fill="#b98a5a"/><path d="M-20-112H8C8-103 2-98-6-98S-20-103-20-112Z" fill="#fff"/><path d="M-20-112H8V-109H-20Z" fill="#2f9e78"/><path d="M12-108H26V-98H12Z" fill="#f2c14e"/><g fill="none" stroke="#fff" stroke-width="2.600" stroke-linecap="round" opacity=".95"><path d="M-12-117q4-5 0-9t0-9"/><path d="M-2-117q4-5 0-9t0-9"/></g>`;
/* cành đào lớn: đường cong, sáu mấu */
const canhLon = (P, w0, w1, H) => {
  const f = (t, i) => (1 - t) ** 3 * P[0][i] + 3 * (1 - t) ** 2 * t * P[1][i] + 3 * (1 - t) * t * t * P[2][i] + t ** 3 * P[3][i],
    up = [],
    dn = [];
  for (let i = 0; i <= 44; i++) {
    const t = i / 44,
      w = w0 * (1 - t) + w1 + Math.sin(i * 1.7) * 0.5 * (1 - t);
    up.push(f(t, 0).toFixed(1) + ' ' + (f(t, 1) - w).toFixed(1));
    dn.unshift(f(t, 0).toFixed(1) + ' ' + (f(t, 1) + w).toFixed(1));
  }
  return `<path d="M${up.join('L')}L${dn.join('L')}Z" fill="#6a4b41"/>${H.map(([t, dx, dy, k, s, r], i) => {
    const x = f(t, 0),
      y = f(t, 1);
    return `<path d="M${x} ${y}Q${x + dx * 0.2} ${y + dy * 0.7} ${x + dx} ${y + dy}" fill="none" stroke="#6a4b41" stroke-width="${k === 'mam' ? 2.4 : 3.6}" stroke-linecap="round"/><g transform="translate(${x + dx} ${y + dy}) rotate(${r}) scale(${s})"><use class="no" style="--i:${i}" href="#${k}"/></g>`;
  }).join('')}`;
};
const TRANH = () => {
  const doi = (y, a, s, p) => {
    let d = 'M-20 640';
    for (let x = -20; x <= 1460; x += 40) d += `L${x} ${(y - a * (0.5 + 0.5 * Math.sin(x * s + p) + 0.28 * Math.sin(x * s * 2.4 + p))).toFixed(1)}`;
    return d + 'L1460 640Z';
  };
  return `<svg class="tranh" viewBox="0 0 1440 640" preserveAspectRatio="xMaxYMax slice" role="img" aria-label="Chị Hạnh ngồi trên ghế đá trước cổng viện, chị Thu ở phòng Công tác xã hội nắm tay chị. Quanh họ là cô bếp bưng bát cháo, một người bạn đồng bệnh, bác tài và nhà hảo tâm.">
<defs><linearGradient id="troi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdeae4"/><stop offset=".62" stop-color="#fff4ec"/><stop offset="1" stop-color="#fffaf4"/></linearGradient></defs>
<rect width="1440" height="640" fill="url(#troi)"/><circle cx="985" cy="352" r="132" fill="#ffdccf"/><circle cx="985" cy="352" r="96" fill="#ffcfbf"/>
<path d="${doi(498, 92, 0.0056, 2.4)}" fill="#d9ede3"/><path d="${doi(528, 56, 0.0083, 3.6)}" fill="#bfe0d0"/>
<g transform="translate(1284 0)"><path d="M-2 372H150V560H-2Z" fill="#f7fbf9"/><path d="M-10 362H158V374H-10Z" fill="#8cc4ab"/>${[0, 1, 2, 3].map((j) => [0, 1, 2, 3].map((i) => (j > 2 && (i === 1 || i === 2) ? '' : `<rect x="${12 + i * 34}" y="${392 + j * 34}" width="20" height="20" rx="2" fill="#a9d6c0"/>`)).join('')).join('')}<path d="M67 336h14v10h10v14H81v0H67v0H57v-14h10z" fill="#e8674a"/></g>
<path d="M-20 560C300 532 760 548 1460 540V660H-20Z" fill="#9dcdb4"/><path d="M-20 596C360 574 900 590 1460 578V660H-20Z" fill="#86bfa3"/>
<g transform="translate(1356 588) scale(.94)">${XE16}</g>
<rect x="852" y="468" width="296" height="13" rx="4" fill="#b88a68"/><rect x="852" y="488" width="296" height="13" rx="4" fill="#b88a68"/>
${dung({ toc: 'khan', mau: '#7a629e', ao: '#e6daf1', dam: '#d6c6e6', quan: '#5a4a72', nham: 1, t1: [-16, -132, -36, -116, -49, -96], t2: [17, -132, 27, -108, 20, -84] }, 1000, 582, 1.62)}
<path d="M840 526H1160V540H840Z" fill="#a27453"/><path d="M864 540H878V606H864ZM1122 540H1136V606H1122Z" fill="#7c563d"/><ellipse cx="1000" cy="609" rx="190" ry="8" fill="#0e4a40" opacity=".13"/>
<g transform="translate(900 530) scale(.8)">${HANH_NGOI}</g><g transform="translate(1101 530) scale(-.8 .8)">${THU_NGOI}</g>
${dung({ toc: 'bep', mau: '#fdf8f2', ao: '#e58f7b', quan: '#4d5a58', da: 0, them: '<path d="M-15-128H15V-60C6-56-6-56-15-60Z" fill="#fff"/><path d="M-13-143L-11-126M13-143L11-126" stroke="#fff" stroke-width="4"/>', t1: [-18, -132, -34, -108, -24, -95], t2: [18, -132, 34, -108, 24, -95], truoc: KHAY }, 760, 604, 1.64)}
${dung({ toc: 'ngan', ao: '#f2c14e', dam: '#e3b03b', quan: '#46607c', da: 3, t1: [-17, -132, -30, -106, -20, -84], t2: [17, -132, 34, -116, 26, -102], truoc: '<path d="M14-116H38V-98H14Z" fill="#fff"/><path d="M14-116L26-106L38-116" fill="none" stroke="#e8674a" stroke-width="2"/>' }, 652, 600, 1.6)}
${dung({ toc: 'ngan', mau: '#2a211e', ao: '#3478a0', dam: '#2d6a8e', quan: '#3a3f46', da: 2, t1: [-17, -132, -40, -140, -42, -168], t2: [17, -132, 32, -106, 20, -88] }, 1218, 606, 1.64)}
${canhLon([[1470, 26], [1240, 170], [1010, 70], [716, 168]], 13, 2.2, [[0.13, -8, 58, 'hoa', 1.9, 10], [0.2, 24, -46, 'mam', 2, 20], [0.3, -16, 54, 'hoa', 2.2, -14], [0.4, 12, -50, 'hoa', 1.8, 30], [0.53, -14, 48, 'hoa', 2, 6], [0.62, 10, -38, 'nu', 1.7, 12], [0.74, -14, 38, 'hoa', 1.6, -20], [0.84, 4, -32, 'mam', 1.7, 10], [0.99, -14, 6, 'nu', 1.4, -60]])}</svg>`;
};
/* hình nhỏ đầu trang cho bếp và xe */
const HINH = {
  bep: `<svg class="hinh" viewBox="-110 -190 330 200" aria-hidden="true">${dung({ toc: 'bep', mau: '#fdf8f2', ao: '#e58f7b', quan: '#4d5a58', da: 0, them: '<path d="M-15-128H15V-60C6-56-6-56-15-60Z" fill="#fff"/>', t1: [-18, -132, -34, -108, -24, -95], t2: [18, -132, 34, -108, 24, -95], truoc: KHAY }, -30, 0, 0.98)}${dung({ toc: 'bui', mau: '#6b5a50', ao: '#7fc4ab', dam: '#6bb399', quan: '#3f4e52', da: 2, t1: [-17, -132, -32, -112, -20, -96], t2: [17, -132, 32, -112, 20, -96], truoc: '<path d="M-26-108H26V-92H-26ZM-22-122H22V-108H-22Z" fill="#fff"/><path d="M-26-100H26M-22-115H22" stroke="#d9cdbb" stroke-width="2"/>' }, 64, 0, 0.98)}<g transform="translate(160 0)"><path d="M-34-58H42V-8Q42 0 34 0H-26Q-34 0-34-8Z" fill="#9fb8ae"/><path d="M-40-64H48V-54H-40Z" fill="#c5d6ce"/><path d="M-6-72H14V-64H-6Z" fill="#7d958b"/></g></svg>`,
  xe: `<svg class="hinh" viewBox="-190 -190 470 200" aria-hidden="true">${XE16}${dung({ toc: 'ngan', mau: '#2a211e', ao: '#3478a0', dam: '#2d6a8e', quan: '#3a3f46', da: 2, t1: [-17, -132, -40, -140, -42, -168], t2: [17, -132, 32, -106, 20, -88] }, 238, 0, 0.98)}</svg>`,
};
