"""The thirty-third sheet: THE PIKE ROW LAID BY THE GAME ON THE LORD'S WARD (the lead's order of Dec 5, 2026, 9:02 AM MT:
"A SHEET of the row laid by the GAME on the lord's ward before the hand-in, wide and upright phone").
  python3 assets-src/walls-la1/proof33.py "<what the tree holds>" "<a fresh eye would fault>" "<what is seen>"
Reads the stills of tests/world/floors/dev/raised-still.mjs (out/work/floors/raised/, FACTS.json): the page's own ride
of the real rules at the lord's level of land 1; what stands in a still is what the rules raised, the scene listed and
the game's painter laid (src/world/floors/raised.ts). This script changes no pixel of a still but the 200 percent
panels' doubling (nearest pixel) and the JPEG's own loss (quality 92).
IT PROVES BEFORE IT WRITES, for each of the two windows, ON THE STILLS THEMSELVES (FACTS.json says only where the rules
hold the two rows and which tick a still was drawn at):
  - no two stills of a window that the sheet sets side by side are equal pixel for pixel;
  - A PX IS THE ROW'S where it is dark (no channel over DARK of 255) inside the row's own box; the still drawn at the
    row's end holds no row (no line of the box with LINE_PX such px inside one row's own columns);
  - THE WINDOW SHAKES while the row rises (the scene's own shake); how far it moved the picture is read for each row
    from the floor under it, laid on the same floor of the still at the row's end, and taken off every figure below;
  - THE ROW'S PLACE: its inner end lies at the gap's edge as the rules hold it, within EDGE_L; the way between the two
    rows is bare and as wide as measured; where the window shows it, the outer end reaches the ring's rim;
  - THE ROW'S SIZE: how high its highest line with LINE_PX dark px stands over the spine and how far its band lies
    under it, in L, beside the part's own stand key read from its file (its topmost and lowest opaque px against its
    anchor, by the part's px a L): the still's figure may lie no more than TIP_L under the key's (thin points are not
    dark px at the game's size) and never over it;
  - THE KEYS: the row is no lower from one still of the rise to the next and no higher from one of the sinking to the
    next; the first key of the rise is lower than the clump that stands;
  - THE BAND: the strip under the clumps' feet differs from the bare floor more at each still of its fade in, and less
    at each of its fade out.
It writes proof/thirty-third-sheet.json beside the pages."""
import json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import proof25 as p25  # noqa: E402
from proof import OUT  # noqa: E402

STILLS = os.path.join(ROOT, 'out/work/floors/raised')
PIKES = os.path.join(ROOT, 'assets-src/body-la1-castellan-vane-pikes')
ZOOM = 2
# The script's own, none a number of the game: a px is the row's where no channel is over DARK; a line of the box is the
# row's with LINE_PX such px, a column with COL_PX; how near the rules' end the drawn end must lie, in L; the row's box
# over and under its spine, in L; the band's strip under the spine, in L; the panels' reach about the ring's middle.
DARK, LINE_PX, COL_PX, EDGE_L, TIP_L = 70, 20, 8, 0.1, 0.15
BOX_UP, BOX_DOWN = 1.6, 0.8
BAND = (0.2, 0.36)
# The floor under a row that the window's shake is read from, in L under the spine; how far a shake is looked for, px.
FLOOR, REACH = (0.9, 2.1), 16
WINDOWS = {'wide': 'THE WIDE WINDOW 1920x1080', 'phoneUpright': 'THE UPRIGHT PHONE 1179x2556'}
RISE = ('rise+0', 'rise+1', 'rise+3', 'rise+4', 'rise+6', 'rise+7', 'rise+9', 'rise+12')
SINK = ('end-10', 'end-9', 'end-7', 'end-6', 'end-4', 'end-3', 'end-2', 'end-1', 'end')


class Ride:
    """The stills of one window, by their state; where the two rows lie in them, by the rules."""
    def __init__(self, facts, win):
        self.rows = {f['state']: f for f in facts if f['window'] == win}
        assert self.rows, win
        self.win = win
        f = self.f = self.rows['stands']
        self.W, self.H = f['width'], f['height']
        self.k = f['view']['pxPerL']
        self.since, self.until = f['since'], f['until']
        bars = sorted(f['fight']['barriers'], key=lambda b: b['x'])
        assert len(bars) == 2 and all(b['hy'] == 0 for b in bars), 'two rows across the screen'
        self.bars = bars
        self.ring = f['fight']['ring']
        for g in self.rows.values():
            # One view: the knight stands and the camera with him (to a hundredth of a px).
            assert abs(g['view']['pxPerL'] - self.k) < 1e-9 and abs(g['view']['x'] - f['view']['x']) * self.k < 0.01 and abs(g['view']['y'] - f['view']['y']) * self.k < 0.01, (win, g['state'])
            if g['fight']['barriers']: assert sorted(g['fight']['barriers'], key=lambda b: b['x']) == bars, (win, g['state'])
        self.pics = {}

    def drawn(self, state):
        """The moment a still is drawn at: the page draws at the tick's end (alpha 1), a tick past the state's tick."""
        return self.rows[state]['fight']['tick'] + 1

    def pic(self, state):
        if state not in self.pics:
            im = Image.open(os.path.join(ROOT, self.rows[state]['file'])).convert('RGB')
            assert im.size == (self.W, self.H)
            self.pics[state] = np.asarray(im)
        return self.pics[state]

    def px(self, x, y):
        v = self.f['view']
        return (x - (v['x'] - v['w'] / 2)) * self.k, (y - (v['y'] - v['h'] / 2)) * self.k

    def ends(self):
        """The four ends of the two rows as the rules hold them (outer, inner, inner, outer) and their spine's line, px."""
        out = []
        for b in self.bars:
            half = abs(b['hx']) + b['r']
            out += [self.px(b['x'] - half, b['y'])[0], self.px(b['x'] + half, b['y'])[0]]
        return out, self.px(self.bars[0]['x'], self.bars[0]['y'])[1]

    def dark(self, state):
        """The row's px of a still: dark, inside the two rows' box (the whole window's width)."""
        _, line = self.ends()
        y0, y1 = int(round(line - BOX_UP * self.k)), int(round(line + BOX_DOWN * self.k))
        m = np.zeros((self.H, self.W), bool)
        m[y0:y1] = self.pic(state)[y0:y1].max(axis=2) < DARK
        return m

    def strip(self, state, zoom=1, cols=None):
        (a, _, _, d), line = self.ends()
        x0, x1 = (max(0, int(round(a)) - 24), min(self.W, int(round(d)) + 24)) if cols is None else cols
        y0, y1 = int(round(line - 1.35 * self.k)), int(round(line + 0.6 * self.k))
        im = Image.fromarray(self.pic(state)[y0:y1, x0:x1])
        e, _ = self.ends()
        ticks = [int(round((v - x0) * zoom)) for v in e if x0 <= v <= x1 - 1]
        return (im if zoom == 1 else im.resize((im.width * zoom, im.height * zoom), Image.NEAREST)), ([(ticks, p25.RED, False)] if ticks else [])

    def whole(self, state, up, down):
        _, line = self.ends()
        y0, y1 = max(0, int(round(line - up * self.k))), min(self.H, int(round(line + down * self.k)))
        (a, _, _, d), _ = self.ends()
        x0, x1 = max(0, int(round(a)) - 24), min(self.W, int(round(d)) + 24)
        return Image.fromarray(self.pic(state)[y0:y1, x0:x1])


def measure(r):
    k = r.k
    (a, b, c, d), line = r.ends()
    n = {'px_per_L': round(k, 3), 'level': r.f['level'], 'seed': r.f['seed'], 'kept_alive': r.f['keptAlive'], 'first_seen_tick': r.since, 'its_end_tick': r.until, 'life_ticks': r.until - r.since,
         'the_rules_rows': r.bars, 'the_ring': r.ring, 'the_fight': {s: f"{g['fight']['stage']}, phase {g['fight']['phase']}, {g['fight']['card']} {g['fight']['step']}" for s, g in r.rows.items() if s in ('rise+0', 'stands', 'end')},
         'a_painter_for_solid_barrier_named_by_the_game': r.f['door']['before'], 'stand_ins_of_the_scene': r.f['counts']['standIns'], 'stills': {}}
    assert r.f['door']['before'] is True and r.f['door']['block'] is False, 'the game\'s own painter, no pack of the page\'s'
    # No two stills set side by side are equal.
    order = [s for s in RISE + ('stands',) + SINK if s in r.rows]
    for i, s in enumerate(order):
        for t in order[i + 1:]:
            assert not np.array_equal(r.pic(s), r.pic(t)), (r.win, s, 'equals', t)
    n['no_two_stills_equal'] = len(order)
    floor = r.pic('end').astype(np.int16)
    by0, by1 = int(round(line + BAND[0] * k)), int(round(line + BAND[1] * k))

    fy0, fy1 = int(round(line + FLOOR[0] * k)), int(round(line + FLOOR[1] * k))
    inset = lambda x0, x1: (max(REACH + 2, int(round(x0 + 0.1 * k))), min(r.W - REACH - 2, int(round(x1 - 0.1 * k))))

    def shake(state, x0, x1):
        """How far the window's shake moved the picture under one row, px: the floor under the row, laid on the same floor of the still at the row's end."""
        c0, c1 = inset(x0, x1)
        ref = floor[fy0:fy1, c0:c1]
        im = r.pic(state).astype(np.int16)
        best = None
        for dy in range(-REACH, REACH + 1):
            for dx in range(-REACH, REACH + 1):
                cost = float(np.abs(im[fy0 + dy:fy1 + dy, c0 + dx:c1 + dx] - ref).mean())
                if best is None or cost < best[0]: best = (cost, dx, dy)
        assert abs(best[1]) < REACH and abs(best[2]) < REACH, (r.win, state, best)
        return best[1], best[2]

    def read(state):
        m = r.dark(state)
        g = r.rows[state]
        out = {'drawn_at_tick': r.drawn(state), 'ticks_since_it_came': r.drawn(state) - r.since, 'ticks_to_its_end': r.until - r.drawn(state), 'the_rules_hold_rows': len(g['fight']['barriers']), 'dark_px': int(m.sum()), 'the_windows_shake_px': []}
        tips, lows, diff, ends = [], [], [], []
        for x0, x1 in ((a, b), (c, d)):
            dx, dy = shake(state, x0, x1)
            out['the_windows_shake_px'].append([dx, dy])
            # A line is the row's by the dark px inside the row's own columns (the ring's rim and the bodies beside it are dark too).
            lines = np.nonzero(m[:, max(0, int(round(x0)) + dx):min(r.W, int(round(x1)) + dx)].sum(axis=1) >= LINE_PX)[0]
            if len(lines):
                tips.append((line + dy - lines.min()) / k); lows.append((lines.max() + 1 - line - dy) / k)
            # The band's strip: how far it stands from the bare floor (the still at the row's end), a tenth of a L clear of the row's ends.
            c0, c1 = inset(x0, x1)
            diff.append(np.abs(r.pic(state)[by0 + dy:by1 + dy, c0 + dx:c1 + dx].astype(np.int16) - floor[by0:by1, c0:c1]).mean())
            # The row's two ends, with the shake taken off: the dark columns about the rules' two ends.
            lo, hi = int(round(x0 - 0.5 * k)) + dx, int(round(x1 + 0.5 * k)) + dx
            cols = np.nonzero(m[:, max(0, lo):min(r.W, hi)].sum(axis=0) >= COL_PX)[0] + max(0, lo)
            ends.append((int(cols.min()) - dx, int(cols.max()) + 1 - dx) if len(cols) else None)
        if tips:
            out['highest_dark_line_over_the_spine_L'] = round(max(tips), 3)
            out['lowest_px_under_the_spine_L'] = round(max(lows), 3)
        out['band_strip_differs_from_the_floor'] = round(float(np.mean(diff)), 3)
        return out, ends

    for s in order: n['stills'][s], _ = read(s)
    st = n['stills']
    assert 'highest_dark_line_over_the_spine_L' not in st['end'] and st['end']['the_rules_hold_rows'] == 0, (r.win, 'the still at the row\'s end holds a row')
    # THE PLACE, on the still of the row that stands.
    _, ((lo, li), (ri, ro)) = read('stands')
    gap_cols = np.nonzero(r.dark('stands')[:, int(round(b + EDGE_L * k)):int(round(c - EDGE_L * k))].sum(axis=0) >= COL_PX)[0]
    assert len(gap_cols) == 0, (r.win, 'a px of the row lies in the gap')
    assert abs(li - b) <= EDGE_L * k and abs(ri - c) <= EDGE_L * k, (r.win, 'an inner end is not where the rules hold it', li, b, ri, c)
    place = {'left_row_inner_end_px': li, 'by_the_rules_px': round(b, 1), 'right_row_inner_end_px': ri, 'by_the_rules_right_px': round(c, 1), 'clear_way_between_the_rows_L': round((ri - li) / k, 3),
             'the_rules_gap_L': round((c - b) / k, 3), 'the_window_cuts_the_rows': a < 0 or d > r.W}
    if not place['the_window_cuts_the_rows']:
        rim0, rim1 = r.px(r.ring['x'] - r.ring['r'], 0)[0], r.px(r.ring['x'] + r.ring['r'], 0)[0]
        # The row runs to the ring's rim: its dark columns reach the rules' outer end (the rim's own line is dark too).
        assert lo <= a + EDGE_L * k and ro >= d - EDGE_L * k, (r.win, 'a row stops short of its outer end', lo, a, ro, d)
        place.update({'left_row_outer_end_by_the_rules_px': round(a, 1), 'right_row_outer_end_by_the_rules_px': round(d, 1), 'the_rings_rim_px': [round(rim0, 1), round(rim1, 1)], 'dark_columns_from_to_px': [lo, ro]})
    n['place'] = place
    # THE SIZE, beside the part's own keys read from their files.
    part = json.load(open(os.path.join(PIKES, 'part.json')))
    per = part['size']['px'] / part['size']['L']
    def key(name, of=255 // 2):
        al = np.asarray(Image.open(os.path.join(PIKES, 'keys', name + '.png')).convert('RGBA'))[..., 3]
        rows_ = np.nonzero((al > of).any(axis=1))[0]
        return (part['anchor'][1] - int(rows_.min())) / per, (int(rows_.max()) + 1 - part['anchor'][1]) / per
    top, _ = key('stand-1')
    band_top, low = key('band-1')
    assert top - TIP_L <= st['stands']['highest_dark_line_over_the_spine_L'] <= top + 1 / k, (r.win, 'the standing row is not as high as its key', top, st['stands'])
    assert abs(st['stands']['lowest_px_under_the_spine_L'] - low) <= 2 / k, (r.win, 'the band does not lie as deep as its key', low, st['stands'])
    n['the_parts_keys'] = {'stand_key_topmost_px_over_its_anchor_L': round(top, 3), 'band_key_lowest_px_under_its_anchor_L': round(low, 3), 'band_key_topmost_px_over_its_anchor_L': round(band_top, 3), 'px_a_L': round(per, 2),
                           'rise_keys_topmost_px_over_the_anchor_L': [round(key(f'rise-{i}')[0], 3) for i in (1, 2, 3)]}
    n['size'] = {'highest_dark_line_over_the_spine_L': st['stands']['highest_dark_line_over_the_spine_L'], 'lowest_px_under_the_spine_L': st['stands']['lowest_px_under_the_spine_L'], 'the_solids_radius_L': r.bars[0]['r']}
    # THE KEYS.
    tall = lambda s: st[s].get('highest_dark_line_over_the_spine_L', 0.0)
    rise = [s for s in RISE if s in st] + ['stands']
    sink = ['stands'] + [s for s in SINK if s in st]
    for u, v in zip(rise, rise[1:]): assert tall(u) <= tall(v) + 2 / k, (r.win, 'the rise falls', u, v, tall(u), tall(v))
    for u, v in zip(sink, sink[1:]): assert tall(u) >= tall(v) - 2 / k, (r.win, 'the sinking rises', u, v, tall(u), tall(v))
    assert tall(rise[0]) < tall('stands') / 2 and 0 < tall('end-2') < tall('stands') / 2
    # THE BAND: in over the first stills, out over the last.
    band = lambda s: st[s]['band_strip_differs_from_the_floor']
    assert band('rise+0') < band('rise+1') < band('rise+3'), (r.win, 'the band does not fade in', band('rise+0'), band('rise+1'), band('rise+3'))
    assert band('end-4') > band('end-3') > band('end-2') > band('end-1'), (r.win, 'the band does not fade out', [band(s) for s in ('end-4', 'end-3', 'end-2', 'end-1')])
    return n


def main():
    holds, fault, seen = sys.argv[1], sys.argv[2], sys.argv[3]
    facts = json.load(open(os.path.join(STILLS, 'FACTS.json')))
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    part = json.load(open(os.path.join(PIKES, 'part.json')))
    numbers = {'made': 'python3 assets-src/walls-la1/proof33.py', 'tree': here, 'stills_tree': facts['tree'], 'the_tree_holds': holds, 'browser': facts['browser'], 'drawing': facts['drawing'], 'stills_made': facts['made'],
               'alpha': facts['alpha'], 'ride': facts['ride'], 'way': facts['way'], 'dark_under': DARK, 'the_floor_read_for_the_shake_L': FLOOR, 'shake_reach_px': REACH, 'line_px': LINE_PX, 'col_px': COL_PX, 'edge_L': EDGE_L, 'band_strip_L': BAND, 'windows': {}, 'pages': [], 'fault': fault, 'seen': seen}
    moved = p25.git('diff', '--name-only', facts['tree'], here, '--', 'src', 'assets-src', 'pipeline').stdout.split()
    moved = [m for m in moved if not m.startswith('assets-src/walls-la1/proof') and m not in ('assets-src/walls-la1/RECIPE.md',)]
    assert not moved, moved
    rides = {}
    for win in WINDOWS:
        rides[win] = Ride(facts['facts'], win)
        numbers['windows'][win] = measure(rides[win])
    nw = numbers['windows']

    def said(win):
        n = nw[win]; p = n['place']; s = n['size']; st = n['stills']
        keys = ', '.join(f"{st[x]['ticks_since_it_came']} after it came {st[x].get('highest_dark_line_over_the_spine_L', 0)} L" for x in RISE if x in st)
        sink = ', '.join(f"{st[x]['ticks_to_its_end']} before its end {st[x].get('highest_dark_line_over_the_spine_L', 0)} L" for x in SINK if x in st and st[x]['ticks_to_its_end'] > 0)
        pk = n['the_parts_keys']
        band = ', '.join(f"{st[x]['band_strip_differs_from_the_floor']}" for x in ('rise+0', 'rise+1', 'rise+3', 'stands', 'end-4', 'end-3', 'end-2', 'end-1'))
        rim = ' the window cuts both rows.' if p['the_window_cuts_the_rows'] else f" each row's dark columns reach its outer end at the ring's rim (from px {p['dark_columns_from_to_px'][0]} to {p['dark_columns_from_to_px'][1]}; the rules' outer ends {p['left_row_outer_end_by_the_rules_px']} and {p['right_row_outer_end_by_the_rules_px']})."
        return (f"{WINDOWS[win]}, {n['px_per_L']} px a L: the rules raised the two rows at tick {n['first_seen_tick']} and took them at {n['its_end_tick']} ({n['life_ticks']} ticks). THE PLACE: the inner ends are drawn at px {p['left_row_inner_end_px']} and {p['right_row_inner_end_px']}, "
                f"the rules hold them at {p['by_the_rules_px']} and {p['by_the_rules_right_px']}; the way between the rows is bare and {p['clear_way_between_the_rows_L']} L wide (the rules' gap {p['the_rules_gap_L']} L);{rim} "
                f"THE SIZE: the highest line of the standing row with {LINE_PX} dark px lies {s['highest_dark_line_over_the_spine_L']} L over the spine (the part's stand key, read from its file: its topmost px {pk['stand_key_topmost_px_over_its_anchor_L']} L over its anchor; the thin points are not dark px at this size), "
                f"its band's lowest px {s['lowest_px_under_the_spine_L']} L under it (the band's key: {pk['band_key_lowest_px_under_its_anchor_L']} L; the solid's radius {s['the_solids_radius_L']} L). "
                f"THE KEYS, the highest such line over the spine, by the ticks: {keys}; {sink}; at its end and a tick after, no row (the rise's three keys by their files: {', '.join(str(v) for v in pk['rise_keys_topmost_px_over_the_anchor_L'])} L; the band's key reaches {pk['band_key_topmost_px_over_its_anchor_L']} L over the spine, so where the pikes are lower than that the highest dark line is the band's upper edge). THE BAND's strip against the bare floor (mean of 255, at 1, 2, 4 ticks after it came, standing, and 3, 2, 1, 0 ticks before its end): {band}.")

    f0 = rides['wide'].f
    size = part['size']
    legend = [
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
        ('WHAT THIS IS', "THE PIKE ROW OF CASTELLAN VANE'S PIKE WALL, LAID BY THE GAME: the rules raised it (src/sim/boss/lords/vane.ts, V3: two barriers of the field), the scene listed it (a solid of the look `barrier`, and once more with the form `foot` "
         "under every body) and the floors' painter laid it (src/world/floors/raised.ts). The page lays nothing and names no painter. The lead's order of Dec 5, 2026, 9:02 AM MT: \"THE LAYING OF THE PIKE ROW by your code: clumps side by side on the row's spine one row deep, the gap bare; "
         "the band as a flat layer under every body from rise-1's first tick to the sinking's last, fading in over rise-1's three ticks and out over the sinking's last three; the sinking played before the end or after an early end\"; "
         "\"A SHEET of the row laid by the GAME on the lord's ward before the hand-in, wide and upright phone.\" The plan (game-plan/ENEMIES-lords.md, V3): \"Draw a broken diameter across the gate-to-back axis, leaving a 2.1 L gap at the center.\" "
         "\"Upright pikes block but do not hurt\"; \"the pikes sink before the next tell\"; \"Paint a separate pike row rising, standing and sinking\"."),
        ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"THE PICTURES ARE THE KNIGHTS' PAINTER'S PART `{part['part']}` (assets-src/body-la1-castellan-vane-pikes/, RECIPE.md): TWO TAKES, generated, model gpt_image_2_6_flare, 2 made, 2 kept as working pictures, 0 approved "
         f"(original/t1_look.png, the clump; original/t1_band.png, the band); its keys rise-1, rise-2, rise-3, stand-1 and band-1, band-2, band-3 are cut by its scripts; its size {size['px']} px = {size['L']} L from its ground line to its tallest tip (a PICK of that part, ruled yes by the lead at 8:29 AM MT). "
         "BY CODE (src/world/floors/raised.ts, look.ts PIKE_ROW): how many clumps a row takes (its length over the part's pitch, rounded up, spread evenly), each upright with its foot anchor on the spine; which key a clump shows by the ticks since the row came and to its end (three ticks a key); "
         "the band under each clump in the scene's foot slot, fading over three ticks at both ends. No picture is stretched, turned or tinted: each is drawn at the part's own size (its px a L against the window's). THE LORD is the knights' painter's Castellan Vane (the same part's folder beside it), the knight, the floor, the ring's wall and the crates are the game's."),
        ('THE TREE AND THE RIDE', f"THE STILLS WERE MADE ON A SCRATCH TREE, pushed nowhere: {facts['tree']}, {holds}. This script ran on the tree {here}. "
         f"THE STILLS RIDE NO COMMITTED REPLAY: the dev page's own ride of the real rules by inputs alone (tests/world/floors/dev/block.ts, rideFight; raised-still.mjs), seed {f0['seed']}, the cap row `computer`, level {f0['level']} (the lord's ward of land 1), "
         "the knight kept alive by the rules' own test switch (the start's keptAlive), no state set by hand: the knight rides at each boss of the level and then at Castellan Vane, a little under him on the screen, until his own weapons bring the lord to his second phase and the rules play V3. "
         f"Each still is drawn at the tick's END by the page's own scene (scene.draw at alpha 1, not window.game.draw()): the moment is one tick past the state's tick. {facts['browser']}, {facts['drawing']}. "
         f"The scene's stand-ins at the stills (bodies and shots without a picture in this pack, none of the row's): {', '.join(nw['wide']['stand_ins_of_the_scene'])}."),
        ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG)', f"A px is the row's where no channel is over {DARK} of 255 inside the rows' box; FACTS.json says only where the rules hold the rows and the tick. No two of the stills set side by side are equal pixel for pixel; "
         f"the still drawn at the row's end holds no row. THE WINDOW SHAKES while the row rises (the scene's own shake): how far it moved each row's picture is read from the floor under the row, laid on the same floor of the still at the row's end, and taken off every figure here "
         f"(the most in the wide window {max(max(abs(v) for xy in s['the_windows_shake_px'] for v in xy) for s in nw['wide']['stills'].values())} px, on the upright phone {max(max(abs(v) for xy in s['the_windows_shake_px'] for v in xy) for s in nw['phoneUpright']['stills'].values())} px). " + ' '.join(said(w) for w in WINDOWS)),
        ('NOT ON THIS SHEET, SAID', "THE RIDER'S FOOTPRINT (the clumps under the knight not laid while he passes, rising behind him): the game cannot show it today: when the tips of V3 hit the knight the rules raise no row at all (my mail to the lead of 9:42 AM MT; ordered of the lords' builder). "
         "It is held by tests/world/floors/raised.test.ts alone; no stand-in is shown for it (the lead's yes of 9:42 AM MT). A ROW THAT ENDS EARLY (a gate, a death): not ridden; held by the same test. A ROW DOWN THE SCREEN or slanted: the rules raise this wall across the gate's line, which lies across the screen here. "
         "THE FALLEN BLOCK and its heaps: its own sheet. THE iPAD and the sideways phone: not ordered for this sheet."),
        ('THE MARGINS', "Every panel is the still at 100 percent, not scaled, but the 200 percent row of the wide window, which is doubled (nearest px). THE RED TICKS over a panel stand at the ends of the two rows as the RULES hold them (each row's outer and inner end; fewer where the window cuts a row); in the stills of the rise the window's shake moves the picture a few px off them."),
        ('WHAT IS SEEN', seen),
    ]
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved."
    short = lambda what: [('THIS PAGE', what + " The faults, the legend and the proof stand on page 1. The pictures are the knights' painter's part (two takes, model gpt_image_2_6_flare, 2 made, 2 kept working, 0 approved); the laying is by code. "
                           f"The stills' tree {facts['tree']}, {holds}. Each still is drawn at the tick's end. The red ticks stand at the rows' ends as the rules hold them.")]

    def label(r, s):
        st = nw[r.win]['stills'][s]
        t = st['ticks_to_its_end']
        end = f"{t} before its end" if t > 0 else 'AT ITS END: THE ROW IS GONE' if t == 0 else f"{-t} after its end: THE ROW IS GONE"
        return f"Ticks: {st['ticks_since_it_came']} after it came, {end} (tick {st['drawn_at_tick']})"

    def strips(r, states):
        return [[(label(r, s), *r.strip(s))] for s in states]

    def near(r, states):
        (_, b, _, _), _ = r.ends()
        cols = (max(0, int(round(b - 2.6 * r.k))), int(round(b + 0.5 * r.k)))
        return [[(f"{nw[r.win]['stills'][s]['ticks_since_it_came']} ticks after it came", r.strip(s, ZOOM, cols)[0], []) for s in states]]

    w, u = rides['wide'], rides['phoneUpright']
    base = "Dusk Knight - Working - The pike row laid by the game on the lord's ward, main of T46 5c604899 with scene T48 0bea158a - thirty-third sheet"
    title = "Dusk Knight: land 1, THIRTY-THIRD SHEET: CASTELLAN VANE'S PIKE ROW LAID BY THE GAME ON THE LORD'S WARD, rising, standing and sinking, with its band under every body"
    pages = [
        ('MY FAULTS FIRST, THE LEGEND, AND THE WIDE WINDOW: THE ROW THAT STANDS AND ITS RISE', legend,
         [("WIDE 1920x1080: the two rows standing, 100 percent", [[(label(w, 'stands'), w.whole('stands', 5.6, 1.2), [])]]),
          ("WIDE 1920x1080: THE RISE, 100 percent", strips(w, ('rise+0', 'rise+1', 'rise+3', 'rise+6', 'rise+9')))]),
        ('THE WIDE WINDOW: THE SINKING, and the left row\'s inner end at 200 percent', short(f"{WINDOWS['wide']}: the sinking over the row's last ticks, and the left row's inner end through the rise at 200 percent (doubled, nearest px)."),
         [("WIDE 1920x1080: THE SINKING, 100 percent", strips(w, ('end-10', 'end-7', 'end-4', 'end-3', 'end-2', 'end'))),
          ("WIDE 1920x1080: the left row's inner end, 200 percent", near(w, ('rise+0', 'rise+3', 'rise+6', 'stands')))]),
        ('THE UPRIGHT PHONE: THE ROW THAT STANDS AND ITS RISE', short(f"{WINDOWS['phoneUpright']}: the two rows standing (the window cuts both), and the rise."),
         [("UPRIGHT PHONE 1179x2556: the two rows standing, 100 percent", [[(label(u, 'stands'), u.whole('stands', 5.2, 1.2), [])]]),
          ("UPRIGHT PHONE 1179x2556: THE RISE, 100 percent", strips(u, ('rise+0', 'rise+1', 'rise+3', 'rise+6', 'rise+9')))]),
        ('THE UPRIGHT PHONE: THE SINKING', short(f"{WINDOWS['phoneUpright']}: the sinking over the row's last ticks."),
         [("UPRIGHT PHONE 1179x2556: THE SINKING, 100 percent", strips(u, ('end-10', 'end-7', 'end-4', 'end-3', 'end-2', 'end')))]),
    ]
    for old in os.listdir(OUT):
        if 'thirty-third sheet' in old: os.remove(os.path.join(OUT, old))
    for i, (what, leg, blocks) in enumerate(pages):
        p25.page(f"{title}; page {i + 1} of {len(pages)}: {what}", under, leg, blocks, f"{base}, page {i + 1} of {len(pages)}", numbers, 0)
    with open(os.path.join(OUT, 'thirty-third-sheet.json'), 'w') as out:
        json.dump(numbers, out, indent=2); out.write('\n')
    for win in WINDOWS: print(said(win))


if __name__ == '__main__':
    main()
