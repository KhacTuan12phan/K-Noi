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
  tap: '<path d="M54 122V170H106V122L96 119V136H64V119Z" fill="#fffaf2"/>',
};
/* chân dung nhỏ cạnh tên */
const mat = (o, cls = 'mat') => {
  const [s, t] = DA[o.da ?? 1],
    [sau, truoc] = TOC[o.toc](o.mau || '#2b292d'),
    be = o.be ? 'translate(9 15) scale(.89)' : '';
  return `<svg class="${cls}" viewBox="0 0 160 160" aria-hidden="true"><rect width="160" height="160" fill="${o.nen || '#f9d3c8'}"/><g transform="${be}"><g transform="rotate(${o.nghieng ?? -5} 80 112)">${sau}</g><path d="M69 90H92V118C88 130 72 130 69 118Z" fill="${t}"/><path d="M8 172C10 138 40 128 67 116C72 130 88 130 94 116C121 128 150 138 152 172Z" fill="${o.ao || '#2f9e78'}"/>${toi('M94 116C121 128 150 138 152 172H104C112 150 108 130 94 116Z')}${CO[o.co || 'tron']}<g transform="rotate(${o.nghieng ?? -5} 80 112)"><path d="M56 64C56 44 66 34 80 34S105 44 105 64C105 86 95 106 81 106S56 86 56 64Z" fill="${s}"/><path d="M84 34C83 46 84 54 82 61C79 68 74 74 72 79C73 82 77 82 79 83C76 86 76 88 78 90C76 93 78 95 80 97C79 101 79 104 81 106C95 106 105 86 105 64C105 46 96 35 84 34Z" fill="${t}"/>${o.rau ? '<path d="M58 80C64 86 72 84 78 85C86 84 96 86 102 79C100 98 92 113 81 114C68 113 60 98 58 80Z" fill="#f3f1ec"/><path d="M79 85C87 84 96 86 102 79C100 98 92 113 81 114Z" fill="#1c1420" opacity=".14"/>' : ''}${truoc}${o.kinh ? '<g fill="none" stroke="#2b292d" stroke-width="2.200"><circle cx="68" cy="67" r="8.500"/><circle cx="90" cy="67" r="8.500"/><path d="M76.500 66Q79 64 81.500 66"/></g>' : ''}</g></g></svg>`;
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
/* hai người ngồi nhìn từ phía sau, một người tựa vào vai người kia; gốc tọa độ ở mặt ghế */
const HAI_NGUOI = `
<path d="M-104 4C-100 34-98 52-100 72H-72L-66 4ZM-52 4L-50 72H-24C-28 50-22 30-22 4Z" fill="#8c3f33"/><path d="M26 4L30 72H58L60 4ZM74 4L78 72H106L104 4Z" fill="#26373d"/>
<path d="M-102 70H-70V80H-106ZM-52 70H-22V80H-56Z" fill="#6b4132"/><path d="M28 70H60V80H24ZM76 70H108V80H72Z" fill="#1b2529"/>
<path d="M-2 4C-6-54-10-112 18-134C32-144 44-148 52-156H80C90-147 116-142 126-112C134-78 131-40 131 4Z" fill="#125a4c"/>
<path d="M80-156C90-147 116-142 126-112C134-78 131-40 131 4H92C104-50 104-116 80-156Z" fill="#0b4238"/>
<path d="M54-172H78V-150C72-142 60-142 54-150Z" fill="#b97f62"/>
<g transform="rotate(-9 66 -160)"><circle cx="69" cy="-244" r="18" fill="#3d2d24"/><path d="M69-262A18 18 0 0 1 69-226C78-236 78-252 69-262Z" fill="#241a15"/><path d="M58-250C64-257 74-257 79-249M58-241C64-248 73-248 78-240" fill="none" stroke="#6b5243" stroke-width="2" stroke-linecap="round"/><circle cx="38" cy="-190" r="6" fill="#c78e70"/><circle cx="96" cy="-190" r="6" fill="#b97f62"/><path d="M38-196C36-226 50-236 67-236S98-226 96-196C95-172 84-160 67-160S39-172 38-196Z" fill="#33261f"/><path d="M67-236C84-236 98-226 96-196C95-172 84-160 67-160C84-176 84-216 67-236Z" fill="#241a15"/><path d="M50-168C56-196 60-214 66-228M82-168C78-196 74-214 68-228M66-162V-226" fill="none" stroke="#5a4335" stroke-width="1.800" stroke-linecap="round"/></g>
<path d="M-122 4C-128-54-128-100-100-118C-86-127-76-128-66-136L-38-138C-28-130-10-126-4-110C2-76-2-36-3 4Z" fill="#ee9f8a"/>
<path d="M-38-138C-28-130-10-126-4-110C2-76-2-36-3 4H-34C-20-44-20-100-38-138Z" fill="#d97f69"/>
<g fill="#fde3d9">${[[-104, -84], [-84, -106], [-62, -116], [-92, -52], [-66, -30], [-108, -22], [-46, -60], [-24, -92], [-26, -26]].map(([x, y]) => `<path d="M${x} ${y - 5}q5 5 0 10q-5-5 0-10M${x - 5} ${y}q5-5 10 0q-5 5-10 0"/>`).join('')}</g>
<path d="M-66-150L-40-154L-36-134C-44-128-58-126-68-132Z" fill="#c78e70"/>
<g transform="rotate(17 -50 -146)"><path d="M-80-176C-82-206-68-216-51-216S-20-206-22-176C-23-156-34-146-51-146S-79-156-80-176Z" fill="#d8573c"/><path d="M-51-216C-34-216-20-206-22-176C-23-156-34-146-51-146C-32-162-34-200-51-216Z" fill="#b8432b"/><path d="M-78-186C-66-198-40-200-24-190M-74-200C-62-208-44-208-30-202" fill="none" stroke="#f7a891" stroke-width="2.200" stroke-linecap="round"/></g>
<path d="M-62-148C-84-138-90-108-84-80C-70-92-58-118-54-142Z" fill="#c94c32"/><path d="M-56-146C-66-124-64-96-54-72C-44-92-44-122-48-144Z" fill="#d8573c"/><ellipse cx="-55" cy="-148" rx="9" ry="7" fill="#b8432b"/>
<path d="M30-116C-6-94-50-80-106-84" fill="none" stroke="#0b4238" stroke-width="31" stroke-linecap="round"/><path d="M30-119C-6-97-50-84-104-88" fill="none" stroke="#17695a" stroke-width="27" stroke-linecap="round"/>
<path d="M-104-101C-116-103-127-98-131-91C-134-85-130-80-124-80C-128-75-122-70-116-72C-112-69-106-71-102-75Z" fill="#dfae8e"/><path d="M-130-88C-124-91-118-91-113-89M-124-79C-119-82-114-82-110-80" fill="none" stroke="#b97f62" stroke-width="1.800" stroke-linecap="round"/>`;
const GHE = `<path d="M-206-66H206V-48H-206ZM-206-34H206V-16H-206Z" fill="#a8764f"/><path d="M-206-54H206V-48H-206ZM-206-22H206V-16H-206Z" fill="#825637"/><path d="M-214 0H214V14H-214Z" fill="#8f6140"/><path d="M-180-74H-164V80H-180ZM164-74H180V80H164Z" fill="#5f4130"/>`;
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
  return `<svg class="tranh" viewBox="0 0 1440 640" preserveAspectRatio="xMaxYMax slice" role="img" aria-label="Nhìn từ phía sau, hai người ngồi trên ghế đá dưới cành đào. Một người đội khăn tựa đầu vào vai người bên cạnh. Trước mặt họ là đồi núi lúc bình minh và một chuyến xe đang tới.">
<defs><linearGradient id="troi" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fbd9cf"/><stop offset=".5" stop-color="#ffeadb"/><stop offset="1" stop-color="#fff6e6"/></linearGradient><radialGradient id="nang"><stop offset="0" stop-color="#fff3cf"/><stop offset="1" stop-color="#fff3cf" stop-opacity="0"/></radialGradient><filter id="giay" x="-10%" y="-10%" width="120%" height="130%"><feDropShadow dx="0" dy="-3" stdDeviation="5" flood-color="#0e4a40" flood-opacity=".16"/></filter></defs>
<rect width="1440" height="640" fill="url(#troi)"/><circle cx="1010" cy="330" r="330" fill="url(#nang)"/><circle cx="1010" cy="322" r="86" fill="#ffc9a6"/>
<path d="${doi(436, 84, 0.0061, 0.6)}" fill="#e6dfe3" filter="url(#giay)"/><path d="${doi(462, 70, 0.0049, 2.5)}" fill="#c6dcd6" filter="url(#giay)"/><path d="${doi(500, 58, 0.0066, 4)}" fill="#98c7b3" filter="url(#giay)"/>
<path d="M1460 455C1360 462 1300 474 1262 490C1216 510 1290 520 1350 534C1410 546 1440 556 1460 562V542C1420 530 1330 516 1290 505C1270 499 1330 480 1460 472Z" fill="#fbeedd"/>
<g transform="translate(1340 482) scale(.27)">${XE16}</g>
<path d="M-20 560C220 512 560 566 860 548S1290 530 1460 566V660H-20Z" fill="#5fa588" filter="url(#giay)"/><path d="M-20 606C300 572 700 612 1040 594S1360 590 1460 604V660H-20Z" fill="#3c8a6d" filter="url(#giay)"/>
<ellipse cx="1000" cy="616" rx="290" ry="9" fill="#0b332c" opacity=".22"/>
<g transform="translate(1000 520) scale(1.19)">${HAI_NGUOI}${GHE}<g transform="translate(164 0) scale(.92)">${CAP_LONG}</g></g>
${canhLon([[1470, 26], [1240, 170], [1010, 70], [716, 148]], 13, 2.2, [[0.13, -8, 58, 'hoa', 1.9, 10], [0.2, 24, -46, 'mam', 2, 20], [0.3, -16, 54, 'hoa', 2.2, -14], [0.4, 12, -50, 'hoa', 1.8, 30], [0.55, -14, 40, 'hoa', 2, 6], [0.62, 10, -38, 'nu', 1.7, 12], [0.74, -14, 38, 'hoa', 1.6, -20], [0.84, 4, -32, 'mam', 1.7, 10], [0.99, -14, 6, 'nu', 1.4, -60]])}
<g fill="#f2a08c">${[[826, 262, 20], [1168, 300, 80], [1262, 372, -30], [752, 392, 130], [1322, 262, 50], [884, 566, 95], [1196, 604, 70]].map(([x, y, r]) => `<use href="#pt" transform="translate(${x} ${y}) rotate(${r}) scale(.85)"/>`).join('')}</g></svg>`;
};
/* hình nhỏ đầu trang cho bếp và xe: chỉ vẽ đồ vật */
const HINH = {
  bep: `<svg class="hinh" viewBox="-150 -140 320 150" aria-hidden="true"><path d="M-150 0H170" stroke="var(--go)" stroke-width="5" stroke-linecap="round"/><path d="M-104-66H16V-14Q16-3 5-3H-93Q-104-3-104-14Z" fill="#17695a"/><path d="M-26-66H16V-14Q16-3 5-3H-38C-22-20-20-44-26-66Z" fill="#0e4a40"/><path d="M-112-76H24V-64H-112Z" fill="#2f9e78"/><path d="M-120-50H-104M16-50H32" stroke="#0e4a40" stroke-width="8" stroke-linecap="round"/><g fill="none" stroke="var(--p2)" stroke-width="5" stroke-linecap="round"><path d="M-74-90q9-10 0-20t0-20"/><path d="M-44-90q9-10 0-20t0-20"/><path d="M-14-90q9-10 0-20t0-20"/></g><g transform="translate(66 -3)">${CAP_LONG}</g><path d="M104-34H158C158-14 146-3 131-3S104-14 104-34Z" fill="#fff6e6"/><path d="M138-34H158C158-14 146-3 131-3C140-10 142-22 138-34Z" fill="#0e4a40" opacity=".16"/><path d="M104-34H158V-28H104Z" fill="#e8674a"/></svg>`,
  xe: `<svg class="hinh" viewBox="-190 -150 400 162" aria-hidden="true">${XE16}</svg>`,
};
