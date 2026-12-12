#!/usr/bin/env python3
"""THE PAVING'S SOFT CUT IN THE GAME, BEFORE AND AFTER, AT TRUE SIZE (the lead's fb40 of Dec 10, 2026, 5:52 PM MT:
"the soft cut of the paving: a leaf of before and after at true size first").
  python3 assets-src/floor-la1/proof_cut_in_game.py <stills before> <stills after> <packs before> <packs after>
The stills are tests/world/light/dev/light-still.mjs's (its still "today": the game as it is, no light), of ONE
stored ride played to ONE step, once with --base on a pack of land 1 cut BEFORE the cure and once on a pack cut
after it. The two packs are compared frame by frame here, so the leaf says what differs between them besides the
paving. Every figure on the leaf is read from the stills' FACTS.json or counted here; the record is
proof/cut-in-game-sheet.json. The page's frame and its closing line are the light's sheet's (one frame for my leaves)."""
import hashlib, json, os, sys
import numpy as np
from PIL import Image, ImageChops
from scipy import ndimage
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'tests', 'world', 'light', 'dev'))
import sheet  # noqa: E402
from sheet import Page, COL, NAMES  # noqa: E402
sheet.OUT = os.path.join(HERE, 'proof')

STILL = 'today'
# The crops, the game's own px, a column wide: the leaf's own pick of where the paving lies in each window.
TALL = 330
ZOOM = 4
# The picture of the change: grey where a px differs by up to MUCH of 255 in its most changed colour, white where by more.
MUCH = 32
# A px that differs by no more than this, in a patch where none differs by more, is the sampling's (see `changed`).
FAINT = 2


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def frames_that_differ(a_dir, b_dir, pack):
    """The frames of one pack whose px differ between two cuts, by part."""
    held = {}

    def cut(base, p, key):
        f = p['frames'][key]
        path = os.path.join(base, pack, p['sheets'][f['sheet']]['file'])
        if path not in held: held[path] = Image.open(path).convert('RGBA')
        w, h = (f['h'], f['w']) if f.get('rotated') else (f['w'], f['h'])
        return held[path].crop((f['x'], f['y'], f['x'] + w, f['y'] + h))
    a = json.load(open(os.path.join(a_dir, pack, 'pack.json')))
    b = json.load(open(os.path.join(b_dir, pack, 'pack.json')))
    assert set(a['frames']) == set(b['frames']), 'the two packs hold other frames'
    out, moved = {}, 0
    for key in sorted(a['frames']):
        x, y = cut(a_dir, a, key), cut(b_dir, b, key)
        fa, fb = a['frames'][key], b['frames'][key]
        if (fa['sheet'], fa['x'], fa['y']) != (fb['sheet'], fb['x'], fb['y']): moved += 1
        if x.size != y.size or ImageChops.difference(x, y).getbbox():
            part, name = key.split('/', 1)
            out.setdefault(part, []).append(name)
    return len(a['frames']), out, moved


def changed(a, b):
    """By how much each px differs between the two stills (its most changed colour, of 255); the picture of it
    (black: the same; grey: by up to MUCH; white: by more); and the px that differ only faintly, in a patch
    (the changed px grown by three) where no px differs by more than FAINT: those are not the paving's."""
    d = np.abs(np.asarray(a).astype(int) - np.asarray(b).astype(int)).max(2)
    lab, n = ndimage.label(ndimage.binary_dilation(d > 0, iterations=3))
    most = ndimage.maximum(d, lab, range(1, n + 1)) if n else []
    faint = int(sum(((lab == i + 1) & (d > 0)).sum() for i in range(n) if most[i] <= FAINT))
    pic = Image.fromarray(np.where(d > MUCH, 255, np.where(d > 0, 110, 0)).astype('uint8')).convert('RGB')
    return d, pic, faint


def busiest(d, w, h, step, skip=()):
    """The w x h box that holds the most px changed by more than MUCH (boxes of `skip` left out)."""
    m = (d > MUCH).astype(np.int64).cumsum(0).cumsum(1)
    m = np.pad(m, ((1, 0), (1, 0)))
    best, at = -1, None
    for y in range(0, d.shape[0] - h + 1, step):
        for x in range(0, d.shape[1] - w + 1, step):
            if any(x < sx + w and sx < x + w and y < sy + h and sy < y + h for sx, sy in skip): continue
            n = int(m[y + h, x + w] - m[y, x + w] - m[y + h, x] + m[y, x])
            if n > best: best, at = n, (x, y)
    return at, best


def main():
    before, after, packs_a, packs_b = sys.argv[1:5]
    fa, fb = json.load(open(os.path.join(before, 'FACTS.json'))), json.load(open(os.path.join(after, 'FACTS.json')))
    for k in ('ride', 'toStep', 'seed', 'levelOfLand', 'drawing'): assert fa[k] == fb[k], k
    total, differ, moved = frames_that_differ(packs_a, packs_b, 'la1')
    paving = differ.get('floor-la1', [])
    assert paving and all(n.startswith('paving_') for n in paving), paving
    others = {p: v for p, v in differ.items() if p != 'floor-la1'}
    record = {'made': 'python3 assets-src/floor-la1/proof_cut_in_game.py ' + ' '.join(sys.argv[1:]), 'stillsBefore': fa['made'], 'stillsAfter': fb['made'],
              'ride': fa['ride'], 'toStep': fa['toStep'], 'seed': fa['seed'], 'drawing': fa['drawing'], 'still': STILL,
              'packBefore': {'packJsonSha256': sha(os.path.join(packs_a, 'la1', 'pack.json'))}, 'packAfter': {'packJsonSha256': sha(os.path.join(packs_b, 'la1', 'pack.json'))},
              'framesOfThePack': total, 'framesThatDiffer': differ, 'framesThatMovedPlaceInTheirSheets': moved, 'much': MUCH, 'faint': FAINT, 'windows': {}, 'pages': []}
    page = Page("Dusk Knight, working: the paving's cut run out soft, in the game, before and after, at true size")
    page.text(f"Asked by the lead (fb40, Dec 10, 2026, 5:52 PM MT) before the cure 2cc0d628 is named for a landing. ONE state of the game twice: the stored ride {fa['ride']} played as "
              f"stored to its step {fa['toStep']}, level LA1.1, the game as it is (no light, no coded shadow), drawn by {fa['drawing']}. Left: with a pack of land 1 cut BEFORE the cure. "
              f"Middle: with a pack cut AFTER it. Right: the picture of the change, grey where a px differs by up to {MUCH} of 255 (its most changed colour), white where by more. The crops are the game's own px, not scaled; the last row of each window is the same px {ZOOM} "
              "times larger (nearest px), because at true size the change is small. Both packs are scratch cuts on my own disk, neither is the committed one (which is behind both).", 17)
    page.text(f"WHAT DIFFERS BETWEEN THE TWO PACKS, counted frame by frame: {len(paving)} of {total} frames of land 1 are the paving's ({', '.join(sorted({n[:8] for n in paving}))}, every "
              "piece of each)" + (''.join(f"; and {len(v)} of {p} ({', '.join(v)}), another seat's picture that moved on main between my two cuts" for p, v in others.items()) if others else '; nothing else')
              + f'; {moved} frames stand at another place in their sheets, their px the same. WHAT THE CURE IS: where a neighbour slab was cut away, a piece ended in a straight side, upright or level; now its rim and grass thin out over two px of the source picture.', 17)
    page.y += 8
    for window in fa['windows']:
        wa, wb = fa['windows'][window], fb['windows'][window]
        va = wa['stills'][STILL]['view']
        assert va == wb['stills'][STILL]['view'] and wa['held']['tick'] == wb['held']['tick'], 'the two stills are not one state'
        a = Image.open(os.path.join(before, wa['stills'][STILL]['file'])).convert('RGB')
        b = Image.open(os.path.join(after, wb['stills'][STILL]['file'])).convert('RGB')
        d, mask, faint = changed(a, b)
        n, much = int((d > 0).sum()), int((d > MUCH).sum())
        rec = {'size': [a.width, a.height], 'tick': wa['held']['tick'], 'pxPerL': va['pxPerL'], 'pxThatDiffer': n, 'pxThatDifferByMoreThanMuch': much, 'mostAPxDiffers': int(d.max()),
               'pxThatDifferFaintlyAwayFromThePaving': faint, 'ofPx': a.width * a.height,
               'before': wa['stills'][STILL]['sha256'], 'after': wb['stills'][STILL]['sha256'], 'crops': []}
        page.text(f"{NAMES[window].upper()}, {a.width}x{a.height}, {va['pxPerL']:.1f} px a L, tick {wa['held']['tick']}: {n} of {a.width * a.height} px differ ({100 * n / (a.width * a.height):.1f} percent), {much} by more than {MUCH} of 255; "
                  f"{faint} of them lie away from the paving and differ by {FAINT} of 255 at most.", 18, True)
        page.y += 4
        took = []
        for k in range(2 if window == 'wide' else 1):
            (x, y), held = busiest(d, COL, TALL, 30, took)
            took.append((x, y))
            box = (x, y, x + COL, y + TALL)
            page.row([(f'BEFORE (crop at {x}, {y}; true size)', a.crop(box), []), ('AFTER, the cure 2cc0d628', b.crop(box), []),
                      (f'THE CHANGE: {held} of {COL * TALL} px of this crop by more than {MUCH} of 255', mask.crop(box), [])])
            rec['crops'].append({'box': box, 'pxThatDiffer': held})
        zw, zh = COL // ZOOM, TALL // ZOOM
        (x, y), held = busiest(d, zw, zh, 5)
        box = (x, y, x + zw, y + zh)
        big = lambda im: im.crop(box).resize((zw * ZOOM, zh * ZOOM), Image.NEAREST)
        page.row([(f'BEFORE, {ZOOM} times larger ({zw}x{zh} px at {x}, {y})', big(a), []), (f'AFTER, {ZOOM} times larger', big(b), []),
                  (f'THE CHANGE: {held} of {zw * zh} px by more than {MUCH} of 255', big(mask), [])])
        rec['crops'].append({'box': box, 'zoom': ZOOM, 'pxThatDiffer': held})
        record['windows'][window] = rec
    page.text("WHAT I SEE, not a ruling: at true size the two are hard to tell apart; the slabs keep their size and colour, and their place but for the shift named below. At four times, the dark rim under a slab's cut end is "
              "thinner and runs out into the grass, where before it ended in a short straight step. THE WHOLE OF EACH PIECE DIFFERS A LITTLE, not its cut end alone: the pieces are 2 to 4 px "
              "larger a side, so each stands anew on the px of the screen; the white lines along the slabs' rims read as a shift of about one px of the screen (by eye, NOT MEASURED how far; my reading of pieces.py l.156: a patch is laid by the middle "
              "of its group's box, and the box grew with its pieces). Away from the "
              "paving nothing differs but by the sampling (the figure above), so the other seat's two frames are not seen in these views. ITS OWN FAULTS: one state of one ride, two windows, software "
              "drawing; the pieces a player would fault first are not marked by a test in the game (the test reads the pieces' files: tests/world/floors/paving-cut-end.test.ts); the "
              "committed pack holds neither cut until the sheets' builder cuts land 1 again. A WORKING look under the guard; nothing here is called finished.", 17)
    page.save("Dusk Knight - Working - the paving cut soft, in the game, before and after at true size", record)
    json.dump(record, open(os.path.join(sheet.OUT, 'cut-in-game-sheet.json'), 'w'), indent=1)
    open(os.path.join(sheet.OUT, 'cut-in-game-sheet.json'), 'a').write('\n')


if __name__ == '__main__':
    main()
