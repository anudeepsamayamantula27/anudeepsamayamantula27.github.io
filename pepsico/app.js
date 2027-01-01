'use strict';
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, calm = matchMedia('(prefers-reduced-motion:reduce)').matches, P = window.PACKS;

/* ---------- sound: all made here, and only after a click ---------- */
let ac;
function noise(t, len, freq, q, vol, type = 'bandpass') {
  const n = ac.createBufferSource(), b = ac.createBuffer(1, Math.ceil(ac.sampleRate * len), ac.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2);
  const f = ac.createBiquadFilter(), g = ac.createGain(); f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol; n.buffer = b; n.connect(f).connect(g).connect(ac.destination); n.start(t);
}
function wake() { try { ac = ac || new AudioContext(); if (ac.state === 'suspended') ac.resume(); return true; } catch { return false; } }
const sound = {
  shutter() { if (!wake()) return; const t = ac.currentTime; for (let i = 0, x = 0; x < 1.25; i++) { noise(t + x, .05, 700 + Math.random() * 1400, 3, .3); noise(t + x, .07, 170, 2, .35); x += .085 - .04 * Math.sin(x * 2.4); } noise(t + 1.27, .3, 130, 1.2, .8, 'lowpass'); },
  crinkle() { if (!wake()) return; const t = ac.currentTime; for (let i = 0; i < 16; i++) noise(t + Math.random() * .32, .02 + Math.random() * .03, 3000 + Math.random() * 5000, 1.5, .1 + Math.random() * .12); },
  fizz() { if (!wake()) return; const t = ac.currentTime; noise(t, .04, 2600, 4, .5); noise(t + .03, .75, 5200, .6, .32, 'highpass'); },
  tick() { if (!wake()) return; noise(ac.currentTime, .025, 2400, 5, .16); }
};

window.shopSound = sound;

/* ---------- shutter ---------- */
const outside = [$('.board'), $('#top'), $('.strip'), $('main'), $('footer')], lift = $('#lift');
let auto = 0;
function shut(on) { root.classList.toggle('shut', on); outside.forEach(e => e.inert = on); clearTimeout(auto); }
function openShop(heard) { if (!root.classList.contains('shut')) return; if (heard) sound.shutter(); shut(false); setTimeout(() => window.Stage && Stage.start(), 350); scrollTo({ top: 0, behavior: 'instant' }); setTimeout(() => push(5), calm ? 0 : 500); const f = $('#fridge'); new IntersectionObserver((e, o) => { if (!e[0].isIntersecting) return; o.disconnect(); push(6); f.classList.add('ajar'); setTimeout(() => f.classList.remove('ajar'), 1700); }, { threshold: .5 }).observe(f); }
lift.onclick = () => openShop(true);
addEventListener('wheel', () => openShop(false), { passive: true });
$('#again').onclick = () => { sound.shutter(); shut(true); setTimeout(() => lift.focus(), 50); };
if (root.classList.contains('shut')) { root.classList.add('first'); shut(true); requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('first'))); lift.focus({ preventScroll: true }); auto = setTimeout(() => openShop(false), 6000); }

/* ---------- the strips of packets ---------- */
const STRIPS = [['store', 'tbrc'], ['nivia', 'pepper'], ['beds', 'resume']], FRIDGE = [['pepsi', 'voltix', '7up'], ['mirinda', 'oohlala', 'dew']], ALL = ['store', 'nivia', 'beds', 'tbrc', 'pepper', 'voltix', 'oohlala', 'resume'], rail = $('#rail');
rail.innerHTML = STRIPS.map(s => `<div class="ladi">${s.map(id => `<button class="pk" type="button" data-open="${id}" aria-label="${P[id].name}: ${P[id].org}. ${P[id].strip}"><img src="img/${id}.webp" alt="" width="460" height="660"></button>`).join('')}</div>`).join('');
// his projects stand in the middle of each shelf, between their drinks
$('#fridge').innerHTML = `<div class="ontop" aria-hidden="true">${['kurkure', 'lays', 'doritos'].map(b => `<img src="img/${b}.webp" alt="" width="460" height="660">`).join('')}</div><div class="body"><div class="crown"><img src="img/pepsico.webp" alt="" width="384" height="126"></div><div class="cold">${FRIDGE.map(r => `<div class="row2">${r.map(id => P[id] ? `<button class="can" type="button" data-open="${id}" aria-label="${P[id].name}: ${P[id].org}. ${P[id].strip}"><img src="img/${id}.webp" alt="" width="260" height="533"></button>` : `<img src="img/${id}.webp" alt="" width="260" height="533">`).join('')}</div><div class="sh"><span>${P[r[1]].name}</span></div>`).join('')}</div><div class="door"></div></div>`;
// each strip is two joined pendulums
const sw = $$('.ladi').map((el, i) => ({ el, low: el.children[1], a: 0, va: 0, b: 0, vb: 0, k: 30 + i * 3.5 }));
let raf = 0, last = 0, railOn = true;
function push(f) { if (calm) return; sw.forEach((s, i) => { s.va += f * (14 + i * 4) * (i % 2 ? 1 : .8); s.vb -= f * 9; }); go(); }
function go() { if (!raf && railOn && !calm) { last = performance.now(); raf = requestAnimationFrame(step); } }
function step(t) {
  const dt = Math.min(.033, (t - last) / 1000); last = t; let live = false;
  for (const s of sw) {
    s.va += (-s.k * s.a - 1.5 * s.va) * dt; s.a += s.va * dt;
    s.vb += (-s.k * 1.7 * (s.b + s.a * .55) - 2 * s.vb) * dt; s.b += s.vb * dt;
    s.a = Math.max(-16, Math.min(16, s.a)); s.b = Math.max(-16, Math.min(16, s.b));
    if (Math.abs(s.a) + Math.abs(s.b) + Math.abs(s.va) + Math.abs(s.vb) > .15) live = true; else s.a = s.b = s.va = s.vb = 0;
    s.el.style.transform = s.a ? `rotate(${s.a.toFixed(3)}deg)` : ''; s.low.style.transform = s.b ? `rotate(${s.b.toFixed(3)}deg)` : '';
  }
  raf = live && railOn ? requestAnimationFrame(step) : 0;
}
rail.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const i = sw.findIndex(s => { const r = s.el.getBoundingClientRect(); return e.clientX > r.left && e.clientX < r.right; }); if (i < 0) return; const r = sw[i].el.getBoundingClientRect(), d = Math.max(-40, Math.min(40, e.movementX)); sw[i].va -= d * .55; if (e.clientY > r.top + r.height / 2) sw[i].vb -= d * .8; go(); });
let sl = 0; rail.addEventListener('scroll', () => { const d = rail.scrollLeft - sl; sl = rail.scrollLeft; push(Math.max(-1, Math.min(1, d / 60))); }, { passive: true });
new IntersectionObserver(e => { railOn = e[0].isIntersecting; if (railOn) go(); }).observe(rail);
if (!calm) setInterval(() => { if (railOn && !document.hidden && !dlg.open) push((Math.random() - .5) * .55); }, 3800); // a fan somewhere in the shop

/* ---------- an opened packet ---------- */
const dlg = $('#pack'), box = $('#pbox'); let from = null, spin = null;
const sheets = {}; const sheet = id => sheets[id] = sheets[id] || new Promise((y, n) => { const i = new Image(); i.onload = () => y(i.src); i.onerror = n; i.src = `img/${id}-turn.webp`; });
$$('.pk,.can').forEach(b => b.addEventListener('pointerenter', () => sheet(b.dataset.open).catch(() => {})));
function openPack(id, btn) {
  const p = P[id]; from = btn; p.can ? sound.fizz() : sound.crinkle();
  box.innerHTML = `<button class="x" type="button" aria-label="Close"><svg viewBox="0 0 20 20" fill="none"><path d="M3 3l14 14M17 3L3 17"/></svg></button>
  <div class="in" style="--t:${id === 'resume' ? '#8fb0cf' : p.c}"><div class="spin"><div class="turn still" style="background-image:${p.can ? 'none' : `url(img/${id}.webp)`}"></div><button type="button" data-flip>${p.can ? 'Turn it round' : 'Turn it over'}</button></div>
  <div class="txt"><h3 id="p-name">${p.name}</h3><p class="org">${p.org}${p.when === 'PDF' ? '' : '. ' + p.when}</p>${p.line ? `<p class="lead">${p.line}</p>` : ''}
  <dl class="facts">${p.facts.map(f => `<div><dt>${f[0]}</dt><dd>${f[1]}</dd></div>`).join('')}</dl>
  ${p.eps ? `<ul>${p.eps.map(e => `<li>${e}</li>`).join('')}</ul><p><b>My part:</b> ${p.part}</p>` : ''}
  <div class="acts">${p.pdf ? `<a class="btn" href="https://anudeepgupta.me${p.pdf}" target="_blank" rel="noopener">Open the full deck</a>` : ''}${id === 'resume' ? '<a class="btn" href="Anudeep-Gupta-Resume.pdf" target="_blank" rel="noopener">Open my resume</a>' : ''}<button class="btn line" type="button" data-next>Next one</button></div></div></div>`;
  const t = $('.turn', box), me = spin = { at: 0, to: 0, held: false, ready: false };
  const draw = () => { const k = ((Math.round(me.at) % 24) + 24) % 24; t.style.backgroundPosition = `${k % 6 * 20}% ${Math.floor(k / 6) * 100 / 3}%`; };
  let r = 0, lt = 0;
  const run = n => { const dt = Math.min(.05, (n - lt) / 1000); lt = n; if (!me.held) me.at += (me.to - me.at) * Math.min(1, dt * 5.5); draw(); r = spin === me && dlg.open && (me.held || Math.abs(me.to - me.at) > .02) ? requestAnimationFrame(run) : 0; };
  const kick = () => { if (calm) { me.at = me.to; draw(); } else if (!r) { lt = performance.now(); r = requestAnimationFrame(run); } };
  sheet(id).then(src => { if (spin !== me) return; me.ready = true; t.classList.remove('still'); t.style.backgroundImage = `url(${src})`; draw(); if (!calm) { me.to = 24; setTimeout(kick, 260); } }).catch(() => {});
  $('[data-flip]', box).onclick = () => { if (!me.ready) return; p.can ? sound.tick() : sound.crinkle(); me.to = (Math.round(me.to / 12) + 1) * 12; kick(); };
  t.onpointerdown = e => { if (!me.ready) return; me.held = true; me.x = e.clientX; me.s = me.at; t.setPointerCapture(e.pointerId); kick(); };
  t.onpointermove = e => { if (me.held) { me.at = me.s + (e.clientX - me.x) / 16; if (calm) draw(); } };
  t.onpointerup = t.onpointercancel = () => { if (!me.held) return; me.held = false; me.to = Math.round(me.at / 12) * 12; if (calm) { me.at = me.to; draw(); } kick(); };
  $('.x', box).onclick = () => dlg.close();
  $('[data-next]', box).onclick = () => { const b = from; openPack(ALL[(ALL.indexOf(id) + 1) % ALL.length], b); };
  const first = !dlg.open; if (first) dlg.showModal(); dlg.scrollTop = 0; $('.x', box).focus({ preventScroll: true });
  // the packet is torn off its strip and flies into the window
  if (first && btn && btn.matches('.pk,.can') && !calm) {
    const a = $('img', btn), ra = a.getBoundingClientRect(), rb = t.getBoundingClientRect(), f = a.cloneNode(); f.className = 'fly'; btn.classList.add('off'); t.style.visibility = 'hidden';
    Object.assign(f.style, { left: 0, top: 0, width: ra.width + 'px', height: ra.height + 'px' }); dlg.append(f); const o = dlg.getBoundingClientRect(); void o;
    const k = rb.width * (p.can ? .577 : .87) / ra.width, x2 = rb.left + rb.width * (p.can ? .211 : .065), y2 = rb.top + rb.height * (p.can ? .078 : .05);
    f.animate([{ transform: `translate(${ra.left}px,${ra.top}px)` }, { transform: `translate(${(ra.left + x2) / 2}px,${(ra.top + y2) / 2 + 40}px) scale(${(1 + k) / 2}) rotate(-9deg)`, offset: .5 }, { transform: `translate(${x2}px,${y2}px) scale(${k})` }], { duration: 480, easing: 'cubic-bezier(.4,0,.3,1)' }).finished.finally(() => { f.remove(); t.style.visibility = ''; });
    push(1.2);
  }
}
document.addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b) openPack(b.dataset.open, b); });
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
dlg.addEventListener('close', () => { box.innerHTML = ''; spin = null; $$('.pk.off,.can.off').forEach(b => b.classList.remove('off')); push(.8); if (from) from.focus({ preventScroll: true }); });

/* ---------- price ladder ---------- */
const X = v => (v - 300) / (8000 - 300) * 100;
$('#scale').innerHTML = `<div class="axis"></div><div class="span" style="left:${X(4299)}%;width:${X(7999) - X(4299)}%"></div>
` + [[899, 'For kids', 1, 96], [999, 'The fake', 0, 26], [1499, 'For fans', 1, 24], [2499, 'The match shirt', 1, 84], [4299, 'Official adidas', 0, 26, X(6150)], [4999, 'Numbered cap edition', 1, 24]].map(([v, n, o, l, x], i) => `<div class="tk ${o ? 'ours' : 'them'}" style="left:${Math.max(4, x || X(v))}%;--l:${l}px;--i:${i}"><div class="tag"><b>₹${v.toLocaleString('en-IN')}${v === 4299 ? '–7,999' : ''}</b><span>${n}</span></div><i></i></div>`).join('');

/* ---------- beds: 80 of them, so 22 are 27.5% and 35 are 43.8% ---------- */
$('#dorm').innerHTML = Array.from({ length: 80 }, (_, i) => { const k = (i * 37) % 80; return `<i class="${k < 22 ? 'b' : k < 35 ? 'n' : ''}" style="--i:${k - 22}"></i>`; }).join('');

/* ---------- benchmark, 50 to 85 ---------- */
$('#ruler').innerHTML = '<div class="r"></div>' + [[52.1, 'lowest', 'd'], [66.5, 'average', 'd'], [73, 'Pepperfry', 'u me'], [77.5, 'with our fixes', 'd'], [80.8, 'leader', 'u']].map(m => `<div class="mk ${m[2]}" style="left:${Math.max(5, (m[0] - 50) / 35 * 100)}%"><b>${m[0].toFixed(1)}</b>${m[1]}</div>`).join('');

/* ---------- price a packet ---------- */
const BASE = [[10, 24], [20, 52], [50, 140]], LIM = [[5, 20, 15, 45], [10, 40, 30, 90], [30, 90, 80, 220]], NAMES = ['Small', 'Middle', 'Big'], COL = ['#d98a00', '#d92b1c', '#1673c4'], IMG = ['lays', 'lays', 'lays'];
const round = p => p === 5 || p % 10 === 0;
function market(k, cost) {
  const q = [0, 0, 0]; let none = 0, sales = 0, profit = 0;
  for (const s of [{ n: 600, a: 2.2, l: .30, o: 3.2, r: .6 }, { n: 400, a: 2.6, l: .10, o: 6.9, r: .15 }]) {
    const e = k.map(([p, g]) => Math.exp(s.a * Math.log(g) - s.l * p - (round(p) ? 0 : s.r))), o = Math.exp(s.o), t = o + e[0] + e[1] + e[2];
    e.forEach((x, i) => q[i] += s.n * x / t); none += s.n * o / t;
  }
  k.forEach(([p, g], i) => { sales += q[i] * p; profit += q[i] * (p * .85 - g * cost - 1.2); });
  return { q, none, sales, profit };
}
// the 1,000 shoppers, five to a dot, walking to whatever they pick
const dots = Array.from({ length: 200 }, (_, i) => ({ l: -1, x: 0, y: 0, d: (i * 37 % 200) / 200 })); let cwd, cx, cw = 0, cr = 0, aim = null;
function crowd(v) { const c = v.map(x => Math.round(x / 5)); c[3] += 200 - c.reduce((a, b) => a + b); aim = c; settle(); }
function settle() {
  cwd = cwd || $('#crowd'); if (!aim || !cwd) return; const lanes = $$('#who i'), base = cwd.getBoundingClientRect(), w = Math.round(base.width), h = Math.round(base.height); if (!w) return;
  if (cw !== w || cwd.hh !== h) { const k = Math.min(2, devicePixelRatio || 1); cw = w; cwd.hh = h; cwd.width = w * k; cwd.height = h * k; cx = cwd.getContext('2d'); cx.scale(k, k); }
  const need = aim.slice(); dots.forEach(d => { if (d.l >= 0 && need[d.l] > 0) need[d.l]--; else d.l = -1; });
  const t = performance.now(), fill = [0, 0, 0, 0], lr = lanes.map(e => e.getBoundingClientRect()), gap = Math.min(7.4, lr[0].width / 46);
  dots.forEach(d => { if (d.l < 0) { d.l = need.findIndex(n => n > 0); need[d.l]--; d.new = 1; } const k = fill[d.l]++, r = lr[d.l]; d.x0 = d.x; d.y0 = d.y; d.x1 = r.left - base.left + 4 + Math.floor(k / 3) * gap; d.y1 = r.top - base.top + 5 + k % 3 * 7.5; d.t = t + d.d * (d.new ? 420 : 120); d.hop = d.new ? 1 : 0; d.new = 0; d.r = Math.min(3.1, gap * .43); });
  if (!cr) cr = requestAnimationFrame(walk);
}
function walk(t) {
  let live = false; cx.clearRect(0, 0, cw, cwd.hh);
  for (const d of dots) { let p = calm ? 1 : Math.min(1, Math.max(0, (t - d.t) / (d.hop ? 650 : 260))); if (p < 1) live = true; const e = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2; d.x = d.x0 + (d.x1 - d.x0) * e; d.y = d.y0 + (d.y1 - d.y0) * e; cx.fillStyle = [...COL, '#8296aa'][d.l]; cx.beginPath(); cx.arc(d.x + (d.hop ? Math.sin(p * Math.PI) * 26 : 0), d.y - (d.hop ? Math.abs(Math.sin(p * Math.PI * 3)) * 5 : 0), d.r * (d.hop ? 1 + Math.sin(p * Math.PI) * .5 : 1), 0, 7); cx.fill(); }
  cr = live ? requestAnimationFrame(walk) : 0;
}
addEventListener('resize', () => settle());
const START = market(BASE, .16); let now = BASE.map(x => [...x]), dear = false;
const rs = n => (n < 0 ? '−' : '') + '₹' + Math.round(Math.abs(n)).toLocaleString('en-IN'), per = k => k[0] / k[1] * 100;
$('#packs').innerHTML = NAMES.map((n, i) => `<div class="one" style="--c:${COL[i]}"><div class="slot"><img src="img/${IMG[i]}.webp" alt="" loading="lazy"></div><p class="edge"><b></b><span></span></p>
<label for="p${i}">${n} price<output for="p${i}"></output></label><input id="p${i}" type="range" min="${LIM[i][0]}" max="${LIM[i][1]}" step="1"><label for="g${i}">Weight<output for="g${i}"></output></label><input id="g${i}" type="range" min="${LIM[i][2]}" max="${LIM[i][3]}" step="1"></div>`).join('');
$('#who').innerHTML = [...NAMES.map((n, i) => `<div style="--c:${COL[i]}"><span>${n}</span><i></i><b></b></div>`), '<div style="--c:#9aaec1"><span>Walked away</span><i></i><b></b></div>'].join('') + '<canvas id="crowd" aria-hidden="true"></canvas>';
const MOVES = [['Take ₹10 off the big pack', () => now[2][0] = 40], ['Shrink the small one to 21 g', () => now[0][1] = 21], ['Make the small one ₹11', () => now[0][0] = 11], ['Ingredients cost 6% more', () => dear = true], ['Start again', () => {}]];
$('#moves').innerHTML = MOVES.map(m => `<button type="button">${m[0]}</button>`).join('');
$$('#moves button').forEach((b, i) => b.onclick = () => { now = BASE.map(x => [...x]); dear = false; MOVES[i][1](); sound.tick(); paint(i); });
function paint(move = -1) {
  const m = market(now, dear ? .1696 : .16), kept = 1000 - Math.round(m.none), had = 1000 - Math.round(START.none), dp = Math.round(m.profit) - Math.round(START.profit), ds = Math.round(m.sales) - Math.round(START.sales), lost = had - kept;
  $$('.one').forEach((o, i) => { const [p, g] = now[i]; $('.slot', o).style.setProperty('--s', Math.round(16.2 * Math.sqrt(g))); $('.edge b', o).textContent = '₹' + p; $('.edge span', o).textContent = `₹${per(now[i]).toFixed(1)} per 100 g`; const [op, og] = $$('output', o); op.textContent = '₹' + p; og.textContent = g + ' g'; $('#p' + i).value = p; $('#g' + i).value = g; });
  [...m.q, m.none].forEach((v, i) => { $('b', $('#who').children[i]).textContent = Math.round(v); }); crowd([...m.q, m.none]);
  $('#sales').textContent = rs(m.sales); $('#profit').textContent = rs(m.profit);
  const say = d => d === 0 ? 'same as the start' : `${rs(Math.abs(d))} ${d > 0 ? 'more' : 'less'} than the start`;
  $('#dsales').textContent = say(ds); $('#dprofit').textContent = say(dp);
  $$('#moves button').forEach((b, i) => b.setAttribute('aria-pressed', i < 4 && (i === move || (i === 3 && dear))));
  const odd = now.findIndex(k => !round(k[0])), a = now.map(per); let t;
  if (dear && dp < 0) t = `Ingredients went up and the profit fell. Can you win it back and lose no more than 40 shoppers? You’ve lost ${Math.max(0, lost)} so far. Weight is the quiet lever.`;
  else if (dear) t = lost <= 40 ? 'You won the profit back and kept nearly everyone. That’s the exercise I’d want to do with your real numbers.' : `The profit is back, but ${lost} shoppers left to pay for it. Try getting there with fewer.`;
  else if (a[1] > a[0] * 1.005 || a[2] > a[1] * 1.005) { const i = a[1] > a[0] * 1.005 ? 1 : 2; t = `The ${NAMES[i].toLowerCase()} packet now costs more per 100 g than the one below it. Shoppers who do the maths have no reason to go up a size.`; }
  else if (odd >= 0) t = `₹${now[odd][0]} needs loose change, so some shoppers drop it. ${dp > 0 ? 'Profit still rose, because each sale earns more. I’d want to know if those people come back.' : 'Here that costs more than the higher price brings in.'}`;
  else if (now[2][0] < 50 && dp < 0) t = `The offer moves ${Math.round(m.q[2] - START.q[2])} more big packs and the till looks great. Most of those people would have bought something anyway, so the brand earns less.`;
  else if (now[0][1] < 24) t = `Same ₹10, lighter packet. ${lost > 0 ? `${lost} shoppers walk away and ` : ''}profit ${dp >= 0 ? 'goes up' : 'goes down'}. It works until people notice, and the model can’t tell you when that is.`;
  else if (dp === 0 && ds === 0) t = 'This is the starting shelf. Small gets people in, and big earns the most per packet. Try an offer on the big one first.';
  else t = dp > 0 && lost <= 0 ? 'More profit and no fewer shoppers. Worth testing in a few shops.' : dp > 0 ? `More profit, and ${lost} fewer shoppers. Whether that’s a good trade depends on who left.` : lost < 0 ? `${-lost} more shoppers, and less profit. You’d do this to win new buyers, for a while.` : 'Less profit and fewer shoppers. I’d undo that one.';
  $('#read').textContent = t;
}
$('#packs').addEventListener('input', e => { const i = +e.target.id[1]; now[i][e.target.id[0] === 'p' ? 0 : 1] = +e.target.value; paint(); });
$('#packs').addEventListener('change', () => sound.tick()); paint();

/* ---------- the job, line by line ---------- */
$('#rows').innerHTML = [
  ['Pricing', 'Set every price at a store. Also proposed a data product 12 clients bought at $12K each.', '₹5L+ sales', 'store'],
  ['Brand ladder and packs', 'Four price steps for a football jersey.', '₹899 to ₹4,999', 'nivia'],
  ['Promotions', 'Presented a plan that fills empty beds without a discount.', '+16.3 points, projected', 'beds'],
  ['Competitor benchmarks', 'Built one score for 19 furniture brands.', '19 brands', 'pepper'],
  ['Consumer insight', 'Interviewed furniture shoppers, and read a brand’s own GA4 data.', '30 interviews', 'oohlala'],
  ['Research and deadlines', 'Sized markets for 55+ reports and cut delivery from 7 days to 2–3.', '55+ reports', 'tbrc'],
  ['Excel and PowerPoint', 'Used through nearly three years of consulting and every deck here.', 'Yes'],
  ['Power BI and Python', 'Power BI for charts, Python from my IBM data science courses.', 'Yes'],
  ['Elasticity modelling', 'Only the small model on this page so far.', 'Learning'],
  ['FMCG', 'The nearest I’ve come is planning a ₹69 focus shot, which wasn’t made before I left.', '0%', 'voltix']
].map(r => `<div class="need"><b>${r[0]}</b><p>${r[3] ? `<button type="button" data-open="${r[3]}">${r[1]}</button>` : r[1]}</p><strong>${r[2].replace(/, projected/, '')}</strong></div>`).join('');

/* ---------- headings slam in word by word; numbers roll when reached ---------- */
$$('main h2').forEach(h => { h.innerHTML = h.textContent.split(' ').map((w, i) => `<span class="w" style="--i:${i}">${w}</span>`).join(' '); });
const roll = (el, to, show, ms = 1100) => { if (calm) return; const t0 = performance.now(), from = to * .35; (function f(t) { const p = Math.min(1, Math.max(0, t - t0) / ms), e = 1 - Math.pow(1 - p, 4); el.textContent = show(from + (to - from) * e); if (p < 1) requestAnimationFrame(f); else el.textContent = show(to); })(t0); };
const inr = n => '₹' + Math.round(n).toLocaleString('en-IN');
const ROLL = { beds() { $$('.pair dd').forEach((d, i) => roll(d, [1069, 1091][i], inr)); setTimeout(() => roll($$('.dorm figcaption b')[1], 43.8, n => n.toFixed(1) + '%', 1900), 500); }, bench() { $$('.mk b').forEach((b, i) => roll(b, +b.textContent, n => n.toFixed(1), 900 + i * 200)); }, ladder() { $$('.tk.ours b').forEach((b, i) => roll(b, [899, 1499, 2499, 4999][i], inr, 900 + i * 250)); } };

/* ---------- loose snacks that fall and turn as you scroll ---------- */
const DROPS = [['iron', 'chip', 93, 12, 150], ['iron', 'chip', 2, 78, 110], ['iron', 'chip', 47, 90, 90], ['ladder', 'ice', 90, 30, 130], ['ladder', 'ice', 50, 60, 90], ['beds', 'curl', 45, 8, 130], ['beds', 'curl', 94, 80, 150], ['bench', 'lime', 92, 14, 150], ['bench', 'lime', 60, 84, 110], ['shelf', 'chip', 3, 10, 120], ['shelf', 'corn', 94, 16, 140], ['label', 'corn', 94, 72, 170], ['label', 'chip', 80, 88, 120], ['contact', 'ice', 46, 14, 120], ['contact', 'chip', 2, 84, 150], ['contact', 'curl', 52, 80, 130]];
const falling = DROPS.map(([s, k, x, y, w], i) => {
  const e = new Image(), S = $('#' + s), v = .25 + (i * .37 % 1) * .5, r = (i % 2 ? 1 : -1) * (.12 + (i * .23 % 1) * .2);
  e.src = `img/bit-${k}.webp?v=4`; e.alt = ''; e.decoding = 'async'; e.className = 'bit' + (x > 12 && x < 88 ? ' mid' : x < 50 ? ' lft' : ' rgt');
  e.style.cssText = `left:${x}%;top:${y}%;--w:${Math.round(w * 1.3)}px;--y:${Math.round(v * 760)}px;--a:${i * 47 % 360}deg;--t:${Math.round(r * 760)}deg`; S.prepend(e); return { e, S, v, r, a: i * 47 % 360 };
});
const tapes = $$('.tape');
// Chrome and Edge move these on the graphics chip, in step with the scroll (see "falling" in the styles). Other browsers use this.
if (!calm && !CSS.supports('animation-timeline: view()')) {
  let fq = 0, at = [];
  const measure = () => { const o = scrollY; at = [...falling.map(f => f.S), ...tapes].map(s => { const r = s.getBoundingClientRect(); return [r.top + o, r.height]; }); };
  const fall = () => {
    fq = 0; const o = scrollY, h = innerHeight;
    falling.forEach((f, i) => { const [t, n] = at[i]; if (t + n < o - 300 || t > o + h + 300) return; const d = o + h / 2 - t - n / 2; f.e.style.transform = `translate3d(0,${(d * f.v).toFixed(1)}px,0) rotate(${(f.a + d * f.r).toFixed(1)}deg)`; });
    tapes.forEach((t, i) => { const y = at[falling.length + i][0] - o; if (y > -200 && y < h + 200) t.firstChild.style.setProperty('--x', ((y - h) * (i ? -.3 : .3)).toFixed(1) + 'px'); });
  };
  addEventListener('scroll', () => { if (!fq) fq = requestAnimationFrame(fall); }, { passive: true });
  new ResizeObserver(() => { measure(); fall(); }).observe(document.body);
}

/* ---------- arriving, tabs, copy ---------- */
const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); ROLL[e.target.id] && ROLL[e.target.id](); seen.unobserve(e.target); } }), { threshold: .16 });
$$('main>section').forEach(s => seen.observe(s));
const hung = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in2'); hung.unobserve(e.target); } }), { threshold: .05 });
$$('.label .hang').forEach(s => hung.observe(s));
const tabs = $$('.strip div a'), secs = tabs.map(a => $(a.hash)); let q = 0;
let tops = [], tall = 0, was = -2; new ResizeObserver(() => { const o = scrollY; tops = secs.map(s => s.getBoundingClientRect().top + o); tall = root.scrollHeight; lit(); }).observe(document.body);
function lit() { q = 0; let k = -1; tops.forEach((t, i) => { if (t - scrollY < innerHeight * .4) k = i; }); if (tall && innerHeight + scrollY > tall - 80) k = secs.length - 1; if (k === was) return; was = k; tabs.forEach((a, i) => { if (a.classList.contains('on') === (i === k)) return; a.classList.toggle('on', i === k); if (i === k) { a.setAttribute('aria-current', 'true'); const b = a.parentNode; b.scrollTo({ left: a.offsetLeft - b.offsetLeft - b.clientWidth / 2 + a.offsetWidth / 2, behavior: calm ? 'auto' : 'smooth' }); } else a.removeAttribute('aria-current'); }); }
let sy = 0; addEventListener('scroll', () => { if (!q) q = requestAnimationFrame(lit); const d = scrollY - sy; sy = scrollY; if (railOn && Math.abs(d) > 4) push(Math.max(-.5, Math.min(.5, d / 160))); }, { passive: true }); lit();
$('#copy').onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText('anudeepgupta31@gmail.com'); b.textContent = 'Copied'; } catch { b.textContent = 'Select it to copy'; } setTimeout(() => b.textContent = 'Copy', 1800); };
window.shopReady = 1;
}
