#!/usr/bin/env python3
"""The Brigand Quarrelmaster's THIRD SHEET: the second sheet again with the second takes of the two painted aims, the
level layer with the hood laid over it up the screen, the mouth's jump at each hand-over named, and the easing shown
(the lead's word of Dec 5, 2026, 4:27 AM MT: "show those two steps again with the retake, wide and upright phone at
100 percent, and name on the sheet how far the mouth jumps at each hand-over after the retake ... a jump a player
sees as a pop is cured by easing the layer's place over the hand-over's few degrees, your pick how").

Run: python3 assets-src/body-la1-brigand-quarrelmaster/third-sheet.py <window> <still> <px a L> <top strip's share> <the still in words>
(the same five words as pivot-proof.py; cut-layers.py first)

Four rows a floor, five aims a row, as handover-proof.py, but row 1 is the LEVEL layer with the hood laid over it.
Then two rows in steps of 5 degrees across each hand-over (layers.json, handOverAt), the painted layer EASED
(layers.json, ease): at the hand-over it is laid shifted so that its mouth lies where the level layer's mouth lies,
and the shift fades evenly to nothing over the next degrees. The floor is the game's pixels; the figure is laid by
this script and not drawn by the game. PROVED before a sheet is written: all the laid layers are different
pictures; every cell differs from its bare floor. Reads no clock and no random number; no number of the game is
typed.
"""
import hashlib, importlib.util, io, json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
import sheet as S   # noqa: E402

_spec = importlib.util.spec_from_file_location('pivot_proof', os.path.join(HERE, 'pivot-proof.py'))
PP = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(PP)
F = PP.F
UP, DOWN = (-30, -45, -60, -75, -90), (30, 45, 60, 75, 90)
ROWS = (('bow', UP, True, 'UP THE SCREEN, the LEVEL layer turned, the hood laid over it'),
        ('bowUp', UP, True, 'UP THE SCREEN, the layer PAINTED AIMING UP (its second take) turned, the hood laid over it'),
        ('bow', DOWN, False, 'DOWN THE SCREEN, the LEVEL layer turned'),
        ('bowDown', DOWN, False, 'DOWN THE SCREEN, the layer PAINTED AIMING DOWN (its second take) turned'))
STEP, EACH_SIDE = 5, 3    # the rows across a hand-over: degrees a cell, cells of each layer
FILES = {'bow': 'bow.png', 'bowUp': 'bow-up.png', 'bowDown': 'bow-down.png'}
BIG = ('wide',)     # the windows whose sheet also holds the rows at 300 percent


def main():
    window, still_file, px_l, top_share, still_words = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), sys.argv[5]
    part = json.load(open(os.path.join(HERE, 'part.json')))
    spec = json.load(open(os.path.join(HERE, 'layers.json')))
    index = json.load(open(os.path.join(HERE, 'layers', 'index.json')))
    wide_l = json.load(open(os.path.join(ROOT, 'src/data/kit-cards.json')))['cards'][PP.CARD]['fields'][PP.FIELD]['named'][PP.WIDE]
    drawn_l = F.plan_length()
    if part['size']['L'] != drawn_l:
        sys.exit('STOPPED: part.json holds another drawn length than the plan')
    k = px_l / (part['size']['px'] / part['size']['L'])
    foot = (index['canvas']['footX'], index['canvas']['footY'])
    pivot = index['bow']['pivot']
    body = PP.edged(Image.open(os.path.join(HERE, 'layers', 'body.png')).convert('RGBA'))
    mask = Image.new('L', body.size, 0)
    ImageDraw.Draw(mask).polygon([tuple(p) for p in spec['hood']['polygon']], fill=255)
    hood = Image.new('RGBA', body.size, (0, 0, 0, 0))
    hood.paste(body, (0, 0), mask)
    layers, painted = {}, {}
    for name, file in FILES.items():
        layers[name] = PP.edged(Image.open(os.path.join(HERE, 'layers', file)).convert('RGBA'))
        m, f0 = index[name]['mouth'], index[name]['lineFrom']
        painted[name] = math.degrees(math.atan2(m[1] - f0[1], m[0] - f0[0]))
    still = Image.open(still_file).convert('RGB')
    still_sha = hashlib.sha256(open(still_file, 'rb').read()).hexdigest()
    want = drawn_l * px_l
    cw, ch = round(want * PP.CELL_W), round(want * PP.CELL_H)
    found, cuts = F.places(still, ch, round(still.height * top_share))
    if found['palest'][1:] == found['darkest'][1:] or not found['palest'][0] > found['darkest'][0]:
        sys.exit('STOPPED, no sheet written: the palest place and the darkest are one')
    off = (ch - cw) // 2
    floors = {n: still.crop((x + off, y, x + off + cw, y + ch)) for n, (_, x, y) in found.items()}
    fx, fy = cw // 2, round(ch * PP.FOOT)

    foot_l = part['size']['px'] / part['size']['L']

    def mouth_at(name, a):
        return PP.turned(index[name]['mouth'], pivot, a - painted[name])

    # the mouth's jump at each hand-over, and the eased rows across it
    over, jumps, eased_rows = spec['ease']['overDeg'], {}, []
    for way, painted_name, sign in (('up', 'bowUp', -1), ('down', 'bowDown', 1)):
        h = spec['handOverAt'][way]
        m0, m1 = mouth_at('bow', h), mouth_at(painted_name, h)
        d = (m0[0] - m1[0], m0[1] - m1[1])
        jumps[way] = {'atDeg': h, 'layer': painted_name, 'L': round(math.hypot(*d) / foot_l, 3), 'px': round(math.hypot(*d) * k, 1), 'd': d}
        cells_of = [('bow', h - sign * STEP * i, 0.0) for i in range(EACH_SIDE - 1, -1, -1)]
        cells_of += [(painted_name, h + sign * STEP * i, max(0.0, 1 - STEP * i / over)) for i in range(0, over // STEP + 1)]
        eased_rows.append((way, painted_name, h, cells_of))

    figs, seen, turns = {}, set(), {}

    def figure_of(name, a, hooded, share=0.0, d=(0.0, 0.0)):
        key = (name, a, hooded, round(share, 3))
        if key in figs:
            return key
        turn = a - painted[name]
        layer = layers[name].rotate(-turn, resample=Image.BICUBIC, center=tuple(pivot))
        sx, sy = round(d[0] * share), round(d[1] * share)
        if sx or sy:
            moved = Image.new('RGBA', layer.size, (0, 0, 0, 0))
            moved.paste(layer, (sx, sy))
            layer = moved
        raw = layer.tobytes() + bytes([hooded])
        if raw in seen:
            sys.exit(f'STOPPED, no sheet written: {name} at {a} is the same picture as another')
        seen.add(raw)
        whole = Image.alpha_composite(body, layer)
        if hooded:
            whole = Image.alpha_composite(whole, hood)
        small = whole.resize((round(whole.width * k), round(whole.height * k)), Image.LANCZOS)
        m = PP.turned(index[name]['mouth'], pivot, turn)
        figs[key] = (small, ((m[0] + sx - foot[0]) * k, (m[1] + sy - foot[1]) * k))
        turns[f'{name} at {a}' + (f', eased {share:.2f}' if share else '')] = round(turn, 1)
        return key

    grid = [[figure_of(name, a, hooded) for a in aims] for name, aims, hooded, _ in ROWS]
    eased = [[figure_of(n, a, way == 'up', share, jumps[way]['d']) for n, a, share in cells_of] for way, _, _, cells_of in eased_rows]
    # the hood changes nothing where the bow does not reach it: counted, the level layer at each aim it is used at
    hood_px = {}
    for a in (-30, -15, 0, 15, 30, 45):
        layer = layers['bow'].rotate(-(a - painted['bow']), resample=Image.BICUBIC, center=tuple(pivot))
        one = Image.alpha_composite(body, layer)
        two = Image.alpha_composite(one, hood)
        hood_px[a] = int((np.asarray(one.convert('RGB'), dtype=np.int16) != np.asarray(two.convert('RGB'), dtype=np.int16)).any(axis=2).sum())

    def cell(floor, key):
        name, a = key[0], key[1]
        fig, (mx, my) = figs[key]
        c = floor.convert('RGBA')
        mark = Image.new('RGBA', c.size, (0, 0, 0, 0))
        d = ImageDraw.Draw(mark)
        ux, uy = math.cos(math.radians(a)), math.sin(math.radians(a))
        half, far = wide_l * px_l / 2, 4 * max(cw, ch)
        x0, y0 = fx + mx, fy + my
        quad = [(x0 - uy * half, y0 + ux * half), (x0 + uy * half, y0 - ux * half),
                (x0 + uy * half + ux * far, y0 - ux * half + uy * far), (x0 - uy * half + ux * far, y0 + ux * half + uy * far)]
        d.polygon(quad, fill=PP.LANE)
        d.line([quad[0], quad[3]], fill=PP.LANE_LINE, width=1)
        d.line([quad[1], quad[2]], fill=PP.LANE_LINE, width=1)
        c.alpha_composite(mark)
        figure = Image.new('RGBA', c.size, (0, 0, 0, 0))
        figure.paste(fig, (fx - round(foot[0] * k), fy - round(foot[1] * k)), fig)
        c.alpha_composite(figure)
        c = c.convert('RGB')
        if not (np.asarray(c, dtype=np.int16) != np.asarray(floor, dtype=np.int16)).any():
            sys.exit(f'STOPPED, no sheet written: the cell of {name} at {a} is its bare floor')
        return c

    cells = {p: [[cell(floors[p], key) for key in row] for row in grid] for p in floors}
    ease_cells = [[cell(floors['palest'], key) for key in row] for row in eased]
    rows_said = '; '.join(f'row {i + 1}: {said}, the aim {", ".join(str(a) for a in aims)} degrees' for i, (_, aims, _, said) in enumerate(ROWS))
    groups = [('at 100 percent', [F.row_of(r) for p in ('palest', 'darkest') for r in cells[p]],
               f'ROWS 1 to 4 on the palest clean cut of the floor, rows 5 to 8 the same on the darkest, all at 100 percent of the window: {rows_said}.')]
    said_rows = []
    for (way, painted_name, h, cells_of), row in zip(eased_rows, eased):
        said_rows.append(f'ACROSS THE HAND-OVER {way.upper()} at {h} degrees, steps of {STEP}, on the palest floor: ' + ', '.join(
            f'{"the level layer" if n == "bow" else "the painted aim"} at {a}' + (f' (shifted by {share:.2f} of the jump)' if share else '') for n, a, share in cells_of) + '.')
    groups.append(('the hand-overs eased, at 100 percent', [F.row_of(r) for r in ease_cells], ' '.join(said_rows)))
    if window in BIG:
        groups.append(('the two rows up the screen at 300 percent', [F.row_of([c.resize((c.width * PP.ZOOM, c.height * PP.ZOOM), Image.NEAREST) for c in r]) for r in cells['palest'][:2]],
                       f'THE TWO ROWS UP THE SCREEN at {PP.ZOOM}00 percent, nearest pixel, on the palest floor: the level layer with the hood over it, then the painted aim with the hood over it.'))
    lines = ', '.join(f'{n} {painted[n]:.1f}' for n in FILES)
    jump_said = '; '.join(f'{w} at {v["atDeg"]} degrees, the level layer to the painted aim: {v["L"]:.2f} L = {v["px"]:.1f} px of this window' for w, v in jumps.items())
    common = [
        f'THE LAYERS: the body without bow and arms (original/{spec["body"]["sheet"]}); the level bow with both arms (original/{spec["bow"]["sheet"]}); the SECOND TAKES of the bow with both arms painted aiming up (original/{spec["bowUp"]["sheet"]}) and aiming down (original/{spec["bowDown"]["sheet"]}), each lifted off a whole man of its own sheet and laid where it lies best over him. gpt_image_2_6_flare. All three turn about the ONE pivot. As painted their lines lie, in degrees off the level (above 0 down the screen): {lines}.',
        f'THE HOOD (RULED a third small layer, Dec 5, 2026, 4:27 AM MT): {spec["hood"]["cut"]} Laid over the bow in rows 1 and 2. Over the LEVEL layer it changes this many pixels of the keys\' canvas at the aims the level layer was proved at: ' + ', '.join(f'{a}: {n}' for a, n in hood_px.items()) + '.',
        f'THE MOUTH\'S JUMP AT EACH HAND-OVER (MEASURED, layers/index.json; the first takes: 0.31 L up, 0.19 L down): {jump_said}. Row 1 has NO hand-over: it is one layer from 45 down to 90 up.',
        f'THE EASING (the painter\'s pick): at the hand-over the painted layer is laid shifted so that its mouth lies where the level layer\'s mouth lies; the shift fades evenly to nothing over the next {over} degrees.',
        f'FAULTS OF THE SECOND TAKES: up: {spec["bowUp"]["faults"]} Down: {spec["bowDown"]["faults"]}',
        f'THE LANE\'S MARK is THIS SCRIPT\'S, not the game\'s: a pale strip as wide as the card {PP.CARD}\'s line ({wide_l} L), on the floor under him from the layer\'s mouth (the middle of its bolt tips) along the aim. SIZE: {PP.WINDOWS_SAID[window]}, {px_l:.2f} px a L ({still_words}); his height the plan\'s drawn length, {drawn_l} L = {want:.1f} px.',
        'NOT BUILT: laid on the floor by this script, not drawn by the game: no shadow, no flash, no code of his, in no pack. THE FLOOR IS the game\'s own pixels of land 1\'s painted floor. The dark edge alone is baked on each layer before it is turned (no pale line).',
    ] + ([f'WHAT THE PAINTER FINDS on this sheet (STATED): {spec["thirdSheet"]}'] if spec.get('thirdSheet') else []) + [
        f'PROVED before this sheet was written: the {len(figs)} laid layers are {len(seen)} different pictures; every cell differs from its bare floor; {cuts} clean cuts of the floor searched.',
        F.STATUS,
    ]

    def built(parts):
        rows = [r for _, rs, _ in parts for r in rs]
        sheet = Image.new('RGB', (max(r.width for r in rows), sum(r.height for r in rows)), S.BAND)
        y = 0
        for r in rows:
            sheet.paste(r, (0, y))
            y += r.height
        said = ' and '.join(n for n, _, _ in parts)
        return S.legend(sheet, f'{F.NAME}: THIRD SHEET, the bow turned 30 to 90 up and down with the hood over it and with the second takes of the painted aims, {said}, in the {F.WINDOWS[window]} on land 1\'s painted floor. A WORKING PICTURE, not approved.',
                        [w for _, _, w in parts] + common), said

    def weight(im):
        b = io.BytesIO()
        im.convert('RGB').save(b, 'JPEG', quality=92)
        return b.tell()

    files, i = [], 0
    while i < len(groups):
        j = i + 1
        while j < len(groups) and weight(built(groups[i:j + 1])[0]) <= S.LIMIT * 0.97:
            j += 1
        files.append(groups[i:j])
        i = j
    folder = os.path.join(HERE, 'proof')
    head = f'Dusk Knight - Work In Progress - {F.NAME} third sheet, {F.WINDOWS[window]}'
    for old in os.listdir(folder):
        if old.startswith(head):
            os.remove(os.path.join(folder, old))
    made = []
    for parts in files:
        out, said = built(parts)
        name = f'{head}, the bow turned 30 to 90 up and down, {said}, on land 1\'s painted floor - {out.width}x{out.height}.jpg'
        size = S.write(out, os.path.join(folder, name))
        made.append({'sheet': name, 'bytes': size})
        print(f'{name}  {size} bytes')
    json.dump({'window': window, 'pxPerL': px_l, 'drawnL': drawn_l, 'planPx': round(want, 1), 'cellPx': [cw, ch],
               'rows': [{'layer': n, 'aimsDeg': list(a), 'hoodOver': h} for n, a, h, _ in ROWS],
               'mouthJump': {w: {x: y for x, y in v.items() if x != 'd'} for w, v in jumps.items()}, 'easeOverDeg': over, 'hoodChangesPixelsOverLevelLayer': hood_px,
               'paintedLineDeg': {n: round(v, 2) for n, v in painted.items()}, 'turnedByDeg': turns, 'lineWideL': wide_l, 'pivotOnCanvas': pivot,
               'still': {'file': still_file, 'sha256': still_sha, 'said': still_words},
               'floor': {p: {'atPx': [x, yy], 'luminance': lum} for p, (lum, x, yy) in found.items()}, 'cutsSearched': cuts,
               'layers': {n: {'sheet': index[n]['sheet'], 'sha256': index[n]['sheetSha256']} for n in ('body', 'bow', 'bowUp', 'bowDown')},
               'tree': S.tree(), 'sheets': made},
              open(os.path.join(folder, f'third-sheet-{window}.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
