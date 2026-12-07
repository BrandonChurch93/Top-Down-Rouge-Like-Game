#!/usr/bin/env python3
"""
THE KICK WITH THE GAME'S OWN WEIGHT OF OUTLINE, made by code from the cut pieces of the ONE take (no new take; the lead's word of Dec 7, 2026, 8:09 AM MT:
"one take of a hoof-dust piece with a firm rim"). MEASURED on the first stills of the sheet: laid small (the first young piece `--wide` of the horse's own
length across), the take's outline is thinner on the screen than the dark edge every body of the game wears (game-plan/BALANCE-feel.md l.214, `edge_dark_L`,
read by name from src/data/settings.json). This script grows each piece's outline OUTWARD, in the piece's own outline colour (the median of its dark rim: its
own paint, nothing invented), until it is `edge_dark_L` wide at the laid size. Nothing inside the piece is touched; nothing is scaled.
  python3 assets-src/fx-hoof/firm.py --wide 0.42      (the share of dev/hoof.ts, HOOF_KICK.wide; said in firm/index.json)
Writes firm/kick-<n>-<age>.png and firm/index.json (the same words as pieces/index.json, with what was measured: the outline before and after, in the take's px).
"""
import argparse
import json
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage as nd

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
DARK = 70   # PICK: a px of the rim darker than this (luma) is outline


def luma(a):
    return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]


def outline_px(a):
    """How wide the dark outline is, in px: the first depth from the piece's edge at which under half of the px are dark."""
    m = a[..., 3] > 127
    dist = nd.distance_transform_edt(m)
    lum = luma(a.astype(float))
    for d in range(1, 64):
        ring = m & (dist > d - 1) & (dist <= d)
        if ring.sum() == 0 or (lum[ring] < DARK).mean() < 0.5:
            return d - 1
    return 63


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--wide', type=float, required=True)
    args = ap.parse_args()
    settings = json.loads((ROOT / 'src/data/settings.json').read_text())
    edge_L = settings['edge_dark_L']['value']
    rig = json.loads((ROOT / 'src/world/rider/rig.json').read_text())
    first = rig['states'][rig['gallop'][0]]
    horse_long = first['muzzle'][0] - first['dock'][0]
    index = json.loads((HERE / 'pieces/index.json').read_text())
    first_wide = index['pieces'][0]['size'][0]
    assert index['pieces'][0]['name'] == 'kick-1-young'
    px_a_L = first_wide / (horse_long * args.wide)   # the take's px for one L of the game at the laid size
    want = edge_L * px_a_L
    (HERE / 'firm').mkdir(exist_ok=True)
    out = {'made_from': 'pieces/index.json', 'take_sha256': index['sha256'], 'wide_share_of_the_horse': args.wide, 'horse_long_L': round(horse_long, 4), 'edge_dark_L': edge_L,
           'take_px_a_L_at_the_laid_size': round(px_a_L, 2), 'outline_wanted_px': round(want, 2), 'pieces': []}
    for p in index['pieces']:
        a = np.asarray(Image.open(HERE / p['file']).convert('RGBA'))
        had = outline_px(a)
        grow = max(0, int(round(want - had)))
        pad = grow + 1
        b = np.zeros((a.shape[0] + 2 * pad, a.shape[1] + 2 * pad, 4), dtype=np.uint8)
        b[pad:-pad, pad:-pad] = a
        alpha = b[..., 3].astype(float) / 255
        solid = alpha > 0.5
        dist_in = nd.distance_transform_edt(solid)
        rim = solid & (dist_in <= max(1, had)) & (luma(b.astype(float)) < DARK)
        colour = np.median(b[..., :3][rim], axis=0)
        # the grown outline: every px within `grow` of the piece, with a soft last px (the distance to the piece, so the new edge is as smooth as the old)
        dist_out = nd.distance_transform_edt(~solid)
        cover = np.clip(grow + 0.5 - dist_out, 0, 1)
        under = np.zeros_like(b, dtype=float)
        under[..., :3] = colour
        under[..., 3] = cover * 255
        # the piece over its grown outline
        a_top = alpha[..., None]
        rgb = b[..., :3] * a_top + under[..., :3] * (1 - a_top)
        al = np.maximum(b[..., 3], under[..., 3] * 1.0)
        res = np.dstack([rgb, al]).round().clip(0, 255).astype(np.uint8)
        res[res[..., 3] == 0] = 0
        Image.fromarray(res, 'RGBA').save(HERE / 'firm' / f"{p['name']}.png", optimize=True)
        got = outline_px(res)
        h, w = res.shape[:2]
        root = [p['root'][0] + pad, p['root'][1] + pad]
        out['pieces'].append({'name': p['name'], 'file': f"firm/{p['name']}.png", 'size': [w, h], 'root': root, 'root_share': [round(root[0] / w, 4), round(root[1] / h, 4)],
                              'outline_before_px': had, 'grown_px': grow, 'outline_after_px': got, 'outline_colour': [int(round(v)) for v in colour],
                              'painted_px': int((res[..., 3] > 0).sum()), 'bytes': (HERE / 'firm' / f"{p['name']}.png").stat().st_size})
        print(p['name'], [w, h], 'outline', had, '->', got, 'px (wanted', round(want, 2), ') colour', out['pieces'][-1]['outline_colour'])
    (HERE / 'firm/index.json').write_text(json.dumps(out, indent=1) + '\n')


if __name__ == '__main__':
    main()
