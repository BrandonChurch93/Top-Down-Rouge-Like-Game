#!/usr/bin/env python3
"""SCRATCH, FOR A SHEET (nothing built, NO TAKE): a copy of a pack in which the Censer's eight curls stand ALSO as eight frames of their own, so that the
dev page can lay each curl by itself (src/world/effects/dev/drift.ts: the offers of the sheet "the curls read as a wreath that turns", the lead's order of
Dec 8, 2026, 2:32 PM MT: "ONE sheet first, nothing built: the game as it is beside two or three offers in which the curls differ (in size, in strength, in
where they stand on the ring, or by a slow drift)").

    python3 assets-src/fx-censer/drift_pack.py <the pack to copy> <the copy>        (the copy under out/work/, committed nowhere)

THE PACK COPIED IS READ AND NEVER WRITTEN. The copy holds hard links to every file of it but common/pack.json, which is written new, and ONE SHEET MORE,
common/common-drift.webp: the eight curls cut out of the pack's OWN frame `fx-censer/curls` (the game's own pixels at the game's own size: nothing is drawn,
scaled or painted here), each in a cell of its own with CELL_PAD clear px about it. The copy's pack.json names the sheet and eight frames more,
`fx-censer/drift-0` .. `-7`, in the order of their place round the ring; each frame's anchor is its curl's FAR END (the painted px farthest from the ring's
middle), so a curl laid smaller stays with its end on the circle of the reach.

<the copy>/censer-drift.json and assets-src/fx-censer/drift-curls.json say, a curl: its frame, where its far end lies from the ring's middle in L of the
part (as the pack lays the frame: its wL over its w, its hL over its h), how far that is as a share of the radius the part is sized by, and the span of its
painted px round the middle to either side of its far end, in degrees. MEASURED on the pack's frame, typed by no hand.

PROVED before the copy is written (the script stops otherwise):
  (1) the frame holds exactly CURLS joined patches of paint at alpha SEEN or more, and every painted px of the frame is given to one curl
      (a px fainter than SEEN to the patch nearest it);
  (2) the eight cells laid back at their places ARE the pack's frame, pixel for pixel, all four channels;
  (3) the new sheet read back from its file is the sheet laid; the pack's own sheet and every other file of the copy are the pack's own (hard links).
"""
import hashlib, json, math, os, shutil, sys
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
FRAME = 'fx-censer/curls'
PART = 'fx-censer'
CURLS = 8        # the take's count (pieces/index.json, curls.curls)
SEEN = 4         # PICK: a patch is paint of this alpha of 255 or more (at 1 the faint specks beside the curls count as patches of their own)
CELL_PAD = 4     # PICK: clear px about a cell, so that no neighbour's paint is read into a curl at its edge


def die(msg):
    print(f'drift pack: STOPPED: {msg}', file=sys.stderr)
    sys.exit(1)


def main():
    if len(sys.argv) != 3:
        die('two folders wanted: the pack to copy, the copy')
    base, dst = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2])
    if not dst.startswith(os.path.join(ROOT, 'out') + os.sep):
        die('the copy lies under out/ and nowhere else')
    pack = json.load(open(os.path.join(base, 'common', 'pack.json')))
    f = pack['frames'][FRAME]
    row = pack['sheets'][f['sheet']]
    sheet_path = os.path.join(base, 'common', row['file'])
    before = hashlib.sha256(open(sheet_path, 'rb').read()).hexdigest()
    sheet = np.array(Image.open(sheet_path).convert('RGBA'))
    x, y, w, h = f['x'], f['y'], f['w'], f['h']
    frame = sheet[y:y + h, x:x + w].copy()
    alpha = frame[:, :, 3]
    lab, n = ndi.label(alpha >= SEEN, structure=np.ones((3, 3)))
    if n != CURLS:
        die(f'the frame holds {n} patches of paint at alpha {SEEN} or more, {CURLS} wanted')
    # every painted px to a curl: a faint one to the patch nearest it
    _, (iy, ix) = ndi.distance_transform_edt(lab == 0, return_indices=True)
    owner = np.where(alpha > 0, lab[iy, ix], 0)
    if (owner[alpha > 0] == 0).any():
        die('a painted px is given to no curl')
    part = pack['parts'][PART]
    radius_px = part['sizeL'] * part['pxPerL']
    mx, my = f['ax'] * w, f['ay'] * h          # the ring's middle in the frame, px (the frame's own anchor)
    lx, ly = f['wL'] / w, f['hL'] / h          # L a px, as the pack lays the frame
    found = []
    for i in range(1, n + 1):
        mine = owner == i
        ys, xs = np.nonzero(mine & (alpha >= SEEN))
        dx, dy = xs + 0.5 - mx, ys + 0.5 - my
        far = int(np.argmax(dx * dx + dy * dy))
        ex, ey = float(dx[far]), float(dy[far])
        at = math.atan2(ey, ex)
        # the span of the painted px (every one of the curl) round the middle, from the far end, in degrees
        ys2, xs2 = np.nonzero(mine)
        rel = (np.degrees(np.arctan2(ys2 + 0.5 - my, xs2 + 0.5 - mx) - at) + 180) % 360 - 180
        by0, by1, bx0, bx1 = ys2.min(), ys2.max() + 1, xs2.min(), xs2.max() + 1
        found.append({'at': at, 'end': (ex, ey), 'box': (int(bx0), int(by0), int(bx1), int(by1)), 'mask': mine,
                      'low': float(rel.min()), 'high': float(rel.max()), 'px': int(mine.sum()), 'endPx': (int(xs[far]), int(ys[far]))})
    found.sort(key=lambda c: c['at'])
    # the new sheet: the cells in one row
    cw = sum(c['box'][2] - c['box'][0] + 2 * CELL_PAD for c in found)
    ch = max(c['box'][3] - c['box'][1] for c in found) + 2 * CELL_PAD
    atlas = np.zeros((ch, cw, 4), np.uint8)
    back = np.zeros_like(frame)
    frames, facts = {}, []
    at_x = 0
    for i, c in enumerate(found):
        bx0, by0, bx1, by1 = c['box']
        bw, bh = bx1 - bx0, by1 - by0
        cell = np.where(c['mask'][by0:by1, bx0:bx1, None], frame[by0:by1, bx0:bx1], 0).astype(np.uint8)
        atlas[CELL_PAD:CELL_PAD + bh, at_x + CELL_PAD:at_x + CELL_PAD + bw] = cell
        back[by0:by1, bx0:bx1] = np.maximum(back[by0:by1, bx0:bx1], cell)
        name = f'{PART}/drift-{i}'
        ex, ey = c['end']
        frames[name] = {'sheet': len(pack['sheets']), 'x': at_x + CELL_PAD, 'y': CELL_PAD, 'w': bw, 'h': bh,
                        'wL': round(bw * lx, 6), 'hL': round(bh * ly, 6),
                        'ax': round((c['endPx'][0] + 0.5 - bx0) / bw, 6), 'ay': round((c['endPx'][1] + 0.5 - by0) / bh, 6), 'from': f.get('from', [])}
        facts.append({'frame': name, 'endX': round(ex * lx, 6), 'endY': round(ey * ly, 6),
                      'endShare': round(math.hypot(ex, ey) / radius_px, 4), 'atDeg': round(math.degrees(c['at']), 2),
                      'lowDeg': round(c['low'], 2), 'highDeg': round(c['high'], 2), 'px': c['px']})
        at_x += bw + 2 * CELL_PAD
    if (back != frame).any():
        die(f'the eight cells laid back differ from the pack\'s frame in {int((back != frame).any(axis=2).sum())} px')
    # the copy
    shutil.rmtree(dst, ignore_errors=True)
    os.makedirs(os.path.join(dst, 'common'))
    for name in sorted(os.listdir(base)):
        if name == 'common':
            continue
        src = os.path.join(base, name)
        if os.path.isdir(src):
            shutil.copytree(src, os.path.join(dst, name), copy_function=os.link)
        else:
            os.link(src, os.path.join(dst, name))
    for name in sorted(os.listdir(os.path.join(base, 'common'))):
        if name != 'pack.json':
            os.link(os.path.join(base, 'common', name), os.path.join(dst, 'common', name))
    new_path = os.path.join(dst, 'common', 'common-drift.webp')
    Image.fromarray(atlas, 'RGBA').save(new_path, 'WEBP', lossless=True, exact=True, quality=100, method=4)
    if (np.array(Image.open(new_path).convert('RGBA')) != atlas).any():
        die('the new sheet read back from its file is not the sheet laid')
    raw = open(new_path, 'rb').read()
    copy = json.loads(json.dumps(pack))
    copy['sheets'].append({'file': 'common-drift.webp', 'width': cw, 'height': ch, 'bytes': len(raw), 'sha256': hashlib.sha256(raw).hexdigest()})
    copy['frames'].update(frames)
    json.dump(copy, open(os.path.join(dst, 'common', 'pack.json'), 'w'))
    if hashlib.sha256(open(sheet_path, 'rb').read()).hexdigest() != before:
        die('THE PACK COPIED WAS WRITTEN: stop and say it')
    gaps = [round((facts[(i + 1) % CURLS]['atDeg'] + facts[(i + 1) % CURLS]['lowDeg'] - facts[i]['atDeg'] - facts[i]['highDeg']) % 360, 2) for i in range(CURLS)]
    said = {'by': 'assets-src/fx-censer/drift_pack.py', 'frame': FRAME, 'frameSha256OfItsPx': hashlib.sha256(frame.tobytes()).hexdigest(),
            'framePx': [w, h], 'radiusL': part['sizeL'], 'setting': part['setting'], 'seen': SEEN, 'curls': facts,
            'clearBetweenNeighboursDeg': gaps, 'theEightCellsAreTheFramePxForPx': True}
    json.dump(said, open(os.path.join(dst, 'censer-drift.json'), 'w'), indent=1)
    json.dump(said, open(os.path.join(HERE, 'drift-curls.json'), 'w'), indent=1)
    print(json.dumps({'sheet': [cw, ch], 'bytes': len(raw), 'gapsDeg': gaps, 'endShare': [c['endShare'] for c in facts],
                      'atDeg': [c['atDeg'] for c in facts], 'span': [[c['lowDeg'], c['highDeg']] for c in facts], 'px': [c['px'] for c in facts]}))


main()
