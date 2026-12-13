#!/usr/bin/env python3
"""The first picture passed in with THE WARD'S TAKE 11 (the ward alone, level flags, no course, THE LAY MADE UNLIKE),
written by script. Nothing painted here.

Row O1565, fault (10), the lord's ward of flagstones (the lead's kp129 (b) of Dec 13, 2026: the ward is the floors
builder's, a working look, 12 takes a piece; his fb105 (3) and (4)). A WORKING LOOK ONLY: nothing of it goes into a
pack, no key and no file of src before the look sample is approved.

  python3 -B assets-src/floor-la1/ward_take11_input.py

WHY. The eleventh sheet (take 10, ward_take10_input.py) read as a floor, level, with no course, and kept the stone
of take 9 (three eyes: mine, floor reader 2's and the lead's). Against it stood what I named and the lead took, his
fb109 (Dec 13, 2026, 2:36 PM MT): "one even net over the whole court, flags near one size, the pale line round every
flag." And its (1): "take 11 is your own pick by fb105 (3), and my eye asks it too, as you word it: this same court,
level and without courses; the lay made unlike by script (flags of more sizes, none small, the set-off broken so
that no step repeats); the pale line named to the tool first." The tool keeps its guide place for place, so the
cure is laid into the guide.

THIS SCRIPT lays the court of TAKE 6's OWN SLABS as ward_take10_input.py does (the shear, the sieve, the joints and
the dark shade are TAKEN FROM ward_take8_input.py, not typed again; the square cells, the thin dark lower side and
the green tufts are take 10's) and turns THE LAY. Take 10's court was WOVEN of two flags, a large one and a lesser
one, and then slid joint by joint: one weave over the whole court, and the eye found it. Here THE COURT IS LAID
TIER UNDER TIER BY THE SEED (PICK 3) on a net twice as fine (PICK 1): the feet of a tier make a line of level
stretches with a step between each two; the line of the next tier is sought under it, each stretch's end and foot
drawn by the seed among all that can lie; the flags are what lies between the two lines, their breadths drawn too.
NO FLAG IS NARROWER OR LOWER THAN THE LESSER FLAG OF TAKE 10's WEAVE (PICK 2, asserted against
ward_take10_input.py's own figures): a first lay of this script in scratch, which floor reader 2 read (Dec 13,
2026, 3:16 PM MT), laid 161 of 441 flags with a face under that flag, and the eye found the low ones first. And
flags larger than take 10's largest lie in the court. The slabs still lie LEVEL, no slant; no course runs through
and no upright joint runs on. HELD: the longest level joint and the longest upright joint are MEASURED on the net
afterwards and asserted against the two mosts of PICK 3, and it is counted and asserted that no four flags meet in
a point. That a joint ends against a flag after two or three flags is not counted: it holds by the lay (a stretch
is LEVEL_MOST cells long at most and a flag BROAD[0] cells broad at least).

THE JOINT BY THE RING'S LEVEL LINE (PICK 4) is no longer steered. The lead's fb109 (2): "THE JOINT BY THE LEVEL
LINE, weighed and not laid: taken. Where no course runs through, no joint can lie on that line from the gap to the
rim; my wish of fb108 (2) was no bound and is met as far as such a court can meet it." So no flag is moved for that
line here. What lies by it is MEASURED as take 10 measured it and written, left and right of the middle, for the
lords' builder to read: over what share of the line a level joint lies ON it, within one cell of it, within one cell
of take 10's net of it and within half a flag of it. The Pike Wall's gap is READ from the plan's card (game-plan/ENEMIES-lords.md, the card "V3. Pike Wall,
Castellan Vane", its line "When"), not typed.

THE PALE LINE (PICK 5): every slab of take 6 carries a pale line all round. Take 10 cut it off at the slab's two
sides and at its foot and let it stand along the upper edge; the tool then painted a pale line round every flag.
Here it is cut off at ALL FOUR sides before the slab is laid, and the take's words name it first of all that the
tool may not paint. The dark lower side is thin as take 10's (PICK 6), and GREEN IS LAID IN THE GUIDE as take 10
laid it: small tufts in the corners where joints meet and nowhere along a joint, in the middle colour of the green
px of the cut of the approved picture that is passed in second (PICK 7). No other colour is turned.

The picture it writes is a picture shown to the tool, NOT a picture of the game: the same slab of take 6 lies in it
several times, its joints are ruled lines of one width, and it is never laid in a view and never cut.

It writes two files into assets-src/floor-la1/prompts/ and nothing else, and takes nothing out:
  1. the court laid of take 6's slabs, a JPEG;
  2. a record of it, with its sums and what was measured.
It refuses to write over a file that stands.

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.
"""
import io, json, os, re, sys

sys.dont_write_bytecode = True
import numpy as np
import PIL
import scipy
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import ward_take8_input as t8                  # the shear, the sieve, the joints and the dark shade: taken, not typed again
import ward_take10_input as t10                # the lesser flag of take 10's weave and take 10's cell: read, not typed again

SEED = t8.SEED                                 # the build's one seed
KNIGHT_RECORD = 'proof/ward-take8-sheet.json'  # the ninth sheet's record: the knight's length in px of the plate, as the sheet's script measured it
# PICK 1 (mine, a working pick; undo: CELLS = t10.CELLS, which is take 10's net): THE COURT IS A NET OF SQUARE CELLS,
# TWICE AS FINE AS TAKE 10's. A cell's side is take 6's middle slab's height made SMALLER times smaller
# (ward_take9_input.py's figure, take 10's too), divided by CELLS. On the finer net a flag's breadth, its height and
# the step between two feet are each drawn from twice as many sizes. One line of the net lies on the level line
# through the ring's middle. Not numbers of the game: how a picture shown to the tool is made.
SMALLER, CELLS = 2.3, 6
# PICK 2 (mine, a working pick; undo: BROAD, HIGH, LONGEST = (10, 16), (6, 12), 0.75, which are take 10's bounds on
# this net): A FLAG IS BROAD[0] to BROAD[1] CELLS BROAD AND HIGH[0] to HIGH[1] CELLS HIGH, ALWAYS BROADER THAN HIGH.
# NONE SMALL (the lead's fb109 (1): "flags of more sizes, none small"): no flag is narrower or lower than the lesser
# flag of take 10's weave (ward_take10_input.py's WEAVE, CELLS and SMALLER, read there, not typed here), which is
# asserted. Floor reader 2 on the least face of a flag at take 10's lesser flag (Dec 13, 2026, 3:18 PM MT): "has no
# line against it by my read of fb109 (1)"; here the breadth and the height are each held, which holds the face.
# Take 10's own slides had made flags narrower and lower than that (its record: 5 by 3 of its cells). No flag is
# longer than LONGEST of the knight's length (the lead's fb107 (3): "no slab as wide as he is long"), which is
# asserted, not trusted. LONGEST and HIGH[1] are over take 10's, so that flags larger than take 10's largest lie in
# the court (the lead's fb108 (1): "large flags alone, each wider than high"), and the lay of PICK 3 uses every
# breadth and every height between the bounds, where take 10's weave used two flags.
BROAD, HIGH, LONGEST = (12, 18), (8, 14), 0.85
# PICK 3 (mine, a working pick, on the lead's fb109 (1); undo: ward_take10_input.py's weave and slides): THE LAY IS
# MADE UNLIKE, TIER UNDER TIER, BY THE SEED. The feet of a tier make a line of level stretches with a step between
# each two. The line of the next tier is sought under it, stretch by stretch from the left: every end and every
# foot that can lie is tried, in an order drawn by the seed, before the tier is given up. The flags of the tier are
# what lies between the two lines: under each stretch, between its ends and the steps of the line above, flags
# side by side with one foot, their breadths drawn by the seed among all that fit.
#   LEVEL_LEAST, LEVEL_MOST: a stretch is so many cells long, and so is a level joint; shorter only at the two
#     edges of the net, outside the picture. LEVEL_MOST is under four flags of the least breadth (the lead's
#     fb108 (1): "a level joint ending against a higher flag after two or three slabs").
#   UPRIGHT_MOST: the most cells an upright joint may run. The joint at a step of a line runs on down to the foot
#     of the flags under it and ends there against a flag. In px it is take 10's.
#   STEP_LEAST, STEP_MOST: the foot of a stretch lies so many cells over or under the foot of the stretch at its
#     left: never level with it, and never one cell off, which would read as a course that wavers.
#   APART: an upright joint lies under no upright joint that ends on the line above, nor nearer to one than so
#     many cells: no four flags meet in a point, and no two upright joints stand a hair apart.
#   DRIFT: a foot that strays no further than so many cells from where the tier's feet would lie, were all its
#     flags of the middle height, is tried first (the tiers do not run away over the court).
#   TRIES, TRIED_MOST, ANEW_MOST, AGAIN, DEEP: the bounds of the search. A tier's search that is not through
#     after TRIED_MOST steps is begun again in another order, TRIES times at most. Where every way was tried and
#     no line lies under a tier, that tier is taken up and laid anew, and one tier more for every AGAIN dead ends
#     under the same tier; over ANEW_MOST dead ends the script stops and writes nothing. DEEP: how many cells
#     under the picture the net reaches, for the last tier's feet.
# The longest joints are MEASURED on the net afterwards, asserted against the two mosts and written: not hidden.
# With take 10's bounds of a flag on this net and a step of up to six cells, my probes in scratch found no court:
# the tier under the first had no line (STATED: probes, held by no test).
# Not numbers of the game: how a picture shown to the tool is made.
LEVEL_LEAST, LEVEL_MOST, UPRIGHT_MOST = 22, 42, 22
STEP_LEAST, STEP_MOST, APART, DRIFT = 2, 4, 2, 6
TRIES, TRIED_MOST, ANEW_MOST, AGAIN, DEEP = 40, 4000, 400, 3, 72
# PICK 4 (the lead's fb109 (2): "weighed and not laid: taken"; undo: ward_take10_input.py's PICK 4, which steered
# the weave by this line): THE JOINT BY THE RING'S LEVEL LINE IS MEASURED AND NOT STEERED. The Pike Wall's gap is
# read from the plan (PLAN, the card CARD, the words GAP_WORDS: game-plan/ENEMIES-lords.md l.85 as it stands on Dec
# 13, 2026; its two rows' breadth from ROW_WORDS, l.88), never typed here. No flag is moved for that line. What
# share of the line holds a joint is MEASURED on the finished court and written, not asserted.
PLAN, CARD = 'game-plan/ENEMIES-lords.md', '### V3. Pike Wall, Castellan Vane'
GAP_WORDS, ROW_WORDS = r'leaving a ([0-9.]+) L gap at the center', r'inside the two ([0-9.]+) L wide segments'
# PICK 5 (mine, a working pick; undo: OFF_HEAD = 0, which is take 10's): THE PALE LINE OF TAKE 6's SLABS IS CUT OFF
# AT ALL FOUR SIDES before the slab is laid: at the two sides (OFF_SIDE of the slab's breadth each), at the foot
# (OFF_FOOT of its height) and, new here, along the upper edge (OFF_HEAD of its height: the foot's share, a pick, not
# measured on the slabs). Take 10 let the upper line stand, and its take had a pale line round every flag (the lead's
# fb109). Shares of a slab of the picture handed, not px of the game.
OFF_SIDE, OFF_FOOT, OFF_HEAD = 0.07, 0.10, 0.10
# PICK 6 (mine, a working pick, take 10's; undo: LOWER = t8.LOWER): the dark lower side of ward_take8_input.py's PICK 6, thinner
# (the lead's fb108 (4): "a broad dark foot under each slab can make it stand up like a block"): a flag's is LOWER[0]
# to LOWER[1] px, and each stretch of it one px more or less, as ward_take8_input.py steps it: 1 to 4 px in all.
LOWER = (2, 3)
# PICK 7 (mine, a working pick, take 10's; undo: TUFT = 0): GREEN IS LAID IN THE GUIDE. The tenth sheet's take grew green all
# along its level joints, which ruled them the more. Here the green is a tuft in a corner where joints meet: at the
# lower left corner of a flag, with the chance TUFT, RUN_TUFT[0] to RUN_TUFT[1] px of the level joint under the flag
# and UP_TUFT[0] to UP_TUFT[1] px of the upright joint at its left, in the middle colour of the px of the approved
# cut (RING_RECORD's second picture, read from that record with its sum) whose green is over both its red and its
# blue by GREENER or more. Not numbers of the game: how a picture shown to the tool is made.
TUFT, RUN_TUFT, UP_TUFT, GREENER = 0.3, (6, 14), (3, 8), 10
# As ward_take9_input.py's PICK 4: a slab is drawn from the AMONG slabs of the pool whose shape is nearest its place's
# among those that do not already lie against that place, the least used first.
AMONG = 12
JOINT, QUALITY = t8.JOINT, t8.QUALITY
OUT = os.path.join(HERE, 'prompts')
N_LAID = 'ward take 11 input take 6 slabs laid level tier under tier by the seed - {w}x{h}.jpg'
N_REC = 'ward take 11 input.json'


def court(w, h, u, mid):
    """The flags of the court, by the seed, on a net of cells of u px: each flag is its upper row, its left column,
    its breadth and its height in cells. With them the net (which flag holds which cell), the px of the net's first
    column and row, the row whose upper line is the ring's level line, how many tiers were laid and how often a tier
    was taken up, how many flags lie on the whole net, and what was counted against PICK 3 on the whole net.
    THE LAY of PICK 3, tier under tier from the upper edge down. The feet of a tier make a line of level stretches
    with a step between each two. The line of the next tier is sought under it, stretch by stretch from the left,
    each stretch's end and foot drawn by the seed among all that can lie: a stretch is LEVEL_LEAST to LEVEL_MOST
    cells long, its foot lies STEP_LEAST to STEP_MOST cells over or under the foot of the stretch at its left, its
    end lies under no upright joint that ends on the line above nor nearer to one than APART cells, and the upright
    joint at each step of the line above ends on its foot, no longer than UPRIGHT_MOST cells. The flags of the tier
    are what lies between the two lines: under each stretch, between its ends and the steps of the line above,
    flags side by side with one foot, each a flag of PICK 2, none of their upright joints under one that ends on
    the line above nor nearer to it than APART cells. So every joint, level or upright, ends against a flag, no
    four flags meet in a point, and no breadth, no height and no step is laid by a rule that repeats. Where no line
    can lie under a tier, that tier is taken up and laid anew."""
    rng = np.random.default_rng(SEED)
    pad = 2 * HIGH[1]; k = pad + -(-mid // u); y0 = mid - k * u                  # row k's upper line is y = mid
    nrow = k + -(-(h - mid) // u) + pad; tall = nrow + DEEP                     # the net is larger than the picture by more than a flag on every side; the last tier may end under row nrow
    x0 = -2 * BROAD[1] * u - int(rng.integers(0, u)); ncol = -(-(w - x0) // u) + 2 * BROAD[1]
    most = lambda bw: min(HIGH[1], bw - 1)                                       # how high a flag of a breadth may be: broader than high
    assert HIGH[0] <= most(BROAD[0]), 'a flag of the least breadth has no height'
    good = lambda f: BROAD[0] <= f[2] <= BROAD[1] and HIGH[0] <= f[3] <= HIGH[1] and f[2] > f[3]
    def over(t, limit):                                                         # of a table of True and False: the runs of True in its rows, each run's cells over the limit, summed
        p = np.zeros((t.shape[0], t.shape[1] + 2), np.int8); p[:, 1:-1] = t; dd = np.diff(p.ravel())
        n = np.flatnonzero(dd == -1) - np.flatnonzero(dd == 1); return int(np.maximum(n - limit, 0).sum())
    def count(occ):                                                             # counted against PICK 3 on the whole net: the cells of level joints over LEVEL_MOST, of upright joints over UPRIGHT_MOST, and the points where four flags meet
        lev = (occ[:-1] != occ[1:]) & (occ[:-1] >= 0) & (occ[1:] >= 0); upr = (occ[:, :-1] != occ[:, 1:]) & (occ[:, :-1] >= 0) & (occ[:, 1:] >= 0)
        return over(lev, LEVEL_MOST), over(upr[pad:].T, UPRIGHT_MOST), int((lev[:, :-1] & lev[:, 1:] & upr[:-1] & upr[1:]).sum())   # the upright joints from the picture's upper edge down: over it the net's own edge begins them
    known = {}
    def ways(n, barred, high):                                                  # every filling of n cells with flags of one height side by side, none of their joints at a barred cell: the breadths from the left
        key = (n, barred, high)
        if key not in known:
            known[key] = [[]] if n == 0 else [[bw] + rest for bw in range(BROAD[0], BROAD[1] + 1) if bw <= n and HIGH[0] <= high <= most(bw) and (bw == n or bw not in barred)
                                              for rest in ways(n - bw, frozenset(m - bw for m in barred if m > bw), high)]
        return known[key]
    def room(p, q, shut):                                                       # can the cells from p to q be filled with flags side by side, whatever their height, none of their joints at a shut cell
        can = [True] + [False] * (q - p)
        for n in range(1, q - p + 1):
            can[n] = (n == q - p or p + n not in shut) and any(n - bw >= 0 and can[n - bw] for bw in range(BROAD[0], BROAD[1] + 1))
        return can[q - p]
    def free(x, c, joints):                                                     # can the next tier lie under a stretch from x to c with these upright joints: a step of its line under it with flags at both its sides, or, at an edge of the net, flags under the whole stretch
        shut = {b + d for b in joints for d in range(1 - APART, APART)}
        return any(m not in shut and room(x, m, shut) and room(m, c, shut) for m in range(x + BROAD[0], c - BROAD[0] + 1)) or ((x == 0 or c == ncol) and room(x, c, shut))
    tried = [0]
    def tier(line, cuts, began):
        """One tier under the line (its stretches: first column, end, foot) or None. cuts: the columns of the upright
        joints that end on the line; began: for the column of each step of the line, the row where its joint begins."""
        steps = [s for s, _, _ in line[1:]]; barred = {c + d for c in cuts for d in range(1 - APART, APART)}
        top = lambda x: next(a for s, e, a in line if s <= x < e)
        aim = sum((e - s) * a for s, e, a in line) / ncol + (HIGH[0] + HIGH[1]) / 2          # where the tier's feet lie in the middle, were all its flags of the middle height
        parts = lambda x, c: [(p, q, top(p)) for e in [[x] + [b for b in steps if x < b < c] + [c]] for p, q in zip(e, e[1:])]   # what lies under a stretch from x to c, between its ends and the steps of the line above: first column, end, upper row
        fit = lambda p, q, high: ways(q - p, frozenset(m - p for m in barred if p < m < q), high)
        held = {}
        def lay(x, c, v):                                                       # every way the flags can lie under a stretch from x to c with its foot at v so that a cell is left where the next tier's step can lie: for each, the breadths under each part, and the columns of its upright joints
            if (x, c, v) not in held:
                ps = parts(x, c); out = [([], {p for p, _, _ in ps[1:]})]
                for p, q, a in ps: out = [(lots + [lot], joints | {p + sum(lot[:i]) for i in range(1, len(lot))}) for lots, joints in out for lot in fit(p, q, v - a)]
                held[x, c, v] = [(lots, joints) for lots, joints in out if free(x, c, joints)]
            return held[x, c, v]
        dead = set()
        def go(x, before):                                                      # the stretches from column x on, each its first column, its end and its foot; before: the foot of the stretch at its left
            if x == ncol: return []
            if (x, before) in dead: return None                                 # from here no line lies: every end and foot was tried
            tried[0] += 1
            if tried[0] > TRIED_MOST: return None
            can = []
            for c in range(x + BROAD[0], min(x + LEVEL_MOST, ncol) + 1):
                if c - x < LEVEL_LEAST and x > 0 and c < ncol: continue        # only at the two edges of the net, outside the picture, a stretch may be shorter
                if c < ncol and (c in barred or any(abs(b - c) < BROAD[0] for b in steps)): continue
                ps = parts(x, c); inner = [p for p, _, _ in ps[1:]]
                if any(q - p < BROAD[0] for p, q, _ in ps) or not free(x, c, inner): continue
                lo = max(a for _, _, a in ps) + HIGH[0]; hi = min([a + HIGH[1] for _, _, a in ps] + [began[b] + UPRIGHT_MOST for b in inner if began[b] > 0])   # an upright joint that begins on the upper edge of the net ends over the picture, pad rows down at most, and is not bounded
                can += [(c, v) for v in range(lo, hi + 1) if (before is None or STEP_LEAST <= abs(v - before) <= STEP_MOST) and lay(x, c, v)]
            can = [can[int(i)] for i in rng.permutation(len(can))]
            can.sort(key=lambda cv: abs(cv[1] - aim) > DRIFT)                   # first the feet that stray no further than DRIFT from the tier's middle
            for c, v in can:
                rest = go(c, v)
                if rest is not None: return [(x, c, v)] + rest
                if tried[0] > TRIED_MOST: return None
            dead.add((x, before)); return None
        got = go(0, None)
        if got is None: return None
        new, cuts2 = [], set()
        for x, c, v in got:
            all_ = lay(x, c, v); lots, joints = all_[int(rng.integers(0, len(all_)))]   # the flags under the stretch, by the seed
            for (p, _, a), lot in zip(parts(x, c), lots):
                for bw in lot: new.append((a, p, bw, v - a)); p += bw
            cuts2 |= joints
        return new, got, cuts2, {x: top(x) for x, _, _ in got[1:]}
    occ = np.full((tall, ncol), -1, np.int64); flags = []; laid = [([(0, ncol, 0)], set(), {}, 0)]; anew = 0; ends = {}      # laid: under each tier the line it left, the upright joints that end on it, where its steps' joints begin, and how many flags lay before it
    while min(a for _, _, a in laid[-1][0]) < nrow:
        line, cuts, began, _ = laid[-1]; got = None
        for _ in range(TRIES):
            tried[0] = 0; got = tier(line, cuts, began)
            if got is not None or tried[0] <= TRIED_MOST: break                 # laid, or every way was tried and none lies
        if got is None:                                                         # no tier lies under this line: the tier over it is taken up and laid anew
            anew += 1; assert anew <= ANEW_MOST and len(laid) > 1, ('the lay comes to too many dead ends', anew, len(laid))
            ends[len(laid)] = ends.get(len(laid), 0) + 1                      # one tier is taken up, and one more for every AGAIN dead ends under the same tier
            for _ in range(min(1 + ends[len(laid)] // AGAIN, len(laid) - 1)):
                _, _, _, n0 = laid.pop()
                for f in flags[n0:]: occ[f[0]:f[0] + f[3], f[1]:f[1] + f[2]] = -1
                del flags[n0:]
            continue
        new, line2, cuts2, began2 = got; n0 = len(flags)
        for f in new:
            assert f[0] + f[3] <= tall and (occ[f[0]:f[0] + f[3], f[1]:f[1] + f[2]] < 0).all(), 'a flag would lie on another or under the net'
            occ[f[0]:f[0] + f[3], f[1]:f[1] + f[2]] = len(flags); flags.append(f)
        laid.append((line2, cuts2, began2, n0))
    assert all(good(f) for f in flags) and all((occ[f[0]:f[0] + f[3], f[1]:f[1] + f[2]] == n).all() for n, f in enumerate(flags)) and sum(f[2] * f[3] for f in flags) == int((occ >= 0).sum()), 'the net and the flags do not agree'
    return flags, occ, x0, y0, k, (len(laid) - 1, anew), len(flags), count(occ)


def runs(lines):
    """The longest run of True in each row of a table of True and False, and where: (length, row, first column)."""
    best = (0, 0, 0)
    for r, row in enumerate(lines):
        n = 0
        for c, v in enumerate(list(row) + [False]):
            if v: n += 1
            else:
                if n > best[0]: best = (n, r, c - n)
                n = 0
    return best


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
    rr_ = json.load(open(os.path.join(HERE, t8.RING_RECORD), encoding='utf-8')); ring = rr_['first']; box = ring['box_of_the_view']
    assert box[2] - box[0] == box[3] - box[1] and w == h, 'the square of the still or the plate is no square'
    level = (ring['the_rings_middle_px'][1] - box[1]) * h / (box[3] - box[1])     # the level diameter of the ring, in the plate's px
    upright = (ring['the_rings_middle_px'][0] - box[0]) * w / (box[2] - box[0])
    radius = ring['the_rings_radius_px'] * w / (box[2] - box[0]); px_l = ring['px_a_L'] * w / (box[2] - box[0])
    mid = int(round(level)); assert 0 < mid < h and abs(mid - level) <= .5
    plan = open(os.path.join(HERE, '..', '..', PLAN), encoding='utf-8').read().split('\n'); at = plan.index(CARD)   # PICK 4: the Pike Wall's gap and its rows' breadth, read from the plan's card
    card = plan[at + 1:next(n for n in range(at + 1, len(plan) + 1) if n == len(plan) or plan[n].startswith('#'))]
    read = lambda words: [(at + 2 + n, float(g.group(1))) for n, l in enumerate(card) for g in [re.search(words, l)] if g]
    gaps, rows_ = read(GAP_WORDS), read(ROW_WORDS); assert len(gaps) == 1 and len(rows_) == 1, ("the plan's card does not say the gap or the rows' breadth once", gaps, rows_)
    (gap_line, gap_l), (row_line, row_l) = gaps[0], rows_[0]; gap = gap_l * px_l
    kr = json.load(open(os.path.join(HERE, KNIGHT_RECORD), encoding='utf-8'))['made']
    assert kr['the_plates_px'] == [w, h], 'the knight was measured against a plate of another size'
    knight = kr['level']['the_knights_length_px_of_the_plate']; most = int(LONGEST * knight)
    u = int(round(mh / SMALLER / CELLS)); assert BROAD[1] * u <= most and HIGH[1] * u <= most, 'a flag would be longer or higher than LONGEST of the knight'
    assert SMALLER == t10.SMALLER; u10 = int(round(mh / t10.SMALLER / t10.CELLS)); lesser = min(t10.WEAVE, key=lambda f: f[0] * f[1])   # PICK 2: take 10's cell and the lesser flag of its weave
    assert BROAD[0] * u >= lesser[0] * u10 and HIGH[0] * u >= lesser[1] * u10, "a flag could be narrower or lower than the lesser flag of take 10's weave"
    got = court(w, h, u, mid); again = court(w, h, u, mid)
    assert got[0] == again[0] and (got[1] == again[1]).all() and got[2:] == again[2:], 'the seed does not give the same court twice'
    flags, occ, x0, y0, k, (tiers, anew), on_the_net, now = got
    assert y0 + k * u == mid
    place = lambda f: (x0 + f[1] * u + JOINT // 2, y0 + f[0] * u + JOINT // 2, x0 + (f[1] + f[2]) * u - (JOINT - JOINT // 2), y0 + (f[0] + f[3]) * u - (JOINT - JOINT // 2))
    seen = [(n, place(f)) for n, f in enumerate(flags)]; seen = [(n, p) for n, p in seen if p[0] < w and p[2] > 0 and p[1] < h and p[3] > 0]   # the flags that lie in the picture, whole or in part
    places = [p for _, p in seen]
    assert all(BROAD[0] <= f[2] <= BROAD[1] and HIGH[0] <= f[3] <= HIGH[1] and f[2] > f[3] for f in flags), 'a flag is no flag of PICK 2'
    lengths = sorted(flags[n][2] * u for n, _ in seen); highs = sorted(flags[n][3] * u for n, _ in seen)
    # what the net holds, measured on the cells that lie in the picture: a level joint lies under a cell where the cell below is another flag's; an upright joint right of a cell where the next cell is another flag's
    r0, r1 = (-y0) // u, (h - 1 - y0) // u; c0, c1 = (-x0) // u, (w - 1 - x0) // u       # the rows and columns of the net that lie in the picture, whole or in part
    net = occ[r0:r1 + 1, c0:c1 + 1]; assert (net >= 0).all(), 'a cell of the picture holds no flag'
    lev = net[:-1, :] != net[1:, :]; upr = (net[:, :-1] != net[:, 1:]).T
    on_ring = k - 1 - r0; ring_row = lev[on_ring]
    lev_most = runs(lev); upr_most = runs(upr)
    edges = np.flatnonzero(np.diff(np.concatenate(([0], ring_row.astype(np.int8), [0])))); px = lambda c: int(min(max(x0 + (c + c0) * u, 0), w))
    on_line = [[px(a_), px(b_)] for a_, b_ in zip(edges[::2].tolist(), edges[1::2].tolist())]   # the level joints that lie on the ring's level line, from px to px
    assert lev_most[0] <= LEVEL_MOST and upr_most[0] <= UPRIGHT_MOST and now == (0, 0, 0), ('a joint runs over the pick\'s most, or four flags meet in a point', lev_most, upr_most, now)   # PICK 3, held: in the picture and on the whole net
    assert all(flags[n][2] * u >= lesser[0] * u10 and flags[n][3] * u >= lesser[1] * u10 for n, _ in seen), "a flag in the picture is narrower or lower than the lesser flag of take 10's weave"   # PICK 2, held
    def by_cells(t):                                                              # of a table of True and False: how many runs of True of each length its rows hold
        p_ = np.zeros((t.shape[0], t.shape[1] + 2), np.int8); p_[:, 1:-1] = t; dd = np.diff(p_.ravel())
        n_, c_ = np.unique(np.flatnonzero(dd == -1) - np.flatnonzero(dd == 1), return_counts=True); return {str(int(a_)): int(b_) for a_, b_ in zip(n_, c_)}
    steps = {}                                                                    # PICK 3, measured: the set-off, the step between the feet of two flags that lie side by side in the picture
    for n, _ in seen:
        f = flags[n]; r_, c_ = f[0] + f[3] - 1, f[1] + f[2]
        if r0 <= r_ <= r1 and c0 <= c_ <= c1 and occ[r_, c_] >= 0:
            g = flags[occ[r_, c_]]; d_ = g[0] + g[3] - f[0] - f[3]; steps[str(d_)] = steps.get(str(d_), 0) + 1
    half_flag = float(np.median(highs)) / 2                                       # half a flag: half the middle height of the flags that lie in the picture, with the joint
    xs = np.arange(max(int(np.ceil(upright - radius)), 0), min(int(np.floor(upright + radius)) + 1, w))   # the px columns of the ring's level diameter
    away = np.array([min((abs(y0 + (r0 + r + 1) * u - mid) for r in np.flatnonzero(lev[:, c])), default=h) for c in (xs - x0) // u - c0])   # how far the nearest level joint lies from the line, px column by px column
    part = {'left_of_the_middle': xs + .5 < upright, 'right_of_the_middle': xs + .5 >= upright,
            'left_outer_part_from_the_gap_to_the_rim': xs + .5 <= upright - gap / 2, 'right_outer_part_from_the_gap_to_the_rim': xs + .5 >= upright + gap / 2,
            'the_gap': np.abs(xs + .5 - upright) < gap / 2}
    share = {n: {'px_columns': int(v.sum()), 'a_level_joint_on_the_line': round(float((away[v] == 0).mean()), 3), 'a_level_joint_within_one_cell_of_it': round(float((away[v] <= u).mean()), 3), 'a_level_joint_within_one_cell_of_take_10s_net_of_it': round(float((away[v] <= u10).mean()), 3), 'a_level_joint_within_half_a_flag_of_it': round(float((away[v] <= half_flag).mean()), 3),
                 'a_level_joint_within_half_the_pike_rows_breadth_of_it': round(float((away[v] <= row_l * px_l / 2).mean()), 3)} for n, v in part.items()}
    shape = lambda b: np.log((b[1].stop - b[1].start) * (1 - 2 * OFF_SIDE) / ((b[0].stop - b[0].start) * (1 - OFF_FOOT - OFF_HEAD)))
    rng = np.random.default_rng(SEED + 1); out = np.empty((h, w, 3), np.uint8); out[:] = joint
    used = np.zeros(len(pool), np.int64); canvas = Image.fromarray(out); laid = []
    against = lambda p, q: q[0] - JOINT <= p[2] and q[2] + JOINT >= p[0] and q[1] - JOINT <= p[3] and q[3] + JOINT >= p[1]   # two places lie against each other across one joint, corners counted
    for p in places:
        x0p, y0p, x1p, y1p = p
        bar = {s for q, s in laid if against(p, q)}
        near = [s for s in sorted(range(len(pool)), key=lambda s: abs(shape(pool[s]) - np.log((x1p - x0p) / (y1p - y0p)))) if s not in bar][:AMONG]
        pick = [s for s in near if used[s] == min(used[q] for q in near)]
        s = pick[int(rng.integers(0, len(pick)))]; used[s] += 1; laid.append((p, s))
        slab = pic[pool[s]]; sh, sw = slab.shape[:2]; off, of, oh = int(round(OFF_SIDE * sw)), int(round(OFF_FOOT * sh)), int(round(OFF_HEAD * sh))
        canvas.paste(Image.fromarray(np.ascontiguousarray(slab[oh:sh - of, off:sw - off])).resize((x1p - x0p, y1p - y0p), Image.LANCZOS), (x0p, y0p))
    assert not any(s == l and against(p, q) for i, (p, s) in enumerate(laid) for q, l in laid[:i]), 'a slab of the pool lies against itself'
    out = np.array(canvas); rng = np.random.default_rng(SEED + 2); bands = []      # ward_take8_input.py's PICK 6, thinner (PICK 6 here): the dark lower side
    for x0p, y0p, x1p, y1p in places:
        base = int(rng.integers(LOWER[0], LOWER[1] + 1)); x = max(x0p, 0)
        while x < min(x1p, w):
            run = int(rng.integers(t8.RUN[0], t8.RUN[1] + 1)); high = max(1, min(base + int(rng.integers(-1, 2)), y1p - y0p - 1)); bands.append(high)
            part_ = out[max(y1p - high, 0):min(y1p, h), x:min(x + run, x1p, w)]
            part_[:] = np.clip(part_.astype(np.float64) * t8.DARK + .5, 0, 255).astype(np.uint8); x += run
    assert out.shape == a.shape
    for c in np.flatnonzero(ring_row):                                            # the joint on the level line is in the picture: its two rows, cell by cell, are the joint's colour
        xa, xb = max(x0 + (c + c0) * u + JOINT, 0), min(x0 + (c + c0 + 1) * u - JOINT, w)
        assert (out[mid - 1:mid + (JOINT - JOINT // 2), xa:xb] == joint).all(), ("no joint lies on the level line through the ring's middle where the net has one", int(c))
    sr = rr_['second']; cut_raw = open(os.path.join(OUT, sr['file']), 'rb').read()      # PICK 7: the green of the approved cut, and the tufts
    assert t8.sha(cut_raw) == sr['sha256'] and sr['px_untouched'], 'the cut of the approved picture is not the one its record names'
    cut = np.asarray(Image.open(io.BytesIO(cut_raw)).convert('RGB')).astype(np.int64); gpx = (cut[..., 1] - cut[..., 0] >= GREENER) & (cut[..., 1] - cut[..., 2] >= GREENER)
    assert gpx.sum() >= 1000, ('too few green px in the approved cut', int(gpx.sum()))
    green = [int(v) for v in np.median(cut[gpx], axis=0)]; rng = np.random.default_rng(SEED + 3); tufts = 0
    for x0p, y0p, x1p, y1p in places:
        run, up = int(rng.integers(RUN_TUFT[0], RUN_TUFT[1] + 1)), int(rng.integers(UP_TUFT[0], UP_TUFT[1] + 1))
        if rng.random() >= TUFT: continue
        cl = lambda v, n: min(max(v, 0), n)                                       # a joint is the JOINT px before a place's first px and the JOINT px after its last
        out[cl(y1p, h):cl(y1p + JOINT, h), cl(x0p - JOINT, w):cl(min(x0p + run, x1p - 1), w)] = green        # the level joint under the flag, from its lower left corner
        out[cl(max(y1p - up, y0p + 1), h):cl(y1p + JOINT, h), cl(x0p - JOINT, w):cl(x0p, w)] = green          # the upright joint at its left, up from that corner
        tufts += 1
    canvas = Image.fromarray(out)
    b_laid = io.BytesIO(); canvas.save(b_laid, 'JPEG', quality=QUALITY, subsampling=0); b_laid = b_laid.getvalue()
    n_laid = N_LAID.format(w=w, h=h)
    kinds = {}
    for n, _ in seen: kinds[f'{flags[n][2]} by {flags[n][3]}'] = kinds.get(f'{flags[n][2]} by {flags[n][3]}', 0) + 1
    mean = lambda v: [round(float(c), 1) for c in v.reshape(-1, 3).mean(axis=0)]
    record = {'what': "the first picture passed in with the ward's take 11: a court of level flags with no course running through, the lay made unlike tier under tier by the seed, laid by script of take 6's own slabs, a picture shown to the tool, not a picture of the game",
              'row': 'O1565, fault (10)',
              'first': {'file': n_laid, 'bytes': len(b_laid), 'sha256': t8.sha(b_laid), 'px': [w, h], 'jpeg_quality': QUALITY,
                        'made_of': 'assets-src/floor-la1/' + t8.TAKE, 'its_sha256': tr['sha256'], 'its_mode_as_given': mode,
                        'by': (f"as assets-src/floor-la1/ward_take8_input.py (its shear, its sieve, its joints {JOINT} px wide and its dark shade, each px times {t8.DARK}, taken from it), the court turned: "
                               f"a net of cells of {u} px; a flag {BROAD[0]} to {BROAD[1]} cells broad and {HIGH[0]} to {HIGH[1]} high, always broader than high, none narrower or lower than the lesser flag of take 10's weave ({lesser[0]} by {lesser[1]} of its cells of {u10} px); the seed {SEED}; "
                               f"the court laid tier under tier: the line of a tier's feet sought under the line above it, stretch by stretch, each stretch {LEVEL_LEAST} to {LEVEL_MOST} cells long (shorter only at the two edges of the net), its foot {STEP_LEAST} to {STEP_MOST} cells over or under the foot of the stretch at its left, every end and foot that can lie tried in an order drawn by the seed (first a foot within {DRIFT} cells of the tier's middle); "
                               f"the flags between the two lines side by side with one foot under each part of a stretch, their breadths drawn by the seed, no upright joint under one that ends on the line above nor nearer to it than {APART} cells; "
                               f"no level joint runs over {LEVEL_MOST} cells, no upright one over {UPRIGHT_MOST}, no four flags meet in a point; "
                               f"the ring's level line steers nothing: what lies by it is measured on the finished court; "
                               f"the pale line of each slab cut off at its sides ({OFF_SIDE} of its breadth each), at its foot ({OFF_FOOT} of its height) and along its upper edge ({OFF_HEAD} of its height); the dark lower side {LOWER[0]} to {LOWER[1]} px by flag, each stretch one px more or less; "
                               f"green tufts in the corners of the joints at {TUFT} of the flags, in the middle colour of the green px of the approved cut; no other colour turned"),
                        'pillow': PIL.__version__, 'numpy': np.__version__, 'scipy': scipy.__version__,
                        'the_lie_of_the_take_read_from': 'assets-src/floor-la1/' + t8.LIE_RECORD, 'the_map': [[round(float(v), 6) for v in row] for row in m],
                        'the_sheared_take_px': [pic.shape[1], pic.shape[0]], 'patches_found': found, 'slabs_in_the_pool': len(pool),
                        'the_middle_slab_of_the_take_px_breadth_and_height': [mw, mh], 'smaller': SMALLER, 'a_cell_px': u, 'a_cell_L': round(u / px_l, 3),
                        'the_lesser_flag_of_take_10s_weave_read_from': 'assets-src/floor-la1/ward_take10_input.py', 'a_cell_of_take_10s_net_px': u10, 'the_lesser_flag_of_take_10s_weave_px_breadth_and_height': [lesser[0] * u10, lesser[1] * u10],
                        'no_flag_is_narrower_or_lower_than_px': [BROAD[0] * u, HIGH[0] * u],
                        'the_knights_length_read_from': 'assets-src/floor-la1/' + KNIGHT_RECORD, 'the_knights_length_px_of_the_plate': knight, 'no_slab_is_longer_or_higher_than_px': most,
                        'the_middle_slab_of_the_court_is': 'the middle of the lengths and of the heights of the flags that lie in the picture, each with its joint',
                        'the_middle_slab_of_the_court_px_breadth_and_height': [float(np.median(lengths)), float(np.median(highs))],
                        'places': len(places), 'slab_lengths_px_least_and_most_with_the_joint': [lengths[0], lengths[-1]], 'slab_heights_px_least_and_most_with_the_joint': [highs[0], highs[-1]],
                        'flags_by_breadth_and_height_in_cells': dict(sorted(kinds.items())),
                        'the_longest_level_joint_px': lev_most[0] * u, 'it_lies_at_y': y0 + (r0 + lev_most[1] + 1) * u, 'the_longest_upright_joint_px': upr_most[0] * u,
                        'level_joints_in_the_picture_by_their_cells': by_cells(lev), 'upright_joints_in_the_picture_by_their_cells': by_cells(upr),
                        'the_set_off_is': 'for each two flags that lie side by side in the picture, by how many cells the foot of the right one lies under (or, with a minus, over) the foot of the left one; 0 is a level joint running on under both',
                        'set_offs_in_the_picture_by_their_cells': dict(sorted(steps.items(), key=lambda v: int(v[0]))),
                        'tiers_laid': tiers, 'tiers_taken_up_and_laid_anew': anew, 'flags_on_the_whole_net': on_the_net,
                        'counted_against_pick_3_on_the_whole_net_is': 'the cells of level joints over the most, the cells of upright joints over the most, the points where four flags meet',
                        'counted_against_pick_3_on_the_whole_net': list(now),
                        'the_rings_middle_read_from': 'assets-src/floor-la1/' + t8.RING_RECORD, 'the_rings_middle_in_this_picture_px': [round(upright, 2), round(level, 2)], 'the_rings_radius_in_this_picture_px': round(radius, 1),
                        'a_L_in_this_picture_px': round(px_l, 3),
                        'the_pike_walls_gap_read_from': f'{PLAN} l.{gap_line}', 'the_pike_walls_gap_L': gap_l, 'the_gap_in_this_picture_px': round(gap, 1),
                        'the_pike_rows_breadth_read_from': f'{PLAN} l.{row_line}', 'the_pike_rows_breadth_L': row_l,
                        'the_level_line_is_y': mid, 'it_lies_this_many_px_from_the_level_line_through_the_rings_middle': round(abs(mid - level), 2), 'a_joint_on_it_lies_on_the_rows': [mid - 1, mid],
                        'the_gap_lies_from_x_to_x': [round(upright - gap / 2, 1), round(upright + gap / 2, 1)], 'level_joints_on_the_line_from_x_to_x': on_line,
                        'half_a_flag_px': half_flag, 'half_a_flag_is': 'half the middle height of the flags that lie in the picture, with the joint',
                        'shares_of_the_rings_level_diameter_measured_on_the_net_px_column_by_px_column': share,
                        'the_joints_colour': joint, 'the_dark_lower_side_px_least_and_most': [min(bands), max(bands)],
                        'the_green_read_from': 'assets-src/floor-la1/prompts/' + sr['file'], 'the_approved_cuts_sha256': sr['sha256'], 'green_px_found_in_it': int(gpx.sum()), 'the_greens_colour': green, 'tufts_laid': tufts,
                        'a_slab_of_the_pool_lies_this_often_least_and_most': [int(used.min()), int(used.max())],
                        'mean_colour_of_the_take': mean(a), 'mean_colour_of_this_picture': mean(out.astype(np.float64))},
              'picks': {'1': f"a cell is the middle height of take 6 made {SMALLER} times smaller, divided by {CELLS}: take 10's net twice as fine",
                        '2': f"a flag is {BROAD[0]} to {BROAD[1]} cells broad and {HIGH[0]} to {HIGH[1]} cells high, always broader than high; none narrower or lower than the lesser flag of take 10's weave; never over {LONGEST} of the knight's length",
                        '3': f"the court is laid tier under tier by the seed: a level stretch {LEVEL_LEAST} to {LEVEL_MOST} cells long, its foot {STEP_LEAST} to {STEP_MOST} cells over or under the foot of the stretch at its left, a foot within {DRIFT} cells of the tier's middle tried first; no upright joint nearer than {APART} cells to one that ends on the line above; no level joint over {LEVEL_MOST} cells, no upright one over {UPRIGHT_MOST}; a tier's search begun again {TRIES} times at most, each within {TRIED_MOST} steps; a tier with no line under it laid anew, {ANEW_MOST} times at most, one tier more for every {AGAIN} dead ends under one tier; the net {DEEP} cells deeper than the picture",
                        '4': "the ring's level line steers nothing; what lies by it is measured on the finished court and written",
                        '5': f"the pale line of each slab is cut off at its sides ({OFF_SIDE} of its breadth each), at its foot ({OFF_FOOT} of its height) and along its upper edge ({OFF_HEAD} of its height)",
                        '6': f'the dark lower side is {LOWER[0]} to {LOWER[1]} px high by flag, each stretch of it one px more or less',
                        '7': f'green tufts in the corners of the joints at {TUFT} of the flags, {RUN_TUFT[0]} to {RUN_TUFT[1]} px along and {UP_TUFT[0]} to {UP_TUFT[1]} px up, in the middle colour of the px of the approved cut whose green is over red and blue by {GREENER} or more'}}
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
