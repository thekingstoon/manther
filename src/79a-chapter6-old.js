/* ------------------------------------------------------------------ chapter 6, the part that already existed: the one-minute film (monkey-panther-full.html), as it was written.
   Everything in grimStory() is that film's own source (50-time, 52-hero-keys, 54-villain-keys, the shots of 80-main, the cues of 75-sound, 70-fx), set inside one function so that its names stay its own,
   and changed only where the long film is built differently (marked). Its times are its own: story seconds (the action) and old film seconds (its screen). 79b-chapter6.js gives them their place in the long film.
   H: the hero's rig (Manny) · V: the giant's · grp: what its sparks are added to · pausesOf(marks): the pauses the long film makes in the story, [[story time, seconds], ...] */
function grimStory(H, V, grp, pausesOf) {
  const DUR = 60;
  const HS = 0.28, HSK = 0.016;                        // how long the film hangs on the blow, and how far the action creeps meanwhile
  const PILX = Math.cos(165 * DEG) * 13.2, PILZ = Math.sin(165 * DEG) * 13.2, PTOP = 2.12, PYAW = 0.295;   // the broken pillar he keeps watch from, and the way he faces on it
  const VX = 1.3;                                      // where the giant comes down
  const CX = -6.4, CZ = 0.6;                           // where the monkey does, later
  /* story times */
  const S_NOTICE = 7.0, S_FALL = 8.7, S_HIT = 9.5, S_RISE = 10.9, S_UP = 15.0, S_LEAP = 16.15, S_LAND = S_LEAP + 1.15, S_STAND = S_LAND + 1.9, S_FIGHT = 21.8;
  const O1 = S_FIGHT - 0.9, H1 = 0.6;                  // the first exchange keeps the timing it always had, from 0.9 on its own clock; H1 is the pause after the two punches
  const S_E2 = 3.62 + O1 + H1, E2L = 8.3;              // the middle of the fight: on the giant's back
  const O3 = S_E2 + E2L - 3.62, GAP = 0.9;             // the last exchange, with a longer wait while the fist fills
  const SB = 5.75 + O3 + GAP, SA = SB + HSK;           // the blow, and the moment after it
  const FLY = 5.6, SC = SA + FLY;                      // up; and the cut
  const SLOW = [S_LEAP + 0.3, S_LEAP + 0.52, 0.2];     // the top of the leap, at a fifth of the speed
  const WARP = [SLOW, [SB, SA, HSK / HS]];
  const F = (s) => { let t = s; for (const [a, b, r] of WARP) t += (clamp(s, a, b) - a) * (1 / r - 1); return t; };               // story -> film
  const P = (t) => { let off = 0; for (const [a, b, r] of WARP) { const ta = a + off, tb = ta + (b - a) / r; if (t <= ta) break; if (t < tb) return a + (t - ta) * r; off += (b - a) * (1 / r - 1); } return t - off; };   // film -> story
  const TB = F(SB), TA = F(SA), TC = F(SC), S_END = P(DUR);
  const M1 = (t) => t + O1 + (t > 1.87 ? H1 : 0), M3 = (t) => (t > 5.76 ? SA : t + O3 + (t > 4.7 ? GAP : 0));   // the two old exchanges, from their own clocks to story time
  const G_KNEEL = SC + 1.5, G_TRY = SC + 2.9, G_DROP = SC + 3.72, G_HEAD = SC + 6.0, G_UP = SC + 6.6, G_FIST = SC + 8.9, G_CLAW = SC + 10.4, G_ROAR = SC + 12.2;   // after the cut

  /* ---- helpers for writing keys ---- */
  // a run of keys moved in time: m is an offset, or a function of the key's own time
  const seg = (list, m) => list.map((k) => Object.assign({}, k, { t: typeof m === 'function' ? m(k.t) : k.t + m }));
  // a clip written along +X from the origin, set down at (ox, oz) and turned by yaw. Only what is given in world terms moves: the root, bare foot targets, Wd() hands, headings
  function placed(list, ox, oz, yaw, t0 = 0) {
    const c = Math.cos(yaw), s = Math.sin(yaw), W = (v) => [ox + v[0] * c + v[2] * s, v[1], oz - v[0] * s + v[2] * c];
    return list.map((k) => { const o = Object.assign({}, k, { t: k.t + t0 });
      for (const n in k) { const v = k[n];
        if (n === 'p' || ((n === 'fL' || n === 'fR') && Array.isArray(v))) o[n] = W(v);
        else if (v && v.s === 'w') o[n] = { s: 'w', v: W(v.v) };
        else if (n === 'yaw' || n === 'fyL' || n === 'fyR') o[n] = v + yaw; }
      return o; });
  }
  // the root thrown from a to b in T seconds, rising h above where it starts: n straight pieces of a parabola
  function arc(t0, T, a, b, h, n = 10) {
    const dy = b[1] - a[1], q = (Math.sqrt(2 * h) + Math.sqrt(2 * (h - dy))) / T, g = q * q, v0 = Math.sqrt(2 * g * h), out = [];
    for (let i = 1; i <= n; i++) { const u = i / n, tt = u * T; out.push({ t: t0 + tt, p: [lerp(a[0], b[0], u), a[1] + v0 * tt - 0.5 * g * tt * tt, lerp(a[2], b[2], u)], e: 'lin' }); }
    return out;
  }
  // at a cut every channel must jump: whatever the cut key leaves out keeps the value it had
  function sealCut(K, tc) {
    const cut = K.find((k) => k.t === tc), names = new Set(); for (const k of K) for (const n in k) if (n !== 't' && n !== 'e' && n !== 'ee') names.add(n);
    for (const n of names) if (!(n in cut)) { let last = null; for (const k of K) if (k.t < tc && n in k && (!last || k.t >= last.t)) last = k; if (last) cut[n] = last[n]; }
    return K;
  }
  // everything a run of keys says at one moment, as a single key: for parting an old exchange where something new is to go in, without disturbing what was either side of it
  function stateAt(list, t) {
    const tr = new Track(), k = {}; tr.keys(list);
    for (const n in tr.ch) { const u = tr.br(tr.ch[n], t), a = tr.ka, b = tr.kb, v = a.v.map((x, i) => lerp(x, b.v[i], u)); k[n] = a.s ? { s: a.s, v } : v.length === 1 ? v[0] : v; }
    return k;
  }

  /* (the long film) The clocks. f(s): the sequence's time for a story time (after: past a pause that falls exactly there) · x(s): the sparks' time for it · story(t), fx(t): back from the sequence's time.
     The sequence's time is the story with the old film's two slow passages (the top of his leap, the frames the blow lands on) and with the pauses made for the lines.
     The sparks' clock is the sequence's without the slow passages' stretch: dust goes on falling while somebody talks, and hangs while the blow lands. */
  const marks = { S_NOTICE, S_FALL, S_HIT, S_RISE, S_UP, S_LEAP, S_LAND, S_STAND, S_FIGHT, S_E2, E2L, SB, SA, SC, S_END, G_KNEEL, G_TRY, G_DROP, G_HEAD, G_UP, G_FIST, G_CLAW, G_ROAR, O1, H1, O3, GAP };
  const CK = (() => { const ev = []; for (const [a, b, r] of WARP) ev.push({ a, b, r }); for (const [a, L] of pausesOf(marks, M1, M3)) ev.push({ a, b: a, L }); ev.sort((p, q) => p.a - q.a);
    const SG = []; let s = 0, f = 0, x = 0; const run = (to) => { if (to > s) { SG.push({ s0: s, s1: to, f0: f, f1: f + to - s, x0: x, x1: x + to - s }); f += to - s; x += to - s; s = to; } };
    for (const e of ev) { run(e.a); if (e.L !== undefined) { SG.push({ s0: s, s1: s, f0: f, f1: f + e.L, x0: x, x1: x + e.L, pause: 1 }); f += e.L; x += e.L; } else { const d = (e.b - e.a) / e.r; SG.push({ s0: s, s1: e.b, f0: f, f1: f + d, x0: x, x1: x + e.b - e.a }); f += d; x += e.b - e.a; s = e.b; } }
    SG.push({ s0: s, s1: s + 1e4, f0: f, f1: f + 1e4, x0: x, x1: x + 1e4 });
    const to = (a, b) => (st, after) => { let r = 0; for (const g of SG) { if (g.pause) { if (st > g.s0 || (after && st === g.s0)) r = g[b]; continue; } if (st <= g.s0) break; r = st >= g.s1 ? g[b] : g[a] + (st - g.s0) / (g.s1 - g.s0) * (g[b] - g[a]); } return r; };
    const back = (a, b) => (t) => { for (const g of SG) if (t < g.f1) return g[a] + (g[b] - g[a]) * Math.max(0, t - g.f0) / (g.f1 - g.f0); return 0; };
    return { f: to('f0', 'f1'), x: to('x0', 'x1'), story: back('s0', 's1'), fx: back('x0', 'x1'), SG }; })();
  const SHOW = { poseS(s, amb) { H.trunk(s, amb); V.trunk(s, amb); H.limbs(s, amb); V.limbs(s, amb); } };      /* (the long film) both of them as they are at a story time: the sparks ask where a fist was */

  /* ------------------------------------------------------------------ the monkey's part. Times are story seconds. */
  function heroKeys(V) {
    const Y2 = -TAU, K = [], add = (list) => { for (const k of list) K.push(k); };
    /* The two exchanges of blows that the film has always had, on the clock they were written on (the first from 0.9, the last from 3.74); they are moved into place below. */
    const OLD = (() => { const TB = 5.75, HS = 0.19;
      const stance = { p: [-1.75, 0.53, 0], yaw: -0.45, lean: 0.22, roll: 0, sp: [0.25, 0.25, 0], hd: [-0.32, 0.5, 0],
        fL: [-1.51, 0, -0.17], fR: [-1.97, 0, 0.2], fyL: 0, fyR: -0.7, fwL: 1, fwR: 1, fpL: 0, fpR: 0, kL: [1, 0.1, -0.25], kR: [1, 0.1, 0.45],
        hL: [0.36, 0, -0.1], hR: [0.22, -0.06, 0.17], eL: [-0.5, -0.7, -0.5], eR: [-0.6, -0.6, 0.55], wL: [0, 0, 0], wR: [0, 0, 0],
        gL: 0.85, gR: 0.85, sL: 0.2, sR: 0.2, cL: 0, cR: 0, cg: 0, brow: 0.7, lid: [0.22, 0.35], jaw: 0, glow: 0.55, look: [0, 0], tl: [0.95, 0.13, 0.6] };
      const first = [
      { t: 0.9, p: [-1.75, 0.46, 0], lean: 0.36, fL: [-1.51, 0, -0.17], fR: [-1.97, 0, 0.2], hL: [0.36, 0, -0.1], hR: [0.22, -0.06, 0.17], sp: [0.3, 0.2, 0], yaw: -0.45 },
      { t: 1.05, fL: [-0.6, 0.17, -0.16], e: 'out' }, { t: 1.18, fL: [0.42, 0, -0.15], e: 'in' },
      { t: 1.02, fR: [-1.97, 0, 0.2] }, { t: 1.15, fR: [-1.0, 0.2, 0.19], e: 'out' }, { t: 1.27, fR: [-0.14, 0, 0.19], e: 'in' },
      { t: 1.12, hL: [0.2, -0.05, -0.16], sp: [0.35, 0.25, 0] },
      { t: 1.25, p: [0.12, 0.5, 0], lean: 0.45, yaw: -0.3, sp: [0.32, -0.45, 0], hL: Sp('Vp', 0.37, 0.2, 0.08), hR: [0.2, -0.08, 0.2], tl: [0.6, 0.1, 0.4], ee: { hL: 'in3' } },
      { t: 1.42, hL: [0.28, -0.05, -0.14], hR: [-0.05, -0.2, 0.33], sp: [0.3, -0.65, 0], p: [0.1, 0.5, 0], yaw: -0.4 },
      { t: 1.52, hR: [0.22, 0.0, 0.3], e: 'in' },                                       // the fist comes round in front of the shoulder, not through it
      { t: 1.6, p: [0.2, 0.52, 0.02], lean: 0.42, yaw: 0.05, sp: [0.3, 0.75, 0], hR: Sp('Vp', 0.36, 0.46, -0.1), eR: [-0.3, -0.2, 0.9], hL: [0.2, -0.1, -0.2], ee: { hR: 'lin', sp: 'in' } },
      { t: 1.86, hR: [0.22, -0.06, 0.17], eR: [-0.6, -0.6, 0.55], hL: [0.36, 0, -0.1], sp: [0.25, 0.2, 0], yaw: -0.3, p: [0.14, 0.52, 0.02], lean: 0.3, hd: [-0.6, 0.35, 0] },
      /* ---- under the backhand, knuckles on the stone */
      { t: 2.14, p: [0.1, 0.33, 0.05], lean: 0.8, sp: [0.5, 0, 0], hd: [-0.75, 0.3, 0], yaw: -0.2, hL: Wd(0.52, 0.06, -0.26), hR: Wd(0.44, 0.06, 0.34), gL: 0.6, gR: 0.6, tl: [0.15, 0.04, 0.2], ee: { p: 'out', lean: 'out', tl: 'out' } },
      { t: 2.42, p: [0.1, 0.32, 0.05], lean: 0.8, sp: [0.5, 0, 0], hL: Wd(0.52, 0.06, -0.26), hR: Wd(0.44, 0.06, 0.34), yaw: -0.2, fL: [0.42, 0, -0.15], fR: [-0.14, 0, 0.19], fwL: 1, fwR: 1, tl: [0.15, 0.04, 0.2] },
      /* ---- up and round: a spinning kick, heel into the face of the helm */
      { t: 2.56, p: [0.2, 0.68, 0.1], lean: 0.15, sp: [0, 0, 0], yaw: -0.25, hL: [0.2, 0.3, -0.3], hR: [0.2, 0.35, 0.3], gL: 0.85, gR: 0.85, fL: [0.42, 0, -0.15], fR: [-0.14, 0, 0.19], fpL: -0.7, fpR: -0.7, tl: [0.5, 0.1, 0.3], e: 'in' },
      { t: 2.6, fwL: 0, fwR: 0 },
      { t: 2.8, p: [0.4, 1.56, 0.12], yaw: -0.95, lean: -0.05, roll: 0.2, fL: Sp('p', 0.1, -0.33, -0.2), fR: Sp('p', 0.12, -0.3, 0.12), kL: [0.6, 0.2, -0.9], hL: [-0.1, 0.1, -0.5], hR: [0.3, 0.1, 0.4], hd: [-0.1, 0.6, 0], e: 'out' },
      { t: 3.0, p: [0.5, 1.92, 0.14], yaw: -1.6, lean: -0.15, roll: 0.6, sp: [0, 0, -0.3], fL: Sp('Vh', 0.22, 0.14, -0.08), fpL: 0, kL: [0.2, 0.3, -1], fR: Sp('p', 0.05, -0.38, 0.16), hR: [0.1, 0, 0.55], hL: [0.2, -0.1, -0.25], hd: [0, 0.9, 0], tl: [0.9, 0.1, 0.3], ee: { fL: 'in3' } },
      { t: 3.1, fL: Sp('p', -0.2, -0.3, -0.2) },
      { t: 3.2, p: [0.3, 1.52, 0.2], yaw: -4.0, lean: 0, roll: 0.1, sp: [0.1, 0, 0], fL: Sp('p', 0.1, -0.4, -0.18), fR: Sp('p', 0.1, -0.42, 0.14), kL: [1, 0.1, -0.25], hL: [0.25, 0, -0.4], hR: [0.25, 0, 0.4], hd: [-0.2, 0, 0] },
      { t: 3.38, fwL: 0, fwR: 0, fpL: -0.5, fpR: -0.5 },
      { t: 3.46, p: [-0.3, 0.44, 0.2], yaw: Y2 - 0.3, lean: 0.45, roll: 0, sp: [0.4, 0.1, 0], fL: [-0.08, 0, 0.04], fR: [-0.56, 0, 0.4], fwL: 1, fwR: 1, fpL: 0, fpR: 0, hL: [0.3, -0.1, -0.22], hR: Wd(-0.02, 0.06, 0.55), gR: 0.6, hd: [-0.45, 0.3, 0], tl: [0.4, 0.1, 0.4], ee: { p: 'in' } },
      { t: 3.62, hd: [-0.85, 0.2, 0], brow: -0.2, lid: [0.02, 0.1], p: [-0.3, 0.42, 0.2] },
      ];
      const last = [
      { t: 3.74, p: [-0.32, 0.38, 0.2], lean: 0.3, sp: [0.3, 0, 0], yaw: Y2 - 0.2, hR: Wd(-0.02, 0.06, 0.55), fL: [-0.08, 0, 0.04], fR: [-0.56, 0, 0.4], fwL: 1, fwR: 1 },
      { t: 3.86, p: [-0.62, 0.78, 0.15], lean: -0.6, sp: [-0.3, 0, 0], hL: [0.1, 0.5, -0.3], hR: [0.1, 0.5, 0.3], gR: 0.85, fL: [-0.08, 0, 0.04], fR: [-0.56, 0, 0.4], fpL: -0.8, fpR: -0.8, yaw: Y2, e: 'in' },
      { t: 3.9, fwL: 0, fwR: 0 },
      { t: 4.0, p: [-1.08, 1.32, 0.1], lean: -2.5, sp: [0.5, 0, 0], fL: Sp('p', 0.22, -0.3, -0.12), fR: Sp('p', 0.22, -0.3, 0.12), hL: [0.32, -0.3, -0.26], hR: [0.32, -0.3, 0.26], hd: [0.3, 0, 0], brow: 0.6, lid: [0.2, 0.3], e: 'lin' },
      { t: 4.14, p: [-1.62, 1.28, 0.05], lean: -4.5, e: 'lin' },
      { t: 4.3, p: [-2.08, 0.86, 0], lean: -5.95, sp: [0.2, 0, 0], fL: Sp('p', 0.12, -0.5, -0.13), fR: Sp('p', 0, -0.52, 0.13), fpL: -0.3, fpR: -0.3, hL: [0.2, 0, -0.45], hR: [0.2, 0, 0.45], hd: [-0.3, 0, 0], e: 'lin' },
      { t: 4.36, fwL: 0, fwR: 0 },
      { t: 4.42, p: [-2.3, 0.45, 0], lean: 0.4 - TAU, sp: [0.35, 0, 0], yaw: Y2 - 0.25, fL: [-2.08, 0, -0.18], fR: [-2.54, 0, 0.2], fwL: 1, fwR: 1, fpL: 0, fpR: 0, hL: Wd(-2.0, 0.06, -0.4), hR: [0.2, -0.2, 0.35], gL: 0.6, hd: [-0.5, 0.25, 0], tl: [0.7, 0.12, 0.5], e: 'lin' },
      { t: 4.62, p: [-2.5, 0.42, 0], fL: [-2.3, 0, -0.18], fR: [-2.76, 0, 0.2], hL: Wd(-2.2, 0.06, -0.4), lean: 0.42 - TAU, brow: 1, lid: [0.3, 0.5], e: 'out' },
      /* ---- one bound in, then the leap */
      { t: 4.78, p: [-2.46, 0.38, 0], lean: 0.55 - TAU, sp: [0.4, 0, 0], yaw: Y2, hL: Wd(-2.2, 0.06, -0.4), hR: [0.2, -0.2, 0.35], fL: [-2.3, 0, -0.18], fR: [-2.76, 0, 0.2], fwL: 1, fwR: 1 },
      { t: 4.84, fwL: 0, fwR: 0, fpL: -0.7, fpR: -0.7 },
      { t: 4.96, p: [-1.72, 0.82, 0], lean: 0.6 - TAU, sp: [0.1, 0, 0], hL: [0.5, 0.12, -0.2], hR: [0.5, 0.12, 0.2], gL: 0.5, gR: 0.5, fL: Sp('p', -0.3, -0.36, -0.1), fR: Sp('p', -0.36, -0.3, 0.1), hd: [-0.6, 0, 0], tl: [0.3, 0.05, 0.2], e: 'out' },
      { t: 5.08, fwL: 0, fwR: 0, fpL: 0, fpR: 0 },
      { t: 5.13, p: [-0.98, 0.5, 0], lean: 0.6 - TAU, sp: [0.45, 0, 0], hL: Wd(-0.5, 0.06, -0.2), hR: Wd(-0.5, 0.06, 0.22), fL: [-0.8, 0, -0.12], fR: [-0.9, 0, 0.14], fwL: 1, fwR: 1, e: 'in' },
      { t: 5.23, p: [-0.72, 0.72, 0], lean: 0.3 - TAU, sp: [0.1, 0, 0], hL: [0.3, 0.2, -0.3], hR: [0.3, 0.2, 0.3], gL: 0.85, gR: 0.85, fL: [-0.8, 0, -0.12], fR: [-0.9, 0, 0.14], fpL: -0.8, fpR: -0.8 },
      { t: 5.27, fwL: 0, fwR: 0 },
      { t: 5.52, p: [-0.2, 1.95, 0.25], lean: 0.2 - TAU, sp: [-0.3, -0.55, 0], hR: [-0.15, 0.15, 0.42], eR: [-0.9, 0.1, 0.5], hL: [0.45, 0.1, -0.15], fL: Sp('p', -0.25, -0.4, -0.12), fR: Sp('p', -0.4, -0.3, 0.12), hd: [-0.2, 0.3, 0], jaw: 0.85, brow: 1, tl: [0.5, 0.08, 0.3], e: 'out' },
      { t: 5.7, p: [0.12, 2.12, 0.3], lean: 0.3 - TAU, sp: [-0.1, 0.2, 0], hR: [0.25, 0.12, 0.32], yaw: Y2, e: 'lin' },
      /* ---- the blow: caught under the ribs on the way in, lifted off the fist */
      { t: TB, p: [0.2, 2.1, 0.3], lean: -0.5 - TAU, sp: [-0.45, 0, 0], hd: [-0.75, 0, 0], hL: Sp('p', 0.12, 0.8, -0.46), hR: Sp('p', 0.12, 0.8, 0.46), eL: [-0.5, -0.7, -0.5], eR: [-0.6, -0.6, 0.55], gL: 0.3, gR: 0.3, sL: 0.8, sR: 0.8,
        fL: Sp('p', 0.28, -0.5, -0.2), fR: Sp('p', 0.1, -0.56, 0.2), lid: [1, 0], jaw: 0.95, brow: -0.4, tl: [0.4, 0.1, 0.2], e: 'in' },
      { t: TB + HS, p: [0.2, 2.16, 0.3], e: 'lin' },
      ];
      return { stance, first, last, mid: stateAt([Object.assign({ t: 0 }, stance), ...first, ...last], 3.62) }; })(); heroKeys.OLD = OLD;      /* (the long film: beat 31 uses the old exchanges again) */      // mid: how he stood where the two exchanges are now parted

    /* ================= on the pillar: written with the pillar's axis at the origin, facing +X ================= */
    const T0 = PTOP, perch = [
      { t: 0, p: [-0.2, T0 + 0.31, 0], yaw: 0, lean: 0.7, roll: 0, sp: [0.55, 0, 0], hd: [-1.0, 0.25, 0],
        fL: [0.02, T0, -0.17], fR: [0.0, T0, 0.19], fyL: 0.35, fyR: -0.35, fwL: 1, fwR: 1, fpL: 0, fpR: 0, kL: [0.8, 0.5, -0.9], kR: [0.8, 0.5, 0.9],
        hL: Wd(0.2, T0 + 0.2, -0.16), hR: Wd(0.24, T0 + 0.05, 0.1), eL: [-0.3, -0.6, -0.8], eR: [-0.4, -0.5, 0.75], wL: [0, 0, 0], wR: [0, 0, 0],
        gL: 0.3, gR: 0.6, sL: 0.3, sR: 0.2, cL: 0, cR: 0, cg: 0, brow: 0.3, lid: [0.2, 0.2], jaw: 0, glow: 0.45, look: [0, 0], tl: [-1.9, 0.13, 0.5] },
      /* ---- nothing to do but look at the evening */
      { t: 1.0, hd: [-1.0, 0.25, 0] }, { t: 2.4, hd: [-1.05, 0.6, 0.05] }, { t: 3.6, hd: [-1.05, 0.6, 0.05] }, { t: 4.8, hd: [-0.9, 0.0, 0] }, { t: 5.5, hd: [-0.9, 0.0, 0] }, { t: 6.3, hd: [-0.95, -0.4, 0.05] },
      { t: 2.9, lid: [0.2, 0.2] }, { t: 2.97, lid: [1, 0.2] }, { t: 3.05, lid: [1, 0.2] }, { t: 3.14, lid: [0.2, 0.2] }, { t: 5.8, lid: [0.2, 0.2] }, { t: 5.87, lid: [1, 0.2] }, { t: 5.94, lid: [1, 0.2] }, { t: 6.03, lid: [0.2, 0.2] },
      { t: S_NOTICE - 0.1, hd: [-0.95, -0.4, 0.05], p: [-0.2, T0 + 0.31, 0], lean: 0.7, sp: [0.55, 0, 0], brow: 0.3, tl: [-1.9, 0.13, 0.5], hR: Wd(0.24, T0 + 0.05, 0.1), gR: 0.6, glow: 0.45 },
      /* ---- something is coming down */
      { t: S_NOTICE + 0.22, hd: [-1.5, 0.05, 0], p: [-0.2, T0 + 0.35, 0], lean: 0.55, sp: [0.3, 0, 0], brow: 0.9, lid: [0.1, 0.4], tl: [-0.6, 0.13, 0.12], e: 'out' },
      { t: S_NOTICE + 0.5, lid: [0.1, 0.4], brow: 0.9, glow: 0.5, jaw: 0 }, { t: S_FALL - 0.2, lid: [0.28, 0.62], brow: 1, glow: 1.0, jaw: 0.14, hd: [-1.5, 0.05, 0] },
      { t: S_HIT, hd: [-1.0, 0.0, 0], e: 'in' },
      /* ---- the shock of it reaches him */
      { t: S_HIT + 0.1, p: [-0.2, T0 + 0.35, 0], lean: 0.55, sp: [0.3, 0, 0], hL: Wd(0.2, T0 + 0.2, -0.16), eL: [-0.3, -0.6, -0.8], lid: [0.28, 0.62], tl: [-0.6, 0.13, 0.12] },
      { t: S_HIT + 0.28, p: [-0.26, T0 + 0.3, 0], lean: 0.85, sp: [0.6, 0, 0], hd: [-0.6, 0.3, 0], hL: [0.3, 0.2, -0.02], eL: [-0.2, -0.3, -0.95], lid: [0.92, 0.5], tl: [0.3, 0.02, 1.3], gL: 0.2, sL: 0.9, e: 'out' },
      { t: S_HIT + 0.8, p: [-0.26, T0 + 0.3, 0], lean: 0.85, hL: [0.3, 0.2, -0.02], lid: [0.92, 0.5] },
      { t: S_HIT + 1.5, p: [-0.2, T0 + 0.33, 0], lean: 0.75, sp: [0.5, 0, 0], hd: [-1.05, 0.0, 0], hL: Wd(0.26, T0 + 0.05, -0.14), eL: [-0.4, -0.5, -0.75], lid: [0.2, 0.55], brow: 1, glow: 1.0, jaw: 0.1, tl: [-0.3, 0.1, 0.9], gL: 0.6, sL: 0.2 },
      /* ---- and he gets up to meet it */
      { t: S_UP - 0.3, p: [-0.2, T0 + 0.33, 0], lean: 0.75, sp: [0.5, 0, 0], hd: [-1.05, 0.0, 0], hL: Wd(0.26, T0 + 0.05, -0.14), hR: Wd(0.24, T0 + 0.05, 0.1), eL: [-0.4, -0.5, -0.75], eR: [-0.4, -0.5, 0.75], tl: [-0.3, 0.1, 0.9], gL: 0.6, gR: 0.6, jaw: 0.1, lid: [0.2, 0.55], glow: 1.0 },
      { t: S_UP + 0.5, p: [-0.12, T0 + 0.46, 0], lean: 0.6, sp: [0.35, 0, 0], hd: [-0.85, 0.0, 0], hL: [0.22, -0.45, -0.3], hR: [0.22, -0.45, 0.3], gL: 0.92, gR: 0.92, tl: [0.9, 0.12, 0.8], jaw: 0.4, lid: [0.3, 0.6], glow: 1.3 },
      { t: S_LEAP - 0.42, p: [-0.12, T0 + 0.46, 0], lean: 0.6, sp: [0.35, 0, 0], hL: [0.22, -0.45, -0.3], hR: [0.22, -0.45, 0.3], fL: [0.02, T0, -0.17], fR: [0.0, T0, 0.19], fwL: 1, fwR: 1, fpL: 0, fpR: 0 },
      { t: S_LEAP - 0.12, p: [-0.2, T0 + 0.32, 0], lean: 0.85, sp: [0.5, 0, 0], hd: [-0.9, 0, 0], hL: [-0.3, -0.3, -0.45], hR: [-0.3, -0.3, 0.45], gL: 0.5, gR: 0.5, sL: 0.8, sR: 0.8, tl: [0.5, 0.1, 0.5], kL: [0.8, 0.5, -0.9], kR: [0.8, 0.5, 0.9] },
      /* ---- off */
      { t: S_LEAP - 0.03, fwL: 1, fwR: 1, fpL: 0, fpR: 0, fL: [0.02, T0, -0.17], fR: [0.0, T0, 0.19] },
      { t: S_LEAP, p: [0.25, T0 + 0.7, 0], lean: 0.8, sp: [0.0, 0, 0], hd: [-0.7, 0, 0], hL: [0.5, 0.3, -0.35], hR: [0.5, 0.3, 0.35], fL: [0.2, T0 + 0.02, -0.13], fR: [0.18, T0 + 0.02, 0.15], fwL: 0, fwR: 0, fpL: -0.9, fpR: -0.9, kL: [1, 0.1, -0.25], kR: [1, 0.1, 0.25], jaw: 0.6, e: 'in' },
      ...arc(S_LEAP, S_LAND - S_LEAP, [0.25, T0 + 0.7, 0], [4.75, 0.36, 0], 0.85, 10),
      { t: S_LEAP + 0.14, lean: 0.75, sp: [-0.2, 0, 0], hd: [-0.8, 0, 0], hL: [0.4, 0.4, -0.45], hR: [0.4, 0.4, 0.45], gL: 0.25, gR: 0.25, sL: 1, sR: 1, fL: Sp('p', 0.0, -0.56, -0.12), fR: Sp('p', -0.04, -0.55, 0.13), fpL: -0.6, fpR: -0.6, tl: [0.1, 0.03, 0.3], e: 'out' },
      { t: S_LEAP + 0.41, lean: 1.0, sp: [-0.3, 0, 0], hd: [-1.1, 0, 0], hL: [0.2, 0.15, -0.66], hR: [0.2, 0.15, 0.66], eL: [-0.6, 0.2, -0.6], eR: [-0.6, 0.2, 0.6], fL: Sp('p', -0.05, -0.55, -0.13), fR: Sp('p', 0.28, -0.28, 0.15), tl: [0.2, 0.04, 0.3], jaw: 0.8 },
      { t: S_LEAP + 0.85, lean: 1.05, sp: [0.2, 0, 0], hd: [-0.9, 0, 0], hL: [0.6, -0.05, -0.22], hR: [0.6, -0.05, 0.22], eL: [-0.5, -0.7, -0.5], eR: [-0.6, -0.6, 0.55], fL: Sp('p', 0.15, -0.35, -0.14), fR: Sp('p', 0.12, -0.36, 0.14), fpL: 0, fpR: 0, jaw: 0.3 },
      { t: S_LAND - 0.1, fL: Sp('p', 0.2, -0.3, -0.14), fR: Sp('p', 0.17, -0.32, 0.14), fwL: 0, fwR: 0 },
      /* ---- down on all fours, and away across the ring */
      { t: S_LAND, lean: 0.7, sp: [0.6, 0, 0], hd: [-0.8, 0, 0], hL: Wd(5.2, 0.06, -0.2), hR: Wd(5.2, 0.06, 0.22), fyL: 0, fyR: 0, gL: 0.6, gR: 0.6, sL: 0.3, sR: 0.3, tl: [0.6, 0.1, 0.4], jaw: 0.1, e: 'in' },
      { t: S_LAND + 0.05, fL: [4.9, 0, -0.14], fR: [4.84, 0, 0.15], fwL: 1, fwR: 1, e: 'in' },
      { t: S_LAND + 0.07, p: [4.78, 0.31, 0], e: 'out' },
    ];
    // three bounds: hands, then feet, then both off the ground and stretched right out
    const B0 = S_LAND + 0.14, BT = 0.4, BD = (10.55 - 4.75) / 3;
    for (let i = 0; i < 3; i++) { const x = 4.75 + i * BD, t = B0 + i * BT;
      perch.push({ t, p: [x + 0.05, 0.42, 0], lean: 0.7, sp: [0.55, 0, 0], hd: [-0.8, 0, 0], hL: Wd(x + 0.47, 0.06, -0.2), hR: Wd(x + 0.47, 0.06, 0.22), fL: [x + 0.17, 0, -0.14], fR: [x + 0.11, 0, 0.15], fwL: 1, fwR: 1, fpL: 0, fpR: 0, tl: [0.5, 0.08, 0.3], e: 'in' },
        { t: t + 0.07, fwL: 0, fwR: 0, fpL: -0.8, fpR: -0.8 },
        { t: t + 0.2, p: [x + 0.55 * BD, 0.8, 0], lean: 0.88, sp: [-0.1, 0, 0], hd: [-0.95, 0, 0], hL: [0.62, 0.22, -0.2], hR: [0.62, 0.22, 0.2], fL: Sp('p', -0.08, -0.53, -0.1), fR: Sp('p', -0.14, -0.5, 0.1), tl: [0.25, 0.04, 0.2], e: 'out' },
        { t: t + 0.33, fpL: 0, fpR: 0 }); }
    const xe = 10.55, te = B0 + 3 * BT;
    perch.push({ t: te, p: [xe + 0.05, 0.44, 0], lean: 0.64, sp: [0.5, 0, 0], hd: [-0.75, 0, 0], hL: Wd(xe + 0.47, 0.06, -0.2), hR: Wd(xe + 0.47, 0.06, 0.22), fL: [xe + 0.17, 0, -0.14], fR: [xe + 0.11, 0, 0.15], fwL: 1, fwR: 1, fpL: 0, fpR: 0, yaw: 0, tl: [0.5, 0.08, 0.3], e: 'in' });
    add(placed(perch, PILX, PILZ, PYAW));
    /* ---- he pulls up short of the giant, and squares up: low, bouncing, tail up */
    add([Object.assign({ t: S_STAND, ee: { p: 'out', fL: 'out', fR: 'out' } }, OLD.stance)]);
    for (let t = S_STAND + 0.23, i = 0; t < S_FIGHT - 0.2; t += 0.23, i++) K.push({ t, p: [-1.75, i % 2 ? 0.54 : 0.5, 0] });
    /* ================= the fight ================= */
    add(seg(OLD.first, M1));
    add([{ t: 1.86 + O1 + H1, hR: [0.22, -0.06, 0.17], eR: [-0.6, -0.6, 0.55], hL: [0.36, 0, -0.1], sp: [0.25, 0.2, 0], yaw: -0.3, p: [0.14, 0.52, 0.02], lean: 0.3, hd: [-0.6, 0.35, 0] }]);   // the pause: he looks up at what he has just hit
    /* ================= the middle of the fight: up, over, and onto the giant's shoulders ================= */
    const R = S_E2, RA = R + 1.5, RB = R + 5.62;                                        // he is on the giant from RA to RB
    // where he sits, in the frame of the giant's chest: at = place, rot = [turn, lean, roll] against that frame
    const loc = new Track(); loc.keys([
      { t: RA, at: [-0.34, 0.84, 0], rot: [0, 0.5, 0] }, { t: RA + 0.1, at: [-0.34, 0.74, 0], rot: [0, 0.7, 0], e: 'out' }, { t: RA + 0.4, at: [-0.34, 0.82, 0], rot: [0, 0.55, 0] },
      { t: R + 2.15, at: [-0.34, 0.8, 0.1], rot: [0, 0.6, 0.25] }, { t: R + 2.3, at: [-0.34, 0.8, 0.1], rot: [0, 0.6, 0.25] }, { t: R + 2.55, at: [-0.34, 0.8, -0.1], rot: [0, 0.6, -0.25] }, { t: R + 2.62, at: [-0.34, 0.82, 0], rot: [0, 0.45, 0] },
      { t: R + 2.7, at: [-0.34, 0.78, 0], rot: [0, 0.75, 0], e: 'in' }, { t: R + 2.92, at: [-0.34, 0.83, 0], rot: [0, 0.45, 0] }, { t: R + 3.0, at: [-0.34, 0.78, 0], rot: [0, 0.75, 0], e: 'in' },
      { t: R + 3.22, at: [-0.34, 0.84, 0], rot: [0, 0.4, 0] }, { t: R + 3.3, at: [-0.34, 0.77, 0], rot: [0, 0.8, 0], e: 'in' }, { t: R + 3.55, at: [-0.36, 0.82, 0], rot: [0, 0.45, 0] },
      { t: R + 3.95, at: [-0.4, 0.8, -0.13], rot: [0, 0.2, -0.3] }, { t: R + 4.3, at: [-0.4, 0.82, 0], rot: [0, 0.15, 0] }, { t: R + 4.6, at: [-0.4, 0.8, 0.13], rot: [0, 0.2, 0.3] },
      { t: R + 5.2, at: [-0.44, 0.82, 0], rot: [0, 0.1, 0] }, { t: R + 5.45, at: [-0.5, 0.78, 0], rot: [0, 0.3, 0] }, { t: RB, at: [-0.52, 0.8, 0], rot: [0, 0.2, 0], e: 'lin' },
    ]);
    // ...turned into where that puts his own root in the world, thirty times a second
    const ride = (() => { const out = [], q = new Q4(), ql = new Q4(), eu = new T.Euler(), a = new V3(), r = new V3(), n = Math.ceil((RB - RA) * 30); let yp = -3 * PI;
      for (let i = 0; i <= n; i++) { const t = RA + (RB - RA) * i / n; V._trunk(t, 0, V.root, V.b.pelvis, V.b.spine, V.b.chest); V.root.updateMatrixWorld(true); V.b.chest.getWorldQuaternion(q); loc.vec('at', t, a); loc.vec('rot', t, r);
        a.applyMatrix4(V.b.chest.matrixWorld); q.multiply(ql.setFromEuler(eu.set(r.z, r.x, -r.y, 'YZX'))); eu.setFromQuaternion(q, 'YZX');
        let y = eu.y; while (y - yp > PI) y -= TAU; while (y - yp < -PI) y += TAU; yp = y;
        out.push({ t, p: [a.x, a.y, a.z], yaw: y, lean: -eu.z, roll: eu.x, e: 'lin' }); }
      return out; })();
    const on = ride[0], off = ride[ride.length - 1], HORN = { hL: Sp('Vh', -0.04, 0.37, -0.27), hR: Sp('Vh', -0.04, 0.37, 0.27) }, SHO = { fL: Sp('Vc', -0.02, 0.44, -0.3), fR: Sp('Vc', -0.02, 0.44, 0.3) };
    add([
      Object.assign({ t: R }, OLD.mid),
      /* ---- he sees it coming */
      { t: R + 0.45, p: [-0.3, 0.35, 0.2], lean: 0.5, roll: 0, sp: [0.45, 0, 0], hd: [-1.0, 0.15, 0], hR: Wd(-0.02, 0.06, 0.55), hL: [0.3, -0.1, -0.22], fL: [-0.08, 0, 0.04], fR: [-0.56, 0, 0.4], fwL: 1, fwR: 1, fpL: 0, fpR: 0, tl: [0.5, 0.1, 0.6], brow: -0.2, lid: [0.02, 0.1], yaw: Y2 - 0.3, kL: [1, 0.1, -0.25], kR: [1, 0.1, 0.45], jaw: 0 },
      { t: R + 0.52, fwL: 1, fwR: 1, fpL: 0, fpR: 0, fL: [-0.08, 0, 0.04], fR: [-0.56, 0, 0.4] }, { t: R + 0.58, fwL: 0, fwR: 0, fpL: -0.9, fpR: -0.9 },
      /* ---- straight up out of the hands, turning as he goes */
      { t: R + 0.56, p: [-0.3, 0.5, 0.2], lean: 0.2, sp: [0.1, 0, 0], yaw: Y2 - 0.3, e: 'in' },
      ...arc(R + 0.56, RA - R - 0.56, [-0.3, 0.5, 0.2], on.p, 2.6, 12),
      { t: R + 0.8, lean: 0.25, sp: [0.4, 0, 0], hd: [0.3, 0, 0], hL: [0.25, 0.05, -0.6], hR: [0.25, 0.05, 0.6], eL: [-0.5, -0.4, -0.7], eR: [-0.5, -0.4, 0.7], gL: 0.3, gR: 0.3, sL: 1, sR: 1, fL: Sp('p', 0.24, -0.28, -0.13), fR: Sp('p', 0.24, -0.28, 0.13), kL: [1, 0.3, -0.4], kR: [1, 0.3, 0.4], tl: [0.2, 0.05, 0.3], jaw: 0.3, brow: 0.8, lid: [0.2, 0.4], e: 'out' },
      { t: R + 1.15, lean: 0.35, sp: [0.4, 0, 0], hd: [0.5, 0, 0], hL: [0.35, -0.2, -0.45], hR: [0.35, -0.2, 0.45], fL: Sp('p', 0.15, -0.42, -0.2), fR: Sp('p', 0.15, -0.42, 0.2), kL: [0.8, 0.4, -0.8], kR: [0.8, 0.4, 0.8], tl: [0.6, 0.08, 0.3] },
      /* ---- down on the giant's shoulders, a horn in each hand */
      Object.assign({ t: RA, sp: [0.5, 0, 0], hd: [0.3, 0, 0], gL: 0.95, gR: 0.95, sL: 0.2, sR: 0.2, kL: [0.6, 0.5, -1], kR: [0.6, 0.5, 1], fwL: 0, fwR: 0, fpL: -0.3, fpR: -0.3, tl: [0.9, 0.1, 0.5], jaw: 0.1, e: 'in' }, HORN, SHO),
      ...ride,
      // out of sight on whichever side the helm is not looking
      { t: R + 1.9, hd: [0.3, 0, 0] }, { t: R + 2.15, hd: [0.45, -0.4, 0.2] }, { t: R + 2.3, hd: [0.45, -0.4, 0.2] }, { t: R + 2.55, hd: [0.45, 0.4, -0.2], brow: 0.5, jaw: 0.2 }, { t: R + 2.62, hd: [0.4, 0, 0], brow: 1, jaw: 0.5 },
      /* ---- three with the fist, on the crown of it */
      Object.assign({ t: R + 2.5, sp: [0.5, 0, 0] }, HORN),
      { t: R + 2.62, hR: [0.15, 0.5, 0.25], eR: [-0.6, 0.3, 0.7], sp: [0.3, -0.15, 0] }, { t: R + 2.7, hR: Sp('Vh', 0.06, 0.36, 0.05), sp: [0.6, 0.1, 0], e: 'in' },
      { t: R + 2.92, hR: [0.15, 0.5, 0.25], sp: [0.3, -0.15, 0] }, { t: R + 3.0, hR: Sp('Vh', 0.06, 0.36, 0.05), sp: [0.6, 0.1, 0], e: 'in' },
      { t: R + 3.22, hR: [0.15, 0.52, 0.25], sp: [0.25, -0.2, 0], jaw: 0.8 }, { t: R + 3.3, hR: Sp('Vh', 0.06, 0.36, 0.05), sp: [0.65, 0.1, 0], e: 'in' },
      Object.assign({ t: R + 3.55, sp: [0.3, 0, 0], eR: [-0.6, -0.6, 0.55], hd: [0.1, 0, 0], jaw: 0.4 }, HORN),
      /* ---- hauling the head back by its horns while the hands come hunting */
      { t: R + 3.95, sp: [0.1, 0, 0.2], hd: [-0.1, 0.3, 0], jaw: 0.85, tl: [0.7, 0.1, 1.0] }, { t: R + 4.3, sp: [0.0, 0, 0], hd: [-0.2, 0, 0] }, { t: R + 4.6, sp: [0.1, 0, -0.2], hd: [-0.1, -0.3, 0], jaw: 0.6 },
      Object.assign({ t: R + 5.2, sp: [-0.05, 0, 0], hd: [-0.2, 0, 0], jaw: 0.9 }, HORN, SHO),
      /* ---- and off, as the giant throws himself forward */
      { t: R + 5.45, fL: Sp('Vc', -0.2, 0.36, -0.2), fR: Sp('Vc', -0.2, 0.36, 0.2), sp: [0.4, 0, 0], hd: [0.2, 0, 0], jaw: 0.3, gL: 0.95, gR: 0.95 },
      Object.assign({ t: RB - 0.08 }, HORN), { t: RB, fL: Sp('Vc', -0.22, 0.34, -0.2), fR: Sp('Vc', -0.22, 0.34, 0.2), sp: [0.5, 0, 0], fpL: 0, fpR: 0 },
      ...arc(RB, R + 6.35 - RB, off.p, [0.1, 0.5, 0.2], 0.4, 8),
      { t: R + 5.95, yaw: Y2 - 0.1, lean: -0.5, roll: 0, sp: [-0.3, 0, 0], hd: [0.3, 0, 0], hL: [0.3, 0.45, -0.45], hR: [0.3, 0.45, 0.45], eL: [-0.5, -0.4, -0.7], eR: [-0.5, -0.4, 0.7], gL: 0.3, gR: 0.3, sL: 1, sR: 1,
        fL: Sp('p', 0.42, -0.36, -0.13), fR: Sp('p', 0.36, -0.42, 0.13), kL: [1, 0.1, -0.25], kR: [1, 0.1, 0.45], tl: [0.2, 0.03, 0.3], jaw: 0.5, e: 'out' },
      { t: R + 6.25, lean: 0.1, sp: [0.2, 0, 0], hd: [-0.4, 0, 0], hL: [0.3, -0.1, -0.3], hR: [0.3, -0.1, 0.35], fL: Sp('p', 0.2, -0.5, -0.12), fR: Sp('p', -0.1, -0.52, 0.14), fwL: 0, fwR: 0 },
      { t: R + 6.35, yaw: Y2 - 0.25, lean: 0.3, sp: [0.3, 0, 0], fL: [0.3, 0, 0.04], fR: [-0.12, 0, 0.4], fwL: 1, fwR: 1, fpL: 0, fpR: 0, e: 'in' },
      /* ---- sliding back on his heels, one hand down */
      { t: R + 6.72, p: [-0.3, 0.4, 0.2], lean: 0.42, sp: [0.38, 0.06, 0], hd: [-0.85, 0.2, 0], hR: Wd(-0.02, 0.06, 0.55), hL: [0.3, -0.1, -0.22], eL: [-0.5, -0.7, -0.5], eR: [-0.6, -0.6, 0.55], gL: 0.85, gR: 0.6, sL: 0.2, sR: 0.2,
        fL: [-0.08, 0, 0.04], fR: [-0.56, 0, 0.4], tl: [0.9, 0.12, 0.9], jaw: 0.25, brow: 0.7, lid: [0.2, 0.4], ee: { p: 'out', fL: 'out', fR: 'out' } },
      { t: R + 7.5, jaw: 0.25, brow: 0.7, lid: [0.2, 0.4], tl: [0.9, 0.12, 0.9], p: [-0.3, 0.41, 0.2] },
      { t: R + 7.85, jaw: 0, brow: -0.2, lid: [0.02, 0.1], tl: [0.4, 0.1, 0.4] },
      Object.assign({ t: R + E2L }, OLD.mid),
    ]);
    add(seg(OLD.last, M3));
    /* ---- up. Out cold, face to the sky, everything trailing */
    add([
      { t: SA + 0.31, lean: -0.95 - TAU, sp: [-0.4, 0, 0], hL: Sp('r', -0.4, -0.4, -0.36), hR: Sp('r', -0.42, -0.42, 0.36), fL: Sp('r', 0.15, -0.6, -0.2), fR: Sp('r', 0.08, -0.62, 0.2), hd: [-0.6, 0, 0], jaw: 0.5, e: 'out' },
      { t: SA + 2.2, lean: -1.6 - TAU, sp: [-0.3, 0, 0.1], hL: Sp('r', -0.45, -0.35, -0.5), hR: Sp('r', -0.4, -0.4, 0.5), fL: Sp('r', 0.34, -0.5, -0.25), fR: Sp('r', 0.22, -0.52, 0.28), hd: [-0.5, 0.2, 0], yaw: Y2 + 0.7 },
      { t: SA + 4.6, p: [-2.4, 96, 0.4], lean: -1.75 - TAU, sp: [-0.3, 0, 0], hL: Sp('p', -0.05, 0.42, -0.62), hR: Sp('p', -0.1, 0.38, 0.62), fL: Sp('p', 0.32, -0.46, -0.3), fR: Sp('p', 0.26, -0.5, 0.3), hd: [-0.3, 0, 0], yaw: Y2 + 1.3, tl: [0.2, 0.06, 0.3], ee: { p: 'out3' } },
      { t: SA + 4.9, lid: [1, 0], brow: -0.4, glow: 0.55, jaw: 0.5 }, { t: SA + 5.0, lid: [0.12, 0.55], brow: 1, glow: 1.4, jaw: 0.1, e: 'out' },
      { t: SC - 0.001, p: [-2.4, 95.7, 0.4] },
    ]);
    /* ================= the cut: down in the broken stone, on his hands and knees ================= */
    const KNEEL = { p: [CX, 0.36, CZ], lean: 0.5, roll: 0, sp: [0.5, 0, 0], fL: [CX + 0.3, 0, CZ - 0.2], fwL: 1, fpL: 0, kL: [1, 0.3, -0.3], fR: [CX - 0.1, 0.02, CZ + 0.17], fwR: 0, fpR: -1.25, kR: [1, -0.7, 0.25],
      hL: [0.26, -0.38, -0.3], eL: [-0.5, -0.4, -0.8], hR: Wd(CX + 0.38, 0.075, CZ + 0.3), eR: [-0.6, -0.3, 0.75], gL: 0.45, gR: 0.92, sL: 0.2, sR: 0.1 };
    add([
      { t: SC, e: 'hold', p: [CX - 0.08, 0.3, CZ], yaw: 0.25, lean: 1.2, roll: 0.06, sp: [0.45, 0, 0], hd: [0.7, 0.2, 0],
        fL: [CX - 0.2, 0.03, CZ - 0.14], fR: [CX - 0.18, 0.03, CZ + 0.2], fyL: 0.1, fyR: 0.25, fwL: 0, fwR: 0, fpL: -1.35, fpR: -1.35, kL: [0.85, 0.53, -0.2], kR: [0.85, 0.53, 0.2],
        hL: Wd(CX + 0.44, 0.07, CZ - 0.3), hR: Wd(CX + 0.4, 0.075, CZ + 0.3), eL: [-0.3, 0.1, -0.95], eR: [-0.3, 0.1, 0.95], wL: [0, 0, 0], wR: [0, 0, 0],
        gL: 0.4, gR: 0.4, sL: 0.7, sR: 0.7, cL: 0, cR: 0, cg: 0, brow: 0.5, lid: [0.95, 0.3], jaw: 0.3, glow: 0.3, look: [0, 0], tl: [-1.5, 0.025, 0.05] },
      { t: SC + 0.5, sp: [0.56, 0, 0], jaw: 0.12 }, { t: SC + 1.0, sp: [0.44, 0, 0], jaw: 0.3 }, { t: SC + 1.45, sp: [0.54, 0, 0], jaw: 0.15 },
      /* ---- as far as one knee and one fist */
      { t: G_KNEEL, p: [CX - 0.08, 0.3, CZ], lean: 1.2, roll: 0.06, hd: [0.7, 0.2, 0], hL: Wd(CX + 0.44, 0.07, CZ - 0.3), hR: Wd(CX + 0.4, 0.075, CZ + 0.3), eL: [-0.3, 0.1, -0.95], eR: [-0.3, 0.1, 0.95], gL: 0.4, gR: 0.4, sL: 0.7, sR: 0.7,
        fL: [CX - 0.2, 0.03, CZ - 0.14], fwL: 0, fpL: -1.35, kL: [0.85, 0.53, -0.2], fR: [CX - 0.18, 0.03, CZ + 0.2], fpR: -1.35, kR: [0.85, 0.53, 0.2] },
      { t: G_KNEEL + 0.3, fL: [CX - 0.2, 0.03, CZ - 0.14], fwL: 0, fpL: -1.35 }, { t: G_KNEEL + 0.55, fL: [CX + 0.06, 0.13, CZ - 0.2], fwL: 0.3, fpL: -0.6, kL: [1, 0.4, -0.3] }, { t: G_KNEEL + 0.8, fL: [CX + 0.3, 0, CZ - 0.2], fwL: 1, fpL: 0, kL: [1, 0.3, -0.3] },
      { t: G_KNEEL, tl: [-1.5, 0.025, 0.05] },
      Object.assign({ t: G_KNEEL + 1.1, hd: [0.55, 0, 0], tl: [-0.8, 0.04, 0.1] }, KNEEL),
      { t: G_KNEEL + 1.25, sp: [0.5, 0, 0], jaw: 0.3 },
      /* ---- up... and the leg will not have it */
      Object.assign({ t: G_TRY, hd: [0.55, 0, 0], jaw: 0.2 }, KNEEL),
      { t: G_TRY + 0.48, p: [CX + 0.08, 0.5, CZ], lean: 0.55, sp: [0.4, 0, 0], hR: [0.2, -0.5, 0.28], gR: 0.6, hd: [0.3, 0, 0], jaw: 0.45, tl: [0.0, 0.05, 0.2], e: 'out' },
      { t: G_TRY + 0.62, p: [CX + 0.1, 0.5, CZ + 0.03], lean: 0.6 },
      { t: G_DROP, p: [CX - 0.02, 0.33, CZ], lean: 0.62, sp: [0.58, 0, 0], hR: Wd(CX + 0.36, 0.075, CZ + 0.32), gR: 0.95, hd: [0.75, 0, 0], jaw: 0.55, lid: [1, 0.4], tl: [-0.85, 0.04, 0.08], e: 'in' },
      Object.assign({ t: G_DROP + 0.6, hd: [0.62, 0, 0], jaw: 0.3, lid: [0.95, 0.3] }, KNEEL),
      { t: G_DROP + 1.05, sp: [0.42, 0, 0], jaw: 0.12 }, { t: G_DROP + 1.5, sp: [0.52, 0, 0], jaw: 0.3 }, { t: G_DROP + 1.95, sp: [0.44, 0, 0], jaw: 0.15 },
      /* ---- he looks up */
      { t: G_HEAD, hd: [0.6, 0, 0], lid: [0.95, 0.3], brow: 0.5, glow: 0.3 },
      { t: G_HEAD + 0.45, hd: [-0.2, 0.08, 0], lid: [0.3, 0.5], brow: 0.95, glow: 1.0, jaw: 0.12 },
      /* ---- and this time all the way */
      { t: G_UP, p: [CX, 0.36, CZ], lean: 0.5, sp: [0.5, 0, 0], hR: Wd(CX + 0.38, 0.075, CZ + 0.3), hL: [0.26, -0.38, -0.3], fR: [CX - 0.1, 0.02, CZ + 0.17], fwR: 0, fpR: -1.25, kR: [1, -0.7, 0.25], tl: [-0.6, 0.04, 0.1] },
      { t: G_UP + 0.55, p: [CX + 0.1, 0.5, CZ], lean: 0.5, sp: [0.4, 0, 0], hR: [0.2, -0.52, 0.26], gR: 0.6, hL: [0.24, -0.45, -0.3], tl: [0.1, 0.06, 0.2], e: 'in' },
      { t: G_UP + 0.7, fR: [CX - 0.1, 0.02, CZ + 0.17], fwR: 0, fpR: -1.25, kR: [1, -0.7, 0.25] },
      { t: G_UP + 1.0, fR: [CX - 0.08, 0.06, CZ + 0.2], fwR: 0.6, fpR: -0.4, kR: [1, 0.1, 0.4] }, { t: G_UP + 1.2, fR: [CX - 0.06, 0, CZ + 0.21], fwR: 1, fpR: 0 },
      { t: G_UP + 1.5, p: [CX + 0.13, 0.67, CZ], lean: 0.12, sp: [0.2, 0, 0], hd: [0.22, 0.08, 0], hL: [0.05, -0.66, -0.29], hR: [0.05, -0.66, 0.29], gL: 0.35, gR: 0.35, tl: [0.55, 0.1, 0.3], e: 'out' },
      /* ---- he has made up his mind */
      { t: G_FIST, gL: 0.35, gR: 0.35, brow: 0.95, lid: [0.3, 0.5], glow: 1.0, hd: [0.22, 0.08, 0], sp: [0.2, 0, 0], lean: 0.12, p: [CX + 0.13, 0.67, CZ], tl: [0.55, 0.1, 0.3] },
      { t: G_FIST + 0.45, gL: 0.95, gR: 0.95, brow: 1, lid: [0.4, 0.65], glow: 1.9, hd: [0.1, 0.05, 0], sp: [0.02, 0, 0], lean: 0.05, p: [CX + 0.13, 0.69, CZ], tl: [0.85, 0.12, 0.45] },
      { t: G_FIST + 0.6, hL: [0.05, -0.66, -0.29], hR: [0.05, -0.66, 0.29], eL: [-0.5, -0.4, -0.8], eR: [-0.6, -0.3, 0.75], sL: 0.1, sR: 0.1, wL: [0, 0, 0], wR: [0, 0, 0] },
      /* ---- and the claws come out: the left hand, then the right */
      { t: G_CLAW, p: [CX + 0.13, 0.69, CZ], lean: 0.05, sp: [0.02, 0, 0], hd: [0.1, 0.05, 0], hL: [0.05, -0.66, -0.29], hR: [0.05, -0.66, 0.29], gL: 0.95, gR: 0.95 },
      { t: G_CLAW + 0.5, p: [CX + 0.15, 0.61, CZ], lean: 0.2, sp: [0.16, 0.22, 0], hd: [0.08, -0.1, 0], hL: [0.3, -0.03, -0.44], eL: [-0.2, -0.85, -0.5], wL: [0.2, 0, 0.5], hR: [0.1, -0.56, 0.46], eR: [-0.7, -0.2, 0.7], wR: [0.2, 0, 0],
        gL: 0.28, gR: 0.28, sL: 1, sR: 1, tl: [1.0, 0.14, 0.5], e: 'out' },
      { t: G_CLAW + 0.62, cL: 0, cg: 0 }, { t: G_CLAW + 1.0, cL: 1, e: 'lin' }, { t: G_CLAW + 1.25, cR: 0 }, { t: G_CLAW + 1.6, cR: 1, e: 'lin' },
      { t: G_CLAW + 0.86, cg: 3, e: 'out' }, { t: G_CLAW + 1.2, cg: 1.2 }, { t: G_CLAW + 1.48, cg: 3, e: 'out' }, { t: G_CLAW + 2.3, cg: 0.25 },
      { t: G_CLAW + 0.7, jaw: 0.1 }, { t: G_CLAW + 1.7, jaw: 0.42, p: [CX + 0.16, 0.59, CZ], lean: 0.24 },
      /* ---- ready */
      { t: G_ROAR, p: [CX + 0.16, 0.59, CZ], lean: 0.24, sp: [0.16, 0.22, 0], hd: [0.08, -0.1, 0], hL: [0.3, -0.03, -0.44], eL: [-0.2, -0.85, -0.5], wL: [0.2, 0, 0.5], hR: [0.1, -0.56, 0.46], eR: [-0.7, -0.2, 0.7], wR: [0.2, 0, 0], jaw: 0.42, tl: [1.0, 0.14, 0.5],
        fL: [CX + 0.3, 0, CZ - 0.2], fR: [CX - 0.06, 0, CZ + 0.21], brow: 1, lid: [0.4, 0.65], glow: 1.9 },
      { t: G_ROAR + 0.14, fL: [CX + 0.36, 0.08, CZ - 0.25] }, { t: G_ROAR + 0.3, fL: [CX + 0.44, 0, CZ - 0.3] },
      { t: G_ROAR + 0.3, fR: [CX - 0.06, 0, CZ + 0.21] }, { t: G_ROAR + 0.44, fR: [CX - 0.14, 0.08, CZ + 0.3] }, { t: G_ROAR + 0.58, fR: [CX - 0.22, 0, CZ + 0.38] },
      /* the breath in: he gathers himself low */
      { t: G_ROAR + 0.72, p: [CX + 0.1, 0.46, CZ + 0.02], lean: 0.62, sp: [0.44, 0, 0], hd: [0.2, 0, 0], hL: [0.3, -0.42, -0.24], eL: [-0.5, -0.3, -0.8], wL: [0.2, 0, 0.2], hR: [0.3, -0.44, 0.26], eR: [-0.5, -0.3, 0.8], wR: [0.2, 0, 0.2], jaw: 0.2, tl: [0.7, 0.1, 0.6] },
      /* and out */
      { t: G_ROAR + 1.02, p: [CX + 0.2, 0.52, CZ + 0.02], lean: 0.26, sp: [-0.14, 0, 0], hd: [-0.5, 0, 0], hL: [0.06, -0.4, -0.66], eL: [-0.95, -0.1, -0.5], wL: [-0.3, 0, 0.3], hR: [0.06, -0.42, 0.68], eR: [-0.95, -0.1, 0.5], wR: [-0.3, 0, 0.3], jaw: 1, brow: 1, lid: [0.36, 0.72], glow: 2.5, tl: [1.15, 0.13, 1.2], e: 'out3' },
      { t: G_ROAR + 2.2, p: [CX + 0.22, 0.53, CZ + 0.02], lean: 0.24, sp: [-0.16, 0, 0], hd: [-0.54, 0, 0], jaw: 1, glow: 2.5 },
      /* and down into what he will meet him with */
      { t: G_ROAR + 2.95, p: [CX + 0.22, 0.47, CZ - 0.02], lean: 0.46, sp: [0.2, 0.16, 0], hd: [-0.4, -0.16, 0], hL: [0.36, 0.05, -0.55], eL: [-0.2, -0.8, -0.6], wL: [-0.45, 0, 0.4], hR: [0.12, -0.5, 0.62], eR: [-0.8, -0.1, 0.7], wR: [0.1, 0, 0.2], jaw: 0.34, glow: 2.1, tl: [1.0, 0.14, 0.7] },
      { t: S_END, p: [CX + 0.23, 0.46, CZ - 0.02], lean: 0.48 },
    ]);
    return K;
  }

  /* ------------------------------------------------------------------ the giant's part. Times are story seconds. He faces -X throughout: his left is +Z. */
  function villainKeys() {
    const K = [], add = (list) => { for (const k of list) K.push(k); };
    const OLD = (() => { const TB = 5.75, HS = 0.19;
      const stance = { p: [1.3, 1.12, 0], yaw: PI, lean: 0.06, roll: 0, sp: [0.1, 0, 0], hd: [0.28, 0, 0],
        fL: [1.22, 0, 0.21], fR: [1.38, 0, -0.21], fyL: PI + 0.2, fyR: PI - 0.2, fwL: 1, fwR: 1, fpL: 0, fpR: 0, kL: [1, 0.1, -0.3], kR: [1, 0.1, 0.3],
        hL: [0.12, -0.9, -0.52], hR: [0.12, -0.9, 0.52], eL: [-0.6, -0.3, -0.75], eR: [-0.6, -0.3, 0.75], wL: [0, 0, 0], wR: [0, 0, 0], gL: 0.92, gR: 0.92, sL: 0.1, sR: 0.1, glow: 5, charge: 2.5 };
      const first = [
      { t: 1.22, sp: [0.1, 0, 0], p: [1.3, 1.12, 0], hd: [0.28, 0, 0] }, { t: 1.29, sp: [0.04, 0, 0], p: [1.32, 1.12, 0], e: 'out' }, { t: 1.5, sp: [0.1, 0, 0], p: [1.3, 1.12, 0], hd: [0.45, 0, 0] },
      { t: 1.58, sp: [0.1, 0, 0], p: [1.3, 1.12, 0] }, { t: 1.67, sp: [-0.06, -0.14, 0], p: [1.38, 1.12, 0], e: 'out' }, { t: 1.72, hR: [0.12, -0.9, 0.52], eR: [-0.6, -0.3, 0.75], lean: 0.06 },
      /* ---- a backhand, right across */
      { t: 2.0, hR: [0.5, -0.12, -0.42], eR: [-0.3, -0.5, 0.8], sp: [0.2, 0.55, 0], lean: 0.2, p: [1.3, 1.08, 0], hd: [0.45, -0.2, 0] },
      { t: 2.2, hR: [0.93, -0.42, 0.1], sp: [0.3, -0.1, 0], lean: 0.32, ee: { hR: 'in', sp: 'in' } },
      { t: 2.36, hR: [0.25, -0.3, 0.93], sp: [0.25, -0.65, 0], eR: [-0.6, -0.2, 0.6], e: 'out' },
      { t: 2.85, hR: [0.15, -0.86, 0.55], eR: [-0.6, -0.3, 0.75], sp: [0.1, -0.1, 0], lean: 0.1, p: [1.3, 1.12, 0], hd: [0.05, 0.35, 0] },
      /* ---- kicked in the head */
      { t: 2.97, hd: [0, 0.4, 0], sp: [0.1, 0, 0], p: [1.3, 1.12, 0], lean: 0.1, fR: [1.38, 0, -0.21] },
      { t: 3.06, hd: [-0.55, -0.6, 0.25], sp: [-0.12, -0.3, -0.1], p: [1.38, 1.12, -0.04], lean: -0.08, e: 'out' },
      { t: 3.16, fR: [1.56, 0.1, -0.25] }, { t: 3.27, fR: [1.74, 0, -0.27], p: [1.52, 1.1, -0.06], lean: -0.06 },
      { t: 3.42, hd: [-0.2, -0.6, 0.2], glow: 5 }, { t: 3.66, hd: [0.32, 0.22, 0], sp: [0.12, 0.1, 0], glow: 16, lean: 0.05 },
      ];
      const last = [
      { t: 3.62, hL: [0.12, -0.9, -0.52], eL: [-0.6, -0.3, -0.75], fL: [1.22, 0, 0.21], p: [1.52, 1.1, -0.06] },
      { t: 3.8, fL: [0.9, 0.15, 0.26] }, { t: 3.94, fL: [0.48, 0, 0.3] },
      { t: 3.92, hL: [0.2, 0.82, -0.4], eL: [-0.3, 0.2, -0.9], p: [1.08, 1.13, 0.05], lean: 0, sp: [-0.18, -0.2, 0], hd: [0.4, 0.2, 0], hR: [-0.1, -0.7, 0.6] },
      { t: 4.1, hL: Wd(-0.28, 0.27, 0.25), eL: [-0.5, 0.3, -0.8], p: [0.62, 0.76, 0.1], lean: 0.5, sp: [0.55, 0.25, 0], hd: [-0.2, 0, 0], hR: [-0.35, -0.5, 0.62], fR: [1.74, 0, -0.27], e: 'in3' },
      { t: 4.22, fR: [1.6, 0.06, -0.27] }, { t: 4.34, fR: [1.46, 0, -0.27] },
      { t: 4.48, hL: Wd(-0.28, 0.27, 0.25), eL: [-0.5, 0.3, -0.8], p: [0.62, 0.76, 0.1], lean: 0.5, sp: [0.55, 0.25, 0], hd: [-0.4, 0.1, 0], glow: 16 },
      /* ---- up again, dragging that fist back and down: it fills with light */
      { t: 4.5, charge: 2.5, hR: [-0.35, -0.5, 0.62] },
      { t: 5.0, p: [0.98, 0.98, 0], lean: 0.26, sp: [0.3, 0.75, 0], hd: [0.1, -0.55, 0], hR: [0.52, -0.2, 0.3], hL: [-0.22, -0.7, -0.56], eL: [-0.9, 0.1, -0.5], glow: 9 },
      { t: 5.56, p: [1.0, 0.9, 0], lean: 0.3, sp: [0.36, 0.9, 0], hL: [-0.25, -0.72, -0.56], hd: [-0.1, -0.6, 0], charge: 70, glow: 22 },
      /* ---- the blow */
      { t: 5.68, hL: [0.45, -0.55, -0.5], eL: [-0.5, -0.6, -0.6], e: 'in' },
      { t: TB, p: [0.98, 1.1, 0], lean: 0.08, sp: [0, -0.45, 0], hL: Sp('Hr', 0.22, 0.04, 0.03), eL: [-0.2, -0.9, -0.5], hR: [0.1, -0.4, 0.5], hd: [-0.3, -0.2, 0], e: 'in', ee: { hL: 'lin', eL: 'lin' } },
      { t: TB + HS, charge: 90 },
      ];
      const mid = Object.assign(stateAt([Object.assign({ t: 0 }, stance), ...first, ...last], 3.62), { hd: [0.32, 0.22, 0], sp: [0.12, 0.1, 0], glow: 16, lean: 0.05 });      // how he stood where the two exchanges are now parted
      return { stance, first, last, mid }; })(); villainKeys.OLD = OLD;

    /* ================= out of the sky ================= */
    add([
      { t: 0, p: [VX, 400, 0], yaw: PI, lean: 0.5, roll: 0, sp: [0.55, 0.2, 0], hd: [0.55, 0, 0],
        fL: Sp('r', 0.42, -0.66, -0.3), fR: Sp('r', -0.3, -0.61, 0.24), fyL: PI + 0.2, fyR: PI - 0.2, fwL: 1, fwR: 0, fpL: 0, fpR: -1.2, kL: [1, 0.1, -0.3], kR: [1, -0.7, 0.25],
        hL: [-0.45, -0.1, -0.75], hR: Sp('r', 0.55, -0.4, 0.42), eL: [-0.6, 0.3, -0.6], eR: [-0.5, 0.3, 0.8], wL: [0, 0, 0], wR: [0, 0, 0], gL: 0.92, gR: 0.92, sL: 0.1, sR: 0.1, glow: 30, charge: 30 },
      { t: S_FALL - 0.5, p: [VX, 400, 0] }, { t: S_FALL, p: [VX, 130, 0], e: 'lin' },
      { t: S_HIT - 0.02, glow: 30, charge: 30, fL: Sp('r', 0.42, -0.66, -0.3), fR: Sp('r', -0.3, -0.61, 0.24), hR: Sp('r', 0.55, -0.4, 0.42) },
      /* ---- down: one knee, one fist, the other arm flung back */
      { t: S_HIT, p: [VX, 0.66, 0], fL: Sp('r', 0.42, -0.66, -0.3), fR: Sp('r', -0.3, -0.61, 0.24), hR: Sp('r', 0.55, -0.4, 0.42), glow: 40, charge: 40, e: 'lin' },
      { t: S_HIT + 0.001, fL: [VX - 0.42, 0, 0.3], fR: [VX + 0.3, 0.05, -0.24], hR: Wd(VX - 0.55, 0.26, -0.42) },        // the same places, now in the ground's terms
      { t: S_HIT + 0.07, p: [VX, 0.6, 0], sp: [0.62, 0.2, 0], e: 'out' }, { t: S_HIT + 0.4, p: [VX, 0.66, 0], sp: [0.55, 0.2, 0] },
      { t: S_HIT + 0.9, glow: 7, charge: 2.5 },
      { t: S_RISE - 0.5, hd: [0.55, 0, 0], glow: 7 }, { t: S_RISE, hd: [-0.12, 0, 0], glow: 14 },
      /* ---- up, in his own time */
      { t: S_RISE + 0.1, p: [VX, 0.66, 0], lean: 0.5, sp: [0.55, 0.2, 0], hR: Wd(VX - 0.55, 0.26, -0.42), hL: [-0.45, -0.1, -0.75], eL: [-0.6, 0.3, -0.6], eR: [-0.5, 0.3, 0.8], fR: [VX + 0.3, 0.05, -0.24], fwR: 0, fpR: -1.2, kR: [1, -0.7, 0.25], fL: [VX - 0.42, 0, 0.3] },
      { t: S_RISE + 0.8, fR: [VX + 0.3, 0.05, -0.24], fwR: 0, fpR: -1.2, kR: [1, -0.7, 0.25] },
      { t: S_RISE + 1.05, fR: [VX + 0.2, 0.14, -0.22], fwR: 0.5, fpR: -0.4, kR: [1, 0.1, 0.3] }, { t: S_RISE + 1.3, fR: [VX + 0.08, 0, -0.21], fwR: 1, fpR: 0 },
      { t: S_RISE + 1.7, p: [VX, 1.12, 0], lean: 0.06, sp: [0.1, 0, 0], hd: [0.0, 0, 0], hL: [0.12, -0.9, -0.52], hR: [0.12, -0.9, 0.52], eL: [-0.6, -0.3, -0.75], eR: [-0.6, -0.3, 0.75], fL: [VX - 0.42, 0, 0.3] },
      { t: S_RISE + 1.95, fL: [VX - 0.26, 0.1, 0.25] }, { t: S_RISE + 2.2, fL: [VX - 0.08, 0, 0.21], glow: 14 },
      /* ---- he has seen who lives here */
      { t: S_RISE + 2.4, hd: [0.0, 0, 0], glow: 12 }, { t: S_RISE + 3.2, hd: [-0.08, 0.26, 0], glow: 18 },
      { t: S_RISE + 3.1, hL: [0.12, -0.9, -0.52], eL: [-0.6, -0.3, -0.75], charge: 2.5 }, { t: S_RISE + 3.9, hL: [0.4, -0.12, -0.5], eL: [-0.4, -0.6, -0.7], charge: 40, sp: [0.06, 0.12, 0] },
      { t: S_LEAP - 0.3, hL: [0.4, -0.12, -0.5], eL: [-0.4, -0.6, -0.7], charge: 40 }, { t: S_LEAP + 0.8, hL: [0.12, -0.9, -0.52], eL: [-0.6, -0.3, -0.75], charge: 2.5, sp: [0.1, 0, 0] },
      { t: S_LAND, hd: [-0.08, 0.26, 0], glow: 18 },
      Object.assign({ t: S_STAND }, OLD.stance),
    ]);
    /* ================= the fight ================= */
    add(seg(OLD.first, M1));
    add([{ t: 1.72 + O1 + 0.4, sp: [0.1, 0, 0], p: [1.3, 1.12, 0], hd: [0.62, 0, 0] },                                   // he looks down at what hit him
      { t: 1.72 + O1 + H1, sp: [0.1, 0, 0], p: [1.3, 1.12, 0], hd: [0.62, 0, 0], hR: [0.12, -0.9, 0.52], eR: [-0.6, -0.3, 0.75], lean: 0.06 }]);
    /* ================= the middle of the fight: the monkey on his back ================= */
    const R = S_E2, T2 = 2 * PI, ARMS = { hL: [0.12, -0.9, -0.52], hR: [0.12, -0.9, 0.52], eL: [-0.6, -0.3, -0.75], eR: [-0.6, -0.3, 0.75] };
    add([
      /* ---- he has had enough: both hands, to crush */
      Object.assign({ t: R + 0.06 }, OLD.mid),
      { t: R + 0.25, fL: [1.22, 0, 0.21] }, { t: R + 0.42, fL: [0.98, 0.14, 0.26] }, { t: R + 0.56, fL: [0.72, 0, 0.3] },
      { t: R + 0.55, p: [1.34, 1.12, 0], lean: -0.02, sp: [-0.12, 0, 0], hd: [0.5, 0.1, 0], hL: [0.3, 0.28, -0.82], hR: [0.3, 0.28, 0.82], eL: [-0.5, 0.3, -0.8], eR: [-0.5, 0.3, 0.8], gL: 0.15, gR: 0.15, sL: 1, sR: 1, glow: 20 },
      { t: R + 0.74, p: [0.98, 0.94, 0.06], lean: 0.5, sp: [0.5, 0, 0], hd: [0.3, 0, 0], hL: Wd(-0.22, 0.72, 0.06), hR: Wd(-0.22, 0.72, 0.34), eL: [-0.3, -0.5, -0.9], eR: [-0.3, -0.5, 0.9], e: 'in3' },
      { t: R + 1.0, p: [0.98, 0.94, 0.06], lean: 0.5, sp: [0.5, 0, 0], hd: [0.45, 0, 0], hL: Wd(-0.22, 0.72, 0.06), hR: Wd(-0.22, 0.72, 0.34), eL: [-0.3, -0.5, -0.9], eR: [-0.3, -0.5, 0.9] },
      /* ---- nothing in them */
      { t: R + 1.45, p: [1.08, 1.1, 0.04], lean: 0.12, sp: [0.16, 0, 0], hd: [0.5, 0, 0], hL: [0.5, -0.32, -0.26], hR: [0.5, -0.32, 0.26], eL: [-0.5, -0.6, -0.6], eR: [-0.5, -0.6, 0.6], gL: 0.3, gR: 0.3 },
      { t: R + 1.5, p: [1.08, 1.1, 0.04], sp: [0.16, 0, 0] }, { t: R + 1.6, p: [1.08, 1.05, 0.04], sp: [0.24, 0, 0], e: 'out' }, { t: R + 1.9, p: [1.08, 1.1, 0.04], sp: [0.14, 0, 0] },       // something lands on him
      { t: R + 1.9, hd: [0.5, 0, 0] }, { t: R + 2.15, hd: [0.1, 0.6, 0] }, { t: R + 2.3, hd: [0.1, 0.6, 0] }, { t: R + 2.55, hd: [0.1, -0.6, 0] }, { t: R + 2.64, hd: [0.1, -0.6, 0] },
      /* ---- three on the crown */
      { t: R + 2.7, hd: [0.1, -0.3, 0], glow: 16 }, { t: R + 2.75, hd: [0.55, -0.1, 0], glow: 28, e: 'out' }, { t: R + 2.95, hd: [0.2, 0, 0], glow: 16 },
      { t: R + 3.0, hd: [0.2, 0, 0] }, { t: R + 3.05, hd: [0.6, 0.05, 0.1], glow: 28, e: 'out' }, { t: R + 3.25, hd: [0.25, 0, 0], glow: 16 },
      { t: R + 3.3, hd: [0.25, 0, 0], p: [1.08, 1.1, 0.04], sp: [0.14, 0, 0] }, { t: R + 3.35, hd: [0.7, 0, -0.1], glow: 30, p: [1.08, 1.04, 0.04], sp: [0.26, 0, 0], e: 'out' }, { t: R + 3.6, hd: [0.2, 0, 0], glow: 20, p: [1.1, 1.1, 0.04], sp: [0.1, 0, 0] },
      /* ---- he goes after it, one hand and then the other, turning to find it */
      { t: R + 3.5, hR: [0.5, -0.32, 0.26], eR: [-0.5, -0.6, 0.6], hL: [0.5, -0.32, -0.26], eL: [-0.5, -0.6, -0.6], yaw: PI, lean: 0.12 },
      { t: R + 3.95, hR: [-0.12, 0.66, 0.26], eR: [-0.2, 0.5, 0.9], gR: 0.3, sR: 1, yaw: PI + 0.9, lean: -0.05, sp: [-0.1, -0.35, 0.1], hd: [-0.5, -0.3, -0.2], p: [1.2, 1.08, 0.15] },
      { t: R + 4.3, hR: [0.3, 0.1, 0.6], eR: [-0.4, -0.3, 0.8] },
      { t: R + 4.6, hL: [-0.12, 0.66, -0.26], eL: [-0.2, 0.5, -0.9], gL: 0.3, sL: 1, yaw: PI + 2.0, lean: 0.1, sp: [0.05, 0.35, -0.1], hd: [-0.55, 0.3, 0.2], p: [1.35, 1.1, 0.2] },
      { t: R + 4.95, hL: [0.3, 0.1, -0.6], eL: [-0.4, -0.3, -0.8] },
      { t: R + 5.2, yaw: T2, lean: -0.12, sp: [-0.2, 0, 0], hd: [-0.7, 0, 0], p: [1.45, 1.1, 0.05], hL: [0.1, 0.5, -0.5], hR: [0.1, 0.5, 0.5], eL: [-0.3, 0.3, -0.9], eR: [-0.3, 0.3, 0.9] },      // both hands up, his head hauled back
      // the feet, round a half circle
      { t: R + 3.55, fL: [0.72, 0, 0.3], fyL: PI + 0.2 }, { t: R + 3.7, fL: [1.05, 0.12, 0.34] }, { t: R + 3.85, fL: [1.39, 0, 0.3], fyL: PI + 1.2 },
      { t: R + 4.0, fR: [1.74, 0, -0.27], fyR: PI - 0.2 }, { t: R + 4.17, fR: [1.5, 0.14, 0.1] }, { t: R + 4.35, fR: [1.13, 0, 0.3], fyR: PI + 1.8 },
      { t: R + 4.65, fL: [1.39, 0, 0.3], fyL: PI + 1.2 }, { t: R + 4.8, fL: [1.5, 0.12, 0.02] }, { t: R + 4.95, fL: [1.45, 0, -0.19], fyL: T2 + 0.2 },
      { t: R + 4.96, fR: [1.13, 0, 0.3], fyR: PI + 1.8 }, { t: R + 5.08, fR: [1.3, 0.1, 0.32] }, { t: R + 5.2, fR: [1.45, 0, 0.29], fyR: T2 - 0.2 },
      /* ---- he throws his whole weight forward to be rid of it */
      { t: R + 5.45, yaw: T2, lean: -0.16, sp: [-0.26, 0, 0], p: [1.42, 1.12, 0.05], hd: [-0.7, 0, 0], hL: [0.1, 0.5, -0.5], hR: [0.1, 0.5, 0.5] },
      { t: R + 5.72, lean: 0.8, sp: [0.7, 0, 0], hd: [0.3, 0, 0], p: [1.62, 0.92, 0.05], hL: [0.6, -0.5, -0.4], hR: [0.6, -0.5, 0.4], eL: [-0.5, -0.6, -0.6], eR: [-0.5, -0.6, 0.6], gL: 0.92, gR: 0.92, sL: 0.1, sR: 0.1, e: 'in' },
      { t: R + 5.86, lean: 0.86, sp: [0.74, 0, 0], p: [1.85, 0.9, 0.05], e: 'out' },                                           // and is shoved on his way by a pair of feet
      { t: R + 5.8, fR: [1.45, 0, 0.29] }, { t: R + 5.95, fR: [1.8, 0.12, 0.3] }, { t: R + 6.1, fR: [2.15, 0, 0.3] },
      { t: R + 6.1, fL: [1.45, 0, -0.19] }, { t: R + 6.24, fL: [1.95, 0.12, -0.2] }, { t: R + 6.38, fL: [2.45, 0, -0.2] },
      { t: R + 6.4, p: [2.25, 1.06, 0], lean: 0.25, sp: [0.25, 0, 0], hd: [0.2, 0, 0], hL: [0.25, -0.75, -0.6], hR: [0.25, -0.75, 0.6] },
      /* ---- and round, with all of it showing */
      { t: R + 6.5, yaw: T2, fR: [2.15, 0, 0.3], fyR: T2 - 0.2, glow: 20 },
      { t: R + 6.65, fR: [2.3, 0.12, 0.2] }, { t: R + 6.8, fR: [2.21, 0, 0.06], fyR: T2 + 1.3 },
      { t: R + 6.85, p: [2.0, 1.08, -0.05], yaw: T2 + 1.1, lean: 0.1, sp: [0.1, 0.3, 0], hd: [0.1, 0.5, 0], fL: [2.45, 0, -0.2], fyL: T2 + 0.2 },
      { t: R + 7.0, fL: [2.1, 0.12, -0.1] }, { t: R + 7.15, fL: [1.6, 0, 0.1], fyL: T2 + 2.4 },
      { t: R + 7.15, p: [1.78, 1.1, -0.06], yaw: T2 + 2.2, fR: [2.21, 0, 0.06], fyR: T2 + 1.3 },
      { t: R + 7.28, fR: [2.0, 0.12, -0.2] }, { t: R + 7.4, fR: [1.74, 0, -0.27], fyR: T2 + PI - 0.2 },
      { t: R + 7.4, p: [1.6, 1.1, -0.06], yaw: T2 + PI, lean: 0.0, sp: [-0.05, 0, 0], hd: [0.3, 0.15, 0], fL: [1.6, 0, 0.1], fyL: T2 + 2.4 },
      { t: R + 7.52, fL: [1.4, 0.1, 0.18] }, { t: R + 7.65, fL: [1.22, 0, 0.21], fyL: T2 + PI + 0.2 },
      { t: R + 7.7, p: [1.52, 1.12, -0.06], lean: -0.1, sp: [-0.22, 0, 0], hd: [0.35, 0.15, 0], hL: [0.1, -0.5, -0.86], hR: [0.1, -0.5, 0.86], eL: [-0.7, 0.1, -0.6], eR: [-0.7, 0.1, 0.6], glow: 28 },
      { t: R + 8.1, p: [1.52, 1.12, -0.06], lean: -0.1, sp: [-0.22, 0, 0], hd: [0.35, 0.15, 0], hL: [0.1, -0.5, -0.86], hR: [0.1, -0.5, 0.86], eL: [-0.7, 0.1, -0.6], eR: [-0.7, 0.1, 0.6], glow: 28 },
      Object.assign({ t: R + E2L }, OLD.mid, { yaw: T2 + PI, fyL: T2 + PI + 0.2, fyR: T2 + PI - 0.2 }),
    ]);
    add(seg(OLD.last, M3));
    /* ---- the fist stays up while he watches the monkey go */
    add([
      { t: SA + 0.11, p: [0.92, 1.175, 0], lean: -0.05, sp: [-0.22, -0.8, 0], hL: [0.2, 0.93, -0.32], eL: [-0.6, 0.5, -0.6], hR: [-0.25, -0.35, 0.5], hd: [-0.6, 0, 0], e: 'out' },
      { t: SA + 2.3, p: [0.92, 1.175, 0], lean: -0.05, sp: [-0.22, -0.8, 0], hL: [0.2, 0.93, -0.32], eL: [-0.6, 0.5, -0.6], hR: [-0.25, -0.35, 0.5], charge: 30, glow: 22 },
      { t: SA + 3.6, p: [0.95, 1.12, 0], lean: 0.05, sp: [0.04, 0.1, 0], hL: [0.12, -0.9, -0.52], eL: [-0.6, -0.3, -0.75], hR: [0.12, -0.9, 0.52], hd: [-0.55, 0, 0], charge: 2.5, glow: 8 },
      { t: SC - 0.001, p: [0.95, 1.12, 0] },
    ]);
    /* ================= the cut: waiting in the middle of the ring ================= */
    add([
      { t: SC, e: 'hold', p: [0.9, 1.12, 0], yaw: PI, lean: 0.06, roll: 0, sp: [0.1, 0, 0], hd: [0.16, 0.05, 0], fL: [0.82, 0, 0.21], fR: [0.98, 0, -0.21], fyL: PI + 0.2, fyR: PI - 0.2, hL: [0.12, -0.9, -0.52], hR: [0.12, -0.9, 0.52], eL: [-0.6, -0.3, -0.75], eR: [-0.6, -0.3, 0.75], glow: 6, charge: 9 },
      { t: SC + 4.2, hd: [0.16, 0.05, 0], glow: 6, charge: 6 }, { t: SC + 5.0, hd: [0.3, 0.1, 0.16], glow: 10, charge: 2.5 }, { t: SC + 6.2, hd: [0.3, 0.1, 0.16], glow: 10 },      // is it still moving?
      { t: G_UP + 1.5, hd: [0.3, 0.1, 0.16], sp: [0.1, 0, 0], lean: 0.06 }, { t: G_FIST, hd: [0.12, 0.05, 0], sp: [0.02, 0, 0], lean: 0.02, glow: 9 },
      { t: G_ROAR + 0.7, glow: 9, charge: 2.5, hL: [0.12, -0.9, -0.52], eL: [-0.6, -0.3, -0.75], sp: [0.02, 0, 0], lean: 0.02 },
      { t: G_ROAR + 1.9, glow: 20, charge: 55, hL: [0.2, -0.78, -0.56], eL: [-0.7, -0.2, -0.65], sp: [0.14, 0.2, 0], lean: 0.1 },
    ]);
    return K;
  }


  /* ---- (the long film) the two parts, on the story's clock; and on the rigs, while the sparks are placed ---- */
  const KV = sealCut(villainKeys(), SC); KV.push({ t: 0, e: 'hold', free: 2 });      /* (2: his cape and loincloth keep out of his own body) */ V.keys(KV);
  const KH = sealCut(heroKeys(V), SC); KH.push({ t: 0, e: 'hold', show: 1, form: 1, sash: 1, band: 1, pack: 0, wraps: 1, free: 2, kn: 1, tw0: 0, tw1: 0, tlw: 0 }); H.keys(KH);      /* (Manny as chapter 5 left him: the sash, the band, the wraps) */

  /* ---- the camera (80-main.js). Times are old film seconds; shot() only collects them ---- */
  const HX = PILX, HZ = PILZ, E = F(S_E2), SHOTS = [], shot = (keys) => SHOTS.push(keys);
  /* ---- above the cloud, then down through it to the ring ---- */
  shot([{ t: 0, tg: [0, 0, 0], az: 96, el: 82, d: 75, fr: 1 }, { t: 5.0, tg: [HX, 2.9, HZ], az: 47, el: 3, d: 9.5 }]);
  /* ---- the one who lives here ---- */
  shot([{ t: 5.0, tg: [HX + 0.05, 2.8, HZ], az: 44, el: -7, d: 3.7, fr: 1 }, { t: 7.6, tg: [HX + 0.05, 2.85, HZ], az: 34, el: -8, d: 3.2, e: 'lin' }]);
  shot([{ t: 7.6, tg: [HX + 0.12, 3.02, HZ - 0.02], az: 72, el: -14, d: 1.55, fr: 1 }, { t: S_FALL, tg: [HX + 0.12, 3.04, HZ - 0.02], az: 66, el: -15, d: 1.4, e: 'lin' }]);
  /* ---- what comes down ---- */
  shot([{ t: S_FALL, tg: [-3.5, 3.6, 0.6], az: -67.5, el: 1, d: 15.1, fr: 1 }, { t: S_HIT + 0.1, tg: [-3.5, 2.9, 0.6], az: -67.7, el: 3, d: 15.0 }, { t: S_HIT + 0.8, tg: [-3.5, 2.8, 0.6], az: -68, el: 3, d: 14.7 }]);
  shot([{ t: S_HIT + 0.8, tg: [1.1, 0.95, 0], az: -58, el: -6, d: 4.4 }, { t: S_RISE, tg: [1.1, 1.0, 0], az: -55, el: -7, d: 4.1, e: 'lin' }, { t: S_RISE + 2.2, tg: [1.15, 1.55, 0], az: -48, el: -9, d: 3.9 }, { t: S_RISE + 2.5, tg: [1.15, 1.6, 0], az: -46, el: -9, d: 3.8, e: 'lin' }]);
  shot([{ t: S_RISE + 2.5, tg: [-4.5, 2.1, 1.4], az: 107, el: 3, d: 8.3 }, { t: S_UP, tg: [-4.5, 2.1, 1.4], az: 104, el: 3, d: 7.9, e: 'lin' }]);
  /* ---- he comes to meet it ---- */
  shot([{ t: S_UP, tg: [HX + 0.05, 2.9, HZ], az: 80, el: -10, d: 3.3, fr: 1 }, { t: S_LEAP, tg: [HX + 0.05, 2.95, HZ], az: 84, el: -11, d: 3.1, e: 'lin' }, { t: S_LEAP + 0.24, tg: [HX + 0.6, 3.4, HZ], az: 86, el: -16, d: 3.1 }]);
  shot([{ t: F(S_LEAP + 0.24), tg: [HX, 3, HZ], az: 44, el: -30, d: 3.6, fw: 1, fr: 1 }, { t: F(SLOW[1]), az: 30, el: -26, d: 3.3, fw: 1, e: 'lin' }, { t: F(S_LAND), az: 8, el: -4, d: 5.5, fw: 1 }]);
  shot([{ t: F(S_LAND), tg: [-5, 1, 1], az: 6, el: 1, d: 6.2, fw: 1, fr: 1 }, { t: F(S_STAND) - 0.3, az: 4, el: 2, d: 6.6, fw: 1, e: 'lin' }, { t: F(S_STAND) + 0.5, tg: [-0.35, 1.05, 0], az: 4, el: 4, d: 8.2, fw: 0 }, { t: F(S_FIGHT) - 1.5, tg: [-0.35, 1.05, 0], az: 5, el: 4, d: 8.0, e: 'lin' }]);
  shot([{ t: F(S_FIGHT) - 1.5, tg: [-1.62, 1.12, 0.05], az: 62, el: -4, d: 1.5 }, { t: F(S_FIGHT) - 0.8, tg: [-1.62, 1.12, 0.05], az: 58, el: -4, d: 1.4, e: 'lin' }]);
  shot([{ t: F(S_FIGHT) - 0.8, tg: [1.2, 2.2, 0], az: -64, el: -12, d: 1.9 }, { t: F(S_FIGHT) - 0.1, tg: [1.2, 2.2, 0], az: -60, el: -12, d: 1.75, e: 'lin' }]);
  /* ---- the fight ---- */
  shot([{ t: F(S_FIGHT) - 0.1, tg: [-0.35, 1.05, 0], az: 8, el: 5, d: 7.6 },
    { t: F(M1(1.4)), tg: [0.4, 1.0, 0], az: 14, el: 4, d: 6.1 },
    { t: F(M1(2.4)), tg: [0.55, 1.0, 0], az: 18, el: 4, d: 5.9 },
    { t: F(M1(3.0)), tg: [0.8, 1.5, 0], az: 22, el: 2, d: 5.7 },
    { t: F(M1(3.6)), tg: [0.5, 1.15, 0], az: 16, el: 4, d: 6.3 },
    { t: E + 0.5, tg: [0.5, 1.2, 0], az: 15, el: 4, d: 6.5 },
    { t: E + 1.0, tg: [0.6, 2.0, 0], az: 12, el: 1, d: 7.6, e: 'out' }]);                 // he goes up out of the hands, and the camera with him
  shot([{ t: E + 1.0, tg: [1.0, 2.3, 0], az: -38, el: -9, d: 4.4, fv: 0 }, { t: E + 1.5, tg: [1.05, 2.1, 0], az: -36, el: -9, d: 4.2 }, { t: E + 2.62, tg: [1.05, 2.1, 0], az: -30, el: -8, d: 4.0, e: 'lin' }]);
  shot([{ t: E + 2.62, tg: [1.05, 2.2, 0], az: -14, el: -6, d: 3.3 }, { t: E + 3.5, tg: [1.05, 2.2, 0], az: -8, el: -6, d: 3.1, e: 'lin' }]);
  shot([{ t: E + 3.5, tg: [1.1, 1.7, 0], az: 24, el: 2, d: 6.0, fv: 1, fo: 0.25 }, { t: E + 5.3, az: 48, el: 3, d: 6.2, fv: 1, e: 'lin' }]);
  shot([{ t: E + 5.3, tg: [0.9, 1.6, 0.1], az: 8, el: 3, d: 7.6 }, { t: E + 6.0, tg: [0.8, 1.7, 0.1], az: 6, el: 3, d: 7.8 }, { t: E + 6.7, tg: [0.6, 1.2, 0.1], az: 4, el: 4, d: 7.2 }]);
  shot([{ t: E + 6.7, tg: [1.4, 1.5, 0], az: -74, el: -14, d: 3.7 }, { t: E + 8.25, tg: [1.4, 1.6, 0], az: -70, el: -15, d: 3.5, e: 'lin' }]);
  shot([{ t: E + 8.25, tg: [0.5, 1.15, 0], az: 16, el: 4, d: 6.3 },
    { t: F(M3(4.15)), tg: [0.1, 1.0, 0.1], az: 8, el: 6, d: 7.0 },
    { t: F(M3(4.7)), tg: [-0.7, 1.0, 0], az: 0, el: 5, d: 7.8 },
    { t: F(M3(5.3)), tg: [-0.1, 1.2, 0], az: -10, el: 3, d: 6.6 },
    { t: TB, tg: [0.4, 1.7, 0.15], az: -16, el: 0, d: 5.5, e: 'in' },
    { t: TA, tg: [0.4, 1.75, 0.15], az: -17, el: -1, d: 5.2, fw: 0, e: 'lin' },
    { t: TA + 0.5, fw: 1, az: -22, el: -22, d: 6.0 }]);
  /* ---- how high ---- */
  shot([{ t: TA + 0.5, tg: [0.6, 46, 0], az: -40, el: 80, d: 38.6, fw: 1, fr: 1 }, { t: TA + 1.4, az: -18, el: 78, d: 3.4, fw: 1, e: 'lin' }]);                 // from over the cloud: he comes up through it, straight at the lens
  shot([{ t: TA + 1.4, tg: [0.6, 24, 0], az: 20, el: -14, d: 95, fr: 1 }, { t: TA + 2.6, tg: [0.6, 25, 0], az: 19, el: -14.5, d: 92, e: 'lin' }]);                          // from a long way off: the line he left, and the one who drew it
  shot([{ t: TA + 2.6, tg: [0, 80, 0], az: -50, el: 36, d: 8.5, fw: 1, fr: 1 }, { t: TA + 4.6, az: -32, el: 24, d: 4.6, fw: 1, e: 'out' }, { t: TC - 0.001, az: -28, el: 20, d: 3.4, fw: 1 }]);
  /* ---- the cut: what is left of him ---- */
  shot([{ t: TC, tg: [CX + 0.15, 0.42, CZ], az: 136, el: 7, d: 3.3 }, { t: TC + 2.9, tg: [CX + 0.15, 0.5, CZ], az: 130, el: 6, d: 2.9, e: 'lin' }]);
  shot([{ t: TC + 2.9, tg: [CX + 0.05, 0.55, CZ], az: 22, el: 2, d: 3.5 }, { t: TC + 4.3, tg: [CX + 0.05, 0.5, CZ], az: 17, el: 2, d: 3.3, e: 'lin' }]);
  shot([{ t: TC + 4.3, tg: [0.9, 1.62, 0], az: -62, el: -8, d: 3.7 }, { t: TC + 5.9, tg: [0.9, 1.66, 0], az: -57, el: -8, d: 3.4, e: 'lin' }]);
  shot([{ t: TC + 5.9, tg: [CX + 0.26, 0.6, CZ], az: 112, el: -2, d: 1.9 }, { t: TC + 6.6, tg: [CX + 0.27, 0.66, CZ], az: 110, el: -2, d: 1.85, e: 'lin' }, { t: TC + 8.1, tg: [CX + 0.22, 1.2, CZ], az: 106, el: -3, d: 2.1 }, { t: TC + 8.3, tg: [CX + 0.22, 1.21, CZ], az: 105, el: -3, d: 2.1 }]);
  shot([{ t: TC + 8.3, tg: [-2.7, 1.25, 0.3], az: 3, el: 3, d: 10.6 }, { t: TC + 10.3, tg: [-2.8, 1.25, 0.3], az: 0, el: 3, d: 10.0, e: 'lin' }]);
  shot([{ t: TC + 10.3, tg: [CX + 0.38, 1.12, CZ - 0.16], az: 98, el: 0, d: 1.55 }, { t: TC + 11.5, tg: [CX + 0.38, 1.1, CZ - 0.1], az: 92, el: 0, d: 1.45, e: 'lin' }, { t: TC + 12.2, tg: [CX + 0.3, 0.9, CZ + 0.15], az: 80, el: 2, d: 1.6 }]);
  shot([{ t: TC + 12.2, tg: [CX + 0.2, 0.82, CZ], az: 128, el: -6, d: 3.4 }, { t: DUR, tg: [CX + 0.24, 0.84, CZ - 0.04], az: 117, el: -6, d: 2.6, e: 'out' }]);

  /* ---- the cues (75-sound.js). Times are old film seconds ---- */
  const f1 = (t) => F(M1(t)), f3 = (t) => F(M3(t)), R = S_E2, B0 = S_LAND + 0.14, tFill = M3(4.5) + 0.5;
  const at = (ts, fn) => [F(ts), fn];                                                // a cue at a story time
  const CUES = [
    /* what comes down */
    at(S_NOTICE, (k, t) => k.omen(t, S_FALL - S_NOTICE)), at(S_FALL, (k, t) => k.fall(t, S_HIT - S_FALL)), at(S_HIT, (k, t) => k.impact(t)),
    at(S_RISE + 1.3, (k, t) => k.step(t, 1.3)), at(S_RISE + 2.2, (k, t) => k.step(t, 1.3)), at(S_RISE + 2.5, (k, t) => k.growl(t)), at(S_RISE + 3.1, (k, t) => k.charge(t, 0.8, 0.55)),
    /* he comes to meet it */
    at(S_LEAP - 0.02, (k, t) => k.whoosh(t, 1.3)), at(S_LAND, (k, t) => k.step(t, 1.0)), at(B0 + 0.4, (k, t) => k.step(t, 0.55)), at(B0 + 0.8, (k, t) => k.step(t, 0.55)), at(B0 + 1.2, (k, t) => k.step(t, 0.6)), at(S_STAND - 0.12, (k, t) => k.skid(t)),
    [F(S_FIGHT) - 0.78, (k, t) => k.growl(t)],
    /* the first exchange */
    [f1(0.93), (k, at) => k.whoosh(at, 0.8)], [f1(1.25), (k, at) => k.punch(at, 0.8)], [f1(1.6), (k, at) => k.punch(at, 1)], [f1(2.12), (k, at) => k.whoosh(at, 1.6, true)], [f1(2.56), (k, at) => k.whoosh(at, 0.7)],
    [f1(3.0), (k, at) => k.punch(at, 1.1, true)], [f1(3.46), (k, at) => k.step(at, 0.7)], [f1(3.52), (k, at) => k.growl(at)],
    /* on his shoulders */
    at(R + 0.5, (k, t) => k.whoosh(t, 1.5, true)), at(R + 0.56, (k, t) => k.whoosh(t, 0.9)), at(R + 0.76, (k, t) => k.punch(t, 0.7)), at(R + 1.5, (k, t) => k.step(t, 0.8)),
    at(R + 2.7, (k, t) => k.punch(t, 0.8, true)), at(R + 3.0, (k, t) => k.punch(t, 0.9, true)), at(R + 3.3, (k, t) => k.punch(t, 1.05, true)),
    at(R + 3.8, (k, t) => k.whoosh(t, 1.2, true)), at(R + 3.85, (k, t) => k.step(t, 0.9)), at(R + 4.35, (k, t) => k.step(t, 0.9)), at(R + 4.5, (k, t) => k.whoosh(t, 1.2, true)), at(R + 4.95, (k, t) => k.step(t, 0.9)), at(R + 5.2, (k, t) => k.growl(t)),
    at(R + 5.56, (k, t) => k.whoosh(t, 1.7, true)), at(R + 5.7, (k, t) => k.whoosh(t, 0.8)), at(R + 6.1, (k, t) => k.step(t, 1.1)), at(R + 6.38, (k, t) => k.step(t, 1.1)), at(R + 6.35, (k, t) => k.skid(t)), at(R + 6.85, (k, t) => k.step(t, 0.9)), at(R + 7.05, (k, t) => k.growl(t)),
    /* the last exchange, and the blow */
    [f3(3.86), (k, at) => k.whoosh(at, 1.5, true)], [f3(4.1), (k, at) => k.slam(at)], [f3(4.42), (k, at) => k.step(at, 0.7)],
    at(tFill, (k, t) => k.charge(t, F(SB) - F(tFill) - 0.03, 0.65)), [f3(5.13), (k, at) => k.step(at, 0.5)], [f3(5.25), (k, at) => k.whoosh(at, 0.9)], [TB, (k, at) => k.blow(at)], [TA, (k, at) => k.launch(at)], [TA + 0.87, (k, t) => k.burst(t)], [TC - 0.2, (k, at) => k.ting(at)],
    /* what is left of him */
    [TC, (k, at) => k.land(at)], at(G_KNEEL + 0.8, (k, t) => k.step(t, 0.5)), at(G_DROP, (k, t) => k.step(t, 0.9)), [TC + 4.5, (k, t) => k.growl(t)], at(G_UP + 1.2, (k, t) => k.step(t, 0.6)),
    [F(G_FIST) + 0.45, (k, at) => k.clench(at)], [F(G_CLAW) + 0.64, (k, at) => k.shing(at, 1)], [F(G_CLAW) + 1.27, (k, at) => k.shing(at, 1.13)],
    at(G_ROAR + 0.3, (k, t) => k.step(t, 0.6)), at(G_ROAR + 0.58, (k, t) => k.step(t, 0.6)), at(G_ROAR + 0.9, (k, t) => k.charge(t, 1.0, 0.5)), [F(G_ROAR) + 1.0, (k, at) => k.sting(at)], at(G_ROAR + 1.02, (k, t) => k.roar(t, 1.3)),
  ].sort((a, b) => a[0] - b[0]);

  /* ---- the sparks (70-fx.js) ---- */
  function particleMesh(list, glow, uT) {
    let N = 0; for (const o of list) N += o.n;
    const aO = new Float32Array(N * 4), aV = new Float32Array(N * 4), aP = new Float32Array(N * 4), aC = new Float32Array(N * 4), r = rng(glow ? 5 : 9), d = new V3(), q = new V3(); let k = 0;
    for (const o of list) for (let i = 0; i < o.n; i++, k++) {
      do { q.set(r() * 2 - 1, r() * 2 - 1, r() * 2 - 1); } while (q.lengthSq() > 1 || q.lengthSq() < 1e-3); q.normalize();
      if (o.flat !== undefined) { q.y = Math.abs(q.y) * o.flat; q.normalize(); }
      d.set(o.dir[0], o.dir[1], o.dir[2]).multiplyScalar(1 - o.cone).addScaledVector(q, o.cone); if (d.lengthSq() < 1e-6) d.copy(q); d.normalize().multiplyScalar(lerp(o.v[0], o.v[1], r()));
      const j = o.jit, s = 0.7 + r() * 0.6, c = 0.8 + r() * 0.4, life = lerp(o.life[0], o.life[1], r());
      aO.set([o.at[0] + (r() - 0.5) * 2 * j, o.at[1] + (r() - 0.5) * 2 * j * o.jy, o.at[2] + (r() - 0.5) * 2 * j, o.t + r() * o.dt], k * 4);
      if (o.inward) { const R = lerp(o.inward[0], o.inward[1], r()); aO[k * 4] = o.at[0] + q.x * R; aO[k * 4 + 1] = o.at[1] + q.y * R; aO[k * 4 + 2] = o.at[2] + q.z * R; d.copy(q).multiplyScalar(-R / life); }   // starts out there, ends here
      aV.set([d.x, d.y, d.z, life], k * 4); aP.set([o.size[0] * s, o.size[1] * s, o.g, o.drag], k * 4); aC.set([o.col[0] * c, o.col[1] * c, o.col[2] * c, o.a], k * 4);
    }
    const g = new T.InstancedBufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    g.setAttribute('aO', new T.InstancedBufferAttribute(aO, 4)); g.setAttribute('aV', new T.InstancedBufferAttribute(aV, 4)); g.setAttribute('aP', new T.InstancedBufferAttribute(aP, 4)); g.setAttribute('aC', new T.InstancedBufferAttribute(aC, 4)); g.instanceCount = N;
    const m = new T.ShaderMaterial({ uniforms: { uT, uS: G.uS, uStretch: { value: glow ? 0.03 : 0 } }, transparent: true, depthWrite: false, blending: glow ? T.AdditiveBlending : T.NormalBlending, fog: false, side: T.DoubleSide,      /* (its quads are wound backwards: drawn from both sides, or nothing of them shows) */
      vertexShader: `attribute vec4 aO, aV, aP, aC; uniform float uT, uStretch; varying vec2 vUv; varying vec4 vC; varying float vU;
        void main(){ float age = uT - aO.w, u = age / max(aV.w, 1e-3); vUv = position.xy; vC = aC; vU = clamp(u, 0.0, 1.0);
          if (age < 0.0 || u >= 1.0) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }
          float k = max(aP.w, 1e-3), e = exp(-k * age), s = (1.0 - e) / k;
          vec3 c = aO.xyz + aV.xyz * s; c.y -= 0.5 * aP.z * age * age; c.y = max(c.y, 0.015);
          vec3 vel = aV.xyz * e; vel.y -= aP.z * age;
          vec4 mv = viewMatrix * vec4(c, 1.0); vec2 vv = (viewMatrix * vec4(vel, 0.0)).xy; float sp = length(vv); vec2 dir = sp > 1e-4 ? vv / sp : vec2(0.0, 1.0);
          float size = mix(aP.x, aP.y, sqrt(vU));
          mv.xy += dir * (position.y * (size + sp * uStretch)) + vec2(-dir.y, dir.x) * (position.x * size);
          gl_Position = projectionMatrix * mv; }`,
      fragmentShader: glow
        ? 'varying vec2 vUv; varying vec4 vC; varying float vU; uniform float uS; void main(){ float a = max(1.0 - length(vUv), 0.0); a *= a; float f = 1.0 - vU; gl_FragColor = vec4(vC.rgb * (a * f * f * vC.a * uS), 1.0); }'
        : 'varying vec2 vUv; varying vec4 vC; varying float vU; uniform float uS; void main(){ float a = 1.0 - smoothstep(0.15, 1.0, length(vUv)); float f = smoothstep(0.0, 0.12, vU) * (1.0 - vU); gl_FragColor = vec4(vC.rgb * uS, a * f * vC.a); }' });
    const o = new T.Mesh(g, m); o.frustumCulled = false; o.renderOrder = glow ? 7 : 5; return o;
  }

  function buildFx(scene, H, V) {
    const uT = { value: 0 }, L = { glow: [], dust: [] }, v = new V3(), fx = {};
    const emit = (kind, o) => L[kind].push(Object.assign({ n: 10, t: 0, dt: 0, at: [0, 0, 0], dir: [0, 1, 0], cone: 1, v: [1, 3], life: [0.3, 0.6], size: [0.03, 0.03], g: 6, drag: 1.5, col: [1, 1, 1], a: 1, jit: 0.03, jy: 1 }, o, { t: CK.x(o.t || 0) }));      /* (story time -> the sparks' clock) */
    const where = (t, rig, bone, dx = 0, dy = 0, dz = 0) => { SHOW.poseS(t, 0); rig.b[bone].getWorldPosition(v); return [v.x + dx, v.y + dy, v.z + dz]; };
    const SAND = [0.9, 0.68, 0.48],      /* (the long film: was [1.02, 0.80, 0.60]. The old film never drew its dust — its quads faced away — and drawn as written it is a white wall) */
     HOT = [9, 4.2, 1.4], VIO = [5.5, 2.2, 11], WHITE = [10, 9, 8];
    const puff = (t, at, n = 8, k = 1, dir = [0, 1, 0]) => emit('dust', { t, at: [at[0], 0.06, at[2]], n, dir, cone: 0.75, flat: 0.5, v: [0.3 * k, 1.5 * k], life: [0.7, 1.5], size: [0.1 * k, 0.5 * k], g: -0.25, drag: 2.6, col: SAND, a: 0.34, jit: 0.14, jy: 0.2 });
    const hit = (t, at, n, col, sp = 1) => emit('glow', { t, at, n, cone: 1, v: [1.5 * sp, 7 * sp], life: [0.18, 0.5], size: [0.016, 0.006], g: 9, drag: 2.5, col, a: 1 });

    /* ---- the giant comes down (times are story seconds) ---- */
    const VG = [VX, 0.06, 0], CHIP = [0.2, 0.15, 0.11];
    emit('dust', { t: S_HIT, at: VG, n: 70, cone: 1, flat: 0.14, v: [4, 13], life: [1.4, 3.2], size: [0.3, 2.1], g: -0.12, drag: 2.4, col: SAND, a: 0.26, jit: 0.4, jy: 0.1 });            // a wall of dust rolling out over the paving
    emit('dust', { t: S_HIT, at: VG, n: 44, cone: 0.8, v: [3, 9.5], life: [0.7, 1.5], size: [0.03, 0.026], g: 9.8, drag: 0.4, col: CHIP, a: 1, jit: 0.3 });                              // chips of it
    emit('dust', { t: S_HIT + 0.1, dt: 0.7, at: [VX, 0.5, 0], n: 36, cone: 1, flat: 0.6, v: [0.3, 1.7], life: [3, 5.6], size: [0.5, 2.3], g: -0.08, drag: 1.6, col: SAND, a: 0.15, jit: 0.8, jy: 0.4 });   // what hangs about him while he gets up
    hit(S_HIT, [VX, 0.3, 0], 80, VIO, 1.7); hit(S_HIT, [VX, 0.3, 0], 40, WHITE, 1.3);
    emit('glow', { t: S_HIT + 0.2, dt: 4.5, at: [VX, 0.9, 0], n: 50, cone: 1, v: [0.05, 0.4], life: [1.6, 3.4], size: [0.008, 0.008], g: -0.25, drag: 0.5, col: [4, 1.8, 8], a: 0.9, jit: 1.1, jy: 0.6 });   // embers of his own light, going up
    /* ---- the fight (times are story seconds) ---- */
    const t125 = M1(1.25), t16 = M1(1.6), tKick = M1(3.0), tSlam = M3(4.1);
    puff(M1(0.95), [-1.95, 0, 0.2], 7, 0.8, [-1, 0.4, 0]);
    hit(t125, where(t125, H, 'handL', 0.08), 16, HOT); hit(t16, where(t16, H, 'handR', 0.08), 22, HOT, 1.2);
    hit(tKick, where(tKick, H, 'footL', 0.05, 0.02), 30, HOT, 1.4);
    puff(M1(3.46), [-0.3, 0, 0.2], 8, 0.9);
    const slam = where(tSlam, V, 'handL'); slam[1] = 0.06;
    emit('dust', { t: tSlam, at: slam, n: 30, cone: 1, flat: 0.35, v: [1.2, 5.2], life: [0.9, 1.9], size: [0.16, 0.95], g: -0.2, drag: 3.2, col: SAND, a: 0.4, jit: 0.2, jy: 0.2 });
    emit('dust', { t: tSlam, at: slam, n: 30, cone: 0.8, v: [2, 6.5], life: [0.6, 1.1], size: [0.022, 0.02], g: 9.8, drag: 0.4, col: [0.2, 0.15, 0.11], a: 1, jit: 0.12 });      // chips of the floor
    hit(tSlam, slam, 22, VIO, 1.1);
    puff(M3(4.42), [-2.3, 0, 0], 9, 0.9, [-1, 0.4, 0]); puff(M3(5.13), [-0.9, 0, 0], 6, 0.7); puff(M3(5.26), [-0.85, 0, 0], 9, 0.9, [-1, 0.5, 0]);
    /* ---- the fist fills ---- */
    const fist = where(M3(5.45), V, 'handL');
    emit('glow', { t: M3(4.5) + 0.5, dt: M3(5.63) - M3(4.5) - 0.5, at: fist, n: 90, inward: [0.7, 1.7], life: [0.25, 0.48], size: [0.012, 0.02], g: 0, drag: 0.001, col: VIO, a: 0.9, jit: 0 });     // drawn in from all round
    /* ---- the blow ---- */
    const B = fx.blowAt = new V3(...where(SB, V, 'handL', 0, 0.1, 0));
    emit('glow', { t: SB, at: B.toArray(), n: 80, cone: 1, v: [3, 15], life: [0.25, 0.75], size: [0.022, 0.006], g: 7, drag: 2.2, col: VIO, a: 1 });
    emit('glow', { t: SB, at: B.toArray(), n: 40, cone: 1, v: [2, 10], life: [0.3, 0.9], size: [0.018, 0.006], g: 8, drag: 2.0, col: WHITE, a: 1 });
    emit('glow', { t: SA, at: B.toArray(), n: 36, dir: [0, 1, 0], cone: 0.22, v: [14, 34], life: [0.3, 0.7], size: [0.02, 0.006], g: 2, drag: 1.2, col: WHITE, a: 1 });   // dragged up after him
    emit('dust', { t: SB + 0.004, at: [B.x, 0.06, B.z], n: 40, cone: 1, flat: 0.16, v: [3.5, 9], life: [1.0, 2.2], size: [0.2, 1.3], g: -0.15, drag: 2.6, col: SAND, a: 0.36, jit: 0.3, jy: 0.1 });
    /* ---- he goes through the cloud ---- */
    let tCloud = SA + 0.9; for (let q = SA; q < SA + 3; q += 0.005) if (H.num('p', q, 1, 0) >= CLOUD_Y) { tCloud = q; break; }
    const CL = [1.3, 1.12, 1.0], CAt = [B.x, CLOUD_Y, B.z];
    emit('dust', { t: tCloud, at: CAt, n: 46, cone: 1, flat: 0.22, v: [4, 15], life: [1.3, 2.8], size: [1.4, 6.5], g: 0, drag: 1.9, col: CL, a: 0.5, jit: 1.2, jy: 0.3 });                      // thrown outwards
    emit('dust', { t: tCloud, dt: 0.12, at: [B.x, CLOUD_Y + 1, B.z], n: 26, dir: [0, 1, 0], cone: 0.2, v: [10, 30], life: [0.8, 1.7], size: [0.7, 3.2], g: 0, drag: 1.5, col: CL, a: 0.42, jit: 0.7 });   // and dragged up after him
    hit(tCloud, CAt, 40, VIO, 3.2);
    /* ---- he has landed: the dust has not ---- */
    /* (the long film: he is seen landing now, and the landing's dust is made where that is: 79b-chapter6.js) */
    /* ---- claws ---- */
    const cl = [G_CLAW + 0.84, G_CLAW + 1.46];
    hit(cl[0], where(cl[0], H, 'handL', 0, 0.02), 9, [8, 7, 5], 0.45); hit(cl[1], where(cl[1], H, 'handR', 0, -0.02), 9, [8, 7, 5], 0.45);
    const sparks = particleMesh(L.glow, true, uT), dust = particleMesh(L.dust, false, uT); scene.add(dust, sparks);
    fx.count = sparks.geometry.instanceCount + dust.geometry.instanceCount;

    /* ---- glints and the flash of the blow: four-pointed stars that face the camera ---- */
    const quad = new T.PlaneGeometry(2, 2), stars = [];
    const star = (t0, dur, pos, s0, s1, col, rot = 0) => { const u = { uCol: { value: new T.Color(col[0], col[1], col[2]) }, uA: { value: 0 }, uS: G.uS, uSize: { value: 1 }, uRot: { value: rot } };
      const o = new T.Mesh(quad, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, fog: false,
        vertexShader: 'uniform float uSize, uRot; varying vec2 vUv; void main(){ vUv = position.xy; vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); float c = cos(uRot), s = sin(uRot); mv.xy += mat2(c, s, -s, c) * position.xy * uSize; gl_Position = projectionMatrix * mv; }',
        fragmentShader: `uniform vec3 uCol; uniform float uA, uS; varying vec2 vUv;
          void main(){ vec2 q = abs(vUv); float d = length(vUv), ray = exp(-q.y * 40.0) * max(1.0 - q.x, 0.0) + exp(-q.x * 40.0) * max(1.0 - q.y, 0.0);
            float a = (exp(-d * d * 18.0) * 1.3 + ray * ray + ray * 0.2) * max(1.0 - d, 0.0); gl_FragColor = vec4(uCol * (a * uA * uS), 1.0); }` }));
      o.frustumCulled = false; o.renderOrder = 8; o.visible = false; scene.add(o); stars.push({ o, u, t0: CK.x(t0), dur, pos, s0, s1 }); };
    star(SA - 0.002, 0.3, B, 1.4, 4.6, [9, 5, 16], 0.5); star(S_HIT - 0.01, 0.45, new V3(VX, 0.7, 0), 2.2, 8.5, [9, 5, 16], 0.5); star(tKick, 0.16, new V3(...where(tKick, H, 'footL')), 0.3, 1.1, [8, 5, 2]); star(tSlam, 0.2, new V3(slam[0], 0.25, slam[2]), 0.5, 1.9, [6, 3, 12], 0.3);
    star(tCloud - 0.01, 0.4, new V3(B.x, CLOUD_Y, B.z), 2, 8, [5, 3.4, 8], 0.4);
    star(cl[0], 0.42, () => H.b.handL.getWorldPosition(v), 0.1, 0.62, [7, 6.2, 4.4], 0.35); star(cl[1], 0.42, () => H.b.handR.getWorldPosition(v), 0.1, 0.62, [7, 6.2, 4.4], 0.35);

    /* ---- rings running out over the floor ---- */
    const rings = [];
    const ring = (t0, dur, x, z, r0, r1, col, a, add, y = 0.012) => { const u = { uCol: { value: new T.Color(col[0], col[1], col[2]) }, uA: { value: 0 }, uS: G.uS };
      const o = new T.Mesh(new T.PlaneGeometry(2, 2).rotateX(-PI / 2), new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: add ? T.AdditiveBlending : T.NormalBlending, fog: false, side: y > 1 ? T.DoubleSide : T.FrontSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3,
        vertexShader: 'varying vec2 vUv; void main(){ vUv = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: `uniform vec3 uCol; uniform float uA, uS; varying vec2 vUv; void main(){ float d = length(vUv), b = smoothstep(0.5, 0.9, d) * (1.0 - smoothstep(0.9, 1.0, d)); ${add ? 'gl_FragColor = vec4(uCol * (b * uA * uS), 1.0);' : 'gl_FragColor = vec4(uCol * uS, b * uA);'} }` }));
      o.position.set(x, y, z); o.frustumCulled = false; o.renderOrder = 4; o.visible = false; scene.add(o); rings.push({ o, u, t0: CK.x(t0), dur, r0, r1, a }); };
    ring(S_HIT, 0.85, VX, 0, 0.5, 13, [4, 2, 9], 1, true); ring(S_HIT + 0.02, 1.2, VX, 0, 0.4, 11, SAND, 0.45, false); ring(tSlam, 0.55, slam[0], slam[2], 0.3, 3.4, SAND, 0.4, false); ring(SB + 0.002, 0.7, B.x, B.z, 0.4, 9.5, [4, 2, 9], 1, true); ring(SA, 0.9, B.x, B.z, 0.3, 7, SAND, 0.42, false);
    ring(tCloud, 1.7, B.x, B.z, 1.5, 30, [1.7, 1.1, 3.4], 1, true, CLOUD_Y - 0.4); ring(tCloud + 0.04, 2.4, B.x, B.z, 1, 22, [1.5, 1.3, 1.15], 0.55, false, CLOUD_Y + 0.4);      // the hole he leaves in the cloud, seen from under it and from over it

    /* ---- the line he leaves going up, and the air going past him ---- */
    const ribbon = (col) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(new Float32Array(12), 3)); g.setAttribute('uv', new T.BufferAttribute(new Float32Array([-1, 0, 1, 0, 1, 1, -1, 1]), 2)); g.setIndex([0, 1, 2, 0, 2, 3]);
      const u = { uA: { value: 0 }, uS: G.uS, uCol: { value: new V3(col[0], col[1], col[2]) } }, o = new T.Mesh(g, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false,
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: 'uniform float uA, uS; uniform vec3 uCol; varying vec2 vUv; void main(){ float x = max(1.0 - abs(vUv.x), 0.0); gl_FragColor = vec4(uCol * (x * x * x * mix(0.2, 1.0, vUv.y * vUv.y) * uA * uS), 1.0); }' }));
      o.frustumCulled = false; o.renderOrder = 6; o.visible = false; scene.add(o);
      const sd = new V3(), up = new V3(0, 1, 0);
      return { o, show(on) { o.visible = on; return on; },
        set(a, b, wa, wb, alpha, camera) {                                               // from a (faint, wa wide) to b (bright, wb wide), turned to face the camera
          sd.subVectors(camera.position, b).cross(up); sd.y = 0; if (sd.lengthSq() < 1e-6) sd.set(1, 0, 0); sd.normalize(); const p = g.attributes.position;
          p.setXYZ(0, a.x - sd.x * wa, a.y, a.z - sd.z * wa); p.setXYZ(1, a.x + sd.x * wa, a.y, a.z + sd.z * wa); p.setXYZ(2, b.x + sd.x * wb, b.y, b.z + sd.z * wb); p.setXYZ(3, b.x - sd.x * wb, b.y, b.z - sd.z * wb); p.needsUpdate = true; u.uA.value = alpha; } };
    };
    const trail = ribbon([5.0, 3.4, 8.0]), bolt = ribbon([7.0, 3.6, 12.0]), boltTop = new V3(VX, 330, 0), vp = new V3();
    const NS = 150, sg = new T.InstancedBufferGeometry(), sr = rng(31), sa = new Float32Array(NS * 4); for (let i = 0; i < NS * 4; i++) sa[i] = sr();
    sg.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); sg.setIndex([0, 1, 2, 0, 2, 3]); sg.setAttribute('aS', new T.InstancedBufferAttribute(sa, 4)); sg.instanceCount = NS;
    const lineU = { uC: { value: new V3() }, uV: { value: 0 }, uA: { value: 0 }, uS: G.uS }, lines = new T.Mesh(sg, new T.ShaderMaterial({ uniforms: lineU, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false,
      vertexShader: `attribute vec4 aS; uniform vec3 uC; uniform float uV; varying vec2 vUv; varying float vA;
        void main(){ float ang = aS.x * 6.2831853, rad = mix(1.3, 8.0, aS.y), H = 30.0, y = mod(aS.w * H - uC.y * mix(0.55, 1.25, aS.z), H) - H * 0.5;
          vec3 c = uC + vec3(cos(ang) * rad, y, sin(ang) * rad), side = cross(vec3(0.0, 1.0, 0.0), cameraPosition - c); side /= max(length(side), 1e-3);
          vec3 p = c + side * (position.x * mix(0.012, 0.04, aS.y)) + vec3(0.0, position.y * mix(1.0, 3.6, aS.z) * clamp(uV / 30.0, 0.12, 1.6), 0.0);
          vUv = position.xy; vA = 1.0 - abs(y) / (H * 0.5); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
      fragmentShader: 'uniform float uA, uS; varying vec2 vUv; varying float vA; void main(){ float a = max(1.0 - abs(vUv.x), 0.0) * max(1.0 - vUv.y * vUv.y, 0.0) * vA * uA; gl_FragColor = vec4(vec3(3.0, 2.3, 1.8) * (a * uS), 1.0); }' }));
    lines.frustumCulled = false; lines.renderOrder = 6; lines.visible = false; scene.add(lines); fx.lines = lines;

    const hp = new V3();
    fx.update = (tl, camera) => {      /* tl: the sequence's own time */
      const t = CK.story(tl), tx = CK.fx(tl); uT.value = tx;      /* sparks, stars and rings on their own clock (tx); what follows a body, on the story's (t) */
      for (const s of stars) { const u = (tx - s.t0) / s.dur, on = u >= 0 && u < 1; s.o.visible = on; if (!on) continue; s.o.position.copy(typeof s.pos === 'function' ? s.pos() : s.pos); s.u.uSize.value = lerp(s.s0, s.s1, EASE.out3(u)); s.u.uA.value = (1 - u) * (1 - u) * Math.min(1, u * 14); }
      for (const r of rings) { const u = (tx - r.t0) / r.dur, on = u >= 0 && u < 1; r.o.visible = on; if (!on) continue; const R = lerp(r.r0, r.r1, EASE.out3(u)); r.o.scale.set(R, 1, R); r.u.uA.value = r.a * (1 - u) * (1 - u); }
      /* (the long film, request 23) astride the giant, his hands HOLD the horns: palm against the outside, fingers round the front (68-moves.js: hornGrip). The keys alone (HORN) have the wrist inside the horn.
         The right hand is off its horn for the three blows on the crown. */
      { const R0 = S_E2, on = sstep(R0 + 1.36, R0 + 1.5, t), off = 1 - sstep(R0 + 5.52, R0 + 5.62, t); if (on * off > 0) { hornGrip(H, V, 'L', on * off); hornGrip(H, V, 'R', (on * (1 - sstep(R0 + 2.5, R0 + 2.6, t)) + sstep(R0 + 3.42, R0 + 3.55, t)) * off); } }
      H.b.pelvis.getWorldPosition(hp);
      const ut = (t - SA) / 3.4;
      if (trail.show(ut >= 0 && ut < 1 && t < SC)) { const far = camera.position.distanceTo(fx.blowAt); trail.set(fx.blowAt, hp, Math.max(0.1, far * 0.0035), Math.max(0.34, far * 0.006), Math.pow(1 - ut, 1.3), camera); }   // seen from far off it is still a line
      const ub = (t - S_HIT) / 0.75;                                                    // the line the giant draws coming down: it stands a moment after he has landed
      if (bolt.show(t > S_FALL - 0.25 && ub < 1)) { V.b.pelvis.getWorldPosition(vp); if (ub > 0) vp.y = 0.05; bolt.set(boltTop, vp, 0.5, ub > 0 ? 0.55 * (1 - ub) + 0.05 : 0.6, ub > 0 ? Math.pow(1 - ub, 1.4) : 1.5, camera); }
      const fly = t > SA && t < SC; lines.visible = fly;
      if (fly) { const y0 = H.num('p', tl - 0.02, 1, 0), y1 = H.num('p', tl + 0.02, 1, 0), vy = Math.abs(y1 - y0) / 0.04;      /* (the long film: the air goes past him coming down as well) */ lineU.uC.value.copy(hp); lineU.uV.value = vy; lineU.uA.value = sat(vy / 16) * sstep(SA, SA + 0.12, t) * 0.9; }
    };
    /* ---- what the screen itself does: these run on the sequence's time ---- */
    const fSlam = CK.f(tSlam), fKick = CK.f(tKick), fHit = CK.f(S_HIT), fB = CK.f(SB), fA = CK.f(SA);
    fx.shake = (t) => 0.05 * pulse(t, fSlam, 0.5) + 0.02 * pulse(t, fKick, 0.22) + 0.035 * (t >= fB && t < fA ? 1 : 0) + 0.2 * pulse(t, fA, 0.8) + 0.22 * pulse(t, fHit, 0.9);
    fx.flash = (t) => 0.55 * pulse(t, fB - 0.02, 0.06) + 0.42 * pulse(t, fA - 0.02, 0.4) + 0.16 * pulse(t, fSlam, 0.18) + 0.5 * pulse(t, fHit - 0.02, 0.3);
    fx.ink = (t) => (t >= fB + 0.03 && t < fA - 0.02 ? 1 : 0);
    return fx;
  }

  const fx = buildFx(grp, H, V);
  return { KH, KV, SHOTS, CUES, fx, CK, P, F, M1, M3, stateAt, seg, placed, HOLD: heroKeys.OLD, VOLD: villainKeys.OLD, m: marks };
}
