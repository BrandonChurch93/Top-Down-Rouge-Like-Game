#!/usr/bin/env python3
"""The look of the Houndmaster (`enemy_la1_houndmaster`, EN3-2) between his attacks, one take, at the game's size on
land 1's painted floor beside his approved figure, before any sheet of keys is taken (the lead's order of Dec 4,
2026, 9:28 AM MT: "the Houndmaster's look (one take, beside its approved figure, to me before any sheet)").

Run: python3 assets-src/body-la1-houndmaster/look-proof.py <FACTS of a still of the game> <the take under original/>

The FACTS file is what `node src/world/bodies/big/dev/still.mjs --fight 0 ...` writes under out/ beside its stills:
the still read is the wide window's with the painted bodies, as the game drew it (its px a L and its sha256 are
the file's own). One sheet (JPEG, quality 92, the legend on the picture), the way of
assets-src/body-la1-battering-rammer/look-proof.py and of /root/bodies_builder's look-proof.py before it:
  two rows at the still's own px a L, every figure at 100 percent on a cut of the still's floor, the first row on
  the palest clean cut and the second on the darkest: the approved figure at the plan's drawn length, then every
  figure of the take, left to right as the tool drew them, all scaled by ONE factor (the one that brings the
  take's first figure, asked as an unchanged copy of the approved one, to the approved figure's height);
  two rows the same at the pack's px a L, the floor's cuts enlarged by this script by the two sizes' ratio;
  the first two rows again at 300 percent, nearest pixel.
A cut is clean where it holds no pixel of a pickup's blue and no dark line of a prop, a ring or the screen's
panels, and lies under the screen's top strip; the places are searched, none is typed.

No size of the game is typed: the drawn length is read from the plan's table in src/data (BALANCE-feel, `Drawn
length (L)`, the row Elite, as the Ironclad Captain's part has it). The approved figure stands, so the plan's
length is taken along its HEIGHT, the raised fist to the boots, as the Captain's is taken from the falchion's
raised tip to his boots (the paint is wider than tall only by the collars swung out on their chains). PROVED
before the sheet is written: the approved figure's painted height is the plan's within a pixel at both sizes; the
take holds the count of figures asked; no two figures are one picture; the palest place and the darkest are two.
"""
import hashlib, json, os, sys
from PIL import Image
import numpy as np
from scipy import ndimage as nd

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
import sheet as S  # noqa: E402

NAME, REF, CLASS = 'Houndmaster', 'EN3-2', 'Elite'
ASKED = 3          # the figures the prompt asked for (the approved pose, the ready stance, the running stride)
PAD = 10           # px between cells: a picture's own layout
ZOOM = 3
SPECK = 0.02       # a piece smaller than this share of the largest is dust of the tool, not a figure
FOOT = 0.86        # where the feet stand down a floor cell, as a share of its height
ROOM = 1.5         # a cell is this many drawn lengths wide and tall
STEP = 0.25        # the cuts searched lie this share of a cell apart
BLUE = 30          # a pixel whose blue stands this far over its red and over its green is a pickup's, not the floor's
DARK = 48          # a pixel with no channel over this is a line of a prop, a ring or a panel, not the floor's


def luminance(a):
    c = a.astype(np.float64) / 255
    lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return float((lin @ np.array([0.2126, 0.7152, 0.0722])).mean())


def places(still, side, top):
    """The palest and the darkest clean cut of `side` px of the still, under its top strip."""
    a = np.asarray(still).astype(np.int16)
    h, w = a.shape[:2]
    foul = ((a[..., 2] - a[..., 0] > BLUE) & (a[..., 2] - a[..., 1] > 0)) | (a.max(axis=2) < DARK)
    step = max(1, round(side * STEP))
    rows = []
    for y in range(top, h - side + 1, step):
        for x in range(0, w - side + 1, step):
            if foul[y:y + side, x:x + side].any():
                continue
            rows.append((luminance(a[y:y + side, x:x + side].astype(np.uint8)), x, y))
    if len(rows) < 2:
        sys.exit('STOPPED, no sheet written: the still holds fewer than two clean cuts of the floor')
    rows.sort()
    return {'palest': rows[-1], 'darkest': rows[0]}, len(rows)


def plan_length():
    t = json.load(open(os.path.join(ROOT, 'src/data/plan-tables/BALANCE-feel.json')))
    for table in t['tables']:
        head = table['header']
        if 'Drawn length (L)' in head:
            for row in table['rows']:
                if row[0] == CLASS:
                    return float(row[head.index('Drawn length (L)')])
    sys.exit(f'The plan gives no drawn length for {CLASS}')


def figures(path):
    im = Image.open(path).convert('RGBA')
    a = np.asarray(im)
    lab, n = nd.label(a[..., 3] > 8)
    boxes = nd.find_objects(lab)
    sizes = [int((lab[s] == i + 1).sum()) for i, s in enumerate(boxes)]
    keep = [i for i, c in enumerate(sizes) if c >= SPECK * max(sizes)]
    out = []
    for i in sorted(keep, key=lambda i: boxes[i][1].start):
        ys, xs = boxes[i]
        cut = a[ys, xs].copy()
        cut[lab[ys, xs] != i + 1] = 0
        out.append(Image.fromarray(cut, 'RGBA'))
    return out


def cell(floor, fig, side):
    c = floor.resize((side, side), Image.LANCZOS) if floor.size != (side, side) else floor.copy()
    c.paste(fig, ((side - fig.width) // 2, round(side * FOOT) - fig.height), fig)
    return c


def row_of(cells):
    row = Image.new('RGB', (sum(c.width for c in cells) + PAD * (len(cells) + 1), max(c.height for c in cells) + 2 * PAD), S.BAND)
    x = PAD
    for c in cells:
        row.paste(c, (x, PAD))
        x += c.width + PAD
    return row


def main():
    facts_path, take = sys.argv[1], sys.argv[2]
    nth = int(os.path.basename(take)[1:].split('_')[0])   # original/t<n>_look.png: which take of the look
    said_take = 'ONE take' if nth == 1 else f'take {nth}'
    facts = json.load(open(facts_path))
    st = next(s for s in facts['stills'] if s.get('window') == 'wide' and s.get('painter') == 'item')
    still_file = os.path.join(os.path.dirname(os.path.abspath(facts_path)), os.path.basename(st['file']))
    raw = open(still_file, 'rb').read()
    if hashlib.sha256(raw).hexdigest() != st['sha256']:
        sys.exit('STOPPED, no sheet written: the still is not the file its FACTS name (sha256 differs)')
    still = Image.open(still_file).convert('RGB')
    top = round(still.height * facts['topStrip']['wide']) if facts.get('topStrip') else 0
    approved = S.trimmed(Image.open(os.path.join(HERE, 'passed-in', f'{REF}-crop-alpha.png')))
    upright = True  # he stands: the plan's length is his height (the docstring says why)
    figs = figures(os.path.join(HERE, take))
    print(f'MEASURED {take}: {len(figs)} figures, asked {ASKED}; at the tool\'s size: ' + ', '.join(f'{f.width}x{f.height}' for f in figs))
    if len(figs) != ASKED:
        sys.exit(f'STOPPED, no sheet written: {take} holds {len(figs)} figures, {ASKED} were asked')
    kinds = {f.tobytes() for f in figs}
    if len(kinds) != len(figs):
        sys.exit('STOPPED, no sheet written: two figures of the take are one and the same picture')
    drawn_l = plan_length()
    game, pack = st['pxPerL'], facts['packPxPerL']
    side0 = round(drawn_l * game * ROOM)
    found, cuts = places(still, side0, top)
    if found['palest'][1:] == found['darkest'][1:] or not found['palest'][0] > found['darkest'][0]:
        sys.exit('STOPPED, no sheet written: the palest place and the darkest are one')
    floors = {k: still.crop((x, y, x + side0, y + side0)) for k, (_, x, y) in found.items()}
    print(f'MEASURED the floor: {cuts} clean cuts of {side0} px under the top strip ({top} px); the palest at ({found["palest"][1]}, {found["palest"][2]}), mean linear luminance {found["palest"][0]:.4f}; the darkest at ({found["darkest"][1]}, {found["darkest"][2]}), {found["darkest"][0]:.4f}')
    ground = tuple(int(v) for v in np.asarray(floors['palest']).reshape(-1, 3).mean(axis=0))
    rows, first, sizes, said = [], [], {}, []
    for what, px_l in (('the game\'s still', game), ('the pack', pack)):
        want = drawn_l * px_l
        side = round(want * ROOM)
        ref, got = S.at_length(approved, want, upright, ground, f'{NAME}, {what}')
        k = want / (figs[0].height if upright else figs[0].width)
        scaled = [g.resize((max(1, round(g.width * k)), max(1, round(g.height * k))), Image.LANCZOS) for g in figs]
        for place in ('palest', 'darkest'):
            cells = [cell(floors[place], ref, side)] + [cell(floors[place], g, side) for g in scaled]
            rows.append(row_of(cells))
            if px_l == game:
                first.append(cells)
        sizes[what] = {'pxPerL': px_l, 'planPx': round(want, 1), 'approvedPx': got, 'cellPx': side, 'takePx': [[g.width, g.height] for g in scaled]}
        said.append(f'{what} ({px_l:.2f} px a L): the plan\'s {want:.1f} px, the approved figure painted {got} px, the take\'s figures ' + ', '.join(f'{g.width}x{g.height}' for g in scaled))
    big = [row_of([c.resize((c.width * ZOOM, c.height * ZOOM), Image.NEAREST) for c in cells]) for cells in first]
    width = max(r.width for r in rows + big)
    sheet = Image.new('RGB', (width, sum(r.height for r in rows + big)), S.BAND)
    y = 0
    for r in rows + big:
        sheet.paste(r, (0, y))
        y += r.height
    side_word = 'height' if upright else 'width'
    out = S.legend(sheet, f'{NAME}: THE LOOK between his attacks, take `{take}`, {said_take}, at the game\'s size on land 1\'s painted floor beside the approved {REF}. A WORKING PICTURE, not approved.', [
        f'ROWS 1 and 2: at 100 percent of the wide window as the game drew it in the committed replay {st["replay"]} at tick {st["tick"]} ({game:.2f} px a L, the window pulled back for the giant\'s fight), on the palest and on the darkest clean cut of that still\'s floor.',
        f'ROWS 3 and 4: the same at the pack\'s {pack:.2f} px a L, the size the keys are packed at; the floor\'s two cuts enlarged by this script by the ratio of the two sizes, so the floor there is NOT the game\'s pixels.',
        f'ROWS 5 and 6: rows 1 and 2 again at {ZOOM}00 percent, nearest pixel.',
        f'COLUMNS, left to right: the approved {REF} (a cut of the approved sheet EN3, NOT a take); then the {ASKED} figures of the take as the tool drew them: the first was asked as an unchanged copy of {REF}; the second is his ready stance and the third his running stride, both with the whistle hung on its cord and the chains gathered at the waist (the cards of game-plan/ENEMIES-elites.md, 2. Houndmaster).',
        f'SIZE: the plan\'s drawn length of a named elite of `Size: 1.8x` is {drawn_l} L, the row {CLASS} (game-plan/BALANCE-feel.md, the table Drawn length; read from src/data, not typed), taken along the approved figure\'s {side_word}, the raised fist to the boots (its paint is {approved.width}x{approved.height}; the width is the collars swung out); the take is scaled by ONE factor, the one that brings its first figure to that {side_word}.',
        'NOT BUILT: a generated working picture laid on the floor by this script: no shadow, no outline pair, no gold rim of an elite, not cut into keys, in no pack, not in the game. THE FLOOR of rows 1, 2, 5 and 6 IS the game\'s own pixels of land 1\'s painted floor.',
        f'MEASURED before this sheet was written: the approved figure\'s painted {side_word} is the plan\'s length within 1 px at both sizes; the take holds {ASKED} figures of {ASKED} asked, {len(kinds)} different pictures; {cuts} clean cuts searched, the palest and the darkest are two places.',
        'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.',
    ])
    stem = f'Dusk Knight - Work In Progress - {NAME} look between his attacks, {"one take" if nth == 1 else f"take {nth}"}, at the game size on land 1\'s painted floor beside {REF}, 100 percent and 300'
    folder = os.path.join(HERE, 'proof')
    os.makedirs(folder, exist_ok=True)
    for old in os.listdir(folder):
        if old.startswith(stem):
            os.remove(os.path.join(folder, old))
    name = f'{stem} - {out.width}x{out.height}.jpg'
    size = S.write(out, os.path.join(folder, name))
    json.dump({'take': take, 'takeSha256': hashlib.sha256(open(os.path.join(HERE, take), 'rb').read()).hexdigest(), 'tree': S.tree(), 'drawnL': drawn_l,
               'still': {'file': st['file'], 'sha256': st['sha256'], 'replay': st['replay'], 'tick': st['tick']},
               'floor': {k: {'atPx': [x, y], 'luminance': lum} for k, (lum, x, y) in found.items()}, 'cutsSearched': cuts,
               'sizes': sizes, 'sheet': name, 'bytes': size},
              open(os.path.join(folder, 'look-measures.json' if nth == 1 else f'look-measures-take-{nth}.json'), 'w'), indent=1)
    print(f'{name}  {size} bytes')


if __name__ == '__main__':
    main()
