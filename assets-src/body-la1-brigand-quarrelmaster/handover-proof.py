#!/usr/bin/env python3
"""The Brigand Quarrelmaster's SECOND SHEET: where the level bow hands over to a painted aim (the lead's word of Dec 5,
2026, 4:17 AM MT: "the second sheet at steps of 15 from 30 to 90 either way, both windows at 100 percent and the wide
at 300, with the hand-over you find named on it").

Run: python3 assets-src/body-la1-brigand-quarrelmaster/handover-proof.py <window> <still> <px a L> <top strip's share> <the still in words>
(the same five words as pivot-proof.py; cut-layers.py first)

Four rows a floor, five aims a row. Up the screen, 30 to 90: the LEVEL layer turned; then the layer PAINTED AIMING UP
turned, the hood laid again over it. Down the screen, 30 to 90: the LEVEL layer turned; then the layer PAINTED AIMING
DOWN turned. Every layer turns about the one pivot (the level layer's shoulder) so that its own painted line lies
along the aim; the lane's mark (this script's, the card M1's width) runs from that layer's mouth along the aim.
Everything else as pivot-proof.py says of itself: the floor is the game's pixels, the figure is laid by this script
and not drawn by the game, each layer's dark edge is derive.py's arithmetic laid before the layer is turned.
PROVED before a sheet is written: all the turned layers are different pictures; every cell differs from its bare
floor. Reads no clock and no random number; no number of the game is typed.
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
ROWS = (('bow', UP, False, 'UP THE SCREEN, the LEVEL layer turned'),
        ('bowUp', UP, True, 'UP THE SCREEN, the layer PAINTED AIMING UP turned, the hood laid over it'),
        ('bow', DOWN, False, 'DOWN THE SCREEN, the LEVEL layer turned'),
        ('bowDown', DOWN, False, 'DOWN THE SCREEN, the layer PAINTED AIMING DOWN turned'))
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

    figs, seen, turns = {}, set(), {}
    for name, aims, hooded, _ in ROWS:
        for a in aims:
            turn = a - painted[name]
            layer = layers[name].rotate(-turn, resample=Image.BICUBIC, center=tuple(pivot))
            raw = layer.tobytes()
            if raw in seen:
                sys.exit(f'STOPPED, no sheet written: {name} turned to {a} is the same picture as another')
            seen.add(raw)
            whole = Image.alpha_composite(body, layer)
            if hooded:
                whole = Image.alpha_composite(whole, hood)
            small = whole.resize((round(whole.width * k), round(whole.height * k)), Image.LANCZOS)
            m = PP.turned(index[name]['mouth'], pivot, turn)
            figs[(name, a)] = (small, ((m[0] - foot[0]) * k, (m[1] - foot[1]) * k))
            turns[f'{name} at {a}'] = round(turn, 1)

    def cell(floor, name, a):
        fig, (mx, my) = figs[(name, a)]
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

    cells = {p: [[cell(floors[p], name, a) for a in aims] for name, aims, _, _ in ROWS] for p in floors}
    rows_said = '; '.join(f'row {i + 1}: {said}, the aim {", ".join(str(a) for a in aims)} degrees' for i, (_, aims, _, said) in enumerate(ROWS))
    groups = [('at 100 percent', [F.row_of(r) for p in ('palest', 'darkest') for r in cells[p]],
               f'ROWS 1 to 4 on the palest clean cut of the floor, rows 5 to 8 the same on the darkest, all at 100 percent of the window: {rows_said}.')]
    if window in BIG:
        # two files' worth: the rows up the screen, then the rows down it (one sheet of the four is over a proof's limit)
        for said, pick in (('at 300 percent, up the screen', cells['palest'][:2]), ('at 300 percent, down the screen', cells['palest'][2:])):
            groups.append((said, [F.row_of([c.resize((c.width * PP.ZOOM, c.height * PP.ZOOM), Image.NEAREST) for c in r]) for r in pick],
                           f'THE TWO ROWS {said.split(", ")[1].upper()} at {PP.ZOOM}00 percent, nearest pixel, on the palest floor: the level layer turned, then the painted aim turned.'))
    lines = ', '.join(f'{n} {painted[n]:.1f}' for n in FILES)
    common = [
        f'THE LAYERS: the body without bow and arms (original/{spec["body"]["sheet"]}); the level bow with both arms (original/{spec["bow"]["sheet"]}); the bow with both arms painted aiming up (original/{spec["bowUp"]["sheet"]}) and painted aiming down (original/{spec["bowDown"]["sheet"]}), each lifted off a whole man of its own sheet and laid where it lies best over him. One take each, gpt_image_2_6_flare. All three turn about the ONE pivot. As painted their lines lie, in degrees off the level (above 0 down the screen): {lines}.',
        f'THE HOOD OVER THE UP LAYER: {spec["hood"]["cut"]} Without it the arms of the up layer hide his head.',
        f'FAULTS OF THE TWO NEW LAYERS: up: {spec["bowUp"]["faults"]} Down: {spec["bowDown"]["faults"]} Both bows are drawn smaller than the level layer\'s (by eye).',
        f'THE LANE\'S MARK is THIS SCRIPT\'S, not the game\'s: a pale strip as wide as the card {PP.CARD}\'s line ({wide_l} L), on the floor under him from the layer\'s mouth (the middle of its bolt tips) along the aim. SIZE: {PP.WINDOWS_SAID[window]}, {px_l:.2f} px a L ({still_words}); his height the plan\'s drawn length, {drawn_l} L = {want:.1f} px.',
        'NOT BUILT: laid on the floor by this script, not drawn by the game: no shadow, no flash, no code of his, in no pack. THE FLOOR IS the game\'s own pixels of land 1\'s painted floor. The dark edge alone is baked on each layer before it is turned (no pale line).',
    ] + ([f'THE HAND-OVER, by the painter\'s eye on this sheet (STATED): {spec["handOver"]}'] if spec.get('handOver') else []) + [
        f'PROVED before this sheet was written: the {len(figs)} turned layers are {len(seen)} different pictures; every cell differs from its bare floor; {cuts} clean cuts of the floor searched.',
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
        return S.legend(sheet, f'{F.NAME}: SECOND SHEET, where the level bow hands over to a painted aim: steps of 15 degrees from 30 to 90 up and down, {said}, in the {F.WINDOWS[window]} on land 1\'s painted floor. A WORKING PICTURE, not approved.',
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
    head = f'Dusk Knight - Work In Progress - {F.NAME} second sheet, {F.WINDOWS[window]}'
    for old in os.listdir(folder):
        if old.startswith(head):
            os.remove(os.path.join(folder, old))
    made = []
    for parts in files:
        out, said = built(parts)
        name = f'{head}, the level bow and the painted aims turned 30 to 90 up and down {said} on land 1\'s painted floor - {out.width}x{out.height}.jpg'
        size = S.write(out, os.path.join(folder, name))
        made.append({'sheet': name, 'bytes': size})
        print(f'{name}  {size} bytes')
    json.dump({'window': window, 'pxPerL': px_l, 'drawnL': drawn_l, 'planPx': round(want, 1), 'cellPx': [cw, ch],
               'rows': [{'layer': n, 'aimsDeg': list(a), 'hoodOver': h} for n, a, h, _ in ROWS],
               'paintedLineDeg': {n: round(v, 2) for n, v in painted.items()}, 'turnedByDeg': turns, 'lineWideL': wide_l, 'pivotOnCanvas': pivot,
               'still': {'file': still_file, 'sha256': still_sha, 'said': still_words},
               'floor': {p: {'atPx': [x, yy], 'luminance': lum} for p, (lum, x, yy) in found.items()}, 'cutsSearched': cuts,
               'layers': {n: {'sheet': index[n]['sheet'], 'sha256': index[n]['sheetSha256']} for n in ('body', 'bow', 'bowUp', 'bowDown')},
               'tree': S.tree(), 'sheets': made},
              open(os.path.join(folder, f'handover-proof-{window}.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
