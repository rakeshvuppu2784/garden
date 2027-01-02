// Dad's side: his own spending and bills, with the girls counted in. Loaded only on his phone, and empty without his private code.
window.HOME = (K => {
  const { $, esc, rs, today, mName, mAdd, plural, dayName, shortDay, newId, sum, openSheet, closeAll, toast } = K;
  const r0 = n => rs(Math.round(n)); // totals are in whole rupees, entries keep their paise
  const KEY = 'home-ledger-1', API = K.CFG.HOME;
  const blank = () => ({ code: '', spends: {}, out: {}, bills: {}, outBills: {}, worth: {}, outWorth: {}, outShops: {}, outItems: {}, looked: {}, mail: null, accounts: [], last: '', trouble: '' });
  let L = blank(), T = 'home', F = 'all', D = null, B = null, err = '', why = '';
  try { L = Object.assign(L, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
  const keep = () => { memo = null; try { localStorage.setItem(KEY, JSON.stringify(L)); } catch (e) {} };

  const X = {
    house: I('<path d="M4 11l8-7l8 7v9H4ZM10 20v-6h4v6"/>'), groceries: I('<path d="M3 5h3l2 11h10l2-8H7"/><circle cx="9.500" cy="20" r="1"/><circle cx="17" cy="20" r="1"/>'),
    eatout: I('<path d="M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21V3c-3 1-4 5-4 9h4"/>'), utility: I('<path d="M13 3L6 13h5l-1 8l8-11h-6Z"/>'),
    transport: ICONS.cab, buy: ICONS.shopping, medical: ICONS.health, subs: I('<path d="M4 12a8 8 0 0 1 14-5l2 2M20 4v5h-5M20 12a8 8 0 0 1-14 5l-2-2M4 20v-5h5"/>'),
    outing: I('<path d="M3 14l18-9l-6 15l-3-7Z"/>'), kin: ICONS.gifts, insure: I('<path d="M12 3l8 3v6c0 5-4 8-8 9c-4-1-8-4-8-9V6Z"/><path d="M9 12l2 2l4-4"/>'),
    tax: I('<path d="M6 3h12v18l-3-2l-3 2l-3-2l-3 2ZM9 8h6M9 12h6"/>'), misc: ICONS.otherneed,
    funds: I('<path d="M4 20h16M5 16l5-5l3 3l6-8M15 6h4v4"/>'), shares: I('<path d="M6 4v3M6 15v4M4 7h4v8H4ZM14 3v5M14 16v4M12 8h4v8h-4ZM20 8v8"/>'),
    deposit: I('<path d="M3 9l9-5l9 5ZM5 9v9M10 9v9M14 9v9M19 9v9M3 20h18"/>'), keep: I('<path d="M4 8h16v12H4ZM4 8l3-4h10l3 4M12 12v4"/>'),
    cardbill: I('<rect x="3" y="5" width="18" height="14" rx="2.500"/><path d="M3 10h18M7 15h4"/>'), own: I('<path d="M4 8h15l-4-4M20 16H5l4 4"/>'), topup: I('<path d="M4 7h14a2 2 0 0 1 2 2v9H4ZM4 7l11-3v3M16 13h.01"/>'), logged: ICONS.pets, salary: I('<path d="M12 4v11M7 11l5 5l5-5M4 20h16"/>'), unsorted: I('<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500c0-3.500 5-3.500 5 0c0 2-2.500 2-2.500 4M12 17h.01"/>')
  };
  X.refund = X.got = X.meal = X.before = X.less = X.salary; X.owed = X.cardbill;
  const cats = kind => kind === 'moved' ? ['cardbill', 'own', 'topup', 'logged', 'refund', 'got', 'before', 'owed', 'less'] : Object.keys(HOMECATS).filter(c => HOMECATS[c].kind === kind && c !== 'unsorted');
  const cname = c => (HOMECATS[c] || HOMECATS.misc).name, kindOf = c => (HOMECATS[c] || HOMECATS.misc).kind, tabOf = c => ['refund', 'in', 'meal', 'carry', 'owed', 'less'].includes(kindOf(c)) ? 'moved' : kindOf(c);
  const now = () => payMonth(today(), paydaysIn(spends())), first = START.slice(0, 7);
  const monthFor = e => { const b = e.bill && L.bills[e.bill] && !L.bills[e.bill].del ? L.bills[e.bill] : null, p = paydaysIn(spends()); return b ? billMonth(b, e.d, p) : payMonth(e.d, p); };
  const rateAt = (b, d) => billRate(b, billMonth(b, d, paydaysIn(spends())));
  const spends = () => Object.values(L.spends).filter(e => !e.del && e.cat !== 'check'), checks = () => Object.values(L.spends).filter(e => !e.del && e.cat === 'check').sort((a, b) => a.v - b.v), bills = () => Object.values(L.bills).filter(b => !b.del);
  const girls = () => K.live().filter(e => e.cat !== 'none' && CATS[e.cat]);
  const off = () => cancelledIn(spends()), standing = () => { const o = off(); return spends().filter(e => !o[e.id]); };
  const hers = () => girlsPaid(standing(), girls()); // payments in the bank emails that a girl logged herself
  const toSort = () => { const h = hers(); return standing().filter(e => e.cat === 'unsorted' && !e.bill && !h[e.id]).sort((a, b) => a.d < b.d ? 1 : -1); };
  const nameOf = p => (K.S().kids.find(k => k.id === p) || { name: 'Girls' }).name;
  const span = () => { // the months on screen
    const V = K.V(); if (V.span !== 'year') return [V.month];
    const out = []; for (let m = V.month.slice(0, 4) + '-01'; m <= now() && m.slice(0, 4) === V.month.slice(0, 4); m = mAdd(m, 1)) if (m >= first) out.push(m);
    return out;
  };
  // What each girl costs him in a month: her pocket money, birthday money and bonuses, plus anything past all of it.
  // Spending from savings isn't counted again, because that money was set aside when it was given.
  const setAside = (k, m) => { const w = K.moneyOf(k.id, k.pocket, k.allowance, k.streak).months[m], gift = sum(awardsOf(k, m + '-31').filter(g => g.d.startsWith(m)).map(g => g.amt)), own = k.pocket && k.pocket[m] !== undefined ? k.pocket[m] : k.allowance; return { gift, all: (w ? w.got + w.bonus + w.past : own) + gift }; };
  // What a month ended with opens the next one: unspent money, or what it went over by, and whatever is unused on the meal card.
  let memo = null;
  function carried(m) {
    if (m <= first) return { left: 0, meal: 0 };
    if (!memo) { memo = {}; Promise.resolve().then(() => { memo = null; }); }
    if (!memo[m]) { const t = totals([mAdd(m, -1)]); memo[m] = { left: leftOf(t).left, meal: mealLeft(t) }; }
    return memo[m];
  }
  const mealLeft = t => Math.max(0, t.mealIn + t.meal - t.onMeal);
  function totals(months) {
    const t = { cats: {}, saved: {}, moved: 0, income: 0, mine: 0, girls: 0, total: 0, kept: 0, back: 0, meal: 0, onMeal: 0, ahead: 0, girlsAhead: 0, before: 0, owed: 0, got: 0, gift: 0, carry: 0, mealIn: 0, mneed: 0, mwant: 0, mask: 0, split: {}, subs: {}, need: 0, want: 0, pocket: 0, bills: [] }, s = standing(), b = bills(), g = girls(), h = girlsPaid(s, g), p = paydaysIn(s);
    months.forEach(m => { const x = monthOf(m, s, b, g, h, p); ['moved', 'income', 'mine', 'girls', 'total', 'kept', 'back', 'meal', 'onMeal', 'ahead', 'girlsAhead', 'before', 'owed', 'got'].forEach(k => { t[k] += x[k]; });
      K.S().kids.forEach(k => { const ex = sum(g.filter(e => e.p === k.id && !CATS[e.cat].need && e.d.startsWith(m)).map(e => e.amt)), a = setAside(k, m); t.want += ex; t.pocket += a.all; t.gift += a.gift; }); ['cats', 'saved'].forEach(k => Object.keys(x[k]).forEach(c => { t[k][c] = (t[k][c] || 0) + x[k][c]; })); ['need', 'want', 'ask'].forEach(k => { t['m' + k] += x[k]; }); Object.keys(x.split).forEach(c => { const to = t.split[c] = t.split[c] || { need: 0, want: 0, ask: 0 }; ['need', 'want', 'ask'].forEach(k => { to[k] += x.split[c][k]; }); }); Object.keys(x.subs).forEach(c => { const to = t.subs[c] = t.subs[c] || {}; Object.keys(x.subs[c]).forEach(s => { to[s] = (to[s] || 0) + x.subs[c][s]; }); }); x.bills.forEach(y => t.bills.push(Object.assign({ m }, y))); });
    const c0 = months[0] ? carried(months[0]) : { left: 0, meal: 0 }; t.carry = c0.left; t.mealIn = c0.meal;
    t.need = t.girls - t.want; t.fixed = sum(t.bills.filter(x => x.ahead !== 'girls' && kindOf(L.bills[x.id].cat) === 'spent').map(x => x.amt));
    return t;
  }

  /* ---------- saving and syncing ---------- */
  let busy = null, again = false, retry;
  const unsent = () => Object.keys(L.out).length + Object.keys(L.outWorth).length + Object.keys(L.outBills).length + Object.keys(L.outShops).length + Object.keys(L.outItems).length;
  function sync(code) {
    if (!(code || L.code)) return Promise.resolve(null);
    if (busy) { again = true; return busy; }
    clearTimeout(retry);
    return busy = once(code || L.code).then(ok => {
      busy = null;
      if (again) { again = false; return sync(); }
      if (!ok && err !== 'code' && unsent()) retry = setTimeout(sync, 20000);
      return ok;
    });
  }
  async function once(code) {
    const ctl = new AbortController(), limit = setTimeout(() => ctl.abort(), 30000), a = Object.assign({}, L.out), b = Object.assign({}, L.outBills), c = Object.assign({}, L.outShops), f = Object.assign({}, L.outItems), w = Object.assign({}, L.outWorth);
    try {
      const ask = () => fetch(API, { method: 'POST', signal: ctl.signal, body: JSON.stringify({ code, spends: Object.keys(a).map(id => L.spends[id]).filter(Boolean), bills: Object.keys(b).map(id => L.bills[id]).filter(Boolean), worth: Object.keys(w).map(id => L.worth[id]).filter(Boolean), shops: Object.values(c), items: Object.values(f), trouble: L.trouble }) });
      let r;
      try { r = await ask(); } catch (e) { if (ctl.signal.aborted) throw e; await new Promise(ok => setTimeout(ok, 1500)); r = await ask(); }
      const j = JSON.parse(await r.text());
      if (!j.ok) throw new Error(j.error || 'server');
      const fold = (list, mine, out, sent) => { const next = {}; list.forEach(x => { next[x.id] = x; }); Object.keys(sent).forEach(id => { if (out[id] === sent[id]) delete out[id]; }); Object.keys(out).forEach(id => { if (mine[id]) next[id] = mine[id]; }); return next; };
      L.spends = fold(j.spends, L.spends, L.out, a); L.bills = fold(j.bills, L.bills, L.outBills, b); if (j.worth) L.worth = fold(j.worth, L.worth, L.outWorth, w);
      Object.keys(c).forEach(k => { if (L.outShops[k] === c[k]) delete L.outShops[k]; });
      Object.keys(f).forEach(k => { if (L.outItems[k] === f[k]) delete L.outItems[k]; }); leaveKey(code);
      memo = null;
      L.mail = j.mail || null; L.code = code; L.accounts = j.accounts || []; L.last = `${today()} ${new Date().toTimeString().slice(0, 5)}`; L.trouble = ''; err = ''; keep(); tell();
      if (!document.querySelector('dialog[open]')) K.draw();
      return true;
    } catch (e) {
      err = e.message === 'code' ? 'code' : 'offline';
      why = err === 'code' ? 'That code doesn’t match the one in your sheet.' : e.name === 'AbortError' ? 'Google didn’t answer within 30 seconds.' : e.message === 'server' ? 'Your sheet had a problem.' : 'This phone couldn’t reach Google.';
      L.trouble = `${today()} ${e.name}: ${e.message}`.slice(0, 160); keep();
      if (unsent() && !document.querySelector('dialog[open]')) K.draw();
      return false;
    } finally { clearTimeout(limit); }
  }
  const changed = () => { keep(); sync(); if (K.S().share) K.sync(); };
  // The few figures behind "Our future" on the girls' side. Sent only after this device has fetched the latest ledger, so an old copy never replaces newer figures.
  let synced = false, told = '';
  function ours(look) {
    const S = K.S(); if (!L.code || !L.last || !look && (!synced || !S.ours)) return undefined;
    const of = ms => { const t = totals(ms), l = leftOf(t), per = a => t.income ? Math.max(0, Math.round(a / t.income * 100)) : 0; return { kept: Math.round(t.kept), rate: t.income ? Math.min(100, Math.floor(t.kept / t.income * 100)) : 0, extra: Math.max(0, Math.round(t.mwant)), home: per(l.due + l.need + t.pocket + l.other - t.mwant - t.onMeal), paise: Math.round(per(t.mwant * 100)) }; }, m = {}, y = {}, years = {};
    for (let x = first; x <= now(); x = mAdd(x, 1)) { m[x] = of([x]); (years[x.slice(0, 4)] = years[x.slice(0, 4)] || []).push(x); }
    Object.keys(years).forEach(k => { y[k] = of(years[k]); });
    const dates = wealth().map(x => x.d).sort();
    return { at: dates.pop() || today(), worth: wealth().length ? Math.round(worthNow()) : 0, grown: Math.max(0, Math.round(grown())), months: Math.floor(worthMonths()), m, y };
  }
  const tell = () => { synced = true; const o = JSON.stringify(ours() || ''); if (o !== told) { told = o; K.sync(); } };
  const put = e => { e.v = Date.now(); L.spends[e.id] = e; L.out[e.id] = e.v; changed(); };
  const putBill = b => { b.v = Date.now(); L.bills[b.id] = b; L.outBills[b.id] = b.v; changed(); };

  /* ---------- screens ---------- */
  const head = (t, add) => `<div class="row between"><h1>${t}</h1><button class="icon" data-a="settings" aria-label="Settings">${ICONS.gear}</button></div>${add || ''}`;
  const late = () => err && unsent() ? `<p class="soft" role="status">${plural(unsent(), 'change')} not sent yet. ${why} Saved on this phone.</p>` : '';
  // One code opens everything: a device that is already signed in leaves the private code with the family sheet, and a new one collects it.
  let asking = '';
  const family = home => fetch(K.CFG.API, { method: 'POST', body: JSON.stringify({ code: K.S().code, home }) }).then(r => r.text()).then(t => JSON.parse(t));
  const leaveKey = code => { if (L.left !== code) family(code).then(j => { if (j.ok && j.home === code) { L.left = code; keep(); } }).catch(() => {}); };
  function collect() {
    if (asking || K.CFG.DEMO) return; asking = 'yes';
    family('').then(j => j.ok && j.home ? sync(j.home) : false).catch(() => false).then(ok => { asking = 'done'; if (!ok && !L.code) K.draw(); });
  }
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); // asks the browser not to clear the sign-in
  const waitCard = () => { collect(); return asking === 'done' ? joinCard() : '<section class="wrap"><p class="soft">Opening your side…</p></section>'; };
  const joinCard = () => `<section class="wrap">${head('Your side')}<form class="card" id="hjoin"><h2>Type your private code</h2><p>It’s in the Settings tab of your Home ledger sheet. It is not the code you use for the girls’ app.</p><label>Your code<input type="text" id="hcode" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="30" placeholder="XXXX-XXXX-XXXX-XXXX" required></label><p id="hjoinErr" role="alert"></p><button class="btn">Open my side</button></form></section>`;
  const bar = (c, amt, max, label, icon, cls) => `<button class="bar hbar" data-a="hcat" data-v="${c}">${icon}<span>${label}</span><b>${r0(amt)}</b><span class="t"><i class="${cls}" style="width:${Math.max(1, amt / max * 100)}%"></i></span></button>`;
  const FILL = { need: 'fill-girls', want: 'fill-extra', ask: 'fill-ask' }, CLASS = { need: 'Essential', want: 'Extra', ask: 'To decide' };
  const parts = p => ['need', 'want', 'ask'].filter(k => p[k] > 0).map(k => `<i class="${FILL[k]}" style="flex:${p[k]}"></i>`).join('');
  const mbar = (c, amt, max, label, icon, p) => `<button class="bar hbar" data-a="hcat" data-v="${c}">${icon}<span>${label}</span><b>${r0(amt)}</b><span class="t"><span class="split thin" style="width:${Math.max(2, amt / max * 100)}%">${parts(p)}</span></span></button>`;
  // one side of the family: a bar of essentials and extras, then the amounts
  const side = (name, tot, p, max, go) => `<div class="side"><div class="row between"><h3>${name}</h3><b>${r0(tot)}</b></div>${tot > 0 ? `<div class="split" aria-hidden="true" style="width:${Math.max(4, tot / max * 100)}%">${parts(p)}</div>` : ''}${[['need', 'Essentials'], ['want', 'Extras'], ['ask', 'To decide']].filter(([k]) => k !== 'ask' || p.ask > 0).map(([k, l]) => `<button class="row between hline" data-a="hcat" data-v="${go[k]}"><span class="key"><i class="${FILL[k]}"></i>${l}</span><b>${r0(p[k])}</b></button>`).join('')}</div>`;
  const line = (l, v, a) => a ? `<button class="row between hline" data-a="hcat" data-v="${a}"><span>${l}</span><b>${v}</b></button>` : `<div class="row between"><span>${l}</span><b>${v}</b></div>`;
  const sortCard = () => { const n = toSort(); return n.length ? `<div class="card"><h2>${plural(n.length, 'payment')} to sort</h2><p>${r0(sum(n.map(e => e.amt)))} came in from your bank emails. Sort a shop once and it’s remembered.</p><button class="btn line" data-a="hsort">Sort ${n.length === 1 ? 'it' : 'them'}</button></div>` : ''; };
  // Says so when the email reading has stopped, so a quiet day is never mistaken for a broken one.
  function mailNote() {
    const m = L.mail; if (!m || !m.last) return '';
    const old = Date.parse(L.last.replace(' ', 'T')) - Date.parse(m.last.replace(' ', 'T')) > 3 * 36e5;
    return old ? `<div class="card" style="background:#4A2B1D"><h3>Bank emails stopped coming in</h3><p>Last read ${dayName(m.last.slice(0, 10)).replace(/^(Today|Yesterday)/, x => x.toLowerCase())} at ${m.last.slice(11)}. ${m.trouble ? 'Google may need your permission again: open the sheet’s script and run mailOn.' : 'It usually restarts by itself.'}</p></div>` : m.unread ? `<p class="soft">${plural(m.unread, 'bank email')} couldn’t be read. ${m.unread === 1 ? 'It’s' : 'They’re'} listed in the Mail tab of your sheet.</p>` : '';
  }
  // nothing was tracked before the first month, so there is nowhere earlier to go
  const monthBar = () => { const V = K.V(), b = K.monthBar(); return (V.span === 'year' ? V.month.slice(0, 4) <= first.slice(0, 4) : V.month <= first) ? b.replace('aria-label="Earlier"', 'aria-label="Earlier" disabled style="opacity:.25"') : b; };
  const runs = m => { const p = paydaysIn(spends()), from = paydayOf(mAdd(m, -1), p), to = paydayOf(m, p); return m === now() ? `started on payday, ${shortDay(from)}` : `ran from ${shortDay(from)} to ${shortDay(K.addDays(to, -1))}`; };
  // What is left of the salary once everything already promised is set aside: bills for the whole month and the girls' full pocket money,
  // spent or not. Meal card money is separate, because the employer pays it in on top of the salary.
  function leftOf(t) { const other = t.mine - t.fixed, due = t.fixed - t.ahead, need = Math.max(0, t.need - t.girlsAhead); const all = t.income + t.got + t.before + t.carry; return { other, due, need, all, left: all - t.kept - due - need - t.pocket - other + t.onMeal - t.owed }; }
  function leftCard(t, when) {
    if (!t.income) return '';
    const { other, due, need, left } = leftOf(t), out = n => (Math.round(n) ? n < 0 ? '+' : '−' : '') + r0(Math.abs(n));
    return `<div class="card"><div class="big left">${left < 0 ? '−' : ''}${r0(Math.abs(left))}</div><p class="soft">${left < 0 ? `over for ${when}. It comes out of next month; your investments stay as they are` : `yours to spend as you like in ${when}`}${t.meal || t.mealIn ? `, plus ${r0(mealLeft(t))} on the meal card` : ''}</p>
      <details ${L.lines ? 'open' : ''} class="how"><summary>How this is worked out</summary><div class="lines">${line('Salary', '+' + r0(t.income))}${Math.round(t.carry) ? line(t.carry > 0 ? `Left over from ${mName(mAdd(span()[0], -1))}` : `${mName(mAdd(span()[0], -1))} went over by`, out(-t.carry)) : ''}${t.before ? line(span()[0] === first ? 'Already in the bank' : 'Balance correction', out(-t.before), 'before') : ''}${t.got ? line('Money received', '+' + r0(t.got), 'got') : ''}${t.owed ? line('Card dues from before', out(t.owed), 'owed') : ''}${line('Invested and saved', out(t.kept), t.kept ? 'kept' : '')}${line('Bills', out(due), 'bills')}${line('The girls’ essentials', out(need), 'need')}${line(t.gift ? 'The girls’ pocket money and gifts' : 'The girls’ pocket money', out(t.pocket), 'want')}${line('Your other spending', out(other))}${t.onMeal ? line('Paid with the meal card', '+' + r0(t.onMeal)) : ''}</div>${t.ahead + t.girlsAhead ? `<p class="soft">${r0(t.ahead + t.girlsAhead)} more was paid ahead, so it isn’t taken out again.</p>` : ''}</details>${span().includes(now()) ? `<button class="link" data-a="hbal" style="justify-self:start">${checked()}</button>` : ''}</div>`;
  }
  /* ---------- the good news, first ---------- */
  const TICK = '<svg viewBox="0 0 24 24" class="tick" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="var(--need)"/><path d="M7 12.500l3.500 3.500l6.500-7" fill="none" stroke="#10142A" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const sayRate = r => r >= 50 ? 'More than half your salary, kept.' : r >= 30 ? 'That’s a strong month of saving.' : 'That’s real money put aside.';
  // Only things that are true in the figures. What changes day to day is which ones come first.
  function goodThings(t, when, l) {
    const now1 = span().length === 1 && span()[0] === now(), out = [], n = t.bills.filter(x => !x.ahead && L.bills[x.id] && kindOf(L.bills[x.id].cat) === 'spent').length, months = worthMonths(t);
    if (n && l.left >= 0) out.push(now1 ? `All ${n} bills for ${when} are covered, even the ones that haven’t gone out yet.` : `Every bill for ${when} was covered.`);
    if (t.ahead + t.girlsAhead > 0) out.push(`${r0(t.ahead + t.girlsAhead)} of ${when}’s costs were paid long before they were due. You planned that.`);
    if (t.girls) out.push(`The girls’ ${when} is taken care of: studies, travel and pocket money.`);
    if (months >= 1) out.push(`What you own could run this home for ${months >= 24 ? `more than ${Math.floor(months / 12)} years` : plural(Math.floor(months), 'month')} with no salary at all.`);
    if (grown() > 0) out.push(`Your investments have earned ${r0(grown())} on top of what you put in.`);
    if (Math.round(t.carry) > 0) out.push(`You carried ${r0(t.carry)} into this month unspent.`);
    if (!toSort().length && !undecided().length) out.push('Everything is sorted. There’s nothing you need to do here.');
    const d = Math.floor(Date.parse(today()) / 864e5); return out.map((x, i) => out[(i + d) % out.length]).slice(0, 3);
  }
  function goodCard(t, when) {
    if (!t.income) return '';
    const l = leftOf(t), rate = Math.floor(t.kept / t.income * 100), things = goodThings(t, when, l), h = new Date().getHours(), current = span().includes(now());
    const hi = current ? h < 5 ? 'Hello' : h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening' : mName(K.V().month), own = t.mwant, room = l.left > 2000, treat = Math.min(5000, Math.max(500, Math.round(l.left * 0.1 / 500) * 500));
    return `<div class="card good"><p class="hi">${hi}</p>${rate >= 10 ? `<h2>You’ve put away ${rate}% of your salary${current ? ' this month' : ''}.</h2><p>${r0(t.kept)}, already working for you. ${sayRate(rate)} Well done.</p>` : `<h2>${l.left >= 0 ? `${when} is under control.` : 'One month over is just one month.'}</h2>`}
      ${things.length ? `<div class="wins">${things.map(x => `<div>${TICK}<span>${x}</span></div>`).join('')}</div>` : ''}
      ${room && current && span().length === 1 ? `<div class="treat"><b>${own < t.income * 0.02 ? 'Get yourself something nice.' : 'Enjoy what you buy this month.'}</b><p>${r0(l.left)} is free after savings, bills and the girls. You’ve used ${r0(own)} on your own extras. Something around ${r0(treat)} would still leave ${r0(l.left - treat)}, and it changes none of your plans.</p></div>` : ''}</div>`;
  }
  /* ---------- one big extra gets a straight question, once ---------- */
  const bigOnes = () => { const h = hers(), from = K.addDays(today(), -45); return standing().filter(e => !h[e.id] && e.d >= from && isBig(e)).sort((a, b) => b.amt - a.amt); };
  const bigCard = () => { const e = bigOnes()[0]; if (!e) return ''; const t = totals([now()]), free = leftOf(t).left + e.amt;
    return `<div class="card" style="background:#4A2B1D"><h2>${r0(e.amt)} on ${esc(e.shop || cname(e.cat))}?</h2><p>Straight talk: that’s a big one for an extra${free > e.amt ? `, about ${Math.round(e.amt / free * 100)}% of your free money this month` : ''}. Was it worth it to you?</p><div class="row"><button class="btn" data-a="hfine" data-v="yes:${e.id}">Yes, worth it</button><button class="btn line" data-a="hfine" data-v="no:${e.id}">Not really</button></div></div>`; };
  function fine(v) { const [a, id] = v.split(':'); put(Object.assign({}, L.spends[id], { fine: a })); K.draw(); toast(a === 'yes' ? 'Then enjoy it, with no second thoughts.' : 'Noted, and done with. Everything else is still on track.'); }
  /* ---------- the girls' results ---------- */
  function sscDue() {
    const t = today(); if (t < SSC.ask || (L.sscLater && t < L.sscLater)) return '';
    const k = K.S().kids.map((x, i) => [x, i]).filter(([x]) => !x.ssc);
    return k.length ? `<div class="card"><h2>Are the SSC results out?</h2><p class="soft">They came out on 29 or 30 April in the last two years.</p>${k.map(([x, i]) => `<button class="btn" data-a="ssc" data-v="${i}">Enter ${esc(x.name)}’s marks</button>`).join('')}<button class="btn line" data-a="hssclater">Not out yet</button></div>` : '';
  }
  /* ---------- everything he owns ---------- */
  const wealth = () => Object.values(L.worth).filter(x => !x.del), bankHas = () => bankNow(Object.values(L.spends).filter(e => !e.del), girls());
  const worthNow = () => ownedSum(wealth(), today()) + Math.max(0, bankHas());
  // How long it would last at the cost of his dearest month so far. No growth is assumed, so this errs on the low side.
  const worthMonths = () => { if (!wealth().length) return 0; let cost = 0; for (let m = first; m <= now(); m = mAdd(m, 1)) cost = Math.max(cost, totals([m]).total); const car = sum(ownedOn(wealth(), today()).filter(x => x.kind === 'Car').map(x => x.amt)); return cost > 0 ? (worthNow() - car) / cost : 0; };
  // What his investments earned on top of what went in. Only where the amount put in is known.
  const grown = () => sum(ownedOn(wealth(), today()).filter(x => x.put > 0).map(x => x.amt - x.put));
  function worthCard(t) {
    if (!span().includes(now())) return '';
    const list = ownedOn(wealth(), today()), bank = Math.max(0, bankHas());
    if (!list.length) return `<div class="card"><h2>Your net worth</h2><p class="soft">Add your funds, shares, EPF and anything else once, and the total stays here.</p><button class="btn line" data-a="hown">Add what you own</button></div>`;
    const by = {}; list.forEach(x => { by[x.kind] = (by[x.kind] || 0) + (x.kind === 'Loan' ? -x.amt : x.amt); }); by['Bank and UPI Lite'] = bank;
    const rows = Object.entries(by).sort((a, b) => b[1] - a[1]), max = Math.max(1, ...rows.map(r => r[1])), dates = [...new Set(wealth().map(x => x.d))].sort(), last = dates[dates.length - 1], was = dates.length > 1 ? dates.filter(d => d <= K.addDays(last, -25)).pop() || dates[0] : '', diff = was ? ownedSum(wealth(), last) - ownedSum(wealth(), was) : 0, m = worthMonths(t);
    return `<div class="card"><h2>Your net worth</h2><div class="big left">${r0(worthNow())}</div>${grown() > 0 ? `<p><b style="color:var(--need)">${r0(grown())} of it is growth</b>, on top of what you put in.</p>` : ''}${Math.abs(diff) >= 1 ? `<p>${diff > 0 ? `<b style="color:var(--need)">Up ${r0(diff)}</b> since ${shortDay(was)}.` : `${r0(-diff)} lower than on ${shortDay(was)}. Values move with the market, and that’s normal.`}</p>` : ''}${m >= 1 ? `<p class="soft">Enough for ${m >= 24 ? `more than ${Math.floor(m / 12)} years` : plural(Math.floor(m), 'month')} of this family’s life, going by your costliest month so far and no growth at all${list.some(x => x.kind === 'Car') ? '. The car isn’t counted in that' : ''}.</p>` : ''}
      <div class="bars">${rows.map(([k, a]) => `<div class="bar hbar"><span class="nm">${esc(k)}</span><b>${a < 0 ? '−' : ''}${r0(Math.abs(a))}</b><span class="t"><i class="fill-me" style="width:${Math.max(1, a / max * 100)}%"></i></span></div>`).join('')}</div>
      <div class="row between"><span class="soft">Values from ${shortDay(last)}</span><button class="link" data-a="hown">Update</button></div></div>`;
  }
  let O = null;
  function ownSheet() {
    O = null; const list = ownedOn(wealth(), today()).sort((a, b) => b.amt - a.amt);
    $('#sheet').innerHTML = `<div class="sheet"><div class="row between"><h2>What you own</h2><button class="icon" data-a="close" aria-label="Close">${ICONS.close}</button></div>${list.length ? `<div class="card" style="gap:4px">${list.map(x => `<button class="entry hline" data-a="howned" data-v="${x.id}"><span class="icon tint-me">${X[x.kind === 'Loan' ? 'cardbill' : 'funds']}</span><div><b>${esc(x.name)}</b><small>${esc(x.kind)}, ${shortDay(x.d)}</small></div><b>${r0(x.amt)}</b></button>`).join('')}</div>` : ''}<p class="soft">Your bank balance is added by itself.</p><button class="btn" data-a="howned">Add something</button></div>`;
    openSheet();
  }
  function ownedSheet(id) {
    const x = id && L.worth[id]; O = { name: x ? x.name : '', kind: x ? x.kind : OWNS[0], amt: x ? x.amt : '', old: !!x }; drawOwned(); openSheet();
  }
  function drawOwned() {
    $('#sheet').innerHTML = `<form class="sheet" id="hownform" novalidate><div class="row between"><h2>${O.old ? esc(O.name) : 'Something you own'}</h2><button type="button" class="icon" data-a="close" aria-label="Close">${ICONS.close}</button></div>${O.old ? '' : `<label>Name<input type="text" id="oname" maxlength="40" autocomplete="off" value="${esc(O.name)}"></label><div class="row" style="flex-wrap:wrap">${OWNS.map(k => `<button type="button" class="chip" data-a="hownkind" data-v="${k}" aria-pressed="${O.kind === k}">${k}</button>`).join('')}</div>`}<label>${O.kind === 'Loan' ? 'Still to pay' : 'Worth today'}, in rupees<input type="number" id="oamt" class="hamt" inputmode="decimal" min="0" step="any" value="${esc(O.amt)}"></label><p id="oerr" role="alert" hidden></p><button class="btn">Save</button>${O.old ? '<button type="button" class="btn line" data-a="howngone">I no longer have this</button>' : ''}</form>`;
  }
  const grabOwned = () => { if ($('#oname')) O.name = $('#oname').value.trim(); O.amt = $('#oamt').value; };
  function submitOwned(zero) {
    grabOwned(); const amt = zero ? 0 : Math.round(+O.amt * 100) / 100, p = $('#oerr'), bad = t => { p.textContent = t; p.hidden = false; };
    if (!O.name) return bad('Give it a name.'); if (!zero && !(amt > 0 && amt <= 1e9)) return bad('Type what it’s worth.');
    const same1 = wealth().find(x => x.d === today() && x.name.toLowerCase() === O.name.toLowerCase()), x = { id: same1 ? same1.id : newId(), d: today(), name: O.name, kind: O.kind, amt, src: 'hand', v: Date.now(), del: false };
    L.worth[x.id] = x; L.outWorth[x.id] = x.v; changed(); K.draw(); ownSheet();
  }
  function homeScreen() {
    const V = K.V(), t = totals(span()), when = V.span === 'year' ? V.month.slice(0, 4) : mName(V.month);
    const rows = Object.entries(t.cats).map(([c, a]) => [c, a]).concat(t.need ? [['need', t.need]] : [], t.want ? [['want', t.want]] : []).sort((a, b) => b[1] - a[1]), max = Math.max(1, ...rows.map(r => r[1]));
    const saved = Object.entries(t.saved).sort((a, b) => b[1] - a[1]), none = !spends().length && !bills().length, add = '<button class="btn" data-a="hlog">Add a spend</button>';
    return `<section class="wrap">${head('Family spending')}${late()}${monthBar()}
      ${goodCard(t, when)}${bigCard()}${sscDue()}${leftCard(t, when)}${t.income ? add : ''}${worthCard(t)}${span().includes(now()) ? K.coverCard() : ''}<div class="card"><div class="row between"><h2>What ${when} paid for</h2><b>${r0(t.total)}</b></div><p class="soft">Each rupee counted once.${V.span === 'year' ? '' : ` Your ${when} ${runs(V.month)}.`}</p>
      ${t.total ? side('You and the house', t.mine, { need: t.mneed, want: t.mwant, ask: t.mask }, Math.max(t.mine, t.girls), { need: 'mneed', want: 'mwant', ask: 'mask' }) + side('The girls', t.girls, { need: t.need, want: t.want, ask: 0 }, Math.max(t.mine, t.girls), { need: 'need', want: 'want' }) : ''}${dayLink()}</div>
      ${t.income ? '' : add}
      ${mailNote()}${balCard()}${sortCard()}${askCard()}
      ${none ? '<div class="card"><h2>Start with your bills</h2><p>Add rent, electricity, insurance and SIPs once. They count themselves every month.</p><button class="btn line" data-a="htab" data-v="bills">Add bills</button></div>' : ''}
      ${rows.length ? `<div class="card"><h2>Where it went</h2><div class="bars">${rows.map(([c, a]) => c === 'need' ? bar(c, a, max, 'The girls’ essentials', ICONS.pets, 'fill-girls') : c === 'want' ? bar(c, a, max, 'The girls’ extras', ICONS.pets, 'fill-extra') : mbar(c, a, max, cname(c), X[c], t.split[c] || { need: 0, want: 0, ask: a })).join('')}</div>${t.back ? line('Refunds and money paid back', '−' + r0(t.back), 'refund') : ''}</div>` : ''}
      ${saved.length && !t.income ? `<div class="card"><div class="row between"><h2>Saved and invested</h2><b>${r0(t.kept)}</b></div><p class="soft">Still yours, so it isn’t in the total above.</p>${saved.map(([c, a]) => line(cname(c), r0(a), c)).join('')}</div>` : ''}
      ${t.moved ? `<div class="card">${line('Moved, not spent', r0(t.moved), 'moved')}<p class="soft">Card bills, transfers and top-ups. Never added to the total.</p></div>` : ''}${desk() ? latestCard() : ''}</section>`;
  }
  const billOf = e => e.bill && L.bills[e.bill] && !L.bills[e.bill].del ? L.bills[e.bill] : null;
  // Essential, extra or both, for one payment. '' when it isn't spending.
  const classOf = e => { if (billOf(e) || kindOf(e.cat) !== 'spent') return ''; const k = [...new Set(shareOut(e).map(x => x.need || 'ask'))]; return k.length > 1 ? (k.includes('ask') ? 'Partly to decide' : 'Part essential, part extra') : CLASS[k[0]]; };
  const undecided = () => { const h = hers(), since = m => m <= now(); return bills().filter(b => b.ahead !== 'girls' && kindOf(b.cat) === 'spent' && billRate(b, now()) && !billNeed(b)).map(b => ({ b, name: b.name, amt: billRate(b, now()).amt, key: 'b:' + b.id }))
    .concat(standing().filter(e => !billOf(e) && !h[e.id] && kindOf(e.cat) === 'spent' && e.cat !== 'unsorted').sort((a, b) => a.d < b.d ? 1 : -1).flatMap(e => (e.items || []).length ? e.items.map((i, n) => ({ e, i, n, name: i.n, amt: i.a, key: `i:${e.id}:${n}` })).filter(x => !(x.i.w || e.need || needOf(x.i.c || e.cat, x.i.s, x.i.n))) : e.need || needOf(e.cat, e.detail, e.shop) ? [] : [{ e, name: e.shop || cname(e.cat), amt: e.amt, key: 'e:' + e.id }])); };
  const askCard = () => { const n = undecided(); return n.length ? `<div class="card"><h2>${n.length === 1 ? '1 thing needs' : n.length + ' things need'} your call</h2><p>Each could be an essential or an extra.</p><button class="btn line" data-a="hask">Decide</button></div>` : ''; };
  const what = e => { const n = (e.items || []).filter(i => i.n !== e.detail); return n.length ? n.slice(0, 2).map(i => i.n.split(' ').slice(0, 4).join(' ')).join(', ') + (n.length > 2 ? ` and ${n.length - 2} more` : '') : ''; };
  function row(e, h, o, part) {
    const b = billOf(e), g = h && h[e.id], x = o && o[e.id], moved = !!g || !!x || (!b && ['moved', 'in', 'meal', 'income', 'carry', 'owed', 'less'].includes(kindOf(e.cat)));
    const at = b && monthFor(e);
    const small = [x ? (kindOf(e.cat) === 'refund' ? 'Cancels the purchase, nothing counted' : 'Refunded in full, not counted') : g ? `${nameOf(g.p)} logged this, counted once` : b ? `Bill payment${at !== e.d.slice(0, 7) ? ` for ${mName(at)}` : ''}, counted once` : e.detail || (e.shop ? cname(e.cat) : ''), g || x ? '' : what(e), g || x ? '' : classOf(e), g || x ? '' : moved ? (kindOf(e.cat) === 'moved' ? 'not counted' : '') : !b && kindOf(e.cat) === 'saved' ? 'saved' : '', e.acc, e.note, !e.detail && /mail/.test(e.seen || e.src) ? 'from email' : ''].filter(Boolean).map(esc).join(', ');
    return `<div class="entry"><span class="icon tint-me">${X[b ? b.cat : e.cat] || X.misc}</span><div><b>${esc(b ? b.name : e.shop || cname(e.cat))}</b>${small ? `<small>${small}</small>` : ''}</div><b class="${moved ? 'soft' : ''}">${kindOf(e.cat) === 'refund' ? '−' : ['in', 'meal', 'income', 'carry'].includes(kindOf(e.cat)) ? '+' : ''}${part ? rs(Math.round(part)) : rs(e.amt)}</b><button class="icon" data-a="hedit" data-v="${e.id}" aria-label="Edit">${ICONS.edit}</button></div>`;
  }
  const girlRow = e => `<div class="entry"><span class="icon tint-girls">${ICONS[e.cat]}</span><div><b>${esc(nameOf(e.p))}</b><small>${[CATS[e.cat].name, e.by === 'auto' ? 'added monthly' : '', e.note].filter(Boolean).map(esc).join(', ')}</small></div><b>${rs(e.amt)}</b></div>`;
  function days(list, c, M) {
    let last = ''; const hm = hers(), gone = off();
    return list.sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : (b.v || 0) - (a.v || 0)).map(e => { const h = e.d !== last ? `<div class="day">${dayName(e.d)}</div>` : ''; last = e.d; return h + (e.p ? girlRow(e) : row(e, hm, gone, (c || M) && (e.items || []).length ? sum(shareOut(e).filter(x => M ? (x.need || 'ask') === M : x.cat === c).map(x => x.amt)) : 0)); }).join('');
  }
  const within = (list, months) => { const p = paydaysIn(spends()); return list.filter(e => months.includes(e.p ? e.d.slice(0, 7) : e.bill ? monthFor(e) : payMonth(e.d, p))); };
  /* ---------- on a Mac: a sidebar, a toolbar and columns, from the same screens the phone uses ---------- */
  const desk = () => innerWidth >= 900, colsFor = t => t === 'insights' || t === 'entries' ? 1 : innerWidth >= 1240 ? 3 : 2;
  let shape = '';
  function arrange() {
    shape = desk() ? 'mac' + colsFor(T) : 'phone';
    const w = $('#app .wrap'); if (!desk() || !w || $('#hjoin')) return;
    const bar = document.createElement('div'), tools = document.createElement('div'), h = w.querySelector('h1').closest('.row'), gear = h.querySelector('.icon'), span = w.querySelector('[data-a=span]'), step = w.querySelector('[data-a=month]');
    bar.className = 'macbar'; tools.className = 'tools';
    if (step) tools.append(step.closest('.row')); if (span) tools.append(span.closest('.seg'));
    let plus = [...w.children].find(x => x.matches('.btn[data-a=hlog],.btn[data-a=hbill],.btn[data-a=log]'));
    if (!plus) { plus = document.createElement('button'); plus.className = 'btn'; plus.dataset.a = 'hlog'; plus.textContent = 'Add a spend'; }
    tools.append(plus); if (gear) tools.append(gear); bar.append(h.querySelector('h1'), tools); h.remove(); const top = w.querySelector('.top'); if (top) top.remove(); w.prepend(bar);
    const n = colsFor(T); if (n === 1) return;
    const cards = [...w.children].filter(x => x.matches('.card')), grid = document.createElement('div'); grid.className = 'maccols'; const cols = Array.from({ length: n }, () => { const c = document.createElement('div'); grid.append(c); return c; }); w.append(grid);
    cards.forEach(c => { cols.reduce((a, b) => b.offsetHeight < a.offsetHeight - 8 ? b : a).append(c); });
  }
  let wait; addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(() => { if (shape !== (desk() ? 'mac' + colsFor(T) : 'phone') && !document.querySelector('dialog[open]')) K.draw(); }, 150); });
  addEventListener('keydown', ev => {
    if (!desk() || !L.code || ev.metaKey || ev.ctrlKey || ev.altKey || document.querySelector('dialog[open]') || /INPUT|SELECT|TEXTAREA/.test(ev.target.tagName)) return;
    const k = ev.key, tab = ['home', 'insights', 'entries', 'bills', 'girls'][+k - 1], go = s => { const b = document.querySelector(s); if (b && !b.disabled) { ev.preventDefault(); b.click(); } };
    if (tab) go(`nav [data-v=${tab}]`); else if (k === 'n' || k === 'N') go('.macbar .btn'); else if (k === 'ArrowLeft') go('[data-a=month][data-v="-1"]'); else if (k === 'ArrowRight') go('[data-a=month][data-v="1"]');
    else if (k === '/') { if (T !== 'entries') acts.htab('entries'); ev.preventDefault(); $('#hfind').focus(); }
  });

  const latestCard = () => { const l = within(spends().concat(girls().filter(e => e.by !== 'auto')), span()).sort((a, b) => a.d < b.d ? 1 : a.d > b.d ? -1 : (b.v || 0) - (a.v || 0)).slice(0, 7), h = hers(), o = off(); return l.length ? `<div class="card" style="gap:4px"><div class="row between"><h2>Latest</h2><button class="link" data-a="htab" data-v="entries">All entries</button></div>${l.map(e => e.p ? girlRow(e) : row(e, h, o)).join('')}</div>` : ''; };

  // Every entry as a table, with search and sorting.
  let E = { find: '', by: 'd', up: false };
  const COLS = [['d', 'Date'], ['where', 'Where'], ['what', 'What'], ['cat', 'Category'], ['cls', 'Counts as'], ['who', 'Who'], ['acc', 'Paid from'], ['amt', 'Amount']];
  function tableRows() {
    const ms = span(), hm = hers(), gone = off();
    const mine = F === 'girls' ? [] : within(spends(), ms).map(e => {
      const b = billOf(e), g = hm[e.id], x = gone[e.id], k = b ? kindOf(b.cat) : kindOf(e.cat), plus = ['in', 'meal', 'income', 'carry'].includes(k), out = x || g || (k !== 'spent' && k !== 'saved');
      return { id: e.id, d: e.d, where: b ? b.name : e.shop || cname(e.cat), what: [x ? (k === 'refund' ? 'Cancels a purchase' : 'Cancelled by a refund') : g ? `${nameOf(g.p)} logged this` : e.detail, x || g ? '' : what(e), e.note].filter(Boolean).join(', '), cat: cname(b ? b.cat : e.cat), cls: x || g ? 'Not counted' : k === 'spent' ? (b ? CLASS[billNeed(b) || 'ask'] : classOf(e)) : k === 'saved' ? 'Saved' : k === 'income' ? 'Salary' : ['carry', 'owed', 'less', 'in'].includes(k) ? 'Left to spend' : 'Not counted', who: 'You', acc: e.acc || '', amt: e.amt, sign: k === 'refund' ? '−' : plus ? '+' : '', dim: out };
    });
    const theirs = F === 'me' ? [] : within(girls(), ms).map(e => ({ id: '', d: e.d, where: e.note || CATS[e.cat].name, what: e.by === 'auto' ? 'Added monthly' : '', cat: CATS[e.cat].name, cls: CATS[e.cat].need ? 'Essential' : 'Extra', who: nameOf(e.p), acc: '', amt: e.amt, sign: '', dim: false }));
    const q = E.find.trim().toLowerCase(), list = mine.concat(theirs).filter(r => !q || [r.where, r.what, r.cat, r.cls, r.who, r.acc, r.amt, shortDay(r.d)].join(' ').toLowerCase().includes(q)), s = E.up ? 1 : -1;
    return list.sort((a, b) => (a[E.by] < b[E.by] ? -s : a[E.by] > b[E.by] ? s : a.d < b.d ? 1 : -1));
  }
  const tableBody = () => { const l = tableRows(), tot = sum(l.filter(r => !r.dim && ['Essential', 'Extra', 'To decide', 'Part essential, part extra', 'Partly to decide'].includes(r.cls)).map(r => r.amt));
    return `<table><thead><tr>${COLS.map(([k, n]) => `<th class="c-${k}" aria-sort="${E.by === k ? (E.up ? 'ascending' : 'descending') : 'none'}"><button data-a="hsortby" data-v="${k}">${n}${E.by === k ? `<span aria-hidden="true">${E.up ? ' ↑' : ' ↓'}</span>` : ''}</button></th>`).join('')}</tr></thead><tbody>${l.map(r => `<tr ${r.id ? `data-a="hedit" data-v="${r.id}" tabindex="0"` : ''} class="${r.dim ? 'dim' : ''}"><td class="c-d">${shortDay(r.d)}</td><td class="c-where">${esc(r.where)}</td><td class="c-what">${esc(r.what)}</td><td>${esc(r.cat)}</td><td>${CLS[r.cls] ? `<i class="dot ${CLS[r.cls]}"></i>` : ''}${esc(r.cls)}</td><td>${esc(r.who)}</td><td>${esc(r.acc)}</td><td class="c-amt">${r.sign}${rs(r.amt)}</td></tr>`).join('') || `<tr><td colspan="8" class="soft">${E.find ? 'Nothing matches.' : 'Nothing here yet.'}</td></tr>`}</tbody></table><p class="soft foot">${plural(l.length, 'row')}, ${r0(tot)} spent</p>`; };
  const CLS = { Essential: 'fill-girls', Extra: 'fill-extra', 'To decide': 'fill-ask', 'Partly to decide': 'fill-ask', Saved: 'fill-me' };
  const entriesTable = () => `<section class="wrap">${head('Entries')}${late()}${monthBar()}<div class="finder"><input type="search" id="hfind" placeholder="Search shop, item, category or amount" aria-label="Search entries" autocomplete="off" value="${esc(E.find)}"><div class="seg">${[['all', 'All'], ['me', 'Yours'], ['girls', 'The girls']].map(([k, l]) => `<button data-a="hwho" data-v="${k}" aria-pressed="${F === k}">${l}</button>`).join('')}</div></div><div class="card table" id="htable">${tableBody()}</div></section>`;
  function entriesScreen() {
    if (desk()) return entriesTable();
    const ms = span(), list = within((F === 'girls' ? [] : spends()).concat(F === 'me' ? [] : girls()), ms);
    return `<section class="wrap">${head('Entries')}${late()}${monthBar()}<div class="seg">${[['all', 'All'], ['me', 'Yours'], ['girls', 'The girls']].map(([k, l]) => `<button data-a="hwho" data-v="${k}" aria-pressed="${F === k}">${l}</button>`).join('')}</div>
      <button class="btn" data-a="hlog">Add a spend</button>
      ${list.length ? `<div class="card" style="gap:4px">${days(list)}</div>` : '<div class="card"><p class="soft">Nothing here yet.</p></div>'}</section>`;
  }
  const EVERY = { 1: 'a month', 3: 'every 3 months', 6: 'every 6 months', 12: 'a year' };
  const IDEAS = [['Rent', 'house', 1], ['House help', 'house', 1], ['Electricity', 'utility', 1], ['Internet', 'utility', 1], ['Mobile', 'utility', 1], ['SIPs', 'funds', 1], ['Health insurance', 'insure', 12], ['Term insurance', 'insure', 12], ['Car insurance', 'insure', 12]];
  function billsScreen() {
    const m = now(), list = bills(), view = monthOf(m, spends(), list, []), on = {}; view.bills.forEach(x => { on[x.id] = x; });
    const shown = list.filter(b => on[b.id]).sort((a, b) => on[b.id].amt - on[a.id].amt);
    const group = (title, test, note) => { const g = shown.filter(test); return g.length ? `<div class="card" style="gap:4px"><div class="row between"><h2>${title}</h2><b>${rs(sum(g.map(b => on[b.id].amt)))}</b></div>${note ? `<p class="soft">${note}</p>` : ''}${g.map(b => { const x = on[b.id], r = x.rate; return `<button class="entry hline" data-a="hbill" data-v="${b.id}"><span class="icon tint-me">${X[b.cat]}</span><div><b>${esc(b.name)}</b><small>${r.every > 1 ? `${rs(r.amt)} ${EVERY[r.every]}` : x.paid ? `Paid in ${mName(m)}, usually ${rs(r.amt)}` : 'Usual amount'}</small></div><b>${rs(x.amt)}</b></button>`; }).join('')}</div>` : ''; };
    const ahead = (title, g, note) => g.length ? `<div class="card" style="gap:4px"><h2>${title}</h2>${note ? `<p class="soft">${note}</p>` : ''}${g.map(b => { const r = ratesIn(b.rates)[0]; return `<button class="entry hline" data-a="hbill" data-v="${b.id}"><span class="icon tint-me">${b.ahead === 'girls' ? ICONS.pets : X[b.cat]}</span><div><b>${esc(b.name)}</b><small>${rs(r.amt)} for ${mName(r.from)} ${r.from.slice(0, 4)} to ${mName(b.to)} ${b.to.slice(0, 4)}${b.ahead === 'girls' ? ', part of the girls’ fees' : ''}</small></div><b>${rs(Math.round(r.amt / r.every))}<small> a month</small></b></button>`; }).join('')}</div>` : '';
    const k = b => kindOf(b.cat), ideas = IDEAS.filter(i => !list.some(b => b.name.toLowerCase() === i[0].toLowerCase()));
    return `<section class="wrap">${head('Bills')}${late()}<p class="soft">Each one counts itself every month, paid or not. Amounts are for one month.</p>
      <button class="btn" data-a="hbill">Add a bill</button>
      ${ideas.length ? `<div class="chips">${ideas.map(i => `<button class="chip" data-a="hidea" data-v="${i.join('|')}">${i[0]}</button>`).join('')}</div>` : ''}
      ${group('Every month', b => !b.ahead && k(b) === 'spent' && on[b.id].rate.every === 1)}${group('Yearly and others', b => !b.ahead && k(b) === 'spent' && on[b.id].rate.every > 1, 'Spread evenly across the months they cover.')}${ahead('Paid ahead', list.filter(b => b.ahead && on[b.id]), 'Counted in each month it covers. Not taken out of what’s left to spend, because it’s already paid.')}${ahead('Paid ahead, for later', list.filter(b => b.ahead && ratesIn(b.rates)[0].from > m), '')}${group('Saved and invested', b => k(b) === 'saved')}${group('Coming in', b => k(b) === 'income')}</section>`;
  }
  function catSheet(c) {
    const ms = span(), t = totals(ms), tot = /^m(need|want|ask)$/.test(c) ? t[c] : c === 'need' ? t.need : c === 'want' ? t.want : c === 'kept' ? t.kept : c === 'bills' ? t.fixed - t.ahead : c === 'moved' ? t.moved : c === 'refund' ? t.back : ['before', 'owed', 'got'].includes(c) ? t[c] : t.cats[c] || t.saved[c] || 0;
    let body; const M = { mneed: 'need', mwant: 'want', mask: 'ask' }[c];
    if (M) {
      const by = Object.entries(t.split).map(([k, v]) => [k, v[M]]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]), max = Math.max(1, ...by.map(x => x[1])), hm = hers(), gone = off();
      const fixed = t.bills.filter(x => x.ahead !== 'girls' && kindOf(L.bills[x.id].cat) === 'spent' && (billNeed(L.bills[x.id]) || 'ask') === M), list = within(spends(), ms).filter(e => !hm[e.id] && !gone[e.id] && !billOf(e) && kindOf(e.cat) === 'spent' && shareOut(e).some(x => (x.need || 'ask') === M));
      body = (by.length ? `<div class="card"><div class="bars">${by.map(([k, a]) => bar(k, a, max, cname(k), X[k], FILL[M])).join('')}</div></div>` : '<p class="soft">Nothing here yet.</p>') + (M === 'ask' && undecided().length ? '<button class="btn" data-a="hask">Decide</button>' : '') + (fixed.length ? `<div class="card"><h3>Bills</h3>${fixed.map(x => `<button class="row between hline" data-a="hbill" data-v="${x.id}"><span>${esc(L.bills[x.id].name)}</span><b>${r0(x.amt)}</b></button>`).join('')}</div>` : '') + (list.length ? `<div class="card" style="gap:4px">${days(list, '', M)}</div>` : '');
    } else if (c === 'need' || c === 'want') {
      const g = within(girls(), ms).filter(e => !!CATS[e.cat].need === (c === 'need'));
      body = K.S().kids.map(k => { const own = g.filter(e => e.p === k.id), by = {}; own.forEach(e => { by[e.cat] = (by[e.cat] || 0) + e.amt; }); const r = Object.entries(by).sort((a, b) => b[1] - a[1]), max = Math.max(1, ...r.map(x => x[1])); return r.length ? `<div class="card"><div class="row between"><h3>${esc(k.name)}</h3><b>${r0(sum(own.map(e => e.amt)))}</b></div><div class="bars">${r.map(([x, a]) => `<div class="bar">${ICONS[x]}<span>${CATS[x].name}</span><b>${r0(a)}</b><span class="t"><i class="${c === 'need' ? 'fill-girls' : 'fill-extra'}" style="width:${Math.max(1, a / max * 100)}%"></i></span></div>`).join('')}</div></div>` : ''; }).join('') + (c === 'want' ? `<p class="soft">Pocket money set aside: ${r0(t.pocket)}${t.gift ? `, with ${r0(t.gift)} of gifts` : ''}.</p>` : '') + '<button class="btn line" data-a="htab" data-v="girls">Open the girls’ page</button>';
    } else {
      const hm = hers(), gone = off(), list = within(spends(), ms).filter(e => hm[e.id] || gone[e.id] ? false : c === 'bills' ? false : c === 'kept' ? !billOf(e) && kindOf(e.cat) === 'saved' : c === 'moved' ? !billOf(e) && kindOf(e.cat) === 'moved' : !billOf(e) && (c === 'before' && e.cat === 'less') ? true : !billOf(e) && (e.cat === c || shareOut(e).some(x => x.cat === c)) && shareOut(e).some(x => x.cat === c)), fixed = {}, kinds = Object.entries(t.subs[c] || {}).sort((a, b) => b[1] - a[1]), top = Math.max(1, ...kinds.map(k => k[1]));
      t.bills.filter(x => x.ahead !== 'girls' && (c === 'bills' ? !x.ahead && kindOf(L.bills[x.id].cat) === 'spent' : c === 'kept' ? kindOf(L.bills[x.id].cat) === 'saved' : L.bills[x.id].cat === c)).forEach(x => { const f = fixed[x.id] = fixed[x.id] || { amt: 0, paid: 0 }; f.amt += x.amt; f.paid += x.paid; });
      const ids = Object.keys(fixed);
      body = (kinds.length ? `<div class="card"><div class="bars">${kinds.map(([k, a]) => `<div class="bar hbar"><span class="nm">${esc(k)}</span><b>${r0(a)}</b><span class="t"><i class="fill-me" style="width:${Math.max(1, a / top * 100)}%"></i></span></div>`).join('')}</div></div>` : ids.length ? `<div class="card"><h3>Bills</h3>${ids.map(id => `<div class="row between"><span>${esc(L.bills[id].name)}</span><b>${r0(fixed[id].amt)}</b></div>`).join('')}</div>` : '') + (list.length ? `<div class="card" style="gap:4px">${days(list, kindOf(c) === 'spent' ? c : '')}</div>` : '');
    }
    $('#sheet').innerHTML = `<div class="sheet"><div class="row between"><h2>${{ mneed: 'Your essentials', mwant: 'Your extras', mask: 'To decide', need: 'The girls’ essentials', want: 'The girls’ extras', kept: 'Invested and saved', bills: 'Bills' }[c] || (c === 'moved' ? 'Moved, not spent' : cname(c))}</h2><button class="icon" data-a="close" aria-label="Close">${ICONS.close}</button></div><div class="big left">${r0(tot)}</div>${body}</div>`;
    openSheet();
  }

  /* ---------- insights ---------- */
  let INS = null;
  { const s = document.createElement('script'); s.src = 'insights.js'; s.onload = () => { INS = window.INSIGHTS({ K, ICONS, X, FILL, head, monthBar, totals, leftOf, standing, hers, girls, billOf, monthFor, cname, kindOf, span, now, bill: id => L.bills[id], paydays: () => paydaysIn(spends()), months: () => { const o = []; for (let m = first; m <= now(); m = mAdd(m, 1)) o.push(m); return o; } }); if (T === 'insights') K.draw(); }; document.head.append(s); }
  const insightsScreen = () => INS ? INS.screen(span()) : '<section class="wrap"><p class="soft">Opening…</p></section>';

  /* ---------- adding a spend ---------- */
  const KINDS = [['spent', 'Spent'], ['bill', 'A bill'], ['saved', 'Saved'], ['moved', 'Moved']];
  const SAY = { moved: 'Money that only changed places. It’s noted, but never added to your spending. “Money received”, “Already in the bank”, “Card dues from before” and “Balance correction” change what’s left to spend.', saved: 'Counted as saved, not spent.' };
  function openLog(id) {
    const e = id && L.spends[id], b = e && billOf(e);
    D = e ? { id, d: e.d, amt: e.amt, shop: e.shop || '', acc: e.acc || '', note: e.note || '', kind: b ? 'bill' : tabOf(e.cat), cat: b || e.cat === 'unsorted' ? '' : e.cat, bill: b ? b.id : '', detail: e.detail || '', items: (e.items || []).map(i => Object.assign({}, i)), need: e.need || '', c: e.c, src: e.src, seen: e.seen, girl: e.girl || '' }
      : { id: '', d: today(), amt: '', shop: '', acc: (spends().filter(e => L.accounts.includes(e.acc)).sort((a, z) => z.v - a.v)[0] || {}).acc || '', note: '', kind: 'spent', cat: '', bill: '', detail: '', items: [], need: '' };
    drawLog(); openSheet();
    if (!e) $('#hamt').focus();
  }
  const grab = () => { if (!$('#hamt')) return; D.amt = $('#hamt').value; D.shop = $('#hshop').value; D.note = $('#hnote').value; if ($('#hkindof')) D.detail = $('#hkindof').value.trim(); if ($('#hday').value) D.d = $('#hday').value; };
  function picks() {
    if (D.kind === 'bill') {
      const list = bills().filter(b => rateAt(b, D.d) && kindOf(b.cat) !== 'income'), b = L.bills[D.bill], r = b && rateAt(b, D.d);
      return list.length ? `<div class="cats">${list.map(x => `<button type="button" class="tint-me" data-a="hpick" data-v="bill:${x.id}" aria-pressed="${D.bill === x.id}">${X[x.cat]}${esc(x.name)}</button>`).join('')}</div>${r ? `<p class="soft">${r.every > 1 ? `${rs(r.amt)} ${EVERY[r.every]} is already spread across the months, so this isn’t added again.` : `Takes the place of the usual ${rs(r.amt)} for ${mName(monthFor({ bill: b.id, d: D.d }))}.`}</p>` : ''}` : '<p class="soft">No bills yet. Add them in the Bills tab first.</p>';
    }
    return `${SAY[D.kind] ? `<p class="soft">${SAY[D.kind]}</p>` : ''}<div class="cats">${cats(D.kind).map(c => `<button type="button" class="tint-me" data-a="hpick" data-v="cat:${c}" aria-pressed="${D.cat === c}">${X[c]}${cname(c)}</button>`).join('')}</div>${D.cat && D.cat !== 'unsorted' ? kindsOf(D.cat, D.detail) : ''}${D.kind === 'spent' && D.cat && D.cat !== 'unsorted' ? needPick(needNow(), 'hneed') : ''}`;
  }
  // what the form shows: his choice, else what the category usually is, else nothing chosen
  const needNow = () => { if (!D.items.length) return D.need || needOf(D.cat, D.detail, D.shop); const k = [...new Set(D.items.map(i => i.w || D.need || needOf(i.c || D.cat, i.s, i.n)))]; return k.length === 1 ? k[0] : 'mixed'; };
  const needPick = (n, a) => `<div><div class="seg">${[['need', 'Essential'], ['want', 'Extra']].map(([k, l]) => `<button type="button" data-a="${a}" data-v="${k}" aria-pressed="${n === k}">${l}</button>`).join('')}</div>${n === 'mixed' ? '<p class="soft">Some of each. Choosing one here sets everything in this order.</p>' : n ? '' : '<p class="soft">This could be either. Your call.</p>'}</div>`;
  const kindsOf = (c, now, a = 'hkindof') => `${DETAILS[c] ? `<div class="row" style="flex-wrap:wrap">${DETAILS[c].map(k => `<button type="button" class="chip" data-a="${a}" data-v="${esc(k)}" aria-pressed="${now === k}">${esc(k)}</button>`).join('')}</div>` : ''}${a === 'hkindof' ? `<label>What kind (optional)<input type="text" id="hkindof" maxlength="40" autocomplete="off" value="${esc(now)}"></label>` : ''}`;
  const itemList = () => D.items.length ? `<div class="card" id="hitems" style="gap:4px"><h3>${D.items.length === 1 ? 'What you bought' : `${D.items.length} things in this order`}</h3><p class="soft">Tap one to change what it counts as.</p>${D.items.map((i, n) => `<button type="button" class="entry hline" data-a="hitem" data-v="${n}"><span class="icon tint-me">${X[i.c || D.cat] || X.misc}</span><div><b>${esc(i.n)}</b><small>${esc([i.q > 1 ? i.q + ' of them' : '', i.s || cname(i.c || D.cat), CLASS[i.w || D.need || needOf(i.c || D.cat, i.s, i.n) || 'ask']].filter(Boolean).join(', '))}</small></div><b>${rs(i.a)}</b></button>`).join('')}</div>` : '';
  function drawLog() {
    const y = K.addDays(today(), -1), shops = [...new Set(spends().sort((a, b) => b.v - a.v).map(e => e.shop).filter(Boolean))].slice(0, 60);
    $('#sheet').innerHTML = `<form class="sheet" id="hform" novalidate><div class="row between"><h2>${D.id ? 'Edit entry' : 'Add a spend'}</h2><button type="button" class="icon" data-a="close" aria-label="Close">${ICONS.close}</button></div>
      <label>Amount in rupees<input type="number" id="hamt" class="hamt" inputmode="decimal" min="1" max="50000000" step="any" value="${esc(D.amt)}" placeholder="0"></label>
      <label>Where, or what for<input type="text" id="hshop" maxlength="60" autocomplete="off" list="hshops" value="${esc(D.shop)}"></label><datalist id="hshops">${shops.map(s => `<option value="${esc(s)}">`).join('')}</datalist>
      <div class="row"><button type="button" class="chip" data-a="hday" data-v="${today()}" aria-pressed="${D.d === today()}">Today</button>${y >= HOME_START ? `<button type="button" class="chip" data-a="hday" data-v="${y}" aria-pressed="${D.d === y}">Yesterday</button>` : ''}<input type="date" id="hday" aria-label="Another day" min="${HOME_START}" max="${today()}" value="${D.d}"></div>
      ${itemList()}<div class="seg">${KINDS.map(([k, l]) => `<button type="button" data-a="hkind" data-v="${k}" aria-pressed="${D.kind === k}">${l}</button>`).join('')}</div>
      <div id="hpicks" style="display:grid;gap:10px">${picks()}</div>
      ${L.accounts.length ? `<div><p style="font-weight:600;font-size:15px;margin-bottom:6px">Paid from</p><div class="row" style="flex-wrap:wrap">${L.accounts.map(a => `<button type="button" class="chip" data-a="hacc" data-v="${esc(a)}" aria-pressed="${D.acc === a}">${esc(a)}</button>`).join('')}</div></div>` : ''}
      <label>Note (optional)<input type="text" id="hnote" maxlength="100" autocomplete="off" value="${esc(D.note)}"></label>
      ${D.id && hers()[D.id] ? `<div class="card"><p>${esc(nameOf(hers()[D.id].p))} logged the same amount, so this isn’t added again.</p><button type="button" class="btn line" data-a="hapart">It’s a different payment</button></div>` : ''}<p id="herr" role="alert" hidden></p><button class="btn">${D.id ? 'Save changes' : 'Save'}</button>${D.id ? `<button type="button" class="btn line" data-a="hdel" data-v="${D.id}">Delete this entry</button>` : ''}</form>`;
  }
  const redraw = () => { const s = $('#sheet').scrollTop; drawLog(); $('#sheet').scrollTop = s; };
  // The same payment already there, from either side, or one that looks like a bill.
  function twin(e) {
    const near = x => Math.abs(Date.parse(x.d) - Date.parse(e.d)) <= 3 * 864e5;
    if (!e.bill && kindOf(e.cat) === 'spent') {
      const g = girls().find(x => x.by !== 'auto' && near(x) && (x.amt === e.amt || x.amt + (x.back || 0) === e.amt));
      if (g) return { t: `${esc(nameOf(g.p))} logged ${rs(e.amt)} for ${CATS[g.cat].name} on ${shortDay(g.d)}.`, yes: 'Same payment, don’t add it' };
      const b = bills().find(x => { const r = rateAt(x, e.d); return r && kindOf(x.cat) !== 'income' && (r.amt === e.amt || (e.shop && x.name.toLowerCase() === e.shop.toLowerCase())); });
      if (b) return { t: `It looks like your ${esc(b.name)} bill, which is already counted.`, yes: `Yes, it’s the ${esc(b.name)} bill`, bill: b.id };
    }
    const s = spends().find(x => near(x) && x.amt === e.amt);
    return s ? { t: `${s.src === 'mail' ? 'Your bank email already added' : 'You already added'} ${rs(s.amt)} for ${esc((billOf(s) || {}).name || s.shop || cname(s.cat))} on ${shortDay(s.d)}.`, yes: 'Same payment, don’t add it' } : null;
  }
  function submit() {
    grab();
    const bad = t => { const p = $('#herr'); p.textContent = t; p.hidden = false; p.scrollIntoView({ block: 'nearest' }); }, amt = Math.round(+D.amt * 100) / 100;
    if (!(amt > 0 && amt <= 5e7)) return bad('Type the amount first.');
    if (D.d < HOME_START || D.d > today()) return bad(`Pick a day from ${shortDay(HOME_START)} to today.`);
    if (D.kind === 'bill' ? !D.bill || !rateAt(L.bills[D.bill], D.d) : !D.cat) return bad(D.kind === 'bill' ? 'Choose which bill.' : 'Choose a category.');
    const e = { id: D.id || newId(), d: D.d, amt, cat: D.kind === 'bill' ? L.bills[D.bill].cat : D.cat, bill: D.kind === 'bill' ? D.bill : '', shop: D.shop.trim(), acc: D.acc, note: D.note.trim(), c: D.c || today(), src: D.src || 'hand', seen: D.seen || 'hand', girl: D.girl || '', detail: D.kind === 'bill' ? '' : D.detail, items: D.items, need: D.kind === 'spent' ? D.need || '' : '', fine: (D.id && L.spends[D.id].fine) || '', del: false };
    const same = !D.id && twin(e);
    if (!same) return store(e);
    D.ready = e; D.same = same;
    $('#sheet').innerHTML = `<div class="sheet"><h2>Is this the same one?</h2><p>${same.t}</p><button class="btn" data-a="hsame">${same.yes}</button><button class="btn line" data-a="hnew">No, it’s a different one</button></div>`;
  }
  function store(e) {
    const old = L.spends[e.id];
    if (old && old.src === 'mail' && (old.cat !== e.cat || (old.bill || '') !== e.bill || (old.detail || '') !== e.detail) && !e.items.length) remember(e);
    if (old && e.items.length && D.whole && (old.cat !== e.cat || (old.detail || '') !== e.detail)) e.items.forEach(i => { i.c = e.cat; i.s = e.detail; i.w = ''; });
    put(e); closeAll();
    if (R) { if (!D.id) L.looked[e.id] = today(); K.draw(); return daySheet(); }
    K.V().month = monthFor(e) > now() ? now() : monthFor(e); K.draw();
    toast(D.id ? 'Changes saved.' : `${rs(e.amt)} added${billOf(e) ? ` to ${billOf(e).name}` : ` under ${cname(e.cat)}`}.`, D.id ? '' : e.id);
  }

  /* ---------- sorting what the emails brought in ---------- */
  // These names cover all kinds of spending, so one answer never decides the next.
  const MIXED = /amazon|flipkart|google|paytm|phonepe|^cred\b|unnamed/i, same = (a, b) => (a || '').toLowerCase() === (b || '').toLowerCase();
  const remember = e => { if (e.shop && !MIXED.test(e.shop)) L.outShops[e.shop.toLowerCase()] = { shop: e.shop, cat: e.cat, bill: e.bill || '', detail: e.detail || '' }; };
  let Q = { id: '', tab: 'spent', all: true };
  function sortSheet() {
    const list = toSort(), e = list.find(x => x.id === Q.id) || list[0];
    if (!e) { closeAll(); K.draw(); return toast('All sorted.'); }
    if (e.id !== Q.id) Q = { id: e.id, tab: 'spent', all: !MIXED.test(e.shop) };
    const more = list.filter(x => same(x.shop, e.shop)).length - 1, bl = bills().filter(b => rateAt(b, e.d) && kindOf(b.cat) !== 'income');
    $('#sheet').innerHTML = `<div class="sheet"><div class="row between"><h2>${list.length} to sort</h2><button class="icon" data-a="close" aria-label="Close">${ICONS.close}</button></div>
      <div class="card"><div class="big left">${rs(e.amt)}</div><b>${esc(e.shop)}</b><p class="soft">${dayName(e.d)}, ${esc(e.acc)}</p></div>
      <div class="seg">${KINDS.map(([k, l]) => `<button data-a="hsorttab" data-v="${k}" aria-pressed="${Q.tab === k}">${l}</button>`).join('')}</div>
      <div class="cats">${Q.tab === 'bill' ? bl.map(b => `<button class="tint-me" data-a="hsorted" data-v="${b.cat}:${b.id}">${X[b.cat]}${esc(b.name)}</button>`).join('') || '<p class="soft" style="grid-column:1/-1">No bills yet.</p>' : cats(Q.tab).map(c => `<button class="tint-me" data-a="hsorted" data-v="${c}:">${X[c]}${cname(c)}</button>`).join('')}</div>
      ${MIXED.test(e.shop) ? `<p class="soft">This name covers many kinds of spending, so each payment is asked about.</p>` : `<label class="check"><input type="checkbox" id="hall" ${Q.all ? 'checked' : ''}><span>Always for ${esc(e.shop)}${more ? `, and the ${more === 1 ? 'other one' : `other ${more}`} waiting` : ''}</span></label>`}
      <button class="link" data-a="hskip" style="text-align:center">Decide later</button></div>`;
    openSheet();
  }
  function sorted(v) {
    const [cat, bill] = v.split(':'), e = L.spends[Q.id], all = Q.all && !MIXED.test(e.shop), set = (all ? toSort().filter(x => same(x.shop, e.shop)) : [e]), t = Date.now();
    set.forEach(x => { L.spends[x.id] = Object.assign({}, x, { cat, bill, detail: '', v: t }); L.out[x.id] = t; });
    if (all) remember(L.spends[e.id]);
    changed(); Q.id = ''; K.draw(); sortSheet();
  }

  /* ---------- one thing in an order ---------- */
  function itemSheet() {
    const i = D.items[D.n];
    $('#sheet').innerHTML = `<div class="sheet"><div class="row between"><h2>What is this?</h2><button class="icon" data-a="hitemok" aria-label="Back">${ICONS.close}</button></div><div class="card"><b>${esc(i.n)}</b><p class="soft">${rs(i.a)}${i.q > 1 ? ` for ${i.q}` : ''}</p></div>
      ${needPick(i.w || D.need || needOf(i.c || D.cat, i.s, i.n), 'hitemneed')}${i.c ? kindsOf(i.c, i.s, 'hitemkind') : ''}<div class="cats">${cats('spent').map(c => `<button class="tint-me" data-a="hitemcat" data-v="${c}" aria-pressed="${i.c === c}">${X[c]}${cname(c)}</button>`).join('')}</div><p class="soft">Remembered for the next time you buy it.</p><button class="btn" data-a="hitemok">Done</button></div>`;
  }
  function itemDone() {
    const i = D.items[D.n], by = {}, old = (L.spends[D.id].items || [])[D.n] || {};
    if (old.c !== i.c || old.s !== i.s || (old.w || '') !== (i.w || '')) {
      L.outItems[i.n.toLowerCase()] = { n: i.n, c: i.c || D.cat, s: i.s, w: i.w || '' };
      D.items.forEach(x => { const k = (x.c || D.cat) + '|' + (x.s || ''); by[k] = (by[k] || 0) + x.a; }); // the entry goes by its biggest part
      [D.cat, D.detail] = Object.keys(by).sort((a, b) => by[b] - by[a])[0].split('|'); D.kind = tabOf(D.cat); D.whole = false;
      put(Object.assign({}, L.spends[D.id], { cat: D.cat, detail: D.detail, bill: '', items: D.items.map(x => Object.assign({}, x)) })); K.draw();
    }
    drawLog();
  }

  /* ---------- essential or extra, when it could be either ---------- */
  let P = null;
  function askSheet() {
    P = P || { skip: [] };
    const all = undecided(), list = all.filter(x => !P.skip.includes(x.key)), x = list[0];
    if (!x) { const left = all.length; P = null; closeAll(); K.draw(); return toast(left ? 'The rest will wait on Home.' : 'All decided.'); }
    P.key = x.key; P.x = x;
    const kind = x.b ? 'Monthly bill' : [x.i ? x.i.s || cname(x.i.c || x.e.cat) : x.e.detail || cname(x.e.cat), x.i ? x.e.shop : '', dayName(x.e.d)].filter(Boolean).join(', ');
    $('#sheet').innerHTML = `<div class="sheet"><div class="row between"><h2>${list.length === 1 ? 'Your call' : `${list.length} to decide`}</h2><button class="icon" data-a="close" aria-label="Close">${ICONS.close}</button></div>
      <div class="card"><div class="big left">${rs(x.amt)}</div><b>${esc(x.name)}</b><p class="soft">${esc(kind)}</p></div>
      <div class="row"><button class="btn" data-a="hcall" data-v="need">Essential</button><button class="btn" data-a="hcall" data-v="want">Extra</button></div>
      ${x.b ? '<p class="soft">Kept for every month. Change it any time in Bills.</p>' : !x.i && x.e.shop && !MIXED.test(x.e.shop) ? `<label class="check"><input type="checkbox" id="hever"><span>Always for ${esc(x.e.shop)}</span></label>` : x.i ? '<p class="soft">Remembered for the next time you buy it.</p>' : ''}
      <button class="link" data-a="hlater" style="text-align:center">Decide later</button></div>`;
    openSheet();
  }
  function call(v) {
    const x = P.x;
    if (x.b) putBill(Object.assign({}, x.b, { need: v }));
    else if (x.i) { L.outItems[x.i.n.toLowerCase()] = { n: x.i.n, c: x.i.c || x.e.cat, s: x.i.s || '', w: v }; put(Object.assign({}, x.e, { items: x.e.items.map((i, n) => n === x.n ? Object.assign({}, i, { w: v }) : i) })); }
    else {
      const ever = $('#hever') && $('#hever').checked; if (ever) L.outShops[x.e.shop.toLowerCase()] = { shop: x.e.shop, cat: x.e.cat, bill: '', detail: x.e.detail || '', need: v };
      (ever ? undecided().filter(y => y.e && !y.i && same(y.e.shop, x.e.shop) && y.e.cat === x.e.cat).map(y => y.e) : [x.e]).forEach(e => put(Object.assign({}, e, { need: v })));
    }
    K.draw(); askSheet();
  }

  /* ---------- the day, looked through at 10 pm ---------- */
  let R = false; // whether the day is open underneath, so that each edit comes back to it
  const fresh = () => { const from = K.addDays(today(), -7); return spends().filter(e => e.d === today() || (e.d >= from && !L.looked[e.id])); };
  const dayGirls = () => girls().filter(e => e.d === today() && e.by !== 'auto');
  const counts = e => !off()[e.id] && !hers()[e.id] && ['spent', 'unsorted'].includes(kindOf(e.cat));
  function daySheet() {
    const list = fresh(), old = list.filter(e => e.d !== today()), mine = list.filter(e => e.d === today()), g = dayGirls(), hm = hers(), gone = off(), t = sum(mine.filter(counts).map(e => e.amt)) + sum(g.map(e => e.amt));
    const one = e => { const r = row(e, hm, gone).replace('data-a="hedit"', 'data-a="hdayedit"'), ask = e.cat === 'unsorted' && !e.bill ? 'Needs a category' : !e.bill && !e.detail && counts(e) && DETAILS[e.cat] ? 'Add what kind' : /decide/.test(classOf(e)) ? 'Essential or extra?' : ''; return ask ? r + `<button class="link ask" data-a="hdayedit" data-v="${e.id}">${ask}</button>` : r; };
    $('#sheet').innerHTML = `<div class="sheet"><div class="row between"><h2>Your day</h2><button class="icon" data-a="close" aria-label="Close">${ICONS.close}</button></div>
      <div class="big left">${r0(t)}</div><p class="soft">spent today${g.length ? ', the girls included' : ''}</p>
      <div class="card" style="gap:4px"><h3>Today</h3>${mine.length ? mine.sort((a, b) => (b.v || 0) - (a.v || 0)).map(one).join('') : '<p class="soft">No payments have come in.</p>'}</div>
      ${g.length ? `<div class="card" style="gap:4px"><h3>The girls</h3>${g.map(girlRow).join('')}</div>` : ''}
      ${old.length ? `<div class="card" style="gap:4px"><h3>Since you last looked</h3>${old.sort((a, b) => a.d < b.d ? 1 : -1).map((e, i) => (i && old[i - 1].d === e.d ? '' : `<div class="day">${dayName(e.d)}</div>`) + one(e)).join('')}</div>` : ''}
      <button class="btn line" data-a="hdayadd">Add something missing</button><button class="btn" data-a="hlooked">All good</button></div>`;
    openSheet();
  }
  function looked() {
    const from = K.addDays(today(), -14), next = {}; spends().forEach(e => { if (e.d >= from && (L.looked[e.id] || fresh().includes(e))) next[e.id] = today(); });
    L.looked = next; L.lookedOn = today(); keep(); R = false; closeAll(); K.draw(); toast('Done for today.');
  }
  const dayLink = () => { const n = fresh().filter(e => !L.looked[e.id]); return n.length && span().includes(now()) ? `<button class="link" data-a="hlook" style="justify-self:start">See ${n.length === 1 ? 'the new payment' : `the ${n.length} new payments`}</button>` : ''; };

  /* ---------- does the app agree with the bank? ---------- */
  let C = null;
  const lastCheck = () => checks().pop();
  const checked = () => { const c = lastCheck(); return c ? `Bank balance checked ${shortDay(c.d)}. Check again` : 'Check this against your bank balance'; };
  const balCard = () => { const m = checkDue(Object.values(L.spends), today()); return m ? `<div class="card"><h2>Start ${mName(m)} from your real balance</h2><p>Salary is in. Type what your bank shows once, and what’s left to spend starts from the right place.</p><button class="btn line" data-a="hbal">Type my balance</button></div>` : ''; };
  function balSheet() {
    C = null;
    $('#sheet').innerHTML = `<form class="sheet" id="hbalform" novalidate><div class="row between"><h2>Your bank balance</h2><button type="button" class="icon" data-a="close" aria-label="Close">${ICONS.close}</button></div>
      <label>What your bank shows now<input type="number" id="hbank" class="hamt" inputmode="decimal" min="0" step="any" placeholder="0"></label><label>UPI Lite, if you use it<input type="number" id="hlite" inputmode="decimal" min="0" step="any" placeholder="0"></label>
      <p id="hbalerr" role="alert" hidden></p><button class="btn">Compare</button></form>`;
    openSheet(); $('#hbank').focus();
  }
  function balCompare() {
    const amt = Math.round((+$('#hbank').value + +$('#hlite').value) * 100) / 100, p = $('#hbalerr');
    if (!($('#hbank').value !== '' && amt > 0 && amt <= 5e7)) { p.textContent = 'Type your balance first.'; p.hidden = false; return; }
    const all = Object.values(L.spends).filter(e => !e.del), want = bankNow(all, girls()), gap = Math.round((amt - want) * 100) / 100;
    C = { amt, gap }; put({ id: newId(), d: today(), amt, cat: 'check', shop: '', acc: '', note: `App expected ${want}`, bill: '', c: today(), src: 'hand', seen: 'hand', girl: '', detail: '', items: [], need: '', del: false }); K.draw();
    const late = spends().filter(e => e.cat === 'refund' && e.d >= K.addDays(today(), -14)).find(e => Math.abs(gap + e.amt) < 2), moved = sum(spends().filter(e => e.cat === 'own').map(e => e.amt));
    const body = Math.abs(gap) < 2 ? '<p><b>They match.</b> Nothing is missing.</p><button class="btn" data-a="close">Done</button>'
      : `<p><b>Your bank has ${r0(Math.abs(gap))} ${gap > 0 ? 'more' : 'less'} than the app expected.</b></p><p class="soft">${late ? `That is exactly your refund from ${esc((late.shop || 'a shop').replace(/^from | refund$/gi, ''))}, which may not have reached your account yet. If so, leave it.` : gap > 0 ? 'Usually interest, cashback or someone paying you back.' : 'Usually a payment that sent no email, such as a small UPI payment.'}${moved ? ` ${r0(moved)} also moved between your accounts.` : ''}</p>
        ${late ? '<button class="btn" data-a="close">Leave it</button>' : ''}<button class="btn ${late ? 'line' : ''}" data-a="hbalfix">Use my bank’s figure</button>${gap < 0 ? '<button class="btn line" data-a="hbaladd">I know what it was</button>' : ''}${late ? '' : '<button class="link" data-a="close" style="text-align:center">Leave it for now</button>'}`;
    $('#sheet').innerHTML = `<div class="sheet"><div class="row between"><h2>${Math.abs(gap) < 2 ? 'All good' : 'A small difference'}</h2><button class="icon" data-a="close" aria-label="Close">${ICONS.close}</button></div><div class="card"><div class="row between"><span>Your bank</span><b>${rs(amt)}</b></div><div class="row between"><span>The app expected</span><b>${want < 0 ? '−' : ''}${rs(Math.abs(want))}</b></div></div>${body}</div>`;
  }
  function balFix() {
    const g = C.gap; put({ id: newId(), d: today(), amt: Math.abs(g), cat: g > 0 ? 'before' : 'less', shop: 'Balance correction', acc: '', note: '', bill: '', c: today(), src: 'hand', seen: 'hand', girl: '', detail: '', items: [], need: '', del: false });
    closeAll(); K.draw(); toast(`Done. Left to spend ${g > 0 ? 'went up' : 'came down'} by ${r0(Math.abs(g))}.`);
  }
  const openDay = () => { if (!L.code) return; if (location.hash) history.replaceState(null, '', location.pathname + location.search); T = 'home'; K.V().month = now(); K.draw(); R = true; daySheet(); sync().then(() => { if (R && $('#sheet').open && $('#sheet [data-a=hlooked]')) daySheet(); }); };
  if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', ev => { if (ev.data === 'day') openDay(); if (ev.data === 'girls') toGirls(); });
  const toGirls = () => { if (location.hash) history.replaceState(null, '', location.pathname + location.search); acts.htab('girls'); };
  addEventListener('toggle', ev => { if (ev.target.classList && ev.target.classList.contains('how')) { L.lines = ev.target.open; keep(); } }, true);
  addEventListener('hashchange', () => { if (location.hash === '#day') openDay(); if (location.hash === '#girls') toGirls(); });
  setTimeout(() => { $('#sheet').addEventListener('close', () => { setTimeout(() => { if (!$('#sheet').open) R = false; }, 0); }); if (location.hash === '#day') openDay(); if (location.hash === '#girls') toGirls(); }, 0);

  /* ---------- bills ---------- */
  function openBill(id, idea) {
    const b = id && L.bills[id], r = b && (billRate(b, now()) || ratesIn(b.rates)[0]);
    B = b ? { id, name: b.name, cat: b.cat, amt: r.amt, every: r.every, ahead: b.ahead || '', need: b.need || '', from: ratesIn(b.rates)[0].from } : { id: '', name: idea ? idea[0] : '', cat: idea ? idea[1] : 'house', amt: '', every: idea ? +idea[2] : 1 };
    drawBill(); openSheet();
    if (!b) $(idea ? '#bamt' : '#bname').focus();
  }
  const grabBill = () => { B.name = $('#bname').value; B.cat = $('#bcat').value; B.amt = $('#bamt').value; if ($('#bmonths')) B.every = Math.min(60, Math.max(1, Math.round(+$('#bmonths').value) || 1)); };
  function drawBill() {
    const opts = (l, k) => `<optgroup label="${l}">${cats(k).map(c => `<option value="${c}" ${c === B.cat ? 'selected' : ''}>${cname(c)}</option>`).join('')}</optgroup>`, old = B.id && ratesIn(L.bills[B.id].rates)[0].from < now();
    $('#sheet').innerHTML = `<form class="sheet" id="bform" novalidate><div class="row between"><h2>${B.id ? 'Edit bill' : 'Add a bill'}</h2><button type="button" class="icon" data-a="close" aria-label="Close">${ICONS.close}</button></div>
      <label>Name<input type="text" id="bname" maxlength="40" autocomplete="off" value="${esc(B.name)}"></label>
      <label>Amount in rupees<input type="number" id="bamt" class="hamt" inputmode="decimal" min="1" step="any" value="${esc(B.amt)}" placeholder="0"></label>
      <label class="check"><input type="checkbox" id="bahead" ${B.ahead ? 'checked' : ''}><span>Already paid ahead</span></label>
      ${B.ahead ? `<label>How many months it covers${B.id ? '' : ', from this one'}<input type="number" id="bmonths" inputmode="numeric" min="1" max="60" value="${B.every}"></label>` : `<div><p style="font-weight:600;font-size:15px;margin-bottom:6px">How often</p><div class="seg">${[[1, 'Monthly'], [3, '3 months'], [6, '6 months'], [12, 'Yearly']].map(([v, l]) => `<button type="button" data-a="hevery" data-v="${v}" aria-pressed="${B.every === v}">${l}</button>`).join('')}</div></div>`}
      <label>Counts as<select id="bcat">${opts('Spent', 'spent')}${opts('Saved and invested', 'saved')}${opts('Coming in', 'income')}</select></label>
      ${kindOf(B.cat) === 'spent' && B.ahead !== 'girls' ? needPick(billNeed(B), 'hbneed') : ''}
      <p class="soft" id="bsays">${billSays()}</p><p id="berr" role="alert" hidden></p><button class="btn">${B.id ? 'Save changes' : 'Add it'}</button>
      ${B.id ? `${old ? '<button type="button" class="btn line" data-a="hstop">Stop it from this month</button>' : ''}<button type="button" class="link" data-a="hbdel" style="text-align:center">${old ? 'Delete it from every month' : 'Delete this bill'}</button>` : ''}</form>`;
  }
  const billSays = () => `${+B.amt > 0 ? `Counts as ${rs(Math.round(B.amt / B.every))} a month. ` : ''}${B.id && ratesIn(L.bills[B.id].rates)[0].from < now() ? `Changes count from ${mName(now())} on. Earlier months stay as they were.` : ''}`;
  function submitBill() {
    grabBill();
    const bad = t => { const p = $('#berr'); p.textContent = t; p.hidden = false; }, amt = Math.round(+B.amt * 100) / 100, name = B.name.trim();
    if (!name) return bad('Give it a name.');
    if (!(amt > 0 && amt <= 5e7)) return bad('Type the amount.');
    const was = B.id && L.bills[B.id], old = was ? ratesIn(was.rates) : [], rate = was && billRate(was, now());
    const from = B.from || now(), rates = B.ahead ? ratesText([{ from, amt, every: B.every }]) : rate && rate.amt === amt && rate.every === B.every ? was.rates : ratesText(old.filter(r => r.from < now()).concat({ from: now(), amt, every: B.every }));
    putBill({ id: B.id || newId(), name, cat: B.cat, rates, to: B.ahead ? mAdd(from, B.every - 1) : was && !was.ahead ? was.to : '', ahead: B.ahead || '', need: B.need || '', del: false });
    closeAll(); K.draw(); toast(B.id ? 'Changes saved.' : `${name} added.`);
  }

  /* ---------- settings ---------- */
  const settings = () => !L.code ? '' : `<div class="card" id="hset"><h3>Your side</h3><p>${unsent() ? `${plural(unsent(), 'change')} waiting to sync. ${why}` : 'Everything is synced.'}${L.mail && L.mail.last ? ` Bank emails last read ${dayName(L.mail.last.slice(0, 10)).replace(/^(Today|Yesterday)/, x => x.toLowerCase())} at ${L.mail.last.slice(11)}.` : ''}</p><button class="btn line" data-a="hsync">Sync now</button>
    <label class="check"><input type="checkbox" id="hshare" ${K.S().share ? 'checked' : ''}><span>Show the girls the family total</span></label><p class="soft">${K.S().share ? 'They see one number a month for what all of us spent, home and bills included.' : 'Off. They don’t see what the home costs.'}</p><label class="check"><input type="checkbox" id="hours" ${K.S().ours ? 'checked' : ''}><span>Show the girls “Our future”</span></label><p class="soft">${K.S().ours ? 'They see how far ahead the home is already saved for, where each ₹100 of your salary goes, what you’ve built up and how much of it is growth. The sheet also holds the amounts you save.' : 'Off. They see nothing about your savings or extras.'}</p><button class="btn line" data-a="ourslook">See what they see</button></div>`;
  const acts = {
    htab: v => { closeAll(); $('#toast').hidden = true; T = v; K.V().month = v === 'girls' ? today().slice(0, 7) : now(); K.V().span = 'month'; K.draw(); scrollTo(0, 0); },
    ins: v => INS && INS.act(v),
    hsortby: v => { E = Object.assign(E, { up: E.by === v ? !E.up : !['d', 'amt'].includes(v), by: v }); $('#htable').innerHTML = tableBody(); },
    hwho: v => { F = v; K.draw(); }, hcat: catSheet, hlog: () => openLog(), hedit: openLog, hbill: id => openBill(id), hidea: v => openBill('', v.split('|')),
    hday: v => { grab(); D.d = v; redraw(); }, hkind: v => { grab(); D.kind = v; D.cat = ''; D.bill = ''; D.detail = ''; D.need = ''; D.whole = true; redraw(); }, hacc: v => { grab(); D.acc = D.acc === v ? '' : v; redraw(); },
    hpick: v => { const [k, x] = v.split(':'); grab(); if (D[k] !== x) { D.detail = ''; D.need = ''; } D[k] = x; D.chose = D.whole = true; $('#hpicks').innerHTML = picks(); },
    hkindof: v => { grab(); D.detail = D.detail === v ? '' : v; D.need = ''; D.whole = true; $('#hpicks').innerHTML = picks(); },
    hneed: v => { grab(); D.need = v; D.items.forEach(i => { i.w = ''; }); $('#hpicks').innerHTML = picks(); if ($('#hitems')) $('#hitems').outerHTML = itemList(); }, hitemneed: v => { D.items[D.n].w = v; itemSheet(); },
    hask: () => { P = null; askSheet(); }, hcall: call, hlater: () => { P.skip.push(P.key); askSheet(); }, hbneed: v => { grabBill(); B.need = v; drawBill(); },
    hitem: v => { grab(); D.n = +v; itemSheet(); }, hitemcat: v => { const i = D.items[D.n]; i.c = v; i.s = ''; i.w = ''; itemSheet(); }, hitemkind: v => { D.items[D.n].s = v; D.items[D.n].w = ''; itemSheet(); }, hitemok: () => itemDone(),
    hfine: fine, hown: ownSheet, howned: ownedSheet, hownkind: v => { grabOwned(); O.kind = v; drawOwned(); }, howngone: () => submitOwned(true), hssclater: () => { L.sscLater = K.addDays(today(), 2); keep(); K.draw(); toast('I’ll ask again in two days.'); },
    hbal: balSheet, hbalfix: balFix, hbaladd: () => { const a = -C.gap; openLog(); D.amt = a; redraw(); },
    hlook: () => { R = true; daySheet(); }, hlooked: looked, hdayadd: () => openLog(), hdayedit: id => openLog(id),
    hsame: () => { if (D.same.bill) return store(Object.assign(D.ready, { bill: D.same.bill, cat: L.bills[D.same.bill].cat })); closeAll(); toast('Not added twice.'); }, hnew: () => store(D.ready),
    hdel: id => { const e = Object.assign({}, L.spends[id], { del: true }); put(e); closeAll(); K.draw(); if (R) daySheet(); toast('Entry deleted.', id); },
    hsort: () => { Q.id = ''; sortSheet(); }, hsorttab: v => { Q.tab = v; sortSheet(); }, hsorted: sorted, hskip: () => { closeAll(); toast('They’ll wait on Home.'); },
    hapart: () => { grab(); D.girl = 'no'; const e = Object.assign({}, L.spends[D.id], { girl: 'no' }); put(e); redraw(); K.draw(); toast('Counted as its own payment.'); },
    hevery: v => { grabBill(); B.every = +v; drawBill(); },
    hstop: () => { putBill(Object.assign({}, L.bills[B.id], { to: mAdd(now(), -1) })); closeAll(); K.draw(); toast('Stopped. Earlier months stay as they were.'); },
    hbdel: () => { putBill(Object.assign({}, L.bills[B.id], { del: true })); closeAll(); K.draw(); toast('Bill deleted.'); },
    hsync: async (v, el) => { el.disabled = true; el.textContent = 'Syncing…'; const ok = await sync(); if ($('#hset')) $('#hset').outerHTML = settings(); toast(ok ? 'Synced.' : why); }
  };
  document.addEventListener('submit', async ev => {
    const id = ev.target.id;
    if (id === 'hform') submit(); else if (id === 'hbalform') balCompare(); else if (id === 'hownform') submitOwned(); else if (id === 'bform') submitBill();
    else if (id === 'hjoin') {
      const b = ev.target.querySelector('button'), code = $('#hcode').value.trim().toUpperCase(); b.disabled = true; $('#hjoinErr').textContent = 'Checking…';
      if (!await sync(code) && $('#hjoinErr')) { b.disabled = false; $('#hjoinErr').textContent = why; }
    }
  });
  document.addEventListener('keydown', ev => { if (ev.key === 'Enter' && ev.target.matches && ev.target.matches('tr[data-a=hedit]')) openLog(ev.target.dataset.v); });
  document.addEventListener('input', ev => {
    if (ev.target.id === 'hfind') { E.find = ev.target.value; $('#htable').innerHTML = tableBody(); }
    if (ev.target.id === 'bamt') { B.amt = ev.target.value; $('#bsays').textContent = billSays(); }
    if (ev.target.id === 'hshop' && !D.id && !D.chose) { // what you chose for this place last time
      const s = ev.target.value.trim().toLowerCase(), e = s && spends().filter(x => (x.shop || '').toLowerCase() === s).sort((a, b) => b.v - a.v)[0], b = e && billOf(e);
      if (e) { grab(); D.kind = b ? 'bill' : tabOf(e.cat); D.cat = b ? '' : e.cat; D.bill = b ? b.id : ''; $('#hpicks').innerHTML = picks(); document.querySelectorAll('[data-a=hkind]').forEach(x => x.setAttribute('aria-pressed', x.dataset.v === D.kind)); }
    }
  });
  document.addEventListener('change', ev => {
    if (ev.target.id === 'hday') { grab(); redraw(); }
    if (ev.target.id === 'bcat') { grabBill(); B.need = ''; drawBill(); }
    if (ev.target.id === 'bahead') { grabBill(); B.ahead = ev.target.checked ? 'yes' : ''; B.every = B.ahead ? 12 : 1; drawBill(); }
    if (ev.target.id === 'hall') Q.all = ev.target.checked;
    if (ev.target.id === 'hours') { K.S().ours = ev.target.checked; K.S().outOurs = true; K.save(); K.sync(); $('#hset').outerHTML = settings(); }
    if (ev.target.id === 'hshare') { K.S().share = ev.target.checked; K.S().outShare = true; K.save(); K.sync(); $('#hset').outerHTML = settings(); }
  });
  // An app left open keeps running its old version. When he comes back to it, it reloads itself if the site has a newer one.
  const version = async () => { const r = await fetch('home.js', { method: 'HEAD', cache: 'no-cache' }); return r.ok && (r.headers.get('etag') || r.headers.get('last-modified')) || ''; };
  let mine = ''; version().then(v => { mine = v; }).catch(() => {});
  const renew = () => version().then(v => { if (!v) return; if (!mine) mine = v; else if (v !== mine && !document.querySelector('dialog[open]') && !unsent()) location.reload(); }).catch(() => {});
  document.addEventListener('visibilitychange', () => { if (!document.hidden) { sync(); renew(); } });
  addEventListener('online', () => sync());
  sync();

  return {
    acts, settings, tab: () => T,
    screen: () => L.code ? { home: homeScreen, insights: insightsScreen, entries: entriesScreen, bills: billsScreen }[T]() : waitCard(),
    nav: () => { const n = sum(K.S().kids.map(k => Object.keys(K.waiting(k.id)).length)); document.documentElement.classList.add('mac'); document.documentElement.dataset.tab = T; arrange(); return `<nav class="five" aria-label="Main">${[['home', 'Home', X.house], ['insights', 'Insights', X.funds], ['entries', 'Entries', ICONS.money], ['bills', 'Bills', X.tax], ['girls', 'The girls' + (n ? ` (${n})` : ''), ICONS.pets]].map(([k, l, i], n) => `<button data-a="htab" data-v="${k}" title="${l} (press ${n + 1})" ${T === k ? 'aria-current="page"' : ''}>${i}${l}</button>`).join('')}</nav>`; },
    undo: id => { const e = L.spends[id]; if (!e) return false; put(Object.assign({}, e, { del: !e.del })); K.draw(); $('#toast').hidden = true; return true; },
    // What the girls' sheet may hold of his: one number a month while sharing is on, and nothing once it is off.
    family: () => { const S = K.S(); if (!L.code || !L.last || (!S.share && !S.outShare)) return undefined; if (!S.share) return false; const out = {}; for (let m = first; m <= now(); m = mAdd(m, 1)) out[m] = Math.round(totals([m]).mine); return out; },
    ours, month: now, unsent, forget: () => { document.documentElement.classList.remove('mac'); L = blank(); synced = false; told = ''; asking = ''; T = 'home'; try { localStorage.removeItem(KEY); } catch (e) {} }
  };
})(window.KIT);
