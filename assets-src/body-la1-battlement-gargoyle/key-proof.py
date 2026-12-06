#!/usr/bin/env python3
"""THE BATTLEMENT GARGOYLE'S KEYS WITH THE BLOCK LAID, at the game's size on land 1's painted floor: the first key sheet
(the lead's rulings of Dec 5, 2026: 1:52 PM MT, C (3): "ONE block picture, laid by your painter under the body at each
key own grip point ... a grip point a key in a file of yours, checked on a sheet. AN OUT: if the first key sheet shows
at 100 and 300 percent that the claws cannot be made to hold a laid block, mail me that sheet and I rule again"; and
2:32 PM MT: "build on your pick as the working pick (the block laid in every flying key from the tear to the release
by a marked grip, on the ground behind his hind feet, never in the crash nor from death 2); I rule on the first key
sheet, looked at at full size").

Run: node src/world/bodies/dev/still.mjs --seed 20261202 --floor painted
     python3 assets-src/body-la1-battlement-gargoyle/cut-keys.py
     python3 assets-src/body-la1-battlement-gargoyle/grip.py
     MAIN=<short sha> FLOOR_MAIN=<short sha> python3 assets-src/body-la1-battlement-gargoyle/key-proof.py

NOT THE GAME'S WINDOW: no key is packed and no line of the game draws this boss yet. This script lays every key of
keys/index.json on cuts of the game's own stills of land 1's painted floor (the palest and the darkest place of each
shown window's still), ALL BY ONE SCALE: the one that brings the keys' reference width (keys/index.json, the approved
figure's width on the keys' canvas) to the plan's drawn length of a boss at that window's px a L. The block
(block/block.png, at the keys' own scale) is laid UNDER the key as grip.json says: a carried key with the block's
grip point on the key's (found by grip.py, or a mark of keys.json where the lowest paint is no hind foot); a key on
the ground with the block stood behind the body; the other keys with none. The first cell of a sheet's first row is
the approved EN5-1 (a cut of the approved sheet, NOT a take) at the plan's length. No shadow and no height over the
ground are drawn (the code's).

Sheets (JPEG, quality 92, the legend on each, a part a file under the limit): wide and upright phone at 100 percent,
the palest place then the darkest; the wide window at ZOOM times, nearest pixel, on the palest place.
No size is typed: the length is the plan's (src/data, by look-proof.py's reader), the px a L the stills' own; ZOOM,
ACROSS and PAD are the sheet's own layout. PROVED before a sheet is written: the approved figure's painted width is
the plan's within a pixel; no two keys are one picture; the palest place and the darkest are two places; a key that
carries or stands by a block differs from itself with no block.
"""
import importlib.util, io, json, os, sys
from PIL import Image, ImageFont
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
import sheet as S  # noqa: E402


def load(name):
    spec = importlib.util.spec_from_file_location(os.path.basename(name).replace('-', '_'), os.path.join(HERE, name + '.py'))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


L = load('look-proof')
R = L.R
NAME, REF = L.NAME, L.REF
MAIN = os.environ.get('MAIN') or sys.exit('MAIN=<the short sha of the main this tree holds>')
FLOOR_MAIN = os.environ.get('FLOOR_MAIN') or sys.exit('FLOOR_MAIN=<the short sha of the main the tree held when the floor\'s stills were made>')
SHOWN = ('wide', 'phoneUpright')
ZOOM = 3
ACROSS = {'100': 8, '300': 4}   # cells a row
PAD = 8                         # px of the canvas left round the keys' common box


def main():
    index = json.load(open(os.path.join(HERE, 'keys', 'index.json')))
    grip = json.load(open(os.path.join(HERE, 'grip.json')))
    stills = {st['window']: st for st in json.load(open(os.path.join(ROOT, L.STILLS)))['stills']}
    approved = S.trimmed(Image.open(os.path.join(HERE, 'passed-in', f'{REF}-crop-alpha.png')))
    block = Image.open(os.path.join(HERE, grip['block']['file'])).convert('RGBA')
    gx, gy = grip['block']['gripPx']
    cv = index['canvas']
    drawn_l = L.plan_length()
    # every key on the canvas, with its block under it; the canvas grows downward by the block's height so that no block is cut
    laid, how, bare = {}, {}, {}
    for name in index['keys']:
        key = Image.open(os.path.join(HERE, 'keys', name + '.png')).convert('RGBA')
        full = Image.new('RGBA', (cv['width'], cv['height'] + block.height), (0, 0, 0, 0))
        if name in grip['keys']:
            at = grip['keys'][name]['atPx']
            full.alpha_composite(block, (round(at[0] - gx), round(at[1] - gy)))
            how[name] = 'carried, a marked grip' if grip['keys'][name].get('marked') else 'carried, the grip found'
        elif name in grip.get('stood', {}):
            at = grip['stood'][name]['footPx']
            full.alpha_composite(block, (round(at[0] - block.width / 2), at[1] - block.height))
            how[name] = 'the block stood behind'
        else:
            how[name] = 'no block'
        none = Image.new('RGBA', full.size, (0, 0, 0, 0))
        none.alpha_composite(key)
        full.alpha_composite(key)
        if how[name] != 'no block' and full.tobytes() == none.tobytes():
            sys.exit(f'STOPPED, no sheet written: {name} with its block and without are one picture (the block lies wholly behind the body)')
        laid[name], bare[name] = full, none
    if len({im.tobytes() for im in laid.values()}) != len(laid):
        sys.exit('STOPPED, no sheet written: two keys are one and the same picture')
    boxes = [im.getbbox() for im in laid.values()]
    box = (max(0, min(b[0] for b in boxes) - PAD), max(0, min(b[1] for b in boxes) - PAD), max(b[2] for b in boxes) + PAD, max(b[3] for b in boxes) + PAD)
    hidden = {}
    for name in laid:
        if how[name] == 'no block':
            continue
        seen = np.asarray(laid[name])[:, :, 3] > 0
        b = np.asarray(bare[name])[:, :, 3] > 0
        hidden[name] = int((seen & ~b).sum())   # the block's pixels that show beside the body
    font, head = ImageFont.load_default(size=11), ImageFont.load_default(size=18)
    play = load('../body-la1-siege-sapper/play-proof')
    captioned, titled, stack = play.captioned, play.titled, play.stack
    parts, said, measures = {'100': [], '300': []}, [], {}
    for w in SHOWN:
        st = stills[w]
        px_l = st['pxPerL']
        want = drawn_l * px_l
        k = want / index['reference']['widthPx']
        cw, ch = round((box[2] - box[0]) * k), round((box[3] - box[1]) * k)
        side = max(cw, ch)
        still = Image.open(os.path.join(ROOT, st['file'])).convert('RGB')
        found, _ = R.places(still, side, px_l)
        if found['palest'][1:] == found['darkest'][1:] or not found['palest'][0] > found['darkest'][0]:
            sys.exit(f'STOPPED, no sheet written: {w}: the palest place and the darkest are one')
        floors = {p: still.crop((x, y, x + cw, y + ch)) for p, (_, x, y) in found.items()}
        ground = tuple(int(v) for v in np.asarray(floors['palest']).reshape(-1, 3).mean(axis=0))
        ref, got = S.at_length(approved, want, False, ground, f'{NAME}, {w}')
        scaled = {n: im.crop(box).resize((cw, ch), Image.LANCZOS) for n, im in laid.items()}
        measures[w] = {'pxPerL': px_l, 'planPx': round(want, 1), 'approvedPx': got, 'factor': round(k, 5), 'cellPx': [cw, ch], 'blockPx': [round(block.width * k), round(block.height * k)],
                       'floor': {p: {'atPx': list(v[1:]), 'luminance': v[0]} for p, v in found.items()}}
        said.append(f'{S.WINDOWS[w]} ({px_l:.2f} px a L): the plan\'s {want:.1f} px, the approved figure painted {got} px wide; the block {round(block.width * k)}x{round(block.height * k)} px')
        print(f'MEASURED {w}: the plan\'s {want:.1f} px, the approved figure {got} px, the keys by {k:.5f}, a cell {cw}x{ch}, the block {round(block.width * k)}x{round(block.height * k)} px')

        def cells_on(place, zoom, f):
            first = floors[place].convert('RGBA')
            first.alpha_composite(ref, ((cw - ref.width) // 2, (ch - ref.height) // 2))
            out = [(first.convert('RGB'), [f'the approved {REF}', 'NOT a take'])]
            for n, im in scaled.items():
                c = floors[place].convert('RGBA')
                c.alpha_composite(im)
                out.append((c.convert('RGB'), [n, how[n]]))
            return [captioned(c.resize((c.width * zoom, c.height * zoom), Image.NEAREST) if zoom != 1 else c, words, f) for c, words in out]

        for place in ('palest', 'darkest'):
            cells = cells_on(place, 1, font)
            for i in range(0, len(cells), ACROSS['100']):
                parts['100'].append(titled(R.row_of(cells[i:i + ACROSS['100']]), f'{S.WINDOWS[w].upper()} at 100 percent, {px_l:.2f} px a L, on the {place} place of the floor: keys {max(1, i)} to {min(len(cells) - 1, i + ACROSS["100"] - 1)} of {len(cells) - 1}', head))
        if w == 'wide':
            cells = cells_on('palest', ZOOM, ImageFont.load_default(size=22))
            for i in range(0, len(cells), ACROSS['300']):
                parts['300'].append(titled(R.row_of(cells[i:i + ACROSS['300']]), f'WIDE at {ZOOM}00 percent, nearest pixel, on the palest place of the floor: keys {max(1, i)} to {min(len(cells) - 1, i + ACROSS["300"] - 1)} of {len(cells) - 1}', ImageFont.load_default(size=26)))
    carried = [n for n in laid if how[n].startswith('carried')]
    marked = [n for n in carried if how[n].endswith('marked grip')]
    stood = [n for n in laid if how[n] == 'the block stood behind']
    none = [n for n in laid if how[n] == 'no block']
    b = grip['block']
    faults = os.path.join(HERE, 'key-faults.txt')
    common = [
        'WHAT IS ASKED OF THE LEAD: whether the hind claws hold a LAID block (the out of ruling C (3)), and the working pick of where the block is: carried in every flying key from the tear to the release, stood on the ground behind his hind feet while he perches or calls, never in the crash nor from the death\'s second key.',
        f'NOT THE GAME\'S WINDOW: no key is packed and no line of the game draws this boss yet. LAID BY THIS SCRIPT on cuts of the game\'s own stills of land 1\'s painted floor (seed 20261202, the run\'s first tick; floor of main {FLOOR_MAIN}). Every key by ONE scale: the keys\' reference width at the plan\'s drawn length of a boss, {drawn_l} L, the wing\'s tip to the beak (the lead\'s ruling C (1)). No shadow and no height over the ground are drawn here (the code\'s).',
        f'THE BLOCK is ONE picture ({b["from"]}), laid UNDER the key: its height is {b["heightOfWidth"]} of its width, the approved block\'s {b["approvedHeightOfWidth"]} (measured by cut-block.py off the approved sheet; ruling C (2)). Under a cell: the key\'s name and how its block is laid.',
        f'CARRIED, {len(carried)} keys, the block\'s grip point on the key\'s: found by grip.py as the claw tips of the lowest hind foot ({len(carried) - len(marked)} keys), or A MARK of keys.json where the lowest paint is the tail or a fore claw ({len(marked)}: {", ".join(marked)}). STOOD BEHIND, {len(stood)} keys: {", ".join(stood)}. NO BLOCK, {len(none)} keys: {", ".join(none)}.',
        'MEASURED: ' + '. '.join(said) + '. The block\'s pixels that show beside the body, of the canvas, where few: ' + ', '.join(f'{n} {hidden[n]}' for n in sorted(hidden, key=hidden.get)[:6]) + f'. Before a sheet was written: the approved figure\'s painted width is the plan\'s within 1 px; no two of the {len(laid)} keys are one picture; every key with a block differs from itself with none; the palest place and the darkest are two places.',
    ]
    if os.path.exists(faults):
        common += [l.strip() for l in open(faults) if l.strip()]
    common += [f'THE KEYS AND THE BLOCK are generated working pictures, NOT APPROVED (assets-src/body-la1-battlement-gargoyle/RECIPE.md says each take\'s model). Made on main {MAIN}.', L.STATUS]
    folder = os.path.join(HERE, 'proof')
    stem = f'Dusk Knight - {NAME} keys with the block laid, at the game size on land 1\'s painted floor beside {REF} (main {MAIN}, floor of {FLOOR_MAIN})'
    for f in os.listdir(folder):
        if f.startswith(stem):
            os.remove(os.path.join(folder, f))

    def fits(rows):
        buf = io.BytesIO()
        S.legend(stack(rows), 'x' * 240, common).save(buf, 'JPEG', quality=92)
        return buf.tell() <= S.LIMIT * 0.95

    sheets = []
    for rows, where in ((parts['100'], 'at 100 percent'), (parts['300'], f'wide at {ZOOM}00 percent')):
        held = []
        for r in rows:
            if held and not fits(held + [r]):
                sheets.append((held, where))
                held = []
            held.append(r)
        sheets.append((held, where))
    names = []
    for n, (rows, where) in enumerate(sheets):
        sheet = S.legend(stack(rows), f'{NAME}: EVERY KEY WITH THE BLOCK LAID, at the game\'s size on land 1\'s painted floor beside the approved {REF}; {where} (part {n + 1} of {len(sheets)}; each row is named over it)', common)
        name = f'{stem}, part {n + 1} of {len(sheets)}, {where} - {sheet.width}x{sheet.height}.jpg'
        size = S.write(sheet, os.path.join(folder, name))
        names.append({'sheet': name, 'bytes': size})
        print(f'{name}  {size} bytes')
    json.dump({'tree': S.tree(), 'drawnL': drawn_l, 'windows': measures, 'how': how, 'blockPxBesideTheBody': hidden, 'sheets': names}, open(os.path.join(folder, 'key-measures.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
