'use strict';
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SITE = 'https://anudeepgupta.me';

/* ---------- key art drawn from each project's own numbers ---------- */
// A running track seen from above. School Sports League.
function artTrack() {
  const lanes = ['#f0327f', '#e93b6c', '#df455a', '#e8563f', '#f06a2c', '#f7862a'];
  return `<svg viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice"><rect width="600" height="600" fill="#0f2f8f"/><g transform="rotate(24 300 300)">` +
    lanes.map((c, i) => `<rect x="${40 + i * 30}" y="${40 + i * 30}" width="${520 - i * 60}" height="${1100 - i * 60}" rx="${260 - i * 30}" fill="${c}" stroke="#fff" stroke-width="3"/>`).join('') +
    `<rect x="220" y="220" width="160" height="740" rx="80" fill="#1c9a55"/><path d="M40 420h180" stroke="#fff" stroke-width="8"/></g></svg>`;
}
// 80 hostel windows. 22 lit is 27.5%, 35 lit is 43.75%.
function artBeds() {
  const order = [...Array(80).keys()].sort((a, b) => (a * 37 + 11) % 80 - (b * 37 + 11) % 80);
  let h = '';
  order.forEach((k, r) => {
    const x = 118 + (k % 8) * 47, y = 36 + Math.floor(k / 8) * 52;
    h += `<rect x="${x}" y="${y}" width="31" height="36" rx="3" fill="${r < 22 ? '#ffc95c' : r < 35 ? '#ff6f91' : '#22305f'}"/>`;
  });
  return `<svg viewBox="0 0 600 600" preserveAspectRatio="xMidYMin slice"><rect width="600" height="600" fill="#0c1a4c"/><circle cx="520" cy="90" r="44" fill="#dfe6ff"/><circle cx="502" cy="80" r="40" fill="#0c1a4c"/><rect x="92" y="10" width="416" height="600" fill="#17234f"/>${h}</svg>`;
}
// 600 projects in the database as dots, with its 12 clients in white.
function artDots() {
  let h = '';
  const lit = new Set([33, 79, 118, 164, 201, 243, 287, 316, 362, 405, 91, 262]);
  for (let i = 0; i < 600; i++) {
    const x = 12 + (i % 24) * 25, y = 12 + Math.floor(i / 24) * 25, on = lit.has(i);
    h += `<circle cx="${x}" cy="${y}" r="${on ? 11 : 4 + 3 * Math.sin(i % 24 / 4 + Math.floor(i / 24) / 3)}" fill="${on ? '#fff' : '#48e0b4'}"/>`;
  }
  return `<svg viewBox="0 0 600 600" preserveAspectRatio="xMidYMin slice"><rect width="600" height="600" fill="#06493f"/>${h}</svg>`;
}

// Shoppers leaving at each step of a checkout. A shape, not a chart.
function artFunnel() {
  const w = [520, 430, 170, 120];
  return `<svg viewBox="0 0 640 400" preserveAspectRatio="xMidYMin slice"><rect width="640" height="400" fill="#4a1033"/>${w.map((x, i) => `<rect x="${320 - x / 2}" y="${34 + i * 58}" width="${x}" height="44" rx="6" fill="${['#ff8fb0', '#ff6a96', '#ffc95c', '#fff'][i]}"/>`).join('')}${[0, 1, 2, 3, 4, 5, 6].map(i => `<circle cx="${i % 2 ? 480 + i * 14 : 160 - i * 14}" cy="${150 + i * 26}" r="7" fill="#ff6a96"/>`).join('')}</svg>`;
}
// 19 brands in rank order, with the sixth one lit.
function artRank() {
  return `<svg viewBox="0 0 640 400" preserveAspectRatio="xMidYMin slice"><rect width="640" height="400" fill="#b8431f"/>${[...Array(19).keys()].map(i => `<rect x="${32 + i * 30.6}" y="${40 + i * 11}" width="22" height="400" rx="4" fill="${i === 5 ? '#fff' : '#e8703f'}"/>`).join('')}</svg>`;
}
// A star coming apart.
function artStar() {
  return `<svg viewBox="0 0 640 400" preserveAspectRatio="xMidYMin slice"><rect width="640" height="400" fill="#23262f"/><g fill="#ff4b3a">${[0, 72, 144, 216, 288].map((a, i) => `<path transform="translate(320 160) rotate(${a}) translate(0 ${-10 - i * 9})" d="M0 -140L34 -44L0 0L-34 -44Z"/>`).join('')}</g></svg>`;
}

/* ---------- the catalogue ---------- */
const T = {
  ssl: { name: 'The Title Partner', org: 'School Sports League', year: 'Nov 2026 to now', role: 'Sponsorships and operations intern', art: artTrack,
    line: 'A new school league needed a title partner. I built the deck and pitched it at ₹1–2 Cr.',
    nums: [['₹1–2 Cr', 'title partnership pitched, cash and in kind'], ['1,500', 'students the league is planned for'], ['4 days', 'of play, Jan 2027']],
    eps: [['Build the package', 'I wrote the full SSL’27 sponsor deck for a league with no past season to point to.'], ['Take it to brands', 'The pitch asked for ₹1–2 Cr as a mix of cash and in-kind support, and one8 came on board.'], ['Plan what sponsors are buying', 'I also work on the points system, school outreach, travel and bookings.']] },
  beds: { name: 'The Unsold Beds', org: 'goSTOPS', year: 'Sep 2026', role: 'Team of four, I presented to the judges', art: artBeds, pdf: '/me/docs/gostops-gtm.pdf',
    line: 'Hostel beds and ad slots share a problem: unsold today is gone tomorrow. Our plan fills the empty months without cutting the price.',
    nums: [['Top 5', 'of 93 teams'], ['27.5 → 43.8%', 'July to September occupancy, projected'], ['₹11.9 Cr', 'added revenue projected, on ₹8.2 Cr of costs']],
    eps: [['Find the real gap', 'Guests paid about the same per bed in July as in May. All of the lost revenue came from beds nobody booked.'], ['Pick who can buy', 'Of six segments we chose two that are free in July: graduates waiting to join work, and companies planning offsites.'], ['Package it', 'A fixed programme for graduates and whole-property buyouts for companies. Revenue per bed was modelled to go from ₹300 to ₹559.']],
    shots: [['gostops-gap', 'Slide: every bed earns ₹475 less a night in July than in May'], ['gostops-numbers', 'Slide: revenue build-up from ₹300 to ₹559 per bed']] },
  tbrc: { name: 'The Database', org: 'The Business Research Company', year: 'Jul 2022 to Apr 2025', role: 'Associate Consultant', art: artDots,
    line: 'I proposed a data product my company didn’t sell yet. Twelve clients bought it at $12K each.',
    nums: [['12', 'clients at $12K each'], ['600+', 'green hydrogen projects tracked'], ['7 → 2–3', 'business days to deliver a report']],
    eps: [['Spot the product', 'I proposed and built a database of 600+ green hydrogen projects.'], ['Automate the routine', 'I proposed an Excel drafting workflow and got it built. My output went from 2 reports a week to 4.'], ['Help sales sell', 'I wrote sample pages on request, which helped the sales team pitch 500–600 reports.'], ['Size markets, a lot of them', '55+ reports across 10 industries, each with market sizing and growth drivers.']] },
  nivia: { name: 'Wear the Blue', org: 'NIVIA', year: 'Aug 2026', role: 'Team project, I led research, pricing, budget and the sales model', img: 'nivia', pos: '50% 22%', pdf: '/me/docs/nivia-gtm.pdf',
    line: 'A launch plan for India’s football jersey, with the media money placed where a click can become a sale.',
    nums: [['Top 3', 'of 50 teams'], ['₹50L', 'launch budget'], ['30K', 'jerseys in 90 days, base case']],
    eps: [['Size the audience', '157.2M people watched the ISL in 2024–25, up 18% on the year before.'], ['Price against the fake', 'Unofficial shirts sell at about ₹999 and premium official ones start at ₹4,299. We put the main shirts at ₹1,499 to ₹2,499.'], ['Split the media', 'The four biggest lines were performance ads at ₹12L, creators at ₹11L, tournaments at ₹9L and city screens at ₹8L.']],
    shots: [['nivia-fans', 'Slide: three audiences, the match fan, the style fan and the player']] },
  one8: { name: 'The Proving Ground', org: 'one8', year: 'Dec 2026', role: 'Team of four, I led research, the model and the deck', img: 'one8', pos: '62% 50%', pdf: '/me/docs/one8-proving-ground.pdf',
    line: 'Test the next training shoe in public, with a small budget and clear rules for when to stop.',
    nums: [['Top 8', 'of 60 teams'], ['₹6L', 'for a 90-day pilot'], ['100', 'athletes in the test squad']],
    eps: [['Ask the athletes', 'I polled 10 hybrid athletes. Nine of them use two or more pairs of shoes.'], ['Design the pilot', 'A squad wear-tests the shoe in the open around HYROX Noida, and the results get published.'], ['Set go and stop targets', 'Product, sales, repeat interest and cost per sale each had a target and a fallback.']],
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
    line: 'A famous esports team with fans everywhere and losses every year.',
    nums: [['DKK 5.4M', 'annual EBITDA loss diagnosed']],
    eps: [['Read the accounts', 'I worked out where a well-known team was losing its money.'], ['Plan the turnaround', 'An asset-light model, paid membership sold direct to fans, and an India creator plan.']] }
};
const ROWS = { top5: ['ssl', 'beds', 'tbrc', 'nivia', 'one8'], live: ['hyrox', 'auction', 'titans'], data: ['oohlala', 'store', 'pepper', 'astralis'] };
const art = (t, eager) => t.art ? t.art() : `<img src="img/${t.img}.webp" alt="" style="--pos:${t.pos}" ${eager ? '' : 'loading="lazy"'}>`;

/* ---------- rows ---------- */
for (const el of $$('[data-row]')) {
  const ids = ROWS[el.dataset.row], ranked = el.classList.contains('ranks');
  el.innerHTML = ids.map((id, i) => {
    const t = T[id];
    return `<button class="card" type="button" data-open="${id}">${ranked ? `<span class="n" aria-hidden="true">${i + 1}</span>` : ''}<span class="art">${art(t)}${t.video ? `<video src="img/${t.video}.mp4" muted loop playsinline preload="none"></video>` : ''}<span class="cap"><b>${t.name}</b><span>${t.org}. ${ranked ? `${t.nums[0][0]} ${t.nums[0][1].split(',')[0]}` : `${t.nums[0][0]} ${t.nums[0][1]}`}</span></span></span></button>`;
  }).join('');
  // arrow keys move along a row, as a TV remote does
  el.addEventListener('keydown', e => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!d) return;
    const c = $$('.card', el), n = c[c.indexOf(document.activeElement) + d];
    if (n) { e.preventDefault(); n.focus({ preventScroll: true }); n.scrollIntoView({ behavior: still ? 'auto' : 'smooth', inline: 'center', block: 'nearest' }); }
  });
}
// resting on a card with footage plays it
if (matchMedia('(hover:hover)').matches && !still) for (const c of $$('.card')) {
  const v = $('video', c); if (!v) continue;
  c.addEventListener('pointerenter', () => { v.play().then(() => v.classList.add('on')).catch(() => {}); });
  c.addEventListener('pointerleave', () => { v.pause(); v.classList.remove('on'); });
}

/* ---------- big screen ---------- */
const stage = $('#stage'), copy = $('#copy'), play = $('#play');
const PICKS = [{ html: '<img src="img/stage.webp" alt="" style="--pos:50% 40%">', copy: copy.innerHTML, label: 'Anudeep Gupta', btn: 'Start with the top 5', go: () => $('#top5').scrollIntoView() },
  ...ROWS.top5.map(id => { const t = T[id]; return { html: art(t, true), label: t.name, btn: 'Open this one', go: () => open(id),
    copy: `<h3>${t.name}</h3><p class="meta"><span>${t.org}</span><span>${t.year}</span><span>${t.nums[0][0]} ${t.nums[0][1].split(',')[0]}</span></p><p class="log">${t.line}</p>` }; })];
stage.innerHTML = PICKS.map(p => p.html).join('');
$('#picks').innerHTML = PICKS.map((p, i) => `<button type="button" aria-pressed="${!i}" aria-label="${p.label}">${p.html}</button>`).join('');
let at = 0;
function show(i, first) {
  at = i;
  [...stage.children].forEach((c, k) => c.classList.toggle('show', k === i));
  $$('#picks button').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  if (!first) copy.innerHTML = PICKS[i].copy;
  $('span', play).textContent = PICKS[i].btn;
}
show(0, true);
$$('#picks button').forEach((b, i) => b.addEventListener('click', () => show(i)));
play.addEventListener('click', () => PICKS[at].go());

/* ---------- what the role asks for ---------- */
$('#needs').innerHTML = [
  ['Custom packages for advertisers', 'Built and pitched a title partnership for a new school league.', '₹1–2 Cr', 'ssl'],
  ['Selling inventory that expires', 'Planned how to fill empty hostel months without a discount.', '+16.3 pts', 'beds'],
  ['Pricing a new product', 'Proposed a database that clients paid for.', '$12K × 12', 'tbrc'],
  ['Automating slow workflows', 'Got an Excel drafting tool built that doubled my weekly reports.', '2 → 4', 'tbrc'],
  ['Pilots with targets', 'Wrote go and stop rules before any money was spent.', '₹6L', 'one8'],
  ['Reading customer data', 'Used real GA4 data to show founders where buyers dropped off.', '7 months', 'oohlala']
].map(n => `<button type="button" data-open="${n[3]}"><b>${n[0]}</b><span>${n[1]}</span><strong>${n[2]}</strong><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg></button>`).join('');

/* ---------- title pages ---------- */
const dlg = $('#detail'), box = $('#dbox');
let from = null;
function open(id) {
  const t = T[id]; if (!t) return;
  from = document.activeElement;
  box.innerHTML = `<button class="x" type="button" aria-label="Close"><svg viewBox="0 0 20 20" fill="none"><path d="M3 3l14 14M17 3L3 17"/></svg></button>
  <div class="top">${t.video && !still ? `<video src="img/${t.video}.mp4" poster="img/${t.img}.webp" muted loop autoplay playsinline></video>` : art(t, true)}<h3 id="d-title">${t.name}</h3></div>
  <div class="in"><p class="meta"><span>${t.org}</span><span>${t.year}</span></p><p class="log">${t.line}</p>
  <div class="nums">${t.nums.map(n => `<div><b>${n[0]}</b><span>${n[1]}</span></div>`).join('')}</div>
  <ol class="eps">${t.eps.map((e, i) => `<li><i aria-hidden="true">${i + 1}</i><div><b>${e[0]}</b><p>${e[1]}</p></div></li>`).join('')}</ol>
  ${t.shots ? `<div class="shots">${t.shots.map(s => `<img src="img/${s[0]}.webp" alt="${s[1]}">`).join('')}</div>` : ''}
  <p class="fine">My part: ${t.role}.</p>
  <div class="dl">${t.pdf ? `<a class="play" href="${SITE + t.pdf}" target="_blank" rel="noopener">Open the full deck</a>` : ''}<button class="ghost" type="button" data-next>Next title</button></div></div>`;
  $('.x', box).onclick = () => dlg.close();
  $('[data-next]', box).onclick = () => { const all = Object.keys(T), keep = from; open(all[(all.indexOf(id) + 1) % all.length]); from = keep; };
  if (!dlg.open) dlg.showModal();
  dlg.scrollTop = 0; $('.x', box).focus({ preventScroll: true });
}
document.addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (b) open(b.dataset.open); });
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
dlg.addEventListener('close', () => { box.innerHTML = ''; if (from && from.isConnected) from.focus({ preventScroll: true }); });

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
function plan() {
  const s = +$('#budget').value; $('#budget').style.setProperty('--f', s + '%');
  let lakh = 10 * Math.pow(50, s / 100); lakh = lakh < 50 ? Math.round(lakh) : Math.round(lakh / 5) * 5;
  const g = GOALS[$('input[name=goal]:checked').value], m = { ...g.mix };
  const small = lakh < 50 && m.spon > 0;
  if (small) { m.mob += m.spon; m.spon = 0; }
  $('#budOut').textContent = money(lakh);
  let views = 0;
  for (const [k] of LINES) {
    const spend = lakh * m[k] / 100, row = $(`[data-l=${k}]`);
    if (k !== 'spon') views += spend * 1e5 / Math.max(1, +$('#r-' + k).value || 1) * 1000;
    $('.l span', row).innerHTML = `<i>${m[k]}%</i>${m[k] ? money(spend) : '₹0'}`;
    $('.bar i', row).style.width = m[k] + '%';
  }
  $('#views').textContent = people(views);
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
function lit() { let k = 0; secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * .45) k = i; }); if (innerHeight + scrollY > document.documentElement.scrollHeight - 60) k = secs.length - 1; tabs.forEach((a, i) => { a.classList.toggle('on', i === k); i === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); }); }
addEventListener('scroll', lit, { passive: true }); lit();
}
