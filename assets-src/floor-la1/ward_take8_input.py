#!/usr/bin/env python3
"""The first picture passed in with THE WARD'S TAKE 8 (the ward alone, its courses asked level), written by script.
Nothing painted here.

Row O1565, fault (10), the lord's ward of flagstones (the lead's kp129 (b) of Dec 13, 2026: the ward is the floors
builder's, a working look, 12 takes a piece; his fb105 (3) and (4)). A WORKING LOOK ONLY: nothing of it goes into a
pack, no key and no file of src before the look sample is approved.

  python3 -B assets-src/floor-la1/ward_take8_input.py

WHY. The lead's fb107 of Dec 13, 2026, 11:23 AM MT, on the eighth sheet (take 7): "THE COURSES LIE LEVEL."; "a course
joint on or near the level diameter through the middle"; "Upright joints broken from course to course, no upright line
running through; course heights unequal."; "THE SIZE: larger than take 7, how much is your pick; my eye: the knight on
his horse about two slabs long, not three to four, and no slab as wide as he is long."; "the worn rims of take 6 kept
thin, a dark lower side to each slab, mottled faces for the grey". And take 7 taught that the tool keeps what it is
handed closely, the faults of a guide with it. So this script hands the tool a court laid of TAKE 6's OWN SLABS:
take 6 (the better look of stone) is sheared so that its long seams lie level and its cross joints upright; its slabs
are found one by one; a court of level courses is drawn by the build's one seed, the courses of unlike heights, the
upright joints broken from course to course, one course joint on the level line through THE RING'S MIDDLE (which is
not the picture's middle: a plate is brought whole to a square of the still, and where the ring's middle stands in
that square is read from the ward's input record, not typed); and each place in it is filled with one of take 6's
slabs brought to that place's size. The picture it writes is a
picture shown to the tool, NOT a picture of the game: the same slab of take 6 lies in it many times, its joints are
ruled lines of one width, and it is never laid in a view and never cut.

ONE THING IS TURNED IN COLOUR, AND IT IS LAID BY THE SCRIPT (PICK 6): along the lower edge of each slab a narrow uneven
band of the slab's own px is made darker, the dark lower side that fb107 (4) asks, since the tool keeps what it is
handed. Else every px of a slab is a mean of take 6's own px, and a joint has the middle colour of take 6's own seams.
The pale worn rim of a slab is take 6's own, thin here because the slab is brought small.

It writes two files into assets-src/floor-la1/prompts/ and nothing else, and takes nothing out:
  1. the court laid of take 6's slabs, a JPEG;
  2. a record of it, with its sums and what was measured.
It refuses to write over a file that stands.

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.
"""
import hashlib, io, json, os, sys

import numpy as np
import PIL
import scipy
from PIL import Image, ImageFilter
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
sys.dont_write_bytecode = True

TAKE = 'original/ward_look_t6.png'            # the ward's take 6, bytes untouched (the seventh sheet's)
TAKES_RECORD = 'prompts/ward take 6.json'     # its record: the take's sha256 is read from it, not typed
LIE_RECORD = 'prompts/ward take 7 input.json'  # the lie of take 6's seams as ward_take7_input.py measured it: read, not typed
RING_RECORD = 'prompts/ward take 1 input.json'  # the square of the still a plate is brought to, and the ring's middle in the still: read, not typed
SEED = 20261202                               # the build's one seed: the courses' heights, the slabs' lengths, which slab lies where
# PICK 1 (mine, a working pick; undo: other slants): where take 6's two families of seams are turned to, in degrees
# clockwise from level: its cross joints (which fall to the right) to upright, its long seams (which rise) to level.
# The lead's fb107 (1): "THE COURSES LIE LEVEL." Not a number of the game: how a picture shown to the tool is made.
TO_UPRIGHT, TO_LEVEL = 90.0, 180.0
# PICK 2 (mine, a working pick; undo: another sieve): a px of the sheared take is a seam where it is darker by DARKER
# of 255 than the mean of the square of px round it, BREADTH px wide (as ward_take7_input.py's PICK 2 on the take). A
# slab is a patch of px that are no seam, joined to each other; it is taken into the pool when it lies whole inside
# the sheared take, fills at least FILLS of the upright box round it, and its box is between NEAR_LO and NEAR_HI times
# the middle slab's breadth and height; the middle slab's breadth (and height) is the one at which half of the stone
# lies in narrower (lower) slabs, so that the chips between the slabs do not count as slabs. Not numbers of the game:
# how a picture is measured.
DARKER, BREADTH, FILLS, NEAR_LO, NEAR_HI = 10, 61, 0.8, 0.55, 1.8
# PICK 3 (mine, a working pick; undo: another figure): how many times smaller than in take 6 the middle slab lies in
# the court, both ways. The lead's fb107 (3), his eye: the knight on his horse about two slabs long, no slab as wide
# as he is long. HIS LENGTH (STATED, held by no test): the box of the opaque px of his kept picture gallop-2, drawn
# alone by the rider's rigdraw.py at the sheet's px a L, is 143 px of the still wide, the cloak and the lance with it,
# that is 128 px of the plate; the horse alone from tail to nose is about 102 px of the still by my eye on that
# drawing, 91 px of the plate. 2.5 brings the middle slab to about 54 by 33 px of the plate: the box about 2.4 slabs
# long, the horse alone about 1.7; the longest slab about 75 px of the plate (the record says the figures; the sheet's
# script measures his box again and says both). Not a number of the game.
SMALLER = 2.5
# PICK 4 (mine, a working pick; undo: other spans): a course's height and a slab's length are drawn by the seed, even
# over a span, as shares of the middle slab's height and breadth after SMALLER: unlike courses and unlike slabs, none
# a plank and none a pebble. An upright joint keeps at least APART px from every upright joint of the course above.
COURSE_SPAN, SLAB_SPAN, APART = (0.75, 1.35), (0.65, 1.25), 9
# PICK 5 (mine, a working pick; undo: another breadth): a joint is JOINT px wide, in the middle colour of take 6's own
# seam px; a slab is drawn from the AMONG slabs of the pool whose shape is nearest its place's, by the seed, and never
# the slab that lies left of it nor one that lies above it. Each px of the sheared take is the mean of FINE x FINE px of
# take 6; a slab is brought to its place by Pillow's LANCZOS; a JPEG of quality QUALITY, as ward_take7_input.py's.
JOINT, AMONG, FINE, QUALITY = 2, 6, 2, 95
# PICK 6 (mine, a working pick, on floor reader 2's word of 11:34:51 AM MT; undo: LOWER = (0, 0)): THE DARK LOWER SIDE
# IS LAID BY THE SCRIPT. Along the lower edge of each slab a band of the slab's own px is made darker, each px times
# DARK; the band is LOWER[0] to LOWER[1] px high by the seed, a slab its own height, and steps by at most one px up or
# down in runs of RUN[0] to RUN[1] px along the slab, so that it is no ruled line. Not numbers of the game.
LOWER, DARK, RUN = (3, 5), 0.55, (3, 9)
OUT = os.path.join(HERE, 'prompts')
N_LAID = 'ward take 8 input take 6 slabs laid in level courses - {w}x{h}.jpg'
N_REC = 'ward take 8 input.json'


def sha(b): return hashlib.sha256(b).hexdigest()


def unit(deg): return np.array([np.cos(np.radians(deg)), np.sin(np.radians(deg))])


def sheared(take, t_lie):
    """The take at its own size, sheared about its middle so that its two slants become upright and level; with it
    which px of the picture hold a px of the take (the rest lies outside the take and is no part of any slab)."""
    h, w = take.shape[:2]
    t = np.array([unit(t_lie[0]), unit(t_lie[1])]).T; p = np.array([unit(TO_UPRIGHT), unit(TO_LEVEL)]).T
    a = p @ np.linalg.inv(t); back = np.linalg.inv(a)
    cs = np.array([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]) @ a.T
    ow = int(np.ceil(cs[:, 0].max() - cs[:, 0].min())); oh = int(np.ceil(cs[:, 1].max() - cs[:, 1].min()))
    acc = np.zeros((oh, ow, 3)); inside = np.ones((oh, ow), bool); ys, xs = np.mgrid[0:oh, 0:ow].astype(np.float64)
    for i in range(FINE):
        for j in range(FINE):
            ox = xs + (j + .5) / FINE - ow / 2; oy = ys + (i + .5) / FINE - oh / 2
            u = np.floor(back[0, 0] * ox + back[0, 1] * oy + w / 2).astype(np.int64)
            v = np.floor(back[1, 0] * ox + back[1, 1] * oy + h / 2).astype(np.int64)
            ok = (u >= 0) & (u < w) & (v >= 0) & (v < h); inside &= ok
            acc += take[np.clip(v, 0, h - 1), np.clip(u, 0, w - 1)]
    return np.clip(acc / (FINE * FINE) + .5, 0, 255).astype(np.uint8), inside, a


def slabs(pic, inside):
    """The slabs of the sheared take: the upright box of each patch of px that are no seam, where PICK 2 holds; with
    them the middle slab's breadth and height and the middle colour of the seam px."""
    g = Image.fromarray(np.clip(pic.astype(np.float64).mean(axis=2) + .5, 0, 255).astype(np.uint8))
    seam = np.asarray(g).astype(np.float64) < np.asarray(g.filter(ImageFilter.BoxBlur(BREADTH // 2))).astype(np.float64) - DARKER
    lab, n = ndimage.label(~seam & inside)
    boxes = ndimage.find_objects(lab); area = np.bincount(lab.ravel())[1:]
    whole = [(b, float(area[k])) for k, b in enumerate(boxes) if inside[b].all()]
    fit = [(b, ar) for b, ar in whole if ar / ((b[0].stop - b[0].start) * (b[1].stop - b[1].start)) >= FILLS]
    def middle(sizes):                              # the size at which half of the stone lies in smaller slabs
        o = np.argsort(sizes); c = np.cumsum(np.array([ar for _, ar in fit])[o]); return float(np.array(sizes)[o][np.searchsorted(c, c[-1] / 2)])
    mw = middle([b[1].stop - b[1].start for b, _ in fit]); mh = middle([b[0].stop - b[0].start for b, _ in fit])
    pool = [b for b, _ in fit if NEAR_LO * mw <= b[1].stop - b[1].start <= NEAR_HI * mw and NEAR_LO * mh <= b[0].stop - b[0].start <= NEAR_HI * mh]
    joint = [int(round(float(c))) for c in np.median(pic[seam & inside], axis=0)]
    return pool, mw, mh, joint, int(n)


def court(w, h, mw, mh, mid):
    """The places of the court, by the seed: courses from the top edge to the bottom, one course joint on the level
    line y = mid; in each course the slabs from the left edge to the right. A course is a list of places; a place is
    left, top, right, bottom in px, its joint outside it."""
    rng = np.random.default_rng(SEED)
    ch = lambda: int(round(rng.uniform(*COURSE_SPAN) * mh / SMALLER)); sl = lambda: int(round(rng.uniform(*SLAB_SPAN) * mw / SMALLER))
    tops = [mid]                                    # the joint's two rows are mid - 1 and mid: the line y = mid lies between them
    while tops[-1] < h: tops.append(tops[-1] + ch())
    ups = [mid]
    while ups[-1] > 0: ups.append(ups[-1] - ch())
    edges = sorted(set(ups + tops)); courses = []; above = []
    for top, bottom in zip(edges[:-1], edges[1:]):
        x = -int(rng.integers(0, int(mw / SMALLER))); here = []; course = []
        while x < w:
            n = sl(); clear = [d for d in sorted(range(-2 * APART, 2 * APART + 1), key=abs) if not any(abs(x + n + d - j) < APART for j in above)]
            assert clear, 'no place for an upright joint clear of the course above'
            n += clear[0]                           # the nearest length, shorter or longer, whose joint stands clear
            course.append((x + JOINT // 2, top + JOINT // 2, x + n - (JOINT - JOINT // 2), bottom - (JOINT - JOINT // 2))); here.append(x + n); x += n
        courses.append(course); above = here
    return courses, edges


def build():
    tr = json.load(open(os.path.join(HERE, TAKES_RECORD), encoding='utf-8'))
    assert tr['file'] == TAKE, (tr['file'], TAKE)
    raw = open(os.path.join(HERE, TAKE), 'rb').read()
    assert sha(raw) == tr['sha256'] and len(raw) == tr['bytes'], 'take 6 on disk is not the take its record names'
    lr = json.load(open(os.path.join(HERE, LIE_RECORD), encoding='utf-8'))['first']
    assert lr['its_sha256'] == tr['sha256'], 'the lie was not measured on this take'
    t_lie = lr['slants_in_degrees_clockwise_from_level_falling_then_rising']['of_the_take']
    take = Image.open(io.BytesIO(raw)); mode = take.mode; a = np.asarray(take.convert('RGB')).astype(np.float64)
    h, w = a.shape[:2]
    pic, inside, m = sheared(a, t_lie)
    pool, mw, mh, joint, found = slabs(pic, inside)
    assert len(pool) >= 4 * AMONG, ('too few slabs found', len(pool))
    ring = json.load(open(os.path.join(HERE, RING_RECORD), encoding='utf-8'))['first']; box = ring['box_of_the_view']
    assert box[2] - box[0] == box[3] - box[1] and w == h, 'the square of the still or the plate is no square'
    level = (ring['the_rings_middle_px'][1] - box[1]) * h / (box[3] - box[1])     # the level diameter of the ring, in the plate's px
    upright = (ring['the_rings_middle_px'][0] - box[0]) * w / (box[2] - box[0])
    mid = int(round(level)); assert 0 < mid < h and abs(mid - level) <= .5
    courses, edges = court(w, h, mw, mh, mid)
    assert (courses, edges) == court(w, h, mw, mh, mid), 'the seed does not give the same court twice'
    assert mid in edges and all(b - t >= 4 * JOINT for t, b in zip(edges[:-1], edges[1:]))
    shape = lambda b: np.log((b[1].stop - b[1].start) / (b[0].stop - b[0].start))
    rng = np.random.default_rng(SEED + 1); out = np.empty((h, w, 3), np.uint8); out[:] = joint
    used = np.zeros(len(pool), np.int64); lengths = []; canvas = Image.fromarray(out); above = []
    for course in courses:
        here = []
        for x0, y0, x1, y1 in course:
            near = sorted(range(len(pool)), key=lambda k: abs(shape(pool[k]) - np.log((x1 - x0) / (y1 - y0))))[:AMONG]
            bar = {k for a0, a1, k in above if a0 < x1 and a1 > x0} | {k for _, _, k in here[-1:]}
            pick = [k for k in near if k not in bar] or near
            k = pick[int(rng.integers(0, len(pick)))]; used[k] += 1; here.append((x0, x1, k)); lengths.append(x1 - x0 + JOINT)
            canvas.paste(Image.fromarray(pic[pool[k]]).resize((x1 - x0, y1 - y0), Image.LANCZOS), (x0, y0))
        above = here
    out = np.array(canvas); rng = np.random.default_rng(SEED + 2); bands = []      # PICK 6: the dark lower side
    for course in courses:
        for x0, y0, x1, y1 in course:
            if LOWER[1] == 0: continue
            base = int(rng.integers(LOWER[0], LOWER[1] + 1)); x = max(x0, 0)
            while x < min(x1, w):
                run = int(rng.integers(RUN[0], RUN[1] + 1)); high = max(1, min(base + int(rng.integers(-1, 2)), y1 - y0 - 1)); bands.append(high)
                part = out[max(y1 - high, 0):min(y1, h), x:min(x + run, x1, w)]
                part[:] = np.clip(part.astype(np.float64) * DARK + .5, 0, 255).astype(np.uint8); x += run
    canvas = Image.fromarray(out)
    assert out.shape == a.shape and (out[mid - 1:mid + (JOINT - JOINT // 2), :] == joint).all(), "no joint lies on the level line through the ring's middle"
    b_laid = io.BytesIO(); canvas.save(b_laid, 'JPEG', quality=QUALITY, subsampling=0); b_laid = b_laid.getvalue()
    n_laid = N_LAID.format(w=w, h=h); heights = [b - t for t, b in zip(edges[:-1], edges[1:])]
    mean = lambda v: [round(float(c), 1) for c in v.reshape(-1, 3).mean(axis=0)]
    record = {'what': "the first picture passed in with the ward's take 8: a court of level courses laid by script of take 6's own slabs, a picture shown to the tool, not a picture of the game",
              'row': 'O1565, fault (10)',
              'first': {'file': n_laid, 'bytes': len(b_laid), 'sha256': sha(b_laid), 'px': [w, h], 'jpeg_quality': QUALITY,
                        'made_of': 'assets-src/floor-la1/' + TAKE, 'its_sha256': tr['sha256'], 'its_mode_as_given': mode,
                        'by': (f"the take as RGB, at its own size, one linear map of the plane about the middle (the_map) that turns its seams from {t_lie} degrees clockwise from level to [{TO_UPRIGHT}, {TO_LEVEL}], each px the mean of {FINE} x {FINE} px of the take; "
                               f"its slabs found as patches of px that are no seam; a court of level courses drawn by the seed {SEED}; each place filled with one slab of the pool brought to the place's size by LANCZOS; the joints {JOINT} px wide in the middle colour of the take's seam px; "
                               f"along each slab's lower edge a band of its own px made darker, each px times {DARK}; no other colour turned"),
                        'pillow': PIL.__version__, 'numpy': np.__version__, 'scipy': scipy.__version__,
                        'the_lie_of_the_take_read_from': 'assets-src/floor-la1/' + LIE_RECORD, 'the_map': [[round(float(v), 6) for v in row] for row in m],
                        'the_sheared_take_px': [pic.shape[1], pic.shape[0]], 'patches_found': found, 'slabs_in_the_pool': len(pool),
                        'the_middle_slab_of_the_take_px_breadth_and_height': [mw, mh], 'smaller': SMALLER,
                        'the_middle_slab_of_the_court_px_breadth_and_height': [round(mw / SMALLER, 1), round(mh / SMALLER, 1)],
                        'courses': len(heights), 'course_heights_px_least_and_most': [min(heights), max(heights)],
                        'places': sum(len(c) for c in courses), 'slab_lengths_px_least_and_most_with_the_joint': [min(lengths), max(lengths)],
                        'the_rings_middle_read_from': 'assets-src/floor-la1/' + RING_RECORD, 'the_rings_middle_in_this_picture_px': [round(upright, 2), round(level, 2)],
                        'a_course_joint_lies_on_the_rows': [mid - 1, mid], 'the_joints_line_is_y': mid, 'it_lies_this_many_px_from_the_level_line_through_the_rings_middle': round(abs(mid - level), 2),
                        'the_joints_colour': joint, 'the_dark_lower_side_px_least_and_most': [min(bands), max(bands)] if bands else None,
                        'a_slab_of_the_pool_lies_this_often_least_and_most': [int(used.min()), int(used.max())],
                        'mean_colour_of_the_take': mean(a), 'mean_colour_of_this_picture': mean(out.astype(np.float64))},
              'picks': {'1': f'the cross joints turned to {TO_UPRIGHT} degrees clockwise from level, the long seams to {TO_LEVEL}',
                        '2': f'a seam px is darker by {DARKER} of 255 than the mean of {BREADTH} px round it; a slab of the pool lies whole inside the sheared take, fills {FILLS} of its box and is between {NEAR_LO} and {NEAR_HI} times the middle slab both ways',
                        '3': f'the middle slab {SMALLER} times smaller than in take 6, both ways',
                        '4': f'a course is {COURSE_SPAN[0]} to {COURSE_SPAN[1]} of the middle height, a slab {SLAB_SPAN[0]} to {SLAB_SPAN[1]} of the middle breadth; upright joints at least {APART} px from those of the course above',
                        '5': f'joints {JOINT} px wide; a slab drawn from the {AMONG} of nearest shape; the mean of {FINE} x {FINE} px; LANCZOS; a JPEG of quality {QUALITY}',
                        '6': f'the dark lower side laid by the script: a band {LOWER[0]} to {LOWER[1]} px high, a px up or down in runs of {RUN[0]} to {RUN[1]} px, each px times {DARK}'}}
    return n_laid, b_laid, (json.dumps(record, indent=1) + '\n').encode()


def main():
    n_laid, b_laid, b_rec = build()
    for n in (n_laid, N_REC):
        assert not os.path.exists(os.path.join(OUT, n)), ('a file stands and is not written over', n)
    for n, b in ((n_laid, b_laid), (N_REC, b_rec)):
        with open(os.path.join(OUT, n), 'wb') as fh: fh.write(b)
        print(n, len(b), sha(b))
    print('written', len(b_laid) + len(b_rec), 'B in 2 files')


if __name__ == '__main__':
    main()
