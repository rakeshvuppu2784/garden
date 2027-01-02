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
  salary:    { name: 'Salary', kind: 'income' }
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

// One month, all told. Every rupee lands in exactly one place:
// - a bill counts once: a monthly one at what was really paid, or its usual amount until then; a longer one as its monthly share
// - a payment for a bill is never added on top of the bill
// - card bills, transfers and top-ups are kept aside, because the spending was already counted when it happened
// - the girls' entries come from their own app
function monthOf(m, spends, bills, girls) {
  var out = { cats: {}, saved: {}, moved: 0, income: 0, mine: 0, girls: 0, total: 0, kept: 0, bills: [] }, paid = {}, byId = {};
  var put = function (cat, amt) {
    var k = HOMECATS[cat] ? HOMECATS[cat].kind : 'spent', c = HOMECATS[cat] ? cat : 'misc';
    if (k === 'moved') out.moved += amt;
    else if (k === 'income') out.income += amt;
    else if (k === 'saved') { out.saved[c] = (out.saved[c] || 0) + amt; out.kept += amt; }
    else { out.cats[c] = (out.cats[c] || 0) + amt; out.mine += amt; }
  };
  bills.forEach(function (b) { byId[b.id] = b; });
  spends.forEach(function (e) {
    if (e.del || e.d.slice(0, 7) !== m) return;
    if (e.bill && byId[e.bill] && billRate(byId[e.bill], m)) paid[e.bill] = (paid[e.bill] || 0) + e.amt;
    else put(e.cat, e.amt);
  });
  bills.forEach(function (b) {
    var r = billRate(b, m); if (!r) return;
    var amt = r.every === 1 && paid[b.id] ? paid[b.id] : Math.round(r.amt / r.every);
    put(b.cat, amt);
    out.bills.push({ id: b.id, amt: amt, paid: paid[b.id] || 0, rate: r });
  });
  girls.forEach(function (e) { if (!e.del && e.cat !== 'none' && e.d.slice(0, 7) === m) out.girls += e.amt; });
  out.total = out.mine + out.girls;
  return out;
}
