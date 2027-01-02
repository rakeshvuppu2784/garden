// Dad's insights: pace, savings, essentials and extras, and where every rupee went. Reads what home.js already holds and stores nothing.
window.INSIGHTS = H => {
  const { K, ICONS, X, FILL } = H, { esc, rs, sum, mName, mAdd, addDays, shortDay, dayName, plural, today } = K, r0 = n => rs(Math.round(n));
  const pct = (a, b) => b > 0 ? Math.round(a / b * 100) + '%' : '0%', $ = s => document.querySelector(s);
  // The girls' categories, filed beside his so that one family total can be read.
  const MAP = { lunch: 'learn', stationery: 'learn', books: 'learn', fees: 'learn', allen: 'learn', metro: 'transport', ride: 'transport', cab: 'transport', toiletries: 'buy', shopping: 'buy', cosmetics: 'buy', dresses: 'buy', health: 'medical', recharge: 'utility', food: 'eatout', fun: 'outing', gifts: 'kin', otherneed: 'misc', otherwant: 'misc' };
  const cname = c => c === 'learn' ? 'Education' : H.cname(c), icon = c => c === 'learn' ? ICONS.books : X[c] || X.misc;
  const people = () => [{ id: 'me', name: 'You' }].concat(K.S().kids.map(k => ({ id: k.id, name: k.name })));
  const nameOf = id => (people().find(p => p.id === id) || { name: '' }).name;

  /* ---------- every rupee as one list ---------- */
  function atoms(ms) {
    const out = [], hm = H.hers(), pd = H.paydays(), t = H.totals(ms);
    H.standing().forEach(e => {
      const b = H.billOf(e);
      if (hm[e.id] || (b && billRate(b, H.monthFor(e))) || H.kindOf(e.cat) !== 'spent' || !ms.includes(b ? H.monthFor(e) : payMonth(e.d, pd))) return;
      shareOut(e).forEach(x => out.push({ who: 'me', d: e.d, cat: x.cat, kind: x.sub || 'Not detailed yet', shop: e.shop || cname(x.cat), item: x.name || '', amt: x.amt, need: x.need || 'ask', acc: e.acc || '', src: 'buy', id: e.id }));
    });
    t.bills.forEach(x => { const b = H.bill(x.id); if (x.ahead !== 'girls' && H.kindOf(b.cat) === 'spent') out.push({ who: 'me', d: '', cat: b.cat, kind: b.name, shop: b.name, item: '', amt: x.amt, need: billNeed(b) || 'ask', acc: '', src: x.ahead ? 'ahead' : 'bill', id: x.id }); });
    H.girls().filter(e => ms.includes(e.d.slice(0, 7)) && e.amt > 0).forEach(e => out.push({ who: e.p, d: e.d, cat: MAP[e.cat] || 'misc', kind: CATS[e.cat].name, shop: e.by === 'auto' ? CATS[e.cat].name : e.note || CATS[e.cat].name, item: '', amt: e.amt, need: CATS[e.cat].need ? 'need' : 'want', acc: '', src: e.by === 'auto' ? 'auto' : 'buy', id: '' }));
    return out;
  }
  const add = (list, key) => { const o = {}; list.forEach(a => { const k = key(a); (o[k] = o[k] || []).push(a); }); return Object.entries(o).map(([k, l]) => ({ k, list: l, amt: sum(l.map(a => a.amt)) })).sort((a, b) => b.amt - a.amt); };
  const parts = l => { const p = { need: 0, want: 0, ask: 0 }; l.forEach(a => { p[a.need] += a.amt; }); return p; };
  const stack = p => ['need', 'want', 'ask'].filter(k => p[k] > 0).map(k => `<i class="${FILL[k]}" style="flex:${p[k]}"></i>`).join('');

  /* ---------- pace ---------- */
  // What was free to spend on payday, and how it has gone down since. Bills, the girls' money and meal card buys are set aside already.
  function pace(m) {
    const pd = H.paydays(), t = H.totals([m]), from = paydayOf(mAdd(m, -1), pd), end = addDays(paydayOf(m, pd), -1), days = [];
    for (let d = from; d <= end; d = addDays(d, 1)) days.push(d);
    const cash = atoms([m]).filter(a => a.who === 'me' && a.src === 'buy' && a.acc !== 'Meal card'), by = {}; cash.forEach(a => { by[a.d] = (by[a.d] || 0) + a.amt; });
    const back = t.back, left = H.leftOf(t).left, pool = left + sum(cash.map(a => a.amt)) - back, now = today() > end ? end : today();
    let run = pool + back; const line = days.filter(d => d <= now).map(d => { run -= by[d] || 0; return { d, left: run, spent: by[d] || 0 }; });
    const gone = line.length, rest = days.length - gone + 1, even = pool * (1 - gone / days.length), once = {}; cash.forEach(a => { once[a.id] = (once[a.id] || 0) + a.amt; });
    const everyday = sum(Object.values(once).filter(a => a < 3000)) / Math.max(1, gone);
    return { t, days, line, pool, left, gone, rest, even, end, done: today() > end, perDay: Math.max(0, left) / rest, everyday, ends: left - everyday * (rest - 1), big: Object.values(once).some(a => a >= 3000) };
  }
  function paceCard(m) {
    const p = pace(m); if (!p.t.income) return '<div class="card o1"><h2>Pace</h2><p class="soft">Shows up once this month’s salary arrives.</p></div>';
    const gap = p.left - p.even, next = addDays(p.end, 1);
    const say = p.done ? `${mName(m)} finished with ${r0(p.left)} ${p.left < 0 ? 'over, carried into the next month' : 'still yours'}.` : p.left <= 0 ? 'This month’s free money is used. Savings, bills and the girls were set aside first.' : Math.abs(gap) < p.pool * 0.01 ? 'Right on an even pace.' : gap > 0 ? `${r0(gap)} better than an even pace. Lovely.` : `A little faster than an even pace, with ${r0(p.left)} still yours.`;
    return `<div class="card o1"><div class="row between"><h2>${p.done ? 'How it went' : 'Your pace'}</h2><span class="soft">${p.done ? '' : `Day ${p.gone} of ${p.days.length}`}</span></div>
      ${p.done ? '' : `<div><div class="big left">${r0(p.perDay)} a day</div><p class="soft">keeps you within ${r0(p.left)} until payday, ${shortDay(next)}.</p></div>`}<p><b>${say}</b></p>
      <div class="chart" id="ipace" data-m="${m}"></div><div class="legend"><span class="key"><i class="ln"></i>Left to spend</span><span class="key"><i class="ln dash"></i>Even pace</span></div>
      <p class="soft">${p.done ? '' : p.gone < 7 ? `A forecast for the month appears after a week, on ${shortDay(addDays(p.days[0], 6))}.` : `At your usual ${r0(p.everyday)} a day, you’d reach payday with ${p.ends < 0 ? `${r0(-p.ends)} to take from next month` : r0(p.ends)}.${p.big ? ' Single buys of ₹3,000 or more are left out of “usual”.' : ''}`}</p></div>`;
  }

  /* ---------- savings ---------- */
  function savingCard(ms) {
    const t = H.totals(ms), all = H.leftOf(t).all, left = Math.max(0, H.leftOf(t).left), rest = Math.max(0, all - t.kept - left), funds = [];
    if (!t.income) return '';
    const pd = H.paydays(); H.standing().filter(e => H.kindOf(e.cat) === 'saved' && !H.billOf(e) && ms.includes(payMonth(e.d, pd))).forEach(e => funds.push({ k: e.detail || e.shop || cname(e.cat), amt: e.amt }));
    t.bills.forEach(x => { const b = H.bill(x.id); if (H.kindOf(b.cat) === 'saved') funds.push({ k: b.name, amt: x.amt }); });
    const by = {}; funds.forEach(f => { by[f.k] = (by[f.k] || 0) + f.amt; }); const list = Object.entries(by).sort((a, b) => b[1] - a[1]), seg = (c, a) => a > 0 ? `<i class="${c}" style="flex:${a}"></i>` : '', row = (c, l, a) => `<div class="row between"><span class="key"><i class="${c}"></i>${l}</span><span><b>${r0(a)}</b> <span class="soft pc">${pct(a, all)}</span></span></div>`;
    return `<div class="card o2"><h2>Saving</h2><div><div class="big left">${pct(t.kept, t.income)}</div><p class="soft">of your salary is invested${left ? `. If what’s left stays unspent too, you keep ${pct(t.kept + left, all)} of everything you had` : ''}.</p></div>
      <div class="split" aria-hidden="true">${seg('fill-me', t.kept)}${seg('fill-rest', rest)}${seg('fill-left', left)}</div>${row('fill-me', 'Invested', t.kept)}${row('fill-rest', 'Spent or set aside', rest)}${row('fill-left', 'Left to spend', left)}
      ${all > t.income + 1 ? `<p class="soft">Shares are of salary plus the ${r0(all - t.income)} you already had or received.</p>` : ''}
      ${list.length ? `<h3>Where it’s invested</h3>${list.map(([k, a]) => `<div class="bar hbar"><span class="nm">${esc(k)}</span><b>${r0(a)}</b><span class="t"><i class="fill-me" style="width:${Math.max(1, a / list[0][1] * 100)}%"></i></span></div>`).join('')}` : ''}</div>`;
  }

  /* ---------- essentials and extras, person by person ---------- */
  function splitCard(all, ms) {
    const rows = people().map(p => { const l = all.filter(a => a.who === p.id); return { p, l, amt: sum(l.map(a => a.amt)), s: parts(l) }; }), max = Math.max(1, ...rows.map(r => r.amt)), tot = sum(all.map(a => a.amt)), s = parts(all), months = H.months();
    return `<div class="card o3"><h2>Essentials and extras</h2><div><div class="big left">${pct(s.want, tot)}</div><p class="soft">of the family’s spending is extras.${s.ask ? ` Another ${pct(s.ask, tot)} is still to decide.` : ''}</p></div>
      ${rows.map(r => `<div class="side"><div class="row between"><h3>${esc(r.p.name)}</h3><b>${r0(r.amt)}</b></div>${r.amt ? `<div class="split" aria-hidden="true" style="width:${Math.max(4, r.amt / max * 100)}%">${stack(r.s)}</div>` : ''}<p class="soft">${r0(r.s.need)} essentials, ${r0(r.s.want)} extras${r.s.ask ? `, ${r0(r.s.ask)} to decide` : ''}</p></div>`).join('')}
      <div class="legend"><span class="key"><i class="fill-girls"></i>Essentials</span><span class="key"><i class="fill-extra"></i>Extras</span>${s.ask ? '<span class="key"><i class="fill-ask"></i>To decide</span>' : ''}</div>
      ${months.length > 1 ? `<h3>Month by month</h3><div class="chart" id="imonths"></div>` : '<p class="soft">Month by month appears here from February.</p>'}</div>`;
  }

  /* ---------- where it goes ---------- */
  let F = { who: 'all', need: 'all', by: 'cat', day: '', open: {}, more: false };
  const picked = all => all.filter(a => (F.who === 'all' || a.who === F.who) && (F.need === 'all' || a.need === F.need) && (!F.day || a.d === F.day));
  const tags = a => [a.src === 'bill' ? 'Monthly bill' : a.src === 'ahead' ? 'Paid ahead' : a.src === 'auto' ? 'Monthly' : a.d ? shortDay(a.d) : '', a.who !== 'me' ? nameOf(a.who) : '', a.acc].filter(Boolean).join(', ');
  const leaf = (a, name) => { const inner = `<div><b>${esc(name)}</b><small>${esc(tags(a))}</small></div><b>${r0(a.amt)}</b>`; return a.who === 'me' && a.id ? `<button class="leaf" data-a="${a.src === 'buy' ? 'hedit' : 'hbill'}" data-v="${a.id}">${inner}</button>` : `<div class="leaf">${inner}</div>`; };
  function node(key, label, list, amt, max, tot, ic, kids) {
    const on = !!F.open[key];
    return `<div class="node"><button class="bar hbar" data-a="ins" data-v="open:${esc(key)}" aria-expanded="${on}">${ic || ''}<span class="${ic ? '' : 'nm'}">${esc(label)}</span><span><b>${r0(amt)}</b> <span class="soft pc">${pct(amt, tot)}</span></span><span class="t"><span class="split thin" style="width:${Math.max(2, amt / max * 100)}%">${stack(parts(list))}</span></span></button>${on ? `<div class="kids">${kids()}</div>` : ''}</div>`;
  }
  const leaves = list => list.slice().sort((a, b) => b.amt - a.amt).map(a => leaf(a, a.item || a.shop)).join('');
  function tree(list) {
    const tot = sum(list.map(a => a.amt)); if (!list.length) return '<p class="soft">Nothing matches.</p>';
    if (F.by === 'item') { const l = list.slice().sort((a, b) => b.amt - a.amt), n = F.more ? l.length : 12; return l.slice(0, n).map(a => leaf(a, a.item || a.shop)).join('') + (l.length > n ? `<button class="btn line" data-a="ins" data-v="more:1">Show all ${l.length}</button>` : ''); }
    const top = add(list, a => F.by === 'cat' ? a.cat : a.shop), n = F.more || F.by === 'cat' ? top.length : 12;
    return top.slice(0, n).map(g => node(F.by + '/' + g.k, F.by === 'cat' ? cname(g.k) : g.k, g.list, g.amt, top[0].amt, tot, F.by === 'cat' ? icon(g.k) : '', () => {
      if (F.by !== 'cat') return leaves(g.list);
      const ks = add(g.list, a => a.kind);
      return ks.map(k => k.list.length === 1 ? leaf(k.list[0], k.list[0].item || (k.list[0].shop === k.k ? k.k : `${k.k}: ${k.list[0].shop}`)) : node(`cat/${g.k}/${k.k}`, k.k, k.list, k.amt, g.amt, tot, '', () => leaves(k.list))).join('');
    })).join('') + (top.length > n ? `<button class="btn line" data-a="ins" data-v="more:1">Show all ${top.length}</button>` : '');
  }
  function whereCard(all) {
    const list = picked(all), tot = sum(list.map(a => a.amt)), seg = (k, o) => `<div class="seg">${o.map(([v, l]) => `<button data-a="ins" data-v="${k}:${v}" aria-pressed="${F[k] === v}">${esc(l)}</button>`).join('')}</div>`;
    return `<h2>Where it goes</h2><div class="filters">${seg('who', [['all', 'Everyone']].concat(people().map(p => [p.id, p.name])))}${seg('need', [['all', 'All'], ['need', 'Essentials'], ['want', 'Extras']])}</div>
      <div><div class="big left">${r0(tot)}</div><p class="soft">${F.day ? `on ${dayName(F.day).toLowerCase().startsWith('today') ? 'today' : shortDay(F.day)} ` : ''}across ${plural(list.length, 'thing')}${F.day ? '. ' : ''}${F.day ? '<button class="link" data-a="ins" data-v="day:">Show the whole month</button>' : ''}</p></div>
      ${K.V().span === 'year' ? '' : `<div><h3>Day by day</h3><p class="soft">Monthly bills and fees are left out here. Tap a day to see it.</p><div class="chart" id="idays"></div></div>`}
      ${seg('by', [['cat', 'By category'], ['shop', 'By shop'], ['item', 'Biggest first']])}<div class="tree">${tree(list)}</div>`;
  }

  /* ---------- how it was paid, and things worth knowing ---------- */
  function paidCard(ms) {
    const pd = H.paydays(), hm = H.hers(), list = H.standing().filter(e => ms.includes(payMonth(e.d, pd)) && ['spent', 'saved'].includes(H.kindOf(e.cat))), by = {}; list.forEach(e => { const k = e.acc || 'Not noted'; by[k] = (by[k] || 0) + e.amt; });
    const rows = Object.entries(by).sort((a, b) => b[1] - a[1]), every = H.standing(), card = sum(every.filter(e => e.cat === 'owed' || (e.acc === 'Credit card' && H.kindOf(e.cat) === 'spent')).map(e => e.amt)) - sum(every.filter(e => e.cat === 'cardbill' || (e.cat === 'refund' && e.acc === 'Credit card')).map(e => e.amt));
    if (!rows.length) return '';
    return `<div class="card o5"><h2>How it was paid</h2><p class="soft">Payments that have left so far, investments included.</p>${rows.map(([k, a]) => `<div class="bar hbar"><span class="nm">${esc(k)}</span><b>${r0(a)}</b><span class="t"><i class="fill-me" style="width:${Math.max(1, a / rows[0][1] * 100)}%"></i></span></div>`).join('')}${card > 0 ? `<div class="row between"><span>On your credit card, still to pay</span><b>${r0(card)}</b></div>` : ''}</div>`;
  }
  function notes(all, ms) {
    const out = [], buys = all.filter(a => a.src === 'buy'), mine = {}; buys.filter(a => a.who === 'me').forEach(a => { const o = mine[a.id] = mine[a.id] || { amt: 0, n: a.shop }; o.amt += a.amt; });
    const big = Object.values(mine).sort((a, b) => b.amt - a.amt)[0]; if (big) out.push(`Your biggest single buy was <b>${esc(big.n)}</b>, ${r0(big.amt)}.`);
    const want = add(buys.filter(a => a.need === 'want'), a => a.cat)[0]; if (want) { const by = people().map(p => [p.name, sum(want.list.filter(a => a.who === p.id).map(a => a.amt))]).filter(x => x[1]); out.push(`The family’s biggest extra is <b>${cname(want.k).toLowerCase()}</b>, ${r0(want.amt)}${by.length > 1 ? `: ${by.map(([n, a]) => `${esc(n)} ${r0(a)}`).join(', ')}` : by[0][0] === 'You' ? ', all yours' : `, all ${esc(by[0][0])}’s`}.`); }
    const subs = all.filter(a => a.cat === 'subs' && a.src === 'bill'); if (subs.length && ms.length === 1) { const s = sum(subs.map(a => a.amt)); out.push(`Subscriptions cost ${r0(s)} a month, which is <b>${r0(s * 12)} a year</b>.`); }
    const vague = [...new Set(buys.filter(a => a.who === 'me' && a.kind === 'Not detailed yet').map(a => a.id))]; if (vague.length) out.push(`${plural(vague.length, 'payment')} of yours ${vague.length === 1 ? 'has' : 'have'} no kind yet. <button class="link" data-a="hlook">Add it in Your day</button>`);
    const prev = mAdd(ms[0], -1); if (ms.length === 1 && prev >= H.months()[0]) { // the same number of days into last month
      const pd = H.paydays(), a0 = paydayOf(mAdd(ms[0], -1), pd), b0 = paydayOf(mAdd(prev, -1), pd), upTo = ms[0] === H.now() ? addDays(b0, Math.round((Date.parse(today()) - Date.parse(a0)) / 864e5)) : '9999', was = {}, is = {};
      atoms([prev]).filter(a => a.src === 'buy' && a.d <= upTo).forEach(a => { was[a.cat] = (was[a.cat] || 0) + a.amt; }); buys.forEach(a => { is[a.cat] = (is[a.cat] || 0) + a.amt; });
      const ch = [...new Set(Object.keys(was).concat(Object.keys(is)))].map(c => [c, (is[c] || 0) - (was[c] || 0)]).sort((x, y) => Math.abs(y[1]) - Math.abs(x[1]))[0];
      if (ch && Math.abs(ch[1]) >= 500) out.push(`<b>${cname(ch[0])}</b> is ${r0(Math.abs(ch[1]))} ${ch[1] > 0 ? 'higher' : 'lower'} than at this point in ${mName(prev)}.`);
    }
    return out.length ? `<div class="card o6"><h2>Worth knowing</h2>${out.map(x => `<p>${x}</p>`).join('')}</div>` : '';
  }

  /* ---------- charts, drawn to the width they have ---------- */
  const nice = m => { const p = Math.pow(10, Math.floor(Math.log10(m || 1))); return [1, 1.5, 2, 3, 4, 5, 6, 8, 10].map(x => x * p).find(x => x >= m) || m; };
  const short = n => n >= 1e5 ? '₹' + +(n / 1e5).toFixed(1) + 'L' : n >= 1000 ? '₹' + +(n / 1000).toFixed(1) + 'k' : '₹' + Math.round(n);
  const frame = (w, h, max, L, R, T, B, steps) => { const y = v => T + (h - T - B) * (1 - v / max); return { y, grid: steps.map(s => `<line x1="${L}" x2="${w - R}" y1="${y(s)}" y2="${y(s)}" class="grid"/><text x="${L - 8}" y="${y(s) + 4}" text-anchor="end">${short(s)}</text>`).join('') }; };
  const svg = (w, h, label, body) => `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">${body}</svg><div class="tip" hidden></div>`;
  const tip = (box, x, html) => { const t = box.querySelector('.tip'); t.hidden = false; t.innerHTML = html; t.style.left = Math.min(Math.max(0, x - t.offsetWidth / 2), box.clientWidth - t.offsetWidth) + 'px'; };
  function paint() {
    const ready = s => { const e = $(s); return e && e.clientWidth > 120 ? e : null; }, p = ready('#ipace'), dd = ready('#idays'), mm = ready('#imonths');
    if (p) {
      const q = pace(p.dataset.m), w = p.clientWidth, h = w > 600 ? 260 : 190, L = 46, R = 10, T = 12, B = 26, low = Math.min(0, ...q.line.map(d => d.left)), max = nice(Math.max(q.pool, 1)), fr = frame(w, h, max, L, R, T, B, [0, max / 2, max]), x = i => L + (w - L - R) * i / q.days.length, y = v => Math.min(h - B + 8, fr.y(Math.max(low, v)));
      let path = `M${x(0)} ${y(q.pool + (q.t.back || 0))}`; q.line.forEach((d, i) => { path += `V${y(d.left)}H${x(i + 1)}`; });
      const last = q.line[q.line.length - 1], marks = [0, Math.floor(q.days.length / 2), q.days.length - 1].map((i, n) => `<text x="${n === 2 ? w - R : x(i)}" y="${h - 6}" text-anchor="${['start', 'middle', 'end'][n]}">${shortDay(q.days[i]).replace(/^(\d+ \w{3})\w*/, '$1')}</text>`).join('');
      p.innerHTML = svg(w, h, `Left to spend, day by day. ${r0(last.left)} now, against ${r0(q.even)} at an even pace.`, `${fr.grid}<line x1="${x(0)}" y1="${y(q.pool)}" x2="${x(q.days.length)}" y2="${y(0)}" class="even"/><path d="${path}" class="left"/><circle cx="${x(q.line.length)}" cy="${y(last.left)}" r="5" class="dot"/>${marks}<line class="cross" y1="${T}" y2="${h - B}" x1="-9" x2="-9"/>`);
      const move = ev => { const i = Math.max(0, Math.min(q.days.length - 1, Math.floor((ev.clientX - p.getBoundingClientRect().left - L) / (w - L - R) * q.days.length))), d = q.line[i], c = p.querySelector('.cross'); c.setAttribute('x1', x(i + 1)); c.setAttribute('x2', x(i + 1)); tip(p, x(i + 1), `<b>${shortDay(q.days[i])}</b>${d ? `${r0(d.left)} left<br>${d.spent ? r0(d.spent) + ' spent' : 'Nothing spent'}` : ''}<br><span class="soft">${r0(Math.max(0, q.pool * (1 - (i + 1) / q.days.length)))} at an even pace</span>`); };
      p.onpointermove = p.onpointerdown = move; p.onpointerleave = () => { p.querySelector('.tip').hidden = true; p.querySelector('.cross').setAttribute('x1', -9); p.querySelector('.cross').setAttribute('x2', -9); };
    }
    if (dd) {
      const m = K.V().month, pd = H.paydays(), girlsOnly = F.who !== 'all' && F.who !== 'me', from = girlsOnly ? m + '-01' : paydayOf(mAdd(m, -1), pd), end = girlsOnly ? addDays(mAdd(m, 1) + '-01', -1) : addDays(paydayOf(m, pd), -1), days = []; for (let d = from; d <= end; d = addDays(d, 1)) days.push(d);
      const was = F.day; F.day = ''; const list = picked(atoms([m])).filter(a => a.src === 'buy'); F.day = was; const by = {}; list.forEach(a => { const k = a.d < from ? from : a.d > end ? end : a.d; (by[k] = by[k] || []).push(a); });
      const tot = d => sum((by[d] || []).map(a => a.amt)), w = dd.clientWidth, h = w > 600 ? 200 : 150, L = 46, R = 4, T = 10, B = 24, max = nice(Math.max(100, ...days.map(tot))), fr = frame(w, h, max, L, R, T, B, [0, max / 2, max]), bw = (w - L - R) / days.length, col = { need: '#D08A1E', want: '#D9548A', ask: '#A9A7C9' };
      const bars = days.map((d, i) => { const s = parts(by[d] || []); let v = 0; return ['need', 'want', 'ask'].filter(k => s[k] > 0).map(k => { const y1 = fr.y(v), y2 = fr.y(v += s[k]); return `<rect x="${L + i * bw + 1}" width="${Math.max(2, bw - 2)}" y="${y2}" height="${Math.max(1.5, y1 - y2 - 1)}" rx="2" fill="${col[k]}" ${F.day && F.day !== d ? 'opacity=".35"' : ''}/>`; }).join('') + `<rect x="${L + i * bw}" width="${bw}" y="${T}" height="${h - T - B}" fill="transparent" data-a="ins" data-v="day:${by[d] ? d : ''}" data-i="${i}"/>`; }).join('');
      dd.innerHTML = svg(w, h, `Spending on each day, ${shortDay(from)} to ${shortDay(end)}. Highest ${r0(Math.max(...days.map(tot)))}.`, fr.grid + bars + [0, Math.floor(days.length / 2), days.length - 1].map((i, n) => `<text x="${n === 2 ? w - R : L + i * bw}" y="${h - 5}" text-anchor="${['start', 'middle', 'end'][n]}">${shortDay(days[i]).replace(/^(\d+ \w{3})\w*/, '$1')}</text>`).join(''));
      dd.onpointermove = ev => { const i = ev.target.dataset && ev.target.dataset.i; if (i === undefined) return; const s = parts(by[days[i]] || []); tip(dd, L + (+i + .5) * bw, `<b>${shortDay(days[i])}</b>${tot(days[i]) ? `${r0(tot(days[i]))}<br><span class="soft">${['need', 'want', 'ask'].filter(k => s[k]).map(k => `${r0(s[k])} ${{ need: 'essentials', want: 'extras', ask: 'to decide' }[k]}`).join('<br>')}</span>` : 'Nothing spent'}`); };
      dd.onpointerleave = () => { dd.querySelector('.tip').hidden = true; };
    }
    if (mm) {
      const ms = H.months().slice(-12), data = ms.map(m => parts(atoms([m]))), tots = data.map(s => s.need + s.want + s.ask), w = mm.clientWidth, h = 170, L = 46, R = 4, T = 10, B = 24, max = nice(Math.max(...tots)), fr = frame(w, h, max, L, R, T, B, [0, max / 2, max]), bw = Math.min(56, (w - L - R) / ms.length), col = { need: '#D08A1E', want: '#D9548A', ask: '#A9A7C9' };
      mm.innerHTML = svg(w, h, ms.map((m, i) => `${mName(m)}: ${r0(data[i].need)} essentials, ${r0(data[i].want)} extras`).join('. '), fr.grid + data.map((s, i) => { let v = 0; return ['need', 'want', 'ask'].filter(k => s[k] > 0).map(k => { const y1 = fr.y(v), y2 = fr.y(v += s[k]); return `<rect x="${L + i * bw + 3}" width="${bw - 6}" y="${y2}" height="${Math.max(1.5, y1 - y2 - 2)}" rx="3" fill="${col[k]}"/>`; }).join('') + `<rect x="${L + i * bw}" width="${bw}" y="${T}" height="${h - T - B}" fill="transparent" data-i="${i}"/><text x="${L + (i + .5) * bw}" y="${h - 5}" text-anchor="middle">${mName(ms[i]).slice(0, 3)}</text>`; }).join(''));
      mm.onpointermove = mm.onpointerdown = ev => { const i = ev.target.dataset && ev.target.dataset.i; if (i === undefined) return; const s = data[i]; tip(mm, L + (+i + .5) * bw, `<b>${mName(ms[i])}</b>${r0(tots[i])}<br><span class="soft">${r0(s.need)} essentials<br>${r0(s.want)} extras</span>`); }; mm.onpointerleave = () => { mm.querySelector('.tip').hidden = true; };
    }
  }
  let wide = 0; new ResizeObserver(() => { const w = $('#app').clientWidth; if (w !== wide) { wide = w; paint(); } }).observe($('#app'));

  function screen(ms) {
    const V = K.V(), all = atoms(ms), when = V.span === 'year' ? V.month.slice(0, 4) : mName(V.month);
    requestAnimationFrame(paint);
    return `<section class="wrap ins">${H.head('Insights')}<div class="top">${H.monthBar()}</div>${all.length ? `<div class="cols"><div class="colA">${V.span === 'year' ? '' : paceCard(V.month)}<div class="card o4" id="iwhere">${whereCard(all)}</div></div><div class="colB">${savingCard(ms)}${splitCard(all, ms)}${paidCard(ms)}${notes(all, ms)}</div></div>` : `<div class="card"><p class="soft">Nothing in ${when} yet.</p></div>`}</section>`;
  }
  const redo = () => { const b = $('#iwhere'); if (b) { b.innerHTML = whereCard(atoms(H.span())); paint(); } };
  return {
    screen, atoms, pace,
    act: v => { const i = v.indexOf(':'), k = v.slice(0, i), x = v.slice(i + 1); if (k === 'open') F.open[x] = !F.open[x]; else if (k === 'more') F.more = true; else if (k === 'day') F.day = F.day === x ? '' : x; else { F[k] = x; F.more = false; if (k === 'who') F.day = ''; } redo(); }
  };
};
