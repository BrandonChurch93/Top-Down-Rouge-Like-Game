"""The forty-eighth sheet: AN OFFER FOR THE THRESHOLD OF LAND 1'S TWO GATES, WORN, BESIDE THE THRESHOLD AS IT IS (row O1362
of work/OWED.md; the lead's mail of Dec 5, 2026, 12:15 AM MT: "the walls threshold toned toward the walls own stone and
its near edge broken, for the look sample of Phase 3"; the lead, Dec 6, 2026, 10:23 PM MT: "NEXT O1362 YES, a sheet
first."). NOTHING OF THE GAME IS CUT: the offer lies under out/ alone.

  python3 assets-src/walls-la1/offer_threshold.py out/work/floors/threshold
  node tests/world/floors/dev/walls-still.mjs --windows wide,phoneUpright --gate --own-view --out out/work/floors/thr/now-upper
  node tests/world/floors/dev/walls-still.mjs --windows wide,phoneUpright --gate --own-view --lower --packed --out out/work/floors/thr/now-lower
  node tests/world/floors/dev/walls-still.mjs --windows wide,phoneUpright --gate --own-view --packed --offer out/work/floors/threshold --out out/work/floors/thr/worn-upper
  node tests/world/floors/dev/walls-still.mjs --windows wide,phoneUpright --gate --own-view --lower --packed --offer out/work/floors/threshold --out out/work/floors/thr/worn-lower
  python3 assets-src/walls-la1/proof48.py out/work/floors/thr out/work/floors/threshold "<the main, in words>" assets-src/walls-la1/forty-eighth-sheet-faults.txt

The stills are the build's own scene on the walls' dev page, a run of the real rules ridden by the page's own rider, the
game's painter at a whole tick. This script changes no pixel of a still but the close cuts' enlarging (nearest pixel)
and the JPEG's own loss (quality 92).

FACTS.json says only which tick, rider, view and gate a still holds. WHAT THE THRESHOLD IS, IS READ BACK FROM THE DRAWN
PICTURE, of each gate in each window:
  - the two stills (as it is, the offer) are not equal pixel for pixel (asserted), and every px in which they differ
    lies within the gate's own item as the scene lists it (its half breadth and half depth about its middle, and SLACK
    px; asserted);
  - THE TONE: the threshold's px are the px in which the two stills differ; their middle lightness and saturation (HLS,
    the median) as it is and in the offer, beside the middle of the wall's own stone on the same still (the px beside
    the gate, SIDE columns to each side over the same rows and OVER rows over them, that are no outline and no green,
    and that do not differ). Asserted, each gate, each window: the offer's saturation is nearer the wall's than the
    threshold's as it is; the share of the threshold that is paler than the wall's pale stone (the wall's px at PALE
    of 100 of its lightness) is smaller in the offer. Asserted, the upper gate: the threshold as it is is the paler
    of the two by the middle, and the offer is nearer the wall's stone in lightness. (The lower gate's threshold lies
    behind its iron and under its shade: there the lightness is written, not asserted.)
  - THE NEAR EDGE (the upper gate; the lower gate's iron stands on its near edge and its outline is not moved, which
    the offer's own facts hold): in each column of the way the lowest row of flag (a px as light as FLAG of the
    wall's stone's middle on that still, and not green: the grass and the weeds are) is read; asserted: as it is those rows lie within STRAIGHT px of each other in MOST of the
    columns, in the offer they spread BROKEN px or more.
It writes proof/forty-eighth-sheet.json beside the page."""
import colorsys, json, os, subprocess, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import proof7 as p7  # noqa: E402
from proof import font, wrap, MODEL  # noqa: E402

PAPER, INK, DIM, RED = p7.PAPER, p7.INK, p7.DIM, p7.RED
MAIN = '6315bbcc97e4cf4e9a13a6d21c09ab17534590d8'
TRIAL = '9909ab68e4cf39ee658bd6d89d853088275ffc59'     # the trial head of round T55 the stills' tree holds over that main; not main
WINDOWS = ('wide', 'phoneUpright')
GATES = ('upper', 'lower')
STATES = ('now', 'worn')
TITLE = {'now': 'AS IT IS (the kept pieces)', 'worn': 'THE OFFER: THE THRESHOLD WORN'}
FILE = {'upper': 'walls-{w}-gate-in-the-game.png', 'lower': 'walls-{w}-lower-gate-in-the-game.png'}
# The script's own, none a number of the game.
BOX = {'w': 520, 'h': 250}       # px of the still shown at 100 percent, about the middle of what differs
CUT = {'w': 260, 'h': 125}       # px of the still shown doubled, about the middle of what differs
ZOOM = 2
SLACK = 4                        # px: how far past the gate's own item (its half breadth, its half depth) a px may differ
SIDE = 110                       # px: the wall's stone is read in this many columns on each side of what differs
OVER = 40                        # px: and in this many rows over what differs
OUTLINE = 55                     # of 255: a px no channel of which is lighter is outline, not stone
PALE = 90                        # of 100: the wall's pale stone is its px at this place of its lightness, the darkest first
FLAG = 0.8                       # of the wall's stone's middle lightness: a px this light, and not green, is flag
INSET = 0.12                     # of the way's breadth: the columns next to a pier are not read for the edge
STRAIGHT = 2                     # px: as it is the edge's rows lie this near each other
MOST = 0.8                       # of the way's columns
BROKEN = 3                       # px: in the offer the edge's rows spread this far (their 5th to their 95th of 100)


def git(*a):
    return subprocess.run(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', *a], cwd=ROOT, capture_output=True, text=True, env={**os.environ, 'GIT_NO_LAZY_FETCH': '1'})


def read(folder, gate, window):
    facts = json.load(open(os.path.join(folder, 'FACTS.json')))
    name = FILE[gate].format(w=window)
    row = next(r for r in facts['stills'] if r['kind'] == 'in the game' and r['window'] == window and os.path.basename(r['file']) == name)
    im = Image.open(os.path.join(folder, name)).convert('RGB')
    assert im.size == (row['width'], row['height']), im.size
    return facts, row, im


def hls(a):
    """Lightness and saturation (HLS) of an array of RGB px, each of 0 to 1."""
    f = a.reshape(-1, 3).astype(np.float64) / 255.0
    mx, mn = f.max(axis=1), f.min(axis=1)
    l = (mx + mn) / 2
    s = np.where(mx == mn, 0.0, (mx - mn) / np.where(l > 0.5, 2.0 - mx - mn, np.maximum(mx + mn, 1e-9)))
    return l, s


def middle(a):
    l, s = hls(a)
    return [round(float(np.median(l)), 4), round(float(np.median(s)), 4)]


def gate_px(row):
    """The gate as the scene lists it (the item of the look `gate`), in the still's px: its middle, its half breadth
    (x2), its half depth (size)."""
    g, v = row['gates'][0], row['view']
    ppl = row['width'] / v['w']
    assert abs(ppl - row['height'] / v['h']) < 1e-6 * ppl, (ppl, row['height'] / v['h'])
    return {'px_per_L': ppl, 'x': (g['x'] - (v['x'] - v['w'] / 2)) * ppl, 'half': g['x2'] * ppl, 'deep': g['size'] * ppl, 'y': (g['y'] - (v['y'] - v['h'] / 2)) * ppl}


def edge_of(a, cols, rows, flag_l):
    """The lowest row of flag in each column of `cols` within `rows` (a px as light as `flag_l` and not green: the grass
    and the weeds are green over red): -1 where the column holds none."""
    k = a[rows[0]:rows[1], cols[0]:cols[1]]
    l, _ = hls(k)
    m = (l.reshape(k.shape[:2]) >= flag_l) & (k[..., 1].astype(np.int16) <= k[..., 0])
    low = np.where(m.any(axis=0), m.shape[0] - 1 - np.argmax(m[::-1], axis=0), -1)
    return low + np.where(low >= 0, rows[0], 0)


def main():
    stills, offer, main_words, faults = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
    fault = open(faults).read().strip().replace('\n', ' ')
    here = git('rev-parse', 'HEAD').stdout.strip()
    dry = os.environ.get('SHEET_DRY') == '1'       # a dry page of an uncommitted script: it says so in its name and is never mailed
    assert dry or git('status', '--porcelain', '--', 'assets-src/walls-la1', 'tests/world/floors', 'src/world/floors').stdout.strip() == '', 'the tree is not clean'
    numbers = {'made': 'python3 assets-src/walls-la1/proof48.py', 'tree': here, 'main': MAIN, 'trial_head_over_it': TRIAL, 'gates': {}, 'fault': fault}
    panels, trees = {}, set()
    for g in GATES:
        numbers['gates'][g] = {}
        for w in WINDOWS:
            got = {s: read(os.path.join(stills, f'{s}-{g}'), g, w) for s in STATES}
            (f0, r0, im0), (f1, r1, im1) = got['now'], got['worn']
            for k in ('tick', 'seed', 'level', 'rider', 'view', 'bodies', 'pictures', 'parts', 'alpha', 'gates'): assert r0[k] == r1[k], (g, w, k)
            assert r0['alpha'] == 1, r0['alpha']
            assert f0['tree'] == f1['tree'] and f0.get('offer') is None and f1.get('offer') is not None, (f0['tree'], f1['tree'])
            assert f0['feet'] == f1['feet'] and f0['field'] == f1['field'] and f0['quiet'] == f1['quiet'], g
            assert git('merge-base', '--is-ancestor', MAIN, f0['tree']).returncode == 0, 'the stills\' tree does not hold the main'
            assert git('merge-base', '--is-ancestor', TRIAL, f0['tree']).returncode == 0, 'the stills\' tree does not hold the trial head'
            trees.add(f0['tree'])
            a0, a1 = np.asarray(im0), np.asarray(im1)
            d = p7.differ(im0, im1)
            assert d.any(), (g, w, 'equal pixel for pixel')
            ys, xs = np.nonzero(d)
            box = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]
            at = gate_px(r0)
            assert at['x'] - at['half'] - SLACK <= box[0] and box[2] <= at['x'] + at['half'] + SLACK, (g, w, box, at)
            assert at['y'] - at['deep'] - SLACK <= box[1] and box[3] <= at['y'] + at['deep'] + SLACK, (g, w, box, at)
            # the tone: the threshold's px (those that differ), and the wall's own stone beside them
            x0, x1 = max(0, box[0] - SIDE), min(im0.width, box[2] + SIDE)
            y0 = max(0, box[1] - OVER)
            beside = np.zeros(d.shape, bool)
            beside[y0:box[3], x0:box[0]] = True; beside[y0:box[3], box[2]:x1] = True
            wall = beside & (a0.max(axis=2) >= OUTLINE) & (a0[..., 1].astype(np.int16) <= a0[..., 0]) & ~d
            assert wall.sum() > 500, (g, w, int(wall.sum()))
            assert np.array_equal(a0[wall], a1[wall])
            wl, pale = middle(a0[wall]), float(np.percentile(hls(a0[wall])[0], PALE))
            thr = {'now': middle(a0[d]), 'worn': middle(a1[d])}
            paler = {'now': round(float((hls(a0[d])[0] > pale).mean()), 4), 'worn': round(float((hls(a1[d])[0] > pale).mean()), 4)}
            assert abs(thr['worn'][1] - wl[1]) < abs(thr['now'][1] - wl[1]), (g, w, 'saturation', thr, wl)
            assert paler['worn'] < paler['now'], (g, w, paler)
            if g == 'upper':
                assert thr['now'][0] > wl[0] and abs(thr['worn'][0] - wl[0]) < abs(thr['now'][0] - wl[0]), (g, w, 'lightness', thr, wl)
            n = {'size': list(im0.size), 'level': r0['level'], 'seed': r0['seed'], 'tick': r0['tick'], 'rider': r0['rider'], 'view': r0['view'], 'bodies': r0['bodies'], 'pictures_drawn': r0['pictures'],
                 'sha256': {s: got[s][1]['sha256'] for s in STATES}, 'stills_made': {s: got[s][0]['made'] for s in STATES}, 'px_that_differ': int(d.sum()), 'box_of_all_that_differs': box,
                 'the_gate_by_the_state_px': {k: round(v, 2) for k, v in at.items()}, 'the_thresholds_middle_lightness_saturation': thr, 'the_walls_stone_middle_lightness_saturation': wl, 'the_walls_stone_px_read': int(wall.sum()),
                 'the_walls_pale_stone_lightness': round(pale, 4), 'share_of_the_threshold_paler_than_the_walls_pale_stone': paler}
            marks = [(box[1], 'first row that differs', INK), (box[3] - 1, 'last row that differs', INK)]
            if g == 'upper':
                wide = box[2] - box[0]
                cols = (box[0] + int(wide * INSET), box[2] - int(wide * INSET))
                rows = (box[1], box[3])
                flag_l = FLAG * wl[0]
                e0, e1 = edge_of(a0, cols, rows, flag_l), edge_of(a1, cols, rows, flag_l)
                assert (e0 >= 0).mean() >= MOST and (e1 >= 0).mean() >= MOST, (g, w)
                mid0 = int(np.median(e0[e0 >= 0]))
                near = float(((e0 >= 0) & (np.abs(e0 - mid0) <= STRAIGHT)).mean())
                e1v = e1[e1 >= 0]
                spread = float(np.percentile(e1v, 95) - np.percentile(e1v, 5))
                assert near >= MOST, (g, w, near)
                assert spread >= BROKEN, (g, w, spread)
                n['the_near_edge'] = {'columns_read': list(cols), 'as_it_is': {'middle_row': mid0, 'share_of_columns_within_px': [round(near, 3), STRAIGHT]},
                                      'the_offer': {'rows_5th_to_95th': [float(np.percentile(e1v, 5)), float(np.percentile(e1v, 95))], 'spread_px': spread, 'highest_row': int(e1v.min()), 'lowest_row': int(e1v.max())}}
                marks.append((mid0, 'the near edge as it is', RED))
            numbers['gates'][g][w] = n
            cx, cy = (box[0] + box[2]) // 2, (box[1] + box[3]) // 2
            def about(size):
                x = min(max(0, cx - size['w'] // 2), im0.width - size['w']); y = min(max(0, cy - size['h'] // 2), im0.height - size['h'])
                return (x, y, x + size['w'], y + size['h'])
            b, c = about(BOX), about(CUT)
            assert b[0] <= box[0] and box[2] <= b[2] and b[1] <= box[1] and box[3] <= b[3], (b, box)
            n['shown'] = {'box': list(b), 'cut': list(c)}
            panels[(g, w)] = (im0, im1, b, c, marks)
    assert len(trees) == 1, trees
    tree = trees.pop()
    numbers.update({'stills_tree': tree, 'browser': f0['browser'], 'drawing': f0['drawing']})
    off = json.load(open(os.path.join(offer, 'offer.json')))
    numbers['offer'] = off
    files = sorted(off['files_that_differ_from_the_kept'])
    assert files == ['run_low.png', 'run_low_1.png', 'run_low_2.png', 'run_top.png', 'run_top_1.png', 'run_top_2.png'], files
    assert off['part']['frames_added'] == 0 and off['part']['moved'] == {} and off['part']['else_moved'] == [], off['part']
    pk = off['pick']
    assert 'bites' not in off['worn']['run_low'] and all(off['differ'][n]['alpha_px_that_differ'] == 0 for n in ('run_low.png', 'run_low_1.png', 'run_low_2.png')), 'the lower wall\'s outline moved'
    U, L = numbers['gates']['upper'], numbers['gates']['lower']
    tone = lambda n: (f"the threshold's middle lightness {n['the_thresholds_middle_lightness_saturation']['now'][0]:.3f} as it is, {n['the_thresholds_middle_lightness_saturation']['worn'][0]:.3f} in the offer, the wall's stone {n['the_walls_stone_middle_lightness_saturation'][0]:.3f}; "
                      f"saturation {n['the_thresholds_middle_lightness_saturation']['now'][1]:.3f}, {n['the_thresholds_middle_lightness_saturation']['worn'][1]:.3f}, the wall's {n['the_walls_stone_middle_lightness_saturation'][1]:.3f}; "
                      f"the share of the threshold paler than the wall's pale stone {n['share_of_the_threshold_paler_than_the_walls_pale_stone']['now']:.3f} as it is, {n['share_of_the_threshold_paler_than_the_walls_pale_stone']['worn']:.3f} in the offer")
    edge = lambda n: (f"as it is {n['the_near_edge']['as_it_is']['share_of_columns_within_px'][0]:.2f} of the columns read have their lowest row of flag within {STRAIGHT} px of row {n['the_near_edge']['as_it_is']['middle_row']}; "
                      f"in the offer those rows run from {n['the_near_edge']['the_offer']['highest_row']} to {n['the_near_edge']['the_offer']['lowest_row']} and spread {n['the_near_edge']['the_offer']['spread_px']:.0f} px (their 5th to their 95th of 100)")
    legend = [
        ('THE ORDER, AND WHAT THIS SHEET IS', "Row O1362 of work/OWED.md, the lead's mail of Dec 5, 2026, 12:15 AM MT: \"the walls threshold of the gates cut: toned toward the walls own stone and its near edge broken, for the look sample of Phase 3\"; "
         "the fault it answers, in the same mail's words: the threshold is the palest and cleanest stone of the wall; its near edge is straight, with weeds on it. The lead, Dec 6, 2026, 10:23 PM MT: \"NEXT O1362 YES, a sheet first.\" "
         "NOTHING OF THE GAME IS CUT: the kept pieces are as they were (python3 assets-src/walls-la1/make.py --check: all as made, MEASURED after the offer's switch was written). The offer is made by assets-src/walls-la1/offer_threshold.py into a folder under out/ "
         "and shown by the walls' dev page from a pack made there. The gate of a Walled Courtyard in the upper wall and in the lower wall; in each pair the left picture is the gate as it is."),
        ('WHAT IS A TAKE, WHAT IS BY SCRIPT', f"NO NEW TAKE, no new picture from a tool. Every stone of the offer is a px of the kept WORKING take original/wall_run_top_t1.png (generated, model {MODEL}), toned or shaded by script; the bites of the near edge are cut by script "
         "(two hashed waves, their salt in the pick; no wall clock, no Math.random). The walls' takes now: 12 made, 12 kept as working pictures, 0 approved; the tripwire of 12 takes for a piece with no kept picture (Decision 132) is not touched: no take is made."),
        ('THE OFFER (the picks: assets-src/walls-la1/offer_threshold.py, PICK; the switch: make.py, WORN; none a number of the game)', f"(1) BOTH GATES, THE TONE: every px of the threshold goes toward the wall's own stone on the two piers' faces beside the way: its hue {pk['hue']} of the way, its saturation {pk['sat']} "
         f"(past the wall's: the shade that lies on the threshold greys it again on the way to the screen), its light {pk['light']}; a px darker than the threshold's middle keeps {pk['grain']} times its dark, which gives the flags the stains the walk's top lost. "
         f"On the piece (MEASURED by make.py): the threshold's middle hue, saturation and light {off['worn']['run_top']['the_thresholds_middle_hue_sat_light']} against the wall's stone {off['worn']['run_top']['the_walls_stone_beside_the_way']} at the upper gate. "
         f"(2) THE UPPER GATE ALONE, THE NEAR EDGE: {pk['bite_share']} of the edge is bitten, at most {pk['bite_px']} px of the take deep, none within {pk['inset_px']} px of a pier ({len(off['worn']['run_top']['bites'])} bites); in a bite lies the ground in the wall's own shade, and the step's dark follows the bites. "
         "The lower gate's iron stands on its near edge, so that edge is not moved: the lower wall's pieces differ in colour alone, in no px of their outline (MEASURED by offer_threshold.py: " + str(sum(off['differ'][n]['alpha_px_that_differ'] for n in ('run_low.png', 'run_low_1.png', 'run_low_2.png'))) + " px of alpha differ). The weeds on the edge are the scene's, not the wall's: not moved."),
        ('MEASURED ON THE STILLS, by this script (HLS, each of 0 to 1; a figure a still, read from the drawn picture)', "In each of the four pairs the two stills are NOT EQUAL pixel for pixel, and every px in which they differ lies within the gate's own item as the scene lists it "
         f"(px that differ: upper gate {U['wide']['px_that_differ']:,} wide, {U['phoneUpright']['px_that_differ']:,} upright; lower gate {L['wide']['px_that_differ']:,} wide, {L['phoneUpright']['px_that_differ']:,} upright); nothing else of the picture moves. "
         f"THE TONE, upper gate, wide: {tone(U['wide'])}. Upper gate, upright: {tone(U['phoneUpright'])}. Lower gate, wide: {tone(L['wide'])}. Lower gate, upright: {tone(L['phoneUpright'])}. "
         f"THE NEAR EDGE, upper gate, wide: {edge(U['wide'])}. Upright: {edge(U['phoneUpright'])}. "
         "The two stills of a pair hold one tick, one rider, one view, as many bodies and as many pictures drawn (STATED by the page's state, FACTS.json)."),
        ('WHAT IT WOULD MOVE, IF TAKEN (MEASURED on the offer\'s files by offer_threshold.py)', f"Of the {off['files_made']} files make.py writes, six differ from the kept ones: run_top.png and run_low.png (the proofs' wholes) and the pieces run_top_1, run_top_2, run_low_1, run_low_2. "
         "part.json does not move: no frame added, no frame's size or anchor moved, so land 1's pack holds as many frames as before and its room is not touched. No rule, no solid, no data moves: the gate is where it was."),
        ('THE TREES', f"THE STILLS WERE MADE ON THE TREE {tree} (agent/world-floors; it holds main {MAIN}, {main_words}); browser {numbers['browser']}, {numbers['drawing']}; seed {U['wide']['seed']}, {U['wide']['level']}. This script ran on the tree {here}."),
        ('MARGIN TICKS', "On the left picture of each pair at 100 percent: the first and the last row in which the two stills differ (dark); at the upper gate the row of the near edge as it is (red)."),
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number)', fault),
    ]
    pad, margin, gap = 28, 200, 14
    zw, zh = CUT['w'] * ZOOM, CUT['h'] * ZOOM
    W = pad + margin + 2 * BOX['w'] + 2 * zw + 3 * gap + pad
    text_w = W - 2 * pad
    title = f"Dusk Knight: land 1, FORTY-EIGHTH SHEET: AN OFFER FOR THE THRESHOLD OF THE TWO GATES, WORN (toned toward the wall's own stone, its near edge broken), beside the threshold as it is: the game's own painter, main {MAIN[:8]} with the trial head {TRIAL[:8]} of round T55 over it"
    under = "WORKING pictures and an OFFER, not approved: what Brandon has not seen is not approved. No new take: the offer is by script from the kept working take. Nothing of the game is cut before the lead's word."
    ph = max(BOX['h'], zh)
    height = pad + p7.head_height(title, under, text_w) + p7.legend_height(legend, text_w) + 20 + 4 * (40 + 28 + ph + 26) + 80 + 2 * pad
    sheet = Image.new('RGB', (W, height), PAPER)
    dr = ImageDraw.Draw(sheet)
    y = p7.head(dr, pad, pad, title, under, text_w)
    y = p7.lay_legend(dr, legend, pad, y, text_w) + 20
    names = {'upper': "THE UPPER WALL'S GATE", 'lower': "THE LOWER WALL'S GATE"}
    for g in GATES:
        for w in WINDOWS:
            im0, im1, b, c, marks = panels[(g, w)]
            n = numbers['gates'][g][w]
            dr.text((pad, y), f"{names[g]}, {p7.TITLES[w]} {n['size'][0]}x{n['size'][1]}: tick {n['tick']}; at 100% columns {b[0]} to {b[2]}, rows {b[1]} to {b[3]}; at {ZOOM * 100}% (nearest px) columns {c[0]} to {c[2]}, rows {c[1]} to {c[3]}", font=font(22, True), fill=INK)
            y += 40
            x = pad + margin
            for label, wd in ((TITLE['now'] + ', at 100 percent', BOX['w']), (TITLE['worn'] + ', at 100 percent', BOX['w']), (TITLE['now'] + f', at {ZOOM * 100} percent', zw), (TITLE['worn'] + f', at {ZOOM * 100} percent', zw)):
                dr.text((x, y), label, font=font(17, True), fill=INK); x += wd + gap
            y += 28
            x = pad + margin
            sheet.paste(im0.crop(b), (x, y))
            p7.ticks(dr, x, y, [(r - b[1], label, colour) for r, label, colour in marks], size=13)
            x += BOX['w'] + gap
            sheet.paste(im1.crop(b), (x, y)); x += BOX['w'] + gap
            for im in (im0, im1):
                k = im.crop(c)
                sheet.paste(k.resize((zw, zh), Image.NEAREST), (x, y)); x += zw + gap
            y += ph + 26
    for i, line in enumerate(wrap(dr, p7.CLOSING, font(21, True), text_w)): dr.text((pad, y + 8 + i * 28), line, font=font(21, True), fill=INK)
    name = f"Dusk Knight - Working - An offer for the threshold of land 1's two gates, worn, beside the threshold as it is, the game's own painter, main {MAIN[:8]} with T55's trial head {TRIAL[:8]} over it - forty-eighth sheet"
    if dry:
        sheet.save('/tmp/g/forty-eighth-dry.png'); print(json.dumps(numbers['gates'], indent=1)); return
    made = p7.save(sheet, name, numbers, 'forty-eighth-sheet.json')
    print(json.dumps(made))


if __name__ == '__main__':
    main()
