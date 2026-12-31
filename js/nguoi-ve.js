/* Năm vai vẽ tay bằng SVG: bà ngoại và An Tâm, chị Thu, người góp, cô bếp, bác tài. Nhân vật hư cấu. */

const NGUOI = (() => {
  const da = '#f2c6a3',
    daDam = '#e2a985',
    toc = '#2b2523';
  const mat2 = (x, y, k = 8) => `<circle cx="${x - k}" cy="${y}" r="1.900" fill="${toc}"/><circle cx="${x + k}" cy="${y}" r="1.900" fill="${toc}"/>`,
    cuoi = (x, y, r = 5) => `<path d="M${x - r} ${y}q${r} ${r * 0.9} ${r * 2} 0" fill="none" stroke="#a4503a" stroke-width="1.800" stroke-linecap="round"/>`,
    ma = (x, y, k = 13) => `<circle cx="${x - k}" cy="${y}" r="4" fill="#e8674a" opacity=".28"/><circle cx="${x + k}" cy="${y}" r="4" fill="#e8674a" opacity=".28"/>`,
    dau = (x, y, rx = 20, ry = 23, m = da) => `<ellipse cx="${x - rx}" cy="${y + 2}" rx="3.500" ry="5" fill="${daDam}"/><ellipse cx="${x + rx}" cy="${y + 2}" rx="3.500" ry="5" fill="${daDam}"/><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${m}"/>`,
    co = (x, y) => `<path d="M${x - 9} ${y}h18v14q-9 9-18 0z" fill="${daDam}"/>`,
    vai = (x, y, w, h, m) => `<path d="M${x - w} ${y + h}C${x - w} ${y + h * 0.3} ${x - w * 0.62} ${y} ${x} ${y}S${x + w} ${y + h * 0.3} ${x + w} ${y + h}Z" fill="${m}"/>`;
  const khung = (w, h, b) => `<svg class="nguoi-ve" viewBox="0 0 ${w} ${h}" aria-hidden="true">${b}</svg>`;
  return {
    /* bà nhắm mắt vì không còn thấy đường, quàng khăn rằn; An Tâm đội mũ len, cầm nhành đào */
    benh: khung(
      210,
      140,
      `<defs><pattern id="ran" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#fff"/><rect width="4" height="4" fill="#3a3331"/><rect x="4" y="4" width="4" height="4" fill="#3a3331"/><rect x="4" width="4" height="4" fill="#9b918d"/><rect y="4" width="4" height="4" fill="#9b918d"/></pattern></defs>
      <circle cx="78" cy="14" r="11" fill="#bdb5b0"/><path d="M52 48C50 22 62 14 78 14s28 8 26 34c-4-14-12-20-26-20s-22 6-26 20z" fill="#cfc7c2"/>
      ${co(78, 66)}${vai(78, 84, 52, 56, '#8b5f77')}${dau(78, 47, 21, 24)}
      <path d="M57 42C58 24 68 20 78 20s20 4 21 22c-6-9-12-12-21-12s-15 3-21 12z" fill="#cfc7c2"/>
      <path d="M66 49q4 3.500 8 0M82 49q4 3.500 8 0" fill="none" stroke="${toc}" stroke-width="1.800" stroke-linecap="round"/><path d="M61 55l-3 2M95 55l3 2" stroke="${daDam}" stroke-width="1.500" stroke-linecap="round"/>${cuoi(78, 59)}${ma(78, 56, 13)}
      <path d="M50 92C58 78 98 78 106 92C104 102 92 104 78 104S52 102 50 92Z" fill="url(#ran)"/><path d="M60 98l14 4-4 34H56z" fill="url(#ran)"/>
      ${vai(146, 104, 40, 36, '#eeb548')}<path d="M138 92h16v14q-8 7-16 0z" fill="${daDam}"/>${dau(146, 76, 18, 20)}
      ${mat2(146, 79, 7)}${cuoi(146, 86, 4.5)}${ma(146, 85, 11)}
      <path d="M126 72C124 50 134 43 146 43s22 7 20 29c-6-4-13-5-20-5s-14 1-20 5z" fill="#e8674a"/><path d="M125 74c0-6 9-9 21-9s21 3 21 9c0 4-3 4-5 3-5-2-10-3-16-3s-11 1-16 3c-2 1-5 1-5-3z" fill="#f2a08c"/><path d="M137 47v15M146 45v17M155 47v15" stroke="#c94f34" stroke-width="1.800" stroke-linecap="round" opacity=".6"/><circle cx="146" cy="41" r="6" fill="#fff0ea"/>
      <path d="M176 134C180 118 184 106 182 88" fill="none" stroke="#6a4b41" stroke-width="3" stroke-linecap="round"/><path d="M181 110q8-4 11-11" fill="none" stroke="#6a4b41" stroke-width="2.200" stroke-linecap="round"/><g transform="translate(182 82) scale(.86)" style="--p1:#fff;--p2:#fff0ea"><use href="#hoa"/></g><g transform="translate(195 97) scale(.55)" style="--p1:#fff;--p2:#fff0ea"><use href="#nu"/></g><ellipse cx="175" cy="130" rx="8" ry="7" fill="${da}"/>`,
    ),
    /* chị Thu nghe điện thoại, đeo thẻ có hình trái tim */
    phong: khung(
      160,
      140,
      `<path d="M104 60c16 4 20 22 14 42-6-2-14-8-16-18z" fill="${toc}"/><path d="M52 56C48 24 62 12 80 12s32 12 28 44l-4 14H56z" fill="${toc}"/>
      ${co(80, 68)}${vai(80, 86, 56, 54, '#a5e0c4')}<path d="M66 87l14 20 14-20-5-3q-9 8-18 0z" fill="#fff"/>${dau(80, 48, 21, 24)}
      <path d="M58 46C58 24 70 18 82 18c14 0 22 10 20 28-4-10-10-15-20-17-6 8-14 13-24 17z" fill="${toc}"/>
      ${mat2(80, 51)}${cuoi(80, 60, 5.5)}${ma(80, 58)}
      <path d="M68 92l10 30M92 92l-10 30" stroke="#e8674a" stroke-width="2.600"/><rect x="69" y="116" width="22" height="24" rx="3" fill="#fff"/><path d="M80 133c-5-3-7-5.500-7-8 0-3.500 5-4.500 7-1.300 2-3.200 7-2.200 7 1.300 0 2.500-2 5-7 8z" fill="#e8674a"/>
      <path d="M34 140C32 116 40 92 52 74l12 8c-8 16-10 36-8 58z" fill="#8fd3b2"/><ellipse cx="57" cy="70" rx="9" ry="10" fill="${da}"/><rect x="50" y="44" width="10" height="30" rx="4" fill="#0b2f26" transform="rotate(-8 55 59)"/>`,
    ),
    /* người góp giơ tờ biên lai */
    tam: khung(
      140,
      130,
      `${co(62, 62)}${vai(62, 79, 50, 51, '#0e4a40')}<path d="M50 80l12 16 12-16-4-3q-8 7-16 0z" fill="#fff"/>${dau(62, 44, 20, 23)}
      <path d="M41 42C38 18 50 11 64 11c14 0 22 9 19 31-3-8-6-12-10-15-10 4-22 3-28 3-2 3-3 7-4 12z" fill="${toc}"/>
      ${mat2(62, 47)}<g fill="none" stroke="#5b3a1a" stroke-width="1.800"><circle cx="54" cy="47" r="6.500"/><circle cx="70" cy="47" r="6.500"/><path d="M60.500 46q1.500-1 3 0"/></g>${cuoi(62, 57)}${ma(62, 55)}
      <g transform="rotate(8 108 82)"><path d="M90 52h34v54l-5.700-4-5.600 4-5.700-4-5.700 4-5.600-4-5.700 4z" fill="#fff"/><path d="M97 78h20M97 85h20M97 92h12" stroke="#d9cdbb" stroke-width="2.600" stroke-linecap="round"/><path d="M107 72c-5-3-7-5.500-7-8 0-3.500 5-4.500 7-1.300 2-3.200 7-2.200 7 1.300 0 2.500-2 5-7 8z" fill="#e8674a"/></g>
      <path d="M84 130c0-12 4-20 10-26l12 6c-4 6-6 12-6 20z" fill="#0b3d34"/><ellipse cx="101" cy="105" rx="9" ry="8" fill="${da}"/>`,
    ),
    /* cô bếp đội mũ vải, cầm vá, nồi đang bốc hơi */
    bep: khung(
      140,
      130,
      `${co(56, 64)}${vai(56, 80, 48, 50, '#fff')}<path d="M40 88q16 10 32 0v42H40z" fill="#e8674a"/><path d="M42 90L50 78M70 90l-8-12" stroke="#e8674a" stroke-width="4"/>${dau(56, 47, 20, 23)}
      <path d="M36 40C28 34 28 18 40 16c4-10 28-10 32 0 12 2 12 18 4 24-6-3-13-4-20-4s-14 1-20 4z" fill="#fff"/><path d="M36 41c0-5 9-8 20-8s20 3 20 8c-6-2-13-3-20-3s-14 1-20 3z" fill="#cfe8dc"/>
      ${mat2(56, 50)}${cuoi(56, 59, 6)}${ma(56, 58)}
      <path d="M84 98h48v24q0 8-8 8H92q-8 0-8-8z" fill="#0e4a40"/><rect x="80" y="92" width="56" height="8" rx="4" fill="#17785c"/><path d="M96 84q-5-7 0-13t0-13M109 84q-5-7 0-13t0-13M122 84q-5-7 0-13t0-13" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".85"/>
      <path d="M76 130c0-12 2-18 6-24l10 6c-3 5-4 10-4 18z" fill="#eef4f0"/><ellipse cx="86" cy="106" rx="8" ry="7" fill="${da}"/>`,
    ),
    /* bác tài đội mũ lưỡi trai nhìn thẳng, huy hiệu trái tim, hai tay trên vô lăng */
    xe: khung(
      140,
      130,
      `${co(70, 60)}${vai(70, 77, 52, 53, '#2c6f86')}<path d="M57 78l13 13 13-13-5-3q-8 7-16 0z" fill="#e9f5f8"/>${dau(70, 43, 20, 23, '#e9b993')}
      <path d="M50.500 34c-1.500 5-1 9 0 13 2-2 3-6 3-10zM89.500 34c1.500 5 1 9 0 13-2-2-3-6-3-10z" fill="#4a4340"/><path d="M49 35C47 16 56 7 70 7s23 9 21 28c-6-3-13-4.500-21-4.500S55 32 49 35z" fill="#0e4a40"/><path d="M70 7v24M58 10c-3 6-4 13-3.500 21M82 10c3 6 4 13 3.500 21" fill="none" stroke="#0a3a32" stroke-width="1.200"/><circle cx="70" cy="7" r="2.200" fill="#0a3a32"/><circle cx="70" cy="20" r="6" fill="#fff"/><path d="M70 24c-3-1.900-4.300-3.500-4.300-5 0-2.200 3.100-2.800 4.300-.8 1.200-2 4.300-1.400 4.300.8 0 1.500-1.300 3.100-4.300 5z" fill="#e8674a"/>
      <path d="M52 39.500c5-3.500 11-5 18-5s13 1.500 18 5l-1 3c-5-3-11-4.200-17-4.200s-12 1.200-17 4.200z" fill="#c98f6b" opacity=".45"/><path d="M45.500 38C49 31.500 59 28 70 28s21 3.500 24.500 10c.8 1.700-.8 3.200-2.600 2.600C85 37.800 78 36.500 70 36.500s-15 1.300-21.900 4.100c-1.800.6-3.400-.9-2.600-2.600z" fill="#0b3329"/>
      ${mat2(70, 48)}<path d="M58.500 42.800q3.500-1.600 7 0M74.500 42.800q3.500-1.600 7 0" fill="none" stroke="#4a4340" stroke-width="1.800" stroke-linecap="round"/>${ma(70, 54.500, 12.500)}<path d="M70 54.500c-3-2.200-7-1.500-9.500 2.500 3.500 1.400 7 1.200 9.500-.3 2.500 1.500 6 1.700 9.500.3-2.500-4-6.500-4.700-9.500-2.500z" fill="#5d534f"/>${cuoi(70, 60.500, 4)}
      <circle cx="70" cy="128" r="30" fill="none" stroke="#1d2b2a" stroke-width="7"/><path d="M44 126h52" stroke="#1d2b2a" stroke-width="6"/><circle cx="70" cy="126" r="8" fill="#e8674a"/>
      <ellipse cx="45" cy="111" rx="9" ry="8" fill="#e9b993"/><ellipse cx="95" cy="111" rx="9" ry="8" fill="#e9b993"/>`,
    ),
  };
})();
