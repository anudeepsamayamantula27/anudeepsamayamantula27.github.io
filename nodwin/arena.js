// The arena. 10,500 people, drawn as shapes in a shader so they stay sharp at any size. The lit seats always match the number in the text.
import * as THREE from './vendor/three.module.min.js';
const stage = document.querySelector('.stage'), canvas = document.getElementById('arena'), steps = [...document.querySelectorAll('.steps article')];
const calm = matchMedia('(prefers-reduced-motion:reduce)'), test = /[?&]gl=1/.test(location.search);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ease = t => t * t * (3 - 2 * t), mix = (a, b, t) => a + (b - a) * t;
function ok() { // computers that draw 3D without a graphics chip get the still picture
  const gl = document.createElement('canvas').getContext('webgl2'); if (!gl) return false; if (test) return true;
  const x = gl.getExtension('WEBGL_debug_renderer_info'), n = x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : ''; gl.getExtension('WEBGL_lose_context')?.loseContext();
  return !/swiftshader|llvmpipe|software|basic render/i.test(n);
}
if (ok()) { stage.classList.add('gl'); start().catch(e => { console.warn(e); stage.classList.remove('live', 'gl'); }); }

async function start() {
  THREE.ColorManagement.enabled = false;
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); gl.outputColorSpace = THREE.LinearSRGBColorSpace; gl.setClearColor('#150a24');
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 2, .5, 220), T = { value: 0 }, N = 10500;
  const col = c => new THREE.Color(c);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

  /* ---- people ---- */
  let seats = [];
  for (let r = 9.5; seats.length < N + 400; r += r < 20 ? .78 : .7) { const half = 1.32, n = Math.floor(2 * half * r / .66), y = r < 20 ? 0 : (r - 20) * .44; for (let i = 0; i < n; i++) { const a = -half + (i + .5) / n * 2 * half + (rnd() - .5) * .012; if (r >= 20 && Math.abs(Math.abs(a) - .46) < .7 / r) continue; const x = Math.sin(a) * r, z = Math.cos(a) * r - 3 + (rnd() - .5) * .16; if (Math.abs(x) < 15 && z < 3.4) continue; seats.push([x, y, z]); } }
  seats.sort((a, b) => Math.hypot(a[0], a[2] - 6.5) - Math.hypot(b[0], b[2] - 6.5)); seats.length = N;
  const people = seats.map((p, i) => ({ p, rank: i, r: rnd(), g: -1, bad: 0 }));
  people.slice(0, 60).sort((a, b) => a.p[0] - b.p[0]).forEach((q, i) => { q.g = Math.floor(i / 6); });
  for (let i = 0; i < 100; i++) people[Math.floor((i + .5) * 105 + (rnd() - .5) * 60)].bad = .05 + .95 * rnd();
  people.sort((a, b) => a.p[2] - b.p[2]); // far to near
  const geo = new THREE.BufferGeometry(), put = (n, s, f) => geo.setAttribute(n, new THREE.BufferAttribute(new Float32Array(people.flatMap(f)), s));
  put('position', 3, q => q.p); put('a', 4, q => [q.rank, q.r, q.g, q.bad]);
  const U = { T, H: { value: 900 }, A: { value: 0 }, B: { value: 0 }, M: { value: 0 }, On: { value: 0 }, Count: { value: 9 }, Fix: { value: 0 }, Calm: { value: calm.matches ? 1 : 0 } };
  const crowd = new THREE.Points(geo, new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, vertexShader: `
    attribute vec4 a; uniform float T,H,A,B,M,On,Count,Fix,Calm; varying vec4 c; varying float r; varying float px; varying float far;
    vec4 look(float ch){ float k=a.x,n=a.y;
      if(ch<.5){ float w=.5+.5*sin(length(position.xz-vec2(0.,-3.))*.34-T*1.5+n*1.2); vec3 q=n<.07?vec3(1.,.54,.12):n<.14?vec3(.09,.77,.77):n<.2?vec3(1.,.24,.47):mix(vec3(.47,.27,.76),vec3(.84,.74,1.),n); return vec4(q,.3+.7*w); }
      if(ch<1.5) return k<Count?vec4(1.,1.,1.,1.):vec4(.42,.25,.66,.1);
      if(ch<2.5){ if(a.w>0.) return a.w<Fix?vec4(.09,.77,.77,1.):vec4(1.,.54,.12,1.); return vec4(.55,.38,.84,.5+.07*sin(T+n*20.)); }
      if(ch<3.5){ float w=.5+.5*sin(position.x*.5+T*2.); return k<1500.?vec4(mix(vec3(1.,.24,.47),vec3(1.,.62,.78),n*.7),.72+.28*w):vec4(.42,.25,.66,.1); }
      if(a.z<0.) return vec4(.42,.25,.66,.1); float g=mod(a.z,5.); return vec4(g<.5?vec3(1.,.77,.24):g<1.5?vec3(.09,.77,.77):g<2.5?vec3(1.,.24,.47):g<3.5?vec3(1.,1.,1.):vec3(1.,.54,.12),1.); }
    void main(){ c=mix(look(A),look(B),M); float on=smoothstep(0.,.04,On*1.04-a.x/10500.); c.a*=on; r=a.y;
      vec3 p=position; p.y+=.62; p.y+=(1.-Calm)*c.a*.16*abs(sin(T*3.1+a.y*6.28));
      vec4 v=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*v; float big=1.+.5*step(.001,a.w)*max(0.,1.-abs(mix(A,B,M)-2.)); p.y+=0.; px=1.5*big*H*projectionMatrix[1][1]*.5/-v.z; gl_PointSize=px; far=smoothstep(16.,66.,-v.z); }`,
    fragmentShader: `varying vec4 c; varying float r; varying float px; varying float far;
    void main(){ vec2 q=gl_PointCoord-vec2(.5,.0); float s=1.3/px; float head=length((q-vec2(0.,.27))*vec2(1.08,1.))-.105;
      vec2 b=abs(q-vec2(0.,.78))-vec2(.1,.25); float body=length(max(b,0.))-.12; float d=min(head,body);
      float up=step(.55,r)*step(.62,c.a); vec2 arm=q-vec2(.2,.45); float h=clamp(dot(arm,vec2(.05,-.3))/.0925,0.,1.); d=min(d,mix(1.,length(arm-vec2(.05,-.3)*h)-.035,up));
      float al=1.-smoothstep(-s,s,d); float ph=up*(1.-smoothstep(.03,.03+s,length(q-vec2(.255,.12)))); float glow=up*exp(-length(q-vec2(.255,.12))*17.)*.75*c.a;
      vec3 base=mix(vec3(.085,.045,.14),vec3(.13,.07,.21),far); float top=step(head,body); vec3 col=mix(base,c.rgb*(top>.5?1.02-.35*(q.y-.17):.82-.42*q.y),c.a); col=mix(col,base,.55*smoothstep(-s*2.2,0.,d)*c.a*(1.-far));
      col=mix(col,vec3(1.),ph); al=max(al,ph); float t=al+glow*(1.-al); if(t<.01) discard; gl_FragColor=vec4((col*al+(c.rgb+.25)*glow*(1.-al))/t,t); }` }));
  crowd.frustumCulled = false; crowd.renderOrder = 3; scene.add(crowd);

  /* ---- building and stage ---- */
  const flat = (c, o = {}) => new THREE.MeshBasicMaterial({ color: col(c), ...o }), box = (w, h, d, m, x, y, z, ry = 0) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.rotation.y = ry; scene.add(b); return b; };
  const floor = new THREE.Mesh(new THREE.CircleGeometry(80, 64), new THREE.ShaderMaterial({ vertexShader: 'varying vec2 q; void main(){ q=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 q; void main(){ float d=length(q-vec2(0.,2.)); gl_FragColor=vec4(mix(vec3(.3,.15,.47),vec3(.075,.035,.13),smoothstep(4.,26.,d)),1.); }' })); floor.rotation.x = -Math.PI / 2; scene.add(floor);
  const ink = flat('#0f0818'), dark = flat('#1a1a1a'), white = flat('#ffffff'), purple = flat('#5b308c'), lit = flat('#8a55c9');
  box(44, 30, .5, flat('#1d0f31'), 0, 12, -12); box(27, 1.1, 9, flat('#24123d'), 0, .55, -2.2); box(27.02, .1, 9.02, white, 0, .96, -2.2); box(27.03, .34, 9.03, purple, 0, .5, -2.2);
  const slash = (x, w, m, z) => { const s = new THREE.Shape(), k = 12.6 * .21 / 2; s.moveTo(-w / 2 - k, -6.3); s.lineTo(w / 2 - k, -6.3); s.lineTo(w / 2 + k, 6.3); s.lineTo(-w / 2 + k, 6.3); const b = new THREE.Mesh(new THREE.ShapeGeometry(s), m); b.position.set(x, 7.9, z); scene.add(b); };
  for (const s of [-1, 1]) { slash(s * 20.6, 1.1, white, -9); slash(s * 22.2, 1.4, purple, -9); slash(s * 23.5, .5, lit, -9); }
  const truss = y => { box(42, .16, .16, dark, 0, y, -4); box(42, .16, .16, dark, 0, y + .9, -4); for (let x = -21; x < 21; x += 1.5) { const b = box(.1, 1.7, .1, dark, x + .75, y + .45, -4); b.rotation.z = (Math.round(x / 1.5) % 2 ? 1 : -1) * 1.03; } }; truss(17.2);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const x = s * (3.1 + i * 1.72), z = -.6 - i * .22, ry = s * .13; if (!i) box(9, .12, 1.1, dark, s * 6.55, 2.02, -1.05, ry); box(1.1, .68, .07, ink, x, 2.55, z - .1, ry); box(.5, .07, .02, flat(s < 0 ? '#16c4c4' : '#ff8a1f'), x, 2.55, z - .05, ry); const hd = new THREE.Mesh(new THREE.SphereGeometry(.24, 20, 14), ink); hd.position.set(x, 3.12, z - 1); scene.add(hd); }

  /* ---- screens ---- */
  await Promise.all(['100px Anton', '600 40px Chakra'].map(f => document.fonts.load(f, 'A₹')));
  const pic = src => new Promise((y, n) => { const i = new Image(); i.onload = () => y(i); i.onerror = n; i.src = src; });
  const [pG, pH, pS, pA, lS, lO] = await Promise.all(['led-gamer', 'led-hyrox', 'led-ssl', 'led-auction', 'l-ssl', 'l-one8'].map(n => pic(`img/${n}.webp?v=1`)));
  const tex = src => { const t = new THREE.Texture(src); t.anisotropy = gl.capabilities.getMaxAnisotropy(); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true; return t; };
  const sheet = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h); return c; };
  const ground = (g, w, h, a, b) => { g.fillStyle = a; g.fillRect(0, 0, w, h); g.fillStyle = b; g.beginPath(); g.moveTo(w * .62 + h * .21, 0); g.lineTo(w, 0); g.lineTo(w, h); g.lineTo(w * .62, h); g.fill(); };
  const ribbon = (...w) => tex(sheet(2208, 300, (g, W, H) => { ground(g, W, H, '#5b308c', '#42206a'); g.fillStyle = '#fff'; g.textBaseline = 'alphabetic'; const f = [['190px Anton', 232, 0], ['600 92px Chakra', 218, 26]], each = W / w.length; w.forEach(([a, b], i) => { g.font = f[0][0]; const wa = g.measureText(a).width; g.font = f[1][0]; const wb = b ? g.measureText(b).width + 34 : 0; const k = Math.min(1, each * .9 / (wa + wb)); g.save(); g.translate(each * (i + .5), 0); g.translate(0, H / 2); g.scale(k, k); g.translate(0, -H / 2); g.font = f[0][0]; g.fillText(a, -(wa + wb) / 2, 232); g.font = f[1][0]; if (b) g.fillText(b, -(wa + wb) / 2 + wa + 34, 218); g.restore(); }); }));
  const deco = tex(sheet(780, 1030, (g, w, h) => { ground(g, w, h, '#42206a', '#5b308c'); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(w * .5 + h * .21, 0); g.lineTo(w * .53 + h * .21, 0); g.lineTo(w * .53, h); g.lineTo(w * .5, h); g.fill(); }));
  const league = sheet(1600, 900, (g, w, h) => { g.drawImage(pS, 0, 0, w, h); const put = (i, x, H) => g.drawImage(i, x - i.width * H / i.height / 2, 300 - H / 2, i.width * H / i.height, H); put(lS, 250, 360); put(lO, 620, 300); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(436, 150, 4, 300); });
  let shown = 9; const cnt = sheet(1600, 900, () => {}), cg = cnt.getContext('2d');
  const count = n => { const w = 1600, h = 900; ground(cg, w, h, '#1a1a1a', '#5b308c'); cg.fillStyle = '#fff'; cg.beginPath(); cg.moveTo(w * .62 + h * .21 - 34, 0); cg.lineTo(w * .62 + h * .21 - 10, 0); cg.lineTo(w * .62 - 10, h); cg.lineTo(w * .62 - 34, h); cg.fill(); cg.textAlign = 'center'; cg.textBaseline = 'alphabetic'; cg.font = '620px Anton'; cg.fillText(n, w * .345, 690); cg.font = '600 62px Chakra'; cg.fillText('registrations', w * .33, 815); cg.font = '150px Anton'; cg.fillText('PUBG', w * .84, 430); cg.font = '600 58px Chakra'; cg.fillText('TITANS IBS', w * .835, 520); };
  count(9); const tC = tex(cnt);
  const mid = [tex(pG), tC, tex(pH), tex(league), tex(pA)], strip = [ribbon(['PLAYED', '2019–21'], ['RAN IT', '2021–22']), ribbon(['10+', 'tournaments'], ['250+', 'players']), ribbon(['10,500', 'athletes'], ['3', 'days']), ribbon(['1,500', 'students'], ['4', 'days']), ribbon(['60', 'bidders'], ['10', 'teams'])], plain = Array(5).fill(deco);
  const screen = (w, h, x, y, z, ry, list) => { box(w + .5, h + .5, .3, ink, x - Math.sin(ry) * .2, y, z - Math.cos(ry) * .2, ry); const u = { a: { value: list[0] }, b: { value: list[0] }, m: { value: 0 }, k: { value: h / w * .21 }, on: U.On }; const s = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec2 q; void main(){ q=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: `uniform sampler2D a,b; uniform float m,k,on; varying vec2 q; void main(){ float e=mix(-.1,1.1+k,m)-(q.x-q.y*k+k); vec3 A=texture2D(a,q).rgb,B=texture2D(b,q).rgb; float w=fwidth(e); vec3 c=mix(A,B,smoothstep(-w,w,e)); float bar=smoothstep(-w,w,e)*smoothstep(.035+w,.035-w,e)*step(.001,m)*step(m,.999); c=mix(c,vec3(1.),bar); gl_FragColor=vec4(c*smoothstep(.0,.25,on),1.); }` })); s.position.set(x, y, z); s.rotation.y = ry; scene.add(s); return { u, list }; };
const screens = [screen(18.4, 10.35, 0, 7.9, -7, 0, mid), screen(18.4, 2.5, 0, 14.75, -6.9, 0, strip), screen(7.84, 10.35, -14, 7.9, -5.5, .42, plain), screen(7.84, 10.35, 14, 7.9, -5.5, -.42, plain)];

  /* ---- beams ---- */
  const beams = [], bg = new THREE.ConeGeometry(2.3, 34, 40, 1, true); bg.translate(0, -17, 0);
  for (let i = 0; i < 12; i++) { const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.FrontSide, uniforms: { c: { value: col(['#b48cf0', '#ffffff', '#16c4c4', '#b48cf0', '#ff8a1f', '#ff3d78'][i % 6]) }, on: U.On }, vertexShader: 'varying float y; varying float f; void main(){ y=uv.y; vec4 v=modelViewMatrix*vec4(position,1.); vec3 n=normalize(normalMatrix*normal); f=abs(dot(n,normalize(-v.xyz))); gl_Position=projectionMatrix*v; }', fragmentShader: 'uniform vec3 c; uniform float on; varying float y; varying float f; void main(){ gl_FragColor=vec4(c,pow(f,2.4)*pow(y,1.7)*.34*smoothstep(.3,.7,on)); }' }); const b = new THREE.Mesh(bg, m); b.position.set(-19 + i * 38 / 11, 17.1, -3.9); b.renderOrder = 4; scene.add(b); beams.push(b); }

  /* ---- confetti for the two wins ---- */
  const bits = 900, cp = new Float32Array(bits * 3), ca = new Float32Array(bits * 4), tint = [[1, .54, .12], [.09, .77, .77], [1, .24, .47], [1, 1, 1], [.66, .46, .92]], ck = new Float32Array(bits * 3), pop = { value: 0 }, PT = { value: 0 };
  for (let i = 0; i < bits; i++) { cp.set([(rnd() - .5) * 40, rnd() * 20, -5 + rnd() * 24], i * 3); ca.set([rnd(), rnd(), rnd(), rnd()], i * 4); ck.set(tint[i % 5], i * 3); }
  const cf = new THREE.BufferGeometry(); cf.setAttribute('position', new THREE.BufferAttribute(cp, 3)); cf.setAttribute('a', new THREE.BufferAttribute(ca, 4)); cf.setAttribute('k', new THREE.BufferAttribute(ck, 3));
  const party = new THREE.Points(cf, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { T, H: U.H, pop, PT }, vertexShader: 'attribute vec4 a; attribute vec3 k; uniform float T,H,pop,PT; varying vec3 c; varying float s; varying float o; void main(){ c=k; vec3 p=position; float f=PT*(2.2+a.x*2.)-a.y*9.; p.y=18.-mod(f,18.)+.3; o=pop*step(0.,f); p.x+=sin(T*1.6+a.z*40.)*.7; s=T*(3.+a.w*5.)+a.x*6.; vec4 v=modelViewMatrix*vec4(p,1.); gl_Position=projectionMatrix*v; gl_PointSize=.42*H*projectionMatrix[1][1]*.5/-v.z; }', fragmentShader: 'varying vec3 c; varying float s; varying float o; void main(){ vec2 q=gl_PointCoord-.5; float a=s*.6; q=mat2(cos(a),-sin(a),sin(a),cos(a))*q; float w=.1+.28*abs(cos(s)); if(o<.02||abs(q.x)>w||abs(q.y)>.24) discard; gl_FragColor=vec4(c*(.72+.28*cos(s)),o); }' })); party.frustumCulled = false; party.renderOrder = 5; scene.add(party);

  /* ---- camera ---- */
  // position, then the point it looks at
  const wide = [[0, 11, 29.5, 0, 6.6, -6], [-4.5, 9.5, 25.5, -.9, 6.4, -5], [24, 20, 36, 1.5, 4.3, 1], [7, 12, 28.5, 0, 6.2, -5], [4.5, 9.5, 25.5, -.5, 6.4, -5]];
  const tall = [[0, 12, 34, 0, 7, -6], [-4, 9.5, 29, 0, 6, -5], [22, 24, 48, 1, 4, 0], [5, 13, 35, 0, 6.6, -5], [3, 9.5, 29, 0, 6, -5]];
  let W = 0, H = 0, phone = false; const mouse = [0, 0], aim = [0, 0];
  function size() { const w = stage.clientWidth, h = stage.clientHeight; if (w === W && h === H) return; W = w; H = h; phone = w <= 860; gl.setPixelRatio(Math.min(2, devicePixelRatio || 1)); gl.setSize(w, h, false); U.H.value = h * gl.getPixelRatio(); cam.aspect = w / h; cam.fov = phone ? clamp(2 * Math.atan(.43 / cam.aspect) * 180 / Math.PI, 40, 84) : clamp(2 * Math.atan(.74 / cam.aspect) * 180 / Math.PI, 42, 62); if (phone) cam.setViewOffset(w, h, 0, h * .245, w, h); else cam.setViewOffset(w, h, -w * .235, 0, w, h); cam.updateProjectionMatrix(); }
  addEventListener('resize', size); size();
  if (matchMedia('(hover:hover)').matches) stage.parentElement.addEventListener('pointermove', e => { aim[0] = e.clientX / innerWidth - .5; aim[1] = e.clientY / innerHeight - .5; });
  function where() { for (let i = 0; i < steps.length; i++) { const r = steps[i].getBoundingClientRect(); if (r.bottom > 0 || i === steps.length - 1) { const hold = r.height - innerHeight; return i === steps.length - 1 ? i : i + ease(clamp((-r.top - hold * .55) / (r.height - hold * .55))); } } return 0; }
  const cover = document.querySelector('.open'), waiting = () => cover && !window.openAt && getComputedStyle(cover).display !== 'none' && getComputedStyle(cover).visibility !== 'hidden'; // the lights come on when the logo opens
  const v = [...wide[0]], eye = [0, 0, 0]; let spin = 0, partyAt = -1, flash = 0, pos = where(), seen = false, last = 0, since = -1, chapter = -1, began = 0, first = true;
  new IntersectionObserver(e => { const s = e[0].isIntersecting; if (s && !seen) { seen = true; last = 0; requestAnimationFrame(frame); } seen = s; }).observe(stage);
  function frame(ms) {
    if (!seen) return; const t = ms / 1000, dt = last ? Math.min(.05, t - last) : .016; last = t; size(); const still = calm.matches; if (!began || waiting()) { began = t; if (!first) return requestAnimationFrame(frame); } T.value = still ? 2 : t - began;
    const to = where(); pos = still || first ? to : mix(pos, to, 1 - Math.exp(-dt * 7)); if (Math.abs(pos - to) < .0005) pos = to;
    U.On.value = still ? 1 : ease(clamp((t - began) / 2.1));
    const i = Math.min(3, Math.floor(pos)), f = clamp(pos - i), set = phone ? tall : wide; U.A.value = i; U.B.value = i + 1; U.M.value = ease(clamp(f * 1.6 - .3));
    for (let k = 0; k < 6; k++) v[k] = mix(set[i][k], set[i + 1][k], f);
    for (const s of screens) { s.u.a.value = s.list[i]; s.u.b.value = s.list[i + 1]; s.u.m.value = ease(clamp(f * 2 - .5)); }
    const ch = Math.round(pos); if (ch !== chapter) { chapter = ch; since = t; }
    const age = still ? 9 : t - since, n = ch === 1 ? Math.round(mix(9, 40, ease(clamp((age - .7) / 2)))) : ch < 1 ? 9 : 40; U.Count.value = n; if (n !== shown) { shown = n; count(n); tC.needsUpdate = true; }
    U.Fix.value = ch === 2 ? clamp((age - 1.3) / 2.2) * 1.01 : ch < 2 ? 0 : 1.01;
    mouse[0] = mix(mouse[0], aim[0], .06); mouse[1] = mix(mouse[1], aim[1], .06); const intro = still ? 0 : 1 - ease(clamp((t - began) / 2.6));
    eye[0] = v[0] + mouse[0] * 2.4; const dive = still ? 0 : Math.sin(Math.PI * f); eye[1] = v[1] - mouse[1] * 1.2 + intro * 9 - dive * 3.2; eye[2] = v[2] + intro * 15 - dive * 5; cam.position.set(...eye); cam.lookAt(v[3], v[4], v[5]);
    const win = ch >= 3 && !still; if (!win) partyAt = -1; else if (partyAt < 0) partyAt = t; PT.value = win ? t - partyAt : PT.value + dt; pop.value = mix(pop.value, win ? 1 : 0, win ? .2 : .08); party.visible = pop.value > .03;
    flash = still ? 0 : Math.sin(Math.PI * f); // the camera dives and the lights swing while it travels
    spin += dt * (.5 + flash * 1.6); beams.forEach((b, k) => { const w = (still ? 1 : spin) + k * 1.1; b.rotation.set(-.62 + .3 * Math.sin(w), 0, .55 * Math.sin(w * .77 + k) - (k - 5.5) * .05); if (k % 4 === 1) { b.rotation.z = mix(b.rotation.z, mouse[0] * 1.5 - (k - 5.5) * -.09, .75); b.rotation.x = -.45 - mouse[1] * .9; } });
    gl.render(scene, cam); if (first) { first = false; stage.classList.add('live'); window.arena = { ready: true }; }
    requestAnimationFrame(frame);
  }
}
