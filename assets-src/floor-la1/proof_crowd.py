#!/usr/bin/env python3
"""assets-src/floor-la1/proof_crowd.py: a pillar of the Walled Courtyard against a crowd at game size, in the
four judged windows (work/OWED.md, row O343), as one JPEG of quality 92 into assets-src/floor-la1/proof/.

  node tests/world/floors/dev/courtyard-still.mjs --crowd --out out/work/floors/courtyard-crowd
  python3 assets-src/floor-la1/proof_crowd.py --stills out/work/floors/courtyard-crowd --rev <the tree's full sha> --tree "<the tree in words>"

The stills are the floors' own (tests/world/floors/dev/courtyard.ts: a run of the real rules at the first
land's first Walled Courtyard, ridden by the page's own rider on the way of courtyard-crowd.json, the packs
through the app's door); no committed replay is ridden. No picture is generated here and no pixel of a still
is changed in the two cuts of each row. The third picture of a row is this script's MEASURE on drawn
pictures of the same state (the still script's parts: the bare field, the pillars alone, the bodies that
stand higher on the screen than the pillar's foot, those that stand lower):

  the pillar as drawn   = the pixels in which "the pillars alone" is not "the bare field", about its foot
  covered by a body     = of those, the pixels in which "the higher bodies" (or "the lower") is not "the
                          pillars alone"

Before the sheet is written the script PROVES, and stops where one does not hold: the still is not the
pillars alone pixel for pixel (a crowd is drawn); the pillars alone is not the bare field (a pillar is
drawn); the pillar as drawn stands where the state says (the middle of its drawn box over the foot the
state gives, within DRAWN_OFF_PX; the foot's line inside its rows); the still is the picture the facts name
(its sha256). Every size below is the proof's own frame or its own measure, no number of the game.
"""
import hashlib, json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
STILLS = sys.argv[sys.argv.index('--stills') + 1]
REV = sys.argv[sys.argv.index('--rev') + 1]
TREE = sys.argv[sys.argv.index('--tree') + 1]
QUALITY, MOST = 92, 3_000_000
PALE = (219, 212, 206)
INK = (20, 20, 20)
WINDOWS = (('wide', 'the wide window'), ('ipad', 'the iPad'), ('phoneUpright', 'the upright phone'), ('phoneSideways', 'the sideways phone'))
# The wide cut about the pillar's foot and the near cut, in L: the proof's own frames.
WIDE_SIDE_L, WIDE_UP_L, WIDE_DOWN_L = 3.4, 3.0, 2.4
NEAR_SIDE_L, NEAR_UP_L, NEAR_DOWN_L = 1.2, 1.9, 0.6
# The box in which the pillar as drawn is looked for, about its foot, in L (it holds no other pillar).
SEEK_SIDE_L, SEEK_UP_L, SEEK_DOWN_L = 1.5, 2.6, 0.9
TIMES = 3
# How far the middle of the pillar's drawn box may lie from the foot the state gives, in px of the still.
DRAWN_OFF_PX = 4
HIGHER, LOWER, BOTH = (255, 0, 200), (0, 215, 255), (255, 255, 255)
SUBJECT = 'kit/02-SUBJECT.md l.82'

def font(size):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(p): return ImageFont.truetype(p, size)
    return ImageFont.load_default()

def read(path):
    return np.asarray(Image.open(os.path.join(ROOT, path)).convert('RGB')).astype(np.int16)

def differs(a, b):
    return np.abs(a - b).max(axis=2) > 0

def box(x, y, px, side, up, down):
    return (round(x - side * px), round(y - up * px), round(x + side * px), round(y + down * px))

def row_of(facts, window, said):
    stills = [s for s in facts['stills'] if s['window'] == window]
    f = next(s for s in stills if s['kind'] == 'through the door')
    part = {s['kind'].split(': ')[1]: s['file'] for s in stills if s['kind'].startswith('part: ')}
    assert hashlib.sha256(open(os.path.join(ROOT, f['file']), 'rb').read()).hexdigest() == f['sha256'], f'{window}: the still is not the picture the facts name'
    whole, bare, pillars, higher, lower = read(f['file']), read(part['bare']), read(part['pillars']), read(part['higher']), read(part['lower'])
    view = f['view']
    px = whole.shape[1] / view['w']
    p = next(q for q in f['pillars'] if q['id'] == f['crowd']['pillar'])
    x = whole.shape[1] / 2 + (p['x'] - view['x']) * px
    y = whole.shape[0] / 2 + (p['y'] - view['y']) * px
    # PROVED before anything is laid: a crowd is drawn, a pillar is drawn
    crowd_px = int(differs(whole, pillars).sum())
    assert crowd_px > 0, f'{window}: the still is the pillars alone pixel for pixel: no body is drawn'
    assert int(differs(pillars, bare).sum()) > 0, f'{window}: the pillars alone is the bare field pixel for pixel: no pillar is drawn'
    x0, y0, x1, y1 = box(x, y, px, SEEK_SIDE_L, SEEK_UP_L, SEEK_DOWN_L)
    assert x0 >= 0 and y0 >= 0 and x1 <= whole.shape[1] and y1 <= whole.shape[0], f'{window}: the pillar is not whole in the still'
    seek = (slice(y0, y1), slice(x0, x1))
    drawn = differs(pillars, bare)[seek]
    ys, xs = np.nonzero(drawn)
    left, right, top, bottom = int(xs.min()) + x0, int(xs.max()) + x0, int(ys.min()) + y0, int(ys.max()) + y0
    # PROVED: the pillar as drawn stands where the state says it stands
    off = (left + right) / 2 - x
    assert abs(off) <= DRAWN_OFF_PX, f'{window}: the pillar as drawn stands {off:.1f} px beside the foot the state gives'
    assert top < y < bottom, f'{window}: the foot the state gives ({y:.1f}) is not inside the rows of the pillar as drawn ({top} to {bottom})'
    by_higher = differs(higher, pillars)[seek] & drawn
    by_lower = differs(lower, pillars)[seek] & drawn
    by_whole = differs(whole, pillars)[seek] & drawn
    # the measure's picture: the pillars alone, darkened, the covered pixels of the pillar painted
    shown = (pillars[seek].astype(np.float32) * 0.45).astype(np.uint8)
    shown[drawn] = pillars[seek][drawn].astype(np.uint8)
    shown[by_lower] = LOWER
    shown[by_higher] = HIGHER
    shown[by_higher & by_lower] = BOTH
    nx0, ny0, nx1, ny1 = box(x, y, px, NEAR_SIDE_L, NEAR_UP_L, NEAR_DOWN_L)
    measure = Image.fromarray(shown).crop((nx0 - x0, ny0 - y0, nx1 - x0, ny1 - y0))
    still = Image.open(os.path.join(ROOT, f['file'])).convert('RGB')
    # the wide cut ends at the still's own edge where the pillar stands near it: no pixel is made up
    wx0, wy0, wx1, wy1 = box(x, y, px, WIDE_SIDE_L, WIDE_UP_L, WIDE_DOWN_L)
    wide = still.crop((max(wx0, 0), max(wy0, 0), min(wx1, still.width), min(wy1, still.height)))
    near = still.crop((nx0, ny0, nx1, ny1))
    c = f['crowd']
    got = {
        'window': window, 'file': f['file'], 'sha256': f['sha256'], 'pxPerL': px, 'tick': f['tick'], 'clockS': f['clockS'],
        'foot': [round(x, 1), round(y, 1)], 'drawnBox': [left, top, right, bottom], 'drawnOffPx': round(off, 1),
        'pillarPx': int(drawn.sum()), 'coveredByHigher': int(by_higher.sum()), 'coveredByLower': int(by_lower.sum()), 'coveredInTheStill': int(by_whole.sum()),
        'crowdPx': crowd_px, 'crowd': c,
    }
    lines = [
        f'{said}, {still.width}x{still.height}, {px:.4g} px a L: {f["level"]}, seed {f["seed"]}, tick {f["tick"]} ({f["clockS"]:.2f} s of the rules\' clock), {f["bodies"]} enemies, {c["inView"]} in view; within {facts["way"]["reachL"]:g} L of pillar {c["pillar"]}: {c["within"]} ({c["left"]} left, {c["right"]} right, {c["under"]} higher on the screen than its foot, {c["over"]} lower), the nearest {c["nearestL"]:.2f} L.',
        f'MEASURED on the drawn pictures: the pillar as drawn {got["pillarPx"]:,} px, its box x {left} to {right}, y {top} to {bottom}; the middle of the box {off:+.1f} px beside the foot the state gives ({x:.1f}, {y:.1f}).',
        f'Bodies that stand HIGHER than its foot cover {got["coveredByHigher"]:,} px of it (magenta), bodies that stand lower {got["coveredByLower"]:,} px (blue); in the still {got["coveredInTheStill"]:,} px of it lie under a body.' + (' The left cut ends at the still\'s own edge.' if wide.size != (wx1 - wx0, wy1 - wy0) else ''),
    ]
    return got, lines, wide, near.resize((near.width * TIMES, near.height * TIMES), Image.NEAREST), measure.resize((measure.width * TIMES, measure.height * TIMES), Image.NEAREST)

def main():
    facts = json.load(open(os.path.join(ROOT, STILLS, 'FACTS.json')))
    rows = [row_of(facts, window, said) for window, said in WINDOWS]
    way = facts['way']
    head = [
        ('Dusk Knight: a pillar against a crowd at game size. The Walled Courtyard (LA1.3), pillar 0, in the four judged windows (work/OWED.md, row O343).', 17),
        (f'The floors\' OWN ride of the real rules, no committed replay: seed {facts["seed"]}; toward the pillar, then a ring of {way["ring"]["radiusL"]:g} L whose middle lies {way["ring"]["offL"]["x"]:g} L beside it, until {way["atLeast"]} bodies or more stand within {way["reachL"]:g} L of it, {way["eachSide"]} or more on each of its four sides', 13),
        ('(tests/world/floors/dev/courtyard-crowd.json; tests/world/floors/courtyard.test.ts rides the same way with no browser). A dev page, on the build\'s own scene and render path, the packs through the app\'s door; nothing in the game is changed.', 13),
        (f'The tree: {REV} ({TREE}).', 13),
        (f'Made by: {facts["made"]}; then assets-src/floor-la1/proof_crowd.py. The browser {facts["browser"]}, drawing: {facts["drawing"]}.', 13),
        (f'Each row: LEFT, the still cut about the pillar at 100 percent, no pixel changed. MIDDLE, the same still at {TIMES * 100} percent, each pixel {TIMES} times. RIGHT, by script, a MEASURE and no still: the pillars drawn alone from the same state, the pillar as drawn at its', 13),
        (f'own colours and the rest darkened, with each of its pixels that a body covers painted over: magenta where the body stands HIGHER on the screen than the pillar\'s foot, blue where it stands lower, white where both do. By the order of {SUBJECT}', 13),
        ('("everything that stands is sorted by its ground anchor, so a body lower on the screen is drawn over one higher up") a pillar that stands would hide the bodies behind it: no magenta. The scene lays every solid under every body (src/scenes/level/model.ts l.1211, its own PICK:', 13),
        ('"a flat foot is the reading that hides nothing until the painted props come with their own height"). The pillar is painted with its own height now.', 13),
        ('PROVED by the script before the sheet was written, for every row: the still is not the pillars alone, and the pillars alone is not the bare field, pixel for pixel; the pillar as drawn stands over the foot the state gives; the still is the file the facts name.', 13),
        ('No picture was generated for this sheet and no take made. The pillar\'s three frames are a take of earlier (its sheet: 2 takes made, 1 kept, the second in use; WORKING, not approved); every other picture is the pack\'s as it stands.', 13),
        ('A FRESH EYE WOULD FAULT: 1. a body that stands behind the pillar is drawn across its edge and its top (parts pass through each other); none is ever hidden by it, so the pillar reads as a picture on the floor and not as a thing that stands.', 13),
        ('2. The pillar\'s stone is paler, pinker and cleaner than the ground it stands on and than the bodies beside it; it does not sit in LA1\'s browns (does not match the approved picture). 3. Its outline is a thin brown line where every body wears a heavy', 13),
        ('dark line and a pale rim: two ways of drawing an edge side by side. 4. Its shadow is so faint that it stands on the grass with no weight. 5. Where two pillars are in view, the same yellow flower stands left and the same violet spray right of both.', 13),
        ('6. Not the floors\': the crowd is one body in one pose many times, laid over itself into a mass; the bodies cast no shadow either.', 13),
        ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.', 13),
    ]
    pad, gap = 14, 8
    head_h = sum(size + 7 for _, size in head) + gap
    label_h = 3 * 19 + 4
    width = pad + max(w.width + pad + n.width + pad + m.width for _, _, w, n, m in rows) + pad
    width = max(width, 1880)
    height = pad + head_h + sum(label_h + max(w.height, n.height, m.height) + pad for _, _, w, n, m in rows)
    out = Image.new('RGB', (width, height), PALE)
    d = ImageDraw.Draw(out)
    y = pad
    for text, size in head:
        d.text((pad, y), text, fill=INK, font=font(size)); y += size + 7
    y += gap
    for got, lines, wide, near, measure in rows:
        for i, text in enumerate(lines): d.text((pad, y + i * 19), text, fill=INK, font=font(13))
        y += label_h
        x = pad
        for im in (wide, near, measure):
            out.paste(im, (x, y)); x += im.width + pad
        y += max(wide.height, near.height, measure.height) + pad
    name = f'Dusk Knight - A pillar against a crowd at game size, LA1.3 pillar 0, four windows, {REV[:8]} - {out.width}x{out.height}.jpg'
    path = os.path.join(HERE, 'proof', name)
    out.save(path, 'JPEG', quality=QUALITY)
    size = os.path.getsize(path)
    assert size <= MOST, f'{name} is {size} bytes, over 3 MB'
    print(name, size, 'bytes')
    print(json.dumps([got for got, *_ in rows], indent=1))

main()
