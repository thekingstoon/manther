(function main() {
  const $ = (id) => document.getElementById(id), canvas = $('c'), load = $('load'), body = document.body;
  let dead = false;
  const fail = (msg) => { dead = true; load.className = 'err'; load.textContent = msg; body.classList.remove('on'); canvas.classList.remove('on'); SND.hush(); SND.bed(false, 0); };   // and the film, sound included, stops there
  let renderer;
  try {
    renderer = new T.WebGLRenderer({ canvas, antialias: false, alpha: false, stencil: false, powerPreference: 'high-performance' });
    if (!renderer.capabilities.isWebGL2) throw new Error('no WebGL 2');
  } catch (e) { fail('This film is drawn live in 3D and needs WebGL 2, which this browser or device is not offering right now.'); return; }
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); fail('The graphics context was lost. Reload the page to bring the film back.'); });
  requestAnimationFrame(() => setTimeout(() => { try { start(); } catch (e) { console.error(e); fail('Something broke while building the scene: ' + (e && e.message || e)); } }, 20));   // let the loading line paint first

  function start() {
    const tm = { t0: performance.now() }, mark = (k) => { tm[k] = Math.round(performance.now() - tm.t0); };
    // what this GPU will really render into: half-float if it can, multisampled if it can
    const gl = renderer.getContext(), fboOK = (type, samples) => {
      const rt = new T.WebGLRenderTarget(8, 8, { type, samples }); let ok = false;
      try { renderer.setRenderTarget(rt); ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE; } catch (e) { ok = false; }
      renderer.setRenderTarget(null); rt.dispose(); return ok;
    };
    const hdr = !/[?&]ldr\b/.test(location.search) && (renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float')) && fboOK(T.HalfFloatType, 0), type = hdr ? T.HalfFloatType : T.UnsignedByteType;
    const msaa = fboOK(type, 4);
    // Lit surfaces are capped well below what a half-float pixel holds. Without float targets the picture is kept at 0.4x in 8 bits, so highlights up to 2.5 survive, and the grade scales it back.
    const S = hdr ? 1 : 0.4; G.uS = { value: S }; G.renderer = renderer;
    if (!/min\( gl_FragColor/.test(T.ShaderChunk.opaque_fragment)) T.ShaderChunk.opaque_fragment += '\n\tgl_FragColor.rgb = min( gl_FragColor.rgb, vec3( 100.0 ) )' + (hdr ? '' : ' * 0.4') + ';\n';
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap; renderer.toneMapping = T.NoToneMapping; renderer.info.autoReset = false;
    buildTextures(); buildStone(); mark('textures');
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(34, 1, 0.08, 1500);
    const W = buildWorld(scene, hdr), PL = {}; for (const n of ['ring', 'oasis', 'shrine', 'title', 'hangar', 'studio']) { PL[n] = new T.Group(); PL[n].visible = false; scene.add(PL[n]); }
    const ring = buildRing(PL.ring), oasis = buildOasis(PL.oasis), shrine = buildShrine(PL.shrine), title = buildTitle(PL.title); mark('set');
    const cast = buildCast(); for (const n in cast) { scene.add(cast[n].root, cast[n].skin); cast[n].skin.visible = false; }
    buildFilm({ cast, ring, oasis, shrine, title, PL, W }); layoutFilm(cast); mark('cast');
    W.prepare([...new Set(FILM.seqs.map((s) => s.look))]); mark('looks');
    const DUR = FILM.dur, reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
    const WHO = { MANNY: 'manny', PIP: 'pip', 'NANA BO': 'nana', BRAK: 'brak', GRIMHORN: 'grim' };

    // quality ladder: drops a rung whenever frames stay slow
    const LADDER = [{ dpr: 1.5, k: 1, aa: 4, sh: 2048, mp: 3.4 }, { dpr: 1.25, k: 1, aa: 4, sh: 2048, mp: 2.4 }, { dpr: 1, k: 1, aa: 2, sh: 2048, mp: 1.7 }, { dpr: 1, k: 0.75, aa: 0, sh: 1024, mp: 1.1 }, { dpr: 1, k: 0.6, aa: 0, sh: 1024, mp: 0.7 }];
    if (!msaa) for (const L of LADDER) L.aa = 0;
    let rung = (window.matchMedia && matchMedia('(pointer: coarse)').matches) ? 1 : 0, locked = false;
    const rtMain = new T.WebGLRenderTarget(4, 4, { type, samples: LADDER[rung].aa });
    if (!hdr) rtMain.texture.colorSpace = T.SRGBColorSpace;                         // 8-bit fallback: keep the precision in the shadows
    const bloom = makeBloom(type);
    const grade = makeGrade(rtMain, bloom, hdr, S);
    // where the viewer stopped, if this browser will keep it
    const KEY = 'manther.t', save = () => { try { localStorage.setItem(KEY, t.toFixed(1)); } catch (e) { /* no storage here: nothing is kept */ } };

    /* ---- the film's clock ---- */
    const bPlay = $('bPlay'), bSpeed = $('bSpeed'), bSnd = $('bSnd'), bHome = $('bHome'), seek = $('seek'), clock = $('clock'), hint = $('hint');
    const SPEEDS = [1, 0.5, 0.25];
    let t = 0, amb = 0, playing = false, started = false, ended = false, speed = 1, scrub = false, held = false, frames = 0;
    seek.max = DUR.toFixed(2);
    const LASTQ = FILM.seqs[FILM.seqs.length - 1];
    const NEXTCH = (() => { for (let i = 1; i <= 7; i++) if (!FILM.chapters.find((x) => x.n === i)) return i; return 0; })();      /* the first chapter that is not built yet (0: all of them are) */
    const sync = () => {
      body.classList.toggle('playing', playing); body.classList.toggle('ended', ended); body.classList.toggle('started', started);
      bPlay.setAttribute('aria-label', playing ? 'Pause' : ended ? 'Play again' : 'Play');
      hint.textContent = ended && !playing ? (LASTQ.next ? 'to be continued · ' + LASTQ.next : NEXTCH ? 'to be continued · chapter ' + NEXTCH + ' comes next' : 'the end') : 'drag to rotate · scroll or pinch to zoom';      /* (next: the film's last sequence can say what is still to come of its own chapter) */
    };
    const play = () => { if (t >= DUR - 1e-3) t = 0; ended = false; started = true; playing = true; SND.wake(); sync(); };
    const pause = () => { playing = false; SND.hush(); sync(); save(); };
    const toggle = () => (playing ? pause() : play());
    const seekTo = (x) => { t = clamp(x, 0, DUR); ended = t >= DUR - 1e-3; if (ended) playing = false; started = true; SND.hush(); sync(); };
    const replay = () => { t = 0; play(); };
    const setSpeed = (v) => { speed = v; bSpeed.textContent = v === 1 ? '1×' : v === 0.5 ? '½×' : '¼×'; bSpeed.setAttribute('aria-label', 'Playback speed: ' + (v === 1 ? 'full' : v === 0.5 ? 'half' : 'quarter')); };
    const setSound = (on) => { bSnd.setAttribute('aria-pressed', on); SND.mute(!on); };
    const used = () => body.classList.add('used');
    $('big').addEventListener('click', () => { play(); try { canvas.focus({ preventScroll: true }); } catch (e) { /* focus is a nicety */ } }); bPlay.addEventListener('click', toggle);
    bSpeed.addEventListener('click', () => setSpeed(SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length]));
    bSnd.addEventListener('click', () => { setSound(bSnd.getAttribute('aria-pressed') !== 'true'); SND.wake(); });
    // full screen, where the browser (and whatever frame the page sits in) allows it; otherwise the button never shows
    const bFull = $('bFull'), de = document.documentElement, fsEl = () => document.fullscreenElement || document.webkitFullscreenElement || null;
    const boxed = window.self !== window.top && String(window.origin) === 'null';      // a sandboxed preview frame: full screen is not on offer there, and merely asking makes Safari complain in the console
    const fsOK = !boxed && !!(document.fullscreenEnabled || document.webkitFullscreenEnabled) && !!(de.requestFullscreen || de.webkitRequestFullscreen);
    const full = () => { if (!fsOK) return; try { const pr = fsEl() ? (document.exitFullscreen || document.webkitExitFullscreen).call(document) : (de.requestFullscreen || de.webkitRequestFullscreen).call(de); if (pr && pr.catch) pr.catch(() => { /* refused: stay as we are */ }); } catch (e) { /* refused */ } };
    if (fsOK) {
      const fsSync = () => { const on = !!fsEl(); body.classList.toggle('full', on); bFull.setAttribute('aria-label', on ? 'Leave full screen' : 'Full screen'); };
      bFull.hidden = false; bFull.addEventListener('click', full); document.addEventListener('fullscreenchange', fsSync); document.addEventListener('webkitfullscreenchange', fsSync);
    }
    seek.addEventListener('pointerdown', () => { scrub = true; held = playing; if (playing) pause(); });
    seek.addEventListener('input', () => { seekTo(+seek.value); });
    const release = () => { if (!scrub) return; scrub = false; if (held && t < DUR - 1e-3) play(); held = false; };
    seek.addEventListener('change', release); seek.addEventListener('pointerup', release); seek.addEventListener('pointercancel', release);

    /* ---- chapters, and subtitles ---- */
    const bCh = $('bCh'), menu = $('menu'), bCC = $('bCC'), sub = $('sub'); let subOn = true, subNow = '';
    const ALL = ['Opening', 'The Smallest Monkey', 'The Ring', 'Claws', 'The Leap', 'The Night Before', 'Grimhorn', 'Home'];
    ALL.forEach((name, i) => { const c = FILM.chapters.find((x) => x.n === i), b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'menuitem');
      b.innerHTML = '<i>' + (i ? i : '') + '</i><span></span><em></em>'; b.children[1].textContent = name; b.children[2].textContent = c ? fmtT(c.t) : 'not built yet'; b.disabled = !c;
      if (c) b.addEventListener('click', () => { seekTo(c.t); play(); openMenu(false); }); menu.appendChild(b); });
    function fmtT(x) { const s = Math.floor(x + 1e-6); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
    const openMenu = (on) => { menu.hidden = !on; bCh.setAttribute('aria-expanded', on); };
    bCh.addEventListener('click', () => openMenu(menu.hidden)); document.addEventListener('pointerdown', (e) => { if (!menu.hidden && !menu.contains(e.target) && e.target !== bCh && !bCh.contains(e.target)) openMenu(false); });
    { const marks = $('marks'); for (const c of FILM.chapters) if (c.t > 0) { const m = document.createElement('i'); m.style.left = (c.t / DUR * 100).toFixed(3) + '%'; marks.appendChild(m); } }
    const setCC = (on) => { subOn = on; bCC.setAttribute('aria-pressed', on); sub.hidden = !on || !subNow; };
    bCC.addEventListener('click', () => setCC(!subOn));
    $('clockEnd').textContent = ' / ' + fmtT(DUR);

    /* ---- the camera: each shot's framing, with whatever turn the viewer has added on top. The turn carries across cuts ---- */
    const user = { az: 0, el: 0, zm: 0, azT: 0, elT: 0, zmT: 0 }, tg = new V3(), look = new V3(), _v = new V3(), ZMIN = Math.log(0.4), ZMAX = Math.log(2.6);
    let over = null, fovLock = 0, cur = null, fovNow = 0;
    const baseEl = () => { const q = seqAt(started ? t : POSTER), tq = (started ? t : POSTER) - q.t0; return q.camT.num('el', q.warp ? q.warp(tq) : tq) * DEG; };
    function placeCamera(q, tl) {
      const C = q.camT; let az, el, d;
      if (over) { tg.copy(over.tg); az = over.az; el = over.el; d = over.d; }
      else {
        C.vec('tg', tl, tg, 0, 1, 0); const fw = C.num('fw', tl, 0, 0), fo = fw > 0 ? C.pick(C.follow, tl) : null;
        if (fo && cast[fo.on]) { cast[fo.on].wp(fo.bone, _v); _v.y += fo.oy; tg.lerp(_v, fw); }
        az = C.num('az', tl) * DEG + user.az; el = clamp(C.num('el', tl) * DEG + user.el, -1.45, 1.45); d = C.num('d', tl, 0, 6) * Math.exp(user.zm);
        if (q.place === 'ring' && C.num('fr', tl, 0, 0) < 0.5) {                      // in the Ring: never out among the pillars, unless well above them
          const ce = Math.cos(el), ux = ce * Math.sin(az), uz = ce * Math.cos(az), uy = Math.sin(el), a = ux * ux + uz * uz, b = 2 * (tg.x * ux + tg.z * uz), c = tg.x * tg.x + tg.z * tg.z - CAM_R * CAM_R;
          if (a > 1e-6 && c < 0) { const s = (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a), k = sstep(7.5, 11, tg.y + s * uy); d = Math.min(d, s + k * k * 80); }
        }
      }
      const ce = Math.cos(el), floor = over ? -1e9 : C.num('floor', tl, 0, 0.14);
      camera.position.set(tg.x + d * ce * Math.sin(az), Math.max(floor, tg.y + d * Math.sin(el)), tg.z + d * ce * Math.cos(az));     // and never under the floor
      look.copy(tg);
      const A = reduce || over || !q.shake ? 0 : q.shake(tl);
      if (A > 0) { camera.position.x += A * n1(tl * 23, 1); camera.position.y += A * n1(tl * 27, 2); camera.position.z += A * n1(tl * 25, 3); look.x += A * 0.7 * n1(tl * 21, 4); look.y += A * 0.7 * n1(tl * 29, 5); }
      camera.lookAt(look);
      const f0 = C.num('fov', tl, 0, 34), fv = fovLock || clamp(2 * Math.atan(Math.tan(f0 / 2 * DEG) * Math.max(1, 1.3 / camera.aspect)) / DEG, f0, 78);     // a tall screen sees wider
      if (Math.abs(fv - fovNow) > 1e-3) { fovNow = camera.fov = fv; camera.updateProjectionMatrix(); }
      const sh = C.pick(C.shade, tl); if (sh) W.shadow(sh.v[0], sh.v[1], sh.v[2], sh.v[3]);
    }
    const ptr = new Map(); let moved = 0, downAt = 0, pinch = 0;
    canvas.addEventListener('pointerdown', (e) => {
      if (e.button > 0) return;
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* a pointer that is already gone */ }
      ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); pinch = 0; canvas.classList.add('drag');
      if (ptr.size === 1) { moved = 0; downAt = performance.now(); } else moved = 99;
    });
    canvas.addEventListener('pointermove', (e) => {
      const p = ptr.get(e.pointerId); if (!p) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
      if (ptr.size === 1) { moved += Math.abs(dx) + Math.abs(dy); if (moved <= 5) return; const k = TAU / Math.max(320, window.innerHeight) * 0.8, be = baseEl(); user.azT -= dx * k; user.elT = clamp(user.elT + dy * k, -1.45 - be, 1.45 - be); used(); }
      else if (ptr.size === 2) { const q = [...ptr.values()], dist = Math.hypot(q[0].x - q[1].x, q[0].y - q[1].y); if (pinch > 0 && dist > 0) user.zmT = clamp(user.zmT - Math.log(dist / pinch), ZMIN, ZMAX); pinch = dist; used(); }
    });
    const lift = (e) => { if (!ptr.has(e.pointerId)) return; ptr.delete(e.pointerId); pinch = 0; if (ptr.size) return; canvas.classList.remove('drag'); if (e.type === 'pointerup' && moved <= 5 && performance.now() - downAt < 450) toggle(); };   // a plain click or tap is play / pause, as on any video
    canvas.addEventListener('pointerup', lift); canvas.addEventListener('pointercancel', lift);
    canvas.addEventListener('wheel', (e) => { e.preventDefault(); user.zmT = clamp(user.zmT + e.deltaY * (e.deltaMode === 1 ? 0.05 : 0.0016), ZMIN, ZMAX); used(); }, { passive: false });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    const home = () => { const w = (x) => Math.atan2(Math.sin(x), Math.cos(x)); user.az = w(user.az); user.azT = user.elT = user.zmT = 0; };
    bHome.addEventListener('click', home);
    const turn = (da, de, dz) => { const be = baseEl(); user.azT += da; user.elT = clamp(user.elT + de, -1.45 - be, 1.45 - be); user.zmT = clamp(user.zmT + dz, ZMIN, ZMAX); used(); };
    window.addEventListener('keydown', (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key, tag = e.target && e.target.tagName, onSeek = e.target === seek, on = (f) => { f(); e.preventDefault(); };
      if (k === ' ' || k === 'k' || k === 'Enter') { if (tag === 'BUTTON') return; on(toggle); }
      else if (k === 'r') on(replay); else if (k === 'm') on(() => bSnd.click()); else if (k === 'c') on(() => bCC.click()); else if (k === 's') on(() => bSpeed.click()); else if (k === 'h') on(home); else if (k === 'f') { if (fsOK) on(full); }
      else if (k === 'j') on(() => seekTo(t - 1)); else if (k === 'l') on(() => seekTo(t + 1));
      else if (k === ',') on(() => { pause(); seekTo(t - 1 / 30); }); else if (k === '.') on(() => { pause(); seekTo(t + 1 / 30); });
      else if (k === '+' || k === '=') on(() => turn(0, 0, -0.12)); else if (k === '-' || k === '_') on(() => turn(0, 0, 0.12));
      else if (onSeek) return;
      else if (k === 'ArrowLeft') on(() => turn(-0.14, 0, 0)); else if (k === 'ArrowRight') on(() => turn(0.14, 0, 0));
      else if (k === 'ArrowUp') on(() => turn(0, 0.1, 0)); else if (k === 'ArrowDown') on(() => turn(0, -0.1, 0));
      else if (k === 'Home') on(home);
    });

    /* ---- sizing ---- */
    function resize() {
      const L = LADDER[rung], w = Math.max(2, window.innerWidth), h = Math.max(2, window.innerHeight), dpr = Math.min(Math.min(window.devicePixelRatio || 1, L.dpr) * L.k, Math.sqrt(L.mp * 1e6 / (w * h)));
      renderer.setPixelRatio(dpr); renderer.setSize(w, h, false);
      const Wp = Math.max(2, Math.round(w * dpr)), Hh = Math.max(2, Math.round(h * dpr));
      if (rtMain.samples !== L.aa) { rtMain.dispose(); rtMain.samples = L.aa; }
      rtMain.setSize(Wp, Hh); bloom.setSize(Wp, Hh);
      const sh = G.sun.shadow; if (sh.mapSize.x !== L.sh) { sh.mapSize.set(L.sh, L.sh); if (sh.map) { sh.map.dispose(); sh.map = null; } }
      camera.aspect = w / h; fovNow = 0; camera.updateProjectionMatrix();
      const u = grade.material.uniforms; u.uAspect.value = camera.aspect; u.uRes.value.set(Wp, Hh);
    }
    window.addEventListener('resize', resize); resize();

    /* ---- flat-lit inspection (not reachable from the page itself) ---- */
    let flat = false; const studio = new T.Group(), own = [];
    studio.add(new T.HemisphereLight(0xffffff, 0x777777, 2.2)); { const dl = new T.DirectionalLight(0xffffff, 2.6); dl.position.set(3, 6, 4); studio.add(dl); }
    studio.visible = false; scene.traverse((o) => { if (o.isLight) own.push(o); }); scene.add(studio);

    /* ---- loop ---- */
    let last = performance.now(), frozen = false, halted = false, slow = 0, warm = 0, tPrev = 0, saved = 0;
    document.addEventListener('visibilitychange', () => { last = performance.now(); slow = 0; warm = 0; if (document.visibilityState !== 'visible') { SND.hush(); SND.bed(false, t); save(); } });
    const eyeK = hdr ? 2.3 : 1.2, fmt = fmtT;
    let shown = -1;
    const POSTER = (() => { const s = FILM.seqs.find((s) => s.posterAt !== undefined); return s.t0 + s.posterAt; })(), SETS = { ring, oasis, shrine, title }; let act = [];                  // what the page shows before the film has been started: flat on his back in the sand, the leaf on his face
    const fxs = { flash: 0, fade: 0, rip: 0, mist: 0, ink: 0, hit: null };      /* (ink: the frames a blow lands on, drawn in ink; hit: where it landed, in the world) */
    function update() {
      const tReal = t; if (!started) t = POSTER;
      const q = seqAt(Math.min(t, DUR - 1e-4)), tl = q.warp ? q.warp(t - q.t0) : t - q.t0;      /* (warp: a sequence with slow motion in it: 50-film, slowed) */
      if (q !== cur) {                                                               // into another sequence: its place, its cast, its tracks
        cur = q; for (const n in PL) PL[n].visible = n === q.place; for (const s of FILM.seqs) { if (s.fxG) s.fxG.visible = false; if (s.also) for (const g of s.also) g.visible = false; }
        if (q.fxG) q.fxG.visible = true; if (q.also) for (const g of q.also) g.visible = true; oasis.bridge(0);      /* (fxG: things of this sequence alone; also: set pieces it shares with others. The bridge is up unless the sequence says otherwise, every frame) */
        act = []; for (const n in cast) { const on = !!q.tr[n], R = cast[n]; R.skin.visible = on; if (on) { R.ch = q.tr[n].ch; R.cuts = q.tr[n].cuts; act.push(R); } }
        const late = (R) => (R.carry && (!R.carrySeq || R.ch.ride) ? 1 : 0); act.sort((a, b) => late(a) - late(b));      // whoever can be carried is posed after whoever carries (carrySeq: only in the sequences where it rides: the little ones on Brak's back in chapter 4 keep their old place in the order everywhere else)
        COL.use(SETS[q.place] && SETS[q.place].col, act);
        for (const n in cast) cast[n].rideBone = (q.rides && q.rides[n]) || null;      /* rides: { pip: 'head' } — in this sequence, whoever is carried (ride: 1) is carried by that bone of its carrier */
      }
      const lk = q.lookAt ? q.lookAt(tl) : [q.look]; W.apply(lk[0], lk[1], lk[2]);
      // who is speaking: their mouth, and the words on the screen
      for (const n in cast) cast[n].talk = 0; G.onyx = 0; let words = '';
      for (const Ln of FILM.lines) { if (Ln.t0 > t) break; if (t >= Ln.t0 + Ln.d) continue; const lv = voxLevel(Ln, t), R = cast[(q.who && q.who[Ln.who]) || WHO[Ln.who]];      /* (who: a sequence may say whose mouth a speaker's voice moves: Grimhorn's is the giant's until he is out of it) */ if (R) R.talk = Math.max(R.talk, lv); else if (Ln.who === 'ONYX') G.onyx = Math.max(G.onyx, lv); if (!Ln.mute && Ln.text) words += (words ? '\n' : '') + Ln.text; }
      if (!started) words = '';
      if (words !== subNow) { subNow = words; sub.textContent = words; sub.hidden = !subOn || !words; }
      COL.tick(); for (const R of act) R.trunk(tl, amb);                                           // every trunk first, so that hands can be kept out of the others' bodies
      for (const R of act) { R.limbs(tl, amb); R.mats.eyeM.emissiveIntensity *= eyeK; }
      for (const R of act) if (R.chains.some((c) => c.pinned)) { R.runChains(tl, amb, true); R.root.updateMatrixWorld(true); }      // an end of cloth in somebody else's hand: once that hand is where it will be
      placeCamera(q, tl);
      fxs.flash = fxs.fade = fxs.rip = fxs.mist = fxs.ink = 0; ring.pit.visible = ring.slam.visible = ring.crater.visible = ring.rubble.visible = false; ring.fall(0); ring.gold.value = 0;      /* (the Ring's broken stone: whatever sequence has broken it shows it, every frame) */
      if (q.update) q.update(tl, amb, fxs, camera); if (q.uT) q.uT.value = tl;
      if (q.place === 'ring') { const night = W.name === 'night' || W.name === 'night2'; ring.shade(night ? 0.55 : 1); ring.cloudU.uT.value = amb; ring.cloudU.uA.value = night ? 0 : q.cloudA ? q.cloudA(tl) : 1;      /* (cloudA(tl): a sequence may thin the cloud over the Ring: chapter 5, for the star) */ fxs.mist = Math.max(fxs.mist, night ? 0 : ring.mist(camera)); }
      W.update(camera, amb, tg);
      const u = grade.material.uniforms, Lk = W.look; u.uTime.value = amb; u.uFlash.value = reduce ? Math.min(fxs.flash, 0.15) : fxs.flash; u.uFade.value = fxs.fade; u.uRip.value = fxs.rip; u.uMist.value = fxs.mist; u.uInk.value = reduce ? 0 : fxs.ink; if (fxs.ink > 0 && fxs.hit) { _v.copy(fxs.hit).project(camera); u.uHit.value.set(_v.x * 0.5 + 0.5, _v.y * 0.5 + 0.5); }
      u.uExp.value = 0.66 / S * Lk.exp; u.uTint.value.set(Lk.tint[0], Lk.tint[1], Lk.tint[2]); u.uSat.value = Lk.sat; u.uVig.value = Lk.vig;
      t = tReal;
      if (!scrub) { const s = Math.round(t * 100); if (s !== shown) { shown = s; seek.value = t.toFixed(2); } }
      seek.style.setProperty('--p', (t / DUR * 100).toFixed(2) + '%'); const c = fmt(t); if (clock.firstChild.nodeValue !== c) clock.firstChild.nodeValue = c;
      if (playing && Math.abs(t - saved) > 5) { saved = t; save(); }
    }
    function render() {
      renderer.info.reset();
      if (flat) { renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1 / S; renderer.setRenderTarget(null); renderer.render(scene, camera); return; }
      renderer.toneMapping = T.NoToneMapping;
      renderer.setRenderTarget(rtMain); renderer.render(scene, camera);
      if (hdr) bloom.render(renderer, rtMain);
      renderer.setRenderTarget(null); grade.render(renderer);
    }    function frame(now) {
      if (dead) return;
      requestAnimationFrame(frame);
      if (halted) { last = now; return; }
      const raw = (now - last) / 1000, dt = Math.min(raw, 0.25); last = now;      // a slow machine drops frames rather than time: the voices run on the real clock
      if (!frozen) {
        amb += dt * (playing ? speed : 1);
        if (playing) { tPrev = t; t += dt * speed; if (t >= DUR) { t = DUR; playing = false; ended = true; sync(); } SND.tick(tPrev, t, speed); }
        const k = 1 - Math.exp(-Math.min(raw, 0.5) / 0.09); user.az += (user.azT - user.az) * k; user.el += (user.elT - user.el) * k; user.zm += (user.zmT - user.zm) * k;      // the same weight in the hand at any frame rate
      }
      SND.bed(playing, t);
      update(); render(); frames++;
      if (!locked && !frozen && document.visibilityState === 'visible' && (warm += raw) > 2) {                         // adaptive quality
        slow = raw > 0.04 ? slow + Math.min(raw, 0.5) : Math.max(0, slow - raw * 0.5);          // "slow" = cannot hold 30 frames a second
        if (slow > 1.5 && rung < LADDER.length - 1) { rung++; slow = 0; warm = 0; resize(); }
      }
    }

    window.PM = {
      ready: false, timing: tm, caps: { hdr, msaa }, rt: rtMain, scene, camera, renderer, cast, G, W, PL, FILM, grade, bloom, DUR, sets: SETS, SND, COL, audit: (stride, tol, only) => COL.audit(stride, tol, only),
      halt(on) { halted = on; }, rung: () => rung, quality(q) { locked = true; rung = q; resize(); },
      time(x, a) { frozen = true; t = clamp(x, 0, DUR); amb = a === undefined ? x : a; started = true; ended = t >= DUR - 1e-3; playing = false; sync(); },
      free() { frozen = false; last = performance.now(); },
      turn(az, el, zm) { user.az = user.azT = (az || 0) * DEG; user.el = user.elT = (el || 0) * DEG; user.zm = user.zmT = zm || 0; },
      cam(az, el, d, x, y, z, fov) { over = az === undefined ? null : { az: az * DEG, el: el * DEG, d, tg: new V3(x, y, z) }; fovLock = fov || 0; fovNow = 0; },
      flat(on) { flat = on; studio.visible = on; for (const l of own) l.visible = !on; },
      grain(k) { grade.material.uniforms.uGrain.value = k === undefined ? 0.026 : k; },
      state: () => ({ t, playing, started, ended, speed, az: user.az, el: user.el, zm: user.zm, rung, frames, sound: SND.state(), seq: cur && cur.id, sub: subNow }),
      play, pause, seek: seekTo, replay,
      draw() { update(); render(); return canvas.toDataURL('image/jpeg', 0.92); }, pose() { update(); },
      info() { const r = renderer.info; return { calls: r.render.calls, tris: r.render.triangles, programs: r.programs.length }; },
    };
    setSpeed(1); sync(); setCC(true);
    const urlT = parseFloat(new URLSearchParams(location.search).get('t'));
    if (urlT >= 0 && urlT < DUR) { seekTo(urlT); }
    else { try { const was = parseFloat(localStorage.getItem(KEY)); if (was > 3 && was < DUR - 3) { t = was; $('tip').textContent = 'carries on from ' + fmtT(was) + ' · press R to start again'; } } catch (e) { /* no storage here */ } }
    const go = () => {
      if (window.PM.ready) return; window.PM.ready = true; mark('compiled');
      requestAnimationFrame((now) => { last = now; frame(now); mark('firstFrame'); canvas.classList.add('on'); body.classList.add('on'); });
    };
    // every place is shown once so that its shaders are compiled before the film needs them; off the main thread where the browser can
    const warmUp = () => { for (const n in PL) PL[n].visible = true; for (const n in cast) cast[n].skin.visible = true; };
    update(); warmUp(); renderer.setRenderTarget(rtMain);
    /* a sequence that brings lights of its own (FILM.lit: { g: the group they are in, things: what is drawn under them }) needs every shader again, made for that many lights: they are made now, not at its first frame */
    let lit = false; const litUp = () => { if (lit) return; lit = true; for (const L of (FILM.lit || [])) { L.g.visible = true; try { for (const o of L.things) renderer.compile(o, camera, scene); } catch (e) { /* made as they come */ } L.g.visible = false; } };
    const done = () => { litUp(); cur = null; go(); };
    if (renderer.extensions.has('KHR_parallel_shader_compile')) { try { renderer.compileAsync(scene, camera).then(done, done); } catch (e) { done(); } setTimeout(done, 20000); } else { try { renderer.compile(scene, camera); } catch (e) { /* compile as they come */ } done(); }
  }
})();
