/* Chat with Anudeep (general portfolio, 12 Dec): typed questions go to an AI that answers only from Anudeep's notes;
   if it is unavailable, the fixed answers below take over. Same service as the SRH site's bot. */
(function () {
  var $ = function (s) { return document.querySelector(s); };
  var LINKEDIN = 'https://www.linkedin.com/in/itsanudeepgupta/', BOOK = 'https://calendar.app.google/GHTx8vktZ8kw6CNe8', INSTAGRAM = 'https://www.instagram.com/itsanudeepgupta/', X = 'https://x.com/_anudeep_gupta_';
  var bot = $('#bot'); if (!bot) return;
  var botBtn = $('#bot-btn'), msgs = $('#bot-msgs'), teaser = $('#bot-teaser');
  var say = function (text, who, href, linkText) {
    var m = document.createElement('div'); m.className = 'm ' + (who || 'b'); m.textContent = text;
    if (href) { var a = document.createElement('a'); a.href = href; a.textContent = linkText; if (/^http/.test(href) || /\.pdf$/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; } m.appendChild(a); }
    msgs.appendChild(m); msgs.scrollTop = msgs.scrollHeight; return m;
  };
  var KB = [
    { k: ['10th', 'tenth', 'class x', 'class 10', 'ssc', 'school', 'st martin', 'cbse'], a: 'Class X at St. Martin’s High School, Hyderabad (CBSE, 2017): a perfect 10/10 CGPA, one of 9 students to get it. I was also playing national-level badminton and earned a maroon belt in Kung Fu.' },
    { k: ['12th', 'twelfth', 'class xii', 'class 12', 'intermediate', 'inter ', 'junior college', 'avinash', 'tsbie'], a: 'Class XII at Avinash College of Commerce, Hyderabad (TSBIE, 2017–19): 90.5%. I won a 95% merit scholarship (₹50K) for Class XI and was runner-up in the college cricket tournament.' },
    { k: ['bba', 'degree', 'graduation', 'graduate', 'undergrad', 'bachelor', 'icfai', 'ibs', 'college'], a: 'BBA at ICFAI Business School, Hyderabad (2019–22): CGPA 9.75/10, in the top 5% of 650+ students, with a ₹3.3L merit scholarship.' },
    { k: ['masters union', 'masters', 'mu ', 'pgp', 'mba', 'currently studying', 'studying now', 'sports management', 'gre', 'scholarship'], a: 'I’m in the founding cohort of the PGP in Sports Management & Gaming at Masters’ Union, Gurugram, on the Pankaj Bansal Scholarship for Young Leaders (₹5.5L). GRE 328. I was 1 of 8 picked for the SMG Club core committee from about 500 students.' },
    { w: 0.8, k: ['study', 'studied', 'education', 'qualification', 'academic'], a: 'Quick version: Class X at St. Martin’s (10/10 CGPA), Class XII at Avinash College (90.5%), a BBA at ICFAI Business School (9.75/10), and now the Sports Management & Gaming PGP at Masters’ Union. Ask about any of them for more.' },
    { k: ['how many years', 'years of experience', 'experience', 'how long', 'worked for', 'work ex', 'job', 'career', 'worked'], a: 'Nearly 3 years: I was an Associate Consultant at The Business Research Company (TBRC), Hyderabad, from July 2022 to April 2025. Before that I interned at Examate and Unschool.' },
    { w: 1.3, k: ['tbrc', 'business research', 'research company', 'consultant', 'research', 'report'], a: 'At TBRC I proposed a green hydrogen database that became a new TBRC product, bought by 12 clients at $12K each. I also proposed an automated drafting workflow that doubled weekly output from 2 to 4 reports, and cut delivery from 7 to 2–3 business days across 55+ reports in 10 industries.' },
    { k: ['certificat', 'certified', 'google ads', 'coursera', 'ibm', 'gre', 'bloomberg'], a: 'GRE 328 (Quant 165, Verbal 163). Certificates: Google Ads Search and Display (2023), Bloomberg Finance Fundamentals (2026), MyCaptain’s 4-month Digital Marketing Pro course (Nov 2022 cohort), and 5 IBM data science courses on Coursera (2022). ' },
    { k: ['intern', 'examate', 'unschool', 'imun'], a: 'Examate (2021): I converted 10 of 70+ qualified leads into course enrolments and helped grow the intern team 20%. Unschool: ₹45K+ in sales from 40+ course conversions, which earned a Certificate of Excellence.' },
    { k: ['hyrox'], a: 'At HYROX Delhi (10,500 athletes over 3 days) I took charge of the Masters’ Union zone. When AI-read scorecards produced wrong finish-time tags, I pushed to use HYROX’s official timing data and the errors stopped. Separately, by moving volunteers between stations at peak times, I cleared queues of 80–100 athletes in 10–15 minutes.' },
    { k: ['one8', 'one 8', 'agilitas', 'virat', 'hybrid', 'proving ground', 'shoe', 'training line'], a: 'one8 one-day challenge (Dec 2026): I proposed the one8 Proving Ground, a squad of everyday hybrid athletes who wear-test one8 Training shoes before launch, in public. It starts as a ₹6L, 90-day Delhi NCR pilot with 100 athletes around HYROX Noida. I did the research, the athlete poll, the commercial model and the full deck (team of 4).', href: '#cards', link: 'See my work' },
    { k: ['nivia', 'jersey', 'football'], a: 'NIVIA live challenge: my team came Top 3 of 50 with a ₹50L launch plan for India’s football jersey, modelling 30K sales in 90 days.' },
    { k: ['gostops', 'hostel', 'occupancy'], a: 'goSTOPS one-day challenge: Top 5 of 93 teams, with a plan to lift July–September occupancy from 27.5% to 43.8%.' },
    { k: ['astralis', 'esports strategy'], a: 'The Astralis Paradox: a solo strategy project on why a famous esports team was losing money (its venue, Astralis Nexus, alone had a DKK 5.4M EBITDA loss in 2024), with a turnaround built on an asset-light model, D2C membership and an India creator plan.' },
    { k: ['esports', 'gaming', 'valorant', 'counter strike', 'cs ', 'titans', 'games'], a: 'I was in-game leader for TITANS IBS: 1st in a Valorant tournament and 2nd in Counter-Strike. Later, as event coordinator, I ran 10+ esports tournaments for 250+ players, and grew registrations about 4x (9 to 40) by moving promotion to college dashboards.' },
    { k: ['badminton', 'sport', 'sports', 'play', 'kung fu', 'athlete', 'cricket'], a: 'I represented Telangana in national-level badminton (U19) after placing 3rd in a District U16 tournament. I also hold a maroon belt in Kung Fu, and played competitive Valorant and Counter-Strike.' },
    { k: ['ncc', 'cadet', 'national cadet', 'camp'], a: 'I was an NCC cadet with 33 Andhra Battalion NCC, Sangareddy, and attended the Combined Annual Training Camp in 2014.' }, { k: ['auction', 'ipl auction', 'smg club', 'club'], a: 'I ran an IPL auction for 60 students across 10 teams for the Masters’ Union SMG Club, with wildcards like a star player ruled out injured. It ran on time within ₹5K, Masters’ Union’s Student Union President rated it the best event across the 13 student clubs, and students asked for a repeat. I’m on the club’s core committee and lead its 50+ member gaming community.' },
    { k: ['business', 'entrepreneur', 'startup', 'founder', 'dropshipping', 'better store', 'vortilix', 'voltix', 'revenue'], a: 'Two businesses from zero: The Better Store, a dropshipping store that made ₹5L+ in sales and ₹1L in profit in 6 weeks, about ₹4L of the sales on Meesho (moving there was my idea), and Voltix, a focus-shot startup I co-founded where I lead marketing, pricing and go-to-market.' },
    { k: ['app', 'built', 'build', 'vaadyle', 'meet2tracker', 'ashta chamma', 'product', 'code', 'lovable'], a: 'I’ve built Vaadyle (a daily Indian-music puzzle), Meet2Tracker (meeting notes to action items) and Ashta Chamma (an ancient Indian board game, like Ludo). They’re live, but not yet marketed.' },
    { k: ['business model', 'decoding', 'athletiq', 'messmafia', 'twyde', 'skoolms', 'insurequest', 'chandni chowk', 'deck'], a: 'Decoding Business Models: six businesses my teams designed and pitched from scratch at Masters’ Union, one per model, all graded A: AthletIQ (sports-tech for schools), MessMafia (D2C), TWYDE (marketplace), skooLMS (SaaS), Insurequest (fintech) and Chandni Chowk & Co. (F&B). ', href: '#cards', link: 'See my work' },
    { k: ['oohlala', 'ga4', 'analytics', 'growth plan', 'funnel'], a: 'Oohlala growth plan (Marketing Analytics Lab): Top 5 of 30 teams. We used seven months of the brand’s real GA4 data to show where shoppers dropped off, and ranked three fixes with targets and test plans. I pulled and analysed the data and wrote the recommendation.', href: '#cards', link: 'See the project' },
    { k: ['skill', 'tools', 'excel', 'power bi', 'python', 'canva', 'good at'], a: 'Skills: GTM strategy, campaign planning, market research, consumer segmentation, content and performance marketing, event operations and community building. Tools: Excel, Power BI, Python, Canva and PowerPoint.' },
    { k: ['certificat', 'course', 'bloomberg', 'ibm', 'coursera'], a: 'Certifications: Bloomberg Finance Fundamentals (Nov 2026), Digital Marketing Pro from MyCaptain (Nov 2022) and IBM Data Science courses on Coursera (2022).' },
    { k: ['language', 'telugu', 'hindi', 'tamil', 'speak'], a: 'English, Telugu and Hindi, plus some Tamil.' },
    { k: ['why srh', 'why sunrisers', 'sunrisers', 'srh', 'orange army', 'fan'], a: 'I grew up in Hyderabad in the Orange Army; I was at Uppal in a Sunrisers headband about 12 years ago. I want to help the Sunrisers keep fans engaged all year, across Hyderabad, Eastern Cape and Leeds.', href: '/srh/', link: 'See my Sunrisers plan' },
    { k: ['survey', 'fans said', 'data', 'research', 'findings', 'results'], a: 'I surveyed 353 IPL fans in Nov 2026, 247 of them SRH fans, via SRH fan accounts on X and Reddit. 98% already knew about Eastern Cape and Leeds, but 37% have never been to the home stadium, 75% own no official merch, and 61% of those living in Hyderabad rated a local watch-along 4 or 5 out of 5.', href: '/srh/', link: 'See the results' },
    { k: ['idea', 'thesis', 'plan', 'one orange army', 'proposal'], a: 'One Orange Army: watch-along Nights in Hyderabad through the Sunrisers year, Leeds Women (their games start about 7:30 pm in India) then Eastern Cape then the IPL, with one Passport stamped across all three.', href: '/srh/', link: 'Read the idea' },
    { w: 1.3, k: ['classes', 'student', 'still studying', 'manage', 'attendance', 'online', 'commit full', 'work full', 'how will you', 'how can you', 'balance', 'course end', 'graduate when'], a: 'If I land a full-time role, Masters’ Union lets me take classes online, whether or not the job came through the school, so I can work full-time from day one. Happy to walk you through how I’d balance both on a call.', href: BOOK, link: 'Book a 15-min call' },
    { k: ['available', 'join', 'notice', 'start', 'role', 'hire', 'internship', 'full time', 'full-time', 'looking for', 'opportunit', 'apply', 'vacanc', 'open to', 'open for'], a: 'I’m open to a full-time role starting now: Masters’ Union lets students who land a full-time job take classes online. I can also start an internship now; Masters’ Union allows that at any time, and I’d manage it around my class schedule.' },
    { w: 0.7, k: ['where', 'location', 'based', 'live', 'from', 'hometown', 'city'], a: 'I’m from Hyderabad, and I’m currently in Gurugram for Masters’ Union.' },
    { k: ['contact', 'reach', 'email', 'call', 'linkedin', 'connect', 'talk', 'phone', 'number'], a: 'Book a 15-minute call straight into my calendar, or message me on LinkedIn: linkedin.com/in/itsanudeepgupta.', href: BOOK, link: 'Book a 15-min call' },
    { k: ['resume', 'cv'], a: 'Here’s my one-page resume.', href: 'docs/resume.pdf?v=18', link: 'Open my resume' },
    { k: ['salary', 'ctc', 'pay', 'compensation', 'expect'], a: 'Happy to talk about that on a call. Right now, getting started with the right team matters more to me.' },
    { k: ['favourite cricketer', 'favorite cricketer', 'dhoni', 'msd', 'idol', 'role model', 'inspire', 'inspiration'], a: 'My favourite cricketer is MS Dhoni. I admire his captaincy: calm under pressure, clear-headed in tight finishes, and focused on the team’s plan over the moment.' },
    { k: ['director', 'rajamouli', 'movie', 'movies', 'film', 'cinema'], a: 'My all-time favourite director is SS Rajamouli. I admire his perfectionism (they call him Jakkanna, the sculptor who keeps carving until it’s right) and his advice to work only on what you have passion for. I work the same way.' },
    { k: ['hobby', 'hobbies', 'free time', 'fun'], a: 'Badminton, competitive gaming (Valorant), building small apps, and IPL nights in the stands.' },
    { w: 0.3, k: ['who are you', 'about you', 'about anudeep', 'tell me about', 'introduce', 'yourself', 'who is'], a: 'I’m Anudeep Gupta, from Hyderabad: nearly 3 years in research consulting at TBRC, now in Masters’ Union’s Sports Management & Gaming programme. I’m looking for commercial analyst roles in sports business: sponsorship, merchandise and fan revenue.' },
    { w: 0.4, k: ['hi ', 'hello', 'hey ', 'namaste'], a: 'Hi! Ask me anything about my studies, work, projects or sports.' },
    { w: 0.4, k: ['thank', 'great ', 'cool ', 'nice '], a: 'Thank you! If you’d like to talk, pick a slot in my calendar.', href: BOOK, link: 'Book a 15-min call' }
  ];
  var match = function (q) {
    var t = ' ' + q.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9+\- ]/g, ' ').replace(/\s+/g, ' ') + ' ';
    var best = null, bestScore = 0;
    KB.forEach(function (e) { var sc = 0;
      e.k.forEach(function (k) { var kk = k.trim(); var re = new RegExp('(^|[^a-z0-9])' + kk.replace(/[+]/g, '\\+') + (k.slice(-1) === ' ' ? '([^a-z0-9]|$)' : '')); if (re.test(t)) sc += kk.split(' ').length * (kk.length > 3 ? 2 : 1); });
      sc *= (e.w || 1); if (sc > bestScore) { bestScore = sc; best = e; } });
    return best;
  };
  var answer = function (q) { var best = match(q);
    if (best) say(best.a, 'b', best.href, best.link);
    else say('I don’t have that one in my notes yet. Try asking about my studies, work, projects or sports, or message me on LinkedIn.', 'b', LINKEDIN, 'Message me on LinkedIn'); };
  var AI_URL = 'https://xlodwvmhacwvycqxyzvp.supabase.co/functions/v1/portfolio-chat', hist = [], aiOff = false;
  var respond = function (q) {
    if (aiOff || !window.fetch) { answer(q); return; }
    hist.push({ role: 'user', content: q }); hist = hist.slice(-8);
    var wait = say('…', 'b'); wait.classList.add('typing');
    var ctl = window.AbortController ? new AbortController() : null, tm = setTimeout(function () { if (ctl) ctl.abort(); }, 9000);
    fetch(AI_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: hist }), signal: ctl ? ctl.signal : undefined })
      .then(function (r) { if (r.status === 503) aiOff = true; return r.ok ? r.json() : Promise.reject(r.status); })
      .then(function (d) { clearTimeout(tm); if (!d || !d.text) throw 0;
        wait.classList.remove('typing'); wait.textContent = d.text.replace(/Hey Riser[!,]?\s*/g, '');
        var best = match(q); if (best && best.href) { var a = document.createElement('a'); a.href = best.href; a.textContent = best.link; if (/^http/.test(best.href) || /\.pdf$/.test(best.href)) { a.target = '_blank'; a.rel = 'noopener'; } wait.appendChild(a); }
        hist.push({ role: 'assistant', content: d.text }); msgs.scrollTop = msgs.scrollHeight; })
      .catch(function () { clearTimeout(tm); aiOff = true; wait.remove(); hist.pop(); answer(q); });
  };
  $('#bot-ask').addEventListener('submit', function (e) { e.preventDefault(); var inp = $('#bot-q'), q = inp.value.trim(); if (!q) return; say(q, 'u'); inp.value = ''; setTimeout(function () { respond(q); }, 250); });
  [['Book a call', function () { say('Pick any free slot. It’s a 15-minute Google Meet, and the invite comes straight away.', 'b', BOOK, 'Book a 15-min call'); }],
   ['My resume', function () { say('Here’s my one-page resume.', 'b', 'docs/resume.pdf?v=18', 'Open the PDF'); }],
   ['My best work', function () { say('Start with the cards in “My work”: NIVIA (Top 3 of 50), goSTOPS (Top 5 of 93), one8 (Top 8 of 60) and my fan-growth plan for the Sunrisers.', 'b', '#cards', 'Go to my work'); }]].forEach(function (c) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = c[0]; b.addEventListener('click', function () { say(c[0], 'u'); setTimeout(c[1], 300); }); $('#bot-choices').appendChild(b); });
  var greeted = false;
  var toggle = function (open) {
    var o = open == null ? !bot.classList.contains('open') : open;
    bot.classList.toggle('open', o); botBtn.setAttribute('aria-expanded', String(o)); teaser.classList.add('hide'); if (o) bot.classList.add('seen');
    if (o && !greeted) { greeted = true; say('Hi, I’m Anudeep. Thanks for stopping by!'); setTimeout(function () { say('Ask me anything: where I studied, what I did at TBRC, my projects, or when I can start. I’m an AI that answers only from my own notes.'); }, 450); }
    if (o) setTimeout(function () { var q = $('#bot-q'); if (q && matchMedia('(hover:hover)').matches) q.focus(); }, 200);
  };
  botBtn.addEventListener('click', function () { toggle(); });
  $('#bot-x').addEventListener('click', function () { toggle(false); });
  teaser.addEventListener('click', function () { toggle(true); });
  msgs.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a && a.getAttribute('href') === '#cards') toggle(false); });
  setTimeout(function () { if (!bot.classList.contains('seen')) teaser.classList.remove('hide'); }, 6000);
  setTimeout(function () { teaser.classList.add('hide'); }, 16000);
})();
