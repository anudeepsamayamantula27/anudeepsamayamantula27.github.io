'use strict';
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calmQ = matchMedia('(prefers-reduced-motion:reduce)'), calm = () => calmQ.matches, root = document.documentElement;
root.classList.add('js');
const C = { ink: '#17181d', blue: '#3186ff', skin: '#c8643c', white: '#ffffff', sun: '#ffbe00', red: '#fc413d', green: '#00af57', dusk: '#6ea5f7', clay: '#a87a00' };

/* ---------- the dots ----------
   One set of dots draws every picture. Each scene lists where its dots go: [x, y, radius, colour, extra delay].
   Dots a scene doesn't need shrink to nothing and wait behind the ones it does. */
const cv = $('#dots'), ctx = cv.getContext('2d'), story = $('.story'), P = window.PORTRAIT;
const photo = new Image(); photo.onload = () => wake(); photo.src = 'img/me.webp';
let W = 0, H = 0, box, scene = -1, t0 = 0, goal = [], busyUntil = 0, seen = true, raf = 0;
const spots = []; // portrait dots: column, row, size 0-9, colour
for (let i = 0; i < P.d.length; i++) { const ch = P.d[i]; if (ch === '.') continue; const k = P.d.charCodeAt(i) - 65; spots.push([i % P.w, Math.floor(i / P.w), k % 10, ['ink', 'blue', 'skin'][Math.floor(k / 10)]]); }
for (let i = spots.length - 1, s = 7; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); [spots[i], spots[j]] = [spots[j], spots[i]]; } // same shuffle every time
const N = spots.length, X = new Float32Array(N), Y = new Float32Array(N), R = new Float32Array(N), FX = new Float32Array(N), FY = new Float32Array(N), FR = new Float32Array(N), D = new Float32Array(N), col = new Array(N).fill('blue'), was = new Array(N).fill('blue');

const GROUND = ['#ffffff', '#188038', '#ffbe00', '#d93025', '#1a73e8', '#17181d'], TEXT = ['#17181d', '#ffffff', '#17181d', '#ffffff', '#ffffff', '#ffffff'], MARK = [C.blue, '#188038', '#ffbe00', '#d93025', C.blue, '#17181d'];
let notes = []; // words drawn beside the dots: [text, x, y, size, align, colour, delay]
const wide = () => innerWidth > 860;
function frame() { const s = Math.min(box.w, box.h); return { s, cx: box.x + box.w / 2, cy: box.y + box.h / 2 }; }
function grid(cols, rows, n, fill) { // a centred block of dots
  const g = Math.min(box.w / cols, box.h / rows), x = box.x + (box.w - g * (cols - 1)) / 2, y = box.y + (box.h - g * (rows - 1)) / 2, out = [];
  for (let i = 0; i < n; i++) out.push([x + i % cols * g, y + Math.floor(i / cols) * g, ...fill(i, g)]);
  return out;
}
let face = null;
const SCENES = [
  () => { // portrait, standing on the bottom edge
    const h = wide() ? Math.min(H * .9, box.w * 1.05) : H - 66, c = h / P.h, x = box.x + box.w / 2 - c * P.w / 2, y = H - h; face = { x, y, w: c * P.w, h };
    return spots.map(s => [x + (s[0] + .5) * c, y + (s[1] + .5) * c, c * (.1 + s[2] / 9 * .46), s[3], 0]);
  },
  () => { // 12 clients around 600 projects
    const f = frame(), a = f.s * .33, out = [];
    for (let i = 0; i < 12; i++) { const t = i / 12 * 6.283 - 1.571; out.push([f.cx + Math.cos(t) * f.s * .435, f.cy + Math.sin(t) * f.s * .435, f.s * .057, 'sun', 500 + i * 70]); if (f.s > 440) notes.push(['$12K', out[i][0], out[i][1], f.s * .036, 'center', C.ink, 1300 + i * 70]); }
    for (let i = 0; i < 600; i++) { const q = Math.sqrt((i + .5) / 600) * a, t = i * 2.39996; out.push([f.cx + Math.cos(t) * q, f.cy + Math.sin(t) * q, a * .024, 'white', 0]); }
    return out;
  },
  () => { // pages: 2 before, 4 after
    const out = [], lines = [5, 0, 8, 8, 6, 0, 8, 8, 8, 4], gap = .55, g = Math.min(box.w / (4 * 8 + 3 * 2.4), box.h / (2 * 10 + 7)), pw = g * 10.4, x = box.x + (box.w - g * 39) / 2, top = box.y + (box.h - g * 26) / 2 + g * 2.4, fs = Math.max(17, g * 1.5);
    const page = (px, py, c, d) => lines.forEach((n, r) => { for (let i = 0; i < n; i++) out.push([px + i * g + g / 2, py + r * g + g / 2, g * (r ? .3 : .44), c, d]); });
    for (let i = 0; i < 2; i++) page(x + i * pw, top, 'clay', 0); for (let i = 0; i < 4; i++) page(x + i * pw, top + g * 14, 'ink', 300 + i * 170);
    notes.push(['Before: 2 a week', x, top - g * 1.3, fs, 'left', C.ink, 500], ['After: 4 a week', x, top + g * 12.7, fs, 'left', C.ink, 900]); return out;
  },
  () => { // 10,500 athletes, 10 to a dot; the ten wrong ones come right
    const bad = new Set([88, 151, 263, 340, 422, 517, 604, 733, 851, 962]); let k = 0;
    return (wide() ? grid(35, 30, 1050, fill) : grid(42, 25, 1050, fill));
    function fill(i, g) { return bad.has(i) ? [g * .62, 'ink', 0, 1900 + k++ * 190, g * .44] : [g * .3, 'white', 0]; }
  },
  () => grid(40, 25, 1000, (i, g) => { const n = 999 - i; return [g * (n < 438 ? .4 : .2), n < 275 ? 'white' : n < 438 ? 'sun' : 'dusk', n < 275 ? 0 : n < 438 ? 700 + (n - 275) * 6 : 0]; }),
  () => grid(10, 10, 100, (i, g) => [g * .33, ['dusk', 'sun', 'red', 'green'][(i * 7 + Math.floor(i / 10) * 3) % 4], i * 9])
];
const ease = t => 1 - Math.pow(1 - t, 4), FLY = 1000;
function go(n, now = performance.now()) {
  if (n === scene) return; const first = scene < 0; scene = n;
  story.style.setProperty('--ground', GROUND[n]); story.style.setProperty('--text', TEXT[n]); root.style.setProperty('--dot', MARK[n] === '#ffffff' ? C.blue : MARK[n]);
  $$('.steps article').forEach((a, i) => a.classList.toggle('on', i === n));
  notes = []; face = n ? face : null; goal = SCENES[n]();
  if (first) { X.fill(box.x + box.w / 2); Y.fill(H / 2); R.fill(0); R[0] = Math.min(W, H) * .035; } // the page opens on a single dot
  FX.set(X); FY.set(Y); FR.set(R); t0 = now + (first && !calm() ? 650 : 0); let last = 0;
  for (let i = 0; i < N; i++) { was[i] = col[i]; const g = goal[i % goal.length]; D[i] = (g[4] || 0) + (first ? Math.hypot(g[0] - X[0], g[1] - Y[0]) * 1.1 : (i % 97) * 3.4); last = Math.max(last, D[i], g[5] || 0); }
  for (const m of notes) last = Math.max(last, m[6]);
  busyUntil = t0 + last + FLY + 60; if (calm()) { t0 = now - 1e5; busyUntil = 0; } wake();
}
const ptr = { x: 0, y: 0, on: false, f: 0 }, lens = { x: 0, y: 0, r: 0 }, home = { x: 0, y: 0 };
function draw(now) {
  raf = 0; ctx.clearRect(0, 0, W, H); const M = goal.length, e = now - t0, groups = {};
  ptr.f += ((ptr.on ? 1 : 0) - ptr.f) * .14; let moving = now < busyUntil || (ptr.f > .01 && ptr.f < .99) || ptr.moved; ptr.moved = false;
  // the round window in the portrait shows the real photograph
  let lr = 0;
  if (scene === 0 && face) {
    const ready = calm() ? 1 : Math.min(1, Math.max(0, (e - 1500) / 700)), onMe = ptr.on && ptr.x > face.x - 60 && ptr.x < face.x + face.w + 60, hx = face.x + face.w * .6, hy = face.y + face.h * .26;
    home.x = hx; home.y = hy; // the face always stays a photograph; a second window follows the pointer
    const tx = onMe ? ptr.x : hx, ty = onMe ? ptr.y : hy; if (!lens.r) { lens.x = hx; lens.y = hy; } const k = calm() ? 1 : .16;
    lens.x += (tx - lens.x) * k; lens.y += (ty - lens.y) * k; lens.r = face.h * .235 * ease(ready) || .01; lr = photo.complete && photo.naturalWidth ? lens.r : 0;
    if (Math.abs(tx - lens.x) + Math.abs(ty - lens.y) > .4 || ready < 1) moving = true;
  } else lens.r = 0;
  const push = scene > 0 ? ptr.f : 0, pr = Math.min(W, H) * .13;
  for (let i = 0; i < N; i++) {
    const g = goal[i % M], t = Math.min(1, Math.max(0, (e - D[i]) / FLY)), k = ease(t), on = i < M;
    let r = on ? g[2] : 0, c = g[3]; if (on && g[5] && e > g[5]) { c = 'sun'; r = g[6]; }
    const arc = Math.sin(k * Math.PI) * ((i % 13) - 6) * 5;
    X[i] = FX[i] + (g[0] - FX[i]) * k + arc; Y[i] = FY[i] + (g[1] - FY[i]) * k - arc; R[i] = FR[i] + (r - FR[i]) * k; col[i] = t > .25 ? c : was[i];
    if (R[i] < .15) continue; let x = X[i], y = Y[i];
    if (push > .01) { const dx = x - ptr.x, dy = y - ptr.y, d = Math.hypot(dx, dy); if (d < pr && d > .1) { const q = (1 - d / pr) ** 2 * pr * .55 * push / d; x += dx * q; y += dy * q; } }
    if (lr && (Math.hypot(x - lens.x, y - lens.y) < lr + 1 || Math.hypot(x - home.x, y - home.y) < lr + 1)) continue;
    (groups[col[i]] ||= []).push(x, y, R[i]);
  }
  for (const c in groups) { const a = groups[c]; ctx.fillStyle = C[c]; ctx.beginPath(); for (let i = 0; i < a.length; i += 3) { ctx.moveTo(a[i] + a[i + 2], a[i + 1]); ctx.arc(a[i], a[i + 1], a[i + 2], 0, 6.2832); } ctx.fill(); }
  if (lr > 1) { ctx.save(); ctx.beginPath(); ctx.arc(home.x, home.y, lr, 0, 6.2832); ctx.moveTo(lens.x + lr, lens.y); ctx.arc(lens.x, lens.y, lr, 0, 6.2832); ctx.fillStyle = C.sun; ctx.fill(); ctx.clip(); ctx.drawImage(photo, face.x, face.y, face.w, face.h); ctx.restore(); }
  for (const m of notes) { const a = calm() ? 1 : Math.min(1, Math.max(0, (e - m[6]) / 350)); if (!a) continue; ctx.globalAlpha = a; ctx.fillStyle = m[5]; ctx.font = `700 ${m[3]}px Gabarito, Figtree, sans-serif`; ctx.textAlign = m[4]; ctx.textBaseline = 'middle'; ctx.fillText(m[0], m[1], m[2]); } ctx.globalAlpha = 1;
  if (moving && seen) wake();
}
function wake() { if (!raf && scene >= 0) raf = requestAnimationFrame(draw); }
function size() {
  const b = cv.getBoundingClientRect(); if (b.width === W && b.height === H) return; const q = Math.min(2, devicePixelRatio || 1);
  W = b.width; H = b.height; cv.width = W * q; cv.height = H * q; ctx.setTransform(q, 0, 0, q, 0, 0);
  const side = Math.max(0, (W - 1736) / 2), pad = Math.min(88, Math.max(20, W * .05));
  box = wide() ? { x: side + (Math.min(W, 1736)) * .51, w: Math.min(W, 1736) * .49 - pad, y: 92, h: H - 92 - 44 } : { x: 20, w: W - 40, y: 70, h: H - 84 };
  if (scene >= 0) { const s = scene; scene = -2; notes = []; lens.r = 0; goal = SCENES[s](); for (let i = 0; i < N; i++) { const g = goal[i % goal.length]; X[i] = g[0]; Y[i] = g[1]; R[i] = i < goal.length ? g[2] : 0; } FX.set(X); FY.set(Y); FR.set(R); scene = s; t0 = performance.now() - 1e5; busyUntil = 0; }
  wake();
}
const arts = $$('.steps article');
function pick() { const line = wide() ? innerHeight * .55 : innerHeight * .74; let n = 0; arts.forEach((a, i) => { if (a.getBoundingClientRect().top < line) n = i; }); go(n); }
size(); pick(); new ResizeObserver(() => { size(); pick(); }).observe(cv);
document.fonts?.ready.then(wake);
addEventListener('scroll', () => { if (seen) pick(); }, { passive: true });
new IntersectionObserver(es => { seen = es[0].isIntersecting; if (seen) { pick(); wake(); } else { root.style.setProperty('--dot', C.blue); } }).observe($('.stage'));
story.addEventListener('pointermove', e => { const b = cv.getBoundingClientRect(); ptr.x = e.clientX - b.left; ptr.y = e.clientY - b.top; ptr.on = e.pointerType === 'mouse' && !calm(); ptr.moved = true; wake(); }, { passive: true });
story.addEventListener('pointerleave', () => { ptr.on = false; wake(); });

/* ---------- menu: a dot grows over the page, and the next section is under it ---------- */
const wipe = $('#wipe'); let jumping = false;
const land = el => { const first = el.classList.contains('story'), step = el.matches('.steps article'); scrollTo({ top: first ? 0 : el.getBoundingClientRect().top + scrollY + (step ? (wide() ? 10 : -innerHeight * .48) : 0), behavior: 'instant' }); };
document.addEventListener('click', async e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || e.ctrlKey || e.metaKey) return; const el = $(a.getAttribute('href')); if (!el) return;
  e.preventDefault(); if (jumping) return; history.replaceState(null, '', a.getAttribute('href'));
  const settle = () => { land(el); el.tabIndex = -1; el.style.outline = 'none'; el.focus({ preventScroll: true }); };
  if (calm() || !e.detail) return settle(); // keyboard and reduced motion go straight there
  jumping = true; const x = e.clientX, y = e.clientY, s = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) / 20 + 1;
  wipe.style.left = x + 'px'; wipe.style.top = y + 'px';
  wipe.style.background = { results: '#188038', role: C.sun, pilot: C.ink, work: '#d93025' }[el.id] || C.blue;
  try {
    await wipe.animate([{ scale: 0 }, { scale: s }], { duration: 420, easing: 'cubic-bezier(.6,0,.3,1)', fill: 'forwards' }).finished; settle();
    await new Promise(r => setTimeout(r, 90)); wipe.style.left = '50%'; wipe.style.top = '50%';
    await wipe.animate([{ scale: Math.hypot(innerWidth, innerHeight) / 40 + 1 }, { scale: 0 }], { duration: 520, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' }).finished;
  } finally { jumping = false; }
});
const links = $$('.bar nav a'), at = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { const id = e.target.id === 'top' ? 'results' : e.target.id; links.forEach(l => l.toggleAttribute('aria-current', l.hash === '#' + id)); } }), { rootMargin: '-45% 0px -50% 0px' });
['top', 'pilot', 'work', 'role', 'about', 'contact'].forEach(id => at.observe($('#' + id)));

/* ---------- pilot calculator ----------
   Difference between two shares, with a 95% range: d ± 1.96 × √(a(1−a)/n + b(1−b)/n). */
const f = { n: $('#n'), a: $('#a'), b: $('#b'), t: $('#t') }, pts = v => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(Math.round(v)), LO = -50, HI = 90, pos = v => (Math.min(HI, Math.max(LO, v)) - LO) / (HI - LO) * 100 + '%';
function crowd(c, n, used, colour) {
  const b = c.getBoundingClientRect(), q = Math.min(2, devicePixelRatio || 1); if (!b.width) return; c.width = b.width * q; c.height = b.height * q; const x = c.getContext('2d'); x.scale(q, q);
  let cols = 1; while (Math.ceil(n / cols) * (b.width / cols) > b.height) cols++; const g = Math.min(34, b.width / cols); cols = Math.floor(b.width / g + .001);
  for (let i = 0; i < n; i++) { x.beginPath(); x.arc((i % cols + .5) * g, (Math.floor(i / cols) + .5) * g, g * .36, 0, 7); x.fillStyle = i < used ? colour : '#dcdde3'; x.fill(); }
}
function judge() {
  const n = +f.n.value, ka = Math.round(f.a.value / 100 * n), kb = Math.round(f.b.value / 100 * n), a = ka / n, b = kb / n, t = +f.t.value, d = (b - a) * 100, m = 196 * Math.sqrt((a * (1 - a) + b * (1 - b)) / n), lo = d - m, hi = d + m;
  for (const k in f) f[k].style.setProperty('--p', (f[k].value - f[k].min) / (f[k].max - f[k].min) * 100 + '%');
  $('#o-n').textContent = n; $('#o-a').textContent = `${ka} of ${n}`; $('#o-b').textContent = `${kb} of ${n}`; $('#o-t').textContent = t + (t === 1 ? ' point' : ' points');
  f.a.setAttribute('aria-valuetext', `${ka} of ${n} accounts`); f.b.setAttribute('aria-valuetext', `${kb} of ${n} accounts`); f.t.setAttribute('aria-valuetext', `${t} points`);
  crowd($('#g-a'), n, ka, C.ink); crowd($('#g-b'), n, kb, C.blue);
  const r = $('#range'); $('#range i').style.cssText = `left:${pos(lo)};width:calc(${pos(hi)} - ${pos(lo)})`; $('#range u').style.left = pos(d); $('.zero').style.left = pos(0); $('.rule').style.left = pos(t); $('.rule em').textContent = `Worth it from ${t ? '+' + t : 0}`;
  const range = `The new way changed use by ${pts(d)} points, and the true change is probably between ${pts(lo)} and ${pts(hi)}.`;
  let v, h, p;
  if (lo >= t && lo > 0) { v = 'go'; h = 'Roll it out'; p = `${range} Even the low end clears the bar. I’d write down what the pilot teams did, then hand it to the next region.`; }
  else if (hi < t || hi <= 0) { v = 'stop'; h = 'Stop here'; p = `${range} Even the high end misses the bar. I’d ask the accounts why before trying another version.`; }
  else {
    v = 'wait'; h = 'Too early to say'; const gap = d - t, need = gap > 0 ? Math.ceil(196 ** 2 * (a * (1 - a) + b * (1 - b)) / gap ** 2 / 5) * 5 : 0;
    p = `${range} That range includes results below the bar. ` + (need > 0 && need <= 2000 ? `If this gap held, about ${need.toLocaleString('en-US')} accounts in each group would settle it.` : 'I’d find out what’s holding accounts back before adding more of them.');
  }
  const c = $('#call'); c.dataset.v = v; if ($('#call h3').textContent !== h) $('#call h3').textContent = h; $('#call p').textContent = p;
}
$('#lab').addEventListener('input', judge); $('#lab').addEventListener('submit', e => e.preventDefault()); new ResizeObserver(judge).observe($('.groups'));
if (location.hash && $(location.hash)) requestAnimationFrame(() => land($(location.hash)));
}
