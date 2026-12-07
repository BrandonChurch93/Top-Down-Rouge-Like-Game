#!/usr/bin/env python3
"""Land 6's three giants as FIRST LOOKS, ONE TAKE EACH, laid on the approved picture of their own land (the lead,
Dec 6, 2026, 4:06 PM MT: "the three giants of land 6 (Giant Ash Thrall, Giant Hellhound, Giant Iron Juggernaut)
prepared and FIRST LOOKS, one take each, ONE SHEET TO ME BEFORE ANY KEY IS CUT"; the form of the sheet is land 5's,
by his order of Dec 4, 2026, 6:52 PM MT: "first looks on the approved picture of their land").

  python3 assets-src/body-la6-giant-ash-thrall/own-ground.py          the first sheet: take 1 of each look
  python3 assets-src/body-la6-giant-ash-thrall/own-ground.py kept     a later sheet: the KEPT look of each by its book

A REFERENCE GROUND, NOT THE GAME'S FLOOR: the approved picture LA6 is read as a blob of this tree (never checked
out), its sha256 held against references/approved/MANIFEST.sha256, and two grounds are cut of it at its own pixels:
a patch of its dark paving, with the three looks side by side, and a smaller patch of paving under pale ash, laid
three times, one look on each, so that every look is seen on the ash. THE PAGE LAYS THE LOOKS, NOT THE GAME: each
look is the tool's file as it came (original/t1_look.png), brought by one resampling to the game's size (its longer
side the class Giant's drawn length at the px a L of the wide window, both read: the plan's table and land 4's
proof/first-looks-measures.json), set with its lowest paint on one line. Each ground is shown twice: the looks AS
TAKEN, and the looks with THE DARK EDGE as src/world/bodies/big/dev/build.py lays it on a key and NO PALE LINE (the
lead's ruling of Dec 4, 2026, 2:47 PM MT). No contact shadow is laid.
THE PAINTER'S OWN ROUGH MEASURE, not the judge of the bodies' builder: on every pixel of the laid body's contour,
the contrast of the picture's pixel there against the ground's pixel under it, in linear sRGB luminance,
(lighter + 0.05) / (darker + 0.05); its tenth part from below and its middle.
PROVED before the sheet is written: in the cell of each look the ground alone and the ground with it differ.
The laying, the edge and the measure are land 4's own (assets-src/body-la4-giant-sand-skitterer/own-ground.py),
loaded and used as they stand; the sheet's form is land 5's (assets-src/body-la5-giant-frost-draugr/own-ground.py).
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

LAND, LAND_NAME = 'la6', 'Ashen Citadel'
BODIES = ['ash-thrall', 'hellhound', 'iron-juggernaut']
OG.APPROVED = 'references/approved/Dusk Knight - Approved - LA6 - Land 6 Ashen Citadel - 1672x941.png'
# The sheet's own: where each ground lies in the approved picture (left, top), its size, how many times it is laid
# (once with the three looks side by side, or once for each look), the feet's line, the zoom and a cell's room.
GROUNDS = [('the dark paving', (470, 300), (570, 220), 1), ('the pale ash', (300, 190), (260, 220), 3)]
FEET_Y = 192
ZOOM = 2
PAD = 10
CELL_UP, CELL_DOWN = 178, 24


KEPT = len(sys.argv) > 1 and sys.argv[1] == 'kept'
if len(sys.argv) > 1 and not KEPT:
    sys.exit('own-ground.py takes no word, or the word kept')


def read_look(folder, b, m, name):
    im = Image.open(os.path.join(folder, 'original', m['file'] + '.png')).convert('RGBA')
    a = np.asarray(im)[..., 3] > FL.SOLID
    ys, xs = np.where(a)
    w, h = int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1)
    edge = {'left': int(a[:, 0].sum()), 'right': int(a[:, -1].sum()), 'top': int(a[0].sum()), 'bottom': int(a[-1].sum())}
    return {'name': name, 'model': m['model'], 'file': f'assets-src/body-{LAND}-giant-{b}/original/{m["file"]}.png', 'take': m['take'],
            'canvas': [im.width, im.height], 'outline': [w, h], 'paintOnEdge': edge, 'im': im, 'own': max(w, h)}


def main():
    picture, sha = OG.approved()
    px = json.load(open(os.path.join(LA4, 'proof', 'first-looks-measures.json')))['pxPerL']
    L = FL.giant_length()
    longer = L * px
    looks, again = [], []
    for b in BODIES:
        folder = os.path.join(ROOT, 'assets-src', f'body-{LAND}-giant-{b}')
        book = [m for m in json.load(open(os.path.join(folder, 'takes.json'), encoding='utf8')) if m['piece'] == 'look']
        giant = 'Giant ' + ' '.join(x.capitalize() for x in b.split('-'))
        if KEPT:
            kept = [m for m in book if m['kept']]
            if len(kept) != 1:
                sys.exit(f'STOPPED: {b}: the book keeps {len(kept)} takes of the look, the sheet is of the ONE kept look of each')
            looks.append(read_look(folder, b, kept[0], giant))
            if len(book) > 1:
                again += [read_look(folder, b, m, f'{giant.replace("Giant ", "")}, take {m["take"]}, ' + ('KEPT' if m['kept'] else 'not kept')) for m in book]
        else:
            first = [m for m in book if m['take'] == 1]
            if len(first) != 1 or first[0]['file'] != 't1_look':
                sys.exit(f'STOPPED: {b}: the book holds {len(first)} first takes of the look, the first sheet is of take 1 of each')
            looks.append(read_look(folder, b, first[0], giant))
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
        laid = (f'the {len(looks_here)} looks side by side' if looks_here is looks else 'every take of a look taken more than once, side by side') if times == 1 else f'the same patch laid {times} times, one look on each'
        dr.text((PAD, y), f'{what.upper()} of the approved LA6, {laid}', font=font, fill=S.TITLE)
        dr.text((PAD, y + label), 'AS TAKEN, 100 percent', font=font, fill=S.TITLE)
        dr.text((2 * PAD + widest, y + label), 'with THE DARK EDGE and no pale line, 100 percent', font=font, fill=S.TITLE)
        out.paste(pair[0][0], (PAD, y + 2 * label))
        out.paste(pair[1][0], (2 * PAD + widest, y + 2 * label))
        y += 2 * label + ph + PAD
        for j, kind in enumerate(('as taken', 'with the dark edge')):
            for k, l in enumerate(looks_here):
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
                               for k, l in enumerate(looks_here)]})
    said = []
    for r in rows:
        said.append(f'THE PAINTER\'S ROUGH MEASURE on {r["ground"]} (contour against the ground under it; the tenth part from below / the middle; NOT the judge of the bodies\' builder): '
                    + '; '.join(f'{l["name"]} as taken {l["asTaken"]["p10"]:.2f} / {l["asTaken"]["middle"]:.2f}, with the dark edge {l["darkEdge"]["p10"]:.2f} / {l["darkEdge"]["middle"]:.2f}' for l in r['looks']) + '.')
    shape = '; '.join(f'{l["name"]}' + (f' (take {l["take"]})' if KEPT else '') + f' {l["canvas"][0]}x{l["canvas"][1]}, its outline {l["outline"][0]}x{l["outline"][1]}, paint on the canvas\'s edge {sum(l["paintOnEdge"].values())} px' for l in looks)
    lines = [
        f'A REFERENCE GROUND, NOT THE GAME\'S FLOOR: two cuts of the approved picture LA6 ({OG.APPROVED}, sha256 {sha[:16]}..., equal to the approved set\'s list), at its own pixels: '
        + '; '.join(f'{r["ground"]} {tuple(r["patch"])}' for r in rows[:len(GROUNDS)]) + '. The game\'s floors of land 6 are not painted.',
        f'THE PAGE LAYS THEM, NOT THE GAME: each look is the tool\'s file as it came, ' + ('the KEPT take of each by its book' if KEPT else 'ONE take each') + f' ({", ".join(sorted({l["model"] for l in looks}))}), brought by one resampling to the game\'s size: its longer side the class Giant\'s drawn length, {L:g} L '
        f'(game-plan/BALANCE-feel.md l.240), at {px:g} px a L, the wide window\'s of land 4\'s first sheet. They face right, as painted. No contact shadow is laid.',
        'LEFT: as taken. RIGHT: with the dark edge as build.py lays it on a key (the plan\'s widths and colour, read) and NO PALE LINE, by the lead\'s ruling of 2:47 PM MT. BELOW each ground: every look, both ways, '
        f'{ZOOM * 100} percent, nearest pixel.',
        'THE TOOL\'S FILES, 1:1 asked: ' + shape + '.',
    ] + said + [
        'MEASURED before this sheet was written: in each cell the ground with the look and the ground alone differ (by more than ' + str(differ.SEEN) + ' of 255: '
        + '; '.join(f'{r["ground"]} ' + ', '.join(str(l['darkEdge']['differPx']) for l in r['looks']) for r in rows) + ' px with the edge).',
    ] + [f'THE PAINTER\'S OWN FAULTS {i + 1}: {t}' for i, t in enumerate(FAULTS_KEPT if KEPT else FAULTS)] + [
        'WORKING PICTURES, not approved: what Brandon has not seen is not approved. NOT in the game: no key is cut, no part.json stands. ' + FL.STATUS,
    ]
    title = ('Land 6\'s three giants, THE KEPT LOOK OF EACH, on THEIR OWN LAND\'S GROUND as the approved picture of the Ashen Citadel paints it: a REFERENCE GROUND, not the game\'s floor. '
             if KEPT else
             'Land 6\'s three giants as FIRST LOOKS, ONE TAKE EACH, on THEIR OWN LAND\'S GROUND as the approved picture of the Ashen Citadel paints it: a REFERENCE GROUND, not the game\'s floor. ')
    sheet_im = S.legend(out, title + 'Laid by the page at the game\'s size; no key is cut.', lines)
    head = ('Dusk Knight - Work In Progress - Land 6 giants, the kept looks, on the approved Ashen Citadel' if KEPT else
            'Dusk Knight - Work In Progress - Land 6 giants as first looks on the approved Ashen Citadel')
    name = f'{head}, a reference ground, 100 percent and {ZOOM * 100} - {sheet_im.width}x{sheet_im.height}.jpg'
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    for old in os.listdir(os.path.join(HERE, 'proof')):
        if old.startswith(head) and old != name:
            os.remove(os.path.join(HERE, 'proof', old))
    size = S.write(sheet_im, os.path.join(HERE, 'proof', name))
    json.dump({'tree': S.tree(), 'approved': OG.APPROVED, 'approvedSha256': sha, 'pxPerL': px, 'drawnLengthL': L,
               'looks': [{k: l[k] for k in ('name', 'model', 'canvas', 'outline', 'paintOnEdge')} | ({'file': l['file'], 'take': l['take']} if KEPT else {}) for l in looks],
               'grounds': rows, 'faults': FAULTS_KEPT if KEPT else FAULTS, 'sheet': name, 'bytes': size},
              open(os.path.join(HERE, 'proof', 'kept-looks-measures.json' if KEPT else 'own-ground-measures.json'), 'w'), indent=1)
    print(f'{name}: {size} B')
    for s in said:
        print(s)
    print(shape)


# What the painter faults on the sheet as it stands (written after the sheet was looked at; the lead's "your own list of faults").
FAULTS = [
    'ALL THREE are laid by the page with no rim and no shadow, so they lie flat on the ground: a fault of how a first look is laid, not of the paint. The ground is a painting\'s, not the game\'s floor: how they read on the game\'s floor of land 6 is UNKNOWN.',
    'A DARK LAND UNDER DARK BODIES: by the painter\'s rough measure every one of the three stands under 2 at the tenth part on both grounds, with the dark edge too (land 5\'s three, with the dark edge, stood at 3.08 and over on their snow and at 1.97 to 2.41 on their dark paving). To the eye each still stands apart at 100 percent, by its colour more than by its edge. The patch named the pale ash is hardly paler than the paving: the approved picture of this land holds no pale ground.',
    'GIANT ASH THRALL: NEAREST TO THE GROUND of the three, grey-brown bone and rust on grey-brown stone; it is carried by the pale rags of the surcoat and the long cleaver. It stands tall as asked and the cleaver slants forward and up, clear of both legs. Its two eyes are a pixel or two at 100 percent, hardly seen. The helm came with a brim, a kettle helm more than the dome of the approved picture.',
    'GIANT HELLHOUND: READS BEST, the molten-orange cracks draw the whole body on any ground, and the tail is down as asked. It is the SMALLEST of the three on the sheet: a long low body brought to the class\'s length by its longer side stands low, as land 5\'s Stalker did. Its claws came very large and pale.',
    'GIANT IRON JUGGERNAUT: the largest mass, rust-orange iron on grey stone, the furnace glow behind the bars seen at 100 percent; the gauntlets hang beside the knees and it holds no weapon, as asked. The iron is the rust-brown of the approved picture where the card\'s word is dark iron: asked so, a pick, as ruled on land 5\'s Ram.',
    'The tool gave 1180x1333, 1536x1024 and 1254x1254 where 1:1 was asked.',
]

# A later sheet's (the kept looks): written after it is looked at.
FAULTS_KEPT = [
    'NOT YET LOOKED AT.',
]

if __name__ == '__main__':
    main()
