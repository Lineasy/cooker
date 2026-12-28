/* Logique partagée : réglages, objectifs, moments de la journée, feu du matin, bilans. */
(function (root) {
  /* Teintes des objectifs, vérifiées sur fond noir (contraste et daltonisme). L'ordre compte. */
  const COLORS = ['#00AFC4', '#F0386B', '#8F6BFF', '#C98500', '#4D8DFF', '#1FA866', '#D55BB0'], ONCE = '#8B96A3', MAX = 7;
  const PRESETS = [
    { id: 'renfo', name: 'Renforcement musculaire', mode: 'min', target: 60 }, { id: 'muay', name: 'Muay Thai', mode: 'min', target: 60 },
    { id: 'yoga', name: 'Yoga', mode: 'min', target: 20 }, { id: 'lecture', name: 'Lecture', mode: 'min', target: 20 },
    { id: 'course', name: 'Course', mode: 'min', target: 45 }, { id: 'prot', name: 'Protéines', mode: 'ok', target: 0 }
  ];
  const DEFAULTS = {
    a: { name: 'Profil 1', wake: 420, bed: 1350, garmin: true, raceName: '', raceDate: '', start: ['renfo', 'muay', 'yoga', 'lecture'] },
    b: { name: 'Profil 2', wake: 420, bed: 1350, garmin: false, raceName: '', raceDate: '', start: ['renfo', 'yoga', 'lecture'] }
  };
  const mod = m => ((m % 1440) + 1440) % 1440;
  const hm = m => { m = mod(m); return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0'); };
  const parseHm = s => { const [h, m] = String(s).split(':').map(Number); return mod(h * 60 + (m || 0)); };
  const dur = m => { m = Math.abs(Math.round(m)); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0'); };
  const gap = (x, y) => { const d = mod(x - y); return d > 720 ? d - 1440 : d; };
  const mins = d => d.getHours() * 60 + d.getMinutes();
  const key = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const unkey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d, 12); };
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);
  const dow = d => (d.getDay() + 6) % 7;
  /* La journée d'une personne commence 90 min avant son réveil : à 0 h 30, on est encore « hier ». */
  const logicalDay = (now, p) => addDays(now, mins(now) < Math.max(0, p.wake - 90) ? -1 : 0);
  function phase(now, p) {
    const since = mod(mins(now) - (p.wake - 90)), evening = mod(p.bed - 240 - (p.wake - 90));
    if (since < Math.min(450, evening)) return 'matin';
    return since >= evening ? 'soir' : 'jour';
  }
  const slept = l => mod(l.wake - l.bed);

  /* Règle simple et lisible, PAS un score validé scientifiquement (voir README). */
  function readiness(l, vg) {
    if (l.form === 'mal') return { color: 'rouge', why: ['malade ou douleur'], tip: 'Repos. Si ça dure ou si c’est fort, vois un médecin.' };
    let n = 0; const why = [], s = slept(l);
    if (s < 420) { n += s < 360 ? 2 : 1; why.push('nuit de ' + dur(s)); }
    if (l.form === 'vide') { n += 2; why.push('tu te sens vidé'); }
    if (l.form === 'moyen') { n += 1; why.push('forme moyenne'); }
    if (l.hrv === 'bas') { n += 1; why.push('VFC basse'); }
    if (vg && vg.slow) { n += 1; why.push('réflexes ' + Math.round(vg.pct) + ' % plus lents'); }
    const color = n >= 3 ? 'rouge' : n === 2 ? 'orange' : 'vert';
    return { color, why: why.length ? why : ['bonne nuit, bonne forme'], tip: { vert: 'Sport comme prévu.', orange: 'Sport oui, mais plus court et plus facile.', rouge: 'Sport facile 20 à 30 min, ou repos.' }[color] };
  }
  const daysTo = (iso, day) => {
    const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(iso || ''); if (!m) return null;
    return Math.round((Date.UTC(+m[1], m[2] - 1, +m[3]) - Date.UTC(day.getFullYear(), day.getMonth(), day.getDate())) / 864e5);
  };

  /* Objectif : { id, name, mode: 'min'|'ok', target, days: [lun..dim], color, since, off, once, doneOn } */
  const newGoal = (o, color, day) => Object.assign({ mode: 'ok', target: 0, days: [0, 0, 0, 0, 0, 0, 0], color, since: key(day), off: '' }, o);
  const starter = (id, day) => DEFAULTS[id].start.map(g => { const i = PRESETS.findIndex(p => p.id === g); return newGoal(Object.assign({}, PRESETS[i]), i, day); });
  const active = goals => goals.filter(g => !g.off && !g.once);
  const freeColor = (goals, wish) => { const used = active(goals).map(g => g.color); return wish >= 0 && !used.includes(wish) ? wish : COLORS.findIndex((_, i) => !used.includes(i)); };
  const scheduled = (g, d) => g.once ? g.once === key(d) : !!g.days[dow(d)] && key(d) >= g.since && (!g.off || key(d) < g.off);
  /* Ce qu'on affiche un jour donné : le prévu, le libre, et les tâches ponctuelles pas encore faites. */
  function today(goals, day, due) {
    const k = key(day), rank = g => (due ? due.includes(g.id) : scheduled(g, day)) ? 0 : g.once ? 1 : 2;
    return goals.filter(g => g.once ? (g.doneOn ? g.doneOn === k : g.once <= k && !g.off) : !g.off)
      .sort((x, y) => rank(x) - rank(y));
  }
  function progress(goals, l, day) {
    const list = today(goals, day, l.due), g = l.g || {}, done = list.filter(x => g[x.id]).length;
    const total = list.filter(x => g[x.id] || x.once || (l.due ? l.due.includes(x.id) : scheduled(x, day))).length;
    return { done, total };
  }

  const MONTHS = ['janv.', 'févr.', 'mars', 'avril', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'], DAYS = ['lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.', 'dim.'];
  function range(kind, off, day) {
    const y = day.getFullYear(), m = day.getMonth(), D = (a, b, c) => new Date(a, b, c, 12), short = d => d.getDate() + ' ' + MONTHS[d.getMonth()];
    const span = (from, n, lab) => Array.from({ length: n }, (_, i) => { const d = addDays(from, i); return { from: key(d), to: key(d), label: lab(d, i), full: DAYS[dow(d)] + ' ' + short(d) }; });
    const months = (y0, m0, n) => Array.from({ length: n }, (_, i) => { const a = D(y0, m0 + i, 1); return { from: key(a), to: key(D(y0, m0 + i + 1, 0)), label: MONTHS[a.getMonth()], full: MONTHS[a.getMonth()] + ' ' + a.getFullYear() }; });
    let b, label;
    if (kind === 'semaine') { const s = addDays(day, -dow(day) + 7 * off); b = span(s, 7, d => DAYS[dow(d)]); label = short(s) + ' – ' + short(addDays(s, 6)); }
    else if (kind === 'mois') { const s = D(y, m + off, 1), n = D(y, m + off + 1, 0).getDate(); b = span(s, n, (d, i) => i % 5 === 0 ? String(i + 1) : ''); label = MONTHS[s.getMonth()] + ' ' + s.getFullYear(); }
    else if (kind === 'ytd') { b = months(y + off, 0, 12); label = off ? 'Année ' + (y + off) : 'Depuis le 1er janvier ' + y; }
    else { b = months(y, m - 11 + 12 * off, 12); label = b[0].full + ' – ' + b[11].full; }
    return { buckets: b, from: b[0].from, to: b[b.length - 1].to, label };
  }
  function stats(logs, goals, r, day) {
    const end = r.to < key(day) ? r.to : key(day), out = { count: 0, min: 0, planned: 0, kept: 0, days: 0, streak: 0, sleep: null, energy: null, vigil: null, byGoal: {}, buckets: r.buckets.map(b => ({ label: b.label, full: b.full, count: {}, min: {} })) };
    const byId = {}; goals.forEach(g => { byId[g.id] = g; });
    const row = id => out.byGoal[id] || (out.byGoal[id] = { count: 0, min: 0, planned: 0, kept: 0 });
    let i = 0, run = 0, sl = 0, sn = 0, en = 0, eN = 0, vs = 0, vN = 0;
    for (let d = unkey(r.from); key(d) <= end; d = addDays(d, 1)) {
      const k = key(d), l = logs[k] || {}, done = l.g || {}, due = l.due || goals.filter(g => scheduled(g, d)).map(g => g.id);
      while (k > r.buckets[i].to) i++;
      let any = false;
      for (const id of Object.keys(done)) if (done[id] && byId[id]) {
        const g = byId[id], rid = g.once ? '_once' : id, m = g.mode === 'min' ? done[id] : 0, B = out.buckets[i];
        any = true; out.count++; out.min += m; row(rid).count++; row(rid).min += m;
        B.count[rid] = (B.count[rid] || 0) + 1; B.min[rid] = (B.min[rid] || 0) + m;
      }
      for (const id of due) if (byId[id]) {
        const g = byId[id], rid = g.once ? '_once' : id, ok = !!done[id];
        if (k === key(day) && !ok) continue; /* aujourd'hui n'est pas encore raté */
        out.planned++; row(rid).planned++; if (ok) { out.kept++; row(rid).kept++; }
      }
      if (any) { out.days++; run++; } else if (k !== key(day)) run = 0;
      out.streak = Math.max(out.streak, run);
      if (l.night) { sl += slept(l); sn++; } if (l.energy) { en += +l.energy; eN++; } if (l.v) { vs += l.v; vN++; }
    }
    if (sn) out.sleep = sl / sn; if (eN) out.energy = en / eN; if (vN) out.vigil = vs / vN;
    return out;
  }

  /* ---------- Vigilance : toujours comparée à soi-même, jamais à une norme ---------- */
  const median = a => { const s = a.slice().sort((x, y) => x - y), n = s.length; return n ? (s[n >> 1] + s[(n - 1) >> 1]) / 2 : 0; };
  const NEED = 5;
  function vigil(log, day) {
    const past = []; for (let i = 1; i <= 60 && past.length < 14; i++) { const l = log[key(addDays(day, -i))]; if (l && l.v) past.push(l.v); }
    const v = (log[key(day)] || {}).v || 0, n = past.length, base = n >= NEED ? median(past) : 0, mad = median(past.map(x => Math.abs(x - base))) * 1.4826;
    return { v, n, base, need: NEED, pct: base && v ? (v / base - 1) * 100 : 0, slow: !!(base && v && v > base + Math.max(base * .08, 1.5 * mad)) };
  }
  /* times : temps de réponse en ms. Moyenne des vitesses (1/temps), l'indicateur recommandé pour ce type de test. */
  const pvtScore = times => ({ ms: Math.round(times.length / times.reduce((t, x) => t + 1 / x, 0)), lapses: times.filter(x => x > 500).length });

  /* ---------- Labo : essai randomisé sur une seule personne ----------
     { id, a: objectif testé ou 'bed', b: objectif comparé ou '', out: 'v'|'e'|'s'|'b', start, seq: '0110…' }
     Le jour J suit le tirage ; l'effet est mesuré à J+1. */
  const OUT = {
    v: { name: 'mes réflexes du lendemain', need: 'le test du matin', min: b => b * .05, sign: -1, fmt: x => Math.round(Math.abs(x)) + ' ms' },
    e: { name: 'mon énergie du lendemain', need: 'ton énergie le soir', min: () => .5, sign: 1, fmt: x => Math.abs(x).toFixed(1).replace('.', ',') + ' point' },
    s: { name: 'ma durée de sommeil', need: 'ta nuit', min: () => 15, sign: 1, fmt: x => dur(x) },
    b: { name: 'mon heure d’endormissement', need: 'ta nuit', min: () => 15, sign: -1, fmt: x => dur(x) }
  };
  function draw(n, rnd) { let s = ''; while (s.length < n) { const b = [0, 0, 1, 1]; for (let i = 3; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; } s += b.join(''); } return s.slice(0, n); }
  const newLab = (o, day, rnd) => ({ id: o.id, a: o.a, b: o.b || '', out: o.out, start: key(addDays(day, 1)), seq: draw(28, rnd || Math.random) });
  const between = (k1, k2) => Math.round((unkey(k2) - unkey(k1)) / 864e5);
  function arm(lab, day) { if (!lab || lab.stop) return null; const i = between(lab.start, key(day)); return i >= 0 && i < lab.seq.length ? +lab.seq[i] : null; }
  const over = (lab, day) => !!lab.stop || between(lab.start, key(day)) > lab.seq.length;
  const running = (labs, day) => labs.find(x => !over(x, day)) || null;
  const outcome = (lab, log, p, d) => { const n = log[key(addDays(d, 1))]; if (!n) return null; return lab.out === 'v' ? n.v || null : lab.out === 'e' ? +n.energy || null : n.night ? (lab.out === 's' ? slept(n) : gap(n.bed, p.bed)) : null; };
  function followed(lab, log, p, d, x) {
    if (lab.a === 'bed') { const n = log[key(addDays(d, 1))]; return n && n.night ? (gap(n.bed, p.bed) <= -15) === !!x : null; }
    const g = (log[key(d)] || {}).g || {}; return lab.b ? !!g[x ? lab.a : lab.b] && !g[x ? lab.b : lab.a] : !!g[lab.a] === !!x;
  }
  function result(lab, log, p, day) {
    const obs = []; let ok = 0, seen = 0, skip = 0;
    for (let i = 0; i < lab.seq.length; i++) {
      const d = addDays(unkey(lab.start), i); if (key(d) >= key(day)) break;
      if ((log[key(d)] || {}).lx) { skip++; continue; } /* jour mis en pause le matin, avant toute consigne suivie */
      const x = +lab.seq[i], f = followed(lab, log, p, d, x), y = outcome(lab, log, p, d);
      if (f !== null) { seen++; if (f) ok++; } if (y !== null) obs.push({ x, y, b: i >> 2 });
    }
    const A = obs.filter(o => o.x).map(o => o.y), B = obs.filter(o => !o.x).map(o => o.y), avg = a => a.reduce((t, x) => t + x, 0) / a.length;
    const r = { done: over(lab, day), day: Math.min(lab.seq.length, Math.max(0, between(lab.start, key(day)) + 1)), len: lab.seq.length, nA: A.length, nB: B.length, keep: seen ? ok / seen : 0, skip, verdict: 'court' };
    if (!r.done) return r;
    if (A.length < 8 || B.length < 8) return r;
    if (r.keep < .7) { r.verdict = 'suivi'; return r; }
    const vr = (a, m) => a.reduce((t, x) => t + (x - m) ** 2, 0) / (a.length - 1), mA = avg(A), mB = avg(B), diff = r.diff = mA - mB, se = Math.sqrt(vr(A, mA) / A.length + vr(B, mB) / B.length);
    r.mA = mA; r.mB = mB; r.lo = diff - 2.06 * se; r.hi = diff + 2.06 * se;
    /* Test de permutation : on rejoue le tirage au sort, à l'intérieur de chaque bloc de 4 jours. */
    let seed = 12345, hit = 0; const N = 2000, rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, blocks = {};
    obs.forEach(o => (blocks[o.b] = blocks[o.b] || []).push(o));
    for (let k = 0; k < N; k++) {
      let sA = 0, sB = 0;
      for (const b in blocks) { const L = blocks[b], X = L.map(o => o.x); for (let i = X.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)), t = X[i]; X[i] = X[j]; X[j] = t; } L.forEach((o, i) => { if (X[i]) sA += o.y; else sB += o.y; }); }
      if (Math.abs(sA / A.length - sB / B.length) >= Math.abs(diff) - 1e-9) hit++;
    }
    r.p = (hit + 1) / (N + 1);
    const m = OUT[lab.out].min(mB);
    r.verdict = r.p < .05 ? (diff * OUT[lab.out].sign > 0 ? 'mieux' : 'moins') : r.lo > -m && r.hi < m ? 'nul' : 'flou';
    return r;
  }
  /* Ce que le labo change au programme du jour. */
  function dueToday(goals, lab, l, day) {
    let due = goals.filter(g => scheduled(g, day)).map(g => g.id); const x = l.lx ? null : arm(lab, day);
    if (x === null || lab.a === 'bed') return due;
    const on = x ? lab.a : lab.b, off = x ? lab.b : lab.a; due = due.filter(i => i !== off); if (on && !due.includes(on)) due.push(on);
    return due;
  }

  /* ---------- Anti-décrochage : dans quelle situation un objectif saute-t-il ? ---------- */
  const FULL = ['le lundi', 'le mardi', 'le mercredi', 'le jeudi', 'le vendredi', 'le samedi', 'le dimanche'];
  function drops(goals, log, day) {
    const vs = Object.keys(log).filter(k => log[k].v).slice(-60).map(k => log[k].v), vm = vs.length >= NEED ? median(vs) : 0;
    const situ = (l, d, prevMiss) => { const s = [dow(d)]; if (l.night && slept(l) < 420) s.push('nuit'); if (l.form === 'vide' || l.form === 'moyen') s.push('forme'); if (vm && l.v > vm * 1.08) s.push('vig'); if (prevMiss) s.push('veille'); return s; };
    const name = s => typeof s === 'number' ? FULL[s] : { nuit: 'après une nuit de moins de 7 h', forme: 'quand ta forme est moyenne ou basse', vig: 'quand tes réflexes sont lents', veille: 'juste après un oubli' }[s], out = [];
    for (const g of active(goals)) {
      const T = {}; let n = 0, miss = 0, prev = false;
      for (let i = 60; i > 0; i--) {
        const d = addDays(day, -i), l = log[key(d)]; if (!l || !filled(l)) continue; /* app pas utilisée ce jour-là : on n'en déduit rien */
        if (!(l.due ? l.due.includes(g.id) : scheduled(g, d))) continue;
        const bad = !(l.g || {})[g.id]; n++; if (bad) miss++;
        for (const s of situ(l, d, prev)) { const t = T[s] = T[s] || { n: 0, m: 0 }; t.n++; if (bad) t.m++; } prev = bad;
      }
      if (n < 8 || miss < 3) continue;
      let best = null; for (const s of Object.keys(T)) { const t = T[s], rest = n - t.n; if (t.n < 4 || t.m < 3 || rest < 4) continue; const gapR = t.m / t.n - (miss - t.m) / rest; if (gapR >= .3 && (!best || gapR > best.gap)) best = { s: /^\d$/.test(s) ? +s : s, n: t.n, miss: t.m, gap: gapR }; }
      if (!best && miss / n >= .5) best = { s: '', n, miss, gap: 0 };
      if (best) out.push({ g, n: best.n, miss: best.miss, label: best.s === '' ? 'en général' : name(best.s), now: best.s === '' || situ(log[key(day)] || {}, day, prev).includes(best.s) });
    }
    return out;
  }
  const mini = g => Math.max(5, Math.round(g.target / 20) * 5);
  /* Avant / après la mise en place d'un plan « si… alors… ». */
  function planEffect(g, log, day) {
    const r = { b: 0, bk: 0, a: 0, ak: 0 }; if (!g.cueOn) return r;
    for (let i = 60; i > 0; i--) { const d = addDays(day, -i), k = key(d), l = log[k]; if (!l || !filled(l) || !(l.due ? l.due.includes(g.id) : scheduled(g, d))) continue; const ok = !!(l.g || {})[g.id]; if (k < g.cueOn) { r.b++; if (ok) r.bk++; } else { r.a++; if (ok) r.ak++; } }
    return r;
  }

  function clean(c) {
    const out = {}, t = (v, n) => String(v == null ? '' : v).slice(0, n), time = (v, x) => Number.isFinite(v) ? mod(Math.round(v)) : x;
    for (const id of ['a', 'b']) {
      const d = DEFAULTS[id], s = (c && c[id]) || {};
      out[id] = { name: t(s.name, 16).trim() || d.name, wake: time(s.wake, d.wake), bed: time(s.bed, d.bed), garmin: s.garmin == null ? d.garmin : !!s.garmin, raceName: t(s.raceName == null ? d.raceName : s.raceName, 24), raceDate: t(s.raceDate == null ? d.raceDate : s.raceDate, 10) };
    }
    return out;
  }
  /* Ouvre l'ancien format (v1) sans perdre les nuits ni les séances déjà notées. */
  function migrate(s, day) {
    const st = { sent: s && s.sent, cfg: clean(s && s.cfg), goals: {}, log: { a: {}, b: {} }, labs: { a: [], b: [] } };
    const map = { 'Muscu': 'renfo', 'Muay Thai': 'muay', 'Course': 'course', 'Mobilité': 'yoga', 'Boxe': 'muay' };
    for (const id of ['a', 'b']) {
      if (s && s.labs && Array.isArray(s.labs[id])) st.labs[id] = s.labs[id];
      const log = st.log[id] = ((s && s.log) || {})[id] || {};
      if (s && s.goals && Array.isArray(s.goals[id])) { st.goals[id] = s.goals[id]; continue; }
      const goals = st.goals[id] = starter(id, day), week = ((((s && s.cfg) || {})[id]) || {}).week || [];
      const need = g => { if (!goals.some(x => x.id === g)) goals.push(newGoal(Object.assign({}, PRESETS.find(p => p.id === g)), freeColor(goals), day)); };
      for (const k of Object.keys(log)) {
        const l = log[k], g = map[week[dow(unkey(k))]];
        if (l.done === 'oui' && g) { need(g); (l.g = l.g || {})[g] = PRESETS.find(p => p.id === g).target; }
        if (l.prot === 'oui') { need('prot'); (l.g = l.g || {}).prot = 1; }
        delete l.done; delete l.prot; delete l.prep;
      }
    }
    return st;
  }
  const encode = c => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(c)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const decode = s => { try { return clean(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))))); } catch (e) { return null; } };
  /* ---------- Sauvegarde compacte : une dizaine d'octets par jour et par personne ---------- */
  const E0 = Date.UTC(2020, 0, 1), dn = k => { if (!k) return 0; const [y, m, d] = k.split('-').map(Number); return Math.round((Date.UTC(y, m - 1, d) - E0) / 864e5); };
  const nd = n => n > 0 && n < 40000 ? new Date(E0 + n * 864e5).toISOString().slice(0, 10) : '';
  const FORMS = ['', 'bien', 'moyen', 'vide', 'mal'], HRV = ['', 'ok', 'bas', 'na'];
  const filled = l => !!(l && (l.night || l.form || l.energy || l.v || l.plan != null || Object.keys(l.g || {}).length));
  const def = g => { const a = [g.id, g.name, g.mode === 'min' ? 1 : 0, g.target || 0, g.days.reduce((t, x, i) => t | (x ? 1 << i : 0), 0), g.color, dn(g.since), dn(g.off), dn(g.once), dn(g.doneOn), g.cue || '', dn(g.cueOn)]; while (!a[a.length - 1]) a.pop(); return a; };
  const undef = a => {
    if (!Array.isArray(a) || !/^\w{1,24}$/.test(a[0])) return null;
    const n = (i, max) => Math.min(max, Math.max(0, Math.round(+a[i]) || 0)), g = { id: a[0], name: String(a[1] || '').slice(0, 40) || 'Sans nom', mode: a[2] ? 'min' : 'ok', target: n(3, 600), days: [0, 1, 2, 3, 4, 5, 6].map(i => n(4, 127) >> i & 1), color: n(5, COLORS.length - 1), since: nd(n(6, 39999)) || '2020-01-02', off: nd(n(7, 39999)) };
    if (n(8, 39999)) g.once = nd(n(8, 39999)); if (n(9, 39999)) g.doneOn = nd(n(9, 39999));
    if (a[10]) { g.cue = String(a[10]).slice(0, 40); g.cueOn = nd(n(11, 39999)); }
    return g;
  };
  const labs = (st, p) => (st.labs && st.labs[p]) || [], labDef = x => [x.id, x.a, x.b, x.out, dn(x.start), x.seq, x.seen ? 1 : 0, x.stop ? 1 : 0];
  const labUndef = a => { if (!Array.isArray(a) || !/^\w{1,24}$/.test(a[0]) || !/^\w{1,24}$/.test(a[1]) || !/^\w{0,24}$/.test(a[2]) || !OUT[a[3]] || !/^[01]{4,60}$/.test(a[5]) || !nd(+a[4])) return null; const x = { id: a[0], a: a[1], b: a[2], out: a[3], start: nd(+a[4]), seq: a[5] }; if (a[6]) x.seen = 1; if (a[7]) x.stop = 1; return x; };
  const utf = s => new TextEncoder().encode(s), b64 = b => { let s = ''; for (const x of b) s += String.fromCharCode(x); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  function packOne(st, list, first) {
    const P = ['a', 'b'], need = { a: new Set(), b: new Set() }, by = {};
    for (const p of P) { by[p] = new Map(st.goals[p].map(g => [g.id, g])); if (first) for (const g of st.goals[p]) if (!g.once || !g.doneOn) need[p].add(g.id); }
    for (const e of list) for (const id of Object.keys(e.l.g || {}).concat(e.l.due || [])) if (by[e.p].has(id)) need[e.p].add(id);
    const ids = P.map(p => [...need[p]]), h = { i: ids, d: P.map((p, i) => ids[i].map(x => by[p].get(x)).filter(g => first || g.once).map(def)) };
    if (first && P.some(p => labs(st, p).length)) h.l = P.map(p => labs(st, p).map(labDef));
    if (first) h.c = P.map(p => { const c = st.cfg[p]; return [c.name, c.wake, c.bed, +c.garmin, c.raceName, c.raceDate]; });
    const hb = utf(JSON.stringify(h)), o = [1, hb.length >> 8, hb.length & 255, ...hb];
    for (const { p, k, l } of list) {
      const pi = P.indexOf(p), T = ids[pi], n = dn(k), g = l.g || {}, w = Math.ceil(T.length / 8);
      const mask = f => { for (let j = 0; j < w; j++) { let b = 0; for (let i = 0; i < 8; i++) if (T[j * 8 + i] && f(T[j * 8 + i])) b |= 1 << i; o.push(b); } };
      o.push(pi << 7 | n >> 8, n & 255, (l.night ? 1 : 0) | Math.max(0, FORMS.indexOf(l.form || '')) << 1 | (+l.energy || 0) << 4, Math.max(0, HRV.indexOf(l.hrv || '')) | (l.plan != null ? 4 : 0) | (l.v ? 8 : 0) | (l.lx ? 16 : 0));
      if (l.night) o.push(l.bed >> 4, (l.bed & 15) << 4 | l.wake >> 8, l.wake & 255);
      if (l.plan != null) o.push(l.plan >> 8, l.plan & 255);
      if (l.v) o.push(l.v >> 8 & 255, l.v & 255, Math.min(255, l.vl || 0));
      mask(x => g[x]); mask(x => (l.due || []).includes(x));
      for (const x of T) if (g[x]) o.push(g[x] < 5 ? 0 : Math.min(255, Math.round(g[x] / 5)));
    }
    return b64(o);
  }
  /* Découpe en morceaux autonomes d'au plus `limit` octets, du plus récent au plus ancien. */
  function pack(st, from, limit) {
    const all = []; for (const p of ['a', 'b']) for (const k of Object.keys(st.log[p])) if (k >= (from || '') && filled(st.log[p][k])) all.push({ p, k, l: st.log[p][k] });
    all.sort((x, y) => x.k < y.k ? 1 : x.k > y.k ? -1 : 0);
    if (!limit) return [packOne(st, all, true)];
    const once = { a: {}, b: {} }; for (const p of ['a', 'b']) for (const g of st.goals[p]) if (g.once) once[p][g.id] = utf(JSON.stringify(def(g))).length + g.id.length + 4;
    const out = []; let i = 0;
    do {
      const first = !out.length, L = []; let size = packOne(st, [], first).length * .75 + (first ? 0 : 130);
      while (i < all.length) { const e = all[i], ids = Object.keys(e.l.g || {}), c = 16 + ids.length + ids.reduce((t, x) => t + (once[e.p][x] || 0), 0); if (L.length && size + c > limit) break; size += c; L.push(e); i++; }
      out.push(packOne(st, L, first));
    } while (i < all.length);
    return out;
  }
  function unpack(s) {
    try {
      const B = Uint8Array.from(atob(String(s).trim().replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
      if (B[0] !== 1) return null;
      let i = 3 + (B[1] << 8 | B[2]); const h = JSON.parse(new TextDecoder().decode(B.slice(3, i))), P = ['a', 'b'], st = { goals: { a: [], b: [] }, log: { a: {}, b: {} }, labs: { a: [], b: [] } };
      const T = P.map((p, x) => h.i[x].map(v => { if (!/^\w{1,24}$/.test(v)) throw 0; return v; }));
      P.forEach((p, x) => { st.goals[p] = h.d[x].map(undef).filter(Boolean); });
      if (h.l) P.forEach((p, x) => { st.labs[p] = h.l[x].map(labUndef).filter(Boolean); });
      if (h.c) st.cfg = clean({ a: 0, b: 0, ...Object.fromEntries(P.map((p, x) => { const c = h.c[x]; return [p, { name: c[0], wake: c[1], bed: c[2], garmin: c[3], raceName: c[4], raceDate: c[5] }]; })) });
      while (i < B.length) {
        const x = B[i] >> 7, k = nd((B[i] & 127) << 8 | B[i + 1]), f = B[i + 2], f2 = B[i + 3], l = {}, t = T[x], w = Math.ceil(t.length / 8); i += 4;
        if (!k) return null;
        if (f & 1) { l.night = 1; l.bed = mod(B[i] << 4 | B[i + 1] >> 4); l.wake = mod((B[i + 1] & 15) << 8 | B[i + 2]); i += 3; }
        if (FORMS[f >> 1 & 7]) l.form = FORMS[f >> 1 & 7]; if (f >> 4) l.energy = String(Math.min(5, f >> 4)); if (f2 & 3) l.hrv = HRV[f2 & 3];
        if (f2 & 4) { l.plan = mod(B[i] << 8 | B[i + 1]); i += 2; }
        if (f2 & 8) { l.v = B[i] << 8 | B[i + 1]; if (B[i + 2]) l.vl = B[i + 2]; i += 3; } if (f2 & 16) l.lx = 1;
        const on = o => t.filter((_, j) => B[o + (j >> 3)] >> (j & 7) & 1), g = on(i), due = on(i + w); i += 2 * w;
        if (g.length) { l.g = {}; for (const id of g) l.g[id] = B[i++] * 5 || 1; }
        l.due = due; if (i > B.length) return null;
        st.log[P[x]][k] = l;
      }
      return st;
    } catch (e) { return null; }
  }
  /* base ← extra. win : extra remplace les jours et objectifs déjà présents (scan sur le téléphone).
     Sinon extra ne fait que combler les trous (remise sur la Nest Hub). */
  function merge(base, extra, win) {
    let added = 0;
    for (const p of ['a', 'b']) {
      const L = base.log[p], empty = !Object.keys(L).some(k => filled(L[k]));
      if (!win && empty && extra.goals[p].length) base.goals[p] = [];
      for (const g of extra.goals[p]) { const i = base.goals[p].findIndex(x => x.id === g.id); if (i < 0) base.goals[p].push(g); else if (win) base.goals[p][i] = g; }
      base.labs = base.labs || { a: [], b: [] };
      for (const x of labs(extra, p)) { const i = base.labs[p].findIndex(y => y.id === x.id); if (i < 0) base.labs[p].push(x); else if (win) base.labs[p][i] = x; }
      for (const k of Object.keys(extra.log[p])) if (win || !filled(L[k])) { if (!filled(L[k])) added++; L[k] = extra.log[p][k]; }
    }
    return added;
  }
  const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const api = { COLORS, ONCE, MAX, PRESETS, DEFAULTS, DAYS, mod, hm, parseHm, dur, gap, mins, key, unkey, addDays, dow, logicalDay, phase, slept, readiness, vigil, pvtScore, OUT, newLab, arm, over, running, result, dueToday, drops, mini, planEffect, daysTo, newGoal, starter, active, freeColor, scheduled, today, progress, range, stats, clean, migrate, filled, pack, unpack, merge, encode, decode, esc };
  if (typeof module !== 'undefined') module.exports = api; else root.Core = api;
})(this);
