(() => {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], calm = matchMedia('(prefers-reduced-motion:reduce)'), fmt = n => Math.round(n).toLocaleString('en-IN');
  /* the over: scrolling picks the ball, then the ball plays by itself */
  const RUNS = [2, 6, 4, 4, 6, 4], arts = $$('.steps article'), chips = $$('.balls a'), ground = Ground.start($('#ground'));
  const board = n => { const r = RUNS.slice(0, n).reduce((a, b) => a + b, 0); $('#score').textContent = `${r}/0 (${n === 6 ? '1.0' : '0.' + n})`; chips.forEach((c, i) => { c.classList.toggle('in', i < n); }); };
  const mark = i => chips.forEach((c, k) => k === i - 1 ? c.setAttribute('aria-current', 'true') : c.removeAttribute('aria-current'));
  ground.onland(i => { if (ground.scene === i) board(Math.min(6, i)); });
  let on = -1, due = false;
  const look = () => { due = false; const line = innerWidth <= 860 ? innerHeight * .8 : innerHeight * .55; let i = 0; arts.forEach((a, k) => { if (a.getBoundingClientRect().top < line) i = k; }); if (i !== on) { on = i; ground.go(i); board(i === 7 ? 6 : Math.max(0, i - 1)); mark(i); } };
  addEventListener('scroll', () => { if (!due) { due = true; requestAnimationFrame(look); } }, { passive: true }); addEventListener('resize', look); look();

  /* the alert game. Everything here is invented: pull is the share of waiting fans who open that alert */
  const BALLS = [
    { h: 'Yorker, no run', p: 'Dug out at the batter’s feet.', s: '158/5 (19.1)', n: 'Reds need 14 from 5', r: '0', pull: .02, dull: 2, a: 'Dot ball' },
    { h: 'SIX over long-on', p: 'The equation just got a lot smaller.', s: '164/5 (19.2)', n: 'Reds need 8 from 4', r: '6', pull: .09, dull: 1, a: 'SIX! Game on' },
    { h: 'OUT, caught at deep midwicket', p: 'The set batter is gone.', s: '164/6 (19.3)', n: 'Reds need 8 from 3', r: 'W', pull: .11, dull: 1, a: 'WICKET' },
    { h: 'Pushed into the gap, 2 runs', p: 'Good running from the new batter.', s: '166/6 (19.4)', n: 'Reds need 6 from 2', r: '2', pull: .03, dull: 1.6, a: '2 runs' },
    { h: 'FOUR through the covers', p: 'One ball left, and it could go either way.', s: '170/6 (19.5)', n: 'Reds need 2 from 1', r: '4', pull: .24, dull: .6, a: 'Last ball coming up' },
    { h: 'FOUR. Reds win by 4 wickets', p: 'It’s all over. Anyone you bring back now has missed it.', s: '174/6 (20)', n: 'Reds won by 4 wickets', r: '4', pull: .07, dull: 1, a: 'Reds win' }];
  const model = picks => { let left = 10000, back = 0, off = 0, sent = 0; const line = [0]; picks.forEach((p, i) => { if (p) { sent++; const gone = left * .008 * sent ** 1.5 * BALLS[i].dull, got = (left - gone) * BALLS[i].pull; back += got; off += gone; left -= gone; } line.push(back); }); return { back, off, line, sent }; };
  const ALL = model([1, 1, 1, 1, 1, 1]), svg = $('#worm'), top = 2000 * Math.ceil(ALL.back / 2000), X = i => 74 + i * 90, Y = v => 206 - v / top * 176;
  let at = 0, picks = [];
  const worm = () => { const m = model(picks), pl = a => a.map((v, i) => `${X(i)},${Y(v).toFixed(1)}`).join(' ');
    svg.innerHTML = [0, .5, 1].map(k => `<line x1="74" x2="618" y1="${Y(top * k)}" y2="${Y(top * k)}" class="gr"/><text x="64" y="${Y(top * k) + 6}" text-anchor="end">${fmt(top * k)}</text>`).join('') + [1, 2, 3, 4, 5, 6].map(i => `<text x="${X(i)}" y="236" text-anchor="middle">${i}</text>`).join('') + `<polyline class="gh" points="${pl(ALL.line.slice(0, picks.length + 1))}"/><polyline class="me" points="${pl(m.line)}"/><circle class="dt" cx="${X(picks.length)}" cy="${Y(m.back)}" r="8"/>` + (picks.length > 1 ? `<text class="lb" x="${X(0) + 8}" y="26">Solid is you. Dashed is an alert every ball.</text>` : ''); };
  const row = b => `<li><b class="r${b.r === 'W' ? 'w' : b.r}">${b.r}</b><span>${b.h}</span></li>`;
  const show = () => { const b = BALLS[at]; $('#n-b').innerHTML = `<b>19.${at + 1}</b><i class="r${b.r === 'W' ? 'w' : b.r}">${b.r}</i>`; $('#n-h').textContent = b.h; $('#n-p').textContent = b.p; $('#m-s').textContent = b.s; $('#m-n').textContent = b.n; $('#feed').insertAdjacentHTML('afterbegin', row(b)); };
  const end = () => { const m = model(picks), same = picks.every(Boolean); $('#n-b').innerHTML = '<b>20.0</b>'; $('#n-h').textContent = m.sent ? `${m.sent} alert${m.sent > 1 ? 's' : ''}, ${fmt(m.back)} fans back` : 'No alerts, so nobody came back';
    $('#n-p').textContent = same ? `You sent one every ball, and ${fmt(m.off)} fans switched alerts off. They won’t hear from you next match.` : `An alert every ball brings back ${fmt(ALL.back)}, but ${fmt(ALL.off)} switch alerts off. You lost ${fmt(m.off)}. The first thing I’d test is a single alert with one ball left, against the usual result alert.`;
    $('#g-acts').innerHTML = '<button class="btn" id="again" type="button">Play the over again</button>'; $('#again').onclick = () => { at = 0; picks = []; $('#feed').innerHTML = ''; buttons(); nums(); worm(); show(); $('#send').focus({ preventScroll: true }); }; $('#again').focus({ preventScroll: true }); };
  const nums = () => { const m = model(picks); $('#g-in').textContent = fmt(m.back); $('#g-out').textContent = fmt(m.off); };
  const pick = v => { const b = BALLS[at], note = $('#note'); picks.push(v ? 1 : 0); note.classList.remove('go'); if (v) { note.querySelector('b').textContent = b.a; note.querySelector('span').textContent = b.n; void note.offsetWidth; note.classList.add('go'); } nums(); worm(); at++; at < 6 ? show() : end(); };
  const buttons = () => { $('#g-acts').innerHTML = '<button class="btn" id="send" type="button">Send the alert</button><button class="btn line" id="hold" type="button">Hold it</button>'; $('#send').onclick = () => pick(true); $('#hold').onclick = () => pick(false); };
  buttons(); worm(); show();

  /* the two jobs; /cricbuzz/#product opens on the product one */
  const tabs = $$('[role=tab]'), open = (t, focus) => { tabs.forEach(b => { const me = b === t; b.setAttribute('aria-selected', me); b.tabIndex = me ? 0 : -1; $('#' + b.getAttribute('aria-controls')).hidden = !me; }); $$('[data-cv]').forEach(a => { a.href = a.href.replace(/Resume-\w+/, t.id === 't-p' ? 'Resume-Product' : 'Resume-Marketing'); }); if (focus) t.focus(); };
  tabs.forEach((b, i) => { b.onclick = () => open(b); b.onkeydown = e => { if (/^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); open(tabs[1 - i], true); } }; });
  if (location.hash === '#product') { open(tabs[1]); requestAnimationFrame(() => $('#jobs').scrollIntoView()); }

  /* the auction clip plays only while it can be seen */
  const v = $('video'); new IntersectionObserver(([e]) => { if (e.isIntersecting && !calm.matches) v.play().catch(() => {}); else v.pause(); }, { threshold: .3 }).observe(v);

  /* the ball comes back at the end */
  const cv = $('#last'), c = cv.getContext('2d'); let see = false, spin = 0, prev = 0, wait = 0;
  const roll = t => { wait = 0; const b = cv.getBoundingClientRect(), D = Math.min(devicePixelRatio || 1, 2.5), w = Math.round(b.width * D), h = Math.round(b.height * D); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } spin += Math.min(.05, (t - prev) / 1000) * .5; prev = t; c.setTransform(D, 0, 0, D, 0, 0); c.clearRect(0, 0, b.width, b.height); Ground.ball(c, b.width / 2, b.height / 2, b.width * .49, spin, -.7 + spin * .12); if (see && !calm.matches) wait = requestAnimationFrame(roll); };
  new IntersectionObserver(([e]) => { see = e.isIntersecting; if (see && !wait) wait = requestAnimationFrame(roll); }).observe(cv);
})();
