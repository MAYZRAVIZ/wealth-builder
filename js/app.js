/* Wealth Builder - runs entirely on this device. No network, no accounts, no analytics.
   Educational only. Not financial advice. */
(function () {
  'use strict';

  var KEY = 'wealthBuilder.v1';
  var TZ = 'Asia/Manila';
  var TYPES = [
    ['mp2', 'MP2 Pag-IBIG', '#047857'], ['timedeposit', 'Time deposit', '#0369a1'], ['digitalbank', 'Digital bank savings', '#0891b2'],
    ['uitf', 'UITF', '#7c3aed'], ['mutual', 'Mutual fund', '#a855f7'], ['pse', 'PH stocks (PSE)', '#dc2626'],
    ['index', 'Index fund', '#ea580c'], ['bonds', 'Bonds / RTBs', '#65a30d'], ['gold', 'Gold', '#ca8a04'],
    ['crypto', 'Crypto', '#db2777'], ['business', 'Business', '#0f766e'], ['realestate', 'Real estate', '#92400e'], ['other', 'Other', '#64748b']
  ];
  var DEFAULT_HABITS = [
    ['h1', 'Paid myself first (saved before spending)'], ['h2', 'Tracked my spending today'], ['h3', 'Skipped an impulse purchase'],
    ['h4', 'Learned something about money (10 minutes)'], ['h5', 'Reviewed my goals'], ['h6', 'Avoided new high-interest debt']
  ];
  /* Vetted principles. kind: quote = commonly attributed wording; idea = paraphrased idea; general = no named source. */
  var PRINCIPLES = [
    { kind: 'quote', t: 'Do not save what is left after spending, but spend what is left after saving.', who: 'Warren Buffett (commonly attributed)', n: 'This is the idea behind Pay Yourself First: set the saving aside on payday.' },
    { kind: 'quote', t: 'Rule No. 1: Never lose money. Rule No. 2: Never forget Rule No. 1.', who: 'Warren Buffett (widely quoted)', n: 'Protect your capital. Avoid risks you cannot afford to lose.' },
    { kind: 'quote', t: 'Be fearful when others are greedy, and greedy when others are fearful.', who: 'Warren Buffett (widely quoted)', n: 'Avoid following the crowd into hype or panic.' },
    { kind: 'quote', t: 'Our favorite holding period is forever.', who: 'Warren Buffett (shareholder letter)', n: 'Patience and long holding periods let compounding work.' },
    { kind: 'quote', t: 'The first rule of compounding: never interrupt it unnecessarily.', who: 'Charlie Munger (widely quoted)', n: 'Avoid cashing out growing investments for small reasons.' },
    { kind: 'quote', t: 'Price is what you pay. Value is what you get.', who: 'Warren Buffett (commonly attributed)', n: 'A low price is not always a bargain. Know what you are buying.' },
    { kind: 'quote', t: 'In investing, you get what you do not pay for.', who: 'John Bogle (commonly attributed)', n: 'Fees and costs reduce your returns every year. Compare them.' },
    { kind: 'idea', t: 'Invest in yourself first. Skills, health and good habits can pay off for decades.', who: 'An idea Warren Buffett often discusses', n: 'Your ability to earn is your biggest asset when you start.' },
    { kind: 'idea', t: 'For most people, low-cost index funds are a sensible core. Check fees and what the fund really holds.', who: 'An idea Warren Buffett and John Bogle have both promoted', n: 'In the Philippines, read the fund fact sheet and fees before you buy.' },
    { kind: 'idea', t: 'Leave a margin of safety: buy with room for error, not at the edge of what you can afford.', who: 'An idea from Benjamin Graham', n: 'Assume some things will go wrong.' },
    { kind: 'idea', t: 'Stay inside your circle of competence: invest in what you understand.', who: 'An idea Warren Buffett often discusses', n: 'If you cannot explain it simply, wait.' },
    { kind: 'general', t: 'Pay yourself first. Automate your saving on payday so it happens before spending.', who: 'General principle', n: 'Use the Plan tab to split your savings and tick each transfer.' },
    { kind: 'general', t: 'Build an emergency fund before you take investment risks.', who: 'General principle', n: 'Many planners suggest 3 to 6 months of essential expenses. The goal here defaults to 6.' },
    { kind: 'general', t: 'Diversify. Do not put all your money in one place.', who: 'General principle', n: 'Spread across different asset types so one bad result does not wipe you out.' },
    { kind: 'general', t: 'High-interest debt, such as credit card balances, usually costs more than most investments can reliably earn. Clear it first.', who: 'General principle', n: 'Pay more than the minimum when you can.' },
    { kind: 'general', t: 'Time in the market usually matters more than timing the market.', who: 'General principle', n: 'Regular contributions beat trying to guess the best day.' },
    { kind: 'general', t: 'Rule of 72: divide 72 by the yearly return in percent to estimate the years it takes to double your money.', who: 'General rule of thumb', n: 'At 8% a year, about 9 years. It is an estimate, not a promise.' },
    { kind: 'general', t: 'Live below your means. The gap between what you earn and what you spend is what builds wealth.', who: 'General principle', n: 'Small, steady gaps add up.' },
    { kind: 'general', t: 'Know what you own and why you own it.', who: 'General principle', n: 'Write down the reason for each holding.' },
    { kind: 'general', t: 'Review on a schedule, not on every headline. Check your plan monthly.', who: 'General principle', n: 'Calm, repeated habits beat reactions.' }
  ];

  /* ---------- helpers ---------- */
  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function uid() { return 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function r2(n) { return Math.round((Number(n) || 0) * 100) / 100; }
  var pesoFmt = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 2, maximumFractionDigits: 2 });
  function peso(n) { n = r2(n); if (n === 0) n = 0; return pesoFmt.format(n); }
  function shortPeso(n) {
    var a = Math.abs(n), s = n < 0 ? '-' : '', v;
    if (a >= 1e9) { v = (a / 1e9).toFixed(1).replace(/\.0$/, '') + 'B'; }
    else if (a >= 1e6) { v = (a / 1e6).toFixed(1).replace(/\.0$/, '') + 'M'; }
    else if (a >= 1e3) { v = (a / 1e3).toFixed(1).replace(/\.0$/, '') + 'K'; }
    else v = String(Math.round(a));
    return s + '\u20B1' + v;
  }
  function parseMoney(s, allowNeg) {
    s = String(s == null ? '' : s).replace(/PHP/ig, '').replace(/[\u20B1\s,%]/g, '');
    if (!/^-?\d*\.?\d*$/.test(s) || s === '' || s === '-' || s === '.' || s === '-.') return null;
    var n = parseFloat(s);
    if (!isFinite(n)) return null;
    if (n < 0 && !allowNeg) return null;
    return r2(n);
  }
  function numIn(v) { var n = parseFloat(v); return isFinite(n) ? r2(n) : 0; }
  function str(x, n) { return String(x == null ? '' : x).slice(0, n); }
  function arr(a) { return Array.isArray(a) ? a : []; }
  function sum(a, f) { var t = 0; a.forEach(function (x) { t += f(x); }); return r2(t); }

  var dateParts = new Intl.DateTimeFormat('en-US', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' });
  function todayStr() {
    var p = {}; dateParts.formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    return p.year + '-' + p.month + '-' + p.day;
  }
  var monthFmt = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'long', year: 'numeric' });
  var monthShortFmt = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'short', year: 'numeric' });
  var dayFmt = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric', year: 'numeric' });
  var wdFmt = new Intl.DateTimeFormat('en-US', { timeZone: 'UTC', weekday: 'short' });
  function mkDate(key, d) { return new Date(Date.UTC(+key.slice(0, 4), +key.slice(5, 7) - 1, d || 1)); }
  function monthLabel(key) { return monthFmt.format(mkDate(key)); }
  function monthShort(key) { return monthShortFmt.format(mkDate(key)); }
  function dayLabel(ds) { return dayFmt.format(mkDate(ds.slice(0, 7), +ds.slice(8, 10))); }
  function addMonths(key, n) {
    var t = (+key.slice(0, 4)) * 12 + (+key.slice(5, 7) - 1) + n;
    var y = Math.floor(t / 12), m = (t % 12) + 1;
    return y + '-' + (m < 10 ? '0' : '') + m;
  }
  function daysIn(key) { return new Date(Date.UTC(+key.slice(0, 4), +key.slice(5, 7), 0)).getUTCDate(); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }
  function validDate(s) { return /^\d{4}-\d{2}-\d{2}$/.test(s) && +s.slice(5, 7) >= 1 && +s.slice(5, 7) <= 12 && +s.slice(8, 10) >= 1 && +s.slice(8, 10) <= daysIn(s.slice(0, 7)); }
  function epochDay(ds) { return Math.floor(Date.UTC(+ds.slice(0, 4), +ds.slice(5, 7) - 1, +ds.slice(8, 10)) / 86400000); }
  function addDays(ds, n) { var d = new Date(epochDay(ds) * 86400000 + n * 86400000); return d.getUTCFullYear() + '-' + pad2(d.getUTCMonth() + 1) + '-' + pad2(d.getUTCDate()); }
  function typeInfo(k) { for (var i = 0; i < TYPES.length; i++) if (TYPES[i][0] === k) return TYPES[i]; return TYPES[TYPES.length - 1]; }

  /* ---------- data ---------- */
  var storageOk = true;
  function defaultHabits() { return DEFAULT_HABITS.map(function (h) { return { id: h[0], text: h[1] }; }); }
  function emptyData() {
    return {
      app: 'wealth-builder', v: 1,
      plan: { months: {}, defaults: { rate: 20, split: { savings: 40, investments: 40, emergency: 20 } } },
      emergency: { months: 6, expenses: 0, saved: 0 },
      holdings: [], calc: { start: 50000, monthly: 5000, rate: 8, years: 10 }, scenarios: [],
      goals: [], habits: { list: defaultHabits(), log: {} }, networth: []
    };
  }
  function sanitize(d) {
    if (!d || typeof d !== 'object' || d.app !== 'wealth-builder') throw new Error('This file is not a Wealth Builder backup.');
    var out = emptyData(), seen = {};
    function id(x) { var i = (x && x.id != null) ? String(x.id).slice(0, 40) : uid(); while (seen[i]) i = uid(); seen[i] = 1; return i; }
    var pl = d.plan || {};
    function split(sp) {
      sp = sp || {};
      var a = Math.max(0, numIn(sp.savings)), b = Math.max(0, numIn(sp.investments)), c = Math.max(0, numIn(sp.emergency));
      if (Math.abs(a + b + c - 100) > 0.05) return { savings: 40, investments: 40, emergency: 20 };
      return { savings: a, investments: b, emergency: c };
    }
    function rate(x) { var n = numIn(x); return n >= 1 && n <= 90 ? n : 20; }
    if (pl.defaults) { out.plan.defaults = { rate: rate(pl.defaults.rate), split: split(pl.defaults.split) }; }
    if (pl.months && typeof pl.months === 'object') {
      Object.keys(pl.months).forEach(function (k) {
        if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(k)) return;
        var m = pl.months[k] || {}, dn = m.done || {};
        out.plan.months[k] = { income: Math.max(0, numIn(m.income)), rate: rate(m.rate), split: split(m.split), done: { savings: !!dn.savings, investments: !!dn.investments, emergency: !!dn.emergency } };
      });
    }
    var em = d.emergency || {};
    out.emergency = { months: Math.min(60, Math.max(1, numIn(em.months) || 6)), expenses: Math.max(0, numIn(em.expenses)), saved: Math.max(0, numIn(em.saved)) };
    out.holdings = arr(d.holdings).map(function (x) {
      var t = typeInfo(x && x.type)[0];
      return { id: id(x), name: str(x && x.name, 80) || 'Holding', type: t, invested: Math.max(0, numIn(x && x.invested)), value: Math.max(0, numIn(x && x.value)), date: validDate(String(x && x.date)) ? x.date : todayStr() };
    });
    var c = d.calc || {};
    out.calc = { start: Math.max(0, numIn(c.start)), monthly: Math.max(0, numIn(c.monthly)), rate: Math.min(50, Math.max(0, numIn(c.rate))), years: Math.min(60, Math.max(1, Math.round(numIn(c.years)) || 10)) };
    out.scenarios = arr(d.scenarios).slice(0, 4).map(function (x) {
      return { id: id(x), name: str(x && x.name, 40) || 'Scenario', start: Math.max(0, numIn(x && x.start)), monthly: Math.max(0, numIn(x && x.monthly)), rate: Math.min(50, Math.max(0, numIn(x && x.rate))), years: Math.min(60, Math.max(1, Math.round(numIn(x && x.years)) || 10)) };
    });
    out.goals = arr(d.goals).map(function (x) {
      return { id: id(x), name: str(x && x.name, 80) || 'Goal', target: Math.max(0, numIn(x && x.target)), date: validDate(String(x && x.date)) ? x.date : addDays(todayStr(), 365), saved: Math.max(0, numIn(x && x.saved)) };
    });
    var hb = d.habits || {};
    var hl = arr(hb.list).map(function (x) { return { id: id(x), text: str(x && x.text, 100) || 'Habit' }; });
    out.habits.list = hl.length || (hb.list && hb.list.length === 0) ? hl : defaultHabits();
    var ids = {}; out.habits.list.forEach(function (h) { ids[h.id] = 1; });
    if (hb.log && typeof hb.log === 'object') {
      Object.keys(hb.log).forEach(function (k) {
        if (!validDate(k)) return;
        var a = arr(hb.log[k]).map(String).filter(function (v, i, s) { return ids[v] && s.indexOf(v) === i; });
        if (a.length) out.habits.log[k] = a;
      });
    }
    var nwSeen = {};
    out.networth = arr(d.networth).filter(function (x) { return x && /^\d{4}-(0[1-9]|1[0-2])$/.test(String(x.month)) && !nwSeen[x.month] && (nwSeen[x.month] = 1); }).map(function (x) {
      return { id: id(x), month: x.month, assets: Math.max(0, numIn(x.assets)), debts: Math.max(0, numIn(x.debts)) };
    });
    return out;
  }
  function load() {
    try { var raw = localStorage.getItem(KEY); if (raw) return sanitize(JSON.parse(raw)); } catch (e) { /* fall through */ }
    return emptyData();
  }
  var data;
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(data)); }
    catch (e) { storageOk = false; toast('Could not save: browser storage is blocked or full.'); }
  }
  function isEmptyAll() {
    return !Object.keys(data.plan.months).length && !data.holdings.length && !data.goals.length && !data.networth.length && !data.scenarios.length && !Object.keys(data.habits.log).length && !data.emergency.expenses && !data.emergency.saved;
  }

  /* ---------- plan helpers ---------- */
  function planKeys() { return Object.keys(data.plan.months).sort(); }
  function getPlan(key) {
    if (data.plan.months[key]) return data.plan.months[key];
    var ks = planKeys().filter(function (k) { return k < key; });
    var base = ks.length ? data.plan.months[ks[ks.length - 1]] : null;
    return {
      income: base ? base.income : 0, rate: base ? base.rate : data.plan.defaults.rate,
      split: base ? { savings: base.split.savings, investments: base.split.investments, emergency: base.split.emergency } : { savings: data.plan.defaults.split.savings, investments: data.plan.defaults.split.investments, emergency: data.plan.defaults.split.emergency },
      done: { savings: false, investments: false, emergency: false }, virtual: true
    };
  }
  function ensurePlan(key) {
    if (!data.plan.months[key]) { var p = getPlan(key); delete p.virtual; data.plan.months[key] = p; }
    return data.plan.months[key];
  }
  function planCalc(key) {
    var p = getPlan(key), saved = r2(p.income * p.rate / 100);
    var sv = r2(saved * p.split.savings / 100), inv = r2(saved * p.split.investments / 100), em = r2(saved - sv - inv);
    var n = (p.done.savings ? 1 : 0) + (p.done.investments ? 1 : 0) + (p.done.emergency ? 1 : 0);
    return { p: p, saved: saved, savings: sv, investments: inv, emergency: em, spending: r2(p.income - saved), doneCount: n };
  }
  function emergencyCalc() {
    var e = data.emergency, target = r2(e.months * e.expenses);
    return { target: target, saved: e.saved, pct: target > 0 ? Math.min(100, e.saved / target * 100) : 0, covered: e.expenses > 0 ? e.saved / e.expenses : 0, remaining: Math.max(0, r2(target - e.saved)) };
  }
  function holdingTotals() {
    var inv = sum(data.holdings, function (h) { return h.invested; }), val = sum(data.holdings, function (h) { return h.value; });
    return { invested: inv, value: val, gain: r2(val - inv), pct: inv > 0 ? (val - inv) / inv * 100 : 0 };
  }
  function nwSorted() { return data.networth.slice().sort(function (a, b) { return a.month < b.month ? -1 : 1; }); }
  function monthsUntil(dateStr) {
    var days = epochDay(dateStr) - epochDay(todayStr());
    if (days <= 0) return 0;
    return Math.max(1, Math.ceil(days / 30.4375));
  }
  function goalCalc(g) {
    var remaining = Math.max(0, r2(g.target - g.saved)), months = monthsUntil(g.date);
    var perMonth = remaining <= 0 ? 0 : (months === 0 ? remaining : r2(remaining / months));
    return { remaining: remaining, months: months, perMonth: perMonth, pct: g.target > 0 ? Math.min(100, g.saved / g.target * 100) : 0, overdue: months === 0 && remaining > 0 };
  }
  function project(start, monthly, rate, years) {
    var r = rate / 100 / 12, bal = start, contrib = start, n = Math.round(years * 12), pts = [{ y: 0, bal: start, contrib: start }];
    for (var i = 1; i <= n; i++) {
      bal = bal * (1 + r) + monthly; contrib += monthly;
      if (i % 12 === 0 || i === n) pts.push({ y: i / 12, bal: r2(bal), contrib: r2(contrib) });
    }
    return pts;
  }
  function habitStreak() {
    var d = todayStr(), n = 0;
    if (!(data.habits.log[d] && data.habits.log[d].length)) d = addDays(d, -1);
    while (data.habits.log[d] && data.habits.log[d].length) { n++; d = addDays(d, -1); }
    return n;
  }

  /* ---------- state ---------- */
  var view = { tab: 'today', month: todayStr().slice(0, 7), seg: 'holdings', pr: 0 };
  var TITLES = { today: 'Wealth Builder', plan: 'Pay Yourself First', invest: 'Investments', grow: 'Compound Growth', goals: 'Goals', more: 'More' };

  /* ---------- toast, sheet, dialog ---------- */
  var toastTimer;
  function toast(msg) {
    var t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }
  var sheetState = null;
  function closeSheet() { $('#sheetRoot').innerHTML = ''; sheetState = null; document.body.classList.remove('noscroll'); }
  function fieldHtml(f) {
    var id = 'f_' + f.id, h = '<div class="field"><label for="' + id + '">' + esc(f.label) + '</label>';
    if (f.type === 'select') {
      h += '<select id="' + id + '">' + f.options.map(function (o) {
        return '<option value="' + esc(o.value) + '"' + (String(o.value) === String(f.value) ? ' selected' : '') + '>' + esc(o.label) + '</option>';
      }).join('') + '</select>';
    } else if (f.type === 'date') {
      h += '<input id="' + id + '" type="date" value="' + esc(f.value) + '"' + (f.min ? ' min="' + f.min + '"' : '') + (f.max ? ' max="' + f.max + '"' : '') + ' />';
    } else if (f.type === 'money') {
      h += '<input id="' + id + '" type="text" inputmode="' + (f.mode || 'decimal') + '" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="' + esc(f.placeholder || '0.00') + '" value="' + esc(f.value) + '" />';
    } else {
      h += '<input id="' + id + '" type="text" autocomplete="off" autocapitalize="sentences" maxlength="' + (f.max || 80) + '" placeholder="' + esc(f.placeholder || '') + '" value="' + esc(f.value) + '" />';
    }
    if (f.hint) h += '<div class="hint">' + esc(f.hint) + '</div>';
    return h + '</div>';
  }
  function openSheet(o) {
    closeSheet();
    var h = '<div class="sheet" role="dialog" aria-modal="true" aria-label="' + esc(o.title) + '"><div class="sheet-panel">' +
      '<div class="sheet-head"><button type="button" class="btn ghost" data-sheet="cancel">Cancel</button><h2>' + esc(o.title) + '</h2>' +
      '<button type="button" class="btn primary" data-sheet="save">' + esc(o.saveLabel || 'Save') + '</button></div>' +
      '<div class="sheet-body"><form id="sheetForm" novalidate>' + (o.intro ? '<p class="notes">' + esc(o.intro) + '</p>' : '') +
      o.fields.map(fieldHtml).join('') + '<p class="form-error" id="formError" role="alert"></p>' +
      '<button type="button" class="btn primary wide" data-sheet="save">' + esc(o.saveLabel || 'Save') + '</button></form></div></div></div>';
    $('#sheetRoot').innerHTML = h;
    document.body.classList.add('noscroll');
    sheetState = o;
    $('#sheetForm').addEventListener('submit', function (e) { e.preventDefault(); sheetSave(); });
  }
  function sheetSave() {
    if (!sheetState) return;
    var vals = {};
    sheetState.fields.forEach(function (f) { vals[f.id] = $('#f_' + f.id).value; });
    var err = sheetState.onSave(vals);
    if (err) { $('#formError').textContent = err; return; }
    closeSheet();
  }
  function confirmBox(title, msg, yes, fn) {
    var w = document.createElement('div');
    w.className = 'dialog-wrap'; w.id = 'dialogWrap';
    w.innerHTML = '<div class="dialog" role="alertdialog" aria-modal="true" aria-label="' + esc(title) + '"><h2>' + esc(title) + '</h2><p>' + esc(msg) + '</p>' +
      '<div class="btns"><button type="button" class="btn" data-dlg="no">Cancel</button><button type="button" class="btn danger" data-dlg="yes">' + esc(yes) + '</button></div></div>';
    document.body.appendChild(w);
    w.addEventListener('click', function (e) {
      var b = e.target.closest('[data-dlg]'); if (!b) return;
      w.remove(); if (b.getAttribute('data-dlg') === 'yes') fn();
    });
  }
  function amountSheet(title, label, current, hint, apply, opts) {
    opts = opts || {};
    openSheet({
      title: title, fields: [{ id: 'amount', label: label, type: 'money', value: String(current), hint: hint }],
      onSave: function (v) {
        var n = v.amount.trim() === '' ? 0 : parseMoney(v.amount);
        if (n == null) return 'Enter a valid number like 5,000.';
        if (opts.min != null && n < opts.min) return 'Enter ' + opts.min + ' or more.';
        if (opts.max != null && n > opts.max) return 'Enter ' + opts.max + ' or less.';
        apply(n); save(); render(true); toast('Saved');
      }
    });
  }

  /* ---------- charts ---------- */
  function lineChart(o) {
    var W = 340, H = 190, L = 46, R = 10, T = 10, B = 24, xs = [], ys = [];
    o.series.forEach(function (s) { s.pts.forEach(function (p) { xs.push(p.x); ys.push(p.y); }); });
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min(0, Math.min.apply(null, ys)), y1 = Math.max.apply(null, ys);
    if (x1 === x0) x1 = x0 + 1; if (y1 === y0) y1 = y0 + 1;
    function X(v) { return L + (v - x0) / (x1 - x0) * (W - L - R); }
    function Y(v) { return T + (1 - (v - y0) / (y1 - y0)) * (H - T - B); }
    var s = '', i;
    for (i = 0; i <= 4; i++) {
      var yv = y0 + (y1 - y0) * i / 4, yy = Y(yv);
      s += '<line class="grid" x1="' + L + '" x2="' + (W - R) + '" y1="' + yy.toFixed(1) + '" y2="' + yy.toFixed(1) + '"></line><text class="axis" x="' + (L - 4) + '" y="' + (yy + 3).toFixed(1) + '" text-anchor="end">' + esc(shortPeso(yv)) + '</text>';
    }
    (o.xTicks || []).forEach(function (t, ti, arr) { var anc = ti === 0 ? 'start' : (ti === arr.length - 1 ? 'end' : 'middle'); s += '<text class="axis" x="' + X(t.x).toFixed(1) + '" y="' + (H - 6) + '" text-anchor="' + anc + '">' + esc(t.label) + '</text>'; });
    o.series.forEach(function (se) {
      var pts = se.pts.map(function (p) { return X(p.x).toFixed(1) + ',' + Y(p.y).toFixed(1); }).join(' ');
      s += '<polyline class="line" fill="none" stroke="' + se.color + '" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"' + (se.dash ? ' stroke-dasharray="5 4"' : '') + ' points="' + pts + '"></polyline>';
      if (se.pts.length <= 12) se.pts.forEach(function (p) { s += '<circle cx="' + X(p.x).toFixed(1) + '" cy="' + Y(p.y).toFixed(1) + '" r="3" fill="' + se.color + '"></circle>'; });
    });
    return '<svg class="chart" id="' + o.id + '" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(o.label) + '">' + s + '</svg>';
  }
  function donutSvg(rows, total) {
    var R = 56, C = 2 * Math.PI * R, off = 0, s = '<circle cx="80" cy="80" r="' + R + '" fill="none" stroke="var(--track)" stroke-width="26"></circle>';
    rows.forEach(function (r) {
      var len = total > 0 ? r.value / total * C : 0;
      s += '<circle class="slice" cx="80" cy="80" r="' + R + '" fill="none" stroke="' + r.color + '" stroke-width="26" stroke-dasharray="' + len.toFixed(2) + ' ' + (C - len).toFixed(2) + '" stroke-dashoffset="' + (-off).toFixed(2) + '" transform="rotate(-90 80 80)"></circle>';
      off += len;
    });
    s += '<text x="80" y="76" text-anchor="middle" font-size="11" fill="var(--muted)">Total value</text><text x="80" y="94" text-anchor="middle" font-size="15" font-weight="700" fill="var(--text)">' + esc(shortPeso(total)) + '</text>';
    return '<svg class="chart" id="allocDonut" viewBox="0 0 160 160" role="img" aria-label="Allocation by type" style="max-width:220px;margin:0 auto">' + s + '</svg>';
  }

  /* ---------- rendering ---------- */
  function stat(k, v, cls) { return '<div class="stat"><div class="k">' + esc(k) + '</div><div class="v ' + (cls || '') + '">' + esc(v) + '</div></div>'; }
  function statBtn(k, v, tab, cls, id) { return '<button type="button" class="stat btn-stat" data-act="tab" data-tab="' + tab + '"' + (id ? ' id="' + id + '"' : '') + '><div class="k">' + esc(k) + '</div><div class="v ' + (cls || '') + '">' + esc(v) + '</div></button>'; }
  function disclaimer() { return '<p class="disclaimer" id="disclaimer"><b>Educational only, not financial advice.</b> Quotes are commonly attributed and are not independently verified here. Investments can lose value. Talk to a licensed professional before you invest.</p>'; }
  function prIndex() { return (((epochDay(todayStr()) + view.pr) % PRINCIPLES.length) + PRINCIPLES.length) % PRINCIPLES.length; }

  function renderToday() {
    var h = '', p = PRINCIPLES[prIndex()], key = todayStr().slice(0, 7), pc = planCalc(key), ec = emergencyCalc(), ht = holdingTotals(), nw = nwSorted();
    var text = p.kind === 'quote' ? '\u201C' + p.t + '\u201D' : p.t;
    h += '<div class="card principle" id="principleCard"><div class="pr-k">Principle of the day</div><p class="pr-text" id="prText">' + esc(text) + '</p>' +
      '<div class="pr-who" id="prWho">' + (p.kind === 'quote' ? '\u2014 ' : '') + esc(p.who) + '</div><div class="pr-note">' + esc(p.n) + '</div>' +
      '<div class="row-actions"><button type="button" class="btn small" data-act="pr-prev">&lsaquo; Previous</button>' + (view.pr ? '<button type="button" class="btn small" data-act="pr-today">Today</button>' : '') + '<button type="button" class="btn small" data-act="pr-next">Next &rsaquo;</button></div></div>';
    if (isEmptyAll()) {
      h += '<div class="card"><h2>Welcome</h2><p class="notes">Start with the Plan tab: enter your monthly income, pick a savings rate and pay yourself first. Everything stays on this phone. Want to look around first?</p><button type="button" class="btn primary wide" data-act="sample">Load sample data</button></div>';
    }
    h += '<div class="stats two">' +
      statBtn('Pay yourself first', pc.p.income > 0 ? pc.doneCount + ' of 3 done' : 'Set income', 'plan', pc.doneCount === 3 ? 'good' : '', 'snapPlan') +
      statBtn('Emergency fund', ec.target > 0 ? ec.pct.toFixed(0) + '%' : 'Set goal', 'plan', ec.pct >= 100 ? 'good' : '', 'snapEm') +
      statBtn('Investments', peso(ht.value), 'invest', '', 'snapInv') +
      statBtn('Net worth', nw.length ? peso(nw[nw.length - 1].assets - nw[nw.length - 1].debts) : 'Add entry', 'invest', '', 'snapNw') + '</div>';
    var log = data.habits.log, today = todayStr(), doneToday = arr(log[today]);
    h += '<div class="section-title">Daily habits &middot; <span id="habitCount">' + doneToday.length + ' of ' + data.habits.list.length + '</span> today &middot; streak <span id="habitStreak">' + habitStreak() + '</span> day' + (habitStreak() === 1 ? '' : 's') + '</div>';
    data.habits.list.forEach(function (hb) {
      var on = doneToday.indexOf(hb.id) >= 0;
      h += '<div class="habit-row"><button type="button" class="check-btn' + (on ? ' on' : '') + '" aria-pressed="' + on + '" data-act="habit-toggle" data-id="' + esc(hb.id) + '">' + (on ? '&#10003; ' : '&#9633; ') + esc(hb.text) + '</button>' +
        '<button type="button" class="btn small" data-act="habit-edit" data-id="' + esc(hb.id) + '">Edit</button><button type="button" class="btn small danger" data-act="habit-del" data-id="' + esc(hb.id) + '">Delete</button></div>';
    });
    h += '<div class="row-actions"><button type="button" class="btn small" data-act="habit-add">+ Add habit</button></div>';
    var wk = '<div class="week" id="weekStrip">';
    for (var i = 6; i >= 0; i--) {
      var d = addDays(today, -i), n = arr(log[d]).length, tot = data.habits.list.length;
      wk += '<div class="' + (tot && n >= tot ? 'full' : n ? 'some' : '') + '">' + esc(wdFmt.format(mkDate(d.slice(0, 7), +d.slice(8, 10)))) + '<br>' + n + '/' + tot + '</div>';
    }
    h += wk + '</div>';
    return h + disclaimer();
  }

  function renderPlan() {
    var key = view.month, c = planCalc(key), p = c.p, h = '';
    h += '<div class="card"><div class="kv"><div class="l">Monthly income<small>' + esc(monthLabel(key)) + '</small></div><div class="r"><span id="planIncome">' + peso(p.income) + '</span><button type="button" class="btn small" data-act="income-edit">Edit</button></div></div>';
    h += '<div class="field" style="margin:8px 0 0"><label>Savings rate (pay yourself first)</label><div class="chips" id="rateChips">';
    var rates = [10, 15, 20, 25, 30, 40, 50], inList = rates.indexOf(p.rate) >= 0;
    rates.forEach(function (r) { h += '<button type="button" class="chipbtn' + (p.rate === r ? ' active' : '') + '" data-act="rate-set" data-rate="' + r + '" aria-pressed="' + (p.rate === r) + '">' + r + '%</button>'; });
    h += '<button type="button" class="chipbtn' + (inList ? '' : ' active') + '" data-act="rate-custom">' + (inList ? 'Other' : p.rate + '%') + '</button></div></div></div>';
    h += '<div class="card"><h2>This month\u2019s split</h2><div class="split-row"><div class="nm">Saved in total<small>' + p.rate + '% of income</small></div><div class="amt" id="planSaved">' + peso(c.saved) + '</div></div>';
    [['savings', 'Savings', 'Bank savings you keep safe', c.savings, p.split.savings], ['investments', 'Investments', 'Money put to work for growth', c.investments, p.split.investments], ['emergency', 'Emergency fund', 'Cash buffer for surprises', c.emergency, p.split.emergency]].forEach(function (r) {
      var on = p.done[r[0]];
      h += '<div class="split-row"><div><div class="nm">' + r[1] + '</div><small>' + r[4] + '% of savings &middot; ' + r[2] + '</small><div class="amt" id="plan_' + r[0] + '">' + peso(r[3]) + '</div></div>' +
        '<button type="button" class="check-btn' + (on ? ' on' : '') + '" aria-pressed="' + on + '" data-act="plan-done" data-k="' + r[0] + '">' + (on ? '&#10003; Done' : 'Mark done') + '</button></div>';
    });
    h += '<div class="split-row"><div><div class="nm">Spending<small>What is left to spend after paying yourself</small></div><div class="amt" id="planSpend">' + peso(c.spending) + '</div></div></div>';
    h += '<div class="row-actions" style="margin:10px 0 0"><button type="button" class="btn small" data-act="split-edit">Edit split</button></div>';
    if (c.p.income > 0 && c.doneCount === 3) h += '<div class="banner" id="planAllDone" style="background:#d1fae5;color:#065f46;margin:10px 0 0">&#10003; You paid yourself first this month. Well done.</div>';
    h += '<div class="legend-note" id="planProgress">' + c.doneCount + ' of 3 transfers done</div></div>';
    var ec = emergencyCalc(), e = data.emergency;
    h += '<div class="section-title">Emergency fund</div><div class="card" id="emCard"><div class="kv"><div class="l">Goal<small>' + e.months + ' month' + (e.months === 1 ? '' : 's') + ' of essential expenses (' + peso(e.expenses) + ' a month)</small></div><div class="r" id="emTarget">' + peso(ec.target) + '</div></div>' +
      '<div class="kv"><div class="l">Saved so far</div><div class="r good" id="emSaved">' + peso(e.saved) + '</div></div>' +
      (ec.target > 0 ? '<div class="bar progress-lg"><span id="emBar" style="width:' + ec.pct.toFixed(1) + '%"></span></div><div class="meta"><span id="emPct">' + ec.pct.toFixed(0) + '% there &middot; ' + ec.covered.toFixed(1) + ' months covered</span><span>' + (ec.remaining > 0 ? peso(ec.remaining) + ' to go' : 'Goal reached') + '</span></div>' : '<p class="notes">Enter your monthly essential expenses to set a target.</p>') +
      '<div class="row-actions" style="margin:10px 0 0"><button type="button" class="btn small" data-act="em-edit">Edit goal</button><button type="button" class="btn small primary" data-act="em-add">+ Add to fund</button></div></div>';
    return h + disclaimer();
  }

  function holdRow(x) {
    var gain = r2(x.value - x.invested), pct = x.invested > 0 ? gain / x.invested * 100 : 0, ti = typeInfo(x.type);
    return '<div class="item"><div class="item-top"><div><div class="item-name">' + esc(x.name) + '</div><span class="chip" style="border-left:4px solid ' + ti[2] + '">' + esc(ti[1]) + '</span></div><div class="amt">' + peso(x.value) + '</div></div>' +
      '<div class="meta"><span>Invested ' + peso(x.invested) + '</span><span class="' + (gain >= 0 ? 'good' : 'bad') + '">' + (gain >= 0 ? '+' : '') + peso(gain).replace('-', '-') + ' (' + (gain >= 0 ? '+' : '') + pct.toFixed(1) + '%)</span></div>' +
      '<div class="desc">Since ' + esc(dayLabel(x.date)) + '</div>' +
      '<div class="item-actions"><button type="button" class="btn small" data-act="hold-edit" data-id="' + esc(x.id) + '">Edit</button><button type="button" class="btn small danger" data-act="hold-del" data-id="' + esc(x.id) + '">Delete</button></div></div>';
  }
  function renderInvest() {
    var h = '<div class="seg"><button type="button" class="seg-btn' + (view.seg === 'holdings' ? ' active' : '') + '" data-act="seg" data-seg="holdings">Holdings</button><button type="button" class="seg-btn' + (view.seg === 'networth' ? ' active' : '') + '" data-act="seg" data-seg="networth">Net worth</button></div>';
    if (view.seg === 'networth') return h + renderNetWorth();
    var t = holdingTotals();
    h += '<div class="stats">' + stat('Invested', peso(t.invested)) + stat('Value now', peso(t.value)) + stat(t.gain >= 0 ? 'Gain' : 'Loss', (t.gain >= 0 ? '+' : '') + t.pct.toFixed(1) + '%', t.gain >= 0 ? 'good' : 'bad') + '</div>';
    h += '<div class="card"><div class="kv"><div class="l">Total gain / loss</div><div class="r ' + (t.gain >= 0 ? 'good' : 'bad') + '" id="invGain">' + (t.gain >= 0 ? '+' : '') + peso(t.gain) + '</div></div>' +
      '<div class="kv"><div class="l">Total invested</div><div class="r" id="invInvested">' + peso(t.invested) + '</div></div><div class="kv"><div class="l">Total current value</div><div class="r" id="invValue">' + peso(t.value) + '</div></div></div>';
    var byType = {};
    data.holdings.forEach(function (x) { byType[x.type] = (byType[x.type] || 0) + x.value; });
    var rows = TYPES.filter(function (ty) { return byType[ty[0]] > 0; }).map(function (ty) { return { type: ty[1], color: ty[2], value: r2(byType[ty[0]]) }; });
    if (t.value > 0) {
      h += '<div class="section-title">Allocation by type</div><div class="card">' + donutSvg(rows, t.value) + '<ul class="legend" id="allocLegend">' + rows.map(function (r) {
        return '<li><span class="sw" style="background:' + r.color + '"></span>' + esc(r.type) + '<span class="lg-v">' + (r.value / t.value * 100).toFixed(1) + '% &middot; ' + peso(r.value) + '</span></li>';
      }).join('') + '</ul></div>';
    }
    h += '<div class="row-actions"><button type="button" class="btn primary" data-act="hold-add">+ Add holding</button></div>';
    if (!data.holdings.length) h += '<div class="empty">No holdings yet. Add an MP2, time deposit, fund or stock position.</div>';
    data.holdings.slice().sort(function (a, b) { return b.value - a.value; }).forEach(function (x) { h += holdRow(x); });
    h += '<div class="card"><h2>Good to know</h2><p class="notes">Deposits in PDIC-member banks are insured up to \u20B1500,000 per depositor per bank. UITFs, mutual funds, stocks, bonds and crypto are not PDIC-insured. Returns on MP2, funds, stocks, gold, crypto and business are not guaranteed in advance. Values here are what you type in; update them from your own statements.</p></div>';
    return h + disclaimer();
  }
  function renderNetWorth() {
    var h = '', list = nwSorted(), last = list[list.length - 1], prev = list[list.length - 2];
    var nwv = function (x) { return r2(x.assets - x.debts); };
    h += '<div class="stats two">' + stat('Net worth now', last ? peso(nwv(last)) : '\u2014', last && nwv(last) < 0 ? 'bad' : '') + stat('Change vs previous', prev ? (nwv(last) - nwv(prev) >= 0 ? '+' : '') + peso(nwv(last) - nwv(prev)) : '\u2014', prev ? (nwv(last) - nwv(prev) >= 0 ? 'good' : 'bad') : '') + '</div>';
    if (list.length) {
      h += '<div class="card">' + lineChart({ id: 'nwChart', label: 'Net worth by month', series: [{ color: '#047857', pts: list.map(function (x, i) { return { x: i, y: nwv(x) }; }) }],
        xTicks: list.length === 1 ? [{ x: 0, label: monthShort(list[0].month) }] : [{ x: 0, label: monthShort(list[0].month) }, { x: list.length - 1, label: monthShort(list[list.length - 1].month) }] }) + '<p class="legend-note">Net worth = assets minus debts.</p></div>';
    }
    h += '<div class="row-actions"><button type="button" class="btn primary" data-act="nw-add">+ Add month</button></div>';
    if (!list.length) h += '<div class="empty">No entries yet. Add your assets and debts for this month.</div>';
    list.slice().reverse().forEach(function (x) {
      var n = nwv(x);
      h += '<div class="item"><div class="item-top"><div class="item-name">' + esc(monthLabel(x.month)) + '</div><div class="amt ' + (n >= 0 ? 'good' : 'bad') + '">' + peso(n) + '</div></div>' +
        '<div class="meta"><span>Assets ' + peso(x.assets) + '</span><span>Debts ' + peso(x.debts) + '</span></div>' +
        '<div class="item-actions"><button type="button" class="btn small" data-act="nw-edit" data-id="' + esc(x.id) + '">Edit</button><button type="button" class="btn small danger" data-act="nw-del" data-id="' + esc(x.id) + '">Delete</button></div></div>';
    });
    return h + disclaimer();
  }

  var SCEN_COLORS = ['#b45309', '#2563eb', '#9333ea', '#db2777'];
  function calcOutHtml() {
    var c = data.calc, pts = project(c.start, c.monthly, c.rate, c.years), last = pts[pts.length - 1], h = '';
    var interest = r2(last.bal - last.contrib);
    h += '<div class="stats"><div class="stat"><div class="k">Final value</div><div class="v good" id="calcFinal">' + peso(last.bal) + '</div></div>' + stat('You put in', peso(last.contrib)) + '<div class="stat"><div class="k">Growth earned</div><div class="v" id="calcInterest">' + peso(interest) + '</div></div></div>';
    var series = [{ name: 'Current inputs', color: '#047857', pts: pts.map(function (p) { return { x: p.y, y: p.bal }; }) }, { name: 'Money you put in', color: '#64748b', dash: true, pts: pts.map(function (p) { return { x: p.y, y: p.contrib }; }) }];
    data.scenarios.forEach(function (s, i) { series.push({ name: s.name, color: SCEN_COLORS[i % 4], pts: project(s.start, s.monthly, s.rate, s.years).map(function (p) { return { x: p.y, y: p.bal }; }) }); });
    var maxY = Math.max.apply(null, pts.map(function (p) { return p.y; }).concat(data.scenarios.map(function (s) { return s.years; })));
    h += '<div class="card">' + lineChart({ id: 'growChart', label: 'Projected growth', series: series, xTicks: [{ x: 0, label: 'Year 0' }, { x: maxY / 2, label: 'Year ' + (maxY / 2 % 1 ? (maxY / 2).toFixed(1) : maxY / 2) }, { x: maxY, label: 'Year ' + maxY }] }) +
      '<ul class="legend">' + series.map(function (s) { return '<li><span class="sw" style="background:' + s.color + '"></span>' + esc(s.name) + '</li>'; }).join('') + '</ul></div>';
    var dbl = c.rate > 0 ? 72 / c.rate : 0;
    h += '<p class="notes" id="rule72">' + (dbl ? 'Rule of 72 estimate: at ' + c.rate + '% a year, money roughly doubles in about ' + dbl.toFixed(1) + ' years.' : 'At 0% there is no growth, only what you put in.') + '</p>';
    h += '<div class="row-actions"><button type="button" class="btn primary" data-act="scen-save">Save as scenario</button></div>';
    if (data.scenarios.length) {
      h += '<div class="section-title">Compare scenarios</div><div class="card"><div class="table-wrap"><table id="scenTable"><thead><tr><th>Scenario</th><th>Final</th><th>vs current</th></tr></thead><tbody>' +
        '<tr><td>Current inputs</td><td>' + peso(last.bal) + '</td><td>\u2014</td></tr>' + data.scenarios.map(function (s) {
          var f = project(s.start, s.monthly, s.rate, s.years), fl = f[f.length - 1], diff = r2(fl.bal - last.bal);
          return '<tr><td>' + esc(s.name) + '<div class="desc">' + peso(s.start) + ' + ' + peso(s.monthly) + '/mo &middot; ' + s.rate + '% &middot; ' + s.years + ' yr</div></td><td>' + peso(fl.bal) + '</td><td class="' + (diff >= 0 ? 'good' : 'bad') + '">' + (diff >= 0 ? '+' : '') + peso(diff) + '</td></tr>';
        }).join('') + '</tbody></table></div></div>';
      data.scenarios.forEach(function (s) {
        h += '<div class="item"><div class="item-top"><div class="item-name">' + esc(s.name) + '</div></div><div class="item-actions"><button type="button" class="btn small" data-act="scen-load" data-id="' + esc(s.id) + '">Edit (load)</button><button type="button" class="btn small danger" data-act="scen-del" data-id="' + esc(s.id) + '">Delete</button></div></div>';
      });
    }
    h += '<div class="section-title">Year by year</div><div class="card"><div class="table-wrap"><table id="growTable"><thead><tr><th>Year</th><th>Put in</th><th>Growth</th><th>Balance</th></tr></thead><tbody>' +
      pts.slice(1).map(function (p) { return '<tr><td>' + (p.y % 1 ? p.y.toFixed(1) : p.y) + '</td><td>' + shortPeso(p.contrib) + '</td><td>' + shortPeso(p.bal - p.contrib) + '</td><td><b>' + shortPeso(p.bal) + '</b></td></tr>'; }).join('') + '</tbody></table></div></div>';
    h += '<p class="disclaimer"><b>Illustration only.</b> Assumes the same return every year with monthly compounding and contributions at the end of each month. Real returns vary and can be negative. Not financial advice.</p>';
    return h;
  }
  function renderGrow() {
    var c = data.calc;
    return '<div class="card"><h2>What if I keep investing?</h2><div class="grid2">' +
      '<div class="field"><label for="calcStart">Starting amount (PHP)</label><input id="calcStart" type="text" inputmode="decimal" autocomplete="off" value="' + esc(c.start) + '" /></div>' +
      '<div class="field"><label for="calcMonthly">Monthly addition (PHP)</label><input id="calcMonthly" type="text" inputmode="decimal" autocomplete="off" value="' + esc(c.monthly) + '" /></div>' +
      '<div class="field"><label for="calcRate">Yearly return (%)</label><input id="calcRate" type="text" inputmode="decimal" autocomplete="off" value="' + esc(c.rate) + '" /></div>' +
      '<div class="field"><label for="calcYears">Years (1-60)</label><input id="calcYears" type="text" inputmode="numeric" autocomplete="off" value="' + esc(c.years) + '" /></div></div>' +
      '<p class="form-error" id="calcErr" role="alert"></p></div><div id="calcOut">' + calcOutHtml() + '</div>';
  }
  function updateCalc() {
    var s = parseMoney($('#calcStart').value === '' ? '0' : $('#calcStart').value), m = parseMoney($('#calcMonthly').value === '' ? '0' : $('#calcMonthly').value),
      r = parseMoney($('#calcRate').value === '' ? '0' : $('#calcRate').value), y = parseMoney($('#calcYears').value), err = '';
    if (s == null) err = 'Starting amount must be a number like 50,000.';
    else if (m == null) err = 'Monthly addition must be a number like 5,000.';
    else if (r == null || r > 50) err = 'Yearly return must be between 0 and 50.';
    else if (y == null || y < 1 || y > 60 || y % 1) err = 'Years must be a whole number from 1 to 60.';
    $('#calcErr').textContent = err;
    if (err) return;
    data.calc = { start: s, monthly: m, rate: r, years: y }; save();
    $('#calcOut').innerHTML = calcOutHtml();
  }

  function renderGoals() {
    var h = '<div class="row-actions"><button type="button" class="btn primary" data-act="goal-add">+ Add goal</button></div>';
    if (!data.goals.length) h += '<div class="empty">No goals yet. Add a target amount and date, and see how much to save each month.</div>';
    data.goals.slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; }).forEach(function (g) {
      var c = goalCalc(g);
      h += '<div class="item" data-goal="' + esc(g.id) + '"><div class="item-top"><div><div class="item-name">' + esc(g.name) + '</div><div class="desc">Target ' + peso(g.target) + ' by ' + esc(dayLabel(g.date)) + '</div></div><div class="amt">' + c.pct.toFixed(0) + '%</div></div>' +
        '<div class="bar progress-lg"><span style="width:' + c.pct.toFixed(1) + '%"></span></div>' +
        '<div class="meta"><span>Saved ' + peso(g.saved) + '</span><span>' + (c.remaining > 0 ? peso(c.remaining) + ' to go' : 'Goal reached') + '</span></div>' +
        '<div class="kv"><div class="l">' + (c.remaining <= 0 ? 'Nothing more needed' : c.overdue ? 'Target date has passed. Still needed' : 'Save each month<small>' + c.months + ' month' + (c.months === 1 ? '' : 's') + ' left, no investment growth assumed</small>') + '</div><div class="r ' + (c.overdue ? 'bad' : '') + ' goal-monthly">' + (c.remaining <= 0 ? '\u2713' : peso(c.perMonth)) + '</div></div>' +
        '<div class="item-actions"><button type="button" class="btn small" data-act="goal-fund" data-id="' + esc(g.id) + '">+ Add savings</button><button type="button" class="btn small" data-act="goal-edit" data-id="' + esc(g.id) + '">Edit</button><button type="button" class="btn small danger" data-act="goal-del" data-id="' + esc(g.id) + '">Delete</button></div></div>';
    });
    return h + disclaimer();
  }

  var offlineStatus = 'Checking...';
  function renderMore() {
    return (storageOk ? '' : '<div class="banner">Storage is blocked in this browser, so nothing can be saved.</div>') +
      '<div class="card"><h2>Export</h2><div class="row-actions"><button type="button" class="btn" data-act="export-csv">Export CSV</button><button type="button" class="btn primary" data-act="export-json">Export JSON backup</button></div></div>' +
      '<div class="card"><h2>Import</h2><p class="notes">Restore a JSON backup. This replaces everything currently on this phone.</p><button type="button" class="btn wide" data-act="import-json">Import JSON backup</button></div>' +
      '<div class="card"><h2>Data</h2><div class="row-actions"><button type="button" class="btn" data-act="sample">Load sample data</button><button type="button" class="btn danger" data-act="clear">Erase all data</button></div></div>' +
      '<div class="card"><h2>Privacy &amp; offline</h2><p class="notes">All data is saved only in this browser on this device (local storage). The app has no accounts, no analytics and sends nothing anywhere. After the first open it works with no internet.</p>' +
      '<div class="kv"><div class="l">Offline copy</div><div class="r" id="offlineStatus">' + esc(offlineStatus) + '</div></div>' +
      '<p class="notes">Tip: back up regularly with Export JSON. Clearing Safari website data erases the app data.</p></div>' +
      '<div class="card"><h2>About</h2><p class="notes">Wealth Builder turns habits that famous investors often talk about into simple tools: save first, keep an emergency fund, keep costs low, diversify, and let compounding work over time.</p></div>' + disclaimer();
  }

  function render(keepScroll) {
    var y = keepScroll ? window.scrollY : 0;
    $('#pageTitle').textContent = (view.tab === 'invest' && view.seg === 'networth') ? 'Net Worth' : TITLES[view.tab];
    $('#monthBar').style.display = view.tab === 'plan' ? 'flex' : 'none';
    var sel = $('#monthSelect'), opts = '', lo = addMonths(view.month, -12), hi = addMonths(view.month, 12);
    planKeys().forEach(function (k) { if (k < lo) lo = k; if (k > hi) hi = k; });
    for (var k = lo; k <= hi; k = addMonths(k, 1)) opts += '<option value="' + k + '"' + (k === view.month ? ' selected' : '') + '>' + esc(monthLabel(k)) + '</option>';
    sel.innerHTML = opts;
    var fn = { today: renderToday, plan: renderPlan, invest: renderInvest, grow: renderGrow, goals: renderGoals, more: renderMore }[view.tab];
    $('#view').innerHTML = fn();
    Array.prototype.forEach.call(document.querySelectorAll('.tab'), function (t) {
      var on = t.getAttribute('data-tab') === view.tab;
      t.classList.toggle('active', on);
      if (on) t.setAttribute('aria-current', 'page'); else t.removeAttribute('aria-current');
    });
    window.scrollTo(0, y);
  }

  /* ---------- sheets ---------- */
  function typeOptions() { return TYPES.map(function (t) { return { value: t[0], label: t[1] }; }); }
  function holdSheet(id) {
    var x = id ? data.holdings.filter(function (h) { return h.id === id; })[0] : null;
    openSheet({
      title: x ? 'Edit holding' : 'Add holding', saveLabel: x ? 'Save' : 'Add',
      fields: [
        { id: 'name', label: 'Name', type: 'text', value: x ? x.name : '', placeholder: 'e.g. MP2 2026 batch' },
        { id: 'type', label: 'Type', type: 'select', options: typeOptions(), value: x ? x.type : 'mp2' },
        { id: 'invested', label: 'Amount invested (PHP)', type: 'money', value: x ? String(x.invested) : '' },
        { id: 'value', label: 'Current value (PHP)', type: 'money', value: x ? String(x.value) : '', hint: 'Copy the latest value from your statement or app.' },
        { id: 'date', label: 'Date invested', type: 'date', value: x ? x.date : todayStr() }
      ],
      onSave: function (v) {
        var name = v.name.trim(); if (!name) return 'Please enter a name.';
        var inv = parseMoney(v.invested); if (inv == null) return 'Amount invested must be a number like 10,000.';
        var val = v.value.trim() === '' ? inv : parseMoney(v.value); if (val == null) return 'Current value must be a number.';
        if (!validDate(v.date)) return 'Please choose a date.';
        if (x) { x.name = name; x.type = v.type; x.invested = inv; x.value = val; x.date = v.date; }
        else data.holdings.push({ id: uid(), name: name, type: v.type, invested: inv, value: val, date: v.date });
        save(); render(true); toast(x ? 'Holding updated' : 'Holding added');
      }
    });
  }
  function nwSheet(id) {
    var x = id ? data.networth.filter(function (n) { return n.id === id; })[0] : null, cur = todayStr().slice(0, 7), opts = [];
    for (var i = 0; i < 48; i++) { var k = addMonths(cur, -i); opts.push({ value: k, label: monthLabel(k) }); }
    var ht = holdingTotals();
    openSheet({
      title: x ? 'Edit net worth entry' : 'Add net worth entry', saveLabel: x ? 'Save' : 'Add',
      fields: [
        { id: 'month', label: 'Month', type: 'select', options: opts, value: x ? x.month : cur },
        { id: 'assets', label: 'Total assets (PHP)', type: 'money', value: x ? String(x.assets) : '', hint: 'Cash, savings, investments, property, anything you own. Your holdings are worth ' + peso(ht.value) + '.' },
        { id: 'debts', label: 'Total debts (PHP)', type: 'money', value: x ? String(x.debts) : '', hint: 'Loans, credit cards and anything you owe.' }
      ],
      onSave: function (v) {
        var a = parseMoney(v.assets); if (a == null) return 'Assets must be a number like 250,000.';
        var d = v.debts.trim() === '' ? 0 : parseMoney(v.debts); if (d == null) return 'Debts must be a number.';
        var clash = data.networth.filter(function (n) { return n.month === v.month && (!x || n.id !== x.id); })[0];
        if (clash) return monthLabel(v.month) + ' already has an entry. Edit that one instead.';
        if (x) { x.month = v.month; x.assets = a; x.debts = d; } else data.networth.push({ id: uid(), month: v.month, assets: a, debts: d });
        save(); render(true); toast(x ? 'Entry updated' : 'Entry added');
      }
    });
  }
  function goalSheet(id) {
    var g = id ? data.goals.filter(function (x) { return x.id === id; })[0] : null;
    openSheet({
      title: g ? 'Edit goal' : 'Add goal', saveLabel: g ? 'Save' : 'Add',
      fields: [
        { id: 'name', label: 'Goal name', type: 'text', value: g ? g.name : '', placeholder: 'e.g. House down payment' },
        { id: 'target', label: 'Target amount (PHP)', type: 'money', value: g ? String(g.target) : '' },
        { id: 'date', label: 'Target date', type: 'date', value: g ? g.date : addDays(todayStr(), 365) },
        { id: 'saved', label: 'Saved so far (PHP)', type: 'money', value: g && g.saved ? String(g.saved) : '' }
      ],
      onSave: function (v) {
        var name = v.name.trim(); if (!name) return 'Please enter a goal name.';
        var t = parseMoney(v.target); if (t == null || t <= 0) return 'Target must be more than 0, like 100,000.';
        if (!validDate(v.date)) return 'Please choose a target date.';
        var s = v.saved.trim() === '' ? 0 : parseMoney(v.saved); if (s == null) return 'Saved so far must be a number.';
        if (g) { g.name = name; g.target = t; g.date = v.date; g.saved = s; } else data.goals.push({ id: uid(), name: name, target: t, date: v.date, saved: s });
        save(); render(true); toast(g ? 'Goal updated' : 'Goal added');
      }
    });
  }
  function habitSheet(id) {
    var hb = id ? data.habits.list.filter(function (x) { return x.id === id; })[0] : null;
    openSheet({
      title: hb ? 'Edit habit' : 'Add habit', saveLabel: hb ? 'Save' : 'Add',
      fields: [{ id: 'text', label: 'Habit', type: 'text', value: hb ? hb.text : '', placeholder: 'e.g. Checked my investments', max: 100 }],
      onSave: function (v) {
        var t = v.text.trim(); if (!t) return 'Please write the habit.';
        if (hb) hb.text = t; else data.habits.list.push({ id: uid(), text: t });
        save(); render(true); toast(hb ? 'Habit updated' : 'Habit added');
      }
    });
  }
  function scenSheet() {
    openSheet({
      title: 'Save scenario', saveLabel: 'Save', intro: 'Saves your current inputs so you can compare them with other what-ifs.',
      fields: [{ id: 'name', label: 'Scenario name', type: 'text', value: '', placeholder: 'e.g. Save 8,000 a month', max: 40 }],
      onSave: function (v) {
        var n = v.name.trim(); if (!n) return 'Please name the scenario.';
        if (data.scenarios.length >= 4) return 'You can keep up to 4 scenarios. Delete one first.';
        var c = data.calc; data.scenarios.push({ id: uid(), name: n, start: c.start, monthly: c.monthly, rate: c.rate, years: c.years });
        save(); render(true); toast('Scenario saved');
      }
    });
  }
  function incomeSheet() {
    var key = view.month;
    amountSheet('Monthly income', 'Income for ' + monthLabel(key) + ' (PHP)', getPlan(key).income || '', 'Your take-home pay or total monthly income.', function (n) { ensurePlan(key).income = n; });
  }
  function splitSheet() {
    var key = view.month, p = getPlan(key);
    openSheet({
      title: 'Edit split', intro: 'How your savings are divided. The three numbers must add up to 100%.',
      fields: [
        { id: 'sv', label: 'Savings (%)', type: 'money', value: String(p.split.savings) },
        { id: 'inv', label: 'Investments (%)', type: 'money', value: String(p.split.investments) },
        { id: 'em', label: 'Emergency fund (%)', type: 'money', value: String(p.split.emergency) }
      ],
      onSave: function (v) {
        var a = parseMoney(v.sv), b = parseMoney(v.inv), c = parseMoney(v.em);
        if (a == null || b == null || c == null) return 'Enter a number in each box.';
        if (Math.abs(a + b + c - 100) > 0.05) return 'The three numbers add up to ' + r2(a + b + c) + '%. They must add up to 100%.';
        var pl = ensurePlan(key); pl.split = { savings: a, investments: b, emergency: c };
        data.plan.defaults.split = { savings: a, investments: b, emergency: c };
        save(); render(true); toast('Split saved');
      }
    });
  }
  function emSheet() {
    var e = data.emergency;
    openSheet({
      title: 'Emergency fund goal',
      fields: [
        { id: 'months', label: 'Months of expenses to cover', type: 'money', value: String(e.months), hint: 'Default is 6.' },
        { id: 'expenses', label: 'Essential expenses per month (PHP)', type: 'money', value: e.expenses ? String(e.expenses) : '', hint: 'Rent, food, bills, transport, insurance, loan minimums.' },
        { id: 'saved', label: 'Saved so far (PHP)', type: 'money', value: e.saved ? String(e.saved) : '' }
      ],
      onSave: function (v) {
        var m = parseMoney(v.months); if (m == null || m < 1 || m > 60) return 'Months must be from 1 to 60.';
        var ex = v.expenses.trim() === '' ? 0 : parseMoney(v.expenses); if (ex == null) return 'Expenses must be a number like 25,000.';
        var s = v.saved.trim() === '' ? 0 : parseMoney(v.saved); if (s == null) return 'Saved so far must be a number.';
        data.emergency = { months: m, expenses: ex, saved: s }; save(); render(true); toast('Emergency fund updated');
      }
    });
  }

  /* ---------- sample data ---------- */
  function loadSample() {
    var cur = todayStr().slice(0, 7), today = todayStr(), d = emptyData();
    [-2, -1, 0].forEach(function (off, i) {
      d.plan.months[addMonths(cur, off)] = { income: 40000 + i * 2000, rate: 20 + i * 5, split: { savings: 40, investments: 40, emergency: 20 }, done: { savings: i < 2, investments: i < 2, emergency: i < 1 || i === 1 } };
    });
    d.emergency = { months: 6, expenses: 22000, saved: 48000 };
    var hs = [['MP2 Pag-IBIG (2025)', 'mp2', 60000, 64500, -14], ['Digital bank savings', 'digitalbank', 30000, 30900, -9], ['Time deposit 1-year', 'timedeposit', 50000, 51200, -8], ['Index fund UITF', 'uitf', 40000, 43800, -7], ['PSE blue chip stocks', 'pse', 35000, 32700, -6], ['Retail Treasury Bond', 'bonds', 25000, 25600, -5], ['Gold (1 oz coin)', 'gold', 20000, 23400, -4], ['Crypto (small test)', 'crypto', 5000, 3900, -3], ['Sari-sari store capital', 'business', 30000, 36000, -2]];
    hs.forEach(function (h) { d.holdings.push({ id: uid(), name: h[0], type: h[1], invested: h[2], value: h[3], date: addDays(today, h[4] * 30) }); });
    d.calc = { start: 50000, monthly: 5000, rate: 8, years: 10 };
    d.scenarios = [{ id: uid(), name: 'Add 8,000 a month', start: 50000, monthly: 8000, rate: 8, years: 10 }, { id: uid(), name: 'Slower start (5%)', start: 50000, monthly: 5000, rate: 5, years: 10 }];
    d.goals = [{ id: uid(), name: 'Emergency fund top-up', target: 132000, date: addDays(today, 365), saved: 48000 }, { id: uid(), name: 'House down payment', target: 500000, date: addDays(today, 365 * 4), saved: 80000 }, { id: uid(), name: 'Family trip', target: 60000, date: addDays(today, 240), saved: 15000 }];
    d.habits.log[today] = ['h1', 'h2']; d.habits.log[addDays(today, -1)] = ['h1', 'h2', 'h3', 'h4', 'h5', 'h6']; d.habits.log[addDays(today, -2)] = ['h1', 'h3']; d.habits.log[addDays(today, -3)] = ['h1', 'h2', 'h4'];
    [[-5, 180000, 60000], [-4, 192000, 56000], [-3, 205000, 52000], [-2, 214000, 48000], [-1, 228000, 45000], [0, 241000, 41000]].forEach(function (n) { d.networth.push({ id: uid(), month: addMonths(cur, n[0]), assets: n[1], debts: n[2] }); });
    data = d; view.month = cur; view.pr = 0; save(); render(); toast('Sample data loaded');
  }

  /* ---------- export / import ---------- */
  function csvCell(v) { v = String(v == null ? '' : v); return /[",\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
  function csvRows(rows) { return rows.map(function (r) { return r.map(csvCell).join(','); }).join('\r\n'); }
  function download(name, text, type) {
    var blob = new Blob([text], { type: type });
    try {
      if (navigator.standalone && navigator.canShare && window.File) {
        var f = new File([blob], name, { type: type });
        if (navigator.canShare({ files: [f] })) { navigator.share({ files: [f], title: name }).catch(function () {}); return; }
      }
    } catch (e) { /* fall back to link download */ }
    var url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = name; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 1500);
    toast('Exported ' + name);
  }
  function exportCsv() {
    var rows = [['Wealth Builder', 'PHP', 'Educational only, not financial advice'], []], t = holdingTotals(), ec = emergencyCalc();
    rows.push(['PAY YOURSELF FIRST']); rows.push(['Month', 'Income', 'Rate %', 'Saved', 'Savings', 'Investments', 'Emergency fund', 'Spending', 'Savings done', 'Investments done', 'Emergency done']);
    planKeys().forEach(function (k) { var c = planCalc(k), p = c.p; rows.push([k, p.income, p.rate, c.saved, c.savings, c.investments, c.emergency, c.spending, p.done.savings ? 'yes' : 'no', p.done.investments ? 'yes' : 'no', p.done.emergency ? 'yes' : 'no']); });
    rows.push([]); rows.push(['EMERGENCY FUND']); rows.push(['Months', 'Monthly expenses', 'Target', 'Saved']); rows.push([data.emergency.months, data.emergency.expenses, ec.target, data.emergency.saved]);
    rows.push([]); rows.push(['HOLDINGS']); rows.push(['Name', 'Type', 'Invested', 'Current value', 'Gain/loss', 'Date']);
    data.holdings.forEach(function (h) { rows.push([h.name, typeInfo(h.type)[1], h.invested, h.value, r2(h.value - h.invested), h.date]); });
    rows.push(['Total', '', t.invested, t.value, t.gain, '']);
    rows.push([]); rows.push(['GOALS']); rows.push(['Goal', 'Target', 'Date', 'Saved', 'Monthly saving needed']);
    data.goals.forEach(function (g) { rows.push([g.name, g.target, g.date, g.saved, goalCalc(g).perMonth]); });
    rows.push([]); rows.push(['NET WORTH']); rows.push(['Month', 'Assets', 'Debts', 'Net worth']);
    nwSorted().forEach(function (n) { rows.push([n.month, n.assets, n.debts, r2(n.assets - n.debts)]); });
    rows.push([]); rows.push(['GROWTH CALCULATOR']); rows.push(['Name', 'Start', 'Monthly', 'Yearly return %', 'Years', 'Final value']);
    [{ name: 'Current inputs', start: data.calc.start, monthly: data.calc.monthly, rate: data.calc.rate, years: data.calc.years }].concat(data.scenarios).forEach(function (s) { var p = project(s.start, s.monthly, s.rate, s.years); rows.push([s.name, s.start, s.monthly, s.rate, s.years, p[p.length - 1].bal]); });
    rows.push([]); rows.push(['HABITS']); rows.push(['Date', 'Habits done', 'Of']);
    Object.keys(data.habits.log).sort().forEach(function (k) { rows.push([k, data.habits.log[k].length, data.habits.list.length]); });
    download('wealth-builder.csv', '\ufeff' + csvRows(rows), 'text/csv;charset=utf-8');
  }

  /* ---------- events ---------- */
  document.addEventListener('click', function (ev) {
    var sb = ev.target.closest('[data-sheet]');
    if (sb) { if (sb.getAttribute('data-sheet') === 'save') sheetSave(); else closeSheet(); return; }
    var b = ev.target.closest('[data-act]');
    if (!b) return;
    var act = b.getAttribute('data-act'), id = b.getAttribute('data-id'), key = view.month;
    switch (act) {
      case 'tab': view.tab = b.getAttribute('data-tab'); render(); break;
      case 'seg': view.seg = b.getAttribute('data-seg'); render(); break;
      case 'month-prev': view.month = addMonths(view.month, -1); render(); break;
      case 'month-next': view.month = addMonths(view.month, 1); render(); break;
      case 'pr-prev': view.pr--; render(true); break;
      case 'pr-next': view.pr++; render(true); break;
      case 'pr-today': view.pr = 0; render(true); break;
      case 'habit-toggle': {
        var t = todayStr(), l = data.habits.log[t] || [], i = l.indexOf(id);
        if (i >= 0) l.splice(i, 1); else l.push(id);
        if (l.length) data.habits.log[t] = l; else delete data.habits.log[t];
        save(); render(true); break;
      }
      case 'habit-add': habitSheet(null); break;
      case 'habit-edit': habitSheet(id); break;
      case 'habit-del': {
        var hb = data.habits.list.filter(function (x) { return x.id === id; })[0]; if (!hb) break;
        confirmBox('Delete this habit?', hb.text, 'Delete', function () {
          data.habits.list = data.habits.list.filter(function (x) { return x.id !== id; });
          Object.keys(data.habits.log).forEach(function (k) { data.habits.log[k] = data.habits.log[k].filter(function (v) { return v !== id; }); if (!data.habits.log[k].length) delete data.habits.log[k]; });
          save(); render(true); toast('Habit deleted');
        });
        break;
      }
      case 'income-edit': incomeSheet(); break;
      case 'rate-set': ensurePlan(key).rate = +b.getAttribute('data-rate'); data.plan.defaults.rate = +b.getAttribute('data-rate'); save(); render(true); break;
      case 'rate-custom': amountSheet('Savings rate', 'Percent of income to save', getPlan(key).rate, 'Between 1 and 90. Many people aim for 10 to 50.', function (n) { ensurePlan(key).rate = n; data.plan.defaults.rate = n; }, { min: 1, max: 90 }); break;
      case 'split-edit': splitSheet(); break;
      case 'plan-done': { var pl = ensurePlan(key), k = b.getAttribute('data-k'); pl.done[k] = !pl.done[k]; save(); render(true); break; }
      case 'em-edit': emSheet(); break;
      case 'em-add': amountSheet('Add to emergency fund', 'Amount to add (PHP)', '', 'Add what you just transferred.', function (n) { data.emergency.saved = r2(data.emergency.saved + n); }, { min: 0.01 }); break;
      case 'hold-add': holdSheet(null); break;
      case 'hold-edit': holdSheet(id); break;
      case 'hold-del': {
        var ho = data.holdings.filter(function (x) { return x.id === id; })[0]; if (!ho) break;
        confirmBox('Delete "' + ho.name + '"?', 'This removes the holding from your tracker.', 'Delete', function () { data.holdings = data.holdings.filter(function (x) { return x.id !== id; }); save(); render(true); toast('Holding deleted'); });
        break;
      }
      case 'nw-add': nwSheet(null); break;
      case 'nw-edit': nwSheet(id); break;
      case 'nw-del': {
        var nw = data.networth.filter(function (x) { return x.id === id; })[0]; if (!nw) break;
        confirmBox('Delete this entry?', monthLabel(nw.month), 'Delete', function () { data.networth = data.networth.filter(function (x) { return x.id !== id; }); save(); render(true); toast('Entry deleted'); });
        break;
      }
      case 'scen-save':
        if (data.scenarios.length >= 4) { toast('You can keep up to 4 scenarios. Delete one first.'); break; }
        scenSheet(); break;
      case 'scen-load': {
        var sc = data.scenarios.filter(function (x) { return x.id === id; })[0]; if (!sc) break;
        data.calc = { start: sc.start, monthly: sc.monthly, rate: sc.rate, years: sc.years }; save(); render(); window.scrollTo(0, 0); toast('Loaded into the calculator'); break;
      }
      case 'scen-del': {
        var s2 = data.scenarios.filter(function (x) { return x.id === id; })[0]; if (!s2) break;
        confirmBox('Delete "' + s2.name + '"?', 'This removes the saved scenario.', 'Delete', function () { data.scenarios = data.scenarios.filter(function (x) { return x.id !== id; }); save(); render(true); toast('Scenario deleted'); });
        break;
      }
      case 'goal-add': goalSheet(null); break;
      case 'goal-edit': goalSheet(id); break;
      case 'goal-fund': {
        var g = data.goals.filter(function (x) { return x.id === id; })[0]; if (!g) break;
        amountSheet('Add savings to goal', 'Amount to add to "' + g.name + '" (PHP)', '', 'Added to what you have saved so far.', function (n) { g.saved = r2(g.saved + n); }, { min: 0.01 });
        break;
      }
      case 'goal-del': {
        var g2 = data.goals.filter(function (x) { return x.id === id; })[0]; if (!g2) break;
        confirmBox('Delete "' + g2.name + '"?', 'This removes the goal.', 'Delete', function () { data.goals = data.goals.filter(function (x) { return x.id !== id; }); save(); render(true); toast('Goal deleted'); });
        break;
      }
      case 'export-csv': exportCsv(); break;
      case 'export-json': download('wealth-builder-backup-' + todayStr() + '.json', JSON.stringify(data, null, 2), 'application/json'); break;
      case 'import-json': $('#importFile').click(); break;
      case 'sample':
        if (isEmptyAll()) loadSample();
        else confirmBox('Load sample data?', 'This replaces everything currently saved on this phone with example data.', 'Replace', loadSample);
        break;
      case 'clear':
        confirmBox('Erase all data?', 'Your plan, investments, goals, habits and net worth on this phone will be deleted. Export a backup first if unsure.', 'Erase', function () { data = emptyData(); save(); render(); toast('All data erased'); });
        break;
    }
  });
  document.addEventListener('input', function (ev) {
    if (/^calc(Start|Monthly|Rate|Years)$/.test(ev.target.id)) updateCalc();
  });
  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (t.id === 'monthSelect') { view.month = t.value; render(); }
    else if (t.id === 'importFile') {
      var f = t.files && t.files[0]; if (!f) return;
      var rd = new FileReader();
      rd.onload = function () {
        var parsed;
        try { parsed = sanitize(JSON.parse(String(rd.result))); } catch (e) { toast('Import failed: ' + (e && e.message ? e.message : 'invalid file')); t.value = ''; return; }
        confirmBox('Import this backup?', 'This replaces everything currently on this phone (' + parsed.holdings.length + ' holding(s), ' + parsed.goals.length + ' goal(s), ' + Object.keys(parsed.plan.months).length + ' plan month(s) in the file).', 'Import', function () { data = parsed; save(); render(); toast('Backup imported'); });
        t.value = '';
      };
      rd.onerror = function () { toast('Could not read that file'); };
      rd.readAsText(f);
    }
  });

  /* ---------- start ---------- */
  try { localStorage.setItem('__t', '1'); localStorage.removeItem('__t'); } catch (e) { storageOk = false; }
  data = load();
  render();
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* optional */ }
  function setOffline(t) { offlineStatus = t; var el = $('#offlineStatus'); if (el) el.textContent = t; }
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').then(function () { return navigator.serviceWorker.ready; })
        .then(function () { return caches.keys(); })
        .then(function (ks) { setOffline(ks.length ? 'Ready (works without internet)' : 'Not ready yet'); })
        .catch(function () { setOffline('Not available in this browser'); });
    });
  } else setOffline(/^https?:$/.test(location.protocol) ? 'Not available in this browser' : 'Running from a local file');
  window.__wb = { get data() { return data; }, project: project, principles: PRINCIPLES.length, goalCalc: goalCalc, planCalc: planCalc };
})();
