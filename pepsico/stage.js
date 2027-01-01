// The first screen: five packets and cans, each bursting open on its own colour. Drawn live, only while it is on screen.
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const stage = $('#top'), cv = $('#gl'), flat = $('#flat'), calm = matchMedia('(prefers-reduced-motion:reduce)').matches, small = innerWidth < 760;
const ACTS = [
  { id: 'lays', open: 'store', word: 'price', loose: 'chip', bg: '#ffc400', ray: '#ffe04a', ink: '#e1101f', fg: '#02253f', t: 'I set every price in a campus store', n: '₹5L+', s: 'sales in six weeks' },
  { id: 'pepsi', open: 'nivia', word: 'ladder', loose: 'ice', can: 1, bg: '#0b2cf0', ray: '#2f5bff', ink: '#ffffff', fg: '#ffffff', t: 'My team gave a football jersey four prices', n: 'Top 3', s: 'of 50 teams, for NIVIA' },
  { id: 'kurkure', open: 'beds', word: 'promo', loose: 'curl', bg: '#ff5a00', ray: '#ff8420', ink: '#ffe21f', fg: '#02253f', t: 'We planned to fill empty beds without a discount', n: 'Top 5', s: 'of 93 teams, for goSTOPS' },
  { id: 'dew', open: 'pepper', word: 'benchmark', loose: 'lime', can: 1, bg: '#8fdc00', ray: '#bdf53a', ink: '#00562a', fg: '#02253f', t: 'We scored 19 furniture shops on one scale', n: '19', s: 'brands compared, for Pepperfry' },
  { id: 'doritos', open: 'tbrc', word: 'data', loose: 'corn', bg: '#150507', ray: '#4a0b10', ink: '#ff2a17', fg: '#ffffff', t: 'I proposed a database, and clients bought it', n: '$12K', s: 'from each of 12 clients, at TBRC' }
];
let now = -1, since = 0, auto = true, show = null, onScreen = true;
$('#picks').innerHTML = ACTS.map(a => `<button type="button" aria-label="Show: ${a.t}"><img src="img/${a.id}.webp" alt=""></button>`).join('');
$$('#picks button').forEach((b, i) => b.onclick = () => { auto = false; go(i, true); });
function go(i, heard) {
  if (i === now) { if (heard && show) show.burst(); } const a = ACTS[i], first = now < 0; if (i === now) return; now = i; since = performance.now();
  if (heard && window.shopSound) a.can ? shopSound.fizz() : shopSound.crinkle();
  stage.style.setProperty('--fg', a.fg); stage.style.setProperty('--ink2', a.ink); stage.classList.toggle('dark', a.fg === '#ffffff');
  const bg = document.createElement('div'); bg.className = 'bg' + (first || calm ? ' still' : ''); bg.style.cssText = `--b:${a.bg};--r:${a.ray}`; $('#bgs').append(bg); setTimeout(() => { while ($('#bgs').children.length > 1 && $('#bgs').firstChild !== bg) $('#bgs').firstChild.remove(); }, 900);
  const w = $('#word'); w.innerHTML = `<span>${(a.word + ' ').repeat(a.word.length > 7 ? 4 : 7)}</span>`.repeat(2); w.classList.remove('slam'); void w.offsetWidth; w.classList.add('slam');
  const t = $('#act'); t.innerHTML = `<p class="n">${a.n}</p><p class="s">${a.s}</p><p class="t">${a.t}</p><button class="btn" type="button" data-open="${a.open}">Open this project</button>`; t.classList.remove('go'); void t.offsetWidth; t.classList.add('go');
  $$('#picks button').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  flat.src = `img/${a.id}.webp`; flat.classList.toggle('tin', !!a.can); if (show) show.to(i);
}
go(0);
new IntersectionObserver(e => $('#shop').classList.toggle('away', !e[0].isIntersecting)).observe($('#shop'));
window.Stage = { start() { since = performance.now(); if (show) show.burst(true); } };
new IntersectionObserver(e => { onScreen = e[0].isIntersecting; stage.classList.toggle('away', !onScreen); if (onScreen && show) show.wake(); }, { threshold: .02 }).observe(stage);
if (!calm) setInterval(() => { if (auto && onScreen && !document.hidden && !document.documentElement.classList.contains('shut') && !$('#pack').open && performance.now() - since > 4600) go((now + 1) % ACTS.length); }, 300);

/* ---------- the live part ---------- */
const force = /[?&]gl=1/.test(location.search);
function strong() { try { const g = document.createElement('canvas').getContext('webgl2'); if (!g) return false; const e = g.getExtension('WEBGL_debug_renderer_info'), n = e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : ''; g.getExtension('WEBGL_lose_context')?.loseContext(); return !/swiftshader|llvmpipe|software|basic render/i.test(n); } catch { return false; } }
if (!calm && (force || strong())) import('./snacks.js?v=4').then(build).catch(() => {});
async function build({ T, studio, packet, can, loose }) {
  const r = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' }); r.toneMapping = T.NoToneMapping;
  let q = Math.min(devicePixelRatio || 1, 1.25); const sc = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 60); studio(r, sc);
  const L = new T.TextureLoader(), maps = await Promise.all(ACTS.map(a => L.loadAsync(`tex/${a.id}.webp`))), N = small ? 24 : 44, dummy = new T.Object3D();
  const S = ACTS.map((a, i) => {
    const m = maps[i]; m.colorSpace = T.SRGBColorSpace; m.anisotropy = 8; const body = a.can ? can(m) : packet(m, 11 + i * 17), g = new T.Group(); g.add(body); g.visible = false; sc.add(g);
    const [geo, mat] = loose[a.loose](), im = new T.InstancedMesh(geo, mat, N); im.frustumCulled = false; im.visible = false; sc.add(im);
    const bits = Array.from({ length: N }, (_, k) => { const an = k * 2.39996, ra = .34 + .66 * Math.sqrt((k + .5) / N), z = -3.4 + 7.2 * ((k * .618) % 1); let x = Math.cos(an) * ra, y = Math.sin(an) * ra; if (small && y < -.1) y *= -.9; else if (!small && x < -.1 && y < .12) x = -x * (.5 + .5 * ((k * .37) % 1)); if (!small && x < -.2 && y > .55) y *= .6; return { x, y, z, s: .62 + Math.random() * .75, r: [Math.random() * 6, Math.random() * 6, Math.random() * 6], v: [(Math.random() - .5) * 1.5, (Math.random() - .5) * 1.5, (Math.random() - .5) * 1.2], d: Math.random() * .12, f: Math.random() * 6 }; });
    return { g, im, bits, in: 9, out: 9, boom: 9, live: false };
  });
  let W = 0, H = 0, raf = 0, last = 0, mx = 0, my = 0, tx = 0, ty = 0, slow = 0, n = 0;
  const size = () => { W = stage.clientWidth; H = stage.clientHeight; r.setPixelRatio(q); r.setSize(W, H, false); cam.aspect = W / H; cam.updateProjectionMatrix(); };
  size(); addEventListener('resize', size);
  stage.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { tx = e.clientX / W * 2 - 1; ty = e.clientY / H * 2 - 1; } });
  const back = x => { x = Math.min(1, Math.max(0, x)) - 1; return 1 + 2.4 * x * x * x + 1.4 * x * x; }, out5 = x => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 4);
  function frame(t) {
    const dt = Math.min(.05, (t - last) / 1000); if (last && t - last < 70) { slow += t - last; if (++n === 40) { if (slow / n > 21 && q > .8) { q = Math.max(.8, q - .2); size(); } n = slow = 0; } } last = t;
    const k = Math.min(1, Math.max(0, scrollY / H)), time = t / 1000, rx = cam.aspect * 2.5 + .9; mx += (tx - mx) * .07; my += (ty - my) * .07;
    cam.position.set(mx * .55, -my * .3, 9 - k * 1.6); cam.lookAt(0, 0, 0);
    S.forEach((s, i) => {
      if (!s.live) return; const act = i === now; s.in += dt; s.boom += dt; if (!act) s.out += dt;
      if (!act && s.out > .75) { s.live = s.g.visible = s.im.visible = false; return; }
      const a = back(s.in / .8), o = act ? 0 : Math.pow(Math.min(1, s.out / .55), 2), pop = s.boom < 0 ? 0 : Math.exp(-s.boom * 5) * Math.sin(s.boom * 22) * .16, fit = small ? .8 : 1.12, up = small ? .62 : .1;
      s.g.position.set(small ? 0 : .1, (a - 1) * 6 + o * 7 + up + Math.sin(time * 1.3) * .07 + k * .5, k * 2.2);
      s.g.rotation.set(-.06 + my * .22 + k * .5, (1 - out5(s.in / 1.25)) * -9 + o * 5 + mx * .55 + Math.sin(time * .7) * .28 + k * 2.6, -.1 + Math.sin(time * .9) * .04 + k * .3); s.g.scale.setScalar(fit * (1 + pop));
      const b = out5((s.boom - .0) / .9);
      s.bits.forEach((p, j) => {
        const e = b * (1 + o * 1.5), fl = Math.sin(time * .8 + p.f), z = p.z * b + k * 5 * (.4 + p.s), sx = p.x * rx * (1 - z * .07);
        dummy.position.set(sx * e + mx * z * -.1, p.y * 2.75 * e + fl * .13 + (small ? .5 : 0) + my * z * .08 - Math.max(0, s.boom - 1) * 0, z); if (p.z > 0 && Math.hypot(p.x * rx, p.y * 2.75) < 1.25) dummy.position.x += Math.sign(p.x || 1) * 1.1 * b;
        const sp = time + Math.exp(-s.boom * 2) * 6; dummy.rotation.set(p.r[0] + p.v[0] * sp, p.r[1] + p.v[1] * sp, p.r[2] + p.v[2] * sp); dummy.scale.setScalar(Math.max(.0001, p.s * Math.min(1, b * 3) * (1 - o) * (small ? .7 : 1))); dummy.updateMatrix(); s.im.setMatrixAt(j, dummy.matrix);
      }); s.im.instanceMatrix.needsUpdate = true;
    });
    r.render(sc, cam); raf = onScreen && !document.hidden ? requestAnimationFrame(frame) : 0; if (!raf) last = 0;
  }
  const wake = () => { if (!raf) raf = requestAnimationFrame(frame); };
  document.addEventListener('visibilitychange', wake);
  show = {
    wake, to(i) { S.forEach((s, k) => { if (k !== i && s.live && s.out > 8) s.out = 0; }); const s = S[i]; s.live = s.g.visible = s.im.visible = true; s.in = 0; s.out = 9; s.boom = -.34; wake(); },
    burst(fresh) { const s = S[now]; if (fresh) s.in = .25; s.boom = fresh ? -.3 : 0; wake(); }
  };
  S.forEach(s => { s.g.visible = s.im.visible = true; }); r.compile(sc, cam); S.forEach(s => { s.g.visible = s.im.visible = false; });
  show.to(now); stage.classList.add('live'); window.stageReady = 1;
}
