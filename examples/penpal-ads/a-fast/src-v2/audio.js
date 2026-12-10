// v2: half-time chill/deep-house bed on the 140 BPM grid (kick on 1 and 3, soft clap on 3, quiet 8ths, filtered m7 stabs, soft sub); SFX about -8 dB vs v1.
window.buildAudio = async function (ctx) {
  const B = 60 / 140, bt = n => n * B, sr = ctx.sampleRate;
  const rnd = (s => () => (s = (s + 0x6D2B79F5) | 0, s = Math.imul(s ^ (s >>> 15), 1 | s), s ^= s + Math.imul(s ^ (s >>> 7), 61 | s), ((s ^ (s >>> 14)) >>> 0) / 4294967296))(4242);
  const master = ctx.createGain(); master.gain.value = .5;
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 3; comp.attack.value = .01; comp.release.value = .2;
  master.connect(comp); comp.connect(ctx.destination);
  const nb = ctx.createBuffer(1, sr * 3, sr), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = rnd() * 2 - 1;
  const irLen = Math.floor(sr * 2.4), ir = ctx.createBuffer(2, irLen, sr);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < irLen; i++) d[i] = (rnd() * 2 - 1) * Math.pow(1 - i / irLen, 3.2); }
  const kit = (level) => {
    const bus = ctx.createGain(); bus.gain.value = level; bus.connect(master);
    const verb = ctx.createConvolver(); verb.buffer = ir; const vg = ctx.createGain(); vg.gain.value = .4; verb.connect(vg); vg.connect(bus);
    const out = (g, wet) => { g.connect(bus); if (wet) { const s = ctx.createGain(); s.gain.value = wet; g.connect(s); s.connect(verb); } };
    const gain = (t, a, peak, dec) => { const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); return g; };
    const noise = (t, dur, off) => { const s = ctx.createBufferSource(); s.buffer = nb; s.start(t, off == null ? rnd() * 1.5 : off, dur); return s; };
    const osc = (type, f, t, d) => { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.start(t); o.stop(t + d); return o; };
    const lp = (f) => { const x = ctx.createBiquadFilter(); x.type = 'lowpass'; x.frequency.value = f; return x; };
    return {
      kick: (t, v = 1) => { const o = osc('sine', 130, t, .5); o.frequency.exponentialRampToValueAtTime(46, t + .12); const g = gain(t, .003, v, .38); o.connect(g); out(g); },
      thump: (t, v = .4) => { const o = osc('sine', 75, t, .8); o.frequency.exponentialRampToValueAtTime(34, t + .3); const g = gain(t, .008, v, .6); o.connect(g); out(g, .1); },
      clap: (t, v = .2) => { for (let i = 0; i < 2; i++) { const tt = t + i * .012, n = noise(tt, .14), f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = 1; const g = gain(tt, .002, v, i ? .16 : .03); n.connect(f); f.connect(g); out(g, .35); } },
      hat: (t, v = .035) => { const n = noise(t, .1), f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7000; const g = gain(t, .002, v, .06); n.connect(f); f.connect(g); out(g); },
      sub: (t, f, d, v = .4) => { const o = osc('sine', f, t, d + .1); const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .03); g.gain.setTargetAtTime(.0001, t + d * .6, d * .2); o.connect(g); out(g); },
      tick: (t, f, v = .05, d = .06, type = 'triangle', wet = .25) => { const o = osc(type, f, t, d + .05), l = lp(2600); const g = gain(t, .004, v, d); o.connect(l); l.connect(g); out(g, wet); },
      chime: (t, f, v = .06, d = .5) => { for (const m of [1, 2.01]) { const o = osc('sine', f * m, t, d + .1); const g = gain(t, .004, v / m, d); o.connect(g); out(g, .6); } },
      flutter: (t) => { const n = noise(t, .05), f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 3000 + rnd() * 3000; f.Q.value = 2; const g = gain(t, .002, .03, .04); n.connect(f); f.connect(g); out(g); },
      swish: (t, d, f0, f1, v = .05) => { const n = noise(t, d + .1), f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = .8; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + d); const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + d * .6); g.gain.linearRampToValueAtTime(.0001, t + d + .05); n.connect(f); f.connect(g); out(g, .2); },
      stab: (t, notes, d, v = .035, f0 = 1800) => { for (const m of notes) for (const dt of [-4, 4]) { const o = osc('sawtooth', 440 * Math.pow(2, (m - 69) / 12), t, d + .1); o.detune.value = dt; const l = ctx.createBiquadFilter(); l.type = 'lowpass'; l.Q.value = 1.5; l.frequency.setValueAtTime(f0, t); l.frequency.exponentialRampToValueAtTime(350, t + d); const g = gain(t, .012, v, d); o.connect(l); l.connect(g); out(g, .45); } },
      pad: (t, notes, d, v = .025, f0 = 900, f1 = 900) => { for (const m of notes) { const o = osc('triangle', 440 * Math.pow(2, (m - 69) / 12), t, d + .6); const l = lp(f0); if (f1 !== f0) l.frequency.exponentialRampToValueAtTime(f1, t + d); const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + Math.min(.6, d / 3)); g.gain.setTargetAtTime(.0001, t + d - .3, .35); o.connect(l); l.connect(g); out(g, .5); } },
      swell: (t0, t1, notes, v = .06) => { for (const m of notes) for (const dt of [-5, 5]) { const o = osc('sawtooth', 440 * Math.pow(2, (m - 69) / 12), t0, t1 - t0 + .1); o.detune.value = dt; const l = ctx.createBiquadFilter(); l.type = 'lowpass'; l.Q.value = 2; l.frequency.setValueAtTime(220, t0); l.frequency.exponentialRampToValueAtTime(5200, t1); const g = ctx.createGain(); g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(v, t1 - .05); g.gain.setTargetAtTime(.0001, t1, .12); o.connect(l); l.connect(g); out(g, .3); } }
    };
  };
  const M = kit(window.__mixM == null ? 1 : window.__mixM), S = kit(window.__mixS == null ? 1 : window.__mixS);
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  // chords (minor 7ths, warm): Am7, Fmaj7, Dm7, Em7 ; bass roots an octave up so phones can hear them
  const CH = [[57, 60, 64, 67], [53, 57, 60, 64], [50, 57, 60, 65], [52, 59, 62, 67]], ROOT = [45, 41, 38, 40];
  const PENT = [69, 72, 74, 76, 79, 81];
  // ================= MUSIC =================
  M.pad(0, [45, 52, 57].map(m => m), bt(10), .02, 500, 500);
  for (let n = 0; n < 59; n++) {
    const t = bt(n), bar = Math.floor(n / 4) % 4;
    if (n % 4 === 0 || n % 4 === 2) M.kick(t, n < 10 ? .5 : .75);
    if (n < 10) continue;
    if (n % 4 === 0) M.sub(t, hz(ROOT[bar]), B * 1.8, .38);
    if (n % 4 === 3) M.sub(t + B * .5, hz(ROOT[bar]) * 1, B * .45, .22);
    if (n >= 14) {
      if (n % 4 === 2) M.clap(t, .2);
      M.hat(t + B / 2, .03);
      if (n % 4 === 0) { M.stab(t, CH[bar], B * 1.9, .028, 1800); M.pad(t, CH[bar], B * 4, .016, 800, 800); }
      if (n % 4 === 2) M.stab(t + B * .5, CH[bar], B * .9, .02, 1400);
    }
  }
  M.swell(bt(10), bt(12), [57, 64, 67], .05);                // reveal: filter opening, not a riser
  M.pad(bt(12), CH[0], B * 2, .03, 1200, 1200);
  M.swell(bt(49), bt(59), [57, 60, 64, 67, 72], .05);         // the "drop" is a filter opening
  // ---- drop + CTA ----
  const T0 = bt(59);
  M.kick(T0, .9); M.stab(T0, [57, 60, 64, 67, 72], B * 3, .05, 4200); M.sub(T0, hz(45), B * 3, .5);
  for (let n = 60; n < 67; n++) { const t = bt(n), bar = Math.floor(n / 4) % 4; if (n % 4 === 0 || n % 4 === 2) M.kick(t, .75); if (n % 4 === 2) M.clap(t, .2); M.hat(t + B / 2, .03); if (n % 4 === 0) { M.stab(t, CH[bar], B * 1.9, .028, 1800); M.sub(t, hz(ROOT[bar]), B * 1.8, .38); } }
  const E = bt(67);
  M.kick(E, .8); M.pad(E, [48, 55, 59, 64, 67], 30 - E, .05, 1400, 1400); M.sub(E, hz(36), 3, .4); M.stab(E, [60, 64, 67, 71], 2.2, .04, 2600);
  // ================= SFX (about -8 dB from v1, one per scene change) =================
  S.thump(bt(4.67), .3);                                              // promise
  for (let i = 0; i < 9; i++) S.tick(bt(3.2) + i * .06, hz(84 - i * 2.4), .03, .05, 'square', 0); // counter ticks
  S.tick(bt(4.3), 880, .06, .2, 'square', .2);
  for (let i = 0; i < 12; i++) S.flutter(bt(6.5) + i * .08 + rnd() * .03);
  S.thump(bt(8.2), .12);
  S.swish(bt(9.3), .6, 400, 2500, .04);
  S.thump(bt(12), .4); S.swish(bt(12) + .05, .5, 2000, 6000, .025);   // card landing: soft thump + light sweep
  S.tick(bt(14), hz(81), .04);
  S.chime(bt(16) + .02, hz(88), .06);                                 // Contact saved
  S.tick(bt(17), hz(79), .04); S.tick(bt(18.7), hz(95), .05, .1, 'square', .1);
  S.tick(bt(20), hz(76), .04); S.tick(bt(21), hz(84), .05, .1, 'square', .1);
  S.thump(bt(22), .25); S.thump(bt(23.5), .25);
  S.swish(bt(28) - .15, .25, 500, 3000, .04);
  for (let i = 0; i < 24; i++) S.tick(bt(27.9) + .08 + i * .036, hz(82 + (i * 5) % 9), .022, .03, 'square', 0);   // typing
  S.chime(bt(27.85) + 1.0, hz(93), .05, .4);
  [32, 33, 34].forEach((n, i) => { S.thump(bt(n), .2); S.tick(bt(n) + .02, hz(PENT[i * 2] + 12), .05, .15); });
  S.thump(bt(41), .3);
  for (let i = 0; i < 6; i++) S.tick(bt(42.4) + i * bt(.5), hz(PENT[i] + 12), .05, .12, 'triangle', .3);
  for (let i = 0; i < 10; i++) S.tick(bt(50) + i * bt(1), hz(PENT[(i * 2) % 6] + 24), .018, .06, 'triangle', .4);
  S.thump(bt(59), .45);
  S.chime(bt(65), hz(88), .06, .6);
  for (let i = 0; i < 12; i++) S.tick(bt(66) + i * .042, hz(76 + (i % 4) * 3), .018, .03, 'square', 0);
};
