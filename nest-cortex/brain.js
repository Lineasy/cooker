/* Nest Cortex : le moteur de décision. Fonctions pures, sans écran ni réseau, partagées par l'app, l'écran Nest et les tests.
   Le feu est une règle maison, pas un score validé. Sources dans le README. */
(function (root) {
'use strict';
const TYPES = { course: 'Course', renfo: 'Renforcement', combat: 'Muay thaï, boxe', yoga: 'Yoga, mobilité', velo: 'Vélo', natation: 'Natation', marche: 'Marche', hiit: 'Fractionné', autre: 'Autre sport' };
const SOURCES = { 'com.garmin.android.apps.connectmobile': 'Garmin', 'com.xiaomi.wearable': 'Xiaomi (Mi Fitness)', 'com.mi.health': 'Xiaomi (Mi Fitness)', 'com.xiaomi.hm.health': 'Zepp Life', 'com.huami.watch.hmwatchmanager': 'Zepp', manuel: 'Saisie à la main', import: 'Reçu d’un autre téléphone' };
const J = ['dim', 'lun', 'mar', 'mer', 'jeu', 'ven', 'sam'];
const p2 = n => String(n).padStart(2, '0');
const key = d => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
const unkey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const add = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const daysTo = (k, now) => { const a = unkey(k), b = add(now, 0); return Math.round((Date.UTC(a.getFullYear(), a.getMonth(), a.getDate()) - Date.UTC(b.getFullYear(), b.getMonth(), b.getDate())) / 864e5); };
const mean = a => a.reduce((s, x) => s + x, 0) / a.length;
const sd = a => { const m = mean(a); return a.length > 1 ? Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / (a.length - 1)) : 0; };
const num = x => typeof x === 'number' && isFinite(x) ? x : null;
const dur = m => { m = Math.round(m); const h = Math.floor(m / 60); return h ? `${h} h ${p2(m % 60)}` : `${m} min`; };
const clock = m => { m = ((Math.round(m) % 1440) + 1440) % 1440; return `${p2(Math.floor(m / 60))}:${p2(m % 60)}`; };
const pace = s => { s = Math.round(s); return `${Math.floor(s / 60)}:${p2(s % 60)}`; };
const fr = (n, d = 0) => n.toFixed(d).replace('.', ',');

const age = (p, now) => p.born ? now.getFullYear() - p.born : 30;
const minor = (p, now) => age(p, now) < 18;
/* Durées minimales : AASM/SRS 2015 (adultes), AASM 2016 (enfants et ados). */
const sleepMin = (p, now) => { const a = age(p, now); return a < 6 ? 600 : a < 13 ? 540 : a < 18 ? 480 : 420; };

/* Une journée = ce que dit la montre, complété ou remplacé par ce que la personne a noté. */
function dayOf(d, k) { return Object.assign({}, (d.days || {})[k], (d.man || {})[k]); }

/* Effort d'une séance, de 1 à 10. Sans note, estimation grossière d'après la FC moyenne. */
function effort(s, p, now) {
  if (num(s.rpe)) return { v: s.rpe, est: false };
  const max = p.fcmax || (208 - 0.7 * age(p, now));
  if (num(s.avg)) { const r = s.avg / max; return { v: r < .6 ? 2 : r < .7 ? 3 : r < .8 ? 5 : r < .9 ? 7 : 9, est: true }; }
  return { v: s.type === 'marche' || s.type === 'yoga' ? 2 : 4, est: true };
}
function sessions(d, p, now) {
  const rpe = d.rpe || {}, all = [...(d.ex || []), ...(d.ses || [])].filter(s => s && num(s.t) && num(s.min)).map(s => {
    const o = Object.assign({}, s, { rpe: num(rpe[s.id]) || num(s.rpe) }), e = effort(o, p, now);
    const fix = (d.typ || {})[s.id]; if (TYPES[fix]) o.type = fix; o.type = TYPES[o.type] ? o.type : 'autre'; o.eff = e.v; o.est = e.est; o.load = Math.round(e.v * o.min); o.k = key(new Date(o.t)); return o;
  });
  return all.sort((a, b) => b.t - a.t);
}

/* ---------- Sport Timer (format « sporttimer-partage », v 1) ----------
   Le timer garde le programme et le résultat des séances, Cortex l'adapte à la forme du jour. */
const KIND = { MUSCU: 'renfo', BOXE: 'combat', YOGA: 'yoga' };
/* Durée écrite dans le plan : « 50 min », « 1 h 15 », « 1h ». Rien si on ne sait pas la lire. */
function minutes(s) { s = String(s || '').toLowerCase(); let m = /(\d+)\s*h(?:\s*(\d{1,2}))?/.exec(s); if (m) return +m[1] * 60 + (+m[2] || 0); m = /(\d+)\s*(?:min|mn)/.exec(s); return m ? +m[1] : null; }
/* Le partage est relu champ par champ : rien d'inattendu n'entre dans Cortex. */
function readTimer(x) {
  if (!x || x.format !== 'sporttimer-partage' || x.v !== 1 || !x.profil || !x.profil.id) return null;
  const txt = (v, n) => String(v == null ? '' : v).slice(0, n), DAY = /^\d{4}-\d\d-\d\d$/, arr = a => Array.isArray(a) ? a : [];
  const o = { id: txt(x.profil.id, 60), name: txt(x.profil.prenom, 40), ses: [], course: null, renfo: null };
  for (const s of arr(x.seances).slice(0, 1000)) {
    if (!s || !KIND[s.type] || num(s.debutMs) === null || num(s.finMs) === null) continue;
    const min = num(s.dureeActiveSec) !== null ? s.dureeActiveSec / 60 : (s.finMs - s.debutMs) / 6e4; if (!(min >= 1 && min <= 1440)) continue;
    const e = num(s.effort); o.ses.push({ id: 't-' + txt(s.id, 60), t: s.debutMs, end: s.finMs, min, type: KIND[s.type], title: txt(s.titre, 60), rpe: e >= 1 && e <= 10 ? e : null, tk: 1 });
  }
  if (x.course) o.course = { name: txt(x.course.nom, 60), date: DAY.test(x.course.dateCourse) ? x.course.dateCourse : null, ses: arr(x.course.seances).filter(s => s && DAY.test(s.date)).slice(0, 1000).map(s => ({ id: txt(s.id, 40), k: s.date, title: txt(s.titre, 80), min: minutes(s.duree) || minutes(s.titre), rest: !!s.repos, st: s.statut })) };
  if (x.renfoSuggere && x.renfoSuggere.titre) o.renfo = { title: txt(x.renfoSuggere.titre, 60), min: num(x.renfoSuggere.dureeEstimeeSec) ? Math.round(x.renfoSuggere.dureeEstimeeSec / 60) : null };
  return o;
}
/* Réunit une personne et son timer, sans rien modifier dans ce qui est enregistré.
   Une séance vue par la montre et par le timer (la moitié de la plus courte en commun) ne compte qu'une fois : type, durée et effort du timer, cœur de la montre. */
function fuse(p, d, T, now) {
  if (!T) return { p, d };
  const rpe = Object.assign({}, d.rpe), used = new Set(), end = s => s.end || s.t + s.min * 6e4, pool = [...(d.ex || []), ...(d.ses || [])].filter(s => s && num(s.t) && num(s.min));
  const mine = T.ses.map(s => {
    const o = Object.assign({}, s), twins = pool.filter(w => Math.min(end(w), end(s)) - Math.max(w.t, s.t) >= .5 * Math.min(end(w) - w.t, end(s) - s.t));
    for (const w of twins) { used.add(w); if (num(w.avg) && !o.avg) o.avg = w.avg; if (num(rpe[w.id]) && !num(rpe[s.id])) rpe[s.id] = rpe[w.id]; if (!num(o.rpe) && num(w.rpe)) o.rpe = w.rpe; }
    delete o.end; return o;
  });
  const rest = a => (a || []).filter(s => !used.has(s)), nd = Object.assign({}, d, { ex: [...rest(d.ex), ...mine], ses: rest(d.ses), rpe }), np = Object.assign({}, p, { nextRenfo: T.renfo });
  const c = T.course;
  if (c) {
    const today = key(now), runs = new Set([...nd.ex, ...nd.ses].filter(s => s.type === 'course').map(s => key(new Date(s.t))));
    /* Sortie validée dans le timer mais absente de la montre : durée du plan, effort à noter. */
    for (const s of c.ses) if (s.st === 'DONE' && !s.rest && s.min && s.k <= today && daysTo(s.k, now) >= -60 && !runs.has(s.k)) nd.ex.push({ id: 'c-' + s.id, t: Math.min(unkey(s.k).getTime() + 432e5, now.getTime()), min: s.min, type: 'course', title: s.title, tk: 1 });
    /* Durée inconnue : hors charge, mais l'objectif « Course » se coche quand même (min: 0). */
    nd.extra = c.ses.filter(s => s.st === 'DONE' && !s.rest && !s.min && s.k <= today && daysTo(s.k, now) >= -7 && !runs.has(s.k)).map(s => ({ id: 'c-' + s.id, t: Math.min(unkey(s.k).getTime() + 432e5, now.getTime()), type: 'course', min: 0 }));
    const D = c.ses.filter(s => s.k === today), ks = c.ses.map(s => s.k).sort(), run = D.find(s => !s.rest && s.st === 'PLANNED');
    if (ks.length && today >= ks[0] && today <= ks[ks.length - 1]) np.run = run ? { title: run.title, min: run.min } : null;
    if (c.date && (c.date >= today || !p.race || p.race.date <= c.date)) {
      const old = p.race && p.race.date === c.date ? p.race : {}, n = c.name.toLowerCase();
      np.race = { name: c.name.slice(0, 40) || old.name || 'Course', date: c.date, km: num(old.km) || (/semi/.test(n) ? 21.1 : /marathon/.test(n) ? 42.2 : null), time: num(old.time), tk: 1 };
    }
  }
  return { p: np, d: nd };
}

/* Constantes du jour, comparées à la personne elle-même. */
function vitals(d, p, now) {
  const at = i => dayOf(d, key(add(now, -i))), T = at(0), kid = minor(p, now), out = [];
  const serie = f => { const a = []; for (let i = 13; i >= 0; i--) a.push(num(f(at(i)))); return a; };
  const push = o => out.push(o);
  const need = sleepMin(p, now), s = num(T.sleep), s7 = []; for (let i = 0; i < 7; i++) { const v = num(at(i).sleep); if (v) s7.push(v); }
  push({ k: 'sleep', label: 'Sommeil', v: s === null ? null : dur(s), ref: `minimum ${dur(need)}`, sub: s7.length > 2 ? `moyenne 7 j : ${dur(mean(s7))}` : '', st: s === null ? '' : s < need - 60 ? 'rouge' : s < need ? 'orange' : 'vert', line: need, spark: serie(x => x.sleep), raw: s });

  const base = (f, from, to) => { const a = []; for (let i = from; i <= to; i++) { const v = num(f(at(i))); if (v) a.push(v); } return a; };
  const hr = x => num(x.rhr) || num(x.night), h = hr(T), hb = base(hr, 1, 28);
  let hs = '', href = 'repère : encore ' + Math.max(1, 7 - hb.length) + ' nuits';
  if (hb.length >= 7) { const m = mean(hb), lim = m + Math.max(3, sd(hb)); href = `ton habitude : ${Math.round(m)}`; if (h) hs = h > lim ? 'orange' : 'vert'; }
  push({ k: 'hr', label: num(T.rhr) ? 'FC repos' : 'FC de nuit', v: h ? String(Math.round(h)) : null, unit: 'bpm', ref: href, sub: '', st: hs, line: hb.length >= 7 ? mean(hb) : null, spark: serie(hr) });

  const ln = x => num(x.hrv) ? Math.log(x.hrv) : null, w = base(ln, 0, 6), b = base(ln, 7, 60), hv = num(T.hrv);
  let vs = '', vref = b.length >= 10 ? '' : 'repère après 2 à 3 semaines';
  if (w.length >= 3 && b.length >= 10) { const m = mean(b), low = m - .5 * sd(b); vref = `7 j : ${Math.round(Math.exp(mean(w)))}, repère : ${Math.round(Math.exp(m))}`; vs = mean(w) < low ? 'orange' : 'vert'; }
  if (!kid && (w.length || p.hrv !== false)) push({ k: 'hrv', label: 'VFC', v: hv ? String(Math.round(hv)) : null, unit: 'ms', ref: vref, sub: '', st: vs, line: b.length >= 10 ? Math.exp(mean(b)) : null, spark: serie(x => x.hrv) });

  const st7 = base(x => x.steps, 1, 7);
  push({ k: 'steps', label: 'Pas', v: num(T.steps) !== null ? Math.round(T.steps).toLocaleString('fr-FR') : null, ref: st7.length ? `moyenne 7 j : ${Math.round(mean(st7)).toLocaleString('fr-FR')}` : '', sub: '', st: '', line: null, spark: serie(x => x.steps) });
  const last = f => { for (let i = 0; i < 60; i++) { const v = num(f(at(i))); if (v) return [v, i]; } return null; }, ago = i => i ? `il y a ${i} j` : 'aujourd’hui';
  const o2 = last(x => x.spo2); if (o2) push({ k: 'spo2', label: 'SpO₂', v: String(Math.round(o2[0])), unit: '%', ref: ago(o2[1]), sub: '', st: '', line: null, spark: serie(x => x.spo2) });
  const vo = last(x => x.vo2); if (vo) push({ k: 'vo2', label: 'VO₂ max', v: fr(vo[0], 1), unit: '', ref: 'estimation, ' + ago(vo[1]), sub: '', st: '', line: null, spark: serie(x => x.vo2) });
  if (!kid) { const kg = last(x => x.kg); if (kg) push({ k: 'kg', label: 'Poids', v: fr(kg[0], 1), unit: 'kg', ref: ago(kg[1]), sub: '', st: '', line: null, spark: serie(x => x.kg) }); }
  /* Régularité : écart moyen de l'heure du coucher sur 14 jours, compté depuis 18 h pour passer minuit. */
  const beds = base(x => num(x.bed) !== null ? ((x.bed - 1080 + 1440) % 1440) + 1 : null, 0, 13);
  if (beds.length >= 5) { const m = mean(beds), e = mean(beds.map(x => Math.abs(x - m))); push({ k: 'bed', label: 'Coucher', v: clock(m - 1 + 1080), ref: `écart moyen : ${Math.round(e)} min`, sub: '', st: '', line: null, spark: [] }); }
  return out;
}

/* Le feu : 0 ou 1 point vert, 2 orange, 3 et plus rouge. Même barème que Nest Pulse. */
function light(d, p, now, vit) {
  const T = dayOf(d, key(now)), why = [], miss = []; let pts = 0; const g = k => vit.find(v => v.k === k) || {};
  const s = g('sleep');
  if (s.raw === null) miss.push('sommeil'); else if (s.st === 'rouge') { pts += 2; why.push(['rouge', `Sommeil court : ${s.v}`]); } else if (s.st === 'orange') { pts += 1; why.push(['orange', `Sommeil un peu court : ${s.v}`]); } else why.push(['vert', `Sommeil : ${s.v}`]);
  if (g('hr').st === 'orange') { pts += 1; why.push(['orange', `Cœur plus rapide que d’habitude : ${g('hr').v} bpm`]); } else if (g('hr').st) why.push(['vert', `Cœur dans tes repères : ${g('hr').v} bpm`]);
  if (g('hrv').st === 'orange') { pts += 1; why.push(['orange', 'VFC sous ton repère sur 7 jours']); } else if (g('hrv').st) why.push(['vert', 'VFC dans tes repères']);
  if (T.feel === 1) { pts += 2; why.push(['rouge', 'Tu te sens vidé']); } else if (T.feel === 2) { pts += 1; why.push(['orange', 'Forme moyenne']); } else if (T.feel === 3) why.push(['vert', 'Tu te sens bien']); else miss.push('ressenti');
  if (T.ill) { pts = Math.max(3, pts + 3); why.unshift(['rouge', 'Malade ou douleur']); }
  const known = s.raw !== null || T.feel || T.ill;
  const c = !known ? 'gris' : pts >= 3 ? 'rouge' : pts === 2 ? 'orange' : 'vert';
  return { c, pts, why, miss, ill: !!T.ill, feel: T.feel || 0, word: { gris: 'À compléter', vert: 'Feu vert', orange: 'Doucement', rouge: 'Récupère' }[c] };
}

function training(d, p, now) {
  const S = sessions(d, p, now), kid = minor(p, now), since = n => add(now, -n).getTime(), in7 = S.filter(s => s.t >= since(6));
  const eq = s => s.min * (s.eff >= 6 && !kid ? 2 : 1), sum = (a, f) => a.reduce((x, s) => x + f(s), 0);
  const weeks = []; for (let w = 1; w <= 4; w++) { const a = S.filter(s => s.t >= since(6 + 7 * w) && s.t < since(6 + 7 * (w - 1))); if (a.length) weeks.push(sum(a, s => s.load)); }
  const load = sum(in7, s => s.load), ref = weeks.length >= 2 ? mean(weeks) : null, days = [];
  for (let i = 6; i >= 0; i--) { const D = add(now, -i), k = key(D), a = S.filter(s => s.k === k); days.push({ d: J[D.getDay()], min: Math.round(sum(a, s => s.min)), load: sum(a, s => s.load), types: [...new Set(a.map(s => s.type))] }); }
  return {
    load, ref: ref === null ? null : Math.round(ref), delta: ref ? Math.round((load / ref - 1) * 100) : null,
    min: Math.round(sum(in7.filter(s => s.type !== 'renfo' && s.type !== 'yoga'), eq)), minGoal: p.minGoal || (kid ? 420 : 150),
    renfo: new Set(in7.filter(s => s.type === 'renfo').map(s => s.k)).size, renfoGoal: num(p.renfoGoal) === null ? (kid ? 3 : 2) : p.renfoGoal,
    km: Math.round(sum(in7.filter(s => s.type === 'course'), s => s.km || 0) * 10) / 10, days,
    /* Sept jours de séances, pour cocher les objectifs sur la Nest. */
    log: S.filter(s => s.t >= since(7)).slice(0, 40).map(s => ({ id: s.id, t: s.t, type: s.type, min: Math.round(s.min) })).concat(d.extra || []),
    last: S.slice(0, 8).map(s => ({ id: s.id, k: s.k, t: s.t, type: s.type, min: Math.round(s.min), km: s.km ? Math.round(s.km * 10) / 10 : null, avg: s.avg ? Math.round(s.avg) : null, eff: s.eff, est: s.est, load: s.load, own: !!s.own, title: s.title || '', tk: !!s.tk })),
    unrated: in7.filter(s => s.est).length, today: S.filter(s => s.k === key(now)), longest: Math.max(0, ...S.filter(s => s.type === 'course' && s.t >= since(28)).map(s => s.km || 0))
  };
}

function race(p, tr, now) {
  const r = p.race; if (!r || !r.date) return null;
  const n = daysTo(r.date, now); if (n < 0) return { name: r.name || 'Objectif', days: n, phase: 'Passé', note: 'Fixe ton prochain cap.' };
  const km = num(r.km), t = num(r.time), o = { name: r.name || 'Objectif', days: n, date: r.date, km, time: t, pace: km && t ? pace(t / km) : null, longest: tr.longest };
  if (n === 0) return Object.assign(o, { phase: 'Jour J', note: 'Tout est fait. Pars doucement.' });
  if (n <= 14) return Object.assign(o, { phase: 'Affûtage', note: 'Garde l’intensité, coupe 41 à 60 % du volume.', cut: true });
  if (n <= 56) return Object.assign(o, { phase: 'Spécifique', note: o.pace ? `Installe l’allure cible : ${o.pace} min/km.` : 'Rapproche les séances de l’épreuve.' });
  return Object.assign(o, { phase: 'Fondation', note: 'Du volume facile et régulier, le reste viendra après.' });
}

/* La consigne : une seule décision, déduite du feu, du plan et de l'objectif. */
function order(d, p, now, li, tr, rc) {
  /* Le plan de course du timer passe avant la semaine type, et la remplace pour la course. */
  let plan = (p.plan || [])[now.getDay()]; const run = p.run, nr = p.nextRenfo; if (run !== undefined && plan && plan.t === 'course') plan = null;
  const done = tr.today.filter(s => s.min >= 15), kid = minor(p, now), hour = now.getHours();
  const lab = t => TYPES[t] || TYPES.autre, five = m => Math.max(10, Math.round(m / 5) * 5);
  if (rc && rc.days === 0 && li.c !== 'rouge') return { t: rc.name, s: rc.pace ? `Allure cible ${rc.pace} min/km. Pars doucement.` : 'C’est aujourd’hui.' };
  if (li.ill) return { t: 'Repos complet', s: 'Pas de sport aujourd’hui. Si ça dure ou t’inquiète, vois un médecin.' };
  if (done.length) { const m = done.reduce((x, s) => x + s.min, 0); return { t: 'Séance faite', s: `${[...new Set(done.map(s => lab(s.type)))].join(' + ')}, ${Math.round(m)} min. Place à la récupération.`, done: true }; }
  if (run) {
    const q = `« ${run.title} »`;
    if (li.c === 'rouge') return { t: 'Récupération', s: `${q} attendra. Marche ou mobilité, 20 à 30 min faciles.` };
    if (li.c === 'orange') return { t: 'Course en facile', s: `À la place de ${q}${run.min ? ` : ${five(run.min * .7)} min` : ''}, sans chercher la performance.` };
    return { t: run.title, s: `${run.min ? dur(run.min) + ', prévu' : 'Prévu'} dans ton plan de course.${li.c === 'gris' ? ' Note d’abord ta forme.' : ''}` };
  }
  if (li.c === 'rouge') return { t: 'Récupération', s: plan ? `${lab(plan.t)} à décaler. Marche ou mobilité, 20 à 30 min faciles.` : 'Marche ou mobilité, 20 à 30 min faciles.' };
  if (plan) {
    let m = plan.min; const tap = rc && rc.cut; if (tap) m *= .5;
    if (li.c === 'orange') return { t: `${lab(plan.t)} en facile`, s: `${five(m * .7)} min, sans chercher la performance.` };
    return { t: lab(plan.t), s: `${five(m)} min${tap ? ', volume réduit pour l’affûtage' : ', comme prévu'}.${plan.t === 'renfo' && nr ? ` Dans le timer : ${nr.title}.` : ''}${li.c === 'gris' ? ' Note d’abord ta forme.' : ''}` };
  }
  if (li.c === 'orange') return { t: 'Mouvement facile', s: 'Marche, yoga ou mobilité, sans forcer.' };
  if (kid) return { t: 'Bouge comme tu aimes', s: 'Repère OMS : 60 min par jour en moyenne.' };
  if (!(p.plan || []).some(Boolean)) {
    if (tr.renfo < tr.renfoGoal) return { t: 'Renforcement', s: `${tr.renfo} sur ${tr.renfoGoal} ces 7 derniers jours. ${nr ? `Dans le timer : ${nr.title}.` : 'C’est le bon jour.'}` };
    if (tr.min < tr.minGoal) return { t: 'Endurance', s: `Il manque ${tr.minGoal - tr.min} min pour atteindre ton repère sur 7 jours.` };
  }
  return { t: 'Jour sans séance', s: 'Rien de prévu. Le repos fait partie du plan.' };
}

function cockpit(p, d, now) {
  const vit = vitals(d, p, now), li = light(d, p, now, vit), tr = training(d, p, now), rc = race(p, tr, now), cap = order(d, p, now, li, tr, rc);
  const wake = num(p.wake) === null ? 420 : p.wake, need = num(p.sleep) || Math.max(sleepMin(p, now), minor(p, now) ? 0 : 450);
  delete tr.today;
  return { id: p.id, name: p.name, color: p.color, kid: minor(p, now), src: SOURCES[p.src] || p.src || SOURCES.manuel, state: li, cap, bed: clock(wake - need), vit, tr, race: rc, at: d.at || null };
}
const Brain = { TYPES, SOURCES, J, key, unkey, add, daysTo, mean, sd, dur, clock, pace, fr, age, minor, sleepMin, dayOf, sessions, readTimer, fuse, minutes, vitals, light, training, race, order, cockpit };
if (typeof module !== 'undefined') module.exports = Brain; else root.Brain = Brain;
})(typeof self !== 'undefined' ? self : this);
