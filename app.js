// Money garden. State lives on the phone and syncs to the family sheet when online.
{
const CFG = window.CONFIG || {};
const KEY = 'money-garden-1';
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const rs = n => '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 });
const pad = n => String(n).padStart(2, '0');
const today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const mName = m => MONTHS[+m.slice(5) - 1];
const mLen = m => new Date(+m.slice(0, 4), +m.slice(5), 0).getDate();
const mAdd = (m, n) => { const d = new Date(+m.slice(0, 4), +m.slice(5) - 1 + n, 1); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };
const dow = d => (new Date(d + 'T12:00').getDay() + 6) % 7;
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const dayName = d => d === today() ? 'Today' : d === addDays(today(), -1) ? 'Yesterday' : `${DAYS[dow(d)]} ${+d.slice(8)} ${mName(d.slice(0, 7))}`;
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const sum = a => a.reduce((x, y) => x + y, 0);
const OPENS = CFG.DEMO ? '2000-01-01' : START;
const soon = () => today() < OPENS;
const shortDay = d => `${+d.slice(8)} ${mName(d.slice(0, 7))}`;
const readyOn = x => addDays(x.on, waitDays(x.amt));

let S = { code: '', me: null, entries: {}, out: {}, parks: {}, outParks: {}, picks: {}, seen: [], kids: [] };
let V = { tab: 'garden', month: today().slice(0, 7), span: 'month', kid: 0, fresh: null, freshTree: null, draft: null, err: '' };
let demoDad = null;

if (!CFG.DEMO) try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
delete S.maybe; // the old list was private to the phone, so it is never uploaded
const parked = () => Object.values(S.parks).sort((a, b) => a.on < b.on ? 1 : -1);
const save = () => { if (!CFG.DEMO) try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

/* ---------- facts drawn from the entries ---------- */
const live = () => Object.values(S.entries).filter(e => !e.del);
const isWant = e => CATS[e.cat] && !CATS[e.cat].need;
const inMonth = m => live().filter(e => e.d.startsWith(m));
const wantsOn = d => sum(live().filter(e => e.d === d && isWant(e)).map(e => e.amt));
const wantsIn = m => sum(inMonth(m).filter(isWant).map(e => e.amt));

function bed(m) {
  const st = streakOf(live(), today()), t = today(), wants = {};
  inMonth(m).filter(isWant).forEach(e => { (wants[e.d] = wants[e.d] || {})[e.cat] = (wants[e.d][e.cat] || 0) + e.amt; });
  const logged = new Set(inMonth(m).filter(e => e.by === 'self').map(e => e.d));
  const first = Object.keys(st.done).sort()[0] || (soon() ? OPENS : t);
  return Array.from({ length: mLen(m) }, (_, i) => {
    const d = `${m}-${pad(i + 1)}`, w = wants[d];
    const kind = logged.has(d) ? (w ? Object.keys(w).sort((a, b) => w[b] - w[a])[0] : 'quiet')
      : d > t || d < first ? 'future' : d === t || (d === addDays(t, -1) && st.yesterdayOpen) ? 'open' : st.rained[d] ? 'rain' : 'missed';
    const says = { future: d > t || soon() ? 'to come' : 'before you started', open: 'ready to log', rain: 'watered by a rain day', missed: 'nothing logged' }[kind] || FLOWERS[kind].name;
    return { n: d, kind, fresh: V.fresh === d, label: `${i + 1} ${mName(m)}, ${says}` };
  });
}
const monday = d => addDays(d, -dow(d));
const weekDays = () => Array.from({ length: 7 }, (_, i) => addDays(monday(today()), i));
const quietDays = list => { const done = streakOf(live(), today()).done; return list.filter(d => done[d] && !wantsOn(d)).length; };
const monthDays = m => Array.from({ length: mLen(m) }, (_, i) => `${m}-${pad(i + 1)}`);

function challenge() {
  const week = weekDays(), n = Math.floor(Date.parse(week[0]) / 6048e5) % 4;
  const done = streakOf(live(), today()).done;
  const list = [
    { t: 'Three days with no wants', n: 3, at: quietDays(week), p: 'Metro and lunch don’t count.' },
    { t: 'Think over one thing before buying it', n: 1, at: parked().filter(x => x.on >= week[0]).length, p: 'Add it to your Maybe list.' },
    { t: 'Log all seven days', n: 7, at: week.filter(d => done[d]).length, p: 'Days with no spending count too.' },
    { t: 'Four days with no wants', n: 4, at: quietDays(week), p: 'Metro and lunch don’t count.' }
  ];
  const c = list[n]; c.at = Math.min(c.at, c.n); return c;
}

function badges() {
  const st = streakOf(live(), today()), mine = live().filter(e => e.by === 'self');
  const past = [...new Set(mine.map(e => e.d.slice(0, 7)))].filter(m => m < today().slice(0, 7));
  const days = Object.keys(st.done).sort(); let run = 0, bestRun = 0, prev = '';
  days.forEach(d => { run = wantsOn(d) ? 0 : (addDays(prev || '2000-01-01', 1) === d ? run + 1 : 1); bestRun = Math.max(bestRun, run); prev = d; });
  const gone = parked().filter(x => x.end);
  return [
    ['First seed', 'Log your first day', days.length > 0, '#5AC8FA'],
    ['Three quiet days', 'Three days in a row with no wants', bestRun >= 3, '#7BD08F'],
    ['Sorter', 'Sort 25 spends into needs and wants', mine.filter(e => e.amt > 0).length >= 25, '#FFB169'],
    ['Slept on it', 'Wait out a parked want before deciding', gone.some(x => x.endOn >= readyOn(x)), '#F58BB2'],
    ['Full bloom', 'Log every day of a month', past.some(m => monthDays(m).every(d => st.done[d])), '#FFD84D'],
    ['Within reach', `Finish a month within ${rs(S.me.allowance)} of wants`, past.some(m => wantsIn(m) <= S.me.allowance), '#9DB0FF'],
    ['Let it go', 'Skip ₹500 of maybes', sum(gone.filter(x => x.end === 'skip').map(x => x.amt)) >= 500, '#C9A2F5'],
    ['Looked back', 'Finish a monthly recap', S.seen.length > 0, '#8FE0D0']
  ].map(b => ({ name: b[0], how: b[1], got: b[2], color: b[3] }));
}
const treeName = t => S.me && S.me.german ? t.de : t.en;

/* ---------- saving and syncing ---------- */
function put(e) {
  e.v = Date.now(); S.entries[e.id] = e; S.out[e.id] = e.v; save(); sync();
}
function log(cat, amt, d, qr, note) {
  const before = streakOf(live(), today()).best;
  const e = { id: newId(), p: S.me.id, d, amt, cat, by: S.me.role === 'dad' ? 'dad' : 'self', qr: !!qr, c: today(), del: false, note: note || '' };
  put(e);
  const st = streakOf(live(), today());
  V.fresh = d; V.month = d.slice(0, 7);
  const tree = TREES.find(t => t.days > before && t.days <= st.best);
  V.freshTree = tree ? tree.days : null;
  return { e, tree, st };
}
let busy = false, again = false;
async function sync() {
  if (CFG.DEMO || !S.code || !CFG.API) return;
  if (busy) { again = true; return; }
  busy = true;
  const sent = Object.assign({}, S.out), sentParks = Object.assign({}, S.outParks);
  try {
    const r = await fetch(CFG.API, { method: 'POST', body: JSON.stringify({ code: S.code, push: Object.keys(sent).map(id => S.entries[id]).filter(Boolean), parks: Object.keys(sentParks).map(id => S.parks[id]).filter(Boolean) }) });
    const j = await r.json();
    if (!j.ok) throw new Error(j.error || 'server');
    Object.keys(sent).forEach(id => { if (S.out[id] === sent[id]) delete S.out[id]; });
    const next = {};
    j.entries.forEach(e => { next[e.id] = e; });
    Object.keys(S.out).forEach(id => { if (S.entries[id]) next[id] = S.entries[id]; });
    Object.keys(sentParks).forEach(id => { if (S.outParks[id] === sentParks[id]) delete S.outParks[id]; });
    const parks = {};
    (j.parks || []).forEach(x => { parks[x.id] = x; });
    Object.keys(S.outParks).forEach(id => { if (S.parks[id]) parks[id] = S.parks[id]; });
    S.parks = parks;
    S.entries = next; S.me = j.me; S.kids = j.kids || []; V.err = '';
    save();
    if (!$('dialog[open]') && !(V.tab === 'maybe' && $('#mName') && ($('#mName').value || $('#mAmt').value))) draw();
    return true;
  } catch (e) {
    V.err = e.message === 'code' ? 'code' : 'offline';
    return false;
  } finally {
    busy = false;
    if (again) { again = false; sync(); }
  }
}

/* ---------- shared pieces ---------- */
const barList = (cats, max, kind) => `<div class="bars">${cats.map(([c, a]) => `<div class="bar">${ICONS[c]}<span>${CATS[c].name}</span><b>${rs(a)}</b><span class="t"><i class="fill-${kind}" style="width:${Math.max(1, a / max * 100)}%"></i></span></div>`).join('')}</div>`;

function moneyCards(months, m, span, allowance) {
  const tot = {};
  Object.keys(months).filter(k => span === 'year' ? k.slice(0, 4) === m.slice(0, 4) : k === m).forEach(k => Object.keys(months[k]).forEach(c => { tot[c] = (tot[c] || 0) + months[k][c]; }));
  const fees = span === 'month' ? tot.fees || 0 : 0;
  const pairs = Object.entries(tot).filter(([c]) => span === 'year' || !CATS[c].yearly).sort((a, b) => b[1] - a[1]);
  const need = pairs.filter(([c]) => CATS[c].need), want = pairs.filter(([c]) => !CATS[c].need);
  const n = sum(need.map(p => p[1])), w = sum(want.map(p => p[1])), max = Math.max(1, ...pairs.map(p => p[1]));
  if (!pairs.length) return `<div class="card"><h2>Nothing here yet</h2><p class="soft">Spending shows up as soon as it is logged.</p>${fees ? `<p>Fees of ${rs(fees)} are in the year view.</p>` : ''}</div>`;
  return `<div class="card"><h2>${rs(n + w)} in all</h2>
      <div class="split" role="img" aria-label="Needs ${rs(n)}, wants ${rs(w)}">${n ? `<i class="fill-need" style="flex:${n}"></i>` : ''}${w ? `<i class="fill-want" style="flex:${w}"></i>` : ''}</div>
      <div class="row between"><b class="need">Needs ${rs(n)}</b><b class="want">Wants ${rs(w)}</b></div>
      ${fees ? `<p class="soft">Fees of ${rs(fees)} are in the year view, so they don’t drown out the month.</p>` : ''}</div>
    <div class="card"><div class="row between"><h2>Wants</h2>${span === 'month' ? `<span class="soft">${rs(w)} of ${rs(allowance)}</span>` : ''}</div>
      ${want.length ? barList(want, max, 'want') : '<p class="soft">No wants logged.</p>'}</div>
    <div class="card"><h2>Needs</h2>${need.length ? barList(need, max, 'need') : '<p class="soft">No needs logged.</p>'}</div>`;
}
const monthBar = () => {
  const y = V.span === 'year', label = y ? V.month.slice(0, 4) : `${mName(V.month)} ${V.month.slice(0, 4)}`;
  const nowM = today().slice(0, 7), last = y ? V.month.slice(0, 4) >= nowM.slice(0, 4) : V.month >= nowM;
  return `<div class="seg"><button data-a="span" data-v="month" aria-pressed="${!y}">Month</button><button data-a="span" data-v="year" aria-pressed="${y}">Year</button></div>
  <div class="row between"><button class="icon" data-a="month" data-v="-1" aria-label="Earlier">${ICONS.back}</button><h2>${label}</h2><button class="icon" data-a="month" data-v="1" aria-label="Later" ${last ? 'disabled style="opacity:.25"' : ''}>${ICONS.next}</button></div>`;
};

/* ---------- screens for her ---------- */
function gardenScreen() {
  const t = today(), m = t.slice(0, 7), st = streakOf(live(), t), next = TREES.find(x => x.days > st.best);
  const sky = skyFor(new Date().getHours()), w = wantsIn(m), pick = pickState(m);
  const last = mAdd(m, -1), recapDue = +t.slice(8) <= 7 && !S.seen.includes(last) && inMonth(last).some(e => e.by === 'self');
  const quick = quickPicks();
  return `<section class="scene" style="background:${sky.sky};color:${sky.ink}">
    ${gardenArt({ days: bed(m), best: st.best, next, sky, fresh: V.freshTree })}
    <header><div><h1>${esc(S.me.name)}’s garden</h1><div class="streak">${FLAME}<span>${st.cur ? `${plural(st.cur, 'day')} in a row` : soon() ? `Opens on ${shortDay(OPENS)}` : 'Log today to start a streak'}</span></div></div>
    ${S.me.role === 'dad' ? '' : `<button class="icon" data-a="settings" aria-label="Settings" style="margin-top:-6px;margin-right:-10px">${ICONS.gear}</button>`}</header></section>
  <section class="panel">
    ${CFG.DEMO ? '<div class="row between"><span class="soft">Preview with made-up numbers</span><button class="link" data-a="swap">See Dad’s view</button></div>' : ''}
    ${recapDue ? `<button class="btn" style="background:#FFD84D;color:var(--ink)" data-a="recap" data-v="${last}">Your ${mName(last)} recap is ready</button>` : ''}
    ${st.yesterdayOpen ? `<div class="card row between" style="display:flex"><span>Yesterday is still open.</span><button class="link" data-a="log" data-v="${addDays(t, -1)}">Add it</button></div>` : ''}
    ${soon() ? `<div class="card"><h2>Your garden opens on ${shortDay(OPENS)}</h2><p>Log every day from then on, even the days you spend nothing. Three days in a row grows your first tree.</p></div>` : `<div style="display:grid;gap:10px"><button class="btn" data-a="log">${st.today ? 'Log another spend' : 'Log today’s spending'}</button>
    ${st.today ? '' : `<button class="btn alt" data-a="nothing" data-v="${t}">I spent nothing today</button>`}</div>`}
    ${quick.length ? `<div class="chips">${quick.map(q => `<button class="chip" data-a="quick" data-v="${q.cat}|${q.amt}">${ICONS[q.cat]}${CATS[q.cat].name} ${rs(q.amt)}</button>`).join('')}</div>` : ''}
    <div class="card"><div class="row between"><h3>Wants in ${mName(m)}</h3><b>${rs(w)}</b></div>
      <div class="meter"><i style="width:${Math.min(100, w / S.me.allowance * 100)}%"></i></div>
      <p class="soft">${w <= S.me.allowance ? `${rs(S.me.allowance - w)} of your ${rs(S.me.allowance)} is still yours.` : `${rs(w - S.me.allowance)} past your ${rs(S.me.allowance)}. Worth a look at where it went.`}</p></div>
    ${next ? `<div class="card"><div class="row between"><h3>Next tree: ${treeName(next)}</h3><span class="soft">${st.cur} of ${next.days} days</span></div><div class="meter" style="background:var(--need-bg)"><i class="fill-need" style="width:${Math.min(100, st.cur / next.days * 100)}%"></i></div>
      <p class="soft">${st.rain ? `${plural(st.rain, 'rain day')} saved. Each one waters a day you miss.` : 'Seven days in a row earns a rain day, which waters a day you miss.'}</p></div>` : ''}
    ${pick ? `<div class="card"><h3>Your plan for ${mName(m)}</h3><p>${pick.label}</p><p class="soft">${pick.at}</p></div>` : ''}
  </section>`;
}
function quickPicks() {
  const from = addDays(today(), -30), n = {};
  live().filter(e => e.by === 'self' && e.amt > 0 && e.d >= from && !e.qr).forEach(e => { const k = e.cat + '|' + e.amt; n[k] = (n[k] || 0) + 1; });
  return Object.entries(n).filter(x => x[1] > 1).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k]) => ({ cat: k.split('|')[0], amt: +k.split('|')[1] }));
}
function entryRow(e) {
  const k = CATS[e.cat].need ? 'need' : 'want', dad = S.me.role === 'dad', note = e.note;
  const tag = e.by === 'dad' ? (dad ? 'Added by you' : 'Added by Dad') : e.qr ? (dad ? 'You paid' : 'Dad paid') : '';
  return `<div class="entry"><span class="icon tint-${k}">${ICONS[e.cat] || ICONS.garden}</span><div>${CATS[e.cat].name}${note || tag ? `<small>${esc([note, tag].filter(Boolean).join(', '))}</small>` : ''}</div>${e.amt ? `<b>${rs(e.amt)}</b>` : ''}${e.by === (dad ? 'dad' : 'self') ? `<button class="icon" style="background:none" data-a="del" data-v="${esc(e.id)}" aria-label="Delete ${CATS[e.cat].name}">${ICONS.close}</button>` : ''}</div>`;
}
function moneyScreen() {
  const list = inMonth(V.month).sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : (b.v || 0) - (a.v || 0));
  let last = '';
  return `<section class="wrap"><h1>Where it goes</h1>${monthBar()}
    ${moneyCards(totalsOf(live()), V.month, V.span, S.me.allowance)}
    ${V.span === 'month' ? insight(V.month) : ''}
    ${V.span === 'month' && list.length ? `<button class="btn" data-a="recap" data-v="${V.month}">See the ${mName(V.month)} recap</button>
    <div class="card" style="gap:4px"><h2>Every entry</h2><p class="soft">Dad can see these too.</p>${list.map(e => { const h = e.d !== last ? `<div class="day">${dayName(e.d)}</div>` : ''; last = e.d; return h + entryRow(e); }).join('')}</div>` : ''}</section>`;
}
function topWant(m) {
  const t = {}; inMonth(m).filter(isWant).forEach(e => { t[e.cat] = t[e.cat] || { cat: e.cat, amt: 0, n: 0 }; t[e.cat].amt += e.amt; t[e.cat].n++; });
  return Object.values(t).sort((a, b) => b.amt - a.amt);
}
function insight(m) {
  const a = topWant(m)[0];
  if (!a || a.n < 2) return '';
  const each = Math.round(a.amt / a.n);
  return `<div class="card" style="background:#FFD84D"><h3>${CATS[a.cat].name}, ${a.n} times, about ${rs(each)} each</h3><p>One fewer each week would leave you about ${rs(each * 52)} over a year.</p></div>`;
}
const hex = (color, got) => `<svg viewBox="0 0 80 88" aria-hidden="true"><path d="M40 3L76 23V65L40 85L4 65V23Z" fill="${got ? color : '#D9D8EC'}"/>${got ? '<path d="M23 45L35 57L58 32" fill="none" stroke="#1B1A3A" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' : '<rect x="28" y="42" width="24" height="19" rx="4" fill="#8B8AA8"/><path d="M32 42V36a8 8 0 0 1 16 0V42" fill="none" stroke="#8B8AA8" stroke-width="4"/>'}</svg>`;
function treesScreen() {
  const st = streakOf(live(), today()), c = challenge(), b = badges();
  return `<section class="hero"><div class="row between"><div><div class="count">${st.cur}</div><h1 style="margin-top:8px">${st.cur === 1 ? 'day' : 'days'} in a row</h1></div>${FLAME}</div>
    <p style="color:#D6D4F5">Longest: ${plural(st.best, 'day')}. Trees you grow stay for good.</p></section>
  <section class="wrap">
    <div class="card" style="background:#FF8A3D"><b>This week’s challenge</b><h2>${c.t}</h2><div class="steps">${Array.from({ length: c.n }, (_, i) => `<i class="${i < c.at ? 'on' : ''}"></i>`).join('')}</div><p>${c.at >= c.n ? 'Done. Nicely grown.' : `${c.at} of ${c.n}. ${c.p}`}</p></div>
    <h2>Your trees</h2>
    <div class="grove">${TREES.map(t => { const got = t.days <= st.best; return `<div class="tree ${got ? '' : 'locked'}"><svg viewBox="-50 -120 100 124" aria-hidden="true">${treeArt(t)}</svg>${treeName(t)}<small>${got && S.me.german && t.en !== t.de ? t.en : plural(t.days, 'day')}</small></div>`; }).join('')}</div>
    <div class="card"><div class="row between"><h2>Badges</h2><span class="soft">${b.filter(x => x.got).length} of ${b.length}</span></div>
    ${b.map(x => `<div class="badge ${x.got ? '' : 'locked'}">${hex(x.color, x.got)}<div><b>${x.name}</b><small>${x.how}</small></div></div>`).join('')}</div></section>`;
}
function maybeScreen() {
  const all = parked(), open = all.filter(x => !x.end), kept = sum(all.filter(x => x.end === 'skip').map(x => x.amt)), t = today(), f = V.park || { name: '', amt: '' };
  return `<section class="wrap"><h1>Maybe list</h1><p>Want something? Park it here first, then decide. The more it costs, the longer it waits.</p>
    <p class="chip" style="background:var(--need-bg)">Dad can see this list.</p>
    <form class="card" id="maybeForm"><label>What is it?<input type="text" id="mName" maxlength="40" autocomplete="off" value="${esc(f.name)}" required></label><label>Price in rupees<input type="number" id="mAmt" inputmode="decimal" min="1" max="500000" step="any" value="${esc(f.amt || '')}" required></label><p class="soft" id="mWait">${f.amt ? `Parked for ${plural(waitDays(f.amt), 'day')}.` : ''}</p><button class="btn" ${soon() ? 'disabled' : ''}>${soon() ? `Opens on ${shortDay(OPENS)}` : 'Park it'}</button></form>
    ${open.map(x => {
      const on = readyOn(x), ready = on <= t, days = Math.round(x.amt / S.me.allowance * 30);
      return `<div class="card"><div class="row between"><h2>${esc(x.name)}</h2><b>${rs(x.amt)}</b></div>
      <p>${days < 1 ? 'Less than a day of your wants money.' : days <= 60 ? `That is ${plural(days, 'day')} of your wants money.` : `That is about ${Math.round(x.amt / S.me.allowance)} months of your wants money.`}</p>
      ${ready ? `<p><b>The wait is over. Still want it?</b></p><div class="row"><button class="btn line" data-a="skip" data-v="${esc(x.id)}">Let it go</button><button class="btn" data-a="bought" data-v="${esc(x.id)}">I bought it</button></div>`
      : `<p><b>Parked until ${DAYS[dow(on)]} ${shortDay(on)}.</b></p><button class="btn line" data-a="skip" data-v="${esc(x.id)}">Let it go</button><button class="link" style="text-align:center" data-a="bought" data-v="${esc(x.id)}">I already bought it</button>`}</div>`;
    }).join('')}
    ${kept ? `<div class="card" style="background:#7BD08F"><h2>${rs(kept)} let go</h2><p>Money you thought about and kept.</p></div>` : ''}
    <div class="card"><h2>How long things wait</h2>${TIERS.map(x => `<div class="row between"><span>${x.name}</span><b>${plural(x.days, 'day')}</b></div>`).join('')}</div></section>`;
}
function dadParks(k) {
  const t = today(), all = (k.parks || []).slice().sort((a, b) => a.on < b.on ? 1 : -1);
  const open = all.filter(x => !x.end), done = all.filter(x => x.end && x.endOn >= addDays(t, -30));
  const row = (x, says) => `<div class="row between" style="min-height:48px"><div><b>${esc(x.name)}</b><small class="soft" style="display:block;font-size:14px">${says}</small></div><b>${rs(x.amt)}</b></div>`;
  return `<div class="card"><h2>${esc(k.name)}’s Maybe list</h2>${open.length ? open.map(x => { const on = readyOn(x); return row(x, on <= t ? 'Ready to decide' : `Parked until ${DAYS[dow(on)]} ${shortDay(on)}`); }).join('') : '<p class="soft">Nothing parked right now.</p>'}
    ${done.length ? `<div class="day">Decided in the last 30 days</div>${done.map(x => row(x, `${x.end === 'skip' ? 'Let it go' : x.endOn < readyOn(x) ? 'Bought before the wait ended' : 'Bought after waiting'}, ${shortDay(x.endOn)}`)).join('')}` : ''}</div>`;
}

/* ---------- Dad's screen: totals only ---------- */
function dadScreen() {
  const k = S.kids[V.kid] || S.kids[0];
  if (!k) return '<section class="wrap"><h1>No one here yet</h1><p>Add the girls in the People tab of the sheet.</p></section>';
  const list = V.span === 'month' ? inMonth(V.month).filter(e => e.p === k.id).sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : (b.v || 0) - (a.v || 0)) : [];
  let last = '';
  return `<section class="wrap">${CFG.DEMO ? '<div class="row between"><span class="soft">Preview with made-up numbers</span><button class="link" data-a="swap">' + esc(demoDad.me.name) + '’s view</button></div>' : ''}<div class="row between"><h1>The girls’ gardens</h1><button class="icon" data-a="settings" aria-label="Settings">${ICONS.gear}</button></div>
    <div class="seg">${S.kids.map((x, i) => `<button data-a="kid" data-v="${i}" aria-pressed="${x === k}">${esc(x.name)}</button>`).join('')}</div>
    <div class="card row between" style="display:flex;background:#221F4F;color:#fff"><div><h2>${plural(k.streak.cur, 'day')} in a row</h2><p style="color:#D6D4F5">${k.streak.today ? 'Logged today' : 'Not logged yet today'}. Longest: ${k.streak.best}.</p></div>${FLAME}</div>
    ${soon() ? `<div class="card"><p>Logging opens for everyone on ${shortDay(OPENS)}.</p></div>` : `<button class="btn" data-a="log">Add a need for ${esc(k.name)}</button>`}
    ${dadParks(k)}
    ${monthBar()}${moneyCards(k.months, V.month, V.span, k.allowance)}
    ${list.length ? `<div class="card" style="gap:4px"><h2>Every entry</h2>${list.map(e => { const h = e.d !== last ? `<div class="day">${dayName(e.d)}</div>` : ''; last = e.d; return h + entryRow(e); }).join('')}</div>` : ''}
    <p class="soft">${esc(k.name)}’s app tells her you can see her entries, notes and Maybe list. Only she can change what she logged.</p></section>`;
}

/* ---------- logging ---------- */
const DAD_CATS = ['health', 'books', 'fees', 'lunch', 'metro', 'ride', 'otherneed'];
function openLog(d, amt, maybe, name) {
  V.draft = { d: d || today(), s: amt ? String(amt) : '', step: 1, qr: false, maybe: maybe || null, note: name || '' };
  drawLog(); openSheet();
}
function drawLog() {
  const f = V.draft, dad = S.me.role === 'dad', kid = dad && (S.kids[V.kid] || S.kids[0]), y = addDays(today(), -1);
  const head = t => `<div class="row between"><button class="icon" data-a="${f.step === 2 ? 'step1' : 'close'}" aria-label="${f.step === 2 ? 'Back' : 'Close'}">${f.step === 2 ? ICONS.back : ICONS.close}</button><h2>${t}</h2><span class="icon"></span></div>`;
  const cat = c => `<button class="tint-${CATS[c].need ? 'need' : 'want'}" data-a="cat" data-v="${c}">${ICONS[c]}${CATS[c].name}</button>`;
  $('#sheet').innerHTML = `<div class="sheet">` + (f.step === 1
    ? head(dad ? `A need for ${esc(kid.name)}` : 'How much?') + `<div class="amount ${f.s ? '' : 'zero'}" aria-live="polite">₹${f.s ? esc(f.s.replace(/^\d+/, x => (+x).toLocaleString('en-IN'))) : '0'}</div>
      <div class="row" style="justify-content:center">${[[today(), 'Today'], [y, 'Yesterday']].concat(![today(), y].includes(f.d) ? [[f.d, dayName(f.d)]] : []).filter(([v]) => v >= OPENS).map(([v, l]) => `<button class="chip" data-a="when" data-v="${v}" aria-pressed="${f.d === v}">${l}</button>`).join('')}</div>
      <div class="keys">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'x'].map(k => `<button data-a="key" data-v="${k}" ${k === 'x' ? 'aria-label="Delete digit"' : ''}>${k === 'x' ? ICONS.del : k}</button>`).join('')}</div>
      <button class="btn" data-a="step2" ${+f.s > 0 ? '' : 'disabled'}>Next</button>`
    : head(`${rs(+f.s)} on what?`) + `<label>Note (optional, ${dad ? `${esc(kid.name)} can see it` : 'Dad can see it'})<input type="text" id="note" maxlength="60" autocomplete="off" value="${esc(f.note)}"></label>
      ${dad ? `<div class="cats">${DAD_CATS.map(cat).join('')}</div>` : `<label class="check"><input type="checkbox" id="qr" ${f.qr ? 'checked' : ''}>Dad paid</label>
      <h3 class="need">Needs</h3><div class="cats">${['metro', 'ride', 'lunch', 'health', 'books', 'otherneed'].map(cat).join('')}</div>
      <h3 class="want">Wants</h3>${+f.s > 200 && !f.maybe ? `<div class="card" style="background:#FFD84D"><b>Not bought it yet?</b><p>A want of ${rs(+f.s)} is parked for ${plural(waitDays(+f.s), 'day')} first.</p><button class="btn" data-a="parkit">Park it instead</button></div>` : ''}<div class="cats">${['food', 'shopping', 'fun', 'gifts', 'otherwant'].map(cat).join('')}</div>`}`) + `</div>`;
}
const openSheet = () => { const s = $('#sheet'); if (!s.open) s.showModal(); s.scrollTop = 0; };
const closeAll = () => document.querySelectorAll('dialog[open]').forEach(d => d.close());

let toastTimer;
function toast(text, undo) {
  const t = $('#toast');
  t.innerHTML = `<span>${esc(text)}</span>${undo ? `<button data-a="undo" data-v="${esc(undo)}">Undo</button>` : ''}`;
  t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 6000);
}
function finish(cat, amt, d, qr, note) {
  const dad = S.me.role === 'dad';
  if (dad) return finishDad(cat, amt, d, note);
  const first = !streakOf(live(), today()).done[d];
  const r = log(cat, amt, d, qr, note);
  V.tab = 'garden'; closeAll(); draw(); scrollTo(0, 0);
  if (r.tree) celebrate(r.tree);
  else toast(first && r.st.done[d] ? `Day ${r.st.cur}. Your garden grew.` : `${CATS[cat].name}${amt ? ' ' + rs(amt) : ''} saved.`, r.e.id);
  V.fresh = null; V.freshTree = null;
}
function finishDad(cat, amt, d, note) {
  const k = S.kids[V.kid] || S.kids[0], e = { id: newId(), p: k.id, d, amt, cat, by: 'dad', qr: false, c: today(), del: false, note: note || '' };
  bump(k, e, 1); put(e); V.month = d.slice(0, 7); closeAll(); draw();
  toast(`${CATS[cat].name} ${rs(amt)} added for ${k.name}.`, e.id);
}
const bump = (k, e, sign) => { const m = e.d.slice(0, 7), o = k.months[m] = k.months[m] || {}; o[e.cat] = (o[e.cat] || 0) + sign * e.amt; if (o[e.cat] <= 0) delete o[e.cat]; };
function remove(id) {
  const e = S.entries[id]; if (!e) return;
  if (S.me.role === 'dad') { const k = S.kids.find(x => x.id === e.p); if (k) bump(k, e, -1); }
  V.gone = Object.assign({}, e, { del: true }); put(V.gone); draw();
}
function celebrate(t) {
  $('#sheet').innerHTML = `<div class="sheet" style="text-align:center;background:#BDE4FF"><svg viewBox="-60 -128 120 136" style="width:220px;margin:12px auto 0;display:block" aria-hidden="true"><ellipse cy="2" rx="46" ry="6" fill="#3FA463"/><g class="bloom">${treeArt(t)}</g></svg><h1>${treeName(t)}</h1><p>${S.me.german && t.en !== t.de ? t.en + '. ' : ''}You logged ${t.days} days in a row, and it’s yours to keep.</p><button class="btn" data-a="close">Plant it</button></div>`;
  openSheet();
}

/* ---------- day and settings sheets ---------- */
function daySheet(d) {
  const list = live().filter(e => e.d === d), t = today();
  if (d > t || d < OPENS) return;
  if (!list.length && (d === t || d === addDays(t, -1))) return openLog(d);
  $('#sheet').innerHTML = `<div class="sheet"><div class="row between"><h2>${dayName(d)}</h2><button class="icon" data-a="close" aria-label="Close">${ICONS.close}</button></div>
    ${list.length ? `<div class="card" style="gap:4px">${list.map(entryRow).join('')}</div>` : `<p>${streakOf(live(), t).rained[d] ? 'A rain day watered this one, so your streak carried on.' : 'Nothing logged. You can still add what you spent; it won’t change your streak.'}</p>`}
    <button class="btn" data-a="log" data-v="${d}">Add a spend to this day</button></div>`;
  openSheet();
}
function settingsSheet() {
  const dad = S.me.role === 'dad', wait = Object.keys(S.out).length + Object.keys(S.outParks).length;
  $('#sheet').innerHTML = `<div class="sheet"><div class="row between"><h2>Settings</h2><button class="icon" data-a="close" aria-label="Close">${ICONS.close}</button></div>
    ${dad ? '' : '<div class="card"><h3>What Dad sees</h3><p>Everything you log: each entry with its date, amount and note, your streak, and your Maybe list with what you decide. It’s all saved in the family’s Google Sheet, which Dad owns. He can’t change what you logged in the app.</p></div>'}
    <div class="card"><h3>Saving</h3><p>${CFG.DEMO ? 'This is a preview with made-up numbers. Nothing is saved.' : V.err === 'code' ? 'Your code no longer works. Ask Dad for a new one.' : wait ? `${plural(wait, 'entry').replace('entrys', 'entries')} waiting to sync.` : 'Everything is synced.'}</p>${CFG.DEMO ? '' : '<button class="btn line" data-a="syncnow">Sync now</button>'}</div>
    ${CFG.DEMO ? `<button class="btn" data-a="swap">${dad ? `See ${esc(demoDad.me.name)}’s view` : 'See Dad’s view'}</button>` : '<button class="link" data-a="leave">Use a different code</button>'}</div>`;
  openSheet();
}

/* ---------- monthly recap ---------- */
function pickState(m) {
  const p = S.picks[m]; if (!p || p.k === 'none') return null;
  if (p.k === 'quiet') return { label: 'Have 10 days with no wants.', at: `${quietDays(monthDays(m))} so far.` };
  if (p.k === 'daily') { const done = streakOf(live(), today()).done; return { label: 'Log every day.', at: `${plural(monthDays(m).filter(d => done[d]).length, 'day')} so far.` }; }
  const a = sum(inMonth(m).filter(e => e.cat === p.cat).map(e => e.amt));
  return { label: `Keep ${CATS[p.cat].name} under ${rs(p.x)}.`, at: `${rs(a)} so far.` };
}
function bubbles(list) {
  const R = 116, at = [[122, 122], [262, 232], [80, 282]], fill = ['#F0508C', '#3D5BF0', '#FFFFFF'], ink = ['#1B1A3A', '#FFFFFF', '#1B1A3A'];
  const r = list.map(x => R * Math.sqrt(x.amt / list[0].amt));
  if (r[1]) { const a = .72, g = r[0] + r[1] + 4; at[1] = [Math.min(338 - r[1], 122 + Math.cos(a) * g), 122 + Math.sin(a) * g]; }
  if (r[2]) { const a = 1.9, g = r[0] + r[2] + 4; at[2] = [Math.max(r[2] + 4, 122 + Math.cos(a) * g), 122 + Math.sin(a) * g]; }
  const h = Math.max(...r.map((q, i) => at[i][1] + q + 30));
  return `<svg viewBox="0 0 342 ${Math.ceil(h)}" role="img" aria-label="${list.map(x => `${CATS[x.cat].name} ${rs(x.amt)}`).join(', ')}">${list.map((x, i) => {
    const out = r[i] < 48, y = at[i][1];
    return `<circle cx="${at[i][0]}" cy="${y}" r="${r[i]}" fill="${fill[i]}"/><g text-anchor="middle" transform="translate(${out ? Math.max(62, Math.min(280, at[i][0])) : at[i][0]} ${out ? y + r[i] + 22 : y})" fill="${out ? '#1B1A3A' : ink[i]}">${out ? `<text font-weight="700" font-size="16">${CATS[x.cat].name} ${rs(x.amt)}</text>` : `<text font-family="Bricolage" font-weight="800" font-size="${Math.round(r[i] * .4)}">${rs(x.amt)}</text><text y="22" font-weight="700" font-size="16">${CATS[x.cat].name}</text>`}</g>`;
  }).join('')}</svg>`;
}
function openRecap(m) {
  const list = inMonth(m), st = streakOf(live(), today()), days = monthDays(m), logged = days.filter(d => st.done[d]).length;
  const needs = sum(list.filter(e => !isWant(e) && !CATS[e.cat].yearly).map(e => e.amt)), wants = wantsIn(m), top = topWant(m), nm = mAdd(m, 1), so = m === today().slice(0, 7) ? ' so far' : '';
  const wk = DAYS.map((_, i) => sum(list.filter(e => isWant(e) && dow(e.d) === i).map(e => e.amt))), hi = wk.indexOf(Math.max(...wk)), q = quietDays(days);
  const share = top[0] ? top[0].amt / wants : 0, sky = skyFor(12);
  const say = share > .62 ? `Most of your wants were ${CATS[top[0].cat].name.toLowerCase()}` : share > .45 ? `About half your wants were ${CATS[top[0].cat].name.toLowerCase()}` : top[0] ? `${CATS[top[0].cat].name} was your biggest want` : '';
  const s = [];
  s.push(['#BDE4FF', `<h2>Your ${mName(m)} garden${so}</h2><p>${plural(logged, 'day')} logged out of ${so ? +today().slice(8) : days.length}.</p><div style="margin:0 -24px">${gardenArt({ days: bed(m).map(d => Object.assign({}, d, { fresh: false })), best: st.best, next: null, sky }).replace(/role="button" tabindex="0" data-a="day" data-v="[^"]*"/g, 'role="img"')}</div>`]);
  s.push(['#A6E3BE', `<h2>${needs + wants ? `${Math.round(needs / (needs + wants) * 100)}% went on needs` : 'No spending logged'}</h2><p>Getting to school, eating lunch, staying well. That part is just life.</p>
    <div class="split" style="height:200px"><i class="fill-need" style="flex:${needs || .01}"></i><i class="fill-want" style="flex:${wants || .01}"></i></div>
    <div class="row between"><b class="big" style="font-size:24px">Needs<br>${rs(needs)}</b><b class="big" style="font-size:24px;text-align:end">Wants<br>${rs(wants)}</b></div>`]);
  if (top[0]) {
    s.push(['#FFD84D', `<h2>${say}</h2>${bubbles(top.slice(0, 3))}`]);
    s.push(['#FFB98C', `<h2>${DAYS[hi]}s are your spending day</h2><div class="week">${wk.map((v, i) => `<div>${i === hi ? rs(v) : ''}<i style="height:${v / wk[hi] * 150}px;${i === hi ? 'background:#D42469' : ''}"></i>${DAYS[i].slice(0, 3)}</div>`).join('')}</div><p>${rs(wk[hi])} of your ${rs(wants)} in wants went on ${DAYS[hi]}s.</p>`]);
    const each = Math.round(top[0].amt / top[0].n);
    if (top[0].n > 1) s.push(['#FFD9E6', `<h2>One fewer a week is ${rs(each * 52)} a year</h2><p>You bought ${CATS[top[0].cat].name.toLowerCase()} ${top[0].n} times, at about ${rs(each)} each. Small and often adds up quietly.</p><p>If those were worth it, great. If a few weren’t, now you know what they cost.</p><svg viewBox="0 0 342 214" role="img" aria-label="52 flowers, one for each week">${Array.from({ length: 52 }, (_, i) => `<g transform="translate(${14 + (i % 13) * 26} ${44 + Math.floor(i / 13) * 50}) scale(1.1)">${FLOWERS[top[0].cat].art}</g>`).join('')}</svg>`]);
  }
  s.push(['#C9D4FF', `<h2>${plural(q, 'day')} with no wants</h2><svg viewBox="0 0 342 ${Math.max(1, Math.ceil(q / 8)) * 48 + 8}" role="img" aria-label="${q} daisies">${Array.from({ length: q }, (_, i) => `<g transform="translate(${28 + (i % 8) * 41} ${48 + Math.floor(i / 8) * 48}) scale(1.15)">${FLOWERS.quiet.art}</g>`).join('')}</svg><p>One daisy for each. Your longest streak is ${plural(st.best, 'day')}.</p>`]);
  const x = top[0] ? Math.max(50, Math.floor(top[0].amt * .8 / 50) * 50) : 0, p = S.picks[nm] || {};
  const opt = (k, l, c, v) => `<button class="pick" data-a="pick" data-v="${nm}|${k}|${c || ''}|${v || ''}" aria-pressed="${p.k === k}">${l}</button>`;
  s.push(['#E3D3FA', `<h2>Pick one thing for ${mName(nm)}</h2><div style="display:grid;gap:10px">${top[0] && x < top[0].amt ? opt('trim', `Keep ${CATS[top[0].cat].name.toLowerCase()} under ${rs(x)}`, top[0].cat, x) : ''}${opt('quiet', 'Have 10 days with no wants')}${opt('daily', 'Log every day')}${opt('none', 'Nothing new, just keep tracking')}</div><p>It’s your plan. You can change it any time.</p>`]);
  const r = $('#recap');
  r.dataset.m = m;
  r.innerHTML = `<div class="ticks" aria-hidden="true">${s.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div><div class="reel" tabindex="0">${s.map(x => `<section class="slide" style="background:${x[0]}">${x[1]}</section>`).join('')}</div>
    <div class="reelnav"><button class="btn alt" data-a="reel" data-v="-1" aria-label="Close recap">${ICONS.close}</button><button class="btn" data-a="reel" data-v="1">Next</button></div>`;
  const reel = r.querySelector('.reel');
  reel.onscroll = () => {
    const i = Math.round(reel.scrollLeft / reel.clientWidth), end = i === s.length - 1;
    r.querySelectorAll('.ticks i').forEach((t, j) => t.classList.toggle('on', j <= i));
    const b = r.querySelectorAll('.reelnav button');
    b[0].innerHTML = i ? ICONS.back : ICONS.close; b[0].setAttribute('aria-label', i ? 'Back' : 'Close recap'); b[1].textContent = end ? 'Done' : 'Next';
  };
  r.showModal(); reel.scrollLeft = 0;
}
function reelBy(n) {
  const r = $('#recap'), reel = r.querySelector('.reel'), i = Math.round(reel.scrollLeft / reel.clientWidth) + n;
  if (i < 0) return r.close();
  if (i >= reel.children.length) { const m = r.dataset.m; if (!S.seen.includes(m)) S.seen.push(m); save(); r.close(); draw(); return; }
  reel.scrollTo({ left: i * reel.clientWidth, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
}

/* ---------- joining ---------- */
function joinScreen() {
  const ready = !!CFG.API;
  return `<div class="join"><form id="join"><h1 style="font-size:40px">Grow something by keeping track</h1><p>${ready ? 'Type the code Dad gave you. You only do this once.' : 'Setup isn’t finished: add the sheet’s address to config.js.'}</p>
    <label>Your code<input type="text" id="code" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="XXXX-XXXX" required ${ready ? '' : 'disabled'}></label>
    <p id="joinErr" role="alert"></p><button class="btn" ${ready ? '' : 'disabled'}>Start my garden</button></form>
    <svg viewBox="0 0 390 230" aria-hidden="true"><path d="M0 90C90 50 180 90 250 78C310 68 350 60 390 66V230H0Z" fill="#5FBB7C"/><path d="M0 150C80 130 200 160 390 134V230H0Z" fill="#3FA463"/><g transform="translate(80 128)">${treeArt(TREES[1])}</g><g transform="translate(300 118) scale(.9)">${treeArt(TREES[8])}</g>${['food', 'quiet', 'shopping', 'fun', 'quiet', 'food', 'gifts'].map((f, i) => `<g transform="translate(${34 + i * 54} ${196 - i % 2 * 12}) scale(1.200)">${FLOWERS[f].art}</g>`).join('')}</svg></div>`;
}

/* ---------- drawing and events ---------- */
function draw() {
  const app = $('#app');
  if (!S.me) { app.innerHTML = joinScreen(); return; }
  if (S.me.role === 'dad') { app.innerHTML = dadScreen(); return; }
  const tabs = [['garden', 'Garden'], ['money', 'Money'], ['trees', 'Trees'], ['maybe', 'Maybe']];
  app.innerHTML = { garden: gardenScreen, money: moneyScreen, trees: treesScreen, maybe: maybeScreen }[V.tab]() +
    `<nav aria-label="Main">${tabs.map(([k, l]) => `<button data-a="tab" data-v="${k}" ${V.tab === k ? 'aria-current="page"' : ''}>${ICONS[k]}${l}</button>`).join('')}</nav>`;
}
const keepNote = () => { const n = $('#note'), q = $('#qr'); if (n) V.draft.note = n.value.trim(); if (q) V.draft.qr = q.checked; };
const ACT = {
  tab: v => { $('#toast').hidden = true; V.park = null; V.tab = v; V.month = today().slice(0, 7); V.span = 'month'; draw(); scrollTo(0, 0); },
  span: v => { V.span = v; draw(); },
  month: v => { V.month = V.span === 'year' ? mAdd(V.month, 12 * v) : mAdd(V.month, +v); if (V.month > today().slice(0, 7)) V.month = today().slice(0, 7); draw(); },
  kid: v => { V.kid = +v; draw(); },
  log: v => soon() ? toast(`Logging starts on ${shortDay(OPENS)}.`) : openLog(v), day: v => daySheet(v),
  nothing: v => finish('none', 0, v), quick: v => finish(v.split('|')[0], +v.split('|')[1], today()),
  when: v => { V.draft.d = v; drawLog(); },
  key: k => { const f = V.draft; if (k === 'x') f.s = f.s.slice(0, -1); else if (k === '.' ? f.s && !f.s.includes('.') : !/\.\d\d$/.test(f.s) && +(f.s + k) <= 500000) f.s = f.s === '0' && k !== '.' ? k : f.s + k; drawLog(); const b = document.querySelector(`[data-a=key][data-v="${k}"]`); if (b) b.focus({ preventScroll: true }); },
  step2: () => { V.draft.step = 2; drawLog(); openSheet(); }, step1: () => { keepNote(); V.draft.step = 1; drawLog(); },
  cat: c => { keepNote(); const f = V.draft; if (f.maybe) endPark(f.maybe, 'buy'); finish(c, +f.s, f.d, f.qr, f.note); },
  close: closeAll, del: id => { closeAll(); remove(id); toast('Entry deleted.', id); },
  undo: id => { const e = S.entries[id] || (V.gone && V.gone.id === id ? V.gone : null); if (e) { if (e.del) { const k = S.me.role === 'dad' && S.kids.find(x => x.id === e.p); if (k) bump(k, e, 1); put(Object.assign({}, e, { del: false })); draw(); } else remove(id); } $('#toast').hidden = true; },
  settings: settingsSheet, recap: openRecap, reel: v => reelBy(+v),
  pick: v => { const p = v.split('|'); S.picks[p[0]] = { k: p[1], cat: p[2], x: +p[3] }; save(); document.querySelectorAll('.pick').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); },
  parkit: () => { keepNote(); V.park = { name: V.draft.note, amt: +V.draft.s }; closeAll(); V.tab = 'maybe'; draw(); scrollTo(0, 0); $('#mName').focus(); },
  skip: id => { endPark(id, 'skip'); draw(); toast('Let go. That money is still yours.'); },
  bought: id => { const x = S.parks[id]; openLog(today(), x.amt, id, x.name); },
  syncnow: async () => { const ok = await sync(); settingsSheet(); toast(ok ? 'Synced.' : 'Couldn’t reach the sheet. Your entries are safe on this phone.'); },
  leave: () => { if (Object.keys(S.out).length + Object.keys(S.outParks).length) return toast('Sync first, so no entries are lost.'); closeAll(); S.code = ''; S.me = null; S.entries = {}; S.parks = {}; S.kids = []; save(); draw(); },
  swap: () => { closeAll(); const h = demoDad; demoDad = S; S = h; if (S.me.role === 'dad') S.entries = Object.assign({}, S.entries, demoDad.entries), S.kids[0] = Object.assign(S.kids[0], { months: totalsOf(Object.values(demoDad.entries).filter(e => !e.del)), streak: streakOf(Object.values(demoDad.entries), today()), parks: Object.values(demoDad.parks) }); V.month = today().slice(0, 7); V.tab = 'garden'; draw(); scrollTo(0, 0); }
};
const putPark = x => { S.parks[x.id] = x; S.outParks[x.id] = Date.now(); save(); sync(); };
const endPark = (id, how) => { const x = S.parks[id]; if (x) putPark(Object.assign({}, x, { end: how, endOn: today() })); };
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-a]');
  if (b && !b.disabled) ACT[b.dataset.a](b.dataset.v);
  else if (ev.target.tagName === 'DIALOG') ev.target.close();
});
document.addEventListener('keydown', ev => {
  if ($('#recap').open && /^Arrow(Left|Right)$/.test(ev.key)) { ev.preventDefault(); reelBy(ev.key === 'ArrowRight' ? 1 : -1); }
  else if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches('g[data-a]')) { ev.preventDefault(); ACT.day(ev.target.dataset.v); }
  else if ($('#sheet').open && V.draft && V.draft.step === 1 && $('.keys') && /^[\d.]$|^Backspace$/.test(ev.key)) ACT.key(ev.key === 'Backspace' ? 'x' : ev.key);
});
document.addEventListener('input', ev => {
  if (ev.target.id === 'mAmt') { const n = +ev.target.value; $('#mWait').textContent = n > 0 ? `Parked for ${plural(waitDays(n), 'day')}.` : ''; }
});
document.addEventListener('submit', async ev => {
  ev.preventDefault();
  if (ev.target.id === 'maybeForm') {
    if (soon()) return toast(`Parking starts on ${shortDay(OPENS)}.`);
    const x = { id: newId(), p: S.me.id, name: $('#mName').value.trim(), amt: +$('#mAmt').value, on: today(), end: '', endOn: '' };
    if (!x.name || !(x.amt > 0 && x.amt <= 500000)) return;
    V.park = null; putPark(x); draw(); toast(`Parked for ${plural(waitDays(x.amt), 'day')}. Dad can see it too.`);
  } else if (ev.target.id === 'join') {
    const btn = ev.target.querySelector('button'); btn.disabled = true; $('#joinErr').textContent = 'Checking…';
    S.code = $('#code').value.trim().toUpperCase();
    if (!await sync()) { S.code = ''; btn.disabled = false; $('#joinErr').textContent = V.err === 'code' ? 'That code doesn’t match. Check it with Dad.' : 'Couldn’t reach the family sheet. Check your internet and try again.'; }
  }
});

if (CFG.DEMO) [S, demoDad] = CFG.DEMO({ today, dow, mAdd }); // sample data, only in the preview
draw();
sync();
let shown = today();
document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (shown !== today()) { shown = today(); V.month = shown.slice(0, 7); if (!$('dialog[open]')) draw(); } sync(); } });
addEventListener('online', sync);
if (!CFG.DEMO && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
}
