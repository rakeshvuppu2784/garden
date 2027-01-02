// Rules shared by the phone app and the family sheet. Keep both copies the same.
// Dates are always 'YYYY-MM-DD' text, so no time zone can shift them.

var CATS = {
  lunch:     { name: 'School lunch', need: true },
  metro:     { name: 'Metro Pass Recharge', need: true },
  ride:      { name: 'Rapido, auto', need: true },
  toiletries:{ name: 'Toiletries', need: true },
  stationery:{ name: 'Stationery', need: true },
  health:    { name: 'Medicines', need: true },
  books:     { name: 'JEE Books', need: true },
  otherneed: { name: 'Other essential', need: true },
  recharge:  { name: 'Jio 5G Recharge', need: true },
  cab:       { name: 'Zero Cabs', need: true },
  fees:      { name: 'School Fees', need: true },
  allen:     { name: 'Allen Fees', need: true },
  food:      { name: 'Food out', need: false },
  shopping:  { name: 'Shopping', need: false },
  cosmetics: { name: 'Cosmetics', need: false },
  dresses:   { name: 'Dresses', need: false },
  fun:       { name: 'Fun', need: false },
  gifts:     { name: 'Gifts', need: false },
  otherwant: { name: 'Other extra', need: false },
  none:      { name: 'Nothing spent', need: true }
};

// Nothing can be logged or parked before this day.
var START = '2027-01-01';

// How many days a want is parked before deciding, by price.
var TIERS = [
  { upTo: 200, days: 1, name: 'Up to ₹200' },
  { upTo: 500, days: 2, name: '₹201 to ₹500' },
  { upTo: 1000, days: 4, name: '₹501 to ₹1,000' },
  { upTo: Infinity, days: 7, name: 'Above ₹1,000' }
];
function waitDays(amt) {
  return TIERS.filter(function (t) { return amt <= t.upTo; })[0].days;
}

// Costs that add themselves on the 1st of each month. A yearly one is spread over 12 months.
var REGULAR = ['allen', 'fees', 'recharge', 'cab'];
function perMonth(r) {
  return r.yearly ? Math.round(r.amt / 12) : r.amt;
}

function addDays(iso, n) {
  var p = iso.split('-');
  return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + n)).toISOString().slice(0, 10);
}

function indiaDay(ms) {
  return new Date((ms || 0) + 198e5).toISOString().slice(0, 10);
}

// A day counts when she logs it that day or the next day.
// Once that window has closed the day is hers for good: deleting an old entry later never undoes it.
// Every 7 days in a row earns a rain day (2 at most), which waters one missed day.
function streakOf(entries, today) {
  var done = {}, first = null;
  entries.forEach(function (e) {
    if (e.by !== 'self' || e.d > today || e.c > addDays(e.d, 1)) return;
    if (e.del && indiaDay(e.v) <= addDays(e.d, 1)) return;
    done[e.d] = true;
    if (!first || e.d < first) first = e.d;
  });
  var s = { cur: 0, best: 0, rain: 0, rained: {}, done: done, today: !!done[today], yesterdayOpen: false };
  if (!first) return s;
  for (var d = first; d <= today; d = addDays(d, 1)) {
    if (done[d]) {
      s.cur++;
      if (s.cur > s.best) s.best = s.cur;
      if (s.cur % 7 === 0 && s.rain < 2) s.rain++;
    } else if (d === today) {
      // still time
    } else if (d === addDays(today, -1)) {
      s.yesterdayOpen = s.cur > 0;
    } else if (s.rain > 0 && s.cur > 0) {
      s.rain--;
      s.rained[d] = true;
    } else {
      s.cur = 0;
    }
  }
  return s;
}

// Essentials a girl logs wait for Dad's OK, except these, up to the limit. Money itself is never blocked.
var AUTO_OK = { metro: { per: 7, max: 2500 }, ride: { per: 10, max: 500 }, lunch: { per: 7, max: 3599 } }; // per: 7 is a month, 10 is a day
// For one girl's entries: the ids still waiting.
function waitingOf(entries) {
  var used = {}, wait = {};
  entries.filter(function (e) { return !e.del && e.by === 'self' && e.cat !== 'none' && CATS[e.cat] && CATS[e.cat].need && e.ok !== 'yes'; })
    .sort(function (a, b) { return a.d + a.c + a.id < b.d + b.c + b.id ? -1 : 1; })
    .forEach(function (e) {
      var rule = AUTO_OK[e.cat], key = rule && e.cat + e.d.slice(0, rule.per), sum = (used[key] || 0) + e.amt;
      if (rule && sum <= rule.max) used[key] = sum; else wait[e.id] = true;
    });
  return wait;
}

// Totals by month and category. Essentials still waiting for Dad are left out.
function totalsOf(entries) {
  var months = {}, wait = waitingOf(entries);
  entries.forEach(function (e) {
    if (e.del || !CATS[e.cat] || e.cat === 'none' || wait[e.id]) return;
    var m = e.d.slice(0, 7);
    if (!months[m]) months[m] = {};
    months[m][e.cat] = (months[m][e.cat] || 0) + e.amt;
  });
  return months;
}

// Pocket money and savings for one girl, month by month. Wants come out of pocket money. What is left when a
// month ends moves to savings. Spending past it, or a want marked "use my savings", comes out of savings.
// Badges that move real money. Shares are of that month's pocket money. They settle on the 2nd, once the last
// day of the month can no longer be logged. Bonuses go to savings; deductions come off the new month's pocket money.
// Only spending past pocket money and savings ever costs anything. Missed days and what she buys never do.
var REWARDS = { full: 0.1, most: 0.05, mostDays: 25, goal: 0.05, goalSize: 0.5, owedMax: 0.25 };
function daysIn(m) {
  return +addDays(addDays(m + '-28', 7).slice(0, 7) + '-01', -1).slice(8);
}
function recordOf(st, m, today) {
  var r = { len: daysIn(m), on: 0, missed: 0 };
  for (var i = 1; i <= r.len; i++) {
    var d = m + (i < 10 ? '-0' : '-') + i;
    if (st.done[d] || st.rained[d]) r.on++; else if (d < addDays(today, -1)) r.missed++;
  }
  return r;
}
// What one month earned or cost. "practice" is the first month, when nothing is taken off.
function rewardsOf(entries, st, m, base, past, practice, today) {
  var r = recordOf(st, m, today), list = [], add = function (k, amt) { if (amt) list.push({ k: k, amt: Math.round(amt) }); };
  if (r.on === r.len) add('full', base * REWARDS.full); else if (r.on >= REWARDS.mostDays) add('most', base * REWARDS.most);
  if (entries.some(function (e) { return !e.del && e.pot && e.d.slice(0, 7) === m && CATS[e.cat] && !CATS[e.cat].need && e.amt >= base * REWARDS.goalSize; })) add('goal', base * REWARDS.goal);
  if (!practice && past) add('owed', -Math.min(past, base * REWARDS.owedMax));
  return list;
}

// Birthday money: lands in savings by itself some days before her birthday, every year.
var GIFT = { amt: 2500, days: 10 };
function giftsOf(bday, upTo) {
  var out = [];
  if (/^\d\d-\d\d$/.test(bday || '')) for (var y = +START.slice(0, 4); y <= +upTo.slice(0, 4) + 1; y++) {
    var d = addDays(y + '-' + bday, -GIFT.days);
    if (d >= START && d <= upTo) out.push({ d: d, day: y + '-' + bday, amt: GIFT.amt });
  }
  return out;
}

// The exam jackpot: one prize, the bigger one she reaches. Dad enters the marks, and it lands in her savings that day.
var SSC = { ask: '2027-04-24', of: 600, prizes: [[550, 5000], [500, 2000]] };
function sscOf(r, upTo) {
  var won = r && r.on && r.on <= upTo ? SSC.prizes.filter(function (p) { return r.m > p[0]; })[0] : null;
  return won ? [{ d: r.on, amt: won[1], k: 'ssc' + won[1], m: r.m }] : [];
}
function awardsOf(p, upTo) { return giftsOf(p.bday, upTo).concat(sscOf(p.ssc, upTo)).sort(function (a, b) { return a.d < b.d ? -1 : 1; }); }

function walletOf(entries, pocket, allowance, from, today, st, gifts) {
  var now = today.slice(0, 7), w = { pot: 0, months: {}, now: null };
  for (var m = from; m <= now; m = addDays(m + '-28', 7).slice(0, 7)) {
    var got = pocket && pocket[m] !== undefined ? pocket[m] : allowance, asked = 0, used = 0, gross = got, prev = w.months[addDays(m + '-01', -1).slice(0, 7)], badges = [], bonus = 0;
    if (st && prev && today >= m + '-02') badges = rewardsOf(entries, st, addDays(m + '-01', -1).slice(0, 7), prev.gross, prev.past, addDays(m + '-01', -1).slice(0, 7) === from, today);
    badges.forEach(function (b) { if (b.amt > 0) bonus += b.amt; else got += b.amt; });
    var gift = (gifts || []).reduce(function (a, g) { return a + (g.d.slice(0, 7) === m && g.d <= today ? g.amt : 0); }, 0);
    w.pot += bonus + gift;
    entries.forEach(function (e) {
      if (e.del || e.d.slice(0, 7) !== m || !CATS[e.cat] || CATS[e.cat].need) return;
      if (e.pot) asked += e.amt; else used += e.amt;
    });
    var before = w.pot, take = Math.min(w.pot, asked);
    w.pot -= take; used += asked - take;
    var more = Math.min(w.pot, Math.max(0, used - got));
    w.pot -= more;
    var x = { got: got, gross: gross, bonus: bonus, gift: gift, badges: badges, spent: used - more, left: Math.max(0, got - used), past: Math.max(0, used - got - more), out: take + more, saved: 0, before: before };
    if (m < now) { x.saved = x.left; w.pot += x.left; }
    x.pot = w.pot;
    w.months[m] = x;
    if (m === now) w.now = x;
  }
  return w;
}
