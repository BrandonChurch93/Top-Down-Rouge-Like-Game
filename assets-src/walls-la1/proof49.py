"""The forty-ninth sheet, PAGE C: THE LOWER GATE'S THRESHOLD AS IT WAS BESIDE THE CUT, WITH THE STONES BESIDE IT (the lead's
mail of Dec 6, 2026, 11:50 PM MT: "the small page of the lower gate, as it was beside the cut, wide and upright phone at
true size and enlarged, with the stones beside it in the picture, since your own fault (the threshold warmer than the
stones beside it, near the bare grounds brown) is ruled on that page."; Dec 7, 2026, 2:32 AM MT: "Page C (the lower gate)
yes."). NOTHING OF THE GAME MOVES BY THIS SHEET: the cut is the tree's own kept pieces; the threshold as it was lies under
out/ alone.

  python3 assets-src/walls-la1/offer_threshold.py --as-it-was out/work/floors/threshold-was
  node tests/world/floors/dev/walls-still.mjs --windows wide,phoneUpright --gate --own-view --lower --out out/work/floors/gate/cut-lower
  node tests/world/floors/dev/walls-still.mjs --windows wide,phoneUpright --gate --own-view --lower --packed --offer out/work/floors/threshold-was --out out/work/floors/gate/was-lower
  python3 assets-src/walls-la1/proof49.py out/work/floors/gate out/work/floors/threshold-was "<the main, in words>" assets-src/walls-la1/forty-ninth-sheet-faults.txt

The stills are the build's own scene on the walls' dev page, a run of the real rules ridden by the page's own rider, the
game's painter at a whole tick. This script changes no pixel of a still but the close cuts' enlarging (nearest pixel)
and the JPEG's own loss (quality 92).

FACTS.json says only which tick, rider, view and gate a still holds. WHAT THE THRESHOLD IS, IS READ BACK FROM THE DRAWN
PICTURE, in each window:
  - the two stills (as it was, the cut) are not equal pixel for pixel (asserted), and every px in which they differ lies
    within the gate's own item as the scene lists it (its half breadth and half depth about its middle, and SLACK px;
    asserted): nothing else of the picture moves;
  - THE THRESHOLD is the px in which the two stills differ; THE STONES BESIDE IT are the wall's px beside the gate (SIDE
    columns to each side over the same rows and OVER rows over them) that are no outline and no green and do not differ;
    THE PALE QUARTER of the stones is those of them lighter than PALE of 100 of their own lightness (the blocks' lit
    tops, which the eye sets the threshold against first);
    THE BARE GROUND is the px of the field over the wall, within the picture shown at 100 percent, whose hue is browner
    than BROWN degrees (the grass and the worn green are not). Of each the middle (the median) hue in degrees, lightness
    and saturation (HLS) are written, and the middle colour is laid on the page as a swatch, by this script;
  - HOW WARM: the hues of the four are written (they lie within a few degrees of each other: the wall's stone is a
    warm stone); what tells them apart is how strong the colour is and how light. Asserted, each window: by the
    middle the cut threshold's saturation lies over the threshold's as it was and UNDER the stones' beside it, and
    the stones' under the bare ground's. Written, not asserted: where the threshold's saturation lies on the way from
    the stones' (0) to the bare ground's (1); the share of the threshold's px whose colour is stronger than the
    stones' middle; the same middles of the threshold's FAR half and NEAR half (the rows that differ, halved), since
    the fault named the far half.
It writes proof/forty-ninth-sheet.json beside the page."""
import json, os, subprocess, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import proof7 as p7  # noqa: E402
from proof import font, wrap, MODEL  # noqa: E402

PAPER, INK, DIM, RED = p7.PAPER, p7.INK, p7.DIM, p7.RED
MAIN = '82bb60995024b81c7349015be89c2c66b506280a'
BEFORE = 'aa7a56e94bc7d9168baa6a36df03a1cd775a57a1'    # the head whose pieces are the threshold as it was (git holds them)
WINDOWS = ('wide', 'phoneUpright')
STATES = ('was', 'cut')
TITLE = {'was': 'AS IT WAS (before the cut)', 'cut': 'THE CUT (in the game now)'}
FILE = 'walls-{w}-lower-gate-in-the-game.png'
# The script's own, none a number of the game.
BOX = {'w': 620, 'h': 300}       # px of the still shown at 100 percent, about the middle of what differs
CUT = {'w': 627, 'h': 170}       # px of the still shown doubled, about the middle of what differs: as broad as the two pictures over it
ZOOM = 2
SLACK = 4                        # px: how far past the gate's own item (its half breadth, its half depth) a px may differ
SIDE = 110                       # px: the wall's stone is read in this many columns on each side of what differs
OVER = 40                        # px: and in this many rows over what differs
OUTLINE = 55                     # of 255: a px no channel of which is lighter is outline, not stone
CLEAR = 8                        # px: the field is read this far over the wall's far edge, clear of its line
PALE = 75                        # of 100: the wall's pale stone is its px lighter than this place of its lightness, the darkest first
BROWN = 40                       # degrees of hue: a px of the field redder than this is bare ground, not grass
SWATCH = {'w': 180, 'h': 44}


def git(*a):
    return subprocess.run(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', *a], cwd=ROOT, capture_output=True, text=True, env={**os.environ, 'GIT_NO_LAZY_FETCH': '1'})


def read(folder, window):
    facts = json.load(open(os.path.join(folder, 'FACTS.json')))
    name = FILE.format(w=window)
    row = next(r for r in facts['stills'] if r['kind'] == 'in the game' and r['window'] == window and os.path.basename(r['file']) == name)
    im = Image.open(os.path.join(folder, name)).convert('RGB')
    assert im.size == (row['width'], row['height']), im.size
    return facts, row, im


def hls(a):
    """Hue in degrees, lightness and saturation (HLS, each of 0 to 1) of an array of RGB px."""
    f = a.reshape(-1, 3).astype(np.float64) / 255.0
    mx, mn = f.max(axis=1), f.min(axis=1)
    l = (mx + mn) / 2
    span = np.maximum(mx - mn, 1e-9)
    s = np.where(mx == mn, 0.0, (mx - mn) / np.maximum(np.where(l > 0.5, 2.0 - mx - mn, mx + mn), 1e-9))
    r, g, b = f[:, 0], f[:, 1], f[:, 2]
    h = np.where(mx == r, ((g - b) / span) % 6, np.where(mx == g, (b - r) / span + 2, (r - g) / span + 4)) * 60
    return h, l, s


def middle(a):
    """The middle hue (degrees), lightness, saturation, and the middle colour (each channel's median) of the px."""
    h, l, s = hls(a)
    return {'hue_degrees': round(float(np.median(h)), 1), 'lightness': round(float(np.median(l)), 4), 'saturation': round(float(np.median(s)), 4),
            'colour': [int(np.median(a.reshape(-1, 3)[:, i])) for i in range(3)], 'px': int(a.reshape(-1, 3).shape[0])}


def gate_px(row):
    """The gate as the scene lists it (the item of the look `gate`), in the still's px: its middle, its half breadth
    (x2), its half depth (size)."""
    g, v = row['gates'][0], row['view']
    ppl = row['width'] / v['w']
    assert abs(ppl - row['height'] / v['h']) < 1e-6 * ppl, (ppl, row['height'] / v['h'])
    return {'px_per_L': ppl, 'x': (g['x'] - (v['x'] - v['w'] / 2)) * ppl, 'half': g['x2'] * ppl, 'deep': g['size'] * ppl, 'y': (g['y'] - (v['y'] - v['h'] / 2)) * ppl}


def main():
    stills, offer, main_words, faults = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
    fault = open(faults).read().strip().replace('\n', ' ')
    here = git('rev-parse', 'HEAD').stdout.strip()
    dry = os.environ.get('SHEET_DRY') == '1'       # a dry page of an uncommitted script: it is written outside the repo and is never mailed
    assert dry or git('status', '--porcelain', '--', 'assets-src/walls-la1', 'tests/world/floors', 'src/world/floors').stdout.strip() == '', 'the tree is not clean'
    numbers = {'made': 'python3 assets-src/walls-la1/proof49.py', 'tree': here, 'main': MAIN, 'windows': {}, 'fault': fault}
    panels, trees = {}, set()
    for w in WINDOWS:
        got = {s: read(os.path.join(stills, f'{s}-lower'), w) for s in STATES}
        (f0, r0, im0), (f1, r1, im1) = got['was'], got['cut']
        for k in ('tick', 'seed', 'level', 'rider', 'view', 'bodies', 'pictures', 'parts', 'alpha', 'gates'): assert r0[k] == r1[k], (w, k)
        assert r0['alpha'] == 1, r0['alpha']
        assert f0['tree'] == f1['tree'] and f0.get('offer') is not None and f1.get('offer') is None, (f0['tree'], f1['tree'])
        assert f0['feet'] == f1['feet'] and f0['field'] == f1['field'] and f0['quiet'] == f1['quiet'], w
        assert git('merge-base', '--is-ancestor', MAIN, f0['tree']).returncode == 0, 'the stills\' tree does not hold the main'
        trees.add(f0['tree'])
        a0, a1 = np.asarray(im0), np.asarray(im1)
        d = p7.differ(im0, im1)
        assert d.any(), (w, 'equal pixel for pixel')
        ys, xs = np.nonzero(d)
        box = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]
        at = gate_px(r0)
        assert at['x'] - at['half'] - SLACK <= box[0] and box[2] <= at['x'] + at['half'] + SLACK, (w, box, at)
        assert at['y'] - at['deep'] - SLACK <= box[1] and box[3] <= at['y'] + at['deep'] + SLACK, (w, box, at)
        cx, cy = (box[0] + box[2]) // 2, (box[1] + box[3]) // 2
        def about(size):
            x = min(max(0, cx - size['w'] // 2), im0.width - size['w']); y = min(max(0, cy - size['h'] // 2), im0.height - size['h'])
            return (x, y, x + size['w'], y + size['h'])
        b, c = about(BOX), about(CUT)
        # the stones beside it: the wall's own px beside the gate, the same in both stills
        x0, x1 = max(0, box[0] - SIDE), min(im0.width, box[2] + SIDE)
        y0 = max(0, box[1] - OVER)
        beside = np.zeros(d.shape, bool)
        beside[y0:box[3], x0:box[0]] = True; beside[y0:box[3], box[2]:x1] = True
        wall = beside & (a0.max(axis=2) >= OUTLINE) & (a0[..., 1].astype(np.int16) <= a0[..., 0]) & ~d
        assert wall.sum() > 500, (w, int(wall.sum()))
        assert np.array_equal(a0[wall], a1[wall])
        # all that differs and all the stones read lie in the picture shown at 100 percent
        assert b[0] <= x0 and x1 <= b[2] and b[1] <= y0 and box[3] <= b[3], (b, box, x0, x1, y0)
        assert c[0] <= box[0] and box[2] <= c[2] and c[1] <= box[1] and box[3] <= c[3], (c, box)
        # the bare ground: the field over the wall, within the picture shown, redder than the grass
        far = int(at['y'] - at['deep']) - CLEAR
        assert far - b[1] > 40, (w, far, b)
        field = np.zeros(d.shape, bool)
        field[b[1]:far, b[0]:b[2]] = True
        hue = hls(a0)[0].reshape(d.shape)
        ground = field & (hue < BROWN) & (a0.max(axis=2) >= OUTLINE)
        assert ground.sum() > 500, (w, int(ground.sum()))
        assert np.array_equal(a0[ground], a1[ground])
        m = {'the_threshold_as_it_was': middle(a0[d]), 'the_threshold_cut': middle(a1[d]), 'the_stones_beside_it': middle(a0[wall]), 'the_bare_ground': middle(a0[ground])}
        # the pale of the stones: what the eye sets the threshold against first, the lit tops of the blocks beside it
        lw = hls(a0)[1].reshape(d.shape)
        m['the_pale_of_the_stones_beside_it'] = middle(a0[wall & (lw >= np.percentile(lw[wall], PALE))])
        st, gr = m['the_stones_beside_it'], m['the_bare_ground']
        # how warm: by the middle the cut is stronger in colour than it was, weaker than the stones beside it, and the stones weaker than the bare ground
        assert m['the_threshold_as_it_was']['saturation'] < m['the_threshold_cut']['saturation'] < st['saturation'] < gr['saturation'], (w, m)
        half = (box[1] + box[3]) // 2
        rows = np.arange(d.shape[0])[:, None]
        stronger = lambda a, mask: round(float((hls(a[mask])[2] > st['saturation']).mean()), 4)
        toward = {}
        for s, n, a in (('was', 'the_threshold_as_it_was', a0), ('cut', 'the_threshold_cut', a1)):
            toward[s] = {'saturation_on_the_way_from_the_stones_0_to_the_bare_ground_1': round((m[n]['saturation'] - st['saturation']) / (gr['saturation'] - st['saturation']), 3),
                         'lightness_less_the_stones': round(m[n]['lightness'] - st['lightness'], 4), 'hue_less_the_stones_degrees': round(m[n]['hue_degrees'] - st['hue_degrees'], 1),
                         'share_of_its_px_stronger_in_colour_than_the_stones_middle': stronger(a, d),
                         'the_far_half': {**middle(a[d & (rows < half)]), 'share_stronger_than_the_stones_middle': stronger(a, d & (rows < half))},
                         'the_near_half': {**middle(a[d & (rows >= half)]), 'share_stronger_than_the_stones_middle': stronger(a, d & (rows >= half))}}
        n = {'size': list(im0.size), 'level': r0['level'], 'seed': r0['seed'], 'tick': r0['tick'], 'rider': r0['rider'], 'view': r0['view'], 'bodies': r0['bodies'], 'pictures_drawn': r0['pictures'],
             'sha256': {s: got[s][1]['sha256'] for s in STATES}, 'stills_made': {s: got[s][0]['made'] for s in STATES}, 'px_that_differ': int(d.sum()), 'box_of_all_that_differs': box,
             'the_gate_by_the_state_px': {k: round(v, 2) for k, v in at.items()}, 'middles': m, 'the_threshold_against_the_stones_and_the_bare_ground': toward, 'the_rows_halved_at': half,
             'shown': {'box': list(b), 'cut': list(c)}, 'the_field_read_over_row': far}
        numbers['windows'][w] = n
        marks = [(box[1], 'first row that differs', INK), (box[3] - 1, 'last row that differs', INK)]
        panels[w] = (im0, im1, b, c, marks)
    assert len(trees) == 1, trees
    tree = trees.pop()
    numbers.update({'stills_tree': tree, 'browser': f0['browser'], 'drawing': f0['drawing']})
    off = json.load(open(os.path.join(offer, 'offer.json')))
    was = off['as_it_was']
    assert was['before'] == BEFORE and was['the_pieces_that_differ_are_the_same_bytes_as_git_holds_at_before'] is True, was
    numbers['as_it_was'] = {'as_it_was': was, 'files_that_differ_from_the_kept': sorted(off['files_that_differ_from_the_kept'])}
    # the page may be written on a tree that differs from the stills' by this script and its faults alone
    if tree != here:
        moved = [p for p in git('diff', '--name-only', tree, here).stdout.split('\n') if p]
        allowed = ('assets-src/walls-la1/proof49.py', 'assets-src/walls-la1/forty-ninth-sheet-faults.txt')
        assert dry or all(p in allowed for p in moved), moved
        numbers['files_that_differ_between_the_two_trees'] = moved
    Wd, Up = numbers['windows']['wide'], numbers['windows']['phoneUpright']
    def tone(n):
        m, t = n['middles'], n['the_threshold_against_the_stones_and_the_bare_ground']
        f = lambda k: f"hue {k['hue_degrees']:.1f} degrees, lightness {k['lightness']:.3f}, saturation {k['saturation']:.3f}"
        way = 'saturation_on_the_way_from_the_stones_0_to_the_bare_ground_1'
        share = 'share_of_its_px_stronger_in_colour_than_the_stones_middle'
        return (f"the stones beside it {f(m['the_stones_beside_it'])} ({m['the_stones_beside_it']['px']:,} px), their pale quarter (the blocks' lit tops) {f(m['the_pale_of_the_stones_beside_it'])}; the bare ground {f(m['the_bare_ground'])} ({m['the_bare_ground']['px']:,} px); "
                f"the threshold AS IT WAS {f(m['the_threshold_as_it_was'])}; CUT {f(m['the_threshold_cut'])} ({n['px_that_differ']:,} px each). "
                f"The cut threshold's far half {f(t['cut']['the_far_half'])}; its near half {f(t['cut']['the_near_half'])}. "
                f"On the way from the stones' saturation (0) to the bare ground's (1) the threshold lay at {t['was'][way]:+.2f} as it was and lies at {t['cut'][way]:+.2f} cut (under 0 is greyer than the stones); "
                f"the share of its px stronger in colour than the stones' middle: {t['was'][share]:.2f} as it was, {t['cut'][share]:.2f} cut (far half {t['cut']['the_far_half']['share_stronger_than_the_stones_middle']:.2f}, near half {t['cut']['the_near_half']['share_stronger_than_the_stones_middle']:.2f}); "
                f"its lightness less the stones' {t['was']['lightness_less_the_stones']:+.3f} as it was, {t['cut']['lightness_less_the_stones']:+.3f} cut")
    legend = [
        ('THE ORDER, AND WHAT THIS PAGE IS', "The lead, Dec 6, 2026, 11:50 PM MT: \"the small page of the lower gate, as it was beside the cut, wide and upright phone at true size and enlarged, with the stones beside it in the picture, "
         "since your own fault (the threshold warmer than the stones beside it, near the bare grounds brown) is ruled on that page.\" Dec 7, 2026, 2:32 AM MT: \"Page C (the lower gate) yes.\" "
         "The gate of a Walled Courtyard in the lower wall. THE CUT is the worn threshold of row O1362, in the game since the round T55 (the tree's own kept pieces). AS IT WAS is the same wall with the pieces of the head "
         f"{BEFORE[:8]}, the last before the cut, laid over it under out/ alone (offer_threshold.py --as-it-was: the pieces that differ are the same bytes as git holds at that head, MEASURED there). NOTHING OF THE GAME MOVES BY THIS PAGE."),
        ('WHAT IS A TAKE, WHAT IS BY SCRIPT', f"NO NEW TAKE, no new picture from a tool. Both thresholds are px of the kept WORKING take original/wall_run_top_t1.png (generated, model {MODEL}); the cut is that take toned by script "
         "(assets-src/walls-la1/make.py, WORN). The walls' takes: 12 made, 12 kept as working pictures, 0 approved. The swatches under each window are laid by this script: the middle colour (each channel's median) of the px named."),
        ('MEASURED ON THE STILLS, by this script (HLS, the median; read from the drawn picture)', "Hue in degrees, lightness and saturation of 0 to 1. In each window the two stills are NOT EQUAL pixel for pixel, and every px in which they differ lies within the gate's own item as the scene lists it "
         f"({Wd['px_that_differ']:,} px wide, {Up['px_that_differ']:,} px upright): the wall, the iron, the ground and the weeds are the same px in both. THE THRESHOLD is the px that differ; THE STONES BESIDE IT are the wall's px within {SIDE} columns to each side "
         f"and {OVER} rows over, no outline, no green, and their PALE QUARTER those lighter than {PALE} of 100 of their own lightness; THE BARE GROUND is the field's px over the wall in the picture shown, redder than {BROWN} degrees of hue. "
         "ASSERTED in each window: by the middle the cut threshold's colour is stronger than it was, WEAKER than the stones' beside it, and the stones' weaker than the bare ground's. The four hues lie within a few degrees: the wall's own stone is a warm stone. "
         f"THE WIDE WINDOW: {tone(Wd)}. THE UPRIGHT PHONE: {tone(Up)}. "
         "The two stills of a pair hold one tick, one rider, one view, as many bodies and as many pictures drawn (STATED by the page's state, FACTS.json)."),
        ('THE TREES', f"THE STILLS WERE MADE ON THE TREE {tree} (agent/world-floors; it holds main {MAIN}, {main_words}); browser {numbers['browser']}, {numbers['drawing']}; seed {Wd['seed']}, {Wd['level']}; no stored ride played: the page's own rider. "
         f"This script ran on the tree {here}" + (", which differs from the stills' by this script and its list of faults alone." if tree != here else ".")),
        ('MARGIN TICKS', "On the left picture of each window at 100 percent: the first and the last row in which the two stills differ."),
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number)', fault),
    ]
    pad, margin, gap = 28, 200, 14
    zw, zh = CUT['w'] * ZOOM, CUT['h'] * ZOOM
    assert zw == 2 * BOX['w'] + gap, (zw, BOX)
    W = pad + margin + 2 * BOX['w'] + gap + pad
    text_w = W - 2 * pad
    title = f"Dusk Knight: land 1, FORTY-NINTH SHEET, PAGE C: THE LOWER GATE'S THRESHOLD AS IT WAS BESIDE THE CUT, with the stones beside it: the game's own painter, main {MAIN[:8]}"
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved. No new take. The question of the page: is the cut threshold warmer than the stones beside it, near the bare ground's brown?"
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    heads = {w: wrap(probe, f"{p7.TITLES[w]} {numbers['windows'][w]['size'][0]}x{numbers['windows'][w]['size'][1]}: tick {numbers['windows'][w]['tick']}; at 100% columns {panels[w][2][0]} to {panels[w][2][2]}, rows {panels[w][2][1]} to {panels[w][2][3]}; "
                             f"at {ZOOM * 100}% (nearest px) columns {panels[w][3][0]} to {panels[w][3][2]}, rows {panels[w][3][1]} to {panels[w][3][3]}", font(21, True), text_w) for w in WINDOWS}
    block = lambda w: 30 * len(heads[w]) + 10 + (28 + BOX['h'] + 12) + 2 * (28 + zh + 12) + 30 + SWATCH['h'] + 44
    height = pad + p7.head_height(title, under, text_w) + p7.legend_height(legend, text_w) + 20 + sum(block(w) for w in WINDOWS) + 80 + pad
    sheet = Image.new('RGB', (W, height), PAPER)
    dr = ImageDraw.Draw(sheet)
    y = p7.head(dr, pad, pad, title, under, text_w)
    y = p7.lay_legend(dr, legend, pad, y, text_w) + 20
    for w in WINDOWS:
        im0, im1, b, c, marks = panels[w]
        n = numbers['windows'][w]
        for line in heads[w]: dr.text((pad, y), line, font=font(21, True), fill=INK); y += 30
        y += 10
        x = pad + margin
        for st in STATES:
            dr.text((x, y), f"{TITLE[st]}, at 100 percent", font=font(17, True), fill=INK); x += BOX['w'] + gap
        y += 28
        x = pad + margin
        sheet.paste(im0.crop(b), (x, y))
        p7.ticks(dr, x, y, [(r - b[1], label, colour) for r, label, colour in marks], size=13)
        sheet.paste(im1.crop(b), (x + BOX['w'] + gap, y))
        y += BOX['h'] + 12
        for st, im in zip(STATES, (im0, im1)):
            dr.text((pad + margin, y), f"{TITLE[st]}, at {ZOOM * 100} percent (nearest px)", font=font(17, True), fill=INK)
            y += 28
            sheet.paste(im.crop(c).resize((zw, zh), Image.NEAREST), (pad + margin, y))
            y += zh + 12
        dr.text((pad + margin, y), "The middle colours, by script:", font=font(17, True), fill=INK)
        y += 30
        x = pad + margin
        for key, label in (('the_pale_of_the_stones_beside_it', "the stones' pale quarter"), ('the_stones_beside_it', 'the stones beside it'), ('the_threshold_as_it_was', 'the threshold as it was'), ('the_threshold_cut', 'the threshold cut'), ('the_bare_ground', 'the bare ground')):
            dr.rectangle([x, y, x + SWATCH['w'], y + SWATCH['h']], fill=tuple(n['middles'][key]['colour']), outline=INK)
            dr.text((x, y + SWATCH['h'] + 4), label, font=font(15), fill=INK)
            x += (2 * BOX['w'] + gap) // 5
        y += SWATCH['h'] + 44
    for i, line in enumerate(wrap(dr, p7.CLOSING, font(21, True), text_w)): dr.text((pad, y + 8 + i * 28), line, font=font(21, True), fill=INK)
    name = f"Dusk Knight - Working - The lower gate's threshold as it was beside the cut, with the stones beside it, land 1, the wide window and the upright phone, main {MAIN[:8]} - forty-ninth sheet"
    if dry:
        sheet.save('/tmp/g/forty-ninth-dry.png'); print(json.dumps({k: v['the_threshold_against_the_stones_and_the_bare_ground'] for k, v in numbers['windows'].items()})); return
    made = p7.save(sheet, name, numbers, 'forty-ninth-sheet.json')
    print(json.dumps(made))


if __name__ == '__main__':
    main()
