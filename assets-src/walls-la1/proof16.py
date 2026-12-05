"""The seventeenth sheet: THE UPPER GATE'S PIERS, BEFORE AND AFTER THE MEND OF THE DARK UPRIGHT LINES (the lead's mail of
Dec 4, 2026, 4:38 PM MT, on the still of gate G1 north: "the dark hairlines where the wall's pieces join are a seam ...
mended with R116's rev ..., with a count that holds it").
  python3 assets-src/walls-la1/proof16.py <before> <after> "<the trees, in words>"
The two folders are made by `node tests/world/floors/dev/walls-still.mjs --windows wide --gate --own-view`, each on its
own tree (FACTS.json names it), at ONE tick: the walls' dev page, the game's own painter through the door.
NO TAKE. This script changes no pixel of a still but the JPEG's own loss (quality 92). It PROVES before it writes, on
the DRAWN stills alone:
  - the two stills are not equal pixel for pixel, and hold one tick, one rider, as many bodies and as many pictures;
  - WHERE they differ: every px that differs lies in two runs of columns, one at each side of the gate's iron (the
    iron's own columns read on the still: blue over red, dark), and the iron itself does not differ;
  - THE LINE: a dark upright column is one where LINE_SHARE of the rows that differ are darker than LINE_DARK of the
    darker of its two neighbours LINE_NEAR px away. Outside the iron's columns the before-still holds one at each
    side of the gate and the after-still holds none; it stops if not.
It writes proof/seventeenth-sheet.json beside the sheet."""
import json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import proof7 as p7  # noqa: E402
from proof import font, wrap  # noqa: E402

PAPER, INK, DIM, RED = p7.PAPER, p7.INK, p7.DIM, p7.RED
STILL = 'walls-wide-gate-in-the-game.png'
LINE_SHARE, LINE_DARK, LINE_NEAR = 0.5, 0.6, 3   # the sheet's own reading of a dark upright line on a still
GAP_PX = 3            # columns that differ and lie nearer than this are one run
CUT = (480, 150, 1440, 450)   # the cut of the lead's still of 4:38 PM MT, the same box
ZOOM, AROUND = 4, 30


def read(folder):
    facts = json.load(open(os.path.join(folder, 'FACTS.json')))
    row = next(s for s in facts['stills'] if s['kind'] == 'in the game')
    im = Image.open(os.path.join(folder, STILL)).convert('RGB')
    assert im.size == (row['width'], row['height']), im.size
    return facts, row, im


def runs_of(cols):
    out = []
    for c in cols:
        if out and c - out[-1][1] <= GAP_PX: out[-1][1] = int(c)
        else: out.append([int(c), int(c)])
    return out


def lines(a, r0, r1, x0, x1):
    lum = a[r0:r1, :, 0] * 0.299 + a[r0:r1, :, 1] * 0.587 + a[r0:r1, :, 2] * 0.114
    out = []
    for x in range(x0, x1):
        share = float((lum[:, x] < LINE_DARK * np.minimum(lum[:, x - LINE_NEAR], lum[:, x + LINE_NEAR])).mean())
        if share >= LINE_SHARE: out.append([x, round(share, 2)])
    return out


def main():
    (fb, rb, B), (fa, ra, A) = read(sys.argv[1]), read(sys.argv[2])
    words = sys.argv[3]
    a, b = np.asarray(A).astype(np.float32), np.asarray(B).astype(np.float32)
    for k in ('tick', 'seed', 'level', 'rider', 'view', 'bodies', 'pictures', 'parts', 'alpha'): assert rb[k] == ra[k], (k, rb[k], ra[k])
    assert fb['tree'] != fa['tree']
    d = p7.differ(A, B)
    assert d.any(), 'the two stills are equal pixel for pixel'
    ys, xs = np.nonzero(d)
    r0, r1 = int(ys.min()), int(ys.max()) + 1
    runs = runs_of(np.nonzero(d.any(axis=0))[0])
    assert len(runs) == 2, runs
    # the iron's columns between the two runs, read on the after-still
    iron = p7.iron(np.asarray(A)[r0:r1]).sum(axis=0) >= p7.IRON_ROW_PX
    ic = np.nonzero(iron[runs[0][0]:runs[1][1] + 1])[0] + runs[0][0]
    i0, i1 = int(ic.min()), int(ic.max())
    assert runs[0][1] <= i0 + LINE_NEAR and runs[1][0] >= i1 - LINE_NEAR, (runs, i0, i1)
    assert not d[:, i0 + LINE_NEAR + 1:i1 - LINE_NEAR].any(), 'the iron differs'
    x0, x1 = runs[0][0] - 4 * AROUND, runs[1][1] + 4 * AROUND
    outside = lambda ls: [l for l in ls if l[0] < i0 - LINE_NEAR or l[0] > i1 + LINE_NEAR]
    lb, la = outside(lines(b, r0, r1, x0, x1)), outside(lines(a, r0, r1, x0, x1))
    assert len([l for l in lb if l[0] < i0]) >= 1 and len([l for l in lb if l[0] > i1]) >= 1, lb
    assert la == [], la
    for l in lb: assert runs[0][0] <= l[0] <= runs[0][1] or runs[1][0] <= l[0] <= runs[1][1], (l, runs)
    make = json.load(open(os.path.join(HERE, 'make.json')))['run_top']['gate']
    numbers = {'made': 'python3 assets-src/walls-la1/proof16.py', 'tree_before': fb['tree'], 'tree': fa['tree'], 'tree_words': words, 'browser': fa['browser'], 'drawing': fa['drawing'],
               'stills_made': fa['made'], 'level': ra['level'], 'seed': ra['seed'], 'tick': ra['tick'], 'rider': ra['rider'], 'view': ra['view'], 'bodies': ra['bodies'], 'pictures_drawn': ra['pictures'],
               'sha256': {'before': rb['sha256'], 'after': ra['sha256']},
               'differ': {'px': int(d.sum()), 'of_px': int(d.size), 'rows': [r0, r1 - 1], 'column_runs': runs, 'greatest_step_of_255': int(np.abs(a - b).max())},
               'iron_columns': [i0, i1], 'line': {'share': LINE_SHARE, 'dark': LINE_DARK, 'near_px': LINE_NEAR, 'before': lb, 'after': la},
               'made_by_script': {'joint': make['joint'], 'piers': make['piers']}}
    legend = [
        ('WHAT IS A TAKE, WHAT IS BY SCRIPT', "NO NEW TAKE, no new picture. The upper wall's run is made by script (assets-src/walls-la1/make.py) from the kept WORKING take original/wall_run_top_t1.png "
         "(generated, model gpt_image_2_6_sunburst; the walls' and the rail's takes: 6 made, 6 kept as working pictures, 0 approved; the tripwire of 12 takes for a piece with no kept picture is far off). "
         "THE MEND IS BY SCRIPT: the gate's bay, its two piers and its iron were laid by script before; now, under each pier, from the course line under the merlon's block down to the foot, each px takes the colour of the same run made with no bay "
         f"(the wall as it passes), up to {make['piers'][0]['at_px'][1] - make['piers'][0]['face_as_run']['columns_src_px'][1]} columns of the take at the iron. No alpha moves: the wall's outline, its tops by column and part.json are as before."),
        ('THE CAUSE', "The line was no join of two pieces of the wall. The script that lays the gate's bay painted the bay's dark line down BOTH sides of each pier, from the merlon's top to the foot; the one down the outer side stood on the wall's face. "
         f"Read back by the script on the made run (make.json, run_top.gate.joint): dark upright columns under the piers' outer sides 0 after (4 before: the same script with the mend left out, the same rows); the least light of a column there against the light beside it {make['joint']['left']['least_share_of_the_light_beside']} and {make['joint']['right']['least_share_of_the_light_beside']} after."),
        ('MEASURED: THE STILLS DIFFER, AND WHERE', f"The two stills are not equal pixel for pixel: {int(d.sum()):,} of {d.size:,} px differ, all in rows {r0} to {r1 - 1} and in two runs of columns, {runs[0][0]} to {runs[0][1]} and {runs[1][0]} to {runs[1][1]}, "
         f"one at each side of the gate's iron (its columns read on the still: {i0} to {i1}); the iron does not differ. They hold one tick ({ra['tick']}), one rider, {ra['bodies']} bodies and {ra['pictures']} pictures drawn each. "
         f"THE LINE, read on the stills: a column where {LINE_SHARE} of those rows are darker than {LINE_DARK} of the darker neighbour {LINE_NEAR} px away, outside the iron: BEFORE at the columns {', '.join(str(l[0]) for l in lb)}; AFTER none. "
         "THE COUNT THAT HOLDS IT in the tests (tests/world/floors/walls.test.ts, red first) is taken on the pieces the game loads, not on a still: 2 columns before, 0 after, on the upper run and on the lower."),
        ('THE TREES AND THE PROOF', f"BEFORE {fb['tree']}; AFTER {fa['tree']} ({words}). The floors' dev page (tests/world/floors/dev/walls.html), the run's own view, {ra['level']}, seed {ra['seed']}, tick {ra['tick']}, "
         f"the page's own rider at ({ra['rider']['x']:.2f}, {ra['rider']['y']:.2f}), NO COMMITTED REPLAY; the game's own painter draws the wall through the door from a pack made of assets-src/ into out/work/floors/assets/ (never public/assets/). "
         "The interface is not on this page. THE SAME GATE IN THE GAME'S OWN PAGE, with the interface on, on the round's head trial/t41: the still mailed at 4:38 PM MT (proof/, 1920x1984), which shows the line as it was. "
         "The mend is not in the game until its pack is made (the sheets' builder) and the rev lands."),
        ('WHICH GATES', "The upper wall's gate alone carried the line. The lower wall's was mended the same way on Dec 4 (the eighth sheet) and counts 0. The side walls' gates stand between stubs seen from above and the Bridge's rails' between painted posts: "
         "each has its own outline, which the count would take for a line, so they are not under the count; looked at by eye at 200 percent, not measured."),
        ('THE MARGINS', f"the ticks on the two cuts: the first and the last row in which the stills differ. Each cut is the box {CUT[0]},{CUT[1]} to {CUT[2]},{CUT[3]} of its still at 100 percent, not scaled (the box of the still of 4:38 PM MT); "
         f"under them each pier at {ZOOM}00 percent, nearest px: the columns that differ and {AROUND} px to each side, the rows that differ and {AROUND} px over and under."),
        ('A FRESH EYE WOULD FAULT', "(1) The wall's stones now end cut square at the iron, with no post and no dressed jamb: the gate reads as a grille set flat against the wall, drawn head-on while the wall shows its top (named for the look sample, not this rev's). "
         "(2) The merlon's block over each pier keeps a short dark upright at its outer side, where it stands before the top course. (3) Nothing says the gate is a way: shut, no path to it, no light through. "
         "(4) The moss of the passing wall runs under the pier as anywhere, so the piers no longer read as piers at all: a merlon beside a gap. (5) One level, one window, one tick; the other three windows are not shown."),
    ]
    pad, margin = 28, 190
    bw, bh = CUT[2] - CUT[0], CUT[3] - CUT[1]
    boxes = [(r[0] - AROUND, r0 - AROUND, r[1] + 1 + AROUND, r1 + AROUND) for r in runs]
    zw = max(bx[2] - bx[0] for bx in boxes) * ZOOM
    zh = (boxes[0][3] - boxes[0][1]) * ZOOM
    W = pad + margin + max(bw, 4 * zw + 3 * 16) + pad
    text_w = W - 2 * pad
    title = "Dusk Knight: land 1, SEVENTEENTH SHEET: THE UPPER GATE'S PIERS, BEFORE AND AFTER THE MEND OF THE DARK UPRIGHT LINES, the wide window"
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved. No new take: the mend is by script. Not in the game until its pack is made and the rev lands."
    height = pad + p7.head_height(title, under, text_w) + p7.legend_height(legend, text_w) + 20 + 2 * (34 + bh + 16) + 44 + 30 + zh + 30 + 120 + 2 * pad
    sheet = Image.new('RGB', (W, height), PAPER)
    dr = ImageDraw.Draw(sheet)
    y = p7.head(dr, pad, pad, title, under, text_w)
    y = p7.lay_legend(dr, legend, pad, y, text_w) + 20
    x = pad + margin
    for name, im, tree in (('BEFORE', B, fb['tree']), ('AFTER', A, fa['tree'])):
        dr.text((x, y), f"{name}: the tree {tree}; at 100% the columns {CUT[0]} to {CUT[2]}, the rows {CUT[1]} to {CUT[3]}", font=font(19, True), fill=INK); y += 34
        sheet.paste(im.crop(CUT), (x, y))
        p7.ticks(dr, x, y, [(r0 - CUT[1], 'first row that differs', INK), (r1 - 1 - CUT[1], 'last row that differs', INK)], size=14)
        y += bh + 16
    dr.text((pad, y), f"EACH PIER AT {ZOOM}00 PERCENT, nearest px: before and after", font=font(24, True), fill=INK); y += 44
    cx = x
    for side, bx in zip(('the left pier', 'the right pier'), boxes):
        for name, im in (('before', B), ('after', A)):
            dr.text((cx, y), f"{side}, {name}: columns {bx[0]} to {bx[2]}", font=font(16), fill=INK)
            cut = im.crop(bx)
            sheet.paste(cut.resize((cut.width * ZOOM, cut.height * ZOOM), Image.NEAREST), (cx, y + 30))
            cx += zw + 16
    y += 30 + zh + 30
    for line in wrap(dr, p7.CLOSING, font(22, True), text_w): dr.text((pad, y), line, font=font(22, True), fill=INK); y += 30
    sheet = sheet.crop((0, 0, W, y + pad))
    made = p7.save(sheet, "Dusk Knight - Working - The upper gate's piers before and after the mend - seventeenth sheet", numbers, 'seventeenth-sheet.json')
    print(json.dumps({'differ': numbers['differ'], 'iron': numbers['iron_columns'], 'line': numbers['line'], 'sheet': made}, indent=1))


if __name__ == '__main__':
    main()
