/* Petits dessins communs à l'app et à l'écran Nest. */
const UI = {
  esc: s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]),
  hue: c => /^#[0-9a-f]{6}$/i.test(c) ? c : '#b79cff',
  /* Cadran de 60 traits. Trois quarts de tour lisent le feu : plein en vert, deux tiers en orange, un tiers en rouge. */
  dial(st, html) {
    const full = { vert: 60, orange: 40, rouge: 20, gris: 0 }[st] || 0; let on = '', off = '';
    for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30, big = i % 5 === 0, f = r => `${(100 + Math.sin(a) * r).toFixed(1)} ${(100 - Math.cos(a) * r).toFixed(1)}`, s = `M${f(big ? 82 : 87)}L${f(96)}`; i < full ? on += s : off += s; }
    return `<div class="dial ${st}"><svg viewBox="0 0 200 200" aria-hidden="true"><path d="${off}" stroke="#2b353e" stroke-width="3"/><path d="${on}" stroke="var(--c)" stroke-width="3"/></svg><div>${html}</div></div>`;
  },
  /* Courbe de 14 jours. Un jour sans mesure laisse un trou, le trait gris est le repère. */
  spark(a, line, color) {
    const v = (a || []).filter(x => x !== null); if (v.length < 5) return '';
    const lo = Math.min(...v, line || Infinity), hi = Math.max(...v, line || -Infinity), y = x => (30 - (x - lo) / (hi - lo || 1) * 26).toFixed(1), X = i => (3 + i * 194 / (a.length - 1)).toFixed(1);
    let d = '', pen = 0; a.forEach((x, i) => { if (x === null) pen = 0; else { d += (pen ? 'L' : 'M') + X(i) + ' ' + y(x) + (pen ? '' : 'h.01'); pen = 1; } });
    const n = a.length - 1, dot = a[n] !== null ? `<path d="M${X(n)} ${y(a[n])}h.01" stroke="#fff" stroke-width="7"/>` : '';
    return `<svg class="spark" viewBox="0 0 200 34" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke">${line ? `<path d="M0 ${y(line)}H200" stroke="#46515c" stroke-dasharray="2 5" vector-effect="non-scaling-stroke"/>` : ''}<path d="${d}" stroke="${color || 'var(--cx)'}" stroke-width="2" vector-effect="non-scaling-stroke"/>${dot.replace('/>', ' vector-effect="non-scaling-stroke"/>')}</g></svg>`;
  },
  bars(days) { const m = Math.max(30, ...days.map(d => d.min)); return `<div class="bars">${days.map(d => `<div class="${d.min ? '' : 'z'}"><b>${d.min || ''}</b><i style="height:${Math.round(d.min / m * 60)}%"></i>${UI.esc(d.d)}</div>`).join('')}</div>`; },
  meter: (v, g) => `<div class="meter"><i style="width:${Math.min(100, g ? v / g * 100 : 100)}%"></i></div>`,
  when(t, now) { if (!t) return ''; const d = new Date(t), h = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; return d.toDateString() === now.toDateString() ? h : `${d.getDate()}/${d.getMonth() + 1} à ${h}`; }
};
