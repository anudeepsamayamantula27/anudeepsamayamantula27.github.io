/* Thesis intro (9 Dec): one delivery, clean bowled. Scroll bowls the ball down the pitch; it hits the
   stumps, the LED bails flash and fly, and the three stumps go over. The four pieces come to rest side by side,
   left to right: leg stump = the problem, middle = the test, off stump = what fans said, bails = the plan.
   Everything is a function of scroll, so scrolling back rebuilds the wicket. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const sec = document.getElementById('tball');
const cv = document.getElementById('tbc');
if (sec && cv) {
  const stage = cv.parentElement;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const sm = k => k * k * (3 - 2 * k);
  const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
  const lerp = (a, b, k) => a + (b - a) * k;

  const LAYERS = [
    { n: '01', b: 'The problem', s: 'Watched 4th, valued 5th: SRH can count too few of its fans', go: 0 },
    { n: '02', b: 'The test', s: '353 IPL fans surveyed in a week, 247 of them SRH', go: 2 },
    { n: '03', b: 'What fans said', s: 'Loyal, but 37% never at Uppal and 75% with no official merch', go: 3 },
    { n: '04', b: 'The plan', s: 'One Orange Army: Nights, a Passport, 4 Nights to test it', go: 6 }
  ];

  let R;
  try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { sec.classList.add('tb-flat'); }
  if (R) {
    R.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 761 ? 1.6 : 2));
    R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
    R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
    const S = new THREE.Scene();
    S.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .03).texture;
    S.fog = new THREE.Fog(0x07070a, 26, 70);
    const cam = new THREE.PerspectiveCamera(32, 1, .1, 120);

    /* floodlit night: a warm key from above, orange rims from behind */
    const key = new THREE.DirectionalLight(0xfff3e0, 2.6); key.position.set(6, 14, 8); key.castShadow = true; key.shadow.mapSize.set(2048, 2048);
    const sc = key.shadow.camera; sc.left = -8; sc.right = 8; sc.top = 10; sc.bottom = -16; sc.far = 60; S.add(key);
    const rim = new THREE.DirectionalLight(0xff7a2a, 2.4); rim.position.set(-6, 5, -10); S.add(rim);
    S.add(new THREE.HemisphereLight(0x3a2a22, 0x050506, .6));

    const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

    /* the pitch: a worn strip with white creases, fading into dark outfield */
    const pitchT = tex(256, 2048, (g, w, h) => {
      g.fillStyle = '#b89a6a'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '90,70,40' : '220,200,160'},${Math.random() * .12})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 3); }
      g.fillStyle = 'rgba(255,255,255,.9)';
      const crease = y => g.fillRect(0, y, w, 6);
      crease(h * .955); crease(h * .905);           /* batting end: popping + bowling crease */
      g.fillRect(w * .1, h * .905, 5, h * .095); g.fillRect(w * .9 - 5, h * .905, 5, h * .095);
    });
    const pitch = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 44), new THREE.MeshStandardMaterial({ map: pitchT, roughness: .95 }));
    pitch.rotation.x = -Math.PI / 2; pitch.position.set(0, 0, -19); pitch.receiveShadow = true; S.add(pitch);
    const grass = new THREE.Mesh(new THREE.PlaneGeometry(80, 90), new THREE.MeshStandardMaterial({ color: 0x0d2a1c, roughness: 1 }));
    grass.rotation.x = -Math.PI / 2; grass.position.set(0, -.01, -20); grass.receiveShadow = true; S.add(grass);

    /* stumps: SRH orange with the crest in a white outline, like branded IPL stumps */
    const stumpT = tex(256, 512, (g, w, h) => { g.fillStyle = '#f0f0ec'; g.fillRect(0, 0, w, h); g.fillStyle = '#f26522'; g.fillRect(0, h * .18, w, h * .62); });
    const crestImg = new Image();
    const stumpCanvas = stumpT.image;
    crestImg.onload = () => { const g = stumpCanvas.getContext('2d'), w = stumpCanvas.width, h = stumpCanvas.height; const cw = w * .9, ch = cw * crestImg.height / crestImg.width * 1.6; g.drawImage(crestImg, w * .05, h * .32, cw, ch); stumpT.needsUpdate = true; };
    crestImg.src = 'media/logos/srh-outline.png';
    const H = 2.1, RAD = .075, GAP = .27;
    const stumpM = new THREE.MeshStandardMaterial({ map: stumpT, roughness: .45 });
    const mkStump = x => {
      const g = new THREE.Group(); g.position.set(x, 0, 0);
      const m = new THREE.Mesh(new THREE.CylinderGeometry(RAD, RAD, H, 24), stumpM); m.position.y = H / 2; m.castShadow = true;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(RAD, .18, 24), stumpM); tip.rotation.x = Math.PI; tip.position.y = -.05; tip.castShadow = true;
      g.add(m, tip); S.add(g); return g;
    };
    const off = mkStump(GAP), mid = mkStump(0), leg = mkStump(-GAP);
    /* LED bails: they flash when the ball hits */
    const bailM = new THREE.MeshStandardMaterial({ color: 0xffb000, emissive: 0xff5a10, emissiveIntensity: 0, roughness: .4 });
    const bails = new THREE.Group(); bails.position.set(0, H + .05, 0); S.add(bails);
    for (const x of [-GAP / 2, GAP / 2]) { const b = new THREE.Mesh(new THREE.CapsuleGeometry(.045, GAP - .02, 6, 12), bailM); b.rotation.z = Math.PI / 2; b.position.x = x; b.castShadow = true; bails.add(b); }
    const flash = new THREE.PointLight(0xff7a20, 0, 6); flash.position.set(0, H + .2, .2); S.add(flash);

    /* the ball: orange leather, dark seam, with a short orange trail */
    const ballR = .2;
    const ballM = new THREE.MeshPhysicalMaterial({ color: 0xf26522, roughness: .35, clearcoat: .9, clearcoatRoughness: .2 });
    const ball = new THREE.Group(); S.add(ball);
    const bm = new THREE.Mesh(new THREE.SphereGeometry(ballR, 40, 24), ballM); bm.castShadow = true; ball.add(bm);
    const seamR = new THREE.Mesh(new THREE.TorusGeometry(ballR * 1.005, .012, 8, 64), new THREE.MeshStandardMaterial({ color: 0xf6efe2, roughness: .5 })); seamR.rotation.y = Math.PI / 2; ball.add(seamR);
    const trail = [];
    for (let i = 0; i < 7; i++) { const t = new THREE.Mesh(new THREE.SphereGeometry(ballR * (1 - i * .1), 20, 12), new THREE.MeshBasicMaterial({ color: 0xff7a2a, transparent: true, opacity: 0, depthWrite: false })); S.add(t); trail.push(t); }

    /* where the ball is at time k (0 = release, 1 = hits the stumps) */
    const REL = new THREE.Vector3(0, 3.4, -38), BNC = new THREE.Vector3(.05, ballR, -7.5), HIT = new THREE.Vector3(0, 1.15, -.05);
    const kB = .72;   /* share of the flight before the bounce */
    const ballAt = (k, out) => {
      if (k < kB) { const u = k / kB; out.set(lerp(REL.x, BNC.x, u), lerp(REL.y, BNC.y, u) + Math.sin(Math.PI * u) * .9 * (1 - u), lerp(REL.z, BNC.z, u)); }
      else { const u = (k - kB) / (1 - kB); out.set(lerp(BNC.x, HIT.x, u), lerp(BNC.y, HIT.y, Math.sqrt(u)), lerp(BNC.z, HIT.z, u)); }
      return out;
    };

    /* labels: anchored to the pieces on laptops, a list under the scene on phones */
    const box = document.getElementById('tbl');
    const LB = LAYERS.map(l => {
      const a = document.createElement('a'); a.className = 'tbl'; a.href = '#fixtures';
      a.innerHTML = `<i></i><small>${l.n}</small><b>${l.b}</b><span>${l.s}</span>`;
      a.addEventListener('click', e => { e.preventDefault(); const btn = document.querySelector(`#tdeck [data-go="${l.go}"]`); document.getElementById('fixtures').scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); if (btn) setTimeout(() => btn.click(), RM ? 0 : 500); });
      box.appendChild(a); return a;
    });

    let W = 1, Hh = 1, narrow = false;
    const camPos = new THREE.Vector3(), camLook = new THREE.Vector3();
    const size = () => {
      W = stage.clientWidth; Hh = stage.clientHeight; narrow = W < 861; R.setSize(W, Hh, false); cam.aspect = W / Hh;
      cam.fov = narrow ? (W / Hh < .75 ? 50 : 38) : 30; cam.updateProjectionMatrix(); sec.classList.toggle('tb-narrow', narrow);
    };
    addEventListener('resize', size); size();

    const prog = () => { const b = sec.getBoundingClientRect(); return clamp(-b.top / Math.max(1, b.height - innerHeight), 0, 1); };
    let on = false, raf = 0, pS = RM ? 1 : 0;
    const v = new THREE.Vector3(), tmp = new THREE.Vector3();
    /* resting places: the pieces land in a row across the screen, lying away from the camera,
       so each one is short on screen and has room for its label underneath */
    const qZ = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -Math.PI / 2), qI = new THREE.Quaternion();
    const qLie = (th, extra) => new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), th + extra).multiply(qZ);
    const restFor = () => {
      const away = camLook.clone().sub(camPos); away.y = 0; away.normalize();
      const right = new THREE.Vector3(-away.z, 0, away.x);
      const C = new THREE.Vector3(camLook.x, 0, camLook.z).addScaledVector(away, narrow ? -1.1 : -1.3);
      const sp = narrow ? [-1.05, -.35, .35, 1.05] : [-2.75, -1.1, .55, 2.2], th = Math.atan2(-away.z, away.x);
      return sp.map((k, i) => ({ pos: C.clone().addScaledVector(right, k), q: i < 3 ? qLie(th, [.25, -.15, .2][i]) : new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), th + Math.PI / 2 + .3) }));
    };
    let REST = null, restKey = '';

    function frame(t) {
      raf = 0;
      const pT = RM ? 1 : prog(); pS += (pT - pS) * .14;
      const p = pS;
      /* 0.04–0.42 the delivery, 0.42 the hit, 0.42–0.72 the wicket goes, 0.72+ labels */
      const kBall = seg(p, .04, .42), kHit = seg(p, .42, .72);
      const kBail = sm(seg(p, .42, .62)), kOff = sm(seg(p, .43, .66)), kMid = sm(seg(p, .42, .64)), kLeg = sm(seg(p, .45, .7));

      /* camera: low and side-on at the batting end, easing in a touch as the wicket falls */
      if (narrow) { camPos.set(5.2, 3.1, 7.6 - kHit * .6); camLook.set(-.15, 1.15, -.3); }
      else { camPos.set(5.4, 2.1, 6.4 - kHit * .5); camLook.set(-1.9, 1.05, -2.2); }
      cam.position.copy(camPos); cam.lookAt(camLook);
      const rk = narrow + ':' + W; if (rk !== restKey) { restKey = rk; const c0 = camPos.clone(); camPos.z += kHit * (narrow ? .6 : .5); REST = restFor(); camPos.copy(c0); }
      const [rLeg, rMid, rOff, rBail] = REST;

      /* the ball */
      if (p < .42) { ballAt(kBall, v); ball.position.copy(v); ball.visible = kBall > 0; bm.rotation.x -= .25; }
      else { const u = sm(kHit); ball.position.set(lerp(HIT.x, -2.4, u), lerp(HIT.y, ballR, Math.min(1, u * 1.6)) + Math.sin(Math.PI * Math.min(1, u * 1.6)) * .35, lerp(HIT.z, 9, u)); ball.visible = u < .85; }
      ball.rotation.y = kBall * 30;
      trail.forEach((tr, i) => { const kk = kBall - (i + 1) * .018; if (p < .42 && kk > 0) { ballAt(kk, tr.position); tr.material.opacity = .35 * (1 - i / trail.length) * Math.min(1, kBall * 4); } else tr.material.opacity = 0; });

      /* the bails: pop up, spin, land behind the stumps; the LEDs flash on the hit */
      const flashK = p >= .42 ? Math.max(0, 1 - (p - .42) / .06) : 0;
      bailM.emissiveIntensity = .15 + flashK * 2.6 + kBail * .5; flash.intensity = flashK * 18;
      bails.position.set(lerp(0, rBail.pos.x, kBail), lerp(H + .05, .05, kBail) + Math.sin(Math.PI * kBail) * 1.9, lerp(0, rBail.pos.z, kBail));
      bails.quaternion.copy(qI).slerp(rBail.q, kBail); if (kBail > 0 && kBail < 1) bails.rotateX(Math.sin(Math.PI * kBail) * 6);

      /* the stumps: knocked back and over, each in its own direction, coming to rest on the grass */
      const fall = (g, k, x0, r, spin) => {
        g.position.set(lerp(x0, r.pos.x, k), lerp(0, RAD, k) + Math.sin(Math.PI * k) * .45, lerp(0, r.pos.z, k));
        g.quaternion.copy(qI).slerp(r.q, k); if (k > 0 && k < 1) g.rotateX(Math.sin(Math.PI * k) * spin);
      };
      fall(leg, kLeg, -GAP, rLeg, 1.2); fall(mid, kMid, 0, rMid, -.8); fall(off, kOff, GAP, rOff, 1.0);

      R.render(S, cam);

      /* labels */
      const ks = [kLeg, kMid, kOff, kBail], ready = p > .7;
      if (!narrow) {
        REST.forEach((r, i) => {
          tmp.copy(r.pos); tmp.y = 0; tmp.project(cam);
          const x = (tmp.x * .5 + .5) * W, y = (-tmp.y * .5 + .5) * Hh;
          LB[i].style.transform = `translate(${(x - 6).toFixed(1)}px,${(y + 14).toFixed(1)}px)`;
        });
      }
      LB.forEach((b, i) => b.classList.toggle('on', ready && ks[i] > .95));
      if (on && (!RM || Math.abs(pT - pS) > .0005)) raf = requestAnimationFrame(frame);
    }

    /* layout check: render at a given progress and report where the pieces and labels land */
    window.__tball = pp => {
      pS = pp; const was = on; on = false; frame(0); on = was; const sr = stage.getBoundingClientRect(), out = { W, H: Hh };
      [['bails', bails], ['off', off], ['mid', mid], ['leg', leg], ['ball', ball]].forEach(([k, g]) => { g.getWorldPosition(tmp); tmp.project(cam); out[k] = [Math.round((tmp.x * .5 + .5) * W), Math.round((-tmp.y * .5 + .5) * Hh)]; });
      const hd = sec.querySelector('.tb-head').getBoundingClientRect(); out.head = [Math.round(hd.left - sr.left), Math.round(hd.top - sr.top), Math.round(hd.right - sr.left), Math.round(hd.bottom - sr.top)];
      out.labels = LB.map(b => { const q = b.getBoundingClientRect(); return [Math.round(q.left - sr.left), Math.round(q.top - sr.top), Math.round(q.right - sr.left), Math.round(q.bottom - sr.top), b.classList.contains('on') ? 1 : 0]; });
      return out;
    };
    new IntersectionObserver(e => { on = e[0].isIntersecting; if (on && !raf) raf = requestAnimationFrame(frame); }, { rootMargin: '150px' }).observe(sec);
    addEventListener('scroll', () => { if (on && !raf) raf = requestAnimationFrame(frame); }, { passive: true });
  }
}
