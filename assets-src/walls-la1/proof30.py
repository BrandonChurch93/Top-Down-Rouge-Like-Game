"""The thirty-second sheet: A RAISED SOLID OF LAND 1 (a ridge, a pen, a pike row), A WORKING LOOK FROM KEPT PIECES AND
CODE (the lead's mail of Dec 5, 2026, 6:08 AM MT: "a raised solid (a ridge, a pen) is drawn as an item solid with the
look word barrier and wears a flat pale grey stand-in. Its painted look is yours: a sheet first, from kept pieces and
code, in the four windows at 100 percent on the palest and the darkest floor of land 1, your own list of faults first;
no take without my word; for T48."). NO TAKE WAS MADE. NOTHING OF IT IS IN THE GAME.
  python3 assets-src/walls-la1/proof30.py <main's full sha> "<a fresh eye would fault>" "<what is seen>"
Reads the stills of tests/world/floors/dev/barrier-still.mjs (out/work/floors/barrier/, FACTS.json). This script
changes no pixel of a still but the 300 percent panels' tripling (nearest pixel) and the JPEG's own loss (quality 92).
IT PROVES BEFORE IT WRITES, for each of the four windows on each of the two floors:
  - every still of the window and floor is one tick and one view, with no shake;
  - each still with something laid is not equal pixel for pixel to the still without (the picket, the picket tinted,
    the land's own ruin, the told lanes alone, the picket in its lanes, the other shapes); the tinted picket is not
    equal to the plain one, the picket in its lanes to the lanes alone nor to the picket alone;
  - THE PICKET IS READ BACK FROM THE DRAWN PICTURE (the px that differ from the still without it, laid with no shade):
    no px of it lies left or right of the solid the page laid (the capsule's two ends, by the rules' sizes), none
    lies under the solid's lower edge, and the way between the two rows is as clear as the plan's gap;
  - THE TWO FLOORS ARE READ ON THE STILLS: the strip under the left row is paler on the pale still than on the dark;
  - the picket's lightness against the floor under it, plain and tinted, on each floor;
  - how much of the picket the told lanes change (which says whether the marks lie over it or under it);
  - how long the land's own ruin picture is drawn on the same solid.
It writes proof/thirty-second-sheet.json beside the pages."""
import json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import proof25 as p25  # noqa: E402
import proof27 as p27  # noqa: E402
import ring_places as rp  # noqa: E402
from proof import OUT  # noqa: E402

STILLS = os.path.join(ROOT, 'out/work/floors/barrier')
MODEL = p25.MODEL
DIFFER = p25.DIFFER
ZOOM = 3
# The script's own: how near the solid's edge a px of the picket may lie and still count as inside it (the drawing's
# own soft edge), in px; the panels' reach about the knight, in L (left, right, up, down).
EDGE_PX = 2.0
STRIP = (8.5, 8.5, 1.55, 0.95)
SHAPES = (5.6, 5.6, 4.3, 3.9)
NEAR = (1.0, 1.0, 1.3, 0.7)
WINDOWS = {'wide': 'THE WIDE WINDOW 1920x1080', 'ipad': 'THE iPAD 2048x1536', 'phoneSideways': 'THE SIDEWAYS PHONE 2556x1179', 'phoneUpright': 'THE UPRIGHT PHONE 1179x2556'}
FLOORS = {'pale': 'THE PALEST FLOOR', 'dark': 'THE DARKEST FLOOR'}
LAID = ('wood', 'wood-noshade', 'iron', 'ruin', 'told-bare', 'told', 'shapes')


class Ride(p27.Ride):
    """The stills of one window on one floor, and where the two rows lie in them."""
    def __init__(self, facts, win, floor, strip):
        rows = [{**f, 'window': f"{f['window']}-{f['floor']}"} for f in facts if f['window'] == win and f['floor'] == floor]
        super().__init__(rows, f'{win}-{floor}')
        f = self.f
        assert abs(self.k - f['view']['pxPerL']) < 1e-6
        self.cx, self.cy = f['rider']['x'], f['rider']['y']
        self.pike = f['sizes']['pike']
        self.reach = strip['left_L']
        self.gap_half = self.reach - self.pike['longL']
        for g in self.rows.values(): assert g['sizes'] == f['sizes'] and g['place'] == f['place']
        # The four ends of the two solids and their line, in px of the still.
        self.ends = [self.px(self.cx + d, self.cy)[0] for d in (-self.reach, -self.gap_half, self.gap_half, self.reach)]
        self.line = self.px(self.cx, self.cy)[1]

    def strip(self, state, reach=STRIP, zoom=1, at=None):
        b = self.box(at or (self.cx, self.cy), reach)
        im = Image.fromarray(self.pic(state)[b[1]:b[3], b[0]:b[2]])
        ticks = [int(round(e - b[0])) for e in self.ends if b[0] <= e <= b[2] - 1] if at is None and zoom == 1 else []
        return (im if zoom == 1 else im.resize((im.width * zoom, im.height * zoom), Image.NEAREST)), ([(ticks, p25.RED, False)] if ticks else [])


def lum(px):
    return float(rp.luminance(px).mean())


def measure(r, strip):
    f, k = r.f, r.k
    W, H = f['width'], f['height']
    n = {'px_per_L': round(k, 3), 'level': f['level'], 'tick': f['rider']['tick'], 'clock_s': f['rider']['clockS'], 'knight': [round(f['rider']['x'], 3), round(f['rider']['y'], 3)],
         'place': f['place'], 'place_of_the_order': f['rank'], 'fight_at_the_still': f['rode']['fight'], 'view_L': [round(f['view']['w'], 3), round(f['view']['h'], 3)],
         'the_pages_row': {'long_L': r.pike['longL'], 'radius_L': r.pike['r'], 'gap_L': round(2 * r.gap_half, 4)}, 'a_painter_for_solid_barrier_before_the_pages': f['door']['before'],
         'stand_ins_of_the_scene': f['counts']['standIns'], 'differs_from_the_still_without': {}}
    for s in LAID:
        _, d = r.differ(s, 'bare')
        n['differs_from_the_still_without'][s] = d
    n['tinted_differs_from_plain_px'] = r.differ('iron', 'wood')[1]
    n['in_its_lanes_differs_from_the_lanes_alone_px'] = r.differ('told', 'told-bare')[1]
    n['in_its_lanes_differs_from_the_picket_alone_px'] = r.differ('told', 'wood')[1]
    for s in ('wood', 'wood-noshade', 'iron', 'told'):
        assert r.rows[s]['counts']['items'] == 2 and len(r.rows[s]['laid']['ids']) == 2, s
    n['stakes_laid'] = r.rows['wood']['counts']['blockPictures']
    assert r.rows['ruin']['counts']['items'] == 0 and r.rows['shapes']['counts']['items'] == 8

    # THE PICKET, READ BACK: what differs from the still without it, laid with no shade.
    mask, _ = r.differ('wood-noshade', 'bare')
    ys, xs = np.nonzero(mask)
    x0, x1, x2, x3 = r.ends
    left, right = xs < r.px(r.cx, r.cy)[0], xs >= r.px(r.cx, r.cy)[0]
    assert left.any() and right.any()
    lx0, lx1, rx0, rx1 = int(xs[left].min()), int(xs[left].max()) + 1, int(xs[right].min()), int(xs[right].max()) + 1
    assert lx0 >= max(0, x0) - EDGE_PX and lx1 <= x1 + EDGE_PX and rx0 >= x2 - EDGE_PX and rx1 <= min(W, x3) + EDGE_PX, (r.win, 'a px of the picket lies beyond an end of its solid', lx0, lx1, rx0, rx1, r.ends)
    low = int(ys.max()) + 1
    under = r.line + r.pike['r'] * k
    assert low <= under + EDGE_PX, (r.win, 'a px of the picket lies under its solid', low, under)
    top = int(ys.min())
    cut = {'left': x0 < 0, 'right': x3 > W}
    n['picket_read_back'] = {
        'px_of_the_picket': int(mask.sum()),
        'left_row_px': [lx0, lx1], 'left_solid_px': [round(x0, 1), round(x1, 1)], 'right_row_px': [rx0, rx1], 'right_solid_px': [round(x2, 1), round(x3, 1)],
        'the_window_cuts_the_row': cut,
        'left_row_drawn_L': round((lx1 - lx0) / k, 3), 'right_row_drawn_L': round((rx1 - rx0) / k, 3), 'the_solid_long_L': r.pike['longL'],
        'clear_way_between_the_rows_px': rx0 - lx1, 'clear_way_L': round((rx0 - lx1) / k, 3), 'the_plans_gap_L': round(2 * r.gap_half, 4),
        'lowest_px_under_the_line_L': round((low - r.line) / k, 3), 'the_solids_lower_edge_L': r.pike['r'],
        'highest_px_over_the_line_L': round((r.line - top) / k, 3), 'the_solids_upper_edge_L': r.pike['r'],
    }
    assert rx0 - lx1 >= 2 * r.gap_half * k - 2 * EDGE_PX, (r.win, 'the way between the rows is narrower than the gap')

    # THE FLOOR, READ ON THE STILL WITHOUT: the strip the left row stands on (what of it the window shows).
    bare = r.pic('bare')
    c0, c1 = max(0, int(round(x0))), int(round(x1))
    r0, r1 = max(0, int(round(r.line - strip['up_L'] * k))), min(H, int(round(r.line + strip['down_L'] * k)))
    n['floor_under_the_left_row'] = {'lightness': round(lum(bare[r0:r1, c0:c1]), 5), 'box_px': [c0, r0, c1, r1], 'by_the_map': f['place']['lightness']}

    # THE PICKET AGAINST ITS FLOOR: the same px with it and without, plain and tinted.
    def against(state):
        a, b = lum(r.pic(state)[mask]), lum(bare[mask])
        return {'the_pickets_px': round(a, 5), 'the_floor_at_them': round(b, 5), 'contrast': round((max(a, b) + 0.05) / (min(a, b) + 0.05), 3), 'darker_than_the_floor': a < b}
    n['against_the_floor'] = {'plain': against('wood-noshade'), 'tinted': against('iron')}

    # THE TOLD LANES: how much of the picket's own px they change.
    told = (np.abs(r.pic('told').astype(np.int16) - r.pic('wood').astype(np.int16)).max(axis=2) > DIFFER) & mask
    n['told_lanes'] = {'the_pages_lanes': r.rows['told']['lanes'], 'marks_laid': r.rows['told']['laid']['marks'], 'of_the_pickets_px_changed_by_the_lanes': int(told.sum()), 'share_changed': round(int(told.sum()) / int(mask.sum()), 4)}
    assert r.rows['told']['laid']['marks'] == 2 and r.rows['told-bare']['laid']['marks'] == 2

    # THE LAND'S OWN RUIN on the same solid (the game's painter of the class `long`).
    ruin, _ = r.differ('ruin', 'bare')
    ry, rx = np.nonzero(ruin)
    lft = rx < r.px(r.cx, r.cy)[0]
    if lft.any() and not cut['left']:
        a, b = int(rx[lft].min()), int(rx[lft].max()) + 1
        n['the_lands_ruin_on_the_left_solid'] = {'drawn_px': [a, b], 'drawn_L': round((b - a) / k, 3), 'the_solid_long_L': r.pike['longL'], 'share_of_the_solids_length': round((b - a) / k / r.pike['longL'], 3)}
    return n


def main():
    main_sha, fault, seen = sys.argv[1], sys.argv[2], sys.argv[3]
    facts = json.load(open(os.path.join(STILLS, 'FACTS.json')))
    places = json.load(open(os.path.join(STILLS, 'places.json')))
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    assert p25.git('merge-base', '--is-ancestor', main_sha, 'HEAD').returncode == 0, 'the tree does not hold the main named'
    assert p25.git('merge-base', '--is-ancestor', main_sha, facts['tree']).returncode == 0, "the stills' tree does not hold the main named"
    moved = p25.git('diff', '--name-only', facts['tree'], here, '--', 'src', 'assets-src', 'pipeline').stdout.split()
    moved = [m for m in moved if not m.startswith('assets-src/walls-la1/proof') and not m.startswith('assets-src/walls-la1/barrier') and m not in ('assets-src/walls-la1/RECIPE.md',)]
    assert not moved, moved
    # The floor's painter and its pictures are as they were when the whole floor was drawn for the places.
    floor_moved = p25.git('diff', '--name-only', places['map_tree'], here, '--', 'src/world/floors', 'assets-src/floor-la1', 'assets-src/props-la1').stdout.split()
    assert all(m in ('src/world/floors/index.ts', 'src/world/floors/look.ts', 'src/world/floors/ring-wall.ts') for m in floor_moved), floor_moved
    short = main_sha[:8]
    strip = facts['strip']
    numbers = {'made': 'python3 assets-src/walls-la1/proof30.py', 'tree': here, 'stills_tree': facts['tree'], 'main': main_sha, 'browser': facts['browser'], 'drawing': facts['drawing'], 'stills_made': facts['made'], 'alpha': facts['alpha'], 'seed': facts['seed'],
               'places_made': facts['placesMade'], 'the_floors_map_tree': facts['mapTree'], 'places_read': places['places_read'], 'the_ground_whole_lightness': places['ground_mean'], 'strip': strip, 'differ_over': DIFFER, 'edge_px': EDGE_PX, 'way': facts['way'],
               'windows': {}, 'pages': [], 'fault': fault, 'seen': seen}
    rides = {}
    for win in WINDOWS:
        numbers['windows'][win] = {}
        for floor in FLOORS:
            rides[win, floor] = Ride(facts['facts'], win, floor, strip)
            numbers['windows'][win][floor] = measure(rides[win, floor], strip)
        p, d = (numbers['windows'][win][fl]['floor_under_the_left_row']['lightness'] for fl in ('pale', 'dark'))
        assert p > d, (win, 'the pale floor is not paler than the dark on the stills', p, d)
    nw = numbers['windows']
    look = open(os.path.join(ROOT, 'tests/world/floors/dev/barrier-look.ts')).read()
    import re
    picks = re.search(r"export const RAISED = \{ (pitchShare: ([0-9.]+), rowsApartL: ([0-9.]+), iron: (0x[0-9a-f]+)) \} as const;", look)
    assert picks, 'the look\'s values are not where the legend reads them'
    numbers['the_looks_picks'] = picks.group(1)

    def said(win):
        out = []
        for floor in FLOORS:
            n = nw[win][floor]; b = n['picket_read_back']; a = n['against_the_floor']; t = n['told_lanes']; fl = n['floor_under_the_left_row']
            cutw = ' (the window cuts both rows)' if b['the_window_cuts_the_row']['left'] and b['the_window_cuts_the_row']['right'] else ' (the window cuts a row)' if b['the_window_cuts_the_row']['left'] or b['the_window_cuts_the_row']['right'] else ''
            ruin = n.get('the_lands_ruin_on_the_left_solid')
            out.append(f"{FLOORS[floor]} (the place {n['place']['x']}, {n['place']['y']}, place {n['place_of_the_order']} of its order, the first free of the level's solids; tick {n['tick']}): the floor under the left row reads {fl['lightness']} on the still; "
                       f"{n['stakes_laid']} stakes laid in the two rows; the left row is drawn {b['left_row_drawn_L']} L long and the right {b['right_row_drawn_L']} L{cutw}, the solid {b['the_solid_long_L']} L; the way between them is {b['clear_way_between_the_rows_px']} px = {b['clear_way_L']} L clear, the plan's gap {b['the_plans_gap_L']} L; "
                       f"its lowest px lies {b['lowest_px_under_the_line_L']} L under the rows' line (the solid's edge {b['the_solids_lower_edge_L']} L) and its highest {b['highest_px_over_the_line_L']} L over it (the solid's edge {b['the_solids_upper_edge_L']} L); "
                       f"the picket's px read {a['plain']['the_pickets_px']} plain and {a['tinted']['the_pickets_px']} tinted, the floor at them {a['plain']['the_floor_at_them']} (contrast {a['plain']['contrast']} plain, {a['tinted']['contrast']} tinted); "
                       f"the told lanes change {t['share_changed']} of the picket's px" + (f"; the land's own ruin is drawn {ruin['drawn_L']} L long on the same solid ({ruin['share_of_the_solids_length']} of its length)" if ruin else ''))
        return f"{nw[win]['pale']['px_per_L']} px a L, the view {nw[win]['pale']['view_L'][0]} L by {nw[win]['pale']['view_L'][1]} L. " + '. '.join(out)

    for win in WINDOWS:
        for floor in FLOORS: assert nw[win][floor]['told_lanes']['share_changed'] > 0.5, (win, floor)
    pk = rides['wide', 'pale'].pike
    w = facts['way']
    legend = [
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
        ('WHAT THIS IS', "NOTHING OF THIS IS IN THE GAME AND NO TAKE WAS MADE. The lead's mail of Dec 5, 2026, 6:08 AM MT: \"a raised solid (a ridge, a pen) is drawn as an item solid with the look word barrier and wears a flat pale grey stand-in. Its painted look is yours: a sheet first, from kept pieces and code, in the four windows at 100 percent on the palest and the darkest floor of land 1, your own list of faults first; no take without my word; for T48.\" "
         "WHAT RAISES ONE IN LAND 1 (read in src/sim, STATED): the Battlement Gargoyle's fallen block, a ROUND barrier (src/sim/boss/skylord.ts, `raiseBlock`), whose look is the chunk of the thirty-first sheet (it lies among the other shapes on the last pages); and CASTELLAN VANE'S PIKE WALL, two LONG barriers (src/sim/boss/lords/vane.ts l.69; frame.ts l.485 to l.493, a capsule). "
         "The Sand Ridge is land 4's rule (src/sim/enemies/ridges.ts) and no rule of land 1 raises a pen. The item tells a painter a place, a radius and a half spine and NOT who raised it (the scene's builder, T47, STATED), so ONE look answers for every long raised solid of the land, and for the round one where the block's is not given."),
        ("THE PLAN'S WORDS for the long one (game-plan/ENEMIES-lords.md, V3 Pike Wall)", "l.85: \"Draw a broken diameter across the gate-to-back axis, leaving a 2.1 L gap at the center.\" l.86, the tell: \"Stampede lane silhouette, two 0.8 L wide segments\", \"short iron teeth ticking upward\", sound \"chain ratchet, then stone crack\". l.87: \"stone seams part; tips break through; the row locks. Upright pikes block but do not hurt.\" "
         "\"If the rider occupies a pike segment as it locks, do not move or pin the rider: that segment stays non-solid to the rider until they leave its footprint once.\" l.90: \"Paint a separate pike row rising, standing and sinking; the safe gap has no pike silhouettes.\" l.91: \"use the clean middle if crossing the yard to punish Vane.\" "
         f"THE RULES: each row a capsule from half the gap out to the rim of the lord's ring, {pk['longL']} L long end to end and {round(2 * pk['r'], 4)} L wide (the page reads both as the rules do: blockDev.raisedSizes)."),
        ('THE LOOK, AND WHAT IS A TAKE AND WHAT IS BY CODE', f"NO NEW PICTURE. A PICKET AS DEEP AS THE SOLID: the twelve sharpened stakes of the ring's wall (TAKE 7 OF THE WALLS, generated, model {MODEL}: assets-src/walls-la1/original/ring_stakes_t1.png, the tool's file untouched; 1 made, 1 kept as a WORKING picture, 0 approved; cut by assets-src/walls-la1/ring.py into `ring_stake_0` to `ring_stake_11` of land 1's pack, which the game holds today for the ring's wall: no frame more for the pack). "
         "BY CODE (tests/world/floors/dev/barrier-look.ts, a dev file; PICKS, look values the plan does not name: `" + picks.group(1) + f"`): each stake upright at its picture's own size, never scaled or turned; their feet on a lattice of the screen that fills the solid's footprint and no more (rows across the screen at most {picks.group(3)} L apart; the feet of a row at least {picks.group(2)} stake widths apart, the step let out until the first and the last stake of the row nearest the solid's middle stand on the solid's two ends; each row half a step on from the last, so a stake stands behind a gap); a foot is kept where it stands inside the capsule the rules block by, the widest stake's reach in from its edge, so no picture's side passes the solid's; "
         "which of the twelve a foot wears is read from the solid's id and the foot's two counts (no chance, the same in every picture); under each stake the ring wall's own contact shade (src/world/floors/look.ts, RING_WALL.shade); what stands lower on the screen is laid later. TINTED: the same pictures multiplied by one cold grey (" + picks.group(4) + "), a look of dark iron. "
         "RISING (the last pages): each stake at a share of its height on its own foot, as the ring's wall rises today, which is a squash. The walls' takes stand at 11 made, 11 kept as working pictures, 0 approved."),
        ('THE RIDE, THE TWO FLOORS AND THE STAND-INS', f"The tree {here}, which holds main {main_sha} (T46 landed); the stills were made on the tree {facts['tree']} with the dev files of this sheet beside it (tests/world/floors/dev/barrier-still.mjs): the build's own scene on a dev page, each picture drawn at the whole tick (alpha {facts['alpha']}) after the scene was ticked with that state, not by window.game.draw(); {facts['browser']}, {facts['drawing']}. "
         f"THE STILLS RIDE NO COMMITTED REPLAY: the page's own ride of the real rules, seed {facts['seed']}, the cap row `computer`, level {nw['wide']['pale']['level']} (the Walled Courtyard), the knight kept alive by the rules' own test switch; he rides to the place and stands; no fight had begun. "
         f"THE TWO FLOORS: assets-src/walls-la1/barrier_places.py read the whole drawn floor of that level (the map of ring-still.mjs --map; the floor's painter and pictures are as they were then, checked by git) at {places['places_read']} places and ordered them by the lightness (relative luminance, 0 to 1) of the strip the left row and its half of the gap lie on; the whole ground reads {places['ground_mean']}. The still's script took the first place of each order with no solid of the level in the strip. "
         "NOT READ: the Open Field's and the Bridge's floor. The right row lies on what floor is there. "
         "STAND-INS, read back from the drawn picture: THE SCENE OF THIS TREE LISTS NO BARRIER OF THE FIELD (the scene's hand-in for T47 does, STATED; it is not in this tree), so the scene is shown a COPY of the state whose list of solids holds, at each place, a capsule of the class `barrier` of the rules' sizes; the scene lists it as an item `solid` of the look `barrier`, and the page's painter draws it. The copy holds no enemy and no fight. The rules' state is not touched. "
         f"THE TOLD LANES are stand-ins too: two hazards in their tell, half told ({w['tellTicks']} ticks before and after), each a box of the mark word `stampede` as long and as wide as its row, as the rules tell a Pike Wall (vane.ts l.49); THE GAME'S OWN PAINTER OF THE MARKS draws them. "
         "THE FLAT PALE GREY STAND-IN of the scene's T47 is NOT on this sheet: it is not in this tree; it stands beside the look on the next sheet, on the main that holds T47. THE LAND'S OWN RUIN: the same capsule as a solid of the land's class `long`, drawn by the game's own painter, for the eye."),
        ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG)', f"A px is the picket's where the still with it (laid with no shade) differs from the still without by more than {DIFFER} of 255 in a channel. On every window and floor: each still with something laid is not equal pixel for pixel to the still without; the tinted picket is not equal to the plain one; "
         f"no px of the picket lies beyond an end of its solid or under its lower edge (within {EDGE_PX} px); the way between the rows is not narrower than the plan's gap; the strip under the left row is paler on the pale still than on the dark. " + ' '.join(f"{WINDOWS[win]}: {said(win)}." for win in WINDOWS)),
        ('WHAT THE BUILD NEEDS, AND WHAT STANDS OPEN, each with my PICK', "(1) WHICH LOOK: PICK the picket TINTED to dark iron for a long raised solid of land 1. Plain, it is the ring's own wall standing inside the ring; tinted, it is told from the wall and is nearer the plan's \"iron teeth\". "
         "(2) A TAKE, only on the lead's word: PICK yes, ONE take: a row of IRON PIKES that break through parted paving seams (the plan's l.86 and l.87), cut into single pikes and laid by this same code; the stakes are thick wooden posts and no pike. Until then the tinted picket. "
         "(3) THE ROUND ONE: PICK the fallen chunk of the thirty-first sheet for every round raised solid of land 1 (the gargoyle's block is the only one). "
         "(4) RISING AND SINKING: the plan asks for both; the item today says nothing of either (STATED from the scene's T47). ASK for T48, of the scene's builder: the tick the barrier was raised and the tick it ends, as the ring's wall has its rise. PICK until a take: the squash of the ring's wall, said as a fault. "
         "(5) AMONG THE BODIES: on this tree a raised solid is drawn flat, under every mark and body (measured: the told lanes change most of the picket's px). The scene's T47 lists it among the bodies by ONE ground anchor, its middle (STATED): right for a row across the screen; a row that runs down or aslant the screen would then stand whole before or behind a knight beside one of its ends. Land 1's rows run across the screen. PICK: leave it; say it again when a land's rows run another way. "
         "(6) THE RIDER INSIDE A ROW AS IT LOCKS (the plan's l.87): the row stays open to him until he leaves it. PICK: the stakes within his round are not laid until then; it needs that fact on the item (ASK for T48: the barrier's `passUntilClear` state). NOT ON THIS SHEET. "
         "(7) OTHER LANDS: this look is land 1's; a Sand Ridge (land 4) and the other lords' raised things are their own lands' pictures, not built here."),
        ('THE MARGINS', "100 percent panels are the still, not scaled; 300 percent panels are tripled, nearest px. THE RED TICKS over a strip stand at the ends of the two solids as the rules hold them (each row's outer and inner end; where the window cuts a row its outer end has no tick): the picket must lie between a pair, and between the two inner ticks is the gap."),
        ('WHAT IS SEEN', seen),
    ]
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved. Nothing of this is built into the game. No take was made for this sheet."
    short_legend = lambda what: [('THIS PAGE', what + f" The faults, the legend, the plan's words and the proof stand on page 1. NOTHING OF THIS IS IN THE GAME; NO TAKE WAS MADE: the stakes are take 7 of the walls (model {MODEL}; 1 made, 1 kept WORKING, 0 approved), laid by code. The solids and the told lanes are STAND-INS of the dev page, read back from the drawn picture. The tree {here} holds main {main_sha}; the stills ride no committed replay (the page's own ride, seed {facts['seed']}). "
                                  "100 percent panels are the still, not scaled. The red ticks over a strip stand at the ends of the two solids as the rules hold them.")]

    def rows_of(win, floor):
        r = rides[win, floor]
        n = nw[win][floor]
        lab = lambda s: f"{s}"
        states = (('bare', f"the floor alone (it reads {n['floor_under_the_left_row']['lightness']} under the left row)"), ('wood', 'THE PICKET, plain: two rows and the gap, the knight in the gap'), ('iron', 'THE PICKET TINTED to dark iron (my pick)'),
                  ('told', 'in the tell of its two lanes (stand-ins): on this tree the marks lie over it'), ('ruin', "for the eye: the same two solids as the land's own ruin (the game's painter of a long solid)"))
        return (f"{WINDOWS[win]}, {FLOORS[floor]}, 100 percent ({n['px_per_L']} px a L)", [[(lab(label), *r.strip(state))] for state, label in states])

    def near_of(win):
        out = []
        for floor in FLOORS:
            r = rides[win, floor]
            at = (r.cx - r.gap_half - 1.0, r.cy)
            out.append([(f"{FLOORS[floor].lower()}: plain, 300 percent", r.strip('wood', NEAR, ZOOM, at)[0], []), ('tinted, 300 percent', r.strip('iron', NEAR, ZOOM, at)[0], []), ('in its lane, 300 percent', r.strip('told', NEAR, ZOOM, at)[0], [])])
        return (f"THE LEFT ROW'S INNER END, {WINDOWS[win]}, 300 percent", out)

    def shapes_of(win):
        return (f"{WINDOWS[win]}: THE OTHER SHAPES, 100 percent; left the palest floor, right the darkest",
                [[(FLOORS[floor].lower(), rides[win, floor].strip('shapes', SHAPES, 1, (rides[win, floor].cx, rides[win, floor].cy))[0], []) for floor in FLOORS]])

    base = f"Dusk Knight - Working - A raised solid of land 1 as a picket of the ring's stakes, a working look by code, no take, the tree holds main {short} - thirty-second sheet"
    title = "Dusk Knight: land 1, THIRTY-SECOND SHEET: A RAISED SOLID (a pike row, a ridge, a pen) AS A PICKET OF THE RING'S STAKES, a working look from kept pieces and code, no take, nothing built into the game; the tree holds main " + short
    # A page of JPEG at quality 92 holds under 3,000,000 B: the grass is costly, so a page holds about ten strips.
    pages = [('MY FAULTS FIRST, THE LEGEND, AND THE WIDE WINDOW ON THE PALEST FLOOR', legend, [rows_of('wide', 'pale')]),
             ('THE WIDE WINDOW ON THE DARKEST FLOOR, and both at 300 percent', short_legend(f"{WINDOWS['wide']}: the two rows of a Pike Wall on the darkest floor, and the left row's inner end on both floors at 300 percent (tripled, nearest px)."), [rows_of('wide', 'dark'), near_of('wide')])]
    for win in ('ipad', 'phoneSideways'):
        for floor in FLOORS:
            pages.append((f"{WINDOWS[win]}, {FLOORS[floor]}", short_legend(f"{WINDOWS[win]}: the two rows of a Pike Wall on {FLOORS[floor].lower()}."), [rows_of(win, floor)]))
    pages.append((WINDOWS['phoneUpright'], short_legend(f"{WINDOWS['phoneUpright']}: the two rows of a Pike Wall on the palest and the darkest floor; the window cuts both rows."), [rows_of('phoneUpright', 'pale'), rows_of('phoneUpright', 'dark')]))
    pages.append(('THE OTHER SHAPES AND A ROW RISING, the wide window and the upright phone', short_legend('The other shapes one look must answer for, and a row rising, on both floors, in the widest and the narrowest window (the iPad and the sideways phone are not on this page: NOT SHOWN). ON EACH PICTURE: top, four short rows at ' + ', '.join(str(s) for s in w['rise']['shares']) + " of their height (rising); left, a row down the screen; under the knight, a row aslant; right, a ridge's size (one row deep) and the fallen chunk (the round one)."), [shapes_of('wide'), shapes_of('phoneUpright')]))
    for old in os.listdir(OUT):
        if 'thirty-second sheet' in old: os.remove(os.path.join(OUT, old))
    for i, (what, leg, blocks) in enumerate(pages):
        p25.page(f"{title}; page {i + 1} of {len(pages)}: {what}", under, leg, blocks, f"{base}, page {i + 1} of {len(pages)}", numbers, 0)
    with open(os.path.join(OUT, 'thirty-second-sheet.json'), 'w') as out:
        json.dump(numbers, out, indent=2); out.write('\n')
    for win in WINDOWS: print(win, said(win))


if __name__ == '__main__':
    main()
