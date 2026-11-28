"""Shared helpers for the voice pipeline: read SCRIPT.md, build the text of a take."""
import re, json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ROW = re.compile(r'^\| ([0-9C]\.\d\d) \| ([^|]+?) \| (.+?) \|$', re.M)
BEAT = re.compile(r'^### Beat (\d+)', re.M)

def script():
    """-> list of dicts {id, who, dir, text, beat} in script order"""
    src = open(os.path.join(ROOT, 'SCRIPT.md'), encoding='utf-8').read()
    out = []
    marks = [(m.start(), int(m.group(1))) for m in BEAT.finditer(src)]
    for m in ROW.finditer(src):
        beat = max((b for p, b in marks if p < m.start()), default=0)
        who = m.group(2); d = ''
        if ' (' in who: who, d = who.split(' (', 1); d = d.rstrip(')')
        out.append(dict(id=m.group(1), who=who.strip(), dir=d, text=m.group(3).strip(), beat=beat))
    return out

def overrides():
    p = os.path.join(ROOT, 'voices', 'overrides.json')
    return json.load(open(p, encoding='utf-8')) if os.path.exists(p) else {}

def say(line, ov):
    """what the voice is asked to speak for this line"""
    t = ov.get(line['id'], {}).get('say', line['text'])
    return t.replace('…', '...').replace('—', ',').replace('’', "'")

def words(t):
    return re.findall(r"[a-z0-9']+", t.lower().replace('’', "'"))
