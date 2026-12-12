#!/usr/bin/env python3
"""THE QUARREL'S BOX ON EACH KEY OF THE ELITE BRIGAND CROSSBOWMAN, for the look (the keeper's row O3229).

    python3 assets-src/body-la1-brigand-crossbowman-elite/quarrel-proof.py

The body test's point (a) (game-plan/GAME-PLAN-settings.md, `A part that the body's card names as a danger source it
holds or throws ... is not counted, and it must be there: give its box to the script ... and a reviewer ticks that
the part is present`). The sheet shows every key of part.json in the order of its sets, a row a clip, on a flat
ground, with the box of its row (`dangerExclude`, written by assets-src/body-common/danger-word.py) drawn in a pale
line, and beside each key the box's own pixels enlarged. It reads part.json and keys/quarrel.json (the record the
part's own maker keeps of the quarrel: the regular's quarrel.py, run on this folder by make.py) and writes nothing
but the sheet; it stops where a row's box and the record's part. No size of the game is typed: SHRINK, ZOOM and the
colours are the sheet's own.
"""
import importlib.util
import json
import os
import sys

from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
COMMON = os.path.abspath(os.path.join(HERE, '..', 'body-common'))
sys.path.insert(0, COMMON)   # sheet.py reads its own neighbours
spec = importlib.util.spec_from_file_location('sheet', os.path.join(COMMON, 'sheet.py'))
sheet = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sheet)

GROUND, LINE = (86, 88, 96), (236, 240, 224)
SHRINK, ZOOM, GAP = 2, 4, 12
STATUS = ("Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a "
          "store or given a copyright line before Brandon's word in writing.")


def main():
    part = json.load(open(os.path.join(HERE, 'part.json')))
    rec = json.load(open(os.path.join(HERE, 'keys', 'quarrel.json')))
    is_on = [k for k, v in rec['keys'].items() if v['quarrel'] == 'on']
    rows = {f['name']: f for f in part['frames']}
    sets = part['looks'][0]['sets']
    ims = {k: Image.open(os.path.join(HERE, rows[k]['file'])).convert('RGBA') for keys in sets.values() for k in keys}
    # one window on every key: the smallest that holds every key's body
    boxes = [im.getbbox() for im in ims.values()]
    win = (min(b[0] for b in boxes), min(b[1] for b in boxes), max(b[2] for b in boxes), max(b[3] for b in boxes))
    tw, th = (win[2] - win[0]) // SHRINK, (win[3] - win[1]) // SHRINK
    inset = max((b[2] - b[0]) for k in is_on for b in rows[k]['dangerExclude']) * ZOOM
    cell = tw + GAP + inset + GAP
    most = max(len(keys) for keys in sets.values())
    out = Image.new('RGB', (GAP + most * cell, GAP + len(sets) * (th + GAP)), GROUND)
    on = off = 0
    for r, keys in enumerate(sets.values()):
        for c, k in enumerate(keys):
            im = Image.new('RGBA', ims[k].size, GROUND + (255,))
            im.alpha_composite(ims[k])
            x, y = GAP + c * cell, GAP + r * (th + GAP)
            tile = im.crop(win).resize((tw, th), Image.LANCZOS)
            named = rows[k].get('dangerExclude')
            want = [rec['keys'][k]['after']['box']] if k in is_on else None
            if named != want:
                raise SystemExit(f'{k}: its row names {named}, the record {want}: run assets-src/body-common/danger-word.py')
            if named:
                on += 1
                for x0, y0, x1, y1 in named:
                    ImageDraw.Draw(tile).rectangle([(x0 - win[0]) // SHRINK - 1, (y0 - win[1]) // SHRINK - 1, (x1 - win[0]) // SHRINK + 1, (y1 - win[1]) // SHRINK + 1], outline=LINE)
                    big = im.crop((x0, y0, x1, y1)).resize(((x1 - x0) * ZOOM, (y1 - y0) * ZOOM), Image.NEAREST)
                    out.paste(big.convert('RGB'), (x + tw + GAP, y + (th - big.height) // 2))
                    ImageDraw.Draw(out).rectangle([x + tw + GAP - 1, y + (th - big.height) // 2 - 1, x + tw + GAP + big.width, y + (th - big.height) // 2 + big.height], outline=LINE)
            else:
                off += 1
            out.paste(tile.convert('RGB'), (x, y))
    worst_on = max((round(v['after']['share'], 4), k) for k, v in rec['keys'].items() if v['quarrel'] == 'on')
    worst_off = max((round(v['after']['share'], 4), k) for k, v in rec['keys'].items() if v['quarrel'] == 'off')
    which = sheet.main_of()
    lines = [
        f"Every key of the elite Brigand Crossbowman at half the source's size, a row a clip in part.json's order ({', '.join(sets)}). "
        f"A pale box is drawn on the {on} keys whose row of part.json names one (\"dangerExclude\"): the crimson quarrel on the bow, the danger source "
        f"his card names as held, left out of the body test (game-plan/GAME-PLAN-settings.md, the danger test on bodies, its point (a)). Beside each such key: the box's own pixels, {ZOOM} times enlarged. "
        f"The {off} keys with no box: the quarrel has flown or the bow is down.",
        f"The boxes and these figures are the maker's own record (keys/quarrel.json, written by the regular's quarrel.py on this folder): with the box left out the worst boxed "
        f"key holds {worst_on[0]} percent of its body in the window ({worst_on[1]}); the worst key with no box {worst_off[0]} percent ({worst_off[1]}); its line {rec['linePct']} percent.",
        "A tool's sheet on a flat ground: it shows where the box lies, not what a player sees. What the pack holds at the cut is measured by tests/world/bodies/danger.test.ts.",
        STATUS,
    ]
    done = sheet.legend(out, f"The quarrel's box on the keys of the elite Brigand Crossbowman, {which}", lines)
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    name = f"Dusk Knight - The elite Crossbowman's quarrel boxed on his keys, {which} - {done.width}x{done.height}.jpg"
    for old in os.listdir(os.path.join(HERE, 'proof')):
        if old.startswith("Dusk Knight - The elite Crossbowman's quarrel boxed on his keys, "):
            os.remove(os.path.join(HERE, 'proof', old))
    size = sheet.write(done, os.path.join(HERE, 'proof', name))
    print(f'proof/{name}: {size} bytes, {on} keys boxed, {off} without')


if __name__ == '__main__':
    main()
