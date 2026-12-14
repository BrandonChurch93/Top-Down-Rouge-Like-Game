#!/usr/bin/env python3
"""assets-src/floor-la1/proof_cut_end.py: A PIECE OF THE PAVING LAID WITHOUT ITS NEIGHBOUR, AS IT WAS CUT AND AS IT IS
CUT NOW (the floors' builder's own row of Dec 10, 2026: on the sheet of the bounded grass, the knight riding sideways,
a slab's dark rim ended in a short upright line; said to the lead in FB32, his yes in fb38 of 4:40 PM MT).

  python3 assets-src/floor-la1/proof_cut_end.py <the commit that holds the pieces as they were, its full sha>

THE CUT is pieces.py's (`cut`; PICK 'fade'): beyond its own px a piece's paint now thins out into the paint of the
neighbours it was cut from, in place of ending where the knife went. This script reads the 35 pieces as the named
commit holds them (git show, no checkout) and as they lie in this folder, MEASURES each by the very measure of
tests/world/floors/paving-cut-end.test.ts (an end: a px laid at half or more whose neighbour on one side is laid at
under a quarter of it; a straight end: such px one after the other in a column or a row), ASSERTS that no piece now
ends straighter than its group as painted and that every piece's own px are the bytes they were, and lays the pieces
that ended longest over the game's own grass at the file's px and five times as large. The panels are drawn by this
script from the part's files: they are NOT stills of the running game. It writes proof/cut-end-sheet.json."""
import io, json, os, subprocess, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'walls-la1'))
sys.path.insert(0, HERE)
import pieces as pc        # noqa: E402
import proof25 as p25      # noqa: E402
import proof35 as p35      # noqa: E402

MARK = 'the paving cut soft'
RECORD = 'cut-end-sheet.json'
TIMES = 5       # the larger panels, each px laid TIMES by TIMES, not smoothed
SHOWN = 4       # the pieces a row shows: those that ended longest
PANEL = (88, 72)  # px of grass a panel holds at the file's px
TRUE_W = 216     # the width of a panel at the file's px (wide enough for its label)
GRASS_AT = (300, 420)  # where in base.png the grass under the panels is taken (any plain place; the same for all)


def was(sha, name):
    env = dict(os.environ, GIT_NO_LAZY_FETCH='1')
    return np.array(Image.open(io.BytesIO(subprocess.check_output(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', 'show', f'{sha}:assets-src/floor-la1/{name}.png'], cwd=ROOT, env=env))).convert('RGBA'))


def now(name):
    return np.array(Image.open(os.path.join(HERE, f'{name}.png')).convert('RGBA'))


def ends(a):
    """The longest straight upright end and the longest straight level end of a picture, in px (the test's measure)."""
    al = a[..., 3].astype(np.float64)
    h, w = al.shape
    p = np.pad(al, 1)
    best = {'upright': 0, 'level': 0}
    for dx, dy in ((-1, 0), (1, 0), (0, -1), (0, 1)):
        end = (al >= 255 / 2) & (p[1 + dy:1 + dy + h, 1 + dx:1 + dx + w] < al / 4)
        lines = end.T if dx else end
        for ln in lines:
            run = 0
            for v in ln:
                run = run + 1 if v else 0
                if run > best['upright' if dx else 'level']: best['upright' if dx else 'level'] = run
    return best


def main():
    sha = sys.argv[1]
    assert len(sha) == 40, 'the full sha of the commit that holds the pieces as they were'
    here = subprocess.check_output(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', 'rev-parse', 'HEAD'], cwd=ROOT, env=dict(os.environ, GIT_NO_LAZY_FETCH='1')).decode().strip()
    tile = np.array(Image.open(os.path.join(HERE, 'base.png')).convert('RGB'))
    grass_of = lambda w: tile[GRASS_AT[1]:GRASS_AT[1] + PANEL[1], GRASS_AT[0] - (w - PANEL[0]) // 2:GRASS_AT[0] - (w - PANEL[0]) // 2 + w]  # noqa: E731
    rows, worst = [], []
    for g, k in pc.PICK['pieces'].items():
        own = ends(now(g))
        assert ends(was(sha, g)) == own and (was(sha, g) == now(g)).all(), ('a group is not the picture it was', g)
        piece, paint, _, _ = pc.part_group(now(g), k)
        for j in range(1, k + 1):
            n = f'{g}_p{j}'
            a, b = was(sha, n), now(n)
            ea, eb = ends(a), ends(b)
            assert eb['upright'] <= own['upright'] and eb['level'] <= own['level'], ('a piece ends straighter than its group', n, eb, own)
            rows.append({'piece': n, 'px_was': [a.shape[1], a.shape[0]], 'px_now': [b.shape[1], b.shape[0]], 'ends_was': ea, 'ends_now': eb, 'the_groups_own': own,
                         'paint_px_was': int((a[..., 3] > pc.CLEAN_LO).sum()), 'paint_px_now': int((b[..., 3] > pc.CLEAN_LO).sum())})
            worst.append((max(ea['upright'] - own['upright'], ea['level'] - own['level']), n))
    longer_was = [r['piece'] for r in rows if r['ends_was']['upright'] > r['the_groups_own']['upright'] or r['ends_was']['level'] > r['the_groups_own']['level']]
    assert longer_was, 'the commit named holds the pieces as they are now: name the one before the cure'
    show = [n for _, n in sorted(worst, key=lambda t: (-t[0], t[1]))[:SHOWN]]

    def panel(a, times):
        wide = PANEL[0] if times > 1 else TRUE_W
        bed = grass_of(wide).astype(np.float64).copy()
        h, w = a.shape[:2]
        assert w <= PANEL[0] and h <= PANEL[1], ('a piece is larger than its panel', a.shape)
        x, y = (wide - w) // 2, (PANEL[1] - h) // 2
        al = a[..., 3:4].astype(np.float64) / 255
        bed[y:y + h, x:x + w] = bed[y:y + h, x:x + w] * (1 - al) + a[..., :3] * al
        im = Image.fromarray(np.rint(bed).astype(np.uint8))
        return im if times == 1 else im.resize((wide * times, PANEL[1] * times), Image.NEAREST)

    by = {r['piece']: r for r in rows}
    said = lambda n, k: f"{n}, {'AS IT WAS CUT' if k == 'was' else 'AS IT IS CUT NOW'}: longest upright end {by[n]['ends_' + k]['upright']} px, level {by[n]['ends_' + k]['level']} px (its group as painted: {by[n]['the_groups_own']['upright']} and {by[n]['the_groups_own']['level']})"  # noqa: E731
    blocks = [
        (f'{TIMES * 100} PERCENT, AS THEY WERE CUT (the commit {sha[:8]})', [[(said(n, 'was'), panel(was(sha, n), TIMES), []) for n in show]]),
        (f'{TIMES * 100} PERCENT, AS THEY ARE CUT NOW', [[(said(n, 'now'), panel(now(n), TIMES), []) for n in show]]),
        ("100 PERCENT (the file's own px): as they were, then as they are now", [[(f"{n}, {'as it was cut' if k == 'was' else 'as it is cut now'}", panel(was(sha, n) if k == 'was' else now(n), 1), []) for n in show] for k in ('was', 'now')]),
    ]
    fault = open(os.path.join(HERE, 'proof', 'cut-end-faults.txt')).read().strip()
    seen = open(os.path.join(HERE, 'proof', 'cut-end-seen.txt')).read().strip()
    most = lambda k, way: max(r['ends_' + k][way] for r in rows)  # noqa: E731
    numbers = {'made_by': 'assets-src/floor-la1/proof_cut_end.py', 'the_pieces_as_they_were': sha, 'this_tree': here, 'pick': {k: pc.PICK[k] for k in ('grow', 'fade')},
               'pieces': len(rows), 'pieces_that_ended_straighter_than_their_group_before': len(longer_was), 'now': 0,
               'longest_upright_end_px': {'was': most('was', 'upright'), 'now': most('now', 'upright')}, 'longest_level_end_px': {'was': most('was', 'level'), 'now': most('now', 'level')},
               'shown': show, 'rows': rows, 'pages': []}
    legend = [
        ('A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
        ('WHAT THIS IS, AND ITS WHOLE QUESTION', "THE PAVING OF LAND 1 lies as lots of its groups' pieces (the lead's ruling of Dec 6, 2026: the pieces in place of the groups). A lot holds some of a group's pieces, so a piece often lies with the neighbour it was cut from left out. "
         "Where the knife parted the dark paint of a joint, the piece ended in a straight line: found on the sheet of the bounded grass with the knight riding sideways, as a slab's dark rim that ended in a short upright line. "
         "THE QUESTION: does a piece laid alone still show where it was cut? The upper row is each piece as it was cut, the lower as it is cut now."),
        ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', "NO TAKE WAS MADE FOR THIS SHEET: takes made 0, kept 0. The six groups of the paving are cut by script from one generated take (assets-src/floor-la1/original/floor_decals_t6.png; none approved); "
         f"the pieces are parted from the groups BY SCRIPT (assets-src/floor-la1/pieces.py). THE CURE IS BY SCRIPT: beyond its own px, grown by {pc.PICK['grow']} px as before, a piece's paint thins out evenly over {pc.PICK['fade']} px (a PICK of mine, no number of the game), "
         "never on a neighbour's pale top; where a joint is thinner than that, the paint that touches the neighbour's top lies at half. No px of a piece's own paint changed (asserted in the cut). The grass under the panels is the game's own tile (base.png), one plain place of it, the same in every panel."),
        ('PROVED AND MEASURED BY THIS SCRIPT ON THE FILES (PNG)', f"The pieces as they were are read from the commit {sha} (git show); the six groups are the bytes they were (asserted). AN END: a px laid at half or more whose neighbour on one side is laid at under a quarter of it; a straight end: such px one after the other "
         f"in one column (upright) or one row (level): the measure of tests/world/floors/paving-cut-end.test.ts, which holds the rule. Of the {len(rows)} pieces {len(longer_was)} ended straighter than their group as painted; now none (asserted). "
         f"The longest upright end of any piece: {most('was', 'upright')} px then, {most('now', 'upright')} now; the longest level end: {most('was', 'level')} then, {most('now', 'level')} now. The four shown are those that ended longest over their group's own."),
        ('THE MARGINS', f"A panel at 100 percent is the file's own px: the game draws a piece at that size or smaller (the windows' px a L are at most the pack's). A panel at {TIMES * 100} percent is each px laid {TIMES} by {TIMES}, not smoothed. "
         "The panels are drawn by this script; they are not stills of the running game, and a piece in the game lies over worn earth as well as grass."),
        ('WHAT IS SEEN', seen),
    ]
    under = ("WORKING pictures, not approved: what Brandon has not seen is not approved. The soft cut is a working look under the guard. "
             "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.")
    p35.OUT = os.path.join(HERE, 'proof')
    for old in os.listdir(p35.OUT):
        if MARK in old: os.remove(os.path.join(p35.OUT, old))
    title = f"Dusk Knight - Working - {MARK}, four pieces laid without their neighbours, as they were cut and as they are cut now"
    p35.page(title, under, legend, blocks, title, numbers)
    json.dump(numbers, open(os.path.join(p35.OUT, RECORD), 'w'), indent=1)
    print(json.dumps({k: v for k, v in numbers.items() if k != 'rows'}, indent=1))


if __name__ == '__main__':
    main()
