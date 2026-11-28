"""The film's own sound code, lifted out of src/ so that the samples are made by exactly what the film runs."""
import re, pathlib
ROOT = pathlib.Path(__file__).resolve().parent.parent
def film_sound_js():
    """rng, the noise buffer, the kit of effects, the output chain and the hall: as text, at top level"""
    util = (ROOT / 'src' / '10-util.js').read_text().split('\n'); snd = (ROOT / 'src' / '75-sound.js').read_text().split('\n')
    one = lambda lines, start: next(l for l in lines if l.startswith(start))
    i0 = next(i for i, l in enumerate(snd) if l.startswith('  function kit(ctx, out) {')); i1 = next(i for i in range(i0, len(snd)) if snd[i] == '  }')
    out = [one(util, 'function rng(seed)'), one(snd, '  const noiseBuf = '), *snd[i0:i1 + 1], one(snd, '  const LEVEL = '), one(snd, '  const chain = '), one(snd, '  const hall = ')]
    js = '\n'.join(l[2:] if l.startswith('  ') else l for l in out); assert 'shimmer(at)' in js and 'createDynamicsCompressor' in js and 'createConvolver' in js
    return js
def beds_js():
    """the four beds as the film builds them (it calls the context ac and the output master), and the level the film gives each at full"""
    snd = (ROOT / 'src' / '75-sound.js').read_text(); lines = snd.split('\n')
    i0 = next(i for i, l in enumerate(lines) if l.strip().startswith('const nb = noiseBuf(ac), src = ')); i1 = next(i for i in range(i0, len(lines)) if lines[i].strip().startswith('bedN = {'))
    gains = {k: float(re.search(r'bedN\.%s\.g\.gain\.setTargetAtTime\(([\d.]+) \*' % k, snd).group(1)) for k in ('wind', 'air', 'drone', 'sub')}
    return '\n'.join(l.strip() for l in lines[i0:i1]), gains
def cry_js(): return (ROOT / 'sfx' / 'cry.js').read_text()
