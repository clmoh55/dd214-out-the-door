/* =========================================================================
   app.js — builds the personal checklist, the deadline line, appointments,
   calendar files and the print view. Nothing you type leaves this browser:
   answers are saved with localStorage on this device only.
   ========================================================================= */
(function () {
  'use strict';
  const D = window.DD;
  const KEY = 'dd214todone.v1';
  const SKEY = 'dd214todone.size';
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const TERM = /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g;
  const nb = h => {
    const keep = [], tok = m => { keep.push(m); return '\u0001' + (keep.length - 1) + '\u0002'; };
    h = h.replace(/Post-9\/11/g, tok).replace(/\b\d{3}-\d{3}-\d{4}\b/g, tok).replace(/\b[A-Za-z0-9]{1,10}-[A-Za-z0-9]{1,10}\b/g, tok);
    return h.replace(/\u0001(\d+)\u0002/g, (m, i) => '<span class="nowrap">' + keep[+i] + '</span>');
  };
  const escT = s => nb(esc(s));
  const rich = s => {
    s = String(s == null ? '' : s);
    let out = '', last = 0;
    s.replace(TERM, (m, k, l, off) => {
      out += escT(s.slice(last, off)) + '<button type="button" class="term" data-term="' + esc(k) + '">' + escT(l || k) + '</button>';
      last = off + m.length; return m;
    });
    return out + escT(s.slice(last));
  };
  const plain = s => String(s).replace(TERM, (m, k, l) => l || k);
  const val = (v, c) => (typeof v === 'function' ? v(c) : v);
  const ico = n => '<svg aria-hidden="true" focusable="false"><use href="#i-' + n + '"/></svg>';
  const digits = n => String(n).replace(/\D/g, '');
  const host = u => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch (e) { return 'the official site'; } };
  const range = (a, b, step) => { const out = []; step = step || 1; for (let x = a; step > 0 ? x <= b : x >= b; x += step) out.push(x); return out; };

  /* ---------- dates (always local calendar days) ---------- */
  const DAY = 86400000;
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const today0 = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); };
  const parseYMD = s => { const p = String(s).split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); };
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const ymdC = d => d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate());
  const diff = (a, b) => Math.round((Date.UTC(a.getFullYear(), a.getMonth(), a.getDate()) - Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())) / DAY);
  const addDays = D.addDays;
  const fmt = D.fmt;
  const fmtS = d => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) + (d.getFullYear() !== today0().getFullYear() ? ', ' + d.getFullYear() : '');
  const fmtL = d => d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  const left = n => n === 0 ? 'today' : n === 1 ? '1 day left' : n <= 60 ? n + ' days left' : 'about ' + Math.round(n / 30.44) + ' months left';
  const time12 = t => { if (!t) return ''; const h = +t.slice(0, 2), m = t.slice(3, 5); return ((h % 12) || 12) + ':' + m + (h < 12 ? ' AM' : ' PM'); };

  /* ---------- saved state ---------- */
  const S = { answers: null, done: {}, appts: [], view: 'date', hideDone: false, example: false, P: null };
  const validA = a => a && /^(in|out)$/.test(a.status) && /^(retire|medical|separate|unsure)$/.test(a.type) && /^\d{4}-\d{2}-\d{2}$/.test(a.date) && typeof a.state === 'string' && Array.isArray(a.tags);
  const validAp = a => a && typeof a.id === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(a.date) && !!D.appts[a.type];
  function load() {
    try {
      const o = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (!o || typeof o !== 'object') return;
      S.answers = validA(o.answers) ? o.answers : null;
      S.done = o.done && typeof o.done === 'object' ? o.done : {};
      S.appts = Array.isArray(o.appts) ? o.appts.filter(validAp) : [];
      S.view = o.view === 'agency' ? 'agency' : 'date';
      S.hideDone = !!o.hideDone;
    } catch (e) { /* storage blocked: work from memory */ }
  }
  function save() {
    if (S.example) return;
    try { localStorage.setItem(KEY, JSON.stringify({ answers: S.answers, done: S.done, appts: S.appts, view: S.view, hideDone: S.hideDone })); } catch (e) { /* ignore */ }
  }
  function setSize(n) {
    n = /^[012]$/.test(String(n)) ? String(n) : '0';
    document.documentElement.dataset.size = n;
    try { localStorage.setItem(SKEY, n); } catch (e) { /* ignore */ }
    $$('.size button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.size === n)));
  }
  function say(msg) { const l = $('#live'); if (l) { l.textContent = ''; setTimeout(() => { l.textContent = msg; }, 30); } }

  /* ---------- who you are -> which steps, in what order ---------- */
  function ctxOf(a) {
    const t = today0(), sep = parseYMD(a.date), tags = a.tags || [];
    const c = {
      a, sep, today: t, in: a.status === 'in', out: a.status === 'out',
      retiree: a.type === 'retire' || a.type === 'medical', medical: a.type === 'medical',
      separating: a.type === 'separate', unsure: a.type === 'unsure',
      state: a.state, wa: a.state === 'WA', has: k => tags.indexOf(k) > -1
    };
    c.retireeish = c.retiree || c.unsure;
    c.separatingish = c.separating || c.unsure;
    c.daysOut = diff(t, sep);
    c.daysToSep = -c.daysOut;
    c.d = n => addDays(sep, n);
    return c;
  }
  function statusOf(it, c) {
    const w = it.when ? it.when(c) : { type: 'any' };
    const st = { w: w, k: 'any' };
    if (w.type === 'now' || w.type === 'any') { st.k = w.type; return st; }
    if (w.type === 'from') { st.k = w.open && diff(w.open, c.today) > 0 ? 'soon' : 'now'; return st; }
    st.left = diff(w.due, c.today);
    if (w.open && diff(w.open, c.today) > 0) { st.k = 'soon'; return st; }
    if (st.left < 0) { st.k = w.late ? 'late' : 'closed'; return st; }
    st.k = st.left <= 30 ? 'urgent' : 'open';
    return st;
  }
  function build(a) {
    const c = ctxOf(a), list = [];
    D.items.forEach((it, i) => {
      if (!it.show(c)) return;
      const st = statusOf(it, c);
      if (st.k === 'closed' && -st.left > (it.hideAfter || 365)) return;
      list.push({ it: it, st: st, i: i });
    });
    return { c: c, list: list };
  }
  const PRI = { late: 0, urgent: 0, now: 1, open: 2, soon: 2, any: 4, closed: 5 };
  const sortKey = x => x.st.k === 'soon' ? +(x.st.w.open || 0) : x.st.w.due ? +x.st.w.due : 9e15 + x.i;
  const isDone = x => !!S.done[x.it.id];
  const visible = L => L.filter(x => !(S.hideDone && isDone(x)));
  function groupsByDate(P) {
    const L = visible(P.list);
    const by = (a, b) => (isDone(a) - isDone(b)) || (PRI[a.st.k] - PRI[b.st.k]) || (sortKey(a) - sortKey(b)) || (a.i - b.i);
    return [
      { key: 'now', h: 'Do now', p: 'Deadlines in the next 30 days, and the basics everyone needs.', xs: L.filter(x => ['late', 'urgent', 'now'].indexOf(x.st.k) > -1).sort(by) },
      { key: 'coming', h: 'Coming up', p: 'Not urgent yet. Soonest first.', xs: L.filter(x => x.st.k === 'open' || x.st.k === 'soon').sort(by) },
      { key: 'any', h: 'Anytime', p: 'No deadline. Worth doing when you can.', xs: L.filter(x => x.st.k === 'any').sort(by) },
      { key: 'closed', h: 'Windows that have closed', p: 'What you can still do.', xs: L.filter(x => x.st.k === 'closed').sort((a, b) => sortKey(b) - sortKey(a)) }
    ].filter(g => g.xs.length);
  }
  function groupsByAgency(P) {
    const L = visible(P.list);
    const by = (a, b) => (isDone(a) - isDone(b)) || (PRI[a.st.k] - PRI[b.st.k]) || (sortKey(a) - sortKey(b)) || (a.i - b.i);
    return Object.keys(D.agencies).map(k => ({ key: k, ag: D.agencies[k], h: D.agencies[k].long, p: D.agencies[k].does, xs: L.filter(x => x.it.agency === k).sort(by) })).filter(g => g.xs.length);
  }
  function pickNext(P) {
    const open = P.list.filter(x => !isDone(x));
    open.sort((a, b) => (PRI[a.st.k] - PRI[b.st.k]) || (sortKey(a) - sortKey(b)) || (a.i - b.i));
    return open[0] || null;
  }

  /* ---------- small pieces of HTML ---------- */
  function chip(x) {
    const st = x.st, w = st.w || {};
    if (isDone(x)) return '<span class="due done">' + ico('check') + 'Done</span>';
    let s;
    switch (st.k) {
      case 'now': s = '<span class="due now">Do now</span>'; break;
      case 'any': s = '<span class="due any">No deadline</span>'; break;
      case 'late': s = '<span class="due late">' + ico('alert') + 'Overdue: do it now</span>'; break;
      case 'urgent': s = '<span class="due urgent">' + ico('alert') + esc(w.label) + ' ' + fmt(w.due) + ' \u00b7 ' + left(st.left) + '</span>'; break;
      case 'open': s = '<span class="due open">' + esc(w.label) + ' ' + fmt(w.due) + ' \u00b7 ' + left(st.left) + '</span>'; break;
      case 'soon': s = '<span class="due soon">Opens ' + fmt(w.open) + (w.due ? ' \u00b7 ' + esc(w.label.replace(/,$/, '')).toLowerCase() + ' ' + fmt(w.due) : '') + '</span>'; break;
      case 'closed': s = '<span class="due closed">Closed ' + fmt(w.due) + '</span>'; break;
      default: s = '';
    }
    if (w.also && st.k !== 'closed' && diff(w.also.date, today0()) >= 0) s += '<span class="due open">' + esc(w.also.label) + ' ' + fmt(w.also.date) + '</span>';
    if (w.note && st.k !== 'closed') s += '<span class="dnote">(' + esc(w.note) + ')</span>';
    return s;
  }
  function telBtn(p, cls) {
    return '<a class="btn ' + (cls || 'line') + ' tel" href="tel:+1' + digits(p.n) + '">' + ico('phone') + '<span>' + esc(p.s) + ' <b>' + esc(p.n) + '</b></span></a>';
  }
  // "Have ready" sits at the top of each step, right above the phone number (changed after testing).
  const needHTML = (ready) => ready.length ? '<div class="need"><b>Have ready</b><ul>' + ready.map(r => '<li>' + rich(r) + '</li>').join('') + '</ul></div>' : '';
  const phonesOf = (it, c) => (val(it.phones, c) || []).map(k => D.phones[k]).filter(Boolean);
  function stepHTML(x, c) {
    const it = x.it, id = it.id, done = isDone(x), title = val(it.title, c), ag = D.agencies[it.agency];
    const steps = val(it.steps, c) || [], ready = val(it.ready, c) || [], links = val(it.links, c) || [], ph = phonesOf(it, c);
    const hasDate = itemEvents(x, c).length > 0;
    const after = x.st.k === 'closed' && it.after ? '<p class="after">' + rich(val(it.after, c)) + '</p>' : '';
    return '<article class="task' + (done ? ' isdone' : '') + '" id="s-' + id + '">' +
      '<label class="donebox"><input type="checkbox" data-done="' + id + '"' + (done ? ' checked' : '') + '><span class="bx" aria-hidden="true"></span><span class="t">Done</span><span class="vh">: ' + esc(title) + '</span></label>' +
      '<div class="taskbody">' +
        '<div class="taskhead"><h3>' + escT(title) + '</h3><div class="tags">' + chip(x) + '</div></div>' +
        (ag ? '<p class="meta">' + esc(ag.long) + '</p>' : '') +
        needHTML(ready) +
        '<div class="acts">' +
          (links[0] ? '<a class="btn" href="' + esc(links[0].u) + '" target="_blank" rel="noopener">' + ico('out') + '<span>Open <span class="host">' + esc(host(links[0].u)) + '</span></span></a>' : '') +
          ph.map(p => telBtn(p)).join('') +
          (hasDate ? '<button type="button" class="btn plain" data-cal="' + id + '">' + ico('cal') + 'Add to calendar</button>' : '') +
          (it.appt ? '<button type="button" class="btn plain" data-addappt="' + it.appt + '">' + ico('plus') + 'Add appointment</button>' : '') +
        '</div>' +
        '<p class="why">' + rich(val(it.why, c)) + '</p>' + after +
        '<details class="how"><summary>How to do it</summary>' +
          '<ol>' + steps.map(s => '<li>' + rich(s) + '</li>').join('') + '</ol>' +
          (it.watch ? '<div class="watch"><b>Watch out</b>' + rich(it.watch) + '</div>' : '') +
          (links.length ? '<ul class="links">' + links.map(l => '<li><a href="' + esc(l.u) + '" target="_blank" rel="noopener">' + esc(l.t) + '<span class="vh"> (opens ' + esc(host(l.u)) + ')</span></a></li>').join('') + '</ul>' : '') +
          '<p class="src">Source: ' + esc(links[0] ? host(links[0].u) : 'official sites') + '. Checked ' + esc(D.checked) + '.</p>' +
        '</details>' +
      '</div></article>';
  }

  /* ---------- the plan page ---------- */
  function renderPlan() {
    const P = build(S.answers), c = P.c;
    S.P = P;
    const n = P.list.length, hot = P.list.filter(x => !isDone(x) && (x.st.k === 'urgent' || x.st.k === 'late')).length;
    const stName = (D.states.find(s => s[0] === c.state) || ['', ''])[1];
    let sum;
    if (c.in && c.daysOut > 0) sum = 'Your last day in uniform was ' + fmtL(c.sep) + ', ' + c.daysOut + (c.daysOut === 1 ? ' day' : ' days') + ' ago.';
    else if (c.in) sum = c.daysToSep === 0 ? 'Your last day in uniform is today, ' + fmtL(c.sep) + '.' : 'Your last day in uniform is ' + fmtL(c.sep) + ', ' + c.daysToSep + (c.daysToSep === 1 ? ' day' : ' days') + ' from now.';
    else if (c.daysOut === 0) sum = 'You got out today, ' + fmtL(c.sep) + '.';
    else if (c.daysOut <= 730) sum = 'You got out on ' + fmtL(c.sep) + ', ' + c.daysOut + (c.daysOut === 1 ? ' day' : ' days') + ' ago.';
    else sum = 'You got out in ' + c.sep.getFullYear() + '.';
    sum += ' You have ' + n + ' steps' + (hot ? ', and ' + hot + (hot === 1 ? ' needs' : ' need') + ' you in the next 30 days.' : '.');
    if (stName && c.state !== 'XX') sum += ' State: ' + stName + '.';
    let short = c.in
      ? (c.daysOut > 0 ? 'Last day was ' + fmtS(c.sep) : 'Last day ' + fmtS(c.sep) + (c.daysToSep > 0 ? ' (' + c.daysToSep + (c.daysToSep === 1 ? ' day)' : ' days)') : ''))
      : (c.daysOut <= 730 ? 'Out since ' + fmtS(c.sep) : 'Out since ' + c.sep.getFullYear());
    short += ' · ' + n + ' steps' + (hot ? ' · ' + hot + ' due within 30 days' : '');
    $('#plan-sum').innerHTML = '<span class="sum-l">' + esc(sum) + '</span><span class="sum-s">' + esc(short) + '</span>';
    $('#example-note').hidden = !S.example;
    $('#passed').hidden = !(c.in && c.daysOut > 0 && !S.example);
    const TY = { retire: 'retiring', medical: 'medical retirement', separate: 'separating', unsure: 'not sure if retiring or separating' };
    const TG = { rated: 'VA rating', school: 'school or training', family: 'spouse or kids', jobs: 'looking for work', home: 'buying a home', exposure: 'combat zone or toxins' };
    $('#print-who').textContent = 'Printed ' + fmt(today0()) + ' from DD-214 Out the Door. Your answers: ' + (c.in ? 'still in' : 'already out') + ', ' + TY[c.a.type] + ', last day in uniform ' + fmt(c.sep) + ', ' + (stName || 'no state') + (c.a.tags.length ? '; ' + c.a.tags.map(k => TG[k]).join(', ') : '') + '.';
    renderMeter(); renderNext(P, $('#nextup'), false); renderTL(P, $('#tl')); renderGroups(); renderAppts(); renderHelp(c, $('#help'));
  }
  function renderMeter() {
    const P = S.P, n = P.list.length, nd = P.list.filter(isDone).length;
    $('#meter').innerHTML = esc(nd + ' of ' + n + ' done') + '<div class="meter-bar" aria-hidden="true"><i style="width:' + (n ? nd / n * 100 : 0) + '%"></i></div>';
  }
  function renderNext(P, el, preview) {
    const x = pickNext(P), c = P.c;
    if (!x) { el.innerHTML = '<p class="lab">' + ico('check') + 'All done</p><h2 id="next-h" tabindex="-1">You’re squared away</h2><p>Every step is marked done. Come back if your plans change. You can still add appointments and use the phone numbers.</p>'; return; }
    const it = x.it, links = val(it.links, c) || [], ph = phonesOf(it, c), ready = val(it.ready, c) || [];
    const hasDate = itemEvents(x, c).length > 0;
    el.innerHTML = '<p class="lab">' + ico('flag') + 'Your next step</p>' +
      '<h2 id="next-h" tabindex="-1">' + escT(val(it.title, c)) + '</h2>' +
      '<div class="tags">' + chip(x) + '</div>' +
      needHTML(ready) +
      '<div class="acts">' +
        (links[0] ? '<a class="btn" href="' + esc(links[0].u) + '" target="_blank" rel="noopener">' + ico('out') + '<span>Open <span class="host">' + esc(host(links[0].u)) + '</span></span></a>' : '') +
        (ph[0] ? telBtn(ph[0], 'line') : '') +
        (hasDate && !preview ? '<button type="button" class="btn line" data-cal="' + it.id + '">' + ico('cal') + 'Add to calendar</button>' : '') +
        (preview ? '' : '<button type="button" class="btn line" data-done="' + it.id + '">' + ico('check') + 'Mark as done</button>') +
      '</div>' +
      '<p class="nx-why">' + rich(val(it.why, c)) + '</p>' +
      (preview ? '<a class="linkbtn" href="checklist.html#example">See this example’s full plan</a>' : '<a class="linkbtn" href="#s-' + it.id + '">See this step in your list</a>');
  }

  /* ---------- the deadline line ---------- */
  function renderTL(P, el) {
    const c = P.c, t = c.today;
    const head = '<div class="tl-top"><h2>Deadlines at a glance</h2><div class="tl-legend" aria-hidden="true">' +
      '<span><i class="k-now"></i>Today</span><span><i style="background:var(--red)"></i>Due within 30 days</span><span><i style="background:var(--brand)"></i>Open</span>' +
      '<span><i style="background:repeating-linear-gradient(135deg,var(--rule) 0 3px,transparent 3px 6px);box-shadow:inset 0 0 0 1px var(--rule)"></i>Closed</span>' +
      '<span><i style="background:var(--green)"></i>Done</span><span><i class="k-dot"></i>Call or appointment</span></div></div>';
    const rows = [];
    P.list.forEach(x => { if (!x.it.tl) return; const r = x.it.tl(c); if (r) rows.push({ x: x, r: r }); });
    const recent = c.in || c.daysOut <= 560;
    const apps = S.appts.map(a => ({ a: a, d: parseYMD(a.date) })).filter(o => diff(o.d, t) >= -3).sort((p, q) => p.d - q.d);
    if (!recent && !apps.length) {
      el.innerHTML = head + '<p class="tl-empty">Your first-year deadlines closed a while ago, so there is nothing to draw yet. Add appointments below and they will show up here.</p>';
      return;
    }
    const pts = [t];
    if (recent) { pts.push(c.sep); rows.forEach(o => { [o.r.s, o.r.e, o.r.x].concat(o.r.dots || []).forEach(d => { if (d) pts.push(d); }); }); }
    apps.forEach(o => pts.push(o.d));
    let lo = new Date(Math.min.apply(null, pts.map(Number))), hi = new Date(Math.max.apply(null, pts.map(Number)));
    if (!recent) hi = new Date(Math.max(+hi, +addDays(t, 60)));
    const padD = Math.max(7, Math.round(diff(hi, lo) * 0.04));
    lo = addDays(lo, -padD); hi = addDays(hi, padD);
    const span = Math.max(1, diff(hi, lo));
    const pos = d => Math.max(0, Math.min(100, diff(d, lo) / span * 100));
    const nowP = pos(t), sepOn = recent;
    const lines = '<i class="tl-now" style="left:' + nowP + '%"></i>' + (sepOn ? '<i class="tl-sep" style="left:' + pos(c.sep) + '%"></i>' : '');
    const K = { late: 'urgent', urgent: 'urgent', open: 'open', soon: 'soon', closed: 'closed', now: 'open', any: 'open' };
    let body = '<div class="tl-lab ax"></div><div class="tl-trk ax" aria-hidden="true"><span class="tl-flag" style="left:' + Math.max(7, Math.min(93, nowP)) + '%">Today</span><i class="tl-now" style="left:' + nowP + '%;top:1.45rem"></i></div>';
    if (recent) rows.forEach(o => {
      const x = o.x, r = o.r, done = isDone(x), k = done ? 'done' : K[x.st.k];
      let marks = '';
      if (r.dots) marks = r.dots.map(d => '<i class="tl-dot' + (diff(d, t) < 0 ? ' past' : '') + '" style="left:' + pos(d) + '%"></i>').join('');
      else {
        const s = pos(r.s), e = pos(r.e);
        const mainK = done ? 'done' : (diff(r.e, t) < 0 ? 'closed' : k);
        marks = '<i class="tl-bar ' + mainK + '" style="left:' + s + '%;width:' + Math.max(0.8, e - s) + '%"></i>';
        if (r.x) {
          const xe = pos(r.x), extK = done ? 'done ext' : (diff(r.x, t) < 0 ? 'closed' : (diff(r.e, t) < 0 ? k : 'ext ' + k));
          marks += '<i class="tl-bar ' + extK + '" style="left:' + e + '%;width:' + Math.max(0.5, xe - e) + '%"></i>';
        }
      }
      body += '<div class="tl-lab"><b>' + esc(val(x.it.short, c)) + '</b>' + tlSub(x, r, c) + '</div><div class="tl-trk" aria-hidden="true">' + lines + marks + '</div>';
    });
    if (apps.length) {
      const nx = apps.find(o => diff(o.d, t) >= 0);
      body += '<div class="tl-lab"><b>My appointments</b>' + (nx ? '<span>next ' + fmtS(nx.d) + '</span>' : '') + '</div><div class="tl-trk" aria-hidden="true">' + lines +
        apps.map(o => '<i class="tl-dot' + (diff(o.d, t) < 0 ? ' past' : '') + '" style="left:' + pos(o.d) + '%"></i>').join('') + '</div>';
    }
    const months = [];
    for (let m = new Date(lo.getFullYear(), lo.getMonth() + 1, 1); m <= hi; m = new Date(m.getFullYear(), m.getMonth() + 1, 1)) months.push(m);
    const stepM = months.length > 16 ? 3 : months.length > 8 ? 2 : 1;
    let lastYr = null;
    const ticks = months.filter((d, i) => i % stepM === 0).map((d, i) => {
      const p = pos(d); if (p < 4 || p > 96) return '';
      const yr = d.getFullYear() !== lastYr ? ' ' + d.getFullYear() : '';
      lastYr = d.getFullYear();
      return '<span class="tl-tick' + (i % 2 ? ' minor' : '') + '" style="left:' + p + '%">' + d.toLocaleDateString('en-US', { month: 'short' }) + yr + '</span>';
    }).join('');
    body += '<div class="tl-lab bx"></div><div class="tl-trk bx" aria-hidden="true">' + lines + ticks + '</div>';
    el.innerHTML = head + '<div class="tl-grid">' + body + '</div>' +
      '<p class="tl-foot">' + (sepOn ? 'The dashed line is your last day in uniform. ' : '') + 'Dates count from your last day in uniform. Some offices count from the day after, so treat each date as your last safe day.</p>';
  }
  function tlSub(x, r, c) {
    const t = c.today, w = x.st.w || {};
    if (isDone(x)) return '<span>done</span>';
    if (r.dots) { const nx = r.dots.find(d => diff(d, t) >= 0); return nx ? '<span>next call about ' + fmtS(nx) + '</span>' : '<span>first-year calls done</span>'; }
    switch (x.st.k) {
      case 'urgent': case 'late': return '<span class="hot">by ' + fmtS(w.due) + ' \u00b7 ' + left(x.st.left) + '</span>';
      case 'open': return '<span>by ' + fmtS(w.due) + '</span>';
      case 'soon': return '<span>opens ' + fmtS(w.open || r.s) + '</span>';
      case 'closed': return '<span>closed ' + fmtS(w.due || r.e) + '</span>';
      default: return '';
    }
  }

  /* ---------- checklist groups ---------- */
  function renderGroups() {
    const P = S.P, c = P.c;
    const gs = S.view === 'agency' ? groupsByAgency(P) : groupsByDate(P);
    $('#view-date').setAttribute('aria-pressed', String(S.view === 'date'));
    $('#view-agency').setAttribute('aria-pressed', String(S.view === 'agency'));
    $('#hide-done').checked = S.hideDone;
    $('#groups').innerHTML = gs.length ? gs.map(g => {
      let info = '<p class="agency-info">' + esc(g.p) + '</p>';
      if (g.ag) {
        const ks = g.key === 'state' && c.wa ? ['wdva'] : g.ag.phones;
        info = '<p class="agency-info">' + esc(g.p) + (ks.length ? ' Call: ' + ks.map(k => esc(D.phones[k].s) + ' <a href="tel:+1' + digits(D.phones[k].n) + '">' + esc(D.phones[k].n) + '</a>').join(', ') : '') + '</p>';
      }
      return '<section class="group" aria-labelledby="g-' + g.key + '"><div class="group-h"><h2 id="g-' + g.key + '">' + esc(g.h) + '</h2><p>' + g.xs.length + (g.xs.length === 1 ? ' step' : ' steps') + '</p></div>' + info +
        '<div class="tasklist">' + g.xs.map(x => stepHTML(x, c)).join('') + '</div></section>';
    }).join('') : '<p class="empty">Every step is marked done. Turn off \u201cHide done steps\u201d to see them again.</p>';
  }
  function toggleDone(id) {
    if (S.done[id]) delete S.done[id]; else S.done[id] = true;
    save();
    const x = S.P.list.find(y => y.it.id === id), done = !!S.done[id];
    const card = $('#s-' + id);
    if (card) {
      card.classList.toggle('isdone', done);
      const cb = $('input[data-done]', card); if (cb) cb.checked = done;
      const tags = $('.taskhead .tags', card); if (tags && x) tags.innerHTML = chip(x);
    }
    renderMeter(); renderNext(S.P, $('#nextup'), false); renderTL(S.P, $('#tl'));
    if (x) say((done ? 'Marked done: ' : 'Marked not done: ') + val(x.it.title, S.P.c));
    if (S.hideDone && done) setTimeout(renderGroups, 650);
  }

  /* ---------- appointments ---------- */
  function renderAppts() {
    const t = today0();
    const list = S.appts.slice().sort((a, b) => (a.date + (a.time || '')).localeCompare(b.date + (b.time || '')));
    const up = list.filter(a => diff(parseYMD(a.date), t) >= 0), past = list.filter(a => diff(parseYMD(a.date), t) < 0);
    $('#applist').innerHTML = (up.length ? up.map(a => apptHTML(a, false)).join('') : '<p class="empty">No appointments yet. Add your claim exam, VA doctor, ID card office, school meeting, or anything else with a date.</p>') +
      (past.length ? '<details class="how"><summary>Past appointments (' + past.length + ')</summary>' + past.map(a => apptHTML(a, true)).join('') + '</details>' : '');
  }
  function apptHTML(a, isPast) {
    const ty = D.appts[a.type], d = parseYMD(a.date), k = diff(d, today0());
    const when = fmtL(d) + (a.time ? ' at ' + time12(a.time) : '') + (isPast ? '' : k === 0 ? ' \u00b7 today' : k === 1 ? ' \u00b7 tomorrow' : ' \u00b7 in ' + k + ' days');
    return '<div class="appt' + (isPast ? ' past' : '') + '" id="ap-' + esc(a.id) + '">' +
      '<div class="cal" aria-hidden="true"><span class="m">' + d.toLocaleDateString('en-US', { month: 'short' }) + '</span><span class="d">' + d.getDate() + '</span><span class="w">' + d.toLocaleDateString('en-US', { weekday: 'short' }) + '</span></div>' +
      '<div><h3>' + esc(ty.t) + '</h3>' + (ty.agency ? '<p class="meta">' + esc(D.agencies[ty.agency].long) + '</p>' : '') + '<p>' + esc(when) + '</p>' +
      (a.where ? '<p>' + esc(a.where) + '</p>' : '') + (a.notes ? '<p class="soft">' + esc(a.notes) + '</p>' : '') +
      (ty.tips.length && !isPast ? '<details class="how"><summary>What to bring and know</summary><ul>' + ty.tips.map(s => '<li>' + esc(s) + '</li>').join('') + '</ul>' +
        (a.type === 'vamed' ? '<p class="small"><a href="https://www.va.gov/health-care/schedule-view-va-appointments/" target="_blank" rel="noopener">Manage VA health appointments on VA.gov</a></p>' : '') +
        (a.type === 'cp' ? '<p class="small"><a href="https://www.va.gov/resources/va-claim-exam/" target="_blank" rel="noopener">VA: what to expect at your claim exam</a></p>' : '') +
        (a.type === 'id' ? '<p class="small"><a href="https://idco.dmdc.osd.mil/idco/" target="_blank" rel="noopener">ID Card Office Online: office rules and booking</a></p>' : '') + '</details>' : '') +
      '<div class="acts">' + (isPast ? '' : '<button type="button" class="btn plain" data-apcal="' + esc(a.id) + '">' + ico('cal') + 'Add to calendar</button>') +
      '<button type="button" class="btn plain" data-apdel="' + esc(a.id) + '">' + ico('trash') + 'Remove</button></div></div></div>';
  }
  function openApptForm(type) {
    const f = $('#ap-form');
    f.hidden = false; $('#ap-toggle').setAttribute('aria-expanded', 'true');
    if (type && D.appts[type]) $('#ap-type').value = type;
    $('#ap-err').hidden = true;
    $('#appts').scrollIntoView({ behavior: 'smooth', block: 'start' });
    setTimeout(() => $('#ap-date').focus(), 350);
  }
  function closeApptForm() { $('#ap-form').hidden = true; $('#ap-form').reset(); $('#ap-toggle').setAttribute('aria-expanded', 'false'); }
  function saveAppt() {
    const type = $('#ap-type').value, date = $('#ap-date').value, time = $('#ap-time').value;
    const err = $('#ap-err');
    if (!D.appts[type]) { err.textContent = 'Choose what kind of appointment it is.'; err.hidden = false; return; }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) { err.textContent = 'Pick the date of the appointment.'; err.hidden = false; return; }
    const a = { id: Date.now().toString(36), type: type, date: date, time: /^\d{2}:\d{2}/.test(time) ? time.slice(0, 5) : '', where: $('#ap-where').value.trim().slice(0, 120), notes: $('#ap-notes').value.trim().slice(0, 200) };
    S.appts.push(a); save(); closeApptForm(); renderAppts(); renderTL(S.P, $('#tl'));
    say('Appointment saved: ' + D.appts[type].t + ', ' + fmtL(parseYMD(date)));
    const el = $('#ap-' + a.id); if (el) { el.setAttribute('tabindex', '-1'); el.focus(); }
  }

  /* ---------- calendar files and Google Calendar links ---------- */
  function itemEvents(x, c) {
    const it = x.it, w = x.st.w || {}, t = today0(), links = val(it.links, c) || [], ph = phonesOf(it, c);
    if (x.st.k === 'closed') return [];
    const desc = plain(val(it.why, c)) + (links[0] ? '\nOfficial page: ' + links[0].u : '') + (ph.length ? '\nPhone: ' + ph.map(p => p.s + ' ' + p.n).join(', ') : '') + '\nFrom your DD-214 Out the Door plan.';
    const ev = [];
    if (w.open && diff(w.open, t) > 0 && w.due) ev.push({ uid: it.id + '-open', title: 'Opens: ' + val(it.short, c), date: w.open, desc: desc, alarms: ['-P1D'] });
    if (w.due && diff(w.due, t) >= 0) ev.push({ uid: it.id + '-due', title: 'Deadline: ' + val(it.short, c) + ' (' + (w.cal || 'last day') + ')', date: w.due, desc: desc, alarms: ['-P14D', '-P2D'] });
    if (w.also && diff(w.also.date, t) >= 0) ev.push({ uid: it.id + '-also', title: 'Deadline: ' + val(it.short, c) + ' (' + (w.also.cal || 'last day') + ')', date: w.also.date, desc: desc, alarms: ['-P14D', '-P2D'] });
    return ev;
  }
  function apptEvent(a) {
    const ty = D.appts[a.type];
    return { uid: 'appt-' + a.id, title: ty.t + (a.where ? ': ' + a.where : ''), date: parseYMD(a.date), time: a.time || '', desc: [a.notes].concat(ty.tips).filter(Boolean).join('\n') + '\nFrom your DD-214 Out the Door plan.', alarms: a.time ? ['-P1D', '-PT2H'] : ['-P1D'] };
  }
  const icsEsc = s => String(s).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
  const fold = line => { const out = []; let s = line; while (s.length > 73) { out.push(s.slice(0, 73)); s = ' ' + s.slice(73); } out.push(s); return out.join('\r\n'); };
  function endOf(e) { const h = +e.time.slice(0, 2), m = +e.time.slice(3, 5); return new Date(e.date.getFullYear(), e.date.getMonth(), e.date.getDate(), h + 1, m); }
  const stampT = d => ymdC(d) + 'T' + pad(d.getHours()) + pad(d.getMinutes()) + '00';
  function icsFile(evs) {
    const n = new Date(), dst = n.getUTCFullYear() + pad(n.getUTCMonth() + 1) + pad(n.getUTCDate()) + 'T' + pad(n.getUTCHours()) + pad(n.getUTCMinutes()) + pad(n.getUTCSeconds()) + 'Z';
    const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//DD-214 Out the Door//Getting-out plan//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
    evs.forEach(e => {
      L.push('BEGIN:VEVENT', 'UID:' + e.uid + '@dd214todone', 'DTSTAMP:' + dst);
      if (e.time) { const s = new Date(e.date.getFullYear(), e.date.getMonth(), e.date.getDate(), +e.time.slice(0, 2), +e.time.slice(3, 5)); L.push('DTSTART:' + stampT(s), 'DTEND:' + stampT(endOf(e))); }
      else L.push('DTSTART;VALUE=DATE:' + ymdC(e.date), 'DTEND;VALUE=DATE:' + ymdC(addDays(e.date, 1)));
      L.push('SUMMARY:' + icsEsc(e.title), 'DESCRIPTION:' + icsEsc(e.desc));
      (e.alarms || []).forEach(a => L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + icsEsc(e.title), 'TRIGGER:' + a, 'END:VALARM'));
      L.push('END:VEVENT');
    });
    L.push('END:VCALENDAR');
    return L.map(fold).join('\r\n') + '\r\n';
  }
  function gcal(e) {
    const s = e.time ? stampT(new Date(e.date.getFullYear(), e.date.getMonth(), e.date.getDate(), +e.time.slice(0, 2), +e.time.slice(3, 5))) : ymdC(e.date);
    const f = e.time ? stampT(endOf(e)) : ymdC(addDays(e.date, 1));
    return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(e.title) + '&dates=' + s + '/' + f + '&details=' + encodeURIComponent(e.desc);
  }
  let pending = { ics: null, name: '', copy: '' };
  function calSheet(evs, title, from) {
    if (!evs.length) return;
    pending = { ics: icsFile(evs), name: (evs.length > 1 ? 'getting-out-dates' : evs[0].uid) + '.ics', copy: evs.map(e => fmt(e.date) + (e.time ? ' ' + time12(e.time) : '') + ': ' + e.title).join('\n') };
    const list = '<ul class="phones">' + evs.map(e => '<li><span>' + esc(e.title) + '</span><span class="nowrap"><b>' + fmt(e.date) + (e.time ? ', ' + time12(e.time) : '') + '</b></span></li>').join('') + '</ul>';
    const g = evs.length <= 3 ? evs.map(e => '<a class="btn" href="' + esc(gcal(e)) + '" target="_blank" rel="noopener">' + ico('cal') + 'Google Calendar' + (evs.length > 1 ? ': ' + esc(fmtS(e.date)) : '') + '</a>').join('') : '';
    openSheet(title,
      list +
      '<div class="sheet-acts">' + g +
        '<button type="button" class="btn line" data-ics>' + ico('cal') + 'iPhone, Mac or Outlook (calendar file)</button>' +
        '<button type="button" class="btn plain" data-copy>Copy the dates</button></div>' +
      '<p class="small soft">The calendar file adds reminders before each deadline (2 weeks and 2 days ahead) and the day before each appointment.' +
      (evs.length > 3 ? ' For Google Calendar, open the file on a computer and import it from Google Calendar\u2019s settings.' : '') +
      ' If nothing downloads, use Google Calendar or copy the dates.</p><p class="copied" id="copied" role="status"></p>', from);
  }
  function download(name, text) {
    try {
      const u = URL.createObjectURL(new Blob([text], { type: 'text/calendar;charset=utf-8' }));
      const a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(u); a.remove(); }, 2000);
    } catch (e) { /* the browser refused; the sheet says what to do instead */ }
  }

  /* ---------- bottom sheet (definitions, calendar, help, confirmations) ---------- */
  let sheetFrom = null;
  function openSheet(title, html, from) {
    sheetFrom = from || document.activeElement;
    $('#sheet-t').textContent = title; $('#sheet-b').innerHTML = html;
    $('#sheet').hidden = false; document.body.style.overflow = 'hidden';
    $('#sheet-t').focus();
  }
  function closeSheet() {
    if ($('#sheet').hidden) return;
    $('#sheet').hidden = true; document.body.style.overflow = '';
    if (sheetFrom && document.contains(sheetFrom)) sheetFrom.focus();
    sheetFrom = null;
  }
  function helpHTML(c) {
    const keys = ['myva411', 'vaben', 'vahealth', 'gibill', 'trieast', 'triwest', 'deers', 'dfas', 'osgli', 'benefeds', 'mos', 'solid', 'vetcenter'].concat(c && c.wa ? ['wdva'] : []);
    return '<div class="callout"><b>Not sure who to call?</b> Start with MyVA411, VA\u2019s main line, open 24/7: <a class="nowrap" href="tel:+18006982411">800-698-2411</a></div>' +
      '<ul class="phones">' + keys.map(k => '<li><span>' + esc(D.phones[k].t) + '</span><a href="tel:+1' + digits(D.phones[k].n) + '">' + esc(D.phones[k].n) + '</a></li>').join('') + '</ul>' +
      '<p class="small"><a href="https://www.va.gov/get-help-from-accredited-representative/find-rep/" target="_blank" rel="noopener">Find free help with claims near you (VSO)</a></p>' +
      '<div class="callout red small"><b>In crisis, or worried about a vet?</b> Veterans Crisis Line: dial <a href="tel:988">988</a> then press 1, or text <a href="sms:838255">838255</a>. Free, 24/7.</div>';
  }
  function renderHelp(c, el) { el.innerHTML = '<h2 id="help-h">Phone numbers and help</h2>' + helpHTML(c); }
  function renderWords() {
    const el = $('#terms'); if (!el) return;
    el.innerHTML = Object.keys(D.words).sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase())).map(k => '<div><dt>' + esc(k) + '</dt><dd>' + esc(D.words[k]) + '</dd></div>').join('');
  }

  /* ---------- setup questions ---------- */
  const QS = [
    { id: 'status', kind: 'radio', two: true, q: () => 'Are you still in, or already out?', help: () => 'This sets which deadlines you see.',
      opts: () => [{ v: 'in', t: 'Still in', s: 'Getting out soon' }, { v: 'out', t: 'Already out', s: 'Separated or retired' }] },
    { id: 'type', kind: 'radio', two: true, q: d => d.status === 'in' ? 'How are you getting out?' : 'How did you get out?', help: () => 'Retiring and separating come with different health care deadlines.',
      opts: () => [{ v: 'retire', t: 'Retiring', s: '20 or more years of service' }, { v: 'medical', t: 'Medical retirement', s: 'Including TDRL or PDRL' }, { v: 'separate', t: 'Separating', s: 'End of contract (ETS) or leaving before 20 years' }, { v: 'unsure', t: 'Not sure', s: 'Show me both' }] },
    { id: 'date', kind: 'date', q: d => d.status === 'in' ? 'What is your planned last day in uniform?' : 'What was your last day in uniform?',
      help: d => d.status === 'in' ? 'Your best guess is fine. You can change it anytime.' : 'It is on your DD-214 under \u201cSeparation date this period\u201d: box 12b, or box 13b on the 2022 form.' },
    { id: 'state', kind: 'select', q: d => d.status === 'in' ? 'Which state will you live in?' : 'Which state do you live in?', help: () => 'Each state has its own veteran benefits.' },
    { id: 'tags', kind: 'multi', two: true, q: () => 'Tap anything that fits you', help: () => 'Pick as many as you like, or none. Each one adds the steps that matter to you.',
      opts: () => [{ v: 'rated', t: 'I have a VA disability rating', s: 'Or I am getting one through IDES' }, { v: 'school', t: 'I am going to school or training', s: 'GI Bill' },
        { v: 'family', t: 'I have a spouse or kids', s: 'Family coverage and benefits' }, { v: 'jobs', t: 'I am looking for work', s: 'Unemployment and career help' },
        { v: 'home', t: 'I want to buy a home', s: 'VA home loan' }, { v: 'exposure', t: 'I served in a combat zone or was exposed to toxins', s: 'Burn pits, Agent Orange and others' }] }
  ];
  const W = { i: 0, d: null };
  function renderWiz(focus) {
    const q = QS[W.i], d = W.d, n = QS.length;
    let body = '';
    if (q.kind === 'radio' || q.kind === 'multi') {
      const multi = q.kind === 'multi';
      body = '<div class="opts' + (q.two ? ' two' : '') + '">' + q.opts(d).map(o => {
        const on = multi ? d.tags.indexOf(o.v) > -1 : d[q.id] === o.v;
        return '<label class="opt' + (multi ? ' multi' : '') + (on ? ' on' : '') + '"><input type="' + (multi ? 'checkbox' : 'radio') + '" name="q-' + q.id + '" value="' + o.v + '"' + (on ? ' checked' : '') + '>' +
          '<span class="box" aria-hidden="true"></span><span><b>' + esc(o.t) + '</b><span class="s">' + esc(o.s) + '</span></span></label>';
      }).join('') + '</div>';
    } else if (q.kind === 'date') {
      const p = d.date ? d.date.split('-').map(Number) : [0, 0, 0], ty = today0().getFullYear();
      const years = d.status === 'in' ? range(ty, ty + 6) : range(ty, 1945, -1);
      body = '<div class="datebox">' +
        '<div class="field"><label for="q-m">Month</label><select id="q-m"><option value="">Month</option>' + MONTHS.map((m, k) => '<option value="' + (k + 1) + '"' + (p[1] === k + 1 ? ' selected' : '') + '>' + m + '</option>').join('') + '</select></div>' +
        '<div class="field"><label for="q-d">Day</label><select id="q-d"><option value="">Day</option>' + range(1, 31).map(x => '<option' + (p[2] === x ? ' selected' : '') + '>' + x + '</option>').join('') + '</select></div>' +
        '<div class="field"><label for="q-y">Year</label><select id="q-y"><option value="">Year</option>' + years.map(x => '<option' + (p[0] === x ? ' selected' : '') + '>' + x + '</option>').join('') + '</select></div></div>';
    } else {
      body = '<div class="field"><label for="q-state" class="vh">State</label><select id="q-state"><option value="">Choose your state</option>' +
        D.states.map(s => '<option value="' + s[0] + '"' + (d.state === s[0] ? ' selected' : '') + '>' + esc(s[1]) + '</option>').join('') + '</select></div>';
    }
    $('#wiz').innerHTML = '<h1 class="vh">Build your getting-out plan</h1>' +
      '<div class="wiz-meta"><span>Question ' + (W.i + 1) + ' of ' + n + '</span><span>About 2 minutes. No sign-up.</span></div>' +
      '<div class="wiz-prog" aria-hidden="true"><i style="width:' + ((W.i + 1) / n * 100) + '%"></i></div>' +
      (W.i === 0 ? '<p class="wiz-lead">Answer 5 quick questions. You will get one plan with every step, deadline and phone number for getting out, in order.</p>' : '') +
      '<form id="wiz-form" novalidate><fieldset><legend id="q-legend" tabindex="-1">' + esc(q.q(d)) + '</legend>' +
        '<p class="help">' + esc(q.help(d)) + '</p>' + body + '<div class="err" id="wiz-err" role="alert" hidden></div></fieldset>' +
        '<div class="wiz-nav">' + (W.i > 0 ? '<button type="button" class="btn plain" id="wiz-back">' + ico('back') + 'Back</button>' : '<button type="button" class="linkbtn" id="wiz-example">Not ready? See an example first</button>') +
        '<button type="submit" class="btn big" id="wiz-next">' + (W.i === n - 1 ? 'Build my plan' : 'Next') + '</button></div></form>' +
      '<p class="wiz-trust">' + ico('lock') + '<span>This site never asks for your Social Security number, benefits number, claim numbers or medical details. Your answers stay in this browser on this device.</span></p>';
    if (focus) { const l = $('#q-legend'); if (l) l.focus(); }
  }
  function wizFail(msg, fix) {
    const err = $('#wiz-err');
    err.innerHTML = esc(msg) + (fix ? '<br><button type="button" class="btn line" id="wiz-fix" data-fix="' + fix + '">' + (fix === 'out' ? 'Switch to \u201cAlready out\u201d' : 'Switch to \u201cStill in\u201d') + '</button>' : '');
    err.hidden = false;
  }
  function wizNext() {
    const q = QS[W.i], d = W.d;
    if (q.kind === 'radio' && !d[q.id]) return wizFail('Pick one to keep going.');
    if (q.kind === 'date') {
      const m = +$('#q-m').value, dd = +$('#q-d').value, y = +$('#q-y').value;
      if (!m || !dd || !y) return wizFail('Pick the month, day and year.');
      const dt = new Date(y, m - 1, dd);
      if (dt.getMonth() !== m - 1) return wizFail('That date does not exist. Check the day.');
      d.date = ymd(dt);
      const k = diff(dt, today0());
      if (d.status === 'in' && k < 0) return wizFail('That date has already passed. If you are already out, switch your first answer.', 'out');
      if (d.status === 'out' && k > 0) return wizFail('That date is still ahead. If you are still in, switch your first answer.', 'in');
    }
    if (q.kind === 'select') { d.state = $('#q-state').value; if (!d.state) return wizFail('Choose a state, or \u201cOutside the U.S.\u201d at the bottom of the list.'); }
    if (W.i < QS.length - 1) { W.i++; renderWiz(true); window.scrollTo(0, 0); return; }
    S.answers = { status: d.status, type: d.type, date: d.date, state: d.state, tags: d.tags.slice() };
    S.example = false; save(); showPlan(true);
  }
  function showWiz(atStart) {
    $('#plan').hidden = true; $('#wiz').hidden = false;
    if (atStart) W.i = 0;
    const a = S.answers || {};
    W.d = { status: a.status || null, type: a.type || null, date: a.date || null, state: a.state || null, tags: (a.tags || []).slice() };
    renderWiz(!!S.answers); window.scrollTo(0, 0);
  }
  function showPlan(focus) {
    $('#wiz').hidden = true; $('#plan').hidden = false;
    renderPlan(); window.scrollTo(0, 0);
    if (focus) $('#plan-h').focus();
  }

  /* ---------- the worked example ---------- */
  const exAnswers = () => ({ status: 'out', type: 'separate', date: ymd(addDays(today0(), -158)), state: 'WA', tags: ['school', 'jobs'] });
  const exAppts = () => [
    { id: 'ex1', type: 'cp', date: ymd(addDays(today0(), 9)), time: '09:30', where: 'VA claim exam office', notes: '' },
    { id: 'ex2', type: 'school', date: ymd(addDays(today0(), 20)), time: '13:00', where: 'Campus veterans office', notes: 'Bring my COE' }
  ];
  let kept = null;
  function enterExample() {
    if (!S.example) kept = { answers: S.answers, done: S.done, appts: S.appts };
    S.example = true; S.answers = exAnswers(); S.done = { login: true, dd214: true }; S.appts = exAppts();
    showPlan(true);
  }
  function leaveExample() {
    S.example = false;
    if (kept) { S.answers = kept.answers; S.done = kept.done; S.appts = kept.appts; }
    kept = null;
    try { if (location.hash === '#example') history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* ignore */ }
    if (S.answers) showPlan(true); else showWiz(true);
  }
  function renderPreview() {
    const el = $('#preview'); if (!el) return;
    S.example = true; S.answers = exAnswers(); S.done = { login: true, dd214: true }; S.appts = exAppts();
    const P = build(S.answers); S.P = P;
    el.innerHTML = '<p class="lab">Live example: a soldier who separated about 5 months ago, lives in Washington, and wants school and a job. Dates move with today\u2019s date; the appointments are samples.</p>' +
      '<div class="row1"><section class="nextup" id="pv-next" aria-label="Next up"></section><section class="tl" id="pv-tl" aria-label="Deadline line"></section></div>';
    renderNext(P, $('#pv-next'), true); renderTL(P, $('#pv-tl'));
    el.hidden = false;
  }

  /* ---------- wiring ---------- */
  function onClick(e) {
    const b = e.target.closest('button, a');
    if (!b) { if (e.target.id === 'sheet') closeSheet(); return; }
    const id = b.id;
    if (b.closest('.size') && b.dataset.size) return setSize(b.dataset.size);
    if (b.classList.contains('term')) { const k = b.dataset.term; return openSheet(k, '<p>' + esc(D.words[k] || '') + '</p>' + ($('#words') ? '<p class="small"><a href="#words" data-closesheet>See all the words to know</a></p>' : ''), b); }
    if (b.hasAttribute('data-closesheet')) return closeSheet();
    if (id === 'sheet-x') return closeSheet();
    if (id === 'help-open') return openSheet('Phone numbers and help', helpHTML(S.answers && !S.example ? ctxOf(S.answers) : null), b);
    if (b.hasAttribute('data-ics')) return download(pending.name, pending.ics);
    if (b.hasAttribute('data-copy')) {
      const out = $('#copied');
      try { navigator.clipboard.writeText(pending.copy).then(() => { out.textContent = 'Copied. Paste the dates anywhere you like.'; }, () => { out.textContent = 'Could not copy here. The dates are listed above.'; }); }
      catch (err) { out.textContent = 'Could not copy here. The dates are listed above.'; }
      return;
    }
    if (!$('#plan')) return;
    if (b.dataset.done) return toggleDone(b.dataset.done);
    if (b.dataset.cal) { const x = S.P.list.find(y => y.it.id === b.dataset.cal); if (x) calSheet(itemEvents(x, S.P.c), 'Add to your calendar', b); return; }
    if (b.dataset.addappt) return openApptForm(b.dataset.addappt);
    if (b.dataset.apcal) { const a = S.appts.find(y => y.id === b.dataset.apcal); if (a) calSheet([apptEvent(a)], 'Add this appointment to your calendar', b); return; }
    if (b.dataset.apdel) {
      const a = S.appts.find(y => y.id === b.dataset.apdel); if (!a) return;
      return openSheet('Remove this appointment?', '<p>' + esc(D.appts[a.type].t) + ', ' + esc(fmtL(parseYMD(a.date))) + '.</p><div class="sheet-acts"><button type="button" class="btn" data-apyes="' + esc(a.id) + '">Yes, remove it</button></div>', b);
    }
    if (b.dataset.apyes) { S.appts = S.appts.filter(y => y.id !== b.dataset.apyes); save(); closeSheet(); renderAppts(); renderTL(S.P, $('#tl')); say('Appointment removed.'); return; }
    switch (id) {
      case 'wiz-back': W.i = Math.max(0, W.i - 1); renderWiz(true); return;
      case 'wiz-example': return enterExample();
      case 'wiz-fix': W.d.status = b.dataset.fix; renderWiz(false); return wizNext();
      case 'edit-answers': if (S.example) leaveExample(); else showWiz(true); return;
      case 'ex-leave': return leaveExample();
      case 'view-date': S.view = 'date'; save(); return renderGroups();
      case 'view-agency': S.view = 'agency'; save(); return renderGroups();
      case 'print-btn': try { window.print(); } catch (err) { /* blocked */ } return;
      case 'cal-all-top':
      case 'cal-all': {
        const evs = []; S.P.list.filter(x => !isDone(x)).forEach(x => itemEvents(x, S.P.c).forEach(ev => evs.push(ev)));
        S.appts.filter(a => diff(parseYMD(a.date), today0()) >= 0).forEach(a => evs.push(apptEvent(a)));
        evs.sort((p, q) => p.date - q.date);
        if (!evs.length) return openSheet('No dates to add', '<p>None of your open steps have dates coming up, and you have no upcoming appointments.</p>', b);
        return calSheet(evs, 'Add all ' + evs.length + ' dates to your calendar', b);
      }
      case 'ap-toggle': return $('#ap-form').hidden ? openApptForm('') : closeApptForm();
      case 'ap-cancel': return closeApptForm();
      case 'switch-out': S.answers.status = 'out'; save(); return renderPlan();
      case 'erase': return openSheet('Erase everything?', '<p>This removes your answers, done marks and appointments from this browser. It can\u2019t be undone.</p><div class="sheet-acts"><button type="button" class="btn" id="erase-yes">Yes, erase it all</button></div>', b);
      case 'erase-yes':
        try { localStorage.removeItem(KEY); } catch (err) { /* ignore */ }
        S.answers = null; S.done = {}; S.appts = []; S.view = 'date'; S.hideDone = false; S.example = false; kept = null;
        closeSheet(); showWiz(true); say('Everything was erased.'); return;
    }
  }
  function onChange(e) {
    const t = e.target;
    if (t.name && t.name.indexOf('q-') === 0 && W.d) {
      const key = t.name.slice(2);
      if (t.type === 'radio') { W.d[key] = t.value; $$('input[name="' + t.name + '"]').forEach(r => r.closest('.opt').classList.toggle('on', r.checked)); }
      if (t.type === 'checkbox') {
        const i = W.d.tags.indexOf(t.value);
        if (t.checked && i < 0) W.d.tags.push(t.value);
        if (!t.checked && i > -1) W.d.tags.splice(i, 1);
        t.closest('.opt').classList.toggle('on', t.checked);
      }
      const err = $('#wiz-err'); if (err) err.hidden = true;
    }
    if (t.id === 'hide-done') { S.hideDone = t.checked; save(); renderGroups(); }
    if (t.type === 'checkbox' && t.dataset.done && S.P) { if (!!S.done[t.dataset.done] !== t.checked) toggleDone(t.dataset.done); }
  }
  function onSubmit(e) {
    if (e.target.id === 'wiz-form') { e.preventDefault(); wizNext(); }
    if (e.target.id === 'ap-form') { e.preventDefault(); saveAppt(); }
  }
  function onKey(e) {
    if ($('#sheet') && !$('#sheet').hidden) {
      if (e.key === 'Escape') { e.preventDefault(); closeSheet(); return; }
      if (e.key === 'Tab') {
        const f = $$('#sheet a[href], #sheet button, #sheet h2[tabindex]').filter(x => x.offsetParent !== null);
        if (!f.length) return;
        const first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }
  }

  function init() {
    // Opened from the presentation slide: offer a one-tap way back to it.
    try {
      if (new URLSearchParams(location.search).get('from') === 'slide') {
        const tools = document.querySelector('.top .tools');
        if (tools && !document.getElementById('to-slide')) {
          const b = document.createElement('a');
          b.id = 'to-slide'; b.className = 'btn plain'; b.href = 'presentation.html';
          b.innerHTML = '<svg aria-hidden="true"><use href="#i-back"/></svg>Back to slide';
          tools.insertBefore(b, tools.firstChild);
        }
      }
    } catch (e) { /* ignore */ }
    let z = '0'; try { z = localStorage.getItem(SKEY) || '0'; } catch (e) { /* ignore */ }
    setSize(z);
    document.addEventListener('click', onClick);
    document.addEventListener('change', onChange);
    document.addEventListener('submit', onSubmit);
    document.addEventListener('keydown', onKey);
    window.addEventListener('beforeprint', () => $$('details.how').forEach(d => { d.dataset.was = d.open ? '1' : ''; d.open = true; }));
    window.addEventListener('afterprint', () => $$('details.how').forEach(d => { d.open = d.dataset.was === '1'; }));
    if (document.body.dataset.page === 'home') { renderPreview(); return; }
    load(); renderWords();
    $('#ap-type').innerHTML = '<option value="">Choose one</option>' + Object.keys(D.appts).map(k => '<option value="' + k + '">' + esc(D.appts[k].t) + '</option>').join('');
    window.addEventListener('hashchange', () => { if (location.hash === '#example') enterExample(); });
    if (location.hash === '#example') enterExample();
    else if (S.answers) showPlan(false);
    else showWiz(true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
