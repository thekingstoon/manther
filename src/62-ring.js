/* ------------------------------------------------------------------ the Ring: twelve old pillars round a paved floor, out in the sand. Built once; the light on it comes from the look */
const CLOUD_Y = 46, RING = 9.6, PIL_R = 13.2, CAM_R = 11.3;
const PILLARS = [5.2, 1.6, 3.0, 5.2, 5.2, 2.4, 2.8, 5.2, 5.2, 3.4, 5.2, 5.2].map((h, i) => ({ h, a: (15 + 30 * i) * DEG, tall: h > 5 }));
const PILX = Math.cos(165 * DEG) * 13.2, PILZ = Math.sin(165 * DEG) * 13.2, PTOP = 2.12, PYAW = 0.295;   // the broken pillar he keeps watch from
const VX = 1.3, CX = -6.4, CZ = 0.6;                                                 // where the giant comes down, and where the monkey does
const HOLE = [Math.cos(165 * DEG) * 11.3, Math.sin(165 * DEG) * 11.3];               // the crack beside that pillar, over the shrine
function buildRing(grp) {
  const set = {}, col = set.col = COL.place(() => 0);
  /* ---- the ring of pillars, and the shadows they lay across the floor ---- */
  const stoneM = M.stone = new T.MeshStandardMaterial({ color: 0xc9b190, map: TX.stone, normalMap: TX.stoneN, normalScale: new V2(0.9, 0.9), roughness: 0.9, metalness: 0 });
  const rnd = rng(11), parts = [], archParts = [], pil = [], pilR = [], lin = [];      /* (archParts: the pillar at 15 degrees and the lintel it carries, from 345: they are a mesh of their own, because in chapter 6 they come down) */
  const uvs = (g, su, sv) => { const a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * su, a.getY(i) * sv); return g; };
  const casters = [], lins = [], plk = { value: 1 }, cast = (x, z, h, r) => { casters.push([x, z, h]); pil.push(new T.Vector4()); pilR.push(r); };
  const tops = PILLARS.map((P, pi) => {
    const x = Math.cos(P.a) * PIL_R, z = Math.sin(P.a) * PIL_R, h = P.h, one = [];
    one.push(uvs(place(new T.CylinderGeometry(0.80, 0.86, 0.24, 24), 0, 0.12, 0), 1.6, 0.1), uvs(place(new T.CylinderGeometry(0.62, 0.78, 0.2, 24), 0, 0.34, 0), 1.3, 0.1));
    const sh = new T.CylinderGeometry(0.45, 0.52, h - 0.44, 64, 1, true), p = sh.attributes.position, ph = rnd() * TAU;
    for (let k = 0; k < p.count; k++) { const a = Math.atan2(p.getZ(k), p.getX(k)), f = 1 - 0.05 * Math.pow(0.5 + 0.5 * Math.cos(a * 16), 0.6); let y = p.getY(k);
      if (!P.tall && y > 0) y -= pi === 5 ? 0.5 + 0.3 * vnp(((a + PI) / TAU) * 9 + ph, 2, 9) : 0.1 + 0.55 * vnp(((a + PI) / TAU) * 9 + ph, 2, 9);      /* (pi 5, the one he sits on: its shaft breaks off below the edge of the dome inside it, not up to 0.4 above: see request 21) */
      p.setXYZ(k, p.getX(k) * f, y, p.getZ(k) * f); }
    sh.computeVertexNormals(); one.push(uvs(place(sh, 0, 0.44 + (h - 0.44) / 2, 0), 1, (h - 0.44) / 3));
    if (P.tall) one.push(uvs(place(new T.CylinderGeometry(0.72, 0.46, 0.3, 24), 0, h + 0.15, 0), 1.2, 0.1), uvs(place(new T.BoxGeometry(1.5, 0.22, 1.5), 0, h + 0.41, 0), 0.5, 0.2));
    else one.push(place(ball(0.44, 0.2, 0.44, 12, 6), 0, h - 0.5, 0));
    one.forEach((g, gi) => { const ry = rnd() * TAU; if (gi === 2) P.ry = ry; (pi === 0 ? archParts : parts).push(place(g, x, 0, z, 0, ry, 0)); });
    if (pi === 5) parts.push(uvs(place(new T.CylinderGeometry(0.426, 0.426, 0.56, 40, 1, true), x, 1.62, z), 1, 0.2));      /* (the one he sits on: a core inside the broken shell of its shaft, up to the dome: with the shell broken off lower than the dome's edge there was daylight under the dome) */      // (P.ry: how its shaft is turned, for whatever has to fit on top of it)
    cast(x, z, h + (P.tall ? 0.5 : -0.2), 0.5); P.cap = col.cap([x, 0.3, z], [x, h - 0.3, z], 0.56, 0.5, 'pillar'); col.cap([x, 0, z], [x, 0.3, z], 0.86, 0.8, 'pillar');
    return new V3(x, h + 0.52, z);
  });
  PILLARS.forEach((P, i) => { const j = (i + 1) % PILLARS.length, Q = PILLARS[j]; if (!P.tall || !Q.tall) return;
    const a = tops[i], b = tops[j], len = a.distanceTo(b) + 1.4, mid = a.clone().add(b).multiplyScalar(0.5);
    (i === 11 ? archParts : parts).push(uvs(place(new T.BoxGeometry(len, 0.5, 1.12), mid.x, a.y + 0.25, mid.z, 0, -Math.atan2(b.z - a.z, b.x - a.x), 0), 2, 0.3));
    lins.push([a.x, a.z, b.x, b.z, a.y + 0.3]); lin.push(new T.Vector4()); });
  // what has fallen: drums and blocks lying round the outside
  for (let i = 0; i < 11; i++) { const a = rnd() * TAU, r = 11.9 + rnd() * 3.4, x = Math.cos(a) * r, z = Math.sin(a) * r, drum = rnd() < 0.5;
    if (Math.hypot(x - Math.cos(Math.round((a / DEG - 15) / 30) * 30 * DEG + 15 * DEG) * PIL_R, z - Math.sin(Math.round((a / DEG - 15) / 30) * 30 * DEG + 15 * DEG) * PIL_R) < 1.7) continue;
    if (drum) { const L = 0.7 + rnd() * 0.8; parts.push(uvs(place(new T.CylinderGeometry(0.47, 0.47, L, 20), x, 0.45, z, PI / 2, 0, rnd() * TAU), 1, 0.3)); cast(x, z, 0.8, 0.55); }
    else { const w = 0.8 + rnd() * 0.7, hh = 0.35 + rnd() * 0.3; parts.push(uvs(place(new T.BoxGeometry(w, hh, 0.7 + rnd() * 0.4), x, hh / 2 - 0.02, z, (rnd() - 0.5) * 0.12, rnd() * TAU, (rnd() - 0.5) * 0.12), 0.4, 0.3)); cast(x, z, hh, 0.5); } }
  const ruins = mesh(merge(parts), stoneM, false); grp.add(ruins); set.arch = mesh(merge(archParts), stoneM, false); grp.add(set.arch);
  let fallen = 0; set.fall = (on) => { fallen = on ? 1 : 0; set.arch.visible = !on; };      /* the arch is down (its pillar a stump, a third of its lintel left on the other pillar: whoever says so shows the pieces). The film stands it up again every frame */

  /* ---- the floor: paving cut in rings, sand beyond ---- */
  { const g = new T.CircleGeometry(300, 128).rotateX(-PI / 2), p = g.attributes.position, uv = g.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 3.4, p.getZ(i) / 3.4);
    const NP = pil.length, NL = lin.length, m = M.ground = new T.MeshStandardMaterial({ color: 0xc2a584, map: TX.stone, normalMap: TX.stoneN, normalScale: new V2(0.8, 0.8), roughness: 0.92, metalness: 0 });
    set.gold = { value: 0 }; set.goldR = { value: 0 }; set.goldC = { value: new V2(0, 0) };      /* gold light in the joints of the paving, out to goldR from goldC (chapter 6: it runs out through every crack in the floor). The film puts it out again every frame */
    const PAVE = `varying vec2 vGp; uniform float uGold, uGoldR; uniform vec2 uGoldC; uniform float uPLk; uniform vec4 uPil[${NP}]; uniform float uPilR[${NP}]; uniform vec4 uLin[${NL}];
      float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      vec3 pave(vec2 p){                                                             // x: how light this slab is, y: a joint, z: off the paving
        float r = length(p), a = atan(p.y, p.x), w = fwidth(r) * 1.2, e0 = 0.0, e1 = 1.25, n = 1.0;
        if (r > 7.3) { e0 = 7.3; e1 = ${RING.toFixed(1)}; n = 40.0; } else if (r > 5.4) { e0 = 5.4; e1 = 7.3; n = 30.0; } else if (r > 3.8) { e0 = 3.8; e1 = 5.4; n = 22.0; } else if (r > 2.45) { e0 = 2.45; e1 = 3.8; n = 15.0; } else if (r > 1.25) { e0 = 1.25; e1 = 2.45; n = 9.0; }
        float u = a / 6.2831853 * n + e0 * 0.37, fu = fract(u), d = e1 - r; if (e0 > 0.0) d = min(d, r - e0);
        if (n > 1.5) d = min(d, min(fu, 1.0 - fu) / n * 6.2831853 * r); else d = min(d, abs(r - 0.86) + 0.004);
        float off = smoothstep(${RING.toFixed(1)}, ${(RING + 0.25).toFixed(2)}, r), j = (1.0 - smoothstep(0.007, 0.013 + w, d)) * (1.0 - off);
        float tone = mix(0.84, 1.08, h21(vec2(floor(u), e0)));
        return vec3(mix(mix(tone, 1.0, off), 0.36, j), j, off); }
      float segD(vec2 p, vec2 a, vec2 b, out float h){ vec2 pa = p - a, ba = b - a; h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0); return length(pa - ba * h); }
      float pillarLight(vec2 p){ float lit = 1.0, h;
        for (int i = 0; i < ${NP}; i++) { float d = segD(p, uPil[i].xy, uPil[i].zw, h), w = 0.03 + 0.2 * h; lit *= smoothstep(uPilR[i] - w, uPilR[i] + w, d); }
        for (int i = 0; i < ${NL}; i++) { float d = segD(p, uLin[i].xy, uLin[i].zw, h); lit *= smoothstep(0.34, 0.86, d); }
        return lit; }`;
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uGold = set.gold; sh.uniforms.uGoldR = set.goldR; sh.uniforms.uGoldC = set.goldC; sh.uniforms.uPLk = plk; sh.uniforms.uPil = { value: pil }; sh.uniforms.uPilR = { value: pilR }; sh.uniforms.uLin = { value: lin };
      const lights = T.ShaderChunk.lights_fragment_begin, key = 'vDirectionalShadowCoord[ i ] ) : 1.0;';
      if (!lights.includes(key)) throw new Error('light chunk has changed');
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vGp;').replace('#include <begin_vertex>', '#include <begin_vertex>\n\tvGp = position.xz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + PAVE)
        .replace('#include <map_fragment>', '#include <map_fragment>\n\tvec3 pv = pave(vGp); diffuseColor.rgb *= pv.x * mix(vec3(1.0), vec3(0.86, 0.74, 0.62), pv.z); totalEmissiveRadiance += vec3(1.0, 0.6, 0.16) * (uGold * pv.y * (1.0 - smoothstep(uGoldR - 1.5, uGoldR, length(vGp - uGoldC))));')
        .replace('#include <lights_fragment_begin>', lights.replace(key, key + '\n\t\tdirectLight.color *= mix(1.0, pillarLight(vGp), uPLk);'));
    };
    const ground = G.ground = mesh(g, m, false); grp.add(ground); }

  /* ---- broken stone: where the fist came down, and where he did ---- */
  const decal = (tex, x, z, r, rot) => { const d = new T.Mesh(new T.PlaneGeometry(2 * r, 2 * r).rotateX(-PI / 2), new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, color: 0xffffff }));
    d.position.set(x, 0.004, z); d.rotation.y = rot; d.renderOrder = 1; d.visible = false; grp.add(d); return d; };
  set.slam = decal(TX.crackA, -0.28, 0.25, 1.25, 0.6); set.crater = decal(TX.crackB, CX, CZ, 2.3, 2.1); set.pit = decal(TX.crackB, VX, 0, 2.1, 4.4); set.crack = decal(TX.crackA, HOLE[0], HOLE[1], 1.15, 1.3);
  { const r = rng(21), bits = [];
    for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU + r() * 0.4, d = 1.12 + r() * 0.45, w = 0.42 + r() * 0.36, tilt = 0.3 + r() * 0.45;      // slabs levered up round the edge
      const g = place(new T.BoxGeometry(0.55 + r() * 0.3, 0.1, w), 0.27, 0.0, 0, 0, 0, tilt); bits.push(uvs(place(g, CX + Math.cos(a) * d, 0.02, CZ + Math.sin(a) * d, 0, -a, 0), 0.3, 0.3)); }
    for (let i = 0; i < 22; i++) { const a = r() * TAU, d = 0.95 + r() * 1.5, s = 0.05 + r() * 0.11, k = i * 7;
      bits.push(place(blob(7, 5, (dd, p) => p.copy(dd).multiplyScalar(s * (0.7 + 0.6 * vn3(dd.x * 2 + k, dd.y * 2, dd.z * 2)))), CX + Math.cos(a) * d, s * 0.5, CZ + Math.sin(a) * d, r() * 3, r() * 3, 0, 1, 0.75, 1.2)); }
    set.rubble = mesh(merge(bits), stoneM, true); set.rubble.visible = false; grp.add(set.rubble); }

  /* ---- cloud: one thin broken layer, high over the ring ---- */
  const cloudU = { tN: { value: TX.cloud }, uT: { value: 0 }, uS: G.uS, uY: { value: CLOUD_Y }, uA: { value: 1 }, uTint: { value: new V3(1, 1, 1) } };
  const cloud = new T.Mesh(new T.PlaneGeometry(900, 900).rotateX(-PI / 2), new T.ShaderMaterial({ uniforms: cloudU, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false,
    vertexShader: 'varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: `uniform sampler2D tN; uniform float uT, uS, uY, uA; uniform vec3 uTint; varying vec3 vW;
      void main(){ vec2 p = vW.xz * 0.0105;
        float n = texture2D(tN, p + vec2(uT * 0.003, 0.0)).r * 0.62 + texture2D(tN, p * 2.7 - vec2(0.0, uT * 0.005)).r * 0.28 + texture2D(tN, p * 7.3 + 0.37).r * 0.1;
        float a = smoothstep(0.47, 0.66, n) * (1.0 - smoothstep(150.0, 430.0, length(vW.xz))) * smoothstep(1.0, 9.0, abs(cameraPosition.y - uY));
        float thick = smoothstep(0.5, 0.82, n);
        vec3 c = cameraPosition.y > uY ? mix(vec3(1.05, 0.7, 0.62), vec3(2.3, 1.62, 1.2), thick) : mix(vec3(2.0, 1.3, 0.92), vec3(0.72, 0.5, 0.56), thick);
        gl_FragColor = vec4(c * uTint * uS, a * 0.94 * uA); }` }));
  cloud.position.y = CLOUD_Y; cloud.renderOrder = 3; cloud.frustumCulled = false; grp.add(cloud);

  // lay the pillars' shadows on the floor for wherever the light is now; k: how much of them shows
  set.shade = (k) => {
    const n = Math.hypot(SUN.x, SUN.z) || 1, cot = n / Math.max(SUN.y, 0.08), sx = -SUN.x / n, sz = -SUN.z / n;
    casters.forEach(([x, z, h], i) => { const hh = fallen && i === 0 ? 1.4 : h; pil[i].set(x, z, x + sx * hh * cot, z + sz * hh * cot); });
    lins.forEach(([ax, az, bx, bz, y], i) => { const l = y * cot, k = fallen && i === lins.length - 1 ? 0.3 : 1; lin[i].set(ax + sx * l, az + sz * l, ax + (bx - ax) * k + sx * l, az + (bz - az) * k + sz * l); });
    plk.value = k;
  };
  set.cloud = cloud; set.cloudU = cloudU;
  set.mist = (camera) => 1 - sstep(0.3, 4.5, Math.abs(camera.position.y - CLOUD_Y));
  return set;
}
