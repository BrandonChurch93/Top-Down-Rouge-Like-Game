#!/usr/bin/env python3
"""assets-src/floor-la1/proof_at_a_top.py: paving_c_p3 AND ITS GROUP, AS THE PIECES WERE CUT AND AS THEY ARE CUT NOW
(row O2869 of work/OWED.md; the lead's word of Dec 11, 2026, 7:44 PM MT: "Bring a before and after sheet of paving_c_p3
and its group at true size and enlarged").

  python3 assets-src/floor-la1/proof_at_a_top.py <the commit that holds the pieces as they were, its full sha>

THE CUT is pieces.py's (`cut`; PICK AT_A_TOP): the paint that lies hard against a neighbour's pale top was laid at a
half and is now laid at the fade's last step. A half lies under the half line in the file and OVER it once the packer
has stretched the alpha (pipeline/art/lib/image.mjs, cleanAlpha), so in the pack paving_c_p3 ended in a straight
upright side of 3 px where its group's longest is 2. This script reads the pieces as the named commit holds them (git
show, no checkout) and as they lie in this folder, STRETCHES EACH ALPHA AS THE PACKER DOES (the same sum), MEASURES by
the measure of tests/world/floors/paving-cut-end.test.ts, ASSERTS that no piece now ends straighter than its group
cleaned the same way and that the group's own file is the bytes it was, and lays paving_c_p3 alone and the seven
pieces of its group at their places over the game's own grass, at the file's px and enlarged. The panels are drawn by
this script from the part's files: they are NOT stills of the running game and NOT the pack. It writes
proof/at-a-top-sheet.json."""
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

MARK = 'the paving at a neighbours top'
RECORD = 'at-a-top-sheet.json'
GROUP, PIECE = 'paving_c', 'paving_c_p3'
TIMES_PIECE, TIMES_GROUP = 6, 3   # the larger panels, each px laid so many times each way, not smoothed
PANEL_PIECE, PANEL_GROUP = (72, 64), (262, 130)  # px of grass a panel holds at the file's px
TRUE_W = 216                      # the width of the piece's panel at the file's px (wide enough for its label)
GRASS_AT = (300, 420)             # where in base.png the grass under the panels is taken (the place of proof_cut_end.py)
CLEAN_HI = 236                    # the packer's own: pipeline/art/lib/image.mjs, cleanAlpha (lo is pieces.py's CLEAN_LO)
END_INK = (255, 40, 200)          # the px of a straight end longer than the group's, on the alpha panels


def cleaned(a):
    """The picture with its alpha stretched as the packer does (cleanAlpha: lo..hi to 0..255, rounded half up)."""
    out = a.copy()
    v = (a[..., 3].astype(np.float64) - pc.CLEAN_LO) / (CLEAN_HI - pc.CLEAN_LO)
    out[..., 3] = np.where(v <= 0, 0, np.where(v >= 1, 255, np.floor(v * 255 + 0.5))).astype(np.uint8)
    return out


def end_px(a, longer_than):
    """The px of the straight upright ends of a picture longer than `longer_than` px (the test's measure), as a mask."""
    al = a[..., 3].astype(np.float64)
    h, w = al.shape
    p = np.pad(al, 1)
    mark = np.zeros((h, w), dtype=bool)
    for dx in (-1, 1):
        end = (al >= 255 / 2) & (p[1:1 + h, 1 + dx:1 + dx + w] < al / 4)
        for x in range(w):
            y = 0
            while y < h:
                if not end[y, x]: y += 1; continue
                y1 = y
                while y1 < h and end[y1, x]: y1 += 1
                if y1 - y > longer_than: mark[y:y1, x] = True
                y = y1
    return mark


def main():
    sha = sys.argv[1]
    assert len(sha) == 40, 'the full sha of the commit that holds the pieces as they were'
    here = subprocess.check_output(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', 'rev-parse', 'HEAD'], cwd=ROOT, env=dict(os.environ, GIT_NO_LAZY_FETCH='1')).decode().strip()
    tile = np.array(Image.open(os.path.join(HERE, 'base.png')).convert('RGB'))
    rows, moved = [], []
    for g, k in pc.PICK['pieces'].items():
        assert (was(sha, g) == now(g)).all(), ('a group is not the picture it was', g)
        own = ends(cleaned(now(g)))
        for j in range(1, k + 1):
            n = f'{g}_p{j}'
            a, b = was(sha, n), now(n)
            ea, eb = ends(cleaned(a)), ends(cleaned(b))
            assert eb['upright'] <= own['upright'] and eb['level'] <= own['level'], ('a piece ends straighter than its group, cleaned', n, eb, own)
            same = a.shape == b.shape and (a == b).all()
            if not same: moved.append(n)
            rows.append({'piece': n, 'px_was': [a.shape[1], a.shape[0]], 'px_now': [b.shape[1], b.shape[0]], 'ends_cleaned_was': ea, 'ends_cleaned_now': eb, 'the_groups_own_cleaned': own,
                         'bytes_moved': not same, 'px_whose_alpha_moved': None if a.shape != b.shape else int((a[..., 3] != b[..., 3]).sum()),
                         'most_a_px_alpha_moved_of_255': None if a.shape != b.shape else int(np.abs(a[..., 3].astype(int) - b[..., 3].astype(int)).max())})
    longer_was = [r['piece'] for r in rows if r['ends_cleaned_was']['upright'] > r['the_groups_own_cleaned']['upright'] or r['ends_cleaned_was']['level'] > r['the_groups_own_cleaned']['level']]
    assert longer_was == [PIECE], ('the commit named does not hold the pieces as the pack of the row was cut from them', longer_was)
    by = {r['piece']: r for r in rows}

    # where each piece of the group lies in the group's own px: the cut's own sums, a px a L
    group = now(GROUP)
    k = pc.PICK['pieces'][GROUP]
    _, paint, _, _ = pc.part_group(group, k)
    gx0, gy0, gx1, gy1 = pc.box_of(paint)
    cut = pc.cut(GROUP, group, gx1 - gx0, gy1 - gy0, 1)
    at = {q['frame']: (round((gx0 + gx1) / 2 + q['xL'] - q['wL'] / 2), round((gy0 + gy1) / 2 + q['yL'] - q['hL'] / 2)) for q in cut['pieces']}
    for q in cut['pieces']: assert (q['px'] == now(q['frame'])).all(), ('the cut of this script is not the file', q['frame'])

    def grass(size):
        return tile[GRASS_AT[1]:GRASS_AT[1] + size[1], GRASS_AT[0]:GRASS_AT[0] + size[0]].astype(np.float64).copy()

    def over(bed, a, x, y):
        h, w = a.shape[:2]
        al = a[..., 3:4].astype(np.float64) / 255
        bed[y:y + h, x:x + w] = bed[y:y + h, x:x + w] * (1 - al) + a[..., :3] * al

    def big(bed, times):
        im = Image.fromarray(np.rint(bed).astype(np.uint8))
        return im if times == 1 else im.resize((im.width * times, im.height * times), Image.NEAREST)

    def piece_panel(a, times):
        size = PANEL_PIECE if times > 1 else (TRUE_W, PANEL_PIECE[1])
        bed = grass(size)
        over(bed, cleaned(a), (size[0] - a.shape[1]) // 2, (size[1] - a.shape[0]) // 2)
        return big(bed, times)

    def alpha_panel(a, times):
        c = cleaned(a)
        bed = np.zeros((PANEL_PIECE[1], PANEL_PIECE[0], 3))
        x, y = (PANEL_PIECE[0] - a.shape[1]) // 2, (PANEL_PIECE[1] - a.shape[0]) // 2
        bed[y:y + a.shape[0], x:x + a.shape[1]] = c[..., 3:4]
        bed[y:y + a.shape[0], x:x + a.shape[1]][end_px(c, by[PIECE]['the_groups_own_cleaned']['upright'])] = END_INK
        return big(bed, times)

    def group_panel(read, times):
        bed = grass(PANEL_GROUP)
        ox, oy = (PANEL_GROUP[0] - group.shape[1]) // 2, (PANEL_GROUP[1] - group.shape[0]) // 2
        for q in cut['pieces']: over(bed, cleaned(read(q['frame'])), ox + at[q['frame']][0], oy + at[q['frame']][1])
        return bed, big(bed, times)

    def painted_panel(times):
        bed = grass(PANEL_GROUP)
        over(bed, cleaned(group), (PANEL_GROUP[0] - group.shape[1]) // 2, (PANEL_GROUP[1] - group.shape[0]) // 2)
        return bed, big(bed, times)

    w_bed, w_big = group_panel(lambda n: was(sha, n), TIMES_GROUP)
    n_bed, n_big = group_panel(now, TIMES_GROUP)
    p_bed, p_big = painted_panel(TIMES_GROUP)
    differ = np.abs(np.rint(w_bed) - np.rint(n_bed)).max(2)
    off = lambda bed: float(np.abs(np.rint(bed) - np.rint(p_bed)).max())  # noqa: E731
    pw, pn = was(sha, PIECE), now(PIECE)
    said = lambda k: f"{PIECE} laid alone, {'AS IT WAS CUT' if k == 'was' else 'AS IT IS CUT NOW'}, its alpha stretched as the packer does: longest upright end {by[PIECE]['ends_cleaned_' + k]['upright']} px, level {by[PIECE]['ends_cleaned_' + k]['level']} px (its group cleaned the same way: {by[PIECE]['the_groups_own_cleaned']['upright']} and {by[PIECE]['the_groups_own_cleaned']['level']})"  # noqa: E731
    blocks = [
        (f'{PIECE} LAID WITHOUT ITS NEIGHBOURS, {TIMES_PIECE * 100} PERCENT: as it was cut (the commit {sha[:8]}), then as it is cut now', [[
            (said('was'), piece_panel(pw, TIMES_PIECE), []),
            (said('now'), piece_panel(pn, TIMES_PIECE), []),
            ('ITS ALPHA ALONE as it was cut, stretched as the packer does (white: full paint; black: none); in pink the px of an upright end longer than the group\'s longest', alpha_panel(pw, TIMES_PIECE), []),
            ('ITS ALPHA ALONE as it is cut now, the same way; a pink px would be an end longer than the group\'s (asserted: none)', alpha_panel(pn, TIMES_PIECE), []),
        ]]),
        (f'ITS GROUP {GROUP}, THE SEVEN PIECES LAID AT THEIR PLACES, {TIMES_GROUP * 100} PERCENT', [[
            ('the seven pieces AS THEY WERE CUT', w_big, []),
            ('the seven pieces AS THEY ARE CUT NOW', n_big, []),
        ], [
            ('the group AS IT WAS PAINTED (one picture, not cut; its file did not move)', p_big, []),
        ]]),
        ("100 PERCENT (the file's own px): the piece as it was and as it is; the seven pieces as they were and as they are; the group as painted", [[
            (f'{PIECE}, as it was cut', piece_panel(pw, 1), []),
            (f'{PIECE}, as it is cut now', piece_panel(pn, 1), []),
            ('the seven pieces as they were cut', big(w_bed, 1), []),
            ('the seven pieces as they are cut now', big(n_bed, 1), []),
            ('the group as painted', big(p_bed, 1), []),
        ]]),
    ]
    fault = open(os.path.join(HERE, 'proof', 'at-a-top-faults.txt')).read().strip()
    seen = open(os.path.join(HERE, 'proof', 'at-a-top-seen.txt')).read().strip()
    numbers = {'made_by': 'assets-src/floor-la1/proof_at_a_top.py', 'the_pieces_as_they_were': sha, 'this_tree': here,
               'pick': {'fade': pc.PICK['fade'], 'at_a_top_was': 0.5, 'at_a_top_now': pc.AT_A_TOP},
               'pieces': len(rows), 'pieces_whose_file_moved': len(moved), 'the_files_that_moved': moved,
               'pieces_that_ended_straighter_than_their_group_cleaned_before': longer_was, 'now': [],
               'shown': {'piece': PIECE, 'group': GROUP,
                         'px_of_the_piece_whose_alpha_moved': by[PIECE]['px_whose_alpha_moved'], 'most_a_px_of_its_alpha_moved_of_255': by[PIECE]['most_a_px_alpha_moved_of_255'],
                         'px_of_the_laid_group_that_differ_was_to_now': int((differ > 0).sum()), 'most_such_a_px_differs_of_255': int(differ.max()),
                         'most_a_px_of_the_laid_group_is_off_the_group_as_painted_of_255': {'was': off(w_bed), 'now': off(n_bed)}},
               'rows': rows, 'pages': []}
    s = numbers['shown']
    legend = [
        ('A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
        ('WHAT THIS IS, AND ITS WHOLE QUESTION', "THE PAVING OF LAND 1 lies as lots of its groups' pieces, so a piece often lies with the neighbour it was cut from left out. Since Dec 10 a piece's paint thins out beyond its own px, "
         "and where a joint is thinner than that fade the paint hard against the neighbour's pale top was laid at a half. A half is under the half line of the test in the file, but the packer stretches a frame's alpha, and in the pack "
         f"that paint lay just over it: {PIECE} ended in a straight upright side of 3 px where its group's longest is 2 (row O2869; tests/world/floors/paving-cut-end-pack.test.ts, red first). "
         "THE QUESTION: is that end gone, and does the group still look as it did when all its pieces lie together?"),
        ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', "NO TAKE WAS MADE FOR THIS SHEET: takes made 0, kept 0. The six groups of the paving are cut by script from one generated take, as before; "
         f"the pieces are parted from the groups BY SCRIPT (assets-src/floor-la1/pieces.py). THE CURE IS BY SCRIPT, one share: the paint hard against a neighbour's top lies at the fade's last step, 1 of {pc.PICK['fade'] + 1}, in place of a half. "
         "No px of a piece's own paint changed (asserted in the cut). The grass under the panels is the game's own tile (base.png)."),
        ('PROVED AND MEASURED BY THIS SCRIPT ON THE FILES (PNG), NOT ON THE PACK', f"The pieces as they were are read from the commit {sha} (git show); the six groups are the bytes they were (asserted). Each alpha is stretched as the packer does before it is measured and before it is laid. "
         f"Of the {len(rows)} pieces the files of {len(moved)} moved. Cleaned as the packer does, {len(longer_was)} piece ended straighter than its group before ({', '.join(longer_was)}); now none (asserted). "
         f"In {PIECE} the alpha of {s['px_of_the_piece_whose_alpha_moved']} px moved, the most by {s['most_a_px_of_its_alpha_moved_of_255']} of 255. Of the group laid from its seven pieces {s['px_of_the_laid_group_that_differ_was_to_now']} px differ between the two cuts, "
         f"the most by {s['most_such_a_px_differs_of_255']} of 255; the laid group is off the group as painted by at most {s['most_a_px_of_the_laid_group_is_off_the_group_as_painted_of_255']['was']:.0f} of 255 as it was cut and {s['most_a_px_of_the_laid_group_is_off_the_group_as_painted_of_255']['now']:.0f} now. "
         "NOT MEASURED HERE: the pack. The pack of land 1 is cut again by the sheets' builder; until then tests/world/floors/paving-cut-end-pack.test.ts is red on the pack as it lies."),
        ('THE MARGINS', f"A panel at 100 percent is the file's own px: the game draws a piece at that size or smaller. The enlarged panels lay each px {TIMES_PIECE} by {TIMES_PIECE} (the piece) or {TIMES_GROUP} by {TIMES_GROUP} (the group), not smoothed. "
         "The panels are drawn by this script; they are not stills of the running game, and a piece in the game lies over worn earth as well as grass."),
        ('WHAT IS SEEN', seen),
    ]
    under = ("WORKING pictures, not approved: what Brandon has not seen is not approved. The soft cut is a working look under the guard. "
             "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.")
    p35.OUT = os.path.join(HERE, 'proof')
    for old in os.listdir(p35.OUT):
        if MARK in old: os.remove(os.path.join(p35.OUT, old))
    title = f"Dusk Knight - Working - {MARK}, {PIECE} and its group as the pieces were cut and as they are cut now"
    p35.page(title, under, legend, blocks, title, numbers)
    json.dump(numbers, open(os.path.join(p35.OUT, RECORD), 'w'), indent=1)
    print(json.dumps({k: v for k, v in numbers.items() if k != 'rows'}, indent=1))


if __name__ == '__main__':
    main()
