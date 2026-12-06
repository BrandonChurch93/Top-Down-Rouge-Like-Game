#!/usr/bin/env python3
"""Land 7's three giants as FIRST LOOKS, ONE TAKE EACH, laid on the approved picture of their own land BESIDE THE
PLAN'S OWN PAINTING OF EACH (the lead, Dec 6, 2026, 4:06 PM MT, of land 6: "prepared and FIRST LOOKS, one take each,
ONE SHEET TO ME BEFORE ANY KEY IS CUT"; land 7 is the painter's own next row, named in the hand-in of 4:25 PM MT).

  python3 assets-src/body-la7-giant-redcap-cutthroat/own-ground.py          the first sheet: the plan's painting and take 1 of each look
  python3 assets-src/body-la7-giant-redcap-cutthroat/own-ground.py kept     a later sheet: the plan's painting and the KEPT look of each by its book

LAND 7 HAS NO APPROVED SHEET OF ITS BODIES. The plan's Round 5 painted each giant (EN32-3, EN32-4, EN32-5): WORKING
pictures of the plan (kit/06-ASSETS.md l.309), which Brandon has not seen one by one. So the sheet shows, for each
giant, TWO pictures side by side: THE PLAN'S painting (the cut of its clean original under passed-in/, by script, no
colour changed) and THE TAKE painted anew from it (original/t1_look.png, the tool's file as it came). Which of the two
stands as the look is the lead's to say.
A REFERENCE GROUND, NOT THE GAME'S FLOOR: the approved picture LA7 is read as a blob of this tree (never checked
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
loaded and used as they stand; the sheet's form is land 6's (assets-src/body-la6-giant-ash-thrall/own-ground.py).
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

LAND, LAND_NAME = 'la7', 'Gloaming Glade'
BODIES = [('redcap-cutthroat', 'EN32-3'), ('gloam-hound', 'EN32-4'), ('blackthorn-knight', 'EN32-5')]
OG.APPROVED = 'references/approved/Dusk Knight - Approved - LA7 - Land 7 the fae land - 1672x941.png'
# The sheet's own: where each ground lies in the approved picture (left, top), its size, how many times it is laid
# (once with the three looks side by side, or once for each look), the feet's line, the zoom and a cell's room.
GROUNDS = [('the moss', (260, 380), (1020, 220), 1), ('the moss with the path of stones', (300, 540), (1020, 220), 1)]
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
        short = ' '.join(x.capitalize() for x in b.split('-'))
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
        dr.text((PAD, y), f'{what.upper()} of the approved LA7, {laid}', font=font, fill=S.TITLE)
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
        f'A REFERENCE GROUND, NOT THE GAME\'S FLOOR: two cuts of the approved picture LA7 ({OG.APPROVED}, sha256 {sha[:16]}..., equal to the approved set\'s list), at its own pixels: '
        + '; '.join(f'{r["ground"]} {tuple(r["patch"])}' for r in rows[:len(GROUNDS)]) + '. The game\'s floors of land 7 are not painted.',
        'LAND 7 HAS NO APPROVED SHEET OF ITS BODIES. FOR EACH GIANT, TWO PICTURES: first THE PLAN\'S OWN PAINTING (' + ', '.join(k for _, k in BODIES) + ' of Round 5, WORKING pictures of the plan, kit/06-ASSETS.md l.309; the cut of the clean original by its alpha, no colour changed), '
        + ('then THE KEPT TAKE painted anew from it, by its book (' if KEPT else 'then THE TAKE painted anew from it, ONE take each (') + ', '.join(sorted({l['model'] for l in looks if l['model']})) + '), the tool\'s file as it came. '
        + ('RULED by the lead, Dec 6, 2026, 4:50 PM MT: a take stands as the look; the plan\'s painting is shown beside it for the eye.' if KEPT else 'WHICH OF THE TWO STANDS AS THE LOOK is the lead\'s to say.'),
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
    title = ('Land 7\'s three giants: THE PLAN\'S OWN PAINTING of each and ' + ('THE KEPT LOOK painted anew from it' if KEPT else 'A FIRST LOOK painted anew from it, ONE TAKE EACH') + ', on THEIR OWN LAND\'S GROUND as the approved picture of the Gloaming Glade paints it: a REFERENCE GROUND, not the game\'s floor. ')
    sheet_im = S.legend(out, title + 'Laid by the page at the game\'s size; no key is cut.', lines)
    head = 'Dusk Knight - Work In Progress - Land 7 giants, the plan\'s painting and ' + ('the kept look' if KEPT else 'a first look') + ' of each, on the approved Gloaming Glade'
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
    "ALL SIX are laid by the page with no rim and no shadow, so they lie flat on the ground: a fault of how a first look is laid, not of the paint. The ground is a painting's, not the game's floor: how they read on the game's floor of land 7 is UNKNOWN. The plan's three are WORKING pictures too: not one of the six is approved.",
    "GIANT REDCAP CUTTHROAT: THE TAKE IS THE PLAN'S PAINTING AGAIN, hardly changed: the same goblin, leather, bells and sickle. What the take adds: it stands on both boots where the plan's lunges, and the sickle is held higher, off the front knee. The cap came soft with its point bent back, not the stiff tall cap asked. Both read on the moss by the pale blade and the face; the rust-brown body sits nearer the ground on the path of stones. The eyes are a pixel or two at 100 percent.",
    "GIANT GLOAM HOUND: TO THE EYE it reads best of the three, ivory on green, on both grounds. THE TAKE STANDS FAR LARGER than the plan's: the plan's hound runs with its long tail streaming, so its longer side is tail and it is laid small and thin; the take stalks with the tail low, so the body and the ears fill the length. A FAULT of the take: the tip of its nose touches the right edge of the tool's canvas (the figure in the line of the files above), so the muzzle may be cut short: a second take is owed before any key. The collar's leaves are a few green pixels at 100 percent.",
    "GIANT BLACKTHORN KNIGHT: TO THE EYE the nearest to the ground of the three, dark bronze-brown and green on green moss, carried by the pale slab and the white flowers (the rough measure above does not single it out). THE TAKE has the card's ONE spiral and a closed visor; the plan's slab carries about three spirals. A FAULT of the take: THE GLAIVE IS RAISED over the head, blade forward, which reads as the wind-up of a blow, not as a body at rest; it was asked sloped back over the shoulder. It is clear of both legs, where the plan's lies across both. The take is narrow, so it is laid tall and thin beside the plan's. The toe of its far boot touches the bottom edge of the tool's canvas. A second take is owed before any key: the glaive at rest.",
    "Vines and flowers lie across the face of the take's slab, which the card does not name; the take's glaive has one blade, the plan's a barbed head and a small spike at the butt.",
    'The tool gave 1254x1254, 1272x1237 and 1254x1254 where 1:1 was asked.',
]

# The later sheet's (the kept looks): written after it is looked at.
FAULTS_KEPT = [
    "ALL SIX are laid by the page with no rim and no shadow, so they lie flat on the ground: a fault of how a look is laid, not of the paint. The ground is a painting's, not the game's floor: how they read on the game's floor of land 7 is UNKNOWN. The plan's three are WORKING pictures too: not one of the six is approved.",
    "GIANT REDCAP CUTTHROAT, take 1 of 1, as on the first sheet: the plan's painting again, standing where the plan's lunges, the sickle off the front knee; the cap soft (kept by the lead's ruling). The rust-brown body sits nearer the ground on the path of stones than on the moss.",
    "GIANT GLOAM HOUND, take 3 of 3 (take 1's nose touched the canvas's edge; take 2 came from the tool EMPTY, no paint at all): the whole hound stands inside its canvas now, the nose clear. It is laid a little longer and lower than take 1 was, and still far larger than the plan's, whose longer side is its streaming tail. TO THE EYE it reads best of the three on both grounds. The collar's leaves are a few green pixels at 100 percent.",
    "GIANT BLACKTHORN KNIGHT, take 2 of 2: AT REST now, the glaive on the near shoulder sloping back behind the helm, clear of both legs; the shaft crosses the chest. The blade behind the head makes the top of the outline wide to the left. TO THE EYE still the nearest to the ground of the three, dark bronze-brown and green on green moss, carried by the pale slab; on the path of stones the slab itself sits near the grey stones. The take is narrow, so it is laid tall and thin beside the plan's.",
    "The plan's Knight carries about three spirals on its slab and its glaive across both legs; the take the card's ONE spiral.",
]

if __name__ == '__main__':
    main()
