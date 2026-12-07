"""LAND 2, THE RIM OF TREES AND ROOTS, THE EIGHTH WORKING SHEET: THREE TAKES OF LEAVES ALONE FOR THE FEET, AND A
SECOND FIGURE FOR THE RIGHT WALL'S SPREAD OF LIGHT AND DARK (the lead's rulings of Dec 6, 2026, 9:45 AM MT, on the
seventh sheet: "(1) YES, a second figure by script for the right wall's spread of light and dark, shown with (2);
(2) YES, 2 to 3 takes of leaves alone for the feet, a sheet first ... The rim rides nothing until I have looked";
his order of 3:44 PM MT).

  RIM_SHOWN_OUT=out/work/floors/rim-shown npx vitest run tests/world/floors/rim-shown.test.ts
  python3 assets-src/walls-la2/make.py
  python3 assets-src/walls-la2/proof_eighth.py

One page into assets-src/walls-la2/proof/, JPEG, with eighth-sheet.json beside it. NOTHING IS CUT INTO A PIECE and
no file of make.py moves: the takes' files are untouched and all below is made in memory or in a scratch folder
under out/ and laid as the seventh sheet laid the walls (proof_third.py, measure).
 - THE LEAVES (takes 7 and 8 of the rim, original/rim_leaves_side_t1.png and _t2.png: two upright strips each of
   low growth alone, a straight left edge, a ragged right one). A strip is read as make.py reads a run: its px
   under SOLID_FROM are left out (the tool gives no px wholly solid nor wholly clear), THE LINE is its last column
   that is solid from end to end (FULL of its px), and what lies on the ground's side of it is the foot. The foot
   is laid at LEAF_SCALE px of the cut to one of its own (its ivy as large as the runs' ivy, read by eye on the two
   at twice their px), times ONE figure so that its solid px are as light as the feet of the left side as cut now.
   A run is longer than a strip so laid: a foot is the take's two strips one under the other and the first again
   as far as the run goes (the other piece: the second first). Nothing is painted.
   On the right wall the same feet lie turned left for right.
 - THE SECOND FIGURE (second_figure): the right side's runs as cut, every px of them, through ONE curve of
   lightness that holds the dark the runs go into and one lightness beside it: a px lighter than that lightness
   is made lighter, a darker one darker, by the power K; the colour's shares are kept. K is found so that the lit
   part of the runs (the share of their depth that does not go into the dark) spreads as the left side's does (the
   standard deviation of its lightness within SPREAD_NEAR), the held lightness so that the runs whole stay as
   light as the left's (make.py, LIGHT_NEAR).
 - TAKE 9 (original/rim_leaves_top_t1.png, two lying strips for the upper run's foot) is shown as the tool gave
   it and is NOT LAID: the upper run's foot was not faulted.
PROVED before the page is written, on the DRAWN stills: every two stills set side by side differ px for px, and
what differs between a wall with today's foot and with a take's lies on the ground's side of the line (off the
bodies); the foot's reach as drawn is read row by row (how far in, how far out). Written, not asserted: the
longest straight stretch of the foot's outline; the right side's spread as drawn.
"""
import importlib.util, json, os, shutil, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.dont_write_bytecode = True


def by_file(name, file):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, file))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m


p7 = by_file('rim_seventh', 'proof_seventh.py')
p6 = p7.p6
p5, p3, mk, p1, p25, p35 = p6.p5, p6.p3, p6.mk, p6.p1, p6.p25, p6.p35
OUT, MODEL, LUM = p6.OUT, p6.MODEL, p6.LUM
MAIN = '7e5612b0fc7f53c9d56addfdd78797b7e3e184ee'       # the landing of round T52: the bodies are as it holds them
FAULT = os.path.join(HERE, 'eighth-sheet-faults.txt')
SCRATCH = os.path.join(ROOT, 'out', 'work', 'floors', 'la2', 'eighth-scratch')
LEAVES = (('7', 'original/rim_leaves_side_t1.png', 'prompts/take7_leaves_side.txt'),
          ('8', 'original/rim_leaves_side_t2.png', 'prompts/take7_leaves_side.txt'))
TOP = ('9', 'original/rim_leaves_top_t1.png', 'prompts/take9_leaves_top.txt')
PASSED_IN = {'7': ('prompts/take5_input_left_side_crop.png', 'LA2'), '8': ('prompts/take5_input_left_side_crop.png', 'LA2'), '9': ('prompts/take3_input_run_top_crop.png', 'LA2')}
LEAF_SCALE = 0.45       # px of the cut to one px of a take of leaves: its ivy as large as the runs' ivy (read by eye on the two at twice their px)
LEAF_GAP = 20           # px of a take: two strips are parted by at least so many columns with no solid px
LEAF_SPECK = 30         # px of a take: a column run of solid px shorter than this, alone past a strip, is a speck of the tool's and no strip
SPREAD_NEAR = 0.25      # of 255: how near the right side's lit part comes to the left side's in the spread of its lightness
SPREAD_STEPS = 24       # the most halvings to find each figure
K_MOST = 3.0            # the power is sought between 1/K_MOST and K_MOST
SHOWN_TAKE = 2          # the takes are shown at one px of so many
T = "Dusk Knight - Working - Land 2 Blackwood Weald, the rim of trees and roots, eighth sheet"


def strips_of(path):
    """A take of leaves read as make.py reads a run: for each of its upright strips the columns of its foot (from its
    line to its last solid column) and the take's rows kept."""
    a = np.asarray(Image.open(path).convert('RGBA'))
    solid = a[..., 3] >= mk.SOLID_FROM
    rows = (mk.END_IN, a.shape[0] - mk.END_IN)
    s = solid[rows[0]:rows[1]]
    full = s.mean(0) >= mk.FULL
    some = s.any(0)
    starts = [x for x in range(len(full)) if full[x] and (x == 0 or not full[x - 1])]
    assert len(starts) == 2, (path, 'does not hold two strips with a column solid from end to end', starts)
    out = []
    for i, x0 in enumerate(starts):
        line = x0
        while line + 1 < len(full) and full[line + 1]: line += 1          # the last column solid from end to end
        end = starts[i + 1] if i + 1 < len(starts) else len(full)
        x = line
        gap = 0
        last = line
        while x + 1 < end and gap < LEAF_GAP:
            x += 1
            if some[x]: last, gap = x, 0
            else: gap += 1
        out.append({'first_column_solid_from_end_to_end': int(x0), 'the_line': int(line), 'the_foots_last_column': int(last), 'rows': list(rows)})
    return a, solid, out


def foot_of(tag, path, want_light):
    """The two feet a take of leaves gives a side (names a and b), into SCRATCH; what was read."""
    a, solid, strips = strips_of(os.path.join(HERE, path))
    small = []
    for st in strips:
        r0, r1 = st['rows']; c0, c1 = st['the_line'], st['the_foots_last_column'] + 1
        cut = a[r0:r1, c0:c1].copy(); cut[..., 3] = np.where(solid[r0:r1, c0:c1], 255, 0)
        im = Image.fromarray(cut, 'RGBA')
        small.append(np.asarray(im.resize((max(1, round(im.width * LEAF_SCALE)), round(im.height * LEAF_SCALE)), Image.LANCZOS)).astype(np.float32))
    wide = max(s.shape[1] for s in small)
    pad = lambda s: np.concatenate([s, np.zeros((s.shape[0], wide - s.shape[1], 4), np.float32)], 1)
    small = [pad(s) for s in small]
    px = np.concatenate([s[s[..., 3] >= mk.SOLID_FROM][:, :3] for s in small])
    gain = float(want_light / (px @ LUM).mean())
    long = mk_len()
    feet, steps = [], []
    for name, order in (('a', (0, 1, 0)), ('b', (1, 0, 1))):
        whole = np.concatenate([small[i] for i in order], 0)
        assert whole.shape[0] >= long, (tag, 'three strips do not reach a run\'s length', whole.shape, long)
        whole = whole[:long].copy(); whole[..., :3] = np.clip(whole[..., :3] * gain, 0, 255)
        to = os.path.join(SCRATCH, f'leaves{tag}_{name}_foot.png'); Image.fromarray((whole + 0.5).astype(np.uint8), 'RGBA').save(to)
        feet.append(to)
        reach = lambda s: np.where((s[..., 3] >= mk.SOLID_FROM).any(1), s.shape[1] - np.argmax((s[..., 3] >= mk.SOLID_FROM)[:, ::-1], 1), 0)
        steps.append([int(abs(int(reach(small[order[k]])[-1]) - int(reach(small[order[k + 1]])[0]))) for k in range(2)])
    got = np.concatenate([np.asarray(Image.open(f))[..., :4].reshape(-1, 4) for f in feet]).astype(float)
    got = got[got[:, 3] >= mk.SOLID_FROM][:, :3]
    return feet, wide, {'file': f'assets-src/walls-la2/{path}', 'strips': strips, 'px_of_the_cut_to_one_of_its_own': LEAF_SCALE, 'the_foots_depth_px_as_laid': int(wide), 'the_foots_depth_L': round(wide / json.load(open(os.path.join(HERE, 'make.json')))['px_to_one_L'], 3),
                        'one_figure_on_every_px': round(gain, 4), 'mean_lightness_of_its_solid_px_as_laid': round(float((got @ LUM).mean()), 2), 'asked': round(want_light, 2),
                        'the_reach_steps_at_the_joins_of_two_strips_px': {'a': steps[0], 'b': steps[1]}}


def mk_len():
    return json.load(open(os.path.join(HERE, 'make.json')))['side_left']['the_run']['length_px']


def lit_of(d, right):
    """The lightness of a side's runs as cut: (all solid px, the solid px of the lit part), the runs read with the wood to the left."""
    share = d['the_bark']['into_the_dark_over_this_share_of_the_depth']; every, lit = [], []
    for p in d['pieces']:
        a = np.asarray(Image.open(os.path.join(HERE, p['run']))).astype(float)
        if right: a = a[:, ::-1]
        c0 = int(round(a.shape[1] * share)); s = a[..., 3] >= mk.SOLID_FROM; y = a[..., :3] @ LUM
        every.append(y[s]); lit.append(y[:, c0:][s[:, c0:]])
    return np.concatenate(every), np.concatenate(lit)


def curve(y, dark, hold, k):
    """ONE curve of lightness: the dark and `hold` stay; between and past them a px goes by the power `k`."""
    t = np.clip((y - dark) / (hold - dark), 0, None)
    return np.where(y > dark, dark + (hold - dark) * t ** k, y)


def second_figure(make, left, right):
    """The right side's runs through the curve, into SCRATCH (written the right way); the side with them; what was found."""
    dark = float(np.array(make['the_dark']) @ LUM)
    le, ll = lit_of(left, False); re, rl = lit_of(right, True)
    want_mean, want_std = float(le.mean()), float(ll.std())

    def hold_for(k):
        lo, hi = dark + 1.0, 255.0
        for _ in range(SPREAD_STEPS):          # a higher held lightness darkens more px: the mean falls as it rises (k over 1), rises (k under 1)
            mid = (lo + hi) / 2; m = float(curve(re, dark, mid, k).mean())
            if (m > want_mean) == (k >= 1): lo = mid
            else: hi = mid
        return (lo + hi) / 2
    lo, hi = 1 / K_MOST, K_MOST
    for _ in range(SPREAD_STEPS):
        k = (lo * hi) ** 0.5; hold = hold_for(k)
        if float(curve(rl, dark, hold, k).std()) < want_std: lo = k
        else: hi = k
    k = (lo * hi) ** 0.5; hold = hold_for(k)
    pieces = []
    for p in right['pieces']:
        a = np.asarray(Image.open(os.path.join(HERE, p['run']))).astype(float); y = a[..., :3] @ LUM
        f = np.where(y > 0, curve(y, dark, hold, k) / np.maximum(y, 1e-6), 1.0)
        a[..., :3] = np.clip(a[..., :3] * f[..., None], 0, 255)
        to = os.path.join(SCRATCH, 'spread_' + os.path.basename(p['run'])); Image.fromarray((a + 0.5).astype(np.uint8), 'RGBA').save(to)
        pieces.append({**p, 'run': to})
    side = {**right, 'pieces': pieces}
    ge, gl = lit_of(side, True)
    r2 = lambda v: round(float(v), 2)
    facts = {'the_power': round(k, 4), 'the_lightness_held_beside_the_dark_of_255': r2(hold), 'the_dark_of_255': r2(dark),
             'the_lit_part': 'the share of a run\'s depth that does not go into the dark, nearest the line',
             'spread_of_the_lit_parts_lightness': {'the_left_sides': r2(ll.std()), 'the_right_sides_as_cut_now': r2(rl.std()), 'with_the_second_figure': r2(gl.std())},
             'mean_lightness_of_the_runs_whole': {'the_left_sides': r2(le.mean()), 'the_right_sides_as_cut_now': r2(re.mean()), 'with_the_second_figure': r2(ge.mean())},
             'spread_of_the_runs_whole': {'the_left_sides': r2(le.std()), 'the_right_sides_as_cut_now': r2(re.std()), 'with_the_second_figure': r2(ge.std())}}
    assert abs(float(gl.std()) - want_std) <= SPREAD_NEAR and abs(float(ge.mean()) - want_mean) <= mk.LIGHT_NEAR, ('the second figure does not give the right side the left\'s spread at the left\'s lightness', facts)
    return side, facts


def foot_read(run, none, line_x, pxl, right=False):
    """THE FOOT AS DRAWN, row by row: how far inside the line the still differs from the still without the rim."""
    R, N = np.asarray(run).astype(int), np.asarray(none).astype(int)
    if right: R, N = R[:, ::-1], N[:, ::-1]
    dn = (np.abs(R - N).max(2) > 0)
    reach = (np.where(dn.any(1), dn.shape[1] - np.argmax(dn[:, ::-1], 1), 0) - line_x) / pxl
    q = lambda v: round(float(np.percentile(reach, v)), 3)
    return {'reach_inside_the_line_L': {'least': round(float(reach.min()), 3), 'a_twentieth_of_the_rows_reach_no_further_than': q(5), 'half_of_them': q(50), 'all_but_a_twentieth': q(95), 'most': round(float(reach.max()), 3)}}


def main():
    os.makedirs(OUT, exist_ok=True); p35.OUT = OUT
    shutil.rmtree(SCRATCH, ignore_errors=True); os.makedirs(SCRATCH)
    shutil.rmtree(p6.SCRATCH, ignore_errors=True); os.makedirs(p6.SCRATCH)
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    assert p25.git('merge-base', '--is-ancestor', MAIN, 'HEAD').returncode == 0
    make = json.load(open(os.path.join(HERE, 'make.json'))); cut = make['px_to_one_L']
    cutL, cutR = make['side_left'], make['side_right']
    for d in (make, cutL, cutR):
        for p in d['pieces']:
            for f, h in p['sha256'].items(): assert h == p1.sh256(open(os.path.join(HERE, f), 'rb').read()), (f, 'is not as make.py wrote it')
    with_left = lambda d, m=make: {**m, 'left': d, 'picks': {**m['picks'], 'TOP_SHARE': d['the_bark']['into_the_dark_over_this_share_of_the_depth']}}
    win = 'phoneUpright'
    # THE LEAVES: each take's two feet, as light as today's left feet
    today = np.concatenate([a[a[..., 3] >= mk.SOLID_FROM][:, :3].astype(float) for a in (np.asarray(Image.open(os.path.join(HERE, p['foot']))) for p in cutL['pieces'])])
    want = float((today @ LUM).mean())
    leaves = {}
    for tag, path, _ in LEAVES:
        feet, deep, facts = foot_of(tag, path, want)
        leaves[tag] = {'feet': feet, 'deep': deep, 'facts': facts}
    shod = lambda d, tag, flip=False: {**d, 'pieces': [{**p, 'foot': turned_over(f) if flip else f, 'foot_depth_px': leaves[tag]['deep']} for p, f in zip(d['pieces'], leaves[tag]['feet'])]}

    def turned_over(f):
        to = os.path.join(SCRATCH, 'right_' + os.path.basename(f))
        if not os.path.exists(to): Image.open(f).transpose(Image.FLIP_LEFT_RIGHT).save(to)
        return to
    # THE LEFT WALL: today's foot, take 7's, take 8's
    sL = {'now': p3.measure(with_left(cutL), p6.STILLS_L)}
    for tag, _, _ in LEAVES: sL[tag] = p3.measure(with_left(shod(cutL, tag)), p6.STILLS_L)
    # THE RIGHT WALL: as cut now, with the second figure, with it and take 7's leaves turned over
    spread, figure = second_figure(make, cutL, cutR)

    def right_of(d, tag):
        tr = p6.turned(make, d, tag); tr['picks'] = {**make['picks'], 'TOP_SHARE': d['the_bark']['into_the_dark_over_this_share_of_the_depth']}
        return p3.measure(tr, p6.STILLS_R, mirrored=True)
    sR = {'now': right_of(cutR, 'turned'), 'spread': right_of(spread, 'turned_spread'), 'both': right_of(shod(spread, LEAVES[0][0], flip=True), 'turned_both')}
    still = lambda s, w='run': s[0][win][0][w]
    arr = lambda s, w='run': np.asarray(still(s, w)).astype(int)
    # PROVED ON THE DRAWN STILLS
    walls = {'left': {}, 'right': {}}
    line_l, pxl = sL['now'][0][win][1], sL['now'][0][win][4]; Wn = still(sL['now']).width
    line_r = sR['now'][0][win][1]          # the right line's distance from the still's right edge, in px
    keys = list(sL)
    for i, a in enumerate(keys):
        for b in keys[i + 1:]:
            assert arr(sL[a]).shape == arr(sL[b]).shape and not np.array_equal(arr(sL[a]), arr(sL[b])), ('the left wall', a, b, 'two stills set side by side are equal')
    keys_r = list(sR)
    for i, a in enumerate(keys_r):
        for b in keys_r[i + 1:]:
            assert arr(sR[a]).shape == arr(sR[b]).shape and not np.array_equal(arr(sR[a]), arr(sR[b])), ('the right wall', a, b, 'two stills set side by side are equal')
    for tag, _, _ in LEAVES:
        d = np.abs(arr(sL[tag]) - arr(sL['now'])).max(2) > 0
        assert d.any() and not d[:, :line_l].any(), (tag, 'a px past the left line differs with the take\'s foot: the wall itself moved')
        walls['left'][tag] = {'px_that_differ_from_the_wall_with_todays_foot': int(d.sum()), 'all_of_them_on_the_grounds_side_of_the_line': True}
    d = np.abs(arr(sR['spread']) - arr(sR['now'])).max(2) > 0
    assert d.any() and not d[:, :Wn - line_r - round(max(p['foot_depth_px'] for p in cutR['pieces']) * pxl / cut) - p3.NEAR_PX].any(), 'the second figure moved a px that is not the right wall\'s'
    walls['right']['spread'] = {'px_that_differ_from_the_wall_as_cut_now': int(d.sum())}
    d = np.abs(arr(sR['both']) - arr(sR['spread'])).max(2) > 0
    assert d.any() and not d[:, Wn - line_r:].any(), 'a px past the right line differs with the take\'s foot: the wall itself moved'
    walls['right']['both'] = {'px_that_differ_from_the_wall_with_the_second_figure_alone': int(d.sum()), 'all_of_them_on_the_grounds_side_of_the_line': True}
    for k in sL:
        walls['left'].setdefault(k, {}).update({**foot_read(still(sL[k]), still(sL[k], 'none'), line_l, pxl),
                                                'longest_straight_stretch_of_the_foots_outline_as_drawn_L': p6.outline(still(sL[k]), still(sL[k], 'none'), None, line_l, pxl, cut),
                                                'the_foots_reach_read_L': sL[k][1][win]['the_left_foots_reach_read_L']})
    for k in sR:
        past = np.asarray(still(sR[k])).astype(float)[:, Wn - line_r:]
        walls['right'].setdefault(k, {}).update({**foot_read(still(sR[k]), still(sR[k], 'none'), line_r, pxl, True),
                                                 'longest_straight_stretch_of_the_foots_outline_as_drawn_L': p6.outline(still(sR[k]), still(sR[k], 'none'), None, line_r, pxl, cut, True),
                                                 'the_side_as_drawn_past_the_line': {**p6.drawn(still(sR[k]), Wn - line_r, Wn, 0), 'spread_of_its_lightness': round(float((past @ LUM).std()), 2)}})
    past = np.asarray(still(sL['now'])).astype(float)[:, :line_l]
    walls['left']['now']['the_side_as_drawn_past_the_line'] = {**p6.drawn(still(sL['now']), 0, line_l, 0), 'spread_of_its_lightness': round(float((past @ LUM).std()), 2)}
    shutil.rmtree(p6.SCRATCH, ignore_errors=True)
    fault = open(FAULT).read().strip() if os.path.exists(FAULT) else 'NOT WRITTEN YET: a dry page.'
    takes = {}
    for tag, path, prompt in LEAVES + (TOP,):
        b = open(os.path.join(HERE, path), 'rb').read(); im = Image.open(os.path.join(HERE, path))
        takes[tag] = {'file': f'assets-src/walls-la2/{path}', 'sha256': p1.sh256(b), 'px': list(im.size), 'mode': im.mode, 'bytes': len(b), 'model': MODEL, 'prompt': f'assets-src/walls-la2/{prompt}',
                      'prompt_sha256': p1.sh256(open(os.path.join(HERE, prompt), 'rb').read()), 'passed_in_in_this_order': list(PASSED_IN[tag]), **({'as_laid': leaves[tag]['facts']} if tag in leaves else {'laid': False})}
    numbers = {'made': 'python3 assets-src/walls-la2/proof_eighth.py', 'tree': here, 'main_in_it': MAIN, 'model': MODEL, 'the_takes': takes, 'the_second_figure': figure, 'the_walls_on_the_phone': walls,
               'the_feet_of_the_left_side_as_cut_now_mean_lightness': round(want, 2), 'the_datas_start_of_the_view': sL['now'][2], 'camera_wall_overscan_L': sL['now'][3], 'px_to_one_L_of_the_still': round(pxl, 3),
               'picks': {'LEAF_SCALE': LEAF_SCALE, 'LEAF_GAP': LEAF_GAP, 'SPREAD_NEAR': SPREAD_NEAR, 'SPREAD_STEPS': SPREAD_STEPS, 'K_MOST': K_MOST, 'SHOWN_TAKE': SHOWN_TAKE,
                         'and_make_pys': 'SOLID_FROM, FULL, END_IN, LIGHT_NEAR; the picks of its make.json', 'and_the_sixth_sheets': 'proof_sixth.py: STILLS_L, STILLS_R, WALL_BOX, WALL_UP_L'}, 'pages': []}
    wl, wr = walls['left'], walls['right']
    R = lambda w: w['reach_inside_the_line_L']
    reach = lambda w: f"{R(w)['a_twentieth_of_the_rows_reach_no_further_than']} to {R(w)['all_but_a_twentieth']} L (half the rows {R(w)['half_of_them']}, the most {R(w)['most']})"
    f7, f8 = leaves['7']['facts'], leaves['8']['facts']
    sp = figure['spread_of_the_lit_parts_lightness']; mn = figure['mean_lightness_of_the_runs_whole']
    D = lambda k: wr[k]['the_side_as_drawn_past_the_line']
    legend = [('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST, WORST FIRST', fault),
              ('WHAT THIS IS', "The two rows the lead ruled on the seventh sheet (Dec 6, 2026, 9:45 AM MT): (2) THREE TAKES OF LEAVES ALONE for the feet, two for the sides (takes 7 and 8) laid here as the left wall's foot, one for the upper run (take 9) shown and not laid; "
               "(1) A SECOND FIGURE, by script, for the right wall's spread of light and dark, shown beside the right wall as cut now, and once more with take 7's leaves turned over as its foot. "
               f"All of it laid BY SCRIPT AS A MOCK on the upright phone, the knight at the line, the view at the data's start {sL['now'][2]}. NOTHING IS CUT INTO A PIECE; no file of make.py moves; nothing is in a pack or in the game; the rim rides nothing."),
              ('THE LEAVES, WHAT THE SCRIPT DID (the takes\' bytes are untouched)', f"A take holds two upright strips. Each is read as make.py reads a run: px under {mk.SOLID_FROM} of alpha are left out (the tool gave no px wholly solid nor wholly clear), THE LINE is the strip's last column solid from end to end, "
               f"and what lies on the ground's side of it is the foot. It is laid at {LEAF_SCALE} px of the cut to one of its own, so that its ivy is as large as the runs' ivy (read by eye), times ONE figure (take 7: {f7['one_figure_on_every_px']}; take 8: {f8['one_figure_on_every_px']}) "
               f"so that its solid px are as light as the left side's feet as cut now ({round(want, 2)} of 255). A foot is the take's two strips one under the other and the first again as far as the run goes; the other piece begins with the second. "
               f"As laid a foot is {f7['the_foots_depth_L']} L deep at its deepest (take 7) and {f8['the_foots_depth_L']} L (take 8); today's is {round(max(p['foot_depth_px'] for p in cutL['pieces']) / cut, 3)} L. Nothing is painted. The line of the rules does not move: the feet are flat, on the ground, under every body."),
              ('THE SECOND FIGURE, WHAT THE SCRIPT DID', f"Every px of the right side's runs as cut goes through ONE curve of lightness that holds the dark the runs go into ({figure['the_dark_of_255']} of 255) and one lightness beside it ({figure['the_lightness_held_beside_the_dark_of_255']}): "
               f"lighter px are made lighter and darker ones darker by the power {figure['the_power']}; each px keeps its colour's shares. The power is found so that the lit part of the runs spreads as the left side's does, the held lightness so that the runs whole stay as light as the left's. "
               f"MEASURED ON THE PIECES: the spread of the lit part's lightness (its standard deviation, of 255): the left side {sp['the_left_sides']}, the right as cut now {sp['the_right_sides_as_cut_now']}, with the figure {sp['with_the_second_figure']}; "
               f"the runs' mean lightness: left {mn['the_left_sides']}, right now {mn['the_right_sides_as_cut_now']}, with the figure {mn['with_the_second_figure']}. "
               "SAID PLAINLY: by measure the right side's runs were already nearly as spread as the left's, so the figure is small and the eye hardly reads it; what the seventh sheet's fault called flat is not cured by a figure."),
              ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"TAKES, generated, model {MODEL} named in each call: this sheet 3 made, 3 kept as working pictures, 0 approved (the rim so far 9 made, 9 kept as working; land 2 in all 20 made, 20 kept as working, 0 approved). "
               + ' '.join(f"TAKE {t}: {v['file']} ({v['px'][0]}x{v['px'][1]}, {v['mode']}; sha256 {v['sha256'][:12]}...), its prompt whole in {v['prompt']}; passed in, in this order: {v['passed_in_in_this_order'][0]}, then the approved picture of land 2 (key LA2)." for t, v in takes.items())
               + " Takes 7 and 8 are two calls of one prompt. THE SIDES: takes 4 and 5, cut by make.py. BY THIS SCRIPT, A MOCK: the ground (the fourth sheet of the ground's), the feet as laid, the dark, the runs, the second figure, the bodies (the game's own frames)."),
              ('THE TREE', f"{here} (branch agent/world-floors; main {MAIN} is in it, the landing of round T52; the bodies are as that main holds them)."),
              ('MEASURED BY THIS SCRIPT ON THE DRAWN STILLS (asserted before the page is written)', f"EVERY TWO STILLS SET SIDE BY SIDE DIFFER px for px (the left wall's three, the right wall's three). "
               f"THE LEFT WALL with a take's foot differs from the wall with today's foot on the ground's side of the line alone ({wl['7']['px_that_differ_from_the_wall_with_todays_foot']} px with take 7, {wl['8']['px_that_differ_from_the_wall_with_todays_foot']} with take 8): the wall itself does not move. "
               f"THE FOOT'S REACH INSIDE THE LINE AS DRAWN, row by row, from the twentieth part of the rows that reach least to the twentieth that reach most: today {reach(wl['now'])}; take 7 {reach(wl['7'])}; take 8 {reach(wl['8'])}. "
               f"THE RIGHT WALL: the second figure moves {wr['spread']['px_that_differ_from_the_wall_as_cut_now']} px, none of them the ground's past the foot; take 7's leaves turned over move {wr['both']['px_that_differ_from_the_wall_with_the_second_figure_alone']} px, all on the ground's side of the line; its foot then reaches {reach(wr['both'])} where today's reaches {reach(wr['now'])}. "
               f"WRITTEN, NOT ASSERTED: the longest stretch of the foot's outline that stays straight as make.py reads straight: left today {wl['now']['longest_straight_stretch_of_the_foots_outline_as_drawn_L']} L, take 7 {wl['7']['longest_straight_stretch_of_the_foots_outline_as_drawn_L']} L, take 8 {wl['8']['longest_straight_stretch_of_the_foots_outline_as_drawn_L']} L; "
               f"the right side as drawn past its line: spread of lightness {D('now')['spread_of_its_lightness']} now, {D('spread')['spread_of_its_lightness']} with the figure (the left's {wl['now']['the_side_as_drawn_past_the_line']['spread_of_its_lightness']}); mean lightness {D('now')['mean_lightness']} now, {D('spread')['mean_lightness']} with it (the left's {wl['now']['the_side_as_drawn_past_the_line']['mean_lightness']}). "
               "NOT MEASURED: whether the leaves read as grown from this wood (seen); whether a body on a tongue of ivy reads as standing in a plant (seen); the upper run with take 9 (not laid); the corners (none is made with these)."),
              ('THE MARGINS', "Over each wall's still one tick: THE LEFT LINE (on the right wall's stills THE RIGHT LINE). The rules' line: no body passes it. The takes carry no tick.")]
    under_t = f"WORKING pictures, not approved. Model {MODEL}; takes of this sheet 3 made, 3 kept as working; none is cut into a piece; the second figure is by script, in memory. Tree {here}."
    ww_, wh_ = p6.WALL_BOX
    kL, pL = sL['now'][0][win][5], sL['now'][0][win][4]; yL = int(kL[1] - p6.WALL_UP_L * pL)
    wall_l = lambda s: p1.margins(still(s).crop((0, yL, ww_, yL + wh_)), [line_l], [])
    wall_r = lambda s: p1.margins(still(s).crop((Wn - ww_, yL, Wn, yL + wh_)), [ww_ - line_r], [])

    def on_grey(path):
        im = Image.open(os.path.join(HERE, path)).convert('RGBA'); bg = Image.new('RGB', im.size, (118, 122, 112)); bg.paste(im, (0, 0), im)
        return bg.resize((im.width // SHOWN_TAKE, im.height // SHOWN_TAKE), Image.LANCZOS)
    for old_page in os.listdir(OUT):
        if 'rim of trees and roots, eighth sheet' in old_page and old_page.endswith('.jpg'): os.remove(os.path.join(OUT, old_page))
    p35.page(f"{T}: three takes of leaves alone for the feet, two laid as the left wall's foot; a second figure by script for the right wall's spread of light and dark; nothing cut into a piece; laid as a mock, the view at the data's start, the bodies as on main {MAIN[:8]}", under_t, legend,
             [(f"THE LEFT WALL ON THE UPRIGHT PHONE, 100 percent, {ww_} columns by {wh_} rows",
               [[("TODAY'S FOOT (the seventh sheet's cut: the take's own leaves, the wave on the whole foot).", wall_l(sL['now']), []),
                 ("THE FOOT OF TAKE 7'S LEAVES, by script.", wall_l(sL['7']), []),
                 ("THE FOOT OF TAKE 8'S LEAVES, by script.", wall_l(sL['8']), [])]]),
              (f"THE RIGHT WALL ON THE UPRIGHT PHONE, 100 percent, {ww_} columns by {wh_} rows",
               [[("AS CUT NOW (the seventh sheet's: as light as the left).", wall_r(sR['now']), []),
                 ("WITH THE SECOND FIGURE for its spread of light and dark, by script.", wall_r(sR['spread']), []),
                 ("WITH THE SECOND FIGURE AND TAKE 7'S LEAVES turned over as its foot.", wall_r(sR['both']), [])]]),
              (f"THE THREE TAKES AS THE TOOL GAVE THEM, on grey, one px of {SHOWN_TAKE} (the files on disk are untouched)",
               [[("TAKE 7: two strips of leaves for a side.", on_grey(LEAVES[0][1]), []),
                 ("TAKE 8: the same prompt, a second call.", on_grey(LEAVES[1][1]), [])],
                [("TAKE 9: two strips of leaves for the upper run's foot. NOT LAID.", on_grey(TOP[1]), [])]])],
             f"{T}, three takes of leaves alone for the feet and a second figure for the right wall, the bodies as on main {MAIN[:8]}", numbers)
    json.dump(numbers, open(os.path.join(OUT, 'eighth-sheet.json'), 'w'), indent=1)
    looks = os.path.join(ROOT, 'out', 'work', 'floors', 'rim-eighth'); os.makedirs(looks, exist_ok=True)     # the stills whole, for the eye; never committed
    for k, s in sL.items(): still(s).save(os.path.join(looks, f'wall_L_{k}.png'))
    for k, s in sR.items(): still(s).save(os.path.join(looks, f'wall_R_{k}.png'))
    shutil.rmtree(SCRATCH, ignore_errors=True)
    print(json.dumps({'walls': walls, 'figure': figure, 'leaves': {t: v['facts'] for t, v in leaves.items()}, 'pages': numbers['pages']}))


if __name__ == '__main__':
    main()
