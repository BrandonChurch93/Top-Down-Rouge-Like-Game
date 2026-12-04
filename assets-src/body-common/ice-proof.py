#!/usr/bin/env python3
"""THE RECORD OF THE SHEETS OF 628d90f0 (Dec 4, 2026, 6:00 AM MT: the block as built beside two offers). Since
the lead's pick of 7:39 AM MT the game's ice is offer B and the dev page's stills are named anew (ice-still.mjs:
built, over, offered, cut, block, bare), so this script lays its sheets from the stills of that tree alone; the
strip of the ice as built is ice-built-proof.py's. Its `floors` command still cuts the two floors of the lands.

THE ICE SHEET (the lead's mail of Dec 4, 2026, 6:00 AM MT): the ice block of a Freeze as built
(src/world/bodies/ice.ts) beside two offers that are built NOWHERE in the game (src/world/bodies/dev/
ice-offers.ts, laid by the dev page alone), on a regular, an elite and the three giants of land 1, on the
palest and the darkest floor, at the wide window's and the upright phone's px a L, at 100 and at 300 percent.
By code alone: no generated picture is made for it. Brandon picks.

  python3 assets-src/body-common/ice-proof.py floors <floors.json of rim-proof.py> <out folder>
      cuts the same two floors again (the same approved land pictures at the same places, read from origin/main
      one at a time), wide enough for the tallest body with its ice                          (floors.json)
  node src/world/bodies/dev/ice-still.mjs --seed <seed> --floors <out folder>
      each body frozen, standing still, through the game's own painter: bare, with the block as built, and
      with each offer                                                                        (ICE.json)
  python3 assets-src/body-common/ice-proof.py sheet [<folder of ICE.json>]
      proves, measures and lays the sheets into proof/, with ice-measures.json

THE PROOF, on the stills themselves; the script STOPS and writes no sheet when one fails:
- the three stills of one body on one floor in one window (built, offer A, offer B) are three pictures: each
  pair differs pixel for pixel (differ.py);
- each of them differs from the same body BARE (frozen, no ice laid), and where it differs is the ICE AS DRAWN:
  its box on the still is measured there and said on the sheet, never read from what the page was told;
- the built block's drawn box holds the box the page says the block was laid in, turned by the block's lean
  (its sides and its foot within NEAR px, its crown above);
- the shapes the page counted on each still are the count the offers' own file gives.
A cell of a sheet is a cut of the still, the same cut for every still of that body in that window: at 100
percent what the body, its shadow or its ice changes of the floor, in any of them, and ROOM px round it; at 300
percent the ice of the three rows and CLOSE px round it.

THE SHEETS. The whole order as one JPEG of quality 92 is over the 3 MB a proof may be (MEASURED Dec 4, 2026:
8,365,069 bytes at 3623x12280). So sheet 1 holds every body, window and floor at 100 percent and the first
window on the first floor at 300 percent, and a sheet more holds each other window and floor at 300 percent,
all made here from the same stills under the same proof.

No number of the game is typed here: the cap rows are read by the page from src/data by their names.
"""
import hashlib, io, json, math, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import sheet as S
import differ as D

PROOF = os.path.join(HERE, 'proof')
CUT_L = 7.0    # the side of a floor's cut in L: wider than the tallest body of the sheet with its ice (the page refuses a floor that does not cover a still)
ROOM = 6       # px of floor round what a body, its shadow and its ice change, in a cell at 100 percent
CLOSE = 3      # px of floor round the ice of the three rows, in a cell at 300 percent
NEAR = 1.5     # px: how far the built block's drawn sides may part from the box the page says, turned by its lean, its dark line round it (a pixel's edge either way)
PAD = 10       # px between the cells
GAP = 36       # px between the blocks
BIG = 3        # the enlargement (the lead's 300 percent): each pixel of the still as BIG x BIG
FLOORS = ['palest', 'darkest']
MODES = ['built', 'cut', 'crystals']
MODE_WORDS = {'built': 'AS BUILT', 'cut': 'OFFER A, the cut block', 'crystals': 'OFFER B, the crystals'}
NAMES = {
    'body-la1-boar-raider': 'Boar Raider (regular)', 'body-la1-boar-raider-elite': 'Boar Raider (elite)',
    'body-la1-giant-boar-raider': 'Giant Boar Raider (giant)', 'body-la1-siege-breaker-ogre': 'Siege-Breaker Ogre (boss)',
    'body-la1-ironclad-captain': 'Ironclad Captain (named elite)',
}
SHORT = {'body-la1-boar-raider': 'Boar Raider', 'body-la1-boar-raider-elite': 'Boar Raider, elite', 'body-la1-giant-boar-raider': 'Giant Boar Raider',
         'body-la1-siege-breaker-ogre': 'Siege-Breaker Ogre', 'body-la1-ironclad-captain': 'Ironclad Captain'}
PREFIX = 'Dusk Knight - Ice of a Freeze as built beside two offers'


def floors(src, out):
    said = json.load(open(src))
    os.makedirs(out, exist_ok=True)
    made = {}
    for w, both in said.items():
        if w == 'procedure':
            continue
        made[w] = {}
        for floor, f in both.items():
            r = subprocess.run(['git', 'show', f"origin/main:{f['picture']}"], cwd=ROOT, capture_output=True)
            if r.returncode != 0:
                sys.exit(f"STOPPED: git show origin/main:{f['picture']}: {r.stderr.decode()[:200]}")
            im = Image.open(io.BytesIO(r.stdout)).convert('RGB')
            k = f['pictureWidthL'] * f['pxPerL'] / im.width
            big = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
            side = round(CUT_L * f['pxPerL'])
            x, y = f['place']
            x0, y0 = round(big.width * x - side / 2), round(big.height * y - side / 2)
            if x0 < 0 or y0 < 0 or x0 + side > big.width or y0 + side > big.height:
                sys.exit(f"STOPPED: the cut of {f['land']} at ({x}, {y}), {CUT_L} L a side, leaves the picture in the window {w}")
            rel = os.path.relpath(os.path.join(out, f'floor-{floor}-{w}.png'), ROOT)
            big.crop((x0, y0, x0 + side, y0 + side)).save(os.path.join(ROOT, rel))
            made[w][floor] = {**f, 'file': rel, 'sidePx': side, 'cutL': CUT_L}
    json.dump({**made, 'procedure': {'from': os.path.relpath(src, ROOT), 'cutL': CUT_L}}, open(os.path.join(out, 'floors.json'), 'w'), indent=1)
    print(os.path.join(out, 'floors.json'))


def box_of(mask):
    ys, xs = np.nonzero(mask)
    return None if len(xs) == 0 else (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)


def differs(a, b):
    return np.abs(np.asarray(a, dtype=np.int16) - np.asarray(b, dtype=np.int16)).max(axis=2) > 0


def union(a, b):
    return b if a is None else a if b is None else (min(a[0], b[0]), min(a[1], b[1]), max(a[2], b[2]), max(a[3], b[3]))


def label(text, size, colour=S.WORDS, width=None):
    font = ImageFont.load_default(size=size)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    lines = S.wrap(probe, text, font, width) if width else [text]
    w = max(round(probe.textlength(l, font=font)) for l in lines) + 2
    im = Image.new('RGB', (w, round(size * 1.3) * len(lines)), S.BAND)
    d = ImageDraw.Draw(im)
    for i, l in enumerate(lines):
        d.text((0, i * round(size * 1.3)), l, font=font, fill=colour)
    return im


def sheet(folder):
    said = json.load(open(os.path.join(folder, 'ICE.json')))
    cost, windows, bodies = said['cost'], said['windows'], [b['name'] for b in said['bodies']]
    stills = {(s['body'], s['mode'], s['window'], s['floor']): s for s in said['stills']}
    pics = {}
    for k, s in stills.items():
        raw = open(os.path.join(ROOT, s['file']), 'rb').read()
        if hashlib.sha256(raw).hexdigest() != s['sha256']:
            sys.exit(f"STOPPED: {s['file']} is not the still ICE.json names")
        pics[k] = Image.open(io.BytesIO(raw)).convert('RGB')
        if s['mode'] != 'bare' and s['shapes'] != cost['shapes'][s['mode']]:
            sys.exit(f"STOPPED: {s['file']}: the page counted {s['shapes']} shapes, the ice's own file says {cost['shapes'][s['mode']]}")
    measures, cuts, tight, pairs = [], {}, {}, 0
    for w in windows:
        for b in bodies:
            cut, iced = None, None
            for floor in FLOORS:
                bare = pics[(b, 'bare', w, floor)]
                under = Image.open(os.path.join(ROOT, stills[(b, 'bare', w, floor)]['floorFile'])).convert('RGB')
                # the floor under the still, as the page lays it: about the still's middle, on whole px
                ox, oy = D_round((bare.width - under.width) / 2), D_round((bare.height - under.height) / 2)
                ground = under.crop((-ox, -oy, -ox + bare.width, -oy + bare.height))
                cut = union(cut, box_of(differs(bare, ground)))
                for i, m in enumerate(MODES):
                    im = pics[(b, m, w, floor)]
                    what = f'{NAMES[b]}, {S.WINDOWS[w]}, {floor} floor'
                    D.must_differ(im, bare, f'{what}: {MODE_WORDS[m]} and the body bare')
                    for n in MODES[i + 1:]:
                        D.must_differ(im, pics[(b, n, w, floor)], f'{what}: {MODE_WORDS[m]} and {MODE_WORDS[n]}')
                        pairs += 1
                    drawn = box_of(differs(im, bare))
                    cut, iced = union(cut, drawn), union(iced, drawn)
                    s = stills[(b, m, w, floor)]
                    told = s['box']
                    row = {'body': b, 'window': w, 'floor': floor, 'mode': m, 'shapes': s['shapes'], 'pxPerL': s['pxPerL'], 'cameraZoom': s['cameraZoom'],
                           'iceDrawnPx': {'left': drawn[0], 'top': drawn[1], 'width': drawn[2] - drawn[0], 'height': drawn[3] - drawn[1]},
                           'blockToldPx': told, 'changedPx': int(differs(im, bare).sum())}
                    if m == 'built':
                        # the built block as drawn holds the box the page says, turned by the block's lean and its dark line laid round it:
                        # its left, its right and its foot within NEAR px; its crown stands above its top
                        mx, my = told['x'] + told['w'] / 2, told['y'] + told['h'] / 2
                        co, si = abs(math.cos(s['lean'])), abs(math.sin(s['lean']))
                        hw, hh = (told['w'] * co + told['h'] * si) / 2 + s['darkPx'], (told['h'] * co + told['w'] * si) / 2 + s['darkPx']
                        off = [drawn[0] - (mx - hw), drawn[2] - (mx + hw), drawn[3] - (my + hh), (my - hh) - drawn[1]]
                        if max(abs(off[0]), abs(off[1]), abs(off[2])) > NEAR or off[3] < 0:
                            sys.exit(f"STOPPED, no sheet written: {what}: the built block is drawn at {drawn}, the page says its box is {told}, leaning {s['lean']:.4f} (parts by {off})")
                        row['builtPartsPx'] = {'left': off[0], 'right': off[1], 'foot': off[2], 'crownAbove': off[3]}
                        row['blockDrawnPx'] = {'width': drawn[2] - drawn[0], 'height': round(drawn[3] - (my - hh), 1), 'crownAbovePx': round(off[3], 1)}
                    measures.append(row)
            im0 = pics[(b, 'bare', w, FLOORS[0])]
            cuts[(b, w)] = (max(0, cut[0] - ROOM), max(0, cut[1] - ROOM), min(im0.width, cut[2] + ROOM), min(im0.height, cut[3] + ROOM))
            tight[(b, w)] = (max(0, iced[0] - CLOSE), max(0, iced[1] - CLOSE), min(im0.width, iced[2] + CLOSE), min(im0.height, iced[3] + CLOSE))
    print(f'MEASURED: {pairs} pairs of stills set side by side differ pixel for pixel, and each of the {len(measures)} stills with ice differs from its body bare')

    # THE SHEETS. A block is a window and a floor at one size: a row an ice, a column a body, every body on the row's foot.
    floors_said = json.load(open(os.path.join(ROOT, said['floors'])))
    small = 15

    def block(w, floor, k):
        any_s = stills[(bodies[0], 'built', w, floor)]
        head = label(f"{S.WINDOWS[w].upper()} WINDOW {any_s['windowWidthPx']}x{any_s['windowHeightPx']}, zoom {any_s['cameraZoom']:.2f}, {any_s['pxPerL']:.2f} px a L; "
                     f"the {floor} floor ({floors_said[w][floor]['land']}); {k * 100} PERCENT", round(small * 1.2), S.TITLE)
        box = cuts if k == 1 else tight
        cells = {(m, b): pics[(b, m, w, floor)].crop(box[(b, w)]) for m in MODES for b in bodies}
        if k != 1:
            cells = {key: c.resize((c.width * k, c.height * k), Image.NEAREST) for key, c in cells.items()}
        names = {b: label(SHORT[b], small) for b in bodies}
        col_w = {b: max(cells[(MODES[0], b)].width, names[b].width) for b in bodies}
        row_h = {m: max(cells[(m, b)].height for b in bodies) for m in MODES}
        side = {m: label(f'{MODE_WORDS[m]}: {cost["shapes"][m]} shapes', small, width=150) for m in MODES}
        left = max(l.width for l in side.values()) + PAD
        width = max(left + sum(col_w[b] + PAD for b in bodies), head.width)
        out = Image.new('RGB', (width, head.height + PAD + names[bodies[0]].height + PAD + sum(row_h[m] + PAD for m in MODES)), S.BAND)
        out.paste(head, (0, 0))
        x = left
        for b in bodies:
            out.paste(names[b], (x, head.height + PAD))
            x += col_w[b] + PAD
        y = head.height + PAD + names[bodies[0]].height + PAD
        for m in MODES:
            out.paste(side[m], (0, y + 4))
            x = left
            for b in bodies:
                c = cells[(m, b)]
                out.paste(c, (x, y + row_h[m] - c.height))
                x += col_w[b] + PAD
            y += row_h[m] + PAD
        return out

    def stack(rows):
        """Rows of blocks, each row side by side, the rows one under another."""
        lines = []
        for row in rows:
            line = Image.new('RGB', (sum(b.width + GAP for b in row) - GAP, max(b.height for b in row)), S.BAND)
            x = 0
            for b in row:
                line.paste(b, (x, 0))
                x += b.width + GAP
            lines.append(line)
        out = Image.new('RGB', (max(l.width for l in lines) + 2 * PAD, sum(l.height + GAP for l in lines) - GAP + 2 * PAD), S.BAND)
        y = PAD
        for l in lines:
            out.paste(l, (PAD, y))
            y += l.height + GAP
        return out

    caps, sh = cost['caps'], cost['shapes']
    pack = lambda m: ', '.join(f"{row} {caps[row]} bodies = {caps[row] * sh[m]:,} shapes" for row in ('phone', 'ipad', 'computer'))
    tallest = max((r for r in measures if r['mode'] == 'built'), key=lambda r: r['blockDrawnPx']['height'])
    worst = max(max(abs(r['builtPartsPx'][k]) for k in ('left', 'right', 'foot')) for r in measures if r['mode'] == 'built')
    common = [
        "ROWS: the ice AS BUILT (src/world/bodies/ice.ts, layIce); OFFER A, the cut block (the lead's: no straight side left whole, each side a bevel that comes to a point, the front face cut in three tones, light edges above and dark edges below, "
        "the crown grown from corner to corner); OFFER B, the crystals (the bodies' painter's, after the approved frost FX4-6 and FX4-7: no block, the body in one tall pointed crystal, solid shards grown from the foot beside it and before it). "
        "COLUMNS: " + ', '.join(NAMES[b] for b in bodies) + ", each frozen and standing still.",
        "NOT BUILT IN THE GAME: the two offers are laid by the dev page alone (src/world/bodies/dev/ice-offers.ts) over the box the built block is laid in; the game's ice is the first row until Brandon picks. BY CODE ALONE: boxes and points in the plan's ice colour, "
        "its ivory line, its dark edge and mixes of them; no generated picture was made for this sheet. The bodies are painted by the game's own painters; the floors are cuts of the approved land pictures.",
        f"WHAT A BLOCK COSTS, in shapes on one body: as built {sh['built']}, offer A {sh['cut']}, offer B {sh['crystals']}. A WHOLE FROZEN PACK AT THE CAP ROW (cap_phone, cap_ipad, cap_computer: game-plan/BALANCE.md l.967): "
        f"as built: {pack('built')}; offer A: {pack('cut')}; offer B: {pack('crystals')}. What the scene may draw of shapes in one picture: UNKNOWN (the scene's; not measured here).",
        f"MEASURED on the stills themselves (assets-src/body-common/ice-proof.py; it stops on a fail): the three stills of each body on each floor in each window differ pixel for pixel, pair by pair ({pairs} pairs), and each differs from the same body bare; "
        f"the built block as drawn lies within {worst:.1f} px of the box the page laid it in, turned by its lean, at its left, its right and its foot. The tallest built block as drawn: {NAMES[tallest['body']]}, {S.WINDOWS[tallest['window']]}: "
        f"{tallest['blockDrawnPx']['width']} px wide, {tallest['blockDrawnPx']['height']:.0f} px tall and its crown {tallest['blockDrawnPx']['crownAbovePx']:.0f} px above, at 100 percent.",
    ]
    place = lambda w: f'the {S.WINDOWS[w]}' + (' window' if 'phone' not in S.WINDOWS[w] else '')
    first = windows[0]
    rest = [(w, f) for w in windows for f in FLOORS if (w, f) != (first, FLOORS[0])]
    count = 1 + len(rest)
    sheets = [(f"all at 100 percent, and {place(first)} on the {FLOORS[0]} floor at {BIG * 100} percent",
               stack([[block(w, f, 1) for f in FLOORS] for w in windows] + [[block(first, FLOORS[0], BIG)]]))]
    sheets += [(f"{place(w)} on the {f} floor at {BIG * 100} percent", block(w, f, BIG)) for w, f in rest]
    os.makedirs(PROOF, exist_ok=True)
    for old in os.listdir(PROOF):
        if old.startswith(PREFIX):
            os.remove(os.path.join(PROOF, old))
    written = []
    for n, (what, im) in enumerate(sheets, 1):
        if n > 1:
            im = stack([[im]])
        title = f"The ice of a Freeze as built beside two offers, on a regular, an elite and the three giants of land 1: {what} (sheet {n} of {count})"
        whole = (f"THE WHOLE ORDER (wide window and upright phone, palest and darkest floor, 100 and {BIG * 100} percent) is {count} sheets: as one JPEG of quality 92 it is over the 3 MB a proof may be. "
                 f"Sheet 1 holds every body, window and floor at 100 percent and one window and floor at {BIG * 100} percent; sheets 2 to {count} hold the other three at {BIG * 100} percent.")
        # sheet 1 carries every line; the others the rows, the columns and what is not built, and name sheet 1 for the rest
        final = S.legend(im, title, [whole, *common] if n == 1 else [common[0], common[1], f"The cost in shapes, the measures and the whole order: on sheet 1 of {count}, made by the same script from the same stills under the same proof ({pairs} pairs differ pixel for pixel)."])
        path = os.path.join(PROOF, f'{PREFIX}, sheet {n} of {count}, {what} - {final.width}x{final.height}.jpg')
        size = S.write(final, path)
        written.append({'sheet': os.path.relpath(path, ROOT), 'holds': what, 'width': final.width, 'height': final.height, 'bytes': size, 'sha256': hashlib.sha256(open(path, 'rb').read()).hexdigest()})
        print(f'{path}  {final.width}x{final.height}  {size} bytes')
    json.dump({'sheets': written, 'tree': S.tree(), 'cost': cost, 'pairs': pairs,
               'cuts': {f'{b} {w}': {'at100': list(cuts[(b, w)]), 'at300': list(tight[(b, w)])} for (b, w) in cuts}, 'measures': measures}, open(os.path.join(PROOF, 'ice-measures.json'), 'w'), indent=1)


def D_round(x):
    return math.floor(x + 0.5)   # as the page rounds a place (Math.round)


if __name__ == '__main__':
    if len(sys.argv) >= 4 and sys.argv[1] == 'floors':
        floors(sys.argv[2], sys.argv[3])
    elif len(sys.argv) >= 2 and sys.argv[1] == 'sheet':
        sheet(sys.argv[2] if len(sys.argv) > 2 else os.path.join(ROOT, 'out', 'work', 'bodies'))
    else:
        sys.exit(__doc__)
