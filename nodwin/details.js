// Seven website details: section transitions, page transitions, parallax, scroll animations, cursor, media showcase, micro interactions.
// No libraries. With "reduce motion" on, with motion paused (class "still" on <html>) or without this file, every page is complete and still.
// Put this in <head>, so nothing flashes before the script arrives:
//   <script>document.documentElement.classList.add('details');setTimeout(()=>window.details||document.documentElement.classList.remove('details'),3000)</script>
//
//   data-reveal              rises into place once, when reached          data-delay="120"  waits a little longer (ms)
//   data-reveal="words"      a heading arrives word by word               data-reveal="draw"  an SVG drawing sketches itself
//   data-media               a picture, video or canvas opens like a shutter      data-media="grow"  widens as you start to scroll
//   data-scenes              a section that stays put while its pictures (data-shot) wipe over each other as you scroll; buttons inside jump to one
//   data-depth="16"          drifts up to 16 px against the scroll (put it on something inside a frame that clips)
//   data-lift, data-under    the page, and the closing section it uncovers        data-sheet  a section that slides over the one before
//   data-tilt="4"            turns towards the pointer, up to 4 degrees           data-magnet  is pulled a few pixels towards it
//   data-knock               large letters that can be knocked about by the pointer and spring back (not for joined scripts such as Arabic)
//   data-cursor="open"       the word shown beside the pointer; <template id="cursor-skin"> holds a drawing that follows it (nose to the right)
//   details.go(change, { dir: 'forward' | 'back', shared: [from, () => to], color, word, lang })   makes a page change flow; change() may return a promise
//   details.scan(element)    picks up markup that was added later. In React and other frameworks put data-details="manual" on <html> and call this once mounted
window.details = (() => {
  const root = document.documentElement, reduce = matchMedia('(prefers-reduced-motion:reduce)'), mouse = matchMedia('(hover:hover) and (pointer:fine)');
  const calm = () => reduce.matches || root.classList.contains('still'), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), all = (s, el) => [...(el.matches?.(s) ? [el] : []), ...el.querySelectorAll(s)];
  root.classList.add('details'); // starting states in details.css only apply with this class
  const texts = el => { const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), found = []; while (walk.nextNode()) if (walk.currentNode.data.trim()) found.push(walk.currentNode); return found; };
  const wrap = (name, inside) => { const s = document.createElement('span'); s.className = name; s.append(inside); return s; };

  let keys = false; addEventListener('keydown', () => { keys = true; }, true); addEventListener('pointerdown', () => { keys = false; }, true); // is this visitor using the keyboard?

  /* ---------- arriving once: scroll animations and media ---------- */
  const plain = new WeakMap(); let wave = 0, waveAt = 0;
  function split(el) { // wraps each word so it can rise from behind its own line
    if (plain.has(el)) return; plain.set(el, el.innerHTML); let i = 0;
    for (const n of texts(el)) { const f = document.createDocumentFragment(); for (const part of n.data.split(/(\s+)/)) { if (!part.trim()) { f.append(part); continue; } const s = wrap('d-in', part); s.style.setProperty('--i', Math.min(i++, 14)); f.append(wrap('d-w', s)); } n.replaceWith(f); }
    el.classList.add('split');
  }
  function arrive(el, now = false) {
    if (el.classList.contains('in')) return; const t = performance.now(); if (t - waveAt > 140) wave = 0; waveAt = t;
    el.style.setProperty('--wait', now ? '0ms' : `${Math.min(6, wave++) * 70 + (+el.dataset.delay || 0)}ms`); el.classList.add('in');
    if (el.dataset.reveal === 'words' || el.dataset.reveal === 'draw') setTimeout(() => { if (plain.has(el)) { el.innerHTML = plain.get(el); plain.delete(el); } el.querySelectorAll('[pathLength]').forEach(s => s.removeAttribute('pathLength')); }, 2600); // back to ordinary markup, so it can be selected and searched
  }
  const eye = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { eye.unobserve(e.target); arrive(e.target); } }), { rootMargin: '0px 0px -7% 0px' });

  /* ---------- one clock for everything that springs ---------- */
  const moving = new Set(); let running = false, last = 0;
  const tick = now => { const dt = Math.min(2.4, (now - last) / 16.7); last = now; for (const m of moving) if (!m(dt)) moving.delete(m); if (moving.size) requestAnimationFrame(tick); else running = false; };
  const move = m => { moving.add(m); if (!running) { running = true; last = performance.now(); requestAnimationFrame(tick); } };
  const ease = (a, b, k, dt) => a + (b - a) * (1 - (1 - k) ** dt);

  /* ---------- cursor: tilt and magnet ---------- */
  function lean(el, write) {
    const s = { x: 0, y: 0, tx: 0, ty: 0 }, step = dt => { s.x = ease(s.x, s.tx, .14, dt); s.y = ease(s.y, s.ty, .14, dt); const rest = !s.tx && !s.ty && Math.abs(s.x) + Math.abs(s.y) < .004; el.style.transform = rest ? '' : write(s.x, s.y); return !rest && Math.abs(s.x - s.tx) + Math.abs(s.y - s.ty) > .001; };
    const area = el.closest('a,button') || el;
    area.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || calm()) return; const b = area.getBoundingClientRect(); s.tx = clamp((e.clientX - b.left) / b.width * 2 - 1, -1, 1); s.ty = clamp((e.clientY - b.top) / b.height * 2 - 1, -1, 1); move(step); }, { passive: true });
    area.addEventListener('pointerleave', () => { s.tx = s.ty = 0; move(step); });
  }

  /* ---------- cursor: letters that can be knocked about ---------- */
  function knock(el) {
    // Joined letters (స్కా, स्ते) must stay whole, so a piece that ends in a joining sign keeps the next one.
    const cut = t => (Intl.Segmenter ? [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(t)].map(s => s.segment) : [t]).reduce((out, ch) => { if (/[\u094D\u09CD\u0A4D\u0ACD\u0B4D\u0BCD\u0C4D\u0CCD\u0D4D]$/.test(out.at(-1) || '')) out[out.length - 1] += ch; else out.push(ch); return out; }, []);
    const bits = []; for (const n of texts(el)) { const f = document.createDocumentFragment(); for (const ch of cut(n.data.trim())) { const o = wrap('d-l', ch); f.append(o); bits.push({ o, x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0 }); } n.replaceWith(f); }
    const measure = () => bits.forEach(b => { const q = b.o.getBoundingClientRect(); b.cx = q.left + q.width / 2 - b.x + scrollX; b.cy = q.top + q.height / 2 - b.y + scrollY; b.size = q.height; });
    const step = dt => {
      let most = 0; for (const b of bits) { for (const [p, v] of [['x', 'vx'], ['y', 'vy'], ['r', 'vr']]) { b[v] = (b[v] - b[p] * .07 * dt) * .88 ** dt; b[p] += b[v] * dt; } most = Math.max(most, Math.abs(b.x) + Math.abs(b.y) + Math.abs(b.r) + Math.abs(b.vx) + Math.abs(b.vy)); b.o.style.transform = `translate(${b.x.toFixed(2)}px,${b.y.toFixed(2)}px) rotate(${b.r.toFixed(2)}deg)`; }
      if (most > .08) return true; bits.forEach(b => { b.x = b.y = b.r = b.vx = b.vy = b.vr = 0; b.o.style.transform = ''; }); return false;
    };
    const hit = (x, y, vx, vy) => { for (const b of bits) { const dx = b.cx + b.x - x - scrollX, dy = b.cy + b.y - y - scrollY, reach = b.size * .62, d = Math.hypot(dx, dy); if (d > reach) continue; const k = (1 - d / reach) * .4; b.vx = clamp(b.vx + vx * k, -10, 10); b.vy = clamp(b.vy + vy * k, -10, 10); b.vr = clamp(b.vr + (dx * vy - dy * vx) / reach * k, -4, 4); } move(step); };
    let px = null, py = 0; el.addEventListener('pointerenter', e => { measure(); px = e.clientX; py = e.clientY; }); el.addEventListener('pointerleave', () => { px = null; });
    el.addEventListener('pointermove', e => { if (calm() || px === null) return; hit(e.clientX, e.clientY, e.clientX - px, e.clientY - py); px = e.clientX; py = e.clientY; }, { passive: true });
    el.addEventListener('pointerdown', e => { if (calm()) return; measure(); hit(e.clientX, e.clientY, 0, -34); });
  }

  /* ---------- cursor: something follows it, and it names what a click will do ---------- */
  if (mouse.matches && !reduce.matches) {
    const c = document.createElement('div'); c.className = 'd-cursor'; c.setAttribute('aria-hidden', 'true'); c.innerHTML = '<i></i><b></b>'; const skin = document.getElementById('cursor-skin'); if (skin) c.firstChild.append(skin.content.cloneNode(true)); document.body.append(c);
    const [i, b] = c.children, s = { px: 0, py: 0, x: 0, y: 0, vx: 0, vy: 0, a: 0, lx: 0, ly: 0 }; let first = true, rest = 0, due = 0;
    const step = dt => {
      s.vx = (s.vx + (s.px + 18 - s.x) * .055 * dt) * .8 ** dt; s.vy = (s.vy + (s.py + 20 - s.y) * .055 * dt) * .8 ** dt; s.x += s.vx * dt; s.y += s.vy * dt; const v = Math.hypot(s.vx, s.vy), want = v > .8 ? Math.atan2(s.vy, s.vx) : -2.36; // at rest it points back at the pointer
      let d = (want - s.a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; s.a += d * (1 - .84 ** dt); s.lx = ease(s.lx, s.px, .3, dt); s.ly = ease(s.ly, s.py, .3, dt);
      const side = s.lx > innerWidth - 150 ? -b.offsetWidth - 12 : 16; i.style.transform = `translate(${s.x}px,${s.y}px) rotate(${s.a}rad) scale(${1 + Math.min(.35, v * .018)})`; b.style.transform = `translate(${s.lx + side}px,${s.ly + 14}px)`; return v > .05 || Math.abs(d) > .01 || Math.abs(s.lx - s.px) + Math.abs(s.ly - s.py) > .2;
    };
    const name = t => { const word = t?.closest?.('[data-cursor]')?.dataset.cursor || ''; if (word && b.textContent !== word) b.textContent = word; c.classList.toggle('named', !!word); };
    addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || calm()) { c.classList.remove('on'); return; } s.px = e.clientX; s.py = e.clientY; if (first) { first = false; s.x = s.lx = s.px; s.y = s.ly = s.py; }
      name(e.target); c.classList.add('on'); clearTimeout(rest); rest = setTimeout(() => c.classList.remove('on'), 1300); move(step);
    }, { passive: true });
    addEventListener('scroll', () => { if (!due && !first) due = setTimeout(() => { due = 0; name(document.elementFromPoint(s.px, s.py)); }, 90); }, { passive: true }); // the page moved under a resting pointer
    root.addEventListener('pointerleave', () => c.classList.remove('on')); addEventListener('blur', () => c.classList.remove('on'));
  }

  /* ---------- media showcase: scenes. <section data-scenes><div> any text, <img data-shot> x3, <button> x3 </div></section> ---------- */
  function scenes(track) {
    const stage = track.firstElementChild, shots = [...stage.querySelectorAll('[data-shot]')], picks = [...stage.querySelectorAll('button')], roomy = matchMedia('(min-width:821px) and (min-height:560px)'); let now = 0, top = 0, span = 1, lead = 0, layer = 1, pinned = false, due = false;
    const mark = i => { now = i; picks.forEach((b, j) => b.setAttribute('aria-pressed', j === i)); };
    const paint = () => { due = false; if (!pinned) return; const p = clamp((top - lead - track.getBoundingClientRect().top) / span, 0, 1) * (shots.length - 1); shots.forEach((s, i) => { const q = clamp((p - i + .8) / .6, 0, 1); s.style.clipPath = i ? `inset(0 0 0 ${((1 - q * q * (3 - 2 * q)) * 100).toFixed(2)}%)` : ''; }); mark(Math.round(p)); };
    const fit = () => {
      const h = stage.offsetHeight; if (!h) return; pinned = roomy.matches && !calm() && h < innerHeight - 24; track.classList.toggle('pinned', pinned); top = Math.max(12, (innerHeight - h) / 2); span = innerHeight * .7 * (shots.length - 1);
      const c = getComputedStyle(track), n = k => parseFloat(c[k]) || 0; lead = n('paddingTop') + n('borderTopWidth'); // the track's own padding comes on top of the scroll distance
      stage.style.top = pinned ? `${top}px` : ''; track.style.height = pinned ? `${h + span + (c.boxSizing === 'border-box' ? lead + n('paddingBottom') + n('borderBottomWidth') : 0)}px` : ''; shots.forEach((s, i) => { s.style.zIndex = pinned ? i : i === now ? ++layer : 0; if (!pinned) s.style.clipPath = ''; }); paint();
    };
    picks.forEach((b, i) => b.addEventListener('click', () => {
      if (pinned) { scrollTo({ top: track.getBoundingClientRect().top + lead + scrollY - top + span * i / (shots.length - 1), behavior: 'smooth' }); return; } if (i === now) return; const right = i > now; mark(i); shots[i].style.zIndex = ++layer;
      if (!calm()) shots[i].animate([{ clipPath: right ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }, { clipPath: 'inset(0)' }], { duration: 600, easing: 'cubic-bezier(.77,0,.175,1)' });
    }));
    addEventListener('scroll', () => { if (pinned && !due) { due = true; requestAnimationFrame(paint); } }, { passive: true }); new ResizeObserver(fit).observe(stage); addEventListener('resize', fit); new MutationObserver(fit).observe(root, { attributeFilter: ['class'] });
  }

  /* ---------- section transitions: the closing section under the page ---------- */
  function under(x) {
    const fit = () => { x.style.position = x.offsetHeight > innerHeight - 24 ? 'relative' : ''; }; new ResizeObserver(fit).observe(x); addEventListener('resize', fit); // too tall to wait underneath
    x.addEventListener('focusin', () => { if (keys) scrollTo(0, root.scrollHeight); }); // never leave keyboard focus covered by the page
  }

  /* ---------- parallax for browsers without scroll timelines ---------- */
  const drift = new Set(); let queued = false;
  const float = () => { queued = false; for (const el of drift) { const b = el.parentElement.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) continue; el.style.translate = calm() ? '' : `0 ${((b.top + b.height / 2) / innerHeight - .5) * 2 * (+el.dataset.depth || 16)}px`; } };
  const native = CSS.supports('animation-timeline', 'view()'); if (!native) addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(float); } }, { passive: true });

  function scan(el = document.body) {
    const once = (s, f) => all(s, el).forEach(x => { x.has ??= {}; if (!x.has[s]) { x.has[s] = true; f(x); } });
    once('[data-reveal],[data-media]', x => { if (!reduce.matches) { if (x.dataset.reveal === 'words') split(x); if (x.dataset.reveal === 'draw') x.querySelectorAll('path,circle,ellipse,rect,line,polyline').forEach(s => s.setAttribute('pathLength', 1)); } eye.observe(x); });
    once('[data-depth]', x => { x.style.setProperty('--by', `${+x.dataset.depth || 16}px`); if (!native) drift.add(x); }); once('[data-scenes]', scenes); once('[data-under]', under); once('[data-knock]', knock);
    if (mouse.matches) { once('[data-tilt]', x => { const d = +x.dataset.tilt || 4; lean(x, (a, b) => `perspective(1000px) rotateX(${(-b * d).toFixed(3)}deg) rotateY(${(a * d).toFixed(3)}deg)`); }); once('[data-magnet]', x => lean(x, (a, b) => `translate(${(a * 7).toFixed(2)}px,${(b * 5).toFixed(2)}px)`)); }
  }

  /* ---------- page transitions ---------- */
  let trip = 0;
  async function go(change, { dir = 'forward', shared, color, word, lang } = {}) {
    if (calm() || keys || !document.startViewTransition) return change(); // someone using the keyboard moves fast: no show for them
    const mine = ++trip, from = shared?.[0], sign = document.createElement('div'); let to; root.dataset.go = shared ? 'shared' : dir; if (color) root.style.setProperty('--d-curtain', color); if (from) from.style.viewTransitionName = 'd-shared';
    try {
      const t = document.startViewTransition(async () => {
        if (from) from.style.viewTransitionName = ''; await change(); to = shared?.[1](); if (to) { const f = to.closest('[data-media]'); if (f) arrive(f, true); const r = to.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) to.style.viewTransitionName = 'd-shared'; }
        if (!shared && word) { sign.className = 'd-sign'; sign.setAttribute('aria-hidden', 'true'); sign.textContent = word; if (lang) sign.lang = lang; document.body.append(sign); }
      }); t.ready.catch(() => {}); await t.finished; // a newer change may cut this one short, which is fine
    } catch {} finally { sign.remove(); if (to) to.style.viewTransitionName = ''; if (mine === trip) delete root.dataset.go; }
  }

  if (root.dataset.details !== 'manual') scan(); return { scan, go, calm };
})();
