/* ------------------------------------------------------------------ sound. Three kinds: cues (a hit, a note: synthesised when the film's clock passes them), beds (wind, a drone, the air: set from the clock every frame),
   and the voices (recorded lines, started on the clock and picked up mid-line after a seek). Everything follows pausing, scrubbing and slow motion. */
const SND = (() => {
  let ac = null, master = null, bus = null, K = null, muted = false, fired = 0, bedN = null, voxBus = null, wet = null, cvG = null, spoke = 0;
  const live = new Map(), said = new Set(), bufs = {};                                // live: lines sounding now · said: lines already begun in this run of play, which must not begin again when the picture runs slow
  const noiseBuf = (ctx) => { const n = Math.floor(ctx.sampleRate * 2), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), r = rng(77); for (let i = 0; i < n; i++) d[i] = r() * 2 - 1; return b; };
  function kit(ctx, out) {
    const nb = noiseBuf(ctx), Z = 0.0001;
    const dst = () => (ROOM ? mus() : out());      /* where an instrument sends its sound: the bus, or the bus by way of the hall (room) */
    /* (An envelope sets the gain's own value first: until its first event an AudioParam has its own value, 1 for a gain, and a source asked to start a hair after a sample's time starts on that sample while the event counts only from the next:
       one sample of the source at full gain, a click. Rendered off-line every cue falls on a whole millisecond, that is, on a sample give or take a rounding error: it happened sixteen times in the film, up to full scale.) */
    const env = (g, at, a, d, peak) => { g.gain.value = Z; g.gain.setValueAtTime(Z, at); g.gain.exponentialRampToValueAtTime(Math.max(peak, Z * 2), at + a); g.gain.exponentialRampToValueAtTime(Z, at + a + d); };
    const thump = (at, f0, f1, dur, peak) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(f1, at + dur); env(g, at, 0.004, dur, peak); o.connect(g); g.connect(dst()); o.start(at); o.stop(at + dur + 0.06); };
    const noise = (at, type, f0, f1, q, a, dur, peak) => { const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = nb; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, at); f.frequency.exponentialRampToValueAtTime(f1, at + a + dur); env(g, at, a, dur, peak); s.connect(f); f.connect(g); g.connect(dst()); s.start(at, ((at + (ctx.t00 || 0)) * 0.371) % 1.5); s.stop(at + a + dur + 0.06); };
    const ring = (at, freqs, dur, peak, type = 'triangle') => { freqs.forEach((fq, i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.value = fq; env(g, at, 0.002, dur * (1 - i * 0.12), peak / (1 + i * 0.6)); o.connect(g); g.connect(dst()); o.start(at); o.stop(at + dur + 0.06); }); };
    const swell = (at, type, f0, f1, dur, peak, lp0, lp1, tail = 0.08) => { const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(f1, at + dur); f.type = 'lowpass'; f.frequency.setValueAtTime(lp0, at); f.frequency.exponentialRampToValueAtTime(lp1, at + dur);
      g.gain.value = 0; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(peak * 0.25, at + dur * 0.6); g.gain.linearRampToValueAtTime(peak, at + dur); g.gain.exponentialRampToValueAtTime(Z, at + dur + tail); o.connect(f); f.connect(g); g.connect(dst()); o.start(at); o.stop(at + dur + tail + 0.06); };
    /* music that wants a room round it (the studio's card, the credits): what is sent here is heard as it is, and again through a hall. One hall for each bus it is asked on (a hard cut makes a new bus) */
    let MB = null, ROOM = false; const mus = () => { const b = out(); if (!MB || MB.b !== b) { const inp = ctx.createGain(), cv = hall(ctx), wg = ctx.createGain(); wg.gain.value = 1.0; inp.connect(b); inp.connect(cv); cv.connect(wg); wg.connect(b); MB = { b, inp }; } return MB.inp; };
    return {
      room(on) { ROOM = !!on; },      /* (what is made between room(true) and room(false) is heard in the hall as well) */
      lab: { ctx, mus, out, env, thump, noise, ring },      /* (for tools/kitlab.py: a sound being made is written there before it is written here) */
      whoosh(at, k = 1, low = false) { noise(at, 'bandpass', low ? 240 : 520, low ? 820 : 2300, 1.1, 0.05 + 0.08 * k, 0.15 * k, (low ? 0.95 : 0.9) * k); },
      step(at, k = 1) { thump(at, 120, 50, 0.11, 0.3 * k); noise(at, 'lowpass', 900, 300, 0.7, 0.004, 0.09, 0.2 * k); },
      punch(at, k = 1, helm = false) { thump(at, 200, 52, 0.15, 0.34 * k); noise(at, 'lowpass', 2600, 500, 0.7, 0.003, 0.07, 0.26 * k); ring(at, helm ? [1480, 2317, 3611, 5200] : [1210, 1873, 2954], helm ? 0.42 : 0.2, (helm ? 0.1 : 0.06) * k); },
      growl(at) { swell(at, 'sawtooth', 47, 78, 0.5, 0.55, 200, 620, 0.25); swell(at, 'sawtooth', 48.4, 80, 0.5, 0.4, 200, 560, 0.25); },
      slam(at) { thump(at, 130, 30, 0.6, 0.55); noise(at, 'lowpass', 1600, 180, 0.7, 0.004, 0.55, 0.42); noise(at + 0.05, 'highpass', 2500, 4200, 0.7, 0.02, 0.6, 0.11); ring(at, [233, 371], 0.5, 0.1, 'sine'); },
      charge(at, dur, k = 1) { swell(at, 'sawtooth', 62, 370, dur, 0.42 * k, 300, 3400); swell(at, 'square', 124.6, 742, dur, 0.12 * k, 400, 2800); noise(at, 'bandpass', 900, 5200, 3, dur * 0.9, 0.1, 0.5 * k); },
      omen(at, dur) { swell(at, 'sawtooth', 36, 58, dur, 0.4, 110, 520, 0.2); swell(at, 'sawtooth', 54.4, 87.6, dur, 0.22, 110, 460, 0.2); },                                   // something is on its way down
      fall(at, dur) { noise(at, 'bandpass', 4200, 460, 2.2, dur * 0.94, dur * 0.06, 0.62); swell(at, 'sine', 2700, 420, dur, 0.06, 6000, 6000, 0.05); },
      impact(at) { thump(at, 112, 22, 1.7, 0.6); thump(at, 61, 30, 0.7, 0.26); noise(at, 'lowpass', 2400, 110, 0.7, 0.004, 1.5, 0.42); noise(at + 0.04, 'highpass', 2200, 4200, 0.7, 0.02, 0.9, 0.12); ring(at, [196, 311], 0.9, 0.1, 'sine');
        for (let i = 0; i < 9; i++) noise(at + 0.3 + i * 0.17 + (i % 3) * 0.05, 'bandpass', 1500 + i * 260, 1100, 4, 0.003, 0.05, 0.26); },
      burst(at) { thump(at, 150, 44, 0.45, 0.4); noise(at, 'bandpass', 700, 3600, 0.9, 0.03, 0.7, 0.7); },                                                                       // through the cloud
      skid(at, k = 1) { noise(at, 'bandpass', 1500, 520, 1.3, 0.02, 0.34, 0.34 * k); },
      roar(at, dur = 1.3) { const f = ctx.createBiquadFilter(), g = ctx.createGain(), tr = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();           // a throat: reeds, a mouth that opens and closes on them, and a rattle
        f.type = 'lowpass'; f.Q.value = 2.4; f.frequency.setValueAtTime(360, at); f.frequency.exponentialRampToValueAtTime(1500, at + 0.2); f.frequency.exponentialRampToValueAtTime(950, at + dur * 0.7); f.frequency.exponentialRampToValueAtTime(300, at + dur);
        g.gain.value = Z; g.gain.setValueAtTime(Z, at); g.gain.exponentialRampToValueAtTime(0.2, at + 0.09); g.gain.setValueAtTime(0.2, at + dur * 0.55); g.gain.exponentialRampToValueAtTime(Z, at + dur);
        lfo.type = 'sawtooth'; lfo.frequency.setValueAtTime(33, at); lfo.frequency.linearRampToValueAtTime(24, at + dur); lg.gain.value = 0.4; tr.gain.value = 0.6; lfo.connect(lg); lg.connect(tr.gain);
        for (const [type, f0] of [['sawtooth', 118], ['sawtooth', 121.5], ['square', 59.5]]) { const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(f0 * 0.8, at); o.frequency.exponentialRampToValueAtTime(f0 * 1.22, at + 0.2); o.frequency.exponentialRampToValueAtTime(f0, at + dur * 0.6); o.frequency.exponentialRampToValueAtTime(f0 * 0.7, at + dur); o.connect(f); o.start(at); o.stop(at + dur + 0.06); }
        f.connect(tr); tr.connect(g); g.connect(dst()); lfo.start(at); lfo.stop(at + dur + 0.06); noise(at, 'bandpass', 900, 1700, 1.2, 0.08, dur * 0.85, 0.3); },
      blow(at) { noise(at, 'highpass', 1800, 900, 0.7, 0.002, 0.11, 0.38); thump(at, 170, 26, 1.1, 0.62); thump(at, 86, 34, 0.5, 0.3); noise(at, 'lowpass', 3000, 140, 0.7, 0.003, 0.8, 0.5); ring(at, [311, 466, 932, 1397], 0.9, 0.09); },
      launch(at) { noise(at, 'bandpass', 320, 3800, 1.4, 0.05, 1.0, 1.3); thump(at, 95, 28, 0.9, 0.55); swell(at, 'sine', 240, 2100, 1.0, 0.07, 6000, 6000, 0.5); },
      ting(at) { ring(at, [2093, 3136], 0.55, 0.1, 'sine'); },
      land(at) { thump(at, 72, 30, 1.3, 0.62); noise(at, 'lowpass', 500, 120, 0.7, 0.01, 1.2, 0.4); for (let i = 0; i < 7; i++) noise(at + 0.12 + i * 0.13 + (i % 3) * 0.04, 'bandpass', 1800 + i * 310, 1200, 4, 0.003, 0.05, 0.3); },
      clench(at) { thump(at, 110, 60, 0.12, 0.28); for (let i = 0; i < 4; i++) noise(at + 0.02 + i * 0.045, 'bandpass', 2400 + i * 400, 2000, 6, 0.002, 0.025, 0.5); },
      shing(at, pitch = 1, k = 1) { noise(at, 'bandpass', 3200 * pitch, 9000 * pitch, 5, 0.03, 0.26, 1.5 * k); noise(at, 'highpass', 6000, 9000, 0.7, 0.01, 0.4, 0.22 * k); ring(at + 0.03, [4310 * pitch, 6470 * pitch, 8930 * pitch], 0.6, 0.11 * k, 'sine'); },      // (k: how loud; 1 everywhere but under the sneezes)
      sting(at) { thump(at, 98, 36, 1.4, 0.62); noise(at, 'lowpass', 700, 120, 0.7, 0.005, 0.9, 0.3); ring(at, [110, 164.8, 220], 1.6, 0.11, 'sawtooth'); },
      /* ---- new for the long film ---- */
      bell(at, f, dur = 3, peak = 0.07) { [[1, 1], [2.005, 0.32], [3.01, 0.12], [4.2, 0.05]].forEach(([m, a], i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f * m; env(g, at, 0.006, dur / (1 + i * 0.7), peak * a); o.connect(g); g.connect(dst()); o.start(at); o.stop(at + dur + 0.1); }); },
      mar(at, f, peak = 0.14) { [[1, 1, 0.42], [4, 0.28, 0.09], [9.2, 0.07, 0.04]].forEach(([m, a, d]) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = f * m; env(g, at, 0.003, d, peak * a); o.connect(g); g.connect(dst()); o.start(at); o.stop(at + d + 0.08); }); },
      bass(at, f, dur, peak = 0.2) { const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.value = f; o2.type = 'sine'; o2.frequency.value = f * 0.5; env(g, at, 0.01, dur, peak); o.connect(g); o2.connect(g); g.connect(dst()); o.start(at); o2.start(at); o.stop(at + dur + 0.1); o2.stop(at + dur + 0.1); },
      drum(at, k = 1) { thump(at, 150, 62, 0.16, 0.34 * k); noise(at, 'lowpass', 700, 300, 0.7, 0.003, 0.05, 0.1 * k); },
      slap(at, k = 1) { noise(at, 'bandpass', 1900, 1400, 1.4, 0.002, 0.06, 0.5 * k); thump(at, 320, 210, 0.04, 0.1 * k); },
      shaker(at, k = 1) { noise(at, 'highpass', 6500, 7500, 0.7, 0.004, 0.035, 0.12 * k); },
      rustle(at, k = 1) { noise(at, 'bandpass', 3200, 5200, 0.8, 0.03, 0.2, 0.5 * k); noise(at + 0.04, 'highpass', 5200, 3800, 0.7, 0.02, 0.26, 0.09 * k); },
      knock(at, k = 1) { thump(at, 270, 150, 0.07, 0.42 * k); ring(at, [410, 655], 0.09, 0.1 * k, 'sine'); noise(at, 'lowpass', 2400, 700, 0.7, 0.002, 0.04, 0.28 * k); },
      thud(at, k = 1) { thump(at, 96, 38, 0.3, 0.62 * k); thump(at, 55, 30, 0.2, 0.3 * k); noise(at, 'lowpass', 700, 150, 0.7, 0.004, 0.24, 0.42 * k); noise(at + 0.03, 'bandpass', 2400, 1500, 0.8, 0.02, 0.4, 0.2 * k); },
      chirp(at, f, n = 2, k = 1) { for (let i = 0; i < n; i++) { const o = ctx.createOscillator(), g = ctx.createGain(), t0 = at + i * 0.085; o.type = 'sine'; o.frequency.setValueAtTime(f * (1 + 0.04 * i), t0); o.frequency.exponentialRampToValueAtTime(f * 1.32, t0 + 0.03); o.frequency.exponentialRampToValueAtTime(f * 0.92, t0 + 0.06); env(g, t0, 0.008, 0.055, 0.035 * k); o.connect(g); g.connect(dst()); o.start(t0); o.stop(t0 + 0.12); } },
      pat(at) { noise(at, 'bandpass', 2600, 1800, 1.2, 0.002, 0.03, 0.2); },
      ook(at, f = 520, k = 1, up = 1.45, d = 0.11) { swell(at, 'sawtooth', f, f * up, d, 0.05 * k, 700, 1900, 0.06); },                       // a monkey's call: one syllable
      hoots(at, n = 14, k = 1, span = 1.6) { for (let i = 0; i < n; i++) { const r = (i * 0.618) % 1, q = (i * 0.37 + 0.2) % 1; swell(at + r * span, 'sawtooth', 380 + q * 420, (380 + q * 420) * (1.35 + 0.3 * r), 0.09 + 0.08 * q, 0.03 * k, 700, 2100, 0.07); } noise(at, 'bandpass', 1800, 2600, 0.6, 0.3, span, 0.035 * k); },
      laugh(at, n = 5, k = 1, f = 300) { for (let i = 0; i < n; i++) swell(at + i * 0.17, 'sawtooth', f * (1.18 - 0.05 * i), f * (0.92 - 0.04 * i), 0.1, 0.055 * k, 1500, 800, 0.05); },
      snore(at, k = 1) { noise(at, 'bandpass', 150, 260, 5, 0.7, 0.5, 0.2 * k); noise(at + 1.5, 'bandpass', 900, 500, 1.2, 0.5, 0.8, 0.02 * k); },
      creak(at, k = 1) { swell(at, 'sawtooth', 96, 118, 0.22, 0.03 * k, 900, 2400, 0.1); },
      squeak(at, dur = 1.2, k = 1) { swell(at, 'sawtooth', 620, 300, dur, 0.02 * k, 2600, 1300, 0.12); noise(at, 'bandpass', 2600, 1400, 6, 0.1, dur, 0.05 * k); },
      splat(at, k = 1) { thump(at, 130, 50, 0.16, 0.6 * k); noise(at, 'lowpass', 3000, 400, 0.7, 0.002, 0.12, 0.5 * k); noise(at, 'bandpass', 2600, 1700, 1.2, 0.002, 0.05, 0.3 * k); },
      shimmer(at) { [[880, 1320], [1318.5, 1760], [1760, 2637]].forEach(([a, b], i) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(a, at); o.frequency.exponentialRampToValueAtTime(b, at + 0.7); env(g, at + i * 0.05, 0.25, 1.3, 0.03); o.connect(g); g.connect(dst()); o.start(at + i * 0.05); o.stop(at + 1.9); }); },
      /* ---- chapter 3 ---- */
      // the blast of a sneeze: laid over the recorded "ah, ah, choo" at the choo. (On its own a tagger hears a whip; with the voice it hears a sneeze, 0.9: sfx notes)
      sneeze(at, k = 1) { const s = ctx.createBufferSource(), hp = ctx.createBiquadFilter(), lp = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = nb; s.loop = true; hp.type = 'highpass'; hp.frequency.value = 500; hp.Q.value = 0.7; lp.type = 'lowpass'; lp.frequency.value = 10000; lp.Q.value = 0.7;
        g.gain.value = 0; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(0.58 * k, at + 0.008); g.gain.setValueAtTime(0.58 * k, at + 0.108); g.gain.setTargetAtTime(0, at + 0.108, 0.18); s.connect(hp); hp.connect(lp); lp.connect(g); g.connect(dst()); s.start(at, 0.2); s.stop(at + 1.3); },
      fire(at, dur = 2, k = 1) { noise(at, 'lowpass', 520, 420, 0.7, 0.25, dur, 0.2 * k); for (let i = 0, n = Math.round(dur * 10); i < n; i++) { const r = (i * 0.6180339887) % 1, r2 = (i * 0.7548776662 + 0.31) % 1; noise(at + (i + r) * dur / n, 'bandpass', 1500 + 3200 * r2, 2600, 6, 0.002, 0.02 + 0.04 * r, (0.12 + 0.3 * r2 * r2) * k); } },      // a fire: a low roar, and the wood cracking in it
      sniff(at, k = 1) { noise(at, 'bandpass', 1700, 3600, 1.6, 0.05, 0.1, 0.16 * k); },                                              // air drawn in through a nose
      twang(at, k = 1) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(330, at); o.frequency.exponentialRampToValueAtTime(96, at + 0.5); env(g, at, 0.003, 0.55, 0.3 * k); o.connect(g); g.connect(dst()); o.start(at); o.stop(at + 0.7);
        ring(at, [663, 991], 0.25, 0.06 * k, 'sine'); noise(at, 'bandpass', 2600, 1200, 2, 0.002, 0.07, 0.4 * k); },                 // a taut rope, cut
      flutter(at, dur = 0.6, k = 1) { const n = Math.max(2, Math.round(dur / 0.045)); for (let i = 0; i < n; i++) noise(at + i * 0.045, 'bandpass', 2400 + (i % 3) * 500, 1800, 3, 0.004, 0.022, 0.05 * k); },      // a moth
      squish(at, k = 1) { noise(at, 'lowpass', 1800, 300, 1.2, 0.004, 0.16, 0.45 * k); thump(at, 180, 70, 0.1, 0.3 * k); noise(at + 0.03, 'bandpass', 900, 500, 2.5, 0.01, 0.22, 0.2 * k); },          // soft fruit meeting something
      tumble(at, dur = 1.6, k = 1) { const n = Math.round(dur / 0.07); for (let i = 0; i < n; i++) { const r = (i * 0.618) % 1, q = (i * 0.37) % 1; thump(at + i * 0.07 + r * 0.04, 150 + q * 160, 60 + q * 40, 0.08, 0.16 * k * (0.5 + 0.5 * Math.sin(Math.PI * (i + 0.5) / n))); if (i % 3 === 0) noise(at + i * 0.07, 'lowpass', 1400, 400, 0.8, 0.003, 0.06, 0.1 * k); } },      // a lot of fruit coming down a lot of boards
      /* ---- the studio's card (69-studio.js) ---- */
      // one voice of a brass section: three saws a few cents apart, through a filter that opens as the note is blown and settles while it is held; the pitch comes up into the note
      horn(at, f, dur, peak = 0.05, bright = 1.25) { const fl = ctx.createBiquadFilter(), g = ctx.createGain(), hold = Math.max(0.09, dur); fl.type = 'lowpass'; fl.Q.value = 0.9;
        fl.frequency.setValueAtTime(f * 1.4, at); fl.frequency.exponentialRampToValueAtTime(Math.min(9000, f * 6 * bright), at + 0.06); fl.frequency.exponentialRampToValueAtTime(Math.min(8000, f * 3.4 * bright), at + 0.06 + hold * 0.7);
        g.gain.value = Z; g.gain.setValueAtTime(Z, at); g.gain.exponentialRampToValueAtTime(peak, at + 0.03); g.gain.exponentialRampToValueAtTime(peak * 0.78, at + 0.03 + hold * 0.5); g.gain.setValueAtTime(peak * 0.78, at + hold); g.gain.exponentialRampToValueAtTime(Z, at + hold + 0.14);
        for (const [det, a] of [[0, 1], [0.0042, 0.62], [-0.0042, 0.62]]) { const o = ctx.createOscillator(), og = ctx.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * (1 + det) * 0.985, at); o.frequency.exponentialRampToValueAtTime(f * (1 + det), at + 0.035); og.gain.value = a; o.connect(og); og.connect(fl); o.start(at); o.stop(at + hold + 0.2); }
        fl.connect(g); g.connect(mus()); },
      // a kettledrum: the note, a fifth over it, and the stick (len: how long it rings; the strokes of a roll are short)
      timp(at, f, k = 1, len = 1) { for (const [m, pk, d] of [[1, 0.5, 1.1 * len], [1.5, 0.17, 0.5 * len], [2, 0.08, 0.3 * len]]) { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f * m * 1.2, at); o.frequency.exponentialRampToValueAtTime(f * m, at + 0.05); env(g, at, 0.004, d, pk * k); o.connect(g); g.connect(mus()); o.start(at); o.stop(at + d + 0.1); }
        noise(at, 'lowpass', 1100, 240, 0.7, 0.003, 0.08, 0.26 * k); },
      // a cymbal: struck, or (rise: seconds) rolled up to where a stroke would be
      cymbal(at, k = 1, rise = 0) { if (rise > 0) { noise(at, 'highpass', 3400, 8200, 0.7, rise, 0.4, 0.17 * k); return; } noise(at, 'highpass', 5200, 7200, 0.7, 0.004, 1.5, 0.26 * k); noise(at, 'bandpass', 3300, 2500, 0.9, 0.004, 0.7, 0.2 * k); },
      // a slide whistle, from f0 to f1
      whistle(at, dur, f0, f1, k = 1) { const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), g2 = ctx.createGain(), v = ctx.createOscillator(), vg = ctx.createGain();
        o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(f1, at + dur); o2.frequency.setValueAtTime(f0 * 2, at); o2.frequency.exponentialRampToValueAtTime(f1 * 2, at + dur); v.frequency.value = 6.5; vg.gain.value = f1 * 0.014; v.connect(vg); vg.connect(o.frequency);
        g.gain.value = Z; g.gain.setValueAtTime(Z, at); g.gain.exponentialRampToValueAtTime(0.085 * k, at + 0.03); g.gain.setValueAtTime(0.085 * k, at + dur - 0.02); g.gain.exponentialRampToValueAtTime(Z, at + dur + 0.04); g2.gain.value = 0.2;
        o.connect(g); o2.connect(g2); g2.connect(g); g.connect(mus()); for (const q of [o, o2, v]) { q.start(at); q.stop(at + dur + 0.1); } noise(at, 'bandpass', f0, f1, 2.5, 0.03, dur, 0.02 * k); },
      // a spring let go: a low buzz through a mouth that opens and shuts on it six times a second, the note itself wobbling with it, less and less as it dies (of eight such, the one the tagger was surest is a boing)
      boing(at, k = 1) { const o = ctx.createOscillator(), fl = ctx.createBiquadFilter(), g = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain(), vg = ctx.createGain(), dur = 1.3;
        o.type = 'square'; o.frequency.value = 95; fl.type = 'bandpass'; fl.Q.value = 14; fl.frequency.value = 1400; l.frequency.value = 6;
        lg.gain.value = 1000; lg.gain.setValueAtTime(1000, at); lg.gain.linearRampToValueAtTime(300, at + dur); vg.gain.value = 15.2; vg.gain.setValueAtTime(15.2, at); vg.gain.linearRampToValueAtTime(3, at + dur); l.connect(lg); lg.connect(fl.frequency); l.connect(vg); vg.connect(o.frequency);
        env(g, at, 0.008, dur, 3.3 * k); o.connect(fl); fl.connect(g); g.connect(mus()); o.start(at); l.start(at); o.stop(at + dur + 0.1); l.stop(at + dur + 0.1); },
      // a letter arriving: a bar of the marimba, and a cork
      pop(at, f, k = 1) { this.mar(at, f, 0.15 * k); thump(at, 560, 250, 0.045, 0.13 * k); },
      rip(at) { for (let i = 0; i < 4; i++) { noise(at + i * 0.05, 'bandpass', 2400 + i * 300, 7400, 4, 0.02, 0.24, 1.2); noise(at + i * 0.05, 'highpass', 5200, 8200, 0.7, 0.01, 0.3, 0.16); } thump(at, 120, 48, 0.3, 0.3); },
    };
  }

  const LEVEL = 0.85, VOXG = 1.0;
  const chain = (ctx) => { const m = ctx.createGain(), comp = ctx.createDynamicsCompressor(); m.gain.value = LEVEL; comp.threshold.value = -8; comp.knee.value = 8; comp.ratio.value = 5; comp.attack.value = 0.003; comp.release.value = 0.2; m.connect(comp); comp.connect(ctx.destination); return m; };
  const newBus = () => { bus = ac.createGain(); bus.connect(master); };
  // a hall for the voice that comes out of the band: two seconds of noise dying away
  const hall = (ctx) => { const n = Math.floor(ctx.sampleRate * 2.6), b = ctx.createBuffer(2, n, ctx.sampleRate), r = rng(5); for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); let lp = 0; for (let i = 0; i < n; i++) { const t = i / ctx.sampleRate; lp += ((r() * 2 - 1) - lp) * 0.35; d[i] = lp * Math.exp(-t * 2.6) * (t < 0.012 ? t / 0.012 : 1); } } const cv = ctx.createConvolver(); cv.buffer = b; return cv; };
  function wake() {
    try {
      if (!ac) {
        const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
        ac = new AC(); master = chain(ac); master.gain.value = muted ? 0 : LEVEL;
        newBus(); K = kit(ac, () => bus);
        voxBus = ac.createGain(); voxBus.gain.value = VOXG; voxBus.connect(master); const cv = hall(ac); wet = ac.createGain(); wet.gain.value = 0.5; cvG = ac.createGain(); wet.connect(cv); cv.connect(cvG); cvG.connect(master);
        // the beds: wind; a low drone with a fifth in it (night, and her); a deeper one (underground); the bright air of morning
        const nb = noiseBuf(ac), src = (f, q, type = 'bandpass') => { const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nb; s.loop = true; fl.type = type; fl.Q.value = q; fl.frequency.value = f; g.gain.value = 0; s.connect(fl); fl.connect(g); g.connect(master); s.start(0, Math.random()); return { f: fl, g }; };
        const wind = src(380, 0.6), air = src(5200, 0.5, 'highpass');
        const tone = (list, lp) => { const f = ac.createBiquadFilter(), g = ac.createGain(); f.type = 'lowpass'; f.frequency.value = lp; f.Q.value = 0.7; g.gain.value = 0; f.connect(g); g.connect(master); for (const [type, fq] of list) { const o = ac.createOscillator(); o.type = type; o.frequency.value = fq; o.connect(f); o.start(); } return { f, g }; };
        const drone = tone([['sawtooth', 73.42], ['sawtooth', 73.9], ['sine', 110.2], ['sine', 146.6], ['sine', 293.9]], 420), sub = tone([['sine', 36.7], ['sine', 55.1], ['triangle', 36.9]], 160);
        bedN = { wind, air, drone, sub };
      }
      if (ac.state === 'suspended') { const pr = ac.resume(); if (pr && pr.catch) pr.catch(() => { /* a browser that will not start it: the film plays on in silence */ }); }
    } catch (e) { ac = null; }
  }
  const b64 = (s) => { const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u.buffer; };
  function ensure(id) {                                                               // decode a line a little before it is wanted
    if (bufs[id] !== undefined || !VOX[id] || !VOX[id].a) return; bufs[id] = null;
    try { const p = ac.decodeAudioData(b64(VOX[id].a), (b) => { bufs[id] = b; }, () => { bufs[id] = false; }); if (p && p.catch) p.catch(() => { bufs[id] = false; }); } catch (e) { bufs[id] = false; }
  }
  function stopVoices(keep) { for (const [L, s] of live) { if (keep && L.seq === keep) continue; try { s.g.gain.setTargetAtTime(0, ac.currentTime, 0.015); s.src.stop(ac.currentTime + 0.08); } catch (e) { /* already over */ } live.delete(L); } for (const L of [...said]) if (!keep || L.seq !== keep) said.delete(L); }   // keep: lines of this sequence go on
  function voices(t, speed, playing) {
    for (const L of FILM.lines) {
      if (L.t0 > t + 10) break; if (L.t0 + L.d < t - 0.02) { if (bufs[L.id] && L.t0 + L.d < t - 30) delete bufs[L.id]; continue; }
      ensure(L.id); const buf = bufs[L.id];
      if (!playing || !buf || live.has(L) || said.has(L) || t < L.t0 - 0.06 * speed || t > L.t0 + L.d - 0.05) continue;
      const src = ac.createBufferSource(), g = ac.createGain(), lead = Math.max(0, L.t0 - t) / speed, off = Math.max(0, t - L.t0) * L.rate;
      src.buffer = buf; src.playbackRate.value = L.rate * speed; g.gain.value = L.gain === undefined ? 1 : L.gain; src.connect(g); g.connect(voxBus); if (L.fx === 'spirit') g.connect(wet);
      src.start(ac.currentTime + 0.012 + lead, off); live.set(L, { src, g }); said.add(L); src.onended = () => { if (live.get(L) && live.get(L).src === src) live.delete(L); }; spoke++;
    }
  }
  return {
    wake,
    hush() { if (!ac || !bus) return; const b = bus, now = ac.currentTime; try { b.gain.setValueAtTime(b.gain.value, now); b.gain.linearRampToValueAtTime(0, now + 0.05); } catch (e) { /* a bus already gone */ } setTimeout(() => { try { b.disconnect(); } catch (e) { /* nothing to do */ } }, 120); newBus(); stopVoices(); },
    mute(on) { muted = on; if (ac) master.gain.setTargetAtTime(on ? 0 : LEVEL, ac.currentTime, 0.03); },
    tick(a, b, speed) {
      if (!ac || ac.state !== 'running' || b <= a) return;
      const qb = seqAt(b); if (qb.hard && a < qb.t0 && b >= qb.t0) { const o = bus, now = ac.currentTime; try { o.gain.setTargetAtTime(0, now, 0.006); } catch (e) { /* gone */ } setTimeout(() => { try { o.disconnect(); } catch (e) { /* gone */ } }, 100); newBus(); stopVoices(qb); }   // a hard cut: whatever was still ringing stops
      for (const c of FILM.cues) { if (c[0] > b) break; if (c[0] > a) { try { c[1](K, ac.currentTime + 0.012); fired++; } catch (e) { /* one bad cue must not stop the film */ } } }
      if (speed !== this._sp) { this._sp = speed; stopVoices(); }                     // a change of speed: start the line again at the new rate
      voices(b, speed, true);
    },
    bed(playing, t) {
      if (!ac || !bedN) return; const now = ac.currentTime, q = seqAt(t), o = (playing && q.bed) ? q.bed(t - q.t0) : {}, tau = playing ? 0.12 : 0.3, edge = Math.min(1, (t - q.t0) / 0.05);
      const cut = q.hard ? 0.02 : tau;                                               // some sequences begin on a hard cut: the beds change at once
      bedN.wind.g.gain.setTargetAtTime(0.07 * (o.wind || 0), now, cut); bedN.air.g.gain.setTargetAtTime(0.012 * (o.air || 0), now, cut);
      bedN.drone.g.gain.setTargetAtTime(0.085 * (o.drone || 0), now, cut); bedN.sub.g.gain.setTargetAtTime(0.16 * (o.sub || 0), now, cut);
      cvG.gain.setTargetAtTime(q.dry ? 0 : 1, now, 0.008);
      if (!playing) voices(t, 1, false);
    },
    state: () => (ac ? ac.state + ':' + fired + ':' + spoke + (muted ? ':muted' : '') : 'none'),
    live: () => [...live.keys()].map((L) => L.id),
    // the whole cue track rendered off-line, for checking levels without ears. voices: also lay in the recorded lines
    // (t0, t1: only what starts in that stretch of the film, so that one moment can be rendered in a second instead of the whole film in minutes)
    async offline(sr = 24000, full = true, withVoices = true, t0 = 0, t1 = FILM.dur + 2) {
      const ctx = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(1, Math.ceil(sr * (t1 - t0)), sr), dst = full ? chain(ctx) : ctx.destination, k = kit(ctx, () => dst);
      for (const c of FILM.cues) if (c[0] >= t0 && c[0] < t1) c[1](k, c[0] - t0 + 0.012);
      if (withVoices) for (const L of FILM.lines) { if (!VOX[L.id] || !VOX[L.id].a || L.t0 < t0 || L.t0 >= t1) continue; const buf = await new Promise((res, rej) => ctx.decodeAudioData(b64(VOX[L.id].a), res, rej)); const s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = buf; s.playbackRate.value = L.rate; g.gain.value = L.gain === undefined ? 1 : L.gain; s.connect(g); g.connect(dst); s.start(L.t0 - t0); }
      return ctx.startRendering();
    },
    /* The film's sound for the stretch a..b as it is heard when the film plays straight through, off-line and in stereo: for laying under the picture when the film is made into a video file. Unlike `offline` this is the whole of it:
       the cues on their buses (a hard cut stops what was still ringing), the recorded lines on theirs (the band's voice also through its hall; a line is stopped by a hard cut into another sequence), the four beds, the output chain.
       `pre` seconds before `a` are rendered too (and are in what comes back: the caller throws them away), so that whatever was already sounding at `a` is there. The beds and every noise are locked to the film's clock
       (ctx.t00), so that stretches rendered one after another are the same samples where they overlap and join without a seam. Returns { buf, skip: frames before a }. */
    async film(sr, a, b, pre = 20) {
      const s0 = Math.max(0, Math.floor(a - pre)), ctx = new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2, Math.ceil(sr * (b - s0)), sr), m = chain(ctx); ctx.t00 = s0;
      const hard = FILM.seqs.filter((q) => q.hard && q.t0 > 0).map((q) => q.t0), buses = [];
      const busAt = (tc) => { let i = 0; while (i < hard.length && tc > hard[i] - 0.017) i++;      /* (a cue in the frame that crosses a cut is heard after it, as it is when the film plays) */
        if (!buses[i]) { const g = ctx.createGain(); g.connect(m); if (i < hard.length && hard[i] < b) g.gain.setTargetAtTime(0, Math.max(0, hard[i] - s0), 0.006); buses[i] = g; } return buses[i]; };
      let curB = null; const k = kit(ctx, () => curB);
      for (const c of FILM.cues) { if (c[0] < s0 || c[0] >= b) continue; curB = busAt(c[0]); try { c[1](k, c[0] - s0 + 0.012); } catch (e) { /* one bad cue must not stop the rest */ } }
      const vox = ctx.createGain(), cv = hall(ctx), wetG = ctx.createGain(), cvg = ctx.createGain(); vox.gain.value = VOXG; vox.connect(m); wetG.gain.value = 0.5; wetG.connect(cv); cv.connect(cvg); cvg.connect(m);
      cvg.gain.value = seqAt(s0).dry ? 0 : 1; for (const q of FILM.seqs) if (q.t0 > s0 && q.t0 < b) cvg.gain.setTargetAtTime(q.dry ? 0 : 1, q.t0 - s0, 0.008);
      for (const L of FILM.lines) {
        if (!VOX[L.id] || !VOX[L.id].a || L.t0 + L.d + 0.2 < s0 || L.t0 >= b) continue;
        const buf = await new Promise((res, rej) => ctx.decodeAudioData(b64(VOX[L.id].a), res, rej)), src = ctx.createBufferSource(), g = ctx.createGain(), at = L.t0 + 0.012 - s0;
        src.buffer = buf; src.playbackRate.value = L.rate; g.gain.value = L.gain === undefined ? 1 : L.gain; src.connect(g); g.connect(vox); if (L.fx === 'spirit') g.connect(wetG);
        src.start(Math.max(0, at), Math.max(0, -at) * L.rate);
        const cut = hard.find((h) => h > L.t0 + 1e-3 && seqAt(h) !== L.seq); if (cut !== undefined && cut > s0 && cut < Math.min(b, L.t0 + L.d + 0.2)) { g.gain.setTargetAtTime(0, cut - s0, 0.015); src.stop(cut - s0 + 0.08); }      /* (stop after start: WebKit throws \"cannot call stop without calling start first\" otherwise, and the whole stretch is lost) */
      }
      const nb = noiseBuf(ctx), GK = { wind: 0.07, air: 0.012, drone: 0.085, sub: 0.16 }, bedAt = (tf) => { const q = seqAt(Math.min(tf, FILM.dur - 1e-4)); return [q.bed ? q.bed(tf - q.t0) : {}, q.hard ? 0.02 : 0.12]; };
      const nsrc = (f, qq, type, off) => { const sc = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(); sc.buffer = nb; sc.loop = true; fl.type = type; fl.Q.value = qq; fl.frequency.value = f; sc.connect(fl); fl.connect(g); g.connect(m); sc.start(0, (s0 + off) % 2); return g; };
      const tone = (list, lp) => { const f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = 'lowpass'; f.frequency.value = lp; f.Q.value = 0.7; f.connect(g); g.connect(m);
        for (const [type, fq] of list) { const o = ctx.createOscillator(), ph = (s0 * fq) % 1; o.type = type; o.frequency.value = fq; o.connect(f); o.start(ph > 1e-9 ? (1 - ph) / fq : 0); } return g; };      /* (each begins on a whole cycle of the film's clock) */
      const bg = { wind: nsrc(380, 0.6, 'bandpass', 0), air: nsrc(5200, 0.5, 'highpass', 0.77), drone: tone([['sawtooth', 73.42], ['sawtooth', 73.9], ['sine', 110.2], ['sine', 146.6], ['sine', 293.9]], 420), sub: tone([['sine', 36.7], ['sine', 55.1], ['triangle', 36.9]], 160) };
      const o0 = bedAt(s0)[0], was = {}; for (const n in bg) bg[n].gain.value = s0 > 0 ? GK[n] * (o0[n] || 0) : 0;
      for (let i = 0, tf = s0; tf < b; i++, tf = s0 + i / 30) { const [o, tau] = bedAt(tf); for (const n in bg) { const v = GK[n] * (o[n] || 0); if (was[n] === undefined || Math.abs(v - was[n]) > 1e-7 || tau !== was.tau) bg[n].gain.setTargetAtTime(v, tf - s0, tau); was[n] = v; } was.tau = tau; }
      return { buf: await ctx.startRendering(), skip: Math.round((a - s0) * sr) };
    },
  };
})();
