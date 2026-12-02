import sys, os, json, importlib, glob, time, collections, hashlib
ROOT = os.getcwd(); sys.path.insert(0, ROOT)
from dk import shapes, chrome, widgets
t0 = time.time(); n = 0; stops = []; misses = collections.Counter(); missl = []; warn = collections.Counter(); hs = {}; hw = {}
if os.environ.get('NO140'): shapes.DISPLAY2_PLATE_STEPS = shapes.DISPLAY2_STEPS
KEYS = set(json.load(open(os.environ['KEYS']))) if os.environ.get('KEYS') else None
def heads(x, out=None):
    out = [] if out is None else out
    if isinstance(x, dict):
        n = str(x.get('name', ''))
        if n.endswith(' word') and str(x.get('style', '')).startswith('title') and 'size' in x: out.append([n, x['size'], x.get('lines') or 1])
        for v in x.values(): heads(v, out)
    elif isinstance(x, (list, tuple)):
        for v in x: heads(v, out)
    return out
mods = sorted(os.path.basename(p)[:-3] for p in glob.glob(os.path.join(ROOT, 'screens', '*.py')) if not os.path.basename(p).startswith('__'))
only = sys.argv[2].split(',') if len(sys.argv) > 2 else None
for name in mods:
    if only and name not in only: continue
    try:
        mod = importlib.import_module('screens.' + name)
        if not all(hasattr(mod, k) for k in ('moments', 'build')): continue
        moments = mod.moments()
    except Exception as e:
        stops.append([name, '-', '-', 0, 'import: ' + str(e)[:200]]); continue
    for sc in [float(x) for x in os.environ.get("SC", "1,1.25,1.5").split(",")]:
        for m in moments:
            for sn in shapes.NAMES:
                if sn not in m.get('shapes', shapes.NAMES): continue
                if KEYS is not None and f"{name}|{m['id']}|{sn}|{sc}" not in KEYS: continue
                n += 1
                try:
                    del chrome.OWED[:]
                    lay = mod.build(shapes.get(sn, sc), m)
                    ms = lay.get('_misses', [])
                    if ms: misses[name] += len(ms); missl.append([name, m['id'], sn, sc, ms[0][:200]])
                    warn[name] += len(lay.get('_warnings', []))
                    hw[f"{name}|{m['id']}|{sn}|{sc}"] = heads(lay['elements'])
                    hs[f"{name}|{m['id']}|{sn}|{sc}"] = hashlib.md5(json.dumps(lay['elements'], sort_keys=True, default=str).encode()).hexdigest()[:12] + '|' + str(len(lay.get('_warnings', [])))
                except Exception as e:
                    stops.append([name, m['id'], sn, sc, (type(e).__name__ + ': ' + str(e))[:260]])
json.dump({'layouts': n, 'stops': stops, 'misses': dict(misses), 'missl': missl[:80], 'warn': dict(warn), 'hist': {}, 'hs': hs, 'hw': hw, 's': round(time.time() - t0)}, open(sys.argv[1], 'w'), indent=0)
