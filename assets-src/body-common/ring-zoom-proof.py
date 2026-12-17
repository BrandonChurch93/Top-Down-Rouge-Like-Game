#!/usr/bin/env python3
"""A BODY INSIDE A RING'S ZOOM BESIDE THE SAME BODY IN THE FIELD: a sheet of the game's own stills, a window a file.

work/OWED.md l.2964, row O1007: "No still of a body inside a ring's zoom: none of the bodies' rides catches one"; "UNKNOWN: how
a body reads inside a ring's zoom"; the lead's rule said there (Dec 4, 2026, 1:48 AM MT): "a body's picture is asked at every
zoom from 1.00 to 1.25 in a ring; the sheets name the zoom beside the window".

  node src/world/bodies/dev/ring-zoom-still.mjs --seed <seed> --level <LA1.1>
  python3 assets-src/body-common/ring-zoom-proof.py

NOTHING IS LAID BY THE PAGE: each still is one tick of one ride of the real rules as the game's painters draw it.

WHAT THE SCRIPT MEASURES AND STOPS ON:
- every still is the one the page wrote (by its sum) and of its window's size;
- what is drawn is the window's scale over the rules' zoom, in both stills (sheet.py, scale);
- the two bodies are of one part, the ring's still names its ring and the field's names none;
- the body's drawn length in px in each still (its drawn length in L times the px a L drawn) and the share the ring leaves of
  the field's.
It judges no look and calls none finished (the lead's b5): the eye's own list of faults is read from
assets-src/body-common/ring-zoom-faults.txt where it stands, by the kinds of kit/FAULTS.md, no number.
"""
import hashlib, importlib.util, json, os, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import sheet as S  # noqa: E402


def module(name, file):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, file))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


P = module('painted_proof', '../body-ice/painted-proof.py')
OUT = os.path.join(ROOT, 'out', 'work', 'bodies', 'ring-zoom')
PROOF = os.path.join(HERE, 'proof')
RECORD = os.path.join(PROOF, 'ring-zoom.json')
SOURCES = ['src/world/bodies/dev/ring-zoom-still.mjs', 'assets-src/body-common/ring-zoom-proof.py']
STEM = "Dusk Knight - WORKING PICTURE NOT APPROVED - A body inside a ring's zoom beside the same body in the field"
STATUS = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."
# PICK, the sheet's own (the lead's rule of Dec 4, 2026, 1:48 AM MT, in work/OWED.md l.2964: "the sheets name the zoom beside the window"; it
# names no cut of a still): a square about the body at 100 percent and enlarged, the same px of the window in both stills, and the ring whole
# under them; a window a file, named a working picture (the lead's b5). Undo: other figures here. None is a number of the game.
ZOOM = 2      # the sheet's own: the enlarged row, whole pixels
CROP_L = 3    # the sheet's own: the side of the square shown about a body, in L at the field still's scale; the same px in both stills
ROOM = 24     # the sheet's own: the floor shown outside the ring's line in the third row, in px of the still
NOT_SHOWN = [
    "the zooms between: each window shows the one zoom the rules fit to this ring (src/sim/rider/index.ts, ringFit), not every zoom from 1.00 to the cap",
    "a lord's ring, which is wider (lord_arena_radius_L)",
    "the field at 1.00 after a ring (kit/addenda/033-a-ring-ends-the-close-view.md): the field's still is of the ride before its first fight",
    "any other body in a ring: the still is of the first helper the fight called that stood clear in its walk; the elites and the bodies of other lands are not in this ride",
    "motion: two ticks of one ride",
    "the HUD: the dev page draws the world alone",
]


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def still(s, size):
    path = os.path.join(ROOT, s['file'])
    if sha(path) != s['sha256']:
        sys.exit(f"STOPPED, no sheet written: {s['file']} is not the still the page wrote")
    im = Image.open(path).convert('RGB')
    if im.size != size:
        sys.exit(f"STOPPED, no sheet written: {s['file']} is {im.width}x{im.height}, its window is {size[0]}x{size[1]}")
    return im


def box_about(cx, cy, w, h, size):
    """A box of w by h about a point, moved to lie whole inside the picture; its corner."""
    x = min(max(0, round(cx - w / 2)), max(0, size[0] - w))
    y = min(max(0, round(cy - h / 2)), max(0, size[1] - h))
    return (x, y, min(size[0], x + w), min(size[1], y + h))


def centred(im, width):
    out = Image.new('RGB', (max(width, im.width), im.height), S.BAND)
    out.paste(im, ((out.width - im.width) // 2, 0))
    return out


def main():
    path = os.path.join(OUT, 'RING-ZOOM.json')
    if not os.path.exists(path):
        sys.exit('STOPPED: no stills: node src/world/bodies/dev/ring-zoom-still.mjs --seed <seed> --level <level>')
    ride = json.load(open(path))
    os.makedirs(PROOF, exist_ok=True)
    windows, blocks = {}, {}
    for name, w in ride['windows'].items():
        size = (w['width'], w['height'])
        f, r = w['field'], w['ring']
        ims = {'field': still(f, size), 'ring': still(r, size)}
        words = {'field': S.scale([f]), 'ring': S.scale([r])}   # stops where a still's px a L times its zoom is not the window's
        if f['part'] != r['part']:
            sys.exit(f"STOPPED, no sheet written: {name}: the field's body is of {f['part']}, the ring's of {r['part']}")
        if f['key'] != r['key']:
            sys.exit(f"STOPPED, no sheet written: {name}: the field's body shows the key {f['key']}, the ring's {r['key']}: not the same frame")
        if r['ring'] is None or f['ring'] is not None:
            sys.exit(f"STOPPED, no sheet written: {name}: the ring's still names no ring, or the field's names one")
        drawn = {k: w['drawnL'] * s['pxPerL'] for k, s in (('field', f), ('ring', r))}
        share = r['pxPerL'] / f['pxPerL']
        side = round(CROP_L * f['pxPerL'])
        # the body's place is its ground point: the square stands about the middle of its drawn length over it
        crops = {k: ims[k].crop(box_about(s['px'], s['py'] - drawn[k] / 2, side, side, size)) for k, s in (('field', f), ('ring', r))}
        reach = round(r['ring']['rPx']) + ROOM
        around = box_about(r['ring']['px'], r['ring']['py'], 2 * reach, 2 * reach, size)
        ringed = ims['ring'].crop(around)
        windows[name] = {
            'width': w['width'], 'height': w['height'], 'capRow': w['capRow'], 'part': r['part'], 'drawnL': w['drawnL'], 'game': w['game'],
            'field': {k: f[k] for k in ('sha256', 'tick', 'clockS', 'id', 'look', 'form', 'px', 'py', 'radiusPx', 'pxPerL', 'basePxPerL', 'zoom', 'stood', 'key', 'card', 'fight', 'lord', 'ring', 'base', 'paintedInView', 'clear')},
            'ring': {k: r[k] for k in ('sha256', 'tick', 'clockS', 'id', 'look', 'form', 'px', 'py', 'radiusPx', 'pxPerL', 'basePxPerL', 'zoom', 'stood', 'key', 'card', 'fight', 'lord', 'ring', 'base', 'paintedInView', 'clear')},
            'drawnPx': {k: round(v, 2) for k, v in drawn.items()}, 'ringShareOfField': round(share, 4),
        }
        wide_px = 2 * side * ZOOM + P.PAD
        at = (round(r['px']) - around[0], round(r['py']) - around[1])
        rows = [
            P.label(f"{S.WINDOWS.get(name, name).upper()} {w['width']}x{w['height']}. THE SAME BODY ({r['part']}) AS THE GAME DRAWS IT, LEFT IN THE FIELD ({words['field']}; tick {f['tick']}, before any fight), "
                    f"RIGHT INSIDE THE RING ({words['ring']}; tick {r['tick']}, the fight of {r['card']}, its ring locked, the zoom still for {r['stood']} ticks). BOTH AT THE KEY {r['key']} OF ITS WALK, the same frame. MEASURED: the body's drawn length "
                    f"{w['drawnL']:g} L is {drawn['field']:.1f} px in the field and {drawn['ring']:.1f} px in the ring, {share:.2f} of the field's. Each square is {side} px of the window, the body about its middle.", width=wide_px),
            P.beside([P.under([P.label(f'{k}, 100 percent', size=P.SMALL - 2), crops[k]], gap=4) for k in ('field', 'ring')]),
            P.beside([P.under([P.label(f'{k}, {ZOOM}00 percent', size=P.SMALL - 2), P.big(crops[k], ZOOM)], gap=4) for k in ('field', 'ring')]),
            P.label(f"THE RING AS THE WINDOW SHOWS IT AT THAT TICK, 100 percent ({ringed.width}x{ringed.height} px of the window about the ring's middle; {r['paintedInView']} painted regular(s) well inside the view). "
                    f"The body stilled stands {at[0]} px from this picture's left and {at[1]} px from its top.", width=wide_px),
            centred(ringed, wide_px),
        ]
        blocks[name] = P.under(rows)

    faults_file = os.path.join(HERE, 'ring-zoom-faults.txt')
    faults = [l.strip() for l in open(faults_file, encoding='utf-8').read().splitlines() if l.strip()] if os.path.exists(faults_file) else []
    main_of = S.main_of()
    said = [f"MEASURED, {S.WINDOWS.get(n, n)}: field {w['field']['pxPerL']:.2f} px a L at zoom {S.number(w['field']['zoom'])}, ring {w['ring']['pxPerL']:.2f} px a L at zoom {S.number(w['ring']['zoom'])}; "
            f"the body {w['drawnPx']['field']:.1f} px and {w['drawnPx']['ring']:.1f} px ({w['ringShareOfField']:.2f})."
            + (" THIS WINDOW'S RING STANDS AT NO ZOOM: the rules fit it at the window's own px a L, so no wider view of a ring is shown in this window." if w['ring']['pxPerL'] == w['ring']['basePxPerL'] else "")
            for n, w in windows.items()]
    lines = [
        "THE GAME'S OWN STILLS, NOTHING LAID BY THE PAGE (work/OWED.md l.2964, row O1007: \"No still of a body inside a ring's zoom\"; the lead's rule of Dec 4, 2026, 1:48 AM MT: "
        "\"a body's picture is asked at every zoom from 1.00 to 1.25 in a ring; the sheets name the zoom beside the window\").",
        f"THE RIDE: level {ride['level']}, seed {ride['seed']}, the page's slow round kept alive (a pick of the page: src/world/bodies/dev/ring-zoom-still.mjs); a still is taken once the rules' zoom has stood "
        f"{ride['steadyTicks']:g} ticks. ONE SHEET IN {len(blocks)} FILES, a window a file (no proof over 3 MB). The pack is this tree's own pictures ({main_of}).",
        "THE BODIES ARE WORKING PICTURES (the lead's b5: no painted look is called finished before the look sample is approved). The sheet shows; it judges nothing.",
        *said,
        *[f'NOT SHOWN: {n}.' for n in NOT_SHOWN],
        *[f"A FRESH EYE (the painter's own list, no number; kinds of kit/FAULTS.md): {f}" for f in faults],
        f"Drawn by {ride['browser']}, {ride['drawing']}.",
        STATUS,
    ]
    for old in os.listdir(PROOF):
        if old.startswith(STEM):
            os.remove(os.path.join(PROOF, old))
    made = []
    for n, name in enumerate(blocks):
        w = windows[name]
        sheet = S.legend(blocks[name], f"WORKING PICTURE, NOT APPROVED. A body inside a ring's zoom beside the same body in the field, as the game draws both. "
                         f"Part {n + 1} of {len(blocks)}: the {S.WINDOWS.get(name, name)} {w['width']}x{w['height']}.", lines)
        f = os.path.join(PROOF, f"{STEM}, part {n + 1} of {len(blocks)}, {S.WINDOWS.get(name, name)} at 100 and {ZOOM}00 percent, {main_of} - {sheet.width}x{sheet.height}.jpg")
        made.append((f, sheet, S.write(sheet, f, fine=True)))
    json.dump({
        'what': "a body inside a ring's zoom beside the same body in the field, the game's own stills on a sheet (assets-src/body-common/ring-zoom-proof.py)",
        'tree': S.tree(), 'main': main_of, 'seed': ride['seed'], 'level': ride['level'], 'rider': ride['rider'], 'keptAlive': ride['keptAlive'],
        'steadyS': ride['steadyS'], 'steadyTicks': ride['steadyTicks'], 'sources': {p: sha(os.path.join(ROOT, p)) for p in SOURCES},
        'notShown': NOT_SHOWN, 'faults': faults, 'windows': windows, 'sheets': [os.path.basename(f) for f, _, _ in made],
    }, open(RECORD, 'w'), indent=2)
    for line in said:
        print(line)
    for f, sheet, size in made:
        print(f'{os.path.relpath(f, ROOT)}  {sheet.width}x{sheet.height}  {size} bytes')


if __name__ == '__main__':
    main()
