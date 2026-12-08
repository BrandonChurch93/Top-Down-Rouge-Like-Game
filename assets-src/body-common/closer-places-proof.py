#!/usr/bin/env python3
"""THE LOWEST PLACES AGAINST A SOLID, THE OLD CUT BESIDE THE CLOSER CUT (the lead's order of Dec 7, 2026, 11:33 and 11:36 PM MT:
"the three places at true size and at 300 percent, the old cut beside the closer cut, the same still and the same step of
each ... Take the place of each of the three pairs from your own record of this run, the place of the lowest number of each
pair ... Write the place and the number of each on the sheet").

  python3 assets-src/body-common/closer-places-proof.py --old <stills of the old cut> --closer <stills of the closer cut>
        --old-record <the judge's record of the old cut> [--stills-root <tree>] <body, window> [<body, window> ...]

Each folder of stills is one run of `node src/world/bodies/dev/outline-still.mjs --judge` (its OUTLINE.json and its one/),
with a file TREE.txt beside them that holds the sha of the tree the run was made on. The place of each pair is read from the
judge's record of this tree (proof/outline-judge.json): the corner of the body's box at its lowest number against a solid,
and the still of the walk it stands on. THE SAME STEP: the body's ground point of that place is kept, and the body of the
old cut is laid with its own ground point on it.

The number under each picture is the judge's own sum (outline-judge.py, `number`), written here once more because the
judge's is closed inside its run. IT IS HELD TO THE JUDGE'S TWICE and the script stops where it parts from it: the closer
cut at the record's place must give the record's number, and the old cut at the OLD record's place must give the old
record's number. The old cut's number at THIS record's place is then this script's own (STATED: no test holds it).

THE STILLS ARE PROVED TO DIFFER: the pixels of the two cuts' pictures that are not the same are counted for each pair, and
the script stops at none. Nothing here is typed of the game: the search's length is the setting the judge names, the
contour's share the plan's line the judge reads, the windows' px a L the stills' own.
"""
import argparse, hashlib, importlib.util, io, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import sheet as S  # noqa: E402

spec = importlib.util.spec_from_file_location('outline_judge', os.path.join(HERE, 'outline-judge.py'))
J = importlib.util.module_from_spec(spec)
spec.loader.exec_module(J)
O = J.O

STATUS = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."
TIMES = 3            # the sheet's own: "at 300 percent" (the order)
MARGIN_L = 0.5       # the sheet's own: the floor shown round the two boxes, in L of the window
GAP = 16             # the sheet's own, px between pictures
SAME = 1e-9          # the script's sum against the judge's


class Run:
    """One run of the judge's stills: its list, its tree, and a body's coverage read from its stills on black and on white."""

    def __init__(self, folder):
        self.folder = folder
        self.said = json.load(open(os.path.join(folder, 'OUTLINE.json')))
        self.tree = open(os.path.join(folder, 'TREE.txt')).read().strip()
        if not self.said.get('judge') or self.said['hows'] != ['pair'] or len(self.tree) != 40:
            sys.exit(f'STOPPED: {folder} is not a run of the judge\'s stills with its tree beside it')
        self.ones = {(o['body'], o['how'], o['parts'], o['window'], o['ground']): o for o in self.said['ones']}

    def pic(self, o):
        raw = open(os.path.join(self.folder, 'one', os.path.basename(o['file'])), 'rb').read()
        if hashlib.sha256(raw).hexdigest() != o['sha256']:
            sys.exit(f"STOPPED: {o['file']} of {self.folder} is not the still its list names")
        return np.asarray(Image.open(io.BytesIO(raw)).convert('RGB'), dtype=np.float64)

    def cover(self, body, how, parts, window):
        k, w = self.pic(self.ones[(body, how, parts, window, 'black')]), self.pic(self.ones[(body, how, parts, window, 'white')])
        return k, np.clip(1 - (w - k).mean(axis=2) / 255, 0, 1)

    def body(self, body, window, half, search_l):
        """What the judge reads of a body in a window (outline-judge.py, main): its picture, its coverage, its contour, its ink."""
        _, a0 = self.cover(body, 'none', 'b', window)
        art = a0 >= half
        k, a = self.cover(body, 'pair', 'sbe', window)
        _, abe = self.cover(body, 'pair', 'be', window)
        bare = abe < O.BARE
        _, (iy, ix) = ndimage.distance_transform_edt(~bare, return_indices=True)
        one = self.ones[(body, 'pair', 'sbe', window, 'black')]
        return {'k': k, 'a': a, 'contour': art & ~ndimage.binary_erosion(art), 'ink': abe >= half, 'iy': iy, 'ix': ix,
                'reach': max(1, round(search_l * one['pxPerL'])), 'pxPerL': one['pxPerL'], 'foot': one['place']}


def number(b, under, x, y):
    """outline-judge.py's `number`, word for word in its sum: the body laid with its box's corner at (x, y) of `under`."""
    k, a = b['k'], b['a']
    laid = np.clip(np.round(k + under[y:y + a.shape[0], x:x + a.shape[1]] * (1 - a[..., None])), 0, 255)
    L = O.lum(laid)
    hi = ndimage.maximum_filter(np.where(b['ink'], L, -1.0), size=2 * b['reach'] + 1)
    lo = ndimage.minimum_filter(np.where(b['ink'], L, 9.0), size=2 * b['reach'] + 1)
    return laid, float(np.percentile(np.maximum(O.ratio(hi, L[b['iy'], b['ix']]), O.ratio(lo, L[b['iy'], b['ix']]))[b['contour']], 10))


def still_of(root, record, window, name):
    wk = next(k for k in record['walk'][window] if k['still'] == name)
    raw = open(os.path.join(root, wk['file']), 'rb').read()
    if hashlib.sha256(raw).hexdigest() != wk['sha256']:
        sys.exit(f"STOPPED: {wk['file']} is not the still of the walk the record names ({name}, {window})")
    return np.asarray(Image.open(io.BytesIO(raw)).convert('RGB'), dtype=np.float64), wk


def main():
    p = argparse.ArgumentParser()
    p.add_argument('--old', required=True)
    p.add_argument('--closer', required=True)
    p.add_argument('--old-record', required=True)
    p.add_argument('--stills-root', default=ROOT, help='the tree whose out/ holds the stills of the walk the records name (by their sha256)')
    p.add_argument('pairs', nargs='+')
    args = p.parse_args()
    old, new = Run(args.old), Run(args.closer)
    record = json.load(open(os.path.join(HERE, 'proof', 'outline-judge.json')))
    was = json.load(open(args.old_record))
    if new.tree not in record['tree']:
        sys.exit(f"STOPPED: the closer cut's stills are of {new.tree}, the record of this tree of another ({record['tree'][:60]})")
    settings = json.load(open(os.path.join(ROOT, 'src', 'data', 'settings.json')))
    search_l = settings[J.SEARCH]['value']
    half = float(O.plan_line('edge_contour_alpha_pct')) / 100
    font = ImageFont.load_default(size=22)
    rows, facts = [], []
    for pair in args.pairs:
        body, window = pair.split(', ')
        t, t_was = record['bodies'][body]['windows'][window]['touching'], was['bodies'][body]['windows'][window]['touching']
        b_new, b_old = new.body(body, window, half, search_l), old.body(body, window, half, search_l)
        if abs(b_new['pxPerL'] - b_old['pxPerL']) > 1e-9:
            sys.exit(f'STOPPED: {pair}: the two runs draw the window at another size')
        # held to the judge twice
        under, wk = still_of(args.stills_root, record, window, t['solid']['still'])
        x, y = t['atPx']
        laid_new, n_new = number(b_new, under, x, y)
        if abs(n_new - t['worst']) > SAME:
            sys.exit(f"STOPPED: {pair}: the closer cut at the record's place gives {n_new}, the record says {t['worst']}")
        under_was, _ = still_of(args.stills_root, was, window, t_was['solid']['still'])
        _, n_was = number(b_old, under_was, *t_was['atPx'])
        if abs(n_was - t_was['worst']) > SAME:
            sys.exit(f"STOPPED: {pair}: the old cut at the old record's place gives {n_was}, the old record says {t_was['worst']}: these are not its stills")
        # the same step: the ground point of the record's place, the old cut's own ground point laid on it
        gx, gy = x + b_new['foot']['x'], y + b_new['foot']['y']
        xo, yo = round(gx - b_old['foot']['x']), round(gy - b_old['foot']['y'])
        laid_old, n_old = number(b_old, under, xo, yo)
        # one cut of the still for both: the two boxes and the sheet's margin round them
        m = round(MARGIN_L * b_new['pxPerL'])
        x0, y0 = max(0, min(x, xo) - m), max(0, min(y, yo) - m)
        x1 = min(under.shape[1], max(x + b_new['a'].shape[1], xo + b_old['a'].shape[1]) + m)
        y1 = min(under.shape[0], max(y + b_new['a'].shape[0], yo + b_old['a'].shape[0]) + m)
        cuts = []
        for laid, cx, cy in ((laid_old, xo, yo), (laid_new, x, y)):
            whole = under.copy()
            whole[cy:cy + laid.shape[0], cx:cx + laid.shape[1]] = laid
            cuts.append(np.asarray(whole[y0:y1, x0:x1], dtype=np.uint8))
        differ = int((cuts[0] != cuts[1]).any(axis=2).sum())
        if differ == 0:
            sys.exit(f'STOPPED: {pair}: the two cuts\' pictures are the same in every pixel; nothing is set side by side')
        ims = [Image.fromarray(c) for c in cuts]
        big = [im.resize((im.width * TIMES, im.height * TIMES), Image.NEAREST) for im in ims]
        solid = f"{t['solid']['class']} solid {t['solid']['id']}"
        words = [f"{body.replace('body-la1-', '').replace('.regular', '')}, {S.WINDOWS[window]} ({b_new['pxPerL']:.2f} px a L): the body's ground point at ({gx}, {gy}) of the still `{t['solid']['still']}`, box corner ({x}, {y}), against the {solid}, {t['solid']['gapL']:.3f} L from it.",
                 f"OLD CUT ({was['bodies'][body]['cut']['pxPerL']:.2f} px a L in the pack): {n_old:.3f} at this place (its own lowest was {t_was['worst']:.3f} at ({t_was['atPx'][0]}, {t_was['atPx'][1]}) of `{t_was['solid']['still']}`).   CLOSER CUT ({record['bodies'][body]['cut']['pxPerL']:.2f} px a L in the pack): {n_new:.3f}, THE LOWEST OF THE PAIR.   Pixels of this cut of the still that differ between the two: {differ} of {cuts[0].shape[0] * cuts[0].shape[1]}.",
                 'Left to right: the old cut at true size; the closer cut at true size; the old cut at 300 percent; the closer cut at 300 percent.']
        width = 2 * ims[0].width + 2 * big[0].width + 5 * GAP
        probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
        lines = [l for w in words for l in S.wrap(probe, w, font, width - 2 * GAP)]
        head = GAP + len(lines) * 30
        row = Image.new('RGB', (width, head + big[0].height + GAP), S.BAND)
        d = ImageDraw.Draw(row)
        for i, l in enumerate(lines):
            d.text((GAP, GAP // 2 + i * 30), l, font=font, fill=S.WORDS)
        at = GAP
        for im in (*ims, *big):
            row.paste(im, (at, head))
            at += im.width + GAP
        rows.append(row)
        facts.append({'pair': pair, 'still': t['solid']['still'], 'solid': t['solid'], 'groundPx': [gx, gy], 'closer': {'atPx': [x, y], 'p10': n_new},
                      'old': {'atPx': [xo, yo], 'p10': n_old, 'itsOwnLowest': t_was['worst'], 'itsOwnLowestAtPx': t_was['atPx']}, 'differPx': differ, 'cutPx': [x0, y0, x1, y1]})
        print(f"{pair}: old {n_old:.3f}, closer {n_new:.3f}, {differ} px differ")
    sheet = Image.new('RGB', (max(r.width for r in rows), sum(r.height for r in rows)), S.BAND)
    y = 0
    for r in rows:
        sheet.paste(r, (0, y))
        y += r.height
    main_of = S.main_of()
    out = S.legend(sheet, 'THE LOWEST PLACE AGAINST A SOLID OF THREE BODIES OF LAND 1: THE OLD CUT BESIDE THE CLOSER CUT, AT TRUE SIZE AND AT 300 PERCENT',
                   [STATUS,
                    f"NOT TAKEN, NOT RULED: the closer cut of the eight regular bodies of land 1 is on trial. OLD CUT: the stills of {old.tree[:8]}. CLOSER CUT: the stills of {new.tree[:8]}. Both stand on {main_of}.",
                    "BUILT, not a still of the game's window: each picture is the judge's own laying (assets-src/body-common/outline-judge.py), the body read from the game's stills of it on flat black and on flat white and laid over the game's own still of land 1's painted floor with the view over a solid, at the tick of the judge. The game lays no body at these places by itself in this still.",
                    "THE SAME STILL AND THE SAME STEP: both cuts stand with their ground point on the same pixel of the same still. The number is the judge's: the 10th of 100 of the contrasts of the body's contour with the ink beside it; the gate is 2.0. Held to the judge: the closer cut's number is the record's, and the old cut's stills give the old record's number at the old record's place; the old cut's number AT THIS PLACE is this script's own (STATED).",
                    'At 300 percent each pixel of the still is three by three, not smoothed.'])
    proof = os.path.join(HERE, 'proof')
    name = f"Dusk Knight - the lowest place against a solid of three bodies, old cut beside closer cut, true size and 300 percent, {main_of} - {out.width}x{out.height}.jpg"
    for f in os.listdir(proof):
        if f.startswith('Dusk Knight - the lowest place against a solid of three bodies'):
            os.remove(os.path.join(proof, f))
    size = S.write(out, os.path.join(proof, name), fine=True)
    json.dump({'tree': S.tree(), 'old': old.tree, 'closer': new.tree, 'sheet': name, 'bytes': size, 'pairs': facts}, open(os.path.join(proof, 'closer-places.json'), 'w'), indent=1)
    print(name, size)


if __name__ == '__main__':
    main()
