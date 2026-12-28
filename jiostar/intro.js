'use strict';
// The opening: floodlights come on bank by bank and leave "AG" lit, then "Who's watching?".
// All sound is made here with Web Audio, so there is no audio file.
window.Intro = (() => {
  const $ = (s, r = document) => r.querySelector(s);
  const root = document.documentElement, gate = $('#gate'), cv = $('#lamps'), cx = cv.getContext('2d');
  const BANKS = [.3, .68, 1.06, 1.44], HIT = 2.05, OUT = 3.75, END = 4.5;
  let ac = null, master = null, muted = false, raf = 0, done = null, timers = [];

  /* ---------- sound ---------- */
  function wake() {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      ac.resume();
      if (!master) { master = ac.createGain(); const c = ac.createDynamicsCompressor(); master.connect(c); c.connect(ac.destination); }
      master.gain.value = muted ? 0 : .8;
    } catch { ac = null; }
  }
  function noise(at, len, type, freq, q, peak, rise) {
    const n = Math.ceil(ac.sampleRate * len), b = ac.createBuffer(1, n, ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = b; f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(peak, at + rise); g.gain.exponentialRampToValueAtTime(.0001, at + len);
    s.connect(f); f.connect(g); g.connect(master); s.start(at); return f;
  }
  function tone(at, freq, len, type, peak, rise = .01, to) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, at); if (to) o.frequency.exponentialRampToValueAtTime(to, at + len * .5);
    g.gain.setValueAtTime(.0001, at); g.gain.exponentialRampToValueAtTime(peak, at + rise); g.gain.exponentialRampToValueAtTime(.0001, at + len);
    o.connect(g); g.connect(master); o.start(at); o.stop(at + len + .05);
  }
  function score() {
    if (!ac) return;
    const t = ac.currentTime + .02;
    BANKS.forEach((b, i) => {                       // a heavy switch, then the lamp's hum
      tone(t + b, 120 - i * 8, .34, 'sine', .75, .004, 42);
      noise(t + b, .07, 'bandpass', 2600, 1.2, .5, .002);
      tone(t + b, 196 + i * 49, HIT - b + .1, 'triangle', .035, .1);
    });
    const crowd = noise(t + .9, 3.4, 'bandpass', 700, .6, .34, 1.35);   // the crowd rising
    crowd.frequency.linearRampToValueAtTime(1500, t + HIT + .2);
    tone(t + HIT, 73.4, 1.9, 'sine', .8, .006, 55);
    [293.7, 440, 587.3, 740, 1174.7].forEach((f, i) => { tone(t + HIT + i * .055, f, 2.1 - i * .12, 'triangle', .17 - i * .018, .015); tone(t + HIT + i * .055, f * 1.004, 1.8, 'sine', .08, .03); });
  }
  function pop() { if (!ac) return; const t = ac.currentTime; tone(t, 587.3, .22, 'triangle', .22); tone(t + .1, 880, .42, 'triangle', .22); }
  const live = () => ac && master && !muted;
  function thunk(i) { if (!live()) return; const t = ac.currentTime; tone(t, 120 - i * 8, .34, 'sine', .55, .004, 42); noise(t, .07, 'bandpass', 2600, 1.2, .35, .002); }
  function zap() { if (!live()) return; const t = ac.currentTime; noise(t, .28, 'bandpass', 3200, 2, .22, .01); tone(t, 900, .24, 'sawtooth', .05, .004, 120); }
  function cut(last) { if (!live()) return; const t = ac.currentTime; tone(t, 92, .5, 'sine', .7, .004, 40); noise(t, .22, 'highpass', 4200, .7, .14, .004); if (last) [293.7, 440, 587.3, 880].forEach((f, i) => tone(t + i * .06, f, 1.8, 'triangle', .14, .02)); }
  function tick() { if (ac) tone(ac.currentTime, 420, .07, 'sine', .07); }

  /* ---------- lamps ---------- */
  function sprite(rgb) {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, '#fff'); g.addColorStop(.2, `rgba(${rgb},.95)`); g.addColorStop(.42, `rgba(${rgb},.28)`); g.addColorStop(1, `rgba(${rgb},0)`);
    x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c;
  }
  const mixc = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  function build() {
    const dpr = Math.min(devicePixelRatio || 1, 1.5), W = innerWidth, H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    const cols = W < 700 ? 27 : 61, s = cv.width / cols, rows = Math.ceil(cv.height / s);
    const t = document.createElement('canvas'); t.width = cols; t.height = rows; const x = t.getContext('2d', { willReadFrequently: true });
    let px = Math.min(rows * .62, cols * .62); x.font = `800 ${px}px Anek, sans-serif`;
    const fit = cols * (W < 700 ? .84 : .5) / x.measureText('AG').width; if (fit < 1) px *= fit;
    x.font = `800 ${px}px Anek, sans-serif`; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; x.fillText('AG', cols / 2, rows * .46 + px * .33);
    const d = x.getImageData(0, 0, cols, rows).data, L = [];
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      L.push({ x: (c + .5) * s, y: (r + .5) * s, k: c / cols, bank: [0, 3, 1, 2][Math.min(3, Math.floor(c / cols * 4))], on: d[(r * cols + c) * 4 + 3] > 120,
        dist: Math.hypot(c - cols / 2, r - rows * .46) / cols, j: Math.random() });
    }
    const B = [31, 92, 255], V = [150, 70, 255], P = [255, 60, 135];
    const hues = [...Array(12).keys()].map(i => sprite(mixc(i < 6 ? B : V, i < 6 ? V : P, (i % 6) / 5).join()));
    const dark = document.createElement('canvas'); dark.width = cv.width; dark.height = cv.height; const k = dark.getContext('2d');
    k.fillStyle = '#05060c'; k.fillRect(0, 0, dark.width, dark.height); k.fillStyle = '#121627';
    for (const l of L) { k.beginPath(); k.arc(l.x, l.y, s * .3, 0, 7); k.fill(); }
    return { L, s, hues, white: sprite([214, 228, 255].join()), dark };
  }
  function frame(S, t) {
    const { L, s, hues, white, dark } = S, W = cv.width, H = cv.height;
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = 1;
    const z = t > OUT ? 1 + Math.pow((t - OUT) / (END - OUT), 2.4) * 9 : 1 + Math.max(0, t - HIT) * .035;
    cx.fillStyle = '#05060c'; cx.fillRect(0, 0, W, H);
    cx.setTransform(z, 0, 0, z, W / 2 * (1 - z), H * .46 * (1 - z)); cx.drawImage(dark, 0, 0);
    cx.globalCompositeOperation = 'lighter';
    const hit = t - HIT;
    for (const l of L) {
      const a = t - BANKS[l.bank] - l.j * .05; let v = 0, img = white, size = s * 1.9;
      if (a > 0) v = .3 + .7 * Math.exp(-a * 5) - (a < .16 && l.j > .6 ? .35 : 0);
      if (hit > -.05) {
        if (l.on) { const w = Math.max(0, 1 - Math.abs(l.k - hit * .75) * 7); v = .82 + .18 * Math.exp(-hit * 4) + w * .4; img = w > .35 || hit < .06 ? white : hues[Math.min(11, Math.floor(l.k < .2 ? 0 : (l.k - .2) / .6 * 12))]; size = s * (2.3 + 1.6 * Math.exp(-Math.max(0, hit) * 5)); }
        else v *= Math.max(0, 1 - Math.max(0, hit - l.dist * .5) * 7);
      }
      if (v < .02) continue;
      cx.globalAlpha = Math.min(1, v); cx.drawImage(img, l.x - size / 2, l.y - size / 2, size, size);
    }
  }

  /* ---------- steps ---------- */
  const stop = () => { cancelAnimationFrame(raf); timers.forEach(clearTimeout); timers = []; };
  const step = n => { gate.dataset.step = n; };
  async function run() {
    stop(); step('logo');
    if (root.classList.contains('calm')) return profiles();
    try { await document.fonts.load('800 100px Anek'); } catch {}
    const S = build(), t0 = performance.now(); score();
    timers.push(setTimeout(() => gate.classList.add('named'), HIT * 1000 + 200), setTimeout(() => gate.classList.remove('named'), OUT * 1000 - 60));
    (function loop() { const t = (performance.now() - t0) / 1000; frame(S, Math.min(t, END)); if (t < END) raf = requestAnimationFrame(loop); else profiles(); })();
  }
  function profiles() {
    stop(); gate.classList.remove('named'); step('who');
    const f = $('#who button'); f && f.focus({ preventScroll: true });
  }
  function choose(btn, id) {
    if (gate.dataset.busy) return; wake(); pop();
    if (root.classList.contains('calm')) return finish(id);
    gate.dataset.busy = 1; const face = btn.querySelector('.face'), r = face.getBoundingClientRect(), k = Math.min(1.5, 230 / r.width);
    btn.classList.add('chosen'); gate.classList.add('picked');
    const mid = `translate(${innerWidth / 2 - r.x - r.width / 2}px,${innerHeight / 2 - r.y - r.height / 2}px) scale(${k})`;
    const home = $('#me').getBoundingClientRect(), end = `translate(${home.x + home.width / 2 - r.x - r.width / 2}px,${home.y + home.height / 2 - r.y - r.height / 2}px) scale(${home.width / r.width})`;
    face.animate([{ transform: 'none' }, { transform: mid }], { duration: 480, easing: 'cubic-bezier(.2,.9,.25,1.12)', fill: 'forwards' });
    timers.push(setTimeout(() => {
      gate.classList.add('leave'); finish(id, true);
      const a = face.animate([{ transform: mid }, { transform: end }], { duration: 620, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' });
      a.onfinish = () => { clear(); face.getAnimations().forEach(x => x.cancel()); };
    }, 1250));
  }
  function clear() { stop(); root.classList.remove('gated'); gate.className = ''; delete gate.dataset.busy; document.querySelectorAll('#who .chosen').forEach(b => b.classList.remove('chosen')); step('off'); }
  function finish(id, later) { if (!later) clear(); else root.classList.remove('gated'); done && done(id); }

  /* ---------- wiring ---------- */
  $('#begin').addEventListener('click', () => { if (root.classList.contains('calm')) window.setCalm(false); wake(); run(); });
  $('#skip').addEventListener('click', () => { if (gate.dataset.step === 'who') finish('analyst'); else profiles(); });
  $('#snd').addEventListener('click', e => { muted = !muted; if (master) master.gain.value = muted ? 0 : .8; e.currentTarget.setAttribute('aria-pressed', !muted); e.currentTarget.textContent = muted ? 'Sound off' : 'Sound on'; });
  return {
    start(cb) { done = cb; root.classList.add('gated'); step('start'); },
    replay() { root.classList.add('gated'); wake(); run(); },
    who() { root.classList.add('gated'); profiles(); },
    choose, tick, thunk, zap, cut, wake, preview: t => { const S = build(); frame(S, t); }
  };
})();
