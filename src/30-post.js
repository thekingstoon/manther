/* ------------------------------------------------------------------ bloom: threshold, downsample chain, tent upsample */
function makeBloom(type) {
  const N = 6, mk = () => new T.WebGLRenderTarget(2, 2, { type, depthBuffer: false }), down = [], up = [];
  for (let i = 0; i < N; i++) { down.push(mk()); if (i < N - 1) up.push(mk()); }
  const vs = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
  const mat = (fs, u) => new T.ShaderMaterial({ uniforms: Object.assign({ tSrc: { value: null }, uTexel: { value: new V2() } }, u), vertexShader: vs, fragmentShader: fs, depthTest: false, depthWrite: false });
  const pre = mat(`uniform sampler2D tSrc; uniform vec2 uTexel; uniform float uThr, uKnee; varying vec2 vUv;
    vec3 sane(vec3 c){ if (any(isnan(c))) return vec3(0.0); return clamp(c, 0.0, 40.0); }      // one bad pixel must not poison the whole blur
    vec4 pick(vec2 o){ vec3 c = sane(texture2D(tSrc, vUv + o * uTexel).rgb); float l = max(c.r, max(c.g, c.b));
      float soft = clamp(l - uThr + uKnee, 0.0, 2.0 * uKnee); soft = soft * soft / (4.0 * uKnee + 1e-4);
      c *= max(soft, l - uThr) / max(l, 1e-4); return vec4(c, 1.0) / (1.0 + max(c.r, max(c.g, c.b))); }       // weighted, so one hot pixel cannot flare
    void main(){ vec4 s = pick(vec2(-1.0)) + pick(vec2(1.0, -1.0)) + pick(vec2(-1.0, 1.0)) + pick(vec2(1.0)); gl_FragColor = vec4(s.rgb / s.a, 1.0); }`, { uThr: { value: 2.6 }, uKnee: { value: 1.0 } });
  const dn = mat(`uniform sampler2D tSrc; uniform vec2 uTexel; varying vec2 vUv;
    vec3 s(float x, float y){ return texture2D(tSrc, vUv + vec2(x, y) * uTexel).rgb; }
    void main(){ gl_FragColor = vec4(s(0.0, 0.0) * 0.125 + (s(-2.0, -2.0) + s(2.0, -2.0) + s(-2.0, 2.0) + s(2.0, 2.0)) * 0.03125
      + (s(0.0, -2.0) + s(-2.0, 0.0) + s(2.0, 0.0) + s(0.0, 2.0)) * 0.0625 + (s(-1.0, -1.0) + s(1.0, -1.0) + s(-1.0, 1.0) + s(1.0, 1.0)) * 0.125, 1.0); }`);
  const upm = mat(`uniform sampler2D tSrc, tAdd; uniform vec2 uTexel; uniform float uW; varying vec2 vUv;
    vec3 s(float x, float y){ return texture2D(tSrc, vUv + vec2(x, y) * uTexel).rgb; }
    void main(){ vec3 t = (s(-1.0, -1.0) + s(1.0, -1.0) + s(-1.0, 1.0) + s(1.0, 1.0) + 2.0 * (s(0.0, -1.0) + s(-1.0, 0.0) + s(1.0, 0.0) + s(0.0, 1.0)) + 4.0 * s(0.0, 0.0)) / 16.0;
      gl_FragColor = vec4(texture2D(tAdd, vUv).rgb * uW + t, 1.0); }`, { tAdd: { value: null }, uW: { value: 1 } });
  const quad = new T.FullScreenQuad(pre), W = [0.5, 0.75, 1, 1, 1.1, 1.2];
  const pass = (m, src, dst) => { m.uniforms.tSrc.value = src.texture; m.uniforms.uTexel.value.set(1 / src.width, 1 / src.height); quad.material = m; quad._r.setRenderTarget(dst); quad.render(quad._r); };
  return {
    texture: up[0].texture, pre,
    setSize(w, h) { for (let i = 0; i < N; i++) { const a = Math.max(2, w >> (i + 1)), b = Math.max(2, h >> (i + 1)); down[i].setSize(a, b); if (up[i]) up[i].setSize(a, b); } },
    render(r, src) {
      quad._r = r;
      pass(pre, src, down[0]);
      for (let i = 1; i < N; i++) pass(dn, down[i - 1], down[i]);
      for (let i = N - 2; i >= 0; i--) { upm.uniforms.tAdd.value = down[i].texture; upm.uniforms.uW.value = W[i]; pass(upm, i === N - 2 ? down[N - 1] : up[i + 1], up[i]); }
    },
  };
}


/* ------------------------------------------------------------------ the grade: exposure and tint for the place, film curve, the comic-book frames of a blow, claws through the picture, fades */
function makeGrade(rtMain, bloom, hdr, S) {
  return new T.FullScreenQuad(new T.ShaderMaterial({
    uniforms: { tDiffuse: { value: rtMain.texture }, tBloom: { value: bloom.texture }, uBloom: { value: hdr ? 0.34 : 0 }, uTime: { value: 0 }, uGrain: { value: 0.026 }      /* (the grain of the picture: a video encoder at a small size cannot keep it, so a rendering to a file sets it lower: PM.grain) */, uExp: { value: 0.66 / S }, uAspect: { value: 1 }, uRes: { value: new V2(1, 1) }, uFlash: { value: 0 }, uInk: { value: 0 }, uMist: { value: 0 }, uHit: { value: new V2(0.5, 0.5) },
      uTint: { value: new V3(1, 1, 1) }, uSat: { value: 1.1 }, uVig: { value: 0.52 }, uFade: { value: 0 }, uRip: { value: 0 }, uMistC: { value: new V3(1.5, 1.2, 1.02) } },
    depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
    fragmentShader: `uniform sampler2D tDiffuse, tBloom; uniform float uTime, uExp, uAspect, uBloom, uFlash, uInk, uMist, uSat, uVig, uFade, uRip, uGrain; uniform vec2 uRes, uHit; uniform vec3 uTint, uMistC; varying vec2 vUv;
      float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
      vec3 sane(vec3 c){ if (any(isnan(c))) return vec3(0.0); return clamp(c, 0.0, 6.0e4); }
      vec3 film(vec3 x){ return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
      void main(){
        vec3 c = (sane(texture2D(tDiffuse, vUv).rgb) + sane(texture2D(tBloom, vUv).rgb) * uBloom) * uExp * uTint;
        c = mix(c, uMistC, uMist * 0.92);                                         // inside the cloud
        vec3 col = film(c);
        col = mix(col, col * col * (3.0 - 2.0 * col), 0.3);
        float l = dot(col, vec3(0.30, 0.56, 0.14));
        col = max(mix(vec3(l), col, uSat), 0.0);
        col *= mix(vec3(0.95, 0.98, 1.07), vec3(1.04, 1.0, 0.95), l);              // cool shadows, warm lights
        if (uInk > 0.0) {                                                         // the frames a blow lands on: ink, paper, and lines flying out from the fist
          vec2 dq = vUv - uHit; dq.x *= uAspect; float r = length(dq), an = (atan(dq.y, dq.x) + 3.14159265) * 13.0, id = floor(an), n = hash(vec2(id, 7.0));
          float spike = step(abs(fract(an) - 0.5), mix(0.14, 0.5, hash(vec2(id, 3.0))) * clamp((r - mix(0.2, 0.5, n)) / 0.75, 0.0, 1.0)) * step(0.3, n);
          vec3 ink = vec3(0.07, 0.02, 0.15), two = mix(mix(ink, vec3(1.0, 0.95, 0.88), smoothstep(0.16, 0.4, l)), ink, spike);
          col = mix(col, two, uInk);
        }
        if (uRip > 0.0) {                                                         // four claws through the picture, upper right to lower left, each a little behind the last
          vec2 p = vUv - 0.5; p.x *= uAspect; vec2 q = vec2(-p.x * 0.766 - p.y * 0.643, -p.x * 0.643 + p.y * 0.766);
          float along = q.x / (0.6 * uAspect + 0.5) * 0.5 + 0.5, cut = 0.0, rim = 0.0;
          for (int i = 0; i < 4; i++) { float fi = float(i), head = uRip * 1.5 - fi * 0.09, on = step(along, head) * step(0.02, along);
            float w = (0.006 + 0.022 * sin(clamp(along, 0.0, 1.0) * 3.14159)) * smoothstep(head, head - 0.25, along);
            float d = abs(q.y - (fi - 1.5) * 0.105 - 0.012 * sin(along * 8.0 + fi * 2.3));
            cut = max(cut, (1.0 - smoothstep(w * 0.6, w, d)) * on); rim = max(rim, (1.0 - smoothstep(w, w * 2.4 + 0.006, d)) * on); }
          col = mix(col, vec3(1.0, 0.86, 0.55), rim * 0.95); col = mix(col, vec3(0.03, 0.0, 0.05), cut);
        }
        col = mix(col, vec3(1.0, 0.96, 1.0), uFlash);
        col = pow(col, vec3(1.0 / 2.2));
        vec2 q = vUv - 0.5; q.x *= mix(1.0, uAspect, 0.6);
        col *= mix(uVig, 1.0, 1.0 - smoothstep(0.3, 1.05, length(q)));
        vec2 px = floor(vUv * uRes / 1.5);
        col += (hash(px + floor(uTime * 24.0) * 7.13) - 0.5) * uGrain;
        col *= 1.0 - uFade;
        gl_FragColor = vec4(col, 1.0);
      }`,
  }));
}
