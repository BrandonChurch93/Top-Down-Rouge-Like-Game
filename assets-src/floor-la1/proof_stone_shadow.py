"""THE STANDING STONES' SHADOWS UNDER A MARK, ONE SMALL SHEET (the lead's order of Dec 7, 2026, 4:05 PM MT: the shadow
of the standing stones by the scene's foot line, "red first, ONE sha over db72ec09 with b41cfdef merged under it, a
small sheet at true size in the computer window and on the upright phone with a danger mark across one"; his ruling of
3:00 PM MT, (5): "the grounds painter lays those shadows flat with the ground and the solids painters lay none; red
first; no width changes and no new picture").
  python3 assets-src/floor-la1/proof_stone_shadow.py <before> <after> "<which main>"
Each folder is one run of tests/world/floors/dev/stone-mark-still.mjs --windows wide,phoneUpright (three stills a
window: bare, marks, stones; FACTS.json names the tree and the sha256 of the painter's file it was served).
BEFORE is the tree of the mend with src/world/floors/solids.ts as db72ec09 holds it (the one file of the game that
differs between the two shas in the floors' folders); AFTER is the tree of the mend. The script asserts both by the
files' sha256 against git.
IT PROVES, on the stills (PNG), READ FROM THE DRAWN PICTURE, before the page is written, for each window:
  1 the stills of BEFORE and AFTER are of one ride, tick, view and place of the knight and of the three stones;
  2 THE STAND-INS ARE DRAWN: the still with the mark differs from the bare one; the still with the stones differs
    from the one with the mark about each of the three places laid, and nowhere else;
  3 with no stone laid the two painters draw the same picture (bare and mark: equal, px for px);
  4 BEFORE AND AFTER ARE NOT EQUAL with the stones, every px in which they differ lies in the box of a stone's
    contact shadow (look.ts SOLID_SHADOW.wide by the row's body, things.json's oval; GROW px a side and PLACE px for
    the place allowed), and px differ at the stone the mark lies across; how many differ at each stone is said;
  5 how light those px are before and after (the mean of the three channels, of 255), and how many grew lighter.
It writes the page and stone-shadow-sheet.json into assets-src/floor-la1/proof/."""
import hashlib, json, os, re, subprocess, sys
sys.dont_write_bytecode = True

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'walls-la1'))
import proof25 as p25  # noqa: E402
import proof35 as p35  # noqa: E402
import proof_tufts as pt  # noqa: E402
import proof_pillars as pp  # noqa: E402

# The script's own allowances and cuts: none a number of the game.
GROW = 3                  # px: a piece is drawn smoothed, so a changed px reaches a little past its place
PLACE = 16                # px: how far a drawn stone may stand from where the facts' view puts it
ZOOM = 2
CUT_L = (6.3, 5.3)        # L: the cut at true size, about the knight and the three stones, wide and tall
NEAR_L = (3.4, 2.2)       # L: the cut shown at ZOOM, about the stone the mark lies across
WINDOWS = ('wide', 'phoneUpright')
WINDOW = {'phoneUpright': 'THE UPRIGHT PHONE 1179x2556', 'wide': 'THE COMPUTER 1920x1080'}
STONES = ('small', 'medium', 'long')
MARKED = 'medium'
BEFORE_SHA, AFTER_SHA = 'db72ec095f7b3a54fe4128e5c2137c01a80cafea', '01c4febce402851fa7d195d71e0489969090a425'
PAINTER = 'src/world/floors/solids.ts'
PROOF = os.path.join(HERE, 'proof')
FAULTS = os.path.join(PROOF, 'stone-shadow-faults.txt')
MARK = "The standing stones' shadows under a mark"
MODEL_STONES = 'gpt_image_2_6_flare'   # RECIPE.md, the rows of original/solid_small_sheet_t1.png, solid_medium_sheet_t1.png, solid_long_sheet_t1.png


def sha_at(rev, path):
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


def cut(mask, box):
    H, W = mask.shape[:2]
    return mask[max(0, int(box[1])):min(H, int(box[3]) + 1), max(0, int(box[0])):min(W, int(box[2]) + 1)]


def main():
    if len(sys.argv) != 4: sys.exit(__doc__)
    d_before, d_after = [os.path.relpath(os.path.abspath(a), ROOT) for a in sys.argv[1:3]]
    main_words = sys.argv[3]
    FB, B = stills(d_before)
    FA, A = stills(d_after)
    head = p25.git('rev-parse', 'HEAD').stdout.strip()
    assert AFTER_SHA == FB['tree'] == FA['tree'], ('the stills were not made on the mend', FB['tree'], FA['tree'])
    assert p25.git('merge-base', '--is-ancestor', AFTER_SHA, 'HEAD').returncode == 0, 'this tree does not hold the mend'
    # WHICH PAINTER EACH RUN WAS SERVED: by the file's sha256 against git; every other file of the floors' painters as the mend holds it.
    assert FA['painters'][PAINTER] == sha_at(AFTER_SHA, PAINTER) == sha_at('HEAD', PAINTER) == pp.sha(PAINTER), 'AFTER was not served the mend\'s painter, or this tree holds another'
    assert FB['painters'][PAINTER] == sha_at(BEFORE_SHA, PAINTER), 'BEFORE was not served the painter of db72ec09'
    assert FA['painters'][PAINTER] != FB['painters'][PAINTER]
    for f in FA['painters']:
        if f != PAINTER: assert FA['painters'][f] == FB['painters'][f] == sha_at(AFTER_SHA, f) == sha_at(BEFORE_SHA, f), f
    apart = [n for n in p25.git('diff', '--name-only', BEFORE_SHA, AFTER_SHA, '--', 'src/world/floors', 'assets-src/floor-la1', 'assets-src/walls-la1', 'assets-src/props-la1').stdout.split('\n') if n and '/proof' not in n and not n.endswith(('.md', '.py'))]
    assert apart == [PAINTER], ('more than the painter differs between the two shas in the floors\' folders', apart)
    clean = lambda rows: sorted({' '.join(x.split()) for x in rows})
    dirty = clean(FA['notAsCommitted'] + FB['notAsCommitted'])
    assert f'M {PAINTER}' in clean(FB['notAsCommitted']) and f'M {PAINTER}' not in clean(FA['notAsCommitted']), 'the painter was swapped for BEFORE alone'
    things = json.load(open(os.path.join(ROOT, 'src/world/floors/things.json')))['shadow']
    wide, flat = look('SOLID_SHADOW'), things['hL'] / things['wL']
    rows = json.load(open(os.path.join(ROOT, 'src/world/floors/solids.json')))['solids']
    body = {}
    for c in STONES:
        bodies = {r['bodyL'] for r in rows if r['class'] == c}
        assert len(bodies) == 1, (c, 'the rows of a class do not hold one body', bodies)
        body[c] = bodies.pop()
    start = p25.setting('field_zoom_start')
    got = {}
    for w in WINDOWS:
        b, a = B[w, 'stones'], A[w, 'stones']
        same = lambda f: (f['seed'], f['level'], f['rider']['tick'], f['rider']['x'], f['rider']['y'], f['view'], f['places'], f['sizes'], f['lay'], f.get('marks'), f['laid'], f['counts']['standIns'], f['rider']['enemies'], f['near'])
        for st in ('bare', 'marks', 'stones'): assert same(B[w, st]) == same(A[w, st]), (w, st, 'the two runs are not one ride')
        assert a['laid']['marks'] == 1 and A[w, 'marks']['laid']['marks'] == 1 and A[w, 'bare']['laid']['marks'] == 0 and len(a['lay']) == len(STONES) and A[w, 'marks']['lay'] == []
        ppl, v = a['view']['pxPerL'], a['view']
        P = {(k, st): pt.read(f[w, st]['file']) for k, f in (('b', B), ('a', A)) for st in ('bare', 'marks', 'stones')}
        H, W = P['a', 'stones'].shape[:2]
        assert (W, H) == (a['width'], a['height'])
        at = {c: ((a['places'][c]['x'] - v['x']) * ppl + W / 2, (a['places'][c]['y'] - v['y']) * ppl + H / 2) for c in STONES}
        kx, ky = (a['rider']['x'] - v['x']) * ppl + W / 2, (a['rider']['y'] - v['y']) * ppl + H / 2
        # 3: with no stone laid the two painters draw the same picture.
        for st in ('bare', 'marks'): assert not pt.differs(P['b', st], P['a', st]).any(), (w, st, 'the painters differ where no stone was laid')
        # 2: the stand-ins are drawn, read from the picture: the mark; each stone about its place, and nothing elsewhere.
        marks_px = pt.differs(P['a', 'marks'], P['a', 'bare'])
        assert marks_px.any(), (w, 'no mark is drawn')
        drawn = pt.differs(P['a', 'stones'], P['a', 'marks'])
        drawn_b = pt.differs(P['b', 'stones'], P['b', 'marks'])
        about = {c: [at[c][0] - body[c] * ppl - PLACE, at[c][1] - 2 * body[c] * ppl - PLACE, at[c][0] + body[c] * ppl + PLACE, at[c][1] + body[c] * ppl + PLACE] for c in STONES}
        px_of = {c: int(cut(drawn, about[c]).sum()) for c in STONES}
        for c in STONES: assert px_of[c] > 0, (w, c, 'the stone is not drawn about the place it was laid at')
        union = np.zeros(drawn.shape, bool)
        for c in STONES: union[max(0, int(about[c][1])):int(about[c][3]) + 1, max(0, int(about[c][0])):int(about[c][2]) + 1] = True
        assert not (drawn & ~union).any(), (w, 'a stand-in is drawn away from the three places')
        # 4: before and after are not equal, and differ in the stones' shadows' boxes alone.
        d = pt.differs(P['b', 'stones'], P['a', 'stones'])
        assert d.any(), (w, 'BEFORE and AFTER are equal')
        oval = {c: [at[c][0] - 0.5 * body[c] * wide * ppl - GROW - PLACE, at[c][1] - 0.5 * body[c] * wide * flat * ppl - GROW - PLACE, at[c][0] + 0.5 * body[c] * wide * ppl + GROW + PLACE, at[c][1] + 0.5 * body[c] * wide * flat * ppl + GROW + PLACE] for c in STONES}
        for c in STONES:
            for o in STONES:
                if c < o: assert oval[c][2] < oval[o][0] or oval[o][2] < oval[c][0] or oval[c][3] < oval[o][1] or oval[o][3] < oval[c][1], (w, 'two shadows\' boxes meet', c, o)
        inside = np.zeros(d.shape, bool)
        for c in STONES: inside[max(0, int(oval[c][1])):int(oval[c][3]) + 1, max(0, int(oval[c][0])):int(oval[c][2]) + 1] = True
        assert not (d & ~inside).any(), (w, 'BEFORE and AFTER differ outside the shadows\' boxes', box_of(d & ~inside))
        differ_at = {c: int(cut(d, oval[c]).sum()) for c in STONES}
        assert sum(differ_at.values()) == int(d.sum())
        assert differ_at[MARKED] > 0, (w, 'BEFORE and AFTER are equal at the stone the mark lies across')
        db = box_of(d)
        # 2 again: THE MARK LIES ACROSS ONE SHADOW, read from the picture: px of the mark in that oval's box left of the stone's middle, bare ground in the box right of it; and no px of the mark in the other two stones' boxes.
        cx, cy = at[MARKED]
        rx, ry = 0.5 * body[MARKED] * wide * ppl, 0.5 * body[MARKED] * wide * flat * ppl
        oy, oxl, oxr = slice(max(0, int(cy - ry)), int(cy + ry) + 1), slice(max(0, int(cx - rx)), int(cx)), slice(int(cx), int(cx + rx) + 1)
        mark_on_shadow, mark_far = int(marks_px[oy, oxl].sum()), int(marks_px[oy, oxr].sum())
        assert mark_on_shadow > 0, (w, 'no mark is drawn across the shadow')
        assert mark_far < marks_px[oy, oxr].size, (w, 'the mark covers the whole shadow: no bare ground under it')
        mark_at = {c: int(cut(marks_px, oval[c]).sum()) for c in STONES}
        for c in STONES:
            if c != MARKED: assert mark_at[c] == 0, (w, c, 'the mark reaches a second stone\'s shadow')
        # 5: the light of those px.
        lb, la = P['b', 'stones'][d].mean(axis=1), P['a', 'stones'][d].mean(axis=1)
        # The shadow is laid AFTER as well: px of each oval's box that are darker with the stones than with the mark alone.
        darker_after = {c: int((cut(P['a', 'stones'].sum(axis=2), oval[c]) < cut(P['a', 'marks'].sum(axis=2), oval[c])).sum()) for c in STONES}
        for c in STONES: assert darker_after[c] > 0, (w, c, 'no px of the shadow\'s box is darker with the stone than without, AFTER')
        got[w] = {'window': w, 'tick': a['rider']['tick'], 'px_a_L': round(ppl, 3), 'the_stones_sizes_L': a['sizes'], 'the_stones_at_px': {c: [round(q, 1) for q in at[c]] for c in STONES}, 'the_knight_at_px': [round(kx, 1), round(ky, 1)],
                  'the_knights_round_and_the_marked_stones_are_apart_L': round(float(np.hypot(a['places'][MARKED]['x'] - a['rider']['x'], a['places'][MARKED]['y'] - a['rider']['y'])) - a['sizes'][MARKED] - a['rider']['radius'], 3),
                  'px_of_the_mark': int(marks_px.sum()), 'px_of_each_stone_after': px_of, 'px_of_the_stones_before': int(drawn_b.sum()), 'px_of_the_stones_after': int(drawn.sum()),
                  'px_that_differ_before_to_after': int(d.sum()), 'of_them_at_each_stone': differ_at, 'they_lie_in_px': db, 'the_shadows_boxes_px': {c: [round(q, 1) for q in oval[c]] for c in STONES},
                  'the_shadows_ovals_L': {c: [round(body[c] * wide, 3), round(body[c] * wide * flat, 3)] for c in STONES},
                  'their_light_before_of_255': round(float(lb.mean()), 1), 'their_light_after_of_255': round(float(la.mean()), 1), 'lighter_after': int((la > lb).sum()), 'darker_after': int((la < lb).sum()),
                  'px_of_the_mark_in_the_marked_shadows_box_left_of_the_stones_middle': mark_on_shadow, 'px_of_the_mark_right_of_it': mark_far, 'px_of_that_box_right_of_it': int(marks_px[oy, oxr].size), 'px_of_the_mark_in_each_shadows_box': mark_at,
                  'enemies_in_the_run': a['rider']['enemies'], 'the_levels_own_stones_within_6_L_of_the_knight': a['near'], 'the_scenes_stand_in_painters_on_the_page': a['counts']['standIns'],
                  'px_of_each_shadows_box_darker_with_the_stones_than_without_after': darker_after,
                  'before': b['file'], 'after': a['file'], 'before_sha256': b['sha256'], 'after_sha256': a['sha256']}
    numbers = {'made': 'python3 assets-src/floor-la1/proof_stone_shadow.py ' + ' '.join([d_before, d_after, json.dumps(main_words)]), 'the_tree': head, 'the_mend': AFTER_SHA, 'before_is': f'the tree of the mend with {PAINTER} of {BEFORE_SHA}',
               'not_as_committed_when_the_stills_were_made': dirty, 'painters': {'before': FB['painters'], 'after': FA['painters']}, 'main': main_words, 'GROW_px': GROW, 'PLACE_px': PLACE, 'windows': list(got.values()), 'pages': []}
    faults = open(FAULTS).read().strip().split('\n')
    title = f"Dusk Knight - Working - {MARK}, BEFORE (the painter of db72ec09) beside AFTER (01c4febc), LA1.4, the computer and the upright phone, {main_words}"
    under = ("WORKING pictures, not approved: what Brandon has not seen is not approved. "
             "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.")

    def proved(f):
        da, dk = f['of_them_at_each_stone'], f['px_of_each_shadows_box_darker_with_the_stones_than_without_after']
        return (f"{WINDOW[f['window']]}: tick {f['tick']}, {f['px_a_L']} px a L; the mark is drawn ({f['px_of_the_mark']:,} px differ from the bare still; {f['px_of_the_mark_in_the_marked_shadows_box_left_of_the_stones_middle']:,} of them in the medium stone's shadow's box left of the stone's middle, "
                f"{f['px_of_the_mark_right_of_it']:,} of the {f['px_of_that_box_right_of_it']:,} px right of it; none in the small or the long stone's box); each stone is drawn about the place laid "
                f"(px that differ from the still with the mark alone: small {f['px_of_each_stone_after']['small']:,}, medium {f['px_of_each_stone_after']['medium']:,}, long {f['px_of_each_stone_after']['long']:,}; none elsewhere); "
                f"with no stone laid BEFORE and AFTER are equal px for px (bare, and the mark alone); WITH THE STONES THEY ARE NOT EQUAL: {f['px_that_differ_before_to_after']:,} px differ, all in a shadow's box "
                f"(at the medium stone, under the mark, {da['medium']:,}; at the small {da['small']:,}; at the long {da['long']:,}; columns {f['they_lie_in_px'][0]} to {f['they_lie_in_px'][2]}, rows {f['they_lie_in_px'][1]} to {f['they_lie_in_px'][3]}); "
                f"their mean light {f['their_light_before_of_255']} of 255 before, {f['their_light_after_of_255']} after; {f['lighter_after']:,} grew lighter, {f['darker_after']:,} darker; "
                f"px of each shadow's box darker AFTER with the stones than with the mark alone, the stone's own picture among them: small {dk['small']:,}, medium {dk['medium']:,}, long {dk['long']:,} (that the foot lays the oval, and the stone none, is held by tests/world/floors/stone-shadow.test.ts, not by this count).")

    f0 = got[WINDOWS[0]]
    legend = [
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', ' '.join(faults)),
        ('WHAT THIS IS',
         "The lead's order of Dec 7, 2026, 4:05 PM MT on the scene's foot line (b41cfdef: each standing stone of the classes small, medium and long is listed once more with the form foot, after the ground and before the danger marks, where a painter of its own answers): "
         "\"the wider shadow of the standing stones by that foot, built as the pillars and the blocks was, red first, ONE sha over db72ec09 with b41cfdef merged under it, a small sheet at true size in the computer window and on the upright phone with a danger mark across one\"; "
         "by his word of 4:09 PM MT the width does not change (his ruling of 3:00 PM MT, (5): the ground's painter lays those shadows flat with the ground, the solids' painters none; no width change, no new picture). "
         "EACH ROW OF A WINDOW: BEFORE and AFTER at 100 percent (the still's own px, not scaled: the true size of that window), a cut that holds the knight and the three stones; then BEFORE and AFTER at 200 percent (each px of the still twice, not smoothed), a cut about the stone the mark lies across. "
         "BEFORE the stone's painter laid the shadow in the stone's own call, among the bodies and so OVER the mark; AFTER the stone's foot lays it with the ground, UNDER the mark, and the stone's painter lays the stone alone."),
        ('BEFORE IS NOT A CHECKOUT OF db72ec09 WHOLE (MY PICK, said)',
         f"BEFORE is the tree of the mend 01c4febc with ONE file as db72ec09 holds it, {PAINTER} (asserted by its sha256 against git on both runs; asserted too: it is the one file of the game that differs between the two shas in the floors' folders). "
         "So nothing but the cure differs between the two columns, both stand on one main and on the scene's foot line (with the painter of db72ec09 no painter answers for a foot, so the scene lists none: as db72ec09 draws it), and no second tree was made on a short disk."),
        ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT',
         f"NO TAKE WAS MADE FOR THIS SHEET AND NO PICTURE WAS ADDED OR CHANGED. THE THREE STONES are cut by script (assets-src/floor-la1/solids.py through make.py) from the kept working takes original/solid_small_sheet_t1.png, solid_medium_sheet_t1.png and solid_long_sheet_t1.png, "
         f"generated, model {MODEL_STONES}, named in each call; of the standing stones' sheets 3 takes were made, 3 are kept as working pictures, 0 approved. THE SHADOW is no picture of a take: the bodies' one soft oval, made by code, laid by the painter. "
         "THE GROUND, THE FLOWERS AND SMALL STONES OF THE FIELD are cut by script from takes, generated: " + '; '.join(f'{k}: {v}' for k, v in pt.MODELS.items()) + f' ({pt.TAKES}). The knight, the mark and the interface are of other parts.'),
        ('THE STAND-INS OF THE PAGE (read back from the drawn picture, below)',
         "The dev page (tests/world/floors/dev/block.ts, blocks(...)) shows the scene a COPY of the run's state that holds, beside the level's own solids, THREE STONES as solids of the land's own classes, of the sizes the rules give each (read by their names: block.ts, stoneSizes): "
         "a MEDIUM stone right of the knight, a gap from his round so that his picture does not cover its shadow; a SMALL stone up and to his left; a LONG stone below him, lying along the screen; and ONE mark in its tell made by no rule (a lane from the left that ends under the medium stone), "
         f"and no enemy and no boss (the run holds {A[WINDOWS[0], 'stones']['rider']['enemies']} enemies at that tick; the scene keeps its stand-in painters for {len(f0['the_scenes_stand_in_painters_on_the_page'])} kinds of other parts, as in the game). "
         f"The level's own stones within 6 L of the knight at that tick: {len(f0['the_levels_own_stones_within_6_L_of_the_knight'])}. "
         "The rules' state is not touched, so no stone holds the knight. Which picture of its class a stone wears is the painter's own reading of the stand-in's id. THE PAINTERS ARE THE GAME'S OWN: the page names none (asserted by the run)."),
        ('THE TREE AND THE RIDE',
         f"THE STILLS WERE MADE ON THE TREE OF THE MEND {AFTER_SHA} ({main_words}, and the scene's b41cfdef, merged under it; a sheet with a body: that main is later than the 9:28 PM main of Dec 4); this page was written on {head}, which holds the mend and the same painter (asserted). "
         f"NOT AS COMMITTED when the stills were made: {', '.join(dirty) if dirty else 'nothing'} (the painter: swapped for BEFORE alone and set back, asserted; the page's read of the stones' sizes, the stills' tools, the block's sheet's script and its list of faults: committed with this sheet). "
         f"The dev page's own run of the real rules at LA1.4, seed {A[WINDOWS[0], 'stones']['seed']}, the knight ridden to the right by inputs alone and then standing (no committed replay; no stored ride was recorded or played); assets-src/ packed by the game's own packer under out/ "
         "and entered through the app's door; the build's own scene and painters, no interface; each still drawn by the page's own scene at the whole tick (alpha 1), not window.game.draw(). "
         f"Both windows at the closer start (field_zoom_start {start} of src/data/settings.json, read; the run's own view)."),
        ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG), READ FROM THE DRAWN PICTURE',
         ' '.join(proved(f) for f in got.values()) + " For each window the stills of BEFORE and AFTER are of one ride, tick, view, place of the knight and places of the stones (asserted on the facts). "
         "A SHADOW'S BOX is the oval the painter lays (in L, wide by tall: " + ', '.join(f"{c} {f0['the_shadows_ovals_L'][c][0]} by {f0['the_shadows_ovals_L'][c][1]}" for c in STONES) + "; the body of the stone's row by look.ts SOLID_SHADOW.wide, as flat as things.json's oval), "
         f"with {GROW} px a side for a smoothed edge and {PLACE} px for the place: this script's own allowances. The width is the same before and after (no look value moved; tests/world/floors/stone-shadow.test.ts holds the oval's width)."),
        ('THE MARGIN', 'No ticks stand over a panel of this sheet.'),
    ]
    p35.OUT = PROOF
    for old in os.listdir(PROOF):
        if MARK in old: os.remove(os.path.join(PROOF, old))
    cuts = []
    blocks = []
    for w in WINDOWS:
        f = got[w]
        Bi, Ai = [Image.open(os.path.join(ROOT, f[k])).convert('RGB') for k in ('before', 'after')]
        Wd, Ht = Ai.size
        cw, ch = min(Wd, int(round(CUT_L[0] * f['px_a_L']))), min(Ht, int(round(CUT_L[1] * f['px_a_L'])))
        boxes = list(f['the_shadows_boxes_px'].values())
        lo_x, hi_x = min(q[0] for q in boxes), max(q[2] for q in boxes)
        lo_y, hi_y = min(q[1] for q in boxes), max(q[3] for q in boxes)
        box = pp.cut_about(Wd, Ht, (lo_x + hi_x) / 2, (lo_y + hi_y) / 2 - 0.08 * ch, cw, ch)
        for sb in boxes: assert box[0] <= sb[0] and box[1] <= sb[1] and sb[2] <= box[2] and sb[3] <= box[3], (w, 'a shadow is not whole in the cut', box, sb)
        assert box[0] <= f['the_knight_at_px'][0] < box[2] and box[1] <= f['the_knight_at_px'][1] < box[3], (w, 'the knight is not in the cut')
        assert Bi.crop(box).tobytes() != Ai.crop(box).tobytes(), (w, 'two panels set side by side are equal')
        nw, nh = int(round(NEAR_L[0] * f['px_a_L'])), int(round(NEAR_L[1] * f['px_a_L']))
        mx, my = f['the_stones_at_px'][MARKED]
        near = pp.cut_about(Wd, Ht, mx - 0.05 * nw, my - 0.12 * nh, nw, nh)
        sb = f['the_shadows_boxes_px'][MARKED]
        assert near[0] <= sb[0] and near[1] <= sb[1] and sb[2] <= near[2] and sb[3] <= near[3], (w, 'the marked stone\'s shadow is not whole in the near cut', near, sb)
        assert Bi.crop(near).tobytes() != Ai.crop(near).tobytes(), (w, 'two panels set side by side are equal')
        cuts.append({'window': w, 'cut_px': list(box), 'near_cut_px': list(near)})
        big = lambda im: im.crop(near).resize(((near[2] - near[0]) * ZOOM, (near[3] - near[1]) * ZOOM), Image.NEAREST)
        row = [("BEFORE (the painter of db72ec09), 100 percent: the shadows laid with the stones, over the mark", Bi.crop(box), []), ("AFTER (01c4febc), 100 percent: the shadows laid by the stones' feet, under the mark", Ai.crop(box), []),
               (f"BEFORE, {ZOOM}00 percent, the medium stone under the mark", big(Bi), []), (f"AFTER, {ZOOM}00 percent, the medium stone under the mark", big(Ai), [])]
        blocks.append((f"{WINDOW[w]} at its true size and at {ZOOM}00 percent: {f['px_a_L']} px a L, tick {f['tick']}", [row]))
    for h_, _ in blocks:
        width = max(2 * 28 + sum(p.width for _, p, _ in r) + 14 * (len(r) - 1) for _, rs in blocks for r in rs)
        assert p25.font(23, True).getlength(h_) <= width - 2 * 28, ('a heading is wider than its page', h_)
    p35.page(title, under, legend, blocks, title, numbers)
    numbers['the_panels_cuts'] = cuts
    json.dump(numbers, open(os.path.join(PROOF, 'stone-shadow-sheet.json'), 'w'), indent=1)
    for f in got.values(): print(proved(f))
    for pg in numbers['pages']: print(pg)


if __name__ == '__main__':
    main()
