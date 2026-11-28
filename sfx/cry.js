/* ------------------------------------------------------------------ cries: three ways to make a scream with no recording.
   cryKit(ctx, out) follows the film's kit (src/75-sound.js): every call takes the context time to start at and sends its sound to out().
     .voice  — Manny's own throat, screaming: a buzz at the pitch of the cry, made hoarse, through the resonances of a mouth his size
     .monkey — the same throat made small, and used the way an animal uses it: hoots, chatter, shrieks
     .toy    — no throat at all: a slide whistle and wood blocks
   Each has the same seven phrases, one for each place the film now plays a recorded yelp:
     fall(at) · bump(at, i) · slip(at) · flung(at) · under(at) · oof(at) · changed(at)
   The numbers come from the recorded Manny: he speaks around 210 Hz, and his "ah" has resonances near 750, 1100, 2550 and 3500 Hz. Needs rng() from 10-util.js. */
function cryKit(ctx, out) {
  const sr = ctx.sampleRate;
  const nb = (() => { const n = Math.floor(sr * 2), b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0), r = rng(91); for (let i = 0; i < n; i++) d[i] = r() * 2 - 1; return b; })();
  // a slow wander: smooth random values, thirteen new ones a second, joined up where the loop comes round. It keeps a pitch from sitting still
  const wb = (() => { const step = Math.floor(sr / 13), m = 52, n = step * m, b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0), r = rng(31), P = []; for (let i = 0; i < m; i++) P.push(r() * 2 - 1);
    for (let i = 0; i < n; i++) { const k = Math.floor(i / step), u = (i % step) / step, s = u * u * (3 - 2 * u); d[i] = P[k] + (P[(k + 1) % m] - P[k]) * s; } return b; })();
  const sat = (() => { const n = 2048, c = new Float32Array(n); for (let i = 0; i < n; i++) { const x = (i / (n - 1)) * 2 - 1; c[i] = Math.tanh(2.2 * x) / Math.tanh(2.2); } return c; })();
  const pts = (v, dur) => (typeof v === 'number' ? [[0, v], [dur, v]] : v);
  // a value drawn through points [[seconds, value], …] in straight pieces
  const line = (p, at, P, k = 1) => { p.setValueAtTime(P[0][1] * k, at + P[0][0]); for (let i = 1; i < P.length; i++) p.linearRampToValueAtTime(P[i][1] * k, at + P[i][0]); };
  // a pitch is never drawn with a ruler: the same points joined by a curve that does not overshoot them, a new value every hundredth of a second
  const bend = (P) => { const n = P.length, y = P.map((q) => Math.log(q[1])), d = [], m = []; if (n < 3) return P;
    for (let i = 0; i < n - 1; i++) d.push((y[i + 1] - y[i]) / (P[i + 1][0] - P[i][0]));
    for (let i = 0; i < n; i++) { if (i === 0 || i === n - 1) { m.push(0); continue; } const a = d[i - 1], b = d[i]; m.push(a * b <= 0 ? 0 : Math.sign(a) * Math.min(Math.abs(a + b) / 2, 3 * Math.abs(a), 3 * Math.abs(b))); }
    const o = [[P[0][0], P[0][1]]];
    for (let i = 0; i < n - 1; i++) { const t0 = P[i][0], h = P[i + 1][0] - t0, steps = Math.max(1, Math.round(h / 0.01)); for (let j = 1; j <= steps; j++) { const u = j / steps, u2 = u * u, u3 = u2 * u; o.push([t0 + h * u, Math.exp((2 * u3 - 3 * u2 + 1) * y[i] + (u3 - 2 * u2 + u) * h * m[i] + (-2 * u3 + 3 * u2) * y[i + 1] + (u3 - u2) * h * m[i + 1])]); } }
    return o; };
  const sing = (p, at, P, k = 1) => line(p, at, bend(P), k);
  const wander = (at, end, cents, ...params) => { const w = ctx.createBufferSource(), g = ctx.createGain(); w.buffer = wb; w.loop = true; g.gain.value = cents; w.connect(g); for (const p of params) g.connect(p); w.start(at, (at * 0.731 + cents * 0.013) % 3.5); w.stop(end); };
  const hiss = (at, end, type, f, q) => { const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(); s.buffer = nb; s.loop = true; fl.type = type; fl.frequency.value = f; fl.Q.value = q; s.connect(fl); s.start(at, (at * 0.371) % 1.5); s.stop(end); return fl; };

  /* ---- a throat. f: the four resonances of the mouth for each vowel (a grown voice; `size` scales them: bigger number, smaller mouth), a: how strongly each sounds */
  const VOW = {
    a: { f: [750, 1150, 2550, 3500], a: [1, 0.55, 0.3, 0.14] },                       // father
    A: { f: [930, 1480, 2700, 3650], a: [1, 0.8, 0.5, 0.24] },                        // the same with the jaw dropped: a scream
    o: { f: [500, 880, 2450, 3400], a: [1, 0.45, 0.16, 0.08] },                       // go
    u: { f: [330, 800, 2300, 3300], a: [1, 0.3, 0.08, 0.04] },                        // boot
    w: { f: [300, 640, 2200, 3300], a: [0.8, 0.25, 0.05, 0.03] },
    e: { f: [560, 1850, 2550, 3600], a: [1, 0.6, 0.4, 0.2] },                         // bed
    r: { f: [620, 1250, 1750, 3300], a: [1, 0.7, 0.5, 0.15] },                        // a snarl: the third resonance pulled down
  };
  const QS = [5, 7, 9, 10];
  function throat(at, o) {
    const dur = o.dur, end = at + dur + 0.1, size = o.size || 1, o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), sg = ctx.createGain(), mix = ctx.createGain(), am = ctx.createGain(), sum = ctx.createGain();
    o1.type = 'sawtooth'; o2.type = 'sawtooth'; sing(o1.frequency, at, o.f0); sing(o2.frequency, at, o.f0, 0.5);              // o2: the cords beating at half speed, which is what a crack or a growl is
    sg.gain.value = 0; if (o.sub) line(sg.gain, at, pts(o.sub, dur)); o1.connect(mix); o2.connect(sg); sg.connect(mix);
    wander(at, end, o.jit === undefined ? 22 : o.jit, o1.detune, o2.detune);
    if (o.vib) { const v = ctx.createOscillator(), vg = ctx.createGain(); v.frequency.value = o.vib.hz; vg.gain.value = 0; line(vg.gain, at, o.vib.d); v.connect(vg); vg.connect(o1.detune); vg.connect(o2.detune); v.start(at); v.stop(end); }
    if (o.hoarse) { const h = hiss(at, end, 'lowpass', 1800, 0.5), hg = ctx.createGain(); hg.gain.value = 0; line(hg.gain, at, pts(o.hoarse, dur)); h.connect(hg); hg.connect(o1.frequency); hg.connect(o2.frequency); }   // cords that do not close cleanly: the pitch itself shaken by noise, in Hz. This is most of what makes it a scream
    const br = hiss(at, end, 'bandpass', 2400, 0.5), bg = ctx.createGain(); bg.gain.value = 0; line(bg.gain, at, pts(o.breath === undefined ? 0.2 : o.breath, dur)); br.connect(bg); bg.connect(mix);
    am.gain.value = 1; mix.connect(am);
    if (o.rough) { const r = ctx.createOscillator(), rg = ctx.createGain(); r.type = 'sine'; r.frequency.setValueAtTime(o.rough.hz, at); if (o.rough.to) r.frequency.exponentialRampToValueAtTime(o.rough.to, at + dur); rg.gain.value = 0; line(rg.gain, at, pts(o.rough.d, dur)); wander(at, end, 260, r.detune); r.connect(rg); rg.connect(am.gain); r.start(at); r.stop(end); }
    const V = o.vow.map(([t, v, k]) => [t, VOW[v], (k || 1) * size]);
    for (let i = 0; i < 4; i++) { const f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = 'bandpass'; f.Q.value = QS[i]; f.frequency.value = V[0][1].f[i] * V[0][2]; line(f.frequency, at, V.map(([t, v, k]) => [t, v.f[i] * k])); g.gain.value = 0; line(g.gain, at, V.map(([t, v]) => [t, v.a[i] * (i % 2 ? -1 : 1)])); am.connect(f); f.connect(g); g.connect(sum); }
    const body = ctx.createBiquadFilter(), bd = ctx.createGain(); body.type = 'lowpass'; body.frequency.value = 900 * size; body.Q.value = 0.5; bd.gain.value = 0.1; am.connect(body); body.connect(bd); bd.connect(sum);
    const pre = ctx.createGain(), ws = ctx.createWaveShaper(), lp = ctx.createBiquadFilter(), hp = ctx.createBiquadFilter(), eg = ctx.createGain();                           // the way out: a little grit, the top taken off, the loudness drawn through o.amp
    pre.gain.value = o.drive === undefined ? 0.7 : o.drive; ws.curve = sat; ws.oversample = '2x'; lp.type = 'lowpass'; lp.frequency.value = 6500; lp.Q.value = 0.5; hp.type = 'highpass'; hp.frequency.value = 110; hp.Q.value = 0.5;
    eg.gain.value = 0; line(eg.gain, at, o.amp, o.level === undefined ? 0.4 : o.level); sum.connect(pre); pre.connect(ws); ws.connect(lp); lp.connect(hp); hp.connect(eg); eg.connect(out());
    o1.start(at); o2.start(at); o1.stop(end); o2.stop(end);
  }
  // a run of short syllables through one throat: [[length, silence after, pitch at the start, pitch at the top, vowel, loudness], …]
  function run(at, list, base) {
    let t = 0;
    for (const [d, gap, f0, f1, v, k = 1] of list) { throat(at + t, Object.assign({ dur: d, f0: [[0, f0], [d * 0.45, f1], [d, f1 * 0.92]], vow: [[0, v], [d, v]], amp: [[0, 0], [0.012, k], [Math.max(0.03, d - 0.05), 0.85 * k], [d, 0]] }, base)); t += d + gap; }
  }
  // breath alone: the f of "oof"
  function puff(at, dur, level, f = 3200, q = 0.7) { const end = at + dur + 0.05, s = hiss(at, end, 'bandpass', f, q), g = ctx.createGain(); g.gain.value = 0; line(g.gain, at, [[0, 0], [dur * 0.25, level], [dur, 0]]); s.connect(g); g.connect(out()); }

  /* ---- a slide whistle, and things to hit */
  function whistle(at, o) {
    const end = at + o.dur + 0.1, s = ctx.createOscillator(), h2 = ctx.createOscillator(), t = ctx.createOscillator(), g2 = ctx.createGain(), tg = ctx.createGain(), eg = ctx.createGain();
    s.type = 'sine'; h2.type = 'sine'; t.type = 'triangle'; sing(s.frequency, at, o.f0); sing(h2.frequency, at, o.f0, 2); sing(t.frequency, at, o.f0); g2.gain.value = 0.07; tg.gain.value = 0.16; wander(at, end, 12, s.detune, h2.detune, t.detune);
    if (o.vib) { const v = ctx.createOscillator(), vg = ctx.createGain(); v.frequency.value = o.vib.hz; vg.gain.value = 0; line(vg.gain, at, o.vib.d); v.connect(vg); for (const q of [s, h2, t]) vg.connect(q.detune); v.start(at); v.stop(end); }
    const air = hiss(at, end, 'bandpass', o.f0[0][1], 4), ag = ctx.createGain(); sing(air.frequency, at, o.f0); ag.gain.value = 0; line(ag.gain, at, [[0, 2.2], [0.06, o.air === undefined ? 0.7 : o.air], [o.dur, o.air === undefined ? 0.7 : o.air]]);   // the breath across the mouthpiece, tuned to the note, strongest as the note starts
    eg.gain.value = 0; line(eg.gain, at, o.amp, o.level === undefined ? 0.16 : o.level); s.connect(eg); h2.connect(g2); g2.connect(eg); t.connect(tg); tg.connect(eg); air.connect(ag); ag.connect(eg); eg.connect(out());
    for (const q of [s, h2, t]) { q.start(at); q.stop(end); }
  }
  const ping = (at, f0, f1, dur, peak, type = 'sine') => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(f1, at + dur); g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(peak, at + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, at + dur); o.connect(g); g.connect(out()); o.start(at); o.stop(at + dur + 0.05); };
  const block = (at, f, k = 1) => { ping(at, f, f * 0.985, 0.14, 0.3 * k); ping(at, f * 2.71, f * 2.69, 0.06, 0.12 * k); const c = hiss(at, at + 0.04, 'bandpass', 2600, 1.2), g = ctx.createGain(); g.gain.setValueAtTime(0.25 * k, at); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.02); c.connect(g); g.connect(out()); };   // a temple block
  const bwomp = (at, k = 1) => { ping(at, 190, 62, 0.42, 0.5 * k); ping(at, 380, 150, 0.2, 0.12 * k, 'triangle'); };                                                    // a drum that droops

  const HIS = { size: 1.04 }, SMALL = { size: 1.45, rough: { hz: 88, d: 0.5 }, hoarse: 400, breath: 0.3, level: 0.54 };
  return {
    parts: { throat, run, whistle, block, bwomp, puff },
    voice: {
      // "WAAAH": up in a tenth of a second, a crack into falsetto in the middle, then falling away with him
      fall(at) { throat(at, { ...HIS, dur: 1.44, f0: [[0, 300], [0.06, 430], [0.13, 640], [0.32, 705], [0.5, 690], [0.54, 900], [0.68, 880], [0.72, 670], [1.0, 560], [1.25, 450], [1.44, 400]], vow: [[0, 'w'], [0.07, 'o'], [0.16, 'A'], [1.1, 'A'], [1.44, 'a']],
        amp: [[0, 0], [0.025, 0.5], [0.14, 1], [0.95, 0.95], [1.3, 0.6], [1.41, 0.35], [1.44, 0]], rough: { hz: 74, d: [[0, 0], [0.15, 0.1], [0.3, 0.4], [0.5, 0.3], [0.54, 0.05], [0.7, 0.05], [0.75, 0.42], [1.2, 0.3], [1.44, 0.1]] }, sub: [[0, 0], [0.72, 0], [0.78, 0.25], [1.1, 0.2], [1.44, 0]],
        hoarse: [[0, 60], [0.15, 220], [0.5, 260], [0.54, 110], [0.7, 110], [0.75, 280], [1.2, 220], [1.44, 120]], vib: { hz: 7.5, d: [[0, 0], [0.75, 0], [1.0, 35], [1.44, 70]] }, breath: [[0, 0.5], [0.08, 0.2], [1.44, 0.3]], level: 0.56 }); },
      // "ow!" on each branch, each a little lower and more winded; the last is the ground
      bump(at, i = 0) { const k = [1, 0.93, 0.86, 0.72][i] || 1, last = i === 3, d = last ? 0.3 : 0.27; throat(at, { ...HIS, dur: d, f0: [[0, 480 * k], [0.04, 560 * k], [0.14, 520 * k], [d, last ? 330 * k : 400 * k]], vow: [[0, 'A'], [d, 'a']],
        amp: [[0, 0], [0.012, 1], [0.1, 0.8], [d, 0]], rough: { hz: 68, d: [[0, 0.3], [0.1, 0.15], [d, 0]] }, hoarse: [[0, 260], [d, 100]], breath: [[0, 0.5], [0.05, 0.2], [d, last ? 0.8 : 0.4]], level: last ? 0.9 : 0.74 }); if (last) puff(at + 0.2, 0.3, 0.05); },
      // "whoa!"
      slip(at) { throat(at, { ...HIS, dur: 0.62, f0: [[0, 350], [0.11, 520], [0.3, 570], [0.62, 440]], vow: [[0, 'w'], [0.08, 'o'], [0.2, 'A'], [0.62, 'a']], amp: [[0, 0], [0.04, 0.7], [0.2, 1], [0.45, 0.8], [0.62, 0]],
        rough: { hz: 70, d: [[0, 0], [0.2, 0.25], [0.4, 0.1], [0.62, 0]] }, hoarse: [[0, 40], [0.2, 260], [0.62, 90]], breath: [[0, 0.4], [0.1, 0.2], [0.62, 0.3]], level: 0.66 }); },
      // the big one, off the pillar: straight up, a crack, and knocked out of him when he lands sitting
      flung(at) { throat(at, { ...HIS, dur: 0.9, f0: [[0, 380], [0.08, 690], [0.35, 800], [0.6, 820], [0.82, 700], [0.9, 520]], vow: [[0, 'a'], [0.08, 'A'], [0.84, 'A'], [0.9, 'a']],
        amp: [[0, 0], [0.02, 0.6], [0.1, 1], [0.84, 1], [0.9, 0]], rough: { hz: 78, d: [[0, 0], [0.1, 0.25], [0.3, 0.45], [0.9, 0.4]] }, sub: [[0, 0], [0.66, 0], [0.72, 0.25], [0.9, 0.25]],
        hoarse: [[0, 80], [0.1, 240], [0.5, 300], [0.9, 220]], breath: [[0, 0.5], [0.08, 0.2], [0.9, 0.25]], level: 0.52 });
        throat(at + 0.92, { ...HIS, dur: 0.2, f0: [[0, 330], [0.03, 300], [0.2, 190]], vow: [[0, 'o'], [0.2, 'u']], amp: [[0, 0], [0.012, 1], [0.08, 0.7], [0.2, 0]], hoarse: 90, breath: [[0, 0.6], [0.2, 0.4]], level: 0.36 }); },
      // looking up at what is coming down: climbing, shaking, and stopped dead by the slam
      under(at) { throat(at, { ...HIS, dur: 0.72, f0: [[0, 450], [0.12, 680], [0.4, 760], [0.72, 900]], vow: [[0, 'a'], [0.1, 'A'], [0.72, 'A']], amp: [[0, 0], [0.03, 0.6], [0.2, 0.85], [0.6, 1], [0.705, 1], [0.72, 0]],
        rough: { hz: 76, d: [[0, 0], [0.2, 0.3], [0.72, 0.5]] }, hoarse: [[0, 100], [0.12, 260], [0.72, 320]], vib: { hz: 9, d: [[0, 0], [0.2, 15], [0.72, 35]] }, breath: [[0, 0.4], [0.1, 0.2], [0.72, 0.25]], level: 0.5 }); },
      // from the bottom of the hole
      oof(at) { throat(at, { ...HIS, dur: 0.3, f0: [[0, 250], [0.05, 235], [0.3, 150]], vow: [[0, 'o'], [0.1, 'u'], [0.3, 'u']], amp: [[0, 0], [0.02, 1], [0.12, 0.8], [0.3, 0]], hoarse: 60, breath: 0.5, level: 0.5 }); puff(at + 0.2, 0.42, 0.09); },
      // his scream, breaking downwards as the voice it comes from gets bigger
      changed(at) { throat(at, { dur: 0.86, f0: [[0, 420], [0.08, 640], [0.45, 700], [0.6, 560], [0.86, 340]], vow: [[0, 'a', 1.04], [0.1, 'A', 1.04], [0.5, 'A', 1.0], [0.86, 'a', 0.9]], amp: [[0, 0], [0.02, 0.6], [0.1, 1], [0.72, 1], [0.86, 0]],
        rough: { hz: 76, to: 45, d: [[0, 0], [0.1, 0.3], [0.45, 0.4], [0.6, 0.65], [0.86, 0.7]] }, sub: [[0, 0], [0.45, 0], [0.6, 0.5], [0.86, 0.7]], hoarse: [[0, 80], [0.1, 260], [0.5, 300], [0.86, 160]], breath: [[0, 0.5], [0.08, 0.2], [0.5, 0.3], [0.86, 0.5]], drive: 0.9, level: 0.42 }); },
    },
    monkey: {
      // one shriek, then chattering all the way down
      fall(at) { run(at, [[0.3, 0.04, 900, 1250, 'A'], ...[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11].map((i) => [0.07, i % 3 === 2 ? 0.035 : 0.02, 1010 * Math.pow(0.965, i), 1220 * Math.pow(0.965, i), 'A', 1 - i * 0.045])], SMALL); },
      bump(at, i = 0) { if (i === 3) run(at, [[0.14, 0, 430, 600, 'u']], { ...SMALL, size: 1.25, hoarse: 150, rough: { hz: 70, d: 0.3 } }); else run(at, [[0.11, 0, [950, 880, 800][i], [1250, 1150, 1040][i], 'A']], SMALL); },
      // "ak-AAK!"
      slip(at) { run(at, [[0.08, 0.04, 820, 1000, 'A', 0.8], [0.3, 0.03, 900, 1280, 'A'], [0.07, 0, 950, 1100, 'A', 0.8]], { ...SMALL, hoarse: 450, level: 0.4 }); },
      flung(at) { run(at, [[0.46, 0.04, 950, 1320, 'A'], [0.07, 0.02, 1050, 1250, 'e', 0.9], [0.07, 0.02, 1000, 1200, 'A', 0.85], [0.07, 0.02, 950, 1130, 'A', 0.8], [0.07, 0.01, 900, 1060, 'e', 0.7]], { ...SMALL, hoarse: 520, rough: { hz: 92, d: 0.65 }, level: 0.42 }); run(at + 0.92, [[0.14, 0, 440, 560, 'u', 0.9]], { ...SMALL, size: 1.25, hoarse: 150 }); },
      // chatter getting quicker and higher; the slam cuts it off
      under(at) { run(at, [[0.09, 0.05, 700, 860, 'A', 0.7], [0.09, 0.04, 760, 930, 'A', 0.75], [0.08, 0.035, 820, 1000, 'A', 0.8], [0.08, 0.03, 880, 1080, 'A', 0.9], [0.07, 0.02, 950, 1160, 'A'], [0.07, 0.015, 1010, 1230, 'A'], [0.06, 0, 1060, 1290, 'A']], SMALL); },
      // a whimper: two small hoots, going down
      oof(at) { run(at, [[0.15, 0.09, 640, 590, 'u', 0.9], [0.22, 0, 560, 500, 'u', 0.7]], { size: 1.25, hoarse: 110, breath: 0.6, jit: 50, level: 0.5 }); },
      // chatter, then one shriek that slides down as the throat it comes from gets bigger
      changed(at) { run(at, [[0.07, 0.02, 1000, 1200, 'A'], [0.07, 0.02, 1040, 1250, 'A'], [0.07, 0.03, 960, 1150, 'A']], SMALL);
        throat(at + 0.3, { dur: 0.56, f0: [[0, 950], [0.08, 1250], [0.25, 1150], [0.56, 560]], vow: [[0, 'A', 1.45], [0.25, 'A', 1.4], [0.56, 'a', 1.1]], amp: [[0, 0], [0.012, 1], [0.44, 1], [0.56, 0]], rough: { hz: 90, to: 50, d: [[0, 0.5], [0.56, 0.7]] }, sub: [[0, 0], [0.25, 0], [0.4, 0.5], [0.56, 0.7]], hoarse: [[0, 450], [0.56, 220]], breath: 0.3, level: 0.4 }); },
    },
    toy: {
      fall(at) { whistle(at, { dur: 1.44, f0: [[0, 1500], [0.08, 2150], [0.7, 1250], [1.44, 640]], amp: [[0, 0], [0.05, 1], [1.38, 0.8], [1.44, 0]], vib: { hz: 6.2, d: [[0, 0], [0.3, 12], [1.44, 45]] } }); },
      bump(at, i = 0) { const f = [988, 831, 698, 0][i]; if (i === 3) { bwomp(at); return; } block(at, f); whistle(at + 0.05, { dur: 0.3, f0: [[0, f * 1.5], [0.05, f * 1.6], [0.3, f * 0.95]], amp: [[0, 0], [0.03, 0.8], [0.22, 0.6], [0.3, 0]], vib: { hz: 7, d: [[0, 20], [0.3, 40]] }, level: 0.17 }); },
      slip(at) { whistle(at, { dur: 0.6, f0: [[0, 620], [0.17, 1700], [0.27, 1560], [0.6, 880]], amp: [[0, 0], [0.03, 1], [0.5, 0.7], [0.6, 0]], vib: { hz: 7, d: [[0, 0], [0.25, 0], [0.4, 40], [0.6, 55]] } }); },
      flung(at) { whistle(at, { dur: 0.9, f0: [[0, 700], [0.28, 2050], [0.4, 2150], [0.9, 560]], amp: [[0, 0], [0.04, 1], [0.84, 0.9], [0.9, 0]], vib: { hz: 6.5, d: [[0, 0], [0.4, 10], [0.9, 40]] } }); block(at + 0.92, 392, 0.9); },
      under(at) { whistle(at, { dur: 0.72, f0: [[0, 520], [0.4, 900], [0.72, 1650]], amp: [[0, 0], [0.05, 0.6], [0.6, 1], [0.705, 1], [0.72, 0]], vib: { hz: 13, d: [[0, 25], [0.72, 90]] } }); },
      // two sighs down
      oof(at) { whistle(at, { dur: 0.34, f0: [[0, 880], [0.1, 860], [0.34, 660]], amp: [[0, 0], [0.04, 1], [0.24, 0.7], [0.34, 0]], vib: { hz: 5.5, d: [[0, 10], [0.34, 30]] }, air: 1.1, level: 0.15 });
        whistle(at + 0.4, { dur: 0.42, f0: [[0, 700], [0.1, 680], [0.42, 470]], amp: [[0, 0], [0.04, 0.8], [0.3, 0.6], [0.42, 0]], vib: { hz: 5.5, d: [[0, 10], [0.42, 40]] }, air: 1.1, level: 0.15 }); },
      // two whoops up, and a rattle of blocks
      changed(at) { whistle(at, { dur: 0.3, f0: [[0, 700], [0.2, 1500], [0.3, 1750]], amp: [[0, 0], [0.03, 0.9], [0.24, 1], [0.3, 0]] }); whistle(at + 0.36, { dur: 0.32, f0: [[0, 880], [0.2, 1900], [0.32, 2200]], amp: [[0, 0], [0.03, 0.9], [0.26, 1], [0.32, 0]] });
        [988, 1175, 1397, 1568].forEach((f, i) => block(at + 0.7 + i * 0.045, f, 0.7)); },
    },
  };
}
