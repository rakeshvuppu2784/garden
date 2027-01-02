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
  before: { name: 'Already in the bank', kind: 'carry' },
  owed: { name: 'Card dues from before', kind: 'owed' },
  less: { name: 'Balance correction', kind: 'less' },
  check: { name: 'Bank balance checked', kind: 'note' },
  meal:      { name: 'Meal card allowance', kind: 'meal' }
};

// The second level: what kind of thing it was, inside each category.
var DETAILS = {
  groceries: ['Milk and dairy', 'Fruit and vegetables', 'Staples', 'Snacks and sweets', 'Drinks', 'Bakery and eggs', 'Meat and fish', 'Home supplies', 'Other groceries'],
  eatout:    ['Food delivery', 'Restaurant', 'Cafe', 'Office food', 'Street food'],
  house:     ['Rent', 'Repairs and services', 'House help', 'Furniture', 'Home improvement', 'Society charges'],
  utility:   ['Electricity', 'Phone', 'Internet', 'Gas', 'Water'],
  transport: ['Fuel', 'Tolls and parking', 'Cabs and autos', 'Metro, bus, train', 'Car service'],
  buy:       ['Gadgets', '3D printing', 'Kitchen', 'Home and decor', 'Tools', 'Skin and body care', 'Nails and make-up', 'Clothes', 'Books', 'Exam books', 'Crafts and stationery', 'Gym and sports', 'Other shopping'],
  medical:   ['Medicines', 'Supplements', 'Doctor', 'Tests', 'Dental', 'Gym'],
  subs:      ['Video', 'AI tools', 'Learning', 'Music', 'Apps and storage'],
  outing:    ['Movies', 'Travel', 'Hotels', 'Events'],
  kin:       ['Gifts', 'Money to family', 'Donations', 'Celebrations'],
  insure:    ['Life', 'Health', 'Car'],
  tax:       ['Income tax', 'Bank charges', 'Fees'],
  misc:      ['Cash', 'To a person', 'Other']
};
// Essential ('need') or extra ('want') on his side. '' means it could be either, so he is asked. His own answer always comes first.
var NEEDS = {
  groceries: ['need', { 'Snacks and sweets': 'want', 'Drinks': 'want' }], eatout: ['want', { 'Office food': 'need' }],
  house: ['need', { 'Furniture': '', 'Home improvement': '' }], utility: ['need', {}], transport: ['need', {}],
  buy: ['', { 'Exam books': 'need', 'Skin and body care': 'need', 'Gadgets': 'want', '3D printing': 'want', 'Home and decor': 'want', 'Nails and make-up': 'want', 'Gym and sports': 'want', 'Books': 'want' }],
  medical: ['need', { 'Supplements': '' }], subs: ['', { 'Video': 'want', 'Music': 'want', 'Learning': 'need' }], outing: ['want', {}],
  kin: ['', { 'Gifts': 'want', 'Celebrations': 'want', 'Money to family': 'need' }], insure: ['need', {}], tax: ['need', {}]
};
function needOf(cat, detail, name) {
  var n = NEEDS[cat]; if (!n) return '';
  if (detail && n[1][detail] !== undefined) return n[1][detail];
  if (cat === 'subs' && /netflix|youtube|hotstar|prime|spotify|music|jiocinema|sonyliv|zee5/i.test(name || '')) return 'want';
  return n[0];
}
function billNeed(b) { return b.need || needOf(b.cat, '', b.name); }
// A payment with a receipt is shared out between what was bought; delivery and fees go along in proportion.
function shareOut(e) {
  var items = (e.items || []).filter(function (i) { return i.a > 0; }), all = items.reduce(function (s, i) { return s + i.a; }, 0);
  if (!all || e.bill) return [{ cat: e.cat, sub: e.detail || '', amt: e.amt, need: e.need || needOf(e.cat, e.detail, e.shop) }];
  if (!e.whole && all < e.amt * 0.6) items = items.concat({ c: e.cat, s: e.detail || '', a: e.amt - all }), all = e.amt; // only some of it was itemised
  return items.map(function (i) { return { cat: i.c || e.cat, sub: i.s || '', amt: e.amt * i.a / all, need: i.w || e.need || needOf(i.c || e.cat, i.s, i.n || e.shop), name: i.n || '' }; });
}

// A bill's amounts, as written in the sheet: '2027-01=2000/1, 2027-05=2200/1'.
// Each is the month it starts, the amount, and how many months one payment covers.
function ratesIn(text) {
  return String(text || '').split(',').map(function (t) { return /^\s*(\d{4}-\d{2})=([\d.]+)\/([1-9]\d?)\s*$/.exec(t); }).filter(Boolean)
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
// - something paid ahead (b.ahead) counts in each month it covers, but is not owed again: 'girls' means it is part of a fee that
//   already counts on the girls' side, so it only lowers what is still to be paid
// - card bills, transfers and top-ups are kept aside, because the spending was already counted when it happened
// - the girls' entries come from their own app, and a bank email about the same payment is not added to them
function monthOf(m, spends, bills, girls, hers, paydays) {
  var out = { cats: {}, saved: {}, moved: 0, income: 0, mine: 0, girls: 0, total: 0, kept: 0, back: 0, meal: 0, onMeal: 0, ahead: 0, girlsAhead: 0, before: 0, owed: 0, got: 0, need: 0, want: 0, ask: 0, split: {}, subs: {}, bills: [] }, paid = {}, byId = {}, off = cancelledIn(spends);
  spends = spends.filter(function (e) { return !off[e.id]; });
  hers = hers || girlsPaid(spends, girls); paydays = paydays || paydaysIn(spends);
  var put = function (cat, amt, sub, need) {
    var k = HOMECATS[cat] ? HOMECATS[cat].kind : 'spent', c = HOMECATS[cat] ? cat : 'misc';
    if (k === 'note') return;
    if (k === 'in') { out.got += amt; return; }
    if (k === 'carry') { out.before += amt; return; } // what the account already held on payday, and card purchases made before it
    if (k === 'less') { out.before -= amt; return; }
    if (k === 'owed') { out.owed += amt; return; }
    if (k === 'meal') { out.meal += amt; return; }
    if (k === 'moved') out.moved += amt;
    else if (k === 'refund') { out.back += amt; out.mine -= amt; }
    else if (k === 'income') out.income += amt;
    else if (k === 'saved') { out.saved[c] = (out.saved[c] || 0) + amt; out.kept += amt; }
    else {
      out.cats[c] = (out.cats[c] || 0) + amt; out.mine += amt;
      need = need === 'need' || need === 'want' ? need : 'ask'; out[need] += amt;
      out.split[c] = out.split[c] || { need: 0, want: 0, ask: 0 }; out.split[c][need] += amt;
      out.subs[c] = out.subs[c] || {}; sub = sub || 'Not detailed yet'; out.subs[c][sub] = (out.subs[c][sub] || 0) + amt;
    }
  };
  bills.forEach(function (b) { byId[b.id] = b; });
  spends.forEach(function (e) {
    if (e.del) return;
    if (e.acc === 'Meal card' && (HOMECATS[e.cat] || HOMECATS.misc).kind === 'spent' && (hers[e.id] ? hers[e.id].d.slice(0, 7) : payMonth(e.d, paydays)) === m) out.onMeal += e.amt;
    if (hers[e.id]) return;
    var b = e.bill && byId[e.bill], at = b ? billMonth(b, e.d, paydays) : payMonth(e.d, paydays);
    if (at !== m) return;
    if (b && billRate(b, m)) paid[e.bill] = (paid[e.bill] || 0) + e.amt;
    else shareOut(e).forEach(function (x) { put(x.cat, x.amt, x.sub, x.need); });
  });
  bills.forEach(function (b) {
    var r = billRate(b, m); if (!r || (HOMECATS[b.cat] && HOMECATS[b.cat].kind === 'income' && out.income)) return; // the real salary wins
    var amt = r.every === 1 && paid[b.id] ? paid[b.id] : Math.round(r.amt / r.every);
    if (b.ahead === 'girls') out.girlsAhead += amt;
    else { put(b.cat, amt, b.name, billNeed(b)); if (b.ahead) out.ahead += amt; }
    out.bills.push({ id: b.id, ahead: b.ahead || '', amt: amt, paid: paid[b.id] || 0, rate: r });
  });
  girls.forEach(function (e) { if (!e.del && e.cat !== 'none' && e.d.slice(0, 7) === m) out.girls += e.amt; });
  // money back lowers the extras first, so the three parts always add up to what he spent
  var less = out.back; ['want', 'ask', 'need'].forEach(function (k) { var x = Math.min(less, out[k]); out[k] -= x; less -= x; });
  out.total = out.mine + out.girls;
  return out;
}

// What one entry did to the bank account, UPI Lite included. Paying by credit card, meal card or cash does not touch it;
// the card bill or the cash withdrawal does. A cancelled purchase and its refund are both real, so both count here.
function cashOf(e) {
  var k = (HOMECATS[e.cat] || HOMECATS.misc).kind, away = /credit|meal|^cash/i.test(e.acc || '');
  if (e.del || ['note', 'meal', 'owed'].includes(k) || e.cat === 'own') return 0;
  if (['income', 'in', 'carry'].includes(k)) return e.amt;
  if (k === 'refund') return away ? 0 : e.amt;
  if (k === 'less' || e.cat === 'cardbill' || (e.cat === 'logged' && !away)) return -e.amt;
  if (e.cat === 'topup') return /lite/i.test(e.shop || '') ? 0 : -e.amt;
  return away ? 0 : -e.amt;
}
// What the bank account should hold, from everything known since the first payday.
// A girl's entry counts when no bank email about it has come in.
function bankNow(spends, girls) {
  var off = cancelledIn(spends), hers = girlsPaid(spends.filter(function (e) { return !off[e.id]; }), girls), seen = {}, t = 0;
  Object.keys(hers).forEach(function (id) { seen[hers[id].id] = true; });
  spends.forEach(function (e) { t += cashOf(e); });
  girls.forEach(function (g) { if (!g.del && g.by !== 'auto' && g.cat !== 'none' && !seen[g.id]) t -= g.amt; });
  return Math.round(t * 100) / 100;
}
// The month whose opening balance has not been checked yet: its salary is in, and no balance was typed since. '' when all is well.
function checkDue(spends, today) {
  var p = paydaysIn(spends), m = payMonth(today, p), from = paydayOf(prevMonth(m), p), on = spends.filter(function (e) { return !e.del && e.d >= from; });
  return on.some(function (e) { return e.cat === 'salary'; }) && !on.some(function (e) { return e.cat === 'check'; }) ? m : '';
}
function prevMonth(m) { var y = +m.slice(0, 4), n = +m.slice(5); return n === 1 ? y - 1 + '-12' : y + '-' + (n < 11 ? '0' : '') + (n - 1); }
// Payments from the last two weeks that only he can explain: no category yet, or one that could be an essential or an extra.
function askNow(spends, today) {
  var off = cancelledIn(spends), from = new Date(Date.parse(today) - 14 * 864e5).toISOString().slice(0, 10);
  return spends.filter(function (e) { return !e.del && !off[e.id] && !e.bill && e.d >= from && (HOMECATS[e.cat] || HOMECATS.misc).kind === 'spent'; }).map(function (e) {
    return { id: e.id, d: e.d, amt: e.amt, shop: e.shop, why: e.cat === 'unsorted' ? 'sort' : shareOut(e).some(function (x) { return !x.need; }) ? 'need' : isBig(e) ? 'big' : '' };
  }).filter(function (x) { return x.why; });
}

// One extra above this amount gets a straight question, once. Everything below it is his to enjoy without comment.
var BIG = 10000;
function isBig(e) {
  return !e.del && !e.bill && !e.fine && (HOMECATS[e.cat] || HOMECATS.misc).kind === 'spent' && shareOut(e).reduce(function (a, x) { return a + (x.need === 'want' ? x.amt : 0); }, 0) > BIG;
}
// What he owns outside the bank account, as dated values. The newest one for each name counts; 0 means it is gone.
var OWNS = ['Mutual funds', 'Indian shares', 'US shares', 'EPF and PPF', 'Deposits', 'Gold', 'Bitcoin', 'Car', 'Other', 'Loan'];
function ownedOn(list, d) {
  var out = {};
  list.filter(function (x) { return !x.del && x.d <= d; }).sort(function (a, b) { return a.d < b.d ? -1 : a.d > b.d ? 1 : a.v - b.v; }).forEach(function (x) { out[x.name.toLowerCase()] = x; });
  return Object.keys(out).map(function (k) { return out[k]; }).filter(function (x) { return x.amt > 0; });
}
function ownedSum(list, d) { return ownedOn(list, d).reduce(function (a, x) { return a + (x.kind === 'Loan' ? -x.amt : x.amt); }, 0); }
