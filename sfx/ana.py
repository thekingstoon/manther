"""Measuring sounds without ears: pitch track, formants, levels, a spectrogram picture.
   import ana; ana.f0(x, sr) -> (times, hz with 0 where unvoiced); ana.formants(x, sr); ana.spec_img(x, sr)"""
import numpy as np, soundfile as sf
from math import gcd
from scipy.signal import resample_poly, lfilter, get_window

def load(path, sr=None):
    x, r = sf.read(path, always_2d=True); x = x.mean(axis=1)
    if sr and r != sr: g = gcd(sr, r); x = resample_poly(x, sr // g, r // g); r = sr
    return x.astype(np.float64), r

def f0(x, sr, lo=70.0, hi=2000.0, win=0.04, hop=0.01, thr=0.5):
    """normalised autocorrelation, shortest lag that is nearly the best: (t, hz, strength)"""
    n = int(win * sr); h = int(hop * sr); T = []; F = []; S = []; w = np.hanning(n)
    wac = np.correlate(w, w, 'full')[n - 1:]; wac /= wac[0]
    l0 = max(2, int(sr / hi)); l1 = min(n - 2, int(sr / lo)); gate = np.sqrt((x ** 2).mean()) * 0.12
    for i in range(0, len(x) - n, h):
        s = x[i:i + n]; T.append((i + n / 2) / sr)
        if np.sqrt((s ** 2).mean()) < gate: F.append(0.0); S.append(0.0); continue
        s = (s - s.mean()) * w; ac = np.fft.irfft(np.abs(np.fft.rfft(s, 2 * n)) ** 2)[:n]
        if ac[0] <= 0: F.append(0.0); S.append(0.0); continue
        ac = ac / ac[0] / np.maximum(wac, 1e-3); seg = ac[l0:l1]; m = seg.max()
        if m < thr: F.append(0.0); S.append(float(m)); continue
        k = None
        for j in range(1, len(seg) - 1):
            if seg[j] >= 0.9 * m and seg[j] >= seg[j - 1] and seg[j] >= seg[j + 1]: k = j; break
        if k is None: k = int(seg.argmax())
        a, b, c = seg[k - 1] if k > 0 else seg[k], seg[k], seg[k + 1] if k + 1 < len(seg) else seg[k]
        d = 0.5 * (a - c) / (a - 2 * b + c) if (a - 2 * b + c) != 0 else 0.0
        F.append(sr / (l0 + k + d)); S.append(float(m))
    return np.array(T), np.array(F), np.array(S)

def lpc(s, order):
    r = np.correlate(s, s, 'full')[len(s) - 1:len(s) + order]; a = np.zeros(order + 1); a[0] = 1.0; e = r[0] + 1e-12
    for i in range(1, order + 1):
        k = -(r[i] + np.dot(a[1:i], r[i - 1:0:-1])) / e; a[1:i + 1] = a[1:i + 1] + k * np.concatenate((a[i - 1:0:-1], [1.0])); e *= (1 - k * k)
    return a

def formants(x, sr, t0=None, t1=None, fs=11025, order=12, nmax=4):
    """median formant frequencies (and bandwidths) over the loud frames between t0 and t1"""
    if t0 is not None: x = x[int(t0 * sr):int(t1 * sr)]
    g = gcd(fs, sr); y = resample_poly(x, fs // g, sr // g); y = lfilter([1, -0.97], [1], y); n = int(0.03 * fs); h = int(0.01 * fs); out = []
    rms = np.array([np.sqrt((y[i:i + n] ** 2).mean()) for i in range(0, len(y) - n, h)])
    for j, i in enumerate(range(0, len(y) - n, h)):
        if rms[j] < rms.max() * 0.3: continue
        a = lpc(y[i:i + n] * np.hamming(n), order); rt = np.roots(a); rt = rt[np.imag(rt) > 0.01]
        f = np.angle(rt) * fs / (2 * np.pi); bw = -np.log(np.abs(rt)) * fs / np.pi; ok = (f > 150) & (f < fs / 2 - 200) & (bw < 500); f = f[ok]; bw = bw[ok]; o = np.argsort(f)
        if len(o) >= 3: out.append(list(f[o][:nmax]) + [np.nan] * (nmax - min(nmax, len(o))) + list(bw[o][:nmax]) + [np.nan] * (nmax - min(nmax, len(o))))
    if not out: return None
    m = np.nanmedian(np.array(out), axis=0); return [round(float(v)) for v in m[:nmax]], [round(float(v)) for v in m[nmax:]]

def levels(x, sr):
    w = sr // 30; n = len(x) // w; r = np.sqrt((x[:n * w].reshape(n, w) ** 2).mean(axis=1)); act = r[r > r.max() * 0.1]
    return dict(peak=round(float(np.abs(x).max()), 3), rms=round(float(np.sqrt((act ** 2).mean())), 3), dur=round(len(x) / sr, 2))

def centroid(x, sr):
    X = np.abs(np.fft.rfft(x * np.hanning(len(x)))) ** 2; f = np.fft.rfftfreq(len(x), 1 / sr); return float((X * f).sum() / (X.sum() + 1e-20))

def spec(x, sr, nfft=1024, hop=128, fmax=8000):
    w = np.hanning(nfft); fr = [np.abs(np.fft.rfft(x[i:i + nfft] * w)) for i in range(0, max(1, len(x) - nfft), hop)]
    S = 20 * np.log10(np.array(fr).T + 1e-6); k = int(fmax / (sr / 2) * (nfft // 2)); return S[:k]

def spec_img(x, sr, w=360, h=180, fmax=8000, top=None, rng=60):
    from PIL import Image
    S = spec(x, sr, fmax=fmax); top = S.max() if top is None else top; S = np.clip((S - (top - rng)) / rng, 0, 1)[::-1]
    c = np.stack([np.clip(S * 3, 0, 1), np.clip(S * 3 - 1, 0, 1), np.clip(S * 3 - 2, 0, 1)], axis=2)
    return Image.fromarray((c * 255).astype(np.uint8)).resize((w, h), Image.BILINEAR)

def loud(x, sr):
    """loudness the way broadcast meters measure it (BS.1770 weighting: the ear's bias towards 1-4 kHz), over the sounding part only, in LKFS"""
    from scipy.signal import lfilter, resample_poly
    from math import gcd
    if sr != 48000: g = gcd(48000, sr); x = resample_poly(x, 48000 // g, sr // g); sr = 48000
    y = lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585], x); y = lfilter([1, -2, 1], [1, -1.99004745483398, 0.99007225036621], y)
    w = sr // 30; n = len(y) // w
    if n < 1: return -99.0
    p = (y[:n * w].reshape(n, w) ** 2).mean(axis=1); act = p[p > p.max() * 0.01]; return float(-0.691 + 10 * np.log10(act.mean() + 1e-12))
