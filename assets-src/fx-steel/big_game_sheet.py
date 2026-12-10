#!/usr/bin/env python3
"""
THE SPRAY OF A BIG BODY'S DEATH ON THE GAME'S OWN PAGE, BEFORE AND AFTER (the Giant Boar Raider, level 1 of Borderland
Keep; the card, game-plan/boss-cards/LA1-borderland-keep.md l.27: "it crumbles into a short dark-red spray and dust
that fades").

Both pages are LOCAL TRIALS, never pushed: this folder's head with the giants painter's src/world/bodies/big laid over
it by path (his head calls the spray and is not landed), his painter.ts reading ../../effects/big. AFTER is that page;
BEFORE is the same page with steel.ts BIG as its words stood before the cure. The stills are the game's own
(assets-src/fx-pyre/pyre_views.mjs --replay <ride> --window wide --steps a,b,c --out <dir>), of one ride
(src/world/bodies/big/dev/level-ride.mjs --level LA1.1 --window wide: rider none, seed 20261202).

  python3 assets-src/fx-steel/big_game_sheet.py --before <dir> --after <dir> --head <sha> --giants <sha> --main <sha> --out assets-src/fx-steel/proof [--cell WxH] [--every N] [--first]

One leaf a window (the window is read from the pages' own records); the record is proof/big-game.measures.json for the
wide window and proof/big-game-<window>.measures.json for another. What a fresh eye would fault is not the script's to
know: it is written by the one who looked into big-game-looks.json, a window an entry, after a first leaf made with
--first into scratch.

PROVES before the leaf is written, and breaks if a proof fails:
  1. THE SAME MOMENTS: step for step both pages stand on the same ride (its sha256), the same tick and the same hash
     of the rules' state; neither page was made of a tree with edits; the two pages are of two commits;
  2. NOT THE SAME PICTURE: the stills differ pixel for pixel on a run of steps with no gap, and that run is as many
     ticks long as the data names for a big body's last death key (boss_death_key_s by sim_step_hz, the rules'
     rounding): the spray's whole life in the game;
  3. NOTHING ELSE MOVED: on every step before that run and after it (at least EDGE of each) the two stills are equal
     pixel for pixel, and inside the run every pixel that differs lies inside the cell cut for the leaf.
No place and no size is claimed but the box of what differs, which is measured on the stills and said.
"""
import argparse
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-snare'))
from snare_sheet import BOLD, DIM, FONT, GROUND, INK, PARTNER, WARN, fit_text, head_of, save_under  # noqa: E402

GUARD = 'A working look under the guard: no painted look is called finished or judged before Brandon has approved the look sample, Borderland Keep level 1.'
LIMIT = 3_000_000
TIMES = 2      # PICK: a pixel of a cell is drawn so many times its size on the leaf
SEEN = 12      # PICK: a pixel is counted as plainly moved where it differs by more than this of 255 on a channel
EDGE = 2       # PICK of the proof: at least so many equal stills before the spray's run and after it
EVERY = 2      # PICK: every so-many-th step of the run gets a cell; --every N gives a window of larger cells its own
CELL = (240, 220)   # PICK: the cell cut about the middle of what differs, px of the still (wide, high); --cell WxH gives a window its own
WINDOW_WORDS = {'wide': 'the wide window', 'ipad': 'the iPad', 'phoneUpright': 'the upright phone', 'phoneSideways': 'the sideways phone'}
MS = 1000


def die(text):
    raise SystemExit(f'big game sheet: {text}')


def setting(name):
    def find(o):
        if isinstance(o, dict):
            if name in o and isinstance(o[name], dict) and 'value' in o[name]:
                return o[name]['value']
            for v in o.values():
                got = find(v)
                if got is not None:
                    return got
        return None
    got = find(json.load(open(os.path.join(ROOT, 'src/data/settings.json'))))
    if got is None:
        die(f'src/data/settings.json holds no {name}')
    return float(got)


def ticks_of(seconds):
    """The rules' own rounding (src/sim/contract/ticks.ts, ticksAtRate)."""
    return (round(seconds * MS) * int(setting('sim_step_hz')) + (MS - 1)) // MS


def page(folder):
    views = json.load(open(os.path.join(ROOT, folder, 'views.json')))
    stills = {}
    for s in views['stills']:
        stills[s['step']] = {'tick': s['run']['tick'], 'hash': s['run']['hash'], 'ride': s['replaySha256'], 'second': s['second'], 'level': s['level'], 'seed': s['seed'],
                             'px': np.asarray(Image.open(os.path.join(ROOT, s['file'])).convert('RGB')).astype(np.int16)}
    return views, stills


def main():
    ap = argparse.ArgumentParser()
    for name in ('before', 'after', 'head', 'giants', 'main', 'out'):
        ap.add_argument(f'--{name}', required=True)
    ap.add_argument('--cell')
    ap.add_argument('--first', action='store_true')
    ap.add_argument('--every', type=int, default=EVERY)
    a = ap.parse_args()
    cell = tuple(int(n) for n in a.cell.split('x')) if a.cell else CELL
    out = os.path.join(ROOT, a.out)
    os.makedirs(out, exist_ok=True)
    vb, before = page(a.before)
    va, after = page(a.after)

    # 1. THE SAME MOMENTS
    if vb['dirty'] or va['dirty']:
        die('a page was made of a tree with edits')
    if vb['commit'] == va['commit']:
        die('the two pages are of one commit')
    if vb['window'] != va['window']:
        die('the two pages are of two windows')
    window = va['window']
    if window not in WINDOW_WORDS:
        die(f'no words for the window {window}')
    word = WINDOW_WORDS[window]
    looks = json.load(open(os.path.join(HERE, 'big-game-looks.json')))
    if window not in looks and not a.first:
        die(f'no look written for the window {window}: make a first leaf with --first into scratch, look at it, then write the look into big-game-looks.json')
    look = looks.get(window, {'where': 'dies (WHERE: NOT YET LOOKED AT)', 'faults': 'A FIRST LEAF, NOT YET LOOKED AT AND NOT TO BE MAILED.'})
    steps = sorted(after)
    if steps != sorted(before) or steps != list(range(steps[0], steps[-1] + 1)):
        die('the two pages do not hold the same steps, one after another')
    for s in steps:
        for k in ('tick', 'hash', 'ride'):
            if before[s][k] != after[s][k]:
                die(f'step {s}: the two pages differ in {k}')

    # 2. NOT THE SAME PICTURE
    diff = {s: np.abs(after[s]['px'] - before[s]['px']).max(axis=2) for s in steps}
    run = [s for s in steps if diff[s].any()]
    if not run:
        die('the two pages are equal pixel for pixel on every step')
    if run != list(range(run[0], run[-1] + 1)):
        die(f'the steps that differ are not one run: {run}')
    life = ticks_of(setting('boss_death_key_s'))
    ticks = after[run[-1]]['tick'] - after[run[0]]['tick'] + 1
    if ticks != life or len(run) != life:
        die(f'the stills differ on {len(run)} steps, {ticks} ticks; the last death key of a big body is {life} ticks')

    # 3. NOTHING ELSE MOVED
    lead_in, lead_out = [s for s in steps if s < run[0]], [s for s in steps if s > run[-1]]
    if len(lead_in) < EDGE or len(lead_out) < EDGE:
        die(f'fewer than {EDGE} stills before the run or after it')
    boxes = {}
    for s in run:
        ys, xs = np.nonzero(diff[s])
        boxes[s] = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]
    union = [min(b[0] for b in boxes.values()), min(b[1] for b in boxes.values()), max(b[2] for b in boxes.values()), max(b[3] for b in boxes.values())]
    cx, cy = (union[0] + union[2]) // 2, (union[1] + union[3]) // 2
    cut = [cx - cell[0] // 2, cy - cell[1] // 2, cx + cell[0] // 2, cy + cell[1] // 2]
    H0, W0 = diff[steps[0]].shape
    if cut[0] < 0 or cut[1] < 0 or cut[2] > W0 or cut[3] > H0:
        die(f'the cell {cut} leaves the still')
    if union[0] < cut[0] or union[1] < cut[1] or union[2] > cut[2] or union[3] > cut[3]:
        die(f'what differs {union} leaves the cell {cut}')
    rows = [{'step': s, 'tick': after[s]['tick'], 'differs': int((diff[s] > 0).sum()), 'plainly': int((diff[s] > SEEN).sum()), 'box': boxes.get(s)} for s in steps]
    most = max(run, key=lambda s: int((diff[s] > SEEN).sum()))

    # the leaf
    shown = run[::a.every]
    nth = {2: 'second', 3: 'third'}.get(a.every, f'{a.every}th')
    cw, ch = cell[0] * TIMES, cell[1] * TIMES
    W = max(cw * len(shown), W0)
    kill = after[steps[0]]
    lines = [
        (f"WHAT IT IS: the game's own page, {word}, {kill['level']}, seed {kill['seed']}, rider none, the ride made by the giants painter's tool; the Giant Boar Raider {look['where']} and its spray begins "
         f"at about {int(after[run[0]]['second']) // 60}:{int(after[run[0]]['second']) % 60:02d} of a first ride. BOTH PAGES ARE LOCAL TRIALS, never pushed: the head {a.head[:8]} with the giants painter's "
         f"src/world/bodies/big of {a.giants[:8]} laid over it by path (his head calls the spray and is not landed), his painter.ts reading ../../effects/big. "
         f"AFTER is that page ({va['commit'][:8]}); BEFORE is the same page with the spray's words as they stood before the cure 020a31fe ({vb['commit'][:8]}).", INK),
        (f"MEASURED on the {len(steps)} stills of each page, steps {steps[0]} to {steps[-1]}: step for step the same ride, the same tick and the same hash of the rules' state. The two pages are NOT equal pixel for pixel on "
         f"{len(run)} steps, {run[0]} to {run[-1]} (ticks {after[run[0]]['tick']} to {after[run[-1]]['tick']}), one run with no gap, and equal pixel for pixel on the {len(lead_in)} steps before it and the {len(lead_out)} after it. "
         f"What differs lies in a box of {union[2] - union[0]} by {union[3] - union[1]} px at {union[0]},{union[1]} of the {W0}x{H0} still, inside every cell; most at step {most}: "
         f"{int((diff[most] > SEEN).sum())} px differ by more than {SEEN} of 255.", INK),
        (f"IN THE GAME THE WHOLE SPRAY LIVES {life} TICKS (boss_death_key_s {setting('boss_death_key_s'):g} s by sim_step_hz {int(setting('sim_step_hz'))}: a big body's last death key, the giants painter's rule): "
         f"the dev page's strip shows the same life share by share, with no clock. A cell here is every {nth} tick of it.", WARN),
        (f"WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md): {look['faults']} Motion (flicker or pop, stutter or float): UNKNOWN on stills.", WARN),
        (f"The page of {va['commit'][:8]} (a local trial) over the head {a.head[:8]} over main {a.main[:8]}. " + GUARD, DIM),
        (PARTNER, DIM),
    ]
    title = "DUSK KNIGHT  ·  THE SPRAY OF A BIG BODY'S DEATH IN THE GAME, BEFORE AND AFTER  ·  the game's page, " + word + ", a working look"
    head, head_font, head_h = head_of(lines, W, size=30, lead=38, top=74)
    band, cap, whole_band = 44, 40, 52
    H = head_h + 3 * (band + ch) + cap + whole_band + H0 + 16
    im = Image.new('RGB', (W, H), GROUND)
    dr = ImageDraw.Draw(im)
    dr.text((16, 12), title, font=fit_text(dr, title, BOLD, 46, W - 32), fill=INK)
    for t, ink, y in head:
        dr.text((16, y), t, font=head_font, fill=ink)
    y = head_h
    label = ImageFont.truetype(BOLD, 28)
    small = ImageFont.truetype(FONT, 24)
    x0 = (W - cw * len(shown)) // 2

    def cell_of(arr):
        part = arr[cut[1]:cut[3], cut[0]:cut[2]]
        return Image.fromarray(part.astype(np.uint8)).resize((cw, ch), Image.NEAREST)

    def strip(word, pick):
        nonlocal y
        dr.text((16, y + 6), f"{word}  ·  a cell of {cell[0]}x{cell[1]} px of the still, each pixel drawn {TIMES} times its size", font=label, fill=INK)
        y += band
        for i, s in enumerate(shown):
            im.paste(cell_of(pick(s)), (x0 + i * cw, y))
        y += ch

    strip(f"BEFORE ({vb['commit'][:8]}: the words before the cure)", lambda s: before[s]['px'])
    strip(f"AFTER ({va['commit'][:8]}: the words as they stand)", lambda s: after[s]['px'])
    strip('WHAT DIFFERS between the two (white: by more than %d of 255; grey: by less)' % SEEN,
          lambda s: np.repeat(np.where(diff[s] > SEEN, 255, np.where(diff[s] > 0, 110, 0))[:, :, None], 3, axis=2))
    for i, s in enumerate(shown):
        t = f"step {s} · tick {after[s]['tick']} · {int((diff[s] > SEEN).sum())} px"
        dr.text((x0 + i * cw + 8, y + 6), t, font=fit_text(dr, t, FONT, 24, cw - 16), fill=DIM)
    y += cap
    t = f"THE WHOLE WINDOW, AFTER, at step {most}, at its own size ({W0}x{H0}); the box marks the cell"
    dr.text((16, y + 10), t, font=label, fill=INK)
    y += whole_band
    wx = (W - W0) // 2
    im.paste(Image.fromarray(after[most]['px'].astype(np.uint8)), (wx, y))
    dr.rectangle([wx + cut[0] - 2, y + cut[1] - 2, wx + cut[2] + 1, y + cut[3] + 1], outline=WARN, width=2)

    what = (f"The spray of a big bodys death in the game before and after, the Giant Boar Raider on level 1 of Borderland Keep, {word}, "
            f"the page of {va['commit'][:8]} a local trial over {a.head[:8]}")
    tmp = os.path.join(out, '_leaf.png')
    im.save(tmp, 'PNG', optimize=True)
    ext, q = 'png', None
    if os.path.getsize(tmp) > LIMIT:
        os.remove(tmp)
        tmp = os.path.join(out, '_leaf.jpg')
        q = save_under(im, tmp)
        ext = 'jpg'
    name = f"Dusk Knight - {what} - main {a.main[:8]} - {W}x{H}.{ext}"
    os.replace(tmp, os.path.join(out, name))
    if Image.open(os.path.join(out, name)).size != (W, H):
        die(f'{name} is not {W}x{H}')
    json.dump({'partner': PARTNER, 'guard': GUARD, 'main': a.main, 'head': a.head, 'giants': a.giants,
               'pages': {'before': {'commit': vb['commit'], 'dirty': vb['dirty'], 'made': vb['made']}, 'after': {'commit': va['commit'], 'dirty': va['dirty'], 'made': va['made']}},
               'ride': {'sha256': kill['ride'], 'level': kill['level'], 'seed': kill['seed'], 'window': va['window']},
               'picks': {'TIMES': TIMES, 'SEEN': SEEN, 'EDGE': EDGE, 'EVERY': a.every, 'CELL': list(cell)},
               'proofs': {'sameMoments': True, 'differOnSteps': [run[0], run[-1]], 'differOnTicks': [after[run[0]]['tick'], after[run[-1]]['tick']], 'runLength': len(run), 'lastKeyTicks': life,
                          'equalBefore': len(lead_in), 'equalAfter': len(lead_out), 'boxOfWhatDiffers': union, 'cell': cut, 'mostAtStep': most},
               'steps': rows, 'leaf': {'file': name, 'bytes': os.path.getsize(os.path.join(out, name)), 'quality': q, 'size': [W, H]}},
              open(os.path.join(out, 'big-game.measures.json' if window == 'wide' else f'big-game-{window}.measures.json'), 'w'), indent=1)
    print(f"big game sheet: {name}: {os.path.getsize(os.path.join(out, name))} B{'' if q is None else f', quality {q}'}")
    print(json.dumps({'run': [run[0], run[-1]], 'ticks': life, 'equalBefore': len(lead_in), 'equalAfter': len(lead_out), 'box': union, 'cell': cut, 'most': most}))


if __name__ == '__main__':
    main()
