#!/usr/bin/env python3
"""
THE MOUNT'S FROST BREATH: TAKE 3 AS ONE OFFER BESIDE THE APPROVED PICTURE, AT THE GAME'S SIZE. A SHEET; NOTHING BUILT.

The lead's fx165 of Dec 12, 2026, 8:56 PM MT, on the sheet of offer_sheet.py: "ONE more take is allowed. In it the
plume has no drawn rim; it is densest at the muzzle, where the approved puff sits, and thins to nothing at the far
end of the reach; the crystals are few and loose inside it, not on its edge. Laid on the same two floors beside the
approved picture, computer at true size and the head 3 times, and one row on the upright phone."

This script lays `original/t3_frost.png` (the take, bytes untouched) on pictures and measures what it drew. It
touches no painter, key or test, makes no still of the game, starts no browser, fetches nothing and removes
nothing. Run from the repository's root:

  python3 -B assets-src/fx-frost/offer3_sheet.py --main <the full sha of the store's main> [--faults <file>] [--look]
      --look: the leaf alone into out/work/frost-offer/take3-look-<n>.png (the first free n; nothing written over)
      and the measures to the screen. Without it: the leaf and frost-offer-take3.measures.json into proof/; it
      stops if the record stands, or if a leaf of that name stands and is another.

READS: the take; pieces/index.json (the muzzle); the two records of the Dec 11 leaves of the game's breath (the
computer's and the upright phone's: the pixels a L and the rules' cone of each window); FROST.most from
src/world/effects/mutations.ts; assets-src/body-common/proof/rim-measures.json (the palest and the darkest floor
of each window); and three approved pictures as blobs of --main in the store (a read under GIT_NO_LAZY_FETCH=1).
It imports offer_sheet.py (the sheet of fx170) for its readers and its laying of the approved rider, and through
it fx-pyre/sheet.py, fx-stone/stone_reads_sheet.py and fx-stone/motion_strips.py.

THE OFFER: the take whole and unstretched, its left point on the mount's muzzle, its far end on the far end of
the rules' cone, as ONE layer at the ruled most (FROST.most). No mist is added: the take thins by itself.
PROVED before the leaf is written (the script stops where one fails), ON THE DRAWN PICTURES against their twins:
  1. every still with the offer differs from its twin without it, and the two floors differ;
  2. the nearest changed pixel lies within POINT_PX of the muzzle (0 wanted) and nothing is drawn beyond FAR of
     the rules' reach from the place;
  3. DENSEST AT THE MUZZLE, THINNING TO THE FAR END: the change the offer makes, summed in TENTHS of the way from
     the muzzle to the far end, is greatest within the first FOUR TENTHS of the way, and in the last tenth it is
     under THIN of the greatest. (Which tenth is the greatest is on the leaf: a sum grows with the paint's breadth.)
NOT MEASURED, left to the eye and said on the leaf: that it has no drawn rim; how many crystals; how it reads.
No number of the game is typed here: POINT_PX, FAR, NOISE and the cells are offer_sheet.py's; THIN is this sheet's.
"""
import argparse
import hashlib
import json
import math
import sys
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE))
import offer_sheet as O  # noqa: E402
S, R, M = O.S, O.R, O.M

TAKE = HERE / 'original/t3_frost.png'
GAMES = {'wide': HERE / 'proof/e-frost-strip-stage-1-wide-56e20bc4.measures.json', 'phoneUpright': HERE / 'proof/e-frost-strip-stage-1-phoneUpright-56e20bc4.measures.json'}
TICKS = {'wide': 723, 'phoneUpright': 481}    # the tick of each Dec 11 leaf at which the rules' cone is read (the computer's: as offer_sheet.py)
WORDS = {'wide': 'the computer', 'phoneUpright': 'the upright phone'}
RECORD = 'frost-offer-take3.measures.json'
THIN = 0.2          # the sheet's own: the last tenth of the way holds under this share of the greatest tenth


def plume():
    """The take cut to what is painted; the row of its left point."""
    im = Image.open(TAKE).convert('RGBA')
    a = np.asarray(im)[..., 3] > 8
    xs, ys = np.nonzero(a.any(0))[0], np.nonzero(a.any(1))[0]
    p = im.crop((int(xs[0]), int(ys[0]), int(xs[-1]) + 1, int(ys[-1]) + 1))
    rows = np.nonzero((np.asarray(p)[..., 3] > 8)[:, :6].any(1))[0]
    return p, int(round(rows.mean()))


def lay(base, muzzle, far, top, key):
    """The take on `base` (RGB): its point on `muzzle`, its far end on `far`, the whole as one layer at `top`."""
    pl, row = key
    k = math.hypot(far[0] - muzzle[0], far[1] - muzzle[1]) / pl.width
    p = pl.resize((max(2, round(pl.width * k)), max(2, round(pl.height * k))), Image.LANCZOS)
    can, c = O.turned(p, (0, round(row * k)), math.atan2(far[1] - muzzle[1], far[0] - muzzle[0]))
    layer = Image.new('RGBA', base.size, (0, 0, 0, 0))
    layer.paste(can, (round(muzzle[0]) - c, round(muzzle[1]) - c))
    a = np.asarray(layer).copy()
    a[..., 3] = (a[..., 3] * top).astype(np.uint8)
    out = base.convert('RGBA')
    out.alpha_composite(Image.fromarray(a))
    return out.convert('RGB')


def tenths(base, drawn, muzzle, far):
    """The change the offer makes (the greatest channel's, of 255, summed) in each tenth of the way from the muzzle to the far end."""
    d = np.abs(np.asarray(drawn).astype(int) - np.asarray(base).astype(int)).max(axis=2).astype(float)
    ys, xs = np.nonzero(d > O.NOISE)
    ux, uy = far[0] - muzzle[0], far[1] - muzzle[1]
    n = math.hypot(ux, uy)
    along = ((xs - muzzle[0]) * ux + (ys - muzzle[1]) * uy) / (n * n)
    return [round(float(d[ys, xs][(along >= i / 10) & (along < (i + 1) / 10)].sum())) for i in range(10)]


def window(w, main, key, top, muzzle_l, floors, mu):
    game = json.loads(GAMES[w].read_text())
    if game['main'] != main:
        S.die(f'{w}: the record of the game\'s leaf is of main {game["main"]}, not of --main')
    ppl = next(c for c in game['cells'] if c['tick'] == TICKS[w])['pxPerL']
    shape = next(m for m in game['moments'] if m['tick'] == TICKS[w])['shape']
    reach, deg = shape['r'] * ppl, math.degrees(2 * shape['halfAngle'])
    k = muzzle_l[0] * ppl / (O.MU_MUZZLE[0] - O.MU_PLACE_X)
    muz = (O.RIDER_X + O.MU_MUZZLE[0] * k, float(O.MUZZLE_Y))
    origin = (round(muz[0] - O.MU_MUZZLE[0] * k), round(muz[1] - O.MU_MUZZLE[1] * k))
    place = (muz[0] - muzzle_l[0] * ppl, muz[1] - muzzle_l[1] * ppl)
    far = (place[0] + reach, place[1])
    if far[0] > O.CW - 2:
        S.die(f'{w}: the far end of the cone leaves the cell')
    was, cut = O.rider(mu, k, False), O.rider(mu, k, True)
    out = {'pxPerL': ppl, 'reachL': shape['r'], 'deg': deg, 'riderMadeSmallerBy': k, 'muzzlePx': [round(v, 2) for v in muz], 'farEndPx': [round(v, 2) for v in far],
           'coneAcrossAtItsFarEndPx': round(2 * reach * math.tan(math.radians(deg / 2)), 1), 'floors': {}}
    pics = {}
    for name in ('palest', 'darkest'):
        ground = O.floor_cut(floors[name], FLOORS[w][name], ppl).convert('RGBA')
        b0, b1 = ground.copy(), ground.copy()
        b0.alpha_composite(was, origin)
        b1.alpha_composite(cut, origin)
        appr, base = b0.convert('RGB'), b1.convert('RGB')
        offer, bare = lay(base, muz, far, top, key), lay(base, muz, far, 1.0, key)
        r = O.read(base, offer, muz, place, 0.0, reach, deg)
        r['greatestWidthAcrossPx'] = O.across(base, offer, muz, far)
        r['theChangeInTenthsOfTheWayFromTheMuzzle'] = t = tenths(base, offer, muz, far)
        r['theApprovedPuffPx'] = int((np.abs(np.asarray(appr).astype(int) - np.asarray(base).astype(int)).max(axis=2) > O.NOISE).sum())
        r['withTheLayerAtOnePxChanged'] = O.read(base, bare, muz, place, 0.0, reach, deg)['pxChanged']
        out['floors'][name] = r
        if r['pxChanged'] == 0 or r['theApprovedPuffPx'] == 0:
            S.die(f'{w}, {name}: the offer or the approved puff changes nothing: {r}')
        if r['nearestChangedPxToTheMuzzlePx'] > O.POINT_PX:
            S.die(f'{w}, {name}: the take\'s point is not on the muzzle: {r}')
        if r['farthestFromThePlaceAsAShareOfTheReach'] > O.FAR:
            S.die(f'{w}, {name}: drawn beyond the rules\' reach: {r}')
        if max(t) == 0 or t.index(max(t)) > 3 or not t[9] < THIN * max(t):
            S.die(f'{w}, {name}: the greatest tenth is not within the first four tenths of the way, or the far end is not thin: {t}')
        if np.array_equal(np.asarray(offer), np.asarray(bare)):
            S.die(f'{w}, {name}: the layer at the ruled most and at one are equal')
        pics[name] = {'approved': appr, 'offer': offer, 'bare': bare}
    if np.array_equal(np.asarray(pics['palest']['approved']), np.asarray(pics['darkest']['approved'])):
        S.die(f'{w}: the two floors are equal')
    return out, pics, muz


def on_ground(pl, rgb):
    """The take whole, made smaller to a cell, on a plain ground."""
    k = min((O.CW - 20) / pl.width, (O.CH - 20) / pl.height)
    p = pl.resize((round(pl.width * k), round(pl.height * k)), Image.LANCZOS)
    out = Image.new('RGBA', (O.CW, O.CH), rgb + (255,))
    out.alpha_composite(p, ((O.CW - p.width) // 2, (O.CH - p.height) // 2))
    return np.asarray(out.convert('RGB'))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--main', required=True)
    ap.add_argument('--faults', default='')
    ap.add_argument('--look', action='store_true')
    a = ap.parse_args()
    if len(a.main) != 40:
        S.die('--main: the full sha')
    if not a.look and (O.PROOF / RECORD).exists():
        S.die(f'{RECORD} stands: a record of a leaf is not written over')
    muzzle_l = json.loads(O.PIECES.read_text())['muzzle']['L']
    top, key = O.most(), plume()
    global FLOORS
    FLOORS = json.loads(O.RIM.read_text())['floors']
    lands = {name: FLOORS['wide'][name]['land'] for name in ('palest', 'darkest')}
    if any(FLOORS['phoneUpright'][name]['land'] != lands[name] for name in lands):
        S.die('the two windows do not name the same two floors')
    appr = {name: O.approved(a.main, lands[name]) for name in lands}
    floors = {name: appr[name][2] for name in lands}
    mu_name, mu_sha, mu = O.approved(a.main, 'MU6-1')
    m, pics, muz = {}, {}, {}
    for w in ('wide', 'phoneUpright'):
        m[w], pics[w], muz[w] = window(w, a.main, key, top, muzzle_l, floors, mu)

    arr, Z = np.asarray, O.ZOOM
    wd, ph = m['wide'], m['phoneUpright']
    rows = [
        (f'THE APPROVED PICTURE: MU6-1, the mount\'s frost breath, at the game\'s size ({wd["pxPerL"]:.1f} px a L, the computer) and its head {Z} times', [
            (arr(pics['wide']['palest']['approved']), [f'the palest floor ({lands["palest"]}); the approved puff at the muzzle', 'the rider is MU6-1\'s own, made smaller; 100 percent']),
            (arr(pics['wide']['darkest']['approved']), [f'the darkest floor ({lands["darkest"]})', '100 percent']),
            (arr(O.head(pics['wide']['palest']['approved'], muz['wide'], False)), [f'the palest floor, the head, {Z} times, not smoothed']),
            (arr(O.head(pics['wide']['darkest']['approved'], muz['wide'], False)), [f'the darkest floor, the head, {Z} times, not smoothed'])]),
        (f'THE OFFER, TAKE 3, at the ruled most {top}: the same rider, MU6-1\'s own puff cut away by this script; the take from the muzzle to the far end of the rules\' cone ({wd["reachL"]} L)', [
            (arr(pics['wide']['palest']['offer']), ['the palest floor', '100 percent']),
            (arr(pics['wide']['darkest']['offer']), ['the darkest floor', '100 percent']),
            (arr(O.head(pics['wide']['palest']['offer'], muz['wide'], False)), [f'the palest floor, the head, {Z} times, not smoothed']),
            (arr(O.head(pics['wide']['darkest']['offer'], muz['wide'], False)), [f'the darkest floor, the head, {Z} times, not smoothed'])]),
        ('THE TAKE ITSELF, NOT AS THE GAME WOULD LAY IT: the same with the layer at 1 (NOT the ruled most), so the eye can tell the take from the rule; and the take whole, made smaller, on two plain grounds', [
            (arr(pics['wide']['palest']['bare']), ['the palest floor, the layer at 1', '100 percent; NOT the ruled most']),
            (arr(pics['wide']['darkest']['bare']), ['the darkest floor, the layer at 1', '100 percent; NOT the ruled most']),
            (on_ground(key[0], S.BG), ['the take whole on the sheet\'s dark ground', 'made smaller to the cell']),
            (on_ground(key[0], (236, 240, 244)), ['the take whole on a pale plain ground', 'made smaller to the cell'])]),
        (f'THE UPRIGHT PHONE, at its game\'s size ({ph["pxPerL"]:.1f} px a L; the rules\' cone of its own leaf, {ph["reachL"]:.2f} L): the approved picture and the offer at the ruled most {top}; 100 percent', [
            (arr(pics['phoneUpright']['palest']['approved']), ['THE APPROVED MU6-1, the palest floor']),
            (arr(pics['phoneUpright']['darkest']['approved']), ['THE APPROVED MU6-1, the darkest floor']),
            (arr(pics['phoneUpright']['palest']['offer']), ['THE OFFER, the palest floor']),
            (arr(pics['phoneUpright']['darkest']['offer']), ['THE OFFER, the darkest floor'])]),
    ]
    faults = Path(a.faults).read_text().strip() if a.faults else 'NOT YET LOOKED AT: a first look into scratch.'

    def said(w):
        f = m[w]['floors']
        return (f'{WORDS[w]}: the stills differ from their twins (palest {f["palest"]["pxChanged"]} px, darkest {f["darkest"]["pxChanged"]} px changed; the approved puff {f["palest"]["theApprovedPuffPx"]} and '
                f'{f["darkest"]["theApprovedPuffPx"]} px); the nearest changed pixel lies {f["palest"]["nearestChangedPxToTheMuzzlePx"]} and {f["darkest"]["nearestChangedPxToTheMuzzlePx"]} px from the muzzle (0 wanted; {O.POINT_PX} allowed); '
                f'the farthest paint that changes a pixel by more than {O.NOISE} of 255 lies at {f["palest"]["farthestFromThePlaceAsAShareOfTheReach"]} and {f["darkest"]["farthestFromThePlaceAsAShareOfTheReach"]} of the rules\' reach; '
                f'inside the rules\' cone {f["palest"]["shareOfTheChangedPxInsideTheRulesCone"]} and {f["darkest"]["shareOfTheChangedPxInsideTheRulesCone"]} of the changed px; the paint is {f["darkest"]["greatestWidthAcrossPx"]} px across '
                f'at its widest, the cone {m[w]["coneAcrossAtItsFarEndPx"]} px at its far end; the change in tenths of the way from the muzzle, on the darkest floor: {f["darkest"]["theChangeInTenthsOfTheWayFromTheMuzzle"]}; '
                f'on the palest: {f["palest"]["theChangeInTenthsOfTheWayFromTheMuzzle"]}.')
    texts = [
        (S.INK, S.LINE),
        (S.INK, R.GUARD),
        (S.INK, 'NOTHING BUILT. ONE NEW TAKE of the mount\'s frost breath (the keeper\'s row O1147; the lead\'s fx165 of Dec 12, 2026, 8:56 PM MT: "ONE more take is allowed. In it the plume has no drawn rim; it is densest at the muzzle, '
                'where the approved puff sits, and thins to nothing at the far end of the reach; the crystals are few and loose inside it, not on its edge."), laid by assets-src/fx-frost/offer3_sheet.py alone: '
                'no painter, key or test is touched.'),
        (S.DIM_INK, f'THE OFFER: take 3 (assets-src/fx-frost/original/t3_frost.png, the tool\'s file, bytes untouched; the model gpt_image_2_6_flare, named in the call), whole and unstretched, its left point on the mount\'s muzzle '
                    f'({muzzle_l[0]} L ahead, {-muzzle_l[1]} L up: pieces/index.json), its far end on the far end of the rules\' cone, as one layer at the ruled most {top} (FROST.most). No mist is added and nothing is cut from it. '
                    f'THE HIT SHAPE STAYS THE RULES\'; the paint begins at the muzzle and is narrower than the cone. The mount faces right here; where it faces left the take is mirrored (not shown).'),
        (S.DIM_INK, f'THE PICTURES: the approved MU6-1 ({mu_name.split("/")[-1]}) and the floors {lands["palest"]} (palest) and {lands["darkest"]} (darkest; rim-measures.json) are blobs of {a.main} in my store. MU6-1\'s rider is made smaller '
                    f'so that its muzzle stands as far ahead of its ground point as the game\'s; its muzzle, its ground point and its puff\'s box are READ BY EYE on the approved picture (offer_sheet.py). The pixels a L and the cone of each '
                    f'window are those of the game\'s own leaves of Dec 11, 2026 (ticks {TICKS["wide"]} and {TICKS["phoneUpright"]}). These are pictures laid by a script, NOT stills of the game.'),
        (S.INK, 'MEASURED ON THE DRAWN PICTURES, each against its twin without the offer. ' + said('wide') + ' ' + said('phoneUpright') + f' PROVED: on every still the greatest tenth lies within the first four tenths of the way (it is the fourth: the '
                f'paint is widest there, and a sum grows with its breadth) and the last tenth holds under {THIN} of the greatest. NOT MEASURED, left to the eye: that no rim is drawn; the crystals; how it reads.'),
        (S.INK, 'WHAT A FRESH EYE WOULD FAULT IN THE OFFER (kit/FAULTS.md; no number): ' + faults),
    ]
    M.TIMES = 1
    title = 'The mount\'s frost breath: TAKE 3 as ONE OFFER beside the approved MU6-1 at the game\'s size, on the palest and the darkest floor, the computer and the upright phone (nothing built)'
    sheet = M.lay_rows(title, texts, rows, O.CW, O.CH, O.PER_LINE)
    if a.look:
        O.WORK.mkdir(parents=True, exist_ok=True)
        n = 1
        while (O.WORK / f'take3-look-{n}.png').exists():
            n += 1
        path = O.WORK / f'take3-look-{n}.png'
        sheet.save(path, 'PNG')
        print(f'{path.relative_to(ROOT)}: {path.stat().st_size} B, {sheet.width}x{sheet.height}')
        print(json.dumps(m, indent=1))
        return
    name, size = O.save(sheet, f'Dusk Knight - The mounts frost breath, take 3 as one offer beside the approved MU6-1 at the games size, the palest and the darkest floor, the computer and the upright phone, '
                               f'nothing built - main {a.main[:8]}', False)
    record = {'row': 'O1147', 'leaf': name, 'leafBytes': size, 'main': a.main, 'most': top, 'muzzleL': muzzle_l,
              'take': {'file': str(TAKE.relative_to(ROOT)), 'sha256': hashlib.sha256(TAKE.read_bytes()).hexdigest(), 'paintedPx': list(key[0].size), 'theRowOfItsPointPx': key[1]},
              'approved': {'MU6-1': {'path': mu_name, 'sha256': mu_sha}, **{kk: {'path': v[0], 'sha256': v[1]} for kk, v in appr.items()}},
              'theGamesLeaves': {w: {'file': str(GAMES[w].relative_to(ROOT)), 'tick': TICKS[w]} for w in GAMES},
              'picks': {'THIN': THIN, 'NOISE': O.NOISE, 'POINT_PX': O.POINT_PX, 'FAR': O.FAR, 'cell': [O.CW, O.CH], 'ZOOM': O.ZOOM}, 'measured': m, 'faults': faults}
    (O.PROOF / RECORD).write_text(json.dumps(record, indent=1) + '\n')
    print(f'{RECORD} written')


if __name__ == '__main__':
    main()
