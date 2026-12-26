/* Tranh cắt giấy bằng SVG: chân dung, cảnh đầu trang, bếp, xe. Không dùng ảnh người bệnh thật.
   Chân dung không vẽ mắt miệng: một nửa mặt sáng, nửa kia khuất, đường ranh là nét nghiêng của khuôn mặt. */

const DA = [
  ['#dfae8e', '#b97f62'],
  ['#e8bb9d', '#c78e70'],
  ['#cf9877', '#a46d51'],
  ['#efc8ac', '#d09a7c'],
];
const toi = (d) => `<path d="${d}" fill="#1c1420" opacity=".2"/>`;
const TOC = {
  ngan: (t) => ['', `<path d="M55 68C46 36 62 22 83 22C105 22 113 42 105 68C103 60 102 53 97 47C85 52 71 50 63 46C59 52 58 60 55 68Z" fill="${t}"/>${toi('M83 22C105 22 113 42 105 68C103 60 102 53 97 47C93 49 89 50 85 50C92 42 92 30 83 22Z')}`],
  bac: (t) => ['', `<path d="M55 72C47 44 58 26 80 25C103 25 113 44 105 72C102 64 102 56 100 48C92 38 70 37 62 46C58 54 58 64 55 72Z" fill="${t}"/>${toi('M80 25C103 25 113 44 105 72C102 64 102 56 100 48C96 43 91 40 86 39C90 34 87 28 80 25Z')}`],
  dai: (t) => [`<path d="M50 62C46 24 114 24 110 62C110 88 120 104 114 128C100 136 60 136 46 128C40 104 50 88 50 62Z" fill="${t}"/>`, `<path d="M55 78C48 42 64 23 84 24C106 25 113 48 106 78C102 62 95 50 83 42C77 54 64 60 55 78Z" fill="${t}"/>${toi('M84 24C106 25 113 48 106 78C102 62 95 50 83 42C88 36 89 30 84 24Z')}`],
  bui: (t) => [`<circle cx="104" cy="30" r="15" fill="${t}"/>${toi('M104 15A15 15 0 0 1 104 45C110 38 110 24 104 15Z')}`, `<path d="M55 70C47 36 64 23 82 23C104 23 113 44 105 70C101 58 94 49 82 43C76 52 62 56 55 70Z" fill="${t}"/>${toi('M82 23C104 23 113 44 105 70C101 58 94 49 82 43C89 38 88 30 82 23Z')}`],
  khan: (t) => [
    `<path d="M96 50C116 54 128 82 120 116C108 110 98 84 94 62Z" fill="${t}"/><path d="M100 52C108 66 110 96 104 124C94 112 90 82 92 60Z" fill="${t}"/>${toi('M100 52C108 66 110 96 104 124C94 112 90 82 92 60Z')}`,
    `<path d="M54 66C45 34 62 18 82 18C106 18 115 42 106 66C97 53 88 48 79 47C69 48 61 54 54 66Z" fill="${t}"/>${toi('M82 18C106 18 115 42 106 66C100 57 94 52 88 49C94 40 92 26 82 18Z')}<path d="M55 54C66 40 86 34 105 44M58 42C70 30 88 27 102 34" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2" stroke-linecap="round"/>`,
  ],
  mu: (t) => ['', `<path d="M53 60C44 26 64 14 81 14C104 14 116 34 107 60Z" fill="${t}"/>${toi('M81 14C104 14 116 34 107 60H88C96 44 94 26 81 14Z')}<path d="M50 52C64 44 96 44 110 52L108 66C96 58 64 58 52 66Z" fill="#fff"/><path d="M50 52C64 44 96 44 110 52L108 66C96 58 64 58 52 66Z" fill="${t}" opacity=".45"/>`],
  bep: () => ['', '<path d="M52 44C34 34 44 8 62 14C70 0 92 0 100 14C118 8 126 34 108 44Z" fill="#fffaf2"/><path d="M53 40H107V56C92 49 68 49 53 56Z" fill="#fffaf2"/><path d="M100 14C118 8 126 34 108 44H107V56C101 53 95 52 88 51C100 40 102 26 100 14ZM53 42H107V45H53Z" fill="#0e4a40" opacity=".13"/>'],
  luoi: (t) => [`<path d="M54 74C48 54 50 44 56 40H104C110 48 110 60 106 74Z" fill="#2b292d"/>`, `<path d="M52 52C48 26 64 17 82 17C104 17 114 32 109 52Z" fill="${t}"/>${toi('M82 17C104 17 114 32 109 52H90C98 40 94 25 82 17Z')}<path d="M108 48C88 44 62 46 40 58C52 62 82 56 109 57Z" fill="${t}"/>${toi('M108 48C88 44 62 46 40 58C52 62 82 56 109 57Z')}`],
};
const CO = {
  tron: '<path d="M64 119C70 133 90 133 96 119" fill="none" stroke="#fff" stroke-opacity=".6" stroke-width="3"/>',
  somi: '<path d="M66 116L56 128L74 142L80 130L86 142L104 128L94 116L80 130Z" fill="#fff" opacity=".85"/><path d="M80 132V170" stroke="#1c1420" stroke-opacity=".22" stroke-width="1.800"/>',
  baba: '<path d="M64 119C70 132 76 140 80 146C84 140 90 132 96 119" fill="none" stroke="#1c1420" stroke-opacity=".26" stroke-width="2.200"/><path d="M80 146V170" stroke="#1c1420" stroke-opacity=".26" stroke-width="2"/><circle cx="80" cy="154" r="2.200" fill="#fff"/>',
  khoac: '<path d="M64 118L80 150L96 118L90 116C86 124 74 124 70 116Z" fill="#fff"/><path d="M60 119L80 158L100 119" fill="none" stroke="#a5e0c4" stroke-width="3"/>',
  vest: '<path d="M62 118L80 178L98 118L90 122C86 128 74 128 70 122Z" fill="#fffaf2"/><path d="M58 120L80 186L102 120L112 126L84 206H78L48 126Z" fill="#1c1420" opacity=".22"/><path d="M80 196V350" stroke="#1c1420" stroke-opacity=".3" stroke-width="2"/>',
  tap: '<path d="M54 122V170H106V122L96 119V136H64V119Z" fill="#fffaf2"/>',
};
/* phần sau đầu, cổ, mặt; hệ tọa độ 160 x 160 */
const phanDau = (o) => {
  const [s, t] = DA[o.da ?? 1],
    [sau, truoc] = TOC[o.toc](o.mau || '#2b292d');
  return [
    `<g transform="rotate(${o.nghieng ?? -5} 80 112)">${sau}</g><path d="M69 90H92V118C88 130 72 130 69 118Z" fill="${t}"/>`,
    `<g transform="rotate(${o.nghieng ?? -5} 80 112)"><path d="M56 64C56 44 66 34 80 34S105 44 105 64C105 86 95 106 81 106S56 86 56 64Z" fill="${s}"/><path d="M84 34C83 46 84 54 82 61C79 68 74 74 72 79C73 82 77 82 79 83C76 86 76 88 78 90C76 93 78 95 80 97C79 101 79 104 81 106C95 106 105 86 105 64C105 46 96 35 84 34Z" fill="${t}"/>${o.rau ? '<path d="M58 80C64 86 72 84 78 85C86 84 96 86 102 79C100 98 92 113 81 114C68 113 60 98 58 80Z" fill="#f3f1ec"/><path d="M79 85C87 84 96 86 102 79C100 98 92 113 81 114Z" fill="#1c1420" opacity=".14"/>' : ''}${truoc}${o.kinh ? '<g fill="none" stroke="#2b292d" stroke-width="2.200"><circle cx="68" cy="67" r="8.500"/><circle cx="90" cy="67" r="8.500"/><path d="M76.500 66Q79 64 81.500 66"/></g>' : ''}</g>`,
  ];
};
/* chân dung nhỏ cạnh tên */
const mat = (o, cls = 'mat') => {
  const [sau, truoc] = phanDau(o);
  return `<svg class="${cls}" viewBox="0 0 160 160" aria-hidden="true"><rect width="160" height="160" fill="${o.nen || '#f9d3c8'}"/><g transform="${o.be ? 'translate(9 15) scale(.89)' : ''}">${sau}<path d="M8 172C10 138 40 128 67 116C72 130 88 130 94 116C121 128 150 138 152 172Z" fill="${o.ao || '#2f9e78'}"/>${toi('M94 116C121 128 150 138 152 172H104C112 150 108 130 94 116Z')}${CO[o.co || 'tron']}${truoc}</g></svg>`;
};
const MAT = {
  'KN-0142': { toc: 'khan', mau: '#d8573c', ao: '#ee9f8a', nen: '#fbdcd2', co: 'baba', nghieng: -7 },
  'KN-0139': { toc: 'bac', mau: '#aeb5b3', ao: '#4f7d96', nen: '#d5e7ed', kinh: 1, da: 2, co: 'somi', nghieng: 3 },
  'KN-0136': { toc: 'ngan', ao: '#2f7a66', nen: '#cfe8dc', da: 0, nghieng: -3 },
  'KN-0135': { toc: 'khan', mau: '#745a99', ao: '#b9a3d3', nen: '#e8def3', co: 'baba', nghieng: 5 },
  'KN-0131': { toc: 'bui', mau: '#46362f', ao: '#c4832f', nen: '#fae5b8', da: 2, co: 'baba', nghieng: -4 },
  'KN-0128': { toc: 'mu', mau: '#2f83a6', ao: '#efb93d', nen: '#d3ecf3', da: 3, be: 1, nghieng: 6 },
  'KN-0125': { toc: 'dai', ao: '#d97c66', nen: '#fbdcd2', da: 3, nghieng: 4 },
  'KN-0121': { toc: 'bac', mau: '#dcdcd7', ao: '#75614f', nen: '#e9e0d2', rau: 1, da: 0, co: 'somi', nghieng: -4 },
  'KN-0144': { toc: 'ngan', mau: '#3a302b', ao: '#4c688c', nen: '#dae3f0', da: 2, co: 'somi', nghieng: 4 },
  thu: { toc: 'bui', mau: '#33261f', ao: '#125a4c', nen: '#cfe8dc', co: 'khoac', nghieng: -6 },
  bep: { toc: 'bep', ao: '#dd8570', nen: '#fae5b8', da: 0, co: 'tap', nghieng: 4 },
  tai: { toc: 'luoi', mau: '#1f5f82', ao: '#3478a0', nen: '#d5e7ed', da: 2, co: 'somi', nghieng: -3 },
  ban: { toc: 'khan', mau: '#745a99', ao: '#cbb7e2', nen: '#e8def3', nghieng: 6 },
};
const XE16 = `<ellipse cx="6" cy="3" rx="196" ry="9" fill="#0e4a40" opacity=".14"/><path d="M-176-24V-118Q-176-140-154-140H70C98-140 116-128 130-104L144-80C168-76 184-66 186-44V-24Q186-14 176-14H-166Q-176-14-176-24Z" fill="#fbfdfc" stroke="#cfe3da" stroke-width="2"/><path d="M-176-62H187V-46H-176Z" fill="#e8674a"/><path d="M-160-124H-112V-80H-160ZM-102-124H-54V-80H-102ZM-44-124H4V-80H-44Z" fill="#9cc9d1"/><path d="M60-124H70C88-124 100-116 110-100L122-80H60Z" fill="#9cc9d1"/><path d="M14-126V-16M52-126V-16" stroke="#0e4a4022" stroke-width="2"/><circle cx="-112" cy="-12" r="26" fill="#26332f"/><circle cx="-112" cy="-12" r="11" fill="#c5d3cd"/><circle cx="124" cy="-12" r="26" fill="#26332f"/><circle cx="124" cy="-12" r="11" fill="#c5d3cd"/><path d="M176-60H187V-44H176Z" fill="#ffd98a"/><text x="6" y="-22" text-anchor="middle" font-size="18" font-weight="700" fill="#0e4a40">Chuyến xe 0 đồng</text>`;
/* người trong tranh lớn, vẽ nửa thân; x là tâm, y là đỉnh khung */
const canhTay = (d, c, da) => {
  const [x, y] = d.split(/[ L]/).slice(-2);
  return `<path d="M${d}" transform="translate(${x > 80 ? -4 : 4} 3)" fill="none" stroke="#1c1420" stroke-opacity=".17" stroke-width="29" stroke-linecap="round" stroke-linejoin="round"/><path d="M${d}" fill="none" stroke="${c}" stroke-width="29" stroke-linecap="round" stroke-linejoin="round"/>${da ? `<ellipse cx="${x}" cy="${y}" rx="13" ry="11" fill="${da}"/>` : ''}`;
};
const nguoi = (o, x, y, k) => {
  const [sau, truoc] = phanDau(o);
  return `<g transform="translate(${x - 80 * k} ${y}) scale(${k})">${sau}<path d="M67 116C44 126 18 132 14 166L8 350H152L146 166C142 132 117 126 94 116C88 130 72 130 67 116Z" fill="${o.ao}"/>${toi('M94 116C117 126 142 132 146 166L152 350H98C116 280 114 170 94 116Z')}${CO[o.co || 'tron'].replace('V170', 'V350')}${o.them || ''}${truoc}${(o.tay || []).map((d) => canhTay(d, o.dam, DA[o.da ?? 1][0])).join('')}${o.cam || ''}</g>`;
};
const PHONG = `<g transform="rotate(-7 70 244)"><path d="M34 222H106V268H34Z" fill="#fffaf2"/><path d="M34 222L70 248L106 222" fill="none" stroke="#e0c9ae" stroke-width="2.500"/><g transform="translate(64 250) rotate(-90) scale(.8)"><path d="M0 0Q7.700-.4 15.300 1A7.300 7.300 0 1 0 10.400-11.300Q5.900-5 0 0ZM0 0Q5.900 5 10.400 11.300A7.300 7.300 0 1 0 15.300-1Q7.700.4 0 0Z" fill="#e8674a" transform="translate(-12 6)"/></g></g>`;
const MAM = `<g fill="none" stroke="#e9a48f" stroke-width="4" stroke-linecap="round"><path d="M56 214q7-8 0-16t0-16"/><path d="M76 214q7-8 0-16t0-16"/></g><path d="M36 224H96C96 246 84 256 66 256S36 246 36 224Z" fill="#fffaf2"/><path d="M78 224H96C96 246 84 256 66 256C76 250 80 240 78 224Z" fill="#0e4a40" opacity=".14"/><path d="M36 224H96V231H36Z" fill="#e8674a"/><path d="M102 232H128V256H102Z" fill="#2f9e78"/><path d="M99 227H131V235H99Z" fill="#17695a"/><path d="M18 256H142L136 268H24Z" fill="#a8764f"/><path d="M18 256H142V260H18Z" fill="#c4956c"/>`;
const NHOM = () =>
  nguoi({ ...MAT.ban, dam: '#d6c5ea' }, 893, 246, 1.2) +
  nguoi({ ...MAT.tai, dam: '#3478a0', tay: ['28 164L20 260', '134 166L170 128L160 66'], cam: '<path d="M151 62L149 42M158 58L158 36M166 59L168 39M172 66L178 50M149 70L138 60" stroke="#cf9877" stroke-width="7.500" stroke-linecap="round"/>' }, 1210, 238, 1.2) +
  nguoi({ toc: 'ngan', mau: '#4b4643', da: 3, ao: '#2f4858', dam: '#2f4858', nghieng: 5, co: 'vest', tay: ['28 164L20 262', '134 164L142 238L102 252'], cam: PHONG }, 664, 256, 1.2) +
  nguoi({ ...MAT.bep, dam: '#dd8570', them: '<path d="M44 176H116V350H44Z" fill="#fffaf2"/><path d="M50 128L50 178M110 128L110 178" stroke="#fffaf2" stroke-width="9"/>', co: 'tron', tay: ['26 166L16 236L34 262', '134 166L144 236L126 262'], cam: MAM }, 786, 280, 1.2) +
  nguoi({ ...MAT.thu, dam: '#1a6e5d', cam: '' }, 1098, 276, 1.2) +
  nguoi({ ...MAT['KN-0142'], dam: '#f3ab97', nghieng: 6, them: `<g fill="#fde3d9">${[[40, 190], [66, 214], [96, 196], [48, 246], [78, 262], [112, 236]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.500"/>`).join('')}</g>` }, 990, 306, 1.2) +
  `<g transform="translate(894 306) scale(1.2)"><path d="M12 158C10 146 20 136 32 134C42 133 46 140 40 146L24 160C20 164 13 164 12 158Z" fill="#e8bb9d"/><path d="M22 141L15 152M30 138L21 152M38 138L28 152" stroke="#c78e70" stroke-width="2" stroke-linecap="round"/></g>
<g transform="translate(894 306) scale(1.2)">${canhTay('28 170L22 240L96 246', '#ee9f8a')}${canhTay('206 146L200 226L122 246', '#125a4c')}<path d="M92 236C104 228 122 230 130 238C134 246 128 258 116 260C102 262 90 256 90 246Z" fill="#dfae8e"/><path d="M98 234C108 226 124 230 128 238L108 246C102 246 96 242 98 234Z" fill="#efc8ac"/><path d="M104 242L112 256M112 241L120 254" stroke="#b97f62" stroke-width="2" stroke-linecap="round"/></g>`;
/* cặp lồng cơm */
const CAP_LONG = `<path d="M-20-66C-20-88 20-88 20-66" fill="none" stroke="#5f6f69" stroke-width="4"/><rect x="-22" y="-66" width="44" height="20" rx="5" fill="#f4f7f5"/><rect x="-24" y="-46" width="48" height="22" rx="4" fill="#e3ebe7"/><rect x="-24" y="-23" width="48" height="23" rx="4" fill="#f4f7f5"/><path d="M8-66H17Q22-66 22-61V-46H24V0H10Z" fill="#0e4a40" opacity=".13"/><path d="M-24-40H24M-24-17H24" stroke="#2f9e78" stroke-width="3"/>`;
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
    for (let x = -20; x <= 1460; x += 20) d += `L${x} ${(y - a * (0.5 + 0.5 * Math.sin(x * s + p) + 0.28 * Math.sin(x * s * 2.4 + p))).toFixed(1)}`;
    return d + 'L1460 640Z';
  };
  return `<svg class="tranh" viewBox="0 0 1440 640" preserveAspectRatio="xMaxYMax slice" role="img" aria-label="Chị Hạnh đội khăn đứng giữa, chị Thu ở phòng Công tác xã hội nắm tay chị. Quanh họ là mạnh thường quân cầm phong bì, cô bếp bưng cháo nóng, một người bạn đồng cảnh và bác tài bên chuyến xe 0 đồng.">
<defs><linearGradient id="troi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbd9cf"/><stop offset=".5" stop-color="#ffeadb"/><stop offset="1" stop-color="#fff6e6"/></linearGradient><radialGradient id="nang"><stop offset="0" stop-color="#fff3cf"/><stop offset="1" stop-color="#fff3cf" stop-opacity="0"/></radialGradient><filter id="giay" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="-3" stdDeviation="5" flood-color="#0e4a40" flood-opacity=".16"/></filter></defs>
<rect width="1440" height="640" fill="url(#troi)"/><circle cx="1010" cy="330" r="330" fill="url(#nang)"/><circle cx="1010" cy="322" r="86" fill="#ffc9a6"/>
<path d="${doi(436, 84, 0.0061, 0.6)}" fill="#e6dfe3" filter="url(#giay)"/><path d="${doi(462, 70, 0.0049, 2.5)}" fill="#c6dcd6" filter="url(#giay)"/><path d="${doi(500, 58, 0.0066, 4)}" fill="#98c7b3" filter="url(#giay)"/>
<path d="M1460 455C1360 462 1300 474 1262 490C1216 510 1290 520 1350 534C1410 546 1440 556 1460 562V542C1420 530 1330 516 1290 505C1270 499 1330 480 1460 472Z" fill="#fbeedd"/>
<path d="M-20 560C220 512 560 566 860 548S1290 530 1460 566V660H-20Z" fill="#5fa588" filter="url(#giay)"/>
<g transform="translate(1352 556) scale(.76)">${XE16}</g>
<g transform="translate(-6 -20)">${NHOM()}</g>
<path d="M-20 606C300 582 560 612 860 604S1300 596 1460 608V660H-20Z" fill="#3c8a6d" filter="url(#giay)"/>
${canhLon([[1470, 26], [1240, 170], [1010, 70], [716, 148]], 13, 2.2, [[0.13, -8, 58, 'hoa', 1.9, 10], [0.2, 24, -46, 'mam', 2, 20], [0.3, -16, 54, 'hoa', 2.2, -14], [0.4, 12, -50, 'hoa', 1.8, 30], [0.55, -14, 40, 'hoa', 2, 6], [0.62, 10, -38, 'nu', 1.7, 12], [0.74, -14, 38, 'hoa', 1.6, -20], [0.84, 4, -32, 'mam', 1.7, 10], [0.99, -14, 6, 'nu', 1.4, -60]])}
<g fill="#f2a08c">${[[600, 300, 20], [742, 236, 80], [1040, 262, -30], [566, 420, 130], [1390, 330, 50], [1330, 250, 95]].map(([x, y, r]) => `<use href="#pt" transform="translate(${x} ${y}) rotate(${r}) scale(.85)"/>`).join('')}</g></svg>`;
};
/* hình nhỏ đầu trang cho bếp và xe: chỉ vẽ đồ vật */
const HINH = {
  bep: `<svg class="hinh" viewBox="-262 -140 432 142" aria-hidden="true">${nguoi({ ...MAT.bep, dam: '#dd8570', them: '<path d="M44 176H116V350H44Z" fill="#fffaf2"/><path d="M50 128V178M110 128V178" stroke="#fffaf2" stroke-width="9"/>', tay: ['26 166L16 236L34 262', '134 166L144 236L126 262'], cam: MAM }, -192, -138, 0.5)}<path d="M-262 0H170" stroke="var(--go)" stroke-width="5" stroke-linecap="round"/><path d="M-104-66H16V-14Q16-3 5-3H-93Q-104-3-104-14Z" fill="#17695a"/><path d="M-26-66H16V-14Q16-3 5-3H-38C-22-20-20-44-26-66Z" fill="#0e4a40"/><path d="M-112-76H24V-64H-112Z" fill="#2f9e78"/><path d="M-120-50H-104M16-50H32" stroke="#0e4a40" stroke-width="8" stroke-linecap="round"/><g fill="none" stroke="var(--p2)" stroke-width="5" stroke-linecap="round"><path d="M-74-90q9-10 0-20t0-20"/><path d="M-44-90q9-10 0-20t0-20"/><path d="M-14-90q9-10 0-20t0-20"/></g><g transform="translate(66 -3)">${CAP_LONG}</g><path d="M104-34H158C158-14 146-3 131-3S104-14 104-34Z" fill="#fff6e6"/><path d="M138-34H158C158-14 146-3 131-3C140-10 142-22 138-34Z" fill="#0e4a40" opacity=".16"/><path d="M104-34H158V-28H104Z" fill="#e8674a"/></svg>`,
  xe: `<svg class="hinh" viewBox="-190 -172 530 176" aria-hidden="true">${XE16}${nguoi({ ...MAT.tai, dam: '#3478a0', tay: ['28 164L20 260', '134 164L140 260'] }, 262, -170, 0.6)}</svg>`,
};
