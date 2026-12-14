#!/usr/bin/env python3
"""assets-src/floor-la1/proof_lot_end.py: THE PAVING'S LOTS WHERE TWO PIECES MEET, AS THE PIECES WERE CUT AND AS THEY ARE
CUT NOW (row O2869 of work/OWED.md; the keeper's lot TH of Dec 12, 2026: "decide it by a measure, not a look: is the line
in the slab's own cut (the picture's pixels) or made where two cuts meet (the drawing)?").

  python3 assets-src/floor-la1/proof_lot_end.py <the commit that holds the pieces as they were, its full sha>

THE FAULT: the floor lays a lot, some of a group's pieces, paint over paint. A piece held a little of its neighbour's px
(grown, then thinned over the fade), so beside its neighbour some px were painted twice; where the group itself paints
such a px soft (its own rim at the end of a joint), twice was deeper than the group paints it, and in five lots of the
row the rim so ended in a straight upright side of 3 px where the group's longest is 2, though no piece does alone.
THE CUT NOW is pieces.py's (`cut`, PICK 'split'; `part_group`, the patches): a soft px is shared among the pieces that
reach it, so laid together they paint it as the group does, and a patch of a piece that holds none of its pale tops
is drawn with the piece it borders most (`drawn_with`).
This script reads the pieces and the row of lots as the named commit holds them (git show, no checkout) and as they lie
in this tree, STRETCHES EACH ALPHA AS THE PACKER DOES, lays every lot of each row by the measure of
tests/world/floors/paving-lot-end.test.ts, ASSERTS that no lot now ends straighter than its group and that no lot lays a
px deeper than its group paints it, that no piece alone ends straighter than its group, and that the groups' own files
are the bytes they were; and lays the two pieces of the fault side by side, the seven pieces of their group, and the
lots that showed the fault over the game's own grass, at the file's px and enlarged. The panels are drawn by this script
from the part's files: they are NOT stills of the running game and NOT the pack. It writes proof/lot-end-sheet.json."""
import io, json, os, subprocess, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'walls-la1'))
sys.path.insert(0, HERE)
import pieces as pc        # noqa: E402
import proof35 as p35      # noqa: E402
from proof_cut_end import ends, was, now  # noqa: E402
from proof_at_a_top import cleaned, end_px  # noqa: E402

MARK = 'the paving where two pieces meet'
RECORD = 'lot-end-sheet.json'
FRAMES = 'src/world/floors/frames.json'
GROUP, PAIR = 'paving_c', ('paving_c_p5', 'paving_c_p6')
TIMES_PAIR, TIMES_END, TIMES_GROUP = 5, 16, 3   # the larger panels, each px laid so many times each way, not smoothed
EDGE = 6                          # px of grass around the pair in its panel
END_BOX = (30, 24)                # px the closest panel holds, about the end
PANEL_GROUP = (262, 130)          # px of grass the group's panel holds at the file's px
TIMES_LOT, LOT_EDGE = 3, 8        # the lots of the fault: each px laid so many times each way; px of grass round the largest of them
GRASS_AT = (300, 420)             # where in base.png the grass under the panels is taken (the place of proof_cut_end.py)
END_INK = (255, 40, 200)          # the px of a straight end longer than the group's, on the alpha panels
DEEP_INK = (255, 150, 0)          # the px laid deeper than the group paints them, on the alpha panels
DEEPER = 1                        # of 255: a px is laid deeper from so much over the group's own (the test's)


def frames_was(sha):
    return json.loads(subprocess.check_output(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', 'show', f'{sha}:{FRAMES}'], cwd=ROOT, env=dict(os.environ, GIT_NO_LAZY_FETCH='1')))


def alpha_of(a):
    return cleaned(a)[..., 3].astype(np.float64)


def place(group, piece):
    """Where a piece lies in its group's px: the one place where every px the piece paints whole is the group's own
    paint, whole there too (the test's way). The pictures as read, the alpha stretched as the packer does."""
    ga, pa = alpha_of(group), alpha_of(piece)
    ys, xs = np.nonzero(pa == 255)
    hits = []
    for oy in range(group.shape[0] - piece.shape[0] + 1):
        for ox in range(group.shape[1] - piece.shape[1] + 1):
            if (ga[oy + ys, ox + xs] == 255).all() and (group[oy + ys, ox + xs, :3] == piece[ys, xs, :3]).all(): hits.append((ox, oy))
    assert len(hits) == 1, ('a piece has not one place in its group', hits)
    return hits[0]


def measure(read, frames):
    """Every lot of the row laid paint over paint from its pieces, against its group as painted: the test's measure."""
    lots, ppl = frames['lots'], frames['pxPerL']
    at, alpha, own = {}, {}, {}
    longer, deep, deep_px, deepest, of_pieces = [], 0, 0, 0.0, 0
    for i, lot in enumerate(lots['row']):
        g, parts = lot['group'], lot['parts']
        if len(parts) == 1 and parts[0]['frame'] == g: continue
        of_pieces += 1
        if g not in alpha: alpha[g] = alpha_of(read(g)); own[g] = ends(cleaned(read(g)))
        for p in parts:
            if p['frame'] not in alpha:
                alpha[p['frame']] = alpha_of(read(p['frame'])); at[p['frame']] = place(read(g), read(p['frame']))
        bx = [((p['xL'] - p['wL'] / 2) * ppl, (p['yL'] - p['hL'] / 2) * ppl, p['frame']) for p in parts]
        x0, y0 = min(b[0] for b in bx), min(b[1] for b in bx)
        # the lot's px are the group's: each piece must lie on a whole px of it, at its own place in the group
        gx, gy = at[bx[0][2]][0] - round(bx[0][0] - x0), at[bx[0][2]][1] - round(bx[0][1] - y0)
        laid = np.zeros(alpha[g].shape)
        for x, y, n in bx:
            assert abs(x - x0 - round(x - x0)) < 0.01 and abs(y - y0 - round(y - y0)) < 0.01, ('a piece lies between px', i, n)
            px, py = gx + round(x - x0), gy + round(y - y0)
            assert (px, py) == at[n], ('a piece of a lot does not lie at its place in the group', i, n, (px, py), at[n])
            h, w = alpha[n].shape
            c = laid[py:py + h, px:px + w]
            laid[py:py + h, px:px + w] = 255 * (1 - (1 - c / 255) * (1 - alpha[n] / 255))
        e = ends(np.dstack([laid] * 4))
        if e['upright'] > own[g]['upright'] or e['level'] > own[g]['level']:
            longer.append({'lot': i, 'group': g, 'pieces': [p['frame'] for p in parts], 'ends': e, 'the_groups_own': own[g]})
        over = laid - alpha[g]
        k = int((over >= DEEPER).sum())
        if k: deep += 1; deep_px += k; deepest = max(deepest, float(over.max()))
    return {'lots': len(lots['row']), 'lots_of_pieces': of_pieces, 'lots_that_end_straighter_than_their_group': longer,
            'lots_that_lay_a_px_deeper_than_their_group': deep, 'px_laid_deeper': deep_px, 'the_deepest_of_255': round(deepest),
            'step': lots['step'], 'again_weight': lots['again_weight']}


def main():
    sha = sys.argv[1]
    assert len(sha) == 40, 'the full sha of the commit that holds the pieces as they were'
    here = subprocess.check_output(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', 'rev-parse', 'HEAD'], cwd=ROOT, env=dict(os.environ, GIT_NO_LAZY_FETCH='1')).decode().strip()
    tile = np.array(Image.open(os.path.join(HERE, 'base.png')).convert('RGB'))
    f_was, f_now = frames_was(sha), json.load(open(os.path.join(ROOT, FRAMES)))
    keep_was, keep_now = {}, {}

    def read_was(n):
        if n not in keep_was: keep_was[n] = was(sha, n)
        return keep_was[n]

    def read_now(n):
        if n not in keep_now: keep_now[n] = now(n)
        return keep_now[n]

    rows, moved = [], []
    for g, k in pc.PICK['pieces'].items():
        assert (read_was(g) == read_now(g)).all(), ('a group is not the picture it was', g)
        own = ends(cleaned(read_now(g)))
        for j in range(1, k + 1):
            n = f'{g}_p{j}'
            a, b = read_was(n), read_now(n)
            ea, eb = ends(cleaned(a)), ends(cleaned(b))
            for e in (ends(b), eb): assert e['upright'] <= own['upright'] and e['level'] <= own['level'], ('a piece ends straighter than its group', n, e, own)
            same = a.shape == b.shape and (a == b).all()
            if not same: moved.append(n)
            rows.append({'piece': n, 'px_was': [a.shape[1], a.shape[0]], 'px_now': [b.shape[1], b.shape[0]], 'ends_cleaned_was': ea, 'ends_cleaned_now': eb, 'the_groups_own_cleaned': own, 'bytes_moved': not same})
    m_was, m_now = measure(read_was, f_was), measure(read_now, f_now)
    assert m_was['lots_that_end_straighter_than_their_group'] and m_was['px_laid_deeper'], 'the commit named holds the pieces as they are now: name the one before the cure'
    assert not m_now['lots_that_end_straighter_than_their_group'], ('a lot ends straighter than its group', m_now['lots_that_end_straighter_than_their_group'])
    assert m_now['px_laid_deeper'] == 0, ('a lot lays a px deeper than its group paints it', m_now['px_laid_deeper'])
    for lot in m_was['lots_that_end_straighter_than_their_group']: assert lot['group'] == GROUP and set(PAIR) <= set(lot['pieces']), ('a lot of the fault is not of the pair shown', lot)

    group = read_now(GROUP)
    g_alpha = alpha_of(group)
    g_ends = ends(cleaned(group))

    def grass(size, at=GRASS_AT):
        ys = (at[1] + np.arange(size[1])) % tile.shape[0]
        xs = (at[0] + np.arange(size[0])) % tile.shape[1]
        return tile[np.ix_(ys, xs)].astype(np.float64).copy()

    def over(bed, a, x, y):
        h, w = a.shape[:2]
        al = a[..., 3:4].astype(np.float64) / 255
        bed[y:y + h, x:x + w] = bed[y:y + h, x:x + w] * (1 - al) + a[..., :3] * al

    def big(bed, times):
        im = Image.fromarray(np.rint(bed).astype(np.uint8))
        return im if times == 1 else im.resize((im.width * times, im.height * times), Image.NEAREST)

    def laid_alpha(read, names):
        out = np.zeros(g_alpha.shape)
        for n in names:
            x, y = place(read(GROUP), read(n)); a = alpha_of(read(n)); h, w = a.shape
            c = out[y:y + h, x:x + w]
            out[y:y + h, x:x + w] = 255 * (1 - (1 - c / 255) * (1 - a / 255))
        return out

    def laid_paint(read, names):
        bed = grass((group.shape[1], group.shape[0]))
        for n in names: over(bed, cleaned(read(n)), *place(read(GROUP), read(n)))
        return bed

    # the pair's box in the group's px, the same for both cuts, and the box about the end
    boxes = [place(read(GROUP), read(n)) + read(n).shape[1::-1] for read in (read_was, read_now) for n in PAIR]
    bx0, by0 = max(0, min(b[0] for b in boxes) - EDGE), max(0, min(b[1] for b in boxes) - EDGE)
    bx1, by1 = min(group.shape[1], max(b[0] + b[2] for b in boxes) + EDGE), min(group.shape[0], max(b[1] + b[3] for b in boxes) + EDGE)
    pair_was, pair_now = laid_alpha(read_was, PAIR), laid_alpha(read_now, PAIR)
    mark_was = end_px(np.dstack([pair_was] * 4), g_ends['upright'])
    assert mark_was.any(), 'the pair as it was cut shows no end longer than its group'
    assert not end_px(np.dstack([pair_now] * 4), g_ends['upright']).any(), 'the pair as it is cut now ends straighter than its group'
    ey, ex = [int(round(v.mean())) for v in np.nonzero(mark_was)]
    cx0, cy0 = min(max(ex - END_BOX[0] // 2, 0), group.shape[1] - END_BOX[0]), min(max(ey - END_BOX[1] // 2, 0), group.shape[0] - END_BOX[1])
    end_at = {'px_of_the_groups_file': [int(v) for v in sorted(set(np.nonzero(mark_was)[1]))], 'rows': [int(v) for v in sorted(set(np.nonzero(mark_was)[0]))]}

    def pair_panel(bed, close):
        return big(bed[cy0:cy0 + END_BOX[1], cx0:cx0 + END_BOX[0]], TIMES_END) if close else big(bed[by0:by1, bx0:bx1], TIMES_PAIR)

    def alpha_panel(al, close, against=True):
        bed = np.repeat(al[..., None], 3, axis=2)
        if against:
            bed[(al - g_alpha) >= DEEPER] = DEEP_INK
            bed[end_px(np.dstack([al] * 4), g_ends['upright'])] = END_INK
        return pair_panel(bed, close)

    painted = grass((group.shape[1], group.shape[0])); over(painted, cleaned(group), 0, 0)
    # the pair as the group paints it: the group's own paint in the px either piece paints at all (as it is cut now)
    only = np.zeros(group.shape, dtype=np.uint8)
    reach = pair_now > 0
    only[reach] = cleaned(group)[reach]
    pair_painted = grass((group.shape[1], group.shape[0])); over(pair_painted, only, 0, 0)
    deep_of = lambda al: int(((al - g_alpha) >= DEEPER).sum())  # noqa: E731
    most_of = lambda al: int(round(max(0.0, float((al - g_alpha).max()))))  # noqa: E731

    k = pc.PICK['pieces'][GROUP]
    seven = [f'{GROUP}_p{j}' for j in range(1, k + 1)]

    def group_panel(bed, times):
        out = grass(PANEL_GROUP)
        ox, oy = (PANEL_GROUP[0] - group.shape[1]) // 2, (PANEL_GROUP[1] - group.shape[0]) // 2
        out[oy:oy + group.shape[0], ox:ox + group.shape[1]] = bed
        return big(out, times)

    s_was, s_now = laid_paint(read_was, seven), laid_paint(read_now, seven)
    off = lambda bed: int(np.abs(np.rint(bed) - np.rint(painted)).max())  # noqa: E731
    off_px = lambda bed: int((np.abs(np.rint(bed) - np.rint(painted)).max(2) > 0).sum())  # noqa: E731

    same_lots = [(l['group'], l['pieces']) for l in f_was['lots']['row']] == [(l['group'], l['pieces']) for l in f_now['lots']['row']]
    assert same_lots, 'the row is not the same lots of the same pieces in the same order'
    shown = [l['lot'] for l in m_was['lots_that_end_straighter_than_their_group']]
    cell = tuple(int(np.ceil(max(max(f['lots']['row'][i][k] for i in shown) * f['pxPerL'] for f in (f_was, f_now)))) + 2 * LOT_EDGE for k in ('wL', 'hL'))

    def lots_panel(read, frames, times):
        bed = grass((cell[0] * len(shown), cell[1]), (0, 0))
        ppl = frames['pxPerL']
        for n, i in enumerate(shown):
            lot = frames['lots']['row'][i]
            cx, cy = n * cell[0] + cell[0] // 2, cell[1] // 2
            for p in lot['parts']: over(bed, cleaned(read(p['frame'])), cx + round((p['xL'] - p['wL'] / 2) * ppl), cy + round((p['yL'] - p['hL'] / 2) * ppl))
        return big(bed, times)

    # what the cut moves of the row: the lots' boxes (a lot lies by its box's middle) and which lots are of one outline
    box_px = [max(abs(a[k] - b[k]) for k in ('wL', 'hL')) * f_now['pxPerL'] for a, b in zip(f_was['lots']['row'], f_now['lots']['row'])]
    boxes = {'lots_whose_box_moved': sum(1 for v in box_px if v > 1e-6), 'the_most_px': round(max(box_px), 2)}
    pairs = {'was': f_was['lots']['outline']['pairs'], 'now': f_now['lots']['outline']['pairs']}
    w, n_ = m_was, m_now
    first = w['lots_that_end_straighter_than_their_group'][0]
    blocks = [
        (f"{PAIR[0]} AND {PAIR[1]} LAID SIDE BY SIDE WITHOUT THEIR NEIGHBOURS, {TIMES_PAIR * 100} PERCENT: as they were cut (the commit {sha[:8]}), as they are cut now, and the same px as the group paints them", [[
            (f"AS THEY WERE CUT: {deep_of(pair_was)} px laid deeper than the group paints them, the deepest {most_of(pair_was)} of 255 over; longest upright end {first['ends']['upright']} px (the group's: {g_ends['upright']})", pair_panel(laid_paint(read_was, PAIR), False), []),
            (f"AS THEY ARE CUT NOW: {deep_of(pair_now)} px laid deeper; longest upright end {ends(np.dstack([pair_now] * 4))['upright']} px", pair_panel(laid_paint(read_now, PAIR), False), []),
            ("THE SAME PX AS THE GROUP PAINTS THEM (the group's one picture, only where either piece paints)", pair_panel(pair_painted, False), []),
        ], [
            ("THEIR ALPHA LAID TOGETHER as they were cut (white: full paint; black: none); orange: a px laid deeper than the group paints it; pink: the px of an upright end longer than the group's longest", alpha_panel(pair_was, False), []),
            ("THEIR ALPHA LAID TOGETHER as they are cut now, the same way; an orange or a pink px would be a fault (asserted: none)", alpha_panel(pair_now, False), []),
            ("THE GROUP'S OWN ALPHA in the same px (nothing marked)", alpha_panel(np.where(reach, g_alpha, 0), False, False), []),
        ]]),
        (f"THE END ITSELF, {TIMES_END * 100} PERCENT ({END_BOX[0]} by {END_BOX[1]} px about px {end_at['px_of_the_groups_file']} of the group's file, rows {end_at['rows'][0]} to {end_at['rows'][-1]})", [[
            ('as they were cut', pair_panel(laid_paint(read_was, PAIR), True), []),
            ('as they are cut now', pair_panel(laid_paint(read_now, PAIR), True), []),
            ('as the group paints it', pair_panel(pair_painted, True), []),
            ('the alpha as they were cut, marked', alpha_panel(pair_was, True), []),
            ('the alpha as they are cut now, marked', alpha_panel(pair_now, True), []),
        ]]),
        (f'THEIR GROUP {GROUP}, THE SEVEN PIECES LAID AT THEIR PLACES, {TIMES_GROUP * 100} PERCENT', [[
            (f'the seven pieces AS THEY WERE CUT: {off_px(s_was)} px off the group as painted, the most by {off(s_was)} of 255', group_panel(s_was, TIMES_GROUP), []),
            (f'the seven pieces AS THEY ARE CUT NOW: {off_px(s_now)} px off the group as painted, the most by {off(s_now)} of 255', group_panel(s_now, TIMES_GROUP), []),
        ], [
            ('the group AS IT WAS PAINTED (one picture, not cut; its file did not move)', group_panel(painted, TIMES_GROUP), []),
        ]]),
        ("100 PERCENT (the file's own px): the pair as it was and as it is, and as the group paints it; the seven pieces as they were and as they are; the group as painted", [[
            ('the pair, as it was cut', pair_panel_true(laid_paint(read_was, PAIR), (bx0, by0, bx1, by1), grass), []),
            ('the pair, as it is cut now', pair_panel_true(laid_paint(read_now, PAIR), (bx0, by0, bx1, by1), grass), []),
            ('the pair, as the group paints it', pair_panel_true(pair_painted, (bx0, by0, bx1, by1), grass), []),
        ], [
            ('the seven pieces as they were cut', group_panel(s_was, 1), []),
            ('the seven pieces as they are cut now', group_panel(s_now, 1), []),
            ('the group as painted', group_panel(painted, 1), []),
        ]]),
        (f"THE {len(shown)} LOTS OF THE ROW THAT SHOWED THE FAULT (lots {', '.join(str(i) for i in shown)} of the row's {w['lots']}), each laid alone in the row's order, {TIMES_LOT * 100} PERCENT and 100 PERCENT", [[
            ('AS THEY WERE CUT', lots_panel(read_was, f_was, TIMES_LOT), []),
        ], [
            ('AS THEY ARE CUT NOW', lots_panel(read_now, f_now, TIMES_LOT), []),
        ], [
            ('as they were cut, 100 percent', lots_panel(read_was, f_was, 1), []),
            ('as they are cut now, 100 percent', lots_panel(read_now, f_now, 1), []),
        ]]),
    ]
    fault = open(os.path.join(HERE, 'proof', 'lot-end-faults.txt')).read().strip()
    seen = open(os.path.join(HERE, 'proof', 'lot-end-seen.txt')).read().strip()
    numbers = {'made_by': 'assets-src/floor-la1/proof_lot_end.py', 'the_pieces_as_they_were': sha, 'this_tree': here,
               'pick': {'fade': pc.PICK['fade'], 'split': pc.PICK.get('split')},
               'pieces': len(rows), 'pieces_whose_file_moved': len(moved), 'the_files_that_moved': moved,
               'the_row_was': w, 'the_row_now': n_, 'the_same_lots_of_the_same_pieces_in_the_same_order': same_lots, 'the_lots_boxes': boxes, 'pairs_of_one_outline': pairs,
               'shown': {'group': GROUP, 'pair': list(PAIR), 'the_end': end_at,
                         'px_of_the_pair_laid_deeper_than_the_group': {'was': deep_of(pair_was), 'now': deep_of(pair_now)}, 'the_deepest_of_255': {'was': most_of(pair_was), 'now': most_of(pair_now)},
                         'px_of_the_laid_group_off_the_group_as_painted': {'was': off_px(s_was), 'now': off_px(s_now)}, 'most_such_a_px_is_off_of_255': {'was': off(s_was), 'now': off(s_now)}},
               'rows': rows, 'pages': []}
    legend = [
        ('A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
        ('WHAT THIS IS, AND ITS WHOLE QUESTION', "THE PAVING OF LAND 1 lies as lots of its groups' pieces, some of a group's pieces laid paint over paint. A piece held a little of its neighbour's px, so that laid alone it does not end in a cut; "
         "laid BESIDE that neighbour, those px were painted twice. Where the group itself paints such a px soft, its own rim at the end of a joint, twice is deeper than the group paints it. "
         f"The keeper's question on row O2869 (the slab's dark rim that ends in a short upright line): is the line in the slab's own cut or made where two cuts meet? BY MEASURE, BOTH: one was the piece's own (paving_c_p3, cured before; the sheet of the paving at a neighbour's top), "
         f"and a second is made where two pieces meet: {len(w['lots_that_end_straighter_than_their_group'])} lots of the row's {w['lots']} ended in a straight upright side of {first['ends']['upright']} px where their group's longest is {g_ends['upright']}, all of {GROUP} with p5 and p6 side by side, though no piece does alone. "
         "THE QUESTION OF THIS SHEET: is that end gone, are the pieces laid together now the group as it was painted, and what does the cure move besides?"),
        ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', "NO TAKE WAS MADE FOR THIS SHEET: takes made 0, kept 0. The six groups of the paving are cut by script from one generated take, as before, and their files did not move (asserted); "
         "the pieces are parted from the groups BY SCRIPT (assets-src/floor-la1/pieces.py). THE CURE IS BY SCRIPT, two shares: a px the group paints soft is shared among the pieces that reach it, so that laid together they paint it as the group does; "
         "and a patch of a piece's px that holds none of its pale tops is drawn with the piece it borders most (the picture alone: the lots are told by the knife as before). The grass under the panels is the game's own tile (base.png)."),
        ('PROVED AND MEASURED BY THIS SCRIPT ON THE FILES (PNG), NOT ON THE PACK', f"The pieces and the row of lots as they were are read from the commit {sha} (git show). Each alpha is stretched as the packer does before it is measured and before it is laid. "
         f"Of the {len(rows)} pieces the files of {len(moved)} moved. THE ROW AS IT WAS: {w['lots']} lots, {w['lots_of_pieces']} of pieces; {len(w['lots_that_end_straighter_than_their_group'])} ended straighter than their group; "
         f"{w['lots_that_lay_a_px_deeper_than_their_group']} laid {w['px_laid_deeper']} px deeper than their group paints them, the deepest {w['the_deepest_of_255']} of 255 over. "
         f"THE ROW NOW: {n_['lots']} lots, {n_['lots_of_pieces']} of pieces; none ends straighter than its group and none lays a px deeper (both asserted); no piece alone ends straighter than its group, as made and as the packer cleans it (asserted). "
         f"The seven pieces of {GROUP} laid together were off the group as painted in {off_px(s_was)} px, the most by {off(s_was)} of 255; now in {off_px(s_now)} px, the most by {off(s_now)}. "
         f"THE COST: the files of {len(moved)} pieces. The row is the same lots of the same pieces in the same order (asserted; step {w['step']} before, {n_['step']} now), so which lot lies where in the field does not move; "
         f"but a lot lies by the middle of its pictures' box, and the boxes of {boxes['lots_whose_box_moved']} lots moved, the most by {boxes['the_most_px']} px, so such a lot's paint lies up to half of that from where it lay. "
         f"Pairs of lots of one outline in the row: {len(pairs['was'])} before, {len(pairs['now'])} now. "
         "NOT MEASURED HERE: the pack and the running game. The pack of land 1 is cut again by the sheets' builder; until then the game draws the pieces as they were."),
        ('THE MARGINS', f"A panel at 100 percent is the file's own px: the game draws a piece at that size or smaller. The enlarged panels lay each px {TIMES_PAIR} by {TIMES_PAIR} (the pair), {TIMES_END} by {TIMES_END} (the end) or {TIMES_GROUP} by {TIMES_GROUP} (the group), not smoothed. "
         "The panels are drawn by this script; they are not stills of the running game, and a piece in the game lies over worn earth as well as grass. The last block lays each of the lots that showed the fault alone in a cell: it is not the field."),
        ('WHAT IS SEEN', seen),
    ]
    under = ("WORKING pictures, not approved: what Brandon has not seen is not approved. The soft cut is a working look under the guard. "
             "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.")
    p35.OUT = os.path.join(HERE, 'proof')
    for old in os.listdir(p35.OUT):
        if MARK in old: os.remove(os.path.join(p35.OUT, old))
    title = f"Dusk Knight - Working - {MARK}, {PAIR[0]} and {PAIR[1]} and the row of lots as the pieces were cut and as they are cut now"
    p35.page(title, under, legend, blocks, title, numbers)
    json.dump(numbers, open(os.path.join(p35.OUT, RECORD), 'w'), indent=1)
    print(json.dumps({k: v for k, v in numbers.items() if k != 'rows'}, indent=1))


def pair_panel_true(bed, box, grass):
    """The pair at the file's px, on a strip of grass wide enough for its label."""
    x0, y0, x1, y1 = box
    wide = max(200, x1 - x0)
    out = grass((wide, y1 - y0))
    ox = (wide - (x1 - x0)) // 2
    out[:, ox:ox + x1 - x0] = bed[y0:y1, x0:x1]
    return Image.fromarray(np.rint(out).astype(np.uint8))


if __name__ == '__main__':
    main()
