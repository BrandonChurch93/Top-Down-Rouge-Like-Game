"""The ninth sheet: the Bridge (levels 5 and 8) as the game lays it today, and ONE take of its look (the lead's mails
of Dec 4, 2026: 9:13 AM MT, (d) "one take of its look to me before any cut, beside a still of what the game lays
there today"; 9:36 AM MT, "the still of today first").
  python3 assets-src/walls-la1/proof8.py <stills, upper wall> <stills, lower wall> "<the tree, in words>" [<the upper
      wall's wide still made on a tree WITHOUT the scene's fill>]
With the fourth folder it proves the plain wall too: the rows of that still, from its first, that are wholly of the two
colours of WALL_LOOK.plain (read from src/world/floors/look.ts), and that it differs from the still with the fill.
It also writes the whole pictures of the mail beside the sheet (JPEG of the sheet's quality).
Both folders are made by tests/world/floors/dev/walls-still.mjs --bridge --along A --own-view (and --lower): the
rules' own run on the first land's first Bridge, the page's own rider (no committed replay), the run's own view.
This script changes no pixel of a still or of the take but the small whole still's scaling (named on it) and the
JPEG's own loss (quality 92). NOTHING IS CUT FROM THE TAKE: it is laid on the sheet as the tool gave it.
It PROVES before it writes, on the DRAWN pictures alone:
  - in each window the stand-ins still and the still `in the game` are not equal pixel for pixel;
  - on each still `in the game`: the columns of the painted gate's iron in the wall's band, and their place along the
    Bridge in L by the view the still was drawn in (FACTS.json); the iron drawn in the columns where the rules hold
    a gate (src/sim/field/maps.ts, gatesOf: the settings read by name); it stops unless a painted gate is found;
  - the take against the still it was made over: its size; the still scaled to that size is not equal to it pixel
    for pixel; how far the two lie apart in the band of the wall and past it, and in the field under it; the share
    of water in the band past the wall, in both; the wall's first and last row of stone as a share of the height,
    in both. The gate's place on the take is not measured.
It writes proof/ninth-sheet.json beside the sheet."""
import json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import make  # noqa: E402
sys.path.insert(0, HERE)
import proof7 as p7  # noqa: E402
sys.path.insert(0, HERE)
from proof import font, wrap, OUT, MODEL  # noqa: E402

PAPER, INK, DIM, RED = p7.PAPER, p7.INK, p7.DIM, p7.RED
ROOT = make.ROOT
TAKE = os.path.join(HERE, 'original', 'bridge_look_t1.png')
INPUT = os.path.join(HERE, 'prompts', 'take5_input_still.png')
PROMPT = 'assets-src/walls-la1/prompts/take5_bridge_look.txt'
SPACING = 'bridge_escape_gate_spacing_L'   # game-plan/BALANCE-feel.md l.307
GATE = 'escape_gate_width_L'               # the same line
RUN = make.RUN_SETTING if hasattr(make, 'RUN_SETTING') else 'courtyard_size_L'
TOP_SHARE = 0.4815      # the share of a wide picture's height shown of the upper wall's still and of the take
LOW_ROWS = 320          # rows of the wide lower still shown, from its last row up
UP_BANDS = ((60, 470), (2226, 2556))   # the upright still's two bands at 100 percent: the upper and the lower wall
SMALL = 0.3             # the upright still whole, scaled
GATE_GAP_PX = 14        # iron columns nearer than this are one gate
IRON_BLACK = 40         # iron's blue is over this
IRON_COL_PX = 8         # a column holds iron when this many px of the wall's band are iron
BAND_OVER_L, BAND_UNDER_L = 2.2, 1.2   # the wall's band on a still: this far over and under the bound's line
STONE_ROW = 0.35        # a row is the wall's when this share of it is stone
TAKES = ('Takes of the map wall of land 1: 5 made (4 of the Courtyard, kept as working pictures; this one of the Bridge\'s look, kept as a reference alone), '
         '0 approved; the tripwire of 12 takes for a piece with no kept picture (Decision 132) is far off')


def setting(name):
    return make.setting(name)


def classes(a):
    a = a.astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mx, mn = a.max(axis=2), a.min(axis=2)
    grass = (g > b + 30) & (g >= r - 25) & (mx > 70)
    stone = (mx - mn < 70) & (mx > 95) & (r >= b) & ~(g > r + 12) & ~grass
    water = (b >= r + 6) & (g >= r) & (mx < 110)
    return grass, stone, water


def iron(a):
    """The working gate's iron on a still: the seventh sheet's rule (blue over red, dark), and blue no less than green
    and not black, so that the meadow's shade past the wall is not taken for it."""
    return p7.iron(a) & (a[..., 2] >= a[..., 1]) & (a[..., 2] > IRON_BLACK)


def gate_columns(a, row, ppl):
    """The widest run of iron columns in the wall's band of a still (its array), as (first, last)."""
    lo, hi = max(0, int(row - BAND_OVER_L * ppl)), min(a.shape[0], int(row + BAND_UNDER_L * ppl))
    cols = iron(a[lo:hi].astype(int)).sum(axis=0)
    k = np.where(cols >= IRON_COL_PX)[0]
    if not len(k): return None, cols, (lo, hi)
    runs, start, prev = [], k[0], k[0]
    for c in k[1:]:
        if c - prev > GATE_GAP_PX: runs.append((start, prev)); start = c
        prev = c
    runs.append((start, prev))
    runs.sort(key=lambda t: t[0] - t[1])
    return runs[0], cols, (lo, hi)


def wall_rows(a, upto):
    """The first and the last row, over the first `upto` rows, whose share of stone is the wall's."""
    _, stone, _ = classes(a[:upto])
    rows = np.where(stone.mean(axis=1) >= STONE_ROW)[0]
    return int(rows.min()), int(rows.max())


def bracket(d, x0, x1, y, label, colour, size=15, lift=0):
    """A named span over a panel: from column x0 to x1, its ends dropped to the panel's first row at y."""
    top = y - 9 - lift
    d.line([(x0, y - 1), (x0, top), (x1, top), (x1, y - 1)], fill=colour, width=2)
    f = font(size, True)
    tw = d.textlength(label, font=f)
    d.text((min(max((x0 + x1) / 2 - tw / 2, 4), d.im.size[0] - tw - 4), top - size - 6), label, font=f, fill=colour)


def main():
    up_dir, low_dir, tree_words = sys.argv[1], sys.argv[2], sys.argv[3]
    facts = {'upper': json.load(open(os.path.join(up_dir, 'FACTS.json'))), 'lower': json.load(open(os.path.join(low_dir, 'FACTS.json')))}
    assert facts['upper']['tree'] == facts['lower']['tree'], 'the two folders are of two trees'
    spacing, gate_l, run_l = setting(SPACING), setting(GATE), setting(RUN)
    numbers = {'made': 'python3 assets-src/walls-la1/proof8.py', 'tree': facts['upper']['tree'], 'tree_words': tree_words, 'browser': facts['upper']['browser'], 'drawing': facts['upper']['drawing'],
               'stills_made': {k: v['made'] for k, v in facts.items()}, 'settings': {SPACING: spacing, GATE: gate_l, RUN: run_l}, 'stills': {}}
    pics = {}
    for wall, folder in (('upper', up_dir), ('lower', low_dir)):
        for win in p7.WINDOWS:
            rows = {s['kind']: s for s in facts[wall]['stills'] if s['window'] == win}
            S = Image.open(os.path.join(folder, os.path.basename(rows['stand-ins']['file']))).convert('RGB')
            G = Image.open(os.path.join(folder, os.path.basename(rows['in the game']['file']))).convert('RGB')
            assert S.size == G.size
            n_differ = int(p7.differ(S, G).sum())
            assert n_differ > 0, f'{wall} {win}: the stand-ins still and the still in the game are equal pixel for pixel'
            f = rows['in the game']
            v, b = f['view'], f['bounds']
            a = np.asarray(G)
            ppl = G.width / v['w']
            left, top = v['x'] - v['w'] / 2, v['y'] - v['h'] / 2
            bound = b['y1'] if wall == 'lower' else b['y0']
            row = int(round((bound - top) * ppl))
            found, cols, band = gate_columns(a, row, ppl)
            assert found is not None, f'{wall} {win}: no painted gate is found in the wall\'s band'
            # the rules' gates in the view (maps.ts l.224 to l.257: the north wall at every whole spacing, the south half a spacing on)
            first = 0.0 if wall == 'upper' else spacing / 2
            ruled = []
            k = int(np.floor((left - first) / spacing)) - 1
            while first + k * spacing - gate_l / 2 < left + v['w']:
                mid = first + k * spacing
                if mid + gate_l / 2 > left:
                    c0, c1 = int(round((mid - gate_l / 2 - left) * ppl)), int(round((mid + gate_l / 2 - left) * ppl))
                    seen0, seen1 = max(0, c0), min(G.width, c1)
                    ruled.append({'id': f"{'N' if wall == 'upper' else 'S'}{k}", 'middle_L': mid, 'columns_px': [c0, c1], 'whole_in_the_view': c0 >= 0 and c1 <= G.width,
                                  'iron_columns_drawn_there': int((cols[seen0:seen1] >= IRON_COL_PX).sum())})
                k += 1
            painted = {'columns_px': [int(found[0]), int(found[1])], 'wide_px': int(found[1] - found[0] + 1), 'wide_L': round((found[1] - found[0] + 1) / ppl, 3),
                       'from_L': round(left + found[0] / ppl, 2), 'to_L': round(left + (found[1] + 1) / ppl, 2)}
            numbers['stills'][f'{wall} {win}'] = {'file': os.path.basename(f['file']), 'sha256': f['sha256'], 'size': [G.width, G.height], 'level': f['level'], 'seed': f['seed'], 'tick': f['tick'], 'view': v, 'px_per_L': round(ppl, 3),
                                                  'bound_row_px': row, 'band_rows_px': list(band), 'px_that_differ_from_the_stand_ins_still': n_differ, 'stand_ins': f['standInIds'],
                                                  'painted_gate': painted, 'rules_gates_in_the_view': ruled}
            pics[(wall, win)] = G
    # ---- the take against the still it was made over
    T = Image.open(TAKE).convert('RGB')
    I = Image.open(INPUT).convert('RGB')
    assert make.sha(INPUT) == numbers['stills']['upper wide']['sha256'], 'the take\'s input is not the upper wall\'s wide still of this folder'
    Is = I.resize(T.size, Image.LANCZOS)
    ta, ia = np.asarray(T), np.asarray(Is)
    apart = np.abs(ta.astype(int) - ia.astype(int)).mean(axis=2)
    assert (apart > 0).any(), 'the take equals the still it was made over'
    ti = numbers['stills']['upper wide']
    foot = ti['bound_row_px'] / I.height
    band_rows, field_rows = int(foot * T.height), int((foot + 0.04) * T.height)
    upto_t, upto_i = int(T.height * 0.36), int(I.height * 0.36)
    tw0, tw1 = wall_rows(ta, upto_t)
    iw0, iw1 = wall_rows(np.asarray(I), upto_i)
    water_t = float(classes(ta[:tw0])[2].mean())
    water_i = float(classes(np.asarray(I)[:iw0])[2].mean())
    numbers['take'] = {'file': 'assets-src/walls-la1/original/bridge_look_t1.png', 'sha256': make.sha(TAKE), 'size': [T.width, T.height], 'model': MODEL, 'prompt': PROMPT,
                       'input': 'assets-src/walls-la1/prompts/take5_input_still.png', 'input_size': [I.width, I.height],
                       'mean_apart_per_channel_in_the_band_of_the_wall_and_past_it': round(float(apart[:band_rows].mean()), 2),
                       'mean_apart_per_channel_in_the_field_under_it': round(float(apart[field_rows:].mean()), 2),
                       'px_not_equal_to_the_still_scaled': int((apart > 0).sum()), 'px': T.width * T.height,
                       'water_share_past_the_wall': {'take': round(water_t, 3), 'today': round(water_i, 3)},
                       'wall_rows_share_of_height': {'take': [round(tw0 / T.height, 4), round(tw1 / T.height, 4)], 'today': [round(iw0 / I.height, 4), round(iw1 / I.height, 4)]},
                       'wall_deep_L': {'take': round((tw1 - tw0 + 1) / T.height * ti['view']['h'], 2), 'today': round((iw1 - iw0 + 1) / I.height * ti['view']['h'], 2)},
                       'gate': 'NOT MEASURED on the take: its bars are a grey of no hue of their own, no rule of colour finds them'}
    tk = numbers['take']

    # ---- the sheet
    pad, gap = 40, 30
    Wd = pics[('upper', 'wide')].width
    W = Wd + 2 * pad
    text_w = W - 2 * pad
    uw, lw, lu = numbers['stills']['upper wide'], numbers['stills']['lower wide'], numbers['stills']['lower phoneUpright']
    pg = uw['painted_gate']
    title = 'DUSK KNIGHT - THE BRIDGE (levels 5 and 8 of land 1): what the game lays there today, and ONE take of its look'
    under = ('NINTH SHEET. WORKING, NOT APPROVED. The take is a look alone: nothing is cut from it, nothing of it is in a pack or in the game, and nothing is cut before the lead\'s word. '
             'What stands on the Bridge today is the Courtyard\'s working wall, laid there by the painter for want of a look of its own.')
    def says(g):
        return ', '.join(f"{r['id']} at {r['middle_L']:g} L ({'whole' if r['whole_in_the_view'] else 'in part'} in the view; iron columns drawn there: {r['iron_columns_drawn_there']})" for r in g) or 'none in the view'
    legend = [
        ('TODAY, MEASURED on the drawn stills (the first land\'s first Bridge, LA1.5, seed %d; the run\'s own view; the page\'s own rider, no committed replay)' % uw['seed'],
         f"The painted gate stands from {pg['from_L']:g} to {pg['to_L']:g} L along the Bridge on the upper wall ({pg['wide_px']} px in the wide window) and from {lw['painted_gate']['from_L']:g} to {lw['painted_gate']['to_L']:g} L on the lower wall: "
         f"both walls carry it at the same place, in both windows (upright: {numbers['stills']['upper phoneUpright']['painted_gate']['from_L']:g} to {numbers['stills']['upper phoneUpright']['painted_gate']['to_L']:g} L and "
         f"{lu['painted_gate']['from_L']:g} to {lu['painted_gate']['to_L']:g} L). The rules\' gates in these views: upper wall, {says(uw['rules_gates_in_the_view'])}; lower wall, {says(lw['rules_gates_in_the_view'])}. "
         'So a gate is painted where the rules hold none, and none where they hold one. Past each wall lies the Courtyard\'s meadow with its ruins under the dusk; no corner, no tower (the way is open along x).'),
        ('WHY, STATED from the code (no still shows it)',
         f"src/world/floors/walls.ts l.202 to l.224: where the way is open the wall is laid on the ground\'s own grid, one run every {run_l:g} L ({RUN}), so the run\'s painted gate stands at {run_l / 2:g} L and every {run_l:g} L on, on both walls. "
         f"The rules (src/sim/field/maps.ts l.224 to l.257; BALANCE-feel.md l.307) hold a gate every {spacing:g} L ({SPACING}) on the north wall from the start\'s x and {spacing / 2:g} L on along the south wall: no painted gate ever stands on a gate of the rules."),
        ('WHICH PIECE IS A TAKE AND WHICH BY SCRIPT',
         'The three pictures of TODAY are the game\'s own painter on the dev page: the Courtyard\'s working runs, made by script (assets-src/walls-la1/make.py) from take 2. '
         'THE TAKE is a generated picture as the tool gave it, its bytes untouched; no script has cut, joined or recoloured anything of it.'),
        ('THE TAKE',
         f"Model {MODEL}, named in the call (never the tool\'s default, never seedream_5); one take, made Dec 4, 2026, 9:46 AM MT; {T.width}x{T.height}; sha256 {tk['sha256']}. Passed in, in this order: the wide still of TODAY\'s upper wall ({I.width}x{I.height}); "
         f"the approved land painting LA1. The prompt whole: {PROMPT}. {TAKES}."),
        ('THE TAKE, MEASURED against the still it was made over',
         f"Its size is {T.width}x{T.height}, the still\'s {I.width}x{I.height}; against the still scaled to its size {tk['px_not_equal_to_the_still_scaled']:,} of {tk['px']:,} px are not equal. In the band of the wall and past it the two lie "
         f"{tk['mean_apart_per_channel_in_the_band_of_the_wall_and_past_it']:g} of 255 apart a channel on the mean, in the field under it {tk['mean_apart_per_channel_in_the_field_under_it']:g} (the tool paints the whole picture again: the field is like, not equal). "
         f"Water past the wall: {tk['water_share_past_the_wall']['take']:.0%} of the px in the take, {tk['water_share_past_the_wall']['today']:.0%} today. The wall\'s stone from {tk['wall_rows_share_of_height']['take'][0]:.1%} to {tk['wall_rows_share_of_height']['take'][1]:.1%} of the height "
         f"in the take ({tk['wall_deep_L']['take']:g} L deep), from {tk['wall_rows_share_of_height']['today'][0]:.1%} to {tk['wall_rows_share_of_height']['today'][1]:.1%} today ({tk['wall_deep_L']['today']:g} L). "
         'The gate\'s place on the take is NOT MEASURED (its bars are a grey of no hue of their own); by eye it stands where today\'s stands.'),
        ('THE TREE AND THE DEV PAGE', f"{numbers['tree']} ({tree_words}); {numbers['browser']}, {numbers['drawing']}. Stills: node tests/world/floors/dev/walls-still.mjs --bridge --along 15 --own-view (and --lower), each picture at a whole tick; "
         f"the upper wall at tick {uw['tick']}, the lower at tick {lw['tick']}. The dev page lays no stand-in and no camera here: the pictures are the run\'s own view."),
        ('THE MARKS OVER THE PICTURES', 'Red: the painted gate, its first and last column of iron as measured on that still. Black: where the rules hold a gate (STATED: the rules\' places by the view the still was drawn in, no pixel).'),
        ('A FRESH EYE WOULD FAULT, TODAY', 'A battlement wall with a wall walk on a bridge; a gate where no gate is and none where one is; the same gate at one place on both walls; a meadow with ruins past the rail of a bridge; the deck is a field of grass.'),
        ('A FRESH EYE WOULD FAULT, THE TAKE', 'The deck is still a field of grass with a little paving, so the whole reads as a riverside wall, not as a bridge; the river lies as high as the deck, no drop is felt; the piers\' cutwaters stand as tall as roofs; '
         'behind the gate an arch stands upright where a landing was asked for; the rail\'s face has as many courses as the Courtyard\'s wall, the posts stand at an even step; the ripples are as crisp as the stone, and the water is the darkest thing on the screen, under the top strip.'),
        ('IF THE LOOK IS TAKEN (my picks, none built)', 'The rail as one run cut from one more take (as take 2 was, three rows), its posts and gates laid by script at the rules\' places; the lower rail by script from it, as the lower wall was; the river as a band that repeats along x, by script from this take or one more; '
         'the deck stays the kept floor unless the look\'s fault on it is held.'),
    ]
    top_rows = int(round(pics[('upper', 'wide')].height * TOP_SHARE))
    take_rows = int(round(T.height * TOP_SHARE))
    U = pics[('lower', 'phoneUpright')]
    small = U.resize((int(round(U.width * SMALL)), int(round(U.height * SMALL))), Image.LANCZOS)
    bands_h = sum(b - a for a, b in UP_BANDS) + 44
    H = pad + p7.head_height(title, under, text_w) + (60 + top_rows + 34) + (60 + take_rows + 34) + (60 + LOW_ROWS + 34) + (34 + max(bands_h, small.height) + 40) + p7.legend_height(legend, text_w) + 80 + pad
    sheet = Image.new('RGB', (W, H), PAPER)
    d = ImageDraw.Draw(sheet)
    y = p7.head(d, pad, pad, title, under, text_w)

    def marks(x, yy, s, scale=1.0, off=0):
        g = s['painted_gate']
        bracket(d, x + (g['columns_px'][0] - off) * scale, x + (g['columns_px'][1] - off) * scale, yy, f"painted gate, {g['from_L']:g} to {g['to_L']:g} L", RED)
        for r in s['rules_gates_in_the_view']:
            c0, c1 = max(0, r['columns_px'][0]), min(s['size'][0], r['columns_px'][1])
            bracket(d, x + (c0 - off) * scale, x + (c1 - off) * scale, yy, f"the rules' gate {r['id']}, {r['middle_L']:g} L", INK)

    # 1. today, wide, upper
    y += 50
    marks(pad, y, uw)
    sheet.paste(pics[('upper', 'wide')].crop((0, 0, Wd, top_rows)), (pad, y))
    d.text((pad, y + top_rows + 6), f"TODAY, in the game: the wide window, the upper wall. Its rows 0 to {top_rows} at 100% ({Wd} wide). The Courtyard\'s working wall, by script.", font=font(18), fill=DIM)
    y += top_rows + 34
    # 2. the take
    y += 50
    sheet.paste(T.crop((0, 0, T.width, take_rows)), (pad, y))
    d.text((pad, y + take_rows + 6), f"THE TAKE (the look alone, {MODEL}): its rows 0 to {take_rows} at 100% of its own pixels ({T.width} wide, so 0.871 of the still\'s scale). Nothing cut.", font=font(18), fill=DIM)
    y += take_rows + 34
    # 3. today, wide, lower
    y += 50
    lowG = pics[('lower', 'wide')]
    marks(pad, y, lw)
    sheet.paste(lowG.crop((0, lowG.height - LOW_ROWS, Wd, lowG.height)), (pad, y))
    d.text((pad, y + LOW_ROWS + 6), f"TODAY, in the game: the wide window, the lower wall. Its rows {lowG.height - LOW_ROWS} to {lowG.height} at 100%.", font=font(18), fill=DIM)
    y += LOW_ROWS + 34
    # 4. today, upright: both walls in one still
    y += 34
    yy = y
    for a0, b0 in UP_BANDS:
        sheet.paste(U.crop((0, a0, U.width, b0)), (pad, yy))
        yy += b0 - a0
        if (a0, b0) != UP_BANDS[-1]:
            d.text((pad, yy + 10), f"... rows {b0} to {UP_BANDS[-1][0]} of the deck are not shown ...", font=font(18, True), fill=DIM)
            yy += 44
    sheet.paste(small, (pad + U.width + gap, y))
    tx = pad + U.width + gap + small.width + gap
    for line in wrap(d, f"TODAY, in the game: the upright phone ({U.width}x{U.height}), one still that holds the Bridge from wall to wall. Left: its rows {UP_BANDS[0][0]} to {UP_BANDS[0][1]} and {UP_BANDS[1][0]} to {UP_BANDS[1][1]} at 100%. "
                     f"Middle: the whole still scaled to {SMALL:g} (the one picture of this sheet that is scaled). The gate is painted at {lu['painted_gate']['from_L']:g} to {lu['painted_gate']['to_L']:g} L on both walls; "
                     f"the rules\' gate of the lower wall in this view: {says(lu['rules_gates_in_the_view'])}.", font(18), W - pad - tx):
        d.text((tx, y), line, font=font(18), fill=DIM); y += 25
    y = max(yy, y, (yy - bands_h) + small.height) + 40
    y = p7.lay_legend(d, legend, pad, y, text_w)
    y += 6
    for line in wrap(d, p7.CLOSING, font(22, True), text_w): d.text((pad, y), line, font=font(22, True), fill=INK); y += 30
    sheet = sheet.crop((0, 0, W, y + pad))
    # ---- the whole pictures beside the sheet, for the mail (JPEG of the sheet's quality; no pixel changed but by its loss)
    whole = [('Dusk Knight - the Bridge today, in the game, the wide window, the upper wall', pics[('upper', 'wide')]),
             ('Dusk Knight - the Bridge today, in the game, the upright phone, wall to wall', U),
             ('Dusk Knight - the Bridge\'s look, take 1, WORKING, nothing cut', T)]
    # ---- the plain wall (the lead's 8 (c)): the same still on a tree without the scene's fill, if its folder is given
    if len(sys.argv) > 4:
        nf = json.load(open(os.path.join(sys.argv[4], 'FACTS.json')))
        row = [r for r in nf['stills'] if r['window'] == 'wide' and r['kind'] == 'in the game'][0]
        N = Image.open(os.path.join(sys.argv[4], os.path.basename(row['file']))).convert('RGB')
        look = open(os.path.join(ROOT, 'src', 'world', 'floors', 'look.ts')).read()
        import re
        m = re.search(r'plain:\s*\{\s*colour:\s*0x([0-9a-fA-F]{6}),\s*edge:\s*0x([0-9a-fA-F]{6})', look)
        assert m, 'look.ts names no plain wall'
        two = [tuple(int(h[i:i + 2], 16) for i in (0, 2, 4)) for h in m.groups()]
        na = np.asarray(N).astype(int)
        plain = np.zeros(na.shape[:2], bool)
        for c in two: plain |= (na == np.array(c)).all(axis=2)
        rows_plain = np.where(plain.all(axis=1))[0]
        assert len(rows_plain) and rows_plain[0] == 0 and rows_plain[-1] == len(rows_plain) - 1, 'the still without the fill shows no plain wall from its first row'
        assert int(p7.differ(N, pics[('upper', 'wide')]).sum()) > 0
        numbers['plain_wall'] = {'tree': nf['tree'], 'file': os.path.basename(row['file']), 'sha256': row['sha256'], 'tick': row['tick'], 'colours_of_WALL_LOOK_plain': [list(c) for c in two],
                                 'rows_wholly_of_those_colours_px': [int(rows_plain[0]), int(rows_plain[-1])], 'bound_row_px': uw['bound_row_px'],
                                 'px_that_differ_from_the_still_with_the_fill': int(p7.differ(N, pics[('upper', 'wide')]).sum())}
        whole.append(('Dusk Knight - the Bridge on a tree without the scene\'s fill, the plain wall', N))
    numbers['whole_pictures'] = []
    for name, im in whole:
        full = f'{name} - {im.width}x{im.height}.jpg'
        for old in os.listdir(OUT):
            if old.startswith(name): os.remove(os.path.join(OUT, old))
        im.save(os.path.join(OUT, full), 'JPEG', quality=p7.QUALITY)
        size = os.path.getsize(os.path.join(OUT, full))
        assert size < p7.LIMIT_B, (full, size)
        numbers['whole_pictures'].append({'file': full, 'bytes': size})
    made = p7.save(sheet, 'Dusk Knight - map wall ninth sheet, the Bridge today and its look', numbers, 'ninth-sheet.json')
    print(json.dumps({'stills': {k: {'painted_gate': v['painted_gate'], 'rules_gates_in_the_view': v['rules_gates_in_the_view'], 'px_that_differ_from_the_stand_ins_still': v['px_that_differ_from_the_stand_ins_still']} for k, v in numbers['stills'].items()},
                      'take': tk, 'plain_wall': numbers.get('plain_wall'), 'whole_pictures': numbers['whole_pictures'], 'sheet': made}, indent=1))


if __name__ == '__main__':
    main()
