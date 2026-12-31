// Everything drawn in the garden.

const TREES = [
  { days: 3,   en: 'Birch',        de: 'Birke',       shape: 'tall',    leaf: '#A8D05B', lit: '#C6E485', trunk: '#F4F1EA' },
  { days: 7,   en: 'Cherry tree',  de: 'Kirschbaum',  shape: 'cloud',   leaf: '#FF9DBF', lit: '#FFC3D8', trunk: '#7A4B32' },
  { days: 14,  en: 'Maple',        de: 'Ahorn',       shape: 'round',   leaf: '#F2682C', lit: '#FF9152', trunk: '#7A4B32' },
  { days: 30,  en: 'Oak',          de: 'Eiche',       shape: 'cloud',   leaf: '#23774A', lit: '#3A9760', trunk: '#6B4029' },
  { days: 50,  en: 'Linden',       de: 'Linde',       shape: 'heart',   leaf: '#4BA83F', lit: '#74C867', trunk: '#7A4B32' },
  { days: 75,  en: 'Willow',       de: 'Trauerweide', shape: 'willow',  leaf: '#7DBB6A', lit: '#A4D792', trunk: '#7A4B32' },
  { days: 100, en: 'Magnolia',     de: 'Magnolie',    shape: 'cloud',   leaf: '#F3D9F1', lit: '#FFFFFF', trunk: '#7A4B32' },
  { days: 150, en: 'Apple tree',   de: 'Apfelbaum',   shape: 'fruit',   leaf: '#2F8A56', lit: '#4BA872', trunk: '#7A4B32' },
  { days: 200, en: 'Spruce',       de: 'Fichte',      shape: 'pine',    leaf: '#1E6B5C', lit: '#3A9786', trunk: '#7A4B32' },
  { days: 250, en: 'Ginkgo',       de: 'Ginkgo',      shape: 'heart',   leaf: '#FFC52E', lit: '#FFE07A', trunk: '#7A4B32' },
  { days: 365, en: 'World tree',   de: 'Weltenbaum',  shape: 'world',   leaf: '#3D5BF0', lit: '#8FA2FF', trunk: '#5B3A7A' }
];

// Each tree stands on 0,0 and is about 110 high.
function treeArt(t) {
  const trunk = (w, h) => `<rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" rx="4" fill="${t.trunk}"/>`;
  const c = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f || t.leaf}"/>`;
  switch (t.shape) {
    case 'tall': return trunk(8, 50) + `<path d="M-4 -14h5M-1 -26h5M-4 -36h5" stroke="#4A4660" stroke-width="2"/><ellipse cy="-72" rx="25" ry="40" fill="${t.leaf}"/><ellipse cx="-8" cy="-86" rx="8" ry="15" fill="${t.lit}"/>`;
    case 'round': return trunk(10, 44) + c(0, -72, 38) + c(-13, -84, 13, t.lit) + c(15, -64, 7, t.lit);
    case 'cloud': return trunk(11, 48) + c(-23, -56, 23) + c(23, -56, 23) + c(0, -76, 33) + c(-11, -86, 12, t.lit) + c(24, -60, 8, t.lit) + c(-26, -58, 7, t.lit);
    case 'heart': return trunk(9, 40) + `<path d="M0 -112C26 -98 42 -76 36 -52C30 -34 10 -30 0 -36C-10 -30 -30 -34 -36 -52C-42 -76 -26 -98 0 -112Z" fill="${t.leaf}"/><path d="M-6 -98C-22 -86 -28 -72 -26 -58C-18 -66 -8 -80 -6 -98Z" fill="${t.lit}"/>`;
    case 'willow': return trunk(10, 60) + `<path d="M0 -106C34 -106 48 -78 44 -16C36 -10 34 -22 32 -34C30 -16 24 -12 20 -30C16 -44 10 -40 6 -40H-6C-10 -40 -16 -44 -20 -30C-24 -12 -30 -16 -32 -34C-34 -22 -36 -10 -44 -16C-48 -78 -34 -106 0 -106Z" fill="${t.leaf}"/><path d="M-10 -94C-26 -86 -32 -70 -32 -50M12 -90C22 -80 26 -66 24 -48" stroke="${t.lit}" stroke-width="5" stroke-linecap="round" fill="none"/>`;
    case 'fruit': return trunk(11, 48) + c(-23, -56, 23) + c(23, -56, 23) + c(0, -76, 33) + c(-11, -88, 11, t.lit) + [[-24, -54], [8, -62], [-4, -78], [24, -62], [14, -90]].map(p => c(p[0], p[1], 5.5, '#FF5A4A')).join('');
    case 'pine': return trunk(10, 30) + `<path d="M0 -118L28 -74H17L36 -44H24L42 -16H-42L-24 -44H-36L-17 -74H-28Z" fill="${t.leaf}"/><path d="M0 -118L10 -102L-8 -92Z" fill="${t.lit}"/>`;
    case 'world': return `<path d="M-9 0C-4 -20 -6 -34 -6 -56H6C6 -34 4 -20 9 0Z" fill="${t.trunk}"/>` + c(-30, -62, 24) + c(30, -62, 24) + c(0, -86, 38) + [[-32, -66], [0, -104], [26, -58], [-12, -76], [18, -86]].map(p => `<path transform="translate(${p[0]} ${p[1]})" d="M0 -7L2 -2L7 0L2 2L0 7L-2 2L-7 0L-2 -2Z" fill="#FFE27A"/>`).join('');
  }
}

const SAPLING = '<path d="M0 0V-24" stroke="#2C7A4B" stroke-width="4" stroke-linecap="round"/><path d="M0 -14C10 -15 15 -22 16 -29C6 -29 0 -23 0 -14ZM0 -20C-10 -21 -15 -28 -16 -35C-6 -35 0 -29 0 -20Z" fill="#7BD08F"/>';

const stem = '<path d="M0 0V-20" stroke="#1F6B3E" stroke-width="3" stroke-linecap="round"/><path d="M0 -4C7 -5 10 -10 11 -14C4 -14 0 -10 0 -4Z" fill="#2C8A50"/>';
const petals = (n, r, d, f, mid) => Array.from({ length: n }, (_, i) => { const a = i * 2 * Math.PI / n; return `<circle cx="${(Math.sin(a) * d).toFixed(1)}" cy="${(-Math.cos(a) * d).toFixed(1)}" r="${r}" fill="${f}"/>`; }).join('') + `<circle r="4" fill="${mid}"/>`;

// The day's flower shows its biggest want. A daisy is a day without wants.
const FLOWERS = {
  quiet:    { name: 'Daisy: no wants', art: stem + '<g transform="translate(0 -25)" fill="#fff"><ellipse rx="3.6" ry="9.500"/><ellipse rx="3.6" ry="9.500" transform="rotate(45)"/><ellipse rx="3.6" ry="9.500" transform="rotate(90)"/><ellipse rx="3.6" ry="9.500" transform="rotate(135)"/><circle r="4" fill="#FFC93D"/></g>' },
  food:     { name: 'Tulip: Food out', art: stem + '<path d="M-9 -36C-9 -26 -5 -20 0 -20C5 -20 9 -26 9 -36L4 -30L0 -38L-4 -30Z" fill="#FF4F93"/>' },
  shopping: { name: 'Marigold: Shopping', art: stem + `<g transform="translate(0 -26)">${petals(6, 5, 6, '#FF8A3D', '#FFE27A')}</g>` },
  fun:      { name: 'Cornflower: Fun', art: stem + `<g transform="translate(0 -26)">${petals(8, 3.4, 7.2, '#4A6BFF', '#C9D4FF')}</g>` },
  gifts:    { name: 'Poppy: Gifts', art: stem + `<g transform="translate(0 -26)">${petals(4, 6.4, 5, '#E8362E', '#2B1A2E')}</g>` },
  cosmetics:{ name: 'Rose: Cosmetics', art: stem + `<g transform="translate(0 -26)"><circle r="10" fill="#A3246F"/><path d="M-5 1a5 5 0 1 1 5 5a3 3 0 1 1 3-4" fill="none" stroke="#F3A6D0" stroke-width="2.400" stroke-linecap="round"/></g>` },
  dresses:  { name: 'Bluebell: Dresses', art: stem + '<path d="M0 -38C7 -38 8 -30 11 -20L6 -22L3 -18L0 -22L-3 -18L-6 -22L-11 -20C-8 -30 -7 -38 0 -38Z" fill="#12B5B0"/>' },
  otherwant:{ name: 'Lilac: Other wants', art: stem + `<g transform="translate(0 -26)">${petals(5, 5, 5.6, '#A66BEA', '#F2E3FF')}</g>` }
};

const SPOTS = [[62, 322, .85], [160, 318, .92], [262, 325, .92], [346, 316, .95], [112, 288, .72], [214, 284, .78], [306, 280, .7], [24, 286, .66], [376, 272, .55], [160, 258, .55], [258, 254, .66]];

function skyFor(hour) {
  if (hour >= 19 || hour < 5) return { sky: '#25225A', ink: '#FFFFFF', hill: ['#3C6E74', '#2F6560', '#275A49'], night: true };
  if (hour >= 16) return { sky: '#FFC9A3', ink: '#1B1A3A', hill: ['#A9CF92', '#6DB87A', '#439E60'], orb: '#FF7A4D' };
  return { sky: '#BDE4FF', ink: '#1B1A3A', hill: ['#8FD3A0', '#5FBB7C', '#3FA463'], orb: '#FFD84D' };
}

// days: [{ n, kind, label, fresh }], best: longest streak, next: the tree on its way
function gardenArt({ days, best, next, sky, fresh }) {
  const got = TREES.filter(t => t.days <= best);
  const trees = got.map((t, i) => ({ s: SPOTS[i], art: treeArt(t), fresh: fresh === t.days }));
  if (next) trees.push({ s: SPOTS[got.length], art: SAPLING, sap: true });
  trees.sort((a, b) => a.s[1] - b.s[1]);
  const orb = sky.night
    ? '<circle cx="330" cy="84" r="26" fill="#FFF3C4"/><circle cx="341" cy="77" r="23" fill="#25225A"/>' + [[40, 170], [96, 146], [170, 178], [236, 122], [282, 160], [364, 150], [206, 60]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="1.8" fill="#fff"/>`).join('')
    : `<circle cx="330" cy="88" r="34" fill="${sky.orb}"/><g fill="#fff" class="cloud"><path d="M196 150a13 13 0 0 1 13-13a20 20 0 0 1 37-5a15 15 0 0 1 20 18Z"/><path d="M22 172a11 11 0 0 1 11-11a17 17 0 0 1 31-4a13 13 0 0 1 17 15Z"/></g>`;
  const bed = days.map((d, i) => {
    const x = 30 + (i % 8) * 47, y = 376 + Math.floor(i / 8) * 34;
    const at = `transform="translate(${x} ${y})"`;
    if (d.kind === 'future') return `<ellipse ${at} rx="5" ry="2" fill="#6A402B"/>`;
    const art = d.kind === 'open' ? '<g class="sprout"><path d="M0 0V-9" stroke="#2C8A50" stroke-width="3" stroke-linecap="round"/><path d="M0 -8C7 -9 11 -14 11 -18C4 -18 0 -14 0 -8ZM0 -8C-7 -9 -11 -14 -11 -18C-4 -18 0 -14 0 -8Z" fill="#8FE3A2"/></g>'
      : d.kind === 'rain' ? '<path d="M0 -20C6 -12 8 -9 8 -5A8 8 0 0 1 -8 -5C-8 -9 -6 -12 0 -20Z" fill="#7CCBFF"/>'
      : d.kind === 'missed' ? '<path d="M-6 0C-6 -5 -8 -8 -10 -10M0 0V-11M6 0C6 -5 8 -8 10 -10" stroke="#5E9A55" stroke-width="2.5" stroke-linecap="round" fill="none"/>'
      : `<g class="${d.fresh ? 'bloom' : ''}">${FLOWERS[d.kind].art}</g>`;
    return `<g ${at} role="button" tabindex="0" data-a="day" data-v="${d.n}" aria-label="${d.label}"><rect x="-23" y="-34" width="46" height="36" fill="transparent"/>${art}</g>`;
  }).join('');
  return `<svg viewBox="0 0 390 520" class="garden" role="group" aria-label="Your garden this month">
    ${orb}
    <path d="M0 262C70 215 140 226 205 254C270 286 330 240 390 232V520H0Z" fill="${sky.hill[0]}"/>
    <path d="M0 306C90 276 180 306 250 296C310 288 350 280 390 286V520H0Z" fill="${sky.hill[1]}"/>
    ${trees.map(t => `<g transform="translate(${t.s[0]} ${t.s[1]}) scale(${t.sap ? .95 : t.s[2]})"><g class="${t.fresh ? 'bloom' : ''}">${t.art}</g></g>`).join('')}
    <path d="M0 340C80 324 170 344 240 334C300 326 350 330 390 326V520H0Z" fill="${sky.hill[2]}"/>
    <path d="M-10 356C110 340 280 340 400 356V520H-10Z" fill="#7F5138"/>
    <path d="M-10 356C110 340 280 340 400 356V366C280 350 110 350 -10 366Z" fill="#94634A"/>
    ${bed}</svg>`;
}

const I = (p, c) => `<svg viewBox="0 0 24 24" class="i${c ? ' c-' + c : ''}" aria-hidden="true">${p}</svg>`;
// Category icons. The parts named p, q and r are the ones that move when tapped (see styles.css).
const ICONS = {
  lunch: I('<path d="M3 12h18a9 9 0 0 1-18 0Z"/><path class="p" d="M8 8c0-2 2-2 2-4"/><path class="q" d="M13 8c0-2 2-2 2-4"/>', 'lunch'),
  metro: I('<g class="p"><rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 11h14M9 14h.01M15 14h.01M8 17l-2 4M16 17l2 4"/></g>', 'metro'),
  ride: I('<g class="p"><circle cx="5.500" cy="17" r="3"/><circle cx="18.500" cy="17" r="3"/><path d="M8.500 17h5l3-7h-3M16 13l2.500 4M5.500 14l2-4H11"/></g>', 'ride'),
  toiletries: I('<path d="M7 9h10v10a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2ZM7 14h10"/><path class="p" d="M10 9V6h4v3M12 6V3h4"/><circle class="q" cx="19" cy="6" r="1.500"/><circle class="r" cx="20.500" cy="10" r="1"/>', 'toiletries'),
  stationery: I('<path class="p" d="M4 20l1-5L16 4l4 4L9 19ZM13.500 6.500l4 4"/><path class="q" d="M11 21h9"/>', 'stationery'),
  health: I('<g transform="rotate(-45 12 12)"><path class="p" d="M12 7.500H7.500a4.500 4.500 0 0 0 0 9H12Z"/><path class="q" d="M12 7.500h4.500a4.500 4.500 0 0 1 0 9H12Z"/></g>', 'health'),
  books: I('<path d="M12 6c-2-2-5-2-8-2v14c3 0 6 0 8 2ZM12 20c2-2 5-2 8-2V4c-3 0-6 0-8 2"/><path class="p" d="M12 6c2-2 5-2 8-2v14c-3 0-6 0-8 2Z"/>', 'books'),
  otherneed: I('<circle cx="12" cy="12" r="8"/><path class="p" d="M12 8v8M8 12h8"/>', 'otherneed'),
  recharge: I('<rect x="7" y="2.500" width="10" height="19" rx="2.500"/><path class="p" d="M12.500 7.500l-2 4h3l-2 4"/>', 'recharge'),
  cab: I('<g class="p"><path d="M3 16v-3l2-1l2-5h10l2 5l2 1v3ZM5 12h14M10 4h4v3"/><circle cx="7.500" cy="16.500" r="2"/><circle cx="16.500" cy="16.500" r="2"/></g>', 'cab'),
  allen: I('<rect x="3" y="4" width="18" height="12" rx="1.500"/><path d="M8 20l2-4M16 20l-2-4"/><path class="p" d="M7 12l3-4l2.500 3L16 7.500"/>', 'allen'),
  fees: I('<g class="p"><path d="M3 9l9-5l9 5l-9 5ZM7 12v5c3 2 7 2 10 0v-5"/></g>', 'fees'),
  food: I('<g class="p"><path d="M5 8h14l-1.500 13h-11ZM4 8h16"/></g><path class="q" d="M8 8l1-5h4"/>', 'food'),
  shopping: I('<g class="p"><path d="M5 8h14l1 13H4ZM9 11V7a3 3 0 0 1 6 0v4"/></g>', 'shopping'),
  cosmetics: I('<path class="p" d="M9.500 12V6l5-3v9"/><path d="M8 12h8v9H8ZM8 16h8"/>', 'cosmetics'),
  dresses: I('<path class="p" d="M8.500 3v3l1.500 5L5 21h14l-5-10l1.500-5V3M8.500 6c2 1.500 5 1.500 7 0M10 11h4"/>', 'dresses'),
  fun: I('<path class="p" d="M14 7H4v3a2 2 0 0 1 0 4v3h10"/><path class="q" d="M14 7h6v3a2 2 0 0 0 0 4v3h-6M14 7v10"/>', 'fun'),
  gifts: I('<path d="M4 11h16v10H4ZM12 11v10"/><path class="p" d="M3 7h18v4H3ZM12 7v4M12 7c-6 0-5-5-2-4c1 .5 2 2 2 4c0-2 1-3.500 2-4c3-1 4 4-2 4"/>', 'gifts'),
  otherwant: I('<path class="p" d="M12 4l2.300 5.200l5.700.6l-4.200 3.800l1.200 5.600L12 16.400l-5 2.800l1.200-5.600L4 9.800l5.700-.6Z"/>', 'otherwant'),
  garden: I('<path d="M12 21v-9M12 14c-5 0-7-3-7-7c5 0 7 3 7 7ZM12 12c0-5 3-7 7-7c0 5-3 7-7 7Z"/>'),
  money: I('<path d="M5 20v-7M12 20V5M19 20v-11"/>'),
  trees: I('<path d="M12 21v-5M12 3l6 8h-3l4 5H5l4-5H6Z"/>'),
  maybe: I('<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3 2"/>'),
  back: I('<path d="M15 5l-7 7l7 7"/>'), next: I('<path d="M9 5l7 7l-7 7"/>'), close: I('<path d="M6 6l12 12M18 6L6 18"/>'),
  edit: I('<path d="M4 20l1-5L16 4l4 4L9 19Z"/>'),
  del: I('<path d="M9 6h11v12H9l-6-6ZM12 9.500l5 5M17 9.500l-5 5"/>'), gear: I('<path d="M4 8h9M17 8h3M4 16h3M11 16h9"/><circle cx="15" cy="8" r="2"/><circle cx="9" cy="16" r="2"/>')
};

const FLAME = '<svg viewBox="0 0 120 140" class="flame" aria-hidden="true"><path d="M62 4C70 34 108 48 108 90C108 118 87 136 60 136C33 136 12 118 12 90C12 68 25 58 32 40C40 48 44 54 45 62C56 48 62 28 62 4Z" fill="#FF8A3D"/><path d="M62 62C66 80 86 86 86 106C86 122 75 131 60 131C45 131 34 122 34 107C34 94 42 88 46 78C51 82 53 86 54 90C60 82 62 74 62 62Z" fill="#FFD84D"/></svg>';
