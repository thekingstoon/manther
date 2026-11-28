"""tag.py file.wav [...] — what an AudioSet tagger (YAMNet, 521 classes) makes of a sound: a stand-in for ears. Model and class list live in ~/.cache/tag, which a new sandbox does not have: the two downloads are in NOTES.md, "Sound samples"."""
import sys, csv, os, numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import ana
from ai_edge_litert.interpreter import Interpreter
D = os.path.expanduser('~/.cache/tag'); _I = None
NAMES = [r[2] for r in csv.reader(open(D + '/classes.csv'))][1:]
def scores(x, sr):
    """mean and per-frame class scores of a mono signal"""
    global _I
    if _I is None: _I = Interpreter(D + '/yamnet.tflite'); _I.allocate_tensors()
    from math import gcd
    from scipy.signal import resample_poly
    if sr != 16000: g = gcd(16000, sr); x = resample_poly(x, 16000 // g, sr // g)
    x = x.astype(np.float32); n = 15600; i0 = _I.get_input_details()[0]; o0 = _I.get_output_details()[0]
    if len(x) < n: x = np.concatenate([np.zeros((n - len(x)) // 2, np.float32), x, np.zeros(n - len(x) - (n - len(x)) // 2, np.float32)])
    out = []
    for i in range(0, len(x) - n + 1, n // 4):
        _I.set_tensor(i0['index'], x[i:i + n].reshape(i0['shape'])); _I.invoke(); out.append(_I.get_tensor(o0['index']).reshape(-1).copy())
    return np.array(out)
def top(x, sr, k=6, norm=0.1):
    """top classes by the best frame; the signal is first brought to a common level"""
    r = np.sqrt((x ** 2).mean()) + 1e-9; S = scores(x * (norm / r), sr); m = S.max(axis=0); o = np.argsort(-m)[:k]
    return [(NAMES[i], round(float(m[i]), 2)) for i in o]
if __name__ == '__main__':
    I = Interpreter(D + '/yamnet.tflite'); print(I.get_input_details()[0]['shape'], I.get_output_details()[0]['shape'], len(NAMES))
    for p in sys.argv[1:]:
        x, sr = ana.load(p); print('%-28s' % os.path.basename(p), '  '.join('%s %.2f' % t for t in top(x, sr)))
