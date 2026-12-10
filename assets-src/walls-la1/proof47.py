"""The forty-seventh sheet: THE FIVE LEVELS OF LAND 1 THAT RAISE A BARRIER, EACH AT THE TICK OF THE RAISE, AS THE GAME LAYS
IT (work/OWED.md, O1671; the lead's mail of Dec 5, 2026, 2:53 PM MT: "one still of the game of each of the five levels of
land 1 that raise a barrier, at the tick of the raise, wide and upright phone: the fallen block at LA1.4, LA1.5, LA1.7,
LA1.9 and Vanes pike row at LA1.10").

  for n in 4 5 7 9: node tests/world/floors/dev/block-game-still.mjs --level n --raise --after 0,18,36 --windows wide,phoneUpright --out out/work/floors/o1671/la1-n
  node tests/world/floors/dev/raised-still.mjs --packed --windows wide,phoneUpright --out out/work/floors/o1671/la1-10
  python3 assets-src/walls-la1/proof47.py "<the main, in words>" "<a fresh eye would fault>" "<what is seen>"

The stills are the build's own scene on the dev page block.ts, shown a run of the REAL RULES ridden by the page's own
rider, by inputs alone (no committed replay); what lies in a still is what the rules raised, the scene listed and the
game's painter laid (src/world/floors/raised.ts). This script changes no pixel of a still but the 300 percent panels'
tripling (nearest pixel) and the JPEG's own loss (quality 92). A page a level a window.

FACTS.json says only WHERE the rules hold the barrier and at WHICH TICK they raised it. WHAT LIES THERE IS READ BACK FROM
THE DRAWN PICTURE:
  - THE FALLEN BLOCK (LA1.4, LA1.5, LA1.7, LA1.9), each still of each window: the walls' frame `block_whole` (its file,
    scaled to the window's px a L, its anchor on the place the rules hold) is laid on the still at every shift of REACH
    px (the window shakes): THE SHARE of the frame's solid px at which the still is no farther than NEAR of 255 a channel
    from the frame is read at the best shift. A still is READ AS THE BLOCK where that share is SHARE or more; else it is
    said COVERED and nothing is claimed of it but what the rules say stands on the place.
  - THE BLOCK'S SIZE, on a still read as the block: the same reading with the frame SMALLER and LARGER (SIZES): the
    frame at its own size must fit best (asserted): the block is drawn at the size its part says.
  - THE BLOCK'S PLACE: the best shift is under REACH px on every side (asserted) and is written: the block lies where
    the rules hold it, but for the window's shake.
  - At least one of a window's three stills is read as the block (asserted).
  - THE PIKE ROW (LA1.10): the thirty-third sheet's own reading (proof33.measure, every assertion of it): the row's px
    are the dark px in its box; the inner ends at the gap's edge as the rules hold it; the row no lower from one still of
    the rise to the next; its height beside the part's key.
  - No two panels set side by side are equal pixel for pixel (asserted).
It writes proof/forty-seventh-sheet.json beside the pages."""
import json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import proof25 as p25  # noqa: E402
import proof33 as p33  # noqa: E402
import proof35 as p35  # noqa: E402

STILLS = os.path.join(ROOT, 'out/work/floors/o1671')
BLOCKS = ('4', '5', '7', '9')
ROW = '10'
WINDOWS = {'wide': 'THE WIDE WINDOW 1920x1080', 'phoneUpright': 'THE UPRIGHT PHONE 1179x2556'}
MODEL = p25.MODEL
MAIN = '054cb0eab64119687111e5304adfd9751b198574'
AFTER = (0, 18, 36)
RISE = ('rise+0', 'rise+6', 'stands')
# The script's own, none a number of the game.
REACH = 14                # px: how far the window's shake is looked for
NEAR = 44                 # of 255 a channel: the still is the frame's px
SOLID = 0.98              # of 1: a px of the frame is solid
SHARE = 0.6               # of 1: the still is read as the block
WHOLE = 0.9               # of 1: nothing lies over it
SIZES = (0.85, 1.0, 1.15)  # the frame smaller, at its own size, larger
PANEL = 105               # px of the still: half the 300 percent panel
ZOOM = 3
TICK = (190, 30, 60)
FRAME = 'block_whole'


def fit(r, f, n, part, size=1.0):
    """How well the frame, at `size` of its own size, lies on the still at block n's place: (share, dx, dy, box)."""
    col, al, ax, ay = part.at(FRAME, r.k * size)
    m, v = r.blocks[n], f['view']
    px, py = (m['x'] - (v['x'] - v['w'] / 2)) * r.k, (m['y'] - (v['y'] - v['h'] / 2)) * r.k
    pic = r.pic(f).astype(np.float32)
    h, w = col.shape[:2]
    solid = al[..., 0] >= SOLID
    best = (-1.0, 0, 0, None)
    for dy in range(-REACH, REACH + 1):
        for dx in range(-REACH, REACH + 1):
            x0, y0 = int(round(px - ax)) + dx, int(round(py - ay)) + dy
            if x0 < 0 or y0 < 0 or x0 + w > r.W or y0 + h > r.H: continue
            share = float((np.abs(pic[y0:y0 + h, x0:x0 + w] - col).max(axis=2) <= NEAR)[solid].mean())
            if share > best[0]: best = (share, dx, dy, (x0, y0, w, h))
    return best


def read_block(r, f, n, part):
    share, dx, dy, box = fit(r, f, n, part)
    m, lord = r.blocks[n], f['fight']['lord']
    far = ((lord['x'] - m['x']) ** 2 + (lord['y'] - m['y']) ** 2) ** 0.5
    out = {'file': f['file'], 'drawn_at_tick': r.drawn(f), 'ticks_since_the_raise': r.drawn(f) - 1 - m['landed'], 'the_rules_hold_the_block': any(b['id'] == n for b in f['sky']['blocks']),
           'the_frames_solid_px_the_still_matches_share': round(share, 3), 'best_shift_px': [dx, dy], 'the_boss_from_the_place_L': round(far, 2), 'the_boss_stands_on_the_place_by_the_rules': bool(far < lord['r'] + m['r']),
           'the_scenes_stand_ins': f['counts']['standIns']}
    out['read'] = 'COVERED' if share < SHARE else 'THE WHOLE BLOCK' if share >= WHOLE else 'THE WHOLE BLOCK, PARTLY COVERED'
    if share >= SHARE:
        assert abs(dx) < REACH and abs(dy) < REACH, (r.win, f['file'], 'the block lies off its place', dx, dy)
        sizes = {s: round(fit(r, f, n, part, s)[0], 3) for s in SIZES}
        assert max(sizes, key=sizes.get) == 1.0, (r.win, f['file'], 'the block is not drawn at its part\'s size', sizes)
        _, al, _, _ = part.at(FRAME, r.k)
        cols = np.nonzero((al[..., 0] > 0.5).any(axis=0))[0]
        out.update({'the_share_with_the_frame_smaller_own_larger': sizes, 'the_blocks_columns': [box[0] + int(cols.min()), box[0] + int(cols.max())],
                    'the_block_drawn_across_L': round((int(cols.max()) + 1 - int(cols.min())) / r.k, 2), 'the_rules_solid_across_L': 2 * m['r']})
    return out


def panel(r, f, n, got):
    """The still about block n's place at 300 percent; ticks at the block's first and last column where it is read."""
    m, v = r.blocks[n], f['view']
    cx, cy = int(round((m['x'] - (v['x'] - v['w'] / 2)) * r.k)), int(round((m['y'] - (v['y'] - v['h'] / 2)) * r.k))
    x0, y0 = max(0, min(r.W - 2 * PANEL, cx - PANEL)), max(0, min(r.H - 2 * PANEL, cy - int(PANEL * 1.3)))
    cut = Image.fromarray(r.pic(f)[y0:y0 + 2 * PANEL, x0:x0 + 2 * PANEL])
    big = cut.resize((cut.width * ZOOM, cut.height * ZOOM), Image.NEAREST)
    tk = []
    if 'the_blocks_columns' in got:
        a, b = got['the_blocks_columns']
        cols = [(a - x0) * ZOOM, (b - x0 + 1) * ZOOM]
        tk = [(cols, TICK, False), (cols, TICK, True)]
    return big, tk, cut


def main():
    main_words, fault, seen = sys.argv[1], sys.argv[2], sys.argv[3]
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    start = p25.setting('field_zoom_start')
    part = p35.Part()
    numbers = {'made': 'python3 assets-src/walls-la1/proof47.py', 'tree': here, 'main': MAIN, 'the_datas_start_of_the_view': start, 'levels': {}, 'pages': [], 'fault': fault, 'seen': seen}
    pages = []
    trees = set()

    def common(facts, f0):
        trees.add(facts['tree'])
        assert p25.git('merge-base', '--is-ancestor', MAIN, facts['tree']).returncode == 0, 'the stills\' tree does not hold the main'
        assert f0['door']['before'] is True and f0['door']['block'] is False, 'the game\'s own painter, no pack of the page\'s'
        return (f"THE STILLS WERE MADE ON THE TREE {facts['tree']} (agent/world-floors; it holds main {MAIN}, {main_words}, which is later than the 9:28 PM main of Dec 4); the data's start of the view is {start}. This script ran on the tree {here}. "
                f"THE BARRIER IS LAID BY THE GAME: the rules raised it, the scene listed it, the game's own painter of a raised solid laid it; the page lays nothing and names no painter. THE STILLS RIDE NO COMMITTED REPLAY: the page's own ride of the real rules by inputs alone, "
                f"seed {f0['seed']}, level {f0['level']}, started at that level, the knight kept alive by the rules' own test switch (a player's knight would not stand so). Each still is drawn at the whole tick (alpha 1) by the page's own scene after it was ticked with that state, not by window.game.draw(); "
                f"the interface is not on it. Chrome {facts['browser']}, drawing {facts['drawing']}. THE VIEW in a fight is the ring's, not the data's start: STATED from a probe of mine, held by no test: with field_zoom_start laid at 0.75 by hand (committed nowhere, put back) "
                f"the LA1.4 stills came at the same px to one L in both windows; LA1.10 was not tried so.")

    under = "WORKING pictures, not approved: what Brandon has not seen is not approved."
    for lv in BLOCKS:
        facts = json.load(open(os.path.join(STILLS, f'la1-{lv}', 'FACTS.json')))
        level = facts['stills'][0]['level']
        numbers['levels'][level] = {'made_by': facts['made'], 'tree': facts['tree'], 'windows': {}}
        for win in WINDOWS:
            r = p35.Ride(facts['stills'], win, part)
            assert len(r.blocks) == 1, (level, win, 'one block is followed')
            n = next(iter(r.blocks))
            stills = [r.by[f'b{n}-land+{k}'] for k in AFTER]
            got = [read_block(r, f, n, part) for f in stills]
            assert got[0]['ticks_since_the_raise'] == 0
            assert any(g['read'] != 'COVERED' for g in got), (level, win, 'no still of the window is read as the block', [g['the_frames_solid_px_the_still_matches_share'] for g in got])
            pans = [panel(r, f, n, g) for f, g in zip(stills, got)]
            for i in range(len(pans)):
                for j in range(i + 1, len(pans)): assert not np.array_equal(np.asarray(pans[i][2]), np.asarray(pans[j][2])), (level, win, 'two panels are equal', i, j)
            f0 = stills[0]
            numbers['levels'][level]['windows'][win] = {'px_to_one_L': round(r.k, 3), 'the_views_zoom': f0['view']['zoom'], 'the_fight': f0['fight']['stage'], 'the_block_by_the_rules': r.blocks[n], 'stills': got, 'no_two_panels_equal': len(pans)}

            def said(g):
                t = g['ticks_since_the_raise']
                when = 'AT THE TICK OF THE RAISE' if t == 0 else f"{t} ticks after the raise"
                if g['read'] == 'COVERED':
                    why = (f"by the rules the boss's body reaches over the place (his middle {g['the_boss_from_the_place_L']} L from it)" if g['the_boss_stands_on_the_place_by_the_rules'] else f"the boss is {g['the_boss_from_the_place_L']} L from the place")
                    return f"{when} (tick {g['drawn_at_tick']}): COVERED: the still matches {round(100 * g['the_frames_solid_px_the_still_matches_share'])} of 100 of the block's solid px; {why}. Nothing is claimed of the block here."
                s = g['the_share_with_the_frame_smaller_own_larger']
                return (f"{when} (tick {g['drawn_at_tick']}): READ AS {g['read']}: the still matches {round(100 * g['the_frames_solid_px_the_still_matches_share'])} of 100 of its solid px at a shift of {g['best_shift_px'][0]}, {g['best_shift_px'][1]} px "
                        f"(smaller {round(100 * s[SIZES[0]])}, larger {round(100 * s[SIZES[2]])}); the frame that fits is {g['the_block_drawn_across_L']} L across, the rules' solid {g['the_rules_solid_across_L']} L. Between the ticks: its columns {g['the_blocks_columns'][0]} to {g['the_blocks_columns'][1]}.")

            legend = [
                ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
                ('WHAT THIS IS', f"O1671: one still of the game of each of the five levels of land 1 that raise a barrier, at the tick of the raise, the wide window and the upright phone. THIS PAGE: {level}, {f0['fight']['stage']}, {WINDOWS[win]}: THE FALLEN BLOCK. "
                 "The whole still is the tick of the raise; under it the block's place at 300 percent at that tick and 18 and 36 ticks after it. No take was made for this sheet."),
                ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"THE BLOCK'S PICTURE IS CUT BY SCRIPT (assets-src/walls-la1/block.py) FROM A TAKE, generated, model {MODEL}; the take's bytes are untouched; of the walls' takes 12 made, 12 kept as working pictures, 0 approved. "
                 "BY CODE: where and when it lies (the rules), its listing (the scene), its laying (src/world/floors/raised.ts). The floor, the ring's wall, the knight, the boss (A STAND-IN where a plain disc is seen), the effects and the pickups are the game's, of other parts."),
                ('THE TREE AND THE RIDE', common(facts, f0)),
                ('MEASURED BY THIS SCRIPT ON THE STILLS (PNG)', f"The still's px to one L: {round(r.k, 2)}. The frame `{FRAME}` is laid on each still at the place the rules hold, at every shift of {REACH} px; a still is read as the block where it matches {round(100 * SHARE)} of 100 of the frame's solid px "
                 f"(within {NEAR} of 255 a channel) or more. " + ' '.join(said(g) for g in got) + f" No two of the three panels are equal px for px (asserted)."),
                ('THE MARGINS', "THE 300 PERCENT PANELS: the two ticks over a panel and the two under it stand at the first and the last column of the block as read on that still; a panel with no ticks is a still on which the block is not read (covered). The upper picture is the whole still at 100 percent, not scaled; the panels are cut about the place the rules hold and tripled, nearest px."),
                ('WHAT IS SEEN', seen),
            ]
            blocks = [(f"{WINDOWS[win]}, {level}, tick {got[0]['drawn_at_tick']}: THE WHOLE STILL AT THE TICK OF THE RAISE, 100 percent", [[(f"{f0['fight']['stage']}. The block's place by the rules: {'covered' if got[0]['read'] == 'COVERED' else 'the block read'} at this tick.", Image.fromarray(r.pic(f0)), [])]]),
                      ("THE BLOCK'S PLACE, 300 percent", [[((f"AT THE RAISE: {g['read']}" if g['ticks_since_the_raise'] == 0 else f"{g['ticks_since_the_raise']} ticks after: {g['read']}"), p[0], p[1]) for g, p in zip(got, pans)]])]
            pages.append((level, win, legend, blocks))

    # THE PIKE ROW.
    facts = json.load(open(os.path.join(STILLS, f'la1-{ROW}', 'FACTS.json')))
    level = facts['facts'][0]['level']
    numbers['levels'][level] = {'made_by': facts['made'], 'tree': facts['tree'], 'windows': {}}
    pikes = json.load(open(os.path.join(p33.PIKES, 'part.json')))
    for win in WINDOWS:
        r = p33.Ride(facts['facts'], win)
        n = p33.measure(r)
        numbers['levels'][level]['windows'][win] = n
        st = n['stills']
        for i, s in enumerate(RISE):
            for t in RISE[i + 1:]: assert not np.array_equal(r.pic(s), r.pic(t)), (win, s, 'equals', t)
        (_, b, _, _), _ = r.ends()
        half = PANEL * 1.0
        cols = (max(0, int(round(b - 1.6 * half))), max(0, int(round(b - 1.6 * half))) + 2 * PANEL)
        f0 = r.rows['rise+0']
        tall = lambda s: st[s].get('highest_dark_line_over_the_spine_L', 0.0)
        pl = n['place']
        legend = [
            ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
            ('WHAT THIS IS', f"O1671: one still of the game of each of the five levels of land 1 that raise a barrier, at the tick of the raise, the wide window and the upright phone. THIS PAGE: {level}, {f0['fight']['stage']}, {WINDOWS[win]}: CASTELLAN VANE'S PIKE ROW. "
             "The whole still is the tick of the raise; under it the left row's inner end at 300 percent at that tick, 6 ticks after it and while the row stands. No take was made for this sheet."),
            ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"THE ROW'S PICTURES ARE THE KNIGHTS' PAINTER'S PART `{pikes['part']}` (assets-src/body-la1-castellan-vane-pikes/, RECIPE.md): TWO TAKES, generated, model gpt_image_2_6_flare, 2 made, 2 kept as working pictures, 0 approved; its keys are cut by its scripts. "
             "BY CODE (src/world/floors/raised.ts, look.ts PIKE_ROW): how many clumps a row takes, which key a clump shows by the ticks since the row came, the band under each clump. The lord, the knight, the floor, the ring's wall and the effects are the game's, of other parts."),
            ('THE TREE AND THE RIDE', common(facts, f0)),
            ('MEASURED BY THIS SCRIPT ON THE STILLS (PNG), the thirty-third sheet\'s reading', f"The still's px to one L: {round(r.k, 2)}. The row's px are the dark px in its box. AT THE TICK OF THE RAISE (tick {st['rise+0']['drawn_at_tick']}): the rules hold {st['rise+0']['the_rules_hold_rows']} rows; "
             f"the row's highest dark line stands {tall('rise+0')} L over its spine; 6 ticks after: {tall('rise+6')} L; while it stands: {tall('stands')} L (the part's stand key: {n['the_parts_keys']['stand_key_topmost_px_over_its_anchor_L']} L). "
             f"THE PLACE, on the row that stands: the left row's inner end at px {pl['left_row_inner_end_px']} (the rules: {pl['by_the_rules_px']}), the right row's at {pl['right_row_inner_end_px']} (the rules: {pl['by_the_rules_right_px']}); "
             f"the clear way between them {pl['clear_way_between_the_rows_L']} L (the rules' gap {pl['the_rules_gap_L']} L). The row is no lower from one still of its rise to the next (asserted over {len(p33.RISE)} stills). No two of the three panels' stills are equal px for px (asserted)."),
            ('THE MARGINS', "THE 300 PERCENT PANELS: the tick over a panel stands at the left row's inner end as the rules hold it (the gap's edge). The upper picture is the whole still at 100 percent, not scaled; the panels are cut about that end and tripled, nearest px."),
            ('WHAT IS SEEN', seen),
        ]
        word = {'rise+0': 'AT THE RAISE', 'rise+6': '6 ticks after', 'stands': 'THE ROW STANDS'}
        row = []
        for s in RISE:
            im, tk = r.strip(s, ZOOM, cols)
            row.append((f"{word[s]} (tick {st[s]['drawn_at_tick']}): the highest dark line {tall(s)} L over the spine", im, tk))
        blocks = [(f"{WINDOWS[win]}, {level}, tick {st['rise+0']['drawn_at_tick']}: THE WHOLE STILL AT THE TICK OF THE RAISE, 100 percent", [[(f"{f0['fight']['stage']}. The two rows across the ring, a gap between them, at their first tick.", Image.fromarray(r.pic('rise+0')), [])]]),
                  ("THE LEFT ROW'S INNER END, 300 percent", [row])]
        pages.append((level, win, legend, blocks))

    assert len(trees) == 1, ('the stills are of more than one tree', trees)
    numbers['the_stills_tree'] = next(iter(trees))
    json.dump(numbers, open('/tmp/g/p47-numbers.json', 'w'), indent=1)
    for old in os.listdir(p35.OUT):
        if 'forty-seventh sheet' in old: os.remove(os.path.join(p35.OUT, old))
    short = {'wide': 'wide', 'phoneUpright': 'upright phone'}
    for i, (level, win, legend, blocks) in enumerate(pages):
        what = "the fallen block" if level != f'LA1.{ROW}' else "Vane's pike row"
        title = f"Dusk Knight - Working - {level} at the tick its barrier is raised, {what}, {short[win]}, the game's own painter, main {MAIN[:8]} - forty-seventh sheet, page {i + 1} of {len(pages)}"
        p35.page(title, under, legend, blocks, title, numbers)
    json.dump(numbers, open(os.path.join(p35.OUT, 'forty-seventh-sheet.json'), 'w'), indent=1)
    for level, v in numbers['levels'].items():
        for win, w in v['windows'].items():
            if 'stills' in w and isinstance(w['stills'], list): print(level, win, [(g['ticks_since_the_raise'], g['read'], g['the_frames_solid_px_the_still_matches_share'], g['best_shift_px']) for g in w['stills']])
            else: print(level, win, {s: w['stills'][s].get('highest_dark_line_over_the_spine_L', 0.0) for s in RISE})


if __name__ == '__main__':
    main()
