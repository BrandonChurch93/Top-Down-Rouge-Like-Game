"""Does the layout lint (python3 -m dk.measure --fit-layout) say what compose.py says?

For each layout and each Text size, compose.py lays the layout out in Chromium and writes its measures; the lint
measures the same layout with dk/measure.py and no browser. The test passes when the two name the same text elements
as misses. Pictures go to a temporary folder that is deleted at the end.

    python3 -B -m dk.tests.test_fit_layout                 the two upright phone layouts in layouts/
    python3 -B -m dk.tests.test_fit_layout a.json b.json   your own layouts
"""
import json, os, shutil, subprocess, sys, tempfile
from dk import measure

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DEFAULT = ['proof/hand_layouts/pause_upright_phone.json', 'proof/hand_layouts/levelup_upright_phone.json']     # the tool's release 3 (Dec 1, 4:44 PM MT; P2C-170 (f)) moved the hand layouts there


def main(argv):
    files = [a for a in argv if a.endswith('.json')] or DEFAULT
    tmp = tempfile.mkdtemp(prefix='dk_fit_'); bad = 0; texts = 0; missed = 0
    try:
        for f in files:
            base = os.path.splitext(os.path.basename(f))[0]
            for s in (1.25, 1.5):
                subprocess.run([sys.executable, '-B', 'compose.py', f, '--text-scale', str(s), '--out', tmp], cwd=ROOT, capture_output=True, text=True)
                p = os.path.join(tmp, f'{base}_t{int(s * 100)}_measures.json')
                if not os.path.exists(p): print(f'FAIL {f} at {s * 100:g}%: compose.py wrote no measures'); bad += 1; continue
                with open(p, encoding='utf-8') as fh: d = json.load(fh)
                tool = {t['name'] for t in d['texts'] if t['over_x'] > 0.05 or t['over_y'] > 0.5 or t['lines_used'] > t['lines_allowed']}
                r = measure.fit_layout(os.path.join(ROOT, f), text_scales=[s], quiet=True)
                lint = {m['element'].split(' > ')[-1] for m in r['misses'] if m['what'] == 'drawn'}
                texts += len(d['texts']); missed += len(tool)
                ok = tool == lint; bad += 0 if ok else 1
                print(f'{"ok  " if ok else "FAIL"} {f} at {s * 100:g}%: {len(d["texts"])} texts; compose.py misses {len(tool)}, lint misses {len(lint)}'
                      + ('' if ok else f'; only compose.py: {sorted(tool - lint)}; only lint: {sorted(lint - tool)}'))
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    print(f'{len(files)} layouts, {texts} texts, {missed} misses by compose.py; runs that differ: {bad}')
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
