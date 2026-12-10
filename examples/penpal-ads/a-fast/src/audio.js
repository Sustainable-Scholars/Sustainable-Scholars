window.buildAudio = async function (ctx) {
  const B = 60 / 140, bt = n => n * B, sr = ctx.sampleRate;
  const rnd = (s => () => (s = (s + 0x6D2B79F5) | 0, s = Math.imul(s ^ (s >>> 15), 1 | s), s ^= s + Math.imul(s ^ (s >>> 7), 61 | s), ((s ^ (s >>> 14)) >>> 0) / 4294967296))(4242);
  const master = ctx.createGain(); master.gain.value = .85;
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.attack.value = .004; comp.release.value = .14;
  master.connect(comp); comp.connect(ctx.destination);
  const nb = ctx.createBuffer(1, sr * 3, sr), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = rnd() * 2 - 1;
  const irLen = Math.floor(sr * 2.2), ir = ctx.createBuffer(2, irLen, sr);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < irLen; i++) d[i] = (rnd() * 2 - 1) * Math.pow(1 - i / irLen, 3); }
  const verb = ctx.createConvolver(); verb.buffer = ir; const vg = ctx.createGain(); vg.gain.value = .35; verb.connect(vg); vg.connect(master);
  const out = (g, wet) => { g.connect(master); if (wet) { const s = ctx.createGain(); s.gain.value = wet; g.connect(s); s.connect(verb); } };
  const gain = (t, a, peak, dec) => { const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); return g; };
  const noise = (t, dur, off) => { const s = ctx.createBufferSource(); s.buffer = nb; s.start(t, off == null ? rnd() * 1.5 : off, dur); return s; };
  const osc = (type, f, t, d) => { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.start(t); o.stop(t + d); return o; };
  const kick = (t, v = 1) => { const o = osc('sine', 160, t, .4); o.frequency.exponentialRampToValueAtTime(44, t + .13); const g = gain(t, .002, v, .3); o.connect(g); out(g); const n = noise(t, .02), ng = gain(t, .001, .25 * v, .02), f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 2000; n.connect(f); f.connect(ng); out(ng); };
  const clap = (t, v = .5) => { for (let i = 0; i < 3; i++) { const tt = t + i * .011, n = noise(tt, .12), f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1700; f.Q.value = 1.2; const g = gain(tt, .001, v * (i === 2 ? 1 : .6), i === 2 ? .12 : .02); n.connect(f); f.connect(g); out(g, .2); } };
  const hat = (t, v = .12, open) => { const n = noise(t, .2), f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7500; const g = gain(t, .001, v, open ? .15 : .04); n.connect(f); f.connect(g); out(g); };
  const bass = (t, f, d, v = .5) => { const o = osc('sawtooth', f, t, d + .05), s = osc('sine', f, t, d + .05), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260; const g = gain(t, .006, v, d); o.connect(lp); lp.connect(g); s.connect(g); out(g); };
  const blip = (t, f, v = .16, d = .12, type = 'triangle', wet = .3) => { const o = osc(type, f, t, d + .05), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3200; const g = gain(t, .003, v, d); o.connect(lp); lp.connect(g); out(g, wet); };
  const whoosh = (t, d, f0, f1, v = .3) => { const n = noise(t, d + .1), f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.4; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d); const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + d * .7); g.gain.linearRampToValueAtTime(.0001, t + d + .08); n.connect(f); f.connect(g); out(g, .15); };
  const boom = (t, v = .9) => { const o = osc('sine', 90, t, 1.6); o.frequency.exponentialRampToValueAtTime(30, t + .5); const g = gain(t, .004, v, 1.2); o.connect(g); out(g, .1); const n = noise(t, .5), f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(5000, t); f.frequency.exponentialRampToValueAtTime(200, t + .5); const ng = gain(t, .002, v * .6, .5); n.connect(f); f.connect(ng); out(ng, .2); };
  const riser = (t0, t1, v = .25) => { const o = osc('sawtooth', 150, t0, t1 - t0 + .05); o.frequency.exponentialRampToValueAtTime(2400, t1); const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(300, t0); lp.frequency.exponentialRampToValueAtTime(7000, t1); const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(v, t1); g.gain.linearRampToValueAtTime(.0001, t1 + .03); o.connect(lp); lp.connect(g); out(g, .1); const n = noise(t0, t1 - t0 + .05, 0), f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.setValueAtTime(800, t0); f.frequency.exponentialRampToValueAtTime(9000, t1); const ng = ctx.createGain(); ng.gain.setValueAtTime(.0001, t0); ng.gain.exponentialRampToValueAtTime(v * .7, t1); ng.gain.linearRampToValueAtTime(.0001, t1 + .03); n.connect(f); f.connect(ng); out(ng); };
  const chord = (t, notes, d, v = .09) => { for (const f of notes) { for (const dt of [-3, 3]) { const o = osc('sawtooth', f, t, d + .1); o.detune.value = dt; const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(2400, t); lp.frequency.exponentialRampToValueAtTime(500, t + d); const g = gain(t, .01, v, d); o.connect(lp); lp.connect(g); out(g, .4); } } };
  const pad = (t, notes, d, v = .06) => { for (const f of notes) { const o = osc('triangle', f, t, d + .5); const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .4); g.gain.linearRampToValueAtTime(v * .7, t + d - 1); g.gain.linearRampToValueAtTime(.0001, t + d); o.connect(g); out(g, .5); } };
  const crunch = (t) => { for (let i = 0; i < 9; i++) { const tt = t + i * .02 + rnd() * .01, n = noise(tt, .03), f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2500 + rnd() * 3000; const g = gain(tt, .001, .3, .03); n.connect(f); f.connect(g); out(g); } };
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  // chord roots Am F C G (bass notes), pentatonic A minor for blips
  const ROOT = [45, 41, 48, 43], PENT = [69, 72, 74, 76, 79, 81];
  const CH = [[57, 60, 64], [53, 57, 60], [48, 52, 55, 60], [55, 59, 62]];
  // ---- hook ----
  [0, .5, 1, 1.5, 2, 2.5].forEach((n, i) => { kick(bt(n), 1); bass(bt(n), 55, .2, .5); blip(bt(n), hz(PENT[i % 6] - 12), .1, .08, 'square', .1); });
  clap(bt(1), .5); whoosh(bt(2) - .12, .2, 400, 4000, .25);
  for (let i = 0; i < 10; i++) { const tt = bt(3) + i * .035; blip(tt, hz(84 - i * 2.2), .08, .05, 'square', 0); }
  blip(bt(3.7), 880, .22, .25, 'square', .1); boom(bt(2), .5);
  // ---- rain ----
  whoosh(bt(4) - .05, .5, 300, 3000, .35); kick(bt(4)); boom(bt(4), .5); bass(bt(4), 55, .6, .5);
  for (let i = 0; i < 48; i++) { const tt = bt(4) + i * .034 + rnd() * .02, n = noise(tt, .05), f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2500 + rnd() * 4000; f.Q.value = 2; const g = gain(tt, .002, .07 + rnd() * .06, .05); n.connect(f); f.connect(g); out(g); }
  kick(bt(5)); kick(bt(6)); clap(bt(5), .4); boom(bt(6), .6); bass(bt(6), 49, .6, .5);
  kick(bt(7)); crunch(bt(7)); kick(bt(7.5), .7); whoosh(bt(7), .4, 3000, 200, .2);
  // ---- open loop ----
  riser(bt(8), bt(10), .22);
  [0, .25, .5, .75].forEach((n, i) => blip(bt(8) + n * B * 1 + i * .02, hz(PENT[i] - 0), .12, .1, 'triangle', .3));
  blip(bt(9), 392, .3, .3, 'sine', .2); kick(bt(8)); kick(bt(9));
  boom(bt(10) - .05, .8);
  // ---- reveal ----
  riser(bt(10), bt(12), .3); whoosh(bt(10), .8, 200, 6000, .35);
  kick(bt(12), 1.2); boom(bt(12), 1.0); chord(bt(12), CH[0].map(hz), 1.2, .1); bass(bt(12), 55, .6, .6);
  for (let i = 12; i < 14; i++) { kick(bt(i)); hat(bt(i) + B / 2, .12, true); bass(bt(i), 55, .3, .5); }
  clap(bt(13), .5);
  // ---- groove 6.0 -> 25.29 ----
  for (let n = 14; n < 59; n++) {
    const bar = Math.floor(n / 4) % 4, t = bt(n);
    kick(t, 1);
    if (n % 2 === 1) clap(t, .45);
    hat(t + B / 2, .11, true); hat(t + B / 4, .05); hat(t + 3 * B / 4, .05);
    const r = ROOT[bar], hz1 = hz(r);
    bass(t, hz1, B * .4, .5); bass(t + B / 2, hz1 * (n % 4 === 3 ? 1.5 : 1), B * .3, .38);
    if (n % 4 === 0) chord(t, CH[bar].map(hz), B * 1.6, .05);
    if (n > 17 && n % 2 === 0) blip(t + B / 4, hz(PENT[(n * 3) % 6] + 12), .04, .08, 'triangle', .3);
  }
  // ---- event sfx ----
  whoosh(bt(14) - .1, .2, 300, 5000, .3); boom(bt(14), .7);
  blip(bt(16), hz(81), .3, .2); blip(bt(16) + .05, hz(88), .25, .3); blip(bt(16.5), hz(93), .25, .25);    // tap / saved
  whoosh(bt(17) - .1, .2, 400, 4000, .25); boom(bt(17), .4);
  [0, 1, 2].forEach(i => blip(bt(17.8) + i * .09, hz(76 + i * 4), .2, .08, 'square', .2));
  blip(bt(18.7), hz(95), .3, .2, 'square', .2); kick(bt(18.7), .8);
  { const o = osc('sawtooth', 500, bt(18.75), .4); o.frequency.exponentialRampToValueAtTime(2400, bt(18.75) + .18); o.frequency.exponentialRampToValueAtTime(600, bt(18.75) + .36); const g = gain(bt(18.75), .02, .06, .35); o.connect(g); out(g, .2); }
  whoosh(bt(20) - .1, .2, 400, 4000, .25); boom(bt(20), .4);
  blip(bt(21), hz(84), .3, .08, 'square', .1); blip(bt(21) + .09, hz(91), .3, .25, 'triangle', .4);
  boom(bt(22), 1.0); whoosh(bt(22) - .15, .2, 300, 5000, .3); boom(bt(23.5), 1.0); whoosh(bt(23.5) - .1, .15, 600, 6000, .3);
  whoosh(bt(25) - .1, .3, 300, 3000, .25);
  [0, 1, 2].forEach(i => blip(bt(25.45) + i * .06, hz(84 + i * 3), .18, .25, 'sine', .5));
  whoosh(bt(28) - .2, .24, 200, 6000, .5); boom(bt(28), .5);
  for (let i = 0; i < 36; i++) { const tt = bt(28.1) + i * .03; blip(tt, hz(82 + (i * 5) % 9), .05, .04, 'square', 0); }
  blip(bt(28.05) + 1.12, hz(88), .25, .15, 'square', .2); blip(bt(28.05) + 1.2, hz(93), .3, .4, 'triangle', .5);
  [32, 33, 34].forEach((n, i) => { boom(bt(n), .45); blip(bt(n), hz(PENT[i * 2] + 12), .25, .2, 'square', .3); blip(bt(n) + .13, hz(PENT[i * 2 + 1]), .15, .12, 'triangle', .3); });
  [35, 36, 37].forEach((n, i) => blip(bt(n), hz(PENT[i] + 12), .15, .1, 'triangle', .3));
  boom(bt(37), .4); whoosh(bt(37) - .1, .15, 400, 4000, .2);
  boom(bt(41), .9); whoosh(bt(41) - .15, .2, 300, 5000, .35);
  for (let i = 0; i < 6; i++) { const tt = bt(42.4) + i * bt(.5); blip(tt, hz(PENT[i] + 12), .22, .15, 'square', .3); for (let k = 0; k < 3; k++) blip(tt + .05 + k * .027, hz(PENT[i] + 24), .05, .03, 'square', 0); }
  // ---- network build ----
  riser(bt(49), bt(59), .4);
  for (let i = 0; i < 60; i++) { const tt = bt(49) + i * (bt(10) / 60); blip(tt, hz(PENT[i % 6] + 12 + (i > 30 ? 12 : 0)), .05 + i * .0008, .06, 'triangle', .35); }
  [52, 53, 54, 55].forEach(n => whoosh(bt(n) - .1, .5, 500, 5000, .22));
  { let tt = bt(55); let gap = bt(.5); while (tt < bt(59)) { const n = noise(tt, .1), f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2000; const g = gain(tt, .001, .3 + (tt - bt(55)) * .05, .09); n.connect(f); f.connect(g); out(g, .2); const o = osc('triangle', 220, tt, .1); o.frequency.exponentialRampToValueAtTime(110, tt + .08); const og = gain(tt, .001, .3, .08); o.connect(og); out(og); tt += gap; gap = Math.max(.03, gap * .86); } }
  // ---- drop / CTA ----
  const T0 = bt(59);
  boom(T0, 1.3); kick(T0, 1.3); clap(T0, .8); whoosh(T0, .5, 8000, 200, .4);
  chord(T0, [57, 60, 64, 69].map(hz), 1.5, .12); bass(T0, 55, 1.2, .7);
  boom(T0 + .5, .9); chord(T0 + .5, [53, 57, 60, 65].map(hz), 1.2, .09);
  const CTA = [[bt(60), 0], [bt(62), 1], [bt(64), 2], [bt(66), 3]];
  for (let n = 59; n < 66; n++) { kick(bt(n), n === 59 ? 0 : .9); if (n % 2 === 1) clap(bt(n), .4); hat(bt(n) + B / 2, .1, true); bass(bt(n), hz(ROOT[(n >> 2) % 4]), B * .4, .5); }
  CTA.forEach(([t, i]) => chord(t, CH[i].map(hz), B * 2, .05));
  blip(bt(65), hz(88), .3, .3, 'triangle', .5); blip(bt(65), hz(81), .25, .3, 'triangle', .5);
  const url = bt(66); for (let i = 0; i < 12; i++) blip(url + i * .042, hz(76 + (i % 4) * 3), .06, .03, 'square', 0);
  // resolve: C major, final ring-out
  const E = bt(67);
  kick(E, 1); boom(E, .8); chord(E, [48, 55, 60, 64, 67].map(hz), 2.2, .1); pad(E, [48, 55, 64, 72, 76].map(hz), 30 - E, .07); bass(E, hz(36), 1.8, .6);
  blip(E, hz(88), .2, 1.4, 'sine', .7);
};
