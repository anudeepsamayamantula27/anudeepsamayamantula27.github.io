// What moves outside the over: the cards, the phone, the rope between sections, the scoreboard, the umpire and the last ball.
// Everything is off with "reduce motion", and the page is complete without this file.
(() => {
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, out = t => 1 - (1 - t) ** 3;
  const D = () => Math.min(devicePixelRatio || 1, 2.5), G = '#01b489', INK = '#05251d', SUN = '#ffd93b';

  /* the scoreboard: each number rolls in like an old manual board */
  const flaps = $$('.flap'); let turn = 0;
  const write = (f, t) => { f.innerHTML = [...t].map(ch => `<i${ch === ',' ? ' class="s"' : ''}>${ch}</i>`).join(''); };
  flaps.forEach(f => write(f, f.dataset.v));
  const roll = dl => { const id = ++turn; [...dl.querySelectorAll('.flap')].forEach((f, n) => { const cells = [...f.children], goal = [...f.dataset.v]; cells.forEach((c, k) => { let left = 7 + n * 2 + k * 3; const go = () => { if (id !== turn) { c.textContent = goal[k]; return; } if (left-- > 0 && goal[k] !== ',') { c.textContent = left ? Math.floor(Math.random() * 10) : goal[k]; if (left) setTimeout(go, 55); else c.animate([{ transform: 'rotateX(80deg)' }, { transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.3,1.6,.5,1)' }); } }; go(); }); }); };
  const lists = $$('.jobs dl'); lists.forEach(l => [...l.children].forEach((r, i) => r.style.setProperty('--n', i)));
  const board = () => { const l = lists.find(x => !x.hidden); if (calm || !l) return; l.classList.add('wait'); void l.offsetWidth; requestAnimationFrame(() => { l.classList.remove('wait'); roll(l); }); };
  let opened = calm;
  if (!calm) { lists.forEach(l => l.classList.add('wait')); new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { opened = true; board(); o.disconnect(); } }, { rootMargin: '0px 0px -22% 0px' }).observe($('.jobs .head')); }
  setTimeout(() => lists.forEach(l => { if (l.getBoundingClientRect().top < 0) l.classList.remove('wait'); }), 1500);

  /* the alert game */
  const phone = $('#phone'), again = (c, ms) => { phone.classList.remove(c); void phone.offsetWidth; phone.classList.add(c); setTimeout(() => phone.classList.remove(c), ms); };
  window.fx = {
    board: () => { if (opened) board(); },
    event: r => { if (calm) return; if (r === 'W') { again('hit', 520); again('out', 620); } else if (r === '6' || r === '4') again('boom', 620); },
    alert: () => { if (calm) return; const a = phone.getBoundingClientRect(), b = $('#g-in').getBoundingClientRect(); for (let i = 0; i < 16; i++) { const e = document.createElement('div'); e.className = 'fly'; document.body.append(e); const x0 = a.left + a.width * (.3 + .4 * Math.random()), y0 = a.top + 50, x1 = b.left + 20 + Math.random() * 70, y1 = b.top + b.height / 2, top = Math.min(y0, y1) - 60 - Math.random() * 130, fr = []; for (let k = 0; k <= 12; k++) { const t = k / 12, y = (1 - t) ** 2 * y0 + 2 * t * (1 - t) * top + t * t * y1; fr.push({ transform: `translate(${mix(x0, x1, t)}px,${y}px) rotate(${t * 620}deg) scale(${t > .9 ? .5 : 1})` }); } e.animate(fr, { duration: 620 + Math.random() * 260, delay: i * 32, easing: 'cubic-bezier(.4,0,.7,1)', fill: 'both' }).finished.then(() => e.remove(), () => e.remove()); }
      setTimeout(() => $('#g-in').animate([{ transform: 'scale(1)' }, { transform: 'scale(1.16)' }, { transform: 'scale(1)' }], { duration: 380 }), 640); }
  };

  /* everything tied to the scroll, in one pass, and only for what is on screen */
  const ropes = $$('.rope').map(r => ({ r, cv: r.firstElementChild, x: -1 })), figs = $$('.about figure'), ump = $('#ump'), cards = $$('.card:not(.sum)'); let due = false;
  const rope = (o, W, H) => { const t = o.r.getBoundingClientRect().top; if (t < -90 || t > H + 90) return; const big = o.cv.clientWidth, k = clamp(1 - t / H), x = mix(-big, W * 1.02, k), d = D(), px = Math.round(big * d); if (o.cv.width !== px) o.cv.width = o.cv.height = px; o.cv.style.transform = `translate3d(${x}px,0,0)`; const c = o.cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, big, big); c.save(); c.translate(big / 2, big / 2); c.rotate(x / (big / 2)); Ground.ball(c, 0, 0, big / 2 - 2, 1.2, -.7, true); c.restore(); };
  const pass = () => { due = false; const H = innerHeight, W = document.documentElement.clientWidth; ropes.forEach(o => rope(o, W, H)); if (calm) return;
    const p = phone.parentElement.getBoundingClientRect(); if (p.top < H && p.bottom > 0) { const v = (1 - out(clamp((H - p.top) / (H * .62)))).toFixed(3); phone.style.setProperty('--in', v); if (+v < .004) phone.style.transform = 'none'; else phone.style.transform = ''; }
    const u = ump.getBoundingClientRect(); if (u.top < H && u.bottom > 0) { const k = clamp((H * .92 - u.top) / (H * .55)); ump.style.setProperty('--arm', (1 - (k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2)).toFixed(3)); }
    figs.forEach(f => { const b = f.getBoundingClientRect(); if (b.top > H * 1.2 || b.bottom < -200) return; f.style.setProperty('--p', clamp((b.top + b.height / 2 - H / 2) / H, -1, 1).toFixed(3)); f.style.setProperty('--c', (1 - out(clamp((H * 1.02 - b.top) / (H * .6)))).toFixed(3)); }); };
  const ask = () => { if (!due) { due = true; requestAnimationFrame(pass); } }; addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); pass();
  if (calm) ump.style.setProperty('--arm', 0);
  const eye = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('up', e.isIntersecting)), { rootMargin: '0px 0px -18% 0px' }); cards.forEach(c => calm ? c.classList.add('up') : eye.observe(c));

  /* the last ball, seen from behind the bowler: it leaves your hand and takes the stumps */
  const cv = $('#last'), c = cv.getContext('2d'); let t0 = 0, on = false, raf = 0, parts = [], W = 0, H = 0, bowled = false;
  const plan = () => { const n = W < 861; return { x: n ? W * .6 : W * .815, y: n ? H - W * .1 : H * .8, h: n ? W * .52 : Math.min(H * .52, W * .27), n }; };
  const stump = (x, y, h, a) => { const w = h * .062; c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = '#fff'; c.beginPath(); c.roundRect(-w / 2, -h, w, h, w / 2); c.fill(); c.fillStyle = SUN; c.fillRect(-w / 2, -h * .84, w, h * .07); c.fillRect(-w / 2, -h * .7, w, h * .03); c.restore(); };
  const bail = (x, y, h, a) => { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = INK; c.beginPath(); c.roundRect(-h * .1, -h * .018, h * .2, h * .036, h * .018); c.fill(); c.restore(); };
  function last(t) {
    raf = 0; const d = D(), b = cv.getBoundingClientRect(), w = Math.round(b.width * d), h = Math.round(b.height * d); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } W = b.width; H = b.height; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H);
    const s = plan(), age = calm ? 9 : t0 ? (t - t0) / 1000 : 0, IN = .95, hit = age - IN, gap = s.h * .17, k = clamp(age / IN), far = s.h * .17;
    if (hit > 0 && hit < .5 && !calm) c.translate(Math.sin(t / 16) * 14 * (1 - hit * 2), Math.cos(t / 12) * 10 * (1 - hit * 2));
    c.fillStyle = 'rgb(5 37 29/.16)'; c.beginPath(); c.ellipse(s.x, s.y, s.h * .62, s.h * .07, 0, 0, 7); c.fill();
    const fall = clamp(hit / .55), e = fall ? 1 - (1 - fall) ** 2 * Math.cos(fall * 7) : 0;
    [[-1, -.42], [0, 0], [1, .5]].forEach(([i, a]) => { if (i || hit <= 0) stump(s.x + i * gap, s.y, s.h, hit > 0 ? a * e : 0); else { const q = Math.min(hit, 1.15), fly = calm ? null : [s.x + 30 * q, s.y - 620 * q + 980 * q * q, q * 7]; if (fly && hit < 1.15) stump(fly[0], fly[1], s.h, fly[2]); else stump(s.x + gap * .2, s.y + s.h * .03, s.h, 1.38); } });
    if (hit <= 0) { bail(s.x - gap / 2, s.y - s.h - 2, s.h, 0); bail(s.x + gap / 2, s.y - s.h - 2, s.h, 0); }
    else if (!calm) [[-1, 520], [1, 640]].forEach(([i, v]) => { const q = hit; bail(s.x + i * (gap / 2 + 240 * q), s.y - s.h - v * q + 820 * q * q, s.h * (1 + q * .9), i * q * 13); });
    if (hit > 0 && !calm) for (const p of parts) { const q = hit; if (q > 1.4) continue; c.globalAlpha = clamp((1.4 - q) * 1.6); c.fillStyle = p.c; c.save(); c.translate(s.x + p.x * q * s.h, s.y - s.h * .45 + p.y * q * s.h + 1.5 * s.h * q * q); c.rotate(p.r * q); c.fillRect(-6, -4, 12, 8); c.restore(); } c.globalAlpha = 1;
    // ball: huge beside you, small at the stumps
    if (t0 || calm) { const z = 1 - (1 - k) ** 1.7, r0 = s.n ? W * .5 : Math.min(H * .62, W * .3), r = hit > 0 ? far : mix(r0, far, z), x = hit > 0 ? s.x + clamp(hit / .8) * s.h * .36 : mix(s.n ? W * .1 : W * .62, s.x, z), y = hit > 0 ? mix(s.y - s.h * .42, s.y - far * .8, Math.min(1, (hit / .45) ** 2)) : mix(H * 1.25, s.y - s.h * .42, z) - Math.sin(k * Math.PI) * H * .16; Ground.ball(c, x, y, r, age < 3 ? age * 9 : 27, -.7, r < r0 * .5); }
    if (on && !calm && (!t0 || age < 3.2)) raf = requestAnimationFrame(last);
  }
  const bowl = () => { t0 = performance.now(); bowled = true; parts = Array.from({ length: 34 }, (_, i) => ({ x: (Math.random() - .5) * 2.6, y: -Math.random() * 2.3, r: (Math.random() - .5) * 18, c: ['#fff', SUN, '#ff6a55', INK][i % 4] })); if (!raf) raf = requestAnimationFrame(last); };
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) raf = requestAnimationFrame(last); if (e.intersectionRatio > .55 && !bowled && !calm) bowl(); }, { threshold: [0, .3, .56, .8] }).observe($('.end'));
  addEventListener('resize', () => { if (on && !raf) raf = requestAnimationFrame(last); });
  $('#again-b').onclick = bowl; if (calm) $('#again-b').hidden = true;
})();
