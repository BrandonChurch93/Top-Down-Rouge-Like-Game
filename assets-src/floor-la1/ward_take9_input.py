#!/usr/bin/env python3
"""The first picture passed in with THE WARD'S TAKE 9 (the ward alone, level courses of UNLIKE slabs), written by
script. Nothing painted here.

Row O1565, fault (10), the lord's ward of flagstones (the lead's kp129 (b) of Dec 13, 2026: the ward is the floors
builder's, a working look, 12 takes a piece; his fb105 (3) and (4)). A WORKING LOOK ONLY: nothing of it goes into a
pack, no key and no file of src before the look sample is approved.

  python3 -B assets-src/floor-la1/ward_take9_input.py

WHY. The ninth sheet (take 8) held the lead's fb107: level courses, a course joint by the level diameter through the
ring's middle, the knight on his horse about two slabs long. ITS FAULT, by both eyes: it reads as BRICK laid flat, not
as flagstones; floor reader 2 (Dec 13, 2026, 12:03:19 PM MT): "it is the EVENNESS of the lengths, not the size alone,
that makes brick". The tool had kept its guide row for row, and the guide was a wall: every slab 0.65 to 1.25 of one
breadth, every course one slab high. So this script lays the same court of TAKE 6's OWN SLABS as
ward_take8_input.py (its shear, its sieve, its joints and its dark lower side are TAKEN FROM IT, not typed again) and
turns THE COURT ALONE: a slab's length follows its own course's height, from nearly square to long (PICK 2); the
courses' heights lie further apart (PICK 1); here and there a slab lies through two courses (PICK 3); and no slab of
the pool lies much oftener than another (PICK 4). What fb107 asks stands as before: the courses level, the upright
joints broken from course to course, ONE COURSE JOINT ON THE LEVEL LINE THROUGH THE RING'S MIDDLE, unbroken from edge
to edge (no slab lies through it), and no slab as long or as high as LONGEST of the knight's length, which is read
from the ninth sheet's record, where the sheet's script measured it, not typed.

NO COLOUR IS TURNED but the dark lower side of ward_take8_input.py's PICK 6. The picture it writes is a picture shown
to the tool, NOT a picture of the game: the same slab of take 6 lies in it several times, its joints are ruled lines
of one width, and it is never laid in a view and never cut.

It writes two files into assets-src/floor-la1/prompts/ and nothing else, and takes nothing out:
  1. the court laid of take 6's slabs, a JPEG;
  2. a record of it, with its sums and what was measured.
It refuses to write over a file that stands.

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.
"""
import io, json, os, sys

sys.dont_write_bytecode = True
import numpy as np
import PIL
import scipy
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import ward_take8_input as t8                  # the shear, the sieve, the joints and the dark lower side: taken, not typed again

SEED = t8.SEED                                 # the build's one seed
KNIGHT_RECORD = 'proof/ward-take8-sheet.json'  # the ninth sheet's record: the knight's length in px of the plate, as the sheet's script measured it
# PICK 1 (mine, a working pick; undo: ward_take8_input.py's SMALLER and COURSE_SPAN): a course's height is drawn by the
# seed, even over COURSE_SPAN, as a share of take 6's middle slab's height made SMALLER times smaller. The courses
# lie further apart in height than in take 8's guide, so that a low course lies beside a high one. Not numbers of the
# game: how a picture shown to the tool is made.
SMALLER, COURSE_SPAN = 2.3, (0.8, 1.5)
# PICK 2 (mine, a working pick; undo: ward_take8_input.py's SLAB_SPAN): A SLAB'S LENGTH FOLLOWS ITS OWN COURSE: the
# course's height times a figure drawn by the seed between SQUARE and LONG, even in its logarithm, so that nearly
# square slabs are as common as long ones; never over LONGEST of the knight's length (the lead's fb107 (3): "no slab
# as wide as he is long"; floor reader 2: the longest clearly under him) and never under LEAST of the course's height.
# An upright joint keeps at least APART px from every upright joint of the course above, as before.
SQUARE, LONG, LONGEST, LEAST, APART = 1.0, 2.6, 0.75, 0.8, t8.APART
# PICK 3 (mine, a working pick; undo: TALL = 0): HERE AND THERE A SLAB LIES THROUGH TWO COURSES. Of the slabs of a
# course the seed takes a share TALL; such a slab is laid down to the foot of the course below where the two courses
# together are not higher than LONGEST of the knight's length, where it is then at least NARROW times as long as high,
# where it lies whole in the picture (its top not over the top edge, its foot not under the bottom edge, and a
# longest slab's length from the left edge, from the right edge and from the next such slab), and
# NEVER through the joint on the level line through the ring's middle. The course below is laid round it.
TALL, NARROW = 0.3, 0.75
# PICK 4 (mine, a working pick; undo: AMONG = t8.AMONG and the old draw): a slab is drawn from the AMONG slabs of the
# pool whose shape is nearest its place's AMONG THOSE THAT DO NOT ALREADY LIE AGAINST THAT PLACE (left of it, right of
# it or above it across one joint, corners counted), and of those from the ones that lie least often so far, by the
# seed. It stops if a slab of the pool lies against itself anywhere. In take 8's guide one slab lay 23 times.
AMONG = 12
JOINT, QUALITY = t8.JOINT, t8.QUALITY
OUT = os.path.join(HERE, 'prompts')
N_LAID = 'ward take 9 input take 6 slabs laid in level courses of unlike slabs - {w}x{h}.jpg'
N_REC = 'ward take 9 input.json'


def court(w, h, mh, mid, most):
    """The places of the court, by the seed: courses from the top edge to the bottom, one course joint on the level
    line y = mid; in each course the slabs from the left edge to the right, round the slabs that lie through from the
    course above. A place is left, top, right, bottom in px, its joint outside it. With them the courses' edges and
    how many slabs lie through two courses."""
    rng = np.random.default_rng(SEED)
    ch = lambda: int(round(rng.uniform(*COURSE_SPAN) * mh / SMALLER))
    tops = [mid]                                    # the joint's two rows are mid - 1 and mid: the line y = mid lies between them
    while tops[-1] < h: tops.append(tops[-1] + ch())
    ups = [mid]
    while ups[-1] > 0: ups.append(ups[-1] - ch())
    edges = sorted(set(ups + tops)); courses = []; above = []; held = []; tall = 0   # held: the slabs that lie through into this course, left and right
    for i, (top, bottom) in enumerate(zip(edges[:-1], edges[1:])):
        high = bottom - top; least = min(int(round(LEAST * high)), most // 2)
        draw = lambda: min(int(round(high * np.exp(rng.uniform(np.log(SQUARE), np.log(LONG))))), most)
        def end(x, e):                              # where the slab that begins at x ends: at the nearest place to its drawn length that stands clear of the joints above
            n = draw()
            if e is not None and e - x - n < least:  # the rest up to a slab that lies through would be a sliver
                if e - x <= most: return e
                n = (e - x) // 2
            for d in sorted(range(-3 * APART, 3 * APART + 1), key=abs):
                j = x + n + d
                if least <= j - x <= most and (e is None or e - j >= least) and not any(abs(j - a) < APART for a in above): return j
            raise AssertionError('no place for an upright joint clear of the course above')
        below = edges[i + 2] if i + 2 < len(edges) else None
        may = below is not None and bottom != mid and top >= 0 and below <= h and below - top <= most and TALL > 0
        here = []; course = []; through = []; x = -int(rng.integers(0, high)); last = -most
        for e in [l for l, _ in held] + [None]:
            while x < (w if e is None else e):
                j = end(x, e); foot = bottom
                if may and rng.random() < TALL and x >= most and x - last >= most and j <= w - most and (j - x) >= NARROW * (below - top):
                    foot = below; through.append((x, j)); last = j; tall += 1
                course.append((x + JOINT // 2, top + JOINT // 2, j - (JOINT - JOINT // 2), foot - (JOINT - JOINT // 2))); here.append(j); x = j
            if e is not None: x = dict(held)[e]; here.append(x)
        courses.append(course); above = sorted(set(here) | {l for l, _ in held}); held = through
    return courses, edges, tall


def build():
    tr = json.load(open(os.path.join(HERE, t8.TAKES_RECORD), encoding='utf-8'))
    assert tr['file'] == t8.TAKE, (tr['file'], t8.TAKE)
    raw = open(os.path.join(HERE, t8.TAKE), 'rb').read()
    assert t8.sha(raw) == tr['sha256'] and len(raw) == tr['bytes'], 'take 6 on disk is not the take its record names'
    lr = json.load(open(os.path.join(HERE, t8.LIE_RECORD), encoding='utf-8'))['first']
    assert lr['its_sha256'] == tr['sha256'], 'the lie was not measured on this take'
    t_lie = lr['slants_in_degrees_clockwise_from_level_falling_then_rising']['of_the_take']
    take = Image.open(io.BytesIO(raw)); mode = take.mode; a = np.asarray(take.convert('RGB')).astype(np.float64)
    h, w = a.shape[:2]
    pic, inside, m = t8.sheared(a, t_lie)
    pool, mw, mh, joint, found = t8.slabs(pic, inside)
    assert len(pool) >= 4 * AMONG, ('too few slabs found', len(pool))
    ring = json.load(open(os.path.join(HERE, t8.RING_RECORD), encoding='utf-8'))['first']; box = ring['box_of_the_view']
    assert box[2] - box[0] == box[3] - box[1] and w == h, 'the square of the still or the plate is no square'
    level = (ring['the_rings_middle_px'][1] - box[1]) * h / (box[3] - box[1])     # the level diameter of the ring, in the plate's px
    upright = (ring['the_rings_middle_px'][0] - box[0]) * w / (box[2] - box[0])
    mid = int(round(level)); assert 0 < mid < h and abs(mid - level) <= .5
    kr = json.load(open(os.path.join(HERE, KNIGHT_RECORD), encoding='utf-8'))['made']
    assert kr['the_plates_px'] == [w, h], 'the knight was measured against a plate of another size'
    knight = kr['level']['the_knights_length_px_of_the_plate']; most = int(LONGEST * knight)
    courses, edges, tall = court(w, h, mh, mid, most)
    assert (courses, edges, tall) == court(w, h, mh, mid, most), 'the seed does not give the same court twice'
    assert mid in edges and all(b - t >= 4 * JOINT for t, b in zip(edges[:-1], edges[1:]))
    places = [p for c in courses for p in c]
    assert all(x1 - x0 + JOINT <= most and y1 - y0 + JOINT <= most for x0, y0, x1, y1 in places), 'a slab is longer or higher than LONGEST of the knight'
    assert not any(y0 < mid < y1 for _, y0, _, y1 in places), "a slab lies through the joint on the ring's level line"
    shape = lambda b: np.log((b[1].stop - b[1].start) / (b[0].stop - b[0].start))
    rng = np.random.default_rng(SEED + 1); out = np.empty((h, w, 3), np.uint8); out[:] = joint
    used = np.zeros(len(pool), np.int64); canvas = Image.fromarray(out); laid = []; first = []   # laid: each place with its slab, in the order laid; first: where this course and the two above begin in it
    against = lambda p, q: q[0] - JOINT <= p[2] and q[2] + JOINT >= p[0] and q[1] - JOINT <= p[3] and q[3] + JOINT >= p[1]   # two places lie against each other across one joint, corners counted
    for course in courses:
        first = (first + [len(laid)])[-3:]      # a slab that lies through two courses began two courses above the places under its foot
        for p in course:
            x0, y0, x1, y1 = p
            bar = {k for q, k in laid[first[0]:] if against(p, q)}
            near = [k for k in sorted(range(len(pool)), key=lambda k: abs(shape(pool[k]) - np.log((x1 - x0) / (y1 - y0)))) if k not in bar][:AMONG]
            pick = [k for k in near if used[k] == min(used[q] for q in near)]
            k = pick[int(rng.integers(0, len(pick)))]; used[k] += 1; laid.append((p, k))
            canvas.paste(Image.fromarray(pic[pool[k]]).resize((x1 - x0, y1 - y0), Image.LANCZOS), (x0, y0))
    assert not any(k == l and against(p, q) for i, (p, k) in enumerate(laid) for q, l in laid[:i]), 'a slab of the pool lies against itself'
    out = np.array(canvas); rng = np.random.default_rng(SEED + 2); bands = []      # ward_take8_input.py's PICK 6: the dark lower side
    for x0, y0, x1, y1 in places:
        base = int(rng.integers(t8.LOWER[0], t8.LOWER[1] + 1)); x = max(x0, 0)
        while x < min(x1, w):
            run = int(rng.integers(t8.RUN[0], t8.RUN[1] + 1)); high = max(1, min(base + int(rng.integers(-1, 2)), y1 - y0 - 1)); bands.append(high)
            part = out[max(y1 - high, 0):min(y1, h), x:min(x + run, x1, w)]
            part[:] = np.clip(part.astype(np.float64) * t8.DARK + .5, 0, 255).astype(np.uint8); x += run
    canvas = Image.fromarray(out)
    assert out.shape == a.shape and (out[mid - 1:mid + (JOINT - JOINT // 2), :] == joint).all(), "no joint lies on the level line through the ring's middle"
    b_laid = io.BytesIO(); canvas.save(b_laid, 'JPEG', quality=QUALITY, subsampling=0); b_laid = b_laid.getvalue()
    n_laid = N_LAID.format(w=w, h=h); heights = [b - t for t, b in zip(edges[:-1], edges[1:])]
    lengths = sorted(x1 - x0 + JOINT for x0, _, x1, _ in places); highs = sorted(y1 - y0 + JOINT for _, y0, _, y1 in places)
    through = sorted(y1 - y0 + JOINT for i, c in enumerate(courses) for _, y0, _, y1 in c if y1 + (JOINT - JOINT // 2) != edges[i + 1])
    assert len(through) == tall
    mean = lambda v: [round(float(c), 1) for c in v.reshape(-1, 3).mean(axis=0)]
    record = {'what': "the first picture passed in with the ward's take 9: a court of level courses of unlike slabs laid by script of take 6's own slabs, a picture shown to the tool, not a picture of the game",
              'row': 'O1565, fault (10)',
              'first': {'file': n_laid, 'bytes': len(b_laid), 'sha256': t8.sha(b_laid), 'px': [w, h], 'jpeg_quality': QUALITY,
                        'made_of': 'assets-src/floor-la1/' + t8.TAKE, 'its_sha256': tr['sha256'], 'its_mode_as_given': mode,
                        'by': (f"as assets-src/floor-la1/ward_take8_input.py (its shear, its sieve, its joints {JOINT} px wide and its dark lower side, each px times {t8.DARK}, taken from it), the court alone turned: "
                               f"a slab's length is its course's height times a figure drawn by the seed {SEED} between {SQUARE} and {LONG}, never over {LONGEST} of the knight's length; "
                               f"here and there a slab lies through two courses, never through the joint on the ring's level line; no other colour turned"),
                        'pillow': PIL.__version__, 'numpy': np.__version__, 'scipy': scipy.__version__,
                        'the_lie_of_the_take_read_from': 'assets-src/floor-la1/' + t8.LIE_RECORD, 'the_map': [[round(float(v), 6) for v in row] for row in m],
                        'the_sheared_take_px': [pic.shape[1], pic.shape[0]], 'patches_found': found, 'slabs_in_the_pool': len(pool),
                        'the_middle_slab_of_the_take_px_breadth_and_height': [mw, mh], 'smaller': SMALLER,
                        'the_knights_length_read_from': 'assets-src/floor-la1/' + KNIGHT_RECORD, 'the_knights_length_px_of_the_plate': knight, 'no_slab_is_longer_or_higher_than_px': most,
                        'the_middle_slab_of_the_court_is': 'the middle of the lengths and of the heights of the slabs laid, each with its joint',
                        'the_middle_slab_of_the_court_px_breadth_and_height': [float(np.median(lengths)), float(np.median(highs))],
                        'courses': len(heights), 'course_heights_px_least_and_most': [min(heights), max(heights)],
                        'places': len(places), 'slab_lengths_px_least_and_most_with_the_joint': [lengths[0], lengths[-1]],
                        'slabs_that_lie_through_two_courses': tall, 'their_heights_px_least_and_most_with_the_joint': [through[0], through[-1]] if through else None,
                        'slabs_longer_than_high_by_less_than_a_quarter': sum(1 for x0, y0, x1, y1 in places if (x1 - x0) < 1.25 * (y1 - y0)),
                        'the_rings_middle_read_from': 'assets-src/floor-la1/' + t8.RING_RECORD, 'the_rings_middle_in_this_picture_px': [round(upright, 2), round(level, 2)],
                        'a_course_joint_lies_on_the_rows': [mid - 1, mid], 'the_joints_line_is_y': mid, 'it_lies_this_many_px_from_the_level_line_through_the_rings_middle': round(abs(mid - level), 2),
                        'the_joints_colour': joint, 'the_dark_lower_side_px_least_and_most': [min(bands), max(bands)],
                        'a_slab_of_the_pool_lies_this_often_least_and_most': [int(used.min()), int(used.max())],
                        'mean_colour_of_the_take': mean(a), 'mean_colour_of_this_picture': mean(out.astype(np.float64))},
              'picks': {'1': f'a course is {COURSE_SPAN[0]} to {COURSE_SPAN[1]} of the middle height of take 6 made {SMALLER} times smaller',
                        '2': f"a slab is {SQUARE} to {LONG} times as long as its course is high, even in the logarithm; never over {LONGEST} of the knight's length nor under {LEAST} of the course's height; upright joints at least {APART} px from those of the course above",
                        '3': f"of the slabs a share {TALL} by the seed lies through two courses where the two are not higher than {LONGEST} of the knight's length and the slab is at least {NARROW} times as long as high; never through the joint on the ring's level line",
                        '4': f'a slab drawn from the {AMONG} of nearest shape that do not already lie against its place, of those from the ones that lie least often; no slab of the pool lies against itself'}}
    return n_laid, b_laid, (json.dumps(record, indent=1) + '\n').encode()


def main():
    n_laid, b_laid, b_rec = build()
    for n in (n_laid, N_REC):
        assert not os.path.exists(os.path.join(OUT, n)), ('a file stands and is not written over', n)
    for n, b in ((n_laid, b_laid), (N_REC, b_rec)):
        with open(os.path.join(OUT, n), 'wb') as fh: fh.write(b)
        print(n, len(b), t8.sha(b))
    print('written', len(b_laid) + len(b_rec), 'B in 2 files')


if __name__ == '__main__':
    main()
