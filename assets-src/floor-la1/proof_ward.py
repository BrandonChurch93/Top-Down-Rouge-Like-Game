#!/usr/bin/env python3
"""assets-src/floor-la1/proof_ward.py: THE LORD'S WARD OF FLAGSTONES, A FIRST WORKING LOOK BY SCRIPT, NO TAKE (row
O1565, fault (10); the lead's kp129 (b) of Dec 13, 2026, 5:23 AM MT: "THE LORDS WARD OF FLAGSTONES HAS AN OWNER: THE
FLOORS BUILDER ... the ward is yours, a working look in your own order (rule 24), the bounds of idle57 standing:
nothing into a pack, no key and no file of src before the look sample is approved, 12 takes a piece, the count of
takes into my status."; the plan: game-plan/ENEMIES-lords.md, the line PLAN_LINE, read by this script and laid on the
page word for word).

  WARD_FIRST_SCRATCH=<an empty folder> python3 -B assets-src/floor-la1/proof_ward.py

A WORKING LOOK ONLY. Nothing is cut into a piece of the repo, no key, nothing in a pack, no piece of make.py and no
file of src moves; no look is finished before Brandon has approved the look sample. NO take is made for this sheet.
This script takes nothing out of its scratch folder.

WHAT IT DOES, by script, nothing painted:
 - THE SLABS: each slab of the kept groups of paving (paving_a.png to paving_f.png, the groups as painted) is found
   by its top's colour on the group as painted and cut, with the dark paint about it, out of the group's quiet twin
   (paving_<g>_quiet.png: the paving as the game draws it). Slabs of SLAB_WIDE px alone (PICK 2).
 - THE LAY: the slabs are laid in courses along one of the paving's own two lines, slab beside slab, each course of
   slabs of one class of width, so that long seams run along one line and short ones across it (`coursed`); over the
   land's own base tile; out to the ring's radius (lord_arena_radius_L, read from src/data/settings.json, not typed)
   less RIM_IN_L, whole slabs alone, none cut. No chance in it: which slab lies where is a sum of its course and its
   place (`h`).
 - THE VIEW: the committed still of one lord's locked ring (proof_lord_ring.py's, the game's own painter on the iPad
   window, its record proof/lord-ring-sheet.json: px a L, the ring's middle and radius in px). The lay is brought to
   the still's px a L and laid INSIDE the ring's line alone (INSIDE_PX inside it); outside it every px is the
   still's own. Then the lord (his Phase I guard key) and the knight, by the rider's rigdraw.py, at my own places.
PROVED before a page is written: the still on disk is the still its record names (bytes); the record's ring is the
settings' radius; outside the ring's line the view equals the still px for px; inside it the share of px under a
slab is not under COVER_LEAST; every slab laid is a whole slab of the kept paving; the approved picture's cuts are
its px untouched. WRITTEN, NOT ASSERTED: the slabs' width in L; the share of the ward's px under no slab.
"""
import hashlib, importlib.util, io, json, os, sys
import numpy as np
import scipy.ndimage as ndi
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.dont_write_bytecode = True


def _load(name, rel):
    spec = importlib.util.spec_from_file_location(name, os.path.join(ROOT, rel)); m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m


p11 = _load('rim_eleventh', 'assets-src/walls-la2/proof_eleventh.py')    # the commit's own blobs where the sparse tree lays no file, none fetched; the rider's rigdraw.py
p25, p35 = p11.p25, p11.p35
import rigdraw      # noqa: E402 (laid by proof_eleventh.py)

FAULT = os.path.join(HERE, 'ward-sheet-faults.txt')
RECORD = 'ward-first-sheet.json'
RING_RECORD = 'lord-ring-sheet.json'
PLAN = 'game-plan/ENEMIES-lords.md'
PLAN_LINE = 53                          # the line of PLAN that draws the arena; asserted to hold PLAN_WORDS
PLAN_WORDS = 'Flagstone seams help judge lanes'
APPROVED = 'references/approved/Dusk Knight - Approved - LA1 - Land 1 Borderland Keep - 1672x941.png'
LORD = 'assets-src/body-la1-castellan-vane'
T = "Dusk Knight - Working - Land 1 Borderland Keep, the lord's ward of flagstones, first sheet"
NAME_MOST = 235
# PICKS (the plan draws the ward in one line, PLAN l.PLAN_LINE; no approved picture shows a ground wholly paved; each a
# WORKING PICK under the lead's pr247 (1), to be read by floor reader 2)
# PICK 1: THE WARD IS LAID BY SCRIPT OF THE KEPT PAVING, NO TAKE (the lead's kp129 (a): "a fault whose cure is code
# or a script over pictures already kept, with no new take, may be built now as a working look"). TO UNDO: a take.
GROUPS = 'abcdef'
# How a slab is found on a group as painted, the script's own measure, no number of the game: a px is of a slab's top
# where it is solid over [0] of 255, red is over green by [1], and the three channels sum over [2]; a top of fewer
# than [3] px is no slab; about a top [4] px of its group are kept (the dark paint of its seam), less what lies within
# a px of another top.
SLAB_TOP = (200, 12, 330, 260, 3)
# PICK 2: SLABS THIS WIDE ALONE, px of the group (narrower are crumbs and broken corners; wider are two tops the
# measure reads as one), in these classes of width: a course holds slabs of one class, so its two long seams run
# straight. TO UNDO: other bounds.
SLAB_WIDE = ((28, 33), (34, 38), (39, 47))
# PICK 3: THE PAVING'S OWN LINES: a slab of the kept paving is a diamond whose sides rise and fall by SLOPE px a px
# (read on the groups: 11.75 px in 22.5); the courses run along one of the two. TO UNDO: (the other line) `flip`.
SLOPE = 11.75 / 22.5
SEAM = 1.0                              # px of the group left between two slabs' cuts: the dark paint of both closes it
# PICK 4: A SLAB'S TONE moves by this much either way, by its place (a sum, no chance): 46 slabs laid some thousands of
# times read as a print without it. TO UNDO: (1, 1): every px of a slab is the quiet twin's.
TONE = (0.95, 1.04)
# PICK 5: THE WARD ENDS THIS FAR INSIDE THE RING'S RADIUS, in whole slabs (PLAN l.PLAN_LINE: "grass and whole pieces of
# rubble stay beyond the rim": no slab is left out inside it, no grass stands in the ward). TO UNDO: another figure.
RIM_IN_L = 0.15
INSIDE_PX = 3                           # the lay is laid this many px inside the ring's line as the record holds it: the line stays the still's
COVER_LEAST = 0.97                      # asserted: of the px inside the ring's line less RIM_IN_L and a slab's width, this share lies under a slab
# PICK 6: WHERE THE TWO BODIES STAND, L from the ring's middle (x to the right, y down), and their keys: the lord's
# Phase I guard, the knight at a gallop, his face toward the lord. Not the game's places: a still for the eye.
LORD_AT, LORD_KEY = (0.0, -2.6), 'p1-guard-1'
KNIGHT_AT, KNIGHT_KEY = (-2.6, 0.6), 'gallop-2'
# THE PAGE'S CUTS (px of the still, left, top, right, bottom; of the approved picture likewise)
WHOLE_WIDE = 652                        # a whole still is shown this wide
CLOSE = (365, 600, 1683, 1140)          # 100 percent: the middle of the ward, both bodies
EDGE = (430, 395, 1082, 705)            # 100 percent: the ring's line at its upper left
TWICE = (700, 830, 1359, 1030)          # each px twice: the slabs between the lord and the knight
APPROVED_DECK = (1010, 70, 1660, 320)   # the approved picture's bridge and the path to it: its one place where slabs lie shut
APPROVED_LOOSE = (610, 600, 1260, 850)  # the approved picture's loose groups of slabs in the grass


def sha(b): return hashlib.sha256(b).hexdigest()


def h(i, j, s): return ((i * 73856093) ^ (j * 19349663) ^ (s * 83492791)) & 0xffff


def slabs_of():
    """Every slab of SLAB_WIDE of the kept groups: (its px of the quiet twin with the dark about it, its top's middle x, y, its top's width)."""
    out = []; lo, hi = SLAB_WIDE[0][0], SLAB_WIDE[-1][1]
    for n in GROUPS:
        loud = Image.open(os.path.join(HERE, f'paving_{n}.png')).convert('RGBA'); quiet = Image.open(os.path.join(HERE, f'paving_{n}_quiet.png')).convert('RGBA')
        assert loud.size == quiet.size, ('a group and its quiet twin are not of one size', n)
        a = np.asarray(loud).astype(int); r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
        lab, _ = ndi.label((al > SLAB_TOP[0]) & (r > g + SLAB_TOP[1]) & (r + g + b > SLAB_TOP[2]))
        for i, s in enumerate(ndi.find_objects(lab)):
            w = s[1].stop - s[1].start
            if (lab[s] == i + 1).sum() < SLAB_TOP[3] or not lo <= w <= hi: continue
            pad = SLAB_TOP[4] + 1; y0, y1 = max(s[0].start - pad, 0), min(s[0].stop + pad + 2, a.shape[0]); x0, x1 = max(s[1].start - pad, 0), min(s[1].stop + pad, a.shape[1])
            L = lab[y0:y1, x0:x1]; keep = ndi.binary_dilation(L == i + 1, iterations=SLAB_TOP[4]) & ~ndi.binary_dilation((L > 0) & (L != i + 1), iterations=1)
            px = np.asarray(quiet)[y0:y1, x0:x1].copy(); px[..., 3] = np.where(keep, px[..., 3], 0)
            cy, cx = ndi.center_of_mass(L == i + 1); out.append((Image.fromarray(px, 'RGBA'), cx, cy, w, f'paving_{n}_quiet.png'))
    return out


def coursed(side, slabs, tile, px_l, radius_l, flip=False):
    """The ward on the land's base tile, `side` px square, its middle the ring's: the picture, the px under a slab, what was laid."""
    g = Image.new('RGB', (side, side))
    for y in range(0, side, tile.height):
        for x in range(0, side, tile.width): g.paste(tile, (x, y))
    g = g.convert('RGBA'); cov = Image.new('L', (side, side), 0); c = side / 2
    by = [[s for s in slabs if a <= s[3] <= b] for a, b in SLAB_WIDE]
    assert all(by), ('a class of width holds no slab', [len(x) for x in by])
    reach = radius_l * px_l; most = reach - RIM_IN_L * px_l; span = reach * 1.5 / (1 + SLOPE * SLOPE) ** 0.5; lay = []
    cv, j = -span, 0
    while cv < span:
        cl = h(j, 0, 11) % len(by); size = sum(SLAB_WIDE[cl]) / 2; cv += size / 4 + SEAM / 2
        cu, i = -span - (h(j, 0, 12) % 40), 0
        while cu < span:
            n = h(i, j, 1) % len(by[cl]); w = by[cl][n][3]; cu += w / 4 + SEAM / 2
            x, y = (cu + cv, (cv - cu) * SLOPE) if flip else (cu + cv, (cu - cv) * SLOPE)
            if float(np.hypot(x, y)) <= most: lay.append((y, x, i, j, cl, n))
            cu += w / 4 + SEAM / 2; i += 1
        cv += size / 4 + SEAM / 2; j += 1
    courses = len({c[3] for c in lay})      # the courses that hold a slab (counted here: the loop below takes the names i and j)
    lay.sort()      # the nearer slab over the further
    for y, x, i, j, cl, n in lay:
        s, cx, cy, w, _ = by[cl][n]
        t = TONE[0] + (TONE[1] - TONE[0]) * (h(i, j, 3) % 1000) / 999
        if t != 1:
            a = np.asarray(s).astype(np.float32); a[..., :3] = np.clip(a[..., :3] * t, 0, 255); s = Image.fromarray(a.astype(np.uint8), 'RGBA')
        at = (int(round(c + x - cx)), int(round(c + y - cy)))
        g.alpha_composite(s, at); cov.paste(255, at, s.getchannel('A').point(lambda v: 255 if v > 127 else 0))
    used = sorted({(cl, n) for *_, cl, n in lay})
    return g.convert('RGB'), cov, {'slabs_laid': len(lay), 'courses': courses, 'unlike_slabs_laid': len(used), 'unlike_slabs_cut': len(slabs), 'slabs_in_each_class_of_width': [len(x) for x in by]}


def bodies(size, px_l, mid):
    """The lord and the knight on a clear canvas of `size`, by the rider's rigdraw.py."""
    canvas = Image.new('RGBA', size, (0, 0, 0, 0))
    man = json.load(open(os.path.join(ROOT, LORD, 'part.json'))); own = man['size']['px'] / man['size']['L']
    at = (mid[0] + KNIGHT_AT[0] * px_l, mid[1] + KNIGHT_AT[1] * px_l); drawn = []
    for name in (LORD_KEY, 'edge-' + LORD_KEY):
        f = next((f for f in man['frames'] if f['name'] == name), None)
        assert f is not None or name != LORD_KEY, ('the lord has no such key', name)
        if f is None: continue
        rigdraw._frames[f'vane/{name}'] = (os.path.join(ROOT, LORD, f['file']), f.get('anchor') or man['anchor'], own)
        rigdraw.layer(canvas, at, px_l, f'vane/{name}', (LORD_AT[0] - KNIGHT_AT[0], LORD_AT[1] - KNIGHT_AT[1])); drawn.append(name)
    rigdraw.rig(canvas, at, px_l, KNIGHT_KEY)
    return canvas, drawn


def build():
    """Everything of the page but its writing: nothing is written here."""
    settings = json.load(open(os.path.join(ROOT, 'src/data/settings.json'))); radius_l = settings['lord_arena_radius_L']['value']
    part = json.load(open(os.path.join(HERE, 'part.json'))); tile = Image.open(os.path.join(HERE, 'base.png')).convert('RGB')
    tile_l = part['size']['L']; px_tile = tile.width / tile_l
    rec = json.load(open(os.path.join(HERE, 'proof', RING_RECORD)))
    assert rec['ring']['r'] == radius_l and rec['ring']['locked'], ("the record's ring is not the settings' radius, or is not locked", rec['ring'], radius_l)
    px_l = rec['view']['pxPerL']; mid = tuple(rec['the_rings_middle_px']); rad_px = rec['the_rings_radius_px']
    assert abs(rad_px - radius_l * px_l) < 1, ("the record's radius in px is not its radius in L at its px a L", rad_px, radius_l * px_l)
    stills = {}
    for way in ('with', 'without'):
        row = rec['the_whole_stills'][way]; path = os.path.join(HERE, 'proof', row['file'])
        assert os.path.getsize(path) == row['bytes'], ('the still on disk is not the still its record names', row['file'])
        stills[way] = Image.open(path).convert('RGB'); assert list(stills[way].size) == rec['size']
    today = stills['with']
    slabs = slabs_of()
    k = px_l / px_tile; side = int(np.ceil(2 * (radius_l + 1) * px_tile / 2)) * 2
    g, cov, laid = coursed(side, slabs, tile, px_tile, radius_l)
    small = (round(side * k), round(side * k)); gs = g.resize(small, Image.LANCZOS); cs = cov.resize(small, Image.LANCZOS)
    at = (round(mid[0] - small[0] / 2), round(mid[1] - small[1] / 2))
    mask = Image.new('L', today.size, 0); r_in = rad_px - INSIDE_PX
    ImageDraw.Draw(mask).ellipse((mid[0] - r_in, mid[1] - r_in, mid[0] + r_in, mid[1] + r_in), fill=255)
    lay = Image.new('RGB', today.size); lay.paste(gs, at); under = Image.new('L', today.size, 0); under.paste(cs, at)
    ground = Image.composite(lay, today, mask)
    m = np.asarray(mask) > 0
    assert (np.asarray(ground)[~m] == np.asarray(today)[~m]).all(), "outside the ring's line the view is not the still's px"
    yy, xx = np.mgrid[0:today.size[1], 0:today.size[0]]; d = np.hypot(xx - mid[0], yy - mid[1])
    widest = SLAB_WIDE[-1][1] * k; inner = d <= rad_px - RIM_IN_L * px_l - widest; u = np.asarray(under) > 127
    cover = float(u[inner].mean()); cover_all = float(u[m].mean())
    assert cover >= COVER_LEAST, ('the ward is not shut: the share of its px under a slab', cover)
    body, drawn = bodies(today.size, px_l, mid)
    view = ground.convert('RGBA'); view.alpha_composite(body); view = view.convert('RGB')
    assert (np.asarray(view)[~m & (np.asarray(body)[..., 3] == 0)] == np.asarray(today)[~m & (np.asarray(body)[..., 3] == 0)]).all()
    appr_raw = p11.blob(APPROVED); appr = Image.open(io.BytesIO(appr_raw)).convert('RGB')
    deck, loose = appr.crop(APPROVED_DECK), appr.crop(APPROVED_LOOSE)
    assert (np.asarray(deck) == np.asarray(appr)[APPROVED_DECK[1]:APPROVED_DECK[3], APPROVED_DECK[0]:APPROVED_DECK[2]]).all()
    plan = open(os.path.join(ROOT, PLAN), encoding='utf-8').read().split('\n')[PLAN_LINE - 1]
    assert PLAN_WORDS in plan, ('the plan has moved: its line of the arena is not where it was', PLAN_LINE)
    arena = plan[plan.index('Sunlit'):plan.index(' Blue flags')] if 'Sunlit' in plan and ' Blue flags' in plan else plan
    whole = lambda im: im.resize((WHOLE_WIDE, round(im.height * WHOLE_WIDE / im.width)), Image.LANCZOS)
    twice = view.crop(TWICE); twice = twice.resize((twice.width * 2, twice.height * 2), Image.NEAREST)
    widths = sorted(s[3] for s in slabs); mid_w = widths[len(widths) // 2]
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    made = {'the_rings_radius_L': radius_l, 'the_stills_px_a_L': round(px_l, 4), 'the_tiles_px_a_L': round(px_tile, 4), 'the_paving_is_brought_to_this_share_of_its_px': round(k, 4),
            **laid, 'a_slabs_width_px_of_the_group_least_median_most': [widths[0], mid_w, widths[-1]], 'a_slabs_width_L_least_median_most': [round(w / px_tile, 3) for w in (widths[0], mid_w, widths[-1])],
            'the_ward_ends_inside_the_radius_by_L': RIM_IN_L, 'share_of_px_under_a_slab_a_slabs_width_inside_the_wards_end': round(cover, 4), 'share_of_px_under_a_slab_inside_the_rings_line': round(cover_all, 4),
            'the_lords_keys_drawn': drawn, 'the_knights_key': KNIGHT_KEY, 'from_the_commits_store_not_the_tree': sorted(set(p11.FROM_STORE))}
    faults = open(FAULT, encoding='utf-8').read().strip() if os.path.exists(FAULT) else None
    under_t = f"WORKING pictures, not approved. No take made for this sheet (the ward had 0 takes made of the tripwire's 12 when this sheet was first made; the takes made since stand on the ward's later sheets). Made again with words turned by the lead's fb105 (5): kp129 is the lead's, and fault (3)'s word of moss. By script over pictures already kept; no key, nothing in a pack, no file of src. Tree {here}."
    legend = [('WHAT THIS SHEET IS', f"Row O1565, fault (10): THE LORD'S WARD OF FLAGSTONES (the lead's kp129 (b): the ward is the floors builder's). A FIRST WORKING LOOK ONLY, BY SCRIPT, NO TAKE: the land's kept paving laid shut inside one lord's locked ring, "
               "on the committed still of that ring, beside today's arena and beside the approved picture's paving. NOT APPROVED; judged by nobody but me. Nothing of it is in the game: the game draws no ward."),
              (f"THE PLAN'S WORD ({PLAN} l.{PLAN_LINE}, read by this script)", f"\"{arena}\" NO APPROVED PICTURE SHOWS A GROUND WHOLLY PAVED: the approved LA1 and SC1 show loose groups of slabs in grass; EN6 shows the lord on black, no floor. "
               "The nearest thing approved is LA1's bridge and the path to it, where the slabs lie shut (the first cut below). So this look is made from the plan's line and the approved slab, not from a picture of a ward."),
              ('HOW IT IS MADE, by script, nothing painted', f"THE SLABS: each slab {SLAB_WIDE[0][0]} to {SLAB_WIDE[-1][1]} px wide of the six kept groups of paving, found by its top's colour on the group as painted and cut with the dark paint about it out of the group's quiet twin "
               f"(the paving as the game draws it): {laid['unlike_slabs_cut']} unlike slabs, {made['a_slabs_width_L_least_median_most'][0]} to {made['a_slabs_width_L_least_median_most'][2]} L wide (PICK 2). "
               f"THE LAY: in {laid['courses']} courses along one of the paving's own two lines, each course of one class of width, so long seams run along that line and short ones across it; over the land's base tile; "
               f"out to the ring's radius ({radius_l} L, lord_arena_radius_L) less {RIM_IN_L} L, whole slabs alone, none left out (PICKS 3, 5): {laid['slabs_laid']} slabs laid. A slab's tone moves by {TONE[0]} to {TONE[1]} by its place (PICK 4); no chance in it. "
               f"THE VIEW: proof_lord_ring.py's still WITH the ring (the game's own painter, iPad, {round(px_l, 2)} px a L); the lay brought to {round(k, 3)} of its px and laid inside the ring's line alone, {INSIDE_PX} px inside it. "
               f"The lord ({', '.join(drawn)}) and the knight ({KNIGHT_KEY}) by the rider's rigdraw.py at my own places (PICK 6); today's still holds its own bodies, a strike, a warning and a number."),
              ('MEASURED BY THIS SCRIPT (asserted before a page is written)', f"The stills on disk are the stills their record names (bytes); the record's ring is the settings' radius and locked; outside the ring's line every px of the view is the still's but under the two bodies; "
               f"a slab's width inside the ward's end, {round(cover, 4)} of the px lie under a slab (asserted not under {COVER_LEAST}); the approved picture's cuts are its px untouched; the plan's line holds the words quoted. "
               f"WRITTEN, NOT ASSERTED: inside the whole ring's line {round(cover_all, 4)} of the px lie under a slab (the rest is the grass of the base tile at the ward's end). "
               "NOT MEASURED: whether a seam helps to judge a lane; whether a body, a warning, a pickup or a number reads on the paving as it reads on grass; the ward without the ring (before the lock and after the lord's death); "
               "other windows than the iPad; the closer view; how the game would lay it (no file of src moves before the look sample)."),
              ('TAKES', "The ward when this sheet was first made: 0 made, 0 kept (tripwire 12 a piece); the takes made since are counted on the ward's later sheets, not here. No slab wider than the kept groups hold exists in the repo: a ward of larger flags is a take, none asked on this sheet."),
              ('SEEN ON THIS PAGE, AND MY PICKS', faults or 'NOT YET WRITTEN.')]
    blocks = [("THE APPROVED PICTURE (key LA1), px untouched: where its slabs lie shut, and where they lie loose",
               [[("Approved by Brandon: the bridge and the path to it. The one place where slabs lie shut together.", deck, []), ("Approved by Brandon: loose groups of slabs in the grass, as on its whole meadow.", loose, [])]]),
              (f"THE WHOLE STILL, each px of {WHOLE_WIDE} one of {today.width}",
               [[("TODAY: one lord's locked ring as the game draws it: grass, worn earth and loose lots of paving.", whole(today), []), ("THE WARD BY SCRIPT inside the ring's line; outside it the still's own px.", whole(view), [])]]),
              ("100 PERCENT, THE MIDDLE OF THE RING", [[("TODAY, the still's own px.", today.crop(CLOSE), [])], [("THE WARD BY SCRIPT, the same rows and columns; the lord and the knight at my places.", view.crop(CLOSE), [])]]),
              ("100 PERCENT, THE RING'S LINE AT ITS UPPER LEFT", [[("TODAY.", today.crop(EDGE), []), ("THE WARD BY SCRIPT: it ends in whole slabs inside the line.", view.crop(EDGE), [])]]),
              ("EACH PX TWICE: THE SLABS AND THEIR SEAMS BETWEEN THE LORD AND THE KNIGHT", [[("THE WARD BY SCRIPT: the knight's head and lance at the lower left; the lord stands above this cut.", twice, [])]])]
    name = f"{T}, the kept paving laid shut inside the lord's locked ring by script, beside today's arena and the approved picture's paving"
    title = f"{T}: THE KEPT PAVING LAID SHUT INSIDE ONE LORD'S LOCKED RING, BY SCRIPT, NO TAKE, beside today's arena and the approved picture's paving"
    numbers = {'sheet': T, 'row': 'O1565 (10)', 'tree': here, 'takes_made_for_this_sheet': 0, 'the_ward_takes_made': 0, 'a_word_on_the_ward_takes': "0 is the ward's count at the hour this sheet was first made (Dec 13, 2026); the takes made since stand in the records of the ward's later sheets",  # A WORKING PICK (the lead's fb105 (5); floor reader 2's line of Dec 13, 2026, 10:07:22 PM MT): the key keeps its name and its 0 as its siblings in the other records have it, one key beside it says of which hour. TO UNDO: drop the key beside it.
               'the_plan': {'file': PLAN, 'line': PLAN_LINE, 'the_arena': arena},
               'the_still': {'record': 'assets-src/floor-la1/proof/' + RING_RECORD, 'file': rec['the_whole_stills']['with']['file'], 'bytes': rec['the_whole_stills']['with']['bytes'], 'window': rec['window'], 'size': rec['size'], 'made_by': rec['the_stills_were_made_by']},
               'the_approved_picture': {'file': APPROVED, 'sha256': sha(appr_raw), 'cuts': {'the_bridge_and_its_path': list(APPROVED_DECK), 'loose_groups': list(APPROVED_LOOSE)}},
               'made': made,
               'picks': {'GROUPS': GROUPS, 'SLAB_TOP': list(SLAB_TOP), 'SLAB_WIDE': [list(c) for c in SLAB_WIDE], 'SLOPE': SLOPE, 'SEAM': SEAM, 'TONE': list(TONE), 'RIM_IN_L': RIM_IN_L, 'INSIDE_PX': INSIDE_PX, 'COVER_LEAST': COVER_LEAST,
                         'LORD_AT': list(LORD_AT), 'LORD_KEY': LORD_KEY, 'KNIGHT_AT': list(KNIGHT_AT), 'KNIGHT_KEY': KNIGHT_KEY, 'WHOLE_WIDE': WHOLE_WIDE, 'CLOSE': list(CLOSE), 'EDGE': list(EDGE), 'TWICE': list(TWICE)},
               'pages': []}
    return {'title': title, 'under': under_t, 'legend': legend, 'blocks': blocks, 'name': name, 'numbers': numbers, 'view': view, 'today': today, 'faults': faults}


def fits(bl, lg, name):
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    wide_page = max(sum(pic.width for _, pic, _ in row) + 14 * (len(row) - 1) for _, rows in bl for row in rows)
    for heading, _ in bl: assert probe.textlength(heading, font=p25.font(23, True)) <= wide_page, ('a heading is wider than the page and would be cut', heading)
    for head, _ in lg: assert probe.textlength(head, font=p25.font(p25.p23.LEGEND_PT, True)) <= wide_page, ("a legend's head is wider than the page and would be cut", head, wide_page)
    assert len(name) <= NAME_MOST, ("a page's name is too long for a file's", len(name))


def main():
    OUT, scratch = os.environ.get('WARD_FIRST_OUT') or os.path.join(HERE, 'proof'), os.environ.get('WARD_FIRST_SCRATCH')
    assert scratch, 'WARD_FIRST_SCRATCH (an empty folder for the page weighed first; this script takes nothing out) must be named'
    assert os.path.isdir(scratch) and not os.listdir(scratch), ('WARD_FIRST_SCRATCH is no folder or is not empty', scratch)
    b = build()
    assert b['faults'], ('the list of faults is not written', FAULT)
    fits(b['blocks'], b['legend'], b['name'])       # before a page is written, so that no page is written if a head does not fit
    # WEIGHED FIRST: proof35.py's `page` writes a page and weighs it only then. So the page is laid into the scratch
    # folder first, where its assert weighs it; under proof/ it is written only if it is under the limit of a page.
    weighed = {'pages': []}; p35.OUT = scratch
    p35.page(b['title'], b['under'], b['legend'], b['blocks'], b['name'], weighed)
    numbers = b['numbers']; p35.OUT = OUT
    p35.page(b['title'], b['under'], b['legend'], b['blocks'], b['name'], numbers)
    assert [(p['file'], p['bytes']) for p in numbers['pages']] == [(p['file'], p['bytes']) for p in weighed['pages']], 'the page under proof/ is not the page weighed'
    json.dump(numbers, open(os.path.join(OUT, RECORD), 'w'), indent=1); open(os.path.join(OUT, RECORD), 'a').write('\n')
    print(json.dumps({'pages': numbers['pages'], 'made': numbers['made']}))


if __name__ == '__main__':
    main()
