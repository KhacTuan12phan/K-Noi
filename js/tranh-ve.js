/* Ô chữ cái đầu tên thay cho chân dung, và hai ảnh nhỏ đầu trang. */

const mat = (o, cls = 'mat') =>
  `<svg class="${cls}" viewBox="0 0 160 160" aria-hidden="true"><rect width="160" height="160" fill="${o.nen}"/><text x="80" y="106" text-anchor="middle" font-size="74" font-weight="600" fill="${o.muc}">${o.chu}</text></svg>`;
const [HONG, XANH, VANG, TIM, TROI] = [
  ['#fbd3c7', '#9c321b'],
  ['#cfe8dc', '#0e4a40'],
  ['#fbe3ad', '#6d4a08'],
  ['#e6dbf2', '#4f3a73'],
  ['#d3e8ef', '#1d5068'],
].map(([nen, muc]) => ({ nen, muc }));
const MAT = {
  'KN-0142': { chu: 'H', ...HONG },
  'KN-0139': { chu: 'T', ...TROI },
  'KN-0136': { chu: 'D', ...XANH },
  'KN-0135': { chu: 'T', ...TIM },
  'KN-0131': { chu: 'M', ...VANG },
  'KN-0128': { chu: 'A', ...TROI },
  'KN-0125': { chu: 'L', ...HONG },
  'KN-0121': { chu: 'S', ...VANG },
  'KN-0144': { chu: 'L', ...XANH },
  thu: { chu: 'T', ...XANH },
  bep: { chu: 'B', ...VANG },
  tai: { chu: 'X', ...TROI },
  gop: { chu: 'G', ...VANG },
  ban: { chu: 'M', ...TIM },
};
const HINH = {
  bep: '<img class="hinh" src="img/bep.jpg" alt="" width="210" height="132">',
  xe: '<img class="hinh" src="img/xe.jpg" alt="" width="210" height="132">',
};
