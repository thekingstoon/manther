/* ------------------------------------------------------------------ chapter 6: the one-minute film's glints, rings on the floor, ribbons and speed lines (its 70-fx.js), as a kit, for what happens after it ends.
   star(t0, dur, pos | () => pos, size0, size1, [r, g, b], rot) · ring(t0, dur, x, z, r0, r1, [r, g, b], alpha, additive, y) · ribbon([r, g, b]) -> { show(on), set(a, b, widthA, widthB, alpha, camera) } ·
   lines, lineU: the air going past somebody (lineU.uC where, uV how fast, uA how much) · update(t): stars and rings, on whatever clock t is. */
function fxKit6(scene) {
  const quad = new T.PlaneGeometry(2, 2), stars = [];
  const star = (t0, dur, pos, s0, s1, col, rot = 0) => { const u = { uCol: { value: new T.Color(col[0], col[1], col[2]) }, uA: { value: 0 }, uS: G.uS, uSize: { value: 1 }, uRot: { value: rot } };
    const o = new T.Mesh(quad, new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending, fog: false,
      vertexShader: 'uniform float uSize, uRot; varying vec2 vUv; void main(){ vUv = position.xy; vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); float c = cos(uRot), s = sin(uRot); mv.xy += mat2(c, s, -s, c) * position.xy * uSize; gl_Position = projectionMatrix * mv; }',
      fragmentShader: `uniform vec3 uCol; uniform float uA, uS; varying vec2 vUv;
        void main(){ vec2 q = abs(vUv); float d = length(vUv), ray = exp(-q.y * 40.0) * max(1.0 - q.x, 0.0) + exp(-q.x * 40.0) * max(1.0 - q.y, 0.0);
          float a = (exp(-d * d * 18.0) * 1.3 + ray * ray + ray * 0.2) * max(1.0 - d, 0.0); gl_FragColor = vec4(uCol * (a * uA * uS), 1.0); }` }));
    o.frustumCulled = false; o.renderOrder = 8; o.visible = false; scene.add(o); stars.push({ o, u, t0, dur, pos, s0, s1 }); };
  const rings = [];
  const ring = (t0, dur, x, z, r0, r1, col, a, add, y = 0.012) => { const u = { uCol: { value: new T.Color(col[0], col[1], col[2]) }, uA: { value: 0 }, uS: G.uS };
    const o = new T.Mesh(new T.PlaneGeometry(2, 2).rotateX(-PI / 2), new T.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: add ? T.AdditiveBlending : T.NormalBlending, fog: false, side: y > 1 ? T.DoubleSide : T.FrontSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3,
      vertexShader: 'varying vec2 vUv; void main(){ vUv = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `uniform vec3 uCol; uniform float uA, uS; varying vec2 vUv; void main(){ float d = length(vUv), b = smoothstep(0.5, 0.9, d) * (1.0 - smoothstep(0.9, 1.0, d)); ${add ? 'gl_FragColor = vec4(uCol * (b * uA * uS), 1.0);' : 'gl_FragColor = vec4(uCol * uS, b * uA);'} }` }));
    o.position.set(x, y, z); o.frustumCulled = false; o.renderOrder = 4; o.visible = false; scene.add(o); rings.push({ o, u, t0, dur, r0, r1, a }); };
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
  const NS = 150, sg = new T.InstancedBufferGeometry(), sr = rng(31), sa = new Float32Array(NS * 4); for (let i = 0; i < NS * 4; i++) sa[i] = sr();
  sg.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); sg.setIndex([0, 1, 2, 0, 2, 3]); sg.setAttribute('aS', new T.InstancedBufferAttribute(sa, 4)); sg.instanceCount = NS;
  const lineU = { uC: { value: new V3() }, uV: { value: 0 }, uA: { value: 0 }, uS: G.uS }, lines = new T.Mesh(sg, new T.ShaderMaterial({ uniforms: lineU, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false,
    vertexShader: `attribute vec4 aS; uniform vec3 uC; uniform float uV; varying vec2 vUv; varying float vA;
      void main(){ float ang = aS.x * 6.2831853, rad = mix(1.3, 8.0, aS.y), H = 30.0, y = mod(aS.w * H - uC.y * mix(0.55, 1.25, aS.z), H) - H * 0.5;
        vec3 c = uC + vec3(cos(ang) * rad, y, sin(ang) * rad), side = cross(vec3(0.0, 1.0, 0.0), cameraPosition - c); side /= max(length(side), 1e-3);
        vec3 p = c + side * (position.x * mix(0.012, 0.04, aS.y)) + vec3(0.0, position.y * mix(1.0, 3.6, aS.z) * clamp(uV / 30.0, 0.12, 1.6), 0.0);
        vUv = position.xy; vA = 1.0 - abs(y) / (H * 0.5); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }`,
    fragmentShader: 'uniform float uA, uS; varying vec2 vUv; varying float vA; void main(){ float a = max(1.0 - abs(vUv.x), 0.0) * max(1.0 - vUv.y * vUv.y, 0.0) * vA * uA; gl_FragColor = vec4(vec3(3.0, 2.3, 1.8) * (a * uS), 1.0); }' }));
  lines.frustumCulled = false; lines.renderOrder = 6; lines.visible = false; scene.add(lines);
  return { star, ring, ribbon, lines, lineU, update(t) {
    for (const s of stars) { const u = (t - s.t0) / s.dur, on = u >= 0 && u < 1; s.o.visible = on; if (!on) continue; s.o.position.copy(typeof s.pos === 'function' ? s.pos() : s.pos); s.u.uSize.value = lerp(s.s0, s.s1, EASE.out3(u)); s.u.uA.value = (1 - u) * (1 - u) * Math.min(1, u * 14); }
    for (const r of rings) { const u = (t - r.t0) / r.dur, on = u >= 0 && u < 1; r.o.visible = on; if (!on) continue; const R = lerp(r.r0, r.r1, EASE.out3(u)); r.o.scale.set(R, 1, R); r.u.uA.value = r.a * (1 - u) * (1 - u); }
  } };
}
