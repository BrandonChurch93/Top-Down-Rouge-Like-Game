"""The three tests of a mark under held bodies, each read from the drawn stills (Q6's measure).

The manager's BUILD-57, point 7 (work/manager/BUILD-57.md l.42 to l.46): "every place, judged by three tests
on the sheet, and no share is ruled.
(a) No mark is hidden whole by held bodies ...
(b) Every gap between bodies that shows the mark when the pack is free still shows some of it when the pack
    is held. Thinned under see-through ice is seen; hidden whole is not ...
(c) The mark's edge and a safe hole inside it are still told where they run under a held pack."

What each takes is a cut of the same moment drawn six times (dev/pack-still.mjs): the mark with no body, the
bare floor, the mark and no mark with the free pack, the mark and no mark with the held one. A pixel
"differs" where a channel is NEAR or more levels of 255 apart. The numbers here are the measure's own and
none is a number of the game:
  NEAR   the least step of a channel that counts as a change;
  SPECK  the least a joined patch holds to be a body, and the least of the mark a gap holds to be a gap that
         shows it (px): an antialiased rim of a few px is neither;
  NEIGH  two bodies are neighbours where their middles lie no further apart than this many times the least
         way between two middles of that pack;
  RIM    a place of the mark's edge is told where the mark still changes the picture within this many px;
  LINE   the least an outline of the mark is long to be an edge of it (px): a speck's outline is none;
  CRUMB  the least a joined patch of the mark that the free pack leaves to the eye holds to be a sight of
         the mark (px, two by two): one to three pixels of an antialiased rim are a crumb and no sight.
No test rules a share (the manager's word): (a) and (b) say only "some" or "none" (for (a), none is fewer
than SPECK pixels of the whole mark; for (b), none is no pixel of the gap), (c) gives the longest
stretch of the edge that is not told, free and held, for the eye that judges the sheet.

TEST (a) IS JUDGED HELD AGAINST FREE (the lead's ruling of Dec 4, 2026, 1:19 PM MT): "the held pack hides
no more of the land's smallest mark than the free pack does, by your script on these stills, on both floors
and both windows, tell and strike". At the rules' nearest the free bodies themselves leave only specks of
the land's smallest mark (MEASURED, work/reports/marks_painter.md, MARKS ICE 3), so `whole_test` alone can
be passed by no ice. `against_test` is the judge: every patch of the mark that the free pack leaves to the
eye still shows some of itself with the held one. `whole_test` stays as what the sheet says beside it.
Reads numpy and cv2.
"""
import cv2
import numpy as np

NEAR = 8
SPECK = 40
NEIGH = 1.3
RIM = 2
LINE = 160
CRUMB = 4


def change(a, b):
    """What differs between two cuts, pixel by pixel: the most a channel is apart."""
    return np.abs(a.astype(np.int16) - b.astype(np.int16)).max(axis=-1)


def bodies_of(cover):
    """The joined patches of a pack's cover that are bodies: (left, top, wide, high, px, cx, cy) each."""
    _, _, stats, mids = cv2.connectedComponentsWithStats(cover.astype(np.uint8), connectivity=8)
    out = []
    for s, m in zip(stats[1:], mids[1:]):
        if s[cv2.CC_STAT_AREA] >= SPECK:
            out.append((int(s[cv2.CC_STAT_LEFT]), int(s[cv2.CC_STAT_TOP]), int(s[cv2.CC_STAT_WIDTH]), int(s[cv2.CC_STAT_HEIGHT]), int(s[cv2.CC_STAT_AREA]), float(m[0]), float(m[1])))
    return out


def whole_test(mark, in_free, in_held, whole):
    """Test (a): how much of the mark is seen with the free pack and with the held one.

    mark: the mark's pixels on the bare floor; in_free, in_held: what the mark changes with each pack;
    whole: what it changes on the bare floor. Gives the counts and the share of the mark's own change kept.
    A mark of which fewer than SPECK pixels still differ is hidden whole: a few pixels of an antialiased rim
    between two bodies are no sight of a mark.
    """
    n = int(mark.sum())
    total = float(whole[mark].sum())
    seen_free = int(np.count_nonzero(mark & (in_free >= NEAR)))
    seen_held = int(np.count_nonzero(mark & (in_held >= NEAR)))
    return {
        "px": n, "seenFree": seen_free, "seenHeld": seen_held,
        "keptFree": float(in_free[mark].sum()) / total if total else 0.0,
        "keptHeld": float(in_held[mark].sum()) / total if total else 0.0,
        "hiddenWhole": seen_held < SPECK, "hiddenFree": seen_free < SPECK,
    }


def against_test(mark, in_free, in_held):
    """Test (a), held against free: does the held pack hide a patch of the mark that the free pack shows?

    mark: the mark's pixels on the bare floor; in_free, in_held: what the mark changes with each pack. The
    patches are the joined pieces of the mark that still differ with the free pack; one of fewer than CRUMB
    pixels is a crumb and is judged by nothing. A patch is hidden where no pixel of it still differs with
    the held pack: thinned is seen, and no share is ruled. Gives the patches, the crumbs, how many patches
    are hidden, the pixels seen free, those of them seen held too, and those only the held pack shows.
    """
    free = mark & (in_free >= NEAR)
    held = mark & (in_held >= NEAR)
    n, label, stats, _ = cv2.connectedComponentsWithStats(free.astype(np.uint8), connectivity=8)
    patches = crumbs = hidden = 0
    for i in range(1, n):
        if stats[i, cv2.CC_STAT_AREA] < CRUMB:
            crumbs += 1
            continue
        patches += 1
        if not held[label == i].any():
            hidden += 1
    return {
        "patches": patches, "crumbs": crumbs, "hidden": hidden,
        "seenFree": int(free.sum()), "both": int((free & held).sum()), "heldOnly": int((held & ~free).sum()),
        "holds": hidden == 0, "nothing": patches == 0,
    }


def against_line(t):
    """One line of test (a), held against free, and whether it holds."""
    crumbs = f"{t['crumbs']} crumb{'' if t['crumbs'] == 1 else 's'} of fewer than {CRUMB} px left out"
    if t["nothing"]:
        return f"TEST (a) held against free: the free pack leaves no patch of the mark of {CRUMB} px or more ({crumbs}): nothing to judge", True
    line = (f"TEST (a) held against free: the free pack leaves {t['patches']} patches of the mark of {CRUMB} px or more ({crumbs}), {t['seenFree']} px in all; "
            f"held, {t['patches'] - t['hidden']} of {t['patches']} patches still show some of the mark and {t['hidden']} of {t['patches']} are hidden whole; "
            f"{t['both']} of the {t['seenFree']} px seen free are seen held too, and {t['heldOnly']} px only held")
    return line + (": HOLDS" if t["holds"] else ": FAILS"), t["holds"]


def gaps_test(bodies, between, in_held):
    """Test (b): gap by gap between two neighbouring bodies of the free pack.

    bodies: bodies_of the free pack's cover; between: the mark's pixels on which nothing of the free pack
    lies; in_held: what the mark changes with the held pack. A gap is the floor between two neighbours: the
    pixels whose foot on the line from one middle to the other lies between the two, no further from that
    line than half the least side of a body's patch. A gap shows the mark free where SPECK or more of the
    mark's pixels lie in it under nothing of the free pack; it shows some of it held where one of those
    pixels still differs with the held pack.
    """
    if len(bodies) < 2:
        return []
    mids = np.array([[b[5], b[6]] for b in bodies])
    half = min(min(b[2], b[3]) for b in bodies) / 2.0
    ways = np.hypot(mids[:, None, 0] - mids[None, :, 0], mids[:, None, 1] - mids[None, :, 1])
    least = float(ways[ways > 0].min())
    ys, xs = np.nonzero(between)
    seen = in_held[ys, xs] >= NEAR
    out = []
    for i in range(len(bodies)):
        for j in range(i + 1, len(bodies)):
            if ways[i, j] > NEIGH * least:
                continue
            ax, ay = mids[i]
            ux, uy = (mids[j] - mids[i]) / ways[i, j]
            along = (xs - ax) * ux + (ys - ay) * uy
            across = np.abs((xs - ax) * -uy + (ys - ay) * ux)
            inside = (along > 0) & (along < ways[i, j]) & (across <= half)
            n = int(inside.sum())
            out.append({"pair": (i, j), "free": n, "held": int(np.count_nonzero(inside & seen)), "shows": n >= SPECK})
    return out


def gaps_line(gaps):
    """One line of test (b) for a pack, and whether it holds."""
    shows = [g for g in gaps if g["shows"]]
    none = [g for g in shows if g["held"] == 0]
    if not shows:
        return "TEST (b): no gap between two neighbours shows the mark with the free pack: nothing to judge", True
    least = min(shows, key=lambda g: g["held"] / g["free"])
    few = sorted(g["held"] for g in shows)[:3]
    line = (f"TEST (b): {len(gaps)} gaps between neighbours, {len(shows)} of them show the mark free ({SPECK} px or more of it); "
            f"held, {len(shows) - len(none)} still show some of it and {len(none)} show none; "
            f"the gap that keeps least: {least['held']} of {least['free']} px ({least['held'] / least['free']:.1%}); the three least counts held: {', '.join(str(v) for v in few)} px")
    return line + (": HOLDS" if not none else ": FAILS"), not none


def _longest(told):
    """The longest stretch of False in a closed line of booleans, in places."""
    if told.all():
        return 0
    if not told.any():
        return len(told)
    start = int(np.argmax(told))
    best = run = 0
    for v in np.roll(told, -start):
        run = 0 if v else run + 1
        best = max(best, run)
    return best


def edge_test(mark, free, held, in_free, in_held, frame=None):
    """Test (c): the mark's edge, and the edge of a hole inside it, where they run under the pack.

    mark: the mark's pixels on the bare floor (the cut whole); free, held: each pack's cover; in_free,
    in_held: what the mark changes with each pack. The edges are the outlines of the joined patches of the
    mark (outer: the mark's edge; inner: the edge of a hole in it, the safe floor inside), place by place
    along the line. A place on the cut's own frame is no edge of the mark and is left out. A place is told
    where the mark still changes the picture within RIM px of it. Gives for each line its length, how many
    of its places lie under each pack (within RIM px of its cover), how many of those are told, and the
    longest stretch that is not told, free and held.
    """
    h, w = mark.shape
    k = np.ones((2 * RIM + 1, 2 * RIM + 1), np.uint8)
    near_free = cv2.dilate((in_free >= NEAR).astype(np.uint8), k) > 0
    near_held = cv2.dilate((in_held >= NEAR).astype(np.uint8), k) > 0
    under_free = cv2.dilate(free.astype(np.uint8), k) > 0
    under_held = cv2.dilate(held.astype(np.uint8), k) > 0
    # A pixel of the fill that the floor's own grain leaves under NEAR is no hole of the mark: closed first.
    solid = cv2.morphologyEx(mark.astype(np.uint8), cv2.MORPH_CLOSE, k)
    lines, tree = cv2.findContours(solid, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_NONE)
    out = []
    if tree is None:
        return out
    for line, node in zip(lines, tree[0]):
        pts = line[:, 0, :]
        if len(pts) < LINE:
            continue
        xs, ys = pts[:, 0], pts[:, 1]
        on_frame = (xs <= 0) | (ys <= 0) | (xs >= w - 1) | (ys >= h - 1)
        if frame is not None:
            on_frame |= ~frame[ys, xs]
        told_free = near_free[ys, xs] | on_frame
        told_held = near_held[ys, xs] | on_frame
        uf = under_free[ys, xs] & ~on_frame
        uh = under_held[ys, xs] & ~on_frame
        out.append({
            "hole": int(node[3]) >= 0, "places": int((~on_frame).sum()),
            "underFree": int(uf.sum()), "toldUnderFree": int((uf & told_free).sum()),
            "underHeld": int(uh.sum()), "toldUnderHeld": int((uh & told_held).sum()),
            "longestFree": _longest(told_free), "longestHeld": _longest(told_held),
        })
    return out


def edge_lines(edges):
    """The lines of test (c) for a pack: one for each edge."""
    out = []
    for e in edges:
        what = "the edge of the safe hole inside the mark" if e["hole"] else "the mark's edge"
        uf = f"{e['toldUnderFree']} of {e['underFree']}" + (f" ({e['toldUnderFree'] / e['underFree']:.1%})" if e["underFree"] else "")
        uh = f"{e['toldUnderHeld']} of {e['underHeld']}" + (f" ({e['toldUnderHeld'] / e['underHeld']:.1%})" if e["underHeld"] else "")
        out.append(f"TEST (c): {what}, {e['places']} places long: under the free pack {uf} places are told, under the held one {uh}; "
                   f"the longest stretch not told: {e['longestFree']} px free, {e['longestHeld']} px held")
    return out
