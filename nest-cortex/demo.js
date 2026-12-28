/* Données fictives, toujours les mêmes. Servent à l'aperçu hors de l'app Android. */
(function (root) {
'use strict';
const B = typeof module !== 'undefined' ? require('./brain.js') : root.Brain;
function demo(now) {
  let seed = 11; const r = () => (seed = seed * 16807 % 2147483647) / 2147483647, n = (m, s) => m + (r() + r() + r() - 1.5) * s;
  const G = 'com.garmin.android.apps.connectmobile', X = 'com.xiaomi.wearable', far = m => B.key(B.add(now, m));
  const P = [
    { id: 'p1', name: 'Alex', color: '#00e5ff', src: G, born: 1988, wake: 330, sleep: 480, fcmax: 186, nest: true, minGoal: 200, renfoGoal: 2, race: { name: 'Semi-marathon', date: far(96), km: 21.1, time: 6000 }, plan: [{ t: 'course', min: 80 }, { t: 'renfo', min: 50 }, { t: 'course', min: 45 }, { t: 'combat', min: 60 }, { t: 'course', min: 50 }, { t: 'renfo', min: 50 }, null] },
    { id: 'p2', name: 'Sam', color: '#ff7ad9', src: X, born: 1990, wake: 405, sleep: 480, nest: true, renfoGoal: 2, plan: [null, { t: 'yoga', min: 40 }, null, { t: 'renfo', min: 40 }, null, { t: 'marche', min: 60 }, null] },
    { id: 'p3', name: 'Noa', color: '#ffd166', src: 'manuel', born: now.getFullYear() - 14, wake: 420, sleep: 540, nest: true, plan: [null, null, { t: 'natation', min: 60 }, null, null, { t: 'natation', min: 60 }, null] }
  ];
  const data = { p1: { days: {}, ex: [], man: {}, ses: [], rpe: {} }, p2: { days: {}, ex: [], man: {}, ses: [], rpe: {} }, p3: { days: {}, ex: [], man: {}, ses: [], rpe: {} } };
  for (let i = 60; i >= 0; i--) {
    const D = B.add(now, -i), k = B.key(D), w = D.getDay();
    data.p1.days[k] = { sleep: Math.round(n(i === 0 ? 452 : 440, 60)), bed: Math.round(n(1295, 50)), night: Math.round(n(47, 4)), steps: Math.round(i ? n(11200, 5000) : 3140), kg: i % 7 ? undefined : +n(78.4, .8).toFixed(1) };
    data.p1.man[k] = { hrv: Math.round(n(62, 14)) };
    data.p2.days[k] = { sleep: Math.round(i === 0 ? 384 : n(430, 60)), bed: Math.round(n(1390, 90)), night: Math.round(n(58, 4)) + (i === 0 ? 7 : 0), steps: Math.round(i ? n(7600, 4000) : 1890), spo2: Math.round(n(96, 2)) };
    data.p3.man[k] = i < 12 ? { sleep: Math.round(n(540, 60) / 5) * 5, feel: 3 } : {};
    if (i) for (const p of P) {
      const s = p.plan[w]; if (!s || r() < .15) continue;
      const m = Math.round(n(s.min, 14)), t = D.getTime() + 18 * 36e5, id = p.id + '-' + k, e = { id, t, min: m, type: s.t };
      if (s.t === 'course') { e.km = +(m / 5.4).toFixed(1); e.avg = Math.round(n(146, 12)); } if (s.t === 'combat') e.avg = 158; if (s.t === 'renfo') e.avg = 118;
      if (p.id === 'p3') { e.own = 1; e.rpe = 5; data.p3.ses.push(e); } else data[p.id].ex.push(e);
      if (i > 2 && p.id !== 'p3') data[p.id].rpe[id] = { course: 5, renfo: 6, combat: 7, yoga: 2, marche: 3 }[s.t] || 4;
    }
  }
  data.p1.man[B.key(now)].feel = 3; data.p2.man[B.key(now)] = { feel: 2 };
  return { v: 1, me: 'p1', profiles: P, data };
}
if (typeof module !== 'undefined') module.exports = demo; else root.demoStore = demo;
})(typeof self !== 'undefined' ? self : this);
