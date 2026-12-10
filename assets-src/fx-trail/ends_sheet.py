#!/usr/bin/env python3
"""
THE TRAIL'S ENDS AND TURNS, BEFORE AND AFTER, ON THE GAME'S OWN PAGE: one leaf a step of a ride.

  python3 assets-src/fx-trail/ends_sheet.py --before <dir> --after <dir> --steps 393,640 --main <sha8> --head <sha8> \
      --ride "<what the ride is>" [--times 3] [--pad 24] --out assets-src/fx-trail/proof \
      [--window "the iPad"] [--band "the band of Blazing Hooves"] [--record ends-sheet-ipad.json] \
      [--before-says "<what the left still is>"] [--after-says "<what the right still is>"] [--what "<the leaf's name>"] [--append]

--window: the word of the window the stills were drawn in (the computer when not said); --band: which band of the
trail the ride had reached at these steps, when it is not the first; both go into the leaf's words and its file's
name. --record: the name of the record written beside the leaves (ends-sheet.json when not said), so that a
second run does not write over the record of the first. --before-says, --after-says: what the two stills are, when
they are not the pack as it stands and the eleven frames (the fourth cut sets the eleven beside the nineteen);
--what: the words of the leaf's head and of its file's name ("its ends and turns" when not said). --append: the
record holds a list of runs and this run is added to it (a record that is not a list is not written over).

<dir>: what assets-src/fx-pyre/pyre_views.mjs wrote (s<step>.png and views.json), of ONE ride at the same steps:
--before of the page built of the head with the pack as it stands (the pack holds none of the eleven new frames,
and the painter lays the trail as it did), --after of the same head with the eleven frames laid as sheets more of
the common pack by the packer's own hands (assets-src/fx-falcon/sheet_pack.mjs).

THE PROOF, made before a leaf is written (the lead's rule on every sheet that sets two states side by side):
the two stills of a step are not equal px for px, or the script stops; and the PLACE the leaf shows is MEASURED on
the stills themselves: the box of every px at which the two differ. Nothing is read from the state.
The leaf shows that box (with --pad px about it) of both stills at true size, and the same px --times as large,
not smoothed, so that an edge in it is an edge of the game's own picture.
"""
import hashlib
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'fx-snare'))
from snare_sheet import BOLD, DIM, GROUND, INK, PARTNER, WARN, head_of  # noqa: E402

GUARD = 'A working look under the guard: no painted look is called finished or judged before Brandon has approved the look sample, Borderland Keep level 1.'
LIMIT = 3_000_000


def arg(name, default=None):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default


def main():
    before, after, out = arg('--before'), arg('--after'), arg('--out')
    times, pad = int(arg('--times', '3')), int(arg('--pad', '24'))
    window, band, record = arg('--window', 'the computer'), arg('--band'), arg('--record', 'ends-sheet.json')
    also = f', {band}' if band else ''
    what = arg('--what', 'its ends and turns')
    before_says = arg('--before-says', 'the pack as it stands (none of the eleven new frames: the trail is laid as it was)')
    after_says = arg('--after-says', "the same head, the eleven frames laid as sheets more of the common pack by the packer's own hands (a scratch; the sheets builder has not packed them)")
    said = {'made by': 'assets-src/fx-trail/ends_sheet.py', 'what': arg('--what', 'its ends and turns'), 'before is': arg('--before-says'), 'after is': arg('--after-says'), 'main': arg('--main'), 'head': arg('--head'), 'ride': arg('--ride'), 'window': window, 'band': band, 'leaves': []}
    for step in [int(s) for s in arg('--steps').split(',')]:
        pa, pb = os.path.join(ROOT, before, f's{step}.png'), os.path.join(ROOT, after, f's{step}.png')
        a, b = Image.open(pa).convert('RGB'), Image.open(pb).convert('RGB')
        if a.size != b.size:
            raise SystemExit(f'ends sheet: step {step}: the two stills are not one size')
        na, nb = np.asarray(a).astype(np.int32), np.asarray(b).astype(np.int32)
        diff = np.abs(na - nb).max(axis=2)
        if not diff.any():
            raise SystemExit(f'ends sheet: step {step}: the two stills are EQUAL px for px: no leaf is made of them')
        ys, xs = np.nonzero(diff)
        box = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]
        x0, y0 = max(0, box[0] - pad), max(0, box[1] - pad)
        x1, y1 = min(a.width, box[2] + pad), min(a.height, box[3] + pad)
        # a leaf is never drawn larger than its file can hold at true px: the times fall until two cuts fit side by side
        t = times
        while t > 1 and ((x1 - x0) * t * 2 + 48 > 4000 or (y1 - y0) * t > 2600):
            t -= 1
        cuts = [im.crop((x0, y0, x1, y1)) for im in (a, b)]
        bigs = [c.resize((c.width * t, c.height * t), Image.NEAREST) for c in cuts]
        cw, ch = cuts[0].size
        width = max(2 * bigs[0].width + 48, 2 * cw + 48, 1100)
        lines = [
            (f"{arg('--ride')}, step {step} of the ride{also}, the window of {window} {a.width}x{a.height}, seed 20261202: the game's own page of the head {arg('--head')} over main {arg('--main')}. "
             f"LEFT, BEFORE: {before_says}. RIGHT, AFTER: {after_says}. "
             f"ABOVE: {cw}x{ch} px of the window at true size. BELOW: the same px {t} times as large, not smoothed.", INK),
            (f"MEASURED on the two stills themselves: they are NOT equal px for px; {int((diff > 0).sum()):,} px differ, the most by {int(diff.max())} of 255 on a channel; "
             f"every px that differs lies in the box x {box[0]} to {box[2]}, y {box[1]} to {box[3]} of the window, and the leaf shows that box with {pad} px about it.", DIM),
            (PARTNER, WARN),
            (GUARD, WARN),
        ]
        hl, hfont, hh = head_of(lines, width, size=17, lead=23, top=54)
        leaf = Image.new('RGB', (width, hh + ch + 34 + bigs[0].height + 16), GROUND)
        d = ImageDraw.Draw(leaf)
        d.text((16, 14), f"DUSK KNIGHT. THE MOUNT'S FIRE TRAIL: {what.upper()}, BEFORE AND AFTER", font=ImageFont.truetype(BOLD, 24), fill=INK)
        for text, ink, y in hl:
            d.text((16, y), text, font=hfont, fill=ink)
        half = width // 2
        for i, word in enumerate(('BEFORE', 'AFTER')):
            d.text((16 + i * half, hh), word, font=ImageFont.truetype(BOLD, 18), fill=INK)
            leaf.paste(cuts[i], (16 + i * half, hh + 26))
            leaf.paste(bigs[i], (16 + i * half, hh + 34 + ch))
        name = f"Dusk Knight - The mounts fire trail, {what}, before and after, step {step}, Borderland Keep level 1, {window}{also}, true size and {t} times - main {arg('--main')} - {leaf.width}x{leaf.height}.png"
        path = os.path.join(ROOT, out, name)
        os.makedirs(os.path.dirname(path), exist_ok=True)
        leaf.save(path, 'PNG', optimize=True)
        size = os.path.getsize(path)
        if size > LIMIT:
            raise SystemExit(f'ends sheet: {name} is {size:,} B, over {LIMIT:,} B')
        back = Image.open(path)
        if back.size != leaf.size:
            raise SystemExit('ends sheet: the file is not the leaf')
        said['leaves'].append({'step': step, 'file': name, 'bytes': size, 'size': list(leaf.size), 'sha256': hashlib.sha256(open(path, 'rb').read()).hexdigest(),
                               'stillsDiffer': True, 'pxThatDiffer': int((diff > 0).sum()), 'mostBy': int(diff.max()), 'boxOfTheDifference': box, 'shown': [x0, y0, x1, y1], 'times': t,
                               'before': {'file': os.path.relpath(pa, ROOT), 'sha256': hashlib.sha256(open(pa, 'rb').read()).hexdigest()},
                               'after': {'file': os.path.relpath(pb, ROOT), 'sha256': hashlib.sha256(open(pb, 'rb').read()).hexdigest()}})
        print(f'{name}: {size:,} B; {int((diff > 0).sum()):,} px differ, box {box}')
    for which, folder in (('before', before), ('after', after)):
        v = os.path.join(ROOT, folder, 'views.json')
        if os.path.exists(v):
            said[which + 'Views'] = json.load(open(v))
    if '--append' in sys.argv:
        runs = json.load(open(os.path.join(ROOT, out, record))) if os.path.exists(os.path.join(ROOT, out, record)) else []
        if not isinstance(runs, list):
            raise SystemExit(f'ends sheet: {record} holds one run and no list: --append does not write over it')
        said = runs + [said]
    json.dump(said, open(os.path.join(ROOT, out, record), 'w'), indent=1)
    open(os.path.join(ROOT, out, record), 'a').write('\n')


if __name__ == '__main__':
    main()
