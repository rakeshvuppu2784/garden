// Rules for Dad's side, shared by the phone app and his private sheet. Keep both copies the same.
var HOMECATS = {
  groceries: { name: 'Groceries', kind: 'spent' },
  eatout:    { name: 'Eating out', kind: 'spent' },
  house:     { name: 'Rent and house', kind: 'spent' },
  utility:   { name: 'Utilities and phone', kind: 'spent' },
  transport: { name: 'Fuel and transport', kind: 'spent' },
  buy:       { name: 'Shopping', kind: 'spent' },
  medical:   { name: 'Health', kind: 'spent' },
  subs:      { name: 'Subscriptions', kind: 'spent' },
  outing:    { name: 'Outings and trips', kind: 'spent' },
  kin:       { name: 'Family and gifts', kind: 'spent' },
  insure:    { name: 'Insurance', kind: 'spent' },
  tax:       { name: 'Tax and fees', kind: 'spent' },
  misc:      { name: 'Other', kind: 'spent' },
  funds:     { name: 'Mutual funds', kind: 'saved' },
  shares:    { name: 'Shares', kind: 'saved' },
  deposit:   { name: 'Deposits and PPF', kind: 'saved' },
  keep:      { name: 'Other savings', kind: 'saved' },
  cardbill:  { name: 'Credit card bill', kind: 'moved' },
  own:       { name: 'Between my accounts', kind: 'moved' },
  topup:     { name: 'Cash or wallet top-up', kind: 'moved' },
  logged:    { name: 'Already in the girls’ app', kind: 'moved' },
  salary:    { name: 'Salary', kind: 'income' },
  unsorted:  { name: 'To sort', kind: 'spent' },
  refund:    { name: 'Refund or paid back', kind: 'refund' },
  got:       { name: 'Money received', kind: 'in' },
  meal:      { name: 'Meal card allowance', kind: 'meal' }
};

// A bill's amounts, as written in the sheet: '2027-01=2000/1, 2027-05=2200/1'.
// Each is the month it starts, the amount, and how many months one payment covers.
function ratesIn(text) {
  return String(text || '').split(',').map(function (t) { return /^\s*(\d{4}-\d{2})=([\d.]+)\/(1|3|6|12)\s*$/.exec(t); }).filter(Boolean)
    .map(function (r) { return { from: r[1], amt: +r[2], every: +r[3] }; }).sort(function (a, b) { return a.from < b.from ? -1 : 1; });
}
function ratesText(rates) {
  return rates.map(function (r) { return r.from + '=' + r.amt + '/' + r.every; }).join(', ');
}
function billRate(b, m) {
  if (b.del || (b.to && m > b.to)) return null;
  return ratesIn(b.rates).filter(function (r) { return r.from <= m; }).pop() || null;
}

// Dad's side opens on the payday that paid for January 2027.
var HOME_START = '2026-12-31';

// His month runs from payday to payday. Payday is the day the salary arrives; until then, the last Monday to Friday of the month.
function paydaysIn(spends) {
  var out = {};
  spends.forEach(function (e) {
    var m = e.d.slice(0, 7);
    if (!e.del && e.cat === 'salary' && +e.d.slice(8) >= 20 && (!out[m] || e.d < out[m])) out[m] = e.d;
  });
  return out;
}
function paydayOf(m, paydays) {
  if (paydays && paydays[m]) return paydays[m];
  var d = new Date(Date.UTC(+m.slice(0, 4), +m.slice(5), 0));
  while (d.getUTCDay() % 6 === 0) d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}
function nextMonth(m) {
  var y = +m.slice(0, 4), n = +m.slice(5);
  return n === 12 ? y + 1 + '-01' : y + '-' + (n < 9 ? '0' : '') + (n + 1);
}
// The month a day belongs to on his side. The girls' side keeps plain calendar months.
function payMonth(d, paydays) {
  var m = d.slice(0, 7);
  return d >= paydayOf(m, paydays) ? nextMonth(m) : m;
}

// Rent for February is often paid on salary day in January, so a monthly bill paid from the 26th on counts for the next month.
function billMonth(b, d, paydays) {
  var m = d.slice(0, 7), next = nextMonth(m), r = billRate(b, next);
  if (r && r.every === 1) return +d.slice(8) >= 26 ? next : m;
  return +d.slice(8) >= 26 && billRate(b, m) ? m : payMonth(d, paydays);
}

// A full refund cancels what it was for: same amount, same shop, bought up to 60 days before. Neither then counts anywhere,
// in the month it was bought or the month the refund came. Returns id -> the other one's id.
function cancelledIn(spends) {
  var out = {}, word = function (s) { return String(s || '').toLowerCase().replace(/^from /, '').split(/[^a-z0-9]+/).filter(Boolean)[0] || ''; };
  spends.filter(function (e) { return !e.del && e.cat === 'refund'; }).sort(function (a, b) { return a.d < b.d ? -1 : 1; }).forEach(function (r) {
    var w = word(r.shop), hit = w && spends.filter(function (e) {
      var gap = (Date.parse(r.d) - Date.parse(e.d)) / 864e5;
      return !e.del && !out[e.id] && !e.bill && e.amt === r.amt && (HOMECATS[e.cat] || HOMECATS.misc).kind === 'spent' && word(e.shop) === w && gap >= 0 && gap <= 60;
    }).sort(function (a, b) { return a.d < b.d ? 1 : -1; })[0];
    if (hit) { out[hit.id] = r.id; out[r.id] = hit.id; }
  });
  return out;
}

// Payments seen in email that are the same as something a girl logged: same amount, within 2 days, one for one, nearest first.
// Her entry is the one that counts. Returns payment id -> her entry.
function girlsPaid(spends, girls) {
  var byAmt = {}, pairs = [], used = {}, out = {};
  girls.forEach(function (g) {
    if (g.del || g.by === 'auto' || g.cat === 'none') return;
    [g.amt].concat(g.back ? [g.amt + g.back] : []).forEach(function (a) { var k = a.toFixed(2); (byAmt[k] = byAmt[k] || []).push(g); });
  });
  spends.forEach(function (e) {
    if (e.del || e.src !== 'mail' || e.bill || e.girl === 'no' || (HOMECATS[e.cat] || HOMECATS.misc).kind !== 'spent') return;
    (byAmt[e.amt.toFixed(2)] || []).forEach(function (g) {
      var gap = Math.abs(Date.parse(e.d) - Date.parse(g.d)) / 864e5;
      if (gap <= 2) pairs.push([gap, e.id, g]);
    });
  });
  pairs.sort(function (a, b) { return a[0] - b[0] || (a[1] + a[2].id < b[1] + b[2].id ? -1 : 1); }).forEach(function (p) {
    if (out[p[1]] || used[p[2].id]) return;
    out[p[1]] = p[2]; used[p[2].id] = true;
  });
  return out;
}

// One month, all told. Every rupee lands in exactly one place:
// - a bill counts once: a monthly one at what was really paid, or its usual amount until then; a longer one as its monthly share
// - a payment for a bill is never added on top of the bill
// - card bills, transfers and top-ups are kept aside, because the spending was already counted when it happened
// - the girls' entries come from their own app, and a bank email about the same payment is not added to them
function monthOf(m, spends, bills, girls, hers, paydays) {
  var out = { cats: {}, saved: {}, moved: 0, income: 0, mine: 0, girls: 0, total: 0, kept: 0, back: 0, meal: 0, onMeal: 0, bills: [] }, paid = {}, byId = {}, off = cancelledIn(spends);
  spends = spends.filter(function (e) { return !off[e.id]; });
  hers = hers || girlsPaid(spends, girls); paydays = paydays || paydaysIn(spends);
  var put = function (cat, amt) {
    var k = HOMECATS[cat] ? HOMECATS[cat].kind : 'spent', c = HOMECATS[cat] ? cat : 'misc';
    if (k === 'in') return;
    if (k === 'meal') { out.meal += amt; return; }
    if (k === 'moved') out.moved += amt;
    else if (k === 'refund') { out.back += amt; out.mine -= amt; }
    else if (k === 'income') out.income += amt;
    else if (k === 'saved') { out.saved[c] = (out.saved[c] || 0) + amt; out.kept += amt; }
    else { out.cats[c] = (out.cats[c] || 0) + amt; out.mine += amt; }
  };
  bills.forEach(function (b) { byId[b.id] = b; });
  spends.forEach(function (e) {
    if (e.del) return;
    if (e.acc === 'Meal card' && (HOMECATS[e.cat] || HOMECATS.misc).kind === 'spent' && (hers[e.id] ? hers[e.id].d.slice(0, 7) : payMonth(e.d, paydays)) === m) out.onMeal += e.amt;
    if (hers[e.id]) return;
    var b = e.bill && byId[e.bill], at = b ? billMonth(b, e.d, paydays) : payMonth(e.d, paydays);
    if (at !== m) return;
    if (b && billRate(b, m)) paid[e.bill] = (paid[e.bill] || 0) + e.amt;
    else put(e.cat, e.amt);
  });
  bills.forEach(function (b) {
    var r = billRate(b, m); if (!r || (HOMECATS[b.cat] && HOMECATS[b.cat].kind === 'income' && out.income)) return; // the real salary wins
    var amt = r.every === 1 && paid[b.id] ? paid[b.id] : Math.round(r.amt / r.every);
    put(b.cat, amt);
    out.bills.push({ id: b.id, amt: amt, paid: paid[b.id] || 0, rate: r });
  });
  girls.forEach(function (e) { if (!e.del && e.cat !== 'none' && e.d.slice(0, 7) === m) out.girls += e.amt; });
  out.total = out.mine + out.girls;
  return out;
}
