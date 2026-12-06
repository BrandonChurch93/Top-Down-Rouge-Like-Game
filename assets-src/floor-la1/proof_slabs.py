#!/usr/bin/env python3
"""assets-src/floor-la1/proof_slabs.py: NO LOOSE PAVING BY A PILLAR'S FOOT, before and after, in two windows (the lead's
ruling of Dec 6, 2026, 5:20 AM MT, on the sheet of a pillar against a crowd at the closer view, its fault 4: "THE SLABS
BY THE PILLAR that read as a fallen piece: YOURS, a T52 row, red first, by the lay's code alone (the pack does not move,
0 bytes): no loose paving slab of the pillar's stone colour is laid nearer a pillar's foot than the pillar's own height;
one sheet before and after in two windows."; and its point 6: "next time one ride for both stills of a row, and each
still's own pixels a length in its label").

  node tests/world/floors/dev/courtyard-still.mjs --windows ipad,phoneUpright --crowd closer --before --out out/work/floors/slabs
  git rev-parse HEAD > out/work/floors/slabs/TREE.txt
  python3 assets-src/floor-la1/proof_slabs.py out/work/floors/slabs "<main, in words>" "<a fresh eye would fault>" "<what is seen>"

The stills are the floors' dev page's (tests/world/floors/dev/courtyard.ts): a run of the real rules at the first land's
first Walled Courtyard, at the data's own start of the view, ridden by the page's own rider (no committed replay), the
packs through the app's door, the build's own scene and painters; no interface. ONE RIDE for the stills of both lays: at
the ride's last tick the page draws the state as the game lays it now (AFTER), then the same state with the game's own
ground painter handed the ground's item without the legal ground it carries (BEFORE: on a ground walled on four sides
that is the lay with no feet, picture for picture the lay of before; tests/world/floors/pillar-slabs.test.ts holds the
painter to it), each as the whole still and as the bare field.
No picture is generated here. This script changes no pixel of a still; the JPEG's own loss is the page's.

IT PROVES BEFORE IT WRITES, for each window, ON THE STILLS (PNG):
  - each of the four stills is the picture its FACTS name (sha256), and the four are of one tick;
  - BEFORE and AFTER differ px for px, as the whole still and as the bare field;
  - ONE STATE: every px in which the two whole stills differ is a px in which the two bare fields differ (no body, no
    pillar and no mark stands otherwise in the one than in the other);
  - THE PILLAR AS DRAWN (the px in which "the pillars alone" is not "the bare field", about its foot) stands over the
    foot the state gives; ITS HEIGHT IS MEASURED ON THE STILL, and that height is THE BOUND of this sheet;
  - THE PLACE OF WHAT WENT: of the px in which the bare fields differ, the one nearest the foot lies nearer than the bound;
  - THE SLAB'S STONE, read from the six paving pieces themselves (the lighter half of their px: at least as light, and
    at least as blue as nine tenths of that half): BEFORE, a patch of it at least SLAB_L2 large lies within the bound of
    the foot on the bare field; AFTER, none does.
It writes proof/slabs-sheet.json."""
import hashlib, json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'walls-la1'))
import proof25 as p25  # noqa: E402
import proof35 as p35  # noqa: E402

WINDOWS = {'wide': 'THE WIDE WINDOW 1920x1080', 'ipad': 'THE IPAD 2048x1536', 'phoneUpright': 'THE UPRIGHT PHONE 1179x2556', 'phoneSideways': 'THE SIDEWAYS PHONE 2556x1179'}
MODELS = {'the pillar': 'gpt_image_2_6_flare', 'the base tile of the grass': 'gpt_image_2_6_sunburst', 'the paving and the worn earth': 'gpt_image_2_6_flare'}
TAKES = 'floor reference 2 made, 1 in use; base 10, 1; decals 6, 3; earth 7, 1; drifts 2, 0; pillar reference 1, 1; pillar sheet 2, 1; none approved'
PAVING = ('paving_a', 'paving_b', 'paving_c', 'paving_d', 'paving_e', 'paving_f')
# The script's own frames and bounds, in L or as shares: none a number of the game.
SEEK = (1.5, 2.6, 0.9)             # side, up, down of the foot: the box the pillar as drawn is looked for in (no other pillar in it)
PANEL = (2.9, 2.5, 1.5)            # the 100 percent panel, about the foot
OFF_L = 0.05                       # the middle of the drawn box from the foot the state gives
SLAB_L2 = 0.02                     # a patch of the slab's stone this large is a slab's face (a face of the six pieces is larger; a flower is smaller)
SOLID = 128                        # a px of a paving piece at least this solid is read for its colour
LIGHTER, AS_BLUE = 50, 10          # the lighter half of the pieces' px; as blue as nine tenths of that half
BOUND, WENT = (190, 30, 60), (30, 60, 200)


def read(path):
    return np.asarray(Image.open(os.path.join(ROOT, path)).convert('RGB')).astype(np.int16)


def differs(a, b):
    return np.abs(a - b).max(axis=2) > 0


def stone():
    """The slab's stone, from the six paving pieces as the pack takes them: how light and how blue its lighter half is."""
    px = []
    for name in PAVING:
        im = np.asarray(Image.open(os.path.join(HERE, name + '.png')).convert('RGBA')).astype(np.int16)
        px.append(im[im[..., 3] >= SOLID][:, :3])
    px = np.concatenate(px)
    light = px.sum(axis=1) / 3
    at_least = float(np.percentile(light, LIGHTER))
    blue = float(np.percentile(px[light >= at_least][:, 2], AS_BLUE))
    return at_least, blue


def largest(mask):
    lab, n = ndimage.label(mask)
    return 0 if n == 0 else int(np.bincount(lab.ravel())[1:].max())


def one(facts, window, light, blue):
    stills = [s for s in facts['stills'] if s['window'] == window]
    f = next(s for s in stills if s['kind'] == 'through the door')
    named = {s['kind']: s for s in stills}
    four = {'after': f, 'after_bare': named['part: bare'], 'before': named['the ground as it lay before: whole'], 'before_bare': named['the ground as it lay before: bare']}
    for k, s in four.items():
        assert hashlib.sha256(open(os.path.join(ROOT, s['file']), 'rb').read()).hexdigest() == s['sha256'], (window, k, 'the still is not the picture the facts name')
        assert s['tick'] == f['tick'], (window, k, 'the still is of another tick')
    after, after_bare, before, before_bare = (read(four[k]['file']) for k in ('after', 'after_bare', 'before', 'before_bare'))
    pillars = read(named['part: pillars']['file'])
    view = f['view']
    px = after.shape[1] / view['w']
    p = next(q for q in f['pillars'] if q['id'] == f['crowd']['pillar'])
    x = after.shape[1] / 2 + (p['x'] - view['x']) * px
    y = after.shape[0] / 2 + (p['y'] - view['y']) * px
    # BEFORE and AFTER differ; one state
    whole_d, bare_d = differs(before, after), differs(before_bare, after_bare)
    assert int(whole_d.sum()) > 0 and int(bare_d.sum()) > 0, (window, 'before and after are equal px for px')
    assert not bool((whole_d & ~bare_d).any()), (window, 'the whole stills differ where the bare fields do not: not one state')
    # the pillar as drawn, its height on the still
    x0, y0 = round(x - SEEK[0] * px), round(y - SEEK[1] * px)
    x1, y1 = round(x + SEEK[0] * px), round(y + SEEK[2] * px)
    assert x0 >= 0 and y0 >= 0 and x1 <= after.shape[1] and y1 <= after.shape[0], (window, 'the pillar is not whole in the still')
    ys, xs = np.nonzero(differs(pillars, after_bare)[y0:y1, x0:x1])
    left, right, top, bottom = int(xs.min()) + x0, int(xs.max()) + x0, int(ys.min()) + y0, int(ys.max()) + y0
    assert left > x0 and right < x1 - 1 and top > y0 and bottom < y1 - 1, (window, 'the pillar as drawn touches the box it is looked for in')
    off = (left + right) / 2 - x
    assert abs(off) <= OFF_L * px, (window, 'the pillar as drawn stands beside the foot the state gives', off)
    assert top < y < bottom, (window, 'the foot the state gives is not inside the rows of the pillar as drawn')
    high = bottom - top + 1
    # the place of what went
    yy, xx = np.mgrid[0:after.shape[0], 0:after.shape[1]]
    far = np.hypot(xx - x, yy - y)
    nearest = float(far[bare_d].min())
    assert nearest < high, (window, 'what went did not lie within the bound', nearest, high)
    gy, gx = np.nonzero(bare_d)
    went = [int(gx.min()), int(gy.min()), int(gx.max()), int(gy.max())]
    # the slab's stone within the bound, on the bare fields
    within = far < high
    is_stone = lambda im: (im[..., 2] >= blue) & (im.sum(axis=2) / 3 >= light)
    slab_px = SLAB_L2 * px * px
    b_in, a_in = is_stone(before_bare) & within, is_stone(after_bare) & within
    b_big, a_big = largest(b_in), largest(a_in)
    assert b_big >= slab_px, (window, 'before, no patch of the slab\'s stone lies within the bound', b_big, slab_px)
    assert a_big < slab_px, (window, 'after, a patch of the slab\'s stone lies within the bound', a_big, slab_px)
    got = {'tick': f['tick'], 'clock_s': round(f['clockS'], 2), 'the_view': view, 'px_a_L': round(px, 2), 'the_foot_the_state_gives_px': [round(x, 1), round(y, 1)],
           'the_pillar_as_drawn_box': [left, top, right, bottom], 'the_pillar_as_drawn_high_px': high, 'the_pillar_as_drawn_high_L': round(high / px, 3), 'its_middle_beside_the_foot_px': round(off, 1),
           'the_whole_stills_differ_px': int(whole_d.sum()), 'the_bare_fields_differ_px': int(bare_d.sum()), 'what_went_box': went,
           'what_went_nearest_the_foot_px': round(nearest, 1), 'what_went_nearest_the_foot_L': round(nearest / px, 3),
           'a_slabs_face_is_at_least_px': round(slab_px, 1), 'the_slabs_stone_within_the_bound_before_px': int(b_in.sum()), 'its_largest_patch_before_px': b_big,
           'the_slabs_stone_within_the_bound_after_px': int(a_in.sum()), 'its_largest_patch_after_px': a_big,
           'stills': {k: {'file': s['file'], 'sha256': s['sha256']} for k, s in four.items()}, 'enemies': f['bodies']}
    cut = (max(round(x - PANEL[0] * px), 0), max(round(y - PANEL[1] * px), 0), min(round(x + PANEL[0] * px), after.shape[1]), min(round(y + PANEL[2] * px), after.shape[0]))
    panels = {k: Image.open(os.path.join(ROOT, s['file'])).convert('RGB').crop(cut) for k, s in four.items()}
    bound = [round(x - high) - cut[0], round(x + high) - cut[0]]
    bound = [c for c in bound if 0 <= c < cut[2] - cut[0]]
    gone = [went[0] - cut[0], went[2] - cut[0]]
    return got, panels, bound, gone


def main():
    stills_dir, main_said, fault, seen = sys.argv[1:5]
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    tree = open(os.path.join(ROOT, stills_dir, 'TREE.txt')).read().strip()
    facts = json.load(open(os.path.join(ROOT, stills_dir, 'FACTS.json')))
    start = p25.setting('field_zoom_start')
    light, blue = stone()
    windows = [w for w in WINDOWS if any(s['window'] == w for s in facts['stills'])]
    numbers = {'made': 'python3 assets-src/floor-la1/proof_slabs.py', 'tree': here, 'the_stills_tree': tree, 'main': main_said, 'the_datas_start_of_the_view': start, 'seed': facts['seed'], 'the_stills_made_by': facts['made'] + ' --before',
               'the_slabs_stone': {'read_from': [n + '.png' for n in PAVING], 'at_least_as_light_as': round(light, 2), 'at_least_as_blue_as': round(blue, 2), 'a_slabs_face_is_at_least_L2': SLAB_L2},
               'windows': {}, 'pages': [], 'fault': fault, 'seen': seen}
    rows = {}
    for w in windows:
        rows[w] = one(facts, w, light, blue)
        numbers['windows'][w] = rows[w][0]
        for a, b in (('before', 'after'), ('before_bare', 'after_bare')):
            assert not np.array_equal(np.asarray(rows[w][1][a]), np.asarray(rows[w][1][b])), (w, 'two panels of a row are equal')

    def said(w):
        r = numbers['windows'][w]
        return (f"{WINDOWS[w]}, tick {r['tick']} ({r['clock_s']} s), {r['px_a_L']} px a L: the pillar as drawn is {r['the_pillar_as_drawn_high_px']} px high ({r['the_pillar_as_drawn_high_L']} L), THE BOUND; "
                f"the two whole stills differ in {r['the_whole_stills_differ_px']:,} px, the two bare fields in {r['the_bare_fields_differ_px']:,}, and the first lie all among the second; "
                f"what went lay {r['what_went_nearest_the_foot_px']} px ({r['what_went_nearest_the_foot_L']} L) from the foot at its nearest; "
                f"the slab's stone within the bound on the bare field: BEFORE {r['the_slabs_stone_within_the_bound_before_px']:,} px, its largest patch {r['its_largest_patch_before_px']:,} px; "
                f"AFTER {r['the_slabs_stone_within_the_bound_after_px']:,} px, its largest patch {r['its_largest_patch_after_px']} px (a slab's face is at least {r['a_slabs_face_is_at_least_px']} px here).")

    legend = [
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
        ('WHAT THIS IS', "NO LOOSE PAVING BY A PILLAR'S FOOT, before and after, at the Walled Courtyard (LA1.3, pillar 0), in two windows at the data's own start of the view. The lead's ruling of Dec 6, 2026, 5:20 AM MT, on the sheet of a pillar against a crowd at the closer view: "
         "\"no loose paving slab of the pillar's stone colour is laid nearer a pillar's foot than the pillar's own height\". BY THE LAY'S CODE ALONE (src/world/floors/layout.ts, feetOf): no take was made, no picture is changed and the pack does not move. "
         "Of the Courtyard's paving groups, six go at the word high (with three patches of wear under them), by five of the eight pillars; every other picture of the floor lies where it lay (tests/world/floors/pillar-slabs.test.ts)."),
        ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', "THE PILLAR, THE GRASS, THE PAVING AND THE WORN EARTH ARE CUT BY SCRIPT (assets-src/floor-la1/make.py) FROM TAKES, generated; the takes' bytes are untouched. The models: " + '; '.join(f"{k}: {v}" for k, v in MODELS.items())
         + f". Takes made and in use: {TAKES}. BY CODE: where each piece lies (src/world/floors/). The bodies, the knight and the effects are of other parts."),
        ('THE TREE AND THE RIDE', f"THE STILLS WERE MADE ON THE TREE {tree} ({main_said}); the data's start of the view there: {start}. This script ran on the tree {here}. ONE RIDE FOR BOTH STILLS OF A ROW: the dev page's own ride of the real rules by inputs alone, seed {facts['seed']}, "
         "by the way of tests/world/floors/dev/courtyard-crowd-closer.json (no committed replay); at its last tick the page draws the state as the game lays it now (AFTER) and the same state with the game's own ground painter handed the ground's item without its legal ground (BEFORE: the lay with no feet). "
         f"A dev page on the build's own scene and painters, the packs through the app's door, no interface; each still is drawn at the whole tick by the page's own scene, not window.game.draw(). Chrome {facts['browser']}, drawing {facts['drawing']}."),
        ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG)', "For each window: the four stills are the pictures their FACTS name and are of one tick; BEFORE and AFTER are not equal px for px, as the whole still and as the bare field; every px in which the whole stills differ is one in which the bare fields differ (one state); "
         "the pillar as drawn stands over the foot the state gives, and its height on the still is the bound; the px that went nearest the foot lies within the bound; "
         f"the slab's stone is read from the six paving pieces themselves (a px at least {round(light, 1)} light in the mean of its three channels and at least {round(blue, 1)} blue: the lighter half of the pieces' px, and as blue as nine tenths of that half), "
         f"and a patch of it of {SLAB_L2} L by L or more lies within the bound BEFORE and none AFTER (asserted). " + ' '.join(said(w) for w in windows)),
        ('THE MARGINS', "Every panel is the still at 100 percent, not scaled, cut about the pillar's foot by one frame in L. The red ticks over a panel: the bound along x, the foot's column less and more the pillar's height as drawn. The blue ticks under a BEFORE panel: the first and the last column of what went."),
        ('WHAT IS SEEN', seen),
    ]
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved."
    p35.OUT = os.path.join(HERE, 'proof')
    for old in os.listdir(p35.OUT):
        if 'No loose paving by the foot of a pillar' in old: os.remove(os.path.join(p35.OUT, old))
    blocks = []
    for w in windows:
        r, panels, bound, gone = rows[w]
        over = [(bound, BOUND, False)]
        blocks.append((f"{WINDOWS[w]}: the still at 100 percent, {r['px_a_L']} px a L, tick {r['tick']}",
                       [[(f"BEFORE: the ground as it lay, {r['px_a_L']} px a L", panels['before'], over + [(gone, WENT, True)]), (f"AFTER: the paving keeps off the pillar's foot, {r['px_a_L']} px a L", panels['after'], over)]]))
        blocks.append((f"{WINDOWS[w]}: the bare field of the same tick at 100 percent, {r['px_a_L']} px a L",
                       [[(f"BEFORE, the bare field: the slab's stone within the bound {r['the_slabs_stone_within_the_bound_before_px']:,} px, {r['px_a_L']} px a L", panels['before_bare'], over + [(gone, WENT, True)]),
                         (f"AFTER, the bare field: the slab's stone within the bound {r['the_slabs_stone_within_the_bound_after_px']:,} px, {r['px_a_L']} px a L", panels['after_bare'], over)]]))
    title = f"Dusk Knight - Working - No loose paving by the foot of a pillar, before and after, LA1.3 at the closer view, the iPad and the upright phone, {main_said}"
    p35.page(title, under, legend, blocks, title, numbers)
    json.dump(numbers, open(os.path.join(p35.OUT, 'slabs-sheet.json'), 'w'), indent=1)
    for w in windows: print(said(w))


if __name__ == '__main__':
    main()
