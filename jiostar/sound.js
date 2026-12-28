'use strict';
// Every sound on the page, made with Web Audio. There is no audio file.
// Sound.kit(ctx, hit) returns the instruments and three original openings; each one rises and lands at `hit` seconds.
window.Sound = (() => {
  const USE = 0;                                      // which opening the page plays
  function kit(ctx) {
    const out = ctx.createGain(), wet = ctx.createGain(), room = ctx.createConvolver(), limit = ctx.createDynamicsCompressor(), sr = ctx.sampleRate;
    // a large bright room: noise that fades over 2.4 seconds
    const n = Math.floor(sr * 2.4), ir = ctx.createBuffer(2, n, sr);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let lp = 0; for (let i = 0; i < n; i++) { const k = i / n; lp += (Math.random() * 2 - 1 - lp) * (.85 - .6 * k); d[i] = lp * Math.pow(1 - k, 3.2) * Math.min(1, i / (sr * .012)); } }
    room.buffer = ir; out.gain.value = .85; wet.gain.value = .5;
    limit.threshold.value = -8; limit.knee.value = 6; limit.ratio.value = 14; limit.attack.value = .002; limit.release.value = .16;
    wet.connect(room); room.connect(out); out.connect(limit); limit.connect(ctx.destination);
    const env = (g, at, peak, rise, len) => { g.setValueAtTime(.0001, at); g.exponentialRampToValueAtTime(peak, at + rise); g.exponentialRampToValueAtTime(.0001, at + len); };
    const send = (node, pan, amount) => { const p = ctx.createStereoPanner(), s = ctx.createGain(); p.pan.value = pan; s.gain.value = amount; node.connect(p); p.connect(out); p.connect(s); s.connect(wet); };
    function osc(type, f, at, len, dest, detune = 0) { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, at); o.detune.value = detune; o.connect(dest); o.start(at); o.stop(at + len + .05); return o; }
    // glass: a clear note with two overtones that die first
    function bell(at, f, peak, len = 1.4, pan = 0, echo = .7) {
      const m = ctx.createGain(); send(m, pan, echo);
      [[1, 1, 1], [2.002, .34, .55], [4.01, .16, .22], [6.8, .05, .1]].forEach(([r, a, l]) => { if (f * r > sr * .45) return; const g = ctx.createGain(); env(g.gain, at, peak * a, .004, len * l); g.connect(m); osc('sine', f * r, at, len * l, g); });
    }
    // warm chord that opens as it lands
    function pad(at, notes, peak, len, rise = .03, from = 500, to = 4200) {
      const f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = 'lowpass'; f.Q.value = .8; f.frequency.setValueAtTime(from, at); f.frequency.exponentialRampToValueAtTime(to, at + Math.max(.09, rise)); f.frequency.exponentialRampToValueAtTime(from, at + len);
      env(g.gain, at, peak, rise, len); f.connect(g); send(g, 0, .8);
      notes.forEach((v, i) => [-7, 7].forEach(d => { const p = ctx.createStereoPanner(), a = ctx.createGain(); a.gain.value = 1 / notes.length; p.pan.value = (d > 0 ? 1 : -1) * (.3 + i * .1); osc('sawtooth', v, at, len, a, d + i); a.connect(p); p.connect(f); }));
    }
    function boom(at, peak, len = 1.3, f = 108, to = 46) { const g = ctx.createGain(); env(g.gain, at, peak, .006, len); send(g, 0, .12); osc('sine', f, at, len, g).frequency.exponentialRampToValueAtTime(to, at + .16); }
    // air: noise swept from one pitch to another
    function air(at, len, a, b, peak, rise, q = .9, pan = 0) {
      const c = Math.ceil(sr * len), buf = ctx.createBuffer(1, c, sr), d = buf.getChannelData(0); for (let i = 0; i < c; i++) d[i] = Math.random() * 2 - 1;
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = buf; f.type = 'bandpass'; f.Q.value = q; f.frequency.setValueAtTime(a, at); f.frequency.exponentialRampToValueAtTime(b, at + rise);
      env(g.gain, at, peak, rise, len); s.connect(f); f.connect(g); send(g, pan, .5); s.start(at);
    }
    const IDENTS = [
      // 1. Star rise: a run of glass notes speeds up into one wide, warm chord
      (t, H) => {
        [293.66, 369.99, 440, 587.33, 739.99, 880, 1174.66, 1479.98].forEach((f, i, a) => { const k = i / a.length; bell(t + .06 + (H - .1) * (1 - Math.pow(1 - k, 1.7)), f, .1 + .1 * k, .9, i % 2 ? .45 : -.45); });
        air(t, H + .08, 350, 7000, .22, H); pad(t, [146.83, 220], .1, H + .15, H, 180, 1800);
        const h = t + H; boom(h, .62); pad(h, [146.83, 220, 293.66, 369.99, 440, 659.26], .5, 2.2); air(h, .7, 9000, 5000, .09, .01);
        [1174.66, 1760, 2349.32].forEach((f, i) => bell(h + i * .075, f, .17 - i * .035, 2, [0, .5, -.5][i], 1));
        [2637, 3520, 2960].forEach((f, i) => bell(h + .42 + i * .13, f, .035, .9, [-.7, .7, 0][i], 1));
      },
      // 2. Match night: drums and a rising swell, then a bold stadium chord in two steps
      (t, H) => {
        [0, .3, .54, .72, .86, .97].forEach((b, i) => boom(t + .04 + b * (H - .14) / 1.06, .2 + i * .07, .32, 120 + i * 9, 62)); air(t, H + .06, 200, 4200, .28, H);
        pad(t, [110, 164.81], .14, H + .1, H, 160, 2600);
        const h = t + H; pad(h - .2, [220, 277.18, 329.63], .3, .3, .02, 900, 5200); boom(h, .72, 1.5); pad(h, [146.83, 220, 293.66, 440, 587.33, 739.99], .66, 2.1, .02, 900, 6200); air(h, 1.6, 1100, 1700, .16, .12, .5);
        bell(h, 880, .12, 1.8, -.3, 1); bell(h + .02, 1479.98, .08, 1.6, .3, 1);
      },
      // 3. Clean glass: three soft notes and a low, warm landing
      (t, H) => {
        [[.12, 440], [.44, 659.26], [.76, 554.37]].forEach(([b, f], i) => { bell(t + b * H / 1.1, f, .24, 1.3, [-.3, .3, 0][i], .9); bell(t + b * H / 1.1, f * 2, .06, .8, [.3, -.3, 0][i], 1); });
        air(t + H * .45, H * .55 + .06, 900, 5200, .1, H * .55); pad(t, [110, 164.81], .09, H + .3, H * .9, 160, 900);
        const h = t + H; boom(h, .46, 1.6, 92, 55); pad(h, [110, 220, 277.18, 329.63, 493.88], .36, 2.3, .06, 350, 2400); bell(h, 880, .3, 2.4, 0, 1); bell(h + .01, 1318.51, .1, 2, .4, 1); bell(h + .16, 2217.46, .05, 1.4, -.5, 1);
      }
    ];
    return { bell, pad, boom, air, open: (at, hit, i = USE) => IDENTS[i](at, hit) };
  }
  return { kit };
})();
