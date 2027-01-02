// Money garden. State lives on the phone and syncs to the family sheet when online.
{
const CFG = window.CONFIG || {};
const KEY = 'money-garden-1';
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const rs = n => '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 });
const pad = n => String(n).padStart(2, '0');
let asIf = null; // the welcome tour draws its pictures on a sample day
const today = () => { if (asIf) return asIf; const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const mName = m => MONTHS[+m.slice(5) - 1];
const mLen = m => new Date(+m.slice(0, 4), +m.slice(5), 0).getDate();
const mAdd = (m, n) => { const d = new Date(+m.slice(0, 4), +m.slice(5) - 1 + n, 1); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`; };
const dow = d => (new Date(d + 'T12:00').getDay() + 6) % 7;
const lower = c => CATS[c].name.toLowerCase().replace('jee books', 'JEE Books');
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const dayName = d => d === today() ? 'Today' : d === addDays(today(), -1) ? 'Yesterday' : `${DAYS[dow(d)]} ${+d.slice(8)} ${mName(d.slice(0, 7))}`;
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const sum = a => a.reduce((x, y) => x + y, 0);
const OPENS = CFG.DEMO ? '2000-01-01' : START;
const soon = () => today() < OPENS;
const shortDay = d => `${+d.slice(8)} ${mName(d.slice(0, 7))}`;
const readyOn = x => addDays(x.on, waitDays(x.amt));

let S = { code: '', me: null, entries: {}, out: {}, parks: {}, outParks: {}, picks: {}, seen: [], outState: 0, outReg: {}, regular: [], kids: [], nudge: null, outNudge: null, nudgeNo: false, toured: false, buddy: null, goal: null, outSsc: null, outOk: {}, told: [], share: false, outShare: false, cover: [], ours: true, outOurs: false };
let V = { tab: 'garden', month: today().slice(0, 7), span: 'month', kid: 0, fresh: null, freshTree: null, draft: null, err: '' };
let demoDad = null;

if (!CFG.DEMO) try { S = Object.assign(S, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
delete S.maybe; // the old list was private to the phone, so it is never uploaded
const parked = () => Object.values(S.parks).sort((a, b) => a.on < b.on ? 1 : -1);
const save = () => { if (!CFG.DEMO) try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

/* ---------- facts drawn from the entries ---------- */
const live = () => Object.values(S.entries).filter(e => !e.del);
const isWant = e => CATS[e.cat] && !CATS[e.cat].need;
const waiting = p => waitingOf(live().filter(e => e.p === p));
const inMonth = m => live().filter(e => e.d.startsWith(m));
const wantsOn = d => sum(live().filter(e => e.d === d && isWant(e)).map(e => e.amt));
const wantsIn = m => sum(inMonth(m).filter(isWant).map(e => e.amt));

function bed(m) {
  const st = streakOf(Object.values(S.entries), today()), t = today(), wants = {};
  inMonth(m).filter(isWant).forEach(e => { (wants[e.d] = wants[e.d] || {})[e.cat] = (wants[e.d][e.cat] || 0) + e.amt; });
  const logged = new Set(inMonth(m).filter(e => e.by === 'self').map(e => e.d).concat(Object.keys(st.done)));
  const first = Object.keys(st.done).sort()[0] || (soon() ? OPENS : t);
  return Array.from({ length: mLen(m) }, (_, i) => {
    const d = `${m}-${pad(i + 1)}`, w = wants[d];
    const kind = logged.has(d) ? (w ? Object.keys(w).sort((a, b) => w[b] - w[a])[0] : 'quiet')
      : d > t || d < first ? 'future' : d === t || (d === addDays(t, -1) && st.yesterdayOpen) ? 'open' : st.rained[d] ? 'rain' : 'missed';
    const says = { future: d > t || soon() ? 'to come' : 'before you started', open: 'ready to log', rain: look().offLabel, missed: 'nothing logged' }[kind] || look().marks[kind].name;
    return { n: d, kind, fresh: V.fresh === d, label: `${i + 1} ${mName(m)}, ${says}` };
  });
}
const monday = d => addDays(d, -dow(d));
const weekDays = () => Array.from({ length: 7 }, (_, i) => addDays(monday(today()), i));
const quietDays = list => { const done = streakOf(Object.values(S.entries), today()).done; return list.filter(d => done[d] && !wantsOn(d)).length; };
const monthDays = m => Array.from({ length: mLen(m) }, (_, i) => `${m}-${pad(i + 1)}`);

const picked = list => live().filter(e => e.by === 'self' && isWant(e) && e.note && list.includes(e.d)).length;
function challenge() {
  const week = weekDays(), n = Math.floor(Date.parse(week[0]) / 6048e5) % 4;
  const done = streakOf(Object.values(S.entries), today()).done;
  const list = [
    { t: 'Spend on one thing you’ll really enjoy', n: 1, at: picked(week), p: 'Add a note about why you picked it.' },
    { t: W().think[0], n: 1, at: parked().filter(x => x.on >= week[0]).length, p: W().think[1] },
    { t: 'Log all seven days', n: 7, at: week.filter(d => done[d]).length, p: 'Days with no spending count too.' },
    { t: 'Say why you picked two things', n: 2, at: picked(week), p: 'A few words in the note is enough.' }
  ];
  const c = list[n]; c.at = Math.min(c.at, c.n); return c;
}

function badges() {
  const st = streakOf(Object.values(S.entries), today()), mine = live().filter(e => e.by === 'self');
  const past = [...new Set(mine.map(e => e.d.slice(0, 7)))].filter(m => m < today().slice(0, 7));
  const days = Object.keys(st.done).sort();
  const gone = parked().filter(x => x.end);
  return [
    [look().badge[0], 'Log your first day', days.length > 0, '#5AC8FA'],
    [W().badges[0], 'Note why you picked something you enjoyed', mine.some(e => isWant(e) && e.note), '#7BD08F'],
    [W().badges[1], 'Sort 25 spends into essentials and extras', mine.filter(e => e.amt > 0).length >= 25, '#FFB169'],
    [W().badges[2], 'Wait before deciding on an extra', gone.some(x => x.endOn >= readyOn(x)), '#F58BB2'],
    [W().badges[3], 'End a month with pocket money to save', past.some(m => (myMoney().months[m] || {}).saved > 0), '#9DB0FF'],
    [W().badges[4], 'Decide against ₹500 of extras', sum(gone.filter(x => x.end === 'skip').map(x => x.amt)) >= 500, '#C9A2F5'],
    [W().badges[5], 'Finish a monthly recap', S.seen.length > 0, '#8FE0D0']
  ].map(b => ({ name: b[0], how: b[1], got: b[2], color: b[3] }));
}
// Her own look, or before she joins, the look of the page she opened.
const look = () => LOOKS[S.me ? S.me.theme : document.documentElement.dataset.look] || LOOKS.garden;
const W = () => look().w;
const treeName = t => S.me && S.me.german ? t.de : t.en;

/* ---------- saving and syncing ---------- */
function put(e) {
  e.v = Date.now(); S.entries[e.id] = e; S.out[e.id] = e.v; save(); sync();
}
function log(cat, amt, d, note, pot) {
  const before = streakOf(Object.values(S.entries), today()).best;
  const e = { id: newId(), p: S.me.id, d, amt, cat, by: S.me.role === 'dad' ? 'dad' : 'self', c: today(), del: false, note: note || '', pot: !!pot && !CATS[cat].need };
  const none = cat !== 'none' && live().find(x => x.d === d && x.cat === 'none' && x.by === 'self');
  if (none) put(Object.assign({}, none, { del: true }));
  V.gaveWay = none ? { id: e.id, none } : null;
  put(e);
  const st = streakOf(Object.values(S.entries), today());
  V.fresh = d; V.month = d.slice(0, 7);
  const tree = look().things.find(t => t.days > before && t.days <= st.best);
  V.freshTree = tree ? tree.days : null;
  return { e, tree, st };
}
const keepState = () => { S.outState = Date.now(); save(); sync(); };
// One sync at a time. An iPhone can freeze a request when the app is put away, so each has a time limit,
// and coming back to the app drops a frozen one and starts afresh. Sending an entry twice is harmless: the sheet matches its id.
let busy = null, again = false, stop = null, retry;
const unsent = () => Object.keys(S.out).length + Object.keys(S.outParks).length + Object.keys(S.outReg).length + Object.keys(S.outOk).length + (S.outState ? 1 : 0);
function sync() {
  if (CFG.DEMO || !S.code || !CFG.API) return Promise.resolve();
  if (busy) { again = true; return busy; }
  clearTimeout(retry);
  const mine = busy = syncOnce().then(ok => {
    if (busy !== mine) return ok;
    busy = null;
    if (again) { again = false; return sync(); }
    if (ok === false && V.err !== 'code' && unsent()) retry = setTimeout(sync, 20000);
    return ok;
  });
  return mine;
}
function resync() {
  if (stop) stop.abort();
  busy = null; again = false;
  return sync();
}
async function syncOnce() {
  const code = S.code, ctl = stop = new AbortController(), limit = setTimeout(() => ctl.abort(), 30000);
  const sent = Object.assign({}, S.out), sentParks = Object.assign({}, S.outParks), sentState = S.outState, sentReg = Object.assign({}, S.outReg), sentNudge = S.outNudge, sentOk = Object.assign({}, S.outOk), sentSsc = S.outSsc, family = window.HOME ? HOME.family() : undefined, sentShare = S.share, ours = window.HOME ? HOME.ours() : undefined, sentOurs = S.ours;
  try {
    const ask = () => fetch(CFG.API, { method: 'POST', signal: ctl.signal, body: JSON.stringify({ code, push: Object.keys(sent).map(id => S.entries[id]).filter(Boolean), parks: Object.keys(sentParks).map(id => S.parks[id]).filter(Boolean), state: sentState ? { seen: S.seen, picks: S.picks, buddy: S.buddy, goal: S.goal } : null, regular: Object.values(sentReg), nudge: sentNudge, decide: Object.values(sentOk), ssc: sentSsc || undefined, family, ours, oursOn: S.outOurs ? sentOurs : undefined, trouble: S.trouble || '' }) });
    let r;
    // a phone's first try sometimes drops, so a lost connection gets one more go
    try { r = await ask(); } catch (e) { if (ctl.signal.aborted) throw e; await new Promise(ok => setTimeout(ok, 1500)); r = await ask(); }
    const text = await r.text(); let j;
    try { j = JSON.parse(text); } catch (e) { throw new Error('page ' + r.status); }
    if (ctl.signal.aborted) throw new Error('late');
    if (!j.ok) throw Object.assign(new Error(j.error || 'server'), { why: j.why });
    // never let one girl's unsent entries go out under someone else's code
    if (S.me && j.me.id !== S.me.id) throw new Error('someone else');
    S.trouble = ''; S.code = code;
    Object.keys(sent).forEach(id => { if (S.out[id] === sent[id]) delete S.out[id]; });
    const next = {};
    j.entries.forEach(e => { next[e.id] = e; });
    Object.keys(S.out).forEach(id => { if (S.entries[id]) next[id] = S.entries[id]; });
    Object.keys(sentParks).forEach(id => { if (S.outParks[id] === sentParks[id]) delete S.outParks[id]; });
    const parks = {};
    (j.parks || []).forEach(x => { parks[x.id] = x; });
    Object.keys(S.outParks).forEach(id => { if (S.parks[id]) parks[id] = S.parks[id]; });
    S.parks = parks;
    if (S.outState === sentState) { S.outState = 0; if (j.state) { S.seen = j.state.seen; S.picks = j.state.picks; S.buddy = j.state.buddy || null; S.goal = j.state.goal || null; } }
    Object.keys(sentOk).forEach(id => { if (S.outOk[id] === sentOk[id]) delete S.outOk[id]; });
    Object.keys(S.outOk).forEach(id => { if (S.entries[id] && next[id]) next[id] = S.entries[id]; });
    S.entries = next; S.me = j.me; S.regular = j.regular || []; S.nudge = j.nudge || null; if (Array.isArray(j.cover)) S.cover = j.cover; S.viewers = j.viewers || [];
    if (sentNudge !== null && S.outNudge === sentNudge) S.outNudge = null;
    if (S.outSsc === sentSsc) S.outSsc = null;
    if (family !== undefined && S.share === sentShare) S.outShare = false;
    if (!S.outShare && typeof j.family === 'boolean') S.share = j.family;
    if (S.ours === sentOurs) S.outOurs = false;
    if (!S.outOurs && typeof j.oursOn === 'boolean') S.ours = j.oursOn;
    Object.keys(sentReg).forEach(k => { if (S.outReg[k] === sentReg[k]) delete S.outReg[k]; });
    if (!Object.keys(S.outReg).length) S.kids = j.kids || []; V.err = '';
    if (Object.keys(S.outOk).length) recount();
    save();
    if (!$('dialog[open]') && !(V.tab === 'maybe' && $('#mName') && ($('#mName').value || $('#mAmt').value))) { const wait = (V.trickEnd || 0) - Date.now(); if (wait > 0) setTimeout(() => { if (!$('dialog[open]') && V.tab === 'garden') draw(); }, wait); else draw(); }
    if (!S.toured && S.me.role !== 'dad' && !isViewer() && CFG.TOUR !== false && !$('dialog[open]')) openTour();
    if (sentNudge !== null && S.nudge) {
      if ($('#nudge')) settingsSheet();
      if ($('#tourNudge')) $('#tourNudge').outerHTML = tourNudge();
      toast(!sentNudge ? (isDad() ? 'Notifications off.' : 'Reminder off.') : S.nudge.sent ? (isDad() ? 'Notifications on. One' : 'Reminder on. One') + ' is on its way now, so you can see it works.' : 'Saved, but the test didn’t go through. Turn it off and on again.');
    }
    return true;
  } catch (e) {
    if (stop !== ctl) return false; // a newer sync has taken over
    V.err = e.message === 'code' ? 'code' : 'offline';
    const detail = [e.name, e.message, e.why].filter(Boolean).join(': ').slice(0, 160);
    S.trouble = `${today()} ${new Date().toTimeString().slice(0, 5)} ${detail}`; save(); // sent along once a sync gets through
    V.why = e.name === 'AbortError' || e.message === 'late' ? 'Google didn’t answer within 30 seconds.' : e.message === 'server' ? 'The family sheet had a problem.' : /^page/.test(e.message) ? 'Google sent back a web page instead of an answer.' : 'This phone couldn’t connect to Google. Try mobile data instead of Wi-Fi, or the other way round.';
    V.why += ` (${detail})`;
    return false;
  } finally {
    clearTimeout(limit);
  }
}

/* ---------- a phone that has lost its code ---------- */
const lost = () => !CFG.DEMO && !asIf && !!S.me && !S.code;
const againCard = () => !lost() ? '' : `<form class="card" id="again" style="background:#4A2B1D"><h2>Type your code again</h2><p>This phone lost it, so nothing is being saved to the family sheet.${unsent() ? ' What you logged is still here and goes through as soon as you do this.' : ''}</p><label>Your code<input type="text" id="againCode" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="40" required></label><p id="againErr" role="alert"></p><button class="btn">Save and sync</button></form>`;
async function rejoin(btn) {
  const code = $('#againCode').value.trim().toUpperCase(); btn.disabled = true; $('#againErr').textContent = 'Checking, about 10 seconds…';
  S.code = code; let ok = await resync();
  while (busy) ok = await busy;
  if (ok) { S.code = code; save(); draw(); toast('Synced.'); return; }
  S.code = ''; btn.disabled = false;
  if ($('#againErr')) $('#againErr').textContent = V.err === 'code' ? 'That code doesn’t match. Check it with Dad.' : /someone else/.test(V.why) ? `That code belongs to someone else. Use ${S.me.name}’s.` : V.why;
}

/* ---------- the evening reminder ---------- */
const isDad = () => S.me && S.me.role === 'dad';
const canNudge = navigator.standalone === true && 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const nudgeIsOn = () => !!(S.nudge && S.nudge.on) && V.sub !== null; // V.sub is null once we know this phone has none
const nudgeWait = () => S.outNudge !== null;
const keyBytes = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
async function nudgeOn() {
  try {
    if (await Notification.requestPermission() !== 'granted') { if ($('#nudge')) settingsSheet(); else if ($('#tourNudge')) $('#tourNudge').outerHTML = tourNudge(); else draw(); return toast('Notifications are off for this app. You can change that in Settings on your iPhone.'); }
    const reg = await navigator.serviceWorker.ready, old = await reg.pushManager.getSubscription();
    if (old) await old.unsubscribe();
    V.sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(S.nudge.key) });
    const j = V.sub.toJSON(); S.outNudge = { a: V.sub.endpoint, k: j.keys.p256dh, s: j.keys.auth }; save();
    if (await sync() === false) toast('You’re offline. It switches on once you’re back.');
  } catch (e) { toast('That didn’t work. Close the app, open it again and retry.'); }
}
async function nudgeOff(quiet) {
  try { const reg = await navigator.serviceWorker.ready, sub = await reg.pushManager.getSubscription(); if (sub) await sub.unsubscribe(); } catch (e) {}
  V.sub = null;
  if (!quiet) { S.outNudge = ''; save(); sync(); }
}
function nudgeCard() {
  if (!S.nudge) return '';
  const blocked = canNudge && Notification.permission === 'denied';
  return `<div class="card" id="nudge"><h3>${isDad() ? 'Notifications' : W().bellName}</h3><p>${!canNudge ? 'Open the app from its Home Screen icon to turn this on.' : blocked ? 'Notifications are off for this app. On your iPhone, open Settings, then Notifications, then this app.' : nudgeWait() ? 'Saving your choice.' : nudgeIsOn() ? (isDad() ? 'On. Quiet unless something needs you: an essential waiting for your OK, a payment the app can’t place, or bank emails stopping.' : 'On. You only get it if you haven’t logged that day.') : isDad() ? 'Off. You’d only hear when something needs you.' : 'Off. Turn it on to get a reminder around 8:30 pm if you haven’t logged that day.'}</p>${!canNudge || blocked || nudgeWait() ? '' : nudgeIsOn() ? `<button class="btn line" data-a="nudgeoff">Turn off</button>` : '<button class="btn" data-a="nudgeon">Turn on</button>'}</div>`;
}
const nudgeOffer = () => !S.nudge || !canNudge || S.nudgeNo || nudgeIsOn() || nudgeWait() || Notification.permission === 'denied' ? '' : `<div class="card"><h3>${isDad() ? 'Hear when something needs you?' : W().bell}</h3><p class="soft">${isDad() ? 'Only for an essential waiting for your OK, a payment the app can’t place, or bank emails stopping.' : 'Only on days you haven’t logged yet.'}</p><div class="row between"><button class="btn" data-a="nudgeon" style="flex:1">Turn on</button><button class="link" data-a="nudgeno">Not now</button></div></div>`;

/* ---------- her own pet ---------- */
// Logging feeds it, spending or not. It never gets ill: when days are missed it just naps until she is back.
function buddyNow() {
  if (!S.buddy || look() !== LOOKS.pets) return null;
  const t = today(), st = streakOf(Object.values(S.entries), t), age = Object.keys(st.done).length, late = !asIf && new Date().getHours() >= 22;
  const idle = age && !st.today && !st.done[addDays(t, -1)];
  return { k: S.buddy.k, name: esc(S.buddy.n), age, st, hat: isBday(), mood: soon() ? '' : isBday() ? 'happy' : idle || (st.today && late) ? 'sleep' : st.today ? 'happy' : '', idle };
}
// An iPhone fixes an app's icon when it is added, so each pet has its own page to add from.
const petPage = () => !CFG.DEMO && !asIf && look() === LOOKS.pets && S.buddy && BUDDIES[S.buddy.k] ? `pet-${S.buddy.k}.html` : '';
const onPetPage = () => location.pathname.endsWith('/' + petPage());
// In Safari, move to her pet's page so that Add to Home Screen picks up its picture.
function toPetPage() { if (navigator.standalone === false && petPage() && !onPetPage() && !$('dialog[open]')) { save(); location.replace(petPage()); return true; } }
function iconOffer() {
  if (!petPage() || navigator.standalone === undefined || (navigator.standalone && onPetPage())) return '';
  return `<button class="btn line" data-a="icon">Make ${esc(S.buddy.n)} the app icon</button>`;
}
function iconSheet() {
  const n = esc(S.buddy.n), inApp = navigator.standalone === true, link = new URL(petPage(), location.href).href;
  const steps = (inApp ? ['Copy the link below, open Safari and paste it there.'] : []).concat([`Tap Share, then Add to Home Screen. You should see ${n}’s picture before you tap Add.`, `Open the app from ${n}’s icon and type your code.`], inApp ? ['Turn on your reminder there, then delete the old icon.'] : []);
  $('#sheet').innerHTML = `<div class="sheet"><div class="row between"><h2>Make ${n} the app icon</h2><button class="icon" data-a="close" aria-label="Close">${ICONS.close}</button></div>
    <ol style="margin:0;padding-left:22px;display:grid;gap:10px">${steps.map(x => `<li>${x}</li>`).join('')}</ol>
    ${inApp ? `<input type="text" readonly aria-label="Link" value="${esc(link)}"><button class="btn" data-a="iconcopy" data-v="${esc(link)}">Copy the link</button>` : ''}<p class="soft">Everything you’ve logged stays safe. It’s saved online, not in the icon.</p></div>`;
  openSheet();
}
function buddyCard() {
  if (look() !== LOOKS.pets) return '';
  const b = buddyNow();
  if (!b) return `<div class="card"><h2>Choose your own pet</h2><p>Name it, feed it by logging your day, and watch it grow.</p><button class="btn" data-a="choose">Meet the pets</button></div>`;
  const t = today(), week = Array.from({ length: 7 }, (_, i) => addDays(t, i - 6)), hearts = week.filter(d => b.st.done[d]).length, stage = stageOf(b.age), up = STAGES.find(x => x.days > b.age);
  const says = soon() ? `${b.name} is settling in. First dinner is on ${shortDay(OPENS)}.` : b.idle ? `${b.name} is napping. Say hello whenever you’re ready.` : b.mood === 'sleep' ? `${b.name} is full and fast asleep.` : b.st.today ? `${b.name} is full and happy.` : `${b.name} saved you a spot. How was today?`;
  return `<div class="card"><div class="row between"><h2>${b.name}</h2><span class="soft">${stage.name}</span></div><p>${says}</p>
    <div class="row between"><span>Dinner</span><b>${b.st.today ? 'Fed today' : 'When you log'}</b></div>
    <div class="row between"><span>Happiness</span><svg viewBox="-10 -12 160 22" style="width:160px;height:22px" role="img" aria-label="${hearts} of 7 hearts">${week.map((_, i) => `<g transform="translate(${i * 23} 0)" fill="${i < hearts ? '#F0508C' : '#3D3A68'}">${HEART}</g>`).join('')}</svg></div>
    <p class="soft">One heart for each day you logged this week.${up ? ` ${b.name} grows after ${plural(up.days - b.age, 'more logged day')}.` : ''}</p>
    <div class="row"><button class="btn line" data-a="play">Play</button><button class="btn line" data-a="choose">Rename</button></div>${iconOffer()}</div>`;
}
function chooseSheet() {
  const b = V.pick || S.buddy || { k: 'gold', n: '' }; V.pick = b;
  $('#sheet').innerHTML = `<form class="sheet" id="buddyForm"><div class="row between"><h2>${S.buddy ? 'Your pet' : 'Who’s coming home with you?'}</h2><button type="button" class="icon" data-a="close" aria-label="Close">${ICONS.close}</button></div>
    <div class="grove" style="grid-template-columns:1fr 1fr">${Object.keys(BUDDIES).map(k => `<button type="button" class="tree pickpet" data-a="pet" data-v="${k}" aria-pressed="${k === b.k}"><svg viewBox="-50 -106 100 110" aria-hidden="true">${petArt(BUDDIES[k], k === b.k ? 'happy' : '', true)}</svg>${BUDDIES[k].name}</button>`).join('')}</div>
    <label>Its name<input type="text" id="petName" maxlength="16" autocomplete="off" value="${esc(b.n)}" required></label><button class="btn">${S.buddy ? 'Save' : 'Bring it home'}</button></form>`;
  openSheet();
}
const keepPet = () => { const n = $('#petName'); if (n) V.pick = { k: V.pick.k, n: n.value }; };
// Taps make a pet do something. Dogs and cats answer in German if her names are German.
const SOUNDS = { dog: ['Woof!', 'Wau!'], cat: ['Meow!', 'Miau!'] };
const TRICKS = { buddy: ['jump', 'spin', 'fetch', 'roll'], pet: ['jump', 'spin', 'wiggle'] };
let lastTrick = '';
function trick(g, kind, name, food) {
  const act = g && g.querySelector('.act'), fx = g && g.querySelector('.fx'); if (!act) return;
  const list = TRICKS[name ? 'buddy' : 'pet'].filter(x => x !== lastTrick), t = food ? 'munch' : list[Math.floor(Math.random() * list.length)];
  lastTrick = t; act.setAttribute('class', 'act'); void act.getBoundingClientRect(); act.setAttribute('class', 'act ' + t);
  const hearts = [[-32, -98], [0, -122], [32, -100]].map((p, i) => `<g transform="translate(${p[0]} ${p[1]})"><g class="float" fill="#F0508C" style="animation-delay:${i * .15 + (food ? 1 : 0)}s">${HEART}</g></g>`).join('');
  const side = +(/translate\((\S+)/.exec(g.getAttribute('transform')) || [0, 0])[1] > 230 ? -98 : 44; // keeps the bubble on screen
  const say = food ? 'Yum!' : SOUNDS[kind][S.me && S.me.german ? 1 : 0];
  fx.innerHTML = `${hearts}<g class="say" transform="translate(${side} -112)"><g class="pop"><rect x="-4" y="-17" width="58" height="26" rx="13" fill="#fff"/><path d="${side > 0 ? 'M4 6L-4 16L15 8Z' : 'M46 6L54 16L35 8Z'}" fill="#fff"/><text x="25" y="1" text-anchor="middle" font-size="14" font-weight="700" fill="#1B1A3A">${say}</text></g></g>${food ? `<g transform="translate(0 4) scale(1.300)">${TREATS.food.art}</g>` : t === 'fetch' ? '<g class="ball"><circle cy="-9" r="9" fill="#FF7A4D"/><path d="M-7 -14C-2 -11 -2 -7 -7 -4M7 -14C2 -11 2 -7 7 -4" fill="none" stroke="#fff" stroke-width="1.800" stroke-linecap="round"/></g>' : ''}`;
  V.trickEnd = Date.now() + 2700; clearTimeout(fx.timer); fx.timer = setTimeout(() => { fx.innerHTML = ''; act.setAttribute('class', 'act'); }, 2600);
}
const kindOf = b => BUDDIES[b.k] && BUDDIES[b.k].cat ? 'cat' : 'dog';
const buddyEl = () => { const b = document.querySelector('#app .buddy'); return b && b.parentNode; };
function playWith() { const far = scrollY > 60; scrollTo({ top: 0, behavior: 'smooth' }); if (S.buddy) setTimeout(() => trick(buddyEl(), kindOf(S.buddy), S.buddy.n), far ? 450 : 0); }

/* ---------- pocket money and savings ---------- */
const firstMonth = list => CFG.DEMO && !asIf ? list.map(e => e.d.slice(0, 7)).sort()[0] || today().slice(0, 7) : START.slice(0, 7);
const recordFor = k => k ? Object.assign({ done: {}, rained: {} }, k.streak) : streakOf(Object.values(S.entries), today());
const personOf = id => S.me && S.me.id === id ? S.me : S.kids.find(k => k.id === id) || {};
const moneyOf = (id, pocket, allowance, st) => {
  const list = live().filter(e => e.p === id);
  return walletOf(list, pocket, allowance, firstMonth(list), today(), st, awardsOf(personOf(id), today()));
};
const myMoney = () => moneyOf(S.me.id, S.me.pocket, S.me.allowance, recordFor());
const jar = (amt, full) => {
  const n = amt > 0 ? Math.max(1, Math.min(15, Math.ceil(amt / full * 15))) : 0;
  return `<svg class="jar" viewBox="0 0 84 96" aria-hidden="true"><rect x="8" y="16" width="68" height="74" rx="16" fill="#2B3A5E"/>${Array.from({ length: n }, (_, i) => `<circle cx="${20 + i % 5 * 11 + (Math.floor(i / 5) % 2 ? 1 : -1)}" cy="${80 - Math.floor(i / 5) * 13}" r="8" fill="#FFC93C" stroke="#D99A0B" stroke-width="2"/>${look() === LOOKS.pets ? `<g fill="#A86F00" transform="translate(${20 + i % 5 * 11 + (Math.floor(i / 5) % 2 ? 1 : -1)} ${84.500 - Math.floor(i / 5) * 13}) scale(.5)">${PAW}</g>` : ''}`).join('')}<rect x="8" y="16" width="68" height="74" rx="16" fill="none" stroke="#B9B6DD" stroke-width="4"/><rect x="14" y="5" width="56" height="13" rx="6" fill="#3FA98A"/></svg>`;
};
function pocketCard(w, name) {
  const m = today().slice(0, 7), x = w.now, end = `${mLen(m)} ${mName(m)}`, your = name ? 'her' : 'your';
  if (!x) return `<div class="card"><h3>Pocket money</h3><p>${rs(name ? S.kids[V.kid].allowance : S.me.allowance)} arrives on ${shortDay(OPENS)}, and again on the 1st of every month.</p></div>`;
  return `<div class="card"><div class="row between"><h3>Pocket money</h3><span class="soft">Added 1 ${mName(m)}</span></div>
      <div class="big left">${rs(x.left)} <span>left of ${rs(x.got)}</span></div>
      <div class="meter coin"><i style="width:${x.got ? Math.min(100, x.left / x.got * 100) : 0}%"></i></div>
      <p class="soft">${x.past ? `All used, and ${rs(x.past)} past it.${name ? '' : ' Anything surprise you?'}` : x.left ? `Whatever is left after ${end} moves to ${your} ${W().sav}.` : `All used for ${mName(m)}. More arrives on the 1st.`}${x.out ? ` ${rs(x.out)} came from ${your} ${W().sav} this month.` : ''}${x.got < x.gross ? ` ${rs(x.gross - x.got)} came off for ${mName(mAdd(m, -1))}.` : ''}</p></div>`;
}
// What she is saving for, and roughly when she could have it. Savings land on the 1st of each month.
function goalWhen(g, pot) {
  const months = Math.ceil((g.amt - pot) / g.per), m = mAdd((soon() ? OPENS : today()).slice(0, 7), months);
  return months > 60 ? `At ${rs(g.per)} a month this one is a long way off. A bigger amount gets you there sooner.` : `At ${rs(g.per)} a month, you’d have it on 1 ${mName(m)} ${m.slice(0, 4)}.`;
}
function goalCard(w, g, name) {
  if (!g) return name ? '' : `<div class="card"><h3>What are you saving for?</h3><p class="soft">Pick something you’d love and see when you could have it.</p><button class="btn line" data-a="goal">Choose a goal</button></div>`;
  const got = w.pot >= g.amt;
  return `<div class="card"><div class="row between"><h3>${name ? `${esc(name)} is saving for` : 'My goal'}</h3>${name ? '' : '<button class="link" data-a="goal">Change</button>'}</div><h2>${esc(g.n)}</h2>
    <div class="meter coin"><i style="width:${Math.min(100, w.pot / g.amt * 100)}%"></i></div><div class="row between"><b>${rs(Math.min(w.pot, g.amt))}</b><span class="soft">of ${rs(g.amt)}</span></div>
    ${name ? '' : got ? `<p>You’ve saved enough. It’s yours whenever you like.</p><button class="btn" data-a="goalbuy">I’m buying it</button>` : `<p class="soft">${goalWhen(g, w.pot)}</p>`}</div>`;
}
function goalSheet(v, el, from) {
  const g = from || S.goal || { n: '', amt: '', per: '' };
  $('#sheet').innerHTML = `<form class="sheet" id="goalForm"><div class="row between"><h2>What are you saving for?</h2><button type="button" class="icon" data-a="close" aria-label="Close">${ICONS.close}</button></div>
    <label>Something you’d love<input type="text" id="gName" maxlength="30" autocomplete="off" value="${esc(g.n)}" required></label>
    <label>Price in rupees<input type="number" id="gAmt" inputmode="decimal" min="1" max="500000" step="any" value="${esc(g.amt)}" required></label>
    <label>How much you’d like to save each month<input type="number" id="gPer" inputmode="decimal" min="1" max="${S.me.allowance}" step="any" value="${esc(g.per)}" required></label>
    <p class="soft" id="gSays"></p><button class="btn">Save my goal</button>${S.goal ? '<button type="button" class="btn line" data-a="goalgone">Remove this goal</button>' : ''}</form>`;
  goalSays(); openSheet();
}
function goalSays() {
  const g = { amt: +$('#gAmt').value, per: +$('#gPer').value };
  $('#gSays').textContent = g.amt > 0 && g.per > 0 ? (myMoney().pot >= g.amt ? 'You already have enough saved for this.' : goalWhen(g, myMoney().pot)) : 'You can change any of this later.';
}
/* ---------- badges that move real money ---------- */
const PAY_LOOK = { full: '#FFD84D', most: '#7BD08F', goal: '#5AC8FA', owed: '#FF9E80' };
const PERKS = [[30, 'Pick the next family dinner'], [75, 'Movie night, your choice of film'], [150, 'A day out with Dad, planned by you']];
const signed = n => (n < 0 ? '−' : '+') + rs(Math.abs(n));
// This month's badge: what is still in reach, in one line.
function monthBadge(w, k) {
  const t = today(), m = t.slice(0, 7), x = w.now; if (!x) return '';
  const st = recordFor(k), r = recordOf(st, m, t), names = (k ? LOOKS[k.theme] || LOOKS.garden : look()).w, nm = mName(mAdd(m, 1)), b = x.gross, best = r.len - r.missed;
  const R = REWARDS, full = rs(Math.round(b * R.full)), most = rs(Math.round(b * R.most)), sav = k ? 'her savings' : `your ${W().sav}`;
  const now = best === r.len ? ['full', full, r.on === r.len ? `Every day logged. ${full} lands in ${sav} on 2 ${nm}.` : `No days missed so far. Log all ${r.len} and ${full} goes into ${sav}.`, r.len]
    : best >= R.mostDays ? ['most', most, r.on >= R.mostDays ? `${r.on} days logged, so ${most} lands in ${sav} on 2 ${nm}.` : `${plural(r.missed, 'day')} missed, and this one is still in reach. ${plural(R.mostDays - r.on, 'more day')} to go.`, R.mostDays]
    : ['most', '', `No bonus this time, and nothing comes off. ${nm} starts fresh.`, r.len];
  const perk = PERKS.filter(p => p[0] <= st.best).pop();
  return `<div class="card"><div class="row between"><h3>${now[1] ? names.pay[now[0]] : `${mName(m)}’s logging`}</h3><b>${now[1] ? '+' : ''}${now[1]}</b></div>
    <div class="meter" style="background:var(--need-bg)"><i class="fill-need" style="width:${Math.min(100, r.on / now[3] * 100)}%"></i></div><div class="row between"><span class="soft">${r.on} of ${now[3]} days</span>${k ? '' : '<button class="link" data-a="rules">All badges</button>'}</div>
    <p class="soft">${now[2]}</p>${k && perk ? `<p><b>Treat earned at ${perk[0]} days:</b> ${perk[1].replace('your choice', 'her choice').replace('by you', 'by her').replace('Pick', 'She picks')}.</p>` : ''}</div>`;
}
function payCard(w) {
  const b = S.me.allowance, R = REWARDS, n = W().pay, got = {}, half = rs(Math.round(b * R.goalSize)), up = x => signed(Math.round(b * x));
  Object.keys(w.months).forEach(m => w.months[m].badges.forEach(x => { got[x.k] = mName(mAdd(m, -1)); }));
  const row = (k, how, amt) => `<div class="badge">${hex(PAY_LOOK[k], !!got[k])}<div style="flex:1"><b>${n[k]}</b><small>${how}${got[k] ? ` Last: ${got[k]}.` : ''}</small></div><b style="white-space:nowrap;color:${amt[0] === '+' ? 'var(--need)' : 'var(--want)'}">${amt}</b></div>`;
  const st = recordFor();
  return `<div class="card" id="pay"><h2>Badges worth real money</h2>
    ${row('full', 'Log every day of a month.', up(R.full))}${row('most', `Log ${R.mostDays} days or more.`, up(R.most))}${row('goal', `Buy a goal of ${half} or more from your ${W().sav}.`, up(R.goal))}${row('owed', `Spend past your pocket money and ${W().sav}. That part comes out of next month’s.`, `up to ${up(-R.owedMax)}`)}
    <p class="soft">Settled on the 2nd. Bonuses go into your ${W().sav}. A ${look().off} counts as logged. Missed days never cost you anything, and neither does what you buy.</p></div>
    ${sscCard()}<div class="card"><h2>Treats from Dad</h2>${PERKS.map(p => `<div class="badge ${st.best >= p[0] ? '' : 'locked'}">${hex('#F58BB2', st.best >= p[0])}<div><b>${p[1]}</b><small>${p[0]} days in a row</small></div></div>`).join('')}</div>`;
}
function savingsCard(w, name) {
  const past = Object.keys(w.months).filter(m => m < today().slice(0, 7)).reverse(), nm = mName(mAdd(today().slice(0, 7), 1));
  const done = name ? recordFor(S.kids[V.kid]).done : {}, pays = (name ? LOOKS[S.kids[V.kid].theme] || LOOKS.garden : look()).w.pay;
  return `<div class="card"><div class="row">${jar(w.pot, 6000)}<div style="display:grid;gap:4px"><h3>${W().Sav}</h3><div class="big left">${rs(w.pot)}</div><p class="soft">${name ? 'Hers to use as she likes.' : w.pot ? 'Yours to use as you like.' : past.length ? 'Empty for now. What you don’t spend goes here.' : `What you don’t spend lands here on 1 ${soon() ? mName(mAdd(OPENS.slice(0, 7), 1)) : nm}.`}</p></div></div>
    ${awardsOf(personOf(name ? S.kids[V.kid].id : S.me.id), today()).slice(-2).map(g => `<div class="row between"><span>${g.k ? 'SSC jackpot' : 'Birthday money'}<small class="soft" style="display:block;font-size:14px">${shortDay(g.d)}</small></span><b>+${rs(g.amt)}</b></div>`).join('')}
    ${past.slice(0, name ? 6 : 3).map(m => `<div class="row between"><span>${mName(m)}${name ? `<small class="soft" style="display:block;font-size:14px">${monthDays(m).filter(d => done[d]).length} of ${mLen(m)} days logged</small>` : ''}</span><b>${w.months[m].saved ? '+' + rs(w.months[m].saved) : w.months[m].out ? '−' + rs(w.months[m].out) : rs(0)}</b></div>${(w.months[mAdd(m, 1)] || { badges: [] }).badges.filter(b => b.amt > 0).map(b => `<div class="row between"><span class="soft">${pays[b.k]}, ${mName(m)}</span><b>${signed(b.amt)}</b></div>`).join('')}`).join('')}</div>`;
}
// One month as a short statement: what came in, what went out, what is left.
function pocketLedger(w, m) {
  const x = w.months[m]; if (!x) return '';
  const row = (l, v, b) => `<div class="row between">${b ? `<b>${l}</b>` : `<span>${l}</span>`}<b>${v}</b></div>`;
  return `<div class="card"><h2>Pocket money</h2>${row(`Added on 1 ${mName(m)}`, '+' + rs(x.gross))}${x.badges.filter(b => b.amt < 0).map(b => row(W().pay[b.k], signed(b.amt))).join('')}${row('Spent on extras', x.spent + x.out ? '−' + rs(x.spent + x.out) : rs(0))}${x.out ? row(`Taken from ${W().sav}`, '+' + rs(x.out)) : ''}<hr>${x.past ? row('Past your pocket money', rs(x.past), true) : m < today().slice(0, 7) ? row(`Moved to ${W().sav}`, rs(x.saved), true) : row('Left', rs(x.left), true)}${x.badges.filter(b => b.amt > 0).map(b => row(`${W().pay[b.k]}, to ${W().sav}`, signed(b.amt))).join('')}</div>`;
}

/* ---------- shared pieces ---------- */
const barList = (cats, max, kind) => `<div class="bars">${cats.map(([c, a]) => `<div class="bar">${ICONS[c]}<span>${CATS[c].name}</span><b>${rs(a)}</b><span class="t"><i class="fill-${kind}" style="width:${Math.max(1, a / max * 100)}%"></i></span></div>`).join('')}</div>`;

function moneyCards(months, m, span, who) {
  const wait = waiting(who), held = live().filter(e => wait[e.id] && (span === 'year' ? e.d.slice(0, 4) === m.slice(0, 4) : e.d.startsWith(m)));
  const tot = {};
  Object.keys(months).filter(k => span === 'year' ? k.slice(0, 4) === m.slice(0, 4) : k === m).forEach(k => Object.keys(months[k]).forEach(c => { tot[c] = (tot[c] || 0) + months[k][c]; }));
  const pairs = Object.entries(tot).sort((a, b) => b[1] - a[1]);
  const need = pairs.filter(([c]) => CATS[c].need), want = pairs.filter(([c]) => !CATS[c].need);
  const w = sum(want.map(p => p[1])), top = Math.max(1, ...want.map(p => p[1]));
  if (!pairs.length && !held.length) return `<div class="card"><h2>Nothing here yet</h2><p class="soft">Spending shows up as soon as it is logged.</p></div>`;
  // The total is extras only. Essentials are all listed, but never added up.
  return `<div class="card">${want.length ? `<h2>${rs(w)} on extras</h2>${barList(want, top, 'want')}` : '<h2>No extras yet</h2><p class="soft">They show up here once logged.</p>'}</div>
    <div class="card"><h2>Essentials</h2><p class="soft">Listed here, but not counted in the total.</p>${need.length ? need.map(([c, a]) => `<div class="row between"><span class="need" style="display:flex;gap:12px;align-items:center">${ICONS[c]}<span style="color:var(--ink)">${CATS[c].name}</span></span><b>${rs(a)}</b></div>`).join('') : held.length ? '' : '<p class="soft">None logged.</p>'}${held.length ? `<div class="row between"><span>${isDad() ? 'Waiting for your OK' : 'Waiting for Dad’s OK'} (${held.length})</span><b>${rs(sum(held.map(e => e.amt)))}</b></div>` : ''}</div>`;
}
// On his own side Dad's month turns over on payday.
const lastMonth = () => window.HOME && isDad() && HOME.tab() !== 'girls' ? HOME.month() : today().slice(0, 7);
const monthBar = () => {
  const y = V.span === 'year', label = y ? V.month.slice(0, 4) : `${mName(V.month)} ${V.month.slice(0, 4)}`;
  const nowM = lastMonth(), last = y ? V.month.slice(0, 4) >= nowM.slice(0, 4) : V.month >= nowM;
  return `<div class="seg"><button data-a="span" data-v="month" aria-pressed="${!y}">Month</button><button data-a="span" data-v="year" aria-pressed="${y}">Year</button></div>
  <div class="row between"><button class="icon" data-a="month" data-v="-1" aria-label="Earlier">${ICONS.back}</button><h2>${label}</h2><button class="icon" data-a="month" data-v="1" aria-label="Later" ${last ? 'disabled style="opacity:.25"' : ''}>${ICONS.next}</button></div>`;
};

/* ---------- screens for her ---------- */
function gardenScreen() {
  const t = today(), m = t.slice(0, 7), st = streakOf(Object.values(S.entries), t), L = look(), next = L.things.find(x => x.days > st.best);
  const age = Object.keys(st.done).length, sky = skyFor(asIf ? 10 : new Date().getHours()), w = myMoney(), was = w.months[mAdd(m, -1)], pick = pickState(m);
  const last = mAdd(m, -1), recapDue = +t.slice(8) <= 7 && !S.seen.includes(last) && inMonth(last).some(e => e.by === 'self');
  const quick = quickPicks(), autos = inMonth(m).filter(e => e.by === 'auto');
  return `<section class="scene" style="background:${sky.sky};color:${sky.ink}">
    ${gardenArt({ days: bed(m), best: st.best, next, sky, fresh: V.freshTree, pets: L === LOOKS.pets, buddy: buddyNow(), party: isBday() })}
    <header><div><h1>${isBday() ? `Happy birthday, ${esc(S.me.name)}!` : esc(L.title(S.me.name))}</h1><div class="streak">${FLAME}<span>${st.cur ? `${plural(st.cur, 'day')} in a row` : soon() ? `Opens on ${shortDay(OPENS)}` : age ? `${plural(age, 'day')} logged. Welcome back` : 'Log your first day'}</span></div></div>
    ${S.me.role === 'dad' ? '' : `<button class="icon" data-a="settings" aria-label="Settings" style="margin-top:-6px;margin-right:-10px">${ICONS.gear}</button>`}</header></section>
  <section class="panel">
    ${CFG.DEMO && !asIf ? '<div class="row between"><span class="soft">Preview with made-up numbers</span><button class="link" data-a="swap">See Dad’s view</button></div>' : ''}
    ${w.now && +t.slice(8) <= 4 ? `<div class="card" style="background:#40330F"><h2>${rs(w.now.gross)} pocket money is in</h2>${was && was.saved ? `<p>The ${rs(was.saved)} you didn’t spend in ${mName(last)} moved to your ${W().sav}.</p>` : ''}${w.now.badges.map(b => `<p><b>${W().pay[b.k]}: ${signed(b.amt)}</b> ${b.amt > 0 ? `in your ${W().sav}` : 'this month'}</p>`).join('')}</div>` : ''}
    ${giftCard()}${movedCard()}
    ${recapDue ? `<button class="btn" data-a="recap" data-v="${last}">Your ${mName(last)} recap is ready</button>` : ''}
    ${st.yesterdayOpen ? `<div class="card row between" style="display:flex"><span>Yesterday is still open.</span><button class="link" data-a="log" data-v="${addDays(t, -1)}">Add it</button></div>` : ''}
    ${soon() ? `<div class="card"><h2>${L.opens} on ${shortDay(OPENS)}</h2><p>Log every day from then on, even the days you spend nothing. Three days in a row ${L.first}.</p></div>` : `<div style="display:grid;gap:10px"><button class="btn" data-a="log">${st.today ? 'Log another spend' : L === LOOKS.pets && S.buddy ? `Feed ${esc(S.buddy.n)}: log today’s spending` : 'Log today’s spending'}</button>
    ${st.today ? '' : `<button class="btn alt" data-a="nothing" data-v="${t}">I spent nothing today</button>`}</div>`}
    ${pocketCard(w)}
    ${monthBadge(w)}
    ${goalCard(w, S.goal)}
    ${buddyCard()}
    ${nudgeOffer()}
    ${quick.length ? `<div class="chips">${quick.map(q => `<button class="chip" data-a="quick" data-v="${q.cat}|${q.amt}">${ICONS[q.cat]}${CATS[q.cat].name} ${rs(q.amt)}</button>`).join('')}</div>` : ''}
    ${savingsCard(w)}
    ${autos.length ? `<div class="card" style="gap:4px"><h3>Already taken care of</h3><p class="soft">These add themselves on the 1st. Nothing for you to log.</p>${autos.map(e => `<div class="entry"><span class="icon tint-need">${ICONS[e.cat]}</span><div>${CATS[e.cat].name}${e.note ? `<small>${esc(e.note)}</small>` : ''}</div><b>${rs(e.amt)}</b></div>`).join('')}</div>` : ''}
    ${next ? `<div class="card"><div class="row between"><h3>${L.next}: ${treeName(next)}</h3><span class="soft">${st.cur} of ${next.days} days</span></div><div class="meter" style="background:var(--need-bg)"><i class="fill-need" style="width:${Math.min(100, st.cur / next.days * 100)}%"></i></div>
      <p class="soft">${st.rain ? `${plural(st.rain, L.off)} saved. Each one ${L.covers} a day you miss.` : `Seven days in a row earns a ${L.off}, which ${L.covers} a day you miss.`}</p></div>` : ''}
    ${pick ? `<div class="card"><h3>Your plan for ${mName(m)}</h3><p>${pick.label}</p><p class="soft">${pick.at}</p></div>` : ''}
  </section>`;
}
function quickPicks() {
  const from = addDays(today(), -30), n = {};
  live().filter(e => e.by === 'self' && e.amt > 0 && e.d >= from && !e.back).forEach(e => { const k = e.cat + '|' + e.amt; n[k] = (n[k] || 0) + 1; });
  return Object.entries(n).filter(x => x[1] > 1).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k]) => ({ cat: k.split('|')[0], amt: +k.split('|')[1] }));
}
function entryRow(e) {
  const k = CATS[e.cat].need ? 'need' : 'want', dad = S.me.role === 'dad', note = e.note, mine = dad && e.by === 'self' && e.cat !== 'none' && (k === 'need' || e.ok === 'extra');
  const ok = e.by !== 'self' ? '' : k === 'need' && waiting(e.p)[e.id] ? (dad ? 'Waiting for your OK' : 'Waiting for Dad') : e.ok === 'extra' ? `${dad ? 'You' : 'Dad'} moved this to extras${e.why ? ': ' + e.why : ''}` : '';
  const tag = e.by === 'auto' ? 'Added automatically' : e.by === 'dad' ? (dad ? 'Added by you' : 'Added by Dad') : '', back = [ok, e.back ? `${rs(e.back)} paid back` : '', e.pot ? `From ${W().sav}` : ''].filter(Boolean).join(', ');
  return `<div class="entry"><span class="icon tint-${k}">${ICONS[e.cat] || ICONS.garden}</span><div>${CATS[e.cat].name}${note || tag || back ? `<small>${esc((e.by === 'auto' ? [tag, note] : [note, tag, back]).filter(Boolean).join(', '))}</small>` : ''}</div>${e.amt || e.back ? `<b>${rs(e.amt)}</b>` : ''}${mine ? `<button class="icon" data-a="judge" data-v="${esc(e.id)}" aria-label="Decide on ${CATS[e.cat].name} ${rs(e.amt)}">${ICONS.edit}</button>` : e.by !== (dad ? 'dad' : 'self') ? '' : e.cat === 'none' ? `<button class="icon" data-a="del" data-v="${esc(e.id)}" aria-label="Delete Nothing spent">${ICONS.close}</button>` : `<button class="icon" data-a="edit" data-v="${esc(e.id)}" aria-label="Edit ${CATS[e.cat].name} ${rs(e.amt)}">${ICONS.edit}</button>`}</div>`;
}
// Only there while Dad has the family total switched on.
function familyCard() {
  const f = S.me.family, y = V.month.slice(0, 4), n = !f ? 0 : V.span === 'year' ? sum(Object.keys(f).filter(m => m.slice(0, 4) === y).map(m => f[m])) : f[V.month] || 0;
  return n ? `<div class="card"><h3>Our family in ${V.span === 'year' ? y : mName(V.month)}</h3><div class="big left">${rs(n)}</div><p class="soft">What all of us spent together, home and bills included.</p></div>` : '';
}
// What looks after the family if something goes wrong. Every name and figure comes from the Cover tab of the family sheet.
const SHIELD = I('<path d="M12 3l8 3v6c0 5-4 8-8 9c-4-1-8-4-8-9V6Z"/><path d="M9 12l2 2l4-4"/>');
const COVERS = [['life', 'Life cover'], ['accident', 'Accident cover'], ['health', 'Health cover'], ['gratuity', 'Gratuity built up so far']];
const inWords = n => { const [u, w] = n >= 1e7 ? [1e7, 'crore'] : [1e5, 'lakh'], x = n / u; return n >= 1e5 && Math.abs(x * 100 - Math.round(x * 100)) < 1e-6 ? `₹${Math.round(x * 100) / 100} ${w}` : rs(n); };
// The next yearly payment from today on, or '' once the last one is made.
function nextDue(x) {
  let d = /^\d{4}-\d\d-\d\d$/.test(x.next) ? x.next : '';
  while (d && d < today()) d = +d.slice(0, 4) + 1 + d.slice(4);
  return d && (!x.last || d <= x.last) ? d : '';
}
// Our future: one page, one point each. Her road to graduation, where a salary goes, and what Dad has saved. Facts only, no advice, and nothing about what the home costs to run.
const longMonth = m => `${mName(m)} ${m.slice(0, 4)}`;
const monthsTo = (a, b) => (+b.slice(0, 4) - +a.slice(0, 4)) * 12 + +b.slice(5, 7) - +a.slice(5, 7);
const about = n => n >= 1e7 ? `₹${(n / 1e7).toFixed(2)} crore` : n >= 1e5 ? `₹${(n / 1e5).toFixed(1)} lakh` : rs(n);
// What is still to come is an estimate, so it is rounded to be read at a glance: ~₹2 crore.
const nearly = n => n >= 9.95e6 ? `~₹${Math.round(n / 1e6) / 10} crore` : `~₹${Math.round(n / 1e5)} lakh`;
// Both girls sit the SSC in the same year; two years of Intermediate and a four-year degree follow.
const SCHOOL = +SSC.ask.slice(0, 4), GRAD = `${SCHOOL + 6}-05`;
function farTo(m) {
  const n = monthsTo(today(), m), y = Math.floor(n / 12), r = n % 12;
  return [y ? plural(y, 'year') : '', r ? plural(r, 'month') : ''].filter(Boolean).join(' and ');
}
const twoBar = (put, grew, other) => `<div class="two" aria-hidden="true"><i style="flex:${Math.max(1, put)}"></i><i style="flex:${Math.max(0, grew)}"></i></div><div class="keys"><span><b>${rs(put)}</b>${other ? 'saved' : 'saved by Dad'}</span><span><b>${rs(grew)}</b>added by time</span></div>`;
function roadCard(o, other) {
  if (monthsTo(today(), GRAD) < 1) return '';
  const now = today().slice(0, 7), at = o.at.slice(0, 7), paid = Object.keys(o.m || {}).filter(k => k <= now && o.m[k].rate > 0).sort(), past = paid.filter(k => k < now), use = past.length ? past.slice(-12) : paid, pace = use.length ? sum(use.map(k => o.m[k].kept)) / use.length : 0;
  const stops = [[SSC.ask.slice(0, 7), 'SSC results'], [`${SCHOOL + 2}-03`, 'Intermediate finished'], [`${SCHOOL + 2}-08`, 'College begins'], [GRAD, 'Graduation']].filter(x => x[0] > now), by = m => o.worth > 0 && pace > 0 ? `<b>${nearly(o.worth + pace * Math.max(0, monthsTo(at, m)))}</b>` : '';
  return `<div class="till"><p>${other ? 'The girls’ graduation' : 'Your graduation'}</p><div class="big">${longMonth(GRAD)}</div><p class="soft">${farTo(GRAD)} from now</p>
    <div class="row between soft roadhead"><span>${other ? 'Their road there' : 'Your road there'}</span>${by(now) ? '<span>Put away by then</span>' : ''}</div>
    <ol class="road"><li class="on"><div><b>Today</b></div>${o.worth > 0 ? `<b>${about(o.worth)}</b>` : ''}</li>${stops.map(x => `<li class="${x[0] === GRAD ? 'end' : ''}"><div><b>${x[1]}</b><small>${longMonth(x[0])}</small></div>${by(x[0])}</li>`).join('')}</ol>
    ${by(now) ? `<p class="soft">${other ? `If saving goes on ${use.length > 1 ? 'as it has' : `as it did in ${mName(use[0])}`}` : `If Dad keeps saving ${use.length > 1 ? 'as he has been' : `as he did in ${mName(use[0])}`}`}, before any growth. Graduation is for a four-year degree.</p>` : ''}</div>`;
}
// A true-to-scale pie. The thinnest slice reaches out a little so it can be seen at all.
function pie(parts) {
  let t = 0; const pt = (f, r) => `${(100 + r * Math.sin(f * 2 * Math.PI)).toFixed(2)} ${(100 - r * Math.cos(f * 2 * Math.PI)).toFixed(2)}`;
  const cut = parts.map(p => { const a = t / 100; t += p.n; return { k: p.k, n: p.n, a, b: t / 100 }; });
  return `<svg class="pie" viewBox="0 0 200 200" role="img" aria-label="${parts.map(p => `${p.l}: ${p.say}`).join(', ')}">${cut.slice().sort((a, b) => b.n - a.n).map(c => { const r = c.n < 2 ? 98 : 90; return `<path class="c-${c.k}" d="M100 100L${pt(c.a, r)}A${r} ${r} 0 ${c.b - c.a > .5 ? 1 : 0} 1 ${pt(c.b, r)}Z"/>`; }).join('')}${cut.filter(c => c.n >= 8).map(c => { const [x, y] = pt((c.a + c.b) / 2, 56).split(' '); return `<text x="${x}" y="${+y + 7}" class="t-${c.k}">₹${Math.round(c.n)}</text>`; }).join('')}</svg>`;
}
function hundredCard(o, other) {
  const m = Object.keys(o.m || {}).filter(k => k <= today().slice(0, 7) && o.m[k].rate > 0).sort().pop(), x = m && o.m[m]; if (!x) return '';
  const own = Math.min(100, x.paise / 100), keep = Math.min(100 - own, x.rate), home = Math.min(100 - own - keep, x.home), left = Math.max(0, 100 - own - keep - home);
  const parts = [['keep', keep, 'Put away for later'], ['home', home, other ? 'Home, bills and the girls' : 'Home, bills and the two of you'], ['own', own, other ? 'His own extras' : 'Dad’s own extras'], ['left', left, m === today().slice(0, 7) ? 'Not spent yet' : 'Left over']].filter(p => p[1] > 0).map(([k, n, l]) => ({ k, n, l, say: n < 1 ? `${Math.round(n * 100)} paise` : '₹' + Math.round(n) }));
  return `<div class="card"><h2>Where ₹100 of ${other ? 'his' : 'Dad’s'} salary went</h2><p class="soft">${longMonth(m)}</p><div class="piebox">${pie(parts)}
    <div class="split4">${parts.map(p => `<div><i class="k-${p.k}"></i><span>${p.l}</span><b>${p.say}</b></div>`).join('')}</div></div></div>`;
}
const grownCard = (o, other) => o.worth > 0 && o.grown > 0 && o.grown < o.worth ? `<div class="card"><h2>${other ? 'Savings so far' : 'Dad’s savings so far'}</h2><div class="big left">${rs(o.worth)}</div>${twoBar(o.worth - o.grown, o.grown, other)}</div>` : '';
const futureBody = (o, other) => `${roadCard(o, other)}${hundredCard(o, other)}${grownCard(o, other)}${coverCard(true)}<p class="soft">Values from ${shortDay(o.at)}. Markets go up and down.</p>`;
const futureScreen = () => S.me.ours ? `<section class="wrap future"><div class="row"><button class="icon" data-a="tab" data-v="money" aria-label="Back to Money" style="margin-left:-12px">${ICONS.back}</button><h1>Our future</h1></div>${futureBody(S.me.ours)}</section>` : moneyScreen();
// Someone in the family who may look at this one page and nothing else. The script sends that code no entries and ignores anything sent with it.
const isViewer = () => !!S.me && S.me.role === 'view';
const viewerScreen = () => `<section class="wrap future"><h1>Our future</h1>${S.me.ours ? futureBody(S.me.ours, true) : '<p class="soft">Nothing to show right now.</p>'}<button class="link" data-a="leave">Use a different code</button></section>`;
function futureDoor() {
  const far = monthsTo(today(), GRAD) >= 1;
  return S.me.ours ? `<button class="card door" data-a="tab" data-v="future"><span><b>Our future</b>${far ? `<small>${farTo(GRAD)} to your graduation</small>` : ''}</span>${ICONS.next}</button>` : coverCard();
}
// Dad can look at exactly what each girl sees.
function oursLook(v) {
  const guest = (S.viewers || [])[0], other = v === 'view' && !!guest; if (v !== undefined && !other) V.kid = +v;
  const k = S.kids[V.kid] || S.kids[0], o = window.HOME && HOME.ours(true); if (!k || !o) return toast('Sync first, then try again.');
  $('#sheet').innerHTML = `<div class="sheet future"><div class="row between"><h2>What ${esc(other ? guest : k.name)} sees</h2><button class="icon" data-a="close" aria-label="Close">${ICONS.close}</button></div><div class="seg">${S.kids.map((x, i) => `<button data-a="ourslook" data-v="${i}" aria-pressed="${!other && x === k}">${esc(x.name)}</button>`).join('')}${guest ? `<button data-a="ourslook" data-v="view" aria-pressed="${other}">${esc(guest)}</button>` : ''}</div>${futureBody(o, other)}</div>`;
  openSheet();
}
function coverCard(hers) {
  const list = (S.cover || []).filter(x => COVERS.some(c => c[0] === x.kind)), dad = isDad() && !hers, total = f => sum(list.filter(x => x.kind === 'life' && f(x)).map(x => x.amt));
  if (!list.length) return '';
  const all = total(() => true), own = total(x => x.by === 'own'), row = x => { const due = x.cost ? nextDue(x) : ''; return `<div class="entry"><span class="icon tint-need">${SHIELD}</span><div>${esc(x.name)}<small>${[x.cost ? `${rs(x.cost)} a year${due ? `, next on ${shortDay(due)} ${due.slice(0, 4)}` : ''}` : '', x.note].filter(Boolean).map(esc).join('. ')}</small></div><b>${inWords(x.amt)}</b></div>`; };
  return `<div class="card" style="gap:4px"><h2>${dad ? 'Your family’s safety net' : 'Our safety net'}</h2>${all ? `<div class="big left">${inWords(all)}</div><p class="soft">${dad ? `Life cover in all.${own && own < all ? ` ${inWords(own)} of it is your own and stays with you in any job.` : ''} You’ve looked after them well.` : 'Life cover in all. It’s there to look after our family.'}</p>` : ''}
    ${COVERS.map(([k, l]) => { const g = list.filter(x => x.kind === k); return g.length ? `<div class="day">${l}</div>${g.map(row).join('')}` : ''; }).join('')}</div>`;
}
function moneyScreen() {
  const list = inMonth(V.month).sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : (b.v || 0) - (a.v || 0));
  let last = '';
  return `<section class="wrap"><h1>${W().money}</h1>${futureDoor()}${monthBar()}
    ${V.span === 'month' ? pocketLedger(myMoney(), V.month) : savingsCard(myMoney())}
    ${moneyCards(totalsOf(live()), V.month, V.span, S.me.id)}
    ${V.span === 'month' ? insight(V.month) : ''}
    ${familyCard()}
    ${V.span === 'month' && list.length ? `<button class="btn" data-a="recap" data-v="${V.month}">See the ${mName(V.month)} recap</button>
    <div class="card" style="gap:4px"><h2>Every entry</h2>${list.map(e => { const h = e.d !== last ? `<div class="day">${dayName(e.d)}</div>` : ''; last = e.d; return h + entryRow(e); }).join('')}${myMoney().months[V.month] ? `<div class="entry"><span class="icon" style="background:#453A1A;color:#FFD36B">${ICONS.pocket}</span><div>Pocket money<small>Added automatically on 1 ${mName(V.month)}</small></div><b>+${rs(myMoney().months[V.month].got)}</b></div>` : ''}</div>` : ''}</section>`;
}
function topWant(m) {
  const t = {}; inMonth(m).filter(isWant).forEach(e => { t[e.cat] = t[e.cat] || { cat: e.cat, amt: 0, n: 0 }; t[e.cat].amt += e.amt; t[e.cat].n++; });
  return Object.values(t).sort((a, b) => b.amt - a.amt);
}
const round10 = n => Math.round(n / 10) * 10;
// A yearly figure from her real pace, and only once there is enough to go on.
function yearPace(a, m) {
  const first = Object.values(S.entries).filter(e => e.by === 'self').map(e => e.d).sort()[0] || today();
  const from = first > m + '-01' ? first : m + '-01', end = `${m}-${pad(mLen(m))}`, to = today() < end ? today() : end;
  const days = Math.round((Date.parse(to) - Date.parse(from)) / 864e5) + 1;
  return days >= 14 && a.n >= 3 ? round10(a.amt / days * 365) : 0;
}
function insight(m) {
  const a = topWant(m)[0];
  const y = a && yearPace(a, m);
  if (!y) return '';
  return `<div class="card" style="background:#40330F"><h3>${CATS[a.cat].name}, ${a.n} times, about ${rs(Math.round(a.amt / a.n))} each</h3><p>At this pace that’s about ${rs(y)} a year. Same again next month, or change something?</p></div>`;
}
const hex = (color, got) => `<svg viewBox="0 0 80 88" aria-hidden="true"><path d="M40 3L76 23V65L40 85L4 65V23Z" fill="${got ? color : '#35325F'}"/>${got ? '<path d="M23 45L35 57L58 32" fill="none" stroke="#1B1A3A" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>' : '<rect x="28" y="42" width="24" height="19" rx="4" fill="#8B8AA8"/><path d="M32 42V36a8 8 0 0 1 16 0V42" fill="none" stroke="#8B8AA8" stroke-width="4"/>'}</svg>`;
function treesScreen(plain) {
  const st = streakOf(Object.values(S.entries), today()), c = challenge(), b = badges();
  return `<section class="hero"><div class="row between"><div><div class="count">${st.cur || Object.keys(st.done).length}</div><h1 style="margin-top:8px">${st.cur || !Object.keys(st.done).length ? `${st.cur === 1 ? 'day' : 'days'} in a row` : 'days logged so far'}</h1></div>${FLAME}</div>
    <p style="color:#D6D4F5">Longest: ${plural(st.best, 'day')}. ${look().stay}</p></section>
  <section class="wrap">
    <div class="card" style="background:#4A2B1D"><b>${W().week}</b><h2>${c.t}</h2><div class="steps">${Array.from({ length: c.n }, (_, i) => `<i class="${i < c.at ? 'on' : ''}"></i>`).join('')}</div><p>${c.at >= c.n ? look().praise : `${c.at} of ${c.n}. ${c.p}`}</p></div>
    ${plain ? '' : payCard(myMoney())}
    <h2>${look().all}</h2>
    <div class="grove">${look().things.map(t => { const got = t.days <= st.best; return `<div class="tree ${got ? '' : 'locked'}"><svg viewBox="-50 -120 100 124" aria-hidden="true">${treeArt(t)}</svg>${treeName(t)}<small>${got && S.me.german && t.en !== t.de ? t.en : plural(t.days, 'day')}</small></div>`; }).join('')}</div>
    <div class="card"><div class="row between"><h2>Badges to collect</h2><span class="soft">${b.filter(x => x.got).length} of ${b.length}</span></div>
    ${b.map(x => `<div class="badge ${x.got ? '' : 'locked'}">${hex(x.color, x.got)}<div><b>${x.name}</b><small>${x.how}</small></div></div>`).join('')}</div></section>`;
}
function maybeScreen() {
  const all = parked(), open = all.filter(x => !x.end), kept = sum(all.filter(x => x.end === 'skip').map(x => x.amt)), t = today(), f = V.park || { name: '', amt: '' };
  return `<section class="wrap"><h1>${W().list}</h1><p>${W().listSays}</p>
    <form class="card" id="maybeForm"><label>What is it?<input type="text" id="mName" maxlength="40" autocomplete="off" value="${esc(f.name)}" required></label><label>Price in rupees<input type="number" id="mAmt" inputmode="decimal" min="1" max="500000" step="any" value="${esc(f.amt || '')}" required></label><p class="soft" id="mWait">${f.amt ? `${W().held} for ${plural(waitDays(f.amt), 'day')}.` : ''}</p><button class="btn" ${soon() ? 'disabled' : ''}>${soon() ? `Opens on ${shortDay(OPENS)}` : W().park}</button></form>
    ${open.map(x => {
      const on = readyOn(x), ready = on <= t, days = Math.round(x.amt / S.me.allowance * 30);
      return `<div class="card"><div class="row between"><h2>${esc(x.name)}</h2><b>${rs(x.amt)}</b></div>
      <p>${days < 1 ? 'Less than a day of your pocket money.' : days <= 60 ? `That is ${plural(days, 'day')} of your pocket money.` : `That is about ${Math.round(x.amt / S.me.allowance)} months of your pocket money.`}</p>
      ${ready ? `<p><b>The wait is over. Still want it?</b></p><div class="row"><button class="btn line" data-a="skip" data-v="${esc(x.id)}">Let it go</button><button class="btn" data-a="bought" data-v="${esc(x.id)}">I bought it</button></div>`
      : `<p><b>${W().held} until ${DAYS[dow(on)]} ${shortDay(on)}.</b></p><button class="btn line" data-a="skip" data-v="${esc(x.id)}">Let it go</button><button class="link" style="text-align:center" data-a="bought" data-v="${esc(x.id)}">I already bought it</button>`}${S.goal && S.goal.n === x.name ? '' : `<button class="link" style="text-align:center" data-a="goalfrom" data-v="${esc(x.id)}">Make this my goal</button>`}</div>`;
    }).join('')}
    ${kept ? `<div class="card" style="background:#1A4038"><h2>${rs(kept)} ${W().off}</h2><p>Money you thought about and didn’t spend.</p></div>` : ''}
    <div class="card"><h2>How long things wait</h2>${TIERS.map(x => `<div class="row between"><span>${x.name}</span><b>${plural(x.days, 'day')}</b></div>`).join('')}</div></section>`;
}
const says = r => [r.label, r.yearly ? `${rs(r.amt)} a year` : '', r.next ? `then ${rs(perMonth(r.next))} a month from ${mName(r.next.from)} ${r.next.from.slice(0, 4)}` : r.to ? `until ${mName(r.to)} ${r.to.slice(0, 4)}` : ''].filter(Boolean).join(', ');
function dadRegular(k) {
  const list = k.regular || [], total = sum(list.map(perMonth));
  return `<div class="card" style="gap:6px"><div class="row between"><h2>Regular costs</h2>${list.length ? `<span class="soft">${rs(total)} a month</span>` : ''}</div>
    <p class="soft">These add themselves on the 1st. ${esc(k.name)} sees them too, under Essentials.</p>
    ${REGULAR.map(c => { const r = list.find(x => x.cat === c); return `<div class="entry"><span class="icon tint-need">${ICONS[c]}</span><div>${CATS[c].name}${r && says(r) ? `<small>${esc(says(r))}</small>` : ''}</div>${r ? `<b>${rs(perMonth(r))}</b>` : ''}<button class="icon" data-a="reg" data-v="${c}" aria-label="${r ? 'Change' : 'Set'} ${CATS[c].name}">${r ? ICONS.edit : ICONS.otherneed}</button></div>`; }).join('')}</div>`;
}
function openRegular(c, yearly) {
  const k = S.kids[V.kid] || S.kids[0], r = (k.regular || []).find(x => x.cat === c), y = yearly === undefined ? (r ? r.yearly : c === 'fees' || c === 'allen') : yearly;
  const typed = $('#regAmt') ? $('#regAmt').value : r ? r.amt : '';
  V.reg = { cat: c, yearly: y };
  $('#sheet').innerHTML = `<form class="sheet" id="regForm"><div class="row between"><h2>${CATS[c].name} for ${esc(k.name)}</h2><button type="button" class="icon" data-a="close" aria-label="Close">${ICONS.close}</button></div>
    <div class="seg"><button type="button" data-a="regper" data-v="" aria-pressed="${!y}">Each month</button><button type="button" data-a="regper" data-v="y" aria-pressed="${y}">Each year</button></div>
    <label>${y ? 'Yearly amount in rupees' : 'Monthly amount in rupees'}<input type="number" id="regAmt" inputmode="decimal" min="1" max="2000000" step="any" value="${esc(typed)}" required></label>
    <p class="soft" id="regSays"></p>${r && r.next ? `<p class="soft">This changes the rate until ${mName(r.to)}. ${rs(perMonth(r.next))} a month still starts in ${mName(r.next.from)} ${r.next.from.slice(0, 4)}.</p>` : ''}
    <button class="btn">Save</button>${r ? '<button type="button" class="btn line" data-a="regstop">Stop after this month</button>' : ''}</form>`;
  regSays(); openSheet();
}
const regSays = () => { const n = +$('#regAmt').value; $('#regSays').textContent = n > 0 ? `${rs(perMonth({ amt: n, yearly: V.reg.yearly }))} is added on the 1st of each month.` : ''; };
function setRegular(amt) {
  const k = S.kids[V.kid] || S.kids[0], c = V.reg.cat, old = (k.regular || []).find(x => x.cat === c), m = today().slice(0, 7), r = { p: k.id, cat: c, amt, yearly: V.reg.yearly };
  k.regular = (k.regular || []).filter(x => x.cat !== c).concat(Object.assign({}, old, amt ? r : { to: m < OPENS.slice(0, 7) ? OPENS.slice(0, 7) : m, next: undefined }));
  if (c === 'cab') k.cab = true;
  const now = Object.values(S.entries).find(e => e.id === `auto-${k.id}-${c}-${today().slice(0, 7)}` && !e.del);
  if (now && amt) { now.amt = perMonth(r); recount(); }
  S.outReg[k.id + '-' + c] = r; save(); sync(); closeAll(); draw();
  toast(amt ? `${CATS[c].name}: ${rs(perMonth(r))} a month for ${k.name}.` : `${CATS[c].name} stops after this month.`);
}
function dadParks(k) {
  const t = today(), all = (k.parks || []).slice().sort((a, b) => a.on < b.on ? 1 : -1);
  const open = all.filter(x => !x.end), done = all.filter(x => x.end && x.endOn >= addDays(t, -30));
  const row = (x, says) => `<div class="row between" style="min-height:48px"><div><b>${esc(x.name)}</b><small class="soft" style="display:block;font-size:14px">${says}</small></div><b>${rs(x.amt)}</b></div>`;
  return `<div class="card"><h2>${esc(k.name)}’s ${(LOOKS[k.theme] || LOOKS.garden).w.list}</h2>${open.length ? open.map(x => { const on = readyOn(x); return row(x, on <= t ? 'Ready to decide' : `${(LOOKS[k.theme] || LOOKS.garden).w.held} until ${DAYS[dow(on)]} ${shortDay(on)}`); }).join('') : '<p class="soft">Nothing waiting right now.</p>'}
    ${done.length ? `<div class="day">Decided in the last 30 days</div>${done.map(x => row(x, `${x.end === 'skip' ? 'Let it go' : x.endOn < readyOn(x) ? 'Bought before the wait ended' : 'Bought after waiting'}, ${shortDay(x.endOn)}`)).join('')}` : ''}</div>`;
}

/* ---------- Dad's screen: totals only ---------- */
/* ---------- Dad's OK on essentials ---------- */
function okCard(k) {
  const wait = waiting(k.id), list = live().filter(e => wait[e.id]).sort((a, b) => a.d < b.d ? -1 : 1);
  if (!list.length) return '';
  return `<div class="card" id="okCard"><div class="row between"><h2>Waiting for your OK</h2><b>${rs(sum(list.map(e => e.amt)))}</b></div>
    ${list.map(e => `<div style="display:grid;gap:8px"><div class="entry"><span class="icon tint-need">${ICONS[e.cat]}</span><div>${CATS[e.cat].name}<small>${esc([dayName(e.d), e.note].filter(Boolean).join(', '))}</small></div><b>${rs(e.amt)}</b></div><div class="row"><button class="btn line" data-a="okyes" data-v="${esc(e.id)}">Essential</button><button class="btn line" data-a="judge" data-v="${esc(e.id)}">Extra</button></div></div>`).join('<hr>')}
    ${list.length > 1 ? `<button class="btn" data-a="okall" data-v="${esc(k.id)}">All ${list.length} are essentials</button>` : ''}</div>`;
}
function decideOn(id, ok, cat, why) {
  const e = S.entries[id]; if (!e) return;
  // from and amt are what the sheet still holds, so a change she makes meanwhile is never decided by accident
  const was = S.outOk[id], from = was ? was.from : e.cat, first = e.was || e.cat;
  S.outOk[id] = { id, ok, cat: cat || '', why: why || '', from, amt: e.amt };
  S.entries[id] = Object.assign({}, e, ok === 'yes' ? { cat: first, ok, was: '', why: '' } : { cat, ok, was: first, why: why || '' });
}
function judgeSheet(id) {
  const e = S.entries[id]; if (!e) return;
  const k = S.kids.find(x => x.id === e.p), moved = e.ok === 'extra', first = CATS[e.was || e.cat].name;
  $('#sheet').innerHTML = `<div class="sheet"><div class="row between"><h2>${first}, ${rs(e.amt)}</h2><button class="icon" data-a="close" aria-label="Close">${ICONS.close}</button></div>
    <p class="soft">${esc([k && k.name, dayName(e.d), e.note].filter(Boolean).join(', '))}</p>
    ${moved || waiting(e.p)[id] ? `<button class="btn" data-a="okyes" data-v="${esc(id)}">${moved ? 'Move it back to essentials' : 'It’s an essential'}</button>` : ''}
    <h3 class="want">Make it an extra</h3><p class="soft">It comes out of ${k ? esc(k.name) + '’s' : 'her'} pocket money for ${mName(e.d.slice(0, 7))}.</p>
    <label>Reason, which she’ll see (optional)<input type="text" id="why" maxlength="60" autocomplete="off" value="${esc(e.why || '')}"></label>
    <div class="cats">${['food', 'shopping', 'cosmetics', 'dresses', 'fun', 'gifts', 'otherwant'].map(c => `<button class="tint-want" ${moved && e.cat === c ? 'aria-pressed="true"' : ''} data-a="okextra" data-v="${esc(id)}|${c}">${ICONS[c]}${CATS[c].name}</button>`).join('')}</div></div>`;
  openSheet();
}
const decided = text => { save(); sync(); recount(); closeAll(); draw(); toast(text); };
// Birthday money waits in a box for her to open. Opened or not, it is already in her savings.
const isBday = () => !!(S.me && S.me.bday) && today().slice(5) === S.me.bday;
const giftNow = () => awardsOf(S.me, today()).filter(g => today() <= (g.day || addDays(g.d, 60)) && !(S.opened || []).includes(g.k || g.d)).pop() || null;
const giftCard = () => giftNow() ? `<button class="card gift" data-a="gift" aria-label="Open your present"><svg viewBox="-50 -62 100 66" aria-hidden="true"><g class="wob">${giftBox()}</g></svg><span><b>${giftNow().k ? 'Your SSC jackpot is here' : 'A present is here for you'}</b><small>${giftNow().k ? 'Tap to open it.' : 'It came early. Tap to open it.'}</small></span></button>` : '';
const giftBox = () => '<rect x="-30" y="-34" width="60" height="36" rx="4" fill="#A66BEA"/><rect x="-6" y="-34" width="12" height="36" fill="#FFD84D"/><g class="lid"><rect x="-35" y="-44" width="70" height="13" rx="4" fill="#8A4FD3"/><rect x="-6" y="-44" width="12" height="13" fill="#FFD84D"/><path d="M0 -44C-8 -62 -26 -56 -16 -46ZM0 -44C8 -62 26 -56 16 -46Z" fill="#FFD84D"/></g>';
function giftSheet() {
  const g = giftNow(); if (!g) return;
  const C = ['#F0508C', '#FFD84D', '#5AC8FA', '#7BD08F', '#FF7A4D', '#fff'], pets = look() === LOOKS.pets, n = S.buddy && pets ? esc(S.buddy.n) : '';
  const who = pets ? buddyArt(Object.assign({}, S.buddy || { k: 'gold' }, { hat: g.k ? 'cap' : true }), 30, 'happy') : treeArt(look().things[0]) + ['#F0508C', '#5AC8FA'].map((c, i) => balloon(i ? 34 : -34, -78, c, i)).join('');
  const bits = Array.from({ length: 34 }, (_, i) => { const a = i * 2.4, d = 60 + i * 37 % 110; return `<g style="--x:${Math.round(Math.cos(a) * d)}px;--y:${Math.round(-70 - Math.abs(Math.sin(a)) * d)}px;--r:${i * 67 % 360}deg;--d:${i % 6 * .05}s" class="bit">${g.k && i % 2 ? '<circle r="9" fill="#FFC93C" stroke="#D99A0B" stroke-width="2"/><path d="M-3 -4H4M-3 -1H4M-3 -4Q4 -3 -3 2L2 5" fill="none" stroke="#A86F00" stroke-width="1.400"/>' : i % 3 ? `<rect x="-4" y="-7" width="8" height="14" rx="2" fill="${C[i % 6]}"/>` : `<circle r="5" fill="${C[i % 6]}"/>`}</g>`; }).join('');
  $('#sheet').innerHTML = `<div class="sheet present" id="present"><div class="row between"><h2 id="giftSays">For you</h2><button class="icon" data-a="close" aria-label="Close">${ICONS.close}</button></div>
    <button class="stage" data-a="unwrap" aria-label="Open the present"><svg viewBox="-170 -250 340 290" aria-hidden="true"><ellipse cy="22" rx="120" ry="12" fill="#000" opacity=".25"/><g class="out"><g transform="translate(0 -18) scale(1.350)">${who}</g></g><g class="wob"><g transform="translate(0 20) scale(1.700)">${giftBox()}</g></g><g class="bits">${bits}</g></svg></button>
    <div class="reveal" aria-live="polite"><p class="soft" id="giftHint">Tap the box</p></div></div>`;
  $('#present').dataset.n = n; openSheet();
}
function unwrap() {
  const p = $('#present'), g = giftNow(); if (!p || p.classList.contains('open') || !g) return;
  p.classList.add('open'); S.opened = (S.opened || []).concat(g.k || g.d); save();
  const days = g.k ? 0 : Math.round((Date.parse(g.day) - Date.parse(today())) / 864e5);
  $('#giftSays').textContent = g.k ? 'Jackpot!' : 'From Dad, with love';
  p.querySelector('.reveal').innerHTML = `<div class="big left">${rs(g.amt)}</div><p>It’s in your ${W().sav}, on top of your pocket money. Spend it, save it or put it towards a goal.</p><p class="soft">${g.k ? `${g.m} out of ${SSC.of}. All that work was yours. Well done, ${esc(S.me.name)}.` : days ? `${plural(days, 'day')} to your birthday${p.dataset.n ? `. ${p.dataset.n} has the hat ready` : ''}.` : 'Happy birthday!'}</p><button class="btn" data-a="giftdone">Thank you, Dad</button>`;
}
// The targets sit with the other treats until the result is in. Then the card goes, whatever the marks were.
const sscCard = () => S.me.ssc ? '' : `<div class="card"><h2>SSC jackpot</h2>${SSC.prizes.slice().reverse().map(p => `<div class="row between"><span>Above ${p[0]} out of ${SSC.of}</span><b style="color:var(--need)">+${rs(p[1])}</b></div>`).join('')}<p class="soft">One prize, the bigger one you reach. It goes into your ${W().sav} when your result is in.</p></div>`;
const sscAsk = k => { const r = k.ssc, won = sscOf(r, '9999')[0]; return r ? `<div class="card"><div class="row between"><h3>SSC result</h3><button class="link" data-a="ssc">Change</button></div><p>${r.m} out of ${SSC.of}. ${won ? `${rs(won.amt)} went into her savings on ${shortDay(r.on)}.` : 'No jackpot this time.'}</p></div>`
  : `<div class="card"><h3>SSC jackpot</h3><p class="soft">${SSC.prizes.slice().reverse().map(p => `${rs(p[1])} above ${p[0]}`).join(', or ')}. Type ${esc(k.name)}’s marks when the result is out and it reaches her by itself.</p><button class="btn line" data-a="ssc">Enter her marks</button></div>`; };
function sscSheet() {
  const k = S.kids[V.kid] || S.kids[0];
  $('#sheet').innerHTML = `<form class="sheet" id="sscForm" novalidate><div class="row between"><h2>${esc(k.name)}’s SSC result</h2><button type="button" class="icon" data-a="close" aria-label="Close">${ICONS.close}</button></div>
    <label>Marks out of ${SSC.of}<input type="number" id="sscM" inputmode="numeric" min="0" max="${SSC.of}" step="1" value="${k.ssc ? k.ssc.m : ''}"></label><p class="soft" id="sscSays"></p><button class="btn">Save</button>${k.ssc ? '<button type="button" class="btn line" data-a="sscgone">Remove this result</button>' : ''}</form>`;
  sscSays(); openSheet(); $('#sscM').focus();
}
const sscMarks = () => { const v = $('#sscM').value, n = +v; return v !== '' && Number.isInteger(n) && n >= 0 && n <= SSC.of ? n : null; };
function sscSays() { const k = S.kids[V.kid] || S.kids[0], m = sscMarks(), won = m === null ? null : sscOf({ m, on: today() }, today())[0]; $('#sscSays').textContent = m === null ? '' : won ? `${rs(won.amt)} goes into ${k.name}’s savings, with a notification to her.` : 'No jackpot. She won’t be told anything.'; }
function setSsc(m) {
  const k = S.kids[V.kid] || S.kids[0]; S.outSsc = Object.assign({}, S.outSsc, { [k.id]: m === null ? '' : m });
  k.ssc = m === null ? null : { m, on: k.ssc ? k.ssc.on : today() }; save(); sync(); closeAll(); draw(); toast(m === null ? 'Result removed.' : 'Result saved.');
}
// Dad sees it coming, so the date is never a surprise to him.
function giftSoon(k) {
  const t = today(), g = giftsOf(k.bday, addDays(t, 45)).pop(); if (!g || t > g.day) return '';
  return `<div class="card"><h3>${esc(k.name)}’s birthday is ${shortDay(g.day)}</h3><p class="soft">${t < g.d ? `${rs(g.amt)} goes into her savings by itself on ${shortDay(g.d)}. She’ll find it as a present to open.` : `${rs(g.amt)} went into her savings on ${shortDay(g.d)}.`}</p></div>`;
}
// Tells her once about anything Dad moved.
function movedCard() {
  const list = live().filter(e => e.ok === 'extra' && !S.told.includes(e.id));
  return !list.length ? '' : `<div class="card" style="background:#40330F"><h3>Dad moved ${list.length === 1 ? 'this' : 'these'} to extras</h3>${list.map(e => `<p><b>${CATS[e.was] ? CATS[e.was].name : CATS[e.cat].name}, ${rs(e.amt)}</b>${e.why ? `<br>${esc(e.why)}` : ''}</p>`).join('')}<p class="soft">It comes out of pocket money. Talk to him if you see it differently.</p><button class="btn line" data-a="told">Got it</button></div>`;
}
function dadScreen() {
  const k = S.kids[V.kid] || S.kids[0];
  if (!k) return '<section class="wrap"><h1>No one here yet</h1><p>Add the girls in the People tab of the sheet.</p></section>';
  const w = moneyOf(k.id, k.pocket, k.allowance, recordFor(k));
  const list = V.span === 'month' ? inMonth(V.month).filter(e => e.p === k.id).sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : (b.v || 0) - (a.v || 0)) : [];
  let last = '';
  return `<section class="wrap">${CFG.DEMO ? '<div class="row between"><span class="soft">Preview with made-up numbers</span><button class="link" data-a="swap">' + esc(demoDad.me.name) + '’s view</button></div>' : ''}<div class="row between"><h1>The girls</h1><button class="icon" data-a="settings" aria-label="Settings">${ICONS.gear}</button></div>
    <div class="seg">${S.kids.map((x, i) => `<button data-a="kid" data-v="${i}" aria-pressed="${x === k}">${esc(x.name)}${Object.keys(waiting(x.id)).length ? ` (${Object.keys(waiting(x.id)).length})` : ''}</button>`).join('')}</div>
    <div class="card row between" style="display:flex;background:#332C74;color:#fff"><div><h2>${plural(k.streak.cur, 'day')} in a row</h2><p style="color:#D6D4F5">${k.streak.today ? 'Logged today' : 'Today is still open'}. Longest: ${k.streak.best}.${k.nudge ? ` Evening reminder ${k.nudge}.` : ''}</p></div><span style="flex:none">${FLAME}</span></div>
    ${soon() ? `<div class="card"><p>Logging opens for everyone on ${shortDay(OPENS)}.</p></div>` : `<button class="btn" data-a="log">Add an essential for ${esc(k.name)}</button>`}
    ${okCard(k)}
    ${nudgeOffer()}${giftSoon(k)}
    ${pocketCard(w, k.name)}${monthBadge(w, k)}${savingsCard(w, k.name)}${goalCard(w, k.goal, k.name)}
    ${sscAsk(k)}${dadParks(k)}
    ${dadRegular(k)}
    ${monthBar()}${moneyCards(k.months, V.month, V.span, k.id)}
    ${list.length ? `<div class="card" style="gap:4px"><h2>Every entry</h2>${list.map(e => { const h = e.d !== last ? `<div class="day">${dayName(e.d)}</div>` : ''; last = e.d; return h + entryRow(e); }).join('')}</div>` : ''}</section>`;
}

/* ---------- logging ---------- */
const DAD_CATS = ['health', 'books', 'allen', 'toiletries', 'stationery', 'lunch', 'metro', 'ride', 'otherneed'];
// Whoever has a monthly cab sees it in place of the metro.
const travel = who => c => c === 'metro' && who.cab ? 'cab' : c;
function openLog(d, amt, maybe, name) {
  V.draft = { d: d || today(), s: amt ? String(amt) : '', step: 1, maybe: maybe || null, note: name || '' };
  drawLog(); openSheet();
}
function openEdit(id) {
  const e = S.entries[id]; if (!e) return;
  V.draft = { d: e.d, s: String(e.amt + (e.back || 0)), step: 1, maybe: null, note: e.note || '', edit: id, cat: e.cat, back: e.back || '', pot: !!e.pot };
  drawLog(); openSheet();
}
const drawLog = () => { $('#sheet').innerHTML = logHtml(); };
// Savings she could use now, counting back in the entry she is editing.
function logHtml() {
  const f = V.draft, dad = S.me.role === 'dad', kid = dad && (S.kids[V.kid] || S.kids[0]), y = addDays(today(), -1);
  const head = t => `<div class="row between"><button class="icon" data-a="${f.step === 2 ? 'step1' : 'close'}" aria-label="${f.step === 2 ? 'Back' : 'Close'}">${f.step === 2 ? ICONS.back : ICONS.close}</button><h2>${t}</h2><span class="icon"></span></div>`;
  const cat = c => `<button class="tint-${CATS[c].need ? 'need' : 'want'}" ${f.edit && c === f.cat ? 'aria-pressed="true"' : ''} data-a="cat" data-v="${c}">${ICONS[c]}${CATS[c].name}</button>`;
  return `<div class="sheet">` + (f.step === 1
    ? head(f.edit ? `Edit ${lower(f.cat)}` : dad ? `An essential for ${esc(kid.name)}` : 'How much?') + `<div class="amount ${f.s ? '' : 'zero'}" aria-live="polite">₹${f.s ? esc(f.s.replace(/^\d+/, x => (+x).toLocaleString('en-IN'))) : '0'}</div>
      <div class="row" style="justify-content:center">${[[today(), 'Today'], [y, 'Yesterday']].concat(![today(), y].includes(f.d) ? [[f.d, dayName(f.d)]] : []).filter(([v]) => v >= OPENS).map(([v, l]) => `<button class="chip" data-a="when" data-v="${v}" aria-pressed="${f.d === v}">${l}</button>`).join('')}</div>
      <div class="keys">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'x'].map(k => `<button data-a="key" data-v="${k}" ${k === 'x' ? 'aria-label="Delete digit"' : ''}>${k === 'x' ? ICONS.del : k}</button>`).join('')}</div>
      <button class="btn" data-a="step2" ${+f.s > 0 ? '' : 'disabled'}>Next</button>${f.edit ? `<button class="btn line" data-a="del" data-v="${esc(f.edit)}">Delete this entry</button>` : ''}`
    : head(`${rs(+f.s)} on what?`) + `<label>Note (optional)<input type="text" id="note" maxlength="60" autocomplete="off" value="${esc(f.note)}"></label>
      ${f.edit ? `<label>Friends paid me back (rupees)<input type="number" id="back" inputmode="decimal" min="0" max="${+f.s}" step="any" value="${esc(f.back)}"></label><p id="backErr" role="alert" hidden>That’s more than you spent.</p><button class="btn" data-a="cat" data-v="${f.cat}">Save changes</button>` : ''}
      ${dad ? `<div class="cats">${DAD_CATS.map(travel(kid)).map(cat).join('')}</div>` : `
      <h3 class="need">Essentials</h3><p class="soft">Log it now. Dad looks at most of these later; ${S.me.cab ? '' : 'metro, '}Rapido and lunch usually go straight through.</p><div class="cats">${['metro', 'ride', 'lunch', 'toiletries', 'stationery', 'health', 'books', 'allen', 'otherneed'].map(travel(S.me)).map(cat).join('')}</div>
      <h3 class="want">Extras</h3>${+f.s > 200 && !f.maybe && !f.edit ? `<div class="card" style="background:#40330F"><b>Not bought it yet?</b><p>An extra of ${rs(+f.s)} ${W().isHeld} for ${plural(waitDays(+f.s), 'day')} first.</p><button class="btn" data-a="parkit">${W().instead}</button></div>` : ''}<div class="cats">${['food', 'shopping', 'cosmetics', 'dresses', 'fun', 'gifts', 'otherwant'].map(cat).join('')}</div>`}`) + `</div>`;
}
const openSheet = () => { const s = $('#sheet'); if (!s.open) s.showModal(); s.scrollTop = 0; };
const closeAll = () => document.querySelectorAll('dialog[open]').forEach(d => d.close());

let toastTimer;
function toast(text, undo) {
  const t = $('#toast');
  t.innerHTML = `<span>${esc(text)}</span>${undo ? `<button data-a="undo" data-v="${esc(undo)}">Undo</button>` : ''}`;
  t.hidden = false;
  if (t.showPopover) { t.popover = 'manual'; try { t.hidePopover(); } catch (e) {} try { t.showPopover(); } catch (e) {} } // above an open sheet
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 6000);
}
function finish(cat, amt, d, note, pot) {
  const dad = S.me.role === 'dad';
  if (dad) return finishDad(cat, amt, d, note);
  const first = !streakOf(Object.values(S.entries), today()).done[d];
  const r = log(cat, amt, d, note, pot);
  V.tab = 'garden'; closeAll(); draw(); scrollTo(0, 0);
  if (S.buddy && look() === LOOKS.pets) trick(buddyEl(), kindOf(S.buddy), S.buddy.n, true); // logging is dinner
  if (r.tree) celebrate(r.tree);
  else toast(first && r.st.done[d] ? `Day ${r.st.cur}. ${look().grew}` : `${CATS[cat].name}${amt ? ' ' + rs(amt) : ''} logged.${waiting(S.me.id)[r.e.id] ? ' Waiting for Dad’s OK.' : ''}${amt && !CATS[cat].need && myMoney().now ? ` ${rs(myMoney().now.left)} pocket money left.` : ''}`, r.e.id);
  V.fresh = null; V.freshTree = null;
}
// The same need or want added by the other person within three days.
function twinOf(cat, amt, d) {
  const dad = S.me.role === 'dad', who = dad ? (S.kids[V.kid] || S.kids[0]).id : S.me.id;
  const auto = live().find(e => e.p === who && e.by === 'auto' && e.cat === cat && e.d.slice(0, 7) === d.slice(0, 7));
  if (auto) return auto;
  return live().find(e => e.p === who && e.cat === cat && e.amt + (e.back || 0) === amt && (e.by === 'self') === dad && e.d >= addDays(d, -3) && e.d <= addDays(d, 3));
}
function askTwin(cat, e) {
  const who = S.me.role === 'dad' ? S.kids.find(k => k.id === e.p).name : 'Dad';
  V.draft.sure = true;
  $('#sheet').innerHTML = `<div class="sheet"><h2>Is this the same one?</h2><p>${e.by === 'auto' ? `${CATS[cat].name} of ${rs(e.amt)} a month already ${cat === 'fees' || cat === 'allen' ? 'cover the year. This month’s was' : 'add themselves. This month’s was'} added` : `${esc(who)} already added ${lower(cat)} for ${rs(e.amt + (e.back || 0))}`} on ${shortDay(e.d)}.</p><button class="btn" data-a="same">Yes, don’t add it again</button><button class="btn line" data-a="cat" data-v="${cat}">No, it’s a different one</button></div>`;
  openSheet();
}
function saveEdit(cat) {
  const f = V.draft, old = S.entries[f.edit], back = Math.max(0, +f.back || 0);
  if (back > +f.s) { $('#backErr').hidden = false; return; }
  const now = Object.assign({}, old, { amt: Math.round((+f.s - back) * 100) / 100, back, cat, note: f.note, pot: !!f.pot && !CATS[cat].need });
  // his OK covers what he saw: a new category, a bigger amount or another day goes back to him
  if (now.ok === 'extra' ? CATS[cat].need : cat !== old.cat || now.amt > old.amt || f.d !== old.d) Object.assign(now, { ok: '', was: '', why: '' });
  if (f.d === old.d) put(now);
  else { put(Object.assign({}, old, { del: true })); put(Object.assign(now, { id: newId(), d: f.d, c: today() })); }
  recount(); V.month = f.d.slice(0, 7); closeAll(); draw(); toast('Changes saved.');
}
function finishDad(cat, amt, d, note) {
  const k = S.kids[V.kid] || S.kids[0], e = { id: newId(), p: k.id, d, amt, cat, by: 'dad', c: today(), del: false, note: note || '' };
  put(e); recount(); V.month = d.slice(0, 7); closeAll(); draw();
  toast(`${CATS[cat].name} ${rs(amt)} added for ${k.name}.`, e.id);
}
const recount = () => { if (S.me.role === 'dad') S.kids.forEach(k => { k.months = totalsOf(live().filter(e => e.p === k.id)); }); };
function remove(id) {
  const e = S.entries[id]; if (!e) return;
  V.gone = Object.assign({}, e, { del: true }); put(V.gone);
  if (V.gaveWay && V.gaveWay.id === id) { put(Object.assign({}, V.gaveWay.none, { del: false })); V.gaveWay = null; }
  recount(); draw();
}
function celebrate(t) {
  $('#sheet').innerHTML = `<div class="sheet" style="text-align:center;background:#1D1B45"><svg viewBox="-60 -128 120 136" style="width:220px;margin:12px auto 0;display:block" aria-hidden="true"><ellipse cy="2" rx="46" ry="6" fill="#275A49"/><g class="bloom">${treeArt(t)}</g></svg><h1>${treeName(t)}</h1><p>${S.me.german && t.en !== t.de ? t.en + '. ' : ''}You logged ${t.days} days in a row, and ${look().keep}.</p><button class="btn" data-a="close">${look().take}</button></div>`;
  openSheet();
}

/* ---------- day and settings sheets ---------- */
function daySheet(d) {
  const list = live().filter(e => e.d === d), t = today();
  if (d > t || d < OPENS) return;
  if (!list.length && (d === t || d === addDays(t, -1))) return openLog(d);
  $('#sheet').innerHTML = `<div class="sheet"><div class="row between"><h2>${dayName(d)}</h2><button class="icon" data-a="close" aria-label="Close">${ICONS.close}</button></div>
    ${list.length ? `<div class="card" style="gap:4px">${list.map(entryRow).join('')}</div>` : `<p>${streakOf(Object.values(S.entries), t).rained[d] ? look().covered + ', so your streak carried on.' : 'Nothing logged. You can still add what you spent; it won’t change your streak.'}</p>`}
    <button class="btn" data-a="log" data-v="${d}">Add a spend to this day</button></div>`;
  openSheet();
}
function settingsSheet() {
  const dad = S.me.role === 'dad', wait = Object.keys(S.out).length + Object.keys(S.outParks).length + (S.outState ? 1 : 0) + Object.keys(S.outReg).length + Object.keys(S.outOk).length;
  $('#sheet').innerHTML = `<div class="sheet"><div class="row between"><h2>Settings</h2><button class="icon" data-a="close" aria-label="Close">${ICONS.close}</button></div>
    <div class="card" id="saving"><h3>${dad && window.HOME ? 'The girls’ side' : 'Saving'}</h3><p>${CFG.DEMO ? 'This is a preview with made-up numbers. Nothing is saved.' : V.err === 'code' ? 'Your code no longer works. Ask Dad for a new one.' : lost() ? 'This phone lost its code. Tap Sync now to type it again.' : wait ? `${plural(wait, 'change')} waiting to sync.${V.err ? ' ' + V.why : ''} Saved on this phone until then.` : 'Everything is synced.'}</p>${CFG.DEMO ? '' : '<button class="btn line" data-a="syncnow">Sync now</button>'}</div>
    ${dad && window.HOME ? HOME.settings() : ''}${nudgeCard()}
    <button class="btn line" data-a="tour">${dad ? 'See the girls’ welcome tour' : 'See the welcome tour'}</button>
    ${CFG.DEMO ? `<button class="btn" data-a="swap">${dad ? `See ${esc(demoDad.me.name)}’s view` : 'See Dad’s view'}</button>` : '<button class="link" data-a="leave">Use a different code</button>'}</div>`;
  openSheet();
}

/* ---------- monthly recap ---------- */
function pickState(m) {
  const p = S.picks[m]; if (!p || p.k === 'none') return null;
  if (p.k === 'enjoy') return { label: 'Spend on one thing you’ll really enjoy.', at: `${plural(picked(monthDays(m)), 'pick')} with a note so far.` };
  if (p.k === 'quiet') return { label: 'Have 10 days with no extras.', at: `${quietDays(monthDays(m))} so far.` };
  if (p.k === 'daily') { const done = streakOf(Object.values(S.entries), today()).done; return { label: 'Log every day.', at: `${plural(monthDays(m).filter(d => done[d]).length, 'day')} so far.` }; }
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
    return `<circle cx="${at[i][0]}" cy="${y}" r="${r[i]}" fill="${fill[i]}"/><g text-anchor="middle" transform="translate(${out ? Math.max(62, Math.min(280, at[i][0])) : at[i][0]} ${out ? y + r[i] + 22 : y})" fill="${out ? '#F3F1FF' : ink[i]}">${out ? `<text font-weight="700" font-size="16">${CATS[x.cat].name} ${rs(x.amt)}</text>` : `<text font-family="Bricolage" font-weight="800" font-size="${Math.round(r[i] * .4)}">${rs(x.amt)}</text><text y="22" font-weight="700" font-size="16">${CATS[x.cat].name}</text>`}</g>`;
  }).join('')}</svg>`;
}
function openRecap(m) {
  const list = inMonth(m), st = streakOf(Object.values(S.entries), today()), days = monthDays(m), logged = days.filter(d => st.done[d]).length;
  const wants = wantsIn(m), top = topWant(m), nm = mAdd(m, 1), so = m === today().slice(0, 7) ? ' so far' : '';
  const wk = DAYS.map((_, i) => sum(list.filter(e => isWant(e) && dow(e.d) === i).map(e => e.amt))), hi = wk.indexOf(Math.max(...wk)), q = quietDays(days);
  const share = top[0] ? top[0].amt / wants : 0, sky = skyFor(12);
  const say = share > .62 ? `Most of your extras were ${CATS[top[0].cat].name.toLowerCase()}` : share > .45 ? `About half your extras were ${CATS[top[0].cat].name.toLowerCase()}` : top[0] ? `Your biggest extra was ${lower(top[0].cat)}` : '';
  const s = [];
  s.push(['#1D1B45', `<h2>${look().month(mName(m))}${so}</h2><p>${plural(logged, 'day')} logged out of ${so ? +today().slice(8) : days.length}.</p><div style="margin:0 -24px">${gardenArt({ days: bed(m).map(d => Object.assign({}, d, { fresh: false })), best: st.best, next: null, sky, pets: look() === LOOKS.pets, buddy: S.buddy && look() === LOOKS.pets ? Object.assign(buddyNow(), { still: true, mood: 'happy' }) : null, still: true }).replace(/role="button" tabindex="0" data-a="day" data-v="[^"]*"/g, 'role="img"')}</div>`]);
  const w = myMoney(), x1 = w.months[m];
  if (x1) s.push(['#123B33', `<h2>${wants ? `${rs(wants)} on extras${so}` : `No extras${so || ' this month'}`}</h2><p>${x1.past ? 'That went past your pocket money.' : x1.out ? `Your ${rs(x1.got)} pocket money, and ${rs(x1.out)} from your ${W().sav}.` : `Out of ${rs(x1.got)} pocket money.`} Essentials aren’t counted. They’re just life.</p>
    <div class="split" style="height:200px"><i class="fill-want" style="flex:${wants || .01}"></i><i class="fill-need" style="flex:${x1.left || .01}"></i></div>
    <div class="row between"><b class="big" style="font-size:24px">Extras<br>${rs(wants)}</b><b class="big" style="font-size:24px;text-align:end">Not spent<br>${rs(x1.left)}</b></div>`]);
  if (top[0]) {
    s.push(['#40330F', `<h2>${say}</h2>${bubbles(top.slice(0, 3))}`]);
    const wd = list.filter(isWant), seenDays = days.filter(d => st.done[d]).length, onHi = new Set(wd.filter(e => dow(e.d) === hi).map(e => e.d)).size;
    if (seenDays >= 21 && wd.length >= 8 && onHi >= 3 && wk[hi] >= wants * .3) s.push(['#4A2B1D', `<h2>${DAYS[hi]}s are your spending day</h2><div class="week">${wk.map((v, i) => `<div>${i === hi ? rs(v) : ''}<i style="height:${v / wk[hi] * 150}px;${i === hi ? 'background:var(--want)' : ''}"></i>${DAYS[i].slice(0, 3)}</div>`).join('')}</div><p>${rs(wk[hi])} of your ${rs(wants)} in extras went on ${DAYS[hi]}s.</p>`]);
    const y = yearPace(top[0], m), n = Math.min(top[0].n, 40);
    if (y) s.push(['#46203A', `<h2>${rs(y)} a year on ${lower(top[0].cat)}, at this pace</h2><svg viewBox="0 0 342 ${Math.ceil(n / 8) * 48 + 8}" role="img" aria-label="${top[0].n} ${look().mark}, one for each time">${Array.from({ length: n }, (_, i) => `<g transform="translate(${28 + (i % 8) * 41} ${48 + Math.floor(i / 8) * 48}) scale(1.15)">${look().marks[top[0].cat].art}</g>`).join('')}</svg><p>That’s ${top[0].n} times this month, at about ${rs(Math.round(top[0].amt / top[0].n))} each.</p><p>Same again next month, or change something? Either is fine. It’s your call.</p>`]);
  }
  if (x1) s.push(['#143C42', `<h2>${so ? `${rs(x1.left)} of your pocket money is left` : x1.saved ? `${rs(x1.saved)} moved to your ${W().sav}` : 'Nothing left over this time'}</h2><div style="display:grid;justify-items:center">${jar(x1.pot + (so ? x1.left : 0), 6000).replace('class="jar"', 'style="width:190px;display:block"')}</div><p>${so ? W().would(rs(x1.pot + x1.left)) : `You have ${rs(x1.pot)} saved${x1.out ? `, after using ${rs(x1.out)}` : ''}. It’s yours to use as you like.`}</p>${!so && x1.saved ? `<p>The same every month would make ${rs(x1.saved * 12)} in a year.</p>` : ''}`]);
  const won = x1 && !so ? rewardsOf(live(), st, m, x1.gross, x1.past, m === firstMonth(live()), today()) : [];
  if (won.length) s.push(['#40330F', `<h2>${W().pay[won[0].k]}</h2><div style="display:grid;justify-items:center">${hex(won[0].amt > 0 ? '#fff' : PAY_LOOK[won[0].k], won[0].amt > 0).replace('<svg', '<svg style="width:150px"')}</div>${won.map(b => `<div class="row between"><b>${W().pay[b.k]}</b><b class="big" style="font-size:24px">${signed(b.amt)}</b></div>`).join('')}<p>${won.some(b => b.amt > 0) ? `Bonuses land in your ${W().sav} on 2 ${mName(nm)}. ` : ''}${won.some(b => b.amt < 0) ? `What comes off is taken once, from ${mName(nm)}’s pocket money. Then it starts fresh.` : ''}</p>`]);
  s.push(['#262C60', `<h2>${plural(q, 'day')} with no extras</h2><svg viewBox="0 0 342 ${Math.max(1, Math.ceil(q / 8)) * 48 + 8}" role="img" aria-label="${q} ${look().mark}">${Array.from({ length: q }, (_, i) => `<g transform="translate(${28 + (i % 8) * 41} ${48 + Math.floor(i / 8) * 48}) scale(1.15)">${look().marks.quiet.art}</g>`).join('')}</svg><p>${look().each} Your longest streak is ${plural(st.best, 'day')}.</p>`]);
  const cut = top.find(t => t.cat !== 'food'), x = cut ? Math.max(50, Math.floor(cut.amt * .8 / 50) * 50) : 0, p = S.picks[nm] || {};
  const opt = (k, l, c, v) => `<button class="pick" data-a="pick" data-v="${nm}|${k}|${c || ''}|${v || ''}" aria-pressed="${p.k === k}">${l}</button>`;
  s.push(['#38285E', `<h2>${W().pick(mName(nm))}</h2><div style="display:grid;gap:10px">${cut && x < cut.amt ? opt('trim', `Keep ${CATS[cut.cat].name.toLowerCase()} under ${rs(x)}`, cut.cat, x) : ''}${opt('enjoy', 'Spend on one thing I’ll really enjoy')}${opt('daily', 'Log every day')}${opt('none', 'Nothing new, just keep tracking')}</div><p>It’s your plan. You can change it any time.</p>`]);
  showReel(s, 'recap', () => { if (!S.seen.includes(m)) { S.seen.push(m); keepState(); } });
}
// Slides she moves through one at a time: the monthly recap and the welcome tour.
let reelDone = null;
function showReel(s, what, done) {
  const r = $('#recap'), last = what === 'recap' ? 'Done' : 'Start';
  reelDone = done; r.setAttribute('aria-label', what === 'recap' ? 'Monthly recap' : 'Welcome tour');
  r.innerHTML = `<div class="ticks" aria-hidden="true">${s.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div><div class="reel" tabindex="0">${s.map(x => `<section class="slide ${x[2] || ''}" style="background:${x[0]}">${x[1]}</section>`).join('')}</div>
    <div class="reelnav"><button class="btn alt" data-a="reel" data-v="-1" aria-label="Close ${what}">${ICONS.close}</button><button class="btn" data-a="reel" data-v="1">Next</button></div>`;
  const reel = r.querySelector('.reel');
  reel.onscroll = () => {
    const i = Math.round(reel.scrollLeft / reel.clientWidth), end = i === s.length - 1;
    r.querySelectorAll('.ticks i').forEach((t, j) => t.classList.toggle('on', j <= i));
    const b = r.querySelectorAll('.reelnav button');
    b[0].innerHTML = i ? ICONS.back : ICONS.close; b[0].setAttribute('aria-label', i ? 'Back' : `Close ${what}`); b[1].textContent = end ? last : 'Next';
  };
  r.showModal(); reel.scrollLeft = 0;
}
function reelBy(n) {
  const r = $('#recap'), reel = r.querySelector('.reel'), i = Math.round(reel.scrollLeft / reel.clientWidth) + n;
  if (i < 0) return r.close();
  if (i >= reel.children.length) { if (reelDone) reelDone(); r.close(); draw(); return; }
  reel.scrollTo({ left: i * reel.clientWidth, behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
}

/* ---------- welcome tour ---------- */
// A made-up month, so the pictures in the tour show a garden that is already growing.
function sampleMonth(p) {
  const E = {}; let n = 0;
  const add = (d, cat, amt, by, note) => { const id = 'tour' + (++n); E[id] = { id, p, d, c: d, cat, amt, by: by || 'self', del: false, note: note || '', v: n }; };
  add('2027-02-01', 'recharge', 260, 'auto');
  add('2027-01-20', 'shopping', 1360, 'sample'); // so the picture has some savings in it
  for (let i = 1; i <= 24; i++) {
    const d = `2027-02-${pad(i)}`;
    if (i === 12) continue;
    if (i % 7 === 6) add(d, 'food', 120 + i * 5, 'self', 'With friends'); else if (i % 7 === 3) add(d, 'food', 80); else if (i === 9) add(d, 'cosmetics', 199, 'self', 'Nail polish'); else if (i === 17) add(d, 'fun', 150); else if (i === 21) add(d, 'shopping', 349); else if (i % 7 !== 0) add(d, 'ride', 60); else add(d, 'none', 0);
    if (i % 7 === 1) add(d, 'stationery', 45);
  }
  Object.values(E).forEach(e => { if (e.cat === 'stationery') e.ok = 'yes'; });
  return E;
}
function openTour() {
  const real = S, seen = V, dad = isDad(), kid = dad ? S.kids[V.kid] || S.kids[0] : S.me, shots = {}, L = LOOKS[kid && kid.theme] || LOOKS.garden;
  if (!kid) return;
  const me = { id: kid.id, name: kid.name, role: 'kid', allowance: kid.allowance || 2000, german: !!kid.german, theme: kid.theme, cab: !!kid.cab };
  const park = (id, name, amt, on, end) => ({ id, p: me.id, name, amt, on, end: end || '', endOn: end ? '2027-02-20' : '' });
  // The real screens, with their buttons switched off.
  const shot = (html, up, tab) => `<div class="shot" inert aria-hidden="true"><div><div class="up" style="top:-${up}px">${html}</div>${tab ? navBar(tab) : ''}</div></div>`.replace(/ (id|for|required|role|tabindex)="[^"]*"/g, '').replace(/ data-a="/g, ' data-x="');
  try {
    asIf = '2027-02-24';
    S = { code: '', me, entries: sampleMonth(me.id), out: {}, parks: { a: park('a', 'Headphones', 1499, '2027-02-22'), b: park('b', 'Phone case', 450, '2027-02-18', 'skip') }, outParks: {}, picks: {}, seen: ['2027-01'], outState: 0, outReg: {}, regular: [], kids: [], nudge: null, outNudge: null, buddy: S.buddy || { k: 'gold', n: 'Biscuit' }, goal: { n: 'Headphones', amt: 1499, per: 500 } };
    V = { tab: 'garden', month: '2027-02', span: 'month', kid: 0, draft: { d: asIf, s: '180', step: 2, note: 'With friends', back: '' } };
    shots.garden = shot(gardenScreen(), 0, 'garden');
    shots.log = shot(logHtml(), 0);
    shots.pocket = shot(`<section class="wrap">${pocketCard(myMoney())}${goalCard(myMoney(), S.goal)}${savingsCard(myMoney())}</section>`, 0, 'garden');
    shots.money = shot(moneyScreen(), 0, 'money');
    shots.maybe = shot(maybeScreen(), 402, 'maybe');
    shots.trees = shot(treesScreen(true), 0, 'trees');
    shots.pay = shot(`<section class="wrap">${payCard(myMoney())}</section>`, 0, 'trees');
    const top = topWant('2027-02');
    shots.recap = shot(`<div style="background:#40330F;padding:40px 24px 600px;display:grid;gap:20px"><h2 style="font-size:38px;line-height:1.03">Your biggest extra was ${lower(top[0].cat)}</h2>${bubbles(top.slice(0, 3)).replace('<svg', '<svg style="display:block;width:100%"')}</div>`, 0);
  } finally { asIf = null; S = real; V = seen; }
  const s = [
    ['#1D1B45', `<h2>${L.w.hello(esc(me.name))}</h2><p>${L.welcome}</p>${shots.garden}`, 'tour'],
    ['#40330F', `<h2>Log it in seconds</h2><p>Type the amount, then tap what it was for. Spent nothing? That counts too.</p>${shots.log}`, 'tour'],
    ['#143C42', `<h2>${rs(me.allowance)} on the 1st of every month</h2><p>That’s your pocket money for extras. Whatever you don’t spend moves to your ${L.w.sav}, and it’s yours to use as you like.</p>${shots.pocket}`, 'tour'],
    ['#40330F', `<h2>Why save some?</h2><p>Small amounts add up. Here’s a year of putting some aside each month.</p><div class="week" style="grid-template-columns:repeat(3,1fr);gap:12px;font-size:14px;height:auto">${[300, 500, 1000].map(n => `<div>${rs(n * 12)}<i style="height:${n / 1000 * 90}px;background:var(--need);border-radius:12px 12px 0 0"></i>${rs(n)} a month</div>`).join('')}</div>
      <p><b>Bigger things.</b> Choose a goal and the app shows when you could have it.</p><p><b>Your call.</b> It’s your money, so you choose what it’s for.</p>`],
    ['#123B33', `<h2>${L.w.tMoney}</h2><p>The total counts only your extras. Essentials are listed below it. Tap back to compare months.</p>${shots.money}`, 'tour'],
    ['#46203A', `<h2>${L.w.tPark}</h2><p>Small things wait a day, big ones a week. Then decide if you still want it.</p>${shots.maybe}`, 'tour'],
    ['#262C60', `<h2>${L.streak}</h2><p>${L.streakSays}</p>${shots.trees}`, 'tour'],
    ['#40330F', `<h2>Badges worth real money</h2><p>Log every day of a month and ${rs(Math.round(me.allowance * REWARDS.full))} goes into your ${L.w.sav}. Missed days never cost you anything.</p>${shots.pay}`, 'tour'],
    ['#4A2B1D', `<h2>${L.w.tBack}</h2><p>A short recap shows what you spent on, what you saved and one thing to try next.</p>${shots.recap}`, 'tour'],
    ['#1D1B45', `<h2>${soon() ? `${L.opens} on ${shortDay(OPENS)}` : L.ready}</h2><p>${soon() ? 'Log every day from then on, even the days you spend nothing.' : 'Log something today, even if you spent nothing.'}</p>${dad ? '' : tourNudge()}<svg viewBox="0 0 342 210" aria-hidden="true"><path d="M0 150C80 120 200 160 342 128V210H0Z" fill="#2C6059"/><g transform="translate(90 146)">${treeArt(L.things[1])}</g><g transform="translate(250 144) scale(.9)">${treeArt(L.things[L === LOOKS.pets ? 0 : 8])}</g>${['food', 'quiet', 'shopping', 'fun', 'quiet', 'gifts'].map((f, i) => `<g transform="translate(${30 + i * 56} ${190 - i % 2 * 12}) scale(1.200)">${L.marks[f].art}</g>`).join('')}</svg>`]
  ];
  if (L === LOOKS.pets) s.splice(1, 0, ['#46203A', `<h2>A pet of your own</h2><p>Choose one and name it. It eats when you log your day, even when you spent nothing. It grows up as you go.</p><div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">${Object.values(BUDDIES).map(b => `<svg viewBox="-50 -106 100 110" aria-hidden="true">${petArt(b, 'happy', true)}</svg>`).join('')}</div>`]);
  showReel(s, 'tour', !dad && L === LOOKS.pets && !S.buddy ? () => setTimeout(() => { V.pick = null; chooseSheet(); }, 60) : null);
  if (!dad && !S.toured) { S.toured = true; save(); }
}
const tourNudge = () => {
  if (!S.nudge || !canNudge || Notification.permission === 'denied') return '<div id="tourNudge" hidden></div>';
  const on = nudgeIsOn(), wait = nudgeWait();
  return `<div class="card" id="tourNudge"><h3>${on ? W().bellOn : wait ? 'Turning it on' : W().bell}</h3><p>${on ? 'One is on its way now, so you can see it works.' : 'Only on days you haven’t logged yet.'}</p>${on || wait ? '' : '<button class="btn" data-a="nudgeon">Turn on</button>'}</div>`;
};

/* ---------- joining ---------- */
function joinScreen() {
  const ready = !!CFG.API, pets = look() === LOOKS.pets;
  return `<div class="join"><form id="join"><h1 style="font-size:40px">${pets ? 'Your pets are waiting to meet you' : 'Grow something by keeping track'}</h1><p>${ready ? 'Type the code you were given. You only do this once.' : 'Setup isn’t finished: add the sheet’s address to config.js.'}</p>
    <label>Your code<input type="text" id="code" autocapitalize="characters" autocomplete="off" spellcheck="false" placeholder="XXXX-XXXX" required ${ready ? '' : 'disabled'}></label>
    <p id="joinErr" role="alert"></p><button class="btn" ${ready ? '' : 'disabled'}>${pets ? 'Open my Kennel Club' : 'Start my garden'}</button></form>
    <svg viewBox="0 0 390 230" aria-hidden="true"><path d="M0 90C90 50 180 90 250 78C310 68 350 60 390 66V230H0Z" fill="#2C6059"/><path d="M0 150C80 130 200 160 390 134V230H0Z" fill="#275A49"/><g transform="translate(80 128)">${treeArt(look().things[1])}</g><g transform="translate(300 118) scale(.9)">${treeArt(look().things[pets ? 0 : 8])}</g>${['food', 'quiet', 'shopping', 'fun', 'quiet', 'food', 'gifts'].map((f, i) => `<g transform="translate(${34 + i * 54} ${196 - i % 2 * 12}) scale(1.200)">${look().marks[f].art}</g>`).join('')}</svg></div>`;
}

/* ---------- drawing and events ---------- */
const navBar = on => `<nav aria-label="Main">${[look().tabs[0], ['money', 'Money', 'money'], look().tabs[1], ['maybe', W().tab, look() === LOOKS.pets ? 'leash' : 'maybe']].map(([k, l, i]) => `<button data-a="tab" data-v="${k}" ${on === k ? 'aria-current="page"' : ''}>${ICONS[i]}${l}</button>`).join('')}</nav>`;
function draw() {
  const app = $('#app');
  if (!S.me) { app.innerHTML = joinScreen(); return; }
  if (S.me.role === 'dad') {
    if (CFG.HOME && !CFG.DEMO && !window.HOME && !V.noHome) { loadHome(); app.innerHTML = '<section class="wrap"><p class="soft">Opening…</p></section>'; return; }
    app.innerHTML = window.HOME && HOME.tab() !== 'girls' ? HOME.screen() : dadScreen();
    if (window.HOME) app.insertAdjacentHTML('beforeend', HOME.nav());
    if (lost()) app.querySelector('.wrap').insertAdjacentHTML('afterbegin', againCard());
    return;
  }
  if (isViewer()) { app.innerHTML = viewerScreen(); if (lost()) app.querySelector('.wrap').insertAdjacentHTML('afterbegin', againCard()); return; }
  if (toPetPage()) return;
  app.innerHTML = { garden: gardenScreen, money: moneyScreen, trees: () => treesScreen(), maybe: maybeScreen, future: futureScreen }[V.tab]() + navBar(V.tab === 'future' ? 'money' : V.tab);
  if (lost()) { app.querySelector('.panel, .wrap').insertAdjacentHTML('afterbegin', againCard()); }
}
// Dad's own side is a separate file with its own private sheet. The girls' phones never load it.
function loadHome() {
  if (V.loading) return; V.loading = true;
  window.KIT = { $, esc, rs, today, mName, mAdd, plural, dayName, shortDay, newId, sum, openSheet, closeAll, toast, live, waiting, monthBar, draw, save, sync, addDays, moneyOf, coverCard, CFG, S: () => S, V: () => V };
  const add = (src, then) => { const s = document.createElement('script'); s.src = src; s.onload = then; s.onerror = () => { V.noHome = true; draw(); }; document.head.append(s); };
  add('homerules.js', () => add('home.js', () => { if (window.HOME) { Object.assign(ACT, HOME.acts); V.month = lastMonth(); } else V.noHome = true; draw(); }));
}
const keepNote = () => { const n = $('#note'), b = $('#back'); if (b) V.draft.back = b.value; if (n) V.draft.note = n.value.trim(); };
const ACT = {
  ourslook: oursLook,
  tab: v => { $('#toast').hidden = true; V.park = null; V.tab = v; V.month = today().slice(0, 7); V.span = 'month'; draw(); scrollTo(0, 0); },
  span: v => { V.span = v; draw(); },
  month: v => { V.month = V.span === 'year' ? mAdd(V.month, 12 * v) : mAdd(V.month, +v); if (V.month > lastMonth()) V.month = lastMonth(); draw(); },
  kid: v => { V.kid = +v; draw(); },
  log: v => soon() ? toast(`Logging starts on ${shortDay(OPENS)}.`) : openLog(v), day: v => daySheet(v),
  nothing: v => finish('none', 0, v), quick: v => finish(v.split('|')[0], +v.split('|')[1], today()),
  when: v => { V.draft.d = v; drawLog(); },
  key: k => { const f = V.draft; if (k === 'x') f.s = f.s.slice(0, -1); else if (k === '.' ? f.s && !f.s.includes('.') : !/\.\d\d$/.test(f.s) && +(f.s + k) <= 500000) f.s = f.s === '0' && k !== '.' ? k : f.s + k; drawLog(); const b = document.querySelector(`[data-a=key][data-v="${k}"]`); if (b) b.focus({ preventScroll: true }); },
  step2: () => { V.draft.step = 2; drawLog(); openSheet(); }, step1: () => { keepNote(); V.draft.step = 1; drawLog(); },
  edit: openEdit, gift: giftSheet, unwrap, ssc: v => { if (v) V.kid = +v; sscSheet(); }, sscgone: () => setSsc(null), giftdone: () => { closeAll(); draw(); scrollTo(0, 0); playWith(); },
  same: () => { closeAll(); toast('Not added twice.'); },
  cat: c => { keepNote(); const f = V.draft; if (f.edit) return saveEdit(c); const twin = !f.sure && twinOf(c, +f.s, f.d); if (twin) return askTwin(c, twin); if (f.maybe) endPark(f.maybe, 'buy'); if (f.goal) { S.goal = null; keepState(); } finish(c, +f.s, f.d, f.note, f.pot); },
  close: closeAll, del: id => { closeAll(); remove(id); toast('Entry deleted.', id); },
  undo: id => { if (window.HOME && HOME.undo(id)) return; const e = S.entries[id] || (V.gone && V.gone.id === id ? V.gone : null); if (e) { if (e.del) { put(Object.assign({}, e, { del: false })); recount(); draw(); } else remove(id); } $('#toast').hidden = true; },
  reg: c => openRegular(c), regper: v => openRegular(V.reg.cat, !!v), regstop: () => setRegular(0),
  nudgeon: nudgeOn, nudgeoff: () => nudgeOff(), nudgeno: () => { S.nudgeNo = true; save(); draw(); toast('You can turn it on later in Settings.'); },
  tour: () => { closeAll(); openTour(); }, goal: goalSheet, goalgone: () => { S.goal = null; keepState(); closeAll(); draw(); toast('Goal removed. Your savings stay as they are.'.replace('savings stay as they are', W().sav + ' stays as it is')); },
  goalbuy: () => { const g = S.goal; openLog(today(), g.amt, null, g.n); V.draft.pot = true; V.draft.goal = true; }, goalfrom: id => { const x = S.parks[id]; goalSheet(null, null, { n: x.name, amt: x.amt, per: '' }); }, rules: () => { V.tab = 'trees'; draw(); const p = $('#pay'); if (p) p.scrollIntoView(); }, icon: () => { sync(); iconSheet(); }, iconcopy: v => navigator.clipboard.writeText(v).then(() => toast('Link copied. Paste it in Safari.'), () => toast('Press and hold the link to copy it.')), play: playWith, petpet: (v, el) => trick(el, v), choose: () => { V.pick = null; chooseSheet(); }, pet: k => { keepPet(); V.pick.k = k; chooseSheet(); }, judge: judgeSheet, okyes: id => { const e = S.entries[id], back = e && e.ok === 'extra'; decideOn(id, 'yes'); decided(back ? 'Back in essentials.' : 'Approved as an essential.'); },
  okall: p => { const ids = Object.keys(waiting(p)); ids.forEach(id => decideOn(id, 'yes')); decided(`${plural(ids.length, 'essential')} approved.`); },
  okextra: v => { const [id, c] = v.split('|'), why = $('#why').value.trim(); decideOn(id, 'extra', c, why); decided('Moved to extras.'); },
  told: () => { S.told = live().filter(e => e.ok === 'extra').map(e => e.id); save(); draw(); }, settings: settingsSheet, recap: openRecap, reel: v => reelBy(+v),
  pick: v => { const p = v.split('|'); S.picks[p[0]] = { k: p[1], cat: p[2], x: +p[3] }; keepState(); document.querySelectorAll('.pick').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); },
  parkit: () => { keepNote(); V.park = { name: V.draft.note, amt: +V.draft.s }; closeAll(); V.tab = 'maybe'; draw(); scrollTo(0, 0); $('#mName').focus(); },
  skip: id => { endPark(id, 'skip'); draw(); toast('Let go. That money is still yours.'); },
  bought: id => { const x = S.parks[id]; openLog(today(), x.amt, id, x.name); },
  syncnow: async (v, el) => { if (lost()) { closeAll(); V.tab = 'garden'; draw(); $('#again').scrollIntoView({ block: 'center' }); $('#againCode').focus({ preventScroll: true }); return; } if (el) { el.disabled = true; el.textContent = 'Syncing, about 10 seconds…'; } const ok = await resync(); if (!$('#saving')) return; settingsSheet(); toast(ok ? 'Synced.' : 'Couldn’t reach the sheet. Your entries are safe on this phone.'); },
  leave: () => { if (window.HOME && HOME.unsent() || Object.keys(S.out).length + Object.keys(S.outParks).length) return toast('Sync first, so no entries are lost.'); if (window.HOME) { HOME.forget(); S.share = S.outShare = S.outOurs = false; S.ours = true; } closeAll(); if (canNudge) nudgeOff(true); if (stop) stop.abort(); stop = null; S.nudge = null; S.outNudge = null; S.nudgeNo = false; S.toured = false; S.buddy = null; S.goal = null; S.outOk = {}; S.told = []; S.code = ''; S.me = null; S.entries = {}; S.parks = {}; S.picks = {}; S.seen = []; S.outState = 0; S.outReg = {}; S.regular = []; S.kids = []; save(); draw(); },
  swap: () => { closeAll(); const h = demoDad; demoDad = S; S = h; if (S.me.role === 'dad') S.entries = Object.assign({}, S.entries, demoDad.entries), S.kids[0] = Object.assign(S.kids[0], { months: totalsOf(Object.values(S.entries).filter(e => !e.del && e.p === S.kids[0].id)), goal: demoDad.goal, streak: streakOf(Object.values(demoDad.entries), today()), parks: Object.values(demoDad.parks) }); V.month = today().slice(0, 7); V.tab = 'garden'; draw(); scrollTo(0, 0); }
};
const putPark = x => { S.parks[x.id] = x; S.outParks[x.id] = Date.now(); save(); sync(); };
const endPark = (id, how) => { const x = S.parks[id]; if (x) putPark(Object.assign({}, x, { end: how, endOn: today() })); };
let playing = false;
document.addEventListener('click', ev => {
  const b = ev.target.closest('[data-a]');
  const icon = b && /^(cat|quick)$/.test(b.dataset.a) ? b.querySelector('.i') : !b && (ev.target.closest('.entry .icon') || ev.target.closest('.bar'))?.querySelector('.i');
  if (playing) return;
  if (icon) {
    const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
    if (!still) { icon.classList.remove('play'); void icon.getBoundingClientRect(); icon.classList.add('play'); }
    if (b && !still) { playing = true; setTimeout(() => { playing = false; ACT[b.dataset.a](b.dataset.v); }, 520); return; }
    if (!b) return;
  }
  if (b && !b.disabled) ACT[b.dataset.a](b.dataset.v, b);
  else if (ev.target.tagName === 'DIALOG') ev.target.close();
});
document.addEventListener('keydown', ev => {
  if ($('#recap').open && /^Arrow(Left|Right)$/.test(ev.key)) { ev.preventDefault(); reelBy(ev.key === 'ArrowRight' ? 1 : -1); }
  else if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches('g[data-a]')) { ev.preventDefault(); ACT[ev.target.dataset.a](ev.target.dataset.v, ev.target); }
  else if ($('#sheet').open && V.draft && V.draft.step === 1 && $('.keys') && /^[\d.]$|^Backspace$/.test(ev.key)) ACT.key(ev.key === 'Backspace' ? 'x' : ev.key);
});
document.addEventListener('input', ev => {
  if (ev.target.id === 'regAmt') regSays();
  if (ev.target.id === 'gAmt' || ev.target.id === 'gPer') goalSays();
  if (ev.target.id === 'sscM') sscSays();
  if (ev.target.id === 'mAmt') { const n = +ev.target.value; $('#mWait').textContent = n > 0 ? `${W().held} for ${plural(waitDays(n), 'day')}.` : ''; }
});
document.addEventListener('submit', async ev => {
  ev.preventDefault();
  if (ev.target.id === 'again') return rejoin(ev.target.querySelector('button'));
  if (ev.target.id === 'goalForm') { const n = $('#gName').value.trim(), amt = +$('#gAmt').value, per = +$('#gPer').value; if (!n || !(amt > 0) || !(per > 0)) return; S.goal = { n, amt, per }; keepState(); closeAll(); V.tab = 'garden'; draw(); toast(`Saving for ${n}.`); return; }
  if (ev.target.id === 'buddyForm') { keepPet(); const n = V.pick.n.trim(); if (!n) return; const first = !S.buddy; S.buddy = { k: V.pick.k, n }; V.pick = null; keepState(); closeAll(); draw(); if (first) playWith(); return; }
  if (ev.target.id === 'sscForm') { const m = sscMarks(); if (m === null) $('#sscSays').textContent = `Type a whole number from 0 to ${SSC.of}.`; else setSsc(m); return; }
  if (ev.target.id === 'regForm') { const n = +$('#regAmt').value; if (n > 0 && n <= 2000000) setRegular(n); return; }
  if (ev.target.id === 'maybeForm') {
    if (soon()) return toast(W().starts(shortDay(OPENS)));
    const x = { id: newId(), p: S.me.id, name: $('#mName').value.trim(), amt: +$('#mAmt').value, on: today(), end: '', endOn: '' };
    if (!x.name || !(x.amt > 0 && x.amt <= 500000)) return;
    V.park = null; putPark(x); draw(); toast(`${W().held} for ${plural(waitDays(x.amt), 'day')}.`);
  } else if (ev.target.id === 'join') {
    const btn = ev.target.querySelector('button'); btn.disabled = true; $('#joinErr').textContent = 'Checking…';
    const code = S.code = $('#code').value.trim().toUpperCase();
    let ok = await sync();
    while (busy) ok = await busy; // leaving the app for a moment starts the check again
    if (S.me) { S.code = code; save(); } else if (!ok) { S.code = ''; btn.disabled = false; $('#joinErr').textContent = V.err === 'code' ? 'That code doesn’t match. Check it with Dad.' : 'Couldn’t reach the family sheet. Check your internet and try again.'; }
  }
});

if (CFG.DEMO) [S, demoDad] = CFG.DEMO({ today, dow, mAdd }); // sample data, only in the preview
draw();
sync();
let shown = today();
document.addEventListener('visibilitychange', () => { if (!document.hidden) { if (shown !== today()) { shown = today(); V.month = lastMonth(); if (!$('dialog[open]')) draw(); } resync(); } });
addEventListener('online', resync);
if (!CFG.DEMO && 'serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
if (!CFG.DEMO && canNudge) navigator.serviceWorker.ready.then(r => r.pushManager.getSubscription()).then(x => { V.sub = x; if (!x && S.nudge && S.nudge.on && !$('dialog[open]')) draw(); }).catch(() => {});
}
