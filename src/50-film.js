/* ------------------------------------------------------------------ the film: a row of sequences, each with its own clock, its own place, light, cast, camera and sound.
   Nothing in a sequence knows what time the film has reached, so lengths can change (a line re-recorded, a beat added) and everything after simply moves along. */
const Wd = (x, y, z) => ({ s: 'w', v: [x, y, z] }), Sp = (s, x, y, z) => ({ s, v: [x, y, z] });
const FILM = { seqs: [], dur: 0, chapters: [], lines: [], cues: [], cast: {} };
const VOX = window.MANTHER_VOX || {};                                                // every recorded line: { d: seconds, e: loudness thirty times a second as digits, a: the sound itself }
const voxDur = (id) => (VOX[id] ? VOX[id].d : 2);

/* sequence({ id, dur, place, look, chapter, cast: { name: keys }, cam(shot), lines: [[at, id, opt]], cues: [[at, fn]], update(tl, amb, ctx), fx }) */
function sequence(o) { if (o.slow) slowed(o); FILM.seqs.push(o); return o; }
/* Slow motion. o.slow = [[a, b, k], …], in the sequence's own time: what its tracks do between a and b takes k times as long on the screen. The film's clock runs on as ever; the sequence's bodies, camera, shake and
   update() are given the slowed time (o.warp: time on the screen -> the sequence's own), so nothing in a sequence need know. What is written in the sequence's time but belongs to the film's clock is moved here to match:
   how long it is, where its lines and its cues come, and its beds. (o.out: the sequence's own time -> time on the screen.) */
function slowed(o) {
  const S = o.slow.slice().sort((p, q) => p[0] - q[0]);
  const out = (x) => { let y = x; for (const [a, b, k] of S) y += (k - 1) * Math.max(0, Math.min(x, b) - a); return y; };
  const inn = (y) => { let x0 = 0, y0 = 0; for (const [a, b, k] of S) { const ya = y0 + (a - x0); if (y <= ya) return x0 + (y - y0); const yb = ya + (b - a) * k; if (y <= yb) return a + (y - ya) / k; x0 = b; y0 = yb; } return x0 + (y - y0); };
  o.warp = inn; o.out = out; o.dur = out(o.dur);
  if (o.lines) o.lines = o.lines.map((l) => [out(l[0])].concat(l.slice(1))); if (o.cues) o.cues = o.cues.map((c) => [out(c[0]), c[1]]);
  if (o.bed) { const bd = o.bed; o.bed = (y) => bd(inn(y)); }
}

// a camera track for one sequence. A shot's first key is a cut and says everything; `on` names who it follows (with fw as the weight), `sh` where shadows are kept sharp: [x, y, z, radius]
function camTrack(build) {
  const K = [], tr = new Track(), follow = [], shade = [];
  const shot = (keys) => {
    const k0 = keys[0] = Object.assign({ fw: 0, fov: 34, fr: 0, roll: 0 }, keys[0], { e: 'hold' });
    if (k0.on) follow.push({ t: k0.t, on: k0.on, bone: k0.bone || 'pelvis', oy: k0.oy === undefined ? 0.1 : k0.oy }); if (k0.sh) shade.push({ t: k0.t, v: k0.sh });
    for (const k of keys) { const c = Object.assign({}, k); delete c.on; delete c.bone; delete c.oy; delete c.sh; K.push(c); }
  };
  build(shot);
  K.sort((a, b) => a.t - b.t || (a.e === 'hold' ? 1 : 0) - (b.e === 'hold' ? 1 : 0));        // where one shot ends as the next begins, the cut comes last
  tr.keys(K); tr.cuts = K.filter((k) => k.e === 'hold').map((k) => k.t); tr.follow = follow; tr.shade = shade;
  tr.pick = (list, t) => { let r = null; for (const f of list) if (f.t <= t) r = f; return r; };
  return tr;
}

// once every sequence has been declared: give each its place on the film's clock, and turn its lists into tracks
function layoutFilm(cast) {
  let t = 0; FILM.cast = cast; FILM.lines = []; FILM.cues = []; FILM.chapters = [];
  for (const s of FILM.seqs) {
    s.t0 = t; t += s.dur; s.t1 = t; s.tr = {};
    for (const name in (s.cast || {})) { const R = cast[name]; if (!R) throw new Error('nobody called ' + name); R.keys(s.cast[name]); s.tr[name] = { ch: R.ch, cuts: s.cast[name].filter((k) => k.e === 'hold' && k.t > 0).map((k) => k.t) }; }
    s.camT = camTrack(s.cam);
    if (s.chapter) FILM.chapters.push({ title: s.chapter, t: s.t0, n: s.chapterN });
    for (const [at, id, opt] of (s.lines || [])) { const o = opt || {}, rate = o.rate || 1; FILM.lines.push(Object.assign({ id, t0: s.t0 + at, d: voxDur(id) / rate, rate, seq: s, who: (VOX[id] && VOX[id].w) || '', text: (VOX[id] && VOX[id].t) || '' }, o)); }
    for (const [at, fn] of (s.cues || [])) FILM.cues.push([s.t0 + at, fn]);
  }
  FILM.lines.sort((a, b) => a.t0 - b.t0); FILM.cues.sort((a, b) => a[0] - b[0]); FILM.dur = t;
  for (const name in cast) cast[name].ch = {};
}
let _si = 0;
function seqAt(t) {                                                                  // which sequence the film is in at t
  const L = FILM.seqs; if (_si >= L.length) _si = 0;
  while (_si > 0 && t < L[_si].t0) _si--; while (_si < L.length - 1 && t >= L[_si].t1) _si++;
  return L[_si];
}
// how wide a line has its speaker's mouth at film time t (0..1), from the loudness the build measured
function voxLevel(line, t) {
  const v = VOX[line.id]; if (!v || !v.e) return 0; const x = (t - line.t0) * line.rate * 30, i = Math.floor(x); if (i < 0 || i >= v.e.length - 1) return 0;
  return lerp(v.e.charCodeAt(i) - 48, v.e.charCodeAt(i + 1) - 48, x - i) / 9;
}

const pulse = (t, t0, dur) => (t < t0 || t > t0 + dur ? 0 : Math.pow(1 - (t - t0) / dur, 2));

/* ---- helpers for writing keys ---- */
const seg = (list, m) => list.map((k) => Object.assign({}, k, { t: typeof m === 'function' ? m(k.t) : k.t + m }));
// the root thrown from a to b in T seconds, rising h above the straight line between them: n straight pieces of a parabola
function arc(t0, T_, a, b, h, n = 8, extra) {
  const out = []; for (let i = 0; i <= n; i++) { const u = i / n; out.push(Object.assign({ t: t0 + T_ * u, e: 'lin', p: [lerp(a[0], b[0], u), lerp(a[1], b[1], u) + h * 4 * u * (1 - u), lerp(a[2], b[2], u)] }, extra ? extra(u) : null)); }
  return out;
}
// a body in free fall from a to b: the drop follows gravity (slow at first), the drift across is even
function drop(t0, T_, a, b, n = 6, v0 = 0.25) {
  const out = []; for (let i = 0; i <= n; i++) { const u = i / n, f = v0 * u + (1 - v0) * u * u; out.push({ t: t0 + T_ * u, e: 'lin', p: [lerp(a[0], b[0], u), lerp(a[1], b[1], f), lerp(a[2], b[2], u)] }); }
  return out;
}
