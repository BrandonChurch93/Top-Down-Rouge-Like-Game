#!/usr/bin/env python3
"""look_head.py: the lead's trial of a head's word under its crest, drawn into /tmp/lead_view/hx/<variant>/<module>/.
Nothing in the tool's out/ and layouts/ is touched; the live library is read, the trial's figures are set in memory.
  DK_PRIORITY=1 bash lead/g2/slot.sh python3 lead/look_head.py <variant> <air> <module> <moment> <shape> <scale> [...]
variant 'b': stamp 23 as live. variant 'ink': 'head2' off, the capitals' top <air> of S.pad_s times the Text size under the crest's foot."""
import importlib, json, os, subprocess, sys
ROOT = '/home/user/workspace/dk_compose'; OUT = '/tmp/lead_view/hx'
sys.path.insert(0, ROOT); os.chdir(ROOT)
from dk import shapes, chrome, widgets as w
def main(a):
    var, air, name = a[0], float(a[1]), a[2]; a = a[3:]
    mod = importlib.import_module(f'screens.{name}'); ms = {m['id']: m for m in mod.moments()}
    out = os.path.join(OUT, var, name); os.makedirs(out, exist_ok=True); by = {}
    air0 = w.HEAD_AIR
    for i in range(0, len(a), 3):
        mid, sn, sc = a[i], a[i + 1], float(a[i + 2]); m = ms[mid]; S = shapes.get(sn, sc)
        if var != 'b': w.OPEN23.discard('head2'); w.HEAD_AIR = air * sc
        del chrome.OWED[:]; del w.REC[:]
        try: lay = mod.build(S, m)
        except Exception as e:
            print('STOP', mid, sn, sc, str(e)[:300]); continue
        heads = [r for r in w.REC if r.get('k') == 'head2']
        print('HEAD', var, mid, sn, sc, json.dumps(heads[:2])[:300])
        lay.setdefault('screen', f'{mod.TITLE}, {mid}'); lay.setdefault('screen_id', mod.ID)
        print('NOTE', mid, sn, sc, str(lay.get('note'))[:200])
        for k in ('_warnings', '_misses'):
            for x in lay.pop(k, []): print(k, mid, sn, sc, x)
        d = os.path.join(out, f't{int(sc * 100)}'); os.makedirs(d, exist_ok=True)
        p = os.path.join(d, f'{mid}_{sn}.json'); json.dump(lay, open(p, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
        by.setdefault(sc, []).append(p)
    w.HEAD_AIR = air0
    for sc, files in by.items():
        d = os.path.join(out, f't{int(sc * 100)}')
        cmd = [sys.executable, os.path.join(ROOT, 'compose.py')] + files + ['--out', d, '--format', 'webp']
        if sc != 1: cmd += ['--text-scale', f'{sc:g}']
        r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
        for l in (r.stdout + r.stderr).splitlines():
            if l.strip() and ('MISS' in l or 'PASS' in l or 'Error' in l): print(l[:260])
        print('exit', r.returncode, 'in', d)
if __name__ == '__main__': main(sys.argv[1:])
