'use strict';
// The show: the lit figure on the home screen, the trailer, the stadium that fills, and the rolling numbers.
// Nothing here draws unless it is on screen.
window.Show = (() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement, calm = () => root.classList.contains('calm'), rnd = Math.random;
  const seenOnce = (el, at, fn) => new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); fn(); } }, { threshold: at }).observe(el);

  /* ---------- home screen: one person, four roles ---------- */
  const POSES = [['gamer', 'PLAYS'], ['analyst', 'PRICES'], ['organiser', 'RUNS IT'], ['pitcher', 'PITCHES']];
  const PW = 1240, PH = 1060, T = 620, EVERY = 3800;
  let fig, fx, word, now = 1, plates = [], ghosts = {}, busy = 0, timer = 0, playing = false, k = 1;
  const load = POSES.map(p => { const i = new Image(); i.src = `img/pose-${p[0]}.webp?v=3`; return i.decode().then(() => i).catch(() => null); });
  const arena = () => `<div class="arena"><div class="rigs">${[0, 1, 2, 3].map(i => `<i class="beam" style="--i:${i}"></i>`).join('')}${[0, 1, 2, 3].map(i => `<u class="rig" style="--i:${i}">${'<b></b>'.repeat(8)}</u>`).join('')}</div><b class="word">${POSES[1][1]}</b><canvas class="fig" width="${PW}" height="${PH}"></canvas></div>`;
  function plate(i) {
    if (plates[i]) return plates[i];
    const im = plates.src && plates.src[i]; if (!im) return null;
    const c = document.createElement('canvas'); c.width = PW * k; c.height = PH * k;
    const s = POSES[i][0] !== 'organiser' || innerWidth > 820 ? 1 : k < 1 ? .62 : .82; // on small screens the HYROX letters shrink to fit
    c.getContext('2d').drawImage(im, c.width * (1 - s) / 2, s < 1 ? c.height * -.08 : 0, c.width * s, c.height * s);
    return (plates[i] = c);
  }
  function ghost(i, col) {
    const key = i + col; if (ghosts[key]) return ghosts[key];
    const c = document.createElement('canvas'); c.width = fig.width; c.height = fig.height; const g = c.getContext('2d');
    g.drawImage(plate(i), 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); return (ghosts[key] = c);
  }
  const label = i => { word.textContent = POSES[i][1]; word.dataset.pose = POSES[i][0]; };
  const still = i => { const p = plate(i); if (!p) return; fx.clearRect(0, 0, fig.width, fig.height); fx.drawImage(p, 0, 0); };
  function mount(el, start) {
    fig = $('.fig', el); word = $('.word', el); fx = fig.getContext('2d'); k = innerWidth < 700 ? .7 : 1; fig.width = PW * k; fig.height = PH * k;
    Promise.all(load).then(a => { plates.src = a; still(now); (window.requestIdleCallback || setTimeout)(() => POSES.forEach((_, i) => { if (plate(i)) { ghost(i, '#1f5cff'); ghost(i, '#f0327f'); } })); });
  }
  // the figure breaks into slices of the old and the new pose, with blue and pink edges
  function slices(a, b, g, m) {
    const W = fig.width, H = fig.height, base = m > .5 ? b : a, off = Math.round((8 + rnd() * 22) * g * k);
    fx.clearRect(0, 0, W, H); fx.globalAlpha = .75 * g; fx.drawImage(ghost(base, '#1f5cff'), -off, 0); fx.drawImage(ghost(base, '#f0327f'), off, 0); fx.globalAlpha = 1;
    for (let y = 0; y < H;) {
      const h = Math.max(2, Math.round((4 + rnd() * (rnd() < .25 ? 90 : 24)) * k)), dx = rnd() < .5 * g ? Math.round((rnd() - .5) * W * .22 * g) : 0;
      fx.drawImage(plate(rnd() < m ? b : a), 0, y, W, h, dx, y, W, h); y += h;
    }
    fx.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < 7 * g; i++) { fx.fillStyle = `rgba(${rnd() < .5 ? '90,130,255' : '255,80,150'},${.55 * g})`; fx.fillRect(0, rnd() * H, W, (1 + rnd() * 5) * k); }
    fx.globalCompositeOperation = 'source-over';
  }
  function to(i, quiet) {
    if (!fig || i === now) return; const a = now; now = i; label(i);
    if (calm() || !plate(a) || !plate(i)) { still(i); return; }
    word.classList.remove('hit'); void word.offsetWidth; word.classList.add('hit'); fig.parentNode.classList.add('zap'); if (!quiet) window.Intro && Intro.zap();
    const id = ++busy, t0 = performance.now(); let last = 0;
    (function f(t) {
      if (id !== busy) return; const p = Math.min(1, Math.max(0, t - t0) / T);
      if (t - last > 32 || p === 1) { last = t; if (p === 1) still(i); else slices(a, i, Math.sin(Math.PI * p), p); }
      if (p < 1) requestAnimationFrame(f); else fig.parentNode.classList.remove('zap');
    })(t0);
  }
  function play(on) { if (on === playing) return; playing = on; clearInterval(timer); if (on) timer = setInterval(() => to((now + 1) % 4, true), EVERY); }
  function pose(name) { const i = Math.max(0, POSES.findIndex(p => p[0] === name)); if (fig && plates.src) { now = i; still(i); label(i); } else now = i; }

  /* ---------- trailer ---------- */
  function trailer(SHOTS, art) {
    const box = $('#reel'), bars = $('#reelbars'), btn = $('#reelplay'), HOLD = 2700;
    box.innerHTML = SHOTS.map((s, i) => `<div class="shot">${s.v ? `<div class="desk2${s.tall ? ' tall' : ''}"><video src="img/${s.v}.mp4" ${s.tall ? '' : `poster="img/${s.v}.webp"`} muted loop playsinline preload="metadata"></video></div>` : s.f ? `<div class="desk2${s.tall ? ' tall' : ''}${s.warm ? ' warm' : ''}"><img src="img/${s.f}.webp" alt="" loading="lazy"></div>` : s.i ? `<img src="img/${s.i}.webp" alt="" loading="lazy" style="object-position:${s.p || '50% 40%'}">` : `<div class="svg">${art[s.a]()}</div>`}<div class="say"><b>${s.b}</b><span>${s.s}</span></div></div>`).join('');
    bars.innerHTML = SHOTS.map((s, i) => `<button type="button" aria-label="Part ${i + 1}: ${s.b}"><i></i></button>`).join('');
    const shots = $$('.shot', box), segs = $$('button', bars); let at = -1, t = 0, on = false, want = true, vis = false;
    function cut(i) {
      const old = shots[at]; shots.forEach(s => s.classList.remove('was')); if (old && i !== at) { old.classList.add('was'); old.classList.remove('on'); const v = $('video', old); if (v) setTimeout(() => v.pause(), 500); }
      at = i; shots[i].classList.add('on'); segs.forEach((s, n) => { s.classList.toggle('done', n < i); s.classList.toggle('on', n === i); }); if (window.Intro) Intro.cut(i === SHOTS.length - 1);
      const v = $('video', shots[i]); if (v && on) v.play().catch(() => {}); clearTimeout(t); if (on) { if (i < SHOTS.length - 1) t = setTimeout(() => cut(i + 1), HOLD); else t = setTimeout(() => { want = false; sync(); }, HOLD); }
    }
    function sync() {
      const go = want && vis && !document.hidden; box.classList.toggle('paused', !go); bars.classList.toggle('going', go); btn.classList.toggle('playing', go); btn.lastElementChild.textContent = go ? 'Pause' : at === SHOTS.length - 1 ? 'Play again' : 'Play';
      if (go === on) return; on = go; clearTimeout(t); const v = at >= 0 && $('video', shots[at]); if (!go) { if (v) v.pause(); return; } cut(at < 0 ? 0 : at);
    }
    btn.onclick = () => { if (on) want = false; else { want = true; vis = true; Intro.wake(); if (at === SHOTS.length - 1) { at = -1; shots.forEach(s => s.classList.remove('on', 'was')); } } sync(); };
    segs.forEach((s, i) => s.onclick = () => cut(i));
    new IntersectionObserver(es => { vis = es[es.length - 1].isIntersecting; sync(); }, { threshold: .45 }).observe(box); document.addEventListener('visibilitychange', sync);
    if (calm()) { want = false; } cut(0); sync();
  }

  /* ---------- the ground: lights on, then the seats fill ---------- */
  function ground(from, upTo) {
    const cv = $('#bowl'), c = cv.getContext('2d'), num = $('#fillnum'); let S = [], W = 0, H = 0, base = null, lit = null, raf = 0, on = false, p = calm() ? 1 : 0, t0 = 0, done = 0;
    const COL = ['#2f6bff', '#5a55ff', '#8a45f5', '#c23bc0', '#f0327f'];
    function build() {
      const d = Math.min(devicePixelRatio || 1, 1.5); W = cv.width = cv.clientWidth * d; H = cv.height = cv.clientHeight * d; S = [];
      const cx = W / 2, cy = H * .97, small = W / d < 700, rows = small ? 15 : 20;
      for (let r = 0; r < rows; r++) {
        const rx = W * (small ? .4 : .27) + r * W * (small ? .022 : .0135), ry = H * .24 + r * H * .026 + (r > rows * .55 ? H * .03 : 0), n = Math.round(rx * Math.PI / (small ? 9 * d : 11.5 * d));
        for (let i = 0; i <= n; i++) { const a = Math.PI + Math.PI * i / n; S.push({ x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry, r: (small ? 1.9 : 2.3 + r * .06) * d, o: rnd(), c: COL[Math.min(4, Math.max(0, Math.floor((cx + Math.cos(a) * rx) / W * 5)))], tw: rnd() * 6 }); }
      }
      S.sort((a, b) => a.o - b.o);
      base = document.createElement('canvas'); base.width = W; base.height = H; const g = base.getContext('2d');
      const tf = g.createRadialGradient(cx, cy, 0, cx, cy, W * .27); tf.addColorStop(0, '#1d7a55'); tf.addColorStop(1, '#0b3a33'); g.fillStyle = tf; g.beginPath(); g.ellipse(cx, cy, W * (small ? .36 : .25), H * .2, 0, Math.PI, 0); g.fill();
      g.fillStyle = 'rgba(214,190,140,.6)'; g.fillRect(cx - 9 * d, cy - H * .15, 18 * d, H * .11);
      g.fillStyle = '#262c4a'; for (const s of S) { g.beginPath(); g.arc(s.x, s.y, s.r, 0, 7); g.fill(); }
      lit = document.createElement('canvas'); lit.width = W; lit.height = H; done = 0;
    }
    function towers(q) {
      const X = [.09, .3, .7, .91], Y = [.26, .16, .16, .26];
      X.forEach((x, i) => {
        const a = Math.max(0, q * 5 - i * .75), v = a <= 0 ? 0 : a < .5 ? (Math.floor(a * 14) % 2 ? .9 : .12) : 1, tx = W * x, ty = H * Y[i], w = W * .062, h = H * .07;
        c.strokeStyle = '#2b3152'; c.lineWidth = W * .004; c.beginPath(); c.moveTo(tx, ty); c.lineTo(tx, H); c.stroke(); c.fillStyle = '#151a31'; c.fillRect(tx - w / 2, ty - h / 2, w, h);
        if (v) { const g = c.createLinearGradient(tx, ty, W / 2, H * .9); g.addColorStop(0, `rgba(190,210,255,${.34 * v})`); g.addColorStop(1, 'rgba(120,150,255,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(tx - w / 2, ty); c.lineTo(tx + w / 2, ty); c.lineTo(W * (x < .5 ? .68 : .56), H * .92); c.lineTo(W * (x < .5 ? .44 : .32), H * .92); c.fill(); }
        for (let r = 0; r < 3; r++) for (let n = 0; n < 6; n++) { c.fillStyle = v > .5 ? '#f3f6ff' : '#39406a'; c.beginPath(); c.arc(tx - w / 2 + w * (n + .5) / 6, ty - h / 2 + h * (r + .5) / 3, w * .055, 0, 7); c.fill(); }
        if (v > .5) { const g = c.createRadialGradient(tx, ty, 0, tx, ty, w * 1.35); g.addColorStop(0, 'rgba(214,226,255,.55)'); g.addColorStop(1, 'rgba(214,226,255,0)'); c.fillStyle = g; c.fillRect(tx - w * 2, ty - w * 2, w * 4, w * 4); }
      });
    }
    function paint(t) {
      const q = Math.min(1, p / .38), f = Math.max(0, (p - .34) / .66), e = 1 - Math.pow(1 - f, 2.4), v = f ? from * Math.min(1, e * 2) + (upTo - from) * Math.max(0, e * 2 - 1) : 0, n = Math.round(S.length * v / 100), first = Math.round(S.length * from / 100), g = lit.getContext('2d');
      for (; done < n; done++) { const s = S[done]; g.fillStyle = done < first ? '#dfe5ff' : s.c; g.beginPath(); g.arc(s.x, s.y, s.r * 1.12, 0, 7); g.fill(); }
      c.clearRect(0, 0, W, H); c.globalAlpha = .35 + .65 * q; c.drawImage(base, 0, 0); c.globalAlpha = 1; c.drawImage(lit, 0, 0); towers(q);
      if (p === 1 && !calm()) { c.fillStyle = '#fff'; for (let i = 0; i < 70; i++) { const s = S[(i * 97) % n]; const b = Math.sin(t / 420 + s.tw * 7); if (b > .55) { c.globalAlpha = (b - .55) * 2; c.beginPath(); c.arc(s.x, s.y, s.r * 1.5, 0, 7); c.fill(); } } c.globalAlpha = 1; }
      num.textContent = (p ? v : 0).toFixed(1) + '%'; $('#ground').classList.toggle('full', p === 1);
    }
    function loop(t) { if (p < 1) p = Math.min(1, Math.max(p, (t - t0) / 3600)); paint(t); if (on && !calm()) raf = requestAnimationFrame(loop); }
    build(); paint(0);
    if (!calm()) seenOnce(cv, .5, () => { t0 = performance.now(); p = .0001; on = true; cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); [0, 1, 2, 3].forEach(i => setTimeout(() => window.Intro && Intro.thunk(i), i * 205 + 60)); });
    new IntersectionObserver(es => { const v = es[es.length - 1].isIntersecting && p > 0; if (v === on) return; on = v; cancelAnimationFrame(raf); if (on && !calm()) raf = requestAnimationFrame(loop); }).observe(cv);
    let w0 = innerWidth, rz = 0; addEventListener('resize', () => { if (innerWidth === w0) return; w0 = innerWidth; clearTimeout(rz); rz = setTimeout(() => { build(); paint(0); }, 150); });
  }

  /* ---------- numbers that roll into place, digit by digit ---------- */
  function roll(el) {
    const txt = el.textContent; el.setAttribute('role', 'text'); el.setAttribute('aria-label', txt); let n = 0;
    el.innerHTML = [...txt].map(ch => /\d/.test(ch) ? `<span class="dg" aria-hidden="true" style="--d:${ch};--n:${n++}"><i>${'0123456789'.repeat(2).split('').map(x => `<em>${x}</em>`).join('')}</i></span>` : `<span aria-hidden="true">${ch}</span>`).join('');
  }
  function board() { const b = $('#board'); $$('.big', b).forEach(roll); if (calm()) b.classList.add('rolled'); else seenOnce(b, .35, () => b.classList.add('rolled')); }

  return { arena, mount, play, pose, to, trailer, ground, board };
})();
