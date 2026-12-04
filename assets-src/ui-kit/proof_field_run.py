#!/usr/bin/env python3
"""O238, the kit's field pictures in a run: the numbers and an enemy's health mark as the game lays them, beside
the scene's stand-in of each, in the four judged windows.

    node tests/world/kit/field_stills.mjs --replay replays/<file> --steps <n,n,...> --window all
    python3 assets-src/ui-kit/proof_field_run.py <the stills' folder> "<the tree's words>" <step>="<what stands there>" ...

Each step makes one sheet. A row a window: left, the painted still whole, brought down to the row's height
(Lanczos), with a line round every place where it and the stand-in still differ; right, each such place cut
from both stills, every pixel TIMES times over (nearest), the stand-in first and the painted one after it.
The places are found, not typed: every pixel of the two stills that is not the same, the near ones taken
together (NEAR px of the still), with ROOM px of the still round them. The stills are the game's own page at
a step of a committed replay (field_stills.mjs); the only thing held back for the stand-in still is the kit's
13 frames of the shared pack. Nothing was generated; only letters and lines are added. Writes
assets-src/ui-kit/proof/Dusk Knight - kit field in a run, <what>, painted beside the stand-in in the four
windows - WxH.png (where the folder holds the pair of fewer windows, as a ride of one window gives it, those
windows are named instead), or .webp where the PNG is over HEAVY bytes. Needs Pillow, numpy, scipy. Reads no clock and
no random number.

A ride is one window's (its camera and its cap row): a still of another window laid over it cuts that ride's
view and is no reading of that window's play. So, each window from its own ride:

    node tests/world/kit/field_steps.mjs --replay <the window's ride> --form <word>          (the step)
    node tests/world/kit/field_stills.mjs --replay <the window's ride> --steps <n> --window <w> --bare
    python3 assets-src/ui-kit/proof_field_run.py <the stills' folder> "<the tree's words>" --own "<what>" <window>=<step>=<the ride's file> ...

One sheet, a row a window, the ride and the step named in the row's line. With the stills of `--bare` (the
same page and step, the interface off) the places are found on the bare pair, so a figure under the interface
is found whole; the interface's pixels are those where the still and its bare one differ; and the row says how
many px of the figures and marks lie under them, with a line of UNDER round such a place and a third cut of it,
the painted one with the interface off.
"""
import glob, json, os, sys
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFont
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
WINDOWS = {'wide': 'the wide window', 'ipad': 'the iPad', 'phoneUpright': 'the upright phone', 'phoneSideways': 'the sideways phone'}
# the sheet's own: px of the still (NEAR, ROOM), times (TIMES), px of the sheet (the others)
NEAR, ROOM, TIMES = 24, 12, 3
THUMB_H, PAD, GAP, LEAD = 560, 28, 16, 34
HEAVY, WEBP = 2_000_000, 90
PAPER, INK, FAINT, LINE = (24, 24, 28), (236, 232, 220), (160, 160, 150), (255, 255, 255)
UNDER = (255, 96, 64)
FACE = os.path.join(HERE, 'fonts', 'Vollkorn-wght.ttf')
FONT, SMALL, TITLE = (ImageFont.truetype(FACE, s) for s in (24, 20, 32))


def places(painted, standin):
    """The boxes where the two stills differ, each with ROOM round it, left to right; how many px differ; and which."""
    differ = np.asarray(ImageChops.difference(painted, standin)).max(axis=2) > 0
    lab, _ = ndimage.label(ndimage.binary_dilation(differ, iterations=NEAR))
    boxes = []
    for sl in ndimage.find_objects(lab):
        ys, xs = np.nonzero(differ[sl])
        x0, y0 = sl[1].start + int(xs.min()), sl[0].start + int(ys.min())
        x1, y1 = sl[1].start + int(xs.max()) + 1, sl[0].start + int(ys.max()) + 1
        boxes.append((max(0, x0 - ROOM), max(0, y0 - ROOM), min(painted.width, x1 + ROOM), min(painted.height, y1 + ROOM)))
    return sorted(boxes), int(differ.sum()), differ


def row_of(stills, step, window, ride=None):
    still = lambda word: Image.open(os.path.join(stills, f'field-s{step}-{window}-{word}.png')).convert('RGB')
    painted, standin = still('painted'), still('standin')
    if painted.size != standin.size:
        raise SystemExit(f'step {step}, {window}: the two stills are not of one size')
    boxes, count, differ = places(painted, standin)
    bare = all(os.path.exists(os.path.join(stills, f'field-s{step}-{window}-{word}-bare.png')) for word in ('painted', 'standin'))
    under, off = [], None
    if bare:
        # the bare pair: the figures and marks whole, the interface off; the interface: where a still and its bare one differ
        off, off_standin = still('painted-bare'), still('standin-bare')
        if off.size != painted.size or off_standin.size != painted.size:
            raise SystemExit(f'step {step}, {window}: the bare stills are not of the still\'s size')
        boxes, whole, figures = places(off, off_standin)
        face = np.asarray(ImageChops.difference(painted, off)).max(axis=2) > 0
        under = [int((figures[y0:y1, x0:x1] & face[y0:y1, x0:x1]).sum()) for x0, y0, x1, y1 in boxes]
    share = THUMB_H / painted.height
    thumb = painted.resize((round(painted.width * share), THUMB_H), Image.LANCZOS)
    d = ImageDraw.Draw(thumb)
    for n, (x0, y0, x1, y1) in enumerate(boxes):
        d.rectangle((round(x0 * share) - 2, round(y0 * share) - 2, round(x1 * share) + 2, round(y1 * share) + 2), outline=UNDER if bare and under[n] else LINE, width=2)
    cuts = []
    for n, box in enumerate(boxes):
        for word, one in (('stand-in', standin), ('painted', painted)) + ((('painted, the interface off', off),) if bare and under[n] else ()):
            c = one.crop(box)
            cuts.append((f'{n + 1} {word}', c.resize((c.width * TIMES, c.height * TIMES), Image.NEAREST)))
    plural = '' if len(boxes) == 1 else 's'
    if not bare:
        lines = [f'{WINDOWS[window]}, {painted.width}x{painted.height}: {count} px of the two stills differ, in {len(boxes)} place{plural} (lined); each place {TIMES} times over, the stand-in then the painted']
    else:
        lines = [f'{WINDOWS[window]}, {painted.width}x{painted.height}, step {step} of {ride}: its own ride, its own camera',
                 f'{whole} px of the figures and marks (the two stills with the interface off), in {len(boxes)} place{plural} (lined); {count} px differ with the interface on; '
                 + (f'{sum(under)} px of them lie under the interface (place{"" if sum(1 for u in under if u) == 1 else "s"} {", ".join(str(n + 1) for n, u in enumerate(under) if u)}, lined red, with the interface off as a third cut)' if sum(under) else '0 px of them lie under the interface')]
    return lines, thumb, cuts, {'window': window, 'step': int(step), 'ride': ride, 'size': [painted.width, painted.height], 'differ': count, 'places': [list(b) for b in boxes], 'under': under}


def lay(rows, head, stem_of):
    """One sheet of the rows; the file it kept and its size."""
    wide = max(max(t.width + sum(GAP + c.width for _, c in cuts), 0) for _, t, cuts, _ in rows)
    lines = [round(FONT.getlength(l)) for ls, _, _, _ in rows for l in ls]
    W = max([wide, round(TITLE.getlength(head[0]))] + [round(SMALL.getlength(h)) for h in head[1:]] + lines) + 2 * PAD
    H = PAD + len(head) * LEAD + GAP + sum(len(ls) * LEAD + max([t.height] + [c.height + LEAD for _, c in cuts]) + GAP for ls, t, cuts, _ in rows) + PAD
    sheet = Image.new('RGB', (W, H), PAPER)
    d = ImageDraw.Draw(sheet)
    d.text((PAD, PAD - 6), head[0], font=TITLE, fill=INK)
    for n, h in enumerate(head[1:]):
        d.text((PAD, PAD + (n + 1) * LEAD + 4), h, font=SMALL, fill=FAINT)
    y = PAD + len(head) * LEAD + GAP
    for ls, thumb, cuts, _ in rows:
        for l in ls:
            d.text((PAD, y), l, font=FONT, fill=INK)
            y += LEAD
        sheet.paste(thumb, (PAD, y))
        x = PAD + thumb.width + GAP
        for name, c in cuts:
            d.text((x, y), name, font=SMALL, fill=FAINT)
            sheet.paste(c, (x, y + LEAD))
            x += c.width + GAP
        y += max([thumb.height] + [c.height + LEAD for _, c in cuts]) + GAP
    for old in glob.glob(stem_of('*') + '.*'):
        os.remove(old)
    stem = stem_of(f'{W}x{H}')
    sheet.save(stem + '.png', optimize=True)
    kept = stem + '.png'
    if os.path.getsize(kept) > HEAVY:
        os.remove(kept)
        kept = stem + '.webp'
        sheet.save(kept, quality=WEBP, method=6, use_sharp_yuv=True)
    return os.path.basename(kept), os.path.getsize(kept)


def main():
    if len(sys.argv) < 4:
        raise SystemExit(__doc__)
    stills, tree = sys.argv[1], sys.argv[2]
    show = json.load(open(os.path.join(ROOT, 'config', 'showcase.json')))
    judged = [w for w in WINDOWS if isinstance(show['windows'].get(w), dict)]
    made = []
    if sys.argv[3] == '--own':
        what, rows = sys.argv[4], []
        for asked in sys.argv[5:]:
            window, step, ride = asked.split('=', 2)
            if window not in judged:
                raise SystemExit(f'{window} is no judged window of config/showcase.json')
            rows.append(row_of(stills, step, window, ride))
        where = 'the four windows' if [r[3]['window'] for r in rows] == judged else ' and '.join(WINDOWS[r[3]['window']] for r in rows)
        head = [f'Dusk Knight: the field\'s numbers and an enemy\'s health mark in a run, {what}. Nothing here was generated.', tree,
                'Each row is its own window\'s ride at its own step: the camera is that window\'s. Left the painted still whole; right each place, the stand-in then the painted.']
        made.append(lay(rows, head, lambda size: os.path.join(HERE, 'proof', f'Dusk Knight - kit field in a run, {what}, painted beside the stand-in in {where} - {size}')))
        print(json.dumps([r[3] for r in rows]))
    else:
        for asked in sys.argv[3:]:
            step, what = asked.split('=', 1)
            # the windows whose pair of stills lies in the folder: all four, or those a ride of one window gives
            windows = [w for w in judged if all(os.path.exists(os.path.join(stills, f'field-s{step}-{w}-{word}.png')) for word in ('painted', 'standin'))]
            if not windows:
                raise SystemExit(f'step {step}: no pair of stills in {stills}')
            where = 'the four windows' if len(windows) == len(judged) else ' and '.join(WINDOWS[w] for w in windows)
            rows = [row_of(stills, step, w) for w in windows]
            head = [f'Dusk Knight: the field\'s numbers and an enemy\'s health mark in a run, {what}. Nothing here was generated.', tree]
            made.append(lay(rows, head, lambda size: os.path.join(HERE, 'proof', f'Dusk Knight - kit field in a run, {what}, painted beside the stand-in in {where} - {size}')))
    for name, size in made:
        print(f'{size:>10}  {name}')


main()
