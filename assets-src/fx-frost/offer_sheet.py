#!/usr/bin/env python3
"""
THE MOUNT'S FROST BREATH: ONE OFFER BESIDE THE APPROVED PICTURE, AT THE GAME'S SIZE. A SHEET; NOTHING BUILT.

By the lead's fx162 (3) of Dec 12, 2026, 7:25 PM MT: "of the looks on your own list that do not yet match their approved
pictures (... the mounts frost breath, which reads as a flat pale patch ...) take the one with the widest gap: ONE sheet,
one offer beside the approved picture at the game size on the palest and the darkest floor, with your own list of faults;
nothing built." The keeper's row O1147. No painter, no key and no test is touched: the offer is laid by this script alone.

THE OFFER: the smallest plume of take 2 (original/t2_frost.png, the take the game's keys are cut from), whole and
unstretched, its point ON the mount's muzzle and its far end on the far end of the rules' cone (BUILD-57: "the paint
begins at the muzzle, the hit shape stays the rule's"), mirrored and never upside down where the cone points left
(BUILD-57: "THE BREATH FOLLOWS THE PICTURE, RIGHT OR LEFT"); under it a soft mist of the plume's own paint inside the
cone, feathered at the cone's sides and arc; plume and mist as ONE layer at the ruled most (FROST.most of
src/world/effects/mutations.ts, read by name), so no place is over it.

READS, and types no number of the game:
  the reach, the angle, the place, the direction and the window's px a L of the game's own tick: the record of the
    leaf of Dec 11 (proof/e-frost-strip-stage-1-wide-56e20bc4.measures.json), by name;
  the muzzle: pieces/index.json `muzzle.L` (the cut script's record);
  FROST.most: the painter's file as it is laid;
  the game as it is and the same tick without the breath: cut from the committed leaf of Dec 11 itself (a JPEG);
  the approved MU6-1 and the two floors (palest, darkest: assets-src/body-common/proof/rim-measures.json, by name):
    blobs of --main in the store, by `git cat-file blob` under GIT_NO_LAZY_FETCH=1 (a read; nothing fetched).
WRITES: with --look one picture under out/work/frost-offer/ (untracked) and its measures to the screen; without it ONE
  leaf under proof/ (never over a leaf that stands and differs) and proof/frost-offer-wide.measures.json.
PROVES before the leaf is written (the script stops where a clause fails): every cell of the offer differs from its
  twin without it; the two floors differ; the plume's point read back from the DRAWN picture lies on the muzzle
  (POINT_PX); nothing is drawn farther from the place than the rules' reach (FAR); the game's two cuts differ.

RUN: python3 -B assets-src/fx-frost/offer_sheet.py --main <full sha> [--faults <file>] [--look]
"""
import argparse
import hashlib
import io
import json
import math
import os
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE.parent / 'fx-stone'))
sys.path.insert(0, str(HERE.parent / 'fx-pyre'))   # the sheets' helpers (fx-stone holds a sheet.py of its own: fx-pyre's goes first)
import sheet as S  # noqa: E402
import stone_reads_sheet as R  # noqa: E402
import motion_strips as M  # noqa: E402

PROOF = HERE / 'proof'
WORK = ROOT / 'out/work/frost-offer'
TAKE = HERE / 'original/t2_frost.png'
PIECES = HERE / 'pieces/index.json'
GAME = PROOF / 'e-frost-strip-stage-1-wide-56e20bc4.measures.json'
RIM = ROOT / 'assets-src/body-common/proof/rim-measures.json'
PAINTER = ROOT / 'src/world/effects/mutations.ts'
TICK = 723          # the tick of the Dec 11 leaf the offer is laid on: the first at which the game's breath stands whole
# THE SHEET'S OWN FRAME, nothing of the game.
CW, CH = 480, 402   # px a cell, at the window's own size
PER_LINE = 4
ZOOM = 3            # the head's cells: each pixel drawn this many times
NOISE = 6           # of 255: a pixel is changed where a channel differs by more
POINT_PX = 8        # px the plume's point read on the picture may lie from the muzzle (0 wanted; its tip is thin and faint)
FAR = 1.05          # nothing drawn farther from the place than this share of the rules' reach
ROOM = 1.5          # px about the rules' shape (the picture is drawn smoothed)
MIST = 0.7          # PICK of the offer: the mist at its thickest, as a share of the plume
BLUR = 9            # PICK, px: the feather of the mist at the cone's sides
GAP_PX = 12         # px of nothing between two plumes of the take
BAND = 40           # px: the cells of the Dec 11 leaf are found on bands this wide
# READ BY EYE ON THE APPROVED MU6-1 (px of its own picture): the muzzle, the point of the ground under the rider,
# and the box of its own puff, which the script cuts away for the offer's cells (said on the sheet).
MU_MUZZLE = (1000, 590)
MU_PLACE_X = 700
MU_PUFF = (985, 480, 1180, 720)
RIDER_X = 60        # px from the cell's left edge to the rider's picture
MUZZLE_Y = 190      # px from the cell's top to the muzzle


def git(*a, raw=False):
    r = subprocess.run(['git', *a], cwd=ROOT, env=dict(os.environ, GIT_NO_LAZY_FETCH='1'), capture_output=True)
    if r.returncode != 0:
        S.die(f'git {" ".join(a)[:120]}: {r.stderr.decode()[:300]}')
    return r.stdout if raw else r.stdout.decode().strip()


def approved(main, mark):
    names = [n for n in git('ls-tree', '--name-only', main, 'references/approved/').splitlines() if f' - {mark} - ' in n]
    if len(names) != 1:
        S.die(f'{mark}: {len(names)} approved pictures of that mark at {main[:8]}')
    b = git('cat-file', 'blob', f'{main}:{names[0]}', raw=True)
    return names[0], hashlib.sha256(b).hexdigest(), Image.open(io.BytesIO(b))


def most():
    block = re.search(r'export const FROST = \{(.*?)\} as const;', PAINTER.read_text(), re.S)
    v = re.search(r'^\s*most: ([0-9.]+),$', block.group(1), re.M) if block else None
    if not v:
        S.die('FROST.most is not read from the painter')
    return float(v.group(1))


def plume():
    """The smallest of the take's plumes, cut to what is painted; the row of its point (its left end)."""
    im = Image.open(TAKE).convert('RGBA')
    a = np.asarray(im)[..., 3] > 8
    xs = np.nonzero(a.any(0))[0]
    breaks = [i for i in range(1, len(xs)) if xs[i] - xs[i - 1] > GAP_PX]
    spans = list(zip([xs[0]] + [xs[i] for i in breaks], [xs[i - 1] + 1 for i in breaks] + [xs[-1] + 1]))
    cuts = []
    for s, e in spans:
        rows = np.nonzero(a[:, s:e].any(1))[0]
        cuts.append(im.crop((int(s), int(rows[0]), int(e), int(rows[-1]) + 1)))
    p = min(cuts, key=lambda c: c.width)
    ys = np.nonzero((np.asarray(p)[..., 3] > 8)[:, :6].any(1))[0]
    return p, int(ys.mean()), len(cuts)


def turned(pic, anchor, ang):
    """`pic` on a clear square, `anchor` of it on the square's middle, pointing along `ang` (screen, y down): mirrored, never upside down, where it points left."""
    side = 2 * int(math.hypot(pic.width, pic.height)) + 9          # odd: the middle pixel stays the middle under the mirror
    c = side // 2
    can = Image.new('RGBA', (side, side), (0, 0, 0, 0))
    can.alpha_composite(pic, (c - anchor[0], c - anchor[1]))
    left = math.cos(ang) < 0
    if left:
        can = ImageOps.mirror(can)
    return can.rotate(-math.degrees(ang - math.pi if left else ang), resample=Image.BICUBIC), c


def lay(base, muzzle, place, ang, reach, deg, top, key, grow=1.0, thin=0.0, mist=True, edge=False):
    """The offer on `base` (RGB): the mist in the rules' cone (apex `place`, along `ang`, `reach` px, `deg` whole) and the plume from `muzzle` to the cone's far end."""
    W, H = base.size
    pl, row = key[0], key[1]
    half = math.radians(deg / 2)
    far = (place[0] + reach * math.cos(ang), place[1] + reach * math.sin(ang))
    arc = [(place[0] + reach * grow * math.cos(ang + t), place[1] + reach * grow * math.sin(ang + t)) for t in np.linspace(-half, half, 24)]
    layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    if mist:
        m = Image.new('L', (W, H), 0)
        ImageDraw.Draw(m).polygon([tuple(place)] + arc, fill=255)
        m = np.asarray(m.filter(ImageFilter.GaussianBlur(BLUR))) / 255.0
        yy, xx = np.mgrid[0:H, 0:W]
        r = np.hypot(xx - place[0], yy - place[1]) / reach
        ramp = np.clip((r - 0.25) / 0.3, 0, 1) * np.clip((1.02 * grow - r) / 0.18, 0, 1)      # bare near the place (the rider stands there), soft at the arc
        wide = pl.resize((max(2, round(reach * grow)), max(2, round(2 * reach * grow * math.tan(half)))), Image.LANCZOS).filter(ImageFilter.GaussianBlur(5))
        can, c = turned(wide, (0, wide.height // 2), ang)
        layer.paste(can, (round(place[0]) - c, round(place[1]) - c))                                 # onto a clear layer: the picture whole, its own alpha
        a = np.asarray(layer).copy().astype(float)
        a[..., 3] = m * ramp * 255 * MIST * (1 - thin) * np.clip(a[..., 3] / 255 * 1.6 + 0.35, 0, 1)
        layer = Image.fromarray(a.astype(np.uint8))
    length = math.hypot(far[0] - muzzle[0], far[1] - muzzle[1]) * grow
    k = length / pl.width
    p = pl.resize((max(2, round(pl.width * k)), max(2, round(pl.height * k))), Image.LANCZOS)
    if thin > 0:                                                    # it thins from the muzzle outward
        a = np.asarray(p).copy()
        f = np.clip((np.arange(p.width) / p.width - thin * 1.1) / 0.35, 0, 1) * (1 - 0.5 * thin)
        a[..., 3] = (a[..., 3] * f[None, :]).astype(np.uint8)
        p = Image.fromarray(a)
    can, c = turned(p, (0, round(row * k)), math.atan2(far[1] - muzzle[1], far[0] - muzzle[0]))
    over = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    over.paste(can, (round(muzzle[0]) - c, round(muzzle[1]) - c))
    layer = Image.alpha_composite(layer, over)
    a = np.asarray(layer).copy()
    a[..., 3] = (a[..., 3] * top).astype(np.uint8)                  # plume and mist as ONE layer at the ruled most
    out = base.convert('RGBA')
    out.alpha_composite(Image.fromarray(a))
    if edge:
        full = [(place[0] + reach * math.cos(ang + t), place[1] + reach * math.sin(ang + t)) for t in np.linspace(-half, half, 24)]
        ImageDraw.Draw(out).line([tuple(place)] + full + [tuple(place)], fill=(255, 255, 255, 255), width=1)
    return out.convert('RGB')


def read(base, drawn, muzzle, place, ang, reach, deg):
    """What the offer changed, read from the DRAWN picture against its twin without it."""
    d = np.abs(np.asarray(drawn).astype(int) - np.asarray(base).astype(int)).max(axis=2)
    ys, xs = np.nonzero(d > NOISE)
    if len(xs) == 0:
        return {'pxChanged': 0}
    r = np.hypot(xs - place[0], ys - place[1])
    turn = np.abs((np.arctan2(ys - place[1], xs - place[0]) - ang + math.pi) % (2 * math.pi) - math.pi)
    inside = (r <= reach + ROOM) & (turn * r <= math.radians(deg / 2) * r + ROOM)
    return {'pxChanged': int(len(xs)), 'greatestChangeOf255': int(d.max()),
            'nearestChangedPxToTheMuzzlePx': round(float(np.hypot(xs - muzzle[0], ys - muzzle[1]).min()), 2),
            'farthestFromThePlaceAsAShareOfTheReach': round(float(r.max() / reach), 3),
            'shareOfTheChangedPxInsideTheRulesCone': round(float(inside.mean()), 3)}


def across(base, drawn, muzzle, far):
    """The plume alone, read from the drawn picture: its greatest width across its own line, px."""
    d = np.abs(np.asarray(drawn).astype(int) - np.asarray(base).astype(int)).max(axis=2)
    ys, xs = np.nonzero(d > NOISE)
    ux, uy = far[0] - muzzle[0], far[1] - muzzle[1]
    n = math.hypot(ux, uy)
    side = ((xs - muzzle[0]) * -uy + (ys - muzzle[1]) * ux) / n
    return round(float(side.max() - side.min()), 1)


def floor_cut(pic, f, ppl):
    k = f['pictureWidthL'] * ppl / pic.width
    whole = pic.convert('RGB').resize((round(pic.width * k), round(pic.height * k)), Image.LANCZOS)
    x0, y0 = round(whole.width * f['place'][0] - CW / 2), round(whole.height * f['place'][1] - CH / 2)
    if x0 < 0 or y0 < 0 or x0 + CW > whole.width or y0 + CH > whole.height:
        S.die(f'the cut leaves the picture of {f["land"]}')
    return whole.crop((x0, y0, x0 + CW, y0 + CH))


def rider(mu, k, cut_puff):
    a = np.asarray(mu.convert('RGBA')).copy()
    if cut_puff:
        r, g, b = (a[..., i].astype(int) for i in range(3))
        yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
        pale = (b > r + 12) | ((r > 170) & (g > 180) & (b > 190))
        box = (xx > MU_PUFF[0]) & (xx < MU_PUFF[2]) & (yy > MU_PUFF[1]) & (yy < MU_PUFF[3])
        a[..., 3] = np.where(box & pale, 0, a[..., 3])
    im = Image.fromarray(a)
    return im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)


def leaf_cells(leaf, n, cut_w, cut_h):
    """The rows and the columns of the Dec 11 leaf's cells, found on the leaf itself."""
    px = np.asarray(leaf).astype(int)
    lit = np.abs(px - np.array(S.BG)).sum(axis=2) > 30

    def runs(line, least):
        out, start = [], None
        for i, v in enumerate(list(line) + [False]):
            if v and start is None:
                start = i
            if not v and start is not None:
                if i - start >= least:
                    out.append((start, i))
                start = None
        return out
    for x in range(30, leaf.width - BAND, 7):                       # a band of lines, not one: a dark pixel of a picture breaks no run
        rows = runs(lit[:, x:x + BAND].mean(axis=1) > 0.5, cut_h - 4)
        if len(rows) == 3 and all(abs(b - a - cut_h) <= 3 for a, b in rows):
            cols = runs(lit[rows[1][0]:rows[1][1]].mean(axis=0) > 0.5, cut_w - 4)
            if len(cols) == n and all(abs(b - a - cut_w) <= 3 for a, b in cols):
                return rows, cols
    S.die(f'the cells of the leaf are not found: three rows of {n} cuts of {cut_w}x{cut_h}')


def fit(im):
    """A cut set into a cell: the top CH rows, the sheet's ground at the sides."""
    out = Image.new('RGB', (CW, CH), S.BG)
    out.paste(im.crop((0, 0, min(im.width, CW), CH)), ((CW - min(im.width, CW)) // 2, 0))
    return out, (CW - min(im.width, CW)) // 2


def head(im, muzzle, left):
    w, h = CW // ZOOM, CH // ZOOM
    x0 = round(muzzle[0] - (w * 0.7 if left else w * 0.3))
    x0, y0 = min(max(x0, 0), im.width - w), min(max(round(muzzle[1] - h / 2), 0), im.height - h)
    return im.crop((x0, y0, x0 + w, y0 + h)).resize((CW, h * ZOOM), Image.NEAREST)


def save(im, stem, look):
    if look:
        WORK.mkdir(parents=True, exist_ok=True)
        path = WORK / f'look-{len(list(WORK.glob("look-*.png"))) + 1}.png'
        im.save(path, 'PNG')
        print(f'{path.relative_to(ROOT)}: {path.stat().st_size} B')
        return path.name, path.stat().st_size
    for ext, kw in (('png', {'optimize': True}), ('jpg', {'quality': 92, 'subsampling': 0}), ('jpg', {'quality': 88, 'subsampling': 0})):
        b = io.BytesIO()
        im.save(b, 'PNG' if ext == 'png' else 'JPEG', **kw)
        if len(b.getvalue()) <= S.CAP_B:
            path = PROOF / f'{stem} - {im.width}x{im.height}.{ext}'
            if path.exists() and path.read_bytes() == b.getvalue():
                print(f'{path.name} stands, byte for byte the leaf made now: not written again')
                return path.name, len(b.getvalue())
            if path.exists():
                S.die(f'{path.name} stands already and is another: a sheet mailed is never written over; name the new one anew')
            path.write_bytes(b.getvalue())
            print(f'{path.name}: {len(b.getvalue())} B ({ext} {kw})')
            return path.name, len(b.getvalue())
    S.die(f'{stem}: over the cap of {S.CAP_B} B in every form tried')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--main', required=True)
    ap.add_argument('--faults', default='')
    ap.add_argument('--look', action='store_true')
    a = ap.parse_args()
    if len(a.main) != 40:
        S.die('--main: the full sha')

    game = json.loads(GAME.read_text())
    if game['main'] != a.main:
        S.die(f'the record of the game\'s leaf is of main {game["main"]}, not of --main')
    cellrec = next(c for c in game['cells'] if c['tick'] == TICK)
    shape = next(m for m in game['moments'] if m['tick'] == TICK)['shape']
    ppl, reach = cellrec['pxPerL'], shape['r'] * cellrec['pxPerL']
    deg, ang = math.degrees(2 * shape['halfAngle']), shape['dir']
    muzzle_l = json.loads(PIECES.read_text())['muzzle']['L']
    top = most()
    key = plume()
    floors = json.loads(RIM.read_text())['floors']['wide']
    pics = {k: approved(a.main, floors[k]['land']) for k in ('palest', 'darkest')}
    mu_name, mu_sha, mu = approved(a.main, 'MU6-1')

    # THE APPROVED RIDER at the game's size: its muzzle as far ahead of its ground point as the game's (by the data's name).
    k = muzzle_l[0] * ppl / (MU_MUZZLE[0] - MU_PLACE_X)
    muz = (RIDER_X + MU_MUZZLE[0] * k, float(MUZZLE_Y))
    origin = (round(muz[0] - MU_MUZZLE[0] * k), round(muz[1] - MU_MUZZLE[1] * k))
    place = (muz[0] - muzzle_l[0] * ppl, muz[1] - muzzle_l[1] * ppl)
    far = (place[0] + reach, place[1])
    was, cut = rider(mu, k, False), rider(mu, k, True)
    rows, m = [], {'floors': {}, 'land1': {}}
    appr, offer, bases = {}, {}, {}
    for name in ('palest', 'darkest'):
        ground = floor_cut(pics[name][2], floors[name], ppl).convert('RGBA')
        b0, b1 = ground.copy(), ground.copy()
        b0.alpha_composite(was, origin)
        b1.alpha_composite(cut, origin)
        appr[name], bases[name] = b0.convert('RGB'), b1.convert('RGB')
        offer[name] = lay(bases[name], muz, place, 0.0, reach, deg, top, key)
        alone = lay(bases[name], muz, place, 0.0, reach, deg, top, key, mist=False)
        r = read(bases[name], offer[name], muz, place, 0.0, reach, deg)
        r['thePlumeAlone'] = read(bases[name], alone, muz, place, 0.0, reach, deg)
        r['thePlumeAlone']['greatestWidthAcrossPx'] = across(bases[name], alone, muz, far)
        r['theApprovedPuffPx'] = int((np.abs(np.asarray(appr[name]).astype(int) - np.asarray(bases[name]).astype(int)).max(axis=2) > NOISE).sum())
        m['floors'][name] = r
        if r['pxChanged'] == 0 or r['theApprovedPuffPx'] == 0:
            S.die(f'{name}: the offer or the approved puff changes nothing: {r}')
        if r['thePlumeAlone']['nearestChangedPxToTheMuzzlePx'] > POINT_PX:
            S.die(f'{name}: the plume\'s point is not on the muzzle: {r}')
        if r['farthestFromThePlaceAsAShareOfTheReach'] > FAR:
            S.die(f'{name}: drawn beyond the rules\' reach: {r}')
    if np.array_equal(np.asarray(appr['palest']), np.asarray(appr['darkest'])):
        S.die('the two floors are equal')
    cone_w = 2 * reach * math.tan(math.radians(deg / 2))

    def cap(*lines):
        return list(lines)
    arr = np.asarray
    rows.append((f'THE APPROVED PICTURE: MU6-1, the mount\'s frost breath, at the game\'s size ({ppl:.1f} px a L, the computer) and its head {ZOOM} times', [
        (arr(appr['palest']), cap(f'the palest floor ({floors["palest"]["land"]}); the approved puff at the muzzle', 'the rider is MU6-1\'s own, made smaller; 100 percent')),
        (arr(appr['darkest']), cap(f'the darkest floor ({floors["darkest"]["land"]})', '100 percent')),
        (arr(head(appr['palest'], muz, False)), cap(f'the palest floor, the head, {ZOOM} times, not smoothed')),
        (arr(head(appr['darkest'], muz, False)), cap(f'the darkest floor, the head, {ZOOM} times, not smoothed')),
    ]))
    rows.append((f'THE OFFER, the whole breath, at the ruled most {top}: the same rider, MU6-1\'s own puff cut away by this script', [
        (arr(offer['palest']), cap('the palest floor; the plume from the muzzle to the', f'far end of the rules\' cone ({shape["r"]} L, {deg:.0f} degrees); 100 percent')),
        (arr(offer['darkest']), cap('the darkest floor', '100 percent')),
        (arr(head(offer['palest'], muz, False)), cap(f'the palest floor, the head, {ZOOM} times, not smoothed')),
        (arr(head(offer['darkest'], muz, False)), cap(f'the darkest floor, the head, {ZOOM} times, not smoothed')),
    ]))
    b = bases['darkest']
    steps = [('coming out: half its reach', dict(grow=0.5)), ('whole, the rules\' cone drawn in white', dict(edge=True)), ('going: it thins from the muzzle outward', dict(thin=0.5)), ('the plume alone, the mist not laid', dict(mist=False))]
    time_cells = []
    for words, kw in steps:
        pic = lay(b, muz, place, 0.0, reach, deg, top, key, **kw)
        if np.array_equal(arr(pic), arr(b)):
            S.die(f'{words}: equal to the still without the offer')
        time_cells.append((arr(pic), cap(words, 'the darkest floor; 100 percent')))
    for i in range(len(time_cells)):
        for j in range(i):
            if np.array_equal(time_cells[i][0], time_cells[j][0]):
                S.die(f'two moments of the offer are equal: {steps[i][0]} and {steps[j][0]}')
    rows.append(('THE OFFER IN THREE MOMENTS (stills by this script; no motion is shown or judged) and its plume alone', time_cells))

    # LAND 1: the game's own tick, cut from the committed leaf of Dec 11.
    leaf_path = PROOF / game['leaf']['file']
    leaf = Image.open(leaf_path).convert('RGB')
    ticks = [c['tick'] for c in game['cells']]
    x0, y0, x1, y1 = cellrec['cutPx']
    bands, cols = leaf_cells(leaf, len(ticks), x1 - x0, y1 - y0)
    col = cols[ticks.index(TICK)]
    with_, _ = fit(leaf.crop((col[0], bands[0][0], col[0] + x1 - x0, bands[0][0] + y1 - y0)))
    without, pad = fit(leaf.crop((col[0], bands[1][0], col[0] + x1 - x0, bands[1][0] + y1 - y0)))
    stated = (cellrec['statedPlaceDrawnAtPx'][0] - x0 + pad, cellrec['statedPlaceDrawnAtPx'][1] - y0)
    step = cellrec['theKnightsGroundPointFromTheStatedPlacePx']
    knight = (stated[0] + step[0], stated[1] + step[1])
    left = math.cos(ang) < 0
    lmuz = (knight[0] + (-1 if left else 1) * muzzle_l[0] * ppl, knight[1] + muzzle_l[1] * ppl)
    l_offer = lay(without, lmuz, stated, ang, reach, deg, top, key)
    l_edge = lay(without, lmuz, stated, ang, reach, deg, top, key, edge=True)
    lr = read(without, l_offer, lmuz, stated, ang, reach, deg)
    lr['theGameAsItIsPxChanged'] = int((np.abs(arr(with_).astype(int) - arr(without).astype(int)).max(axis=2) > 4 * NOISE).sum())
    alone = lay(without, lmuz, stated, ang, reach, deg, top, key, mist=False)
    lr['thePlumeAlone'] = read(without, alone, lmuz, stated, ang, reach, deg)
    lr['muzzleFromTheConesMiddleLineDeg'] = round(math.degrees(abs((math.atan2(lmuz[1] - stated[1], lmuz[0] - stated[0]) - ang + math.pi) % (2 * math.pi) - math.pi)), 1)
    m['land1'] = lr
    if lr['pxChanged'] == 0 or lr['theGameAsItIsPxChanged'] == 0:
        S.die(f'Land 1: the offer or the game\'s breath changes nothing: {lr}')
    if lr['thePlumeAlone']['nearestChangedPxToTheMuzzlePx'] > POINT_PX or lr['farthestFromThePlaceAsAShareOfTheReach'] > FAR:
        S.die(f'Land 1: the point or the reach: {lr}')
    rows.append((f'BORDERLAND KEEP LEVEL 1, THE GAME\'S OWN RIDE, tick {TICK}: the rules\' cone points {math.degrees(ang):.1f} degrees round from the right (down the screen); the mount\'s picture faces left', [
        (arr(with_), cap('THE GAME AS IT IS (the leaf of Dec 11, 2026, its cut,', 'a JPEG): the breath is the pale patch under the mount')),
        (arr(without), cap('the same tick with the breath painted by nothing', '(the same leaf)')),
        (arr(l_offer), cap('THE OFFER laid on that cut by this script:', 'from the muzzle to the far end of the same cone')),
        (arr(l_edge), cap('the same, the rules\' cone drawn in white')),
    ]))

    f, d = m['floors'], m['floors']['darkest']
    faults = Path(a.faults).read_text().strip() if a.faults else 'NOT YET LOOKED AT: a first look into scratch.'
    texts = [
        (S.INK, S.LINE),
        (S.INK, R.GUARD),
        (S.INK, 'NOTHING BUILT. One offer for the mount\'s frost breath (the keeper\'s row O1147; the lead\'s fx162 (3) of Dec 12, 2026, 7:25 PM MT), laid by assets-src/fx-frost/offer_sheet.py alone: no painter, key or test is touched, '
                'and nothing is cured before the look sample (the lead, fx139).'),
        (S.DIM_INK, f'THE OFFER: the smallest of the {key[2]} plumes of take 2 (assets-src/fx-frost/original/t2_frost.png, the take the game\'s keys are cut from; no new take), whole and unstretched, its point on the mount\'s muzzle '
                    f'({muzzle_l[0]} L ahead, {-muzzle_l[1]} L up: pieces/index.json), its far end on the far end of the rules\' cone, mirrored and never upside down where the cone points left; under it a mist of the plume\'s own paint inside the cone, '
                    f'feathered at its sides and arc, at {MIST} of the plume (a pick of this sheet); both as one layer at the ruled most {top} (FROST.most). The cone is the rules\' own of the game\'s tick {TICK} '
                    f'({shape["r"]} L, {deg:.0f} degrees: the record of the Dec 11 leaf). THE HIT SHAPE STAYS THE RULES\'; the paint begins at the muzzle, so part of it lies outside the cone (measured below).'),
        (S.DIM_INK, f'THE PICTURES: the approved MU6-1 ({mu_name.split("/")[-1]}) and the floors {floors["palest"]["land"]} (palest) and {floors["darkest"]["land"]} (darkest; rim-measures.json) are blobs of {a.main} in my store. '
                    f'MU6-1\'s rider is made smaller by {k:.4f} so that its muzzle stands as far ahead of its ground point as the game\'s; its muzzle, its ground point and its puff\'s box are READ BY EYE on the approved picture. '
                    f'The Land 1 cuts are the game\'s own stills as the committed leaf of Dec 11, 2026 holds them (the page of {game["page"][:8]} over main {a.main[:8]}; a JPEG, so a little softer than the game).'),
        (S.INK, f'MEASURED ON THE DRAWN PICTURES, each against its twin without the offer. The stills differ: palest {f["palest"]["pxChanged"]} px, darkest {d["pxChanged"]} px, Land 1 {lr["pxChanged"]} px changed '
                f'(the approved puff: {f["palest"]["theApprovedPuffPx"]} and {d["theApprovedPuffPx"]} px; the game\'s patch: {lr["theGameAsItIsPxChanged"]} px); the three moments and the plume alone differ each from each. '
                f'THE PLUME\'S POINT, read from the still of the plume alone, lies {f["palest"]["thePlumeAlone"]["nearestChangedPxToTheMuzzlePx"]}, {d["thePlumeAlone"]["nearestChangedPxToTheMuzzlePx"]} and '
                f'{lr["thePlumeAlone"]["nearestChangedPxToTheMuzzlePx"]} px from the muzzle (0 wanted; {POINT_PX} allowed). THE FARTHEST PAINT lies at {f["palest"]["farthestFromThePlaceAsAShareOfTheReach"]}, '
                f'{d["farthestFromThePlaceAsAShareOfTheReach"]} and {lr["farthestFromThePlaceAsAShareOfTheReach"]} of the rules\' reach from the place. INSIDE THE RULES\' CONE: {f["palest"]["shareOfTheChangedPxInsideTheRulesCone"]}, '
                f'{d["shareOfTheChangedPxInsideTheRulesCone"]} and {lr["shareOfTheChangedPxInsideTheRulesCone"]} of the changed px (on Land 1 the muzzle stands {lr["muzzleFromTheConesMiddleLineDeg"]} degrees off the cone\'s middle line). '
                f'THE PLUME is {d["thePlumeAlone"]["greatestWidthAcrossPx"]} px across at its widest; the cone is {cone_w:.1f} px across at its far end. The approved puff changes '
                f'{d["theApprovedPuffPx"]} px on the darkest floor; the offer {d["pxChanged"]}.'),
        (S.INK, 'WHAT A FRESH EYE WOULD FAULT IN THE OFFER (kit/FAULTS.md; no number): ' + faults),
    ]
    M.TIMES = 1
    title = 'The mount\'s frost breath: ONE OFFER beside the approved MU6-1 at the game\'s size, on the palest and the darkest floor and on the game\'s own tick of Land 1 (nothing built)'
    sheet = M.lay_rows(title, texts, rows, CW, CH, PER_LINE)
    stem = (f'Dusk Knight - The mounts frost breath, one offer beside the approved MU6-1 at the games size, the palest and the darkest floor and the games own tick {TICK} of Borderland Keep level 1, '
            f'the computer, nothing built - main {a.main[:8]}')
    name, size = save(sheet, stem, a.look)
    record = {'row': 'O1147', 'leaf': name, 'leafBytes': size, 'main': a.main, 'tick': TICK, 'pxPerL': ppl, 'reachL': shape['r'], 'deg': deg, 'dirRad': ang, 'most': top, 'muzzleL': muzzle_l,
              'take': {'file': str(TAKE.relative_to(ROOT)), 'sha256': hashlib.sha256(TAKE.read_bytes()).hexdigest(), 'plumes': key[2], 'plumePx': list(key[0].size)},
              'approved': {'MU6-1': {'path': mu_name, 'sha256': mu_sha}, **{kk: {'path': v[0], 'sha256': v[1]} for kk, v in pics.items()}},
              'gameLeaf': {'file': game['leaf']['file'], 'sha256': hashlib.sha256(leaf_path.read_bytes()).hexdigest(), 'rows': bands, 'column': list(col), 'cutPx': cellrec['cutPx']},
              'picks': {'MIST': MIST, 'BLUR': BLUR, 'NOISE': NOISE, 'POINT_PX': POINT_PX, 'FAR': FAR, 'ROOM': ROOM, 'MU_MUZZLE': MU_MUZZLE, 'MU_PLACE_X': MU_PLACE_X, 'MU_PUFF': MU_PUFF, 'riderMadeSmallerBy': k},
              'measured': m, 'coneAcrossAtItsFarEndPx': round(cone_w, 1), 'faults': faults}
    if a.look:
        print(json.dumps(record['measured'], indent=1))
        return
    (PROOF / 'frost-offer-wide.measures.json').write_text(json.dumps(record, indent=1) + '\n')
    print('frost-offer-wide.measures.json written')


if __name__ == '__main__':
    main()
