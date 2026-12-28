'use strict';
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, calm = () => root.classList.contains('calm');
window.setCalm = off => { root.classList.toggle('calm', off); try { localStorage.setItem('jsfx2', off ? 'off' : 'on'); } catch {} $('#fxbar').hidden = !off; $('#calm').textContent = off ? 'Turn effects on' : 'Turn effects off'; };
const SITE = 'https://anudeepgupta.me';

/* ---------- key art drawn from each project's own numbers ---------- */
// A running track seen from above. School Sports League.
function artTrack() {
  const lanes = ['#f0327f', '#e93b6c', '#df455a', '#e8563f', '#f06a2c', '#f7862a'];
  return `<svg viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice"><rect width="600" height="600" fill="#0f2f8f"/><g transform="rotate(24 300 300)">` +
    lanes.map((c, i) => `<rect x="${40 + i * 30}" y="${40 + i * 30}" width="${520 - i * 60}" height="${1100 - i * 60}" rx="${260 - i * 30}" fill="${c}" stroke="#fff" stroke-width="3"/><rect class="run" style="--i:${i}" x="${55 + i * 30}" y="${55 + i * 30}" width="${490 - i * 60}" height="${1070 - i * 60}" rx="${245 - i * 30}" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" pathLength="1000" stroke-dasharray="26 974"/>`).join('') +
    `<rect x="220" y="220" width="160" height="740" rx="80" fill="#1c9a55"/><path d="M40 420h180" stroke="#fff" stroke-width="8"/></g></svg>`;
}
// 80 hostel windows. 22 lit is 27.5%, 35 lit is 43.75%.
function artBeds() {
  const order = [...Array(80).keys()].sort((a, b) => (a * 37 + 11) % 80 - (b * 37 + 11) % 80);
  let h = '';
  order.forEach((k, r) => {
    const x = 118 + (k % 8) * 47, y = 36 + Math.floor(k / 8) * 52;
    h += `<rect x="${x}" y="${y}" width="31" height="36" rx="3" fill="${r < 22 ? '#ffc95c' : '#22305f'}"/>`;
    if (r >= 22 && r < 35) h += `<rect class="lit" style="--i:${r - 22}" x="${x}" y="${y}" width="31" height="36" rx="3" fill="#ff6f91"/>`;
  });
  return `<svg viewBox="0 0 600 600" preserveAspectRatio="xMidYMin slice"><rect width="600" height="600" fill="#0c1a4c"/><circle cx="520" cy="90" r="44" fill="#dfe6ff"/><circle cx="502" cy="80" r="40" fill="#0c1a4c"/><rect x="92" y="10" width="416" height="600" fill="#17234f"/>${h}</svg>`;
}
// 600 projects in the database as dots, with its 12 clients in white.
function artDots() {
  let h = '';
  const lit = new Set([33, 79, 118, 164, 201, 243, 287, 316, 362, 405, 91, 262]);
  for (let i = 0; i < 600; i++) {
    const x = 12 + (i % 24) * 25, y = 12 + Math.floor(i / 24) * 25, on = lit.has(i);
    h += `<circle ${on ? `class="hit" style="--i:${i % 12}"` : ''} cx="${x}" cy="${y}" r="${on ? 11 : 4 + 3 * Math.sin(i % 24 / 4 + Math.floor(i / 24) / 3)}" fill="${on ? '#fff' : '#48e0b4'}"/>`;
  }
  return `<svg viewBox="0 0 600 600" preserveAspectRatio="xMidYMin slice"><rect width="600" height="600" fill="#06493f"/>${h}</svg>`;
}

// Shoppers leaving at each step of a checkout. A shape, not a chart.
function artFunnel() {
  const w = [520, 430, 170, 120];
  return `<svg viewBox="0 0 640 400" preserveAspectRatio="xMidYMin slice"><rect width="640" height="400" fill="#4a1033"/>${w.map((x, i) => `<rect x="${320 - x / 2}" y="${34 + i * 58}" width="${x}" height="44" rx="6" fill="${['#ff8fb0', '#ff6a96', '#ffc95c', '#fff'][i]}"/>`).join('')}${[0, 1, 2, 3, 4, 5, 6].map(i => `<circle class="leak" style="--i:${i}" cx="${i % 2 ? 480 + i * 14 : 160 - i * 14}" cy="${150 + i * 26}" r="7" fill="#ff6a96"/>`).join('')}</svg>`;
}
// 19 brands in rank order, with the sixth one lit.
function artRank() {
  return `<svg viewBox="0 0 640 400" preserveAspectRatio="xMidYMin slice"><rect width="640" height="400" fill="#b8431f"/>${[...Array(19).keys()].map(i => `<rect class="up" style="--i:${i}" x="${32 + i * 30.6}" y="${40 + i * 11}" width="22" height="400" rx="4" fill="${i === 5 ? '#fff' : '#e8703f'}"/>`).join('')}</svg>`;
}
// A star coming apart.
function artStar() {
  return `<svg viewBox="0 0 640 400" preserveAspectRatio="xMidYMin slice"><rect width="640" height="400" fill="#23262f"/><g fill="#ff4b3a">${[0, 72, 144, 216, 288].map((a, i) => `<g class="shard" style="--a:${a}deg"><path transform="translate(320 160) rotate(${a}) translate(0 ${-10 - i * 9})" d="M0 -140L34 -44L0 0L-34 -44Z"/></g>`).join('')}</g></svg>`;
}

/* ---------- the catalogue ---------- */
const T = {
  ssl: { name: 'The Title Partner', org: 'School Sports League', year: 'Nov 2026 to now', role: 'Sponsorships and operations intern', art: artTrack,
    line: 'A new school league needed a title partner. I built the deck and pitched it at ₹1–2 Cr.',
    nums: [['₹1–2 Cr', 'title partnership pitched, cash and in kind'], ['1,500', 'students planned for'], ['4 days', 'of play, Jan 2027']],
    eps: [['Build the package', 'I wrote the full SSL’27 sponsor deck for a league with no past season to point to.'], ['Take it to brands', 'The pitch asked for ₹1–2 Cr as a mix of cash and in-kind support, and one8 came on board. That range is what we asked for, not the final value of the deal.'], ['Plan what sponsors are buying', 'I also work on the points system, school outreach, travel and bookings.']] },
  beds: { name: 'The Unsold Beds', org: 'goSTOPS', year: 'Sep 2026', role: 'I presented the plan to the judges. My three teammates did most of the work behind it', art: artBeds, pdf: '/me/docs/gostops-gtm.pdf',
    line: 'Hostel beds and ad slots share a problem: unsold today is gone tomorrow. My team’s plan fills the empty months without cutting the price.',
    nums: [['Top 5', 'of 93 teams'], ['27.5 → 43.8%', 'July to September occupancy, projected'], ['₹11.9 Cr', 'added revenue projected, on ₹8.2 Cr of costs']],
    eps: [['Find the real gap', 'Guests paid about the same per bed in July as in May. All of the lost revenue came from beds nobody booked.'], ['Pick who can buy', 'Of six segments we chose two that are free in July: graduates waiting to join work, and companies planning offsites.'], ['Package it', 'A fixed programme for graduates and whole-property buyouts for companies. Revenue per bed was modelled to go from ₹300 to ₹559.']],
    shots: [['gostops-gap', 'Slide: every bed earns ₹475 less a night in July than in May'], ['gostops-numbers', 'Slide: revenue build-up from ₹300 to ₹559 per bed']] },
  tbrc: { name: 'The Database', org: 'The Business Research Company', year: 'Jul 2022 to Apr 2025', role: 'Associate Consultant', art: artDots,
    line: 'I proposed a data product my company didn’t sell yet. Twelve clients bought it at $12K each.',
    nums: [['12', 'clients at $12K each'], ['600+', 'green hydrogen projects tracked'], ['7 → 2–3', 'business days to deliver a report']],
    eps: [['Spot the product', 'I proposed and built a database of 600+ green hydrogen projects.'], ['Automate the routine', 'I proposed an Excel drafting workflow and got it built. My output went from 2 reports a week to 4.'], ['Help sales sell', 'I wrote sample pages on request, which helped the sales team pitch 500–600 reports.'], ['Size markets, a lot of them', '55+ reports across 10 industries, each with market sizing and growth drivers.']] },
  nivia: { name: 'Wear the Blue', org: 'NIVIA', year: 'Aug 2026', role: 'I led the team, and worked on research, pricing, budget and the sales model', img: 'stage', card: 'nivia', pos: '50% 22%', pdf: '/me/docs/nivia-gtm.pdf',
    line: 'A launch plan for India’s football jersey, with the media money placed where a click can become a sale.',
    nums: [['Top 3', 'of 50 teams'], ['₹50L', 'launch budget'], ['30K', 'jerseys in 90 days, projected']],
    eps: [['Size the audience', '157.2M people watched the ISL in 2024–25, up 18% on the year before (<a href="https://yougov.com/articles/52245-the-beautiful-game-in-india" target="_blank" rel="noopener">YouGov</a>).'], ['Price against the fake', 'When we checked in August, unofficial shirts sold at about ₹999 and premium official ones started at ₹4,299. We proposed putting the main shirts at ₹1,499 to ₹2,499.'], ['Split the media', 'The four biggest lines in our plan were performance ads at ₹12L, creators at ₹11L, tournaments at ₹9L and city screens at ₹8L.']],
    shots: [['nivia-fans', 'Slide: three audiences, the match fan, the style fan and the player']] },
  one8: { name: 'The Proving Ground', org: 'one8', year: 'Dec 2026', role: 'I did the research, the athlete poll, the commercial model and the deck, in a team of four', img: 'one8-me', pos: '70% 6%', pdf: '/me/docs/one8-proving-ground.pdf',
    line: 'Test the next training shoe in public, with a small budget and clear rules for when to stop.',
    nums: [['Top 8', 'of 60 teams'], ['₹6L', 'proposed for a 90-day pilot'], ['100', 'athletes in the planned squad']],
    eps: [['Ask the athletes', 'I polled 10 hybrid athletes. Nine of them use two or more pairs of shoes.'], ['Design the pilot', 'A squad would wear-test the shoe in the open around HYROX Noida, with the results published.'], ['Set go and stop targets', 'Product, sales, repeat interest and cost per sale each had a target and a fallback.']],
    shots: [['one8-pilot', 'Slide: the 90-day pilot with go and stop targets'], ['one8-loop', 'Slide: the test loop from apply to launch']] },
  hyrox: { name: 'HYROX Delhi', org: 'Masters’ Union zone', year: 'Jul 2026', role: 'Zone in-charge', img: 'hyrox', pos: '50% 60%', video: 'hyrox',
    line: 'Three days, 10,500 athletes, and a finish-time problem to fix while the race was on.',
    nums: [['10,500', 'athletes over 3 days'], ['~100 → 0', 'wrong time tags after day one'], ['8,000+', 'finisher bags handed out']],
    eps: [['Fix the data', 'Finish times were being read from photos by AI and about 100 came out wrong. I pushed to use the official timing data and the errors stopped.'], ['Clear the queue', 'I moved volunteers between stations so peak queues of 80 to 100 athletes cleared in 10 to 15 minutes.'], ['Run the brand zone', 'About 20 volunteers worked in the zone, and the bags gave Masters’ Union 8,000+ brand impressions.']],
    shots: [['hyrox-finish', 'The finish line crowd at HYROX Delhi']] },
  auction: { name: 'The Auction', org: 'SMG Club, Masters’ Union', year: '2026', role: 'Core committee, ran it end to end', img: 'auction', pos: '50% 50%', video: 'auction',
    line: 'A live cricket auction for ten student teams, with budgets to plan and surprises mid-bid.',
    nums: [['60', 'students in 10 teams'], ['₹5K', 'budget, kept to it'], ['#1', 'event among 13 clubs, per the Student Union President']],
    eps: [['Write the rules', 'Each team planned its spend around live bidding.'], ['Keep the room guessing', 'Wildcards changed the maths, like a star player ruled out injured halfway through.'], ['Get asked back', 'It ran on time, and students asked for another.']] },
  titans: { name: 'Match Nights', org: 'TITANS IBS esports club', year: '2019 to 2022', role: 'In-game leader, then event coordinator', img: 'titans', pos: '50% 18%',
    line: 'College esports, played and then run. Changing one promotion channel took sign-ups from 9 to 40.',
    nums: [['250+', 'players'], ['10+', 'tournaments'], ['9 → 40', 'registrations for one tournament']],
    eps: [['Play first', '1st in a Valorant tournament and 2nd in Counter-Strike, as in-game leader.'], ['Then fill the bracket', 'I moved promotion from social media to the college dashboards students already opened, and sign-ups went up about four times.']] },
  oohlala: { name: 'Fix the Leaks', org: 'Oohlala', year: 'Nov 2026', role: 'Team of four, I analysed the data and wrote the recommendation', art: artFunnel, shots: [['oohlala', 'Cover slide of the Oohlala growth plan']],
    line: 'Seven months of a brand’s real Google Analytics data, read to find where shoppers gave up.',
    nums: [['Top 5', 'of 30 teams'], ['7 months', 'of GA4 data'], ['3', 'ranked fixes, each with a target']],
    eps: [['Find the drop', 'Most shoppers were lost between adding to cart and starting checkout.'], ['Say no to more traffic', 'We argued for fixing those leaks before the brand bought more visits.'], ['Make it testable', 'Every fix had a target, a stop rule and a date to read the result. We presented it to the founders.']] },
  store: { name: 'The Better Store', org: 'Masters’ Union dropshipping', year: '2026', role: 'Founding team: products, suppliers, pricing, marketing', img: 'store', pos: '50% 22%',
    line: 'A campus stall that sold ₹5L+ in six weeks, most of it through a channel I moved us to.',
    nums: [['₹5L+', 'sales in 6 weeks'], ['₹1L', 'profit'], ['~₹4L', 'of the sales came through Meesho']],
    eps: [['Set the price', 'I picked products, negotiated with suppliers and set what we charged.'], ['Change the channel', 'Meta ads were costing too much. Selling through Meesho was my idea, and it brought in most of the sales.'], ['Sell it by hand', 'I ran the social media and sold to customers at the stall.']],
    shots: [['store-pitch', 'Selling to customers at the stall in the evening']] },
  pepper: { name: 'Beyond the Showroom', org: 'Pepperfry', year: '2026', role: 'Team project, I ran the store visits and interviews and built the scoring', art: artRank, shots: [['pepperfry', 'Cover slide of the Pepperfry study']], pdf: '/me/docs/pepperfry-odc.pdf',
    line: '19 furniture brands, scored the way a shopper sees them.',
    nums: [['#6', 'of 19 on experience'], ['19', 'store visits across NCR'], ['30', 'customer interviews']],
    eps: [['Go and look', 'I mystery-shopped the stores and interviewed customers.'], ['Score it', 'One index across 7 touchpoints. Pepperfry scored 73.0 against an average of 66.5.'], ['Say what to fix', 'The recommended fixes were modelled to lift the score to 77.5.']] },
  astralis: { name: 'The Astralis Paradox', org: 'Esports strategy', year: '2026', role: 'Solo project', art: artStar,
    line: 'A famous esports team has fans everywhere and still finds it hard to make money.',
    nums: [['Solo', 'strategy project'], ['DKK 5.4M', '2024 EBITDA loss at Astralis Nexus, the club’s venue']],
    eps: [['Read the accounts', 'I worked out where the money went. Salaries cost more than the club earned, and its own venue, Astralis Nexus, lost money in both 2023 and 2024.'], ['Plan the turnaround', 'An asset-light model, paid membership sold direct to fans, and an India creator plan.']] }
};
const AMB = { ssl: '#f0327f', beds: '#ff6f91', tbrc: '#17b890', nivia: '#2f7bff', one8: '#c9954a', hyrox: '#4aa3d8', auction: '#4c5cff', titans: '#9a8f7e', oohlala: '#c22f72', store: '#e0a24a', pepper: '#e8703f', astralis: '#ff4b3a' };
const glow = c => root.style.setProperty('--amb', c);
const ROWS = { top5: ['ssl', 'beds', 'tbrc', 'nivia', 'one8'], live: ['titans', 'hyrox', 'auction'], data: ['oohlala', 'pepper', 'store', 'astralis'] };
const POP = { nivia: 'nivia-me', titans: 'titans-me', store: 'store-me' };
const art = (t, eager, card) => t.art ? t.art() : `<img src="img/${card && t.card || t.img}.webp" alt="" style="--pos:${t.pos}" ${eager ? '' : 'loading="lazy"'}>`;

/* ---------- rows ---------- */
for (const el of $$('[data-row]')) {
  const ids = ROWS[el.dataset.row], ranked = el.classList.contains('ranks');
  el.innerHTML = ids.map((id, i) => {
    const t = T[id];
    return `<button class="card" type="button" data-open="${id}" style="--i:${i}">${ranked ? `<span class="n" aria-hidden="true">${i + 1}</span>` : ''}<span class="art">${art(t, false, true)}${t.video ? `<video src="img/${t.video}.mp4" muted loop playsinline preload="none"></video>` : ''}${POP[id] ? `<img class="pop" src="img/${POP[id]}.webp" alt="" style="--pos:${t.pos}" loading="lazy">` : ''}<span class="cap"><b>${t.name}</b><span>${t.org}. ${ranked ? `${t.nums[0][0]} ${t.nums[0][1].split(',')[0]}` : `${t.nums[0][0]} ${t.nums[0][1]}`}</span></span></span></button>`;
  }).join('');
  // arrow keys move along a row, as a TV remote does
  el.addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return;
    const c = $$('.card', el), n = c[c.indexOf(document.activeElement) + d];
    if (n) { e.preventDefault(); n.focus({ preventScroll: true }); n.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth', inline: 'center', block: 'nearest' }); }
  });
}
// resting on a card with footage plays it
if (matchMedia('(hover:hover)').matches) for (const c of $$('.card')) {
  const v = $('video', c); if (!v) continue;
  c.addEventListener('pointerenter', () => { if (calm()) return; v.play().then(() => v.classList.add('on')).catch(() => {}); });
  c.addEventListener('pointerleave', () => { v.pause(); v.classList.remove('on'); });
}

// the room takes the colour of the card you rest on, and the card leans toward the pointer
for (const c of $$('.card')) {
  const a = $('.art', c);
  c.addEventListener('pointerenter', e => { glow(AMB[c.dataset.open]); if (e.pointerType === 'mouse') Intro.tick(); });
  c.addEventListener('focus', () => glow(AMB[c.dataset.open]));
  c.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || calm()) return;
    const r = a.getBoundingClientRect(), x = (e.clientX - r.x) / r.width - .5, y = (e.clientY - r.y) / r.height - .5;
    a.style.setProperty('--ry', x * 13 + 'deg'); a.style.setProperty('--rx', -y * 9 + 'deg'); a.style.setProperty('--gx', x * 100 + 50 + '%'); a.style.setProperty('--gy', y * 100 + 50 + '%');
  });
  c.addEventListener('pointerleave', () => { a.style.setProperty('--ry', '0deg'); a.style.setProperty('--rx', '0deg'); });
}

/* ---------- big screen ---------- */
const dlg = $('#detail'), stage = $('#stage'), copy = $('#copy'), play = $('#play');
const PICKS = [{ html: Show.arena(), thumb: '<img src="img/who-analyst.webp" alt="" style="--pos:50% 10%;background:var(--blue)">', copy: copy.innerHTML, label: 'Anudeep Gupta', btn: 'Play from episode 1', go: () => $('#live').scrollIntoView() },
  ...ROWS.top5.map(id => { const t = T[id]; return { html: art(t, true), label: t.name, btn: 'Open this one', go: () => open(id),
    copy: `<h3>${t.name}</h3><p class="meta"><span>${t.org}</span><span>${t.year}</span><span>${t.nums[0][0]} ${t.nums[0][1].split(',')[0]}</span></p><p class="log">${t.line}</p>` }; })];
stage.innerHTML = PICKS.map(p => p.html).join(''); Show.mount(stage);
$('#picks').innerHTML = PICKS.map((p, i) => `<button type="button" aria-pressed="${!i}" aria-label="${p.label}">${p.thumb || p.html}</button>`).join('');
let at = 0, auto = true, timer = 0;
const HOLD = 6500;
function show(i, first) {
  const old = stage.children[at]; $$('.was', stage).forEach(e => e.classList.remove('was'));
  if (!first && i !== at) old.classList.add('was');
  at = i; glow(i ? AMB[ROWS.top5[i - 1]] : '#3a4bff'); clearTimeout(timer);
  [...stage.children].forEach((c, k) => c.classList.toggle('show', k === i));
  $$('#picks button').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  if (!first) copy.innerHTML = PICKS[i].copy;
  $('span', play).textContent = PICKS[i].btn;
  const bar = $('#picks'), b = bar.children[i]; if (!first) bar.scrollTo({ left: b.offsetLeft - bar.clientWidth / 2 + 60, behavior: calm() ? 'auto' : 'smooth' });
  next();
}
// the big screen moves on by itself until someone chooses, hovers the text or scrolls away
let inView = true, resting = false;
function running() { return auto && !calm() && inView && !resting && !document.hidden && !root.classList.contains('gated') && !dlg.open; }
function next() {
  clearTimeout(timer); const on = running(); Show.play(on && at === 0); $('#home').classList.toggle('held', !on);
  $('#hold').hidden = calm(); $('#hold').innerHTML = `<svg viewBox="0 0 24 24"><path d="${auto ? 'M8 5v14M16 5v14' : 'M8 5l11 7-11 7z'}"/></svg>`; $('#hold').setAttribute('aria-label', auto ? 'Pause the home screen' : 'Play the home screen');
}
$$('#picks button').forEach((b, i) => b.addEventListener('click', () => show(i)));
$('#hold').addEventListener('click', () => { auto = !auto; next(); });
new IntersectionObserver(es => { const v = es[0].isIntersecting; if (v !== inView) { inView = v; next(); } }, { threshold: .35 }).observe($('.hero'));
document.addEventListener('visibilitychange', () => next());
$('.hero').addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || calm()) return; stage.style.setProperty('--px', (e.clientX / innerWidth - .5) * -26 + 'px'); stage.style.setProperty('--py', (e.clientY / innerHeight - .5) * -16 + 'px'); });
play.addEventListener('click', () => PICKS[at].go());

/* ---------- what the role asks for ---------- */
$('#needs').innerHTML = [
  ['Custom packages for advertisers', 'Built the deck and pitched a title partnership for a new school league.', '₹1–2 Cr pitched', 'ssl'],
  ['Selling inventory that expires', 'Presented my team’s plan to fill empty hostel months without a discount.', '+16.3 pts projected', 'beds'],
  ['Pricing a new product', 'Proposed a database that clients paid for.', '$12K × 12', 'tbrc'],
  ['Automating slow workflows', 'Got an Excel drafting tool built that doubled my weekly reports.', '2 → 4', 'tbrc'],
  ['Pilots with targets', 'Wrote go and stop rules into a shoe pilot we proposed.', '₹6L proposed', 'one8'],
  ['Reading customer data', 'Used real GA4 data to show founders where buyers dropped off.', '7 months', 'oohlala']
].map(n => `<button type="button" data-open="${n[3]}"><b>${n[0]}</b><span>${n[1]}</span><strong>${n[2].replace(/ (pitched|projected|proposed)$/, '<small>$1</small>')}</strong><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg></button>`).join('');

/* ---------- title pages ---------- */
const box = $('#dbox');
let from = null;
// the poster you pressed grows into the title page
function open(id, art) {
  if (!art || calm() || !document.startViewTransition) { fill(id); return; }
  art.style.viewTransitionName = 'poster';
  const v = document.startViewTransition(() => { art.style.viewTransitionName = ''; dlg.classList.add('vt'); fill(id); $('.top', box).style.viewTransitionName = 'poster'; });
  v.finished.finally(() => { const p = $('.top', box); if (p) p.style.viewTransitionName = ''; dlg.classList.remove('vt'); });
}
function count(el) {
  const m = el.textContent.match(/^([₹#$~]?|Top )([\d,]+)(\D.*)?$/); if (!m || calm() || el.children.length || el.textContent.includes('→')) return;
  const to = +m[2].replace(/,/g, ''), t0 = performance.now(), dur = 900; if (to < 4) return;
  (function f(n) { const k = Math.min(1, (n - t0) / dur), v = Math.round(to * (1 - Math.pow(1 - k, 4))); el.textContent = m[1] + (m[2].includes(',') ? v.toLocaleString('en-US') : v) + (m[3] || ''); if (k < 1) requestAnimationFrame(f); })(t0);
}
function fill(id) {
  const t = T[id]; if (!t) return; glow(AMB[id]);
  from = document.activeElement;
  box.innerHTML = `<button class="x" type="button" aria-label="Close"><svg viewBox="0 0 20 20" fill="none"><path d="M3 3l14 14M17 3L3 17"/></svg></button>
  <div class="top">${POP[id] && !t.card ? `<img class="far" src="img/${t.img}.webp" alt=""><img class="near" src="img/${POP[id]}.webp" alt="">` : art(t, true)}<h3 id="d-title">${t.name}</h3></div>
  <div class="in"><p class="meta"><span>${t.org}</span><span>${t.year}</span></p><p class="log">${t.line}</p>
  <div class="nums">${t.nums.map(n => `<div><b>${n[0]}</b><span>${n[1]}</span></div>`).join('')}</div>
  <ol class="eps">${t.eps.map((e, i) => `<li style="--i:${i}"><i aria-hidden="true">${i + 1}</i><div><b>${e[0]}</b><p>${e[1]}</p></div></li>`).join('')}</ol>
  ${t.shots ? `<div class="shots">${t.shots.map(s => `<img src="img/${s[0]}.webp" alt="${s[1]}">`).join('')}</div>` : ''}
  <p class="fine">My part: ${t.role}.</p>
  <div class="dl">${t.pdf ? `<a class="play" href="${SITE + t.pdf}" target="_blank" rel="noopener">Open the full deck</a>` : ''}<button class="ghost" type="button" data-next>Next title</button></div></div>`;
  $('.x', box).onclick = () => dlg.close();
  $('[data-next]', box).onclick = () => { const all = Object.keys(T), keep = from; open(all[(all.indexOf(id) + 1) % all.length]); from = keep; };
  if (!dlg.open) dlg.showModal();
  clearTimeout(timer); $$('.nums b', box).forEach(count);
  dlg.scrollTop = 0; $('.x', box).focus({ preventScroll: true });
}
document.addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b) open(b.dataset.open, $('.art', b)); });
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
dlg.addEventListener('close', () => { box.innerHTML = ''; next(); if (from && from.isConnected) from.focus({ preventScroll: true }); });

/* ---------- ad plan ---------- */
const GOALS = {
  launch: { label: 'Launch something new', mix: { ctv: 45, mob: 30, perf: 10, spon: 15 }, why: 'A launch needs people to see it properly once, so the TV screen gets the most. Mobile repeats the message, and a small performance budget catches those who go looking.', rep: 'Afterwards I’d report reach, brand lift and search interest.' },
  sell: { label: 'Sell more this month', mix: { ctv: 15, mob: 35, perf: 50, spon: 0 }, why: 'Half goes where a tap can become an order. Mobile video keeps feeding it new people, and sponsorship can wait for a bigger season.', rep: 'Afterwards I’d report cost per order, repeat orders and which match days sold best.' },
  known: { label: 'Be remembered all season', mix: { ctv: 35, mob: 25, perf: 5, spon: 35 }, why: 'Being on screen in every match is what people remember, so sponsorship and TV share most of the money.', rep: 'Afterwards I’d report brand lift against people who didn’t see the ads.' }
};
const LINES = [['ctv', 'Connected TV', '#3f78ff'], ['mob', 'Mobile video', '#9a5bff'], ['perf', 'Performance', '#f0327f'], ['spon', 'Sponsorship', '#ffb23e']];
$('#goals').innerHTML = Object.entries(GOALS).map(([k, g], i) => `<label><input type="radio" name="goal" id="g-${k}" value="${k}" ${i ? '' : 'checked'}><span>${g.label}</span></label>`).join('');
$('#split').innerHTML = LINES.map(l => `<div data-l="${l[0]}"><div class="l"><b>${l[1]}</b><span></span></div><div class="bar"><i style="background:${l[2]}"></i></div></div>`).join('');
const money = l => l >= 100 ? `₹${+(l / 100).toFixed(2)} Cr` : `₹${l < 10 ? +l.toFixed(1) : Math.round(l)} lakh`;
const people = n => n >= 1e7 ? `${(n / 1e7).toFixed(n >= 1e8 ? 1 : 2)} Cr` : `${(n / 1e5).toFixed(1)} lakh`;
let shown = 0, tween = 0, set3d = null, mix3d = null;
function plan() {
  const s = +$('#budget').value; $('#budget').style.setProperty('--f', s + '%');
  let lakh = 10 * Math.pow(50, s / 100); lakh = lakh < 50 ? Math.round(lakh) : Math.round(lakh / 5) * 5;
  const g = GOALS[$('input[name=goal]:checked').value], m = { ...g.mix };
  const small = lakh < 50 && m.spon > 0;
  if (small) { m.mob += m.spon; m.spon = 0; }
  $('#budOut').textContent = money(lakh); mix3d = m; if (set3d) set3d.set(m);
  let views = 0;
  for (const [k] of LINES) {
    const spend = lakh * m[k] / 100, row = $(`[data-l=${k}]`);
    if (k !== 'spon') views += spend * 1e5 / Math.max(1, +$('#r-' + k).value || 1) * 1000;
    $('.l span', row).innerHTML = `<i>${m[k]}%</i>${m[k] ? money(spend) : '₹0'}`;
    $('.bar i', row).style.width = m[k] + '%';
  }
  const from0 = shown, t0 = performance.now(), id = ++tween; shown = views;
  if (calm()) $('#views').textContent = people(views);
  else (function f(n) { if (id !== tween) return; const k = Math.min(1, Math.max(0, n - t0) / 450), e = 1 - Math.pow(1 - k, 3); $('#views').textContent = people(from0 + (views - from0) * e); if (k < 1) requestAnimationFrame(f); })(t0);
  $('#why').textContent = small ? 'Under ₹50 lakh I’d skip sponsorship, because the money would be spread too thin to be noticed. That share moves to mobile video, where a small budget can still repeat.' : g.why;
  $('#report').textContent = g.rep + (m.spon ? ' Sponsorship is left out of the view count.' : '');
}
$('#brief').addEventListener('input', plan); $('#brief').addEventListener('submit', e => e.preventDefault()); plan();

/* ---------- contact ---------- */
const WAYS = [['A 15-minute call', 'Pick a time in my calendar.', 'Book the call', 'https://calendar.app.google/GHTx8vktZ8kw6CNe8'], ['The one-pager', 'My resume, as a PDF.', 'Open the resume', SITE + '/me/docs/resume-analyst.pdf'], ['A message', 'I reply on LinkedIn.', 'Message on LinkedIn', 'https://www.linkedin.com/in/itsanudeepgupta/']];
$('#plans').innerHTML = WAYS.map(w => `<button type="button" role="radio"><b>${w[0]}</b><span>${w[1]}</span></button>`).join('');
const ways = $$('#plans button');
function pick(i, focus) { ways.forEach((b, k) => { b.setAttribute('aria-checked', k === i); b.tabIndex = k === i ? 0 : -1; }); $('#go').textContent = WAYS[i][2]; $('#go').href = WAYS[i][3]; if (focus) ways[i].focus(); }
ways.forEach((b, i) => { b.onclick = () => pick(i); b.onkeydown = e => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: 2, ArrowUp: 2 }[e.key]; if (d) { e.preventDefault(); pick((i + d) % 3, true); } }; });
pick(0);
$('#copyMail').onclick = async e => { const b = e.currentTarget; try { await navigator.clipboard.writeText('anudeepgupta31@gmail.com'); b.textContent = 'Copied'; } catch { b.textContent = 'Select it to copy'; } setTimeout(() => b.textContent = 'Copy email', 1800); };

/* ---------- which tab is lit ---------- */
const tabs = $$('#tabs a'), secs = tabs.map(a => $(a.getAttribute('href')));
function lit() { const len = root.scrollHeight - innerHeight; $('#head').style.transform = `scaleX(${len > 0 ? Math.min(1, scrollY / len) : 0})`; root.classList.toggle('away', scrollY > 160); let k = 0; let best = -1e9; secs.forEach((s, i) => { const y = s.getBoundingClientRect().top; if (y < innerHeight * .45 && y > best) { best = y; k = i; } }); if (innerHeight + scrollY > document.documentElement.scrollHeight - 60) k = secs.length - 1; tabs.forEach((a, i) => { a.classList.toggle('on', i === k); i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }); }
let litRaf = 0; const later = () => { if (!litRaf) litRaf = requestAnimationFrame(() => { litRaf = 0; lit(); }); };
addEventListener('scroll', later, { passive: true }); lit();

/* ---------- who's watching ---------- */
// Each profile changes the opening line, the main button and which rows come first.
const face = (img, bg) => `<i style="background:${bg}"></i><u><img src="img/who-${img}.webp" alt=""></u>`;
const WHO = {
  analyst: { name: 'The analyst', sub: 'Pricing and research', face: face('analyst', 'linear-gradient(160deg,#3f7bff,#123bb0)'), fav: 'tbrc' },
  pitcher: { name: 'The pitcher', sub: 'Sponsors and ad plans', face: face('pitcher', 'linear-gradient(160deg,#a35bff,#4d17b8)'), fav: 'ssl', line: 'I like working out where an advertiser’s money should go, then asking for it. This is how a badminton player ended up pitching sponsors.' },
  organiser: { name: 'The organiser', sub: 'Live events', face: face('organiser', 'linear-gradient(160deg,#ff5c9a,#b3134f)'), fav: 'hyrox', line: 'I ran the Masters’ Union zone at HYROX Delhi for three days and a cricket auction for 60 students. Being on the floor taught me what sponsors pay for.' },
  gamer: { name: 'The gamer', sub: 'Esports and data', face: face('gamer', 'linear-gradient(160deg,#ffb23e,#d9560f)'), fav: 'titans', line: 'I led a college esports team and played badminton for Telangana at national level. I read a business the way I read a match: find where it’s being lost.' }
};
$('#who').innerHTML = Object.entries(WHO).map(([k, w], i) => `<button type="button" data-who="${k}" style="--i:${i}"><span class="face">${w.face}</span><b>${w.name}</b><small>${w.sub}</small></button>`).join('');
$$('#who button').forEach(b => { b.addEventListener('click', () => Intro.choose(b, b.dataset.who)); b.addEventListener('pointerenter', () => Intro.tick()); });
const base = PICKS[0].copy, outside = [$('.rail'), $('main'), $('footer')];
function dress(k) {
  const w = WHO[k]; $('#me').innerHTML = w.face; $('#me').setAttribute('aria-label', `Watching as ${w.name}. Switch profile`);
  PICKS[0].copy = w.line ? base.replace(/<p class="log">[^]*?<\/p>/, `<p class="log">${w.line}</p>`) : base;
  Show.pose(k); const f = $('#fav'); f.dataset.open = w.fav; $('span', f).textContent = `Skip to “${T[w.fav].name}”`;
}
function enter(k) {
  outside.forEach(e => e.inert = false); dress(k); scrollTo({ top: 0, behavior: 'instant' }); auto = true;
  copy.innerHTML = PICKS[0].copy; root.classList.remove('enter'); void root.offsetWidth; root.classList.add('enter'); show(0, true); lit(); watch(); if (!calm()) [0, 1, 2, 3].forEach(i => setTimeout(() => Intro.thunk(i), 350 + i * 260));
  setTimeout(() => root.classList.remove('enter'), 2400); play.focus({ preventScroll: true }); resting = false; next();
}
const lock = () => outside.forEach(e => e.inert = true);
$('#me').onclick = () => { lock(); Intro.who(); next(); };
$('#replay').onclick = () => { lock(); Intro.replay(); next(); };
$('#calm').onclick = () => { setCalm(!calm()); next(); };
$('#calm').textContent = calm() ? 'Turn effects on' : 'Turn effects off';

/* ---------- things arrive as you reach them ---------- */
let seen = null;
function watch() {
  if (seen) return;
  seen = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; seen.unobserve(e.target); e.target.classList.add('seen'); if (e.target.id === 'need') $$('strong', e.target).forEach(count); if (e.target.id === 'plan') { shown = 0; plan(); } }), { threshold: .14 });
  $$('main > section:not(.hero)').forEach(s => seen.observe(s));
}
// the 3D set loads only when the plan is close, and only draws while it is on screen
new IntersectionObserver(async (es, io) => {
  if (!es.some(e => e.isIntersecting)) return; io.disconnect(); const host = $('#set');
  try {
    const { makeScreens } = await import('./screens.js?v=1'); await document.fonts.load('800 100px Anek'); host.hidden = false;
    set3d = makeScreens(host, { ctv: '#3f78ff', mob: '#9a5bff', perf: '#f0327f', spon: '#ffb23e' });
    if (!set3d) { host.hidden = true; return; } set3d.set(mix3d);
    new IntersectionObserver(e => set3d.play(e[e.length - 1].isIntersecting && !calm()), { threshold: .05 }).observe(host);
  } catch { host.hidden = true; }
}, { rootMargin: '700px' }).observe($('#plan'));

/* ---------- picture wall: you stand inside a ring of screens ---------- */
const WALL = [['nivia-odc', 'Presenting the India jersey launch plan to NIVIA'], ['conclave-guest', 'With Manish, VP, Commercial Partnerships at JioBLAST, at I Am Game 2026'], ['one8-prashant-kohli', 'With Prashant Kohli, Brand Director for one8'], ['smg-auction-team', 'The SMG Club team after the auction draft'], ['iamgame-guest', 'With K. Srinivas Rao, Head of Sports Group at Times of India'], ['viren-rasquinha', 'With Viren Rasquinha, former India hockey captain'], ['sport-india-2026', 'Sport India Conference 2026, Bharat Mandapam'], ['neel-shah', 'With Neel Shah, CEO of Dream Sports Foundation'], ['hudle-ceo', 'With Suhail Narain, founder and CEO of Hudle'], ['iamgame-awards', 'Masters’ Union at the EY I Am Game Sports Awards 2026'], ['nimish-raut', 'With Nimish Raut, who leads esports partnerships at NODWIN Gaming'], ['pro-panja', 'With Parvinn Dabass, owner of the Pro Panja League'], ['smg-night', 'Mentorship dinner with Karndeep Sharma, AVP Marketing at NODWIN Gaming'], ['badminton', 'On court']];
{
  const wall = $('#wall'), ring = $('#ring3'), N = WALL.length, A = 360 / N; let pos = 0, vel = 0, goal = null, drag = null, on = false, raf = 0, front = -1, last = 0, moved = 0;
  ring.innerHTML = WALL.map((w, i) => `<figure style="--a:${i * A}deg" data-k="${i}"><img src="img/wall/${w[0]}.webp" alt="${w[1]}" loading="lazy" draggable="false"></figure>`).join('');
  const figs = $$('figure', ring);
  const paint = () => { ring.style.setProperty('--turn', -pos * A + 'deg'); const f = ((Math.round(pos) % N) + N) % N; if (f !== front) { front = f; figs.forEach((e, i) => e.classList.toggle('front', i === f)); $('#w-cap').textContent = WALL[f][1]; } };
  const tick = n => {
    const dt = Math.min(.05, (n - last) / 1000); last = n;
    if (!drag) { if (goal !== null) { pos += (goal - pos) * (1 - Math.exp(-dt * 7)); if (Math.abs(goal - pos) < .002) { pos = goal; goal = null; hold = n + 3500; } } else if (Math.abs(vel) > .05) { pos += vel * dt; vel *= Math.exp(-dt * 2.4); hold = n + 1500; } else if (n > hold && !over) pos += dt * .22; }
    paint(); raf = requestAnimationFrame(tick);
  };
  let hold = 0, over = false;
  const go = d => { goal = Math.round(goal === null ? pos : goal) + d; vel = 0; if (calm()) { pos = goal; goal = null; paint(); } };
  $('#w-prev').onclick = () => go(-1); $('#w-next').onclick = () => go(1);
  wall.addEventListener('pointerenter', e => { over = e.pointerType === 'mouse'; }); wall.addEventListener('pointerleave', () => { over = false; });
  wall.addEventListener('pointerdown', e => { drag = { x: e.clientX, p: pos, t: performance.now() }; moved = 0; goal = null; vel = 0; });
  addEventListener('pointermove', e => { if (!drag) return; const k = innerWidth < 820 ? 250 : 400, was = pos, n = performance.now(); pos = drag.p - (e.clientX - drag.x) / k; moved = Math.max(moved, Math.abs(e.clientX - drag.x)); vel = vel * .6 + (pos - was) / Math.max(.008, (n - drag.t) / 1000) * .4; drag.t = n; if (calm()) paint(); });
  const up = () => { if (!drag) return; drag = null; vel = calm() ? 0 : Math.max(-7, Math.min(7, vel)); }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
  ring.addEventListener('click', e => { const f = e.target.closest('figure'); if (!f || moved > 6) return; let d = (+f.dataset.k - Math.round(pos)) % N; if (d > N / 2) d -= N; if (d < -N / 2) d += N; go(d); });
  new IntersectionObserver(es => { const v = es[es.length - 1].isIntersecting; if (v === on) return; on = v; cancelAnimationFrame(raf); if (on && !calm()) { last = performance.now(); raf = requestAnimationFrame(tick); } }).observe(wall);
  paint();
}
/* ---------- trailer, ground, scoreboard ---------- */
Show.trailer([
  { c: 'pose-gamer', b: 'I played.', s: 'Badminton for Telangana, then in-game leader of a college esports team' },
  { a: 'dots', b: 'I learned to price.', s: '12 clients at $12K each for a database I proposed' },
  { v: 'hyrox-tall', tall: 1, b: 'I ran the floor.', s: 'HYROX Delhi, 10,500 athletes over three days' },
  { v: 'auction', b: 'I ran the room.', s: 'A live cricket auction for 60 students in ten teams' },
  { i: 'stage', p: '40% 30%', b: 'I pitched.', s: 'Top 3 of 50 teams with an India jersey launch plan' },
  { a: 'track', b: 'I went to sponsors.', s: 'A ₹1–2 Cr title partnership, pitched for a new school league' },
  { i: 'one8-me', p: '70% 10%', end: 1, b: 'Next, your team.', s: 'Product and Revenue Strategy, Sports' }
], { dots: artDots, track: artTrack });
Show.ground(27.5, 43.8); Show.board();
$('#fxbar').hidden = !calm(); $('#fxon').onclick = () => { setCalm(false); scrollTo(0, 0); history.replaceState(null, '', location.pathname); location.reload(); };
if (calm()) $('#begin b').textContent = 'Tap to start with effects';
if (root.classList.contains('gated')) { lock(); dress('analyst'); show(0, true); Intro.start(enter); $('#begin').focus({ preventScroll: true }); }
else { dress('analyst'); show(0, true); watch(); Intro.start(enter); root.classList.remove('gated'); $('#gate').dataset.step = 'off'; next(); }
window.appReady = true;
}
