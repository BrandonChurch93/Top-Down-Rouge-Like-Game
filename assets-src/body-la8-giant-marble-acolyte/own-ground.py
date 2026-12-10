#!/usr/bin/env python3
"""Land 8's three giants as FIRST LOOKS, ONE TAKE EACH, laid on the approved picture of their own land BESIDE THE
PLAN'S OWN PAINTING OF EACH (the lead, Dec 6, 2026, 5:02 PM MT: "the first looks of land 8 (EN38-3 to EN38-5), one
take each, one sheet before any key").

  python3 assets-src/body-la8-giant-marble-acolyte/own-ground.py          the first sheet: the plan's painting and take 1 of each look
  python3 assets-src/body-la8-giant-marble-acolyte/own-ground.py kept     a later sheet: the plan's painting and the KEPT look of each by its book

LAND 8 HAS NO APPROVED SHEET OF ITS BODIES. The plan's Round 5 painted each giant (EN38-3, EN38-4, EN38-5): WORKING
pictures of the plan (kit/06-ASSETS.md l.309), which Brandon has not seen one by one. So the sheet shows, for each
giant, TWO pictures side by side: THE PLAN'S painting (the cut of its clean original under passed-in/, by script, no
colour changed) and THE TAKE painted anew from it (original/t1_look.png, the tool's file as it came).
A REFERENCE GROUND, NOT THE GAME'S FLOOR: the approved picture LA8 is read as a blob of this tree (never checked
out), its sha256 held against references/approved/MANIFEST.sha256, and two grounds are cut of it at its own pixels.
THE PAGE LAYS THE PICTURES, NOT THE GAME: each is brought by one resampling to the game's size (its longer side the
class Giant's drawn length at the px a L of the wide window, both read: the plan's table and land 4's
proof/first-looks-measures.json), set with its lowest paint on one line. Each ground is shown twice: AS PAINTED, and
with THE DARK EDGE as src/world/bodies/big/dev/build.py lays it on a key and NO PALE LINE (the lead's ruling of
Dec 4, 2026, 2:47 PM MT). No contact shadow is laid.
THE PAINTER'S OWN ROUGH MEASURE, not the judge of the bodies' builder: on every pixel of the laid body's contour,
the contrast of the picture's pixel there against the ground's pixel under it, in linear sRGB luminance,
(lighter + 0.05) / (darker + 0.05); its tenth part from below and its middle.
PROVED before the sheet is written: in the cell of each picture the ground alone and the ground with it differ.
The laying, the edge and the measure are land 4's own (assets-src/body-la4-giant-sand-skitterer/own-ground.py),
loaded and used as they stand; the sheet's form is land 7's (assets-src/body-la7-giant-redcap-cutthroat/own-ground.py).
Reads no clock and no random number. No number of the game is typed. The patches' corners and the cells' room are
the sheet's own.
"""
import importlib.util, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
LA4 = os.path.join(ROOT, 'assets-src', 'body-la4-giant-sand-skitterer')
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
import differ   # noqa: E402
import sheet as S   # noqa: E402

_spec = importlib.util.spec_from_file_location('own_ground_la4', os.path.join(LA4, 'own-ground.py'))
OG = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(OG)
FL = OG.FL

LAND, LAND_NAME = 'la8', 'Dawnreach Terrace'
BODIES = [('marble-acolyte', 'EN38-3'), ('brazen-eye-wheel', 'EN38-4'), ('dawn-lancer', 'EN38-5')]
OG.APPROVED = 'references/approved/Dusk Knight - Approved - LA8 - Land 8 the heavenly land - 1672x941.png'
# The sheet's own: where each ground lies in the approved picture (left, top), its size, how many times it is laid
# (once with the three looks side by side, or once for each look), the feet's line, the zoom and a cell's room.
GROUNDS = [('the marble in the morning rays', (330, 215), (1020, 220), 1), ('the marble with the gold ring', (330, 440), (1020, 220), 1)]
FEET_Y = 192
ZOOM = 2
PAD = 10
CELL_UP, CELL_DOWN = 178, 24


KEPT = len(sys.argv) > 1 and sys.argv[1] == 'kept'
if len(sys.argv) > 1 and not KEPT:
    sys.exit('own-ground.py takes no word, or the word kept')


def read_look(path, name, model):
    im = Image.open(os.path.join(ROOT, path)).convert('RGBA')
    a = np.asarray(im)[..., 3] > FL.SOLID
    ys, xs = np.where(a)
    w, h = int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1)
    edge = {'left': int(a[:, 0].sum()), 'right': int(a[:, -1].sum()), 'top': int(a[0].sum()), 'bottom': int(a[-1].sum())}
    return {'name': name, 'model': model, 'file': path, 'take': 1,
            'canvas': [im.width, im.height], 'outline': [w, h], 'paintOnEdge': edge, 'im': im, 'own': max(w, h)}


def main():
    picture, sha = OG.approved()
    px = json.load(open(os.path.join(LA4, 'proof', 'first-looks-measures.json')))['pxPerL']
    L = FL.giant_length()
    longer = L * px
    looks, again = [], []
    for b, key in BODIES:
        folder = f'assets-src/body-{LAND}-giant-{b}'
        book = [m for m in json.load(open(os.path.join(ROOT, folder, 'takes.json'), encoding='utf8')) if m['piece'] == 'look']
        # the label's name: the body's, shortened where its label would be wider than its cell
        short = {'brazen-eye-wheel': 'Eye-Wheel'}.get(b, ' '.join(x.capitalize() for x in b.split('-')))
        pick = [m for m in book if (m['kept'] if KEPT else m['take'] == 1)]
        if len(pick) != 1:
            sys.exit(f'STOPPED: {b}: the book holds {len(pick)} such takes of the look, this sheet is of ONE take of each')
        m = pick[0]
        # the plan's own painting, as its clean original paints it (the cut by its alpha), then the take
        looks.append(read_look(f'{folder}/passed-in/{key}-{b}-cut.png', f"{short}: the plan's {key}", None))
        looks.append(read_look(f'{folder}/original/{m["file"]}.png', f'{short}: KEPT, take {m["take"]} of {len(book)}' if KEPT else f'{short}: THE TAKE', m['model']))
    for l in looks + again:
        l['taken'] = OG.to_size(l['im'], longer)
        l['edged'] = OG.to_size(OG.dark_edge(l['im'], l['own'] / L), longer)
    # the grounds of this sheet: the two of the first sheet, and on a later one the first ground once more with the takes
    grounds = [(what, at, size, times, looks) for what, at, size, times in GROUNDS]
    if again:
        what, at, size, _ = GROUNDS[0]
        grounds.append((what + ' again', at, size, 1, again))
    font = ImageFont.load_default(size=16)
    label = 24
    cw = max(l['edged'].shape[1] for l in looks + again) + 24
    zoom_h = (CELL_UP + CELL_DOWN) * ZOOM
    widest = max(pw * times for _, _, (pw, _), times, _ in grounds)
    width = max(2 * widest + 3 * PAD, len(looks) * (cw * ZOOM + PAD) + PAD)
    height = PAD + sum(2 * label + ph + PAD + 2 * (2 * label + zoom_h + PAD) for _, _, (_, ph), _, _ in grounds)
    out = Image.new('RGB', (width, height), S.BAND)
    dr = ImageDraw.Draw(out)
    rows, y = [], PAD
    for what, (left, top), (pw, ph), times, looks_here in grounds:
        patch = picture.crop((left, top, left + pw, top + ph))
        ground = Image.new('RGB', (pw * times, ph))
        for k in range(times):
            ground.paste(patch, (k * pw, 0))
        step = ground.width / len(looks_here)
        pair = []
        for kind in ('taken', 'edged'):
            g, cells, nums = ground, [], []
            for k, l in enumerate(looks_here):
                g, cell, num = OG.lay(g, l[kind], step * (k + 0.5), FEET_Y)
                m = differ.measure(g.crop(cell), ground.crop(cell))
                if m is None or m[1] == 0:
                    sys.exit(f'STOPPED, no sheet written: {l["name"]} on {what}: the ground with it and the ground alone are one picture')
                cells.append((cell, m[1]))
                nums.append(num)
            pair.append((g, cells, nums))
        laid = "for each giant the plan's painting, then the take, side by side"
        dr.text((PAD, y), f'{what.upper()} of the approved LA8, {laid}', font=font, fill=S.TITLE)
        dr.text((PAD, y + label), 'AS PAINTED, 100 percent', font=font, fill=S.TITLE)
        dr.text((2 * PAD + widest, y + label), 'with THE DARK EDGE and no pale line, 100 percent', font=font, fill=S.TITLE)
        out.paste(pair[0][0], (PAD, y + 2 * label))
        out.paste(pair[1][0], (2 * PAD + widest, y + 2 * label))
        y += 2 * label + ph + PAD
        for j, kind in enumerate(('as painted', 'with the dark edge')):
            for k, l in enumerate(looks_here):
                x = PAD + k * (cw * ZOOM + PAD)
                # a label wider than its cell would run into its neighbour's: refused, not drawn
                for row, words in enumerate((l['name'], kind)):
                    if dr.textlength(words, font=font) > cw * ZOOM:
                        sys.exit(f'the label {words!r} is wider than its cell of {cw * ZOOM} px')
                    dr.text((x, y + row * label), words, font=font, fill=S.TITLE)
                mid = round(step * (k + 0.5))
                x0 = min(max(0, mid - cw // 2), ground.width - cw)
                cell = pair[j][0].crop((x0, FEET_Y - CELL_UP, x0 + cw, FEET_Y + CELL_DOWN))
                out.paste(cell.resize((cell.width * ZOOM, cell.height * ZOOM), Image.NEAREST), (x, y + 2 * label))
            y += 2 * label + zoom_h + PAD
        rows.append({'ground': what, 'patch': [left, top, left + pw, top + ph], 'laidTimes': times,
                     'looks': [{'name': l['name'],
                                'asTaken': {'p10': round(pair[0][2][k][0], 2), 'middle': round(pair[0][2][k][1], 2), 'contourPx': pair[0][2][k][2], 'differPx': pair[0][1][k][1]},
                                'darkEdge': {'p10': round(pair[1][2][k][0], 2), 'middle': round(pair[1][2][k][1], 2), 'contourPx': pair[1][2][k][2], 'differPx': pair[1][1][k][1]}}
                               for k, l in enumerate(looks_here)]})
    said = []
    for r in rows:
        said.append(f'THE PAINTER\'S ROUGH MEASURE on {r["ground"]} (contour against the ground under it; the tenth part from below / the middle; NOT the judge of the bodies\' builder): '
                    + '; '.join(f'{l["name"]} as painted {l["asTaken"]["p10"]:.2f} / {l["asTaken"]["middle"]:.2f}, with the dark edge {l["darkEdge"]["p10"]:.2f} / {l["darkEdge"]["middle"]:.2f}' for l in r['looks']) + '.')
    shape = '; '.join(f'{l["name"]} {l["canvas"][0]}x{l["canvas"][1]}' + (f', its outline {l["outline"][0]}x{l["outline"][1]}, paint on the canvas\'s edge {sum(l["paintOnEdge"].values())} px' if l['model'] else ' (the cut: the box of its paint)') for l in looks)
    lines = [
        f'A REFERENCE GROUND, NOT THE GAME\'S FLOOR: two cuts of the approved picture LA8 ({OG.APPROVED}, sha256 {sha[:16]}..., equal to the approved set\'s list), at its own pixels: '
        + '; '.join(f'{r["ground"]} {tuple(r["patch"])}' for r in rows[:len(GROUNDS)]) + '. The game\'s floors of land 8 are not painted.',
        'LAND 8 HAS NO APPROVED SHEET OF ITS BODIES. FOR EACH GIANT, TWO PICTURES: first THE PLAN\'S OWN PAINTING (' + ', '.join(k for _, k in BODIES) + ' of Round 5, WORKING pictures of the plan, kit/06-ASSETS.md l.309; the cut of the clean original by its alpha, no colour changed), '
        + ('then THE KEPT TAKE painted anew from it, by its book (' if KEPT else 'then THE TAKE painted anew from it, ONE take each (') + ', '.join(sorted({l['model'] for l in looks if l['model']})) + '), the tool\'s file as it came. '
        + 'By the lead\'s ruling of land 7 (Dec 6, 2026, 4:50 PM MT) a take stands as the look and the plan\'s painting is shown beside it for the eye; WHETHER THESE THREE TAKES STAND is the lead\'s to say.',
        f'THE PAGE LAYS THEM, NOT THE GAME: each picture is brought by one resampling to the game\'s size: its longer side the class Giant\'s drawn length, {L:g} L '
        f'(game-plan/BALANCE-feel.md l.240), at {px:g} px a L, the wide window\'s of land 4\'s first sheet. They face right, as painted. No contact shadow is laid.',
        'LEFT: as painted. RIGHT: with the dark edge as build.py lays it on a key (the plan\'s widths and colour, read) and NO PALE LINE, by the lead\'s ruling of 2:47 PM MT. BELOW each ground: every picture, both ways, '
        f'{ZOOM * 100} percent, nearest pixel.',
        'THE FILES (the takes: 1:1 asked): ' + shape + '.',
    ] + said + [
        'MEASURED before this sheet was written: in each cell the ground with the picture and the ground alone differ (by more than ' + str(differ.SEEN) + ' of 255: '
        + '; '.join(f'{r["ground"]} ' + ', '.join(str(l['darkEdge']['differPx']) for l in r['looks']) for r in rows) + ' px with the edge).',
    ] + [f'THE PAINTER\'S OWN FAULTS {i + 1}: {t}' for i, t in enumerate(FAULTS_KEPT if KEPT else FAULTS)] + [
        'WORKING PICTURES, all six, not approved: what Brandon has not seen is not approved. NOT in the game: no key is cut, no part.json stands. ' + FL.STATUS,
    ]
    title = ('Land 8\'s three giants: THE PLAN\'S OWN PAINTING of each and ' + ('THE KEPT LOOK painted anew from it' if KEPT else 'A FIRST LOOK painted anew from it, ONE TAKE EACH') + ', on THEIR OWN LAND\'S GROUND as the approved picture of the Dawnreach Terrace paints it: a REFERENCE GROUND, not the game\'s floor. ')
    sheet_im = S.legend(out, title + 'Laid by the page at the game\'s size; no key is cut.', lines)
    head = 'Dusk Knight - Work In Progress - Land 8 giants, the plan\'s painting and ' + ('the kept look' if KEPT else 'a first look') + ' of each, on the approved Dawnreach Terrace'
    name = f'{head}, a reference ground, 100 percent and {ZOOM * 100} - {sheet_im.width}x{sheet_im.height}.jpg'
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    for old in os.listdir(os.path.join(HERE, 'proof')):
        if old.startswith(head) and old != name:
            os.remove(os.path.join(HERE, 'proof', old))
    size = S.write(sheet_im, os.path.join(HERE, 'proof', name))
    json.dump({'tree': S.tree(), 'approved': OG.APPROVED, 'approvedSha256': sha, 'pxPerL': px, 'drawnLengthL': L,
               'looks': [{k: l[k] for k in ('name', 'model', 'file', 'canvas', 'outline', 'paintOnEdge')} for l in looks],
               'grounds': rows, 'faults': FAULTS_KEPT if KEPT else FAULTS, 'sheet': name, 'bytes': size},
              open(os.path.join(HERE, 'proof', 'kept-looks-measures.json' if KEPT else 'own-ground-measures.json'), 'w'), indent=1)
    print(f'{name}: {size} B')
    for s in said:
        print(s)
    print(shape)


# What the painter faults on the sheet as it stands (written after the sheet was looked at).
FAULTS = [
    "ALL SIX are laid by the page with no rim and no shadow, so they lie flat on the ground: a fault of how a first look is laid, not of the paint. The ground is a painting's, not the game's floor: how they read on the game's floor of land 8 is UNKNOWN. The plan's three are WORKING pictures too: not one of the six is approved.",
    "TO THE EYE all six stand clear of the pale marble: dark slate, navy and black plate with gold on a light blue-grey ground. None sits in the ground as land 7's Knight does on its moss.",
    "GIANT MARBLE ACOLYTE: THE TAKE IS THE PLAN'S PAINTING AGAIN, hardly changed, turned a little more to the right, both boots showing under a stiff hem. The face in the hood is a dark plate with one upright slit, like a visor, in both; the card's blank slate face with nothing on it is in neither. A FAULT of the take: the peak of its hood touches the top edge of the tool's canvas (9 px of paint on it). Both are narrow, so they are laid tall and thin.",
    "GIANT BRAZEN EYE-WHEEL (the plan's EN38-4 names it the Giant Sun-Wheel): THE TAKE HAS THE CARD'S SIX SPOKES, the plan's has four; six blades in both. The take is turned a little, its face a tall oval with the rim's thickness showing on the left; the plan's is nearly full face. The card asks it seen on edge in three-quarter view: the take is turned less than that. Both stand on their lowest blades. The eye reads at 100 percent in both.",
    "GIANT DAWN LANCER: THE TAKE BRACES THE LANCE ACROSS THE CHEST, as the card says of its walk and rest; the plan's holds a thin spear upright, which the card forbids, and so is laid small and thin, its longer side its spear. FAULTS of the take: the shaft is round and its head a leaf-shaped spearhead, not the card's squared lance with a spike; two suns on the tabard where one was asked; the helm's wings stand up and do not sweep back past the shoulders. The lance's butt stands out to the left at the thigh, clear of the legs.",
    'The tool gave 1254x1254 for all three where 1:1 was asked.',
]

# The later sheet's (the kept looks): written after it is looked at.
FAULTS_KEPT = [
    "ALL SIX are laid by the page with no rim and no shadow, so they lie flat on the ground: a fault of how a look is laid, not of the paint. The ground is a painting's, not the game's floor: how they read on the game's floor of land 8 is UNKNOWN. The plan's three are WORKING pictures too: not one of the six is approved.",
    'TO THE EYE all six stand clear of the pale marble, dark on light, on both cuts of the ground.',
    "GIANT MARBLE ACOLYTE, take 2 (the lead's ruling of Dec 6, 2026, 5:21 PM MT: the hood clear of the canvas edge, the blank face of the card): THE FACE IS BLANK, one smooth oval of dark slate with nothing on it, and no paint stands on a canvas edge. It is broader at the hem than the plan's and than take 1, the robe spread like a bell, both boots whole under it. At 100 percent the blank face is a small dark oval in the hood: it reads as a hooded figure with no face, which is the card's.",
    "GIANT BRAZEN EYE-WHEEL, take 1, ruled to stand as the working look (the lead, the same mail): six spokes and six blades by the card; turned less than the card's three-quarter view.",
    "GIANT DAWN LANCER, take 2 (the same ruling: a squared bronze lance whose head is a squared spike, ONE gold sun, the wings swept back past the shoulders, the lance braced across the chest): THE LANCE IS SQUARED, a thick four-sided beam with a four-sided spike, braced across the chest at a slant, and THE WINGS SWEEP BACK past the near shoulder. A FAULT THAT REMAINS: TWO gold suns stand on the tabard, one on the chest and one below the belt, where ONE was asked in both takes. The lance's butt stands out to the left at the hip, clear of the legs; with the lance at its slant the figure is as broad as it is tall, so it is laid shorter in the body than the plan's upright one.",
    'The tool gave 1254x1254 for every take where 1:1 was asked.',
]

if __name__ == '__main__':
    main()
