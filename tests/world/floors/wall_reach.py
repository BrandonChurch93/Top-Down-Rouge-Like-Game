#!/usr/bin/env python3
"""WHAT OF A WALL'S OR A GATE'S PICTURE LIES INSIDE THE LEGAL GROUND (the lead's mail of Dec 4, 2026, 1:09 PM MT:
"the count of opaque pixels of the wall's or gate's picture that lie INSIDE the ground's bounds, and the deepest
reach in px and in L", land 1's wall sets, each side and each gate, in the four windows; "no new picture").

    WR_PACK=<pack.json of a made la1> WR_OUT=out/work/floors/wall-reach npx vitest run -c tests/world/floors/dev/wall-reach.config.ts
    python3 tests/world/floors/wall_reach.py out/work/floors/wall-reach <the made pack's folder> [out.json]

The tool beside it (dev/wall-reach.ts) runs the game's own painters and writes every picture and box they lay,
in L. This script lays each picture's ALPHA, read from the pack's own sheets (what the game draws), on the
legal ground alone at each window's px to 1 L (the picture resampled as a screen draws it, bilinear, each px
read at its middle), and counts by side:
  OPAQUE: px whose alpha is 255 (of 255) after the resampling; ANY: px with alpha over 0; HALF OR MORE: alpha of
  128 or more; and the strongest alpha that lies deeper than the opaque reach (a shade's);
  REACH: how far the deepest such px lies inside the ground from that side's own face, in px and in L.
Since the cut at the face line (the lead's ruling of Dec 4, 2026, 1:25 PM MT) the WALL'S painter and the FOOT'S
painter are counted each alone (the tool names who laid a picture); a gate's count is the wall's painter's.
Two kinds are kept apart: the WALL'S OWN pictures (the part walls-la1: runs, corners, rails) and the SMALL
THINGS OF THE FLOOR the wall's painter lays at the wall's foot (the part floor-la1: stones and flowers; walls.ts,
3). A GATE's count is its wall's own pictures inside the ground within the plan's gate width about the rules'
gate. A box (the dusk, the river's colour, the coded gate) is a rectangle: its part inside the ground is its
overlap with it, by sums. On the Bridge, which is endless along x, one spacing of the gates is counted.
No number of the game is typed here: all of them come in laid.json from the tool.
"""
import json, os, sys

import numpy as np
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
OPAQUE = 255
HALF = 128
SIDES = {'y1': 'lower', 'y0': 'upper', 'x0': 'left', 'x1': 'right'}


def main():
    folder, pack_dir = sys.argv[1:3]
    out_file = sys.argv[3] if len(sys.argv) > 3 else os.path.join(folder, 'reach.json')
    J = json.load(open(os.path.join(folder, 'laid.json')))
    pack = json.load(open(os.path.join(pack_dir, 'pack.json')))
    sheets = {}

    def alpha_of(name):
        f = pack['frames'][name]
        if f['sheet'] not in sheets:
            sheets[f['sheet']] = np.asarray(Image.open(os.path.join(pack_dir, pack['sheets'][f['sheet']]['file'])).convert('RGBA'))[..., 3].copy()
        return Image.fromarray(sheets[f['sheet']][f['y']:f['y'] + f['h'], f['x']:f['x'] + f['w']])

    result = {'made': 'python3 tests/world/floors/wall_reach.py', 'tool': J['made'], 'pack': {'pxPerL': J['packPxPerL'], 'sheets': [s['sha256'] for s in pack['sheets']]},
              'opaque_is_alpha': OPAQUE, 'windows': {k: v['pxPerL'] for k, v in J['windows'].items()}, 'maps': {}}
    for m in J['maps']:
        b = m['bounds']
        # The ground counted: the legal ground; along an open way, the stretch of one spacing.
        gx0, gx1 = (b['x0'], b['x1']) if b['x0'] is not None else tuple(m['stretch'])
        gy0, gy1 = b['y0'], b['y1']
        R = result['maps'][m['name']] = {'ground_L': [gx0, gy0, gx1, gy1], 'counted': 'the whole legal ground' if b['x0'] is not None else f"one spacing of the gates along x ({gx1 - gx0:g} L)", 'sides': {}, 'gates': {}, 'boxes': {}}
        laid = [l for l in J['laid'] if l['map'] == m['name']]
        for win, px in result['windows'].items():
            # The px whose middle lies on the ground.
            W, H = int(np.floor((gx1 - gx0) * px + 0.5)), int(np.floor((gy1 - gy0) * px + 0.5))
            for side in [s for s in SIDES if any(l['of'] == s for l in laid)]:
                # Since the cut (the lead's ruling of Dec 4, 2026, 1:25 PM MT) two painters lay a wall: the WALL's, listed over the
                # marks, and the FOOT's, listed under them. Each is counted alone; a tool run of a tree before the cut names one.
                both = sorted({l['by'] for l in laid if l['kind'] == 'picture'})
                kinds = [("the wall's own pictures", J['part'] + '/', None), ("the floor's small things at its foot", 'floor-la1/', None)] if len(both) < 2 else \
                    [(f"{by}: {what}", part, by) for by in both for what, part in (("the wall's own pictures", J['part'] + '/'), ("the floor's small things", 'floor-la1/'))]
                for kind, part, by in kinds:
                    canvas = np.zeros((H, W), dtype=np.uint8)
                    by_frame = {}
                    n = 0
                    for l in laid:
                        if l['of'] != side or l['kind'] != 'picture' or not l['frame'].startswith(part) or (by is not None and l['by'] != by): continue
                        a = alpha_of(l['frame'])
                        wL, hL = abs(l['sx']), l['sy']
                        left = (l['x'] - (l['ax'] if l['sx'] > 0 else 1 - l['ax']) * wL - gx0) * px
                        top = (l['y'] - l['ay'] * hL - gy0) * px
                        wp, hp = wL * px, hL * px
                        x0, y0, x1, y1 = int(np.floor(left)), int(np.floor(top)), int(np.ceil(left + wp)), int(np.ceil(top + hp))
                        cx0, cy0, cx1, cy1 = max(x0, 0), max(y0, 0), min(x1, W), min(y1, H)
                        if cx1 <= cx0 or cy1 <= cy0: continue
                        kx, ky = a.width / wp, a.height / hp
                        # Only the part on the ground is resampled: a place (x, y) of the tile is the source's (kx (cx0 + x - left), ky (cy0 + y - top)).
                        coeff = (kx, 0, (cx0 - left) * kx, 0, ky, (cy0 - top) * ky) if l['sx'] > 0 else (-kx, 0, a.width - (cx0 - left) * kx, 0, ky, (cy0 - top) * ky)
                        tile = np.asarray(a.transform((cx1 - cx0, cy1 - cy0), Image.AFFINE, coeff, resample=Image.BILINEAR))
                        tile = (tile.astype(np.float64) * l['alpha']).round().astype(np.uint8)
                        np.maximum(canvas[cy0:cy1, cx0:cx1], tile, out=canvas[cy0:cy1, cx0:cx1])
                        by_frame[l['frame'].split('/')[1].rstrip('0123456789').rstrip('_')] = by_frame.get(l['frame'].split('/')[1].rstrip('0123456789').rstrip('_'), 0) + int((tile == OPAQUE).sum())
                        n += 1
                    ys, xs = np.nonzero(canvas == OPAQUE)
                    ya, xa = np.nonzero(canvas > 0)

                    def reach(ys, xs):
                        if len(ys) == 0: return 0.0
                        if side == 'y1': return float(H - ys.min())
                        if side == 'y0': return float(ys.max() + 1)
                        if side == 'x0': return float(xs.max() + 1)
                        return float(W - xs.min())

                    def past(c, d):
                        # What lies deeper in the ground than d px from this side's face.
                        if side == 'y1': return c[:H - d, :]
                        if side == 'y0': return c[d:, :]
                        if side == 'x0': return c[:, d:]
                        return c[:, :W - d]
                    row = {'pictures_that_touch_the_ground': n, 'opaque_px': int(len(ys)), 'opaque_reach_px': reach(ys, xs), 'opaque_reach_L': round(reach(ys, xs) / px, 4),
                           'any_px': int(len(ya)), 'any_reach_px': reach(ya, xa), 'any_reach_L': round(reach(ya, xa) / px, 4), 'opaque_px_by_frame': {k: v for k, v in sorted(by_frame.items()) if v},
                           'half_or_more_px': int((canvas >= HALF).sum()), 'half_or_more_reach_px': reach(*np.nonzero(canvas >= HALF)),
                           'strongest_alpha_past_the_opaque_reach': int(past(canvas, int(reach(ys, xs))).max(initial=0)),
                           'columns_or_rows_with_opaque_px': int(((canvas == OPAQUE).any(axis=0 if side in ('y0', 'y1') else 1)).sum()), 'of': W if side in ('y0', 'y1') else H}
                    R['sides'].setdefault(side, {}).setdefault(kind, {})[win] = row
                    if kind.startswith("the wall") and part.startswith(J['part']):
                        for g in m['gates']:
                            if g['side'] != side: continue
                            lo, hi = g['at'] - J['gateWidthL'] / 2, g['at'] + J['gateWidthL'] / 2
                            if side in ('y0', 'y1'):
                                c0, c1 = int(round((lo - gx0) * px)), int(round((hi - gx0) * px))
                                parts = [canvas[:, max(c0, 0):min(c1, W)]]
                                # A gate on the stretch's end lies half in it and half past it: the other half is the same picture a spacing on.
                                if c1 > W: parts.append(canvas[:, 0:c1 - W])
                                if c0 < 0: parts.append(canvas[:, W + c0:W])
                            else:
                                parts = [canvas[max(int(round((lo - gy0) * px)), 0):min(int(round((hi - gy0) * px)), H), :]]
                            R['gates'].setdefault(g['name'], {})[win] = {'opaque_px': int(sum((p == OPAQUE).sum() for p in parts)), 'any_px': int(sum((p > 0).sum() for p in parts))}
            # The boxes, by sums: the overlap of each with the ground.
            for l in laid:
                if l['kind'] != 'box': continue
                ox = max(0.0, min(l['x'] + l['sx'] / 2, gx1) - max(l['x'] - l['sx'] / 2, gx0))
                oy = max(0.0, min(l['y'] + l['sy'] / 2, gy1) - max(l['y'] - l['sy'] / 2, gy0))
                key = f"{SIDES.get(l['of'], l['of'])}: {l['by']}"
                row = R['boxes'].setdefault(key, {}).setdefault(win, {'boxes': 0, 'px_inside': 0, 'opaque_px_inside': 0, 'deepest_L': 0.0})
                row['boxes'] += 1
                row['px_inside'] += int(round(ox * oy * px * px))
                if l['alpha'] >= 1: row['opaque_px_inside'] += int(round(ox * oy * px * px))
                row['deepest_L'] = max(row['deepest_L'], round(min(ox, oy), 6))
    json.dump(result, open(out_file, 'w'), indent=1); open(out_file, 'a').write('\n')
    for name, R in result['maps'].items():
        print(f"== {name}: {R['counted']}")
        for side, kinds in R['sides'].items():
            for kind, wins in kinds.items():
                print(f"  {SIDES[side]:5} | {kind:52} | " + ' | '.join(f"{w}: opaque {r['opaque_px']} px, reach {r['opaque_reach_px']:.0f} px = {r['opaque_reach_L']} L; any {r['any_px']} px, reach {r['any_reach_px']:.0f} px = {r['any_reach_L']} L" for w, r in wins.items()))
        for g, wins in R['gates'].items():
            print(f"  {g:28} | " + ' | '.join(f"{w}: opaque {r['opaque_px']}, any {r['any_px']}" for w, r in wins.items()))
        for k, wins in R['boxes'].items():
            print(f"  boxes, {k:60} | " + ' | '.join(f"{w}: {r['boxes']} boxes, {r['px_inside']} px inside ({r['opaque_px_inside']} opaque)" for w, r in wins.items()))


if __name__ == '__main__':
    main()
