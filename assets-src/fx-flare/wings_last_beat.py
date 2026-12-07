#!/usr/bin/env python3
"""THE KNIGHT'S WING'S BEAT IN STEPS OF THE RULES, READ BY NAME, for the sheet of the wing sweep's light (wings_last_sheet.py, wings_last_stills.sh).

No number of it is typed: the cue's length is `cues.<the rig's cue>.length_s` of src/data/sound.json, the steps a second `sim_step_hz` of
src/data/settings.json, and the shares of the beat (STATED by the knight painter, ruled by the lead Dec 7, 2026, 12:28 AM MT: "the beat a quarter, a half,
a quarter") the key `wing.beat` of the knight painter's own src/world/rider/rig.json, handed in as a copy read from his head. The sum is his
`wingState(since)` (src/world/rider/index.ts at 5f26f224, as he STATED it by mail): each state for its share of the cue, `since < to`; so a state begins
at the first whole step not under its edge.

  python3 assets-src/fx-flare/wings_last_beat.py <the rig's copy>      prints: <the beat's steps> <the spread's first step> <the closing's first step>
  CUT=1 python3 assets-src/fx-flare/wings_last_beat.py <a job's folder> <the tick the light is laid at>
      for the disk alone: cuts every still of the job, lossless and unscaled, to a piece about the knight's place of the state, and writes the cut into the facts
"""
import json
import math
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
HALF = 420   # PICK of this script: the cut piece's half side, px of the still


def beat_of(rig_path):
    w = json.loads(Path(rig_path).read_text())['wing']
    cue_s = json.loads((ROOT / 'src/data/sound.json').read_text())['cues'][w['cue']]['length_s']
    hz = json.loads((ROOT / 'src/data/settings.json').read_text())['sim_step_hz']['value']
    beat = cue_s * hz
    edges, at = [], 0.0
    for name, share in w['beat']:
        edges.append((name, math.ceil(at * beat - 1e-9)))
        at += share
    spread = next(e for n, e in edges if n == 'spread')
    close = next(e for n, e in edges if n != 'spread' and e > spread)
    return {'steps': round(beat), 'spread': spread, 'close': close, 'cue': w['cue'], 'cueS': cue_s, 'hz': hz, 'shares': w['beat'], 'rest': w['rest'],
            'states': [[n, e] for n, e in edges]}


def cut(out, at):
    from PIL import Image
    out = Path(out)
    for jf in sorted(out.glob('FACTS-*.json')):
        j = json.loads(jf.read_text())
        for s in j['stills']:
            f = out / Path(s['file']).name
            if 'cut' in s or not f.exists():
                continue
            if 'riderAt' not in s:   # the tick before the light is laid: not of the sheet
                f.unlink()
                continue
            im = Image.open(f)
            W, H = im.size
            r = s['riderAt']
            cx, cy = round(r['px']), round(r['py'])
            l = min(max(cx - HALF, 0), W - 2 * HALF)
            t = min(max(cy - HALF, 0), H - 2 * HALF)
            im.crop((l, t, l + 2 * HALF, t + 2 * HALF)).save(f, optimize=True)
            s['cut'] = [l, t, l + 2 * HALF, t + 2 * HALF]
            s['window'] = [W, H]
        j['laidAt'] = int(at)
        jf.write_text(json.dumps(j, indent=1))


if __name__ == '__main__':
    if os.environ.get('CUT'):
        cut(sys.argv[1], sys.argv[2])
    else:
        b = beat_of(sys.argv[1])
        print(b['steps'], b['spread'], b['close'])
