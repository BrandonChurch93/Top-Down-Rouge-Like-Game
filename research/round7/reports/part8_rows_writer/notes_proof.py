#!/usr/bin/env python3
"""Proof that notes_apply.py refuses what it must (LR229 (1)).

    python3 notes_proof.py <base copy of game-plan/LEAD-RULINGS.md>

Each planted fault is run with the real notes.json changed in one place, on a throwaway
copy under /tmp. The script must exit 1 and must leave the file byte for byte as it was.
A sound run must exit 0, a second run must change nothing, and --check-only must change nothing.
"""
import copy
import hashlib
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
BASE = Path(sys.argv[1])
NOTES = json.loads((HERE / 'notes.json').read_text(encoding='utf-8'))


def run(notes, pre=None, args=()):
    d = Path(tempfile.mkdtemp(prefix='notes_proof_', dir='/tmp'))
    try:
        (d / 'game-plan').mkdir()
        f = d / 'game-plan' / 'LEAD-RULINGS.md'
        shutil.copy(BASE, f)
        if pre:
            f.write_text(pre(f.read_text(encoding='utf-8')), encoding='utf-8')
        (d / 'n.json').write_text(json.dumps(notes, ensure_ascii=False), encoding='utf-8')
        h0 = hashlib.sha256(f.read_bytes()).hexdigest()
        cmd = [sys.executable, str(HERE / 'notes_apply.py'), '--root', str(d), '--notes', str(d / 'n.json'), *args]
        r1 = subprocess.run(cmd, capture_output=True, text=True)
        h1 = hashlib.sha256(f.read_bytes()).hexdigest()
        r2 = subprocess.run(cmd, capture_output=True, text=True)
        h2 = hashlib.sha256(f.read_bytes()).hexdigest()
        return r1, h0, h1, r2, h2
    finally:
        shutil.rmtree(d, ignore_errors=True)


def change(i, **kw):
    n = copy.deepcopy(NOTES)
    n[i].update(kw)
    return n


PLANTS = [
    ('a row that is not in the file', change(0, row='LR999'), None),
    ('a | character in a note', change(1, note=NOTES[1]['note'].replace(' also skips', ' | also skips')), None),
    ('a quotation mark in a note', change(1, note=NOTES[1]['note'].replace('`Space`', '"Space"')), None),
    ('a note whose brackets do not pair', change(4, note=NOTES[4]['note'].replace('(LR226)', '(LR226')), None),
    ('a note that names another ruling than its by field', change(0, by='LR370'), None),
    ('where is neither head nor end', change(0, where='middle'), None),
    ('the same row and ruling twice', NOTES + [copy.deepcopy(NOTES[0])], None),
    ('words the note answers are gone from the row', NOTES, lambda t: t.replace('local dim only', 'a local dim', 1)),
    ('the row stands twice in the file', NOTES, lambda t: t + [l for l in t.split('\n') if l.startswith('| LR153 | ')][0] + '\n'),
    ('the row has five cells', NOTES, lambda t: t.replace('| LR153 | Frozen field | ', '| LR153 | Frozen | field | ', 1)),
    ('the row already carries a note by that ruling in other words', NOTES,
     lambda t: t.replace('| LR153 | Frozen field | ', '| LR153 | Frozen field | (Read with LR369 of Nov 30, 2026: other words.) ', 1)),
    ('the last of ten notes is at fault: the nine before it must not be applied', change(9, row='LR998'), None),
]

bad = 0
r1, h0, h1, r2, h2 = run(NOTES)
ok = r1.returncode == 0 and h1 != h0 and r2.returncode == 0 and h2 == h1 and 'NOTHING TO DO' in r2.stdout
print(f"sound run: first exit {r1.returncode}, file changed {h1 != h0}; second exit {r2.returncode}, file changed {h2 != h1}: {'as it must be' if ok else 'WRONG'}")
bad += not ok
r1, h0, h1, r2, h2 = run(NOTES, args=('--check-only',))
ok = r1.returncode == 0 and h1 == h0
print(f"check only: exit {r1.returncode}, file changed {h1 != h0}: {'as it must be' if ok else 'WRONG'}")
bad += not ok
for what, notes, pre in PLANTS:
    r1, h0, h1, r2, h2 = run(notes, pre)
    ok = r1.returncode == 1 and h1 == h0
    line = [l.strip() for l in r1.stdout.split('\n') if l.strip().startswith('note ') and ': ' in l and '->' not in l]
    print(f"planted, {what}: exit {r1.returncode}, file changed {h1 != h0}: {'refused' if ok else 'NOT REFUSED'}"
          + (f" [{line[0][:110]}]" if line else ''))
    bad += not ok
print('PASS: the sound runs behave and every planted fault is refused with the file untouched' if not bad else f'FAIL: {bad}')
sys.exit(1 if bad else 0)
