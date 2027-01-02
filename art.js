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
  if (t.fur) return petArt(t);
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
  quiet:    { name: 'Daisy: no extras', art: stem + '<g transform="translate(0 -25)" fill="#fff"><ellipse rx="3.6" ry="9.500"/><ellipse rx="3.6" ry="9.500" transform="rotate(45)"/><ellipse rx="3.6" ry="9.500" transform="rotate(90)"/><ellipse rx="3.6" ry="9.500" transform="rotate(135)"/><circle r="4" fill="#FFC93D"/></g>' },
  food:     { name: 'Tulip: Food out', art: stem + '<path d="M-9 -36C-9 -26 -5 -20 0 -20C5 -20 9 -26 9 -36L4 -30L0 -38L-4 -30Z" fill="#FF4F93"/>' },
  shopping: { name: 'Marigold: Shopping', art: stem + `<g transform="translate(0 -26)">${petals(6, 5, 6, '#FF8A3D', '#FFE27A')}</g>` },
  fun:      { name: 'Cornflower: Fun', art: stem + `<g transform="translate(0 -26)">${petals(8, 3.4, 7.2, '#4A6BFF', '#C9D4FF')}</g>` },
  gifts:    { name: 'Poppy: Gifts', art: stem + `<g transform="translate(0 -26)">${petals(4, 6.4, 5, '#E8362E', '#2B1A2E')}</g>` },
  cosmetics:{ name: 'Rose: Cosmetics', art: stem + `<g transform="translate(0 -26)"><circle r="10" fill="#A3246F"/><path d="M-5 1a5 5 0 1 1 5 5a3 3 0 1 1 3-4" fill="none" stroke="#F3A6D0" stroke-width="2.400" stroke-linecap="round"/></g>` },
  dresses:  { name: 'Bluebell: Dresses', art: stem + '<path d="M0 -38C7 -38 8 -30 11 -20L6 -22L3 -18L0 -22L-3 -18L-6 -22L-11 -20C-8 -30 -7 -38 0 -38Z" fill="#12B5B0"/>' },
  otherwant:{ name: 'Lilac: Other extras', art: stem + `<g transform="translate(0 -26)">${petals(5, 5, 5.6, '#A66BEA', '#F2E3FF')}</g>` }
};

const SPOTS = [[62, 322, .85], [160, 318, .92], [262, 325, .92], [346, 316, .95], [112, 288, .72], [214, 284, .78], [306, 280, .7], [24, 286, .66], [376, 272, .55], [160, 258, .55], [258, 254, .66]];

const PET_SPOTS = [[338, 326, .76], [52, 326, .76], [284, 319, .72], [112, 318, .72], [250, 284, .6], [142, 284, .6], [312, 282, .6], [82, 286, .6], [372, 280, .6], [22, 288, .6], [236, 146, .5]];

// Always night, so the scene matches the dark app.
function skyFor() {
  return { sky: '#1D1B45', ink: '#FFFFFF', hill: ['#35636B', '#2C6059', '#275A49'], night: true };
}

// days: [{ n, kind, label, fresh }], best: longest streak, next: the tree on its way
function gardenArt({ days, best, next, sky, fresh, pets, buddy, still, party }) {
  const marks = pets ? TREATS : FLOWERS, got = (pets ? PETS : TREES).filter(t => t.days <= best);
  const trees = got.map((t, i) => ({ s: (pets ? PET_SPOTS : SPOTS)[i], art: treeArt(t), fresh: fresh === t.days, sky: pets && t.days === 365, say: pets && !still ? (t.cat ? 'cat' : 'dog') : '', name: t.en, at: i }));
  if (next) trees.push({ s: (pets ? PET_SPOTS : SPOTS)[got.length], art: pets ? BOX : SAPLING, sap: true });
  trees.sort((a, b) => a.s[1] - b.s[1]);
  const orb = sky.night
    ? '<circle cx="330" cy="84" r="26" fill="#FFF3C4"/><circle cx="341" cy="77" r="23" fill="#1D1B45"/>' + [[40, 170], [96, 146], [170, 178], [236, 122], [282, 160], [364, 150], [206, 60]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="1.8" fill="#fff"/>`).join('')
    : `<circle cx="330" cy="88" r="34" fill="${sky.orb}"/><g fill="#fff" class="cloud"><path d="M196 150a13 13 0 0 1 13-13a20 20 0 0 1 37-5a15 15 0 0 1 20 18Z"/><path d="M22 172a11 11 0 0 1 11-11a17 17 0 0 1 31-4a13 13 0 0 1 17 15Z"/></g>`;
  const bed = days.map((d, i) => {
    const x = 30 + (i % 8) * 47, y = 376 + Math.floor(i / 8) * 34;
    const at = `transform="translate(${x} ${y})"`;
    if (d.kind === 'future') return `<ellipse ${at} rx="5" ry="2" fill="${pets ? '#927A7E' : '#6A4A48'}"/>`;
    const art = pets && d.kind === 'open' ? '<g class="sprout"><path d="M-12 -13H12L15 -1H-15Z" fill="#3D5BF0"/><ellipse cy="-13" rx="12" ry="3" fill="#8FA2FF"/></g>'
      : pets && d.kind === 'rain' ? '<path d="M4 -22A10 10 0 1 0 11 -6A8.500 8.500 0 0 1 4 -22Z" fill="#7C8CF0"/>'
      : pets && d.kind === 'missed' ? `<g fill="#A38B8D">${PAW}</g>`
      : d.kind === 'open' ? '<g class="sprout"><path d="M0 0V-9" stroke="#2C8A50" stroke-width="3" stroke-linecap="round"/><path d="M0 -8C7 -9 11 -14 11 -18C4 -18 0 -14 0 -8ZM0 -8C-7 -9 -11 -14 -11 -18C-4 -18 0 -14 0 -8Z" fill="#8FE3A2"/></g>'
      : d.kind === 'rain' ? '<path d="M0 -20C6 -12 8 -9 8 -5A8 8 0 0 1 -8 -5C-8 -9 -6 -12 0 -20Z" fill="#7CCBFF"/>'
      : d.kind === 'missed' ? '<path d="M-6 0C-6 -5 -8 -8 -10 -10M0 0V-11M6 0C6 -5 8 -8 10 -10" stroke="#5E9A55" stroke-width="2.5" stroke-linecap="round" fill="none"/>'
      : `<g class="${d.fresh ? 'bloom' : ''}">${marks[d.kind].art}</g>`;
    return `<g ${at} role="button" tabindex="0" data-a="day" data-v="${d.n}" aria-label="${d.label}"><rect x="-23" y="-34" width="46" height="36" fill="transparent"/>${art}</g>`;
  }).join('');
  return `<svg viewBox="0 0 390 520" class="garden" role="group" aria-label="Your ${pets ? 'Kennel Club' : 'garden'} this month">
    ${orb}
    <path d="M0 262C70 215 140 226 205 254C270 286 330 240 390 232V520H0Z" fill="${sky.hill[0]}"/>
    <path d="M0 306C90 276 180 306 250 296C310 288 350 280 390 286V520H0Z" fill="${sky.hill[1]}"/>
    ${pets ? `<g fill="${'#8F8BB8'}"><path d="M0 262H390V267H0ZM0 276H390V281H0Z"/>${Array.from({ length: 20 }, (_, i) => `<path d="M${i * 20 + 2} 292V256L${i * 20 + 7} 250L${i * 20 + 12} 256V292Z"/>`).join('')}</g><path d="M0 288C90 276 180 296 250 290C310 284 350 280 390 286V520H0Z" fill="${sky.hill[1]}"/>` : ''}
    ${trees.map(t => `<g class="${t.sky ? 'cloud' : ''}"><g transform="translate(${t.s[0]} ${t.s[1]}) scale(${t.sap ? (pets ? t.s[2] : .95) : t.s[2]})" ${t.say ? `role="button" tabindex="0" data-a="petpet" data-v="${t.say}" aria-label="Pet the ${t.name}"` : ''}><g class="${t.fresh ? 'bloom' : ''}"><g class="${t.say ? 'roam' : t.sap && pets ? 'peek' : ''}" ${t.say ? `style="--d:${-t.at * 1.7}s"` : ''}><g class="act">${t.art}</g></g></g>${t.say ? '<g class="fx"></g>' : ''}</g></g>`).join('')}
    <path d="M0 340C80 324 170 344 240 334C300 326 350 330 390 326V520H0Z" fill="${sky.hill[2]}"/>
    ${pets ? `<path d="M-10 350C110 334 280 334 400 350V520H-10Z" fill="#6E5A68"/><path d="M-10 350C110 334 280 334 400 350V358C280 342 110 342 -10 358Z" fill="#857080"/>` : `<path d="M-10 356C110 340 280 340 400 356V520H-10Z" fill="#4A3338"/>
    <path d="M-10 356C110 340 280 340 400 356V366C280 350 110 350 -10 366Z" fill="#644A4C"/>`}
    ${buddy ? `<g transform="translate(198 354) scale(${stageOf(buddy.age).size})" ${buddy.still ? '' : `role="button" tabindex="0" data-a="play" aria-label="Play with ${buddy.name}"`}><g class="buddy ${buddy.mood === 'sleep' ? '' : 'roam near'}"><g class="act">${buddyArt(buddy, buddy.age, buddy.mood)}</g></g><g class="fx"></g></g>` : ''}
    ${pets ? (sky.night ? [[70, 236], [180, 214], [300, 240], [240, 196]].map((p, i) => `<circle class="glow" style="--d:${-i * .9}s" cx="${p[0]}" cy="${p[1]}" r="2.600" fill="#FFE27A"/>`).join('') : '<g class="fly"><g transform="translate(40 236)"><g class="wings"><path d="M0 0C-4 -12 -16 -12 -13 -3C-16 5 -5 7 0 0ZM0 0C4 -12 16 -12 13 -3C16 5 5 7 0 0Z" fill="#A66BEA"/></g><path d="M0 -5V5" stroke="#1B1A3A" stroke-width="2" stroke-linecap="round"/></g></g>') : ''}
    ${party ? PARTY() : ''}${bed}</svg>`;
}

const I = (p, c) => `<svg viewBox="0 0 24 24" class="i${c ? ' c-' + c : ''}" aria-hidden="true">${p}</svg>`;
// Category icons. The parts named p, q and r are the ones that move when tapped (see styles.css).
const ICONS = {
  pocket: I('<circle cx="12" cy="12" r="9"/><path d="M9 8h6M9 11h6M9 8c5 0 5 6 0 6l4 4"/>'),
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
  paw: I('<g transform="translate(12 21) scale(1.080)">' + '<path d="M0 -2C-6 -2 -7 -7 -3.500 -10C-1.500 -12 1.500 -12 3.500 -10C7 -7 6 -2 0 -2Z"/><path d="M-8 -11.500h.01M-3 -16h.01M3 -16h.01M8 -11.500h.01" stroke-width="3.600"/>' + '</g>'),
  pets: I('<path d="M5 4l4 3h6l4-3v9a7 7 0 0 1-14 0ZM9 12h.01M15 12h.01M10.500 16c1 .8 2 .8 3 0"/>'),
  garden: I('<path d="M12 21v-9M12 14c-5 0-7-3-7-7c5 0 7 3 7 7ZM12 12c0-5 3-7 7-7c0 5-3 7-7 7Z"/>'),
  money: I('<path d="M5 20v-7M12 20V5M19 20v-11"/>'),
  trees: I('<path d="M12 21v-5M12 3l6 8h-3l4 5H5l4-5H6Z"/>'),
  maybe: I('<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3 2"/>'),
  leash: I('<circle cx="8" cy="8" r="4.500"/><path d="M11 11.500c4 2 1 5 4 6.500c2 1 4-.5 4-2.500M19 15.500v-3"/>'),
  back: I('<path d="M15 5l-7 7l7 7"/>'), next: I('<path d="M9 5l7 7l-7 7"/>'), close: I('<path d="M6 6l12 12M18 6L6 18"/>'),
  edit: I('<path d="M4 20l1-5L16 4l4 4L9 19Z"/>'),
  del: I('<path d="M9 6h11v12H9l-6-6ZM12 9.500l5 5M17 9.500l-5 5"/>'), gear: I('<path d="M4 8h9M17 8h3M4 16h3M11 16h9"/><circle cx="15" cy="8" r="2"/><circle cx="9" cy="16" r="2"/>')
};

const FLAME = '<svg viewBox="0 0 120 140" class="flame" aria-hidden="true"><path d="M62 4C70 34 108 48 108 90C108 118 87 136 60 136C33 136 12 118 12 90C12 68 25 58 32 40C40 48 44 54 45 62C56 48 62 28 62 4Z" fill="#FF8A3D"/><path d="M62 62C66 80 86 86 86 106C86 122 75 131 60 131C45 131 34 122 34 107C34 94 42 88 46 78C51 82 53 86 54 90C60 82 62 74 62 62Z" fill="#FFD84D"/></svg>';

/* ---------- the Kennel Club: the same rules, drawn with dogs and cats ---------- */
const PETS = [
  { days: 3,   en: 'Dachshund',       de: 'Dackel',          ears: 'flop',  fur: '#B5652F', lit: '#E3A15F', ear: '#7E411B', collar: '#3D5BF0' },
  { days: 7,   en: 'Tabby cat',       de: 'Tigerkatze',      cat: 1,        fur: '#A9A3AE', lit: '#F1EEF3', ear: '#A9A3AE', mark: 'stripes', dark: '#6C6675', collar: '#F0508C' },
  { days: 14,  en: 'Pug',             de: 'Mops',            ears: 'fold',  fur: '#EFC993', lit: '#FBE6C6', ear: '#3B3136', mark: 'mask', dark: '#3B3136', collar: '#1E9E8A' },
  { days: 30,  en: 'Siamese cat',     de: 'Siamkatze',       cat: 1,        fur: '#F5E6D3', lit: '#FFF8EE', ear: '#6B4A3E', mark: 'mask', dark: '#7A574A', eye: '#4AA3F0', collar: '#A66BEA' },
  { days: 50,  en: 'Dalmatian',       de: 'Dalmatiner',      ears: 'flop',  fur: '#FFFFFF', lit: '#FFFFFF', ear: '#2B2833', mark: 'spots', dark: '#2B2833', collar: '#E8362E' },
  { days: 75,  en: 'Ginger cat',      de: 'Rote Katze',      cat: 1,        fur: '#F5943A', lit: '#FFE3C2', ear: '#F5943A', mark: 'stripes', dark: '#D06F1B', collar: '#23774A' },
  { days: 100, en: 'German shepherd', de: 'Schäferhund',     ears: 'point', fur: '#C98A4B', lit: '#EDC08A', ear: '#3E2F2A', mark: 'mask', dark: '#4A3830', collar: '#FFC52E' },
  { days: 150, en: 'Black cat',       de: 'Schwarze Katze',  cat: 1,        fur: '#3A3547', lit: '#564F68', ear: '#3A3547', eye: '#FFD84D', collar: '#FF7A4D' },
  { days: 200, en: 'Husky',           de: 'Husky',           ears: 'point', fur: '#6F7F96', lit: '#FFFFFF', ear: '#6F7F96', mark: 'brow', eye: '#4AA3F0', collar: '#E8362E' },
  { days: 250, en: 'Persian cat',     de: 'Perserkatze',     cat: 1,        fur: '#FFFFFF', lit: '#FFFFFF', ear: '#FFFFFF', fluffy: 1, eye: '#F2A01E', collar: '#3D5BF0' },
  { days: 365, en: 'Star dog',        de: 'Sternenhund',     ears: 'flop',  fur: '#3D5BF0', lit: '#8FA2FF', ear: '#2A3FB8', mark: 'stars', dark: '#FFE27A', collar: '#FFD84D' }
];

const HAT = '<path d="M-14 -93L0 -128L14 -93Q0 -86 -14 -93Z" fill="#F0508C"/><path d="M-10 -103L8 -108M-6 -113L5 -116" stroke="#FFD84D" stroke-width="3.500" stroke-linecap="round"/><circle cy="-129" r="5" fill="#FFD84D"/>';
const CAP = '<path d="M-15 -98V-90Q0 -82 15 -90V-98Z" fill="#2A3FB8"/><path d="M0 -116L32 -103L0 -90L-32 -103Z" fill="#3D5BF0"/><path d="M0 -103L24 -98V-84" fill="none" stroke="#FFD84D" stroke-width="2.500" stroke-linecap="round"/><circle cx="24" cy="-82" r="4" fill="#FFD84D"/>';
// Balloons and bunting, on her birthday only.
const balloon = (x, y, c, i) => `<g transform="translate(${x} ${y})"><g class="bob" style="--d:${-i * .8}s"><path d="M0 20Q-5 40 2 62" fill="none" stroke="#fff" stroke-width="1.500" opacity=".7"/><path d="M-4 23L0 17L4 23Z" fill="${c}"/><ellipse rx="15" ry="19" fill="${c}"/><ellipse cx="-5" cy="-7" rx="3.500" ry="5.500" fill="#fff" opacity=".55"/></g></g>`;
const PARTY = () => `<g aria-hidden="true"><path d="M0 205Q195 223 390 205" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/>${Array.from({ length: 12 }, (_, i) => `<path d="M${i * 33 + 6} ${206 + Math.sin(i / 11 * Math.PI) * 7}h20l-10 19Z" fill="${['#F0508C', '#FFD84D', '#5AC8FA', '#7BD08F'][i % 4]}"/>`).join('')}${[[34, 262, '#F0508C'], [66, 246, '#FFD84D'], [356, 250, '#5AC8FA'], [326, 268, '#A66BEA']].map((b, i) => balloon(...b, i)).join('')}</g>`;

// Each pet sits on 0,0, facing us, about 105 high.
function petArt(t, mood, baby, hat) {
  const ink = '#1B1A3A', edge = /^#F{6}$/i.test(t.fur) ? ` stroke="#CFCBDD" stroke-width="2"` : '';
  const night = t.fur === '#3A3547', eye = t.eye || ink, line = night ? '#C9C3DA' : ink;
  const star = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -7L2 -2L7 0L2 2L0 7L-2 2L-7 0L-2 -2Z" fill="${t.dark}"/>`;
  const dot = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${t.dark}"/>`;
  const tail = t.cat ? `<path d="M20 -8C44 -8 46 -34 36 -46" fill="none" stroke="${t.mark === 'mask' ? t.dark : t.fur}" stroke-width="${t.fluffy ? 15 : 9}" stroke-linecap="round"/>${edge ? '<path d="M27 -2C50 -4 52 -36 42 -50" fill="none" stroke="#CFCBDD" stroke-width="2"/>' : ''}`
    : `<path d="M20 -14C34 -18 40 -30 38 -40" fill="none" stroke="${edge ? '#CFCBDD' : t.fur}" stroke-width="9" stroke-linecap="round"/>${edge ? '<path d="M20 -14C34 -18 40 -30 38 -40" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>' : ''}`;
  const body = t.fluffy ? `<path d="M-30 0C-36 -14 -32 -22 -30 -30C-28 -46 -16 -56 0 -56C16 -56 28 -46 30 -30C32 -22 36 -14 30 0Z" fill="${t.fur}"${edge}/>` : `<path d="M-25 0C-31 -30 -20 -56 0 -56C20 -56 31 -30 25 0Z" fill="${t.fur}"${edge}/>`;
  const chest = `<ellipse cy="-24" rx="13" ry="21" fill="${t.lit}"/>`;
  const paws = [-10, 10].map(x => `<rect x="${x - 8}" y="-11" width="16" height="12" rx="6" fill="${t.mark === 'mask' && t.cat ? t.dark : t.lit}" stroke="${night ? '#2A2535' : 'rgba(27,26,58,.18)'}" stroke-width="1.500"/>`).join('');
  const pointy = (w, tip) => [-1, 1].map(s => `<path d="M${s * 25} -76L${s * tip} -109L${s * 6} -92Z" fill="${t.ear}"${edge} stroke-linejoin="round"/><path d="M${s * 21} -82L${s * (tip - 1)} -101L${s * 11} -91Z" fill="${night ? '#6B6280' : '#FFB3C7'}"/>`).join('');
  const back = t.cat ? pointy(0, 24) : t.ears === 'point' ? pointy(0, 21) : '';
  const head = t.fluffy ? `<path d="M-36 -66C-38 -86 -22 -99 0 -99C22 -99 38 -86 36 -66C38 -56 26 -44 0 -44C-26 -44 -38 -56 -36 -66Z" fill="${t.fur}"${edge}/>` : `<ellipse cy="-72" rx="${t.cat ? 30 : 28}" ry="26" fill="${t.fur}"${edge}/>`;
  const flop = t.ears === 'flop' ? [-1, 1].map(s => `<path d="M${s * 18} -94C${s * 40} -96 ${s * 42} -62 ${s * 33} -52C${s * 24} -50 ${s * 24} -76 ${s * 18} -94Z" fill="${t.ear}"/>`).join('')
    : t.ears === 'fold' ? [-1, 1].map(s => `<path d="M${s * 12} -96L${s * 32} -90L${s * 27} -72C${s * 20} -76 ${s * 14} -86 ${s * 12} -96Z" fill="${t.ear}"/>`).join('') : '';
  const mark = t.mark === 'stripes' ? `<path d="M0 -97V-87M-9 -95L-7 -87M9 -95L7 -87M-29 -70H-21M29 -70H21" stroke="${t.dark}" stroke-width="3.500" stroke-linecap="round"/>`
    : t.mark === 'mask' ? `<ellipse cy="-63" rx="${t.cat ? 17 : 18}" ry="15" fill="${t.dark}"/>`
    : t.mark === 'spots' ? dot(-13, -88, 4) + dot(11, -90, 3) + dot(20, -74, 3)
    : t.mark === 'brow' ? `<path d="M0 -92C-6 -84 -26 -82 -25 -66C-24 -52 -10 -47 0 -47C10 -47 24 -52 25 -66C26 -82 6 -84 0 -92Z" fill="#fff"/>`
    : t.mark === 'stars' ? star(-14, -88, .9) + star(13, -90, .7) : '';
  const coat = t.mark === 'stripes' ? `<path d="M-24 -36L-16 -34M24 -36L16 -34M-26 -22L-18 -21M26 -22L18 -21" stroke="${t.dark}" stroke-width="3.500" stroke-linecap="round"/>`
    : t.mark === 'spots' ? dot(-19, -40, 4) + dot(18, -34, 5) + dot(-21, -20, 3) + dot(4, -30, 3) : t.mark === 'stars' ? star(-19, -34, .8) + star(19, -28, 1) : '';
  const muzzle = t.mark === 'mask' || t.mark === 'brow' ? '' : `<ellipse cy="-61" rx="${t.cat ? 12 : 15}" ry="${t.cat ? 8 : 11}" fill="${t.lit}"/>`;
  const eyes = [-1, 1].map(s => mood ? `<path d="M${s * 12 - 5} ${mood === 'happy' ? -73 : -76}q5 ${mood === 'happy' ? -7 : 6} 10 0" fill="none" stroke="${line}" stroke-width="2.600" stroke-linecap="round"/>` : t.cat || t.eye ? `<ellipse cx="${s * 12}" cy="-75" rx="5" ry="5.500" fill="${eye}"/><ellipse cx="${s * 12}" cy="-75" rx="2" ry="4.500" fill="${ink}"/><circle cx="${s * 12 + 1.5}" cy="-77" r="1.300" fill="#fff"/>` : `<circle cx="${s * 11}" cy="-75" r="${t.ears === 'fold' ? 6.500 : 0}" fill="#fff"/><circle cx="${s * 11}" cy="-75" r="4.300" fill="${ink}"/><circle cx="${s * 11 + 1.500}" cy="-76.500" r="1.400" fill="#fff"/>`).join('');
  const dark = t.mark === 'mask';
  const face = t.cat ? `<path d="M-3.500 -67H3.500L0 -63Z" fill="#F0719A"/><path d="M0 -63V-60M0 -60C-2 -57 -6 -57 -7 -59M0 -60C2 -57 6 -57 7 -59" fill="none" stroke="${dark ? '#fff' : line}" stroke-width="1.800" stroke-linecap="round"/><path d="M-18 -64L-35 -67M-18 -60L-35 -58M18 -64L35 -67M18 -60L35 -58" stroke="${line}" stroke-width="1.300" stroke-linecap="round" opacity=".55"/>`
    : `<ellipse cy="-67" rx="6" ry="4.300" fill="${dark ? '#0F0E1F' : ink}"/><path d="M0 -63V-59M0 -59C-2 -55 -8 -55 -9 -58M0 -59C2 -55 8 -55 9 -58" fill="none" stroke="${dark ? '#EFD9C2' : ink}" stroke-width="1.900" stroke-linecap="round"/><path class="tongue" d="M-4 -56C-4 -47 4 -47 4 -56Z" fill="#FF7D9C"/>`;
  const collar = `<path d="M-17 -49C-8 -43 8 -43 17 -49" fill="none" stroke="${t.collar}" stroke-width="6" stroke-linecap="round"/><circle cy="-41" r="4.500" fill="#FFD84D" stroke="#C98A0B" stroke-width="1.300"/>`;
  // The moving parts: tail, ears, eyes, tongue and head each have their own motion (see styles.css).
  const low = `<g class="tail ${t.cat ? 'slow' : ''}">${tail}</g><g class="chestm">${body}${chest}${coat}</g>${paws}`;
  const high = `<g class="headm"><g class="ears">${back}</g>${head}${mark}${t.mark === 'mask' || t.mark === 'brow' ? '' : muzzle}<g class="flops">${flop}</g><g class="${mood ? '' : 'blink'}">${eyes}</g>${face}${hat === 'cap' ? CAP : hat ? HAT : ''}</g>${collar}`;
  return `<g class="pet" style="--d:${-((t.days || 3) * 7 % 43) / 10}s">${baby ? `<g transform="scale(.76)">${low}</g><g transform="translate(0 12)">${high}</g>` : low + high}</g>`;
}
// Her own first pet. She picks one and names it, and it grows as she logs.
const BUDDIES = {
  gold:   { name: 'Golden puppy',    ears: 'flop', fur: '#F0BE63', lit: '#FCE7BD', ear: '#D2953A', collar: '#F0508C' },
  choco:  { name: 'Chocolate puppy', ears: 'flop', fur: '#8A5A3C', lit: '#D9B08C', ear: '#623C25', collar: '#1E9E8A' },
  grey:   { name: 'Grey kitten', cat: 1, fur: '#8D9BB0', lit: '#E4EAF2', ear: '#8D9BB0', eye: '#8FD35B', collar: '#FF7A4D' },
  tuxedo: { name: 'Tuxedo kitten', cat: 1, fur: '#3A3547', lit: '#FFFFFF', ear: '#3A3547', eye: '#8FE08A', collar: '#E8362E' }
};
const STAGES = [{ days: 0, name: 'Baby', size: .98 }, { days: 7, name: 'Growing up', size: 1.12 }, { days: 30, name: 'Grown up', size: 1.36 }];
const stageOf = age => STAGES.filter(x => age >= x.days).pop();
const buddyArt = (b, age, mood) => petArt(BUDDIES[b.k] || BUDDIES.gold, mood, age < 7, b.hat) + (mood === 'sleep' ? '<path class="zzz" d="M34 -92h9l-9 10h9M46 -110h7l-7 8h7" fill="none" stroke="#3D5BF0" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/>' : '');
const HEART = '<path d="M0 6C-9 0 -10 -7 -5 -8.500C-2 -9.300 0 -6 0 -5C0 -6 2 -9.300 5 -8.500C10 -7 9 0 0 6Z"/>';
// The next pet waits in its box.
const BOX = '<path d="M-15 -26L-20 -45L-6 -34ZM15 -26L20 -45L6 -34Z" fill="#8B7B86"/><path d="M-19 -24C-19 -40 19 -40 19 -24Z" fill="#8B7B86"/><circle cx="-7" cy="-29" r="2.500" fill="#fff"/><circle cx="7" cy="-29" r="2.500" fill="#fff"/><rect x="-24" y="-25" width="48" height="26" rx="3" fill="#D9A766"/><path d="M-24 -25L-32 -18L-24 -14ZM24 -25L32 -18L24 -14Z" fill="#C08C4B"/><rect x="-5" y="-25" width="10" height="26" fill="#EBC48C"/>';

const bone = '<path d="M-7 -12.500C-9 -17 -15 -15 -13.500 -11C-17 -9 -14 -3.500 -10.500 -5C-9 -2 -5.500 -4 -6.500 -7H6.500C5.500 -4 9 -2 10.500 -5C14 -3.500 17 -9 13.500 -11C15 -15 9 -17 7 -12.500Z" fill="#fff" stroke="#C9A56B" stroke-width="1.500" stroke-linejoin="round" transform="translate(0 -4) rotate(-18 0 -9)"/>';
const TREATS = {
  quiet:    { name: 'Bone: no extras', art: bone },
  food:     { name: 'Food bowl: Food out', art: '<path d="M-10 -14C-9 -21 9 -21 10 -14Z" fill="#8A5230"/><path d="M-12 -14H12L15 -2H-15Z" fill="#FF4F93"/><path d="M-3 -8a3 3 0 0 0 6 0" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>' },
  shopping: { name: 'Squeaky duck: Shopping', art: '<path d="M-13 -9C-15 -1 11 0 12 -9C13 -15 5 -14 3 -13C8 -18 5 -25 -1 -25C-8 -25 -10 -18 -6 -13C-9 -12 -12 -12 -13 -9Z" fill="#FFC52E"/><path d="M4 -21L11 -19L4 -16Z" fill="#FF7A2E"/><circle cx="0" cy="-20" r="1.600" fill="#1B1A3A"/>' },
  fun:      { name: 'Ball: Fun', art: '<circle cy="-12" r="11" fill="#4A6BFF"/><path d="M-9 -18C-3 -14 -3 -9 -9 -5M9 -18C3 -14 3 -9 9 -5" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round"/>' },
  gifts:    { name: 'Fish: Gifts', art: '<path d="M-15 -17L-15 -5L-7 -10C-2 -3 9 -3 14 -11C9 -19 -2 -19 -7 -12Z" fill="#E8362E"/><circle cx="8" cy="-12" r="1.700" fill="#fff"/><path d="M2 -15C4 -12 4 -10 2 -7" fill="none" stroke="#fff" stroke-width="1.600"/>' },
  cosmetics:{ name: 'Bow: Cosmetics', art: '<path d="M0 -12C-6 -22 -15 -21 -14 -12C-15 -3 -6 -2 0 -12C6 -22 15 -21 14 -12C15 -3 6 -2 0 -12Z" fill="#A3246F"/><circle cy="-12" r="3.600" fill="#F3A6D0"/>' },
  dresses:  { name: 'Bandana: Dresses', art: '<path d="M-14 -20C-6 -16 6 -16 14 -20L1 -1C.5 0 -.5 0 -1 -1Z" fill="#12B5B0"/><circle cx="-4" cy="-12" r="1.600" fill="#fff"/><circle cx="4" cy="-12" r="1.600" fill="#fff"/><circle cy="-7" r="1.600" fill="#fff"/>' },
  otherwant:{ name: 'Yarn: Other extras', art: '<circle cy="-12" r="11" fill="#A66BEA"/><path d="M-9 -16C-2 -20 6 -16 9 -9M-10 -10C-4 -15 5 -11 6 -3M-4 -22C4 -20 10 -14 10 -13" fill="none" stroke="#E6D2FF" stroke-width="1.900" stroke-linecap="round"/><path d="M8 -4C13 -3 14 0 18 -2" fill="none" stroke="#A66BEA" stroke-width="2.400" stroke-linecap="round"/>' }
};
const PAW = '<path d="M0 -2C-6 -2 -7 -7 -3.500 -10C-1.500 -12 1.500 -12 3.500 -10C7 -7 6 -2 0 -2Z"/><circle cx="-7.500" cy="-11.500" r="2.300"/><circle cx="-2.800" cy="-16" r="2.500"/><circle cx="2.800" cy="-16" r="2.500"/><circle cx="7.500" cy="-11.500" r="2.300"/>';

// What each look calls things. Dad picks a girl's look in the People tab.
const LOOKS = {
  garden: {
    things: TREES, marks: FLOWERS, tabs: [['garden', 'Garden', 'garden'], ['trees', 'Trees', 'trees']],
    title: n => `${n}’s garden`, opens: 'Your garden opens', ready: 'Your garden is ready', first: 'grows your first tree', next: 'Next tree', stay: 'Trees you grow stay for good.', all: 'Your trees',
    off: 'rain day', covers: 'waters', covered: 'A rain day watered this one', offLabel: 'watered by a rain day', grew: 'Your garden grew.', praise: 'Done. Nicely grown.', keep: 'it’s yours to keep', take: 'Plant it',
    w: { list: 'Maybe list', tab: 'Maybe', listSays: 'Want something? Park it here first, then decide. The more it costs, the longer it waits.', park: 'Park it', instead: 'Park it instead', held: 'Parked', isHeld: 'is parked', starts: d => `Parking starts on ${d}.`, off: 'let go', sav: 'savings', Sav: 'Savings', would: x => `If you stopped here, your savings would be ${x} next month.`,
      money: 'Where it goes', week: 'This week’s challenge', think: ['Think over one thing before buying it', 'Add it to your Maybe list.'], bell: 'Want a nudge at 8:30 pm?', bellName: '8:30 pm reminder', bellOn: 'Your 8:30 pm nudge is on', badges: ['Glad I did', 'Sorter', 'Slept on it', 'Money left over', 'Let it go', 'Looked back'], pay: { full: 'Full bloom', most: 'Nearly in bloom', goal: 'Big harvest', owed: 'Borrowed ahead' }, pick: m => `Pick one thing for ${m}`,
      hello: n => `Welcome, ${n}`, tPark: 'Want something? Park it', tMoney: 'See where it goes', tBack: 'Look back each month' },
    month: m => `Your ${m} garden`, each: 'One daisy for each.', mark: 'flowers', badge: ['First seed', 'Full bloom'], welcome: 'This garden is yours. Log your spending each day and something grows.', streak: 'Keep the streak, grow trees', streakSays: 'Three days in a row grows your first. Rain days cover the odd day you miss.'
  },
  pets: {
    things: PETS, marks: TREATS, tabs: [['garden', 'Club', 'paw'], ['trees', 'Pets', 'pets']],
    title: n => `${n}’s Kennel Club`, opens: 'Your Kennel Club opens', ready: 'Your Kennel Club is ready', first: 'brings your first pet home', next: 'Next pet', stay: 'Pets you bring home stay for good.', all: 'Your pets',
    off: 'nap day', covers: 'covers', covered: 'A nap day covered this one', offLabel: 'covered by a nap day', grew: 'Your pets got a treat.', praise: 'Done. Treats all round.', keep: 'now this one lives with you', take: 'Bring it home',
    w: { list: 'Leash list', tab: 'Leash', listSays: 'Want something? Put it on the leash first, then decide. The more it costs, the longer it waits.', park: 'Leash it', instead: 'Leash it instead', held: 'On the leash', isHeld: 'goes on the leash', starts: d => `The leash is ready on ${d}.`, off: 'let off the leash', sav: 'treat jar', Sav: 'Treat jar', would: x => `If you stopped here, your treat jar would hold ${x} next month.`,
      money: 'The money trail', week: 'This week’s trick', think: ['Put one thing on the leash before buying it', 'Add it to your Leash list.'], bell: 'Ring the dinner bell at 8:30 pm?', bellName: 'Dinner bell at 8:30 pm', bellOn: 'Your 8:30 pm dinner bell is on', badges: ['Good taste', 'Sharp nose', 'Good sit', 'Treats saved', 'Off the leash', 'Did the rounds'], pay: { full: 'Best in show', most: 'Runner-up', goal: 'Fetched it', owed: 'Borrowed some treats' }, pick: m => `Teach one new trick in ${m}`,
      hello: n => `Welcome, Pet Parent ${n}`, tPark: 'Want something? Leash it', tMoney: 'Follow the money trail', tBack: 'Do the rounds each month' },
    month: m => `Your ${m} at the club`, each: 'One bone for each.', mark: 'treats', badge: ['First paw print', 'Full house'], welcome: 'This Kennel Club is yours. Log your spending each day and your pets get a treat.', streak: 'Keep the streak, bring pets home', streakSays: 'Three days in a row brings your first. Nap days cover the odd day you miss.'
  }
};
