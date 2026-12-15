"""THE PAVING'S GROUPS CUT INTO PIECES AND GATHERED INTO LOTS (the lead's ruling of Dec 6, 2026, 10:18 AM MT, on the
sheet of two ways to break the paving groups' repeat: "WAY B, YOUR PICK YES: the pieces in place of the groups (about
0 MB), a few more lots so the slabs cover today's share of the window, the worn earth cut to the pieces. ... TWO BOUNDS
on B ...: no lot of fewer than 3 slabs (the crumbs: a lone or a double slab is joined to a neighbour or left out); and
at the whole field on the wide window no more than a quarter of the lots wholly in view have a twin").
make.py calls this file; no take is made and the six groups' own files are not touched.

HOW A GROUP IS PARTED (cut): its slabs are found (the pale tops: light and warmer than green, opened by one px, each
joined patch of at least SLAB px one top; a top of FULL px or more is counted as a slab, a smaller one is a chip); every px that holds paint goes to the slab nearest to it (so the line
between two pieces runs in the joint between two slabs, never through a slab's face); the slabs are gathered into the
group's number of pieces by their middles (the plain k-means, begun from slabs spread along the group's long way, the
same every run: no random number). A piece is then grown by GROW px into its neighbours' px, so that two pieces laid
side by side leave no line of grass in the joint they share. Two pieces TOUCH where one grown by TOUCH px meets the
other. A piece's file is the box of its own paint as the packer cleans it (pipeline/art/lib/image.mjs, cleanAlpha:
above CLEAN_LO of 255), so its packed frame is its file.

WHERE A PIECE LIES: the game lays a group with the middle of its packed frame on the group's place and draws it at
the sides src/world/floors/frames.json names. Since the mend of the stretch (Dec 6, 2026) those are the packed
frame's own sides (make.py, kept_box), so a group and its pieces are drawn at the px they were painted at (`cut` is
given the packed frame's sides and its stretch is 1; before, the sides were the file's, a few px wider than the
frame, and a piece was drawn by the same stretch). A piece's place is told from the middle of the group's packed
frame, so that all of a group's pieces laid at the group's place make the group where it lies.

A LOT (lots): some of one group's pieces that hang together (each touches another of the lot) and hold at least LEAST
slabs; the whole group is a lot too. Of two lots of one group that share ALIKE of the paint either holds, only the
larger is kept (the eye takes them for one outline). THE ORDER (order): the lots stand in a fixed shuffled row, and
the lot of the paving's cell (ix, iy) is the one at place (ix * step x + iy * step y) of the row, round and round. The
two steps are searched so that the same lot comes again as far off as can be for the game's four windows with the
whole field in view (config/showcase.json through the view's area and bounds of src/data/settings.json): each pair
of cells that would hold the same lot is weighed by the share of a window's places that could hold both wholly (a
lot roams its whole cell, so two lie a cell nearer than their cells; the window less the narrowest and the lowest
lot's box), the least sum wins. A sum of 0 says: no window with the whole field in view can hold one lot twice.
ALIKE BY THE OUTLINE (outlines; the lead's word of Dec 6, 2026, 11:59 AM MT: "the test that counts a twin by outline is
your row after it, red first"): two DIFFERENT lots of the row can be of one outline to the eye, as the sheet of the lots
measured on the upright phone's still. Each lot's outline is drawn here as the game draws it (each piece's paint at its
place in the lot, at a window's px a L, the paint the eye sees, closed over the joints) and one is laid on the other,
shifted and mirrored, by the very measure of the sheets (assets-src/floor-la1/proof_paving.py, `same`, l.78; its SAME
l.53, SLACK l.52, CLOSE_L l.49): of one outline where the px both hold are SAME of the px either holds. That is done
at the px a L of each of the game's four windows with the whole field in view, and a pair alike in any of them is
written to both lots' `like` in frames.json. No lot is taken out for it: the test counts such a pair as twins.
The PICKS stand in PICK below and nowhere else; none is a number of the game."""
import itertools, math
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

# 'pieces': how many pieces each group is parted into (the sheet's cut was four, four, four, three, three, three, by
# eye on the six at three times their size; here eight, seven, seven, six, four and three, so that the lots are many
# enough for the lead's second bound: with the sheet's cut the lots were 45 and the same lot came again inside a
# window; with six, six, six, five, three, three they were 76 and a place of the iPad's window showed 8 of 30 lots
# with a twin, MEASURED by tests/world/floors/lots.test.ts; with this cut they are over a hundred and the steps found
# let the same lot come again in a window hardly ever: `again_weight` of frames.json).
# 'lum', 'warm': a slab's top is lighter than 'lum' of 255 and its red is more than its green by 'warm' (the joints,
# the side faces and the moss are darker or greener). 'slab': the least px of a pale top that may begin a piece. 'full': the least px of
# a pale top that is COUNTED AS A SLAB (the groups' pale tops fall in two heaps, MEASURED on the six files: chips of 40
# to 158 px and slabs of 171 px and more; a first cut counted the chips too and laid lots of two slabs and three chips,
# which the eye reads as the double slab the lead's first bound forbids: seen on the first stills, the count mended).
# 'grow': px a piece is grown into its neighbours. 'touch': px by which a piece is grown to see whether it meets another.
# 'least': the least slabs of a lot, chips not counted (the lead's bound is 3; four, so that a lot reads as a paved
# place and the slabs cover nearer today's share of the window with fewer lots more: with three the lots are 136 and
# `again_weight` is 0, with four 116 and a little above 0, so a rare place of a window holds one lot twice; how rare
# is MEASURED by tests/world/floors/lots.test.ts and held far under the lead's quarter). A group with no more slabs
# than that is one lot.
# 'alike': the share of their joined paint above which two lots of a group are one outline.
# 'cell_l': the side of the paving's cell the order is searched for, in L (src/world/floors/look.ts, PAVING.cellL: a
# test holds the two equal). 'shuffle': the salt of the row's shuffle.
# 'same', 'slack_px', 'close_l': the sheets' own measure of one outline, the one the lead's bound was ruled on
# (proof_paving.py l.53, l.52, l.49: the px both hold over the px either holds; the px of shift tried each way; the
# closing over the joints in L). NO MARGIN is laid under 'same', and what that leaves is said: this is the PAINT's
# outline, a still tells what the eye is left of it. MEASURED on the four stills of the lots' sheet (tree 52ccc46c),
# every pair of lots wholly in a window, 1,156 pairs: the still and the paint say the same of all but one; that one
# (the upright phone, lots 22 and 37 of the row, pieces 3 4 5 and 3 5 of one group counted from 0) is a twin at 0.842 on the still
# because four loose stones of the floor lie over the middle piece of the first (LOOKED AT on the still at twice its
# px), the paint says 0.785 to 0.798. With a margin of 0.06 under 'same' the row has 38 such pairs in place of 3 and
# the count says 5 to 7 twins in the Courtyard's windows where the stills show 0, 0, 2 and 0: tried, MEASURED, not
# kept. 'seen': the alpha
# of 255 above which a piece's paint is told from the earth under it on a still (the sheets tell a slab's px where the
# field with it differs from the field without by more than 12 of 255: paint thinner than this does not).
# 'fade': px over which a piece's paint THINS OUT beyond its own grown px, into the paint of the neighbours it was cut
# from (Dec 10, 2026; tests/world/floors/paving-cut-end.test.ts, red first): a lot holds some of a group's pieces, so
# a piece often lies with that neighbour left out, and its paint of the joint ended where the knife went: straight
# upright ends of up to 14 px and level ones of up to 10 where the groups as painted show 2 to 6 (MEASURED by that
# test), found on a still as a slab's dark rim ending in a short upright line. Now the paint beyond the grown px is laid
# at a share that falls evenly with the distance, to nothing one px past `fade`, and never on a neighbour's pale top
# (a ghost of the slab left out); where a joint is thinner than the fade the paint that touches that top lies at the
# fade's last step (AT_A_TOP below). The piece's own px and its grown px are whole as before, so two pieces laid side by
# side still make their group's paint with no line between them (asserted in cut). A WORKING LOOK UNDER THE GUARD.
FADE_PX = 2
# AT_A_TOP: the share of paint that lies hard against a neighbour's pale top. PICK (Dec 11, 2026, row O2869 of
# work/OWED.md; the lead's yes of 7:44 PM MT to my pick; no line of the plan or the kit names it; a share of a source
# picture's paint, no number of the game): THE FADE'S OWN LAST STEP, 1 / (FADE_PX + 1). It was a half (0.5) from
# Dec 10: on paving_c_p3 that paint was 126 of 255 in the file, under the half line of
# tests/world/floors/paving-cut-end.test.ts, but the packer stretches a frame's alpha (pipeline/art/lib/image.mjs,
# cleanAlpha: 12..236 to 0..255) and lays it at 130, over that line: in the pack paving_c_p3 ended in a straight
# upright side of 3 px where its group's longest is 2 (tests/world/floors/paving-cut-end-pack.test.ts, red first at
# 0553716a). The fade's last step is under the half line in the file and in the pack. To undo: 0.5.
AT_A_TOP = 1 / (FADE_PX + 1)
# A SOFT PX IS SPLIT (Dec 12, 2026, row O2869 of work/OWED.md; tests/world/floors/paving-lot-end.test.ts, red first at
# 8001c5fd): the floor lays a LOT, some of a group's pieces paint over paint, so a px that two pieces of a lot both hold
# is painted twice. Where the group paints it whole that changes nothing. Where the group paints it soft (less than
# whole as the packer lays it: the group's own rim at the end of a joint) twice was deeper than the group paints it:
# MEASURED by that test on the pieces of ece8b932, 106 of 110 lots laid 6,399 px deeper, the deepest 98 of 255 over,
# and 5 lots of paving_c ended in a straight upright side of 3 px where the group's longest is 2, though no piece did
# alone. Now each piece that reaches a soft px lays its PART of that px's paint: the parts of all of them laid over
# one another make the group's paint and no more, whichever of them a lot holds (the bare share a piece leaves of the
# px is the group's own bare share raised to the piece's part; the parts of a px sum to one). PICK (no line of the
# plan or the kit names it; a share of a source picture's paint, no number of the game): A PIECE'S PART OF A SOFT PX
# IS ITS SHARE OF THE FADE THERE (one on its own px) OVER THE SUM OF THE SHARES OF ALL THE PIECES THAT REACH IT. So a
# piece's own soft px thin out toward the knife where a neighbour reaches them, and a piece laid without that neighbour
# ends soft there as at a whole px. A whole px is laid as before. To undo: `split` False in cut.
# A PATCH GOES TO THE PIECE IT HANGS WITH (the same day, the same row): every px goes to the nearest slab, and that
# knife cut a crumb's rim off its body (7 px of a small patch of paving_c that hangs with piece 2 were piece 1's), so
# the piece that held the crumb ended straight at it whatever the fade did. Now a joined patch of a piece's px that
# holds none of that piece's pale tops is DRAWN WITH the piece whose px it borders most (drawn_with). THE PICTURE ALONE
# MOVES: the lots are told by the knife as before (which pieces touch, the paint of each), so the row holds the same
# lots of the same pieces in the same order. Given to that piece in the knife itself, the patches (10 of them, 89 px,
# MEASURED) unhung paving_f's three pieces and made another row, of 110 lots for 116, that broke the outline's bound
# on the upright phone and the bound of the field covered (tests/world/floors/lots.test.ts, 4 of 8 red, Dec 12).
# A SHORT FACE GOES WITH THE SLAB OVER IT, AND THE DARK BETWEEN TWO PIECES IS A PICTURE OF ITS OWN, A JOINT (Dec 12,
# 2026, row O2869 of work/OWED.md; tests/world/floors/paving-lot-face.test.ts, red first at 60bf41ed): a slab's side
# face is the dark paint straight under its pale top, and the knife (every px to the nearest top) gave the lower half
# of a short face between two slabs to the slab UNDER it. A lot that held the upper slab and left the lower one out
# laid that half as the fade leaves it: MEASURED by that test on the pieces of 60bf41ed, 104 of 110 lots of pieces
# left 4,662 px of a held slab's short face bare or under half, the most in a lot 116. Three things now, in joints_of,
# all in WHAT A PICTURE HOLDS; the lots are told by the knife as before (which pieces touch, the paint of each):
# FACE: in each column the dark px between a top and the next top under it are a run; the tops are taken with their
#   dents CLOSED for the runs alone (a dark px with one same piece's top directly left and right of it, or directly
#   over and under it, counts as that top). A run no longer than the MIDDLE one of the group's goes whole to the piece
#   of the top over it. No number is typed for it: the middle is read from the group's own picture.
# JOINT: where a face is longer than that (the dark between two slabs that lie apart) the px that the top over them
#   would take, FACE_PX of them at most straight under it, and that the knife gives to another piece, are the JOINT of
#   those two pieces: a picture of its own (`<group>_j<u>_<v>`, the two pieces' numbers from 1, the lower first) that
#   a lot lays ONLY WHERE IT HOLDS BOTH PIECES (lots). So a lot with both lays the dark between them as the group
#   paints it, and a lot with one of them ends as that piece ends, by the fade.
# TWO BOUNDS ON A JOINT: a px the group lays under whole (its alpha as the packer cleans it under 255) is never a
#   joint's and stays with the piece that held it, so a soft px is split among pieces alone; and a joint's picture
#   holds its own px whole and nothing more (no grow, no fade, no part in the split), so no px is laid deeper for it.
# PICK (no line of the plan or the kit names it; px of a source picture, no number of the game): FACE_PX 8, the reach
# of a top over the dark under it where the run is long. STATED of a scratch read (Dec 12; work/reports/
# floors_builder.md, the block of 1:54 PM MT), no test holds these: 40 joints over the six groups, none empty; no lot
# ends straighter than its group and none lays a px deeper. A joint's own picture may end straight (it is the dark
# between two slabs, cut out): it is never laid alone. A WORKING LOOK UNDER THE GUARD. To undo: in cut, `drawn` from
# drawn_with and no pairs.
FACE_PX = 8
PICK = {'pieces': {'paving_a': 8, 'paving_b': 7, 'paving_c': 7, 'paving_d': 6, 'paving_e': 4, 'paving_f': 3},
        'lum': 120, 'warm': 12, 'slab': 40, 'full': 165, 'grow': 1, 'touch': 3, 'least': 4, 'alike': 0.8, 'cell_l': 2.3, 'shuffle': 977,
        'same': 0.8, 'slack_px': 4, 'close_l': 0.03, 'seen': 40, 'fade': FADE_PX, 'split': True, 'face': FACE_PX}
# The packer's own cleaning of a see-through frame's alpha (pipeline/art/lib/image.mjs, cleanAlpha: lo = 12).
CLEAN_LO = 12
# ... and the alpha it lays whole (the same function: hi = 236).
CLEAN_HI = 236
LUM = np.array([0.299, 0.587, 0.114])
MASK = 0xffffffff


def box_of(mask):
    ys, xs = np.nonzero(mask)
    return int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1


def cleaned(alpha):
    """An alpha as the packer lays it (pipeline/art/lib/image.mjs, cleanAlpha: CLEAN_LO..CLEAN_HI to 0..255, rounded half up)."""
    v = (alpha.astype(np.float64) - CLEAN_LO) / (CLEAN_HI - CLEAN_LO)
    return np.where(v <= 0, 0, np.where(v >= 1, 255, np.floor(v * 255 + 0.5)))


# The most a byte of a file may say for the packer to lay it at no more than c of 255: UNCLEAN[c].
UNCLEAN = np.array([max(f for f in range(256) if cleaned(np.array([f]))[0] <= c) for c in range(256)])


def part_group(a, pieces):
    """The piece's number (1..pieces) of every px that holds paint after the packer's cleaning, 0 elsewhere; the paint; the slabs each piece holds; the piece's number on the px of its slabs' and chips' pale tops."""
    paint = a[..., 3] > CLEAN_LO
    rgb = a[..., :3].astype(np.float64)
    top = paint & (rgb @ LUM > PICK['lum']) & (rgb[..., 0] > rgb[..., 1] + PICK['warm'])
    top = ndi.binary_opening(top, iterations=1)
    lab, n = ndi.label(top)
    sizes = ndi.sum(top, lab, range(1, n + 1))
    keep = [i + 1 for i in range(n) if sizes[i] >= PICK['slab']]
    assert len(keep) >= pieces, (len(keep), pieces)
    mids = np.array(ndi.center_of_mass(top, lab, keep))[:, ::-1]  # x, y
    wts = np.array([sizes[i - 1] for i in keep], dtype=np.float64)
    # the long way of the group: the first axis of its slabs' middles
    c = (mids * wts[:, None]).sum(0) / wts.sum()
    _, _, vt = np.linalg.svd((mids - c) * np.sqrt(wts)[:, None], full_matrices=False)
    along = (mids - c) @ vt[0]
    order = np.argsort(along, kind='stable')
    # begun from the slabs at even steps along that way
    cent = mids[[order[int((j + 0.5) * len(order) / pieces)] for j in range(pieces)]].copy()
    own = np.zeros(len(keep), dtype=int)
    for _ in range(50):
        d = ((mids[:, None, :] - cent[None, :, :]) ** 2).sum(2)
        new = d.argmin(1)
        for j in range(pieces):
            if not (new == j).any(): new[d[:, j].argmin()] = j
        if (new == own).all() and _ > 0: break
        own = new
        for j in range(pieces): cent[j] = (mids[own == j] * wts[own == j, None]).sum(0) / wts[own == j].sum()
    # pieces numbered along the long way
    rank = np.argsort([along[own == j].mean() for j in range(pieces)], kind='stable')
    number = {int(j): r + 1 for r, j in enumerate(rank)}
    seeds = np.zeros(lab.shape, dtype=np.int32)
    for i, slab in enumerate(keep): seeds[lab == slab] = number[int(own[i])]
    # every px of paint to the nearest slab's piece
    idx = ndi.distance_transform_edt(seeds == 0, return_distances=False, return_indices=True)
    piece = seeds[idx[0], idx[1]]
    piece[~paint] = 0
    # only a slab of FULL px or more is counted as a slab; a smaller pale top is a chip between the slabs
    slabs = [0] * pieces
    for i in range(len(keep)):
        if wts[i] >= PICK['full']: slabs[number[int(own[i])] - 1] += 1
    return piece, paint, slabs, seeds


def drawn_with(piece, seeds, pieces):
    """The piece whose PICTURE holds each px: the knife's own (part_group), but a joined patch of a piece's px that holds
    none of its pale tops is drawn with the piece whose px it borders most (A PATCH, above). The lots are still told
    by the knife's own pieces (their paint, which touch): only what a picture holds moves."""
    out = piece.copy()
    eight = np.ones((3, 3), dtype=bool)
    for j in range(1, pieces + 1):
        lab_j, n_j = ndi.label(piece == j, structure=eight)
        for c in range(1, n_j + 1):
            patch = lab_j == c
            if (seeds[patch] == j).any(): continue
            ring = ndi.binary_dilation(patch, structure=eight) & ~patch & (piece > 0)
            near = np.bincount(piece[ring], minlength=pieces + 1)
            near[j] = 0
            if near.max() > 0: out[patch] = int(near.argmax())
    return out


def runs_under(tops, paint):
    """(x, y, n, piece) of every upright run of paint that is no pale top straight under a top's px, down to the next
    top or to the bare: its column, its first row, its px, and the piece of the top over it."""
    dark = paint & (tops == 0)
    h, w = tops.shape
    out = []
    for x in range(w):
        y = 0
        while y < h - 1:
            if tops[y, x] > 0 and dark[y + 1, x]:
                yy = y + 1
                while yy < h and dark[yy, x]: yy += 1
                out.append((x, y + 1, yy - (y + 1), int(tops[y, x])))
                y = yy
            else: y += 1
    return out


def joints_of(piece, paint, tops, pieces, as_laid):
    """The picture that holds each px (1..pieces a piece's, above that a JOINT's) and the joints' pairs of pieces (their
    numbers from 1, the lower first), a joint's number being `pieces` + 1 + its place among the pairs (A SHORT FACE,
    above). `as_laid` is the group's alpha as the packer lays it. The lots are still told by the knife's own pieces."""
    today = drawn_with(piece, tops, pieces)
    h = tops.shape[0]
    # the reach of a top: the dark px straight under it, 'face' of them at most, with its piece; every other px as the knife cut it
    reached = piece.copy()
    for x, y, n, p in runs_under(tops, paint): reached[y:y + min(n, PICK['face']), x] = p
    reached = drawn_with(reached, tops, pieces)
    # CLOSE: a dent of a top counts as that top, for the runs alone
    lf = np.zeros_like(tops); rt = np.zeros_like(tops); ab = np.zeros_like(tops); bl = np.zeros_like(tops)
    lf[:, 1:] = tops[:, :-1]; rt[:, :-1] = tops[:, 1:]; ab[1:, :] = tops[:-1, :]; bl[:-1, :] = tops[1:, :]
    level = (lf > 0) & (lf == rt); upright = (ab > 0) & (ab == bl)
    dent = paint & (tops == 0) & (level | upright)
    closed = tops.copy(); closed[dent] = np.where(level, lf, ab)[dent]
    # FACE: a run that ends on a top and is no longer than the middle one of the group's goes whole to the piece of the top over it
    faces = [r for r in runs_under(closed, paint) if r[1] + r[2] < h and closed[r[1] + r[2], r[0]] > 0]
    middle = int(np.median([r[2] for r in faces])) if faces else 0
    out = today.copy()
    for x, y, n, p in faces:
        if n <= middle: out[y:y + n, x] = p
    out = drawn_with(out, tops, pieces)
    # JOINT: a px the reach hands to another piece than today's, that FACE left where it was and that the group lays whole
    joint = paint & (reached != today) & (out == today) & (as_laid >= 255)
    lo, hi = np.minimum(today, reached), np.maximum(today, reached)
    pairs = sorted({(int(u), int(v)) for u, v in zip(lo[joint], hi[joint])})
    for q, (u, v) in enumerate(pairs): out[joint & (lo == u) & (hi == v)] = pieces + 1 + q
    return out, pairs


def cut(name, a, w_l, h_l, px_per_l):
    """One group (its file's px `a`, drawn w_l by h_l L) into its pieces: for each its name, its px (the box of its own
    paint), its slabs, its paint, its size as drawn and where its middle lies from the group's place, in L; which touch;
    and its joints (A SHORT FACE, above): for each its name, the two pieces it lies between (their numbers from 0), its
    px, its size as drawn and where its middle lies from the group's place."""
    k = PICK['pieces'][name]
    piece, paint, slabs, tops = part_group(a, k)
    assert int((piece > 0).sum()) == int(paint.sum()), 'every px of paint lies in one piece'
    drawn, pairs = joints_of(piece, paint, tops, k, cleaned(a[..., 3]))   # the picture that holds each px: a piece's (1..k) or a joint's (above k)
    pictures = k + len(pairs)
    gx0, gy0, gx1, gy1 = box_of(paint)
    # the game draws the packed frame (gx1 - gx0 px wide) w_l wide: 1 where w_l is the packed frame's own side (make.py)
    kx, ky = w_l * px_per_l / (gx1 - gx0), h_l * px_per_l / (gy1 - gy0)
    mid = [(gx0 + gx1) / 2, (gy0 + gy1) / 2]
    rows = []
    alphas = {name: a[..., 3].copy()}  # each picture's alpha, for the outlines (outlines)
    shares = []  # each piece's share of the group's paint on every px
    for j in range(1, pictures + 1):
        own = drawn == j
        grown = ndi.binary_dilation(own, iterations=PICK['grow']) & paint if PICK['grow'] else own
        # beyond the grown px the paint thins out over FADE px, never on a neighbour's pale top (PICK, 'fade')
        share = np.clip(1 - ndi.distance_transform_edt(~grown) / (PICK['fade'] + 1), 0, 1) if PICK['fade'] else grown.astype(np.float64)
        other = (tops > 0) & (tops != j)
        share[grown] = 1
        # hard against a neighbour's top (a joint thinner than the fade) the paint is laid at the fade's last step, so that end is soft too (PICK, AT_A_TOP)
        share[ndi.binary_dilation(other, structure=np.ones((3, 3), dtype=bool)) & ~own] = np.minimum(share, AT_A_TOP)[ndi.binary_dilation(other, structure=np.ones((3, 3), dtype=bool)) & ~own]
        share[~paint | other] = 0
        # a joint's picture holds its own px whole and nothing more: no grow, no fade (TWO BOUNDS ON A JOINT, above)
        if j > k: share = own.astype(np.float64)
        shares.append(share)
    as_laid = cleaned(a[..., 3])                 # the group's paint as the packer lays it, of 255
    soft = paint & (as_laid < 255)
    reach = sum(np.where(drawn == j, 0, shares[j - 1]) for j in range(1, pictures + 1))  # the neighbours' shares on a px
    joints = []
    for j in range(1, pictures + 1):
        own = drawn == j
        share = shares[j - 1]
        out = a.copy()
        out[..., 3] = np.rint(a[..., 3] * share).astype(a.dtype)
        # a soft px a neighbour reaches is split: this piece lays its part of the px's paint (A SOFT PX IS SPLIT, above)
        split = soft & (share > 0) & (reach > 0) if PICK['split'] else np.zeros(soft.shape, dtype=bool)
        part = np.where(own, 1, share) / (1 + reach)
        want = 255 * (1 - (1 - as_laid / 255) ** part)   # of 255, the most the packer is to lay of it
        out[..., 3][split] = np.minimum(out[..., 3], UNCLEAN[np.floor(want + 1e-9).astype(int)])[split]
        out[out[..., 3] <= CLEAN_LO] = 0  # what the packer cleans away is not in the file
        assert (out[own & ~split] == a[own & ~split]).all(), 'a piece holds its own px whole where no neighbour reaches a soft px: the pieces of a group laid at its place make the group'
        x0, y0, x1, y1 = box_of(out[..., 3] > CLEAN_LO)
        lies = {'wL': (x1 - x0) * kx / px_per_l, 'hL': (y1 - y0) * ky / px_per_l,
                'xL': ((x0 + x1) / 2 - mid[0]) * kx / px_per_l, 'yL': ((y0 + y1) / 2 - mid[1]) * ky / px_per_l}
        if j > k:
            # a joint: the dark between two pieces, laid by a lot that holds both (lots)
            u, v = pairs[j - k - 1]
            assert not split.any() and (out[own] == a[own]).all() and not out[~own].any(), 'a joint holds its own px whole and nothing more'
            alphas[f'{name}_j{u}_{v}'] = out[y0:y1, x0:x1, 3].copy()
            joints.append({'frame': f'{name}_j{u}_{v}', 'of': [u - 1, v - 1], 'px': out[y0:y1, x0:x1], **lies})
            continue
        alphas[f'{name}_p{j}'] = out[y0:y1, x0:x1, 3].copy()
        rows.append({'frame': f'{name}_p{j}', 'px': out[y0:y1, x0:x1], 'slabs': slabs[j - 1], 'paint_px': int((piece == j).sum()), **lies})
    touch = []
    for i in range(1, k + 1):
        near = ndi.binary_dilation(piece == i, iterations=PICK['touch'])
        for j in range(i + 1, k + 1):
            if (near & (piece == j)).any(): touch.append([i - 1, j - 1])
    return {'group': name, 'wL': w_l, 'hL': h_l, 'alphas': alphas, 'pieces': rows, 'joints': joints, 'touch': touch, 'slabs': sum(slabs), 'paint_px': int(paint.sum()), 'l2_a_px': kx * ky / px_per_l / px_per_l}


def hangs(group, some):
    """True where the pieces `some` of a group hang together: each is reached from the first by touching pieces of the lot."""
    touch = {tuple(t) for t in group['touch']}
    left, reached = set(some[1:]), {some[0]}
    grew = True
    while grew and left:
        grew = False
        for x in sorted(left):
            if any((min(x, y), max(x, y)) in touch for y in reached): reached.add(x); left.discard(x); grew = True
    return not left


def lots(groups):
    """The lots of the groups, group by group, the larger first: for each its group, its pieces (their numbers from 0), its slabs, its paint in L2, its box in L and where each of its pictures lies from the box's middle:
    its pieces, then each joint of the group whose two pieces the lot holds (A SHORT FACE, above)."""
    out = []
    for g in groups:
        p, k = g['pieces'], len(g['pieces'])
        paint = lambda some: sum(p[i]['paint_px'] for i in some)
        slabs = lambda some: sum(p[i]['slabs'] for i in some)
        whole = tuple(range(k))
        found = [s for r in range(1, k + 1) for s in itertools.combinations(range(k), r) if s == whole or (hangs(g, s) and slabs(s) >= PICK['least'])]
        found.sort(key=lambda s: (-paint(s), s))
        kept = []
        for s in found:
            if any(paint(set(s) & set(t)) >= PICK['alike'] * paint(set(s) | set(t)) for t in kept): continue
            kept.append(s)
        for s in kept:
            if s == whole:
                # the whole group is its own picture, laid as today
                out.append({'group': g['group'], 'pieces': list(s), 'slabs': g['slabs'], 'paint_l2': g['paint_px'] * g['l2_a_px'], 'wL': g['wL'], 'hL': g['hL'],
                            'parts': [{'frame': g['group'], 'wL': g['wL'], 'hL': g['hL'], 'xL': 0.0, 'yL': 0.0}]})
                continue
            # its pictures: its pieces, then the joints that lie between two of them
            q = [p[i] for i in s] + [j for j in g['joints'] if j['of'][0] in s and j['of'][1] in s]
            x0 = min(r['xL'] - r['wL'] / 2 for r in q); x1 = max(r['xL'] + r['wL'] / 2 for r in q)
            y0 = min(r['yL'] - r['hL'] / 2 for r in q); y1 = max(r['yL'] + r['hL'] / 2 for r in q)
            out.append({'group': g['group'], 'pieces': list(s), 'slabs': slabs(s), 'paint_l2': paint(s) * g['l2_a_px'], 'wL': x1 - x0, 'hL': y1 - y0,
                        'parts': [{'frame': r['frame'], 'wL': r['wL'], 'hL': r['hL'], 'xL': r['xL'] - (x0 + x1) / 2, 'yL': r['yL'] - (y0 + y1) / 2} for r in q]})
    return out


def mix32(n):
    """The full avalanche of src/core/rng.ts (mix32)."""
    h = n & MASK
    h ^= h >> 16; h = (h * 0x85ebca6b) & MASK
    h ^= h >> 13; h = (h * 0xc2b2ae35) & MASK
    h ^= h >> 16
    return h


def order(found, windows_l):
    """The lots in their shuffled row and the two steps of the row a cell: `windows_l`, each window's width and height in L with the whole field in view."""
    n, c = len(found), PICK['cell_l']
    row = [found[i] for i in sorted(range(n), key=lambda i: (mix32(i + PICK['shuffle']), i))]
    span = int(max(max(w, h) for w, h in windows_l) / c) + 2
    # the narrowest and the lowest lot: two of one lot lie wholly in a window only where their middles lie no farther apart than the window less the lot's own box
    least_w, least_h = min(lot['wL'] for lot in found), min(lot['hL'] for lot in found)
    weight = {}
    for w, h in windows_l:
        w, h = w - least_w, h - least_h
        for dx in range(-span, span + 1):
            for dy in range(-span, span + 1):
                if dx == 0 and dy == 0: continue
                # two lots whose cells lie (dx, dy) apart lie at least so far apart: each roams its whole cell (layout.ts, spotOf), so a cell less
                ox = max(0.0, w - max(0.0, abs(dx) - 1) * c); oy = max(0.0, h - max(0.0, abs(dy) - 1) * c)
                if ox * oy > 0: weight[dx, dy] = max(weight.get((dx, dy), 0.0), ox * oy / (w * h))
    best = None
    for a in range(1, n):
        for b in range(1, n):
            s = sum(v for (dx, dy), v in weight.items() if (a * dx + b * dy) % n == 0)
            if best is None or s < best[0] - 1e-12: best = (s, a, b)
    return row, [best[1], best[2]], best[0]


def outline(lot, alphas, pxl):
    """A lot's outline at `pxl` px a L, as a still shows it: each of its pictures' paint at its place in the lot's box, closed over the joints; the box of what is left."""
    pad = PICK['slack_px']
    m = np.zeros((int(round(lot['hL'] * pxl)) + 2 * pad + 2, int(round(lot['wL'] * pxl)) + 2 * pad + 2), bool)
    for q in lot['parts']:
        w, h = max(1, int(round(q['wL'] * pxl))), max(1, int(round(q['hL'] * pxl)))
        seen = np.asarray(Image.fromarray(alphas[q['frame']], 'L').resize((w, h), Image.BILINEAR)) > PICK['seen']
        x = int(round((q['xL'] - q['wL'] / 2 + lot['wL'] / 2) * pxl)) + pad; y = int(round((q['yL'] - q['hL'] / 2 + lot['hL'] / 2) * pxl)) + pad
        m[y:y + h, x:x + w] |= seen
    m = ndi.binary_closing(m, iterations=max(1, round(PICK['close_l'] * pxl)))
    x0, y0, x1, y1 = box_of(m)
    return m[y0:y1, x0:x1]


def likeness(a, b):
    """The most of the px both outlines hold over the px either holds, one laid on the other shifted by up to 'slack_px' each way, mirrored or not (proof_paving.py, same)."""
    k, best = PICK['slack_px'], 0.0
    for bb in (b, b[:, ::-1]):
        if abs(a.shape[0] - bb.shape[0]) > 2 * k or abs(a.shape[1] - bb.shape[1]) > 2 * k: continue
        h, w = max(a.shape[0], bb.shape[0]) + 2 * k, max(a.shape[1], bb.shape[1]) + 2 * k
        big = np.zeros((h, w), bool)
        big[k:k + a.shape[0], k:k + a.shape[1]] = a
        for dy in range(2 * k + 1):
            for dx in range(2 * k + 1):
                lay = np.zeros((h, w), bool)
                lay[dy:dy + bb.shape[0], dx:dx + bb.shape[1]] = bb
                best = max(best, float((big & lay).sum()) / float((big | lay).sum()))
    return best


def outlines(row, groups, px_a_l):
    """For each lot of the row the other lots of one outline with it (their places in the row), at any of the px a L given; and what was measured."""
    alphas = {}
    for g in groups: alphas.update(g['alphas'])
    like = [set() for _ in row]
    nearest_under = 0.0
    for pxl in px_a_l:
        ms = [outline(lot, alphas, pxl) for lot in row]
        for i in range(len(row)):
            for j in range(i + 1, len(row)):
                v = likeness(ms[i], ms[j])
                if v >= PICK['same']: like[i].add(j); like[j].add(i)
                else: nearest_under = max(nearest_under, v)
    pairs = sorted({(min(i, j), max(i, j)) for i in range(len(row)) for j in like[i]})
    return [sorted(s) for s in like], {'px_a_L': [round(v, 6) for v in px_a_l], 'pairs': [list(p) for p in pairs], 'the_nearest_under_the_measure': round(nearest_under, 4)}
