/* ------------------------------------------------------------------ textures, all drawn here */
function buildTextures() {
  // short fur: fine strands running along the limb
  TX.fur = normalFromHeight(256, 256, (x, y) => { const u = x / 256, v = y / 256; let s = 0;
    for (let o = 0; o < 3; o++) { const fx = 48 << o, fy = 5 << o, X = u * fx, Y = v * fy + vnp(X * 0.37, 0, fx * 0.37) * 1.7; s += vnp2(X, Y, fx, fy) / (1 + o); } return s; }, 3.2);
  TX.fur.repeat.set(2, 3);
  // the hero's eye: amber iris, tall pupil, dark surround. The iris sits where a sphere's +X meets the texture
  TX.eye = canvasTex(256, 128, (c, w, h) => {
    c.fillStyle = '#120a06'; c.fillRect(0, 0, w, h); const cx = w / 2, cy = h / 2, r = 27;
    let g = c.createRadialGradient(cx, cy, r * 0.75, cx, cy, r * 1.5); g.addColorStop(0, '#2a1204'); g.addColorStop(1, '#120a06'); c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r * 1.5, 0, TAU); c.fill();
    g = c.createRadialGradient(cx, cy, 2, cx, cy, r); g.addColorStop(0, '#fff3a0'); g.addColorStop(0.45, '#ffc12e'); g.addColorStop(0.85, '#e07a08'); g.addColorStop(1, '#6b2c02'); c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill();
    const rnd = rng(7); c.globalAlpha = 0.35; c.strokeStyle = '#7a3a04'; c.lineWidth = 0.7; for (let i = 0; i < 70; i++) { const a = rnd() * TAU, r0 = r * (0.3 + rnd() * 0.2), r1 = r * (0.7 + rnd() * 0.3); c.beginPath(); c.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); c.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); c.stroke(); }
    c.globalAlpha = 1; c.fillStyle = '#050302'; c.beginPath(); c.ellipse(cx, cy, r * 0.3, r * 0.62, 0, 0, TAU); c.fill();
  }, { clamp: true });
  // worn plate: shallow dents and scratches
  TX.plate = normalFromHeight(256, 256, (x, y) => { const u = x / 256, v = y / 256; return vnp2(u * 6, v * 6, 6, 6) * 0.6 + vnp2(u * 24, v * 24, 24, 24) * 0.25 + (vnp2(u * 3, v * 90, 3, 90) > 0.8 ? 0.2 : 0); }, 2.2);
  TX.plate.repeat.set(2, 2);
  // a plain monkey's eye: brown, with a round pupil and a catchlight
  TX.eyeB = canvasTex(256, 128, (c, w, h) => {
    c.fillStyle = '#efe6d8'; c.fillRect(0, 0, w, h); const cx = w / 2, cy = h / 2, r = 31;
    let g = c.createRadialGradient(cx, cy, r * 0.9, cx, cy, r * 1.7); g.addColorStop(0, '#3a2412'); g.addColorStop(0.5, '#cdbfae'); g.addColorStop(1, '#efe6d8'); c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r * 1.7, 0, TAU); c.fill();
    g = c.createRadialGradient(cx, cy, 2, cx, cy, r); g.addColorStop(0, '#a8682a'); g.addColorStop(0.55, '#7a4416'); g.addColorStop(0.9, '#4a2608'); g.addColorStop(1, '#241204'); c.fillStyle = g; c.beginPath(); c.arc(cx, cy, r, 0, TAU); c.fill();
    c.fillStyle = '#060302'; c.beginPath(); c.arc(cx, cy, r * 0.5, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.92)'; c.beginPath(); c.arc(cx + r * 0.3, cy - r * 0.34, r * 0.16, 0, TAU); c.fill();
  }, { clamp: true });
  // sand: wind ripples, and the grain
  TX.sand = normalFromHeight(256, 256, (x, y) => { const u = x / 256, v = y / 256; return 0.5 + 0.28 * Math.sin((v * 14 + vnp2(u * 5, v * 5, 5, 5) * 1.6) * TAU) * (0.4 + 0.6 * vnp2(u * 3, v * 3, 3, 3)) + vnp2(u * 64, v * 64, 64, 64) * 0.12; }, 1.5, { aniso: 8 });
  // bark: long ridges that wander
  TX.bark = normalFromHeight(256, 256, (x, y) => { const u = x / 256, v = y / 256; return Math.abs(Math.sin((u * 9 + vnp2(u * 4, v * 3, 4, 3) * 1.3) * PI)) * 0.7 + vnp2(u * 32, v * 12, 32, 12) * 0.3; }, 3.4, { aniso: 8 });
  // leaves, as a canopy shows them from a distance: dabs of lighter and darker green, laid over each other (it tiles)
  TX.leaf = canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = '#8f8f8f'; c.fillRect(0, 0, w, h); const r = rng(23);
    for (let i = 0; i < 2600; i++) { const x = r() * w, y = r() * h, a = r() * TAU, l = 7 + r() * 13, v = Math.round(lerp(70, 235, Math.pow(r(), 0.8)));
      c.fillStyle = 'rgba(' + v + ',' + v + ',' + Math.round(v * 0.9) + ',' + (0.5 + r() * 0.4).toFixed(2) + ')';
      for (const [ox, oy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) { if (x + ox < -30 || x + ox > w + 30 || y + oy < -30 || y + oy > h + 30) continue; c.beginPath(); c.ellipse(x + ox, y + oy, l, l * 0.42, a, 0, TAU); c.fill(); } }
  }, { aniso: 8 });
}
// value noise that wraps every px in X (and py in Y), so the tiles meet
function vnp(x, seed, px) { const xi = Math.floor(x), f = x - xi, u = f * f * (3 - 2 * f), m = Math.max(1, Math.round(px)); return lerp(h3(((xi % m) + m) % m, seed, 11), h3((((xi + 1) % m) + m) % m, seed, 11), u); }
function vnp2(x, y, px, py) { const xi = Math.floor(x), yi = Math.floor(y); let u = x - xi, v = y - yi; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v);
  const X0 = ((xi % px) + px) % px, X1 = (X0 + 1) % px, Y0 = ((yi % py) + py) % py, Y1 = (Y0 + 1) % py;
  return lerp(lerp(h3(X0, Y0, px), h3(X1, Y0, px), u), lerp(h3(X0, Y1, px), h3(X1, Y1, px), u), v); }

function buildStone() {
  const N = 512;
  TX.stoneN = normalFromHeight(N, N, (x, y) => { const u = x / N, v = y / N, pit = vnp2(u * 96, v * 96, 96, 96); return vnp2(u * 6, v * 6, 6, 6) * 0.45 + vnp2(u * 24, v * 24, 24, 24) * 0.3 + pit * 0.25 - (pit > 0.82 ? 0.25 : 0); }, 2.6, { aniso: 8 });
  TX.stone = canvasTex(N, N, (c, w, h) => { const img = c.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = x / w, v = y / h, a = vnp2(u * 5, v * 5, 5, 5), b = vnp2(u * 20, v * 20, 20, 20), d = vnp2(u * 80, v * 80, 80, 80), k = (y * w + x) * 4;
      const L = 0.72 + a * 0.2 + b * 0.1 + d * 0.08 - (d > 0.84 ? 0.14 : 0);
      img.data[k] = clamp(L * 255, 0, 255); img.data[k + 1] = clamp(L * (0.965 + a * 0.03) * 255, 0, 255); img.data[k + 2] = clamp(L * (0.9 + b * 0.06) * 255, 0, 255); img.data[k + 3] = 255; }
    c.putImageData(img, 0, 0); }, { aniso: 8 });
  TX.cloud = canvasTex(256, 256, (c, w, h) => { const img = c.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = x / w, v = y / h, k = (y * w + x) * 4;
      const n = vnp2(u * 4, v * 4, 4, 4) * 0.5 + vnp2(u * 8, v * 8, 8, 8) * 0.26 + vnp2(u * 16, v * 16, 16, 16) * 0.14 + vnp2(u * 32, v * 32, 32, 32) * 0.1;
      img.data[k] = img.data[k + 1] = img.data[k + 2] = clamp(n * 255, 0, 255); img.data[k + 3] = 255; }
    c.putImageData(img, 0, 0); }, { data: true });
  const crack = (seed, rings) => canvasTex(512, 512, (c, w, h) => { const r = rng(seed), cx = w / 2, cy = h / 2; c.lineCap = 'round';
    const g = c.createRadialGradient(cx, cy, 0, cx, cy, w * 0.44); g.addColorStop(0, 'rgba(22,13,8,0.8)'); g.addColorStop(0.3, 'rgba(22,13,8,0.45)'); g.addColorStop(1, 'rgba(22,13,8,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(10,6,4,0.96)';
    const walk = (x, y, a, len, wd) => { const n = Math.ceil(len / 9);
      for (let i = 0; i < n; i++) { a += (r() - 0.5) * 0.9; const nx = x + Math.cos(a) * 9, ny = y + Math.sin(a) * 9; c.lineWidth = wd * (1 - 0.7 * i / n); c.beginPath(); c.moveTo(x, y); c.lineTo(nx, ny); c.stroke(); x = nx; y = ny;
        if (wd > 1.3 && r() < 0.18) walk(x, y, a + (r() < 0.5 ? 1 : -1) * (0.5 + r() * 0.6), len * (0.25 + r() * 0.3), wd * 0.6); } };
    const m = 9 + Math.floor(r() * 4); for (let i = 0; i < m; i++) walk(cx, cy, (i / m) * TAU + r() * 0.5, w * (0.26 + r() * 0.18), 5.5);
    for (let k = 0; k < rings; k++) { const R = w * (0.09 + 0.1 * k); for (let i = 0; i < 7; i++) { const a0 = r() * TAU, a1 = a0 + 0.3 + r() * 0.7; c.lineWidth = 2.2; c.beginPath(); for (let a = a0; a <= a1; a += 0.08) { const rr = R * (1 + (r() - 0.5) * 0.08); c.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } c.stroke(); } }
  }, { clamp: true, aniso: 8 });
  TX.crackA = crack(3, 2); TX.crackB = crack(8, 3);
}

