#!/usr/bin/env python3
"""The first picture passed in with THE WARD'S TAKE 10 (the ward alone, level flags, NO COURSE RUNNING THROUGH),
written by script. Nothing painted here.

Row O1565, fault (10), the lord's ward of flagstones (the lead's kp129 (b) of Dec 13, 2026: the ward is the floors
builder's, a working look, 12 takes a piece; his fb105 (3) and (4)). A WORKING LOOK ONLY: nothing of it goes into a
pack, no key and no file of src before the look sample is approved.

  python3 -B assets-src/floor-la1/ward_take10_input.py

WHY. The ninth and tenth sheets (takes 8 and 9) held the lead's fb107 (level courses, a course joint by the level
diameter through the ring's middle, the knight on his horse about two slabs long) and BOTH READ AS A WALL once laid in
the ring: take 8 as brick laid flat, take 9 as a wall of dressed stone seen from the front (three eyes: mine, floor
reader 2's and the lead's); take 6 beside them, whose joints slant, reads as a floor. The lead's fb108 (Dec 13, 2026,
1:14 PM MT), on my question: "What makes the wall, to my eye, is two things: the courses running through from rim to
rim, and many small blocks of like height." and (1) "Take 10 keeps the slabs LEVEL and lets NO COURSE RUN THROUGH:
large flags alone, each wider than high, a level joint ending against a higher flag after two or three slabs". The
tool keeps its guide place for place, so the cure is laid into the guide.

THIS SCRIPT lays the court of TAKE 6's OWN SLABS as ward_take8_input.py does (its shear, its sieve, its joints and
its dark shade are TAKEN FROM IT, not typed again) and turns THE COURT: the slabs still lie LEVEL, no slant; BUT NO
COURSE RUNS THROUGH AND NO UPRIGHT JOINT RUNS ON. The court is a net of square cells (PICK 1); a flag is BROAD cells
broad and HIGH cells high, always broader than high, so there is no small slab between flags (PICK 2); the court is
WOVEN of a large flag and a lesser one so that every joint, level or upright, runs along two flags and ends against
a flag at both ends, and is then made unlike by sliding joint after joint by one cell, by the seed (PICK 3).

THE JOINT BY THE RING'S LEVEL LINE (PICK 4) is the lead's fb108 (2): "the Pike Wall leaves a gap of 2.1 L at the
middle and its pikes break through, where the stone seams part, in two segments from that gap outward to the rim. So
the level joint is worth most on the two OUTER parts of the level line; over the middle gap it may break against a
higher flag." The gap is READ from the plan's card (game-plan/ENEMIES-lords.md, the card "V3. Pike Wall, Castellan
Vane", its line "When"), not typed. In a court where no course runs through, NO JOINT CAN LIE ON THAT LINE FROM THE
GAP TO THE RIM. What this script does for the wish: of all the places the weave can lie in, it takes the one where
the level joints lie best by that line (none on it over the gap; on it, or one cell over or under it, on the most
cells of the two outer parts), and no slide is kept that makes that worse. Over what share of the line a level joint
then lies ON it, within one cell of it and within half a flag of it, is MEASURED on the net and written, left and
right of the middle.

The pale line that every slab of take 6 carries all round is cut off at the slab's two sides and at its foot before
the slab is laid (PICK 5); the dark lower side is laid thinner (PICK 6); and GREEN IS LAID IN THE GUIDE, as small
tufts in the corners where joints meet and nowhere along a joint, in the middle colour of the green px of the cut of
the approved picture that is passed in second (PICK 7). No other colour is turned.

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

SEED = t8.SEED                                 # the build's one seed
KNIGHT_RECORD = 'proof/ward-take8-sheet.json'  # the ninth sheet's record: the knight's length in px of the plate, as the sheet's script measured it
# PICK 1 (mine, a working pick; undo: ward_take9_input.py's courses): THE COURT IS A NET OF SQUARE CELLS. A cell's
# side is take 6's middle slab's height made SMALLER times smaller (ward_take9_input.py's figure), divided by CELLS.
# One line of the net lies on the level line through the ring's middle. Not numbers of the game: how a picture shown
# to the tool is made.
SMALLER, CELLS = 2.3, 3
# PICK 2 (mine, a working pick; undo: ward_take9_input.py's PICK 2 and 3): A FLAG IS BROAD[0] to BROAD[1] CELLS BROAD
# AND HIGH[0] to HIGH[1] CELLS HIGH, ALWAYS BROADER THAN HIGH, as PICK 3 leaves it. No flag is smaller than BROAD[0] by
# HIGH[0] cells: no small slab between flags. No flag is longer than LONGEST of the knight's length (the lead's fb107
# (3): "no slab as wide as he is long"), which is asserted, not trusted.
BROAD, HIGH, LONGEST = (5, 8), (3, 6), 0.75
# PICK 3 (mine, a working pick; undo: ward_take9_input.py's courses): NO COURSE RUNS THROUGH AND NO UPRIGHT JOINT
# RUNS ON, BY THE WAY THE COURT IS WOVEN. A flag laid into the first free place takes its sides from the flags beside
# it, and joints then run on in shafts (my first draft's build of 1:27 PM MT: an upright joint of 594 px, a level
# one of 396 px; settling it window by window left joints of 26 and 31 cells). So the court is WOVEN of two flags,
# WEAVE: a large one and a lesser one (each its breadth and height in cells), the lesser at the large one's right
# with its upper edge in line, the next large one under the lesser, row on row set off to the left by the lesser's
# breadth. In that weave EVERY joint runs along one large and one lesser flag and ends against a flag at both ends.
# THEN THE COURT IS MADE UNLIKE: SLIDES times a joint drawn by the seed is moved whole by one cell, and the slide is
# kept where every flag stays a flag of PICK 2 and the court costs no more. THE COST: for every level joint its cells
# over LEVEL_MOST, squared; for every upright joint its cells over UPRIGHT_MOST, squared; CROSS for every point where
# four flags meet; and PICK 4's. The longest joints are MEASURED on the net afterwards and written: not hidden.
# Not numbers of the game: how a picture shown to the tool is made.
WEAVE, LEVEL_MOST, UPRIGHT_MOST, CROSS, SLIDES = ((7, 5), (6, 4)), 15, 11, 50, 20000
# PICK 4 (mine, a working pick, on the lead's fb108 (2), "one wish and no bound"; undo: GAP = NEAR = ON = 0): THE
# JOINT BY THE RING'S LEVEL LINE, AS FAR AS A COURT WITHOUT COURSES LETS IT LIE THERE. The Pike Wall's gap is read
# from the plan (PLAN, the card CARD, the words GAP_WORDS: game-plan/ENEMIES-lords.md l.85 as it stands on Dec 13,
# 2026; its two rows' breadth from ROW_WORDS, l.88), never typed here. THE COST OF THE LINE: a cell of the gap with a
# level joint ON the ring's level line costs GAP (over the gap the joint breaks against a flag that lies through the
# line); a cell of the two outer parts, from the gap to the rim, with no level joint on the line or within REACH
# cells over or under it costs NEAR, and with none on the line itself ON more. The weave is laid in the place, of
# all its places, where the line costs least (among equals the seed draws), and the slides of PICK 3 are weighed by
# it. No line is ruled from the gap to the rim. What share of the line holds a joint is MEASURED, not asserted.
PLAN, CARD = 'game-plan/ENEMIES-lords.md', '### V3. Pike Wall, Castellan Vane'
GAP_WORDS, ROW_WORDS = r'leaving a ([0-9.]+) L gap at the center', r'inside the two ([0-9.]+) L wide segments'
GAP, NEAR, ON, REACH = 6, 6, 1, 1
# PICK 5 (mine, a working pick; undo: OFF_SIDE = OFF_FOOT = 0): THE PALE LINE OF TAKE 6's SLABS IS CUT OFF at the two
# sides (OFF_SIDE of the slab's breadth each) and at the foot (OFF_FOOT of its height) before the slab is laid; the
# line along its upper edge stays. Shares of a slab of the picture handed, not px of the game.
OFF_SIDE, OFF_FOOT = 0.07, 0.10
# PICK 6 (mine, a working pick; undo: LOWER = t8.LOWER): the dark lower side of ward_take8_input.py's PICK 6, thinner
# (the lead's fb108 (4): "a broad dark foot under each slab can make it stand up like a block"): a flag's is LOWER[0]
# to LOWER[1] px, and each stretch of it one px more or less, as ward_take8_input.py steps it: 1 to 4 px in all.
LOWER = (2, 3)
# PICK 7 (mine, a working pick; undo: TUFT = 0): GREEN IS LAID IN THE GUIDE. The tenth sheet's take grew green all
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
N_LAID = 'ward take 10 input take 6 slabs laid level with no course running through - {w}x{h}.jpg'
N_REC = 'ward take 10 input.json'


def court(w, h, u, mid, cx, gap, radius):
    """The flags of the court, by the seed, on a net of cells of u px: each flag is its upper row, its left column,
    its breadth and its height in cells. With them the net (which flag holds which cell), the px of the net's first
    column and row, the row whose upper line is the ring's level line, how many slides were kept, and what the court
    cost before the slides and after them.
    FIRST THE WEAVE of PICK 3: a large flag, a lesser flag at its right with its upper edge in line, the next large
    flag under the lesser one, and so on, row on row set off to the left: every joint, level or upright, then runs
    along one large and one lesser flag and ends against a flag. THEN THE SLIDES: a joint is moved whole by one cell,
    over and over, and a slide is kept where every flag stays a flag of PICK 2 and the court costs no more."""
    rng = np.random.default_rng(SEED)
    (P, Q), (S, T) = WEAVE; pad = 2 * HIGH[1]; k = pad + -(-mid // u); y0 = mid - k * u     # row k's upper line is y = mid
    nrow = k + -(-(h - mid) // u) + pad
    x0 = -2 * BROAD[1] * u - int(rng.integers(0, u)); ncol = -(-(w - x0) // u) + 2 * BROAD[1]
    gl, gr = int(np.ceil((cx - gap / 2 - x0) / u)), int(np.floor((cx + gap / 2 - x0) / u))             # the cells gl to gr - 1 lie wholly in the gap
    rl, rr = max(int(np.floor((cx - radius - x0) / u)), 0), min(int(np.ceil((cx + radius - x0) / u)), ncol)   # the cells rl to rr - 1 hold the ring's level diameter
    area = P * Q + S * T; assert 0 < S < P and 0 < T < Q and np.gcd(Q, T) == 1, 'no weave of these two flags'   # so many cells hold one large and one lesser flag
    far_m, far_n = (S * nrow + Q * ncol) // area + 3, (P * nrow + T * ncol) // area + 3      # no flag of the net lies further along the weave's two ways
    def woven(oy, ox):                                                          # the weave with its first large flag's corner at the row oy and the column ox
        occ = np.full((nrow, ncol), -1, np.int64); flags = []
        for m in range(-far_m, far_m + 1):
            for n in range(-far_n, far_n + 1):
                for i, x, wc, hc in ((oy + m * T + n * Q, ox + m * P - n * S, P, Q), (oy + m * T + n * Q, ox + m * P - n * S + P, S, T)):
                    if i >= 0 and x >= 0 and i + hc <= nrow and x + wc <= ncol:    # a flag that lies wholly on the net; the net is larger than the picture by more than a flag on every side
                        assert (occ[i:i + hc, x:x + wc] < 0).all(), 'a flag would lie on another'
                        occ[i:i + hc, x:x + wc] = len(flags); flags.append([i, x, wc, hc])
        return occ, flags
    good = lambda f: BROAD[0] <= f[2] <= BROAD[1] and HIGH[0] <= f[3] <= HIGH[1] and f[2] > f[3]
    def over(t, most):                                                          # of a table of True and False: the runs of True in its rows, each run's cells over most, squared and summed
        p = np.zeros((t.shape[0], t.shape[1] + 2), np.int8); p[:, 1:-1] = t; dd = np.diff(p.ravel())
        n = np.flatnonzero(dd == -1) - np.flatnonzero(dd == 1); return int((np.maximum(n - most, 0) ** 2).sum())
    def cost(occ):                                                              # what the court costs: joints that run over the pick's most, points where four flags meet, and the joint by the ring's level line (PICK 4)
        lev = (occ[:-1] != occ[1:]) & (occ[:-1] >= 0) & (occ[1:] >= 0); upr = (occ[:, :-1] != occ[:, 1:]) & (occ[:, :-1] >= 0) & (occ[:, 1:] >= 0)
        cross = int((lev[:, :-1] & lev[:, 1:] & upr[:-1] & upr[1:]).sum())
        on = lev[k - 1]; by = lev[k - 1 - REACH:k + REACH].any(axis=0)           # a level joint on the line; on it or within REACH cells over or under it
        line = int(on[gl:gr].sum()) * GAP + int((~by[rl:gl]).sum() + (~by[gr:rr]).sum()) * NEAR + int((~on[rl:gl]).sum() + (~on[gr:rr]).sum()) * ON
        a, b = over(lev, LEVEL_MOST), over(upr.T, UPRIGHT_MOST)
        return a + b + CROSS * cross + line, a, b, cross, line
    places = [(0, int(n)) for n in rng.permutation(area)]                       # along a row the weave comes back to itself after so many cells (Q and T share no divisor): so many places it can lie in
    oy, ox = min(places, key=lambda at: cost(woven(*at)[0])[4])                 # PICK 4: the place where the line costs least; among equals the first the seed drew
    occ, flags = woven(oy, ox); first = cost(occ); now = first; kept = 0
    for _ in range(SLIDES):
        f = flags[int(rng.integers(0, len(flags)))]; way = int(rng.integers(0, 4)); to = int(rng.choice((-1, 1)))
        if way < 2:                                                             # a level joint: the flag's upper edge or its foot; r is the row under the joint
            r = f[0] if way == 0 else f[0] + f[3]
            if not 2 <= r <= nrow - 2: continue
            is_j = lambda c: occ[r - 1, c] >= 0 and occ[r, c] >= 0 and occ[r - 1, c] != occ[r, c]
            a = f[1]; b = f[1] + f[2]
            while a > 0 and is_j(a - 1): a -= 1
            while b < ncol and is_j(b): b += 1
            if not all(is_j(c) for c in range(a, b)): continue
            up, dn = set(occ[r - 1, a:b].tolist()), set(occ[r, a:b].tolist())
            if any(flags[n][1] < a or flags[n][1] + flags[n][2] > b for n in up | dn): continue   # a flag that reaches past the joint's end: the joint is not whole
            grow, less = (dn, up) if to < 0 else (up, dn)                     # to < 0: the joint moves up, the flags under it grow
            for n in grow: flags[n][3] += 1
            for n in less: flags[n][3] -= 1
            for n in dn: flags[n][0] += to
            if all(good(flags[n]) for n in up | dn):
                save = occ[r - 1, a:b].copy() if to < 0 else occ[r, a:b].copy()
                if to < 0: occ[r - 1, a:b] = occ[r, a:b]
                else: occ[r, a:b] = occ[r - 1, a:b]
                then = cost(occ)
                if then[0] <= now[0]: now = then; kept += 1; continue
                if to < 0: occ[r - 1, a:b] = save
                else: occ[r, a:b] = save
            for n in grow: flags[n][3] -= 1
            for n in less: flags[n][3] += 1
            for n in dn: flags[n][0] -= to
        else:                                                                   # an upright joint: the flag's left side or its right; c is the column right of the joint
            c = f[1] if way == 2 else f[1] + f[2]
            if not 2 <= c <= ncol - 2: continue
            is_j = lambda r: occ[r, c - 1] >= 0 and occ[r, c] >= 0 and occ[r, c - 1] != occ[r, c]
            a = f[0]; b = f[0] + f[3]
            while a > 0 and is_j(a - 1): a -= 1
            while b < nrow and is_j(b): b += 1
            if not all(is_j(r) for r in range(a, b)): continue
            lf, rt = set(occ[a:b, c - 1].tolist()), set(occ[a:b, c].tolist())
            if any(flags[n][0] < a or flags[n][0] + flags[n][3] > b for n in lf | rt): continue
            grow, less = (rt, lf) if to < 0 else (lf, rt)                     # to < 0: the joint moves left, the flags right of it grow
            for n in grow: flags[n][2] += 1
            for n in less: flags[n][2] -= 1
            for n in rt: flags[n][1] += to
            if all(good(flags[n]) for n in lf | rt):
                save = occ[a:b, c - 1].copy() if to < 0 else occ[a:b, c].copy()
                if to < 0: occ[a:b, c - 1] = occ[a:b, c]
                else: occ[a:b, c] = occ[a:b, c - 1]
                then = cost(occ)
                if then[0] <= now[0]: now = then; kept += 1; continue
                if to < 0: occ[a:b, c - 1] = save
                else: occ[a:b, c] = save
            for n in grow: flags[n][2] -= 1
            for n in less: flags[n][2] += 1
            for n in rt: flags[n][1] -= to
    flags = [tuple(f) for f in flags]
    assert all(good(f) for f in flags) and all((occ[f[0]:f[0] + f[3], f[1]:f[1] + f[2]] == n).all() for n, f in enumerate(flags)) and sum(f[2] * f[3] for f in flags) == int((occ >= 0).sum()), 'the net and the flags do not agree'
    return flags, occ, x0, y0, k, (gl, gr, rl, rr), (oy, ox), kept, (first, now)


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
    got = court(w, h, u, mid, upright, gap, radius); again = court(w, h, u, mid, upright, gap, radius)
    assert got[0] == again[0] and (got[1] == again[1]).all() and got[6:] == again[6:], 'the seed does not give the same court twice'
    flags, occ, x0, y0, k, (gl, gr, rl, rr), (oy, ox), kept, (first, now) = got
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
    assert lev_most[0] <= LEVEL_MOST and upr_most[0] <= UPRIGHT_MOST and now[1] == now[2] == now[3] == 0, ('a joint runs over the pick\'s most, or four flags meet in a point', lev_most, upr_most, now)   # PICK 3, held
    half_flag = float(np.median(highs)) / 2                                       # half a flag: half the middle height of the flags that lie in the picture, with the joint
    xs = np.arange(max(int(np.ceil(upright - radius)), 0), min(int(np.floor(upright + radius)) + 1, w))   # the px columns of the ring's level diameter
    away = np.array([min((abs(y0 + (r0 + r + 1) * u - mid) for r in np.flatnonzero(lev[:, c])), default=h) for c in (xs - x0) // u - c0])   # how far the nearest level joint lies from the line, px column by px column
    part = {'left_of_the_middle': xs + .5 < upright, 'right_of_the_middle': xs + .5 >= upright,
            'left_outer_part_from_the_gap_to_the_rim': xs + .5 <= upright - gap / 2, 'right_outer_part_from_the_gap_to_the_rim': xs + .5 >= upright + gap / 2,
            'the_gap': np.abs(xs + .5 - upright) < gap / 2}
    share = {n: {'px_columns': int(v.sum()), 'a_level_joint_on_the_line': round(float((away[v] == 0).mean()), 3), 'a_level_joint_within_one_cell_of_it': round(float((away[v] <= u).mean()), 3), 'a_level_joint_within_half_a_flag_of_it': round(float((away[v] <= half_flag).mean()), 3),
                 'a_level_joint_within_half_the_pike_rows_breadth_of_it': round(float((away[v] <= row_l * px_l / 2).mean()), 3)} for n, v in part.items()}
    shape = lambda b: np.log((b[1].stop - b[1].start) * (1 - 2 * OFF_SIDE) / ((b[0].stop - b[0].start) * (1 - OFF_FOOT)))
    rng = np.random.default_rng(SEED + 1); out = np.empty((h, w, 3), np.uint8); out[:] = joint
    used = np.zeros(len(pool), np.int64); canvas = Image.fromarray(out); laid = []
    against = lambda p, q: q[0] - JOINT <= p[2] and q[2] + JOINT >= p[0] and q[1] - JOINT <= p[3] and q[3] + JOINT >= p[1]   # two places lie against each other across one joint, corners counted
    for p in places:
        x0p, y0p, x1p, y1p = p
        bar = {s for q, s in laid if against(p, q)}
        near = [s for s in sorted(range(len(pool)), key=lambda s: abs(shape(pool[s]) - np.log((x1p - x0p) / (y1p - y0p)))) if s not in bar][:AMONG]
        pick = [s for s in near if used[s] == min(used[q] for q in near)]
        s = pick[int(rng.integers(0, len(pick)))]; used[s] += 1; laid.append((p, s))
        slab = pic[pool[s]]; sh, sw = slab.shape[:2]; off, of = int(round(OFF_SIDE * sw)), int(round(OFF_FOOT * sh))
        canvas.paste(Image.fromarray(np.ascontiguousarray(slab[:sh - of, off:sw - off])).resize((x1p - x0p, y1p - y0p), Image.LANCZOS), (x0p, y0p))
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
    record = {'what': "the first picture passed in with the ward's take 10: a court of level flags with no course running through, laid by script of take 6's own slabs, a picture shown to the tool, not a picture of the game",
              'row': 'O1565, fault (10)',
              'first': {'file': n_laid, 'bytes': len(b_laid), 'sha256': t8.sha(b_laid), 'px': [w, h], 'jpeg_quality': QUALITY,
                        'made_of': 'assets-src/floor-la1/' + t8.TAKE, 'its_sha256': tr['sha256'], 'its_mode_as_given': mode,
                        'by': (f"as assets-src/floor-la1/ward_take8_input.py (its shear, its sieve, its joints {JOINT} px wide and its dark shade, each px times {t8.DARK}, taken from it), the court turned: "
                               f"a net of cells of {u} px; a flag {BROAD[0]} to {BROAD[1]} cells broad and {HIGH[0]} to {HIGH[1]} high, always broader than high; the seed {SEED}; "
                               f"the court woven of a flag {WEAVE[0][0]} by {WEAVE[0][1]} cells and one {WEAVE[1][0]} by {WEAVE[1][1]}, then {SLIDES} slides of a joint by one cell tried, each kept where every flag stays such a flag, "
                               f"no level joint runs over {LEVEL_MOST} cells, no upright one over {UPRIGHT_MOST}, no four flags meet in a point and the ring's level line costs no more; "
                               f"the weave laid in the place where that line costs least (a cell of the Pike Wall's gap with a joint on the line {GAP}; a cell of the two outer parts with none within {REACH} cell of it {NEAR}, with none on it {ON} more); "
                               f"the pale line of each slab cut off at its sides ({OFF_SIDE} of its breadth each) and at its foot ({OFF_FOOT} of its height); the dark lower side {LOWER[0]} to {LOWER[1]} px by flag, each stretch one px more or less; "
                               f"green tufts in the corners of the joints at {TUFT} of the flags, in the middle colour of the green px of the approved cut; no other colour turned"),
                        'pillow': PIL.__version__, 'numpy': np.__version__, 'scipy': scipy.__version__,
                        'the_lie_of_the_take_read_from': 'assets-src/floor-la1/' + t8.LIE_RECORD, 'the_map': [[round(float(v), 6) for v in row] for row in m],
                        'the_sheared_take_px': [pic.shape[1], pic.shape[0]], 'patches_found': found, 'slabs_in_the_pool': len(pool),
                        'the_middle_slab_of_the_take_px_breadth_and_height': [mw, mh], 'smaller': SMALLER, 'a_cell_px': u, 'a_cell_L': round(u / px_l, 3),
                        'the_knights_length_read_from': 'assets-src/floor-la1/' + KNIGHT_RECORD, 'the_knights_length_px_of_the_plate': knight, 'no_slab_is_longer_or_higher_than_px': most,
                        'the_middle_slab_of_the_court_is': 'the middle of the lengths and of the heights of the flags that lie in the picture, each with its joint',
                        'the_middle_slab_of_the_court_px_breadth_and_height': [float(np.median(lengths)), float(np.median(highs))],
                        'places': len(places), 'slab_lengths_px_least_and_most_with_the_joint': [lengths[0], lengths[-1]], 'slab_heights_px_least_and_most_with_the_joint': [highs[0], highs[-1]],
                        'flags_by_breadth_and_height_in_cells': dict(sorted(kinds.items())),
                        'the_longest_level_joint_px': lev_most[0] * u, 'it_lies_at_y': y0 + (r0 + lev_most[1] + 1) * u, 'the_longest_upright_joint_px': upr_most[0] * u,
                        'the_weaves_place_row_and_column': [oy, ox], 'slides_tried': SLIDES, 'of_them_kept': kept, 'the_courts_cost_before_the_slides_and_after_whole_level_upright_crossings_line': [list(first), list(now)],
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
              'picks': {'1': f'a cell is the middle height of take 6 made {SMALLER} times smaller, divided by {CELLS}',
                        '2': f"a flag is {BROAD[0]} to {BROAD[1]} cells broad and {HIGH[0]} to {HIGH[1]} cells high, always broader than high; never over {LONGEST} of the knight's length",
                        '3': f'the court is woven of a flag {WEAVE[0][0]} by {WEAVE[0][1]} cells and one {WEAVE[1][0]} by {WEAVE[1][1]}; {SLIDES} slides of a joint by one cell are tried; a level joint over {LEVEL_MOST} cells and an upright one over {UPRIGHT_MOST} cost their cells over, squared; a point where four flags meet costs {CROSS}',
                        '4': f"the ring's level line: a cell of the Pike Wall's gap with a level joint on the line costs {GAP}; a cell of the two outer parts with none within {REACH} cell of it costs {NEAR}, with none on it {ON} more; the weave lies where that costs least",
                        '5': f"the pale line of each slab is cut off at its sides ({OFF_SIDE} of its breadth each) and at its foot ({OFF_FOOT} of its height)",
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
