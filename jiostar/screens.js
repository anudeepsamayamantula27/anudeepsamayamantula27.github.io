// The ad plan as a small 3D set: a TV, a phone, a shopping card and a pitch-side LED board.
// Each one grows and lights up with its share of the budget.
import * as THREE from './vendor/three.module.min.js';

export function makeScreens(host, colours) {
  const canvas = host.querySelector('canvas');
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: true });
  if (!gl) return null;
  const info = gl.getExtension('WEBGL_debug_renderer_info'), name = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '';
  if (/swiftshader|llvmpipe|software|basic render/i.test(name) && !window.force3d) return null;   // no graphics chip: the bars below are enough

  const R = new THREE.WebGLRenderer({ canvas, context: gl, antialias: true, alpha: true });
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 2, .1, 60);
  scene.add(new THREE.HemisphereLight(0xb9c4ff, 0x10131f, 1.3));
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(-3, 6, 6); scene.add(key);

  const slab = (w, h, d, r) => {
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .018, bevelThickness: .018, bevelSegments: 3, curveSegments: 10 }); g.translate(0, 0, -d); return g;
  };
  const shell = new THREE.MeshStandardMaterial({ color: 0x20263c, roughness: .35, metalness: .7 });
  const clip = (src, poster) => {
    const v = document.createElement('video'); Object.assign(v, { src, muted: true, loop: true, playsInline: true, preload: 'auto' });
    const t = new THREE.VideoTexture(v); t.colorSpace = THREE.SRGBColorSpace; return { v, t };
  };
  const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const glowTex = tex(256, 256, (x, w) => { const g = x.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.35, 'rgba(255,255,255,.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w); });

  const tv = clip('img/auction.mp4'), ph = clip('img/phone.mp4');
  // fill a portrait phone from a taller clip
  ph.t.repeat.set(1, .98);
  const shop = tex(400, 760, (x, w, h) => {
    x.fillStyle = '#fff'; x.fillRect(0, 0, w, h); x.fillStyle = '#ffe1ec'; x.fillRect(0, 0, w, 430);
    x.fillStyle = '#1f5cff'; x.beginPath(); x.moveTo(130, 110); x.lineTo(172, 90); x.quadraticCurveTo(200, 122, 228, 90); x.lineTo(270, 110); x.lineTo(330, 190); x.lineTo(284, 226); x.lineTo(270, 208); x.lineTo(270, 360); x.lineTo(130, 360); x.lineTo(130, 208); x.lineTo(116, 226); x.lineTo(70, 190); x.closePath(); x.fill();
    x.fillStyle = '#ff9d2e'; x.fillRect(130, 250, 140, 26);
    x.fillStyle = '#0b0d17'; x.font = '700 46px Anek, sans-serif'; x.fillText('Match jersey', 34, 510); x.font = '500 38px Anek, sans-serif'; x.fillStyle = '#596080'; x.fillText('Ships today', 34, 562);
    x.fillStyle = '#f0327f'; x.beginPath(); x.roundRect(30, 620, w - 60, 100, 24); x.fill(); x.fillStyle = '#fff'; x.font = '700 46px Anek, sans-serif'; x.textAlign = 'center'; x.fillText('Buy now', w / 2, 686);
  });
  const led = tex(2048, 128, (x, w, h) => { x.fillStyle = '#170d02'; x.fillRect(0, 0, w, h); x.font = '800 100px Anek, sans-serif'; x.textBaseline = 'middle'; x.fillStyle = '#ffb23e'; ['YOUR BRAND', 'ALL SEASON', 'YOUR BRAND', 'EVERY MATCH'].forEach((t, i) => x.fillText(t, 20 + i * 512, h / 2 + 8, 450)); x.fillStyle = 'rgba(0,0,0,.34)'; for (let i = 0; i < w; i += 8) x.fillRect(i, 0, 2, h); for (let i = 0; i < h; i += 8) x.fillRect(0, i, w, 2); });
  led.wrapS = THREE.RepeatWrapping;

  const items = {};
  function item(k, w, h, d, r, map, x, z, turn, frame) {
    const g = new THREE.Group(), body = new THREE.Mesh(slab(w, h, d, r), shell), m = new THREE.MeshBasicMaterial({ map, toneMapped: false });
    const face = new THREE.Mesh(new THREE.PlaneGeometry(w - frame, h - frame), m); face.position.z = .022;
    body.position.y = face.position.y = h / 2; g.add(body, face);
    const halo = new THREE.Mesh(new THREE.PlaneGeometry(w * 2.3, h * 2.2), new THREE.MeshBasicMaterial({ map: glowTex, color: colours[k], transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); halo.position.set(0, h / 2, -d - .3); g.add(halo);
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(w * 2.1, 2.1), halo.material.clone()); pool.rotation.x = -Math.PI / 2; pool.position.set(0, .004, .45); g.add(pool);
    g.position.set(x, 0, z); g.rotation.y = turn; scene.add(g);
    items[k] = { g, m, halo, pool, face, s: .01, v: 0, to: .7, share: .2, x };
  }
  item('ctv', 3.2, 1.86, .07, .05, tv.t, -1.55, -.5, .2, .09);
  item('mob', .98, 1.92, .08, .13, ph.t, .98, .1, -.08, .08);
  item('perf', .94, 1.78, .06, .12, shop, 2.3, .15, -.32, .07);
  item('spon', 5.4, .34, .12, .03, led, .1, 1.5, 0, .03);

  let raf = 0, vis = false, last = 0, px = 0, py = 0, tx = 0, ty = 0;
  const size = () => { const w = host.clientWidth, h = host.clientHeight; if (!w) return; R.setPixelRatio(Math.min(devicePixelRatio || 1, 1.6)); R.setSize(w, h, false); cam.aspect = w / h; cam.position.z = Math.max(7.2, 13.6 / cam.aspect); cam.updateProjectionMatrix(); };
  const ro = new ResizeObserver(() => { size(); draw(0, last / 1000); }); ro.observe(host);
  function draw(dt, t) {
    for (const k in items) {
      const o = items[k]; if (dt) { o.v += ((o.to - o.s) * 90 - o.v * 11) * dt; o.s = Math.max(.01, o.s + o.v * dt); } else o.s = o.to;
      const lit = o.share > 0 ? .5 + Math.min(1, o.share * 2) * .5 : .1;
      o.g.scale.setScalar(o.s); o.g.position.y = k === 'spon' ? 0 : Math.sin(t * 1.1 + o.x) * .025 + .03;
      o.m.color.setScalar(lit); o.halo.material.opacity = o.share * .95; o.pool.material.opacity = o.share * 1.1;
    }
    led.offset.x = t * .045;
    items.perf.face.scale.setScalar(1 + Math.max(0, Math.sin(t * 3)) * .012 * (items.perf.share > .2 ? 1 : 0));
    px += (tx - px) * .06; py += (ty - py) * .06;
    cam.position.x = px * 1.5; cam.position.y = 1.75 - py * .6; cam.lookAt(-.05, .86, 0); R.render(scene, cam);
  }
  function loop(n) { raf = requestAnimationFrame(loop); const dt = Math.min(.033, (n - last) / 1000 || .016); last = n; draw(dt, n / 1000); }
  function play(on) {
    if (on === vis) return; vis = on; cancelAnimationFrame(raf);
    for (const c of [tv, ph]) on ? c.v.play().catch(() => {}) : c.v.pause();
    if (on) { last = performance.now(); raf = requestAnimationFrame(loop); }
  }
  host.addEventListener('pointermove', e => { const r = host.getBoundingClientRect(); tx = (e.clientX - r.x) / r.width - .5; ty = (e.clientY - r.y) / r.height - .5; });
  host.addEventListener('pointerleave', () => { tx = ty = 0; });
  for (const c of [tv, ph]) c.v.addEventListener('loadeddata', () => { if (!vis) draw(0, 0); }, { once: true });
  size();
  return { play, set(mix) { for (const k in items) { const o = items[k]; o.share = mix[k] / 100; o.to = mix[k] ? (k === 'spon' ? .84 + o.share * .5 : .66 + o.share * .8) : .5; } if (!vis) draw(0, last / 1000); } };
}
