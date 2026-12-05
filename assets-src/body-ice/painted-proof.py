#!/usr/bin/env python3
"""THE ICE AS A PAINTED PIECE, SHOWN BEFORE ANYTHING IS CUT (the lead's mail of Dec 4, 2026, 9:28 AM MT, (b):
"cut planes as a painted piece: YES", "shown first and nothing cut before my word: two pictures a body, at the
game's size beside the code ice and the approved FX4-7 moment 2, in the four windows on the palest and the
darkest floor, with an elite's rim in it and five held bodies side by side; the code ice stands in the game
until then. What a fresh eye faults in the code ice on your sheet: flat faces with a hard dark edge beside
painted bodies; say on the new sheet whether the painted piece cures that.").

  node src/world/bodies/dev/still.mjs --seed <seed> --floor painted                    (FLOOR-PAINTED.json)
  python3 assets-src/body-ice/painted-proof.py floors out/work/bodies/icep             (floors.json: land 1's floor)
  node src/world/bodies/dev/ice-painted-still.mjs --seed <seed> --floors out/work/bodies/icep   (ICE-PAINTED.json)
  python3 assets-src/body-ice/painted-proof.py
      proves, measures and lays the sheets into proof/, with painted-measures.json

THE PROOF, on the stills themselves; the script STOPS and writes no sheet when one fails:
- every two stills set side by side (the game's ice, the painted piece) differ pixel for pixel, and each
  differs from the body bare (differ.py);
- the stills of one body in one window are of one size, so that the body stands at one place in each;
- the five held bodies wear five different pictures behind them: the columns of the five's still that the
  painted piece changes are measured body by body and no two bodies' changes are one picture;
- the palest and the darkest place are two places.
No number of the game is typed here: the plan's length of a body is read by its class from src/data, the
windows' px a L from the stills' own list.
"""
import hashlib, importlib.util, io, json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'body-common'))
import sheet as S
import differ as D

PROOF = os.path.join(HERE, 'proof')
SAID = 'out/work/bodies/ICE-PAINTED.json'
STEM = "Dusk Knight - Ice of a Freeze as a painted piece, nothing cut, beside the code ice and FX4-7 moment 2 on land 1's painted floor"
APPROVED = 'references/approved/Dusk Knight - Approved - FX4-7_m2 - Frost death moment 2 of 3 - 1671x941.png'
# The approved picture's nearer-to-the-top figure, a Brigand Crossbowman held in ice: the rows of the approved
# file where his hood's top and his boot's sole lie, and the cut round him and his ice. STATED: read by eye on
# the picture with a ruler of rows laid over it (he stands in a painted scene, no alpha parts him from it).
FIGURE_ROWS = (157, 458)
FIGURE_CUT = (300, 40, 900, 560)
FIGURE_CLASS = 'Light'      # game-plan/ENEMIES-rosters.md, 4. Brigand Crossbowman: Size 1x, Light health (BALANCE-feel.md l.244: the health class picks the row)
PAD, GAP, ZOOM, SMALL = 10, 26, 3, 15
FLOORS = ['palest', 'darkest']
MODES = {'built': "THE GAME'S ICE (code)", 'painted': 'THE PAINTED PIECE (not built)'}
BODIES = {'regular': 'a regular Boar Raider', 'elite': 'an elite Boar Raider, its rim', 'five': 'five held Boar Raiders side by side'}


def plan_length(cls):
    t = json.load(open(os.path.join(ROOT, 'src/data/plan-tables/BALANCE-feel.json')))
    for table in t['tables']:
        head = table['header']
        if 'Drawn length (L)' in head:
            for row in table['rows']:
                if row[0] == cls:
                    return float(row[head.index('Drawn length (L)')])
    sys.exit(f'The plan gives no drawn length for {cls}')


def label(text, size=SMALL, colour=S.WORDS, width=None):
    font = ImageFont.load_default(size=size)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    lines = S.wrap(probe, text, font, width) if width else [text]
    w = max(round(probe.textlength(l, font=font)) for l in lines) + 2
    im = Image.new('RGB', (w, round(size * 1.3) * len(lines)), S.BAND)
    d = ImageDraw.Draw(im)
    for i, l in enumerate(lines):
        d.text((0, i * round(size * 1.3)), l, font=font, fill=colour)
    return im


def captioned(im, text):
    words = label(text, width=max(im.width, 150))
    out = Image.new('RGB', (max(im.width, words.width), im.height + 4 + words.height), S.BAND)
    out.paste(im, (0, 0))
    out.paste(words, (0, im.height + 4))
    return out


def beside(cells, gap=PAD):
    out = Image.new('RGB', (sum(c.width + gap for c in cells) - gap, max(c.height for c in cells)), S.BAND)
    x = 0
    for c in cells:
        out.paste(c, (x, 0))
        x += c.width + gap
    return out


def under(rows, gap=PAD):
    out = Image.new('RGB', (max(r.width for r in rows), sum(r.height + gap for r in rows) - gap), S.BAND)
    y = 0
    for r in rows:
        out.paste(r, (0, y))
        y += r.height + gap
    return out


def big(im, k=ZOOM):
    return im.resize((im.width * k, im.height * k), Image.NEAREST)


def approved():
    raw = subprocess.run(['git', 'show', f'origin/main:{APPROVED}'], cwd=ROOT, capture_output=True, check=True).stdout
    blob = subprocess.run(['git', 'rev-parse', f'origin/main:{APPROVED}'], cwd=ROOT, capture_output=True, check=True, text=True).stdout.strip()
    return Image.open(io.BytesIO(raw)).convert('RGB'), blob


CUT_L = 5.4        # a floor is this many L a side: room for the five held bodies side by side
MID_L = 1.6        # the place is judged by the middle of the cut, this many L a side: where a body alone stands
STEP = 0.125       # the cuts searched lie this share of a cut apart
CLEAR_L = 2.0      # no cut nearer than this many L to the still's middle on both axes: the knight's stand-in and his marks stand there
PAINTED = 'out/work/bodies/FLOOR-PAINTED.json'


def luminance(a):
    c = a.astype(np.float64) / 255
    lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return float((lin @ np.array([0.2126, 0.7152, 0.0722])).mean())


def places(a, px_per_l, cut_l):
    """Every cut of `cut_l` L a side of the still `a` (STEP of a cut apart, none nearer than CLEAR_L to the still's
    middle), by the mean linear luminance of its middle (MID_L a side): the cut's side and its middle's in px, and
    the cuts as (luminance, x, y) from the darkest to the palest. The one search of the floors' list and of the
    judge's cuts a L larger and smaller (assets-src/body-common/outline-judge.py)."""
    h, w = a.shape[:2]
    side = min(round(cut_l * px_per_l), w, h)
    mid = round(MID_L * px_per_l)
    step, clear = max(1, round(side * STEP)), CLEAR_L * px_per_l
    rows = []
    for y in range(0, h - side + 1, step):
        for x in range(0, w - side + 1, step):
            mx, my = x + (side - mid) // 2, y + (side - mid) // 2
            if mx < w / 2 + clear and mx + mid > w / 2 - clear and my < h / 2 + clear and my + mid > h / 2 - clear:
                continue
            rows.append((luminance(a[my:my + mid, mx:mx + mid]), x, y))
    rows.sort()
    return side, mid, rows


def floors(out):
    """THE SHEET'S FLOOR (the lead, Dec 4, 2026, 8:04 AM MT): land 1's painted floor as the game's own window draws
    it at the run's first tick (still.mjs --floor painted): of each window's still the cut of CUT_L a side whose
    middle (MID_L a side, where a body stands) is the palest, and the one whose middle is the darkest; the
    knight's stand-in left out. Written as the floors.json the stills' script reads."""
    said = json.load(open(os.path.join(ROOT, PAINTED)))
    if not said.get('painted'):
        sys.exit(f'STOPPED: {PAINTED} is not of the painted floor')
    os.makedirs(os.path.join(ROOT, out), exist_ok=True)
    made = {}
    for s in said['stills']:
        raw = open(os.path.join(ROOT, s['file']), 'rb').read()
        if hashlib.sha256(raw).hexdigest() != s['sha256']:
            sys.exit(f"STOPPED: {s['file']} is not the still its list names")
        a = np.asarray(Image.open(io.BytesIO(raw)).convert('RGB'))
        side, mid, rows = places(a, s['pxPerL'], CUT_L)
        if not rows or rows[0][1:] == rows[-1][1:] or not rows[-1][0] > rows[0][0]:
            sys.exit(f"STOPPED: {s['window']}: the palest place and the darkest are one")
        made[s['window']] = {}
        for floor, (l, x, y) in (('palest', rows[-1]), ('darkest', rows[0])):
            rel = f"{out}/floor-{floor}-{s['window']}.png"
            Image.fromarray(a[y:y + side, x:x + side]).save(os.path.join(ROOT, rel))
            made[s['window']][floor] = {'file': rel, 'land': 'LA1', 'picture': s['file'], 'pictureSha256': s['sha256'], 'placePx': [x, y], 'luminance': l, 'pxPerL': s['pxPerL'], 'zoom': s['zoom'], 'sidePx': side, 'cutL': CUT_L, 'midPx': mid, 'cutsSearched': len(rows)}
            print(f"MEASURED {s['window']}: {len(rows)} cuts of {side} px searched; the {floor} at ({x}, {y}) of the still, mean linear luminance of its middle {l:.4f}")
    json.dump({**made, 'procedure': {'from': PAINTED, 'seed': said['seed'], 'what': "land 1's painted floor as the game's own window draws it at the run's first tick, the knight's stand-in left out"}}, open(os.path.join(ROOT, out, 'floors.json'), 'w'), indent=1)


def main():
    said = json.load(open(os.path.join(ROOT, SAID)))
    floors = json.load(open(os.path.join(ROOT, said['floors'])))
    stills = {(s['body'], s['mode'], s['window'], s['floor']): s for s in said['stills']}

    def pic(k):
        s = stills[k]
        raw = open(os.path.join(ROOT, s['file']), 'rb').read()
        if hashlib.sha256(raw).hexdigest() != s['sha256']:
            sys.exit(f"STOPPED: {s['file']} is not the still its list names")
        return Image.open(io.BytesIO(raw)).convert('RGB')

    fx, blob = approved()
    cut = fx.crop(FIGURE_CUT)
    figure_px = FIGURE_ROWS[1] - FIGURE_ROWS[0]
    light = plan_length(FIGURE_CLASS)
    measures = {'tree': S.tree(), 'windows': {}, 'pairs': 0, 'approved': {'file': APPROVED, 'blob': blob, 'figureRows': FIGURE_ROWS, 'cut': FIGURE_CUT, 'class': FIGURE_CLASS, 'drawnL': light}}
    pairs = 0
    part1, part2 = [], []
    for w in said['windows']:
        px_l = stills[('regular', 'built', w, 'palest')]['pxPerL']
        zoom = stills[('regular', 'built', w, 'palest')]['cameraZoom']
        if floors[w]['palest']['placePx'] == floors[w]['darkest']['placePx']:
            sys.exit(f'STOPPED: {w}: the palest place and the darkest are one')
        k = light * px_l / figure_px
        fx_game = cut.resize((round(cut.width * k), round(cut.height * k)), Image.LANCZOS)
        m = measures['windows'][w] = {'pxPerL': px_l, 'zoom': zoom, 'approvedScale': k, 'approvedFigurePx': figure_px * k, 'floors': {}}
        part1.append(label(f"{S.WINDOWS[w].upper()} at 100 percent: {px_l:.2f} px a L, zoom {zoom:.2f}. The approved FX4-7 moment 2 is scaled by {k:.3f}: its figure (a Brigand Crossbowman, the plan's {light:.2f} L) stands {figure_px * k:.1f} px, the plan's {light * px_l:.1f} px", size=18, colour=S.TITLE))
        for floor in FLOORS:
            f = floors[w][floor]
            cells = []
            for body, name in BODIES.items():
                p = {mode: pic((body, mode, w, floor)) for mode in ('built', 'painted', 'bare')}
                if len({im.size for im in p.values()}) != 1:
                    sys.exit(f'STOPPED: {w}, {floor}, {body}: the stills are of {sorted({im.size for im in p.values()})}, not of one size')
                D.must_differ(p['built'], p['painted'], f'{w}, {floor}, {body}: the game\'s ice and the painted piece')
                D.must_differ(p['built'], p['bare'], f'{w}, {floor}, {body}: the game\'s ice and the body bare')
                D.must_differ(p['painted'], p['bare'], f'{w}, {floor}, {body}: the painted piece and the body bare')
                pairs += 3
                if body == 'five':
                    # the five wear five pictures: what the painted piece changes round each body, body by body
                    s = stills[(body, 'painted', w, floor)]
                    d = np.abs(np.asarray(p['painted'], dtype=np.int16) - np.asarray(p['bare'], dtype=np.int16)).max(axis=2) > 0
                    gap, x0 = s['gapL'] * px_l, s['place']['x']
                    half = round(gap / 2)
                    seen = []
                    for i in range(s['count']):
                        c = round(x0 + i * gap)
                        seen.append(np.asarray(p['painted'])[:, max(0, c - half):c + half][d[:, max(0, c - half):c + half]].tobytes())
                    if len(set(seen)) != s['count']:
                        sys.exit(f"STOPPED: {w}, {floor}: the five held bodies wear {len(set(seen))} different pictures of ice, not {s['count']}")
                    print(f"MEASURED {w}, {floor}: the five held bodies wear {len(set(seen))} different pictures of ice")
                for mode, what in MODES.items():
                    cells.append(captioned(p[mode], f'{what}: {name}'))
                if w == 'wide' and body != 'five':
                    part2.append((floor, body, p))
            cells.append(captioned(fx_game, 'APPROVED FX4-7 moment 2, a cut, at the game\'s size'))
            m['floors'][floor] = {'placePx': f['placePx'], 'luminance': f['luminance'], 'sidePx': f['sidePx']}
            part1.append(under([label(f"on the {floor} place of land 1's painted floor (at {f['placePx'][0]}, {f['placePx'][1]} of the window's still; mean linear luminance of its middle {f['luminance']:.3f})"), beside(cells)], gap=4))
    measures['pairs'] = pairs
    print(f'MEASURED {pairs} pairs of stills set side by side: each two differ')

    # the wide window at 300 percent, nearest pixel; the approved cut at 300 percent of the game's size (from its own pixels) and at its own pixels
    px_l = measures['windows']['wide']['pxPerL']
    k = light * px_l / figure_px
    fx_3 = cut.resize((round(cut.width * k * ZOOM), round(cut.height * k * ZOOM)), Image.LANCZOS)
    rows3 = []
    for floor in FLOORS:
        cells = []
        for (fl, body, p) in part2:
            if fl != floor:
                continue
            for mode, what in MODES.items():
                cells.append(captioned(big(p[mode]), f'{what}: {BODIES[body]}'))
        cells.append(captioned(fx_3, f'APPROVED FX4-7 moment 2, the same cut at {ZOOM}00 percent of the game\'s size (scaled once from its own pixels by {k * ZOOM:.3f})'))
        rows3.append(under([label(f"WIDE at {ZOOM}00 percent, nearest pixel, on the {floor} place of land 1's painted floor", size=18, colour=S.TITLE), beside(cells)], gap=4))
    own = captioned(cut, f'APPROVED FX4-7 moment 2, the same cut at its own pixels ({cut.width}x{cut.height}): {1 / k:.1f} times the game\'s size at the wide window')

    take = said['take']
    cost = said['cost']
    common = [
        "WHAT IS SET SIDE BY SIDE: the same frozen body, drawn by the game's own painter from the packed keys, standing still: under THE GAME'S ICE (src/world/bodies/ice.ts: the crystals, "
        f"{cost['shapes']['built']} shapes of code a body; BUILT, in the game today) and under THE PAINTED PIECE ({cost['shapes']['painted']} pictures a body: a cluster laid behind the body and its rim, a row of shards laid before its feet; "
        "NOT BUILT in the game: laid by the bodies' dev page alone, src/world/bodies/dev/ice-painted.ts).",
        f"NOTHING IS CUT: the painted piece is the take as it came (assets-src/body-ice/original/t1_ice.png, {take['width']}x{take['height']}, one generated working picture, NOT APPROVED, one take made), "
        f"parted in the page's memory by its empty columns into {len(take['boxes'])} pieces; which cluster and which row a body wears, and whether mirrored, goes by its id. No part.json, no frame of a pack, no file written.",
        f"THE APPROVED PICTURE: a cut of FX4-7 moment 2 (git blob {blob[:12]} of origin/main), rows and columns {FIGURE_CUT}; its figure's hood top and boot sole were read BY EYE at rows {FIGURE_ROWS[0]} and {FIGURE_ROWS[1]} (STATED, not measured: he stands in a painted scene), "
        f"and the cut is scaled so that he stands the plan's length of his class ({FIGURE_CLASS}, {light:.2f} L). It is NOT a take and NOT the game.",
        "THE FLOOR IS BUILT: land 1's painted floor as the game's own window draws it at the run's first tick (seed 20261202), cut at the palest and the darkest place of each window's still. The contact shadow and the elite's rim are the game's.",
        f"MEASURED before a sheet was written: {pairs} pairs of stills set side by side (the game's ice, the painted piece, the body bare) each differ pixel for pixel; the stills of one body in one window are of one size; the five held bodies wear five different pictures of ice in every window on both floors; the palest and the darkest place are two places.",
        "WHAT A FRESH EYE FAULTS (STATED: the painter's own look at these stills at 100 and 300 percent; no number, the comparison sets do not exist; kinds of kit/FAULTS.md). THE GAME'S ICE: flat see-through faces with a hard dark edge beside painted bodies; faint on the pale floor at 100 percent. "
        "THE PAINTED PIECE CURES THE FLAT FACES: its planes are cut and toned and read as crystal at both sizes on both floors, and its edge is a drawn blue line in the bodies' own manner, not a hard dark one. IT OPENS THREE FAULTS OF ITS OWN: (1) does not match the approved picture: a fuller, more saturated blue and solid paint, where FX4-7 moment 2 is pale, glassy and see-through with white edges and no drawn line; "
        "(2) the body does not read as HELD: it stands in its own warm colours before a cluster, nothing of the ice lies over it above the feet and it is not colder, where the game's ice pales the whole body and the approved picture lays ice and frost over it; (3) at the game's size it is the loudest thing on the floor, louder than the elite's rim, which stays whole and gold on it.",
        "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.",
    ]
    os.makedirs(PROOF, exist_ok=True)
    for f in os.listdir(PROOF):
        if f.startswith(STEM):
            os.remove(os.path.join(PROOF, f))
    sheets = [(under(part1, gap=GAP // 2), 'the four windows at 100 percent'), (under([*rows3, own], gap=GAP), f'wide at {ZOOM}00 percent, and the approved cut at its own pixels')]
    for n, (body, where) in enumerate(sheets):
        sheet = S.legend(body, f'THE ICE OF A FREEZE AS A PAINTED PIECE, shown before anything is cut, beside the game\'s ice of code and the approved FX4-7 moment 2: {where} (part {n + 1} of {len(sheets)})', common)
        name = f'{STEM}, part {n + 1} of {len(sheets)}, {where} - {sheet.width}x{sheet.height}.jpg'
        size = S.write(sheet, os.path.join(PROOF, name))
        print(f'{name}  {size} bytes')
    json.dump(measures, open(os.path.join(PROOF, 'painted-measures.json'), 'w'), indent=1)


if __name__ == '__main__':
    if len(sys.argv) > 2 and sys.argv[1] == 'floors':
        floors(sys.argv[2])
    else:
        main()
