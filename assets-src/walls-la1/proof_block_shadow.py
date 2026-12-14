"""THE LYING BLOCK'S SHADOW UNDER A MARK, ONE SMALL SHEET (the lead's order of Dec 7, 2026, 3:13 PM MT: "the lying
block with a danger mark across its shadow and a body standing on the shadow, BEFORE (8915e724) beside AFTER
(467aee7d), on the upright phone and the computer, each at true size and at 200 percent, the scale written on each cut;
by the games own painters on your dev page").
  python3 assets-src/walls-la1/proof_block_shadow.py <before> <after> "<which main>"
Each folder is one run of tests/world/floors/dev/block-mark-still.mjs --windows wide,phoneUpright (three stills a
window: bare, marks, block; FACTS.json names the tree and the sha256 of the painter's file it was served).
BEFORE is this tree with src/world/floors/raised.ts as 8915e724 holds it (the one file of the game that differs between
the two shas in the floors' folders); AFTER is this tree as 467aee7d holds it. The script asserts both by the files'
sha256 against git.
IT PROVES, on the stills (PNG), READ FROM THE DRAWN PICTURE, before the page is written, for each window:
  1 the stills of BEFORE and AFTER are of one ride, tick, view and place of the knight and of the block;
  2 THE STAND-INS ARE DRAWN: the still with the mark differs from the bare one, and the still with the block differs
    from the one with the mark, in a box about the place the block was laid at;
  3 with no block the two painters draw the same picture (bare and mark: equal, px for px);
  4 BEFORE AND AFTER ARE NOT EQUAL with the block, and every px in which they differ lies in the box of the block's
    contact shadow (look.ts SOLID_SHADOW.wide, things.json's oval; GROW px a side and PLACE px for the place allowed);
  5 how light those px are before and after (the mean of the three channels, of 255), and how many grew lighter.
It writes the page and block-shadow-sheet.json under out/work/floors/block-shadow-sheet/ (no new sha is made for this
sheet, by the same order)."""
import json, os, re, subprocess, sys
sys.dont_write_bytecode = True

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'floor-la1'))
import proof25 as p25  # noqa: E402
import proof35 as p35  # noqa: E402
import proof_tufts as pt  # noqa: E402
import proof_pillars as pp  # noqa: E402

# The script's own allowances and cuts: none a number of the game.
GROW = 3              # px: a piece is drawn smoothed, so a changed px reaches a little past its place
PLACE = 16            # px: how far the drawn block may stand from where the facts' view puts it
ZOOM = 2
CUT_L = (3.6, 2.7)    # L: a cut about the knight and the block, wide and tall
WINDOWS = ('phoneUpright', 'wide')
WINDOW = {'phoneUpright': 'THE UPRIGHT PHONE 1179x2556', 'wide': 'THE COMPUTER 1920x1080'}
BEFORE_SHA, AFTER_SHA = '8915e72425f6f53b7816bc9fc46268bff1794642', '467aee7d33e10f1d678d0d466a8f83177e2498dc'
PAINTER = 'src/world/floors/raised.ts'
FAULTS = os.path.join(HERE, 'proof', 'block-shadow-faults.txt')
MARK = "The lying block's shadow under a mark"
MODEL_BLOCK = 'gpt_image_2_6_sunburst'


def sha_at(rev, path):
    import hashlib
    r = subprocess.run(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', 'show', f'{rev}:{path}'], cwd=ROOT, capture_output=True, env={**os.environ, 'GIT_NO_LAZY_FETCH': '1'})
    assert r.returncode == 0, (rev, path, r.stderr[:200])
    return hashlib.sha256(r.stdout).hexdigest()


def look(name):
    """A look value of src/world/floors/look.ts read by its name (no number typed here)."""
    src = open(os.path.join(ROOT, 'src/world/floors/look.ts')).read()
    m = re.search(r'export const ' + name + r' = \{ wide: ([0-9.]+) \} as const;', src)
    assert m, name
    return float(m.group(1))


def stills(folder):
    facts = json.load(open(os.path.join(ROOT, folder, 'FACTS.json')))
    out = {}
    for f in facts['facts']:
        assert pp.sha(f['file']) == f['sha256'], (f['file'], 'the still is not the picture the facts name')
        out[f['window'], f['state']] = f
    return facts, out


def box_of(mask):
    yy, xx = np.nonzero(mask)
    return [int(xx.min()), int(yy.min()), int(xx.max()) + 1, int(yy.max()) + 1]


def main():
    if len(sys.argv) != 4: sys.exit(__doc__)
    d_before, d_after = [os.path.relpath(os.path.abspath(a), ROOT) for a in sys.argv[1:3]]
    main_words = sys.argv[3]
    FB, B = stills(d_before)
    FA, A = stills(d_after)
    head = p25.git('rev-parse', 'HEAD').stdout.strip()
    assert head == AFTER_SHA == FB['tree'] == FA['tree'], ('the stills and this script are not on the hand-in', head, FB['tree'], FA['tree'])
    # WHICH PAINTER EACH RUN WAS SERVED: by the file's sha256 against git; every other file of the floors' painters as the hand-in holds it.
    assert FA['painters'][PAINTER] == sha_at(AFTER_SHA, PAINTER), 'AFTER was not served the hand-in\'s painter'
    assert FB['painters'][PAINTER] == sha_at(BEFORE_SHA, PAINTER), 'BEFORE was not served the painter of 8915e724'
    assert FA['painters'][PAINTER] != FB['painters'][PAINTER]
    for f in FA['painters']:
        if f != PAINTER: assert FA['painters'][f] == FB['painters'][f] == sha_at(AFTER_SHA, f) == sha_at(BEFORE_SHA, f), f
    apart = [n for n in p25.git('diff', '--name-only', BEFORE_SHA, AFTER_SHA, '--', 'src/world/floors', 'assets-src/floor-la1', 'assets-src/walls-la1', 'assets-src/props-la1').stdout.split('\n') if n and '/proof' not in n and not n.endswith(('.md', '.py'))]
    assert apart == [PAINTER], ('more than the painter differs between the two shas in the floors\' folders', apart)
    dirty = sorted({' '.join(x.split()) for x in FA['notAsCommitted'] + FB['notAsCommitted']})
    assert f'M {PAINTER}' in dirty and f'M {PAINTER}' not in [' '.join(x.split()) for x in FA['notAsCommitted']], 'the painter was swapped for BEFORE alone'
    things = json.load(open(os.path.join(ROOT, 'src/world/floors/things.json')))['shadow']
    wide, flat = look('SOLID_SHADOW'), things['hL'] / things['wL']
    start = p25.setting('field_zoom_start')
    got = {}
    for w in WINDOWS:
        b, a = B[w, 'block'], A[w, 'block']
        same = lambda f: (f['seed'], f['level'], f['rider']['tick'], f['rider']['x'], f['rider']['y'], f['view'], f['block'], f['door']['blockR'], f['lay'], f.get('marks'), f['laid'], f['counts']['standIns'], f['rider']['enemies'])
        for st in ('bare', 'marks', 'block'): assert same(B[w, st]) == same(A[w, st]), (w, st, 'the two runs are not one ride')
        assert a['laid']['ids'] == [-1] and a['laid']['marks'] == 1 and A[w, 'marks']['laid'] == {'ids': [], 'r': a['door']['blockR'], 'marks': 1} and A[w, 'bare']['laid']['marks'] == 0
        ppl, R, v = a['view']['pxPerL'], a['door']['blockR'], a['view']
        P = {(k, st): pt.read(f[w, st]['file']) for k, f in (('b', B), ('a', A)) for st in ('bare', 'marks', 'block')}
        H, W = P['a', 'block'].shape[:2]
        assert (W, H) == (a['width'], a['height'])
        cx, cy = (a['block']['x'] - v['x']) * ppl + W / 2, (a['block']['y'] - v['y']) * ppl + H / 2
        kx, ky = (a['rider']['x'] - v['x']) * ppl + W / 2, (a['rider']['y'] - v['y']) * ppl + H / 2
        # 3: with no block the two painters draw the same picture.
        for st in ('bare', 'marks'): assert not pt.differs(P['b', st], P['a', st]).any(), (w, st, 'the painters differ where no block lies')
        # 2: the stand-ins are drawn, read from the picture.
        marks_px = pt.differs(P['a', 'marks'], P['a', 'bare'])
        assert marks_px.any(), (w, 'no mark is drawn')
        blk = pt.differs(P['a', 'block'], P['a', 'marks'])
        assert blk.any(), (w, 'no block is drawn')
        bb = box_of(blk)
        reach_x = R * max(1, wide) * ppl + PLACE
        assert cx - reach_x <= bb[0] and bb[2] <= cx + reach_x and cy - 2 * R * ppl - PLACE <= bb[1] and bb[3] <= cy + R * ppl + PLACE, (w, 'the block is not drawn about the place it was laid at', bb, cx, cy)
        blk_b = pt.differs(P['b', 'block'], P['b', 'marks'])
        # 4: before and after are not equal, and differ in the shadow's box alone.
        d = pt.differs(P['b', 'block'], P['a', 'block'])
        assert d.any(), (w, 'BEFORE and AFTER are equal')
        db = box_of(d)
        rx, ry = R * wide * ppl, R * wide * flat * ppl
        oval = [cx - rx - GROW - PLACE, cy - ry - GROW - PLACE, cx + rx + GROW + PLACE, cy + ry + GROW + PLACE]
        assert oval[0] <= db[0] and oval[1] <= db[1] and db[2] <= oval[2] and db[3] <= oval[3], (w, 'BEFORE and AFTER differ outside the shadow\'s box', db, oval)
        # 2 again: THE MARK LIES ACROSS THE SHADOW, read from the picture: px of the mark in the oval's box on the knight's side of the block's middle, and bare ground (no px of the mark) in the box on the far side.
        oy, oxl, oxr = slice(max(0, int(cy - ry)), int(cy + ry) + 1), slice(max(0, int(cx - rx)), int(cx)), slice(int(cx), int(cx + rx) + 1)
        mark_on_shadow, mark_far = int(marks_px[oy, oxl].sum()), int(marks_px[oy, oxr].sum())
        assert mark_on_shadow > 0, (w, 'no mark is drawn across the shadow')
        assert mark_far < marks_px[oy, oxr].size, (w, 'the mark covers the whole shadow: no bare ground under it')
        # 5: the light of those px.
        lb, la = P['b', 'block'][d].mean(axis=1), P['a', 'block'][d].mean(axis=1)
        # The shadow is laid AFTER as well: px of the oval's box that are darker with the block than with the marks alone, outside the px the two painters draw alike... read on the whole box.
        ys, xs = slice(max(0, int(oval[1])), int(oval[3]) + 1), slice(max(0, int(oval[0])), int(oval[2]) + 1)
        darker_after = int((P['a', 'block'][ys, xs].sum(axis=2) < P['a', 'marks'][ys, xs].sum(axis=2)).sum())
        assert darker_after > 0
        # THE BODY ON THE SHADOW: px of the knight's picture (read: where the bare still differs from the same ride's ground is not known; so by the facts' place alone) said, and how many of the differing px lie on his side of the block's middle and above its row.
        on_knight_side = int(d[:, :int(cx)].sum())
        got[w] = {'window': w, 'tick': a['rider']['tick'], 'px_a_L': round(ppl, 3), 'the_blocks_radius_L': R, 'the_block_at_px': [round(cx, 1), round(cy, 1)], 'the_knight_at_px': [round(kx, 1), round(ky, 1)],
                  'the_knights_round_and_the_blocks_are_apart_L': round(float(np.hypot(a['block']['x'] - a['rider']['x'], a['block']['y'] - a['rider']['y'])) - R - a['rider']['radius'], 3),
                  'px_of_the_marks': int(marks_px.sum()), 'px_of_the_block_after': int(blk.sum()), 'px_of_the_block_before': int(blk_b.sum()), 'the_block_drawn_in_px': bb,
                  'px_that_differ_before_to_after': int(d.sum()), 'they_lie_in_px': db, 'the_shadows_box_px': [round(q, 1) for q in oval], 'the_shadows_oval_L': [round(2 * R * wide, 3), round(2 * R * wide * flat, 3)],
                  'their_light_before_of_255': round(float(lb.mean()), 1), 'their_light_after_of_255': round(float(la.mean()), 1), 'lighter_after': int((la > lb).sum()), 'darker_after': int((la < lb).sum()),
                  'of_them_left_of_the_blocks_middle': on_knight_side, 'px_of_the_mark_in_the_shadows_oval_box_left_of_the_blocks_middle': mark_on_shadow, 'px_of_the_mark_right_of_it': mark_far, 'px_of_that_box_right_of_it': int(marks_px[oy, oxr].size),
                  'the_shadow_reaches_past_the_blocks_round_L': round(R * (wide - 1), 3), 'enemies_in_the_run': a['rider']['enemies'], 'the_scenes_stand_in_painters_on_the_page': a['counts']['standIns'], 'px_of_the_shadows_box_darker_with_the_block_than_without_after': darker_after,
                  'before': b['file'], 'after': a['file'], 'before_sha256': b['sha256'], 'after_sha256': a['sha256']}
    numbers = {'made': 'python3 assets-src/walls-la1/proof_block_shadow.py ' + ' '.join([d_before, d_after, json.dumps(main_words)]), 'the_tree': head, 'before_is': f'this tree with {PAINTER} of {BEFORE_SHA}', 'not_as_committed_when_the_stills_were_made': dirty,
               'painters': {'before': FB['painters'], 'after': FA['painters']}, 'main': main_words, 'GROW_px': GROW, 'PLACE_px': PLACE, 'windows': list(got.values()), 'pages': []}
    faults = open(FAULTS).read().strip().split('\n')
    title = f"Dusk Knight - Working - {MARK}, BEFORE (the painter of 8915e724) beside AFTER (467aee7d), LA1.4, the upright phone and the computer, {main_words}"
    under = ("WORKING pictures, not approved: what Brandon has not seen is not approved. "
             "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.")

    def proved(f):
        return (f"{WINDOW[f['window']]}: tick {f['tick']}, {f['px_a_L']} px a L; the mark is drawn ({f['px_of_the_marks']:,} px differ from the bare still, {f['px_of_the_mark_in_the_shadows_oval_box_left_of_the_blocks_middle']:,} of them in the shadow's oval's box left of the block's middle, {f['px_of_the_mark_right_of_it']:,} of {f['px_of_that_box_right_of_it']:,} right of it) and the block is drawn "
                f"({f['px_of_the_block_after']:,} px differ from the still with the mark alone, in columns {f['the_block_drawn_in_px'][0]} to {f['the_block_drawn_in_px'][2]}, rows {f['the_block_drawn_in_px'][1]} to {f['the_block_drawn_in_px'][3]}, about the place laid); "
                f"with no block BEFORE and AFTER are equal px for px (bare, and the mark alone); WITH THE BLOCK THEY ARE NOT EQUAL: {f['px_that_differ_before_to_after']:,} px differ, all in the shadow's box "
                f"(columns {f['they_lie_in_px'][0]} to {f['they_lie_in_px'][2]}, rows {f['they_lie_in_px'][1]} to {f['they_lie_in_px'][3]}); their mean light {f['their_light_before_of_255']} of 255 before, {f['their_light_after_of_255']} after; "
                f"{f['lighter_after']:,} grew lighter, {f['darker_after']:,} darker; {f['of_them_left_of_the_blocks_middle']:,} of them lie left of the block's middle, the knight's side; the knight's round stands {f['the_knights_round_and_the_blocks_are_apart_L']} L from the block's (the facts; the shadow reaches {f['the_shadow_reaches_past_the_blocks_round_L']} L past the block's round).")

    legend = [
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', ' '.join(faults)),
        ('WHAT THIS IS',
         "The lead's order of Dec 7, 2026, 3:13 PM MT on the hand-in 467aee7d (the fallen block's contact shadow laid by its foot, flat with the ground under every mark; the standing block lays the block alone; his ruling of 3:00 PM MT, (5)): "
         "\"ONE SMALL SHEET NOW: the lying block with a danger mark across its shadow and a body standing on the shadow, BEFORE (8915e724) beside AFTER (467aee7d), on the upright phone and the computer, each at true size and at 200 percent\". "
         "EACH ROW OF A WINDOW: BEFORE and AFTER at 100 percent (the still's own px, not scaled: the true size of that window), then BEFORE and AFTER at 200 percent (each px of the still twice, not smoothed). "
         "THE BODY: the knight stands left of the block and a little higher on the screen (so the scene lists him before the block), his round touching the block's round: as near as the rules let a body of his round come. The shadow's oval is wider than the block's round by look.ts SOLID_SHADOW.wide alone, so that rim is all of the shadow a body of the rules can stand on; his hooves as drawn do not reach it (said among the faults). THE MARK: ONE lane from the left whose rounded end lies across the shadow: the shadow's side toward the knight under the mark, the far side on the bare ground."),
        ('BEFORE IS NOT A CHECKOUT OF 8915e724 WHOLE (MY PICK, said)',
         f"BEFORE is the tree of 467aee7d with ONE file as 8915e724 holds it, {PAINTER} (asserted by its sha256 against git on both runs; asserted too: it is the one file of the game that differs between the two shas in the floors' folders). "
         "So nothing but the cure differs between the two columns, both stand on one main, and no second tree was made on a short disk. 467aee7d also holds main d84a114e merged under it; what that main moved is in BOTH columns."),
        ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT',
         f"NO TAKE WAS MADE FOR THIS SHEET. THE BLOCK is cut by script (assets-src/walls-la1/block.py through make.py) from the kept working take original/fallen_chunk_t1.png (take 11 of the walls), generated, model {MODEL_BLOCK}, named in the call; "
         "the walls' takes are 14 made, 14 kept as working pictures, 0 approved. THE SHADOW is no picture of a take: the bodies' one soft oval, made by code, laid by the painter. "
         "THE GROUND, THE FLOWERS AND STONES OF THE FIELD are cut by script from takes, generated: " + '; '.join(f'{k}: {v}' for k, v in pt.MODELS.items()) + f' ({pt.TAKES}). The knight, the marks and the interface are of other parts.'),
        ('THE STAND-INS OF THE PAGE (read back from the drawn picture, below)',
         "No body of the gargoyle fights in these stills. The dev page (tests/world/floors/dev/block.ts, blocks(..., raised)) shows the scene a COPY of the run's state that holds ONE block as the field holds a block that lies "
         "(a barrier of the field's own list, round, of the radius the rules raise the block with, read by its name) and ONE mark in its tell made by no rule (a lane that ends under the block), and no enemy and no boss " + f"(the run holds {A[WINDOWS[0], 'block']['rider']['enemies']} enemies at that tick; the scene keeps its stand-in painters for their kinds on this page, and none draws where the copy holds no enemy). " + ""
         "The rules' state is not touched, so the block does not hold the knight: he stands where the page laid the block from him. THE PAINTERS ARE THE GAME'S OWN: the page names none (asserted by the run: the game's painter answers before the page does anything)."),
        ('THE TREE AND THE RIDE',
         f"THE STILLS WERE MADE ON THE TREE {head} ({main_words}, merged under it; a sheet with a body: that main is later than the 9:28 PM main of Dec 4), AFTER as committed but for the files named here, BEFORE with the one file swapped. "
         f"NOT AS COMMITTED when the stills were made: {', '.join(dirty) if dirty else 'nothing'} (the painter: swapped for BEFORE alone and set back, asserted; the page's stand-in, the stills' tool, this script and its list of faults: NO NEW SHA is made for this sheet, by the lead's order; they are committed with my next piece). "
         f"The dev page's own run of the real rules at LA1.4, seed {A[WINDOWS[0], 'block']['seed']}, the knight ridden to the right by inputs alone and then standing (no committed replay; no stored ride was recorded or played); assets-src/ packed by the game's own packer under out/ "
         "and entered through the app's door; the build's own scene and painters, no interface; each still drawn by the page's own scene at the whole tick (alpha 1), not window.game.draw(). "
         f"Both windows at the closer start (field_zoom_start {start} of src/data/settings.json, read; the run's own view)."),
        ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG), READ FROM THE DRAWN PICTURE',
         ' '.join(proved(f) for f in got.values()) + f" For each window the stills of BEFORE and AFTER are of one ride, tick, view, place of the knight and place of the block (asserted on the facts). "
         f"THE SHADOW'S BOX is the oval the painter lays ({got[WINDOWS[0]]['the_shadows_oval_L'][0]} by {got[WINDOWS[0]]['the_shadows_oval_L'][1]} L: the block's two radii by look.ts SOLID_SHADOW.wide, as flat as things.json's oval), "
         f"with {GROW} px a side for a smoothed edge and {PLACE} px for the place: this script's own allowances. The width is the same before and after (no look value moved)."),
        ('THE MARGIN', 'No ticks stand over a panel of this sheet.'),
    ]
    p35.OUT = os.path.join(ROOT, 'out', 'work', 'floors', 'block-shadow-sheet')
    os.makedirs(p35.OUT, exist_ok=True)
    for old in os.listdir(p35.OUT):
        if MARK in old: os.remove(os.path.join(p35.OUT, old))
    cuts = []
    blocks = []
    for w in WINDOWS:
        f = got[w]
        Bi, Ai = [Image.open(os.path.join(ROOT, f[k])).convert('RGB') for k in ('before', 'after')]
        Wd, Ht = Ai.size
        cw, ch = min(Wd, int(round(CUT_L[0] * f['px_a_L']))), min(Ht, int(round(CUT_L[1] * f['px_a_L'])))
        mx, my = (f['the_block_at_px'][0] + f['the_knight_at_px'][0]) / 2, (f['the_block_at_px'][1] + f['the_knight_at_px'][1]) / 2 - 0.15 * ch
        box = pp.cut_about(Wd, Ht, mx, my, cw, ch)
        sb = f['the_shadows_box_px']
        assert box[0] <= sb[0] and box[1] <= sb[1] and sb[2] <= box[2] and sb[3] <= box[3], (w, 'the shadow is not whole in the cut', box, sb)
        assert box[0] <= f['the_knight_at_px'][0] < box[2] and box[1] <= f['the_knight_at_px'][1] < box[3], (w, 'the knight is not in the cut')
        assert Bi.crop(box).tobytes() != Ai.crop(box).tobytes(), (w, 'two panels set side by side are equal')
        cuts.append({'window': w, 'cut_px': list(box)})
        big = lambda im: im.crop(box).resize(((box[2] - box[0]) * ZOOM, (box[3] - box[1]) * ZOOM), Image.NEAREST)
        row = [(f"BEFORE (the painter of 8915e724), 100 percent", Bi.crop(box), []), (f"AFTER (467aee7d), 100 percent", Ai.crop(box), []),
               (f"BEFORE (the painter of 8915e724), {ZOOM}00 percent", big(Bi), []), (f"AFTER (467aee7d), {ZOOM}00 percent", big(Ai), [])]
        blocks.append((f"{WINDOW[w]} at its true size and at {ZOOM}00 percent: {f['px_a_L']} px a L, tick {f['tick']}", [row]))
    for h_, _ in blocks:
        width = max(2 * 28 + sum(p.width for _, p, _ in r) + 14 * (len(r) - 1) for _, rs in blocks for r in rs)
        assert p25.font(23, True).getlength(h_) <= width - 2 * 28, ('a heading is wider than its page', h_)
    p35.page(title, under, legend, blocks, title, numbers)
    numbers['the_panels_cuts'] = cuts
    json.dump(numbers, open(os.path.join(p35.OUT, 'block-shadow-sheet.json'), 'w'), indent=1)
    for f in got.values(): print(proved(f))


if __name__ == '__main__':
    main()
