#!/usr/bin/env python3
"""python3 tools/build.py [dst] [--outtakes] [--no-voices] — build one self-contained HTML from vendor/, voices/, and src/."""
import sys, os, re, io, json, glob, base64, pathlib, numpy as np, soundfile as sf
from math import gcd
from scipy.signal import resample_poly
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from voicelib import script
root = pathlib.Path(__file__).resolve().parent.parent
NO_VOX = '--no-voices' in sys.argv; sys.argv = [x for x in sys.argv if x != '--no-voices']
CUT = 'outtakes' if '--outtakes' in sys.argv else ''; sys.argv = [x for x in sys.argv if x != '--outtakes']      # --outtakes: the page plays the studio's card, the outtakes (src/79z-outtakes.js), and then the film
dst = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else root / 'manther.html'
parts = [f for f in sorted(glob.glob(str(root / 'src' / '*.js'))) if CUT or 'outtakes' not in os.path.basename(f)]      # without --outtakes the film's page has neither that part nor its lines: it is the film, to the byte, but for one line in 70-opening.js
js = ''.join('\n/* ==== part: %s ==== */\n%s' % (pathlib.Path(p).name, pathlib.Path(p).read_text()) for p in parts)
head = (root / 'src' / '00-head.html').read_text(); vendor = (root / 'vendor' / 'three.vendor.js').read_text()
# ---- the voices: only the lines some sequence asks for
if NO_VOX or not (root / 'voices' / 'lines').exists():
    vox = {}; total = 0; gain = {}
else:
    used = sorted(set(re.findall(r"\[\s*[-\w.+* ]+,\s*'((?:\d|C)\.\d\d|x\.\w+)'", js)))
    idx = json.load(open(root / 'voices' / 'lines.json')); text = {l['id']: l for l in script()}
    SR, TARGET = 24000, 0.10
    def load(id, lv=None):
        x, sr = sf.read(root / 'voices' / lv if lv else root / 'voices' / 'lines' / (id + '.flac'), always_2d=True); x = x.mean(axis=1); g = gcd(SR, sr)
        return resample_poly(x, SR // g, sr // g) if sr != SR else x
    def active_rms(x):
        w = SR // 30; n = len(x) // w; r = np.sqrt((x[:n * w].reshape(n, w) ** 2).mean(axis=1)); return r[r > r.max() * 0.1]
    # one gain per speaker, from everything of theirs on file, so a voice sounds the same in every scene
    by = {}
    for id, m in idx.items():
        if not m.get('copy'): by.setdefault(m['who'], []).append(id)      # (copy: the same recording under another name. Counted once, or giving a scream a second use would move every line its speaker has)
    gain = {}; ref = {}
    lv_p = root / 'voices' / 'levels.json'; frozen = json.load(open(lv_p))['speakers'] if lv_p.exists() else {}      # (levels.json: a speaker's level as it was when the earlier chapters were made. Lines recorded since are played at it, and do not move it)
    for who, ids in by.items():
        if who in frozen: gain[who], ref[who] = frozen[who]['gain'], frozen[who]['ref']; continue
        r = np.concatenate([active_rms(load(i, idx[i].get('lv'))) for i in ids]); rms = float(np.sqrt((r ** 2).mean())); gain[who] = TARGET / rms; ref[who] = float(np.percentile(r, 92)) * gain[who]      # (lv: a line made from a recording is measured by the recording, so that working on it does not move the speaker's other lines)
    vox = {}; total = 0; missing = []
    for id in used:
        if id not in idx: missing.append(id); continue
        who = idx[id]['who']; x = load(id) * gain[who] * idx[id].get('g', 1); pk = float(np.abs(x).max())
        if pk > 0.97: x *= 0.97 / pk
        a = int(SR * 0.004); b = int(SR * 0.03); x[:a] *= np.linspace(0, 1, a); x[-b:] *= np.linspace(1, 0, b)
        buf = io.BytesIO(); sf.write(buf, x, SR, format='MP3', subtype='MPEG_LAYER_III', compression_level=0.4, bitrate_mode='VARIABLE'); mp3 = buf.getvalue(); total += len(mp3)
        w = SR // 30; n = len(x) // w; r = np.sqrt((x[:n * w].reshape(n, w) ** 2).mean(axis=1)); r = np.convolve(r, [0.25, 0.5, 0.25], 'same')
        env = ''.join(str(int(round(9 * min(1.0, v / ref[who]) ** 0.7))) for v in r)
        vox[id] = dict(w=who, t=text[id]['text'] if id in text else '', d=round(len(x) / SR, 3), e=env, a=base64.b64encode(mp3).decode())
    assert not missing, 'lines used but not recorded: %s' % missing
assert '</script' not in js.lower() and '</script' not in vendor.lower()
html = head + ('<script>window.MANTHER_CUT = "%s";</script>\n' % CUT if CUT else '') + '<script>' + vendor + '</script>\n<script>window.MANTHER_VOX = ' + json.dumps(vox, separators=(',', ':')) + ';</script>\n<script>' + js + '\n</script>\n</body>\n</html>\n'
dst.write_text(html)
print(dst, len(html.encode()), 'bytes;', len(vox), 'lines,', total, 'bytes of mp3;', 'gains', {k: round(v, 2) for k, v in gain.items()})
