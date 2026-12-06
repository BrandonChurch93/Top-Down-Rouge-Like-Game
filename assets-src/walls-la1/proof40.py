"""The fortieth sheet: THE FALLING BLOCK'S SHADOW ON THE GROUND UNDER EVERY BODY, FROM THE TELL, AND THE BLOCK WHOLE FROM
THE FALL'S FIRST TICK, AS THE GAME LAYS THEM (the lead's ruling of Dec 5, 2026, 4:11 PM MT on the thirty-seventh sheet:
Q2 "the shadow leaves the falling item and lies on the ground under every body; the scene lists one item more (look
barrier, form foot, state falling)"; Q3 "the foot item is listed from the tells first tick with the tick the tell
began, your painter grows the shadow through the tell (the plans l.442), and the faint first ticks go: the block is
whole from the falls first tick. Build the painters side now").

  node tests/world/floors/dev/block-game-still.mjs --windows wide,phoneUpright --ends 2 --tell 6 --fall 1 --after 0,6 --packed --out out/work/floors/tell-now
  node tests/world/floors/dev/block-game-still.mjs --windows wide,phoneUpright --ends 2 --tell 6 --fall 1 --after 0,6 --packed --bare --out out/work/floors/tell-bare
  python3 assets-src/walls-la1/proof40.py "<a fresh eye would fault>" "<what is seen>"

The stills are the GAME'S, as the thirty-seventh sheet's: the build's own scene shown a run of the real rules ridden by
the page's own rider (no committed replay); the scene lists the items, the game's own painters lay them
(src/world/floors/raised.ts); the page lays nothing, and for the BARE stills alone it switches the painters of a raised
solid off. The two rides are one ride. This script changes no pixel of a still but the 300 percent panels' tripling
(nearest pixel) and the JPEG's own loss (quality 92).

IT PROVES BEFORE IT WRITES, for each window:
  - the two rides are one (as proof37.py: the rules' fight, the Skylord's bag, the mark, the view, the shake, the
    painters' files);
  - WHAT THE GAME LAID IS READ BACK FROM THE DRAWN PICTURE: the px of a still that differ from the bare still of the
    same tick;
  - THE SHADOW THROUGH THE TELL: at every still of the tell the scene's picture holds ONE part more than the bare one
    (the scene's own count, STATED); the px that differ are counted, every one of them is DARKER than the bare still
    (asserted) and lies within the lying block's reach of the place (asserted); the sheet says the shadow GROWS:
    asserted on the stills where some of it is seen (more px at each than at the one before); and where the boss
    stands on the place by the rules NO px differs (asserted): the shadow lies under the body, not on it;
  - THE FALL: at each still but the last (the whole tick, as the thirty-seventh sheet says) the px that differ are
    ONE box of the block's own size, the same size at every tick (asserted, to within SAME px), wholly over the place:
    the fall lays no shadow on a body any more; the box comes DOWN (asserted); and THE BLOCK IS WHOLE FROM THE FIRST
    TICK: how far its px stand from the bare still (the mean of the px' greatest difference of 255) at the first tick
    beside the other ticks (asserted: not under WHOLE of their median).
It writes proof/fortieth-sheet.json beside the pages."""
import json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import proof25 as p25  # noqa: E402
import proof35 as p35  # noqa: E402
import proof37 as p37  # noqa: E402

p37.SIDES.update({'now': 'out/work/floors/tell-now', 'bare': 'out/work/floors/tell-bare'})
WINDOWS = p37.WINDOWS
MODEL = p37.MODEL
ZOOM = 3
# The script's own, none a number of the game, in L about the mark's middle (left, up, right, down).
TELL = (1.9, 2.3, 1.9, 1.9)      # a panel of the tell
PEEK = (0.6, 0.6, 0.6, 0.6)      # a panel of the shadow where it is seen, tripled
FALL = (1.3, 3.9, 1.3, 1.2)      # a panel of the fall
SHOWN = (60, 48, 42, 30, 1)      # the ticks before the strike the tell's row shows
SAME, WHOLE = 4, 0.7             # px: the block's box is one size from tick to tick; the first tick's block against the others' median
MAIN = 'c2535c667522c30a533a7c697ab913909764f26d'
MINE = 'eb299c5dd4c1764ffd4c824951e537d0a58b7a02'
SCENE = 'cc6008d9fded3eb8de436ac3a671bff4f3c0aeaf'


def main():
    fault, seen = sys.argv[1], sys.argv[2]
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    numbers = {'made': 'python3 assets-src/walls-la1/proof40.py', 'tree': here, 'main': MAIN, 'mine': MINE, 'scene': SCENE, 'windows': {}, 'pages': [], 'fault': fault, 'seen': seen}
    rides, drops = {}, {}
    for win in WINDOWS:
        now, bare = rides[win] = (p37.Ride('now', win), p37.Ride('bare', win))
        assert now.facts['tree'] == bare.facts['tree'] and now.facts['seed'] == bare.facts['seed'] and now.facts['painters'] == bare.facts['painters']
        assert now.facts['bare'] is False and bare.facts['bare'] is True
        m, n, tells, falls = drops[win] = p37.drop_of(now)
        k = now.k
        span = m['endAt'] - m['liveAt']
        ticks = tells + falls + [m['endAt']]
        for t in ticks:
            fa, fb = now.rows[t], bare.rows[t]
            for q in ('fight', 'sky', 'drop', 'view', 'states'): assert fa[q] == fb[q], (win, t, q, 'the two rides are not one')
            assert fa['counts']['shake'] == fb['counts']['shake'], (win, t, 'the shake')
            assert fa['painterOwn'] is True and fb['painterOwn'] is False
        w = numbers['windows'][win] = {'level': now.rows[falls[0]]['level'], 'px_per_L': round(k, 3), 'stills': len(ticks), 'the_mark_as_the_rules_hold_it': m, 'the_block': n, 'the_fall_ticks': span, 'the_tell': {}, 'the_fall': {}}
        off = lambda t: round(float(np.hypot(now.rows[t]['fight']['lord']['x'] - m['x'], now.rows[t]['fight']['lord']['y'] - m['y'])), 2)
        # THE SHADOW THROUGH THE TELL.
        before = None
        for t in tells:
            d = p37.laid(now, bare, t)
            more = now.rows[t]['counts']['parts'] - bare.rows[t]['counts']['parts']
            assert more == 1, (win, t, 'the scene does not hold one part more at the tell', more)
            row = w['the_tell'][f'-{m["liveAt"] - t}'] = {'tick': t, 'parts_more_than_the_bare_picture': more, 'px_that_differ_from_the_bare_still': int(d.sum()), 'the_boss_from_the_place_L_by_the_rules': off(t)}
            if not d.any():
                continue
            assert off(t) > 0, (win, t, 'the shadow is seen though the boss stands on the place')
            darker = (now.pic(t).sum(axis=2) < bare.pic(t).sum(axis=2)) & d
            assert int(darker.sum()) == int(d.sum()), (win, t, 'a px of the shadow is not darker than the bare still')
            ys, xs = np.nonzero(d)
            cx, cy = now.px(t, m['x'], m['y'])
            far = float(np.hypot(xs - cx, ys - cy).max()) / k
            assert far <= p37.REACH[0], (win, t, 'a px that differs lies off the place', far)
            row['all_darker'] = True
            row['their_box_px'] = [int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1)]
            row['the_farthest_from_the_place_L'] = round(far, 2)
            if before is not None: assert row['px_that_differ_from_the_bare_still'] > before, (win, t, 'the shadow seen does not grow')
            before = row['px_that_differ_from_the_bare_still']
        seen_at = [i for i, r in w['the_tell'].items() if r['px_that_differ_from_the_bare_still']]
        on_place = [i for i, r in w['the_tell'].items() if r['the_boss_from_the_place_L_by_the_rules'] == 0]
        assert len(seen_at) >= 2 and on_place and not any(w['the_tell'][i]['px_that_differ_from_the_bare_still'] for i in on_place), (win, seen_at, on_place)
        order = list(w['the_tell'])
        w['unseen_from'] = order[len(seen_at)]
        assert order[:len(seen_at)] == seen_at, (win, 'the shadow is seen again after it was covered', seen_at)
        # THE FALL.
        size, low, far_from = None, None, []
        for t in falls:
            i = t - m['liveAt']
            d = p37.laid(now, bare, t)
            more = now.rows[t]['counts']['parts'] - bare.rows[t]['counts']['parts']
            row = w['the_fall'][f'+{i}'] = {'tick': t, 'the_share_drawn': f'{i + 1} of {span}', 'parts_more_than_the_bare_picture': more, 'px_that_differ_from_the_bare_still': int(d.sum()), 'the_boss_from_the_place_L_by_the_rules': off(t)}
            if not d.any():
                assert i == span - 1, (win, i, 'a still of the fall equals the bare one')
                continue
            assert more == 2, (win, t, 'the scene does not hold the block and its shadow', more)
            ys, xs = np.nonzero(d)
            cx, cy = now.px(t, m['x'], m['y'])
            box = (int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1))
            if size is None: size = box
            assert abs(box[0] - size[0]) <= SAME and abs(box[1] - size[1]) <= SAME, (win, i, 'the px that differ are not the one block', box, size)
            assert ys.max() < cy, (win, i, 'a px that differs lies at or under the place')
            under = float(cy - ys.max())
            if low is not None: assert under < low, (win, i, 'the block does not come down')
            low = under
            mean = float(np.abs(now.pic(t) - bare.pic(t)).max(axis=2)[d].mean())
            far_from.append(mean)
            row.update({'the_box_of_the_px_that_differ': list(box), 'its_lower_edge_over_the_place_L': round(under / k, 2), 'the_mean_of_the_px_greatest_difference_of_255': round(mean, 1)})
        first, rest = far_from[0], float(np.median(far_from[1:]))
        assert first >= WHOLE * rest, (win, 'the block is faint at the first tick', first, rest)
        w['the_block_whole_from_the_first_tick'] = {'the_first_tick': round(first, 1), 'the_median_of_the_other_ticks': round(rest, 1), 'the_box_px': list(size), 'in_L': [round(size[0] / k, 2), round(size[1] / k, 2)]}
    os.makedirs('/tmp/g/p40', exist_ok=True)
    json.dump(numbers, open('/tmp/g/p40/numbers.json', 'w'), indent=1)

    def said(win):
        w = numbers['windows'][win]
        m = w['the_mark_as_the_rules_hold_it']
        b = w['the_block_whole_from_the_first_tick']
        tell, fall = w['the_tell'], w['the_fall']
        return (f"{WINDOWS[win]} ({w['level']}, {w['px_per_L']} px a L; the Block Drop's mark {m['id']}: live from tick {m['liveAt']}, ends at {m['endAt']}, the fall {w['the_fall_ticks']} ticks): the two rides are one at all {w['stills']} stills. "
                f"THE TELL, {len(tell)} stills: at every one the scene's picture holds one part more than the bare one (the scene's count, STATED). The px that differ from the bare still, with the boss's way from the place by the rules (STATED): "
                + '; '.join(f"{i}: {r['px_that_differ_from_the_bare_still']} px" + (f" in a box of {r['their_box_px'][0]} by {r['their_box_px'][1]} px, every one darker" if r['px_that_differ_from_the_bare_still'] else '') + f" (the boss {r['the_boss_from_the_place_L_by_the_rules']} L off)" for i, r in tell.items())
                + f". THE SHADOW GROWS where it is seen (each still more px than the one before); from tell{w['unseen_from']} on, the boss {tell[w['unseen_from']]['the_boss_from_the_place_L_by_the_rules']} L from the place and nearer, NO px differs: it lies under his body, and before that most of it under the knight's. "
                "THE FALL, the px that differ from the bare still: " + '; '.join(
                    f"{i} one box of {r['the_box_of_the_px_that_differ'][0]} by {r['the_box_of_the_px_that_differ'][1]} px, its lower edge {r['its_lower_edge_over_the_place_L']} L over the place, {r['the_mean_of_the_px_greatest_difference_of_255']} of 255 from the bare still"
                    if 'the_box_of_the_px_that_differ' in r else f"{i} equal to the bare still px for px (the whole tick: the thirty-seventh sheet says why)" for i, r in fall.items())
                + f". ONE BOX OF THE BLOCK'S SIZE AT EVERY TICK ({b['in_L'][0]} by {b['in_L'][1]} L), wholly over the place: no shadow on a body. THE BLOCK IS WHOLE FROM THE FIRST TICK: {b['the_first_tick']} of 255 from the bare still at the first tick, {b['the_median_of_the_other_ticks']} the median of the others.")

    fw = rides['wide'][0].facts
    legend = [
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
        ('WHAT THIS IS', "THE BATTLEMENT GARGOYLE'S BLOCK DROP AT LA1.4 AS THE GAME LAYS IT WITH THE THIRTY-SEVENTH SHEET'S Q2 AND Q3 BUILT (the lead's ruling of Dec 5, 2026, 4:11 PM MT): the shadow has left the falling block and is the foot's, on the ground under every body, "
         "listed by the scene from the tell (its item of 4:24 PM MT: form `foot`, state `falling`, `t` the share from the tell's first tick to the landing) and grown by my painter from a small share to the lying block's whole shadow "
         "(the plan's card S2, game-plan/ENEMIES-bosses.md l.442: \"the block's shadow grows inside it as the fill closes\"); the block is whole from the fall's first tick (the faint first ticks are gone). Nothing else moved: the nine ticks, the height it falls from and the Gargoyle on the ground are as the thirty-seventh sheet's. No take was made."),
        ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"THE BLOCK'S PICTURE IS CUT BY SCRIPT (assets-src/walls-la1/block.py through make.py) FROM A TAKE, generated, model {MODEL}: take 11 (original/fallen_chunk_t1.png); the take's bytes are untouched; of the walls' takes 12 made, 12 kept as working pictures, 0 approved. "
         "BY CODE: the shadow (src/world/floors/raised.ts, paintRaisedFoot; look.ts, FALLEN_BLOCK.fall.shadowFrom, a PICK) and the fall (paintRaisedFalling). The landing ring, the floor, the knight and the pickups are the game's; THE GARGOYLE IS A STAND-IN (the dark round with the spiked rim and the white wedge: he has no picture yet; the bodies' builder's row)."),
        ('THE TREE AND THE RIDE', f"THE STILLS WERE MADE ON THE TREE {fw['tree']}: a merge on my machine, pushed nowhere, of agent/world-floors {MINE} with the scene's branch agent/scene-t50 {SCENE} (its mail of 4:24 PM MT: not yet a hand-in); both hold main {MAIN}, which is later than the 9:28 PM main of Dec 4. "
         f"This script ran on the tree {here}. Each ride's FACTS holds the sha256 of the painters' files it served: the two rides served the same. THE BLOCK AND ITS SHADOW ARE LAID BY THE GAME: the rules begin the drop, the scene lists the items, the game's own painters lay them; the page lays nothing "
         f"(in the BARE ride alone it switches the painters of a raised solid off). THE STILLS RIDE NO COMMITTED REPLAY: the page's own ride of the real rules by inputs alone, seed {fw['seed']}, the cap row `computer`, the knight kept alive by the rules' own test switch. "
         f"Each still is drawn at the whole tick by the page's own scene (alpha 1, not window.game.draw()). {fw['browser']}, {fw['drawing']}. The shadow's width and darkness by the share are held by tests (tests/world/floors/raised.test.ts); on the stills they are read only where a body leaves the shadow to be seen."),
        ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG)', "What the game laid is read back from the DRAWN picture: the px of a still that differ from the bare still of the same tick. " + ' '.join(said(w) for w in WINDOWS)),
        ('THE MARGINS', "No tick is drawn in a margin. Every panel is cut about the middle of the Block Drop's mark as the rules hold it (the place the block will lie), the same cut along a row, and is the still itself at 100 percent, not scaled, but the row of the shadow, tripled, nearest px. "
         "`tell-N`: N ticks before the mark is live; `fall+N`: N ticks after."),
        ('WHAT IS SEEN', seen),
    ]
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved."
    short = lambda what: [('THIS PAGE', what + f" The faults, the legend and the proof stand on page 1. The block's picture is cut by script from a take (model {MODEL}; of the walls' takes 12 made, 12 kept working, 0 approved); the Gargoyle is a stand-in. "
                           f"The stills' tree {fw['tree']} (a merge on my machine of agent/world-floors {MINE[:8]} with the scene's agent/scene-t50 {SCENE[:8]}; both hold main {MAIN[:8]}). The block and its shadow are laid by the game. Every panel is the still at 100 percent but the shadow's row, tripled.")]

    def blocks(win):
        now, bare = rides[win]
        m, n, tells, falls = drops[win]
        w = numbers['windows'][win]
        row1 = []
        for t in tells:
            i = m['liveAt'] - t
            if i not in SHOWN: continue
            r = w['the_tell'][f'-{i}']
            row1.append((f"tell-{i}: {r['px_that_differ_from_the_bare_still']} px of the shadow seen; the boss {r['the_boss_from_the_place_L_by_the_rules']} L from the place", now.cut(t, m['x'], m['y'], TELL), []))
        row2 = []
        for t in tells:
            r = w['the_tell'][f"-{m['liveAt'] - t}"]
            if not r['px_that_differ_from_the_bare_still']: continue
            for side, word in ((now, 'AS BUILT'), (bare, 'BARE')):
                row2.append((f"tell-{m['liveAt'] - t}, {word}, 300 percent", side.cut(t, m['x'], m['y'], PEEK, ZOOM), []))
            assert not np.array_equal(np.asarray(row2[-2][1]), np.asarray(row2[-1][1])), (win, t, 'the two panels are equal')
        row3 = []
        for t in falls:
            r = w['the_fall'][f"+{t - m['liveAt']}"]
            row3.append((f"fall+{t - m['liveAt']}: " + (f"{r['the_mean_of_the_px_greatest_difference_of_255']} of 255 from the bare still" if 'the_box_of_the_px_that_differ' in r else "no block (the whole tick)"), now.cut(t, m['x'], m['y'], FALL), []))
        out = [(f"{WINDOWS[win]}: Q3, THE TELL: the shadow lies under every body, 100 percent", [row1]),
               (f"{WINDOWS[win]}: Q3, THE SHADOW WHERE SEEN: as built beside the bare still, 300 percent", [row2]),
               (f"{WINDOWS[win]}: Q2 AND Q3, THE FALL: the block whole from the first tick, 100 percent", [row3])]
        # A heading is laid on one line: it fits the page (the page is as wide as its widest row).
        wide = max(sum(pic.width for _, pic, _ in row) + 14 * (len(row) - 1) for _, rows in out for row in rows)
        probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
        for heading, _ in out: assert probe.textlength(heading, font=p25.font(23, True)) <= wide, (win, 'a heading is cut', heading)
        return out

    for old in os.listdir(p35.OUT):
        if 'fortieth sheet' in old: os.remove(os.path.join(p35.OUT, old))
    pages = [('wide', blocks('wide')), ('phoneUpright', blocks('phoneUpright'))]
    for i, (win, blks) in enumerate(pages):
        title = f"Dusk Knight - Working - The falling block's shadow under every body from the tell, the block whole from the fall's first tick, laid by the game, main c2535c66 with the scene's T50 branch - fortieth sheet, page {i + 1} of {len(pages)}"
        p35.page(title, under, legend if i == 0 else short(f"{WINDOWS[win]}."), blks, title, numbers)
    json.dump(numbers, open(os.path.join(p35.OUT, 'fortieth-sheet.json'), 'w'), indent=1)
    for w in WINDOWS: print(said(w))


if __name__ == '__main__':
    main()
