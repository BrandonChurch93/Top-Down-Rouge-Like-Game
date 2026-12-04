"""The eleventh sheet: the Bridge's deck, the kept floor's paving laid denser by script (the lead's mail of Dec 4,
2026, 10:00 AM MT, (b): "the kept floor with its paving laid denser on the Bridge's levels by script, no take. A still
before and after in the wide window and the upright phone; the share of the deck that is paving before and after,
MEASURED; and that no new picture enters the pack for it (or its bytes, if one does)").
  python3 assets-src/walls-la1/proof10.py <before> <built> <probe> "<trees, in words>"
The three folders are made by tests/world/floors/dev/walls-still.mjs --bridge --along 15 --own-view --in 0,2: <before>
without --deck (the field's floor, as the game lays the Bridge today), <built> with --deck on the branch's own look.ts
(DECK), <probe> with --deck on a look.ts whose one line of DECK is changed (the folder's probe.diff; on no branch).
This script changes no pixel of a still but the JPEG's own loss (quality 92). It PROVES before it writes, on the DRAWN
stills alone, in each window:
  - the three stills are not equal pixel for pixel, one to another, and each differs from its stand-ins still;
  - THE DECK'S ROWS: from the row under the stand-in wall's slab on the stand-ins still (the bound's line, found as
    the row under the last grey row: the stand-in wall is grey, the page's ground green) to the still's last row; it stops if the lower wall
    could be in the view (the view's lower side by FACTS.json against the legal ground's y1);
  - THE PAVING'S SHARE OF THE DECK: the share of the deck's px that are A SLAB'S LIT TOP by one rule of colour, the
    same on every still: PIL's HSV, saturation under PAVE_SAT and light over PAVE_LIGHT (the slabs are pale, the worn
    earth and the grass are not). It is a floor under the paving's whole share: the joints, the slabs' shaded sides
    and the slabs under the wall's shade are not counted; the armour, the well's and the pebbles' stone are counted,
    the same on each still (the same tick, the same things). It stops unless the share rises from still to still.
It writes proof/eleventh-sheet.json beside the sheet, and each whole still as a JPEG beside it."""
import json, os, re, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import proof5 as p5  # noqa: E402
import proof7 as p7  # noqa: E402
sys.path.insert(0, HERE)
from proof import font, wrap  # noqa: E402

PAPER, INK, DIM, RED = p5.PAPER, p5.INK, p5.DIM, p5.RED
WINDOWS = p5.WINDOWS
PAVE_SAT = 135       # of 255: under it a px is pale enough for a slab's top (the worn earth stands near 160, the grass over it)
PAVE_LIGHT = 110     # of 255: over it a px is lit enough for a slab's top
STATES = ('before', 'built', 'probe')
NAMES = {'before': 'BEFORE: the field\'s floor, as the game lays the Bridge today', 'built': 'A, ON THE BRANCH: the paving in courses, no group on another',
         'probe': 'B, A PROBE ON NO BRANCH: the groups half a cell on in every other row, laid over one another'}
CROP = {'wide': (980, 470), 'phoneUpright': (980, 470)}   # of each still at 100 percent


def slab_top(still):
    hsv = np.asarray(still.convert('HSV')).astype(np.int32)
    return (hsv[..., 1] < PAVE_SAT) & (hsv[..., 2] > PAVE_LIGHT)


def bound_row(S):
    """The row under the stand-in wall's slab on the stand-ins still: the first row of the deck. The stand-in wall
    is grey and its foot a dark line (red not under green); the page's ground is green, lit or in the wall's shade."""
    s = np.asarray(S).astype(np.int32)
    h = s.shape[0]
    grey = (s[..., 0] >= s[..., 1]).mean(axis=1)
    rows = np.nonzero(grey > 0.9)[0]
    rows = rows[rows < h // 2]
    assert rows.size, 'no stand-in slab of the upper wall stands on the stand-ins still'
    last = int(rows.max())
    assert grey[last + 1:last + 40].max() < 0.2, 'the row under the slab is not the page\'s ground'
    return last + 1, [int(rows.min()), last]


def main():
    dirs = dict(zip(STATES, sys.argv[1:4]))
    tree_words = sys.argv[4]
    facts = {k: json.load(open(os.path.join(v, 'FACTS.json'))) for k, v in dirs.items()}
    probe_diff = open(os.path.join(dirs['probe'], 'probe.diff')).read()
    changed = [ln for ln in probe_diff.splitlines() if ln[:1] in '+-' and not ln.startswith(('+++', '---'))]
    assert len(changed) == 2, changed
    vals = dict(re.findall(r'(cellL|cellHL|share): ([0-9.]+)', changed[1]))
    PROBE_WORDS = f"a cell {vals['cellL']} L by {vals['cellHL']} L, {vals['share']} of the cells hold a group"
    was = dict(re.findall(r'(cellL|cellHL|share): ([0-9.]+)', changed[0]))
    assert (was['cellL'], was['cellHL'], was['share']) == ('2.6', '1.25', '0.86'), was   # the sheet's words for A are the branch's line
    numbers = {'made': 'python3 assets-src/walls-la1/proof10.py', 'tree': facts['built']['tree'], 'tree_words': tree_words, 'browser': facts['built']['browser'], 'drawing': facts['built']['drawing'],
               'stills_made': {k: facts[k]['made'] for k in STATES}, 'probe_diff': changed, 'rule': {'pave_sat_under': PAVE_SAT, 'pave_light_over': PAVE_LIGHT, 'of': 255, 'space': "PIL's HSV"}, 'windows': {}}
    pics = {}
    for win in WINDOWS:
        S, _, sha_s = p5.read(dirs['built'], facts['built'], win, 'stand-ins')
        got = {k: p5.read(dirs[k], facts[k], win, 'in the game') for k in STATES}
        rows = [got[k][1] for k in STATES]
        assert all(r[j] == rows[0][j] for r in rows for j in ('tick', 'seed', 'rider', 'level', 'view')), [(r['tick'], r['rider']) for r in rows]
        ims = {k: got[k][0] for k in STATES}
        for a, b in (('before', 'built'), ('built', 'probe'), ('before', 'probe')):
            assert p7.differ(ims[a], ims[b]).any(), f'{win}: the stills {a} and {b} are equal pixel for pixel'
        for k in STATES:
            assert p7.differ(S, ims[k]).any(), f'{win}: the stand-ins still and the still {k} are equal pixel for pixel'
        r = rows[0]
        first, slab = bound_row(S)
        h = S.height
        assert r['bounds']['y1'] is not None and r['view']['y'] + r['view']['h'] / 2 < r['bounds']['y1'], f"{win}: the lower wall is in the view: {r['view']}"
        px_per_L = S.width / r['view']['w']
        line = (r['bounds']['y0'] - (r['view']['y'] - r['view']['h'] / 2)) * px_per_L
        assert abs(first - line) <= 1, (win, first, line)   # the still's own row against the state's line: they agree
        m = {'window_px': [S.width, S.height], 'px_per_L': round(px_per_L, 2), 'stand_in_slab_rows_px': slab, 'deck_rows_px': [first, h - 1], 'bounds_line_by_the_state_px': round(line, 2), 'deck_px': (h - first) * S.width,
             'deck_L_in_view': round((h - first) / px_per_L, 2), 'tick': r['tick'], 'rider': r['rider'], 'level': r['level'], 'seed': r['seed'], 'view': r['view'], 'bounds': r['bounds'], 'stand_ins_sha256': sha_s, 'states': {}}
        for k in STATES:
            top = slab_top(ims[k])[first:]
            m['states'][k] = {'slab_top_px': int(top.sum()), 'share_of_the_deck': round(float(top.mean()), 4), 'pictures': got[k][1]['pictures'], 'standIns': got[k][1]['standIns'], 'sha256': got[k][2],
                              'px_that_differ_from_before': int(p7.differ(ims['before'], ims[k]).sum())}
        sh = [m['states'][k]['share_of_the_deck'] for k in STATES]
        assert sh[0] < sh[1] < sh[2], (win, sh)
        # over the deck's first row (the wall and the ground past it): how many px differ from the still before
        over = [int(p7.differ(ims['before'], ims[k]).reshape(h, S.width)[:first].sum()) for k in STATES]
        m['px_that_differ_over_the_wall'] = over
        numbers['windows'][win] = m
        pics[win] = ims

    pc = lambda v: f'{100 * v:.1f}%'
    w_, u_ = numbers['windows']['wide'], numbers['windows']['phoneUpright']

    def say(m):
        s = m['states']
        return (f"the deck's rows {m['deck_rows_px'][0]} to {m['deck_rows_px'][1]} ({m['deck_L_in_view']} L of the deck in view, {m['px_per_L']} px to 1 L); SLAB TOPS: BEFORE {pc(s['before']['share_of_the_deck'])}, "
                f"A {pc(s['built']['share_of_the_deck'])} ({s['built']['share_of_the_deck'] / s['before']['share_of_the_deck']:.1f} times), B {pc(s['probe']['share_of_the_deck'])} ({s['probe']['share_of_the_deck'] / s['before']['share_of_the_deck']:.1f} times); "
                f"pictures drawn on the still {s['before']['pictures']}, {s['built']['pictures']}, {s['probe']['pictures']}; px that differ from the still before: A {s['built']['px_that_differ_from_before']}, B {s['probe']['px_that_differ_from_before']}; "
                f"OVER the deck's first row (the wall and the ground past it): {m['px_that_differ_over_the_wall'][1]} and {m['px_that_differ_over_the_wall'][2]}")

    legend = [
        ('WHAT IS A TAKE, WHAT IS BY SCRIPT', 'NO TAKE was made and NO NEW PICTURE enters the pack: the deck is the kept floor of land 1 (its base, its wear, its six groups of paving, its pebbles and flowers; '
         'each a generated picture; the model of each is named in assets-src/floor-la1/RECIPE.md and in ASSETS.md), and only WHERE the groups of paving lie is new, by script (src/world/floors/look.ts, DECK; layout.ts). A test holds that every frame of the deck is a frame of the field\'s kinds '
         '(tests/world/floors/floor.test.ts). The wall is the working wall of the Courtyard, as it stands on the Bridge today; the rail is the next take.'),
        ('THE ORDER (the lead, Dec 4, 2026, 10:00 AM MT) AND THE TWO WAYS', '"the kept floor with its paving laid denser on the Bridge\'s levels by script, no take." BEFORE: the field\'s floor (look.ts, PAVING: square cells of 2.8 L, thick stretches and thin ones, groups kept apart). '
         'A, ON THE BRANCH: between the two walls the paving lies in COURSES along the way, a cell 2.6 L by 1.25 L, every other course half a cell on, 0.86 of the cells hold a group, each over its patch of worn earth; no group lies on another. '
         f"B, A PROBE ON NO BRANCH (the one line of look.ts changed to {PROBE_WORDS}): the cell is half a group high, so the groups lie over one another and close. The deck is laid only when the ground's item carries the legal "
         'ground: THE SCENE DOES NOT FILL IT YET (my ask for kit/REQUESTS.md); on these stills the dev page hands it to the game\'s painter (walls-still.mjs --deck), and what was laid is read back from the stills alone.'),
        ('MEASURED ON THE STILLS THEMSELVES (rows of the still, 0 at its top)', f"The rule, the same on every still: a px is a slab's lit top when its saturation is under {PAVE_SAT} and its light over {PAVE_LIGHT} of 255 (PIL's HSV). It is A FLOOR UNDER the "
         "paving's whole share: joints, shaded sides and the slabs under the wall's shade are not counted; the armour, the well and the pebbles are, the same on each still. "
         f"WIDE: {say(w_)}. UPRIGHT PHONE: {say(u_)}. The three stills of each window differ pixel for pixel one from another and from the stand-ins still (proved by this script before it wrote the sheet)."),
        ('THE TREE AND THE PROOF', f"{numbers['tree']} ({tree_words}). A PROOF FROM A DEV PAGE, on no committed replay: walls-still.mjs --bridge --along 15 --own-view rides the real rules ({w_['level']}, seed {w_['seed']}) along the Bridge's upper wall and "
         f"draws the run's own view with the game's painter at the whole tick {w_['tick']} (wide) and {u_['tick']} (upright), the same for the three stills of a window."),
        ('THE MARGINS', "the tick on each strip is the deck's first row (under the stand-in wall's slab on the stand-ins still), measured by this script. Each strip is a crop of its still at 100 percent, not scaled; the whole stills are mailed beside the sheet."),
        ('A FRESH EYE WOULD FAULT', "A: (1) IT READS AS ISLANDS: groups of slabs with grass and earth between them, a field with more ruins in it, not a paved deck. (2) THE SIX GROUPS RECUR in sight of one another, and the two slanting strips read as tracks. "
         "(3) More worn earth than before: the deck is tan where the field was green. B: (1) IT IS BUSY: small slabs at two slants everywhere, and the small bodies and the pebbles have less quiet ground to stand out on. (2) Groups lie across one another's "
         "edges: at 100 percent slabs cut slabs. (3) It draws twice the pictures of A on the ground. BOTH: no kerb, no gutter, no line along the way: nothing but the density tells a deck, and at graphics_quality medium and low the word thins it to a half and a quarter. "
         "FOUND BY THIS SHEET, two faults of mine: px differ OVER the deck's first row too. (a) The worn earth under a group that lies at the wall's line reaches past the line: it is seen past the wall and through the gate's bars. "
         "(b) The wall's own pictures are drawn at alpha 252 of 255 over most of their face (the take's own alpha, kept by make.py), so the ground under the wall shows through it by about 1 part in 85: no eye sees it, the count does. Both are mine to mend by script."),
    ]
    pad, margin, gap = 28, 150, 36
    boxes = {}
    for win in WINDOWS:
        m = numbers['windows'][win]
        cw, ch = CROP[win]
        x0 = (m['window_px'][0] - cw) // 2
        y0 = m['deck_rows_px'][0] - 60
        boxes[win] = (x0, y0, x0 + cw, y0 + ch)
    col_w = {win: CROP[win][0] for win in WINDOWS}
    W = pad + sum(margin + col_w[win] for win in WINDOWS) + gap + pad
    text_w = W - 2 * pad
    col_h = len(STATES) * (CROP['wide'][1] + 34)
    title = 'Dusk Knight: land 1, ELEVENTH SHEET: THE BRIDGE\'S DECK, the kept floor\'s paving laid denser by script'
    under = 'WORKING pictures, not approved: what Brandon has not seen is not approved. By script, no take, no new picture in the pack. A sheet first: A is on the floors\' branch, B on none.'
    sheet = Image.new('RGB', (W, pad + p7.head_height(title, under, text_w) + p7.legend_height(legend, text_w) + 20 + 62 + col_h + 80 + 2 * pad), PAPER)
    d = ImageDraw.Draw(sheet)
    y = p7.head(d, pad, pad, title, under, text_w)
    y = p7.lay_legend(d, legend, pad, y, text_w) + 20
    x = pad + margin
    for win in WINDOWS:
        m = numbers['windows'][win]
        box = boxes[win]
        yy = y
        d.text((x, yy), f"{p7.TITLES[win]}, {m['window_px'][0]}x{m['window_px'][1]}", font=font(19, True), fill=INK); yy += 28
        d.text((x, yy), f"at 100% its columns {box[0]} to {box[2]}, rows {box[1]} to {box[3]}", font=font(16), fill=DIM); yy += 34
        for k in STATES:
            im = pics[win][k].crop(box)
            sheet.paste(im, (x, yy))
            p7.ticks(d, x, yy - box[1], [(m['deck_rows_px'][0], "the deck's first row", INK)], size=14)
            d.text((x, yy + im.height + 5), f"{NAMES[k]}: slab tops {pc(m['states'][k]['share_of_the_deck'])} of the deck", font=font(17), fill=DIM)
            yy += im.height + 34
        x += col_w[win] + gap + margin
    y += 62 + col_h
    for line in wrap(d, p7.CLOSING, font(22, True), text_w): d.text((pad, y), line, font=font(22, True), fill=INK); y += 30
    sheet = sheet.crop((0, 0, W, y + pad))
    whole = []
    for win in WINDOWS:
        for k in STATES:
            im = pics[win][k]
            what = {'before': 'before', 'built': 'A, courses', 'probe': 'B, probe'}[k]
            name = f"Dusk Knight - Bridge deck {what}, {'wide' if win == 'wide' else 'upright phone'} - {im.width}x{im.height}.jpg"
            path = os.path.join(p7.OUT, name)
            im.save(path, 'JPEG', quality=p7.QUALITY)
            assert os.path.getsize(path) < p7.LIMIT_B, (name, os.path.getsize(path))
            whole.append({'file': name, 'bytes': os.path.getsize(path)})
    numbers['whole_stills'] = whole
    made = p7.save(sheet, 'Dusk Knight - land 1 eleventh sheet, the Bridge\'s deck', numbers, 'eleventh-sheet.json')
    print(json.dumps({'windows': {k: {'deck_rows_px': v['deck_rows_px'], 'states': {j: (s['share_of_the_deck'], s['pictures']) for j, s in v['states'].items()}, 'over': v['px_that_differ_over_the_wall']} for k, v in numbers['windows'].items()},
                      'whole': whole, 'sheet': made}, indent=1))


if __name__ == '__main__':
    main()
