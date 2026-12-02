#!/usr/bin/env python3
"""look_one.py: the lead's own look at one layout, built in memory from the live screens/ code and drawn into the
lead's own folder (/tmp/lead_view/cx/<module>/), so that no picture, measures file or layout file in the tool's
out/ and layouts/ is touched. Usage (from anywhere), through the slot:
  DK_PRIORITY=1 bash lead/g2/slot.sh python3 lead/look_one.py <module> <moment> <shape> <1|1.25|1.5> [more moment shape scale ...]
Prints one line per picture: its path, PASS or the MISS lines of the tool."""
import importlib, json, os, subprocess, sys
ROOT = '/home/user/workspace/dk_compose'; OUT = '/tmp/lead_view/s23b'
sys.path.insert(0, ROOT); os.chdir(ROOT)
from dk import shapes, chrome
def main(a):
    name = a[0]; mod = importlib.import_module(f'screens.{name}'); ms = {m['id']: m for m in mod.moments()}
    out = os.path.join(OUT, name); os.makedirs(out, exist_ok=True); by = {}
    for i in range(1, len(a), 3):
        mid, sn, sc = a[i], a[i + 1], float(a[i + 2]); m = ms[mid]; S = shapes.get(sn, sc)
        del chrome.OWED[:]; lay = mod.build(S, m)
        lay.setdefault('screen', f'{mod.TITLE}, {mid}'); lay.setdefault('screen_id', mod.ID)
        for k in ('_warnings', '_misses'):
            for x in lay.pop(k, []): print(k, mid, sn, sc, x)
        d = os.path.join(out, f't{int(sc * 100)}'); os.makedirs(d, exist_ok=True)
        p = os.path.join(d, f'{mid}_{sn}.json'); json.dump(lay, open(p, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
        by.setdefault(sc, []).append(p)
    for sc, files in by.items():
        d = os.path.join(out, f't{int(sc * 100)}')
        cmd = [sys.executable, os.path.join(ROOT, 'compose.py')] + files + ['--out', d, '--format', 'webp']
        if sc != 1: cmd += ['--text-scale', f'{sc:g}']
        r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
        for l in (r.stdout + r.stderr).splitlines():
            if l.strip(): print(l[:300])
        print('exit', r.returncode, 'in', d)
if __name__ == '__main__': main(sys.argv[1:])
