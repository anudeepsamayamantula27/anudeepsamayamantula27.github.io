/* ==========================================================================
   v3.js: floodlit intro, embers, walk-out kit change, squad cards, milestones,
   fixtures calendar + passport, orange vault, dressing room, auction finale,
   Hey Riser chatbot.
   ========================================================================== */
(function () {
  'use strict';
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MOBILE = matchMedia('(max-width: 760px)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var LINKEDIN = 'https://www.linkedin.com/in/itsanudeepgupta/';
  var BOOK = 'https://calendar.app.google/GHTx8vktZ8kw6CNe8';
  var INSTAGRAM = 'https://www.instagram.com/itsanudeepgupta/';
  var X = 'https://x.com/_anudeep_gupta_';
  var numsHTML = function (nums) { return nums.map(function (n) { return '<div><b>' + esc(n[0]) + '</b><span>' + esc(n[1]) + '</span></div>'; }).join(''); };
  var io = function (els, fn, opts) {
    if (!('IntersectionObserver' in window)) { els.forEach(function (el) { fn(el); }); return; }
    var o = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { fn(e.target); o.unobserve(e.target); } }); }, opts || { threshold: 0.2 });
    els.forEach(function (el) { o.observe(el); });
  };

  /* ===== Uppal after dark: floodlights switch on and the stands fill to 63% as you scroll (6 Dec) ===== */
  (function () {
    var sec = document.getElementById('uppal'); if (!sec) return;
    var fills = sec.querySelectorAll('.fl'), num = document.getElementById('up-n'), TARGET = 63;
    function paint(p) {
      var lights = Math.min(1, p / 0.45), seats = Math.min(1, Math.max(0, (p - 0.3) / 0.7));
      for (var i = 0; i < fills.length; i++) fills[i].classList.toggle('on', lights >= (i + 1) / fills.length - 0.001);
      var e = 1 - Math.pow(1 - seats, 2), pct = Math.round(e * TARGET);
      sec.style.setProperty('--fill', (e * TARGET) + '%');
      sec.style.setProperty('--lit', lights.toFixed(2));
      num.textContent = pct + '%';   /* counts up with the seats filling (9 Dec) */
      sec.classList.toggle('done', seats >= 1);
    }
    if (RM) { paint(1); return; }
    paint(0);
    /* timed, not scroll-tied (7 Dec): starts when the stadium drawing is mostly on screen, so the count is always seen */
    var art = sec.querySelector('.up-art') || sec;
    new IntersectionObserver(function (es, o) {
      if (!es[0].isIntersecting) return; o.disconnect();
      var t0 = performance.now(), D = 2600;
      (function step(t) { var k = Math.min(1, (t - t0) / D); paint(k); if (k < 1) requestAnimationFrame(step); })(t0);
    }, { threshold: 0.6 }).observe(art);
  })();

  /* ===== orange reading bar along the top: fills as you scroll the page (6 Dec) ===== */
  (function () {
    var bar = document.createElement('div'); bar.className = 'read-bar'; bar.setAttribute('aria-hidden', 'true'); document.body.appendChild(bar);
    var raf = 0;
    function paint() { raf = 0; var h = document.documentElement.scrollHeight - innerHeight; bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, scrollY / h) : 0).toFixed(4) + ')'; }
    addEventListener('scroll', function () { if (!raf) raf = requestAnimationFrame(paint); }, { passive: true });
    addEventListener('resize', function () { if (!raf) raf = requestAnimationFrame(paint); }, { passive: true });
    paint();
  })();

  /* ===== turning headline: the letters of "Lights on. Who's in?" tilt toward the cursor (laptops only, 6 Dec) ===== */
  (function () {
    var h = document.querySelector('.up-h'); if (!h || RM || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    (function split(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (w) {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(' ')); return; }
            var word = document.createElement('span'); word.className = 'tw';   // keep each word together so lines only break between words
            w.split('').forEach(function (ch) { var s = document.createElement('span'); s.className = 'tl'; s.textContent = ch; word.appendChild(s); });
            frag.appendChild(word);
          });
          node.replaceChild(frag, n);
        } else if (n.nodeType === 1) split(n);
      });
    })(h);
    h.setAttribute('aria-label', h.textContent.replace(/ /g, ' '));
    var letters = $$('.tl', h), boxes = [], active = false, raf = 0, mx = 0, my = 0;
    function measure() { boxes = letters.map(function (l) { var r = l.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2 + scrollY]; }); }
    function paint() {
      raf = 0;
      for (var i = 0; i < letters.length; i++) {
        var dx = mx - boxes[i][0], dy = my - (boxes[i][1] - scrollY);
        var ry = Math.max(-28, Math.min(28, dx / 14)), rx = Math.max(-22, Math.min(22, -dy / 12));
        letters[i].style.transform = 'rotateX(' + rx.toFixed(1) + 'deg) rotateY(' + ry.toFixed(1) + 'deg)';
      }
    }
    new IntersectionObserver(function (es) { active = es[0].isIntersecting; if (active) measure(); else letters.forEach(function (l) { l.style.transform = ''; }); }).observe(h);
    addEventListener('resize', function () { if (active) measure(); }, { passive: true });
    addEventListener('pointermove', function (e) { if (!active) return; mx = e.clientX; my = e.clientY; if (!raf) raf = requestAnimationFrame(paint); }, { passive: true });
  })();

  /* ===== liquid-fill stat cards: each % card fills to its own level when it comes into view (6 Dec) ===== */
  (function () {
    var cards = $$('.ts-nums li').filter(function (li) { var b = li.querySelector('b'); return b && /^\d{1,3}%$/.test(b.textContent.trim()); });
    cards.forEach(function (li) { li.classList.add('liq'); li.style.setProperty('--p', (parseInt(li.querySelector('b').textContent, 10) / 100).toFixed(2)); });
    var deck = document.getElementById('tdeck'), seen = false;
    // count-ups: plain numbers and percentages on the thesis stat cards
    var nums = $$('.tslide .ts-nums b, .tslide .pilot-nums b').filter(function (b) { return /^[~₹]*\d[\d,]*%?$/.test(b.textContent.trim()); });
    nums.forEach(function (b) { b.dataset.raw = b.textContent.trim(); });
    function countUp(b) {
      if (b.dataset.done) return; b.dataset.done = '1';
      var raw = b.dataset.raw, m = raw.match(/^(\D*?)(\d[\d,]*)(.*)$/); if (!m) return;
      var pre = m[1], num = parseInt(m[2].replace(/,/g, ''), 10), suf = m[3], comma = m[2].indexOf(',') > -1, t0 = null, from = Math.round(num * 0.6);
      (function step(t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / 1300), v = Math.round(from + (num - from) * (1 - Math.pow(1 - p, 3)));
        b.textContent = pre + (comma ? v.toLocaleString('en-IN') : v) + suf; if (p < 1) requestAnimationFrame(step); else b.textContent = raw; })(performance.now());
    }
    if (!deck || !('IntersectionObserver' in window) || RM) { cards.forEach(function (li) { li.classList.add('go'); }); return; }
    // fill and count only the cards on the slide that is showing, once the deck is on screen
    function check() {
      if (!seen) return;
      $$('.tslide.on .ts-nums li.liq:not(.go)').forEach(function (li) { setTimeout(function () { li.classList.add('go'); }, 250); });
      $$('.tslide.on').forEach(function (s) { nums.forEach(function (b) { if (s.contains(b)) setTimeout(function () { countUp(b); }, 200); }); });
    }
    new IntersectionObserver(function (es) { seen = es[0].isIntersecting; check(); }, { threshold: 0.35 }).observe(deck);
    var mo = new MutationObserver(check);
    $$('.tslide').forEach(function (s) { mo.observe(s, { attributes: true, attributeFilter: ['class'] }); });
  })();

  /* ===== analyst theme (15 Dec): faint numbers and sparklines drift behind a few sections ===== */
  (function () {
    if (RM) return;
    var GL = ['+12%', '₹5L+', '$12K', '353', '55+', '4x', '75%', '43.8%', 'Σ', 'n=247', '× 12', '2→4', '98%', '₹50L', 'Top 5', '10,500', '+3.4%', 'ROI'];
    ['tldr', 'proposal', 'fanzone', 'more'].forEach(function (id) {
      var sec = document.getElementById(id); if (!sec) return;
      var f = document.createElement('div'); f.className = 'datafx'; f.setAttribute('aria-hidden', 'true');
      var n = MOBILE ? 7 : 14, h = '';
      for (var i = 0; i < n; i++) {
        var g = GL[(i * 7 + id.length) % GL.length];
        h += '<span style="left:' + (Math.random() * 94).toFixed(1) + '%;top:' + (Math.random() * 90).toFixed(1) + '%;font-size:' + (11 + Math.random() * 14).toFixed(0) + 'px;animation-duration:' + (14 + Math.random() * 16).toFixed(1) + 's;animation-delay:-' + (Math.random() * 20).toFixed(1) + 's">' + g + '</span>';
      }
      h += '<svg class="spark" viewBox="0 0 400 80" preserveAspectRatio="none"><path d="M0 64 L40 58 L80 61 L120 44 L160 49 L200 33 L240 38 L280 22 L320 27 L360 12 L400 16"/></svg>';
      f.innerHTML = h; sec.classList.add('has-dfx'); sec.insertBefore(f, sec.firstChild);
    });
  })();

  /* ============================ smooth scroll ============================ */
  var lenis = null, navJump = false, navTimer = null;
  function markJump() { navJump = true; clearTimeout(navTimer); navTimer = setTimeout(function () { navJump = false; }, 2200); }
  /* native scrolling (5 Dec): Lenis smooth-wheel made trackpad/mouse scrolling feel laggy; set USE_LENIS = true to bring it back */
  var USE_LENIS = false;
  if (USE_LENIS && !RM && window.Lenis && window.gsap) {
    lenis = new Lenis({ lerp: 0.14, smoothWheel: true });
    if (window.ScrollTrigger) lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }
  if (window.gsap && window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
  function openMore() {
    var mb = document.getElementById('more-body'), btn = document.getElementById('more-btn');
    if (!mb || !mb.hidden) return;
    mb.hidden = false; btn.setAttribute('aria-expanded', 'true'); btn.textContent = 'Hide the full story';
    if (window.ScrollTrigger) ScrollTrigger.refresh();
    if (lenis) lenis.resize && lenis.resize();
  }
  function closeMore() {
    var mb = document.getElementById('more-body'), btn = document.getElementById('more-btn');
    mb.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.textContent = 'See the full story';
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  }
  (function () { var btn = document.getElementById('more-btn'); if (btn) btn.addEventListener('click', function () { if (document.getElementById('more-body').hidden) { openMore(); var t = document.getElementById('milestones'); setTimeout(function () { markJump(); if (lenis) lenis.scrollTo(t, { offset: -70 }); else t.scrollIntoView({ behavior: 'smooth' }); }, 80); } else closeMore(); }); })();
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="#"]'); if (!a) return;
    var id = a.getAttribute('href'); if (id.length < 2) return;
    var t = document.querySelector(id); if (!t) return;
    if (id === '#fixtures' && document.getElementById('tdeck')) t = document.getElementById('tdeck');   // land on the deck so its chapter buttons and the whole slide fit one screen
    var mb = document.getElementById('more-body'), opened = false; if (mb && mb.hidden && (mb.contains(t) || id === '#more')) { openMore(); opened = true; }
    e.preventDefault(); closeMenu();
    markJump();
    var off = id === '#top' ? -200 : id === '#fixtures' ? -80 : -70;
    // images above the target can finish loading mid-scroll and push it down, so re-aim until we land
    var go = function (n) {
      if (!lenis) {
        var y = t.getBoundingClientRect().top + scrollY + off;
        window.scrollTo({ top: Math.max(0, y), behavior: RM ? 'auto' : 'smooth' });
        if (n < 3) setTimeout(function () { var miss = t.getBoundingClientRect().top + off; if (Math.abs(miss) > 6) go(n + 1); }, 900);
        return;
      }
      lenis.resize && lenis.resize();
      lenis.scrollTo(t, { offset: off, onComplete: function () { var miss = t.getBoundingClientRect().top + off; if (Math.abs(miss) > 6 && n < 4) go(n + 1); } });
    };
    if (opened) setTimeout(function () { go(0); }, 80); else go(0);
  });

  /* ============================ header ============================ */
  var menuBtn = $('.hd-menu'), nav = $('#hd-nav');
  function closeMenu() { nav.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); }
  menuBtn.addEventListener('click', function () { var o = nav.classList.toggle('open'); menuBtn.setAttribute('aria-expanded', String(o)); });
  if ('IntersectionObserver' in window) {
    var links = $$('.hd-nav a');
    var navIO = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) links.forEach(function (l) { l.classList.toggle('on', l.getAttribute('href') === '#' + e.target.id); }); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ['proposal', 'fixtures', 'vault', 'biz', 'gallery', 'fanzone', 'more'].forEach(function (id) { var s = document.getElementById(id); if (s) navIO.observe(s); });
  }

  /* ============================ effects canvas (bursts) ============================ */
  var fx = document.createElement('canvas'); fx.setAttribute('aria-hidden', 'true');
  fx.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:85';
  document.body.appendChild(fx);
  var fctx = fx.getContext('2d'), sparks = [], fxOn = false, DPR = Math.min(2, devicePixelRatio || 1);
  function sizeFx() { fx.width = innerWidth * DPR; fx.height = innerHeight * DPR; }
  sizeFx(); addEventListener('resize', sizeFx);
  var COLS = ['#2dbaf2', '#42c1f3', '#0ff0c3', '#82f7e0', '#1b54d8'];
  function burst(x, y, n, power) {
    if (RM) return;
    for (var i = 0; i < (n || 40); i++) {
      var a = Math.random() * Math.PI * 2, v = (2 + Math.random() * 7) * (power || 1);
      sparks.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 3, life: 1, r: 2 + Math.random() * 4, c: COLS[i % COLS.length], sq: Math.random() > .5 });
    }
    if (!fxOn) { fxOn = true; requestAnimationFrame(fxLoop); }
  }
  function fxLoop() {
    fctx.setTransform(DPR, 0, 0, DPR, 0, 0); fctx.clearRect(0, 0, innerWidth, innerHeight);
    sparks = sparks.filter(function (p) { return p.life > 0; });
    sparks.forEach(function (p) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.22; p.vx *= 0.985; p.life -= 0.014;
      fctx.globalAlpha = Math.max(0, p.life); fctx.fillStyle = p.c;
      if (p.sq) { fctx.save(); fctx.translate(p.x, p.y); fctx.rotate(p.life * 8); fctx.fillRect(-p.r, -p.r / 2, p.r * 2, p.r); fctx.restore(); }
      else { fctx.beginPath(); fctx.arc(p.x, p.y, p.r, 0, 7); fctx.fill(); }
    });
    if (sparks.length) requestAnimationFrame(fxLoop); else { fxOn = false; fctx.clearRect(0, 0, innerWidth, innerHeight); }
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest('.btn-fire'); if (b) burst(e.clientX, e.clientY, 22, .7);
  });

  /* ============================ hero: intro + embers + parallax ============================ */
  var hero = $('.hero'), me = $('.hero-me'), me2 = $('.hero-alt'), word = $('.hero-word');
  // two poses, swapping while the hero is on screen
  (function () {
    if (!me2) return;
    var phone = function () { return innerWidth <= 760; };
    function sync() {
      if (phone()) { me2.style.top = me.offsetTop + 'px'; me2.style.left = me.offsetLeft + 'px'; me2.style.width = me.offsetWidth + 'px'; me2.style.height = me.offsetHeight + 'px'; }
      else { me2.style.top = me2.style.left = me2.style.width = me2.style.height = ''; }
    }
    sync(); addEventListener('resize', sync); addEventListener('load', sync); me.addEventListener('load', sync);
    if (RM) return;
    var seen = true;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { seen = es[0].isIntersecting; }, { threshold: .25 }).observe(hero);
    // glitch swap: the figure breaks into slices of the old and new pose, with orange/gold fringes
    // and slim orange crackles, then settles on the new pose (all inside the silhouette)
    var cv = $('#hero-glitch'), cx = cv.getContext('2d'), W = 0, H = 0, dpr = 1, plates = [], ghosts = {}, busy = false, rnd = Math.random;
    function place(el) { el.style.left = me.offsetLeft + 'px'; el.style.top = me.offsetTop + 'px'; el.style.width = me.offsetWidth + 'px'; el.style.height = me.offsetHeight + 'px'; }
    function build() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      var w = Math.round(me.offsetWidth * dpr), h = Math.round(me.offsetHeight * dpr);
      if (w === W && h === H && plates.length) return; W = cv.width = w; H = cv.height = h; ghosts = {};
      plates = [me, me2].map(function (im) { var c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(im, 0, 0, W, H); return c; });
    }
    function ghost(k, col) {
      var key = k + col; if (ghosts[key]) return ghosts[key];
      var c = document.createElement('canvas'); c.width = W; c.height = H; var g = c.getContext('2d');
      g.drawImage(plates[k], 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, W, H);
      return (ghosts[key] = c);
    }
    function crackle(y) {   // one slim jagged line of orange lightning across the figure
      cx.beginPath(); var x = 0; cx.moveTo(0, y);
      while (x < W) { x += (6 + rnd() * 18) * dpr; cx.lineTo(x, y + (rnd() - .5) * 14 * dpr); }
      /* glow drawn as a wide soft stroke under a thin bright one: canvas shadowBlur stalled frames on slower laptops (11 Dec) */
      cx.strokeStyle = 'rgba(45,186,242,.35)'; cx.lineWidth = 7 * dpr; cx.stroke();
      cx.strokeStyle = 'rgba(113,208,246,1)'; cx.lineWidth = 1.7 * dpr; cx.stroke();
    }
    function paint(from, to, g, m) {
      cx.clearRect(0, 0, W, H);
      if (g < 0.02) { cx.drawImage(plates[m >= .5 ? to : from], 0, 0); return; }
      var off = Math.round((6 + rnd() * 12) * g * dpr), base = m >= .5 ? to : from;
      cx.globalAlpha = .65 * g; cx.drawImage(ghost(base, '#2dbaf2'), -off, 0); cx.drawImage(ghost(base, '#0ff0c3'), off, Math.round(off * .3)); cx.globalAlpha = 1;
      var y = 0;
      while (y < H) {
        var h = Math.max(2, Math.round((3 + rnd() * (rnd() < .2 ? 60 : 18)) * dpr));
        var src = rnd() < m ? to : from, dx = rnd() < .45 * g ? Math.round((rnd() - .5) * W * .16 * g) : 0;
        cx.drawImage(plates[src], 0, y, W, h, dx, y, W, h); y += h;
      }
      cx.globalCompositeOperation = 'source-atop';
      for (var i = 0; i < 4 * g; i++) { cx.fillStyle = 'rgba(' + (rnd() < .5 ? '242,101,34' : '255,176,0') + ',' + (.4 * g) + ')'; cx.fillRect(0, rnd() * H, W, (1 + rnd() * 3) * dpr); }
      for (var j = 0; j < 2 + 3 * g; j++) if (rnd() < .85) crackle(rnd() * H);
      if (rnd() < g) { cx.fillStyle = 'rgba(10,8,8,' + (.22 * g) + ')'; cx.fillRect(rnd() * W * .6, rnd() * H, W * (.2 + rnd() * .4), (6 + rnd() * 18) * dpr); }
      cx.globalCompositeOperation = 'source-over';
    }
    function strike() {
      if (busy || !me.complete || !me2.complete) return; busy = true; sync(); place(cv); build();
      var from = hero.classList.contains('alt-on') ? 1 : 0, to = 1 - from, T = 640, t0 = 0, last = 0;
      hero.classList.add('glitching');
      function frame(ts) {
        if (!t0) t0 = ts; var k = Math.min(1, (ts - t0) / T);
        if (ts - last > 33 || k === 1) {   // ~30fps reads as a glitch, not a smear
          last = ts;
          var g = Math.sin(Math.PI * k), m = k < .35 ? k * .6 : k > .65 ? 1 - (1 - k) * .6 : .21 + (k - .35) * 1.93;
          paint(from, to, k === 1 ? 0 : g, k === 1 ? 1 : m);
        }
        if (k < 1) requestAnimationFrame(frame);
        else { hero.classList.toggle('alt-on', to === 1); hero.classList.remove('glitching'); cx.clearRect(0, 0, W, H); busy = false; }
      }
      requestAnimationFrame(frame);
    }
    /* build the photo plates and colour ghosts ahead of the first swap, in idle time, instead of inside its first frames (11 Dec) */
    function prep() { if (!me.complete || !me2.complete) return; sync(); place(cv); build(); [0, 1].forEach(function (k) { ghost(k, '#2dbaf2'); ghost(k, '#0ff0c3'); }); }
    setTimeout(function () { if ('requestIdleCallback' in window) requestIdleCallback(prep, { timeout: 800 }); else prep(); }, 2400);
    setTimeout(function () { hero.classList.add('swapping'); }, 3200);
    setInterval(function () { if (!seen || document.hidden || !hero.classList.contains('swapping')) return; strike(); }, 4500);
  })();
  function go() {
    /* wait (max ~0.6 s) for the fonts, so the hero has its final size before the lights are aimed and switched on (11 Dec) */
    var done = false, fire = function () { if (done) return; done = true; if (window.__aimLights) window.__aimLights(); document.body.classList.add('ready'); };
    if (document.fonts && document.fonts.ready && !RM) { document.fonts.ready.then(fire); setTimeout(fire, 600); } else fire();
  }
  if (RM) go();
  else {
    var started = false, start = function () { if (started) return; started = true; setTimeout(go, 150); };
    if (me.complete) start(); else { me.addEventListener('load', start); me.addEventListener('error', start); }
    setTimeout(start, 1500);
  }
  var tk = $('#tk-track');
  var TICK = [['10,500 athletes', 'HYROX Delhi, I ran the MU zone'], ['U19 national', 'badminton, for Telangana'], ['Top 5 of 93', 'goSTOPS challenge'], ['Top 8 of 60', 'one8 Proving Ground challenge'], ['₹5L+ in 6 weeks', 'The Better Store, dropshipping'], ['Top 3 of 50', 'NIVIA jersey challenge'], ['55+ reports', 'The Business Research Company'], ['60 players', 'IPL auction draft I ran'], ['10+ tournaments', 'TITANS IBS esports'], ['Voltix', '₹10L raised from an angel investor, as ex-co-founder'], ['3 teams', 'one Orange Army']];
  var tkHTML = TICK.map(function (t) { return '<span>' + esc(t[0]) + ' <small>' + esc(t[1]) + '</small></span>'; }).join('');
  tk.innerHTML = '<div class="tk-g">' + tkHTML + '</div><div class="tk-g" aria-hidden="true">' + tkHTML + '</div>';

  var cv = $('#embers'), ctx = cv.getContext('2d'), embers = [], heroVisible = true;
  function sizeEm() { cv.width = Math.round(hero.clientWidth * DPR); cv.height = Math.round(hero.clientHeight * DPR); }
  function mkEmber(init) {
    var w = hero.clientWidth, h = hero.clientHeight;
    var GL = ['+12%', '₹5L', '$12K', '353', '55+', '↑ 4x', '75%', '27.5→43.8', 'Σ', '%', '₹6L', 'Top 8', '+3.4%', 'n=247', '× 12', 'ROI', '1:4', '98%'];
    return { x: w * (0.05 + Math.random() * 0.95), y: init ? Math.random() * h : h + 10, vy: 0.25 + Math.random() * 0.8, vx: (Math.random() - .5) * .3, r: .8 + Math.random() * 2.4, a: .3 + Math.random() * .7, ph: Math.random() * 6, g: Math.random() < .55 ? GL[Math.floor(Math.random() * GL.length)] : '' };
  }
  if (!RM) {
    /* re-size whenever the hero itself changes height (fonts, intro reveal), not just on window resize: a stale canvas was stretched ~12% and the embers looked soft (9 Dec) */
    sizeEm(); addEventListener('resize', sizeEm);
    if ('ResizeObserver' in window) new ResizeObserver(function () { if (cv.width !== Math.round(hero.clientWidth * DPR) || cv.height !== Math.round(hero.clientHeight * DPR)) sizeEm(); }).observe(hero);
    for (var i = 0; i < (MOBILE ? 40 : 80); i++) embers.push(mkEmber(true));
    var emRun = false, sprite = function (c) { var o = document.createElement('canvas'); o.width = o.height = 96; var g = o.getContext('2d'), rg = g.createRadialGradient(48, 48, 0, 48, 48, 48); rg.addColorStop(0, 'rgba(50,188,242,.55)'); rg.addColorStop(.35, 'rgba(50,188,242,.22)'); rg.addColorStop(1, 'rgba(50,188,242,0)'); g.fillStyle = rg; g.fillRect(0, 0, 96, 96); g.fillStyle = c; g.shadowColor = '#32bcf2'; g.shadowBlur = 10; g.beginPath(); g.arc(48, 48, 12, 0, 7); g.fill(); return o; }, SPR = { gold: sprite('#0ff0c3'), org: sprite('#42c1f3') };
    var emStart = function () { if (!emRun && heroVisible) { emRun = true; requestAnimationFrame(emLoop); } };
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { heroVisible = es[0].isIntersecting; emStart(); }).observe(hero);
    var emLoop = function (t) {
      if (!heroVisible || document.hidden) { emRun = false; return; }
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, hero.clientWidth, hero.clientHeight);
      embers.forEach(function (e, i) {
        e.y -= e.vy; e.x += e.vx + Math.sin(t / 900 + e.ph) * .35;
        if (e.y < -10) embers[i] = mkEmber(false);
        var fl = .6 + .4 * Math.sin(t / 180 + e.ph);
        if (e.g) { ctx.globalAlpha = e.a * (.35 + .25 * fl); ctx.fillStyle = e.r > 2.2 ? '#0ff0c3' : '#2dbaf2'; ctx.font = (10 + e.r * 4).toFixed(0) + 'px "Space Mono", ui-monospace, monospace'; ctx.fillText(e.g, e.x, e.y); return; }
        ctx.globalAlpha = e.a * fl; var d = e.r * 8;
        ctx.drawImage(e.r > 2.2 ? SPR.gold : SPR.org, e.x - d / 2, e.y - d / 2, d, d);
      });
      requestAnimationFrame(emLoop);
    };
    emStart(); document.addEventListener('visibilitychange', emStart);
    if (!MOBILE) hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect(), dx = (e.clientX - r.left) / r.width - .5, dy = (e.clientY - r.top) / r.height - .5;
      me.style.translate = me2.style.translate = $('#hero-glitch').style.translate = (dx * -18) + 'px ' + (dy * -8) + 'px';
      word.style.translate = (dx * 30) + 'px ' + (dy * 14) + 'px';
    });
  }

  /* hero spotlights aim at the photo on wide screens */
  (function () {
    var beams = $$('.lights .beam'), heroEl = document.querySelector('.hero'), img = document.querySelector('.hero-me:not(.hero-alt)');
    if (!beams.length || !heroEl || !img) return;
    var aim = function () {
      if (innerWidth <= 760) { beams.forEach(function (b) { b.style.transform = ''; }); return; }
      /* layout positions, not on-screen ones: the photo's rise-in and mouse parallax used to skew the aim,
         so the lights snapped onto the photo after it appeared (11 Dec) */
      var iw = img.offsetWidth, ih = img.offsetHeight;
      if (!iw) return;
      var tx = img.offsetLeft + iw / 2, ty = img.offsetTop + ih * 0.36;
      beams.forEach(function (b) {
        var x0 = b.offsetLeft + b.offsetWidth / 2, y0 = b.offsetTop;
        var th = Math.atan2(-(tx - x0), ty - y0) * 180 / Math.PI;
        b.style.transform = 'rotate(' + th.toFixed(1) + 'deg)';
      });
    };
    aim(); window.__aimLights = aim; if (!img.complete) img.addEventListener('load', aim);
    addEventListener('load', aim); var rz; addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(aim, 120); });
    if ('ResizeObserver' in window) new ResizeObserver(function () { clearTimeout(rz); rz = setTimeout(aim, 60); }).observe(heroEl);
  })();

  /* ============================ reveal ============================ */
  io($$('[data-reveal]'), function (el) { el.classList.add('in'); }, { threshold: 0.15 });
  // proposal cards: go live for pointer tilt once the flip-in has finished
  $$('.fit3').forEach(function (c, i) {
    io([c], function () { setTimeout(function () { c.classList.add('tilt'); }, 1300 + i * 140); }, { threshold: 0.15 });
    if (!matchMedia('(hover:hover) and (pointer:fine)').matches || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var raf = 0, ev = null;
    c.addEventListener('pointermove', function (e) {
      ev = e; if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0; if (!c.classList.contains('tilt')) return;
        var r = c.getBoundingClientRect(), x = (ev.clientX - r.left) / r.width, y = (ev.clientY - r.top) / r.height;
        c.style.setProperty('--ry', ((x - .5) * 16).toFixed(2) + 'deg');
        c.style.setProperty('--rx', ((.5 - y) * 12).toFixed(2) + 'deg');
        c.style.setProperty('--gx', (x * 100).toFixed(1) + '%'); c.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
      });
    });
    c.addEventListener('pointerleave', function () { c.style.setProperty('--rx', '0deg'); c.style.setProperty('--ry', '0deg'); });
  });

  /* ============================ case dialog ============================ */
  /* projects that used to open their own page now open in the same pop-up */
  var CASE_PDF = { 'one-orange-army': ['/srh/case.html?p=one-orange-army', 'Read the full plan (PIN)'], 'nivia-india-jersey': ['/srh/media/docs/nivia-gtm.pdf', 'Open the deck'], 'gostops-off-season': ['/srh/media/docs/gostops-gtm.pdf', 'Open the deck'] };
  var portfolioP = null;
  /* photo strips for project pop-ups (NIVIA presentation day photos added 11 Dec) */
  var PAGE_PHOTOS = { 'nivia-india-jersey': ['stage', 'problem', 'product', 'fans', 'pitch', 'kits'].map(function (n) { return '/srh/media/projects/nivia-india-jersey/odc/' + n + '.webp'; }) };
  function openPage(slug, back) {
    portfolioP = portfolioP || fetch('/srh/content/portfolio.json?v=1798480200').then(function (r) { return r.json(); });
    portfolioP.then(function (d) {
      var p = (d.projects || []).filter(function (x) { return x.slug === slug; })[0], pg = (d.project_pages || {})[slug] || {};
      if (!p) return;
      var nums = (pg.results || []).slice(0, 3).map(function (r) { return [r.value, r.metric]; });
      var text = p.summary + (pg.problem ? ' ' + pg.problem : '');
      var pdf = CASE_PDF[slug];
      openCase({ kicker: p.org + (p.year ? ' · ' + p.year : ''), title: p.title, text: text, nums: nums, role: 'My role: ' + (pg.my_role || p.role), img: '/srh/media/' + p.thumbnail, imgs: PAGE_PHOTOS[slug], link: pdf && pdf[0], linkText: pdf && pdf[1], back: back });
    });
  }
  var dlg = $('#case');
  function openCase(c) {
    if (c.page) { openPage(c.page === true ? c.slug : c.page); return; }
    $('#case-kicker').textContent = c.kicker || ''; $('#case-title').textContent = c.title || ''; $('#case-text').textContent = c.text || '';
    $('#case-nums').innerHTML = numsHTML(c.nums || []);
    $('#case-role').textContent = c.role || '';
    var m = $('#case-media'); m.innerHTML = '';
    if (c.video) m.innerHTML = '<video src="' + c.video + '" poster="' + c.poster + '" muted loop playsinline controls ' + (RM ? '' : 'autoplay') + ' aria-label="The IPL auction draft in progress"></video>';
    else if (c.imgs) m.innerHTML = '<div class="case-strip">' + c.imgs.map(function (i) { return /\.mp4$/.test(i) ? '<video src="' + i + '" muted loop playsinline controls preload="metadata"' + (RM ? '' : ' autoplay') + '></video>' : '<img src="' + i + '" alt="" loading="lazy">'; }).join('') + '</div>';
    if (c.imgs && c.imgs.length > 1) stripNav(m);
    else if (c.decks) m.innerHTML = $('#dbm-tpl').innerHTML;
    else if (c.certs) {
      m.innerHTML = CERTS_HTML;
      $$('[data-cert]', m).forEach(function (bt) { bt.addEventListener('click', function () { var back = c; openCase({ kicker: bt.dataset.ctag, title: bt.dataset.cname + '.', text: '', img: bt.dataset.cert, wideImg: true, back: back }); }); });
    }
    else if (c.group) {
      m.innerHTML = '<div class="decks subs">' + c.group.map(function (lab) {
        var x = byLabel[lab], d = x.store ? STORE : x, n = (d.nums && d.nums[0]) || ['', ''];
        return '<button type="button" class="deck sub" data-sub="' + esc(lab) + '"><span class="sub-art">' + SVG[x.obj] + '</span><span class="mono">' + esc(x.kicker || d.kicker || '') + '</span><b>' + esc(lab) + '</b><small><em>' + esc(n[0]) + '</em> ' + esc(n[1]) + '</small><span class="sub-go">Open →</span></button>';
      }).join('') + '</div>';
      $$('[data-sub]', m).forEach(function (bt) { bt.addEventListener('click', function () { var x = byLabel[bt.dataset.sub]; if (x.page) openPage(x.page, c); else openCase(Object.assign({}, x.store ? STORE : x, { back: c })); }); });
    }
    else if (c.img) m.innerHTML = '<img class="bg" src="' + c.img + '" alt=""><img class="fg" src="' + c.img + '" alt="">';
    m.hidden = !(c.video || c.img || c.imgs || c.decks || c.group || c.certs); m.classList.toggle('strip', !!(c.imgs || c.decks || c.group || c.certs)); m.classList.toggle('decks-on', !!(c.decks || c.group || c.certs));
    dlg.classList.remove('split', 'wide', 'solo');
    dlg.classList.add(m.hidden ? 'solo' : (c.video || c.imgs || c.decks || c.group || c.certs || c.wideImg) ? 'wide' : 'split');
    var bk = $('#case-back'); bk.hidden = !c.back; bk.onclick = c.back ? function () { openCase(c.back); } : null;
    $('#case-kitnav').hidden = !c.kit;
    var a = $('#case-link'); if (c.link) { a.href = c.link; a.textContent = c.linkText || 'Open the deck'; a.hidden = false; } else a.hidden = true; var a2 = $('#case-link2'); if (a2) { if (c.link2) { a2.href = c.link2; a2.textContent = c.link2Text || 'Download'; a2.hidden = false; } else a2.hidden = true; }
    if (lenis) lenis.stop();
    if (!dlg.open) { dlg.showModal ? dlg.showModal() : dlg.setAttribute('open', ''); }
    dlg.scrollTop = 0; var dc = dlg.querySelector('.case-body, .case-in'); if (dc) dc.scrollTop = 0;
    fitCase(); $$('img', m).forEach(function (im) { if (!im.complete) im.addEventListener('load', fitCase, { once: true }); });
  }
  // photo strips: arrows and a counter so visitors know there is more to see
  function stripNav(m) {
    var st = $('.case-strip', m); if (!st) return;
    var items = [].slice.call(st.children), n = items.length;
    var nav = document.createElement('div'); nav.className = 'strip-nav';
    nav.innerHTML = '<button type="button" class="ts-arrow sn-prev" aria-label="Previous photo">←</button><span class="mono sn-count">1 / ' + n + '</span><button type="button" class="ts-arrow sn-next" aria-label="Next photo">→</button>';
    m.appendChild(nav);
    var at = function () { return Math.max(0, Math.min(n - 1, Math.round(st.scrollLeft / (st.clientWidth || 1)))); };
    var paintN = function () { var i = at(); $('.sn-count', nav).textContent = (i + 1) + ' / ' + n; $('.sn-prev', nav).disabled = i === 0; $('.sn-next', nav).disabled = i === n - 1; };
    var goN = function (d) { var i = Math.max(0, Math.min(n - 1, at() + d)); st.scrollTo({ left: i * st.clientWidth, behavior: RM ? 'auto' : 'smooth' }); };
    $('.sn-prev', nav).addEventListener('click', function () { goN(-1); });
    $('.sn-next', nav).addEventListener('click', function () { goN(1); });
    var tt; st.addEventListener('scroll', function () { clearTimeout(tt); tt = setTimeout(paintN, 60); }, { passive: true });
    setTimeout(paintN, 50);
  }
  // one static pop-up: shrink the text until everything fits, no scrolling
  function fitCase() {
    var b = $('.case-body', dlg); if (!b) return;
    var k = 1; b.style.setProperty('--k', 1); b.classList.remove('overflow');
    requestAnimationFrame(function () {
      while (b.scrollHeight > b.clientHeight + 2 && k > 0.66) { k -= 0.04; b.style.setProperty('--k', k.toFixed(2)); }
      if (b.scrollHeight > b.clientHeight + 2) b.classList.add('overflow');
    });
  }
  addEventListener('resize', function () { if (dlg.open) fitCase(); });
  $('#case-x').addEventListener('click', function () { dlg.close(); });
  dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
  dlg.addEventListener('close', function () { var v = dlg.querySelector('video'); if (v) v.pause(); if (lenis) lenis.start(); });

  // tiny pre-blurred copies (media/blur) stand in for live CSS blur, which is costly to repaint while scrolling
  var blurOf = function (src) { return '/srh/media/blur/' + src.replace('/srh/media/', '').replace(/\?.*$/, '').replace(/\//g, '_').replace(/\.[a-z]+$/, '.jpg'); };
  /* pause looping animations in sections that are off screen, so scrolling stays light */
  if ('IntersectionObserver' in window) {
    var po = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('anim-off', !e.isIntersecting); }); }, { rootMargin: '120px 0px' });
    $$('main section').forEach(function (sec) { po.observe(sec); });
  }

  /* ============================ 1. WALK-OUT (kit change) ============================ */
  var KITS = [
    { img: '/srh/media/kit/kit-1-player.webp', tag: 'Kit 01 · The player', num: '01', title: 'A player first.',
      text: 'I represented Telangana in national-level badminton as an under-19, and I hold a maroon belt in Kung Fu. I know match day from the court, not only from the stands.',
      nums: [['U19', 'national level, for Telangana'], ['Maroon', 'belt in Kung Fu']] },
    { img: '/srh/media/kit/kit-2-professional.webp', tag: 'Kit 02 · The researcher', num: '02', title: 'The research desk.',
      text: 'Nearly 3 years at The Business Research Company: 55+ reports across 10 industries, delivered in 2–3 business days instead of 7, and a database idea that became a new product. It taught me to find the number that matters.',
      nums: [['55+', 'market research reports'], ['2 → 4', 'reports a week, after my Excel workflow']] },
    { img: '/srh/media/kit/kit-3-organiser.webp', tag: 'Kit 03 · The organiser', num: '03', title: 'On the ground, with the crowd.',
      text: 'Not a racer: as a volunteer lead at HYROX Delhi, I ran the Masters’ Union zone for three days. I also ran an IPL auction draft for the SMG Club.',
      nums: [['10,500', 'athletes at HYROX Delhi'], ['Repeat', 'IPL auction students asked for again']] },
    { img: '/srh/media/kit/kit-4-gamer.webp?v=1795960848', tag: 'Kit 04 · The gamer', num: '04', title: 'Communities that play together.',
      text: 'In-game leader and event coordinator at TITANS IBS, the esports club at ICFAI Business School. A community is built one match night at a time.',
      nums: [['10+', 'tournaments for 250+ players'], ['1st', 'place, Valorant tournament']] },
    { img: '/srh/media/kit/kit-5-riser.webp', tag: 'Kit 05 · The fan', num: '05', title: 'At the cricket since I was a kid.',
      text: 'That’s me at Uppal about 12 years ago, Sunrisers headband on. Hyderabad ka ladka, SS Rajamouli films on repeat, and cricket has been the plan ever since.',
      nums: [['12 yrs', 'of IPL from the stands'], ['SS Rajamouli', 'favourite director']] }
  ];
  var krow = $('#kits-row'), kitAt = -1;
  KITS.forEach(function (k, i) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'kit';
    b.setAttribute('aria-label', k.tag + ': ' + k.title);
    b.innerHTML = '<img src="' + k.img + '" alt="" loading="lazy"><span>' + esc((function (n) { return n.charAt(0).toUpperCase() + n.slice(1); })(k.tag.split(' · ')[1].replace('The ', ''))) + '</span>';
    b.addEventListener('click', function () { openKit(i); });
    krow.appendChild(b);
  });
  function openKit(i) {
    kitAt = (i + KITS.length) % KITS.length; var k = KITS[kitAt];
    openCase({ kicker: k.tag, title: k.title, text: k.text, nums: k.nums, img: k.img, kit: true });
    $('#kit-count').textContent = String(kitAt + 1).padStart(2, '0') + ' / ' + String(KITS.length).padStart(2, '0');
  }
  $('#kit-prev').addEventListener('click', function () { openKit(kitAt - 1); });
  $('#kit-next').addEventListener('click', function () { openKit(kitAt + 1); });


  // tap-to-copy contact keys (mail apps often aren't set up on laptops)
  $$('[data-copy]').forEach(function (k) {
    var st = $('.ck-st', k), def = st.textContent, t = null;
    k.addEventListener('click', function () {
      var v = k.dataset.copy, ok = function () { st.textContent = 'Copied ✓'; k.classList.add('done'); clearTimeout(t); t = setTimeout(function () { st.textContent = def; k.classList.remove('done'); }, 1800); };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(v).then(ok, fb); else fb();
      function fb() { var a = document.createElement('textarea'); a.value = v; a.style.position = 'fixed'; a.style.opacity = '0'; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); ok(); } catch (e) {} a.remove(); }
    });
  });
  /* ============================ 2. SQUAD ============================ */
  var RACKET = '<svg viewBox="0 0 200 220" aria-hidden="true"><g transform="rotate(-30 100 110)"><ellipse cx="100" cy="62" rx="38" ry="52" fill="rgba(255,255,255,.06)" stroke="#2dbaf2" stroke-width="6"/><g stroke="#e1e8f1" stroke-width="1.2" opacity=".75"><path d="M76 24V100M88 14V110M100 10V114M112 14V110M124 24V100"/><path d="M64 40H136M62 54H138M62 68H138M64 82H136M70 96H130"/></g><rect x="96" y="114" width="8" height="58" fill="#c9ced3"/><rect x="92" y="170" width="16" height="44" rx="6" fill="#0e1525"/></g><g transform="translate(152 44) rotate(25)"><path d="M0 0 L-14 -32 H14Z" fill="#e1e8f1"/><circle cx="0" cy="6" r="8" fill="#2dbaf2"/></g></svg>';
  var BELT = '<svg viewBox="0 0 200 160" aria-hidden="true"><path d="M10 60 Q100 40 190 60 L190 84 Q100 64 10 84Z" fill="#7a1b1b"/><path d="M10 60 Q100 40 190 60" stroke="#a52a2a" stroke-width="3" fill="none"/><path d="M86 52 L114 52 L118 92 L82 92Z" fill="#6a1414"/><path d="M90 88 L66 150 L82 150 L100 96Z" fill="#7a1b1b"/><path d="M110 88 L134 150 L118 150 L100 96Z" fill="#7a1b1b"/><circle cx="100" cy="72" r="10" fill="#f26522"/></svg>';
  var PAD = '<svg viewBox="0 0 200 160" aria-hidden="true"><path d="M52 52 Q100 38 148 52 Q176 60 182 104 Q186 132 162 132 Q146 132 132 110 L68 110 Q54 132 38 132 Q14 132 18 104 Q24 60 52 52Z" fill="rgba(255,255,255,.06)" stroke="#2dbaf2" stroke-width="6" stroke-linejoin="round"/><path d="M58 70 v28 M44 84 h28" stroke="#e1e8f1" stroke-width="7" stroke-linecap="round"/><circle cx="138" cy="74" r="7" fill="#2dbaf2"/><circle cx="152" cy="88" r="7" fill="#e1e8f1"/><circle cx="124" cy="88" r="7" fill="#e1e8f1"/><circle cx="138" cy="102" r="7" fill="#2dbaf2"/></svg>';
  var SQUAD = [
    { num: '01', badge: 'U19', role: 'Player', name: 'Badminton', line: 'National level, under-19, for Telangana', art: RACKET, dimg: '/srh/media/kit/kit-1-player.webp',
      kicker: 'Player · Badminton', title: 'Telangana, on court.', text: 'I represented Telangana in national-level badminton as an under-19, after 3rd place in a District U16 tournament. Still on court whenever I can.', nums: [['U19', 'national level'], ['3rd', 'District U16']], role2: 'What it gave me: I know how match day feels for a player, not only for a fan.' },
    { num: '02', badge: 'Belt', role: 'Fighter', name: 'Kung Fu', line: 'Maroon belt', art: BELT,
      kicker: 'Fighter · Kung Fu', title: 'Maroon belt.', text: 'I hold a maroon belt in Kung Fu. Years of training taught me discipline, and that the work no one sees is what shows up on the day.', nums: [['Maroon', 'belt in Kung Fu']], role2: '' },
    { num: '03', badge: 'IGL', role: 'In-game leader', name: 'Esports', line: '1st in Valorant, 2nd in Counter-Strike', art: PAD,
      kicker: 'Player · TITANS IBS', title: 'In-game leader.', text: 'I played Valorant and Counter-Strike competitively in 2020–21 as in-game leader with TITANS IBS, and later coordinated the club’s tournaments.', nums: [['1st', 'Valorant tournament'], ['2nd', 'Counter-Strike tournament'], ['10+', 'tournaments run']], role2: 'My role: player, in-game leader and event coordinator.' },
    { num: '04', badge: '3 days', role: 'On-ground', name: 'HYROX Delhi', line: '10,500 athletes; I ran the Masters’ Union zone', img: '/srh/media/projects/hyrox-delhi/course.webp', pos: '50% 50%',
      kicker: 'Events · HYROX Delhi 2026', title: 'Where the crowd is.', text: 'At HYROX Delhi (10,500 athletes over three days), I volunteered and took charge of the Masters’ Union zone, 7 AM to 9 PM each day. We handed out 8,000+ finisher goodies bags, about 80% of all athletes. The personalised time tags were being typed up from AI-read photos of scorecards, and about 100 came out wrong. I fixed them on the spot from athletes’ own timestamp photos, then pushed to switch to HYROX’s official timing data. From day two, wrong tags dropped to zero. At peak, I moved volunteers between stations so queues of 80–100 athletes cleared in 10–15 minutes.', nums: [['8,000+', 'goodies bags, ~80% of athletes'], ['10,500', 'athletes over 3 days'], ['~20', 'volunteers in the zone']], role2: 'My role: volunteer who took charge of the Masters’ Union zone.', imgs: ['/srh/media/projects/hyrox-delhi/hall.webp', '/srh/media/video/hyrox.mp4', '/srh/media/projects/hyrox-delhi/course.webp', '/srh/media/projects/hyrox-delhi/finish.webp', '/srh/media/projects/hyrox-delhi/classof.webp', '/srh/media/projects/hyrox-delhi/venue.webp', '/srh/media/projects/hyrox-delhi/letters.webp'] },
    { num: '05', badge: 'Lot 01', role: 'Auctioneer', name: 'IPL auction', line: 'Students asked for a repeat', img: '/srh/media/photos/auction-draft.webp', pos: '50% 50%',
      kicker: 'Events · SMG Club', title: 'An auction students asked to repeat.', text: 'An IPL auction for the Masters’ Union SMG Club. Ten student teams planned their budgets around live bidding and surprise wildcards, like a star player ruled out injured mid-auction. It ran on time and within its ₹5K budget. Masters’ Union’s Student Union President rated it the best event across the 13 student clubs, and students asked us to run another.', nums: [['Top', 'event of MU’s 13 clubs, per the Student Union President'], ['Repeat', 'event requested by students'], ['60', 'students, 10 teams']], role2: 'My role: ran it end to end.', video: '/srh/media/video/auction.mp4?v=2', poster: '/srh/media/photos/auction-draft.webp' },
    { num: '06', badge: '55+', role: 'Analyst', name: 'Research desk', line: 'New product, 12 clients; delivery 7 → 2–3 days', img: '/srh/media/photos/blazer-full.webp', pos: '50% 15%',
      kicker: 'Work · The Business Research Company', title: 'The research desk.', text: 'Nearly 3 years as an associate consultant: 55+ market research reports across 10 industries and 5 regions. I proposed a green hydrogen database that TBRC turned into a new product, bought by 12 clients at $12K each. I proposed an automated drafting workflow that doubled weekly output from 2 to 4, and cut report delivery from 7 to 2–3 business days. I also ran first-level QC on every report and wrote proposal sample pages for 500–600 reports for the sales team.', nums: [['12', 'clients for my database, at $12K each'], ['7 → 2–3', 'business days to deliver a report'], ['2 → 4', 'reports a week, my workflow']], role2: 'My role: researched, wrote and QC’d reports; proposed the database and the workflow.' },
    { num: '07', badge: 'Fan', role: 'Orange Army', name: 'Orange Army', line: 'Hyderabad, through and through', crest: true, dimg: '/srh/media/photos/about-mic.webp?v=2',
      kicker: 'Fan · Hyderabad', title: 'Orange Army, from the stands.', text: 'IPL nights in the stands at Uppal, Hyderabad. The crowd is the part of the game I want to work on: what brings fans back, and what keeps them between seasons.', nums: [['Hyderabad', 'home ground'], ['3', 'Sunrisers teams to follow']], role2: 'Looking for: a fan engagement and brand role across the Sunrisers teams.' },
    { num: '08', badge: '₹5L+', role: 'Founder', name: 'Entrepreneur', line: 'A ₹5L+ dropshipping store in 6 weeks, and Voltix', img: '/srh/media/projects/better-store/stall-table.webp', pos: '50% 20%',
      kicker: 'Founder · Masters’ Union', title: 'Two businesses from zero.', text: 'The Better Store, a dropshipping store we started at a campus stall, made ₹5L+ in sales and ₹1L in profit in 6 weeks, about ₹4L of the sales on Meesho after I moved us there. I was also a co-founder of Voltix, a nutraceutical focus shot in the Masters’ Union Venture Initiation Program, from October to December 2026. We raised ₹10L from an angel investor and took it to pre-seed.', nums: [['₹5L+', 'Better Store sales in 6 weeks'], ['₹10L', 'raised for Voltix']], role2: 'My role: products, suppliers, pricing and marketing at the store; marketing, pricing and go-to-market at Voltix.', dimg: '/srh/media/projects/better-store/stall-crouch.webp' },
  ];
  var sTrack = $('#squad-track');
  SQUAD.forEach(function (p) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'pcard';
    b.setAttribute('aria-label', p.name + ': ' + p.line + '. Read more');
    b.innerHTML = (p.img ? '<img src="' + p.img + '" alt="" loading="lazy" style="object-position:' + p.pos + '">' : p.crest ? '<div class="pc-art crest"><img src="/srh/media/logos/srh-logo.webp" alt=""></div>' : '<div class="pc-art">' + p.art + '</div>') +
      '<span class="pc-num" aria-hidden="true">' + p.num + '</span><span class="pc-badge" aria-hidden="true">' + esc(p.badge) + '</span>' +
      '<span class="pc-body"><span class="pc-role">' + esc(p.role) + '</span><span class="pc-name">' + esc(p.name) + '</span><span class="pc-line">' + esc(p.line) + '</span><span class="pc-more">Read more →</span></span>';
    b.addEventListener('click', function () { openCase({ kicker: p.kicker, title: p.title, text: p.text, nums: p.nums, role: p.role2, img: p.dimg || p.img, imgs: p.imgs, pos: p.pos, video: p.video, poster: p.poster }); });
    if (!RM && !MOBILE) {
      b.addEventListener('pointermove', function (e) { var r = b.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; b.style.setProperty('--ry', ((x - .5) * 14) + 'deg'); b.style.setProperty('--rx', ((.5 - y) * 10) + 'deg'); b.style.setProperty('--gx', x * 100 + '%'); b.style.setProperty('--gy', y * 100 + '%'); });
      b.addEventListener('pointerleave', function () { b.style.setProperty('--ry', '0deg'); b.style.setProperty('--rx', '0deg'); });
    }
    if (sTrack) sTrack.appendChild(b);
  });
  $$('.arw').forEach(function (a) { a.addEventListener('click', function () { var t = document.getElementById(a.dataset.track); t.scrollBy({ left: +a.dataset.dir * Math.min(t.clientWidth * .8, 700), behavior: RM ? 'auto' : 'smooth' }); }); });
  if (sTrack && window.gsap && !RM) gsap.from('.pcard', { y: 80, opacity: 0, duration: .9, ease: 'power3.out', stagger: .08, clearProps: 'transform,opacity', scrollTrigger: { trigger: '#squad-track', start: 'top 85%' } });

  /* ============================ 3. MILESTONES ============================ */
  var MILES = [['8,000+', 'finisher bags delivered', 'HYROX Delhi 2026 · 10,500 athletes'], ['Top 5', 'of 93 teams', 'goSTOPS challenge'], ['Top 3', 'of 50 teams, ₹50L launch plan', 'NIVIA × Indian football'], ['₹5L+', 'dropshipping sales in 6 weeks', 'The Better Store'],
    ['2 → 4', 'reports a week, my workflow', 'TBRC'], ['Repeat', 'event requested after my IPL auction', 'SMG Club'], ['10+', 'esports tournaments run', 'TITANS IBS'], ['U19', 'national-level badminton', 'Telangana']];
  var mg = $('#miles-grid');
  mg.innerHTML = MILES.map(function (m) { return '<div class="mile" data-reveal><b data-count="' + esc(m[0]) + '">' + esc(m[0]) + '</b><span>' + esc(m[1]) + '</span><small>' + esc(m[2]) + '</small></div>'; }).join('');
  io($$('.mile', mg), function (el) {
    el.classList.add('in');
    var b = $('b', el), raw = b.dataset.count, m = raw.match(/^(\D*?)(\d[\d,]*\.?\d*)(.*)$/);
    if (!m || RM || /U19/.test(raw)) return;
    var pre = m[1], num = parseFloat(m[2].replace(/,/g, '')), suf = m[3], dec = (m[2].split('.')[1] || '').length, comma = m[2].indexOf(',') > -1, t0 = null;
    var step = function (t) {
      if (!t0) t0 = t; var p = Math.min(1, (t - t0) / 1400), e = 1 - Math.pow(1 - p, 3), v = num * e;
      var s = dec ? v.toFixed(dec) : String(Math.round(v)); if (comma) s = Number(s).toLocaleString('en-IN');
      b.textContent = pre + s + suf; if (p < 1) requestAnimationFrame(step); else b.textContent = raw;
    };
    requestAnimationFrame(step);
  }, { threshold: 0.4 });
  $$('.mile', mg).forEach(function (m, i) { m.style.transitionDelay = (i % 4) * 0.08 + 's'; });

  /* ============================ thesis deck ============================ */
  (function () {
    var tr = $('#ts-track'); if (!tr) return;
    var slides = $$('.tslide', tr), dots = $('#ts-dots'), cnt = $('#ts-count'), prev = $('#ts-prev'), next = $('#ts-next'), chaps = $$('.ts-chaps button');
    dots.innerHTML = slides.map(function () { return '<i></i>'; }).join('');
    var di = $$('i', dots), cur = 0, busy = false, T = 760;
    slides[0].classList.add('on');
    function fit() { if (window.innerWidth <= 760) tr.style.height = slides[cur].offsetHeight + 'px'; else tr.style.height = ''; }
    window.addEventListener('resize', fit); window.addEventListener('load', fit); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);
    function paint() {
      fit();
      di.forEach(function (d, i) { d.classList.toggle('on', i <= cur); });
      cnt.textContent = String(cur + 1).padStart(2, '0') + ' / ' + String(slides.length).padStart(2, '0');
      prev.disabled = cur === 0; next.disabled = cur === slides.length - 1;
      var c = cur < 2 ? 0 : cur < 3 ? 1 : cur < 6 ? 2 : 3; chaps.forEach(function (b, i) { b.classList.toggle('on', i === c); });
      if (cur === 6 && !userPicked) { var pb = document.querySelector('.seg [data-year="plan"]'); if (pb) pb.classList.add('nudge'); }
    }
    // page flip: forward turns the current page away to reveal the next; back turns the earlier page in on top
    function go(i) {
      i = Math.max(0, Math.min(slides.length - 1, i));
      if (i === cur || busy) return;
      var from = slides[cur], to = slides[i], fwd = i > cur; cur = i; paint();
      if (RM) { from.classList.remove('on'); to.classList.add('on'); return; }
      busy = true;
      if (fwd) { to.classList.add('on', 'under'); from.classList.add('flip-out'); }
      else { to.classList.add('on', 'flip-in'); from.classList.add('under'); }
      setTimeout(function () { from.classList.remove('on', 'under', 'flip-out'); to.classList.remove('under', 'flip-in'); busy = false; }, T);
    }
    prev.addEventListener('click', function () { go(cur - 1); });
    next.addEventListener('click', function () { go(cur + 1); });
    chaps.forEach(function (b) { b.addEventListener('click', function () { go(+b.dataset.go); }); });
    tr.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); } });
    var sx = 0, sy = 0;
    tr.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    tr.addEventListener('touchend', function (e) { var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) go(cur + (dx < 0 ? 1 : -1)); }, { passive: true });
    paint();
  })();

  /* ============================ 5. ORANGE VAULT ============================ */
  var WORK = [
    { slug: 'one-orange-army', type: 'Concept', title: 'One Orange Army, three seasons', org: 'A concept for the Sunrisers group', big: '4', res: 'Nights in a 2027 pilot: SA20, then IPL away games', img: '/srh/media/projects/one-orange-army/thumb.webp', page: true },
    { slug: 'nivia-india-jersey', fit: true, type: 'Launch', title: 'Wear the Blue: India’s football jersey', org: 'NIVIA · live industry challenge', big: 'Top 3', res: 'of 50 teams; ₹50L plan, 30K jerseys in 90 days, base case', img: '/srh/media/projects/nivia-india-jersey/thumb.webp', page: true },
    { slug: 'one8-proving-ground', fit: true, type: 'Go-to-market', title: 'The one8 Proving Ground', org: 'one8 × Masters’ Union · Top 8 of 60 teams', big: '₹6L', res: 'pilot: 100 hybrid athletes test one8’s next Training shoe in public', img: '/srh/media/projects/one8-proving-ground/thumb.webp?v=1796978929',
      kicker: 'Go-to-market · one8 (Agilitas) · Top 8 of 60 teams', text: 'One8 asked how to grow its Training line, about 15% of revenue next to ~70% lifestyle. Big brands test shoes in secret, so we proposed the opposite: a standing squad of everyday hybrid athletes, the HYROX crowd who run and lift every week, wear-testing one8 shoes before launch and in public. It starts as a ₹6L, 90-day Delhi NCR pilot around HYROX Noida in January 2027, with clear go/stop targets and two fallback plans.', nums: [['₹6L', '90-day pilot, 100 athletes'], ['₹6–15 Cr', 'a year: the HYROX beachhead (computed)'], ['10', 'hybrid athletes polled; 9 use 2+ pairs']], role: 'My role: did the research and sourcing, ran the athlete poll, built the commercial model and designed the full deck (team of 4; teammates reviewed). My team finished Top 8 of 60.', imgs: ['/srh/media/projects/one8-proving-ground/thumb.webp?v=1796978929', '/srh/media/projects/one8-proving-ground/loop.webp?v=1796978929', '/srh/media/projects/one8-proving-ground/commercial.webp?v=1796978929', '/srh/media/projects/one8-proving-ground/pilot.webp?v=1796978929'], link: '/srh/media/docs/one8-proving-ground.pdf?v=1796978929' },
    { slug: 'gostops-off-season', fit: true, type: 'Strategy', title: 'Filling hostels in the off-season', org: 'goSTOPS · one-day challenge', big: 'Top 5', res: 'of 93 teams; occupancy 27.5% → 43.8%', img: '/srh/media/projects/gostops-off-season/thumb.webp', page: true },
    { slug: 'hyrox-delhi', type: 'Event', title: 'HYROX Delhi: running the MU zone', org: 'HYROX Delhi · Masters’ Union', big: '8,000+', res: 'finisher bags over 3 days, 10,500 athletes', img: '/srh/media/projects/hyrox-delhi/hall.webp',
      kicker: 'Events · HYROX Delhi 2026', text: 'At HYROX Delhi (10,500 athletes over three days), I volunteered and took charge of the Masters’ Union zone, 7 AM to 9 PM each day. We handed out 8,000+ finisher goodies bags, about 80% of all athletes. The personalised time tags were being typed up from AI-read photos of scorecards, and about 100 came out wrong. I fixed them on the spot from athletes’ own timestamp photos, then pushed to switch to HYROX’s official timing data. From day two, wrong tags dropped to zero. At peak, I moved volunteers between stations so queues of 80–100 athletes cleared in 10–15 minutes.', nums: [['8,000+', 'goodies bags, ~80% of athletes'], ['10,500', 'athletes over 3 days'], ['~20', 'volunteers in the zone']], role: 'My role: volunteer who took charge of the Masters’ Union zone.', imgs: ['/srh/media/projects/hyrox-delhi/hall.webp', '/srh/media/video/hyrox.mp4', '/srh/media/projects/hyrox-delhi/course.webp', '/srh/media/projects/hyrox-delhi/finish.webp', '/srh/media/projects/hyrox-delhi/classof.webp', '/srh/media/projects/hyrox-delhi/venue.webp', '/srh/media/projects/hyrox-delhi/letters.webp'] },
    { slug: 'titans-esports', type: 'Community', title: 'TITANS IBS: match nights that grew', org: 'TITANS IBS · ICFAI Business School', big: '4x', res: 'registrations, from 9 to 40', img: '/srh/media/projects/titans-esports/thumb.webp',
      kicker: 'Community · TITANS IBS', text: 'After a year as the club’s in-game leader, I took over its tournaments as event coordinator. Moving promotion from social feeds to college dashboards grew registrations about four times.', nums: [['10+', 'tournaments'], ['250+', 'participants'], ['9 → 40', 'registrations']], role: 'My role: in-game leader (2020–21), then event coordinator (2021–22).' },
    { slug: 'pepperfry-shopper', fit: true, type: 'Research', title: 'Pepperfry: beyond the showroom', org: 'Masters’ Union · Consumer Behaviour', big: '#6', res: 'of 19 brands, with fixes to lift the score to 77.5', img: '/srh/media/projects/pepperfry-shopper/thumb.webp',
      kicker: 'Consumer research · Pepperfry', text: 'A Furniture Experience Index across 19 brands and 7 touchpoints, built from 19 NCR store visits and 30 customer interviews. Pepperfry ranked #6 of 19 (73.0 against a 66.5 average).', nums: [['19', 'stores visited'], ['30', 'customer interviews'], ['#6 of 19', 'Pepperfry’s rank']], role: 'My role: ran the mystery shopping and interviews and built the index scoring (team project).', link: '/srh/media/docs/pepperfry-odc.pdf' },
    { slug: 'oohlala-growth', fit: true, type: 'Growth analytics', title: 'Oohlala: fix the leaks before buying traffic', org: 'Masters’ Union · Marketing Analytics Lab', big: 'Top 5', res: 'of 30 teams; plan built on the brand’s real GA4 data', img: '/srh/media/projects/oohlala/thumb.webp',
      kicker: 'Growth analytics · Oohlala Stories', text: 'A Q4 growth plan for a D2C brand, built from seven months of its website’s GA4 data and presented to the founders. Most shoppers were lost between adding to cart and starting checkout, so we argued for fixing those leaks before buying more traffic, and ranked three fixes, each with a target, a stop rule and a date to read the result.', nums: [['Top 5', 'of 30 teams'], ['3', 'ranked fixes, each with a test plan'], ['7', 'months of GA4 data analysed']], role: 'My role: pulled and analysed the GA4 data, built the performance measures and channel analysis, wrote the recommendation summary and structured the deck (team of 4).' },
    { slug: 'astralis-paradox', fit: true, type: 'Strategy', title: 'The Astralis Paradox', org: 'Masters’ Union · Term 1', big: 'DKK 5.4M', res: '2024 EBITDA loss at Astralis Nexus, the club’s venue', img: '/srh/media/projects/astralis-paradox/thumb.webp',
      kicker: 'Esports strategy · Masters’ Union', text: 'Why a famous esports team was losing money, and a turnaround built on an asset-light model, D2C membership and an India creator plan.', nums: [['DKK 5.4M', '2024 EBITDA loss at Astralis Nexus, the club’s venue'], ['Solo', 'project']], role: 'My role: financial diagnosis, turnaround model and India creator go-to-market.' }
  ];
  var STORE = { slug: 'better-store', type: 'Dropshipping', title: 'The Better Store: grades in rupees', org: 'Masters’ Union · dropshipping store', big: '₹5L+', res: 'in sales in 6 weeks, from a dropshipping store', img: '/srh/media/projects/better-store/stall-crouch.webp',
      kicker: 'Dropshipping · Masters’ Union', text: 'A dropshipping store run from a stall on campus, where the stall is the classroom and the grades are in rupees. We sold massage guns, steam irons, humidifiers, gadgets and handmade gifts face to face. When Meta ads started burning too much money, selling through Meesho instead was my idea.', nums: [['₹5L+', 'sales in 6 weeks'], ['₹1L', 'profit'], ['~₹4L', 'on Meesho, my idea to replace costly Meta ads']], role: 'My role: picked the products, negotiated with suppliers, set the prices, ran the social media marketing and sold to customers at the stall.', link: '/me/docs/better-store.pdf?v=1', imgs: ['/srh/media/projects/better-store/stall-crouch.webp', '/srh/media/projects/better-store/stall-table.webp', '/srh/media/projects/better-store/stall-customer.webp', '/srh/media/projects/better-store/stall-pitch.webp', '/srh/media/projects/better-store/stall-team.webp'] };
  $$('[data-open-page]').forEach(function (b) { b.addEventListener('click', function () { openPage(b.getAttribute('data-open-page')); }); });
  $$('[data-open="store"]').forEach(function (b) { b.addEventListener('click', function () { openCase(STORE); }); });
  var vTrack = $('#vault-track');
  WORK.forEach(function (w) {
    var el = document.createElement('button');
    el.className = 'news';
    el.type = 'button';
    if (w.page) el.addEventListener('click', function () { openPage(w.slug); }); else { el.addEventListener('click', function () { openCase({ kicker: w.kicker, title: w.title, text: w.text, nums: w.nums, role: w.role, img: w.img, imgs: w.imgs, video: w.video, poster: w.poster, link: w.link }); }); }
    el.innerHTML = '<div class="news-img"><img class="bg pre" src="' + blurOf(w.img) + '" alt="" loading="lazy" aria-hidden="true"><img class="fg' + (w.fit ? ' fit' : '') + '" src="' + w.img + '" alt="" loading="lazy"><span class="news-type">' + esc(w.type) + '</span></div>' +
      '<div class="news-body"><span class="news-org">' + esc(w.org) + '</span><h3>' + esc(w.title) + '</h3><div class="news-res"><b>' + esc(w.big) + '</b><span>' + esc(w.res) + '</span></div><span class="news-more">' + ('Read more →') + '</span></div>';
    if (vTrack) vTrack.appendChild(el);
  });
  if (vTrack && window.gsap && !RM) gsap.from('.news', { y: 60, opacity: 0, duration: .8, ease: 'power3.out', stagger: .07, scrollTrigger: { trigger: '#vault-track', start: 'top 88%' } });

  /* ============================ 6. DRESSING ROOM ============================ */
  var SVG = {
    laptop: '<svg viewBox="0 0 200 130"><rect x="32" y="2" width="136" height="90" rx="6" fill="#1b1d24" stroke="#3a3d47" stroke-width="3"/><rect x="40" y="10" width="120" height="74" rx="2" fill="#0b1626"/><rect x="52" y="58" width="12" height="18" fill="#22b7f2"/><rect x="70" y="46" width="12" height="30" fill="#22b7f2"/><rect x="88" y="36" width="12" height="40" fill="#55c8f6"/><rect x="106" y="26" width="12" height="50" fill="#22b7f2"/><rect x="124" y="18" width="12" height="58" fill="#85d8f9"/><path d="M8 96 H192 L200 112 H0Z" fill="#a4a9b3"/><rect x="0" y="112" width="200" height="6" rx="3" fill="#6b707a"/></svg>',
    notebook: '<svg viewBox="0 0 150 100"><path d="M14 30 L124 18 L140 80 L28 94Z" fill="#e9e1d3"/><path d="M10 26 L120 14 L136 76 L24 90Z" fill="#1f2a44"/><path d="M98 17 L114 73" stroke="#22b7f2" stroke-width="6"/><rect x="34" y="40" width="50" height="18" rx="2" transform="rotate(-6 59 49)" fill="#F5F2EE"/><text x="59" y="54" text-anchor="middle" transform="rotate(-6 59 49)" font-family="Anton,Impact,sans-serif" font-size="12" fill="#1f2a44">CASES</text></svg>',
    ball: '<svg viewBox="0 0 80 80"><defs><radialGradient id="bg1" cx="35%" cy="30%" r="70%"><stop offset="0" stop-color="#e0473c"/><stop offset="1" stop-color="#6e110c"/></radialGradient></defs><circle cx="40" cy="40" r="36" fill="url(#bg1)"/><path d="M14 18 C 34 34, 46 46, 66 62" stroke="#f3e9df" stroke-width="2.5" fill="none"/><path d="M18 14 C 38 30, 50 42, 70 58" stroke="#f3e9df" stroke-width="2.5" fill="none" stroke-dasharray="3 4"/><path d="M10 22 C 30 38, 42 50, 62 66" stroke="#f3e9df" stroke-width="2.5" fill="none" stroke-dasharray="3 4"/></svg>',
    jersey: '<svg viewBox="0 0 170 90"><path d="M8 60 L162 60 L162 84 L8 84Z" fill="#163a9c"/><path d="M14 40 L156 40 L162 62 L8 62Z" fill="#1d4ed8"/><path d="M20 22 L150 22 L156 42 L14 42Z" fill="#2b5cf0"/><path d="M70 22 L85 36 L100 22" fill="none" stroke="#FF9933" stroke-width="4"/><path d="M11 50 L159 50 L160.4 54 L9.6 54Z" fill="#FF9933"/><path d="M9.6 54 L160.4 54 L161.6 58 L8.4 58Z" fill="#ffffff"/><path d="M8.4 58 L161.6 58 L162 62 L8 62Z" fill="#138808"/><text x="85" y="78" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="14" fill="#fff" opacity=".8">INDIA</text></svg>',
    clipboard: '<svg viewBox="0 0 110 140"><rect x="6" y="14" width="98" height="122" rx="8" fill="#8a5330"/><rect x="14" y="24" width="82" height="104" rx="3" fill="#F5F2EE"/><rect x="36" y="4" width="38" height="22" rx="6" fill="#9aa0aa"/><path d="M24 52 l6 6 l10 -12" stroke="#22b7f2" stroke-width="4" fill="none"/><path d="M24 78 l6 6 l10 -12" stroke="#22b7f2" stroke-width="4" fill="none"/><path d="M24 104 l6 6 l10 -12" stroke="#22b7f2" stroke-width="4" fill="none"/><path d="M50 54 H86 M50 80 H86 M50 106 H80" stroke="#1f2a44" stroke-width="4" stroke-linecap="round"/></svg>',
    racket: '<svg viewBox="0 0 120 300"><ellipse cx="60" cy="74" rx="46" ry="66" fill="rgba(255,255,255,.06)" stroke="#22b7f2" stroke-width="7"/><g stroke="#f3e9df" stroke-width="1.2" opacity=".8"><path d="M30 26 V122 M42 16 V132 M54 10 V138 M66 10 V138 M78 16 V132 M90 26 V122"/><path d="M18 50 H102 M15 66 H105 M14 82 H106 M16 98 H104 M24 114 H96 M24 36 H96"/></g><rect x="56" y="138" width="8" height="96" fill="#c9ccd3"/><rect x="52" y="230" width="16" height="66" rx="6" fill="#16171c"/><g transform="translate(92 250)"><path d="M0 0 L-16 -34 H16Z" fill="#f3e9df"/><circle cx="0" cy="6" r="9" fill="#22b7f2"/></g></svg>',
    trophy: '<svg viewBox="0 0 100 130"><path d="M26 10 H74 V44 C74 66 62 78 50 78 C38 78 26 66 26 44Z" fill="#f2b632"/><path d="M26 18 H8 C8 44 18 52 30 54 M74 18 H92 C92 44 82 52 70 54" fill="none" stroke="#f2b632" stroke-width="7"/><rect x="44" y="78" width="12" height="22" fill="#c98f1c"/><rect x="26" y="100" width="48" height="12" rx="3" fill="#16171c"/><rect x="18" y="112" width="64" height="12" rx="3" fill="#2b2d35"/><text x="50" y="52" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="28" fill="#7a5206">1</text></svg>',
    board: '<svg viewBox="0 0 200 130"><rect x="2" y="2" width="196" height="126" rx="6" fill="#f4f1ea" stroke="#9aa0aa" stroke-width="5"/><circle cx="46" cy="44" r="9" fill="none" stroke="#1f2a44" stroke-width="3"/><circle cx="96" cy="84" r="9" fill="none" stroke="#1f2a44" stroke-width="3"/><path d="M130 34 l16 16 M146 34 l-16 16 M150 78 l16 16 M166 78 l-16 16" stroke="#22b7f2" stroke-width="4" stroke-linecap="round"/><path d="M56 48 C 80 40, 84 70, 90 76" fill="none" stroke="#1f2a44" stroke-width="3" stroke-dasharray="6 5"/><path d="M106 82 C 130 76, 140 60, 148 56" fill="none" stroke="#22b7f2" stroke-width="3"/><text x="100" y="120" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="13" fill="#1f2a44">TURNAROUND PLAN</text></svg>',
    headset: '<svg viewBox="0 0 160 110"><path d="M22 70 C 22 18, 138 18, 138 70" fill="none" stroke="#2b2d35" stroke-width="12" stroke-linecap="round"/><path d="M22 70 C 22 18, 138 18, 138 70" fill="none" stroke="#22b7f2" stroke-width="3"/><rect x="6" y="58" width="34" height="46" rx="14" fill="#16171c"/><rect x="120" y="58" width="34" height="46" rx="14" fill="#16171c"/><rect x="12" y="66" width="22" height="30" rx="10" fill="#22b7f2"/><rect x="126" y="66" width="22" height="30" rx="10" fill="#22b7f2"/><path d="M26 98 Q40 108 58 104" stroke="#2b2d35" stroke-width="4" fill="none"/><circle cx="60" cy="104" r="5" fill="#2b2d35"/></svg>',
    hanging: '<svg viewBox="0 0 200 230"><path d="M100 4 a10 10 0 1 1 -8 16" fill="none" stroke="#c9ccd3" stroke-width="4"/><path d="M100 22 L30 62 H170Z" fill="none" stroke="#c9ccd3" stroke-width="4"/><path d="M58 52 L28 64 L6 120 L36 132 L46 106 L46 222 L154 222 L154 106 L164 132 L194 120 L172 64 L142 52 Q100 72 58 52Z" fill="#1d4ed8"/><path d="M6 120 L36 132 L38 126 L8 114Z" fill="#138808"/><path d="M194 120 L164 132 L162 126 L192 114Z" fill="#138808"/><path d="M8 114 L38 126 L40 120 L10 108Z" fill="#ffffff"/><path d="M192 114 L162 126 L160 120 L190 108Z" fill="#ffffff"/><path d="M10 108 L40 120 L42 114 L12 102Z" fill="#ff9933"/><path d="M190 108 L160 120 L158 114 L188 102Z" fill="#ff9933"/><path d="M46 198 L154 198 L154 206 L46 206Z" fill="#ff9933"/><path d="M46 206 L154 206 L154 214 L46 214Z" fill="#ffffff"/><path d="M46 214 L154 214 L154 222 L46 222Z" fill="#138808"/><path d="M60 48 Q100 62 140 48 L143 56 Q100 72 57 56Z" fill="#0b1f5c"/><path d="M57 56 Q100 72 143 56 L144 59 Q100 76 56 59Z" fill="#138808"/><path d="M96 66 H104 V96 H96Z" fill="#FF9933"/><circle cx="100" cy="76" r="1.8" fill="#08090B"/><circle cx="100" cy="87" r="1.8" fill="#08090B"/><path d="M62 52 L99 69 L86 92 L56 70Z" fill="#08090B"/><path d="M138 52 L101 69 L114 92 L144 70Z" fill="#08090B"/><path d="M62 52 L99 69" stroke="#2a2b30" stroke-width="2"/><path d="M138 52 L101 69" stroke="#2a2b30" stroke-width="2"/><text x="100" y="118" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="26" fill="#ffffff">ANUDEEP</text><path d="M46 222 H154" stroke="#08090B" stroke-width="6"/></svg>',
    kettlebell: '<svg viewBox="0 0 100 110"><path d="M30 44 C 22 10, 78 10, 70 44" fill="none" stroke="#2b2d35" stroke-width="12" stroke-linecap="round"/><path d="M30 44 C 22 10, 78 10, 70 44" fill="none" stroke="#4a4d57" stroke-width="3"/><ellipse cx="50" cy="72" rx="40" ry="36" fill="#1b1d24"/><ellipse cx="38" cy="60" rx="12" ry="9" fill="#3a3d47"/><rect x="34" y="66" width="32" height="18" rx="4" fill="#22b7f2"/><text x="50" y="80" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="14" fill="#0a0a0b">24</text><ellipse cx="50" cy="106" rx="30" ry="4" fill="#000" opacity=".4"/></svg>',
    bag: '<svg viewBox="0 0 100 120"><path d="M34 34 C 34 8, 66 8, 66 34" fill="none" stroke="#6b3a1d" stroke-width="5"/><path d="M12 32 H88 L94 116 H6Z" fill="#c9965f"/><path d="M12 32 H88 L90 46 H10Z" fill="#b5824c"/><rect x="18" y="56" width="64" height="38" rx="4" fill="#F5F2EE"/><text x="50" y="72" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="12" fill="#1f2a44">THE BETTER</text><text x="50" y="88" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="14" fill="#22b7f2">STORE</text><text x="50" y="108" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="11" fill="#6b3a1d">₹5L+</text></svg>',
    flag: '<svg viewBox="0 0 140 170"><rect x="10" y="4" width="7" height="164" rx="3" fill="#c9ccd3"/><circle cx="13.5" cy="5" r="6" fill="#f2b632"/><path d="M17 12 C 50 4, 80 24, 132 12 L132 86 C 80 98, 50 78, 17 86Z" fill="#f26522"/><path d="M17 12 C 50 4, 80 24, 132 12 L132 22 C 80 34, 50 14, 17 22Z" fill="#ff8a4c" opacity=".6"/><text x="74" y="46" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="19" fill="#0a0a0b">ONE ORANGE</text><text x="74" y="70" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="22" fill="#0a0a0b">ARMY</text></svg>',
    vortilix: "<svg viewBox='0 0 240 300' aria-hidden='true'><defs><linearGradient id='vx' x1='0' x2='0' y1='0' y2='1'><stop offset='0' stop-color='#35bef4'/><stop offset='1' stop-color='#d8341b'/></linearGradient></defs><ellipse cx='120' cy='282' rx='70' ry='10' fill='rgba(0,0,0,.45)'/><rect x='96' y='20' width='48' height='34' rx='6' fill='#1b1b1f' stroke='#ffb000' stroke-width='3'/><path d='M92 54 H148 L160 88 V262 Q160 276 146 276 H94 Q80 276 80 262 V88Z' fill='url(#vx)'/><rect x='80' y='130' width='80' height='84' fill='#0a0a0b'/><text x='120' y='166' text-anchor='middle' font-family='Anton,Impact,sans-serif' font-size='21' fill='#f5f2ee' letter-spacing='1'>VOLTIX</text><text x='120' y='192' text-anchor='middle' font-family='Space Mono,monospace' font-size='10' fill='#ffb000'>FOCUS SHOT</text><path d='M100 70 Q108 100 100 118' stroke='rgba(255,255,255,.35)' stroke-width='5' fill='none' stroke-linecap='round'/></svg>",
    tablet: "<svg viewBox='0 0 150 120'><path d='M62 106 L56 118 H94 L88 106Z' fill='#2b2d35'/><rect x='4' y='4' width='142' height='104' rx='10' fill='#16171c' stroke='#3a3d47' stroke-width='3'/><rect x='12' y='12' width='126' height='88' rx='4' fill='#F5F2EE'/><path d='M12 16 a4 4 0 0 1 4 -4 H134 a4 4 0 0 1 4 4 V28 H12Z' fill='#22b7f2'/><text x='20' y='24' font-family='Arial,sans-serif' font-weight='700' font-size='9' fill='#fff'>MEET2TRACKER</text><rect x='20' y='36' width='11' height='11' rx='2' fill='none' stroke='#22b7f2' stroke-width='2'/><path d='M22 42 l3 3 l5 -6' stroke='#22b7f2' stroke-width='2' fill='none'/><rect x='38' y='39' width='58' height='5' rx='2' fill='#1f2a44'/><rect x='104' y='39' width='26' height='5' rx='2' fill='#9aa0aa'/><rect x='20' y='54' width='11' height='11' rx='2' fill='none' stroke='#22b7f2' stroke-width='2'/><path d='M22 60 l3 3 l5 -6' stroke='#22b7f2' stroke-width='2' fill='none'/><rect x='38' y='57' width='58' height='5' rx='2' fill='#1f2a44'/><rect x='104' y='57' width='26' height='5' rx='2' fill='#9aa0aa'/><rect x='20' y='72' width='11' height='11' rx='2' fill='none' stroke='#22b7f2' stroke-width='2'/><path d='M22 78 l3 3 l5 -6' stroke='#22b7f2' stroke-width='2' fill='none'/><rect x='38' y='75' width='58' height='5' rx='2' fill='#1f2a44'/><rect x='104' y='75' width='26' height='5' rx='2' fill='#9aa0aa'/></svg>",
    vinyl: "<svg viewBox='0 0 160 116'><circle cx='104' cy='60' r='52' fill='#111114'/><circle cx='104' cy='60' r='44' fill='none' stroke='#2c2c30' stroke-width='1.2'/><circle cx='104' cy='60' r='38' fill='none' stroke='#2c2c30' stroke-width='1.2'/><circle cx='104' cy='60' r='32' fill='none' stroke='#2c2c30' stroke-width='1.2'/><circle cx='104' cy='60' r='26' fill='none' stroke='#2c2c30' stroke-width='1.2'/><circle cx='104' cy='60' r='16' fill='#f2b632'/><circle cx='104' cy='60' r='3' fill='#111'/><rect x='4' y='8' width='104' height='104' rx='4' fill='#22b7f2'/><rect x='4' y='8' width='104' height='104' rx='4' fill='none' stroke='rgba(0,0,0,.25)' stroke-width='3'/><path d='M44 74 V38 l30 -6 v34' fill='none' stroke='#0a0a0b' stroke-width='6' stroke-linejoin='round'/><circle cx='38' cy='76' r='8' fill='#0a0a0b'/><circle cx='68' cy='68' r='8' fill='#0a0a0b'/><text x='56' y='102' text-anchor='middle' font-family='Anton,Impact,sans-serif' font-size='15' fill='#0a0a0b' letter-spacing='1'>VAADYLE</text></svg>",
    ashta: "<svg viewBox='0 0 170 114'><polygon points='26,26 144,26 166,98 4,98' fill='#e9d7b5' stroke='#8a5330' stroke-width='4' stroke-linejoin='round'/><path d='M49.6 26.0L36.4 98.0M21.6 40.4L148.4 40.4M73.2 26.0L68.8 98.0M17.2 54.8L152.8 54.8M96.8 26.0L101.2 98.0M12.8 69.2L157.2 69.2M120.4 26.0L133.6 98.0M8.4 83.6L161.6 83.6' stroke='#8a5330' stroke-width='1.6'/><path d='M76.7 58.4L93.5 65.6M93.3 58.4L76.5 65.6M77.8 29.6L92.5 36.8M92.2 29.6L77.5 36.8M75.7 87.2L94.6 94.4M94.3 87.2L75.4 94.4M21.6 58.4L36.7 65.6M38.1 58.4L19.6 65.6M131.9 58.4L150.4 65.6M148.4 58.4L133.3 65.6' stroke='#d8341b' stroke-width='1.8' stroke-linecap='round'/><circle cx='29.0' cy='59.0' r='4.5' fill='#22b7f2' stroke='#0a0a0b' stroke-width='1'/><circle cx='85.0' cy='30.2' r='4.5' fill='#2b5cf0' stroke='#0a0a0b' stroke-width='1'/><circle cx='141.0' cy='59.0' r='4.5' fill='#22b7f2' stroke='#0a0a0b' stroke-width='1'/><circle cx='85.0' cy='87.8' r='4.5' fill='#2b5cf0' stroke='#0a0a0b' stroke-width='1'/><g transform='translate(40 104) rotate(-10)'><ellipse rx='6' ry='4' fill='#fbf6ec' stroke='#b9a88a' stroke-width='1'/><path d='M-4 0 H4' stroke='#8a7656' stroke-width='1.4'/></g><g transform='translate(56 106) rotate(15)'><ellipse rx='6' ry='4' fill='#fbf6ec' stroke='#b9a88a' stroke-width='1'/><path d='M-4 0 H4' stroke='#8a7656' stroke-width='1.4'/></g><g transform='translate(124 105) rotate(-20)'><ellipse rx='6' ry='4' fill='#fbf6ec' stroke='#b9a88a' stroke-width='1'/><path d='M-4 0 H4' stroke='#8a7656' stroke-width='1.4'/></g><g transform='translate(140 103) rotate(8)'><ellipse rx='6' ry='4' fill='#fbf6ec' stroke='#b9a88a' stroke-width='1'/><path d='M-4 0 H4' stroke='#8a7656' stroke-width='1.4'/></g></svg>",
    binders: "<svg viewBox='0 0 264 150'><rect x='8' y='14' width='38' height='128' rx='4' fill='#22b7f2' stroke='rgba(0,0,0,.35)' stroke-width='2'/><rect x='15' y='30' width='24' height='40' rx='3' fill='#F5F2EE'/><text x='27' y='60' text-anchor='middle' font-family='Anton,Impact,sans-serif' font-size='22' fill='#0a0a0b'>A</text><circle cx='27' cy='120' r='6' fill='none' stroke='rgba(0,0,0,.4)' stroke-width='3'/><rect x='50' y='20' width='38' height='122' rx='4' fill='#1f2a44' stroke='rgba(0,0,0,.35)' stroke-width='2'/><rect x='57' y='36' width='24' height='40' rx='3' fill='#F5F2EE'/><text x='69' y='66' text-anchor='middle' font-family='Anton,Impact,sans-serif' font-size='22' fill='#0a0a0b'>M</text><circle cx='69' cy='120' r='6' fill='none' stroke='rgba(0,0,0,.4)' stroke-width='3'/><rect x='92' y='12' width='38' height='130' rx='4' fill='#f2b632' stroke='rgba(0,0,0,.35)' stroke-width='2'/><rect x='99' y='28' width='24' height='40' rx='3' fill='#F5F2EE'/><text x='111' y='58' text-anchor='middle' font-family='Anton,Impact,sans-serif' font-size='22' fill='#0a0a0b'>T</text><circle cx='111' cy='120' r='6' fill='none' stroke='rgba(0,0,0,.4)' stroke-width='3'/><rect x='134' y='18' width='38' height='124' rx='4' fill='#e9e1d3' stroke='rgba(0,0,0,.35)' stroke-width='2'/><rect x='141' y='34' width='24' height='40' rx='3' fill='#F5F2EE'/><text x='153' y='64' text-anchor='middle' font-family='Anton,Impact,sans-serif' font-size='22' fill='#0a0a0b'>S</text><circle cx='153' cy='120' r='6' fill='none' stroke='rgba(0,0,0,.4)' stroke-width='3'/><rect x='176' y='14' width='38' height='128' rx='4' fill='#d8341b' stroke='rgba(0,0,0,.35)' stroke-width='2'/><rect x='183' y='30' width='24' height='40' rx='3' fill='#F5F2EE'/><text x='195' y='60' text-anchor='middle' font-family='Anton,Impact,sans-serif' font-size='22' fill='#0a0a0b'>I</text><circle cx='195' cy='120' r='6' fill='none' stroke='rgba(0,0,0,.4)' stroke-width='3'/><rect x='218' y='22' width='38' height='120' rx='4' fill='#2b5cf0' stroke='rgba(0,0,0,.35)' stroke-width='2'/><rect x='225' y='38' width='24' height='40' rx='3' fill='#F5F2EE'/><text x='237' y='68' text-anchor='middle' font-family='Anton,Impact,sans-serif' font-size='22' fill='#0a0a0b'>C</text><circle cx='237' cy='120' r='6' fill='none' stroke='rgba(0,0,0,.4)' stroke-width='3'/><g transform='translate(238 22) rotate(12)'><circle r='18' fill='#f2b632' stroke='#0a0a0b' stroke-width='2'/><text y='8' text-anchor='middle' font-family='Anton,Impact,sans-serif' font-size='22' fill='#0a0a0b'>A</text></g></svg>",
    paddle: '<svg viewBox="0 0 80 160"><rect x="34" y="70" width="12" height="86" rx="5" fill="#6b3a1d"/><circle cx="40" cy="42" r="36" fill="#F5F2EE" stroke="#08090B" stroke-width="3"/><text x="40" y="56" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="38" fill="#22b7f2">01</text></svg>'
  };
  var svgIn = function (k) { return SVG[k].replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, ''); };
  SVG.venture = '<svg viewBox="0 0 190 140"><g transform="translate(4 18)">' + svgIn('bag') + '</g><g transform="translate(104 2) scale(.46)">' + svgIn('vortilix') + '</g></svg>';
  SVG.apps = '<svg viewBox="0 0 120 180"><rect x="8" y="4" width="104" height="172" rx="18" fill="#16171c" stroke="#3a3d47" stroke-width="3"/><rect x="17" y="22" width="86" height="134" rx="6" fill="#0b1626"/><rect x="48" y="10" width="24" height="5" rx="2.5" fill="#2b2d35"/>'
    + '<rect x="26" y="34" width="30" height="30" rx="8" fill="#22b7f2"/><path d="M33 49l5 5 10-11" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'
    + '<rect x="64" y="34" width="30" height="30" rx="8" fill="#f2b632"/><path d="M75 57V41l12-3v15" stroke="#0a0a0b" stroke-width="3.5" fill="none"/><circle cx="72" cy="57" r="3.5" fill="#0a0a0b"/><circle cx="84" cy="54" r="3.5" fill="#0a0a0b"/>'
    + '<rect x="26" y="74" width="30" height="30" rx="8" fill="#e9d7b5"/><path d="M36 74v30M46 74v30M26 84h30M26 94h30" stroke="#8a5330" stroke-width="2"/><path d="M38 86l6 6M44 86l-6 6" stroke="#d8341b" stroke-width="2"/>'
    + '<rect x="64" y="74" width="30" height="30" rx="8" fill="none" stroke="#3a3d47" stroke-width="2" stroke-dasharray="4 3"/><path d="M79 82v14M72 89h14" stroke="#3a3d47" stroke-width="2.5"/>'
    + '<text x="60" y="138" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="15" fill="#f3e9df" letter-spacing="1">3 APPS</text></svg>';
  SVG.shoe = '<svg viewBox="0 0 160 100"><ellipse cx="82" cy="93" rx="72" ry="4.5" fill="rgba(0,0,0,.35)"/><path d="M14 74 C11 66 15 59 25 57 L56 51 C68 47 80 39 89 31 L95 22 C97 18 104 18 107 21 L111 30 C117 34 127 34 134 29 C141 25 148 29 149 38 L151 74 Z" fill="#1f2a4d"/><path d="M14 74 C11 66 15 59 25 57 L36 55 C33 62 33 69 35 74 Z" fill="#2c3a66"/><path d="M127 74 C124 58 128 42 136 31 C142 26 148 30 149 38 L151 74 Z" fill="#2c3a66"/><path d="M95 22 C97 18 104 18 107 21 L111 30 C106 32 100 31 96 28 Z" fill="#3a4a80"/><path d="M108 27 C116 34 128 34 138 29" stroke="#111733" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M56 53 C70 48 82 40 92 30" stroke="#151b33" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M60 47 L66 55 M68 42 L75 50 M76 37 L83 45 M84 32 L91 40" stroke="#f4f1ea" stroke-width="3" stroke-linecap="round"/><path d="M42 68 C66 66 96 60 122 47" stroke="#d8341b" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="141" y="25" width="6" height="11" rx="2" fill="#d8341b" transform="rotate(12 144 30)"/><path d="M9 74 H153 C154 81 150 86 142 86 H22 C14 86 8 81 9 74 Z" fill="#f4f1ea" stroke="#c9ccd3" stroke-width="1.5"/><path d="M14 80 H150" stroke="#d8341b" stroke-width="2.5"/><path d="M20 86 H144 C142 89 138 90 134 90 H28 C24 90 21 89 20 86 Z" fill="#3a3a40"/><path d="M34 90 V87 M52 90 V87 M70 90 V87 M88 90 V87 M106 90 V87 M124 90 V87" stroke="#5a5a62" stroke-width="2"/></svg>';
  SVG.sslpass = '<svg viewBox="0 0 120 190"><path d="M40 0 L60 70 L80 0" fill="none" stroke="#1f6fd1" stroke-width="9"/><rect x="50" y="62" width="20" height="16" rx="3" fill="#9aa0aa"/><rect x="14" y="74" width="92" height="112" rx="10" fill="#14213d" stroke="#2b2d35" stroke-width="3"/><rect x="14" y="74" width="92" height="40" rx="10" fill="#22b7f2"/><rect x="14" y="100" width="92" height="14" fill="#22b7f2"/><text x="60" y="106" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="27" fill="#fff">SSL’27</text><rect x="22" y="134" width="76" height="34" rx="17" fill="#F5F2EE"/><text x="60" y="159" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="21" fill="#14213d" letter-spacing="1">INTERN</text></svg>';
  SVG.belt = '<svg viewBox="0 0 200 160"><path d="M10 60 Q100 40 190 60 L190 84 Q100 64 10 84Z" fill="#8a1f1f"/><path d="M10 60 Q100 40 190 60" stroke="#b33434" stroke-width="3" fill="none"/><path d="M86 52 L114 52 L118 92 L82 92Z" fill="#6a1414"/><path d="M90 88 L66 150 L82 150 L100 96Z" fill="#8a1f1f"/><path d="M110 88 L134 150 L118 150 L100 96Z" fill="#8a1f1f"/><rect x="66" y="140" width="16" height="10" fill="#2a0a0a"/><rect x="118" y="140" width="16" height="10" fill="#2a0a0a"/></svg>';
  SVG.ncc = '<svg viewBox="0 0 150 140"><rect x="6" y="6" width="138" height="100" rx="4" fill="#8a5330"/><rect x="14" y="14" width="122" height="84" fill="#F5F2EE"/><rect x="14" y="14" width="122" height="8" fill="#c8102e"/><rect x="14" y="22" width="122" height="8" fill="#1d2f6f"/><rect x="14" y="30" width="122" height="8" fill="#5bb4e5"/><text x="62" y="80" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="38" fill="#1d2f6f" letter-spacing="1">NCC</text><path d="M100 96 l-8 36 l12 -8 l8 12 l4 -38z" fill="#d8341b"/><circle cx="110" cy="86" r="19" fill="#f2b632" stroke="#c98f1c" stroke-width="3"/><path d="M110 74 l3.6 7.4 8.1 1.2 -5.9 5.7 1.4 8.1 -7.2 -3.8 -7.2 3.8 1.4 -8.1 -5.9 -5.7 8.1 -1.2z" fill="#fff"/></svg>';
  SVG.idcard = '<svg viewBox="0 0 120 190"><path d="M40 0 L60 70 L80 0" fill="none" stroke="#22b7f2" stroke-width="9"/><rect x="50" y="62" width="20" height="16" rx="3" fill="#9aa0aa"/><rect x="14" y="74" width="92" height="112" rx="10" fill="#F5F2EE" stroke="#2b2d35" stroke-width="3"/><rect x="14" y="74" width="92" height="34" rx="10" fill="#22b7f2"/><rect x="14" y="96" width="92" height="12" fill="#22b7f2"/><circle cx="60" cy="130" r="15" fill="#1f2a44"/><circle cx="60" cy="125" r="6" fill="#F5F2EE"/><path d="M49 140 a11 9 0 0 1 22 0" fill="#F5F2EE"/><rect x="30" y="154" width="60" height="6" rx="3" fill="#1f2a44"/><rect x="38" y="166" width="44" height="5" rx="2.5" fill="#9aa0aa"/><text x="60" y="100" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="20" fill="#fff" letter-spacing="1">INTERN</text></svg>';
  SVG.certframe = '<svg viewBox="0 0 150 140"><rect x="6" y="6" width="138" height="100" rx="4" fill="#8a5330"/><rect x="14" y="14" width="122" height="84" fill="#F5F2EE"/><rect x="30" y="26" width="90" height="7" rx="3" fill="#1f2a44"/><rect x="40" y="42" width="70" height="4" rx="2" fill="#9aa0aa"/><rect x="34" y="52" width="82" height="4" rx="2" fill="#9aa0aa"/><rect x="44" y="62" width="62" height="4" rx="2" fill="#9aa0aa"/><path d="M100 96 l-8 36 l12 -8 l8 12 l4 -38z" fill="#d8341b"/><circle cx="108" cy="88" r="17" fill="#f2b632" stroke="#c98f1c" stroke-width="3"/><path d="M100 88 l6 6 l10 -12" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  SVG.beyond = '<svg viewBox="0 0 200 150"><g transform="translate(0 40) scale(.8)">' + svgIn('notebook') + '</g><g transform="translate(112 0) scale(.78)">' + svgIn('clipboard') + '</g></svg>';
  var CERTS_HTML = (function () {
    var ibm = [['What is Data Science?', 'GMTYDWHUAJGJ'], ['Tools for Data Science', '45SHMAXSBZ96'], ['Data Science Methodology', 'QR3PQE5XLM3N'], ['Python for Data Science, AI & Development', '92NQBLSQN6TT'], ['Python Project for Data Science', '7LYQHYNYSLWM']];
    var card = function (art, tag, name, sub, full) { return '<' + (full ? 'button type="button" data-cert="' + full + '" data-cname="' + name + '" data-ctag="' + tag + '"' : 'div') + ' class="deck cert"><span class="cert-art">' + art + '</span><span class="mono">' + tag + '</span><b>' + name + '</b><small>' + sub + (full ? ' · <em>view ↗</em>' : '') + '</small></' + (full ? 'button' : 'div') + '>'; };
    return '<div class="decks certs">'
      + card('<b class="gre">328</b>', 'Test · Oct 2025', 'GRE General Test', 'Quant 165 · Verbal 163')
      + card('<img src="/srh/media/projects/certs/google-ads-search.webp" alt="Google Ads Search Certification" loading="lazy">', 'Google · Jun 2023', 'Google Ads Search', 'Building and optimising Search campaigns', '/srh/media/projects/certs/google-ads-search.webp')
      + card('<img src="/srh/media/projects/certs/google-ads-display.webp" alt="Google Ads Display Certification" loading="lazy">', 'Google · Jun 2023', 'Google Ads Display', 'Building and optimising Display campaigns', '/srh/media/projects/certs/google-ads-display.webp')
      + card('<img src="/srh/media/projects/certs/mycaptain.webp" alt="MyCaptain Digital Marketing Pro certificate" loading="lazy">', 'MyCaptain · Nov 2022 cohort', 'Digital Marketing Pro', '4 months: SEO, social media, Meta and Google ads', '/srh/media/projects/certs/mycaptain.webp')
      + '<a class="deck cert" href="https://portal.bloombergforeducation.com/certificates/Tzw7zJTBorZHnyxkRcoKu7MP" target="_blank" rel="noopener"><span class="cert-art cert-bb"><b>Bloomberg</b><small>Finance Fundamentals</small></span><span class="mono">Bloomberg for Education · Nov 2026</span><b>Bloomberg Finance Fundamentals</b><small>Finance and investing basics · verify ↗</small></a>'
      + '<div class="deck cert cert-ibm"><span class="mono">IBM via Coursera · Jan–Feb 2022</span><b>Data science, 5 courses</b><ul>' + ibm.map(function (x) { return '<li><a href="https://coursera.org/verify/' + x[1] + '" target="_blank" rel="noopener">' + x[0] + ' <span>verify ↗</span></a></li>'; }).join('') + '</ul></div>'
      + '</div>';
  })();
  var ROOM = [
    { obj: 'hanging', left: 5, top: 2.2, w: 11, label: 'About me', cat: 'personal', kicker: 'About', title: 'Anudeep Gupta.',
      text: 'Hyderabad ka ladka and founding-cohort student of Sports Management & Gaming at Masters’ Union. I speak English, Telugu and Hindi, with some Tamil. Off the field: SS Rajamouli films on repeat.', nums: [['1 of 8', 'SMG Club core committee'], ['4', 'languages']], role: 'Open to commercial analyst roles in sponsorship, merchandise and fan revenue.', link: '/me/docs/resume-analyst.pdf?v=23', linkText: 'Open my resume', img: '/srh/media/photos/about-mic.webp?v=2' },
    { obj: 'flag', left: 21, top: 4.5, w: 9, label: 'One Orange Army', cat: 'strategy', title: 'One Orange Army, three seasons', page: 'one-orange-army' },
    { obj: 'tv', left: 38, top: 2.2, w: 24, label: 'IPL auction draft', cat: 'events', kicker: 'Events · SMG Club', title: 'An auction students asked to repeat.', text: 'An IPL auction for the Masters’ Union SMG Club. Ten student teams planned their budgets around live bidding and surprise wildcards, like a star player ruled out injured mid-auction. It ran on time and within its ₹5K budget. Masters’ Union’s Student Union President rated it the best event across the 13 student clubs, and students asked us to run another.', nums: [['Top', 'event of MU’s 13 clubs, per the Student Union President'], ['Repeat', 'event requested by students'], ['60', 'students, 10 teams']], role: 'My role: ran it end to end.', video: '/srh/media/video/auction.mp4?v=2', poster: '/srh/media/photos/auction-draft.webp' },
    { obj: 'board', left: 69, top: 6, w: 14, label: 'Astralis', cat: 'strategy', kicker: 'Esports strategy · Masters’ Union, Term 1', title: 'Rebuilding an esports empire.',
      text: 'A strategic analysis of Astralis: why a famous esports team was losing money, and a turnaround built on an asset-light model, D2C membership and an India creator plan.', nums: [['DKK 5.4M', '2024 EBITDA loss at Astralis Nexus, the club’s venue'], ['Solo', 'project']], role: 'My role: financial diagnosis, turnaround model and India creator go-to-market.' },
    { obj: 'laptop', left: 2, bottom: 47.8, w: 13, label: 'Consulting', cat: 'strategy', kicker: 'Work · The Business Research Company', title: 'The research desk.',
      text: 'Nearly 3 years as an associate consultant: 55+ market research reports across 10 industries and 5 regions. I proposed a green hydrogen database that TBRC turned into a new product, bought by 12 clients at $12K each. I proposed an automated drafting workflow that doubled weekly output from 2 to 4, and cut report delivery from 7 to 2–3 business days. I also ran first-level QC on every report and wrote proposal sample pages for 500–600 reports for the sales team.', nums: [['12', 'clients for my database, at $12K each'], ['7 → 2–3', 'business days to deliver a report'], ['2 → 4', 'reports a week, my workflow']], role: 'My role: researched, wrote and QC’d reports; proposed the database and the workflow.', img: '/srh/media/photos/blazer-angle.webp' },
    { obj: 'notebook', left: 16.5, bottom: 47.8, w: 9.5, label: 'goSTOPS', cat: 'strategy', kicker: 'Hostels · goSTOPS live challenge', nums: [['Top 5', 'of 93 teams']], title: 'Filling hostels in the off-season', page: 'gostops-off-season' },
    { obj: 'kettlebell', left: 28.5, bottom: 47.8, w: 5.5, label: 'HYROX Delhi', cat: 'events', kicker: 'Events · HYROX Delhi 2026', title: 'Where the crowd is.',
      text: 'At HYROX Delhi (10,500 athletes over three days), I volunteered and took charge of the Masters’ Union zone, 7 AM to 9 PM each day. We handed out 8,000+ finisher goodies bags, about 80% of all athletes. The personalised time tags were being typed up from AI-read photos of scorecards, and about 100 came out wrong. I fixed them on the spot from athletes’ own timestamp photos, then pushed to switch to HYROX’s official timing data. From day two, wrong tags dropped to zero. At peak, I moved volunteers between stations so queues of 80–100 athletes cleared in 10–15 minutes.', nums: [['8,000+', 'goodies bags, ~80% of athletes'], ['10,500', 'athletes over 3 days'], ['~20', 'volunteers in the zone']], role: 'My role: volunteer who took charge of the Masters’ Union zone.', imgs: ['/srh/media/projects/hyrox-delhi/hall.webp', '/srh/media/video/hyrox.mp4', '/srh/media/projects/hyrox-delhi/course.webp', '/srh/media/projects/hyrox-delhi/finish.webp', '/srh/media/projects/hyrox-delhi/classof.webp', '/srh/media/projects/hyrox-delhi/venue.webp', '/srh/media/projects/hyrox-delhi/letters.webp'] },
    { obj: 'jersey', left: 37.5, bottom: 47.8, w: 11.5, label: 'NIVIA launch', cat: 'strategy', title: 'Launching the India jersey', page: 'nivia-india-jersey' },
    { obj: 'shoe', label: 'one8', cat: 'strategy', kicker: 'Go-to-market · one8 × Masters’ Union, Dec 2026 · Top 8 of 60 teams', title: 'The one8 Proving Ground.', text: 'One8 asked how to grow its Training line, about 15% of revenue next to ~70% lifestyle. Big brands test shoes in secret, so we proposed the opposite: a standing squad of everyday hybrid athletes, the HYROX crowd who run and lift every week, wear-testing one8 shoes before launch and in public. It starts as a ₹6L, 90-day Delhi NCR pilot around HYROX Noida in January 2027, with clear go/stop targets and two fallback plans.', nums: [['₹6L', '90-day pilot, 100 athletes'], ['₹6–15 Cr', 'a year: the HYROX beachhead (computed)'], ['10', 'hybrid athletes polled; 9 use 2+ pairs']], role: 'My role: did the research and sourcing, ran the athlete poll, built the commercial model and designed the full deck (team of 4; teammates reviewed). My team finished Top 8 of 60.', imgs: ['/srh/media/projects/one8-proving-ground/thumb.webp?v=1796978929', '/srh/media/projects/one8-proving-ground/loop.webp?v=1796978929', '/srh/media/projects/one8-proving-ground/commercial.webp?v=1796978929', '/srh/media/projects/one8-proving-ground/pilot.webp?v=1796978929'], link: '/srh/media/docs/one8-proving-ground.pdf?v=1796978929' },
    { obj: 'clipboard', left: 52, bottom: 47.8, w: 6, label: 'Pepperfry', cat: 'strategy', kicker: 'Consumer behaviour · Pepperfry', title: 'Scouting the shopper.',
      text: 'A Furniture Experience Index across 19 brands and 7 touchpoints, from 19 store visits and 30 customer interviews. Pepperfry ranked #6 of 19.', nums: [['19', 'stores visited'], ['30', 'interviews'], ['73.0', 'Pepperfry score vs 66.5 average']], role: 'My role: ran the mystery shopping and customer interviews, and built the index scoring (team project).', link: '/srh/media/docs/pepperfry-odc.pdf' },
    { obj: 'trophy', left: 61, bottom: 47.8, w: 5, label: 'Esports', cat: 'personal', kicker: 'Player · Valorant and Counter-Strike', title: 'In-game leader.',
      text: 'I played Valorant and Counter-Strike competitively as in-game leader with TITANS IBS. At Arena Sports Club, the official sports club of IBS Hyderabad, my team won the Valorant event and finished runner-up in CS:GO (2020–21).', nums: [['Winner', 'Valorant, Arena Sports Club'], ['Runner-up', 'CS:GO, Arena Sports Club']], role: 'My role: player and in-game leader.',
      imgs: ['/srh/media/photos/titans-jersey.webp?v=1795960848', '/srh/media/projects/esports/cert-valorant.webp', '/srh/media/projects/esports/cert-csgo.webp'] },
    { obj: 'belt', label: 'Kung Fu', cat: 'personal', kicker: 'Fighter · Kung Fu · 2015', title: 'Maroon belt.',
      text: 'I hold a maroon belt in Shaolin Kung Fu from New Lion Martial Arts Academy, Hyderabad, promoted in February 2015 after an exam at my school, St. Martin’s. Years of training taught me discipline, and that the work no one sees is what shows up on the day.', nums: [['Maroon', 'belt in Kung Fu'], ['2015', 'promoted, New Lion Martial Arts Academy']], img: '/srh/media/projects/certs/cert-kungfu.webp?v=1796578491' },
    { obj: 'ncc', label: 'NCC', cat: 'personal', kicker: 'Cadet · National Cadet Corps · 2014', title: 'Annual Training Camp, 2014.',
      text: 'I was an NCC cadet with 33 Andhra Battalion NCC, Sangareddy, and attended the Combined Annual Training Camp from 30 June to 9 July 2014.', nums: [['10 days', 'Combined Annual Training Camp'], ['Cadet', '33 Andhra BN NCC, Sangareddy']], img: '/srh/media/projects/certs/cert-ncc.webp?v=1796578491' },
    { obj: 'headset', left: 69.5, bottom: 47.8, w: 9.5, label: 'TITANS IBS', cat: 'events', kicker: 'Community · TITANS IBS', title: 'Match nights, every week.',
      text: 'Coordinated the esports club’s tournaments, from brackets to match-night community. Moving promotion to college dashboards grew registrations about four times.', nums: [['10+', 'tournaments'], ['250+', 'participants'], ['9 → 40', 'registrations']], role: 'My role: event coordinator.' },
    { obj: 'racket', left: 84, bottom: 47.8, w: 7, label: 'Badminton', cat: 'personal', kicker: 'Player · Badminton', title: 'Telangana, on court.',
      text: 'I represented Telangana in national-level badminton as an under-19, after 3rd place in a District U16 tournament. I also hold a maroon belt in Kung Fu.', nums: [['U19', 'national level'], ['3rd', 'District U16']], role: 'What it gave me: I know how match day feels for a player, not only for a fan.', img: '/srh/media/photos/badminton.webp' },
    { row: 2, obj: 'bag', left: 5, bottom: 13, w: 8.5, label: 'The Better Store', cat: 'business', store: true },
    { row: 2, obj: 'vortilix', left: 15, bottom: 13, w: 8, label: 'Voltix', cat: 'business', kicker: 'Startup · Oct to Dec 2026', title: 'Voltix.', text: 'A nutraceutical focus shot I co-founded in the Masters’ Union Venture Initiation Program. We raised ₹10L from an angel investor and took it to pre-seed. I’m now an ex-co-founder.', nums: [['₹10L', 'raised from an angel investor'], ['3', 'co-founders']], role: 'My role: led marketing, pricing and go-to-market.' },
    { row: 2, obj: 'tablet', left: 29.5, bottom: 13, w: 10.5, label: 'Meet2Tracker', cat: 'ai', kicker: 'AI product · launched 15 Nov 2026', title: 'Meet2Tracker.', text: 'Paste a meeting transcript and get a task tracker with owners and deadlines. I ran the launch on ₹0: a plan, two videos and five channels. Day one: about 680 views, no signups yet.', nums: [['₹0', 'launch budget'], ['~680', 'views on day one']], role: 'Built with Darshan Kulkarni; I ran the launch. The app takes a moment to load.', link: 'https://meet2tracker.app', linkText: 'Visit meet2tracker.app' },
    { row: 2, obj: 'vinyl', left: 42, bottom: 13, w: 10.5, label: 'Vaadyle', cat: 'ai', kicker: 'Built with AI tools · daily music puzzle', title: 'Vaadyle.', text: 'An Indian-music daily puzzle. Everyone gets the same song, revealed one instrument at a time, with streaks and a share card, like Wordle.', nums: [['Daily', 'one song for everyone'], ['Stems', 'every song split by instrument']], role: 'I built the game and the landing page, and split every song into stems.', link: 'https://vaadyle.lovable.app', linkText: 'Play Vaadyle' },
    { row: 2, obj: 'ashta', left: 54.5, bottom: 13, w: 10.5, label: 'Ashta Chamma', cat: 'ai', kicker: 'Built with AI tools · browser game', title: 'Ashta Chamma.', text: 'The ancient Indian board game, a lot like Ludo, rebuilt so anyone can play it in the browser.', nums: [['Online', 'the board game, playable in the browser']], role: 'I built the game end to end.', link: 'https://ashta-chamma.lovable.app', linkText: 'Play Ashta Chamma' },
    { row: 2, obj: 'binders', left: 71, bottom: 13, w: 23, label: 'Decoding Business Models', cat: 'strategy', kicker: 'Strategy · Masters’ Union coursework', title: 'Six businesses. All graded A.', text: 'Decoding Business Models: six businesses my teams designed and pitched, one per business model. Tap a deck to open it.', decks: true },
    { obj: 'beyond', stack: true, label: 'Beyond sports', cat: 'strategy', kicker: 'Strategy · non-sports brands', title: 'Beyond sports.', text: 'Strategy for two brands outside sport: filling a hostel chain’s empty beds in the off-season, and scoring how furniture brands treat their shoppers. Tap one to open it.', group: ['goSTOPS', 'Pepperfry'] },
    { obj: 'clipboard', label: 'SRH teardown', cat: 'strategy', kicker: 'Commercial analysis · Sunrisers Hyderabad · Dec 2026', title: 'SRH sponsorship and merch teardown.', text: 'A commercial analysis of SRH’s sponsorship and merchandise: who is on the jersey, roughly what each spot is worth next to the top teams, and why fans buy copies instead of official kit, with a 7-sheet Excel model behind it. It sits inside my One Orange Army plan, which is shared on request.', role: 'My role: solo. Research, the Excel model and the write-up. Every estimate is labelled.', link: '/srh/case.html?p=one-orange-army', linkText: 'Unlock with PIN' },
    { obj: 'sslpass', label: 'SSL', cat: 'events', kicker: 'Internship · School Sports League · now', title: 'Interning at the School Sports League.', text: 'I’m currently interning at the School Sports League (SSL’27), an inter-school sports league hosted by Masters’ Union, working on sponsorships. one8 has come on board after our title-partnership pitch; the pitch quoted ₹1–2 Cr plus in-kind support (the final deal value isn’t public). The league is played in January 2027.', nums: [['one8', 'on board as a partner'], ['₹1–2 Cr', 'what our pitch quoted, plus in-kind'], ['Jan 2027', 'SSL’27 is played']] },
    { obj: 'idcard', label: 'Examate', cat: 'strategy', kicker: 'Internship · Examate, Hyderabad · May–Jul 2021', title: 'Business development intern.', text: 'I ran 2 social media campaigns for Examate’s CAT and JEE courses and converted 10 students from 70+ qualified leads. I also recruited 5 interns through screening and phone interviews.', nums: [['70+', 'qualified leads'], ['10', 'students enrolled'], ['+20%', 'team size, 5 interns hired']], role: 'My role: Business Development Intern.', img: '/srh/media/projects/internships/examate-cert.webp' },
    { obj: 'idcard', label: 'Unschool', cat: 'strategy', kicker: 'Internship · Unschool (online) · Dec 2020', title: 'Social media marketing intern.', text: 'A two-week online internship in the Unschool Community Program. I drove ₹45K+ in course sales from 40+ conversions and earned a Certificate of Excellence.', nums: [['₹45K+', 'in course sales'], ['40+', 'conversions']], role: 'My role: Social Media Marketing Intern.', img: '/srh/media/projects/internships/unschool-cert.webp' },
    { obj: 'idcard', label: 'IMUN', cat: 'strategy', kicker: 'Internship · International Model United Nations · 2021', title: 'Campus ambassador.', text: 'As an IMUN Campus Ambassador, I created digital content for its sustainability campaigns on the UN Sustainable Development Goals, and promoted IMUN’s online conferences.', nums: [], role: 'My role: Campus Ambassador Intern.' },
    { obj: 'idcard', label: 'Internships', cat: 'strategy', kicker: 'Work · internships before TBRC', title: 'Three internships, early.', text: 'Business development, social media marketing and campus outreach, all before my first full-time job. Tap one to open it.', group: ['Examate', 'Unschool', 'IMUN'] },
    { obj: 'certframe', label: 'Certifications', cat: 'strategy', kicker: 'Learning · tests and certificates', title: 'Always learning.', text: 'Marketing, data and finance courses I took on my own, plus my GRE.', nums: [['328', 'GRE · Quant 165 · Verbal 163'], ['9', 'certificates: Google, IBM, Bloomberg, MyCaptain']], certs: true },
    { obj: 'venture', stack: true, label: 'Entrepreneurship', cat: 'business', kicker: 'Entrepreneurship · built from scratch', title: 'Two businesses, from zero.', text: 'A dropshipping store that sold ₹5L+ in 6 weeks, and a focus-shot startup that raised ₹10L. Tap one to open it.', group: ['The Better Store', 'Voltix'] },
    { obj: 'apps', label: 'Apps I built', cat: 'ai', kicker: 'Apps I built · with AI tools', title: 'Three apps, all live.', text: 'A meeting-to-task-tracker tool, a daily Indian-music puzzle and an online version of an ancient board game. Tap one to open it.', group: ['Meet2Tracker', 'Vaadyle', 'Ashta Chamma'] },
  ];
  var rlist = $('#room-list'), tvVid = null;
  // each group is one cupboard; each inner array is one shelf (rack) of items
  var WALLS = {
    L: [['Work', [['Consulting', 'SSL'], ['Internships']]], ['Strategy & research', [['Astralis', 'NIVIA launch', 'one8'], ['SRH teardown', 'Beyond sports']]]],
    B: [['The player', [['Badminton', 'Esports'], ['Kung Fu', 'NCC']]], ['', ['IPL auction draft', 'About me']], ['Fans & events', [['One Orange Army'], ['HYROX Delhi', 'TITANS IBS']]]],
    R: [['Learning', [['Decoding Business Models'], ['Certifications']]], ['Built by me', [['Entrepreneurship'], ['Apps I built']]]]
  };
  var SHORT = { 'Decoding Business Models': 'Business models', 'Internships': 'Early work', 'Certifications': 'Certificates',  'The Better Store': 'Better Store', 'IPL auction draft': 'IPL auction', 'NIVIA launch': 'NIVIA', 'Consulting': 'Consulting' };
  var byLabel = {}; ROOM.forEach(function (c) { byLabel[c.label] = c; });
  var openOf = function (c) { return function () { if (c.store) openCase(STORE); else if (c.page) openPage(c.page); else openCase(c); }; };
  var plateOf = function (pl) { return '<span class="lk-plate' + (/^[^\s\u00AD]{12,}$/.test(pl) ? ' long' : '') + '"><b>' + esc(pl) + '</b></span>'; };
  Object.keys(WALLS).forEach(function (w) {
    var wall = $('#lr-' + w);
    WALLS[w].forEach(function (g) {
      var grp = document.createElement('div'), row;
      if (!g[0]) {
        // the centre bay: auction TV over the About me locker
        grp.className = 'lr-grp lr-grp-tv'; grp.style.flexGrow = 3;
        grp.innerHTML = '<p class="lr-tag mono"></p><div class="lr-lks"></div>'; row = grp.querySelector('.lr-lks');
        g[1].forEach(function (lab) {
          var c = byLabel[lab]; if (!c) return;
          var b = document.createElement('button'); b.type = 'button';
          b.className = 'lk' + (c.obj === 'tv' ? ' lk-tv' : '');
          b.setAttribute('aria-label', c.label + ': open');
          var plate = plateOf(SHORT[lab] || lab);
          if (c.obj === 'tv') {
            b.innerHTML = plate + '<span class="lk-cub"><span class="tv-box"><video muted loop playsinline preload="none" poster="' + c.poster + '" data-src="' + c.video + '" aria-hidden="true"></video><span class="tv-live mono"><i class="live" aria-hidden="true"></i>Live · Auction night</span><span class="tv-cap"><b>I ran an IPL auction for 60 students.</b><span>Tap to watch →</span></span></span></span>';
            tvVid = b.querySelector('video');
          } else b.innerHTML = plate + '<span class="lk-cub"><i class="lk-rod" aria-hidden="true"></i>' + SVG[c.obj] + '</span><span class="lk-seat" aria-hidden="true"></span>';
          if (lab === 'About me') b.classList.add('lk-hero');
          b.dataset.cat = c.cat || '';
          b.addEventListener('click', openOf(c));
          row.appendChild(b);
        });
        wall.appendChild(grp); return;
      }
      // a cupboard: one name plate, racks of items, each item opens its own story
      var cols = Math.max.apply(null, g[1].map(function (r) { return r.length; }));
      grp.className = 'lr-grp'; grp.style.flexGrow = cols + 0.4;
      grp.innerHTML = '<p class="lr-tag mono"></p><div class="lr-lks"></div>'; row = grp.querySelector('.lr-lks');
      var cab = document.createElement('div'); cab.className = 'lk lk-cab'; cab.setAttribute('role', 'group'); cab.setAttribute('aria-label', g[0]); cab.style.setProperty('--cols', cols); cab.style.setProperty('--cabw', (cols * 104) + 'px');
      var cub = document.createElement('span'); cub.className = 'lk-cub lk-rack';
      cub.innerHTML = '<i class="lk-rod" aria-hidden="true"></i>';
      g[1].forEach(function (shelf) {
        var sh = document.createElement('span'); sh.className = 'lk-shelf';
        shelf.forEach(function (lab) {
          var c = byLabel[lab]; if (!c) return;
          var it = document.createElement('button'); it.type = 'button'; it.className = 'lk-item';
          it.setAttribute('aria-label', c.label + (c.page ? ': open the full case' : ': open'));
          it.innerHTML = SVG[c.obj] + '<small class="mono">' + esc(SHORT[lab] || lab) + '</small>';
          it.dataset.cat = c.cat || '';
          it.addEventListener('click', openOf(c));
          sh.appendChild(it);
        });
        cub.appendChild(sh);
      });
      cab.innerHTML = plateOf(g[0]);
      cab.appendChild(cub);
      cab.insertAdjacentHTML('beforeend', '<span class="lk-seat" aria-hidden="true"></span>');
      row.appendChild(cab);
      wall.appendChild(grp);
    });
  });
  ROOM.forEach(function (c) {
    if (c.group) return;
    var lb = document.createElement('button'); lb.type = 'button';
    lb.innerHTML = '<span class="mono">' + esc(c.label) + '</span><b>' + esc(c.store ? STORE.title : c.title) + '</b>';
    lb.dataset.cat = c.cat || '';
    lb.addEventListener('click', openOf(c));
    rlist.appendChild(lb);
  });
  // phones: start the swipeable room centred on the TV
  var sceneEl = $('#lr-stage'), tvBtn = $('.lk-tv');
  var centreTV = function () { if (sceneEl.scrollWidth > sceneEl.clientWidth + 4 && tvBtn) sceneEl.scrollLeft = tvBtn.getBoundingClientRect().left - sceneEl.getBoundingClientRect().left + sceneEl.scrollLeft + tvBtn.offsetWidth / 2 - sceneEl.clientWidth / 2; };
  centreTV(); addEventListener('load', centreTV);
  // 13 Dec perf: fetch the TV clip a screen early, and start it only once scrolling pauses (starting a video mid-scroll froze phones for ~0.15 s)
  if (tvVid && 'IntersectionObserver' in window && !RM) {
    var tvOn = false, tvT = null;
    var tvGo = function () { clearTimeout(tvT); tvT = setTimeout(function () { if (!tvOn) return; var p = tvVid.play(); if (p && p.catch) p.catch(function () {}); }, 260); };
    addEventListener('scroll', function () { if (tvOn && tvVid.paused) tvGo(); }, { passive: true });
    new IntersectionObserver(function (es) { if (es[0].isIntersecting && !tvVid.src) { tvVid.preload = 'auto'; tvVid.src = tvVid.dataset.src; } }, { rootMargin: '100% 0px' }).observe(tvVid);
    new IntersectionObserver(function (es) { es.forEach(function (e) { tvOn = e.isIntersecting; if (tvOn) { if (!tvVid.src) { tvVid.preload = 'auto'; tvVid.src = tvVid.dataset.src; } tvGo(); } else { clearTimeout(tvT); tvVid.pause(); } }); }, { threshold: .3 }).observe(tvVid);
  }
  // shelf labels: filter the room by kind of work
  $$('#room-cats button').forEach(function (chip) {
    chip.addEventListener('click', function () {
      var cat = chip.dataset.cat;
      $$('#room-cats button').forEach(function (x) { x.setAttribute('aria-pressed', String(x === chip)); });
      $$('#scene .lk:not(.lk-cab), #scene .lk-item, #room-list button').forEach(function (o) { o.classList.toggle('dim', cat !== 'all' && o.dataset.cat !== cat); });
    });
  });
  var lbtn = $('#room-list-btn');
  lbtn.addEventListener('click', function () { var on = rlist.classList.toggle('on'); lbtn.setAttribute('aria-expanded', String(on)); lbtn.querySelector('span').textContent = on ? 'Hide the list' : 'Show as a list'; if (window.ScrollTrigger) ScrollTrigger.refresh(); });
  var scene = $('#scene');
  scene.addEventListener('pointermove', function (e) { var r = scene.getBoundingClientRect(); scene.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100) + '%'); scene.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100) + '%'); });
  $$('.lk', scene).forEach(function (o, i) { o.style.transitionDelay = (i * 0.035) + 's'; });
  io([scene], function (el) { el.classList.add('in'); setTimeout(function () { $$('.lk', el).forEach(function (o) { o.style.transitionDelay = ''; }); }, 1600); }, { threshold: .2 });

  /* ============================ 7. GALLERY + LOGOS ============================ */
  var GAL = [
    ['/srh/media/photos/uppal-srh-kid.webp', 'At Uppal for a Sunrisers game, about 12 years ago', ''],
    ['/srh/media/photos/sport-india-2026.webp', 'Sport India Conference 2026, Vision 2036 panel, Bharat Mandapam', 'wide', '50% 40%'],
    ['/srh/media/photos/neel-shah.webp', 'With Neel Shah, CEO of Dream Sports Foundation, after his session at Masters’ Union', '', '50% 15%'],
    ['/srh/media/photos/viren-rasquinha.webp', 'With Viren Rasquinha, former India hockey captain, at Masters’ Union', ''],
    ['/srh/media/photos/hudle-ceo.webp?v=1795955506', 'With Suhail Narain, Founder and CEO of Hudle', ''],
    ['/srh/media/photos/pbks-coo.webp', 'With Saurabh Arora, COO of Punjab Kings', ''],
    ['/srh/media/photos/jsw-ceo.webp', 'With Divyanshu Singh Phogat, CEO of JSW Sports, at Masters’ Union', '', '50% 22%'],
    ['/srh/media/photos/one8-prashant-kohli.webp?v=1740', 'With Prashant Kohli, Brand Director for one8, at the Masters’ Union challenge', '', '50% 20%'],
    ['/srh/media/photos/iamgame-guest.webp', 'With K. Srinivas Rao, Head of Sports Group at Times of India, at I Am Game 2026', '', '50% 12%'],
    ['/srh/media/photos/iamgame-awards.webp?v=1795955506', 'Masters’ Union cohort at the EY I Am Game Sports Awards 2026', ''],
    ['/srh/media/photos/conclave-guest.webp', 'With Manish, VP, Commercial Partnerships at JioBLAST, at I Am Game 2026', '', '50% 15%'],
    ['/srh/media/photos/hyrox.webp', 'HYROX Delhi 2026, with the Masters’ Union team', ''],
    ['/srh/media/projects/better-store/stall-pratham.webp?v=1795955506', 'With Pratham Mittal, founder of Masters’ Union, at The Better Store stall', ''],
    ['/srh/media/photos/pro-panja.webp?v=1795955506', 'With Parvinn Dabass, owner of the Pro Panja League', ''],
    ['/srh/media/photos/smg-auction-team.webp', 'The SMG Club team after the IPL auction draft, with our guest auctioneer', ''],
    ['/srh/media/photos/nivia-jersey.webp?v=2', 'With the India football jersey, NIVIA live challenge', ''],
    ['/srh/media/photos/nivia-odc.webp', 'Presenting Team Desi Threads’ India jersey launch plan to NIVIA (Top 3 of 50)', 'wide', '50% 45%'],
    ['/srh/media/photos/nimish-raut.webp', 'With Nimish Raut, Global Head Esports: Partnerships & Special Projects, NODWIN Gaming', '', '50% 18%'],
    ['/srh/media/photos/smg-night.webp', 'Mentorship dinner with Karndeep Sharma, AVP Marketing at NODWIN Gaming', 'wide']
  ];
  /* real sizes up front, so the column layout doesn't reshuffle photos as they load (9 Dec) */
  var GDIM = {"/srh/media/photos/nivia-odc.webp": [1600, 1066], "/srh/media/photos/uppal-srh-kid.webp": [1280, 959], "/srh/media/photos/sport-india-2026.webp": [1280, 960], "/srh/media/photos/neel-shah.webp": [1050, 1400], "/srh/media/photos/viren-rasquinha.webp": [960, 1280], "/srh/media/photos/hudle-ceo.webp": [960, 1101], "/srh/media/photos/pbks-coo.webp": [960, 1280], "/srh/media/photos/jsw-ceo.webp": [900, 1200], "/srh/media/photos/one8-prashant-kohli.webp": [1100, 1467], "/srh/media/photos/iamgame-guest.webp": [960, 1280], "/srh/media/photos/iamgame-awards.webp": [720, 588], "/srh/media/photos/conclave-guest.webp": [960, 1280], "/srh/media/photos/hyrox.webp": [960, 1280], "/srh/media/projects/better-store/stall-pratham.webp": [720, 1037], "/srh/media/photos/pro-panja.webp": [562, 730], "/srh/media/photos/smg-auction-team.webp": [1280, 960], "/srh/media/photos/nivia-jersey.webp": [466, 768], "/srh/media/photos/nimish-raut.webp": [960, 1280], "/srh/media/photos/smg-night.webp": [960, 1280]};
  /* 13 Dec: the gallery is two film strips that run sideways non-stop (top one left, bottom one right) instead of a long grid.
     Hover pauses a strip; click or tap a photo to see it big with its caption. */
  (function () {
    var box = $('#gal-strips'); if (!box) return;
    var rows = [GAL.slice(0, 10), GAL.slice(10)];
    function item(g, i) {
      var d = GDIM[g[0].split('?')[0]] || [4, 3], ar = Math.max(0.78, Math.min(1.5, d[0] / d[1]));
      return '<figure class="gs-f" data-i="' + i + '" style="aspect-ratio:' + ar.toFixed(3) + '"><img data-src="' + g[0] + '" alt="' + esc(g[1]) + '" decoding="async" style="object-position:' + (g[3] || '50% 20%') + '"><figcaption><span>' + esc(g[1]) + '</span></figcaption></figure>';
    }
    box.innerHTML = rows.map(function (r, k) {
      var off = k ? 10 : 0, html = r.map(function (g, j) { return item(g, off + j); }).join('');
      return '<div class="gs-row' + (k ? ' rev' : '') + '"><div class="gs-track">' + html + html.replace(/<img /g, '<img aria-hidden="true" ').replace(/<figure /g, '<figure aria-hidden="true" ') + '</div></div>';
    }).join('');
    var tracks = $$('.gs-track', box);
    function speed() { var px = innerWidth < 761 ? 34 : 46; tracks.forEach(function (t) { t.style.setProperty('--dur', (t.scrollWidth / 2 / px).toFixed(1) + 's'); }); }
    speed(); addEventListener('resize', speed, { passive: true });
    var loaded = false, imgs = $$('img', box);
    new IntersectionObserver(function (e) {
      var vis = e[0].isIntersecting; box.classList.toggle('gs-off', !vis);
      if (vis && !loaded) { loaded = true; imgs.forEach(function (im) { im.src = im.getAttribute('data-src'); }); }
    }, { rootMargin: '120% 0px' }).observe(box);
    /* simple viewer */
    var lb = document.createElement('div'); lb.className = 'gs-lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Photo');
    lb.innerHTML = '<figure><img alt=""><figcaption></figcaption></figure><button class="gs-x" aria-label="Close">×</button>'; document.body.appendChild(lb);
    var last = null;
    function open(i) { var g = GAL[i]; if (!g) return; last = document.activeElement; $('img', lb).src = g[0]; $('img', lb).alt = g[1]; $('figcaption', lb).textContent = g[1]; lb.classList.add('on'); $('.gs-x', lb).focus(); }
    function close() { lb.classList.remove('on'); if (last && last.focus) last.focus(); }
    box.addEventListener('click', function (e) { var f = e.target.closest('.gs-f'); if (f) open(+f.getAttribute('data-i')); });
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('gs-x')) close(); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && lb.classList.contains('on')) close(); });
  })();
  /* ===== 60-second version: proof boxes rise in, numbers count up, "7 → 2–3" slides in (6 Dec) ===== */
  (function () {
    var ul = $('.tldr-proof'); if (!ul || RM) return;
    var lis = $$('li', ul), nums = [];
    lis.forEach(function (li, i) {
      var b = $('b', li); if (!b) return;
      li.style.transitionDelay = (i * 0.09) + 's';
      if (b.textContent.indexOf('→') > -1) { b.innerHTML = b.innerHTML.replace(/^(\s*\d+\s*)([\s\S]*)$/, '<span class="tp-a">$1</span><span class="tp-b">$2</span>'); return; }
      b.innerHTML = b.innerHTML.replace(/^([\d,]+)/, function (m) { nums.push(m); return '<span class="tp-n">' + m + '</span>'; });
    });
    var els = $$('.tp-n', ul);
    ul.classList.add('tp-ready');
    var done = false;
    function go() {
      if (done) return; done = true; ul.classList.add('tp-go');
      var t0 = performance.now(), D = 1400;
      (function step(t) {
        var k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 3);
        els.forEach(function (n, i) { var to = +nums[i].replace(/,/g, ''), fr = Math.round(to * 0.6), v = Math.round(fr + (to - fr) * e); n.textContent = nums[i].indexOf(',') > -1 ? v.toLocaleString('en-IN') : v; });
        if (k < 1) requestAnimationFrame(step); else els.forEach(function (n, i) { n.textContent = nums[i]; });
      })(t0);
    }
    new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { go(); o.disconnect(); } }, { threshold: 0.35 }).observe(ul);
  })();
  /* ===== gallery film reel: a curved strip of photo frames flies from deep background past the viewer as you scroll (6 Dec) ===== */
  (function () {
    var reel = $('#reel'), world = $('#reel-world'); if (!reel || !world || RM) return;
    /* wide photos only, so every frame shows the whole moment (6 Dec) */
    /* the reel shows the same photos as the gallery grid below it, so nothing swaps when the frames land (8 Dec) */
    var REEL = GAL.slice(0, 12).map(function (g) { return [g[0], g[3] || '50% 22%']; });
    var N = REEL.length, DS = 0.085, U0 = 0.5, U1 = 1.0 + (N - 1) * DS; /* last frame lands as the section ends, so the stage is never empty */
    world.innerHTML = REEL.map(function (r) { return '<div class="rf"><img data-src="' + r[0] + '" alt="" decoding="async" style="object-position:' + r[1] + '"></div>'; }).join('');
    var fr = $$('.rf', world); reel.classList.add('reel-on');
    var W, H, A, B, on = false, raf = 0;
    var P = 900;
    function size() { W = innerWidth; H = innerHeight; A = W * (W < 761 ? 0.5 : 0.44); B = H * (W < 761 ? 0.3 : 0.36); }
    /* screen-space spiral: frames leave from behind the headline, circle it once while growing, then fly past the edge */
    /* ends heading DOWN: the last quarter-turn lands at the bottom and the frames drop past the screen edge into the grid below */
    function path(s) { var th = Math.PI * 2 * 1.05 * s + Math.PI * 0.4, k = Math.pow(s, 0.85), z = -2300 + 2750 * s, m = (P - z) / P;
      var drop = Math.max(0, s - 0.72) / 0.28, X = A * k * Math.cos(th) * (1 - 0.55 * drop), Y = B * k * Math.sin(th) + H * 0.55 * drop * drop;
      return { x: X * m, y: Y * m, z: z, ry: -X / W * 70, rz: Math.cos(th) * 7 }; }
    /* eased: frames glide toward the scroll position instead of jumping with trackpad momentum (7 Dec) */
    var uNow = -1;
    function draw() {
      raf = 0; var r = reel.getBoundingClientRect();
      var p = Math.min(1, Math.max(0, -r.top / (r.height - H)));
      var uT = U0 + (U1 - U0) * p;
      if (uNow < 0 || !on) uNow = uT; else uNow += (uT - uNow) * 0.07;
      var u = uNow; if (on && Math.abs(uT - uNow) > 0.0008) raf = requestAnimationFrame(draw);
      for (var i = 0; i < N; i++) {
        var s = u - i * DS, f = fr[i];
        if (s < 0 || s > 1.04) { if (f._v) { f.style.opacity = 0; f._v = 0; } continue; }
        var q = path(s), o = Math.min(1, s * 6) * Math.min(1, (1.04 - s) * 8);
        f.style.transform = 'translate3d(' + q.x.toFixed(1) + 'px,' + q.y.toFixed(1) + 'px,' + q.z.toFixed(0) + 'px) rotateY(' + q.ry.toFixed(1) + 'deg) rotateZ(' + q.rz.toFixed(1) + 'deg)';
        f.style.opacity = o.toFixed(2); f._v = 1;
      }
    }
    function tick() { if (on && !raf) raf = requestAnimationFrame(draw); }
    size(); draw();
    addEventListener('resize', function () { size(); tick(); }, { passive: true });
    addEventListener('scroll', tick, { passive: true });
    new IntersectionObserver(function (e) { on = e[0].isIntersecting; tick(); }, { rootMargin: '200px 0px' }).observe(reel);
    /* decode the reel photos off the main thread a screen or so before the reel arrives, from either direction, so the first frames never stall the scroll (9 Dec) */
    var imgs = $$('img', world);
    /* 11 Dec: the photos only start downloading then too, so they no longer load (~1.3 MB) while the hero intro plays */
    var fetched = false;
    new IntersectionObserver(function (e) { if (!e[0].isIntersecting || fetched) return; fetched = true; imgs.forEach(function (im) { im.src = im.getAttribute('data-src'); if (im.decode) im.decode().catch(function () {}); }); }, { rootMargin: '150% 0px' }).observe(reel);
  })();

  var LOGOS = [['/srh/media/logos/orgs/masters-union.svg', 'Masters’ Union · SMG Club'], ['', 'School Sports League · intern', 'SSL'], ['/srh/media/logos/orgs/hyrox.svg', 'HYROX Delhi 2026'], ['/srh/media/logos/orgs/tbrc.svg', 'The Business Research Company'], ['/srh/media/logos/orgs/titans.webp', 'TITANS IBS esports'], ['/srh/media/logos/orgs/icfai.svg', 'ICFAI Business School'], ['', 'NIVIA · live challenge', 'NIVIA'], ['', 'goSTOPS · live challenge', 'goSTOPS'], ['', 'one8 · live challenge', 'one8'], ['/srh/media/logos/orgs/examate.svg', 'Examate']];
  $('#logos').innerHTML = LOGOS.map(function (l) { return '<div class="logo" data-reveal>' + (l[0] ? '<img src="' + l[0] + '" alt="" loading="lazy">' : '<b style="font:400 30px/1 var(--disp);text-transform:uppercase;color:var(--tx)">' + esc(l[2]) + '</b>') + '<span>' + esc(l[1]) + '</span></div>'; }).join('');
  io($$('#logos .logo'), function (el) { el.classList.add('in'); }, { threshold: .1 });

  /* ============================ 8. FANZONE: auction finale ============================ */
  var bids = $$('#bids li'), sold = $('#sold'), soldRow = $('.sold-row');
  var soldT = [];
  function playSold() {
    soldT.forEach(clearTimeout); soldT = [];
    bids.forEach(function (b, i) { soldT.push(setTimeout(function () { b.classList.add('on'); }, RM ? 0 : 200 + i * 450)); });
    soldT.push(setTimeout(function () {
      sold.classList.add('on'); soldRow.classList.add('on');
      soldT.push(setTimeout(function () { var r = sold.getBoundingClientRect(); burst(r.left + r.width / 2, r.top + r.height / 2, 90, 1.3); }, 260));
    }, RM ? 0 : 200 + bids.length * 450 + 150));
  }
  function resetSold() { soldT.forEach(clearTimeout); soldT = []; bids.forEach(function (b) { b.classList.remove('on'); }); sold.classList.remove('on'); soldRow.classList.remove('on'); }
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) playSold(); else resetSold(); }); }, { threshold: .35 }).observe($('#bids'));
  else playSold();

  /* ============================ 9. HEY RISER ============================ */
  var bot = $('#bot'), botBtn = $('#bot-btn'), msgs = $('#bot-msgs'), choices = $('#bot-choices'), teaser = $('#bot-teaser');
  var say = function (text, who, href, linkText) {
    var m = document.createElement('div'); m.className = 'm ' + (who || 'b'); m.textContent = text;
    if (href) { var a = document.createElement('a'); a.href = href; a.textContent = linkText; if (/^http/.test(href) || /\.pdf$/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; } m.appendChild(a); }
    msgs.appendChild(m); msgs.scrollTop = msgs.scrollHeight; return m;
  };
  var R = [
    { label: 'Book a call', run: function () { say('Pick any free slot in my calendar. It’s a 15-minute Google Meet, and you’ll get the invite straight away.', 'b', BOOK, 'Book a 15-min call'); } },
    { label: 'See my resume', run: function () { say('Here’s my one-page resume.', 'b', '/me/docs/resume-analyst.pdf?v=23', 'Open the PDF'); } },
    { label: 'My socials', run: function () { say('LinkedIn is the best place to reach me.', 'b', LINKEDIN, 'linkedin.com/in/itsanudeepgupta'); setTimeout(function () { var m = say('I’m also on Instagram and X.', 'b', INSTAGRAM, 'instagram.com/itsanudeepgupta'); var a = document.createElement('a'); a.href = X; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'x.com/_anudeep_gupta_'; m.appendChild(a); }, 300); } },
    { label: 'See my work', run: function () { say('Everything I’ve worked on is in the locker room.', 'b', '#room', 'Jump to the locker room'); } }
  ];
  choices.hidden = true; // quick-reply buttons removed: typed questions only
  if (0) R.forEach(function (r) { var b = document.createElement('button'); b.type = 'button'; b.textContent = r.label; b.addEventListener('click', function () { say(r.label, 'u'); setTimeout(r.run, 350); }); choices.appendChild(b); });
  // typed questions: an AI answers from Anudeep's fact sheet (content/bot-facts.md); if it's unavailable, the fixed answers below take over
  var KB = [
    { k: ['10th', 'tenth', 'class x', 'class 10', 'ssc', 'school', 'st martin', 'cbse'], a: 'Class X at St. Martin’s High School, Hyderabad (CBSE, 2017): a perfect 10/10 CGPA, one of 9 students to get it. I was also playing national-level badminton and earned a maroon belt in Kung Fu.' },
    { k: ['12th', 'twelfth', 'class xii', 'class 12', 'intermediate', 'inter ', 'junior college', 'avinash', 'tsbie'], a: 'Class XII at Avinash College of Commerce, Hyderabad (TSBIE, 2017–19): 90.5%. I won a 95% merit scholarship (₹50K) for Class XI and was runner-up in the college cricket tournament.' },
    { k: ['bba', 'degree', 'graduation', 'graduate', 'undergrad', 'bachelor', 'icfai', 'ibs', 'college'], a: 'BBA at ICFAI Business School, Hyderabad (2019–22): CGPA 9.75/10, in the top 5% of 650+ students, with a ₹3.3L merit scholarship.' },
    { k: ['masters union', 'masters', 'mu ', 'pgp', 'mba', 'currently studying', 'studying now', 'sports management', 'gre', 'scholarship'], a: 'I’m in the founding cohort of the PGP in Sports Management & Gaming at Masters’ Union, Gurugram, on the Pankaj Bansal Scholarship for Young Leaders (₹5.5L). GRE 328. I was 1 of 8 picked for the SMG Club core committee from about 500 students.' },
    { w: 0.8, k: ['study', 'studied', 'education', 'qualification', 'academic'], a: 'Quick version: Class X at St. Martin’s (10/10 CGPA), Class XII at Avinash College (90.5%), a BBA at ICFAI Business School (9.75/10), and now the Sports Management & Gaming PGP at Masters’ Union. Ask about any of them for more.' },
    { k: ['how many years', 'years of experience', 'experience', 'how long', 'worked for', 'work ex', 'job', 'career', 'worked'], a: 'Nearly 3 years: I was an Associate Consultant at The Business Research Company (TBRC), Hyderabad, from July 2022 to April 2025. Before that I interned at Examate and Unschool.' },
    { w: 1.3, k: ['tbrc', 'business research', 'research company', 'consultant', 'research', 'report'], a: 'At TBRC I proposed a green hydrogen database that became a new TBRC product, bought by 12 clients at $12K each. I also proposed an automated drafting workflow that doubled weekly output from 2 to 4 reports, and cut delivery from 7 to 2–3 business days across 55+ reports in 10 industries.' },
    { k: ['certificat', 'certified', 'google ads', 'coursera', 'ibm', 'gre', 'bloomberg'], a: 'GRE 328 (Quant 165, Verbal 163). Certificates: Google Ads Search and Display (2023), Bloomberg Finance Fundamentals (2026), MyCaptain’s 4-month Digital Marketing Pro course (Nov 2022 cohort), and 5 IBM data science courses on Coursera (2022). They’re in the Certifications locker.', href: '#room', link: 'Open the locker room' },
    { k: ['intern', 'examate', 'unschool', 'imun'], a: 'Examate (2021): I converted 10 of 70+ qualified leads into course enrolments and helped grow the intern team 20%. Unschool: ₹45K+ in sales from 40+ course conversions, which earned a Certificate of Excellence.' },
    { k: ['hyrox'], a: 'At HYROX Delhi (10,500 athletes over 3 days) I took charge of the Masters’ Union zone. When AI-read scorecards produced wrong finish-time tags, I pushed to use HYROX’s official timing data and the errors stopped. Separately, by moving volunteers between stations at peak times, I cleared queues of 80–100 athletes in 10–15 minutes.' },
    { k: ['one8', 'one 8', 'agilitas', 'virat', 'hybrid', 'proving ground', 'shoe', 'training line'], a: 'one8 one-day challenge (Dec 2026): I proposed the one8 Proving Ground, a squad of everyday hybrid athletes who wear-test one8 Training shoes before launch, in public. It starts as a ₹6L, 90-day Delhi NCR pilot with 100 athletes around HYROX Noida. I did the research, the athlete poll, the commercial model and the full deck (team of 4). My team finished Top 8 of 60.', href: '#room' },
    { k: ['one8', 'proving ground', 'kohli shoe'], a: 'one8 Proving Ground: my team made the top 8 of 60 with a ₹6L, 90-day pilot where 100 hybrid athletes test one8’s next Training shoe in public.' },
    { k: ['nivia', 'jersey', 'football'], a: 'NIVIA live challenge: my team came Top 3 of 50 with a ₹50L launch plan for India’s football jersey, modelling 30K sales in 90 days.' },
    { k: ['gostops', 'hostel', 'occupancy'], a: 'goSTOPS one-day challenge: Top 5 of 93 teams, with a plan to lift July–September occupancy from 27.5% to 43.8%.' },
    { k: ['astralis', 'esports strategy'], a: 'The Astralis Paradox: a solo strategy project on why a famous esports team was losing money (its venue, Astralis Nexus, alone had a DKK 5.4M EBITDA loss in 2024), with a turnaround built on an asset-light model, D2C membership and an India creator plan.' },
    { k: ['esports', 'gaming', 'valorant', 'counter strike', 'cs ', 'titans', 'games'], a: 'I was in-game leader for TITANS IBS: 1st in a Valorant tournament and 2nd in Counter-Strike. Later, as event coordinator, I ran 10+ esports tournaments for 250+ players, and grew registrations about 4x (9 to 40) by moving promotion to college dashboards.' },
    { k: ['badminton', 'sport', 'sports', 'play', 'kung fu', 'athlete', 'cricket'], a: 'I represented Telangana in national-level badminton (U19) after placing 3rd in a District U16 tournament. I also hold a maroon belt in Kung Fu, and played competitive Valorant and Counter-Strike.' },
    { k: ['ncc', 'cadet', 'national cadet', 'camp'], a: 'I was an NCC cadet with 33 Andhra Battalion NCC, Sangareddy, and attended the Combined Annual Training Camp in 2014.' }, { k: ['auction', 'ipl auction', 'smg club', 'club'], a: 'I ran an IPL auction for 60 students across 10 teams for the Masters’ Union SMG Club, with wildcards like a star player ruled out injured. It ran on time within ₹5K, Masters’ Union’s Student Union President rated it the best event across the 13 student clubs, and students asked for a repeat. I’m on the club’s core committee and lead its 50+ member gaming community.' },
    { k: ['business', 'entrepreneur', 'startup', 'founder', 'dropshipping', 'better store', 'vortilix', 'voltix', 'revenue'], a: 'Two businesses from zero: The Better Store, a dropshipping store that made ₹5L+ in sales and ₹1L in profit in 6 weeks, about ₹4L of the sales on Meesho (moving there was my idea), and Voltix, a focus-shot startup I co-founded (Oct–Dec 2026). I led marketing, pricing and go-to-market, and we raised ₹10L from an angel investor. I’m now an ex-co-founder.' },
    { k: ['app', 'built', 'build', 'vaadyle', 'meet2tracker', 'ashta chamma', 'product', 'code', 'lovable'], a: 'I’ve built Vaadyle (a daily Indian-music puzzle), Meet2Tracker (meeting notes to action items) and Ashta Chamma (an ancient Indian board game, like Ludo). They’re live, but not yet marketed.' },
    { k: ['business model', 'decoding', 'athletiq', 'messmafia', 'twyde', 'skoolms', 'insurequest', 'chandni chowk', 'deck'], a: 'Decoding Business Models: six businesses my teams designed and pitched from scratch at Masters’ Union, one per model, all graded A: AthletIQ (sports-tech for schools), MessMafia (D2C), TWYDE (marketplace), skooLMS (SaaS), Insurequest (fintech) and Chandni Chowk & Co. (F&B). All six decks are on the site.', href: '#room', link: 'See the decks' },
    { k: ['oohlala', 'ga4', 'analytics', 'growth plan', 'funnel'], a: 'Oohlala growth plan (Marketing Analytics Lab): Top 5 of 30 teams. We used seven months of the brand’s real GA4 data to show where shoppers dropped off, and ranked three fixes with targets and test plans. I pulled and analysed the data and wrote the recommendation.', href: '#room', link: 'See the project' },
    { k: ['skill', 'tools', 'excel', 'power bi', 'python', 'canva', 'good at'], a: 'Skills: GTM strategy, campaign planning, market research, consumer segmentation, content and performance marketing, event operations and community building. Tools: Excel, Power BI, Python, Canva and PowerPoint.' },
    { k: ['certificat', 'course', 'bloomberg', 'ibm', 'coursera'], a: 'Certifications: Bloomberg Finance Fundamentals (Nov 2026), Digital Marketing Pro from MyCaptain (Nov 2022) and IBM Data Science courses on Coursera (2022).' },
    { k: ['language', 'telugu', 'hindi', 'tamil', 'speak'], a: 'English, Telugu and Hindi, plus some Tamil.' },
    { k: ['why srh', 'why sunrisers', 'sunrisers', 'srh', 'orange army', 'fan'], a: 'I grew up in Hyderabad in the Orange Army; I was at Uppal in a Sunrisers headband about 12 years ago. I want to help the Sunrisers keep fans engaged all year, across Hyderabad, Eastern Cape and Leeds.', href: '#fixtures', link: 'See my idea for SRH' },
    { k: ['survey', 'fans said', 'data', 'research', 'findings', 'results'], a: 'I surveyed 353 IPL fans in Nov 2026, 247 of them SRH fans, via SRH fan accounts on X and Reddit. 98% already knew about Eastern Cape and Leeds, but 37% have never been to the home stadium, 75% own no official merch, and 61% of those living in Hyderabad rated a local watch-along 4 or 5 out of 5.', href: '#fixtures', link: 'See the results' },
    { k: ['idea', 'thesis', 'plan', 'one orange army', 'proposal'], a: 'One Orange Army: watch-along Nights in Hyderabad through the Sunrisers year, Leeds Women (their games start about 7:30 pm in India) then Eastern Cape then the IPL, with one Passport stamped across all three.', href: '#fixtures', link: 'Read the idea' },
    { w: 1.3, k: ['classes', 'student', 'still studying', 'manage', 'attendance', 'online', 'commit full', 'work full', 'how will you', 'how can you', 'balance', 'course end', 'graduate when'], a: 'If I land a full-time role, Masters’ Union lets me take classes online, whether or not the job came through the school, so I can work full-time from day one. Happy to walk you through how I’d balance both on a call.', href: BOOK, link: 'Book a 15-min call' },
    { k: ['available', 'join', 'notice', 'start', 'role', 'hire', 'internship', 'full time', 'full-time', 'looking for', 'opportunit', 'apply', 'vacanc', 'open to', 'open for'], a: 'I’m open to a full-time role starting now: Masters’ Union lets students who land a full-time job take classes online. I can also start an internship now; Masters’ Union allows that at any time, and I’d manage it around my class schedule.' },
    { w: 0.7, k: ['where', 'location', 'based', 'live', 'from', 'hometown', 'city'], a: 'I’m from Hyderabad, and I’m currently in Gurugram for Masters’ Union.' },
    { k: ['contact', 'reach', 'email', 'call', 'linkedin', 'connect', 'talk', 'phone', 'number'], a: 'Book a 15-minute call straight into my calendar, or message me on LinkedIn: linkedin.com/in/itsanudeepgupta.', href: BOOK, link: 'Book a 15-min call' },
    { k: ['resume', 'cv'], a: 'Here’s my one-page resume.', href: '/me/docs/resume-analyst.pdf?v=23', link: 'Open my resume' },
    { k: ['salary', 'ctc', 'pay', 'compensation', 'expect'], a: 'Happy to talk about that on a call. Right now, getting started with the right team matters more to me.' },
    { k: ['favourite cricketer', 'favorite cricketer', 'dhoni', 'msd', 'idol', 'role model', 'inspire', 'inspiration'], a: 'My favourite cricketer is MS Dhoni. I admire his captaincy: calm under pressure, clear-headed in tight finishes, and focused on the team’s plan over the moment.' },
    { k: ['director', 'rajamouli', 'movie', 'movies', 'film', 'cinema'], a: 'My all-time favourite director is SS Rajamouli. I admire his perfectionism (they call him Jakkanna, the sculptor who keeps carving until it’s right) and his advice to work only on what you have passion for. I work the same way.' },
    { k: ['hobby', 'hobbies', 'free time', 'fun'], a: 'Badminton, competitive gaming (Valorant), building small apps, and IPL nights in the stands.' },
    { w: 0.3, k: ['who are you', 'about you', 'about anudeep', 'tell me about', 'introduce', 'yourself', 'who is'], a: 'I’m Anudeep Gupta, from Hyderabad: nearly 3 years in research consulting at TBRC, now in Masters’ Union’s Sports Management & Gaming programme, and a Hyderabad ka ladka. I’m looking for commercial analyst roles in sports business: sponsorship, merchandise and fan revenue.' },
    { w: 0.4, k: ['hi ', 'hello', 'hey ', 'namaste'], a: 'Hi! Ask me anything about my studies, work, projects or sports.' },
    { w: 0.4, k: ['thank', 'great ', 'cool ', 'nice '], a: 'Thank you! If you’d like to talk, pick a slot in my calendar.', href: BOOK, link: 'Book a 15-min call' }
  ];
  var match = function (q) {
    var t = ' ' + q.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9+\- ]/g, ' ').replace(/\s+/g, ' ') + ' ';
    var best = null, bestScore = 0;
    KB.forEach(function (e) {
      var sc = 0;
      e.k.forEach(function (k) { var kk = k.trim(); var re = new RegExp('(^|[^a-z0-9])' + kk.replace(/[+]/g, '\\+') + (k.slice(-1) === ' ' ? '([^a-z0-9]|$)' : '')); if (re.test(t)) sc += kk.split(' ').length * (kk.length > 3 ? 2 : 1); });
      sc *= (e.w || 1);
      if (sc > bestScore) { bestScore = sc; best = e; }
    });
    return best;
  };
  var answer = function (q) {
    var best = match(q);
    if (best) say(best.a, 'b', best.href, best.link);
    else say('I don’t have that one in my notes yet. Try asking about my studies, work, projects or sports, or message me on LinkedIn.', 'b', LINKEDIN, 'Message me on LinkedIn');
  };
  var AI_URL = 'https://xlodwvmhacwvycqxyzvp.supabase.co/functions/v1/portfolio-chat', hist = [], aiOff = false;
  var gcEv=function(p){try{if(window.trackEv)window.trackEv(p.replace('/','_'));}catch(_){}};
  var respond = function (q) {
    gcEv('bot/question');
    if (aiOff || !window.fetch) { answer(q); return; }
    hist.push({ role: 'user', content: q }); hist = hist.slice(-8);
    var wait = say('…', 'b'); wait.classList.add('typing');
    var ctl = window.AbortController ? new AbortController() : null, tm = setTimeout(function () { if (ctl) ctl.abort(); }, 9000);
    fetch(AI_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: hist, site: 'general' }), signal: ctl ? ctl.signal : undefined })
      .then(function (r) { if (r.status === 503) aiOff = true; return r.ok ? r.json() : Promise.reject(r.status); })
      .then(function (d) {
        clearTimeout(tm); if (!d || !d.text) throw 0;
        wait.classList.remove('typing'); wait.textContent = d.text;
        var best = match(q); if (best && best.href) { var a = document.createElement('a'); a.href = best.href; a.textContent = best.link; if (/^http/.test(best.href) || /\.pdf$/.test(best.href)) { a.target = '_blank'; a.rel = 'noopener'; } wait.appendChild(a); }
        hist.push({ role: 'assistant', content: d.text }); msgs.scrollTop = msgs.scrollHeight;
      })
      .catch(function () { clearTimeout(tm); aiOff = true; wait.remove(); hist.pop(); answer(q); });
  };
  $('#bot-ask').addEventListener('submit', function (e) {
    e.preventDefault(); var inp = $('#bot-q'), q = inp.value.trim(); if (!q) return;
    say(q, 'u'); inp.value = ''; setTimeout(function () { respond(q); }, 250);
  });
  var greeted = false;
  var toggle = function (open) {
    var o = open == null ? !bot.classList.contains('open') : open;
    bot.classList.toggle('open', o); botBtn.setAttribute('aria-expanded', String(o)); teaser.classList.add('hide'); teaser.classList.remove('peek'); if (o) { bot.classList.add('seen'); gcEv('bot/open'); }
    if (o && !greeted) { greeted = true; say('Hi, I’m Anudeep. Nice to meet you!'); setTimeout(function () { say('Ask me anything, like where I studied, how long I worked or how to book a call. I’m an AI that answers only from Anudeep’s own notes.'); }, 500); }
  };
  botBtn.addEventListener('click', function () { toggle(); });
  $('#bot-x').addEventListener('click', function () { toggle(false); });
  teaser.addEventListener('click', function () { toggle(true); });
  msgs.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a && a.getAttribute('href') === '#fixtures') toggle(false); });
  var firstHide = function () { if (scrollY > 600) { teaser.classList.add('hide'); removeEventListener('scroll', firstHide); } };
  addEventListener('scroll', firstHide, { passive: true });
  // bring the chat back into view at key moments, so visitors notice it (once per section, never after they've opened it)
  var peekT = null;
  var peek = function (text) {
    if (bot.classList.contains('open') || bot.classList.contains('seen')) return;
    teaser.textContent = text; teaser.classList.remove('hide'); teaser.classList.add('peek');
    clearTimeout(peekT); peekT = setTimeout(function () { teaser.classList.add('hide'); teaser.classList.remove('peek'); }, 7000);
  };
  if ('IntersectionObserver' in window) {
    [['proposal', 'Short on time? Ask me anything →'], ['room', 'Want a quick answer? Chat with me →'], ['fanzone', 'Ready to talk? Book a call here →']].forEach(function (p) {
      var el = document.getElementById(p[0]); if (!el) return;
      var ob = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { peek(p[1]); ob.disconnect(); } }); }, { threshold: 0.35 });
      ob.observe(el);
    });
  }


  if (window.ScrollTrigger) {
    addEventListener('load', function () { ScrollTrigger.refresh(); });
    var rt; $$('img').forEach(function (im) { if (!im.complete) im.addEventListener('load', function () { clearTimeout(rt); rt = setTimeout(function () { ScrollTrigger.refresh(); }, 200); }); });
  }
})();

/* 13 Dec: video CV in the 60-second section. Loads only when played; the big play button starts it with sound */
(function () {
  var v = document.getElementById('vcv'), b = document.getElementById('vcv-play'); if (!v || !b) return;
  function go() { b.classList.add('off'); v.controls = true; v.play().catch(function () {}); try { if (window.goatcounter && goatcounter.count) goatcounter.count({ path: 'video-cv-play', title: 'Video CV play', event: true }); } catch (e) {} try { if (window.gtag) gtag('event', 'video_cv_play'); } catch (e) {} }
  b.addEventListener('click', go);
  v.addEventListener('play', function () { b.classList.add('off'); v.controls = true; });
  v.addEventListener('ended', function () { b.classList.remove('off'); });
})();
