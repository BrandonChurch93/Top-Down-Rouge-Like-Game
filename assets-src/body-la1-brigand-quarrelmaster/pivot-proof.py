#!/usr/bin/env python3
"""The Brigand Quarrelmaster's PIVOT PROOF: the crossbow with both forearms as ONE LAYER turned at the shoulder over
the body without bow and arms, at the game's size on land 1's painted floor, each with a lane's mark laid along the
bow's line (the lead's order of Dec 5, 2026, 4:02 AM MT; the card, game-plan/boss-cards/LA1-borderland-keep.md l.50).

Run: python3 assets-src/body-la1-brigand-quarrelmaster/pivot-proof.py <window> <still> <px a L> <top strip's share> <the still in words>
(the same five words as first-sheet.py; cut-layers.py first)

What is laid, back to front, in every cell: the floor (the game's own pixels: a clean cut of the still); the lane's
mark (THIS SCRIPT'S, not the game's: a pale strip as wide as the card M1's line, src/data/kit-cards.json, from the
bow's mouth along the aim); the body layer with its dark edge; the bow layer with ITS dark edge, turned about the
pivot so that the middle bolt lies along the aim. The edge is derive.py's own arithmetic (the plan's widths, the
data's edge_ivory_strength) laid on each layer before it is turned. A layer is turned on the keys' canvas (BICUBIC)
and the whole figure is then scaled to the window in one step (LANCZOS): the game turns and scales a packed frame,
which this script does not copy. The mirrored figure is the same pixels flipped about his feet, the lane with them.
PROVED before a sheet is written: the turned bows are different pictures from one another; every cell differs from
its bare floor; a mirrored cell differs from its fellow. Reads no clock and no random number; no number of the game
is typed (the drawn length is the plan's row, the line's width the card's, the sizes part.json's and the still's).
"""
import hashlib, importlib.util, io, json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
import sheet as S   # noqa: E402


def load(name):
    spec = importlib.util.spec_from_file_location(name.replace('-', '_'), os.path.join(HERE, name + '.py'))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


F, D = load('first-sheet'), load('derive')
ANGLES = (-90, -60, -30, 0, 30, 60, 90)   # the aim against the level, in degrees, down the screen above 0: the lead's seven
CELL_W, CELL_H, FOOT = 1.6, 1.9, 0.88     # a cell in the plan's drawn lengths, and where the feet stand down it
PAD, ZOOM = 10, 3
LANE, LANE_LINE = (255, 244, 214, 96), (255, 244, 214, 200)   # the proof's own mark: a pale wash and its two edges
CARD, FIELD, WIDE = 'M1', 'Tell', 'wide_L'


def edged(layer):
    """The layer with derive.py's dark edge over it (the same arithmetic, on this layer's own contour)."""
    im = np.array(layer)
    px_l = D.PX_PER_L
    inside = D.value('edge_dark_inside_L') * px_l
    outside = (D.value('edge_dark_L') - D.value('edge_dark_inside_L')) * px_l
    ivory, share = D.value('edge_ivory_L') * px_l, D.strength()
    level = D.value('edge_contour_alpha_pct') / 100 * 255
    dark, pale = np.array(D.rgb('edge_dark_rgb'), float), np.array(D.rgb('edge_ivory_rgb'), float)
    m = im[..., 3].astype(float) >= level
    s = np.where(m, ndimage.distance_transform_edt(m) - 0.5, -(ndimage.distance_transform_edt(~m) - 0.5))
    cd, ci = D.band(s, -outside, inside), D.band(s, inside, inside + ivory) * share
    out = np.zeros_like(im)
    w = np.maximum(cd + ci, 1e-9)[..., None]
    out[..., :3] = np.round((dark * cd[..., None] + pale * ci[..., None]) / w).astype(np.uint8)
    out[..., 3] = np.round(np.clip(cd + ci, 0, 1) * 255).astype(np.uint8)
    return Image.alpha_composite(layer, Image.fromarray(out, 'RGBA'))


def turned(p, pivot, deg):
    """A point of the canvas after the layer is turned by deg (down the screen above 0) about the pivot."""
    c, s = math.cos(math.radians(deg)), math.sin(math.radians(deg))
    dx, dy = p[0] - pivot[0], p[1] - pivot[1]
    return (pivot[0] + dx * c - dy * s, pivot[1] + dx * s + dy * c)


def main():
    window, still_file, px_l, top_share, still_words = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), sys.argv[5]
    part = json.load(open(os.path.join(HERE, 'part.json')))
    spec = json.load(open(os.path.join(HERE, 'layers.json')))
    index = json.load(open(os.path.join(HERE, 'layers', 'index.json')))
    wide_l = json.load(open(os.path.join(ROOT, 'src/data/kit-cards.json')))['cards'][CARD]['fields'][FIELD]['named'][WIDE]
    drawn_l = F.plan_length()
    if part['size']['L'] != drawn_l:
        sys.exit('STOPPED: part.json holds another drawn length than the plan')
    k = px_l / (part['size']['px'] / part['size']['L'])
    foot = (index['canvas']['footX'], index['canvas']['footY'])
    pivot, mouth, line_from = index['bow']['pivot'], index['bow']['mouth'], index['bow']['lineFrom']
    painted = math.degrees(math.atan2(mouth[1] - line_from[1], mouth[0] - line_from[0]))
    body = edged(Image.open(os.path.join(HERE, 'layers', 'body.png')).convert('RGBA'))
    bow = edged(Image.open(os.path.join(HERE, 'layers', 'bow.png')).convert('RGBA'))
    still = Image.open(still_file).convert('RGB')
    still_sha = hashlib.sha256(open(still_file, 'rb').read()).hexdigest()
    want = drawn_l * px_l
    cw, ch = round(want * CELL_W), round(want * CELL_H)
    found, cuts = F.places(still, ch, round(still.height * top_share))
    if found['palest'][1:] == found['darkest'][1:] or not found['palest'][0] > found['darkest'][0]:
        sys.exit('STOPPED, no sheet written: the palest place and the darkest are one')
    off = (ch - cw) // 2
    floors = {n: still.crop((x + off, y, x + off + cw, y + ch)) for n, (_, x, y) in found.items()}
    fx, fy = cw // 2, round(ch * FOOT)

    figs, seen, reach = {}, set(), {}
    for a in ANGLES:
        turn = a - painted
        layer = bow.rotate(-turn, resample=Image.BICUBIC, center=tuple(pivot))
        raw = layer.tobytes()
        if raw in seen:
            sys.exit(f'STOPPED, no sheet written: the bow turned to {a} is the same picture as another')
        seen.add(raw)
        whole = Image.alpha_composite(body, layer)
        small = whole.resize((round(whole.width * k), round(whole.height * k)), Image.LANCZOS)
        m = turned(mouth, pivot, turn)
        figs[a] = (small, ((m[0] - foot[0]) * k, (m[1] - foot[1]) * k))
        reach[a] = [round((m[0] - foot[0]) / part['size']['px'] * drawn_l, 2), round((m[1] - foot[1]) / part['size']['px'] * drawn_l, 2)]

    def cell(floor, a, mirrored):
        fig, (mx, my) = figs[a]
        c = floor.convert('RGBA')
        mark = Image.new('RGBA', c.size, (0, 0, 0, 0))
        d = ImageDraw.Draw(mark)
        ux, uy = math.cos(math.radians(a)), math.sin(math.radians(a))
        half, far = wide_l * px_l / 2, 4 * max(cw, ch)
        x0, y0 = fx + mx, fy + my
        quad = [(x0 - uy * half, y0 + ux * half), (x0 + uy * half, y0 - ux * half),
                (x0 + uy * half + ux * far, y0 - ux * half + uy * far), (x0 - uy * half + ux * far, y0 + ux * half + uy * far)]
        d.polygon(quad, fill=LANE)
        d.line([quad[0], quad[3]], fill=LANE_LINE, width=1)
        d.line([quad[1], quad[2]], fill=LANE_LINE, width=1)
        over = Image.new('RGBA', c.size, (0, 0, 0, 0))
        over.alpha_composite(mark)
        figure = Image.new('RGBA', c.size, (0, 0, 0, 0))
        figure.paste(fig, (fx - round(foot[0] * k), fy - round(foot[1] * k)), fig)
        over.alpha_composite(figure)
        if mirrored:
            # about his feet: the cell's middle column is his feet's
            over = over.transpose(Image.FLIP_LEFT_RIGHT)
            if cw % 2 == 0:
                over = over.transform(over.size, Image.AFFINE, (1, 0, -1, 0, 1, 0))
        c.alpha_composite(over)
        c = c.convert('RGB')
        if not (np.asarray(c, dtype=np.int16) != np.asarray(floor, dtype=np.int16)).any():
            sys.exit(f'STOPPED, no sheet written: the cell of {a} is its bare floor')
        return c

    def row(place, mirrored):
        cells = [cell(floors[place], a, mirrored) for a in ANGLES]
        return cells

    right, left = {p: row(p, False) for p in floors}, {p: row(p, True) for p in floors}
    for p in floors:
        for a, b in zip(right[p], left[p]):
            if a.tobytes() == b.tobytes():
                sys.exit('STOPPED, no sheet written: a mirrored cell is its fellow')
    half = (len(ANGLES) + 1) // 2

    def big(cells):
        return [F.row_of([c.resize((c.width * ZOOM, c.height * ZOOM), Image.NEAREST) for c in part_cells]) for part_cells in (cells[:half], cells[half:])]

    angles = ', '.join(str(a) for a in ANGLES)
    groups = [
        ('at 100 percent', [F.row_of(right['palest']), F.row_of(left['palest']), F.row_of(right['darkest']), F.row_of(left['darkest'])],
         f'ROWS, top to bottom: facing right on the palest clean cut of the floor; mirrored on it; facing right on the darkest; mirrored on it. LEFT TO RIGHT in every row the aim: {angles} degrees against the level (below 0 up the screen, above 0 down it). All at 100 percent of the window.'),
        ('at 300 percent, facing right', big(right['palest']),
         f'TWO ROWS at {ZOOM}00 percent, nearest pixel, facing right on the palest floor: the aim {", ".join(str(a) for a in ANGLES[:half])}; then {", ".join(str(a) for a in ANGLES[half:])} degrees.'),
        ('at 300 percent, mirrored', big(left['palest']),
         f'TWO ROWS at {ZOOM}00 percent, nearest pixel, MIRRORED on the palest floor: the aim {", ".join(str(a) for a in ANGLES[:half])}; then {", ".join(str(a) for a in ANGLES[half:])} degrees (the same pixels as facing right, flipped about his feet).'),
    ]
    common = [
        f'WHAT IS TURNED: ONE layer, the crossbow WITH BOTH ARMS and a cap of the cloak at the shoulder (original/{spec["bow"]["sheet"]}, one take), about the middle of that cap, over the body WITHOUT bow and arms (original/{spec["body"]["sheet"]}, one take; both gpt_image_2_6_flare). Turned so that the MIDDLE BOLT lies along the aim (as painted it lies {painted:.1f} degrees off the level). The crank is NOT yet a layer of its own: it turns with the bow here.',
        f'THE LANE\'S MARK is THIS SCRIPT\'S, not the game\'s: a pale strip as wide as the card {CARD}\'s line ({wide_l} L, read from src/data/kit-cards.json), laid on the floor under him from the middle bolt\'s tip along the aim. In the game the line starts today at the edge of his body on the floor (src/sim/boss/marksman.ts, mouth), not at the bow.',
        f'SIZE: {WINDOWS_SAID[window]}, {px_l:.2f} px a L ({still_words}); his height the plan\'s drawn length of the class {F.CLASS}, {drawn_l} L = {want:.1f} px. The bow\'s mouth from his feet, in L (right, down), at each aim: ' + '; '.join(f'{a}: {reach[a][0]:+.2f}, {reach[a][1]:+.2f}' for a in ANGLES) + '.',
        'NOT BUILT: laid on the floor by this script, not drawn by the game: no shadow, no flash, no code of his, in no pack; the game turns and scales a packed frame, this script turns the layer on the keys\' canvas and scales the whole figure once. THE FLOOR IS the game\'s own pixels of land 1\'s painted floor. The dark edge alone is baked on each layer before it is turned (no pale line).',
    ] + ([f'WHERE IT BREAKS, by the painter\'s eye on this sheet (STATED): {spec["breaks"]}'] if spec.get('breaks') else []) + [
        f'PROVED before this sheet was written: the {len(ANGLES)} turned bows are {len(seen)} different pictures; every cell differs from its bare floor; every mirrored cell differs from its fellow; {cuts} clean cuts of the floor searched.',
        F.STATUS,
    ]

    def built(parts):
        rows = [r for _, rs, _ in parts for r in rs]
        width = max(r.width for r in rows)
        sheet = Image.new('RGB', (width, sum(r.height for r in rows)), S.BAND)
        y = 0
        for r in rows:
            sheet.paste(r, (0, y))
            y += r.height
        said = ' and '.join(n for n, _, _ in parts)
        return S.legend(sheet, f'{F.NAME}: PIVOT PROOF, the crossbow with both arms as one layer turned at the shoulder over the body without them, {said}, in the {F.WINDOWS[window]} on land 1\'s painted floor, a lane\'s mark along each line. A WORKING PICTURE, not approved.',
                        [w for _, _, w in parts] + common), said

    def weight(im):
        b = io.BytesIO()
        im.convert('RGB').save(b, 'JPEG', quality=92)
        return b.tell()

    # as few files as the limit of a proof's bytes lets: neighbours are joined while the joined sheet stays under it
    files, i = [], 0
    while i < len(groups):
        j = i + 1
        while j < len(groups) and weight(built(groups[i:j + 1])[0]) <= S.LIMIT * 0.97:
            j += 1
        files.append(groups[i:j])
        i = j
    folder = os.path.join(HERE, 'proof')
    os.makedirs(folder, exist_ok=True)
    head = f'Dusk Knight - Work In Progress - {F.NAME} pivot proof, {F.WINDOWS[window]}'
    for old in os.listdir(folder):
        if old.startswith(head):
            os.remove(os.path.join(folder, old))
    made = []
    for parts in files:
        out, said = built(parts)
        name = f'{head}, the bow turned at the shoulder {said} on land 1\'s painted floor - {out.width}x{out.height}.jpg'
        size = S.write(out, os.path.join(folder, name))
        made.append({'sheet': name, 'bytes': size})
        print(f'{name}  {size} bytes')
    json.dump({'window': window, 'pxPerL': px_l, 'drawnL': drawn_l, 'planPx': round(want, 1), 'cellPx': [cw, ch], 'anglesDeg': list(ANGLES),
               'paintedLineDeg': round(painted, 2), 'lineWideL': wide_l, 'pivotOnCanvas': pivot, 'mouthOnCanvas': mouth,
               'mouthFromFeetL': reach, 'still': {'file': still_file, 'sha256': still_sha, 'said': still_words},
               'floor': {p: {'atPx': [x, yy], 'luminance': lum} for p, (lum, x, yy) in found.items()}, 'cutsSearched': cuts,
               'layers': {n: {'sheet': index[n]['sheet'], 'sha256': index[n]['sheetSha256']} for n in ('body', 'bow')},
               'tree': S.tree(), 'sheets': made},
              open(os.path.join(folder, f'pivot-proof-{window}.json'), 'w'), indent=1)


WINDOWS_SAID = {'wide': 'the wide window', 'phoneUpright': 'the upright phone'}

if __name__ == '__main__':
    main()
