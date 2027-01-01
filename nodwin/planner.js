// The event planner. Real scheduling maths for a made-up day: a round starts only when the one before it is over.
(() => {
  const $ = id => document.getElementById(id), sizes = [8, 16, 24, 32, 48, 64], cv = $('day'), g = cv.getContext('2d');
  const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  const hue = ['#5b308c', '#9a6bd1', '#16a3a3', '#f58220', '#e0337a', '#ffc53d', '#42206a'];
  const plural = (n, w) => `${n} ${w}${n === 1 ? '' : (/(ch|s)$/.test(w) ? 'es' : 's')}`;
  const clock = m => { const t = Math.round(600 + m), h = Math.floor(t / 60) % 24; return `${h % 12 || 12}:${String(t % 60).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}${t >= 1440 ? ' the next day' : ''}`; };
  const long = m => { const h = Math.floor(m / 60), r = Math.round(m % 60); return [h && plural(h, 'hour'), r && plural(r, 'minute')].filter(Boolean).join(' ') || '0 minutes'; };
  function knockout(n) { // byes go into the first round, so every later round is a power of two
    const out = []; let p = 1; while (p * 2 < n) p *= 2;
    if (n > 1) out.push(n - p); for (let k = p / 2; k >= 1; k /= 2) out.push(k);
    return out.map((m, i) => ({ m, name: i === out.length - 1 ? 'Final' : i === out.length - 2 ? 'Semi-finals' : i === out.length - 3 ? 'Quarter-finals' : 'Round of ' + 2 * (i ? m : p) }));
  }
  function rounds(f, n) {
    if (f === 'ko') return knockout(n);
    if (f === 'rr') return Array.from({ length: n - 1 }, () => ({ m: n / 2, name: 'League rounds' }));
    return [...Array.from({ length: 3 }, () => ({ m: n / 2, name: 'Group stage' })), ...knockout(n / 2)];
  }
  const slots = (rs, s) => rs.reduce((a, r) => a + Math.ceil(r.m / s), 0);
  let now = null, head = 1, raf = 0;
  function read() {
    const f = document.querySelector('input[name=f]:checked').value, T = sizes[+$('T').value], S = +$('S').value, M = +$('M').value, H = +$('H').value;
    const rs = rounds(f, T), total = slots(rs, S) * M, cap = H * 60, matches = rs.reduce((a, r) => a + r.m, 0);
    $('oT').textContent = T; $('oS').textContent = S; $('oM').textContent = M; $('oH').textContent = H; $('T').setAttribute('aria-valuetext', T + ' teams');
    const late = total > cap, v = $('verdict'); v.classList.toggle('late', late);
    v.textContent = late ? `Over by ${long(total - cap)}` : total === cap ? 'Just fits, nothing spare' : `Done by ${clock(total)}`;
    const least = { ko: 1, gr: 3, rr: T - 1 }[f]; let why = `${plural(matches, 'match')}. Every team plays at least ${least === 1 ? 'once' : least === 3 ? '3 times' : least + ' times'}. `;
    if (late) { let need = 0; for (let s = S + 1; s <= 40; s++) if (slots(rs, s) * M <= cap) { need = s; break; } why += need ? `It fits if you run ${need} stations.` : 'More stations won’t fix this. Cut the match time, or change the format.'; }
    else if (total < cap) why += `You start at 10 AM and have ${long(cap - total)} spare.`;
    $('why').textContent = why;
    const names = [...new Set(rs.map(r => r.name))], blocks = []; let t = 0;
    rs.forEach(r => { for (let i = 0; i < r.m; i++) blocks.push({ s: i % S, t: t + Math.floor(i / S) * M, c: hue[names.indexOf(r.name) % hue.length] }); t += Math.ceil(r.m / S) * M; });
    $('legend').innerHTML = names.map((n, i) => `<span><i style="--c:${hue[i % hue.length]}"></i>${n}</span>`).join('');
    now = { blocks, S, M, total, cap, late }; head = 1; cancelAnimationFrame(raf); draw();
  }
  function draw() {
    const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(3, devicePixelRatio || 1); if (!w) return;
    if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); }
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h);
    const { blocks, S, M, total, cap } = now, span = Math.max(cap, total) * 1.02, L = 30, B = 30, top = 26, W = w - L - 14, rh = (h - B - top) / S, X = m => L + m / span * W, at = head * Math.max(total, 1);
    g.font = '600 14px Chakra, sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'left';
    for (let s = 0; s < S; s++) { g.fillStyle = '#f5f0fb'; g.fillRect(L, top + s * rh + 2, W, rh - 4); g.fillStyle = '#5f5470'; g.fillText(s + 1, 6, top + (s + .5) * rh); }
    g.textAlign = 'center'; const step = span > 1800 ? 360 : span > 900 || w < 480 ? 180 : 60; for (let m = 0; m <= span; m += step) { const hr = Math.floor((600 + m) / 60) % 24; g.fillStyle = '#5f5470'; g.fillText((hr % 12 || 12) + (hr < 12 ? 'am' : 'pm'), Math.max(L + 12, Math.min(w - 18, X(m))), h - 11); }
    const sk = Math.min(8, rh * .2, M / span * W * .3);
    for (const b of blocks) { if (b.t >= at) continue; const x = X(b.t) + .5, e = X(Math.min(b.t + M, at)) - 1, y = top + b.s * rh + 4, k = rh - 8; if (e - x < .5) continue; const z = Math.min(sk, (e - x) * .4); g.fillStyle = b.c; g.beginPath(); g.moveTo(x + z, y); g.lineTo(e, y); g.lineTo(e - z, y + k); g.lineTo(x, y + k); g.fill(); }
    const c = X(cap); if (total > cap) { g.fillStyle = 'rgba(224,51,122,.13)'; g.fillRect(c, top, L + W - c, h - B - top); }
    g.fillStyle = '#1a1a1a'; g.fillRect(c - 1.5, top - 6, 3, h - B - top + 6); g.textAlign = c > w - 70 ? 'right' : 'center'; g.fillText('Venue closes', c > w - 70 ? w - 2 : c, 9);
    if (head < 1) { g.fillStyle = '#1a1a1a'; g.fillRect(X(at) - 1, top, 2, h - B - top); }
  }
  $('dials').addEventListener('input', read); $('dials').addEventListener('submit', e => e.preventDefault());
  function play() { cancelAnimationFrame(raf); if (calm()) return draw(); const t0 = performance.now(); (function go(t) { head = Math.min(1, Math.max(0, (t - t0) / 3600)); draw(); if (head < 1) raf = requestAnimationFrame(go); else if (!now.late) { const b = cv.getBoundingClientRect(); window.fx?.confetti(b.left + b.width * .8, b.top + b.height * .4, 130); } })(t0); }
  $('play').addEventListener('click', play);
  new ResizeObserver(() => now && draw()).observe(cv); read(); document.fonts?.ready.then(draw);
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); play(); } }, { threshold: .6 }).observe(cv);
})();
