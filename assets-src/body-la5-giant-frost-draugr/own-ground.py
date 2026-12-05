#!/usr/bin/env python3
"""Land 5's three giants as FIRST LOOKS, ONE TAKE EACH, laid on the approved picture of their own land (the lead,
Dec 4, 2026, 6:52 PM MT: "land 5's three, first looks on the approved picture of their land, one take each, one
sheet to me before any key is cut").

  python3 assets-src/body-la5-giant-frost-draugr/own-ground.py

A REFERENCE GROUND, NOT THE GAME'S FLOOR: the approved picture LA5 is read as a blob of this tree (never checked
out), its sha256 held against references/approved/MANIFEST.sha256, and two grounds are cut of it at its own pixels:
a patch of open snow, with the three looks side by side, and a smaller patch that holds its dark paving, laid three
times, one look on each, so that every look is seen on the paving. THE PAGE LAYS THE LOOKS, NOT THE GAME: each look
is the tool's file as it came (original/t1_look.png), brought by one resampling to the game's size (its longer side
the class Giant's drawn length at the px a L of the wide window, both read: the plan's table and land 4's
proof/first-looks-measures.json), set with its lowest paint on one line. Each ground is shown twice: the looks AS
TAKEN, and the looks with THE DARK EDGE as src/world/bodies/big/dev/build.py lays it on a key and NO PALE LINE (the
lead's ruling of Dec 4, 2026, 2:47 PM MT). No contact shadow is laid.
THE PAINTER'S OWN ROUGH MEASURE, not the judge of the bodies' builder: on every pixel of the laid body's contour,
the contrast of the picture's pixel there against the ground's pixel under it, in linear sRGB luminance,
(lighter + 0.05) / (darker + 0.05); its tenth part from below and its middle.
PROVED before the sheet is written: in the cell of each look the ground alone and the ground with it differ.
The laying, the edge and the measure are land 4's own (assets-src/body-la4-giant-sand-skitterer/own-ground.py),
loaded and used as they stand. Reads no clock and no random number. No number of the game is typed. The patches'
corners and the cells' room are the sheet's own.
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

LAND, LAND_NAME = 'la5', 'Frostpeak Pass'
BODIES = ['frost-draugr', 'snow-stalker', 'glacial-ram']
OG.APPROVED = 'references/approved/Dusk Knight - Approved - LA5 - Land 5 Frostpeak Pass - 1672x941.png'
# The sheet's own: where each ground lies in the approved picture (left, top), its size, how many times it is laid
# (once with the three looks side by side, or once for each look), the feet's line, the zoom and a cell's room.
GROUNDS = [('open snow', (800, 270), (570, 220), 1), ('the dark paving', (520, 390), (260, 220), 3)]
FEET_Y = 192
ZOOM = 2
PAD = 10
CELL_UP, CELL_DOWN = 178, 24


def main():
    picture, sha = OG.approved()
    px = json.load(open(os.path.join(LA4, 'proof', 'first-looks-measures.json')))['pxPerL']
    L = FL.giant_length()
    longer = L * px
    looks = []
    for b in BODIES:
        folder = os.path.join(ROOT, 'assets-src', f'body-{LAND}-giant-{b}')
        book = [m for m in json.load(open(os.path.join(folder, 'takes.json'), encoding='utf8')) if m['piece'] == 'look']
        if len(book) != 1 or book[0]['file'] != 't1_look':
            sys.exit(f'STOPPED: {b}: the book holds {len(book)} takes of the look, the sheet is of ONE take each')
        im = Image.open(os.path.join(folder, 'original', 't1_look.png')).convert('RGBA')
        a = np.asarray(im)[..., 3] > FL.SOLID
        ys, xs = np.where(a)
        w, h = int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1)
        own = max(w, h)
        edge = {'left': int(a[:, 0].sum()), 'right': int(a[:, -1].sum()), 'top': int(a[0].sum()), 'bottom': int(a[-1].sum())}
        looks.append({'name': 'Giant ' + ' '.join(x.capitalize() for x in b.split('-')), 'model': book[0]['model'],
                      'canvas': [im.width, im.height], 'outline': [w, h], 'paintOnEdge': edge,
                      'taken': OG.to_size(im, longer), 'edged': OG.to_size(OG.dark_edge(im, own / L), longer)})
    font = ImageFont.load_default(size=16)
    label = 24
    cw = max(l['edged'].shape[1] for l in looks) + 24
    zoom_h = (CELL_UP + CELL_DOWN) * ZOOM
    widest = max(pw * times for _, _, (pw, _), times in GROUNDS)
    width = max(2 * widest + 3 * PAD, len(looks) * (cw * ZOOM + PAD) + PAD)
    height = PAD + sum(2 * label + ph + PAD + 2 * (2 * label + zoom_h + PAD) for _, _, (_, ph), _ in GROUNDS)
    out = Image.new('RGB', (width, height), S.BAND)
    dr = ImageDraw.Draw(out)
    rows, y = [], PAD
    for what, (left, top), (pw, ph), times in GROUNDS:
        patch = picture.crop((left, top, left + pw, top + ph))
        ground = Image.new('RGB', (pw * times, ph))
        for k in range(times):
            ground.paste(patch, (k * pw, 0))
        step = ground.width / len(looks)
        pair = []
        for kind in ('taken', 'edged'):
            g, cells, nums = ground, [], []
            for k, l in enumerate(looks):
                g, cell, num = OG.lay(g, l[kind], step * (k + 0.5), FEET_Y)
                m = differ.measure(g.crop(cell), ground.crop(cell))
                if m is None or m[1] == 0:
                    sys.exit(f'STOPPED, no sheet written: {l["name"]} on {what}: the ground with it and the ground alone are one picture')
                cells.append((cell, m[1]))
                nums.append(num)
            pair.append((g, cells, nums))
        laid = 'the three looks side by side' if times == 1 else f'the same patch laid {times} times, one look on each'
        dr.text((PAD, y), f'{what.upper()} of the approved LA5, {laid}', font=font, fill=S.TITLE)
        dr.text((PAD, y + label), 'AS TAKEN, 100 percent', font=font, fill=S.TITLE)
        dr.text((2 * PAD + widest, y + label), 'with THE DARK EDGE and no pale line, 100 percent', font=font, fill=S.TITLE)
        out.paste(pair[0][0], (PAD, y + 2 * label))
        out.paste(pair[1][0], (2 * PAD + widest, y + 2 * label))
        y += 2 * label + ph + PAD
        for j, kind in enumerate(('as taken', 'with the dark edge')):
            for k, l in enumerate(looks):
                x = PAD + k * (cw * ZOOM + PAD)
                # a label wider than its cell would run into its neighbour's: refused, not drawn
                for row, words in enumerate((l['name'], f'{what}: {kind}')):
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
                               for k, l in enumerate(looks)]})
    said = []
    for r in rows:
        said.append(f'THE PAINTER\'S ROUGH MEASURE on {r["ground"]} (contour against the ground under it; the tenth part from below / the middle; NOT the judge of the bodies\' builder): '
                    + '; '.join(f'{l["name"]} as taken {l["asTaken"]["p10"]:.2f} / {l["asTaken"]["middle"]:.2f}, with the dark edge {l["darkEdge"]["p10"]:.2f} / {l["darkEdge"]["middle"]:.2f}' for l in r['looks']) + '.')
    shape = '; '.join(f'{l["name"]} {l["canvas"][0]}x{l["canvas"][1]}, its outline {l["outline"][0]}x{l["outline"][1]}, paint on the canvas\'s edge {sum(l["paintOnEdge"].values())} px' for l in looks)
    lines = [
        f'A REFERENCE GROUND, NOT THE GAME\'S FLOOR: two cuts of the approved picture LA5 ({OG.APPROVED}, sha256 {sha[:16]}..., equal to the approved set\'s list), at its own pixels: '
        + '; '.join(f'{r["ground"]} {tuple(r["patch"])}' for r in rows) + '. The game\'s floors of land 5 are not painted.',
        f'THE PAGE LAYS THEM, NOT THE GAME: each look is the tool\'s file as it came, ONE take each ({", ".join(sorted({l["model"] for l in looks}))}), brought by one resampling to the game\'s size: its longer side the class Giant\'s drawn length, {L:g} L '
        f'(game-plan/BALANCE-feel.md l.240), at {px:g} px a L, the wide window\'s of land 4\'s first sheet. They face right, as painted. No contact shadow is laid.',
        'LEFT: as taken. RIGHT: with the dark edge as build.py lays it on a key (the plan\'s widths and colour, read) and NO PALE LINE, by the lead\'s ruling of 2:47 PM MT. BELOW each ground: every look, both ways, '
        f'{ZOOM * 100} percent, nearest pixel.',
        'THE TOOL\'S FILES, 1:1 asked: ' + shape + '.',
    ] + said + [
        'MEASURED before this sheet was written: in each cell the ground with the look and the ground alone differ (by more than ' + str(differ.SEEN) + ' of 255: '
        + '; '.join(f'{r["ground"]} ' + ', '.join(str(l['darkEdge']['differPx']) for l in r['looks']) for r in rows) + ' px with the edge).',
    ] + [f'THE PAINTER\'S OWN FAULTS {i + 1}: {t}' for i, t in enumerate(FAULTS)] + [
        'WORKING PICTURES, not approved: what Brandon has not seen is not approved. NOT in the game: no key is cut, no part.json stands. ' + FL.STATUS,
    ]
    sheet_im = S.legend(out, 'Land 5\'s three giants as FIRST LOOKS, ONE TAKE EACH, on THEIR OWN LAND\'S GROUND as the approved picture of the Frostpeak Pass paints it: a REFERENCE GROUND, not the game\'s floor. '
                             'Laid by the page at the game\'s size; no key is cut.', lines)
    head = 'Dusk Knight - Work In Progress - Land 5 giants as first looks on the approved Frostpeak Pass'
    name = f'{head}, a reference ground, 100 percent and {ZOOM * 100} - {sheet_im.width}x{sheet_im.height}.jpg'
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    for old in os.listdir(os.path.join(HERE, 'proof')):
        if old.startswith(head) and old != name:
            os.remove(os.path.join(HERE, 'proof', old))
    size = S.write(sheet_im, os.path.join(HERE, 'proof', name))
    json.dump({'tree': S.tree(), 'approved': OG.APPROVED, 'approvedSha256': sha, 'pxPerL': px, 'drawnLengthL': L,
               'looks': [{k: l[k] for k in ('name', 'model', 'canvas', 'outline', 'paintOnEdge')} for l in looks],
               'grounds': rows, 'faults': FAULTS, 'sheet': name, 'bytes': size},
              open(os.path.join(HERE, 'proof', 'own-ground-measures.json'), 'w'), indent=1)
    print(f'{name}: {size} B')
    for s in said:
        print(s)
    print(shape)


# What the painter faults on the sheet as it stands (written after the sheet was looked at; the lead's "your own list of faults").
FAULTS = [
    'ALL THREE are laid by the page with no rim and no shadow, so they lie flat on the ground: a fault of how a first look is laid, not of the paint. The ground is a painting\'s, not the game\'s floor: how they read on the game\'s floor of land 5 is UNKNOWN.',
    'GIANT FROST DRAUGR: stands tall as asked and reads well on the snow, dark slate and brown on pale. HIS BROADSWORD LIES ACROSS BOTH SHINS, so the blade and the legs are one tangle at 100 percent, and the blade\'s pale grey face is near the snow\'s own lightness: the sword, which his two attacks are read by, is his weakest part on the snow. The two cyan eyes are two or three pixels and hardly seen. On the dark paving his boots and shins sink into the stones. CHANGE I WOULD ASK: the blade darker, rust-dark with one pale edge, and held clear of the legs in the reference pose.',
    'GIANT SNOW STALKER: NEAREST TO THE SNOW of the three, grey fur on blue-grey snow; it is held by its dark line, the charcoal back and the pale ruff, and the amber eyes read. NOT AS ASKED: THE TAIL STREAMS OUT BEHIND where it was asked low and close, so by its longer side (tail to muzzle) the body is drawn smaller than the other two and reads least like a giant: the fault of the Jackal\'s first take on land 4 over again. On the dark paving its legs and belly sink into the stones. CHANGE I WOULD ASK: a second take of the look, the tail low and close and the coat a shade darker.',
    'GIANT GLACIAL RAM: READS BEST and largest, a dark brown mass on the snow with the cyan spines and the banded horns clear. The horn bands and the cuffs came copper-brown, as the approved regular wears them, where the card says iron. The pale horns and the pale spines are near the snow\'s lightness and are held by their dark line alone. On the dark paving its legs sink into the stones. It stands whole in the tool\'s canvas by one pixel at the top and at the bottom. CHANGE I WOULD ASK: none of the look; every sheet is asked with a wider margin.',
    'ON THE DARK PAVING all three lose their feet by the painter\'s rough measure (under 2.5 at the tenth part even with the dark edge), on the open snow none does (3.08 and over with the dark edge): the snow carries them, the paving does not. The Giant Glacial Ram on the dark paving, 1.97, is under the gate of a giant with the dark edge alone (`kit/addenda/027-the-outlines-pale-line.md`, rule 6) BY THIS ROUGH MEASURE ON A REFERENCE GROUND, which is not the judge and not a floor of the game. The pale line is gone by ruling, so on dark stones the rim and the shadow of the played body are what is left to part them: not shown here.',
    'The tool gave 1145x1374, 1536x1024 and 1536x1024 where 1:1 was asked.',
]

if __name__ == '__main__':
    main()
