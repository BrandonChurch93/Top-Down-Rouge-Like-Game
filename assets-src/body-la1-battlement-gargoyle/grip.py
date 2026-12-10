#!/usr/bin/env python3
"""Where the carried block is laid under the Battlement Gargoyle: the block's own grip point and a grip point a key.

Run: python3 assets-src/body-la1-battlement-gargoyle/cut-block.py
     python3 assets-src/body-la1-battlement-gargoyle/cut-keys.py
     python3 assets-src/body-la1-battlement-gargoyle/grip.py

Why: the lead's ruling of Dec 5, 2026, 1:52 PM MT, C (3): "ONE block picture, laid by your painter under the body
at each key own grip point; the keys painted with the hind claws curled to grip and no block ... a grip point a key
in a file of yours, checked on a sheet" (game-plan/boss-cards/LA1-borderland-keep.md l.106: "Painted apart: the
wings; the tail; the carried block").

No place is typed; every figure below is read off the pictures:
  THE BLOCK'S PICTURE (block/block.png): the kept take of the block alone (BLOCK), its paint alone, scaled so that it
    is as wide on the keys' canvas as the approved block is beside the approved figure (passed-in/EN5-1-block.json,
    `blockWidthOfFigureWidth`, measured by cut-block.py, times the approved figure's width of keys/index.json).
  A KEY'S GRIP POINT (canvas px): the claw tips of the hind foot that hangs lowest. The key's paint is read upward
    from its lowest row, a row at a time, keeping in each row only the runs that stand on paint kept in the row
    below (cut-block.py's own walk): the kept width grows over the foot and falls at the leg. THE FOOT is the rows
    from the lowest up to the first row narrower than half of the widest so far. The grip point is the middle of
    the foot's paint across, on the lowest row of paint.
  THE BLOCK'S GRIP POINT (px of block/block.png): across, where the approved leg stands over the approved block
    (the middle of `waistCols` within `blockBox`, as a share of the block's width); down, the LOWEST row of the
    block's top edge under the foot (the foot of the scale key, SCALE_KEY, as wide as it was measured, about that
    column): the claw tips rest on the lowest stone they span, so no part of the foot hangs over air.
The painter lays the block's picture UNDER the body with its grip point on the key's grip point.
Writes block/block.png and grip.json. `--sheet <file>` also writes a check sheet of the keys with the block laid,
on a mid grey: the layout of that sheet (its gap and ground) is the sheet's own.
"""
import hashlib, json, os, sys
from PIL import Image
import numpy as np
from scipy import ndimage as nd

HERE = os.path.dirname(os.path.abspath(__file__))
BLOCK = 'original/t4_block.png'
SCALE_KEY = 'move-1'   # the reference's own pose: its foot's width is the span the block's top is read under
ALPHA_MIN = 24         # paint is above this alpha (cut-keys.py)
STOOD_UNDER = 1 / 4    # PICK: so much of the stood block's width lies under the body's hindmost low paint
MARK_REACH = 12        # px: a mark of keys.json must lie this near to paint of its key, or the run fails
# the keys that carry the block are named in keys.json (`carried`: a key's whole name, or a set's name and '-')


def foot_of(alpha):
    """The lowest-hanging foot of a figure: (the column of its middle, its lowest row, its width in px, its top row)."""
    paint = alpha > ALPHA_MIN
    lab, n = nd.label(paint)
    main = lab == int(np.argmax(nd.sum(np.ones_like(lab), lab, range(1, n + 1)))) + 1
    rows = np.where(main.any(1))[0]
    bottom = int(rows[-1])
    kept = main[bottom].copy()
    foot = [kept]
    widest = int(kept.sum())
    top = bottom
    for y in range(bottom - 1, int(rows[0]) - 1, -1):
        runs, _ = nd.label(main[y])
        on = np.unique(runs[kept & (runs > 0)])
        kept = np.isin(runs, on[on > 0])
        w = int(kept.sum())
        if w < widest / 2:
            break
        widest = max(widest, w)
        foot.append(kept)
        top = y
    cols = np.where(np.any(foot, axis=0))[0]
    weight = np.sum(foot, axis=0).astype(float)
    mid = float((weight * (np.arange(len(weight)) + 0.5)).sum() / weight.sum())
    return mid, bottom + 1, int(cols[-1] - cols[0] + 1), top


def main():
    index = json.load(open(os.path.join(HERE, 'keys', 'index.json')))
    approved = json.load(open(os.path.join(HERE, 'passed-in', 'EN5-1-block.json')))
    fig_w = index['reference']['widthPx']
    # the block's picture at the keys' scale
    path = os.path.join(HERE, BLOCK)
    src = Image.open(path).convert('RGBA')
    a = np.array(src)[:, :, 3] > ALPHA_MIN
    lab, n = nd.label(a)
    main_piece = lab == int(np.argmax(nd.sum(np.ones_like(lab), lab, range(1, n + 1)))) + 1
    ys, xs = np.where(main_piece)
    box = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
    px = np.array(src.crop(box))
    px[~main_piece[box[1]:box[3], box[0]:box[2]]] = 0
    want_w = round(approved['blockWidthOfFigureWidth'] * fig_w)
    factor = want_w / (box[2] - box[0])
    block = Image.fromarray(px, 'RGBA').resize((want_w, round((box[3] - box[1]) * factor)), Image.LANCZOS)
    os.makedirs(os.path.join(HERE, 'block'), exist_ok=True)
    block.save(os.path.join(HERE, 'block', 'block.png'), optimize=True)
    ba = np.array(block)[:, :, 3] > ALPHA_MIN
    top_edge = np.where(ba.any(0), ba.argmax(0), -1)   # the first painted row of each column

    keys = {}
    spec = json.load(open(os.path.join(HERE, 'keys.json')))
    carried = tuple(spec['carried'])
    for name in index['keys']:
        if not name.startswith(carried):
            continue
        alpha = np.array(Image.open(os.path.join(HERE, 'keys', name + '.png')).convert('RGBA'))[:, :, 3]
        mid, low, wide, top = foot_of(alpha)
        keys[name] = {'atPx': [round(mid, 1), low], 'footWidthPx': wide, 'footTopRow': top}
        mark = spec.get('gripAt', {}).get(name)
        if mark is not None:
            # a mark: the lowest paint of this key is not a hind foot (keys.json, `gripAt`)
            if not alpha[max(0, mark[1] - MARK_REACH):mark[1] + MARK_REACH, max(0, mark[0] - MARK_REACH):mark[0] + MARK_REACH].max() > ALPHA_MIN:
                sys.exit(f'{name}: the mark {mark} lies on no paint of the key')
            keys[name] = {'atPx': [mark[0], mark[1]], 'marked': True}
    if SCALE_KEY not in keys:
        sys.exit(f'{SCALE_KEY} is no key of keys/index.json: the scale key of the block\'s grip point')
    span = keys[SCALE_KEY]['footWidthPx']
    x0, _, x1, _ = approved['blockBox']
    share = (sum(approved['waistCols']) / 2 - x0) / (x1 - x0)
    gx = share * block.width
    under = top_edge[max(0, round(gx - span / 2)):min(block.width, round(gx + span / 2))]
    gy = int(under[under >= 0].max())
    out = {
        'made_by': 'grip.py',
        'note': 'The painter lays block/block.png UNDER the body with `block.gripPx` on the key\'s `atPx` (px of the keys\' canvas, at the keys\' own scale). Every figure is read off the pictures by grip.py; none is typed.',
        'block': {'file': 'block/block.png', 'from': BLOCK, 'fromSha256': hashlib.sha256(open(path, 'rb').read()).hexdigest(), 'fromBox': list(box), 'factor': round(factor, 5),
                  'sizePx': [block.width, block.height], 'heightOfWidth': round(block.height / block.width, 4), 'approvedHeightOfWidth': approved['blockHeightOfBlockWidth'],
                  'gripPx': [round(gx, 1), gy], 'gripShareOfWidth': round(share, 4), 'footSpanPx': span, 'topEdgeUnderFootRows': [int(under[under >= 0].min()), gy]},
        'keys': keys,
    }
    # ON THE GROUND the block stands BEHIND HIS HIND FEET, clear of the body so that it is seen (the lead's working
    # pick of Dec 5, 2026, 2:32 PM MT: "on the ground behind his hind feet"): its picture's foot on the key's ground
    # row (the lowest row of the key's paint) lifted by HALF THE DEPTH OF ITS OWN TOP FACE (the grip point's row: the
    # block is drawn from the same height as the body, so its base is as deep as its top); across, its near edge lies
    # STOOD_UNDER of its width under the hindmost paint of the key's lowest rows (the rows the block is tall: the
    # tail's tip or the hind foot), so the body overlaps it and it reads as behind him; the column is ONE for all the keys on the
    # ground, by the hindmost of them. No column is typed.
    stood = {}
    for name in spec.get('stoodKeys', []):
        if name not in index['keys']:
            sys.exit(f'{name} of keys.json `stoodKeys` is no key')
        paint = np.array(Image.open(os.path.join(HERE, 'keys', name + '.png')).convert('RGBA'))[:, :, 3] > ALPHA_MIN
        low = int(np.where(paint.any(1))[0][-1]) + 1
        hind = int(np.where(paint[max(0, low - block.height):low].any(0))[0][0])
        stood[name] = {'footPx': [0, low - gy // 2], 'hindmostCol': hind}
    # ONE column for every key on the ground (a block that stands does not move as he changes his key): by the hindmost of them all
    for v in stood.values():
        v['footPx'][0] = round(min(u['hindmostCol'] for u in stood.values()) + STOOD_UNDER * block.width - block.width / 2)
    out['stood'] = stood
    out['note'] += ' `stood`: on the ground the block stands BEHIND the body (laid under it) with the middle of its lowest row on `footPx`.'
    # THE BLOCK AS A FRAME OF THE PART (make-part.py names it `block`): the block on the keys' own canvas with its
    # grip point's column on the canvas's foot column and its lowest row on the foot row, so that the sheets give it the part's one anchor and one scale; and,
    # key by key, where that anchor is laid from the body's own (px of the canvas, x toward the facing, y down):
    # a carried key's grip point, a stood key's place. The painter lays the block UNDER the body there.
    cv = index['canvas']
    paste = [round(cv['footX'] - gx), cv['footY'] - block.height]   # its lowest row on the foot row: with the grip point there its dark edge would leave the canvas
    laid = Image.new('RGBA', (cv['width'], cv['height']), (0, 0, 0, 0))
    laid.paste(block, tuple(paste))
    laid.save(os.path.join(HERE, 'block', 'laid.png'), optimize=True)
    at = {k: [round(v['atPx'][0] - (paste[0] + gx), 1), v['atPx'][1] - (paste[1] + gy)] for k, v in keys.items()}
    at.update({k: [round(v['footPx'][0] - block.width / 2 - paste[0], 1), v['footPx'][1] - block.height - paste[1]] for k, v in stood.items()})
    out['laid'] = {'file': 'block/laid.png', 'pastePx': paste, 'keys': at}
    out['note'] += ' `laid`: block/laid.png is the block on the keys\' canvas, its grip point\'s column on the foot column and its lowest row on the foot row; `laid.keys` says, for each key that shows the block, where the block frame\'s anchor lies from the body\'s, in px of the canvas.'
    json.dump(out, open(os.path.join(HERE, 'grip.json'), 'w'), indent=1)
    print(f"the block {block.width}x{block.height} (height of width {block.height / block.width:.4f}; the approved {approved['blockHeightOfBlockWidth']}), its grip point {gx:.1f}, {gy} (share {share:.4f}; the top edge under the foot's {span} px: rows {int(under[under >= 0].min())} to {gy})")
    for k, v in keys.items():
        print(f"{k}: grip {v['atPx']}" + (' (a mark)' if v.get('marked') else f", the foot {v['footWidthPx']} px wide from row {v['footTopRow']}"))
    if '--sheet' in sys.argv:
        gap, ground = 24, (118, 118, 118)
        cv = index['canvas']
        cells = []
        for k in index['keys']:
            key = Image.open(os.path.join(HERE, 'keys', k + '.png')).convert('RGBA')
            cell = Image.new('RGBA', (cv['width'], cv['height'] + block.height), ground + (255,))
            if k in keys:
                cell.alpha_composite(block, (round(keys[k]['atPx'][0] - gx), round(keys[k]['atPx'][1] - gy)))
            elif k in stood:
                cell.alpha_composite(block, (round(stood[k]['footPx'][0] - block.width / 2), stood[k]['footPx'][1] - block.height))
            cell.alpha_composite(key)
            ys, xs = np.where(np.array(cell.convert('RGB')).reshape(cell.height, cell.width, 3).astype(int).sum(2) != sum(ground))
            cells.append(cell.crop((int(xs.min()) - gap, int(ys.min()) - gap, int(xs.max()) + gap, int(ys.max()) + gap)))
        h = max(c.height for c in cells)
        per = 8   # the sheet's own layout: so many keys a row
        rows = [cells[i:i + per] for i in range(0, len(cells), per)]
        sheet = Image.new('RGB', (max(sum(c.width for c in r) for r in rows), h * len(rows)), ground)
        for j, r in enumerate(rows):
            x = 0
            for c in r:
                sheet.paste(c.convert('RGB'), (x, (j + 1) * h - c.height))
                x += c.width
        sheet.save(sys.argv[sys.argv.index('--sheet') + 1], quality=92)


if __name__ == '__main__':
    main()
