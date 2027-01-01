// The cricket ground, drawn live on a canvas at the screen's own resolution, so every line stays sharp. It only draws while something moves.
window.Ground = (() => {
  const G = '#01b489', INK = '#05251d', FIELD = [[1, 122, 95], [1, 111, 86]], LIGHT = [[1, 180, 137], [13, 193, 149]], SUN = '#ffd93b', CORAL = '#ff6a55', rad = d => d * Math.PI / 180;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, io = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, out = t => 1 - (1 - t) ** 3;
  const calm = matchMedia('(prefers-reduced-motion:reduce)');
  // angle on the ground from the batter, how far, how high, runs, and what the ball earned
  const SHOTS = [
    { a: 128, d: 47, h: 1.5, runs: 2, say: '9 to 40 sign-ups' },
    { a: 22, d: 97, h: 46, runs: 6, say: '12 clients, $12K each' },
    { a: -68, d: 79, h: 2.5, runs: 4, say: 'Top 3 of 50' },
    { a: 74, d: 79, h: 2.5, runs: 4, say: 'Top 5 of 30' },
    { a: -24, d: 97, h: 52, runs: 6, say: '₹5L+ in six weeks' },
    { a: -140, d: 79, h: 2.5, runs: 4, say: '353 fans in a week' }];
  // the sky changes with the over: sixes are hit at night, so the fireworks show
  const SKY = [[1, 180, 137], [1, 180, 137], [5, 37, 29], [255, 217, 59], [1, 180, 137], [5, 37, 29], [255, 217, 59], [1, 180, 137]], WORD = { 2: 'TWO', 4: 'FOUR', 6: 'SIX' }, back = t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;
  const BAT = [0, 1.1, -9], HAND = [0, 3.4, 9.6], PITCHED = [0, .5, -3.5], BOWL = .8, HIT = 1.7;
  SHOTS.forEach(s => { s.end = [Math.sin(rad(s.a)) * s.d, s.runs === 6 ? 9 : .5, Math.cos(rad(s.a)) * s.d]; });
  const flight = (s, t) => { const k = s.runs === 6 ? t : out(t), x = mix(BAT[0], s.end[0], k), z = mix(BAT[2], s.end[2], k);
    const y = s.runs === 6 ? mix(BAT[1], s.end[1], t) + 4 * s.h * t * (1 - t) : .5 + s.h * Math.abs(Math.sin(t * Math.PI * 4)) * (1 - t) ** 1.4; return [x, y, z]; };
  const bowl = t => t < .62 ? HAND.map((v, i) => mix(v, PITCHED[i], t / .62)) : PITCHED.map((v, i) => mix(v, BAT[i], (t - .62) / .38));

  // people in the stands, in four colours, so each colour is one drawing call
  const CROWD = [['#ffffff', []], [SUN, []], ['#9ff0d8', []], [CORAL, []]];
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let row = 0; row < 6; row++) { const r = 86 + row * 3.5, n = Math.round(r * 2.35); for (let i = 0; i < n; i++) { if (rnd() < .12) continue; const a = (i + rnd() * .5) / n * 2 * Math.PI, p = rnd(); CROWD[p < .5 ? 0 : p < .72 ? 1 : p < .9 ? 2 : 3][1].push([Math.sin(a) * r, 3.4 + row * 2.3, Math.cos(a) * r, a, rnd() * 6]); } }
  const FIELDERS = [[30, 20], [-34, 14], [52, -30], [-50, -32], [14, 62], [-26, 60], [62, 22], [-64, 10], [6, -24], [-10, -23]];
  const ring = (r, y, n = 120) => Array.from({ length: n }, (_, i) => [Math.sin(i / n * 2 * Math.PI) * r, y, Math.cos(i / n * 2 * Math.PI) * r]);
  const RINGS = { out: ring(71, 0), rope: ring(74, 0), board0: ring(81, 0), board1: ring(81, 2.6), top: ring(107, 17), in: ring(27, 0, 80) };
  const BANDS = []; for (let i = -7; i < 7; i++) { if (i % 2) continue; const z0 = i * 10.6, z1 = z0 + 10.6, R = 74, pts = []; for (let k = 0; k <= 8; k++) { const z = mix(z0, z1, k / 8); pts.push([Math.sqrt(Math.max(0, R * R - z * z)), 0, z]); } for (let k = 8; k >= 0; k--) { const z = mix(z0, z1, k / 8); pts.push([-Math.sqrt(Math.max(0, R * R - z * z)), 0, z]); } BANDS.push(pts); }

  // the ball: white with two rows of green stitches, like the one in the logo
  function ball(c, x, y, r, spin, tilt, edge) {
    c.save(); c.translate(x, y); c.beginPath(); c.arc(0, 0, r, 0, 7); c.fillStyle = '#fff'; c.fill();
    if (edge) { c.lineWidth = Math.max(1.5, r * .12); c.strokeStyle = INK; c.stroke(); }
    if (r > 26) { c.save(); c.clip(); c.beginPath(); c.rect(-r, -r, 2 * r, 2 * r); c.moveTo(r * .9, -r * .18); c.arc(-r * .16, -r * .18, r * 1.06, 0, 2 * Math.PI); c.fillStyle = '#d5f3ea'; c.fill('evenodd'); c.restore(); }
    if (r > 7) { const N = r > 26 ? 46 : 18, cs = Math.cos(tilt), sn = Math.sin(tilt), cy = Math.cos(.62), sy = Math.sin(.62);
      const at = (lat, lon) => { const q = Math.cos(lat), X = Math.sin(lat), Y = q * Math.sin(lon + spin), Z = q * Math.cos(lon + spin), x1 = X * cy + Z * sy, z1 = -X * sy + Z * cy; return [(x1 * cs - Y * sn) * r, (x1 * sn + Y * cs) * r, z1]; };
      c.beginPath();
      for (const side of [-1, 1]) for (let i = 0; i < N; i++) { const a = i / N * 2 * Math.PI, w = 2 * Math.PI / N * .62, l0 = .035 * side, l1 = .2 * side, q = [at(l0, a), at(l1, a + w * .9), at(l1, a + w * 1.9), at(l0, a + w)]; if (q.some(p => p[2] < .02)) continue; q.forEach((p, j) => j ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); }
      c.fillStyle = G; c.fill(); }
    c.restore();
  }

  function start(cv) {
    const c = cv.getContext('2d'); let W = 0, H = 0, D = 1, narrow = false, cam = null, want = null, scene = 0, t0 = 0, now = 0, raf = 0, last = 0, hero = 1, spin = 0, seen = true, bits = [], rockets = [], jolt = 0, was0 = 0, sky = [...SKY[0]], slide = 0, slideTo = 0, px = 0, py = 0, pxTo = 0, pyTo = 0, cover = 0, born = 0, whirl = 0, onsky = () => {}, tell = () => {}, done = new Set();
    const views = i => {
      if (i === 0) return narrow ? { x: -14, y: 0, z: 8, az: .5, el: 1.02, d: 62 } : { x: 0, y: 0, z: 0, az: .5, el: 1.05, d: 42 };
      if (i === 7) return { x: 0, y: 0, z: 0, az: 0, el: 1.28, d: narrow ? 268 : 232 };
      const s = SHOTS[i - 1]; return { x: s.end[0] * .22, y: 4, z: s.end[2] * .22, az: rad(s.a + 180 + (i % 2 ? 16 : -16)), el: .56, d: 205 };
    };
    const bowlView = i => { const v = views(i); return { ...v, x: 0, y: 0, z: 0, el: .42, d: 96 }; };
    const near = (a, b) => { while (b - a > Math.PI) b -= 2 * Math.PI; while (b - a < -Math.PI) b += 2 * Math.PI; return b; };
    function size() { const b = cv.getBoundingClientRect(); D = Math.min(devicePixelRatio || 1, 2.5); W = b.width; H = b.height; cv.width = Math.round(W * D); cv.height = Math.round(H * D); narrow = innerWidth <= 860; kick(); }

    let P = null;
    function lens() { const still = calm.matches ? 0 : 1, az = cam.az, el = cam.el; cam.az = az + still * ((scene > 0 && scene < 7 ? (slide - .3) * .62 : 0) + px * .1); cam.el = clamp(el + still * py * .05, .3, 1.4); lens0(); cam.az = az; cam.el = el; }
    function lens0() { const ce = Math.cos(cam.el), se = Math.sin(cam.el), ca = Math.cos(cam.az), sa = Math.sin(cam.az), f = narrow ? Math.min(W * .95, H * 1.35) : Math.min(W * .62, H * 1.05), ox = W * (narrow ? .5 : .665), oy = H * (narrow ? .6 : .5), c0 = cam;
      const d = c0.d, tx = c0.x, ty = c0.y, tz = c0.z; P = (x, y, z) => { x -= tx; y -= ty; z -= tz; const rx = x * ca - z * sa, fz = x * sa + z * ca, depth = d - (fz * ce + y * se), up = y * ce - fz * se, k = f / Math.max(4, depth); return [ox + rx * k, oy - up * k, k]; }; }
    const path = pts => { pts.forEach((p, i) => { const q = P(p[0], p[1], p[2]); i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1]); }); c.closePath(); };
    const poly = (pts, fill) => { c.beginPath(); path(pts); c.fillStyle = fill; c.fill(); };
    const loop = (pts, w, col, dash) => { c.beginPath(); path(pts); c.lineWidth = w; c.strokeStyle = col; c.setLineDash(dash || []); c.stroke(); c.setLineDash([]); };
    const line = (a, b, w, col) => { const p = P(...a), q = P(...b); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.lineWidth = w; c.strokeStyle = col; c.stroke(); };

    function man(x, z, col, up = 0) { const s = P(x, 0, z), a = P(x, 1.6 + up, z), b = P(x, 4 + up, z), h = P(x, 6.1 + up, z), k = s[2]; c.beginPath(); c.ellipse(s[0], s[1], 2 * k, .9 * k, 0, 0, 7); c.fillStyle = 'rgb(5 37 29/.35)'; c.fill(); c.lineCap = 'round'; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.lineWidth = 2.5 * k; c.strokeStyle = col; c.stroke(); c.beginPath(); c.arc(h[0], h[1], 1.05 * k, 0, 7); c.fillStyle = '#f2c49b'; c.fill(); c.lineCap = 'butt'; }

    function trail(s, t, w, dim) { const n = 46; c.beginPath(); for (let i = 0; i <= n; i++) { const p = P(...flight(s, t * i / n)); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.lineJoin = c.lineCap = 'round'; c.lineWidth = w; c.strokeStyle = s.runs === 6 ? SUN : '#fff'; c.globalAlpha = dim ? .55 : 1; c.stroke(); c.globalAlpha = 1; c.lineCap = 'butt';
      if (s.runs === 6 && !dim) { c.beginPath(); for (let i = 0; i <= n; i++) { const q = flight(s, t * i / n), r = Math.hypot(q[0], q[2]); if (r > 80) break; const p = P(q[0], 0, q[2]); i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } c.lineWidth = 3; c.strokeStyle = 'rgb(5 37 29/.35)'; c.stroke(); } }

    function flag(s, k) { const e = P(...s.end), big = clamp(W * (narrow ? .062 : .034), 21, 58), f = `italic 700 ${big}px Kanit,Mukta,sans-serif`; c.font = f; const w = c.measureText(s.say).width + big * 1.1, h = big * 1.62, rise = (narrow ? 34 : 64) * out(k), x = clamp(e[0], w / 2 + 12, W - w / 2 - 14), y = Math.max(h / 2 + (narrow ? 64 : 92), e[1] - rise - h / 2);
      c.globalAlpha = clamp(k * 3); c.beginPath(); c.moveTo(e[0], e[1]); c.lineTo(x, y); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); c.save(); c.translate(x, y); const z = .6 + .4 * out(k); c.scale(z, z); c.beginPath(); c.roundRect(-w / 2, -h / 2, w, h, h * .24); c.fillStyle = s.runs === 6 ? SUN : '#fff'; c.fill(); c.fillStyle = INK; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s.say, 0, big * .06); c.restore(); c.globalAlpha = 1; }

    function draw() {
      c.setTransform(D, 0, 0, D, 0, 0); c.fillStyle = `rgb(${sky.map(Math.round).join(' ')})`; c.fillRect(0, 0, W, H); if (jolt > .01) c.translate(Math.sin(now / 17) * jolt * 13, Math.cos(now / 13) * jolt * 10); lens();
      const s = scene > 0 && scene < 7 ? SHOTS[scene - 1] : null, t = s ? (calm.matches ? 99 : (now - t0) / 1000) : 0, tb = clamp(t / BOWL), th = clamp((t - BOWL) / HIT), landed = s ? Math.max(0, t - BOWL - HIT) : 0;
      // floodlights, and the word that rises behind the far stand
      for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + .3, x = Math.sin(a) * 114, z = Math.cos(a) * 114, lo = P(x, 0, z), hi = P(x, 52, z), k = hi[2]; if (hi[2] > P(0, 0, 0)[2] * 1.15) continue; c.beginPath(); c.moveTo(lo[0], lo[1]); c.lineTo(hi[0], hi[1]); c.lineWidth = Math.max(2, 1.4 * k); c.strokeStyle = '#0d5141'; c.stroke(); const w = 15 * k, h = 9 * k, lit = clamp(1 - (sky[0] + sky[1]) / 260); if (lit > .05) { const g = c.createRadialGradient(hi[0], hi[1], 0, hi[0], hi[1], 46 * k); g.addColorStop(0, `rgb(255 250 214/${.5 * lit})`); g.addColorStop(1, 'rgb(255 250 214/0)'); c.fillStyle = g; c.fillRect(hi[0] - 46 * k, hi[1] - 46 * k, 92 * k, 92 * k); } c.fillStyle = '#0d5141'; c.beginPath(); c.roundRect(hi[0] - w / 2, hi[1] - h / 2, w, h, k); c.fill(); c.fillStyle = '#fffbe0'; for (let q = 0; q < 8; q++) { c.beginPath(); c.arc(hi[0] + ((q % 4) - 1.5) * 3.4 * k, hi[1] + ((q >> 2) - .5) * 3.8 * k, 1.25 * k, 0, 7); c.fill(); } }
      if (s && landed > 0 && landed < 1.55 && !calm.matches) { const far = P(Math.sin(cam.az + Math.PI) * 107, 17, Math.cos(cam.az + Math.PI) * 107), k = landed < .4 ? back(landed / .4) : landed > 1.2 ? 1 - io((landed - 1.2) / .35) : 1, big = Math.min(W * (narrow ? .4 : .21), H * .46, Math.max(90, (far[1] - (narrow ? 70 : 84)) / .6)), base = (narrow ? 70 : 84) + big * .72; c.font = `italic 700 ${big}px Kanit,sans-serif`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.fillStyle = s.runs === 6 ? SUN : sky[0] > 130 ? INK : '#fff'; c.fillText(WORD[s.runs], W * (narrow ? .5 : .665), mix(far[1] + big, base, k)); }
      // stands, ground, pitch
      poly(RINGS.top, INK); c.beginPath(); path(RINGS.top); path(RINGS.board1); c.fillStyle = '#073a2e'; c.fill('evenodd');
      poly(RINGS.board1, '#fff'); poly(RINGS.board0, '#04604a'); const tone = i => `rgb(${FIELD[i].map((v, j) => Math.round(mix(v, LIGHT[i][j], io(hero)))).join(' ')})`; poly(RINGS.rope, tone(0)); BANDS.forEach(b => poly(b, tone(1)));
      const k0 = P(0, 0, 0)[2]; loop(RINGS.out, Math.max(2, .7 * k0), '#fff'); if (narrow || hero < .5) loop(RINGS.in, Math.max(1.2, .3 * k0), 'rgb(255 255 255/.55)', [10, 9]);
      poly([[-2.6, 0, -12], [2.6, 0, -12], [2.6, 0, 12], [-2.6, 0, 12]], '#f1dfb4');
      for (const z of [-8.6, 8.6]) line([-2.6, 0, z], [2.6, 0, z], Math.max(1, .18 * k0), '#fff'); for (const z of [-10, 10]) for (const x of [-.45, 0, .45]) line([x, 0, z], [x, 2.6, z], Math.max(1.3, .2 * k0), INK);
      // crowd: a wave goes round all the time, and the part nearest the landing jumps
      const la = s ? Math.atan2(s.end[0], s.end[2]) : 0, roar = s && landed > 0 && landed < 2.6 ? (s.runs === 2 ? .35 : 1) * (1 - landed / 2.6) : 0, r0 = clamp(1.05 * k0, 1.2, 4.2);
      for (const [col, who] of CROWD) { c.beginPath(); for (const p of who) { let y = p[1]; if (!calm.matches && scene) { const m = Math.cos(p[3] - now / 900); if (m > .9) y += (m - .9) * 34; } if (roar) { const q = Math.cos(p[3] - la); if (q > .3) y += roar * (q - .3) * 5.4 * Math.abs(Math.sin(now / 130 + p[4])); } const q = P(p[0], y, p[2]), r = r0 * clamp(q[2] / k0, .6, 1.5); c.rect(q[0] - r, q[1] - r, r * 2, r * 2.3); } c.fillStyle = col; c.fill(); }
      // players, far to near
      const men = FIELDERS.map(([x, z]) => [x, z, '#fff']); men.push([1.5, -9, SUN], [-3.4, 8, SUN], [1.4, 10.5 + 7 * (1 - clamp(tb * 2.5)), '#fff']);
      if (s && th > 0) men.forEach(m => { if (m[2] !== '#fff') return; const d = Math.hypot(s.end[0] - m[0], s.end[2] - m[1]), g = d < 62 ? .42 * th : .04 * th; m[0] = mix(m[0], s.end[0] * .86, g); m[1] = mix(m[1], s.end[2] * .86, g); });
      men.map(m => [m, P(m[0], 0, m[1])[2]]).sort((a, b) => a[1] - b[1]).forEach(([m]) => { if (narrow || hero < .5 || P(m[0], 0, m[1])[0] > W * .58) man(...m); });
      // the shots
      const upto = scene === 7 ? 6 : Math.max(0, scene - 1); for (let i = 0; i < upto; i++) trail(SHOTS[i], 1, scene === 7 ? 6 : 3, scene !== 7);
      if (scene === 7) SHOTS.forEach((q, i) => { const p = P(...q.end), r = narrow ? 15 : 25; c.beginPath(); c.arc(p[0], p[1], r, 0, 7); c.fillStyle = q.runs === 6 ? SUN : '#fff'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); c.fillStyle = INK; c.font = `italic 700 ${r * 1.15}px Kanit`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(q.runs, p[0] - 1, p[1] + 2); });
      if (s && th > 0) trail(s, th, narrow ? 5 : 8);
      for (const b of bits) { c.save(); c.translate(b.x, b.y); c.rotate(b.r); c.fillStyle = b.c; c.globalAlpha = clamp(b.life * 2); c.fillRect(-b.s, -b.s * .6, b.s * 2, b.s * 1.2); c.restore(); } c.globalAlpha = 1;
      if (s && th > 0 && th < .16) { const p = P(...BAT), k = th / .16; c.beginPath(); c.arc(p[0], p[1], (10 + 70 * out(k)) * (narrow ? .6 : 1), 0, 7); c.lineWidth = 9 * (1 - k); c.strokeStyle = SUN; c.stroke(); }
      for (const r of rockets) { if (r.t < 0) continue; if (r.t < .5) { const k = out(r.t / .5); c.beginPath(); c.arc(mix(r.x0, r.x, k), mix(r.y0, r.y, k), 3.2, 0, 7); c.fillStyle = '#fff'; c.fill(); } else { const k = (r.t - .5) / 1.1, R = r.s * out(k), a = clamp((1 - k) * 1.7), drop = 46 * k * k; c.globalAlpha = a; c.strokeStyle = r.c; c.fillStyle = r.c; c.lineWidth = Math.max(1.5, r.s * .028); c.lineCap = 'round'; c.beginPath(); for (let i = 0; i < 18; i++) { const q = i / 18 * 2 * Math.PI + r.x, L = i % 2 ? .68 : 1; c.moveTo(r.x + Math.cos(q) * R * L * .62, r.y + Math.sin(q) * R * L * .62 + drop); c.lineTo(r.x + Math.cos(q) * R * L, r.y + Math.sin(q) * R * L + drop); } c.stroke(); c.lineCap = 'butt'; c.globalAlpha = 1; } }
      const wait = calm.matches ? 0 : 1.1; if (s && landed > wait) flag(s, clamp((landed - wait) / .45));
      // the ball itself, flying from the front of the page into the bowler's hand
      if (scene < 7) { const at = s ? (th > 0 ? flight(s, th) : bowl(tb)) : HAND, p = P(...at), rr = Math.max(narrow ? 6 : 9, 1.15 * p[2]), m = io(hero), came = born ? clamp((now - born) / 900) : 0, R = Math.min(W * (narrow ? .3 : .215), H * (narrow ? .4 : .37)) * (calm.matches ? 1 : came < .8 ? .02 + 1.1 * (came / .8) ** 3 : mix(1.12, 1, (came - .8) / .2)), hx = W * (narrow ? .5 : .745), hy = H * (narrow ? .55 : .53);
        if (s && m < .5 && th < 1) { const g = P(at[0], 0, at[2]); c.beginPath(); c.ellipse(g[0], g[1], rr, rr * .45, 0, 0, 7); c.fillStyle = 'rgb(5 37 29/.4)'; c.fill(); }
        ball(c, mix(p[0], hx, m), mix(p[1], hy, m), mix(rr, R, m), spin, -.7 + spin * .12 + px * .35, m < .4); }
      // the ball comes straight at you and becomes the next section
      if (cover > 0) { const e = P(0, 2, 0), k = cover ** 2.6, far = Math.hypot(W, H) * 1.15, x = mix(e[0], W * .5, cover), y = mix(e[1], H * .5, cover), r = 8 + far * k; ball(c, x, y, r, now / 420 * (1 - cover) + cover * 9, -.7 + cover, cover < .35); if (cover > .66) { c.globalAlpha = clamp((cover - .66) / .24); c.fillStyle = '#fff'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.globalAlpha = 1; } }
    }

    function frame(t) {
      raf = 0; const dt = Math.min(.05, (t - last) / 1000 || .016); last = t; now = t; let busy = false;
      const s = scene > 0 && scene < 7 ? SHOTS[scene - 1] : null, age = (t - t0) / 1000, goal = s && age < BOWL * .9 && !calm.matches && hero < .9 ? bowlView(scene) : views(scene), ease = calm.matches ? 1 : 1 - Math.exp(-dt * (scene === 0 ? 3.2 : 3));
      const g = { ...goal, az: near(cam.az, goal.az) }; for (const k in g) { const d = g[k] - cam[k]; cam[k] += d * ease; if (Math.abs(d) > .004) busy = true; }
      const h1 = scene === 0 ? 1 : 0, was = hero; hero = calm.matches ? h1 : clamp(hero + Math.sign(h1 - hero) * dt / .75); if (hero !== h1) busy = true; if (Math.abs(hero - h1) < dt) hero = h1;
      if (!calm.matches) busy = true;
      const ks = 1 - Math.exp(-dt * 7); slide += (slideTo - slide) * ks; px += (pxTo - px) * ks * .7; py += (pyTo - py) * ks * .7; whirl *= Math.exp(-dt * 1.6); spin += whirl * dt; const kc = calm.matches ? 1 : 1 - Math.exp(-dt * 4.5); SKY[scene].forEach((v, i) => { sky[i] += (v - sky[i]) * kc; });
      jolt *= Math.exp(-dt * 6.5); if (!born && !document.documentElement.classList.contains('splash')) born = t; if (s && !calm.matches) { if (was0 < BOWL && age >= BOWL) jolt = s.runs === 6 ? .9 : .5; was0 = age; } if (scene === 0 && t - born > 720 && t - born < 720 + dt * 1100 && !calm.matches) jolt = 1;
      for (const r of rockets) r.t += dt; rockets = rockets.filter(r => r.t < 1.6);
      if (s && !calm.matches && age > BOWL + HIT && !done.has(scene)) { done.add(scene); tell(scene); jolt = Math.max(jolt, s.runs / 6); if (s.runs === 6) for (let i = 0; i < (narrow ? 5 : 8); i++) { const x = W * (narrow ? .08 + .84 * Math.random() : .4 + .57 * Math.random()); rockets.push({ x, y: H * (.13 + .2 * Math.random()), x0: x + (Math.random() - .5) * 60, y0: H * .5, t: -.24 * i, s: Math.min(W, H) * (.13 + .1 * Math.random()), c: [SUN, '#fff', CORAL, '#9ff0d8'][i % 4] }); } if (s.runs > 2) { const e = P(...s.end); for (let i = 0; i < (s.runs === 6 ? 90 : 36); i++) bits.push({ x: e[0], y: e[1], vx: (Math.random() - .5) * W * .55, vy: -Math.random() * H * .7, r: Math.random() * 6, vr: (Math.random() - .5) * 12, s: 4 + Math.random() * 6, life: 1.5, c: ['#fff', SUN, CORAL, '#9ff0d8'][i % 4] }); } }
      for (const b of bits) { b.vy += H * 1.1 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.r += b.vr * dt; b.life -= dt; } bits = bits.filter(b => b.life > 0); if (bits.length) busy = true;
      if (scene === 0 || (s && age < BOWL + HIT)) { spin += dt * (scene === 0 ? .55 : 9); if (!calm.matches) busy = true; }
      draw(); if (busy && seen) kick();
    }
    function kick() { if (!raf && cam && seen) raf = requestAnimationFrame(frame); }
    function go(i) { if (i === scene && cam) return; scene = i; t0 = performance.now() + (hero > .5 && i === 1 ? 450 : 0); done.delete(i); bits = []; rockets = []; was0 = 0; if (calm.matches && i > 0) tell(i); kick(); }
    narrow = innerWidth <= 860; cam = { ...views(0) }; new ResizeObserver(size).observe(cv); new IntersectionObserver(([e]) => { seen = e.isIntersecting; last = performance.now(); kick(); }).observe(cv);
    document.fonts?.load('italic 700 40px Kanit').then(kick, () => {});
    const rest = () => ({ x: W * (narrow ? .5 : .745), y: H * (narrow ? .55 : .53), r: Math.min(W * (narrow ? .3 : .215), H * (narrow ? .4 : .37)) });
    return { go, rest, arrive: () => { born = performance.now() - 960; jolt = 1; whirl = 7; kick(); }, onland: f => { tell = f; }, slide: v => { slideTo = v; }, cover: v => { if (v !== cover) { cover = v; kick(); } }, point: (x, y, dx) => { pxTo = x; pyTo = y; if (scene === 0) whirl = clamp(whirl + dx * .03, -7, 7); }, get scene() { return scene; } };
  }
  return { start, ball };
})();
