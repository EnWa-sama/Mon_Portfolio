(() => {
'use strict';
const D = window.PORTFOLIO, U = window.UI, $ = s => document.querySelector(s), NS = 'http://www.w3.org/2000/svg';
const el = (n, a = {}, p) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); if (p) p.append(e); return e; };

/* Planches hebergees par le CED : message de repli si l'image ne charge pas */
document.querySelectorAll('.sheet img').forEach(i => {
  const ko = () => i.closest('.sheet').classList.add('ko');
  i.addEventListener('error', ko); if (i.complete && !i.naturalWidth && i.src && i.loading !== 'lazy') ko();
});

/* Cartotheque */
const m = $('#amap'), G = D.geo, NAT = 'CAMEROUN', UNL = 'YAWANDA';
$('#atlas').hidden = false;
m.setAttribute('viewBox', G.vb.join(' '));
el('path', { d: G.land, fill: '#fff' }, m);
el('path', { d: G.cont, fill: 'none', stroke: '#66CDAB', 'stroke-width': 1.6, 'stroke-opacity': .75 }, m);
el('path', { d: G.cont1, fill: 'none', stroke: '#3DA886', 'stroke-width': 3 }, m);
el('path', { d: G.dep, fill: 'none', stroke: '#9AA5BF', 'stroke-width': 1.2 }, m);
G.regions.forEach(r => el('path', { d: r.d, fill: 'none', stroke: '#5A6788', 'stroke-width': 2.6 }, m));
el('path', { d: G.land, fill: 'none', stroke: '#002673', 'stroke-width': 5 }, m);
const foot = el('path', { fill: '#66CDAB', 'fill-opacity': .6, stroke: '#12664C', 'stroke-width': 4 }, m), pts = el('g', {}, m), tip = el('text', { class: 'tip' }, m);
const bar = $('.scale i'), setBar = () => { const w = m.getBoundingClientRect(); bar.style.width = 200 * Math.min(w.width / G.vb[2], w.height / G.vb[3]) + 'px'; };
setBar(); addEventListener('resize', setBar);
const th = $('#ath'), pl = $('#apl'), opt = (v, t) => new Option(t, v);
const name = k => k === NAT ? U.a_nat : k === UNL ? U.a_unl : D.locs[k].n, cnt = n => n + ' ' + (n === 1 ? U.map : U.maps);
th.append(opt('', U.a_all + ' (' + D.maps.length + ')'), ...Object.entries(U.themes).map(([k, v]) => opt(k, v + ' (' + D.maps.filter(x => x[1] === k).length + ')')));
let cur = NAT;
const groups = () => { const o = {}; D.maps.forEach(x => { if (!th.value || x[1] === th.value) (o[x[2]] ||= []).push(x); }); return o; };
function draw() {
  const g = groups(), keys = Object.keys(g), loc = keys.filter(k => D.locs[k]);
  if (!g[cur]) cur = loc.sort((a, b) => g[b].length - g[a].length)[0] || keys[0];
  pl.replaceChildren(...[NAT, ...loc.slice().sort((a, b) => name(a).localeCompare(name(b), 'fr')), UNL].filter(k => g[k]).map(k => opt(k, name(k) + ' (' + g[k].length + ')')));
  pl.value = cur; pts.replaceChildren(); tip.textContent = '';
  const B = loc.sort((a, b) => g[b].length - g[a].length).map(k => ({ k, r: 13 * Math.sqrt(g[k].length) + 1, x: D.locs[k].c[0], y: D.locs[k].c[1] }));
  /* ecarte legerement les cercles qui se chevauchent, en les gardant pres de leur lieu */
  for (let t = 0; t < 160; t++) {
    B.forEach(p => { p.x += (D.locs[p.k].c[0] - p.x) * .03; p.y += (D.locs[p.k].c[1] - p.y) * .03; });
    for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
      const p = B[i], q = B[j]; let dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy); const need = p.r + q.r + 2;
      if (d >= need) continue; if (d < .01) { dx = 1; dy = j % 2 ? .6 : -.6; d = 1.17; }
      const k = (need - d) / d, wp = q.r / (p.r + q.r); p.x -= dx * k * wp; p.y -= dy * k * wp; q.x += dx * k * (1 - wp); q.y += dy * k * (1 - wp);
    }
  }
  B.forEach(({ k, r, x, y }) => {
    const n = g[k].length, e = el('g', { class: 'hit' + (k === cur ? ' on' : '') }, pts);
    el('circle', { cx: x, cy: y, r: Math.max(r, 16), fill: 'transparent' }, e); el('circle', { class: 'dot', cx: x, cy: y, r }, e);
    if (n > 2) el('text', { x, y }, e).textContent = n;
    e.addEventListener('click', () => { cur = k; draw(); });
    e.addEventListener('pointerenter', () => { tip.textContent = name(k) + ', ' + cnt(n); const w = tip.getComputedTextLength() / 2, l = G.vb[0] + w + 8, h = G.vb[0] + G.vb[2] - w - 8; tip.setAttribute('x', Math.min(h, Math.max(l, x))); tip.setAttribute('y', y - r - 16); });
    e.addEventListener('pointerleave', () => { tip.textContent = ''; });
  });
  foot.setAttribute('d', D.locs[cur] ? D.locs[cur].d : cur === NAT ? G.land : ''); foot.setAttribute('fill-opacity', cur === NAT ? .25 : .6);
  $('#atit').textContent = name(cur) + ', ' + cnt(g[cur].length);
  $('#alist').replaceChildren(...g[cur].map(([i, t, , n]) => {
    const li = document.createElement('li'), a = document.createElement('a'), s = document.createElement('span');
    a.href = 'https://cedcameroun.org/cartotheque/' + i + '/'; a.target = '_blank'; a.rel = 'noopener'; a.textContent = n; if (document.documentElement.lang !== 'fr') a.lang = 'fr';
    s.textContent = U.themes[t]; s.lang = document.documentElement.lang; a.append(s); li.append(a); return li;
  }));
  $('#alist').scrollTop = 0;
}
th.addEventListener('change', draw); pl.addEventListener('change', () => { cur = pl.value; draw(); }); draw();

/* Baccalaureat */
const b = $('#bmap'), cls = v => (v >= 35) + (v >= 50) + (v >= 65) + (v >= 80), css = getComputedStyle(document.documentElement), col = [0, 1, 2, 3, 4].map(i => css.getPropertyValue('--c' + i).trim());
b.setAttribute('viewBox', G.vb.join(' '));
const reg = G.regions.map(r => ({ r, p: el('path', { d: r.d }, b) }));
reg.forEach(o => { o.t = el('text', { x: o.r.c[0], y: o.r.c[1] }, b); });
const btn = [...document.querySelectorAll('#btab button')];
function year(i) {
  reg.forEach(o => { const v = D.bac[o.r.fr][i], c = cls(v); o.p.setAttribute('fill', col[c]); o.t.textContent = v; o.t.setAttribute('fill', c > 2 ? '#fff' : '#16203A'); });
  btn.forEach((x, n) => x.setAttribute('aria-pressed', n === i));
  document.querySelectorAll('#btab tbody tr').forEach(tr => [...tr.querySelectorAll('td')].forEach((td, n) => td.classList.toggle('on', n === i)));
}
btn.forEach((x, i) => x.addEventListener('click', () => year(i))); year(5);

/* Visionneuse : deplacement et zoom */
const V = $('#viewer'), vp = $('#vp'), im = vp.querySelector('img'), P = new Map(), help = $('#vs').textContent;
let s = 1, x = 0, y = 0, min = 1, W = 1, H = 1, last = null;
const put = () => { const w = vp.clientWidth, h = vp.clientHeight, iw = W * s, ih = H * s; x = iw <= w ? (w - iw) / 2 : Math.min(0, Math.max(w - iw, x)); y = ih <= h ? (h - ih) / 2 : Math.min(0, Math.max(h - ih, y)); im.style.transform = `translate(${x}px,${y}px) scale(${s})`; };
const fit = () => { min = Math.min(vp.clientWidth / W, vp.clientHeight / H); s = min; x = y = 0; put(); };
const zoom = (k, cx = vp.clientWidth / 2, cy = vp.clientHeight / 2) => { const n = Math.min(Math.max(s * k, min), Math.max(1.5, min)); x = cx - (cx - x) * n / s; y = cy - (cy - y) * n / s; s = n; put(); };
document.querySelectorAll('[data-hd]').forEach(q => q.addEventListener('click', () => {
  W = +q.dataset.w; H = +q.dataset.h; im.style.width = W + 'px'; im.style.height = H + 'px'; im.src = q.dataset.lo; im.alt = q.dataset.t; $('#vt').textContent = q.dataset.t; $('#vs').textContent = U.v_load;
  V.showModal(); fit(); vp.focus();
  const hd = new Image(), src = q.dataset.hd; hd.onload = () => { if (im.alt === q.dataset.t) { im.src = src; $('#vs').textContent = help; } }; hd.onerror = () => { $('#vs').textContent = help; }; hd.src = src;
}));
V.addEventListener('click', e => { const z = e.target.dataset.z; if (z === 'in') zoom(1.6); else if (z === 'out') zoom(1 / 1.6); else if (z === 'fit') fit(); else if (z === 'close') V.close(); });
vp.addEventListener('wheel', e => { e.preventDefault(); const r = vp.getBoundingClientRect(); zoom(Math.exp(-e.deltaY * (e.deltaMode ? .05 : .0016)), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
vp.addEventListener('pointerdown', e => { vp.setPointerCapture(e.pointerId); P.set(e.pointerId, e); last = null; });
vp.addEventListener('pointermove', e => {
  if (!P.has(e.pointerId)) return; const o = P.get(e.pointerId); P.set(e.pointerId, e);
  if (P.size === 1) { x += e.clientX - o.clientX; y += e.clientY - o.clientY; put(); }
  else { const [a, c] = [...P.values()], d = Math.hypot(a.clientX - c.clientX, a.clientY - c.clientY), r = vp.getBoundingClientRect(); if (last) zoom(d / last, (a.clientX + c.clientX) / 2 - r.left, (a.clientY + c.clientY) / 2 - r.top); last = d; }
});
['pointerup', 'pointercancel'].forEach(t => vp.addEventListener(t, e => { P.delete(e.pointerId); last = null; }));
vp.addEventListener('keydown', e => { const k = { ArrowLeft: [80, 0], ArrowRight: [-80, 0], ArrowUp: [0, 80], ArrowDown: [0, -80] }[e.key]; if (k) { x += k[0]; y += k[1]; put(); e.preventDefault(); } else if (e.key === '+' || e.key === '=') zoom(1.4); else if (e.key === '-') zoom(1 / 1.4); });
addEventListener('resize', () => V.open && fit());
})();
