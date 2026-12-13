#!/usr/bin/env python3
"""Makes, from each cut key (keys/), the three frames the code lays over it: the outline pair, the flash and the elite rim.

Run: python3 assets-src/body-la1-ironclad-captain/derive.py

  edge/<key>.png   the dark edge and the ivory companion just inward of it (LR323; game-plan/BALANCE-feel.md,
                   Mounted rider edge and contact shadow, and Enemy body edge and contact shadow), as one clear
                   frame of the key's own canvas, so the code lays it over the key with the same anchor.
                   The pale line is laid at the data's strength (src/data/settings.json, edge_ivory_strength,
                   0 to 1): its share of a pixel is multiplied by it; the dark edge does not move.
  flash/<key>.png  the key's own shape in white (its alpha, nothing else), for the hit flash.
  rim/<key>.png    the elite rim (LR70, as LR175 and LR202 of game-plan/LEAD-RULINGS.md draw it by code): a gold
                   line round the body with a dark line outside it, laid just outside the dark edge so that
                   neither hides the other; a frame of its own, so the code can bring it in and let it go dark.
                   Its widths are the rulings' device pixels of the upright phone, brought to this part's own
                   pixels by the plan's pixels a L of that phone: on the phone it is the rulings' width.
                   NO RIM IN A HOLE NARROWER THAN ITS TWO SIDES (row O3374, Dec 12, 2026): the rim is a
                   line ROUND the body. Where the key's shape encloses a hole so narrow that the gold of one
                   side meets the gold of the other with no clear place past the dark line (a collar's ring,
                   the gap of two leashes, a sliver at an arm), no rim is laid in that hole and the hole stays
                   open; the code lays this frame OVER the key and its edge, so nothing else would hide it.
                   A hole wide enough to hold a clear place keeps its rim, and so does a notch open to the
                   outside. The rule is the one tests/world/bodies/big/rim-holes.test.ts counts by.

No number is typed here: the widths, the colours and the contour's alpha are read from
src/world/bodies/plan-lines.json and src/world/bodies/big/plan-lines.json (each made from game-plan/ by its
plan-lines.mjs) and the size from part.json.
It ends by writing the mark's trail (the lead's mail of Dec 3, 1:30 AM MT): on each frame of part.json the word
`from`, the tool's untouched file its key was cut from (keys/index.json, `sheet`), which the pack hashes into
pack.json; and marks.json, each made file with that original's path and sha256.
THE NARROW GAPS STAY OPEN (row O3439, Dec 12, 2026; game-plan/BALANCE-feel.md l.214): no dark edge is laid in ground
bracketed by paint within the clearance (`edge_dark_L` at the part's pixels a L), by row, by column and by both
diagonals: src/world/bodies/big/dev/gaps.py, the bodies' builder's own measure. The contour, the pale line, the
flash and the keys do not move.
"""
import json, os, re, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'src', 'world', 'bodies', 'big', 'dev'))
from gaps import narrow_gaps                                         # the one measure of a narrow gap (row O3439)
LINES = json.load(open(os.path.join(ROOT, 'src/world/bodies/plan-lines.json')))['values']
LINES.update(json.load(open(os.path.join(ROOT, 'src/world/bodies/big/plan-lines.json')))['values'])
PART = json.load(open(os.path.join(HERE, 'part.json')))
PX_PER_L = PART['size']['px'] / PART['size']['L']


def value(name):
    return LINES[name]['value']


def rgb(name):
    h = value(name).lstrip('#')
    return [int(h[i:i + 2], 16) for i in (0, 2, 4)]


def strength():
    """The standing pale line's strength, 0 to 1 (the lead's ruling of Dec 4, 2026, 2:47 PM MT): the data's setting
    edge_ivory_strength, read by name. The pale band's share of a pixel is multiplied by it and nothing else moves:
    at 1 a frame is the frame as it was, at 0 no pale pixel is laid and the painting shows up to the dark edge."""
    held = json.load(open(os.path.join(ROOT, 'src/data/settings.json'))).get('edge_ivory_strength')
    if held is None:
        raise SystemExit('src/data/settings.json holds no edge_ivory_strength: the pale line cannot be laid')
    return held['value']


def band(s, lo, hi):
    """The share of a pixel inside the band lo..hi of the signed distance s (soft over one pixel)."""
    return np.clip(s - lo + 0.5, 0, 1) * np.clip(hi - s + 0.5, 0, 1)


def pack_clears():
    """The faintest alpha the pack clears from a frame before it trims it, read from the pack's own cleaner
    (pipeline/art/lib/image.mjs, cleanAlpha: alpha at or under its `lo` comes out 0), as
    src/world/bodies/big/dev/build.py reads it. The script stops where the cleaner is not written as it was
    read here."""
    text = open(os.path.join(ROOT, 'pipeline/art/lib/image.mjs')).read()
    found = re.search(r'export function cleanAlpha\(img, lo = (\d+), hi = \d+\)', text)
    if found is None:
        raise SystemExit('pipeline/art/lib/image.mjs: cleanAlpha(img, lo = ..., hi = ...) is not found: what the pack clears cannot be read')
    return int(found.group(1))


def no_rim_in_narrow_holes(m, rm, level, gold, rim_dark):
    """Clears the rim from every hole of the key narrower than the rim's two sides (row O3374), and says how many.

    `m` is the key's shape (its alpha from the plan's contour share), `rm` the rim as laid. By the rule
    tests/world/bodies/big/rim-holes.test.ts counts by, with no distance worked out: a hole is a group of pixels
    the key does not cover, joined by their sides, that reaches no side of the canvas; its gold, the pixels where
    the rim stands (from the same share) nearer its gold than its dark line; a place past the rim, a pixel of the
    hole with no rim on it that does not reach the key through rim-less pixels (the rim begins a little off the
    key, at the dark edge's outer side: that strip is no clear place). A hole with gold and no place past it holds
    no rim at all after this."""
    sides = ndimage.generate_binary_structure(2, 1)
    holes, count = ndimage.label(~m, structure=sides)
    outside = np.zeros(count + 1, bool)
    for line in (holes[0], holes[-1], holes[:, 0], holes[:, -1]):
        outside[line] = True
    laid = rm[..., 3] >= level
    colour = rm[..., :3].astype(float)
    is_gold = ~m & laid & (np.abs(colour - gold).sum(-1) < np.abs(colour - rim_dark).sum(-1))
    bare = ~m & ~laid
    strips, strip_count = ndimage.label(bare, structure=sides)
    margin = np.zeros(strip_count + 1, bool)
    margin[strips[bare & ndimage.binary_dilation(m, structure=sides)]] = True
    past = bare & ~margin[strips]
    with_gold, with_past = np.zeros(count + 1, bool), np.zeros(count + 1, bool)
    with_gold[holes[is_gold]] = True
    with_past[holes[past]] = True
    narrow = with_gold & ~with_past & ~outside
    narrow[0] = False
    rm[narrow[holes]] = 0
    return int(narrow.sum())


def main():
    inside = value('edge_dark_inside_L') * PX_PER_L
    outside = (value('edge_dark_L') - value('edge_dark_inside_L')) * PX_PER_L
    if outside > value('edge_dark_outside_max_L') * PX_PER_L + 1e-9:
        raise SystemExit('the dark edge would stand further outside than the plan allows')
    ivory = value('edge_ivory_L') * PX_PER_L
    clearance = value('edge_dark_L') * PX_PER_L                         # the plan's clearance of a narrow gap (gaps.py)
    pale_share = strength()
    level = value('edge_contour_alpha_pct') / 100 * 255
    clears = pack_clears()
    dark, pale = np.array(rgb('edge_dark_rgb'), float), np.array(rgb('edge_ivory_rgb'), float)
    to_px = PX_PER_L / value('phone_px_per_L')
    gold_w, rim_dark_w = value('elite_rim_gold_px') * to_px, value('elite_rim_dark_px') * to_px
    gold, rim_dark = np.array(rgb('elite_rim_gold_rgb'), float), np.array(rgb('elite_rim_dark_rgb'), float)
    for sub in ('edge', 'flash', 'rim'):
        os.makedirs(os.path.join(HERE, sub), exist_ok=True)
    names = sorted(n[:-4] for n in os.listdir(os.path.join(HERE, 'keys')) if n.endswith('.png'))
    opened = 0
    for name in names:
        im = np.array(Image.open(os.path.join(HERE, 'keys', name + '.png')).convert('RGBA'))
        a = im[..., 3].astype(float)
        m = a >= level
        # the signed distance to the contour in pixels: above 0 inside the paint
        s = np.where(m, ndimage.distance_transform_edt(m) - 0.5, -(ndimage.distance_transform_edt(~m) - 0.5))
        cd, ci = band(s, -outside, inside), band(s, inside, inside + ivory) * pale_share
        cd = np.where(narrow_gaps(m, clearance), 0, cd)                 # a narrow gap stays open: no dark edge in it
        total = np.clip(cd + ci, 0, 1)
        out = np.zeros_like(im)
        w = np.maximum(cd + ci, 1e-9)[..., None]
        out[..., :3] = np.round((dark * cd[..., None] + pale * ci[..., None]) / w).astype(np.uint8)
        out[..., 3] = np.round(total * 255).astype(np.uint8)
        # NO PIXEL THE PACK CLEARS IS LAID (row O3330, Dec 12, 2026; build.py's rule since Dec 6): a band whose
        # width falls a hair past a whole pixel ends in a ring one pixel wide of a faint alpha; the pack clears
        # it before it trims, so the file would reach a pixel farther than the sheet.
        out[out[..., 3] <= clears] = 0
        if out[0].any() or out[-1].any() or out[:, 0].any() or out[:, -1].any():
            raise SystemExit(f'{name}: the edge touches the canvas; the canvas of keys.json is too small')
        Image.fromarray(out, 'RGBA').save(os.path.join(HERE, 'edge', name + '.png'), optimize=True)
        # the elite rim: gold from the dark edge's outer side outward, then its dark line
        cg, ck = band(s, -outside - gold_w, -outside), band(s, -outside - gold_w - rim_dark_w, -outside - gold_w)
        rm = np.zeros_like(im)
        wr = np.maximum(cg + ck, 1e-9)[..., None]
        rm[..., :3] = np.round((gold * cg[..., None] + rim_dark * ck[..., None]) / wr).astype(np.uint8)
        rm[..., 3] = np.round(np.clip(cg + ck, 0, 1) * 255).astype(np.uint8)
        rm[rm[..., 3] <= clears] = 0
        opened += no_rim_in_narrow_holes(m, rm, level, gold, rim_dark)
        if rm[0].any() or rm[-1].any() or rm[:, 0].any() or rm[:, -1].any():
            raise SystemExit(f'{name}: the rim touches the canvas; the canvas of keys.json is too small')
        Image.fromarray(rm, 'RGBA').save(os.path.join(HERE, 'rim', name + '.png'), optimize=True)
        fl = np.zeros_like(im)
        fl[..., :3] = 255
        fl[..., 3] = im[..., 3]
        fl[fl[..., 3] == 0] = 0
        Image.fromarray(fl, 'RGBA').save(os.path.join(HERE, 'flash', name + '.png'), optimize=True)
    trail(names)
    print(f'{len(names)} keys: edge/, flash/ and rim/ written, no rim laid in {opened} narrow holes (rim {gold_w:.2f} px gold and {rim_dark_w:.2f} px dark; edge {outside:.2f} px outside, {inside:.2f} inside, {ivory:.2f} ivory at {PX_PER_L:.1f} px a L, the pale line at strength {pale_share})')


def trail(names):
    """Each made file's original: `from` on the frames of part.json, and marks.json (path and sha256)."""
    import hashlib
    index = json.load(open(os.path.join(HERE, 'keys', 'index.json')))['keys']
    part_dir = os.path.relpath(HERE, ROOT).replace(os.sep, '/')
    marks = {}
    for name in names:
        sheet = index[name]['sheet']
        sha = hashlib.sha256(open(os.path.join(HERE, sheet), 'rb').read()).hexdigest()
        if sha != index[name]['sheetSha256']:
            raise SystemExit(f'{name}: {sheet} is not the file keys/index.json names (sha256 differs)')
        for sub in ('keys', 'edge', 'flash', 'rim'):
            marks[f'{part_dir}/{sub}/{name}.png'] = {'original': f'{part_dir}/{sheet}', 'sha256': sha}
    for frame in PART['frames']:
        key = os.path.basename(frame['file'])[:-4]
        frame['from'] = index[key]['sheet']
    with open(os.path.join(HERE, 'part.json'), 'w') as f:
        json.dump(PART, f, indent=2)
        f.write('\n')
    with open(os.path.join(HERE, 'marks.json'), 'w') as f:
        json.dump({'made_by': ['cut-keys.py', 'derive.py'], 'files': marks}, f, indent=1)
        f.write('\n')


if __name__ == '__main__':
    main()
