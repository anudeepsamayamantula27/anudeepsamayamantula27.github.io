'use strict';
// Every sound on the page, made with Web Audio. There is no audio file.
// Sound.kit(ctx) returns the instruments and the opening, which lands at H seconds and leaves between O and E.
window.Sound = (() => {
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
    // The opening. Four ribbons pass, each with its own breath of air and glass note, while a warm swell grows.
    // Two pick-up notes lead into a deep landing with a bright chord on top, then the camera rushes through.
    function open(t, H, O, E) {
      boom(t + .03, .34, .9, 70, 40);
      [[.1, 440, -.8], [.34, 587.33, .2], [.52, 739.99, .8], [.8, 880, .5]].forEach(([b, f, p]) => { air(t + b, .75, 700, 4600, .1, .42, 1.4, p); air(t + b + .1, .6, 3800, 900, .06, .3, 1.8, -p); bell(t + b + .3, f, .12, 1.1, p * .6, 1); });
      pad(t + .1, [73.42, 146.83, 220], .32, H + .1, H - .1, 120, 2600); air(t + .2, H - .14, 260, 7600, .16, H - .2);
      pad(t + H - .46, [146.83, 220], .36, .34, .03, 800, 3000); boom(t + H - .46, .22, .26, 120, 74);
      pad(t + H - .23, [220, 329.63], .46, .3, .03, 1000, 4000); boom(t + H - .23, .28, .24, 132, 82);
      const h = t + H; boom(h, .62, 1.8, 118, 36.7); boom(h, .34, .5, 240, 98); air(h, .16, 2600, 700, .3, .004, .6);
      pad(h, [73.42, 146.83, 220, 293.66, 369.99, 554.37], 1.05, 2.3, .018, 900, 6800); air(h, 1.3, 9000, 4200, .07, .02);
      bell(h, 739.99, .2, 2.2, -.2, 1); bell(h + .015, 1108.73, .13, 2, .25, 1); bell(h + .2, 1479.98, .1, 1.7, -.5, 1); bell(h + .36, 2217.46, .06, 1.5, .5, 1);
      const o = t + O; air(o, E - O + .35, 320, 5200, .24, E - O - .08, .8); boom(o + (E - O) * .86, .4, .8, 84, 40); bell(t + E - .02, 880, .07, 1.3, 0, 1);
    }
    return { bell, pad, boom, air, open };
  }
  return { kit };
})();
