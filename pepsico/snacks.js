// The 3D things: packets, cans, and what falls out of them. Shared by the first screen and the picture renderer.
import * as T from './vendor/three.module.min.js';
const rnd = s => { const x = Math.sin(s * 127.1) * 43758.5; return x - Math.floor(x); };
const paint = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); return c; };
const tex = c => { const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };

export function studio(r, sc) {
  // a dark room with long soft boxes, so foil and tin get streaks
  const env = new T.Scene(); env.background = new T.Color(.42, .43, .45);
  const box = (x, y, z, w, h, i) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(i, i, i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); env.add(m); };
  box(-5, 2, 4, 1.6, 8, 7); box(5, 1, 3, 1, 8, 5); box(0, 7, 2, 8, 2, 4); box(0, -6, 3, 8, 2, .1); box(-1, 0, -7, 2, 8, 3); box(3, 3, 8, 1.2, 5, 3);
  const pm = new T.PMREMGenerator(r); sc.environment = pm.fromScene(env, .02).texture; pm.dispose();
  const a = new T.DirectionalLight(0xffffff, 1.5), b = new T.DirectionalLight(0xffffff, 1.2); a.position.set(-3, 4, 6); b.position.set(3, 3, -6); sc.add(a, b, new T.AmbientLight(0xffffff, 1.05));
}

/* ---------- a packet: a pillow with sealed, zigzag ends ---------- */
let ends;
function seal() {
  if (ends) return ends;
  const b = paint(500, 710, (x, w, h) => { x.fillStyle = '#808080'; x.fillRect(0, 0, w, h); for (const y0 of [0, 664]) for (let y = 0; y < 46; y += 7) { const g = x.createLinearGradient(0, y0 + y, 0, y0 + y + 7); g.addColorStop(0, '#333'); g.addColorStop(.5, '#eee'); g.addColorStop(1, '#333'); x.fillStyle = g; x.fillRect(0, y0 + y, w, 7); } });
  const a = paint(1000, 1420, (q, w, h) => { q.fillStyle = '#000'; q.fillRect(0, 0, w, h); q.fillStyle = '#fff'; q.beginPath(); const n = 40; q.moveTo(0, 14); for (let i = 0; i < n; i++) { q.lineTo((i + .5) * w / n, 0); q.lineTo((i + 1) * w / n, 14); } q.lineTo(w, h - 14); for (let i = n; i > 0; i--) { q.lineTo((i - .5) * w / n, h); q.lineTo((i - 1) * w / n, h - 14); } q.fill(); });
  return ends = [new T.CanvasTexture(b), new T.CanvasTexture(a)];
}
export function packet(map, seed) {
  const [bumpMap, alphaMap] = seal(), G = new T.Group(), CR = .065;
  for (const side of [1, -1]) {
    const g = new T.PlaneGeometry(2, 2, 90, 130), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i), v = p.getY(i), t = Math.min(1, Math.abs(v) / (1 - CR * 2)), d = 1 - t, top = v > 0 ? 0 : 9;
      const fv = Math.pow(Math.max(0, 1 - Math.pow(t, 2.6)), .62), fu = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.4)), .72); let z = .34 * fv * fu, w = 0;
      for (let k = 0; k < 7; k++) { const c = -.9 + k * .3 + (rnd(seed + k + top) - .5) * .2, wd = .05 + .05 * rnd(seed + k * 3 + top), len = .25 + .5 * rnd(seed + k * 7 + top); w += Math.exp(-Math.pow((u * (1 + .25 * d) - c) / wd, 2)) * (rnd(seed + k * 5 + top) > .45 ? 1 : -1) * .035 * Math.exp(-d / len * 1.6) * Math.min(1, d * 14); }
      z += w * (1 - Math.pow(Math.abs(u), 8));
      for (let k = 0; k < 4; k++) { const s = k % 2 ? 1 : -1, cy = -.5 + k * .33 + (rnd(seed + k * 11) - .5) * .3; z -= .05 * Math.exp(-Math.pow((v - cy - (1 - Math.abs(u)) * .25 * s) / .045, 2)) * Math.exp(-Math.pow((u - s * .92) / .3, 2)); }
      z = Math.max(z, 0) + .006; const pin = 1 - .075 * fv + .012 * Math.sin(v * 9 + seed) * fv;
      p.setXYZ(i, u * pin * side, v * 1.42, z * side);
    }
    g.computeVertexNormals();
    G.add(new T.Mesh(g, new T.MeshPhysicalMaterial({ map, bumpMap, bumpScale: 3, alphaMap, alphaTest: .5, metalness: .28, roughness: .3, clearcoat: .55, clearcoatRoughness: .16, envMapIntensity: .75 })));
  }
  return G;
}
/* ---------- a can ---------- */
export function can(map) {
  const lathe = (pts, m) => new T.Mesh(new T.LatheGeometry(pts.map(a => new T.Vector2(...a)), 72), m), G = new T.Group(), g = new T.Group(), H = 1.22; g.rotation.y = -Math.PI / 2; G.add(g);
  const pts = []; for (let i = 0; i <= 40; i++) { const y = -H + 2 * H * i / 40, e = Math.max(0, (Math.abs(y) / H - .86) / .14); pts.push([.66 - .12 * e * e * (y > 0 ? 1.15 : .9), y]); }
  g.add(lathe(pts, new T.MeshPhysicalMaterial({ map, metalness: .45, roughness: .27, clearcoat: .7, clearcoatRoughness: .12, envMapIntensity: .9 })));
  const tin = new T.MeshStandardMaterial({ color: 0xdfe5ea, metalness: 1, roughness: .22, envMapIntensity: 1.3, side: T.DoubleSide });
  g.add(lathe([[.522, H - .005], [.512, H + .05], [.545, H + .075], [.55, H + .1], [.53, H + .115], [.505, H + .1], [.49, H + .03], [0, H + .03]], tin), lathe([[.552, -H + .005], [.52, -H - .05], [.49, -H - .07], [0, -H - .03]], tin));
  const tab = new T.Mesh(new T.TorusGeometry(.13, .028, 8, 24), tin); tab.rotation.x = Math.PI / 2; tab.scale.set(.75, 1.25, 1); tab.position.set(.05, H + .07, 0); g.add(tab); return G;
}
/* ---------- what falls out ---------- */
const specks = (x, w, h, n, cols, r0, r1) => { for (let i = 0; i < n; i++) { x.globalAlpha = .25 + Math.random() * .6; x.fillStyle = cols[i % cols.length]; x.beginPath(); x.arc(Math.random() * w, Math.random() * h, r0 + Math.random() * r1, 0, 7); x.fill(); } x.globalAlpha = 1; };
export const loose = {
  chip() {
    const g = new T.CircleGeometry(.36, 40), rings = new T.RingGeometry(.0001, .36, 36, 8), p = rings.attributes.position; g.dispose();
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), a = Math.atan2(y, x), s = 1 + .025 * Math.sin(a * 3 + 1) + .018 * Math.sin(a * 7); p.setXYZ(i, x * s * 1.12, y * s * .92, 1.0 * (x * x - y * y * .55) + .012 * Math.sin(x * 40) * Math.cos(y * 33)); }
    rings.computeVertexNormals();
    return [rings, new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .55, envMapIntensity: .5, map: tex(paint(256, 256, (x, w, h) => { const q = x.createRadialGradient(128, 128, 20, 128, 128, 128); q.addColorStop(0, '#ffe27a'); q.addColorStop(.75, '#ffcb3f'); q.addColorStop(.93, '#e8951c'); q.addColorStop(1, '#a9560c'); x.fillStyle = q; x.fillRect(0, 0, w, h); specks(x, w, h, 90, ['#fff3b0', '#e09a25', '#2f7d2c', '#c9761a'], 1, 4); })) })];
  },
  curl() {
    const pts = [[-.42, -.1, 0], [-.22, .1, .08], [0, .04, -.05], [.2, -.1, .05], [.42, .06, 0]].map(a => new T.Vector3(...a)), g = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 40, .1, 12, false), p = g.attributes.position, n = g.attributes.normal;
    for (let i = 0; i < p.count; i++) { const k = Math.floor(i / 13) / 40, e = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(k * 2 - 1), 5))), b = (rnd(Math.floor(i / 13) * 3 + i % 13 % 12) - .5) * .05 - .1 * (1 - e); p.setXYZ(i, p.getX(i) + n.getX(i) * b, p.getY(i) + n.getY(i) * b, p.getZ(i) + n.getZ(i) * b); }
    g.computeVertexNormals();
    return [g, new T.MeshStandardMaterial({ roughness: .6, envMapIntensity: .5, map: tex(paint(256, 128, (x, w, h) => { x.fillStyle = '#ffa51c'; x.fillRect(0, 0, w, h); specks(x, w, h, 260, ['#d8260a', '#ff6a00', '#8c1404', '#ffd257', '#2f7d2c'], 1, 4); })) })];
  },
  corn() {
    const s = new T.Shape(), R = .4; for (let i = 0; i < 3; i++) { const a = Math.PI / 2 + i * Math.PI * 2 / 3, A = [R * Math.cos(a), R * Math.sin(a)], d = .09, l = a - 2.6, r = a + 2.6; const P = [A[0] + d * Math.cos(l), A[1] + d * Math.sin(l)], Q = [A[0] + d * Math.cos(r), A[1] + d * Math.sin(r)]; i ? s.lineTo(...P) : s.moveTo(...P); s.quadraticCurveTo(...A, ...Q); }
    const g = new T.ExtrudeGeometry(s, { depth: .03, bevelSize: .012, bevelThickness: .012, bevelSegments: 2, curveSegments: 6 }), p = g.attributes.position, u = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { u.setXY(i, p.getX(i) + .5, p.getY(i) + .5); p.setZ(i, p.getZ(i) + .55 * p.getX(i) * p.getX(i)); } g.computeVertexNormals();
    return [g, new T.MeshStandardMaterial({ roughness: .6, envMapIntensity: .55, map: tex(paint(256, 256, (x, w, h) => { x.fillStyle = '#ffa12b'; x.fillRect(0, 0, w, h); specks(x, w, h, 420, ['#e0330c', '#ff6a12', '#a31605', '#ffd772'], 1, 5); })) })];
  },
  ice() {
    const g = new T.BoxGeometry(.5, .5, .5, 5, 5, 5), p = g.attributes.position, v = new T.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const q = v.clone().clampScalar(-.17, .17); v.sub(q).normalize().multiplyScalar(.085).add(q); p.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals();
    return [g, new T.MeshPhysicalMaterial({ roughness: .06, metalness: 0, transparent: true, opacity: .9, envMapIntensity: 1, clearcoat: 1, map: tex(paint(128, 128, (x, w, h) => { const q = x.createRadialGradient(54, 50, 6, 64, 64, 88); q.addColorStop(0, '#e9f8ff'); q.addColorStop(.45, '#8fd0ff'); q.addColorStop(.8, '#4f9dff'); q.addColorStop(1, '#ffffff'); x.fillStyle = q; x.fillRect(0, 0, w, h); x.strokeStyle = 'rgba(255,255,255,.95)'; x.lineWidth = 9; x.strokeRect(3, 3, w - 6, h - 6); x.lineWidth = 2; x.beginPath(); x.moveTo(30, 90); x.lineTo(62, 62); x.lineTo(54, 30); x.moveTo(62, 62); x.lineTo(98, 74); x.stroke(); })) })];
  },
  lime() {
    const g = new T.CylinderGeometry(.36, .36, .09, 40), face = tex(paint(256, 256, x => { x.translate(128, 128); const c = (r, f) => { x.fillStyle = f; x.beginPath(); x.arc(0, 0, r, 0, 7); x.fill(); }; c(128, '#2f9a14'); c(117, '#f4ffd0'); for (let i = 0; i < 8; i++) { x.save(); x.rotate(i * Math.PI / 4); const q = x.createLinearGradient(0, 0, 100, 0); q.addColorStop(0, '#e2f78a'); q.addColorStop(1, '#9bdc1e'); x.fillStyle = q; x.beginPath(); x.moveTo(10, 0); x.arc(0, 0, 104, -.33, .33); x.closePath(); x.fill(); x.restore(); } }));
    const a = { roughness: .25, envMapIntensity: .7 }; return [g, [new T.MeshStandardMaterial({ color: 0x2f9a14, ...a }), new T.MeshStandardMaterial({ map: face, ...a }), new T.MeshStandardMaterial({ map: face, ...a })]];
  }
};
export { T };
