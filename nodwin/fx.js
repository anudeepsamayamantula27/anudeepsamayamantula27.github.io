// Effects for the lower half: slanted sweeps between sections, project cards that wipe, the bracket, confetti and the closing crowd.
window.fx = (() => {
  const $ = s => document.querySelector(s), calm = matchMedia('(prefers-reduced-motion:reduce)'), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = t => t * t * (3 - 2 * t);
  const work = $('.work'), cards = [...document.querySelectorAll('.card')], edge = $('.edge'), plan = $('.plan'), draw = $('.draw'), met = $('.met'), metIn = met.querySelector('.wrap'), sweep = $('.sweep'), bar = $('.sweep i'), cuts = [$('.fit'), $('.end')];
  const tints = ['#ff8a1f', '#16c4c4', '#ff3d78', '#ffffff', '#a976e8', '#ffc53d'];
  // the tape repeats its line so it can run
  const tapes = cards.map(c => { const p = c.querySelector('.tape p'), t = p.textContent; p.textContent = ''; for (let i = 0; i < 12; i++) { const s = document.createElement('span'); s.textContent = t; if (i) s.setAttribute('aria-hidden', 'true'); p.append(s); } return p; });
  const mode = () => work.classList.toggle('on', !calm.matches); mode(); calm.addEventListener('change', mode);

  let near = false, t0 = 0, run = 0;
  function tick(ms) {
    if (!near) return; requestAnimationFrame(tick); if (calm.matches) return; const dt = t0 ? Math.min(.05, (ms - t0) / 1000) : 0; t0 = ms; run += dt; const H = innerHeight, W = innerWidth;
    const rects = [plan, work, draw, ...cuts].map(e => e.getBoundingClientRect()), [pr, wr, dr, ...cr] = rects;
    if (pr.bottom > 0 && pr.top < H) plan.style.setProperty('--p', ((H / 2 - (pr.top + pr.height / 2)) / (pr.height + H) * 2).toFixed(4));
    if (wr.bottom > 0 && wr.top < H) {
      const tan = .21 * H, q = clamp(-wr.top / (wr.height - H)) * (cards.length - 1 + .5) - .2; let at = -1;
      cards.forEach((c, i) => { const k = i ? ease(clamp((q - (i - 1)) * 1.7 - .6)) : 1, x = (1 - k) * (W + tan + 60) - tan - 30; // the edge travels right to left
        c.style.visibility = k > 0 && !(cards[i + 1] && q - i > .96) ? 'visible' : 'hidden'; c.style.clipPath = k < 1 ? `polygon(${x + tan}px 0,${W + tan + 90}px 0,${W + 90}px 100%,${x}px 100%)` : 'none'; if (k > 0 && k < 1) at = x;
        const local = q - i + .6; if (!c.classList.contains('logo')) c.querySelector('.pic img').style.transform = `scale(${1.1 - .07 * clamp(local / 1.4)}) translateX(${(local - .6) * -1.6}%)`; c.querySelector('.say').style.transform = k < 1 ? `translateX(${(1 - k) * 16}vw)` : 'none'; });
      edge.style.transform = `translateX(${at < 0 && at > -1.01 ? -2 * W : at - 46}px)`; if (at === -1) edge.style.transform = `translateX(${-2 * W}px)`;
      tapes.forEach((p, i) => { const s = p.firstChild.offsetWidth + 40; p.style.transform = `translateX(${-((run * 70 + q * 420 + i * 90) % s + s) % s}px)`; });
    }
    if (dr.bottom > 0 && dr.top < H) { const d = clamp((H * .82 - dr.top) / (dr.height + H * .12)); draw.style.setProperty('--d', d.toFixed(4)); draw.style.setProperty('--cup', ease(clamp((d - .86) / .14)).toFixed(3)); }
    const mr = met.getBoundingClientRect(); if (mr.bottom > 0 && mr.top < H) metIn.style.setProperty('--m', (1 - (1 - clamp((H * .95 - mr.top) / (H * .8))) ** 3).toFixed(4));
    let s = -1; for (const r of cr) { const k = (H - r.top) / H; if (k > .04 && k < .96) s = k; }
    sweep.style.visibility = s < 0 ? 'hidden' : 'visible'; if (s >= 0) bar.style.transform = `translateX(${118 - ease(clamp(s / .7)) * 168}vw) skewX(-11.9deg)`;
  }
  const on = new Set(), io = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? on.add(e.target) : on.delete(e.target)); const was = near; near = on.size > 0; if (near && !was) { t0 = 0; requestAnimationFrame(tick); } if (!near) sweep.style.visibility = 'hidden'; }); [plan, work, met, $('.fit'), $('.end')].forEach(e => io.observe(e));

  /* confetti over the page */
  const cv = $('#confetti'), g = cv.getContext('2d'); let bits = [], busy = false, last = 0;
  function confetti(x, y, n = 140) { if (calm.matches) return; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + (Math.random() - .5) * 2.1, v = 420 + Math.random() * 720; bits.push({ x, y, u: Math.cos(a) * v, v: Math.sin(a) * v, r: Math.random() * 6, w: 7 + Math.random() * 7, s: (Math.random() - .5) * 12, c: tints[i % tints.length], l: 2.4 + Math.random() }); } if (!busy) { busy = true; last = 0; cv.style.display = 'block'; const d = Math.min(2, devicePixelRatio || 1); cv.width = innerWidth * d; cv.height = innerHeight * d; g.setTransform(d, 0, 0, d, 0, 0); requestAnimationFrame(fall); } }
  function fall(t) { const dt = last ? Math.min(.04, (t - last) / 1000) : .016; last = t; g.clearRect(0, 0, innerWidth, innerHeight); bits = bits.filter(b => (b.l -= dt) > 0 && b.y < innerHeight + 30); for (const b of bits) { b.v += 980 * dt; b.u *= 1 - 1.3 * dt; b.v *= 1 - 1.1 * dt; b.x += b.u * dt; b.y += b.v * dt; b.r += b.s * dt; g.save(); g.translate(b.x, b.y); g.rotate(b.r); g.globalAlpha = clamp(b.l * 2); g.fillStyle = b.c; g.scale(1, .35 + .65 * Math.abs(Math.cos(b.r * 1.7))); g.fillRect(-b.w / 2, -b.w / 3, b.w, b.w * .66); g.restore(); } if (bits.length) requestAnimationFrame(fall); else { busy = false; cv.style.display = 'none'; } }

  /* the closing crowd: seen from the back, phones up, lights sweeping */
  const end = $('.end'), fc = $('#finale'), f = fc.getContext('2d'); let here = false, folk = [], fw = 0, fh = 0, cheered = false;
  function seat() { const d = Math.min(2, devicePixelRatio || 1); fw = end.clientWidth; fh = end.clientHeight; fc.width = fw * d; fc.height = fh * d; f.setTransform(d, 0, 0, d, 0, 0); folk = []; let k = 1; const rnd = () => (k = k * 16807 % 2147483647) / 2147483647; for (let row = 0; row < 6; row++) { const s = (22 + row * 11) * (fw < 700 ? .72 : 1), y = fh - 46 * 5.1 + row * 46 + 30, n = Math.ceil(fw / (s * 1.75)) + 1; for (let i = 0; i < n; i++) folk.push({ x: (i + (row % 2) * .5) * s * 1.75 + (rnd() - .5) * s * .4, y: y + (rnd() - .5) * 9, s, row, p: rnd() * 6.3, up: rnd() > .45, c: tints[Math.floor(rnd() * tints.length)], lit: rnd() > .4 }); } }
  function crowd(t) {
    if (!here && t) return; const T = calm.matches ? 1 : t / 1000; f.clearRect(0, 0, fw, fh);
    for (let i = 0; i < 7; i++) { const x = fw * (i + .5) / 7, a = Math.sin(T * .55 + i * 1.3) * .42, L = fh * 1.15, w = L * .09, ex = x + Math.sin(a) * L, ey = Math.cos(a) * L, gr = f.createLinearGradient(x, 0, ex, ey), c = ['169,118,232', '22,196,196', '255,61,120', '255,255,255', '255,138,31', '169,118,232', '22,196,196'][i]; gr.addColorStop(0, `rgba(${c},.3)`); gr.addColorStop(1, `rgba(${c},0)`); f.fillStyle = gr; f.beginPath(); f.moveTo(x - 3, 0); f.lineTo(x + 3, 0); f.lineTo(ex + w, ey); f.lineTo(ex - w, ey); f.fill(); }
    for (const q of folk) { const hop = calm.matches ? 0 : Math.abs(Math.sin(T * 3.1 + q.p)) * q.s * .22, y = q.y - hop, s = q.s, dark = ['#3a2160', '#331c55', '#2b174a', '#24133f', '#1d0f33', '#150a26'][q.row];
      f.fillStyle = dark; f.strokeStyle = dark; f.beginPath(); f.arc(q.x, y, s * .42, 0, 7); f.fill(); f.beginPath(); f.roundRect(q.x - s * .78, y + s * .52, s * 1.56, s * 4, s * .5); f.fill();
      if (q.up) { const h = q.x + s * .8 + Math.sin(T * 1.9 + q.p) * s * .22, v = y - s * .95; f.lineWidth = s * .26; f.lineCap = 'round'; f.beginPath(); f.moveTo(q.x + s * .6, y + s * .9); f.lineTo(h, v); f.stroke(); if (q.lit) { const r = s * 1.25, o = f.createRadialGradient(h, v, 0, h, v, r); o.addColorStop(0, q.c); o.addColorStop(.22, q.c + '66'); o.addColorStop(1, q.c + '00'); f.fillStyle = o; f.fillRect(h - r, v - r, r * 2, r * 2); f.fillStyle = '#fff'; f.fillRect(h - s * .11, v - s * .19, s * .22, s * .38); } } }
    if (!calm.matches && t) requestAnimationFrame(crowd);
  }
  new ResizeObserver(() => { seat(); if (calm.matches || !here) crowd(0); }).observe(end);
  new IntersectionObserver(e => { const v = e[0].isIntersecting; if (v && !here) { here = true; requestAnimationFrame(crowd); } here = v; }).observe(end);
  new IntersectionObserver(e => { if (e[0].isIntersecting && !cheered) { cheered = true; setTimeout(() => { confetti(innerWidth * .12, innerHeight * .8, 120); confetti(innerWidth * .88, innerHeight * .8, 120); }, 500); } }, { threshold: .6 }).observe(end);
  return { confetti };
})();
