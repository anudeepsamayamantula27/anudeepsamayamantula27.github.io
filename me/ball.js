/* General site (15 Dec): how I work, in four layers. Adapted from the SRH thesis ball: an Orange Army ball comes apart layer by layer as you scroll.
   Each layer is one part of the case: leather = the problem, seam = the test,
   yarn = what fans said, core = the plan. Labels jump to that part of the slides. */
/* 11 Dec: three.js is loaded and the scene built only once the hero intro has finished (or when the
   ball is about two screens away), so the opening animation no longer competes with ~300 ms of setup */

const sec = document.getElementById('tball');
const cv = document.getElementById('tbc');
if (sec && cv) {
  window.__tballBoot = 1;
  let booted = false;
  let lastScroll = 0; addEventListener('scroll', () => { lastScroll = performance.now(); }, { passive: true });
  /* 13 Dec: each step also waits for a pause in scrolling (a fast scroller saw 0.13 s freezes mid-scroll),
     unless the ball is nearly on screen, when it goes ahead so the ball is ready in time */
  const close = () => { const q = sec.getBoundingClientRect(); return q.top < innerHeight * 1.4 && q.bottom > -innerHeight; };
  window.__tbSteps = []; let stepT = 0;
  const idle = () => { if (stepT) window.__tbSteps.push(Math.round(performance.now() - stepT)); return idle0().then(() => { stepT = performance.now(); }); };
  const idle0 = () => new Promise(r => { const tick = () => { if (close() || performance.now() - lastScroll > 150) { if ('requestIdleCallback' in window) requestIdleCallback(() => r(), { timeout: 80 }); else setTimeout(r, 16); } else setTimeout(tick, 50); }; tick(); });
  const boot = async () => {
  if (booted) return; booted = true;
  await idle();
  let THREE, RoomEnvironment;
  try { THREE = await import('three'); ({ RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js')); }
  catch (e) { sec.classList.add('tb-flat'); return; }
  /* setup is split into short steps with idle gaps between them, so no single step freezes the page (11 Dec) */
  await idle();
  const stage = cv.parentElement;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MOB = innerWidth < 761;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const sm = k => k * k * (3 - 2 * k);
  const seg = (p, a, b) => sm(clamp((p - a) / (b - a), 0, 1));

  const LAYERS = [
    { n: '01', b: 'Find the data', s: '55+ market reports at TBRC; 353 IPL fans surveyed in a week', go: 'strategy' },
    { n: '02', b: 'Find the number', s: 'the one figure that changes the decision: a $12K product, a 75% merch gap', go: 'strategy' },
    { n: '03', b: 'Build the plan', s: 'costed launches and pilots: one8 Top 8 of 60, NIVIA Top 3 of 15', go: 'strategy' },
    { n: '04', b: 'Ship and measure', s: '₹5L+ in 6 weeks from a store; the MU zone at HYROX Delhi', go: 'business' }
  ];

  let R;
  await idle();
  try { R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); }
  catch (e) { sec.classList.add('tb-flat'); }
  if (R) {
    R.setPixelRatio(Math.min(devicePixelRatio, MOB ? 1.6 : 2));
    R.outputColorSpace = THREE.SRGBColorSpace; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
    R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
    const S = new THREE.Scene();
    await idle();
    S.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), .03).texture;
    const cam = new THREE.PerspectiveCamera(30, 1, .1, 60); cam.position.set(0, .7, 9); cam.lookAt(0, -.1, 0);
    const key = new THREE.DirectionalLight(0xeaeff5, 2.3); key.position.set(3, 6, 5); key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
    const sc = key.shadow.camera; sc.left = sc.bottom = -5; sc.right = sc.top = 5; S.add(key);
    const rim = new THREE.DirectionalLight(0x42c1f3, 3.2); rim.position.set(-5, 2.5, -4); S.add(rim);
    const rim2 = new THREE.DirectionalLight(0x0ff0c3, 1.2); rim2.position.set(5, -1, -3); S.add(rim2);
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), new THREE.ShadowMaterial({ opacity: .35 }));
    fl.rotation.x = -Math.PI / 2; fl.position.y = -1.35; fl.receiveShadow = true; S.add(fl);

    await idle();
    const tex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
    /* orange leather with grain, the SRH crest in a white outline and a small gold "Orange Army" stamp.
       The texture wraps each half of the ball, so it is drawn twice as wide as tall to look round on the leather. */
    const lc = document.createElement('canvas'); lc.width = 1024; lc.height = 512;
    const drawLeather = crest => {
      const g = lc.getContext('2d'), w = lc.width, h = lc.height;
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#46c2f3'); gr.addColorStop(1, '#21aee5'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '90,20,0' : '255,200,150'},${Math.random() * .08})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
      if (crest) { const ch = 176, cw = ch * crest.width / crest.height * 2; g.globalAlpha = .96; g.drawImage(crest, w * .5 - cw / 2, h * .5 - ch / 2 - 22, cw, ch); g.globalAlpha = 1; }
      g.save(); g.translate(w * .5, h * .5 + 96); g.scale(2, 1); g.fillStyle = 'rgba(90,244,214,.95)'; g.textAlign = 'center';
      g.font = '700 15px Anton, Impact, sans-serif'; g.fillText('ANUDEEP GUPTA · ANALYST', 0, 0); g.restore();
    };
    drawLeather(null);
    const leatherT = new THREE.CanvasTexture(lc); leatherT.colorSpace = THREE.SRGBColorSpace; leatherT.anisotropy = 8;
    const crestImg = document.createElement('canvas'); crestImg.width = 240; crestImg.height = 240; { const q = crestImg.getContext('2d'); q.strokeStyle = 'rgba(255,255,255,.95)'; q.lineWidth = 9; q.beginPath(); q.arc(120, 120, 104, 0, Math.PI * 2); q.stroke(); q.fillStyle = 'rgba(255,255,255,.96)'; q.font = '400 120px Anton, Impact, sans-serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('AG', 120, 128); } const drawCrest = () => { drawLeather(crestImg); leatherT.needsUpdate = true; }; if (document.fonts && document.fonts.ready) document.fonts.ready.then(drawCrest); else drawCrest();
    const yarnT = tex(512, 512, (g, w, h) => { g.fillStyle = '#d9e2ec'; g.fillRect(0, 0, w, h); for (let i = 0; i < 420; i++) { g.strokeStyle = `rgba(${150 + Math.random() * 60 | 0},${120 + Math.random() * 50 | 0},${90 + Math.random() * 40 | 0},.6)`; g.lineWidth = 1 + Math.random() * 2; g.beginPath(); const y = Math.random() * h, a = (Math.random() - .5) * .8; g.moveTo(0, y); g.bezierCurveTo(w * .3, y + a * 60, w * .7, y - a * 60, w, y + a * 30); g.stroke(); } });
    const corkT = tex(256, 256, (g, w, h) => { g.fillStyle = '#3080a0'; g.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${Math.random() < .5 ? '60,30,10' : '200,140,90'},${Math.random() * .5})`; g.beginPath(); g.arc(Math.random() * w, Math.random() * h, Math.random() * 2.4, 0, Math.PI * 2); g.fill(); } });

    const leatherM = new THREE.MeshPhysicalMaterial({ map: leatherT, roughness: .34, clearcoat: .9, clearcoatRoughness: .25, side: THREE.FrontSide });
    /* plain leather inside, so an opened half never shows the crest backwards */
    const innerM = new THREE.MeshStandardMaterial({ color: 0x1d9ed1, roughness: .8, side: THREE.BackSide });
    await idle();
    const ball = new THREE.Group(); S.add(ball);
    const r = 1;
    const shell = (a) => { const geo = new THREE.SphereGeometry(r, 64, 32, a, Math.PI), g = new THREE.Group(); g.add(new THREE.Mesh(geo, leatherM), new THREE.Mesh(geo, innerM)); return g; };
    const halfL = shell(0), halfR = shell(Math.PI);
    const seam = new THREE.Group(), stitchM = new THREE.MeshStandardMaterial({ color: 0xe5ecf3, roughness: .55 });
    seam.add(new THREE.Mesh(new THREE.TorusGeometry(r * 1.003, .024, 10, 120), new THREE.MeshStandardMaterial({ color: 0x040b1c, roughness: .5 })));
    for (const off of [-.055, .055]) for (let i = 0; i < 72; i++) { const a = i / 72 * Math.PI * 2, st = new THREE.Mesh(new THREE.BoxGeometry(.015, .046, .013), stitchM); st.position.set(Math.cos(a) * r * 1.012, Math.sin(a) * r * 1.012, off); st.rotation.z = a + (off > 0 ? .5 : -.5); seam.add(st); }
    /* the seam sits where the two halves join, so it never runs across the crest */
    seam.rotation.y = 0;
    const yarn = new THREE.Mesh(new THREE.SphereGeometry(r * .8, 64, 32), new THREE.MeshStandardMaterial({ map: yarnT, roughness: .9 }));
    const core = new THREE.Mesh(new THREE.SphereGeometry(r * .42, 48, 24), new THREE.MeshStandardMaterial({ map: corkT, roughness: .85, emissive: 0x2dbaf2, emissiveIntensity: 0 }));
    [halfL, halfR, seam, yarn, core].forEach(m => { m.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); ball.add(m); });

    await idle();
    /* labels: anchored to the parts on laptops, a list under the ball on phones */
    const box = document.getElementById('tbl');
    const LB = LAYERS.map(l => {
      const a = document.createElement('a'); a.className = 'tbl'; a.href = '#room';
      a.innerHTML = `<i></i><small>${l.n}</small><b>${l.b}</b><span>${l.s}</span>`;
      a.addEventListener('click', e => { e.preventDefault(); const room = document.getElementById('room'); room.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' }); const btn = document.querySelector(`#room-cats [data-cat="${l.go}"]`); if (btn) setTimeout(() => btn.click(), RM ? 0 : 500); });
      box.appendChild(a); return a;
    });

    let W = 1, H = 1, narrow = false, nS = .7, nY = -.2;
    /* the free area to the right of the headline, in world units on the z = 0 plane */
    const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), hit = new THREE.Vector3();
    const toWorld = (sx, sy) => { ray.setFromCamera(new THREE.Vector2(sx / W * 2 - 1, -(sy / H) * 2 + 1), cam); ray.ray.intersectPlane(plane, hit); return hit.clone(); };
    let fitS = .9, fitX = 0, fitY = -.4;
    const fit = () => {
      if (narrow) return; cam.updateMatrixWorld();
      const hd = sec.querySelector('.tb-head').getBoundingClientRect(), sr = stage.getBoundingClientRect();
      /* two places it can go: beside the headline (wide screens) or under it (narrower laptops); use whichever fits a bigger ball */
      const boxes = [[hd.right - sr.left + 30, Math.max(90, hd.top - sr.top), W - 70, H - 190], [hd.left - sr.left, hd.bottom - sr.top + 14, W - 70, H - 175]];
      let best = null;
      boxes.forEach(([x0, y0, x1, y1]) => {
        const a = toWorld(x0, y0), b = toWorld(x1, y1), wU = b.x - a.x, hU = a.y - b.y;   /* the open ball spans about 11 x 2.4 units at scale 1 */
        const sc = Math.min(.85, wU / 11, hU / 2.4);
        if (!best || sc > best.s) best = { s: sc, x: (a.x + b.x) / 2 + .15 * sc, y: (a.y + b.y) / 2 };
      });
      fitS = Math.max(.42, best.s); fitX = best.x; fitY = best.y;
    };
    const size = () => { W = stage.clientWidth; H = stage.clientHeight; narrow = W < 861; R.setSize(W, H, false); cam.aspect = W / H; cam.fov = narrow ? 40 : 30; const asp = W / H; nS = asp < .75 ? .56 : .72; nY = asp < .75 ? -.05 : -.35; cam.updateProjectionMatrix(); sec.classList.toggle('tb-narrow', narrow); fit(); };
    addEventListener('resize', size); size(); if (document.fonts) document.fonts.ready.then(size); addEventListener('load', size);

    const prog = () => { const b = sec.getBoundingClientRect(); return clamp(-b.top / Math.max(1, b.height - innerHeight), 0, 1); };
    let on = false, raf = 0, pS = RM ? 1 : 0;
    const tmp = new THREE.Vector3();
    function frame(t) {
      raf = 0;
      const pT = RM ? 1 : prog(); pS += (pT - pS) * .08;
      const p = pS;
      /* one layer at a time: leather opens, then the seam lifts, then the yarn slides, then the core glows */
      const eL = seg(p, .04, .2), eS = seg(p, .17, .34), eY = seg(p, .31, .48), eC = seg(p, .45, .62); /* 13 Dec: all open before the slides rise over the ball */
      const spread = narrow ? 1.0 : 2.1, idle = RM ? 0 : t / 5200;
      ball.rotation.y = idle * (1 - eL) + eL * .35; ball.rotation.x = .25 * (1 - eL);
      ball.position.set(narrow ? 0 : fitX, (narrow ? nY : fitY) + (RM ? 0 : Math.sin(t / 1400) * .05), 0); ball.scale.setScalar(narrow ? nS : fitS);
      if (narrow) {
        halfL.position.set(-1.75 * eL, 0, 0); halfR.position.set(1.75 * eL, 0, 0);
        halfL.rotation.y = eL * .9; halfR.rotation.y = -eL * .9;
        seam.position.set(0, .2 * eS, -1.2 * eS); seam.rotation.x = eS * .5;
        yarn.position.set(-.62 * eY, -.05 * eY, .3 * eY); core.position.set(.7 * eC, -.12 * eC, .7 * eC);
      } else {
        halfL.position.set(-spread * 2.05 * eL, 0, 0); halfR.position.set(spread * 2.05 * eL, 0, 0);
        halfL.rotation.y = eL * .9; halfR.rotation.y = -eL * .9;
        seam.position.set(-spread * .98 * eS, -eS * .18, -eS * .3); seam.rotation.x = eS * .5;
        /* yarn comes forward in the middle, the core rolls out to the right, so the labels read 01 to 04 left to right */
        yarn.position.set(spread * .1 * eY, -eY * .05, eY * .3); core.position.set(spread * 1.12 * eC, -eC * .3, 0);
      }
      core.material.emissiveIntensity = eC * .55;
      core.scale.setScalar(1 + eC * .12);
      R.render(S, cam);
      const ks = [eL, eS, eY, eC];
      if (!narrow) {
        /* each label sits under its piece; if two would touch, push the later one right (and pull the row back in from the edge) */
        const xs = [], ys = [];
        [[halfL, .64], [seam, .78], [yarn, .82], [core, .5]].forEach(([m, dy], i) => {
          m.getWorldPosition(tmp); tmp.y -= dy * fitS / .92; tmp.project(cam);
          xs[i] = (tmp.x * .5 + .5) * W - 6; ys[i] = (-tmp.y * .5 + .5) * H;
        });
        for (let i = 1; i < 4; i++) xs[i] = Math.max(xs[i], xs[i - 1] + 214);
        const over = xs[3] + 205 - (W - 16); if (over > 0) for (let i = 0; i < 4; i++) xs[i] -= over;
        LB.forEach((b, i) => { b.style.transform = `translate(${xs[i].toFixed(1)}px,${ys[i].toFixed(1)}px)`; });
      }
      LB.forEach((b, i) => b.classList.toggle('on', ks[i] > .8));
      if (on && (Math.abs(pT - pS) > .0005 || !RM)) raf = requestAnimationFrame(frame);
    }
    /* layout check: render at a given progress and report where each part lands on screen */
    window.__tball = (pp, rm) => {
      pS = pp; const was = on; on = false; frame(0); on = was;
      const parts = [['leatherL', halfL, 1], ['leatherR', halfR, 1], ['seam', seam, 1.03], ['yarn', yarn, .8], ['core', core, .42 * core.scale.x]];
      const out = {}; const sr = stage.getBoundingClientRect();
      parts.forEach(([k, m, rad]) => { m.getWorldPosition(tmp); const c = tmp.clone().project(cam); const e = tmp.clone().add(new THREE.Vector3(rad * ball.scale.x, 0, 0)).project(cam);
        const x = (c.x * .5 + .5) * W, y = (-c.y * .5 + .5) * H, rr = Math.abs(e.x - c.x) * .5 * W; out[k] = [Math.round(x - rr), Math.round(y - rr), Math.round(x + rr), Math.round(y + rr)]; });
      const hd = sec.querySelector('.tb-head').getBoundingClientRect(); out.head = [Math.round(hd.left - sr.left), Math.round(hd.top - sr.top), Math.round(hd.right - sr.left), Math.round(hd.bottom - sr.top)];
      out.labels = LB.map(b => { const q = b.getBoundingClientRect(); return [Math.round(q.left - sr.left), Math.round(q.top - sr.top), Math.round(q.right - sr.left), Math.round(q.bottom - sr.top), b.classList.contains('on') ? 1 : 0]; });
      out.W = W; out.H = H; return out;
    };
    /* warm-up (9 Dec): compile the shaders and draw one frame while the page is idle near the top,
       so the first frame of the ball doesn't stutter (~175 ms) in the middle of someone's scroll */
    const warm = async () => { try { if (R.compileAsync) await R.compileAsync(S, cam); else R.compile(S, cam); await idle(); const was = on; on = false; frame(0); on = was; window.__tbSteps.push('warm ' + Math.round(performance.now() - stepT)); } catch (e) {} };
    idle().then(warm);
    new IntersectionObserver(e => { on = e[0].isIntersecting; if (on && !raf) raf = requestAnimationFrame(frame); }, { rootMargin: '150px' }).observe(sec);
    addEventListener('scroll', () => { if (on && !raf) raf = requestAnimationFrame(frame); }, { passive: true });
  }
  };
  /* start when the ball is ~2 screens away, or once the page is idle after the intro, whichever is first */
  const near = new IntersectionObserver(e => { if (e[0].isIntersecting) { near.disconnect(); boot(); } }, { rootMargin: '200% 0px' });
  near.observe(sec);
  const later = () => { if ('requestIdleCallback' in window) requestIdleCallback(boot, { timeout: 1500 }); else boot(); };
  /* 13 Dec: start sooner (phones have no intro; the laptop intro ends ~2.6 s), so the setup is done before most people scroll */
  const afterIntro = () => setTimeout(later, innerWidth < 761 ? 1200 : 2700);
  if (document.readyState === 'complete') afterIntro(); else addEventListener('load', afterIntro, { once: true });
}
