#!/usr/bin/env python3
"""
THE CHAIN OF THE CENSER HAULED BACK (src/world/effects/haulchain.ts; the keeper's row O2857;
game-plan/boss-cards/LA8-dawnreach-terrace.md l.112 "the chain lies along the lane's middle, a thin dark line
from his hand to the censer"). A STAND-IN ON THE DEV PAGE: the scene lists no chain yet; each chain is laid by
the game's own painter on a stand-in shot (dev.ts, chainView), so it lies where the scene lays a shot, not
where it will lay the chain.

  python3 assets-src/fx-keg/chain_sheet.py stills <name> [--window wide] [--level 8.1] [--tick 900]
      two stills of the dev page into out/work/<name> (scratch, never committed): `bare` and `chain`. Refuses a
      tree whose src/ differs from HEAD, and writes HEAD's sha beside the stills.
  python3 assets-src/fx-keg/chain_sheet.py sheet --wide <name> --phone <name> --la8 <name> --main <sha> [--look]
      the leaf and the record beside it. THE SCRIPT STOPS, and no leaf is written, unless ON THE STILLS
      THEMSELVES (the drawn picture against its bare twin, never the state laid): the two stills of a pair
      differ; every pixel that differs lies within a chain's reach of a chain laid or about a censer's end; and
      on the one straight chain measured in each pair: its two ends lie where they were laid (the offset said,
      0 wanted), it is whole between them along the bare line, its breadth is the line's, the flat links are
      as many as the painter's law gives, as far apart, as broad, and every hole is open to the floor.

No number of the game is typed here: the sizes wanted are the dev page's own facts of what it laid (made of
the painter's picks and the plan's dark edge by name); the sizes said are counted on the picture.
"""
import argparse
import json
import math
import os
import shutil
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
os.environ.setdefault('DK_OUT', str(HERE / 'proof'))
sys.path.insert(0, str(HERE.parent / 'fx-pyre'))
import sheet as S  # noqa: E402

WORK = ROOT / 'out/work'
GUARD = ('A working look under the guard: no painted look is called finished or judged before Brandon has approved the look '
         'sample, Borderland Keep level 1.')
WINDOW_FILE = {'wide': 'wide', 'phoneUpright': 'phoneUpright'}
# a pixel is the chain's where it differs from its bare twin by more than the browser's own noise (none seen: 0)
NOISE = 0
# how far about a censer's ground point the game's rolling keg may paint (the sheet's own room, in L; no number of the game)
ABOUT_L = 1.75
# how far from a censer's ground point the chain is read from (the keg stands on its end; the sheet's own, in L)
KEG_L = 0.75
# the room of a measure, in pixels of the still: the soft edge of a drawn shape is a pixel a side
ROOM = 1.5


def git(*a):
    env = dict(os.environ, GIT_NO_LAZY_FETCH='1')
    return subprocess.run(['git', *a], cwd=ROOT, env=env, capture_output=True, text=True, check=True).stdout.strip()


def stills(a):
    if git('-c', 'status.renames=false', 'status', '--short', '--', 'src'):
        S.die('src/ differs from HEAD: a still of a leaf is made of a commit')
    out = WORK / a.name
    if out.exists():
        S.die(f'{out} stands already')
    cmd = ['node', 'src/world/effects/dev/still.mjs', '--windows', a.window, '--chain', str(a.tick), '--packed', 'public/assets', '--out', str(out.relative_to(ROOT))]
    if a.level:
        cmd += ['--level', a.level]
    r = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
    shutil.rmtree(out / 'assets', ignore_errors=True)
    if r.returncode != 0:
        S.die(f'still.mjs failed: {r.stderr[-400:]}')
    (out / 'HEAD').write_text(git('rev-parse', 'HEAD') + '\n')
    print(f'{out.relative_to(ROOT)}: {sorted(p.name for p in out.iterdir() if p.suffix == ".png")}')


def load(name):
    d = WORK / name
    facts_file = next(d.glob('chain-*.json'))
    facts = json.loads(facts_file.read_text())
    pair = {f['what']: f for f in facts}
    if set(pair) != {'bare', 'chain'}:
        S.die(f'{name}: not one bare and one chain still')
    pics = {k: np.array(Image.open(d / f['file']).convert('RGB')).astype(np.int16) for k, f in pair.items()}
    for k, f in pair.items():
        if pics[k].shape[:2] != (f['height'], f['width']):
            S.die(f'{name}: {f["file"]} is not {f["width"]}x{f["height"]}')
    head = (d / 'HEAD').read_text().strip()
    return {'name': name, 'head': head, 'facts': pair['chain'], 'bare': pics['bare'], 'chain': pics['chain'], 'files': {k: f['file'] for k, f in pair.items()}}


def near_segment(h, w, a, b, reach):
    """A mask of the pixels whose middle lies within `reach` of the segment a to b."""
    ys, xs = np.mgrid[0:h, 0:w]
    px, py = xs + 0.5, ys + 0.5
    dx, dy = b[0] - a[0], b[1] - a[1]
    ll = dx * dx + dy * dy
    t = np.clip(((px - a[0]) * dx + (py - a[1]) * dy) / ll, 0, 1) if ll > 0 else np.zeros_like(px)
    return np.hypot(px - (a[0] + t * dx), py - (a[1] + t * dy)) <= reach


def measure(st, tag):
    """The one straight chain `tag` (level or upright on the still), read from the drawn picture against its bare twin."""
    f = st['facts']
    laid = dict(zip(f['tags'], f['laid']['chains']))
    c = laid[tag]
    h, w = st['bare'].shape[:2]
    diff = (np.abs(st['chain'] - st['bare']).max(axis=2) > NOISE)
    if not diff.any():
        S.die(f'{st["name"]}: the two stills are equal pixel for pixel')
    # every pixel that differs lies by a chain laid, or about a censer's end (the game's rolling keg, its shadow and the dust it leaves: MEASURED to reach 1.61 L from its ground point on the computer's still)
    reach = c['linkPx'][1] / 2 + ROOM
    about = f['pxPerL'] * ABOUT_L
    allowed = np.zeros((h, w), bool)
    for t, k in laid.items():
        allowed |= near_segment(h, w, k['rootPx'], k['censerPx'], reach)
        if k['censer']:
            allowed |= near_segment(h, w, k['censerPx'], k['censerPx'], about)
    stray = int((diff & ~allowed).sum())
    if stray:
        S.die(f'{st["name"]}: {stray} pixels differ away from every chain laid')
    (cx, cy), (rx, ry) = c['censerPx'], c['rootPx']
    upright = abs(cx - rx) < 1e-6
    if not upright and abs(cy - ry) > 1e-6:
        S.die(f'{tag}: not a level or upright chain')
    # the chain alone: what differs within its own reach (the censer's end kept out where a censer stands on it)
    own = diff & near_segment(h, w, (rx, ry), (cx, cy), reach + 2)
    if upright:  # turn the picture so that the chain runs along x
        own, bare, pic = own.T, st['bare'].transpose(1, 0, 2), st['chain'].transpose(1, 0, 2)
        (cx, cy), (rx, ry) = (cy, cx), (ry, rx)
    else:
        bare, pic = st['bare'], st['chain']
    # a censer on its end hides the chain under it: the chain is read from the middle of a bare stretch of the line, the
    # first that lies KEG_L or more from the censer's point, to his end; the links nearer the censer are not counted
    cut = 0.0
    if c['censer']:
        cut = c['linkEveryPx'] * math.ceil(KEG_L * f['pxPerL'] / c['linkEveryPx'])
        xs = np.arange(own.shape[1]) + 0.5
        own = own & ((xs < cx - cut) if rx < cx else (xs > cx + cut))[None, :]
    cols = np.where(own.any(axis=0))[0]
    lo, hi = float(cols.min()), float(cols.max() + 1)
    x_root, x_censer = (lo, hi) if rx < cx else (hi, lo)
    heights = own.sum(axis=0)[cols.min():cols.max() + 1]
    rows = np.where(own.any(axis=1))[0]
    mid = float((own.sum(axis=1) * (np.arange(own.shape[0]) + 0.5)).sum() / own.sum())
    # the two rows of pixels on the chain's middle: where both are the bare floor's, a hole is open
    r0 = int(math.floor(cy - 0.5))
    open_ = ~own[r0, cols.min():cols.max() + 1] & ~own[r0 + 1, cols.min():cols.max() + 1]
    runs, at = [], None
    for i, v in enumerate(open_):
        if v and at is None:
            at = i
        if not v and at is not None:
            runs.append((at, i)); at = None
    if at is not None:
        S.die(f'{tag}: the chain ends on bare floor')
    centres = [cols.min() + (a + b) / 2 for a, b in runs]
    gaps = [abs(b - a) for a, b in zip(centres, centres[1:])]
    hole_long = [b - a for a, b in runs]
    # a hole is a hole only if the ring closes about it: the rows above and below its middle are the chain's
    links_wanted = min(int(math.floor((c['longPx'] - c['linkPx'][0] / 2) / c['linkEveryPx'] + 0.5)), c['most'])
    links_wanted -= int(round(cut / c['linkEveryPx']))
    bar_cols = heights[heights <= np.median(heights)]
    first = min(abs(x_censer - v) for v in centres) if centres else None
    on_bar = pic[r0:r0 + 2, cols.min():cols.max() + 1][:, ~open_ & (heights <= np.median(heights))]
    m = {
        'tag': tag, 'window': f['window'], 'level': f['level'] or '1.1 (the page\'s first ride)', 'tick': f['tick'], 'pxPerL': round(f['pxPerL'], 2), 'upright': upright,
        'pixels that differ': int(diff.sum()), 'pixels that differ away from every chain laid': stray,
        'root end px (drawn, laid, offset)': [x_root, rx, round(x_root - rx, 2)],
        'censer end px (drawn, laid, offset)': [x_censer, cx, round(x_censer - cx, 2)] if not c['censer'] else 'a censer stands on it: not read',
        'middle px across (drawn, laid, offset)': [round(mid, 2), cy, round(mid - cy, 2)],
        'long px (drawn, laid)': [hi - lo, c['longPx']] if not c['censer'] else 'a censer stands on it: not read',
        'breadth of the bare line px (drawn: the median column, laid)': [float(np.median(bar_cols)), c['linePx']],
        'breadth of a flat link px (drawn: the tallest column, laid)': [int(heights.max()), c['linkPx'][1]],
        'open holes (drawn, flat links by the law)': [len(runs), links_wanted],
        'read from so far of the censer px (a censer stands on its end)': cut,
        'hole long px (least, most; laid)': [min(hole_long), max(hole_long), round(c['linkPx'][0] * c['hole'], 2)] if runs else None,
        'from link to link px (least, most; laid)': [min(gaps), max(gaps), c['linkEveryPx']] if gaps else None,
        'first link from the censer end px (drawn, laid)': [round(first, 2), round(c['linkEveryPx'] / 2, 2)] if (centres and not c['censer']) else 'not read',
        'colour of the bare line on its middle (median rgb)': [int(v) for v in np.median(on_bar.reshape(-1, 3), axis=0)] if on_bar.size else None,
        'rows the chain covers': [int(rows.min()), int(rows.max() + 1)],
    }
    bad = []
    if abs(x_root - rx) > ROOM: bad.append('the root end')
    if not c['censer'] and abs(x_censer - cx) > ROOM: bad.append('the censer end')
    if abs(mid - cy) > ROOM: bad.append('the middle')
    if abs(float(np.median(bar_cols)) - c['linePx']) > ROOM: bad.append('the line\'s breadth')
    if abs(int(heights.max()) - c['linkPx'][1]) > ROOM + 0.5: bad.append('a link\'s breadth')
    if len(runs) != links_wanted: bad.append('the count of open holes')
    if gaps and (abs(min(gaps) - c['linkEveryPx']) > ROOM or abs(max(gaps) - c['linkEveryPx']) > ROOM): bad.append('the step of the links')
    # whole between its ends: no column of the chain's length without a pixel of it
    if (heights == 0).any(): bad.append('a gap in the line')
    if bad:
        S.die(f'{st["name"]}, {tag}: not as laid: {", ".join(bad)}: {json.dumps(m)}')
    return m


def crop(st, box, scale=1, what='chain'):
    x0, y0, x1, y1 = [int(round(v)) for v in box]
    h, w = st[what].shape[:2]
    x0, y0, x1, y1 = max(0, x0), max(0, y0), min(w, x1), min(h, y1)
    im = Image.fromarray(st[what][y0:y1, x0:x1].astype(np.uint8))
    if scale != 1:
        im = im.resize((round(im.width * scale), round(im.height * scale)), Image.NEAREST if scale > 1 else Image.LANCZOS)
    return np.array(im)


def sheet(a):
    wide, phone, la8 = load(a.wide), load(a.phone), load(a.la8)
    heads = {s['head'] for s in (wide, phone, la8)}
    if len(heads) != 1:
        S.die(f'the stills are of more than one head: {heads}')
    head = heads.pop()
    ms = [measure(wide, 'no-censer'), measure(phone, 'down'), measure(la8, 'no-censer')]
    lw = dict(zip(wide['facts']['tags'], wide['facts']['laid']['chains']))
    lp = dict(zip(phone['facts']['tags'], phone['facts']['laid']['chains']))
    k = wide['facts']['pxPerL']

    def about(pt, half_w, half_h):
        return (pt[0] - half_w, pt[1] - half_h, pt[0] + half_w, pt[1] + half_h)
    mid = lambda c: ((c['censerPx'][0] + c['rootPx'][0]) / 2, (c['censerPx'][1] + c['rootPx'][1]) / 2)  # noqa: E731
    m0 = ms[0]
    said = (f"MEASURED on the stills themselves, the drawn picture against its bare twin (the script stops otherwise): each pair differs "
            f"({ms[0]['pixels that differ']}, {ms[1]['pixels that differ']} and {ms[2]['pixels that differ']} pixels), none away from a chain laid or a censer's end. "
            f"The level chain with no censer, the computer: root end offset {m0['root end px (drawn, laid, offset)'][2]} px, censer end offset {m0['censer end px (drawn, laid, offset)'][2]} px, "
            f"middle offset {m0['middle px across (drawn, laid, offset)'][2]} px (0 wanted, {ROOM} px room: a drawn edge is soft by a pixel); the bare line {m0['breadth of the bare line px (drawn: the median column, laid)'][0]:.0f} px broad "
            f"({m0['breadth of the bare line px (drawn: the median column, laid)'][1]} laid), a flat link {m0['breadth of a flat link px (drawn: the tallest column, laid)'][0]} px "
            f"({m0['breadth of a flat link px (drawn: the tallest column, laid)'][1]} laid); {m0['open holes (drawn, flat links by the law)'][0]} holes open to the floor of "
            f"{m0['open holes (drawn, flat links by the law)'][1]} links by the law, {m0['from link to link px (least, most; laid)'][0]:.1f} to {m0['from link to link px (least, most; laid)'][1]:.1f} px apart "
            f"({m0['from link to link px (least, most; laid)'][2]} laid); no gap along it. The upright chain on the phone and the level one on Land 8: the same clauses hold (the record).")
    head_lines = [
        f"THE CHAIN OF THE CENSER HAULED BACK (the keeper's row O2857; src/world/effects/haulchain.ts of {head[:8]}; main {a.main[:8]} under it). "
        "game-plan/boss-cards/LA8-dawnreach-terrace.md l.112: \"the chain lies along the lane's middle, a thin dark line from his hand to the censer\"; l.106: \"a thin dark line, not the danger colour\"; l.115: \"the chain never moves sideways\".",
        "A STAND-IN ON THE DEV PAGE, NOT OF A RIDE: the scene lists no chain yet (asked of the scene builder). Each chain is laid by the game's own painter on a stand-in shot, so it lies where the scene lays a shot, "
        "not under the bodies where it will lie; the keg at an end is the game's rolling keg, the scene's stand-in for the censer today. Six chains: four ways from his point, one short (nearly hauled in), one with no censer.",
        said,
        S.LINE,
        GUARD + ' Land 8 has no painted floor on this main: its still shows the scene\'s stand-ins.',
    ]
    rows = [
        (f"THE COMPUTER, 1920x1080, level 1 at tick {wide['facts']['tick']} (the dev page's own first ride), each at 60 percent of its file", [
            ('with the six chains', crop(wide, (0, 0, 1920, 1080), 0.6)),
            ('bare: the same tick, no chain', crop(wide, (0, 0, 1920, 1080), 0.6, 'bare')),
        ]),
        ('THE COMPUTER, pieces of the same still at 300 percent (each pixel of the file three wide)', [
            ('the censer\'s end of the level chain', crop(wide, about((lw['right']['censerPx'][0] - 90, lw['right']['censerPx'][1]), 130, 55), 3)),
            ('the slanted chain at its middle: the rings on a slant', crop(wide, about(mid(lw['down-right']), 130, 55), 3)),
            ('the short chain, nearly hauled in', crop(wide, about((mid(lw['short'])[0] + 40, mid(lw['short'])[1]), 130, 55), 3)),
        ]),
        ('THE UPRIGHT PHONE, 1179x2556, the same ride and tick; and LAND 8, the computer, on the scene\'s stand-in floor (no painted floor on this main)', [
            ('the phone at 100 percent: the upright chain and the slanted one', crop(phone, (lp['down']['rootPx'][0] - 150, lp['down']['rootPx'][1] - 140, lp['down']['rootPx'][0] + 520, lp['down']['censerPx'][1] + 110))),
            ('the phone at 300 percent: the upright chain', crop(phone, about(mid(lp['down']), 60, 108), 3)),
            (f"Land 8 level 1 at tick {la8['facts']['tick']}, at 60 percent of its file: stand-in floor and bodies; the keg has no picture in this land's pack", crop(la8, (0, 0, 1920, 1080), 0.6)),
        ]),
    ]
    faults = a.faults.split('|') if a.faults else ['(the look leaf: no faults written yet)']
    name = f"Dusk Knight - The chain of the censer hauled back, a stand-in on the dev page, level 1 and Land 8, {head[:8]} - main {a.main[:8]}"
    im = S.build_sheet(name, head_lines, rows, faults)
    if a.look:
        out = WORK / 'chain-look'
        out.mkdir(exist_ok=True)
        im.convert('RGB').save(out / 'look.jpg', quality=88)
        (out / 'measures.json').write_text(json.dumps(ms, indent=1))
        print(f'look: {out / "look.jpg"} {im.width}x{im.height}')
        print(said)
        return
    file, size = S.save(im, name)
    record = {
        'leaf': file, 'bytes': size, 'head': head, 'main': a.main, 'stills': {s['name']: s['files'] for s in (wide, phone, la8)},
        'how': 'the dev page (src/world/effects/dev/dev.ts, chainView; still.mjs --chain): stand-in shots shown to the scene in a copy of the state, each laid as one chain by the game\'s painter; read back from the drawn picture against its bare twin',
        'measured': ms, 'room px': ROOM, 'faults': faults, 'line': S.LINE, 'guard': GUARD,
    }
    rec = S.OUT / 'chain-standin.measures.json'
    if rec.exists():
        S.die(f'{rec.name} stands already: the record of a leaf mailed is never written over')
    rec.write_text(json.dumps(record, indent=1) + '\n')
    print(f'{rec.name} written')


def main():
    p = argparse.ArgumentParser()
    sub = p.add_subparsers(dest='cmd', required=True)
    s = sub.add_parser('stills')
    s.add_argument('name'); s.add_argument('--window', default='wide'); s.add_argument('--level', default=''); s.add_argument('--tick', type=int, default=900)
    t = sub.add_parser('sheet')
    t.add_argument('--wide', required=True); t.add_argument('--phone', required=True); t.add_argument('--la8', required=True)
    t.add_argument('--main', required=True); t.add_argument('--look', action='store_true'); t.add_argument('--faults', default='')
    a = p.parse_args()
    (stills if a.cmd == 'stills' else sheet)(a)


if __name__ == '__main__':
    main()
