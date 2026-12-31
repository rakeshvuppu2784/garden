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
  otherneed: { name: 'Other need', need: true },
  recharge:  { name: 'Phone Recharge', need: true },
  cab:       { name: 'Zero Cabs', need: true },
  fees:      { name: 'School Fees', need: true },
  allen:     { name: 'Allen Fees', need: true, yearly: true },
  food:      { name: 'Food out', need: false },
  shopping:  { name: 'Shopping', need: false },
  cosmetics: { name: 'Cosmetics', need: false },
  dresses:   { name: 'Dresses', need: false },
  fun:       { name: 'Fun', need: false },
  gifts:     { name: 'Gifts', need: false },
  otherwant: { name: 'Other want', need: false },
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
var REGULAR = ['fees', 'recharge', 'cab'];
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

// Totals by month and category.
function totalsOf(entries) {
  var months = {};
  entries.forEach(function (e) {
    if (e.del || !CATS[e.cat] || e.cat === 'none') return;
    var m = e.d.slice(0, 7);
    if (!months[m]) months[m] = {};
    months[m][e.cat] = (months[m][e.cat] || 0) + e.amt;
  });
  return months;
}
