'use strict';
// The opening: ribbons of light fly in and land as "AG", the camera goes through the A, then "Who do you want to watch?".
window.Intro = (() => {
  const $ = (s, r = document) => r.querySelector(s);
  const root = document.documentElement, gate = $('#gate'), cv = $('#lamps'), cx = cv.getContext('2d');
  const HIT = 1.5, OUT = 3.05, END = 3.8;
  let ac = null, play = null, raf = 0, done = null, timers = [];

  /* ---------- sound ---------- */
  function wake() {
    try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); play = play || Sound.kit(ac); } catch { play = null; }
  }
  // short sounds in the same family as the opening
  const say = f => { if (play) f(ac.currentTime + .005); };
  const pop = () => say(t => { play.bell(t, 587.33, .2, .7, -.2); play.bell(t + .09, 880, .22, 1.1, .2); });
  const thunk = i => say(t => { play.boom(t, .34, .3, 105, 50); play.bell(t, [587.33, 739.99, 880, 1174.66][i % 4], .07, .8, i * .4 - .6, 1); });
  const zap = () => say(t => { play.air(t, .26, 5200, 900, .13, .01, 1.6); play.bell(t, 1174.66, .035, .3); });
  const cut = last => say(t => { play.boom(t, .34, .4, 96, 46); play.air(t, .2, 6500, 3000, .07, .006); if (last) { play.pad(t, [146.83, 220, 293.66, 369.99, 440], .28, 1.8); play.bell(t, 1174.66, .1, 1.6, 0, 1); } });
  const tick = () => say(t => play.bell(t, 880, .025, .12, 0, .2));

  /* ---------- the mark: ribbons of light fly in, land as AG, then the camera goes through the A ---------- */
  const HALF = .5, W2 = .088, DOOR = [-.55, .035], STRANDS = 18;
  const COL = [[31, 92, 255], [150, 70, 255], [255, 60, 135]];
  const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
  const hue = x => { const k = Math.max(0, Math.min(1, (x + 1) / 2)) * 2; return mix(COL[k < 1 ? 0 : 1], COL[k < 1 ? 1 : 2], k % 1 || (k === 2 ? 1 : 0)); };
  const clamp = v => Math.max(0, Math.min(1, v)), soft = v => { v = clamp(v); return v * v * (3 - 2 * v); }, out3 = v => 1 - Math.pow(1 - clamp(v), 3);
  // letters 1 unit tall, centred on 0,0
  const arc = []; for (let i = 0; i <= 60; i++) { const a = (-42 - 311 * i / 60) * Math.PI / 180; arc.push([.54 + .413 * Math.cos(a), .413 * Math.sin(a)]); }
  const STROKES = [
    { p: [[-.955, .505], [-.55, -.5]], from: [-3.2, 1.3], at: -.34 },
    { p: [[-.55, -.5], [-.145, .505]], from: [.7, -2.2], at: -.04 },
    { p: [...arc, [.56, .05]], from: [3.3, 1.6], at: .1 },
    { p: [[-.2, .215], [-.9, .215]], from: [3.5, -.6], at: .36 }
  ];
  function strands() {
    const all = [];
    for (const s of STROKES) {
      const line = []; s.p.forEach((q, i) => { if (!i) return line.push(q); const a = s.p[i - 1], n = Math.max(1, Math.ceil(Math.hypot(q[0] - a[0], q[1] - a[1]) / .05)); for (let k = 1; k <= n; k++) line.push([a[0] + (q[0] - a[0]) * k / n, a[1] + (q[1] - a[1]) * k / n]); });
      const d = [line[1][0] - line[0][0], line[1][1] - line[0][1]], m = Math.hypot(...d); d[0] /= m; d[1] /= m;
      for (let j = 0; j < STRANDS; j++) {
        const o = (j / (STRANDS - 1) - .5) * 2, r = Math.random(), pts = [];
        const edge = line.map((q, i) => { const a = line[Math.max(0, i - 1)], b = line[Math.min(line.length - 1, i + 1)], x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1; return [q[0] - y / l * o * W2 * .94, q[1] + x / l * o * W2 * .94]; });
        const S = edge[0], A = [s.from[0] - d[1] * o * 1.5, s.from[1] + d[0] * o * 1.5], C = [S[0] - d[0] * 1.5 - d[1] * o * .5, S[1] - d[1] * 1.5 + d[0] * o * .5], B = [(A[0] + C[0]) / 2 + d[1] * .5, (A[1] + C[1]) / 2 - d[0] * .5];
        for (let k = 0; k < 44; k++) { const u = k / 44, v = 1 - u; pts.push([0, 1].map(i => v * v * v * A[i] + 3 * v * v * u * B[i] + 3 * v * u * u * C[i] + u * u * u * S[i])); }
        all.push({ pts: pts.concat(edge), lead: 44, at: s.at + r * .13, r, c: hue(S[0] + o * .1).join() });
      }
    }
    return all;
  }
  const letters = (() => { const a = new Path2D('M-1 .62L-.55 -.5L-.1 .62M-.86 .215H-.24'), g = new Path2D(); arc.forEach((q, i) => i ? g.lineTo(...q) : g.moveTo(...q)); g.lineTo(.56, .05); a.addPath(g); return a; })();
  function build() {
    const dpr = Math.min(devicePixelRatio || 1, 1.75), W = cv.width = innerWidth * dpr, H = cv.height = innerHeight * dpr;
    const glow = document.createElement('canvas'); glow.width = Math.ceil(W / 10); glow.height = Math.ceil(H / 10);
    const rays = [...Array(70)].map((_, i) => ({ a: (i + Math.random()) / 70 * Math.PI * 2, r: .55 + Math.random() * .9, w: .4 + Math.random(), s: .7 + Math.random() * .8, c: hue(Math.cos(i / 70 * Math.PI * 2)).join() }));
    const far = document.createElement('canvas'); far.width = Math.ceil(W / 36); far.height = Math.ceil(H / 36);
    return { W, H, far, fx: far.getContext('2d'), U: innerWidth < 700 ? W * .4 : Math.min(W * .25, H * .47), T: strands(), glow, gx: glow.getContext('2d'), rays };
  }
  function frame(S, t) {
    const { W, H, U, T, glow, gx, far, fx, rays } = S, hit = t - HIT, go = clamp((t - OUT) / (END - OUT));
    // slow push while it holds, then through the opening of the A
    const z = (1 + .05 * soft(t / OUT)) * Math.pow(46, Math.pow(go, 1.9)), k = soft(go * 1.9);
    const cxx = W / 2 - DOOR[0] * U * z * k, cyy = H * .46 + (H * .04 - DOOR[1] * U * z) * k;
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = 1; cx.globalCompositeOperation = 'source-over'; cx.fillStyle = '#05060c'; cx.fillRect(0, 0, W, H);
    const view = () => cx.setTransform(U * z, 0, 0, U * z, cxx, cyy);
    view(); cx.globalCompositeOperation = 'lighter'; cx.lineCap = 'round'; cx.lineJoin = 'round';
    const solid = soft((hit + .04) / .16);
    if (hit < .5) for (const s of T) {
      const p = clamp((t - s.at) / (HIT - s.at)); if (!p) continue;
      const e = 1 - Math.pow(1 - p, 2.1), n = s.pts.length - 1, head = e * n, tail = s.lead * soft((p - .3) / .7);
      const i0 = Math.floor(tail), i1 = Math.floor(head), at = (i, f) => [s.pts[i][0] + (s.pts[Math.min(n, i + 1)][0] - s.pts[i][0]) * f, s.pts[i][1] + (s.pts[Math.min(n, i + 1)][1] - s.pts[i][1]) * f], end = at(i1, head - i1);
      cx.beginPath(); cx.moveTo(...at(i0, tail - i0)); for (let i = i0 + 1; i <= i1; i++) cx.lineTo(...s.pts[i]); cx.lineTo(...end);
      cx.strokeStyle = `rgb(${s.c})`; cx.globalAlpha = (.42 + .5 * s.r) * (1 - soft(hit / .4)); cx.lineWidth = .0045 + .006 * p; cx.stroke();
      if (p < 1) { cx.fillStyle = '#fff'; cx.globalAlpha = .9 * (1 - p * .6); cx.beginPath(); cx.arc(...end, .0085, 0, 7); cx.fill(); }
    }
    if (solid > 0) {
      // the letters themselves, cut flat at top and bottom, with one sweep of light across them
      cx.save(); cx.beginPath(); cx.rect(-1.4, -HALF, 2.8, HALF * 2); cx.clip(); cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = solid; cx.lineCap = 'butt'; cx.lineJoin = 'miter'; cx.lineWidth = W2 * 2;
      const g = cx.createLinearGradient(-1.04, -.2, 1.04, .2), sw = (hit - .32) / .75, flash = Math.exp(-Math.max(0, hit) * 5) * .85;
      for (let i = 0; i <= 24; i++) { const x = i / 24, w = Math.max(flash, .8 * Math.max(0, 1 - Math.abs(x - sw * 1.3 + .15) * 6)); g.addColorStop(x, `rgb(${mix(hue(x * 2 - 1), [255, 255, 255], w)})`); }
      cx.strokeStyle = g; cx.stroke(letters); cx.restore();
    }
    if (hit > 0 && hit < 1.5) {
      // the landing throws light outwards
      cx.globalCompositeOperation = 'lighter';
      for (const r of rays) {
        const q = clamp(hit / r.s), a = .62 + out3(q) * 2.6 * r.r, b = .62 + out3(q * .82) * 2.2 * r.r * q; cx.globalAlpha = Math.pow(1 - q, 1.6) * .85; if (cx.globalAlpha < .01) continue;
        cx.strokeStyle = `rgb(${r.c})`; cx.lineWidth = .006 * r.w; cx.beginPath(); cx.moveTo(Math.cos(r.a) * b * 1.5, Math.sin(r.a) * b); cx.lineTo(Math.cos(r.a) * a * 1.5, Math.sin(r.a) * a); cx.stroke();
      }
    }
    if (go > 0) {
      // speed lines while passing through
      cx.setTransform(1, 0, 0, 1, W / 2, H / 2); cx.globalCompositeOperation = 'lighter';
      for (const r of rays) { const v = (go * 1.5 * r.s + r.r) % 1, R = Math.hypot(W, H) * .6; cx.globalAlpha = Math.sin(Math.PI * go) * v * .8; cx.strokeStyle = `rgb(${r.c})`; cx.lineWidth = r.w * W / 700 * (.4 + v); cx.beginPath(); cx.moveTo(Math.cos(r.a) * R * v * v, Math.sin(r.a) * R * v * v); cx.lineTo(Math.cos(r.a) * R * (v * v + .16 * v), Math.sin(r.a) * R * (v * v + .16 * v)); cx.stroke(); }
    }
    // glow: a tiny copy of the picture laid back over itself
    gx.globalCompositeOperation = 'copy'; gx.imageSmoothingQuality = 'high'; gx.drawImage(cv, 0, 0, glow.width, glow.height); fx.globalCompositeOperation = 'copy'; fx.imageSmoothingQuality = 'high'; fx.drawImage(glow, 0, 0, far.width, far.height);
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalCompositeOperation = 'lighter'; cx.imageSmoothingEnabled = true; cx.imageSmoothingQuality = 'high';
    const lit = Math.exp(-Math.abs(hit) * 3.5); cx.globalAlpha = .1 + .25 * lit; cx.drawImage(glow, 0, 0, W, H); cx.globalAlpha = .3 + .5 * lit; cx.drawImage(far, 0, 0, W, H);
    if (go > .72) { cx.globalCompositeOperation = 'source-over'; cx.globalAlpha = soft((go - .72) / .28); cx.fillStyle = '#05060c'; cx.fillRect(0, 0, W, H); }
  }

  /* ---------- steps ---------- */
  const stop = () => { cancelAnimationFrame(raf); timers.forEach(clearTimeout); timers = []; };
  const step = n => { gate.dataset.step = n; };
  function run() {
    stop(); step('logo');
    const S = build(), t0 = performance.now(); if (play) play.open(ac.currentTime + .02, HIT, OUT, END);
    timers.push(setTimeout(() => gate.classList.add('named'), HIT * 1000 + 260), setTimeout(() => gate.classList.remove('named'), OUT * 1000 - 330));
    (function loop() { const t = (performance.now() - t0) / 1000; frame(S, Math.min(t, END)); if (t < END) raf = requestAnimationFrame(loop); else profiles(); })();
  }
  function profiles() {
    stop(); gate.classList.remove('named'); step('who');
    const f = $('#who button'); f && f.focus({ preventScroll: true });
  }
  function choose(btn, id) {
    if (gate.dataset.busy) return; wake(); pop();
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
  $('#begin').addEventListener('click', () => { wake(); run(); });
  // browsers hold sound until the first tap or key, so the first one anywhere starts it
  ['pointerdown', 'keydown'].forEach(n => addEventListener(n, () => wake(), { once: true }));
  return {
    start(cb) { done = cb; root.classList.add('gated'); step('start'); },
    replay() { root.classList.add('gated'); wake(); run(); },
    who() { root.classList.add('gated'); profiles(); },
    choose, tick, thunk, zap, cut, wake, preview: t => { const S = build(); frame(S, t); }
  };
})();
