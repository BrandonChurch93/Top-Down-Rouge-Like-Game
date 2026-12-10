"""The forty-second sheet: THE FALLING BLOCK'S SHADOW WHERE THE KNIGHT LEAVES THE PLACE AT THE TELL'S FIRST THIRD, AS
THE GAME LAYS IT (the lead's word of Dec 5, 2026, 5:07 PM MT on the fortieth sheet: "a player who rides off the place
will see it grow, and that is the moment to show on the next sheet (one ride where the knight LEAVES the place at the
tells first third, wide and upright phone), so the plans line (ENEMIES-bosses.md l.442, the shadow grows inside the
mark as the fill closes) is seen met or not").

  node tests/world/floors/dev/block-game-still.mjs --windows wide,phoneUpright --ends 2 --tell 3 --fall 1 --after 0,6 --leave --packed --out out/work/floors/leave-now
  node tests/world/floors/dev/block-game-still.mjs --windows wide,phoneUpright --ends 2 --tell 3 --fall 1 --after 0,6 --leave --packed --bare --out out/work/floors/leave-bare
  python3 assets-src/walls-la1/proof42.py "<a fresh eye would fault>" "<what is seen>"

The stills are the GAME'S, as the fortieth sheet's: the build's own scene shown a run of the real rules ridden by the
page's own rider (no committed replay); with `--leave` the rider, from a third of the way through a Block Drop's tell,
rides the knight straight off the mark and holds him off it until after the landing (inputs alone: the rules move
him). The scene lists the items, the game's own painters lay them (src/world/floors/raised.ts); the page lays
nothing, and for the BARE stills alone it switches the painters of a raised solid off. The two rides are one ride.
This script changes no pixel of a still but the 300 percent panels' tripling (nearest pixel) and the JPEG's own loss.

IT PROVES BEFORE IT WRITES, for each window and each of the Block Drops the stills follow from tell to landing:
  - the two rides are one at every still (the rules' fight with the knight's and the boss's place, the Skylord's
    bag, the mark, the view, the shake, the painters' files);
  - THE KNIGHT LEAVES: by the rules' state his way from the mark's middle is at the tell's last still more than the
    mark's own reach (asserted: he is off the mark), and the still from which he is off it is said (STATED: the
    rules' state, not read from the picture);
  - WHAT THE GAME LAID IS READ BACK FROM THE DRAWN PICTURE: the px of a still that differ from the bare still of
    the same tick. THE TELL: at every still the px that differ WITHIN THE LYING BLOCK'S REACH OF THE PLACE are
    counted with their box (an earlier block that lies elsewhere in the window differs too and is no part of
    this drop: its px are counted apart and said); every one of them is DARKER than the bare still (asserted):
    it is the shadow and nothing else. Whether the shadow is SEEN TO GROW is not asserted: it is SAID, still by
    still (the px and the box), and the script says at how many stills more px are seen than at the still before,
    and from which still none is seen;
  - at one still of the tell at least the as-built still differs from the bare one (asserted), and each tripled
    pair of the sheet is not equal px for px (asserted);
  - THE FALL, of the first drop of a window (at the second an earlier block lies in the fall's way on the still):
    the px that differ in the fall's panel at each still are ONE box of the block's own size (asserted, to within
    SAME px), wholly over the place (asserted), and it comes down (asserted): NO px of the shadow is seen on the
    ground through the fall where that holds.
It writes proof/forty-second-sheet.json beside the pages."""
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

p37.SIDES.update({'now': 'out/work/floors/leave-now', 'bare': 'out/work/floors/leave-bare'})
WINDOWS = p37.WINDOWS
MODEL = p37.MODEL
ZOOM = 3
# The script's own, none a number of the game, in L about the mark's middle (left, up, right, down).
TELL = (1.9, 1.6, 1.9, 3.6)      # a panel of the tell: the place and the knight's way off it
PEEK = (0.9, 0.7, 0.9, 0.7)      # a panel of the shadow where it is seen, tripled
FALL = (1.3, 3.9, 1.3, 1.2)      # a panel of the fall
SHOWN = (60, 45, 39, 36, 33, 30, 27, 21, 9, 1)   # the ticks before the strike the tell's row shows
SAME = 4                         # px: the block's box is one size from tick to tick
PAIRS = 6                        # the tripled pairs shown: the stills of the tell with the most px seen
A_ROW = {'wide': (10, 3), 'phoneUpright': (5, 2)}   # panels a row of the tell; pairs a row
MAIN = 'c2535c667522c30a533a7c697ab913909764f26d'
MINE = '8240b1e428137c5a5ae218a9b3d60549a6ba41ce'
SCENE = '0bd4e4fde47457abb4f456a23ecb0f1ab364154b'


def drops_of(now):
    """Every Block Drop of the ride whose tell, whose fall and whose landing the stills hold."""
    marks, out = {}, []
    for f in now.rows.values():
        d = f.get('drop')
        if d and d['mark'] and d['attack'] == 'drop': marks.setdefault(d['mark']['id'], d['mark'])
    for mid, m in sorted(marks.items()):
        tells = sorted(t for t, f in now.rows.items() if any(s.startswith(f'b{mid}-tell-') for s in f['states']))
        falls = sorted(t for t, f in now.rows.items() if any(s.startswith(f'b{mid}-fall+') for s in f['states']))
        lands = [f for f in now.rows.values() if f['fight']['tick'] == m['endAt'] and any(s.endswith('-land+0') for s in f['states'])]
        if tells and len(falls) == m['endAt'] - m['liveAt'] and lands: out.append((m, tells, falls))
    assert out, (now.win, 'no Block Drop was followed from its tell to its landing')
    return out


def main():
    fault, seen = sys.argv[1], sys.argv[2]
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    numbers = {'made': 'python3 assets-src/walls-la1/proof42.py', 'tree': here, 'main': MAIN, 'mine': MINE, 'scene': SCENE, 'windows': {}, 'pages': [], 'fault': fault, 'seen': seen}
    rides, drops = {}, {}
    for win in WINDOWS:
        now, bare = rides[win] = (p37.Ride('now', win), p37.Ride('bare', win))
        assert now.facts['tree'] == bare.facts['tree'] and now.facts['seed'] == bare.facts['seed'] and now.facts['painters'] == bare.facts['painters']
        assert now.facts['bare'] is False and bare.facts['bare'] is True
        k = now.k
        drops[win] = drops_of(now)
        w = numbers['windows'][win] = {'px_per_L': round(k, 3), 'drops': []}
        for m, tells, falls in drops[win]:
            span = m['endAt'] - m['liveAt']
            ticks = tells + falls + [m['endAt']]
            for t in ticks:
                fa, fb = now.rows[t], bare.rows[t]
                for q in ('fight', 'sky', 'drop', 'view', 'states', 'leave'): assert fa[q] == fb[q], (win, t, q, 'the two rides are not one')
                assert fa['counts']['shake'] == fb['counts']['shake'], (win, t, 'the shake')
                assert fa['painterOwn'] is True and fb['painterOwn'] is False
            way = lambda t, who: round(float(np.hypot(now.rows[t]['fight'][who]['x'] - m['x'], now.rows[t]['fight'][who]['y'] - m['y'])), 2)
            leave = next((now.rows[t]['leave'] for t in ticks if now.rows[t]['leave'] and now.rows[t]['leave']['mark'] == m['id']), None)
            assert leave is not None, (win, m['id'], 'the rider did not leave this mark')
            assert way(tells[-1], 'rider') > m['r'], (win, m['id'], 'the knight is on the mark at the tell\'s last still')
            off_from = next(m['liveAt'] - t for t in tells if all(way(u, 'rider') > m['r'] for u in tells if u >= t))
            d = {'level': now.rows[falls[0]]['level'], 'stills': len(ticks), 'the_mark_as_the_rules_hold_it': m, 'the_fall_ticks': span, 'the_tell_ticks_seen': leave['liveAt'] - leave['tellSeenFrom'],
                 'the_rider_left_at_ticks_before_the_strike': leave['liveAt'] - leave['leftAt'], 'the_knight_off_the_mark_from_tell_minus': off_from, 'the_tell': {}, 'the_fall': {}}
            w['drops'].append(d)
            grew, last, any_seen = 0, None, False
            for t in tells:
                i = m['liveAt'] - t
                whole = p37.laid(now, bare, t)
                cx, cy = now.px(t, m['x'], m['y'])
                yy, xx = np.ogrid[:whole.shape[0], :whole.shape[1]]
                diff = whole & (np.hypot(xx - cx, yy - cy) <= p37.REACH[0] * k)
                row = d['the_tell'][f'-{i}'] = {'tick': t, 'px_that_differ_from_the_bare_still': int(diff.sum()), 'px_that_differ_elsewhere_in_the_window': int(whole.sum() - diff.sum()), 'parts_more_than_the_bare_picture': now.rows[t]['counts']['parts'] - bare.rows[t]['counts']['parts'],
                                                 'the_knight_from_the_place_L_by_the_rules': way(t, 'rider'), 'the_boss_from_the_place_L_by_the_rules': way(t, 'lord')}
                if diff.any():
                    any_seen = True
                    darker = (now.pic(t).sum(axis=2) < bare.pic(t).sum(axis=2)) & diff
                    assert int(darker.sum()) == int(diff.sum()), (win, t, 'a px that differs is not darker than the bare still')
                    ys, xs = np.nonzero(diff)
                    far = float(np.hypot(xs - cx, ys - cy).max()) / k
                    row.update({'all_darker': True, 'their_box_px': [int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1)], 'the_farthest_from_the_place_L': round(far, 2),
                                'the_darkest_px_under_the_bare_still_of_255': int((bare.pic(t) - now.pic(t)).max(axis=2)[diff].max())})
                if last is not None and row['px_that_differ_from_the_bare_still'] > last: grew += 1
                last = row['px_that_differ_from_the_bare_still']
            assert any_seen, (win, m['id'], 'no still of the tell differs from the bare one')
            seen_at = [i for i, r in d['the_tell'].items() if r['px_that_differ_from_the_bare_still']]
            d['stills_of_the_tell_with_px_seen'] = len(seen_at)
            d['stills_with_more_px_than_the_still_before'] = grew
            d['the_most_px_seen_at'] = max(seen_at, key=lambda i: d['the_tell'][i]['px_that_differ_from_the_bare_still'])
            d['no_px_seen_from'] = next((i for n, i in enumerate(d['the_tell']) if not any(d['the_tell'][j]['px_that_differ_from_the_bare_still'] for j in list(d['the_tell'])[n:])), None)
            if len(w['drops']) > 1: continue
            size, low = None, None
            for t in falls:
                i = t - m['liveAt']
                a0, b0, a1, b1 = now.box(t, m['x'], m['y'], FALL)
                diff = np.zeros_like(p37.laid(now, bare, t))
                diff[b0:b1, a0:a1] = p37.laid(now, bare, t)[b0:b1, a0:a1]
                row = d['the_fall'][f'+{i}'] = {'tick': t, 'px_that_differ_from_the_bare_still': int(diff.sum()), 'the_knight_from_the_place_L_by_the_rules': way(t, 'rider'), 'the_boss_from_the_place_L_by_the_rules': way(t, 'lord')}
                if not diff.any():
                    assert i == span - 1, (win, i, 'a still of the fall equals the bare one')
                    continue
                ys, xs = np.nonzero(diff)
                cx, cy = now.px(t, m['x'], m['y'])
                box = (int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1))
                if size is None: size = box
                assert abs(box[0] - size[0]) <= SAME and abs(box[1] - size[1]) <= SAME, (win, i, 'the px that differ are not the one block', box, size)
                assert ys.max() < cy, (win, i, 'a px that differs lies at or under the place')
                gap = float(cy - ys.max())
                if low is not None: assert gap < low, (win, i, 'the block does not come down')
                low = gap
                row.update({'the_box_of_the_px_that_differ': list(box), 'its_lower_edge_over_the_place_L': round(gap / k, 2)})
            d['the_blocks_box_px'] = list(size)
    os.makedirs('/tmp/g/p42', exist_ok=True)
    json.dump(numbers, open('/tmp/g/p42/numbers.json', 'w'), indent=1)

    def said(win):
        w = numbers['windows'][win]
        out = [f"{WINDOWS[win]} ({w['px_per_L']} px a L), {len(w['drops'])} Block Drops followed:"]
        for n, d in enumerate(w['drops']):
            m = d['the_mark_as_the_rules_hold_it']
            tell, fall = d['the_tell'], d['the_fall']
            out.append(f"DROP {n + 1} ({d['level']}, the mark {m['id']}, live from tick {m['liveAt']}, its reach {m['r']} L; the tell seen {d['the_tell_ticks_seen']} ticks, the rider turned away {d['the_rider_left_at_ticks_before_the_strike']} ticks before the strike; the two rides one at all {d['stills']} stills): "
                       f"by the rules (STATED) the knight is off the mark from tell-{d['the_knight_off_the_mark_from_tell_minus']}. THE PX THAT DIFFER FROM THE BARE STILL within the lying block's reach of the place, every one darker (the knight's and the boss's way from the place's middle by the rules, STATED): "
                       + '; '.join(f"{i}: {r['px_that_differ_from_the_bare_still']} px, box {r['their_box_px'][0]} by {r['their_box_px'][1]} (knight {r['the_knight_from_the_place_L_by_the_rules']}, boss {r['the_boss_from_the_place_L_by_the_rules']} L)" for i, r in tell.items() if r['px_that_differ_from_the_bare_still'])
                       + f" (every still's figures: proof/forty-second-sheet.json). Px are seen at {d['stills_of_the_tell_with_px_seen']} of the {len(tell)} stills of the tell, the most at tell{d['the_most_px_seen_at']}; more px than at the still before at {d['stills_with_more_px_than_the_still_before']} stills; "
                       + (f"FROM tell{d['no_px_seen_from']} ON NO PX DIFFERS, to the tell's last still (there the knight {tell[d['no_px_seen_from']]['the_knight_from_the_place_L_by_the_rules']} L and the boss {tell[d['no_px_seen_from']]['the_boss_from_the_place_L_by_the_rules']} L from the place; at the last still {list(tell.values())[-1]['the_knight_from_the_place_L_by_the_rules']} and {list(tell.values())[-1]['the_boss_from_the_place_L_by_the_rules']} L). " if d['no_px_seen_from'] else "px differ to the tell's last still. ")
                       + (("THE FALL: at each still but the last (the whole tick) the px that differ in the fall's panel are ONE box of the block's size (" + f"{d['the_blocks_box_px'][0]} by {d['the_blocks_box_px'][1]} px), wholly over the place, coming down (its lower edge over the place, L: "
                           + ', '.join(f"{r['its_lower_edge_over_the_place_L']}" for r in fall.values() if 'the_box_of_the_px_that_differ' in r) + "): NO PX OF THE SHADOW IS SEEN ON THE GROUND THROUGH THE FALL (the boss " + f"{max(r['the_boss_from_the_place_L_by_the_rules'] for r in fall.values())} L from the place's middle at most, STATED).") if fall else "The fall of this drop is not read (an earlier block lies in its way on the still)."))
        return ' '.join(out)

    fw = rides['wide'][0].facts
    legend = [
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
        ('WHAT THIS IS', "THE BATTLEMENT GARGOYLE'S BLOCK DROP AT LA1.4 WITH THE KNIGHT RIDDEN OFF THE PLACE AT THE TELL'S FIRST THIRD (the lead's word of Dec 5, 2026, 5:07 PM MT on the fortieth sheet), so that the plan's line is seen met or not "
         "(game-plan/ENEMIES-bosses.md l.442: \"the block's shadow grows inside it as the fill closes\"). The painter is the fortieth sheet's, no line of it moved: the shadow is the foot's, on the ground under every body, grown from the look's first share (look.ts, FALLEN_BLOCK.fall.shadowFrom) to the lying block's whole shadow at the landing. No take was made."),
        ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"THE BLOCK'S PICTURE IS CUT BY SCRIPT (assets-src/walls-la1/block.py through make.py) FROM A TAKE, generated, model {MODEL}: take 11 (original/fallen_chunk_t1.png); the take's bytes are untouched; of the walls' takes 12 made, 12 kept as working pictures, 0 approved. "
         "BY CODE: the shadow (src/world/floors/raised.ts, paintRaisedFoot) and the fall (paintRaisedFalling). The mark's red fill, the landing ring, the floor, the knight and the pickups are the game's; THE GARGOYLE IS A STAND-IN (the dark round with the spiked rim and the white wedge: he has no picture yet; the bodies' builder's row)."),
        ('THE TREE AND THE RIDE', f"THE STILLS WERE MADE ON THE TREE {fw['tree']}: a merge on my machine, pushed nowhere, of agent/world-floors {MINE} with the scene's branch agent/scene-t50 {SCENE} (not yet a hand-in); both hold main {MAIN}, which is later than the 9:28 PM main of Dec 4. "
         f"This script ran on the tree {here}. Each ride's FACTS holds the sha256 of the painters' files it served: the two rides served the same. THE BLOCK AND ITS SHADOW ARE LAID BY THE GAME; the page lays nothing (in the BARE ride alone it switches the painters of a raised solid off). "
         f"THE STILLS RIDE NO COMMITTED REPLAY: the page's own ride of the real rules by inputs alone, seed {fw['seed']}, the cap row `computer`, the knight kept alive by the rules' own test switch; from a third of the way through the tell the rider steers him straight off the mark and holds him off it past the landing. "
         f"Each still is drawn at the whole tick by the page's own scene (alpha 1, not window.game.draw()). {fw['browser']}, {fw['drawing']}."),
        ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG)', "What the game laid is read back from the DRAWN picture: the px of a still that differ from the bare still of the same tick. " + ' '.join(said(w) for w in WINDOWS)),
        ('THE MARGINS', "No tick is drawn in a margin. Every panel is cut about the middle of the Block Drop's mark as the rules hold it (the place the block will lie), the same cut along a row, and is the still itself at 100 percent, not scaled, but the tripled rows (nearest px). "
         "`tell-N`: N ticks before the mark is live; `fall+N`: N ticks after."),
        ('WHAT IS SEEN', seen),
    ]
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved."
    short = lambda what: [('THIS PAGE', what + f" The faults, the legend and the proof stand on page 1. The block's picture is cut by script from a take (model {MODEL}; of the walls' takes 12 made, 12 kept working, 0 approved); the Gargoyle is a stand-in. "
                           f"The stills' tree {fw['tree']} (a merge on my machine of agent/world-floors {MINE[:8]} with the scene's agent/scene-t50 {SCENE[:8]}; both hold main {MAIN[:8]}). The block and its shadow are laid by the game. Every panel is the still at 100 percent but the tripled rows.")]

    def blocks(win):
        now, bare = rides[win]
        w = numbers['windows'][win]
        a_row, pairs_a_row = A_ROW[win]
        out = []
        for n, ((m, tells, falls), d) in enumerate(zip(drops[win], w['drops'])):
            name = f"{WINDOWS[win]}, DROP {n + 1}"
            pairs = []
            most = sorted(sorted((t for t in tells if d['the_tell'][f"-{m['liveAt'] - t}"]['px_that_differ_from_the_bare_still']), key=lambda t: -d['the_tell'][f"-{m['liveAt'] - t}"]['px_that_differ_from_the_bare_still'])[:PAIRS])
            for t in most:
                r = d['the_tell'][f"-{m['liveAt'] - t}"]
                pair = [(f"tell-{m['liveAt'] - t}, AS BUILT, 300 percent: {r['px_that_differ_from_the_bare_still']} px differ", now.cut(t, m['x'], m['y'], PEEK, ZOOM), []), (f"tell-{m['liveAt'] - t}, BARE, 300 percent", bare.cut(t, m['x'], m['y'], PEEK, ZOOM), [])]
                assert not np.array_equal(np.asarray(pair[0][1]), np.asarray(pair[1][1])), (win, t, 'the two panels are equal')
                pairs.append(pair)
            rows2 = [sum(pairs[i:i + pairs_a_row], []) for i in range(0, len(pairs), pairs_a_row)]
            if n == 0:
                row1 = []
                for t in tells:
                    i = m['liveAt'] - t
                    if i not in SHOWN: continue
                    r = d['the_tell'][f'-{i}']
                    row1.append((f"tell-{i}: {r['px_that_differ_from_the_bare_still']} px of the shadow seen; the knight {r['the_knight_from_the_place_L_by_the_rules']} L, the boss {r['the_boss_from_the_place_L_by_the_rules']} L from the place", now.cut(t, m['x'], m['y'], TELL), []))
                out.append((f"{name}: THE TELL, the knight rides off the place, 100 percent", [row1[i:i + a_row] for i in range(0, len(row1), a_row)]))
            out.append((f"{name}: THE SHADOW WHERE MOST IS SEEN, beside the bare still, 300 percent", rows2))
            if n == 0:
                row3 = []
                for t in falls:
                    r = d['the_fall'][f"+{t - m['liveAt']}"]
                    row3.append((f"fall+{t - m['liveAt']}: " + (f"the block's lower edge {r['its_lower_edge_over_the_place_L']} L over the place" if 'the_box_of_the_px_that_differ' in r else "no block (the whole tick)"), now.cut(t, m['x'], m['y'], FALL), []))
                out.append((f"{name}: THE FALL, 100 percent", [row3]))
        wide = max(sum(pic.width for _, pic, _ in row) + 14 * (len(row) - 1) for _, rows in out for row in rows)
        probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
        for heading, _ in out: assert probe.textlength(heading, font=p25.font(23, True)) <= wide, (win, 'a heading is cut', heading)
        return out

    for old in os.listdir(p35.OUT):
        if 'forty-second sheet' in old: os.remove(os.path.join(p35.OUT, old))
    pages = [('wide', blocks('wide')), ('phoneUpright', blocks('phoneUpright'))]
    for i, (win, blks) in enumerate(pages):
        title = f"Dusk Knight - Working - The falling block's shadow where the knight rides off the place, laid by the game, main c2535c66 with the scene's T50 branch - forty-second sheet, page {i + 1} of {len(pages)}"
        p35.page(title, under, legend if i == 0 else short(f"{WINDOWS[win]}."), blks, title, numbers)
    json.dump(numbers, open(os.path.join(p35.OUT, 'forty-second-sheet.json'), 'w'), indent=1)
    for w in WINDOWS: print(said(w))


if __name__ == '__main__':
    main()
