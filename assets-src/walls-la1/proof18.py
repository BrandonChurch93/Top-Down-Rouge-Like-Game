"""The nineteenth sheet: TWO OFFERS FOR THE UPPER GATE (the lead's mail of Dec 4, 2026, 8:58 PM MT: "The two faults you
name that R116 does not cure: the upper gate's piers that no longer read as piers on t43, and the gate that reads as a
grille set flat against the wall on both trees; one offer each on a sheet, nothing cut before my word").
  python3 assets-src/walls-la1/proof18.py <the stills' folder> <the offers' folder> "<a fresh eye would fault>"
The stills' folder holds now/, piers/, way/, both/, each made by
  node tests/world/floors/dev/walls-still.mjs --windows wide,phoneUpright --gate --own-view [--feet] [--packed --offer <offer>]
on ONE tree at ONE tick (FACTS.json names them): the walls' dev page, the game's own painter through the door, the
pack made of assets-src/ with the offer's files in the kept ones' places (never public/assets/). The offers' folder
holds offer-piers/, offer-way/, offer-both/ as assets-src/walls-la1/offer_gate.py wrote them.
NO TAKE. This script changes no pixel of a still but the JPEG's own loss (quality 92). It PROVES before it writes, on
the DRAWN stills alone:
  - the four stills of a window hold one tick, one rider, one view, as many bodies and as many pictures, and no two
    of them are equal pixel for pixel;
  - WHERE: every px in which an offer's still differs from the still of the gate as it is lies in one box about
    the gate (the box is written), so nothing else of the picture moves;
  - THE IRON, read on each still by its lowest rail (blue over red, dark): its first and last column, its lowest row. The offer
    `piers` leaves the iron where it is; the offers `way` and `both` hold it narrower and its lowest row higher, by
    the px written; it stops if not.
It writes proof/nineteenth-sheet.json beside the sheet."""
import json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import proof7 as p7  # noqa: E402
from proof import font, wrap  # noqa: E402

PAPER, INK, DIM, RED = p7.PAPER, p7.INK, p7.DIM, p7.RED
WINDOWS = ('wide', 'phoneUpright')
NAMES = ('now', 'piers', 'way', 'both')
TITLE = {'now': 'AS IT IS (the kept pieces)', 'piers': 'OFFER 1: THE PIERS AS POSTS', 'way': 'OFFER 2: THE GATE AS A WAY THROUGH THE WALL', 'both': 'THE TWO TOGETHER'}
BOX = {'w': 520, 'over': 150, 'under': 110}     # the box at 100 percent: about the iron's middle column, over and under the iron's lowest row as it is
CUT = {'w': 260, 'over': 112, 'under': 64, 'past': 16}     # the cut that is doubled: its right edge this many px past the last column in which an offer differs (the right pier and the way)
RAIL_SHARE = 0.6                               # a row is a rail's when it holds this share of the iron the fullest row holds
IRON_SHARE = 0.5                               # a column is the rail's when iron stands in this share of the rail's rows
SEARCH = {'side': 40, 'over': 150, 'under': 20}  # where the iron is looked for about the box in which the stills differ


def read(folder, window):
    facts = json.load(open(os.path.join(folder, 'FACTS.json')))
    name = f'walls-{window}-gate-in-the-game.png'
    row = next(r for r in facts['stills'] if r['kind'] == 'in the game' and r['window'] == window and os.path.basename(r['file']) == name)
    im = Image.open(os.path.join(folder, name)).convert('RGB')
    assert im.size == (row['width'], row['height']), im.size
    return facts, row, im


def iron_of(a, box):
    """The iron read on the drawn still: its lowest rail (the lowest rows of the box in which iron stands in RAIL_SHARE of
    the fullest row's columns) gives the lowest row; the rail's first and last column give the iron's breadth."""
    x0, y0, x1, y1 = box
    m = p7.iron(a[y0:y1, x0:x1])
    per = m.sum(axis=1)
    rows = np.nonzero(per >= per.max() * RAIL_SHARE)[0]
    low = int(rows.max())
    top = low
    while top - 1 in rows: top -= 1
    cols = np.nonzero(m[top:low + 1].mean(axis=0) >= IRON_SHARE)[0]
    return {'columns': [int(cols.min()) + x0, int(cols.max()) + x0], 'lowest_row': low + y0, 'rail_rows': [top + y0, low + y0]}


def main():
    stills, offers, fault = sys.argv[1], sys.argv[2], sys.argv[3]
    numbers = {'made': 'python3 assets-src/walls-la1/proof18.py', 'windows': {}}
    held, panels = {}, {}
    for w in WINDOWS:
        got = {n: read(os.path.join(stills, n), w) for n in NAMES}
        f0, r0, im0 = got['now']
        a = {n: np.asarray(got[n][2]) for n in NAMES}
        for n in NAMES:
            for k in ('tick', 'seed', 'level', 'rider', 'view', 'bodies', 'pictures', 'parts', 'alpha'): assert got[n][1][k] == r0[k], (w, n, k)
            assert got[n][0]['tree'] == f0['tree'], (n, got[n][0]['tree'])
            assert (got[n][0].get('offer') is None) == (n == 'now'), n
            assert got[n][0]['feet'] == f0['feet'] and got[n][0]['field'] == f0['field'] and got[n][0]['quiet'] == f0['quiet'], n
        pairs = {}
        for i, x in enumerate(NAMES):
            for y in NAMES[i + 1:]:
                d = p7.differ(got[x][2], got[y][2])
                assert d.any(), (w, x, y, 'equal pixel for pixel')
                pairs[f'{x} and {y}'] = int(d.sum())
        ds = {n: p7.differ(got[n][2], im0) for n in NAMES[1:]}
        allv = np.any([ds[n] for n in ds], axis=0)
        ys, xs = np.nonzero(allv)
        box = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]
        where = {}
        for n, d in ds.items():
            yy, xx = np.nonzero(d)
            where[n] = {'px': int(d.sum()), 'columns': [int(xx.min()), int(xx.max())], 'rows': [int(yy.min()), int(yy.max())]}
        look = [box[0] - SEARCH['side'], box[1] - SEARCH['over'], box[2] + SEARCH['side'], box[3] + SEARCH['under']]
        iron = {n: iron_of(a[n], look) for n in NAMES}
        assert iron['piers'] == iron['now'], (iron['piers'], iron['now'])
        for n in ('way', 'both'):
            assert iron[n]['columns'][0] > iron['now']['columns'][0] and iron[n]['columns'][1] < iron['now']['columns'][1], (n, iron[n], iron['now'])
            assert iron[n]['lowest_row'] < iron['now']['lowest_row'], (n, iron[n], iron['now'])
        assert iron['way'] == iron['both'], (iron['way'], iron['both'])
        # the gate's bay holds every px that differs: the box lies within the iron's columns and a pier's breadth to each side
        mid = (iron['now']['columns'][0] + iron['now']['columns'][1]) // 2
        low = iron['now']['lowest_row']
        b = (max(0, mid - BOX['w'] // 2), low - BOX['over'], min(im0.width, mid + BOX['w'] // 2), low + BOX['under'])
        assert b[0] <= box[0] and box[2] <= b[2] and b[1] <= box[1] and box[3] <= b[3], (b, box)
        cx = min(im0.width, box[2] + CUT['past'])
        cut = (cx - CUT['w'], low - CUT['over'], cx, low + CUT['under'])
        numbers['windows'][w] = {'size': list(im0.size), 'level': r0['level'], 'seed': r0['seed'], 'tick': r0['tick'], 'rider': r0['rider'], 'view': r0['view'], 'bodies': r0['bodies'], 'pictures_drawn': r0['pictures'],
                                 'sha256': {n: got[n][1]['sha256'] for n in NAMES}, 'stills_made': {n: got[n][0]['made'] for n in NAMES},
                                 'px_that_differ_by_pair': pairs, 'against_as_it_is': where, 'box_of_all_that_differs': box, 'iron': iron,
                                 'iron_narrower_px': iron['now']['columns'][1] - iron['now']['columns'][0] - (iron['way']['columns'][1] - iron['way']['columns'][0]),
                                 'iron_lowest_row_higher_px': iron['now']['lowest_row'] - iron['way']['lowest_row'], 'shown': {'box': list(b), 'cut': list(cut)}}
        held[w] = (f0, r0)
        panels[w] = (got, b, cut, box, iron)
    f0 = held['wide'][0]
    numbers.update({'tree': f0['tree'], 'browser': f0['browser'], 'drawing': f0['drawing']})
    off = {n: json.load(open(os.path.join(offers, f'offer-{n}', 'offer.json'))) for n in NAMES[1:]}
    numbers['offers'] = off
    for n in off:
        assert sorted(off[n]['files_that_differ_from_the_kept']) == ['part.json', 'run_top.png', 'run_top_1.png', 'run_top_1_foot.png', 'run_top_2.png', 'run_top_2_foot.png'], (n, sorted(off[n]['files_that_differ_from_the_kept']))
        assert off[n]['part']['frames_added'] == 0 and off[n]['part']['else_moved'] == [] and all(v == ['top'] for v in off[n]['part']['moved'].values()), off[n]['part']
    nw, nu = numbers['windows']['wide'], numbers['windows']['phoneUpright']
    jp, jw = off['piers'], off['way']
    count = lambda o, key: o[key]['columns_px']
    legend = [
        ('THE ORDER, AND WHAT THIS SHEET IS', "The lead, Dec 4, 8:58 PM MT: \"The two faults you name that R116 does not cure: the upper gate's piers that no longer read as piers on t43, and the gate that reads as a grille set flat against the wall on both trees; "
         "one offer each on a sheet, nothing cut before my word.\" NOTHING OF THE GAME IS CUT: the kept pieces are as they were (python3 assets-src/walls-la1/make.py --check: all as made, MEASURED after the offers were written). "
         "The offers are made by assets-src/walls-la1/offer_gate.py into a folder under out/ and shown by the walls' dev page from a pack made there. The upper wall's gate of a Walled Courtyard alone; the top row is the gate as it is."),
        ('WHAT IS A TAKE, WHAT IS BY SCRIPT', "NO NEW TAKE, no new picture from a tool. Every stone of both offers is a px of the kept WORKING take original/wall_run_top_t1.png (generated, model gpt_image_2_6_sunburst; the walls' and the rail's takes: 6 made, 6 kept as working pictures, "
         "0 approved; the tripwire of 12 takes for a piece with no kept picture is far off), moved, toned or shaded by script; the iron is drawn by script, as the kept iron is (make.py, gate_bars)."),
        ('OFFER 1, THE PIERS AS POSTS (the fault: a merlon beside a gap)', f"Each pier is a post of its own dressed blocks from the merlon's block down to the foot: {jp['pick']['piers']['blocks']} merlons' blocks of the same take laid one under another before the cast and the wear, "
         "so they take the run's light, stain and moss as the run does; the pier's merlon stands at the way's edge and the post under it. No line of the script's runs down the wall's face: the post's side is its blocks' own outlines, a notch a block. "
         "After the cast the post is a little lighter than the run and throws a soft shade on the run at its right (the light of LA1 from the upper left). The iron and the sill stay as they are."),
        ('OFFER 2, THE GATE AS A WAY THROUGH THE WALL (the fault: a grille set flat against the wall)', f"The wall is given a depth: as deep as its {jw['pick']['way']['courses']} lowest courses are high ({jw['way']['deep_src_px']} px of the take; the lower wall's walk is as deep by the same reading). "
         "The sill's course of wall goes; in its place a THRESHOLD seen from above (those courses of the passing wall made the flags of a top, by the script that makes the lower wall's walk); the iron hangs at the wall's far side, so its feet stand at the threshold's far edge and the threshold lies before it; "
         "each pier shows the side that faces the way, the left one in deep shade, the right one a little under its face, its foot running back to the iron's; the left pier and the bars throw their shade on the threshold. The piers' faces stay as they are (the run's own)."),
        ('MEASURED ON THE STILLS, by this script', "No two of the four stills of a window are equal pixel for pixel (px that differ, wide: " + '; '.join(f"{k} {v:,}" for k, v in nw['px_that_differ_by_pair'].items()) + "; upright: " + '; '.join(f"{k} {v:,}" for k, v in nu['px_that_differ_by_pair'].items()) + "). "
         f"WHERE: every px in which an offer differs from the gate as it is lies in one box about the gate (wide: columns {nw['box_of_all_that_differs'][0]} to {nw['box_of_all_that_differs'][2] - 1}, rows {nw['box_of_all_that_differs'][1]} to {nw['box_of_all_that_differs'][3] - 1} of {nw['size'][0]}x{nw['size'][1]}; "
         f"upright: columns {nu['box_of_all_that_differs'][0]} to {nu['box_of_all_that_differs'][2] - 1}, rows {nu['box_of_all_that_differs'][1]} to {nu['box_of_all_that_differs'][3] - 1}); nothing else of the picture moves. "
         f"THE IRON, read on each still by its lowest rail (blue over red, dark): as it is and in offer 1 the same columns and the same lowest row (wide: columns {nw['iron']['now']['columns'][0]} to {nw['iron']['now']['columns'][1]}, lowest row {nw['iron']['now']['lowest_row']}); "
         f"in offer 2 and in the two together it is {nw['iron_narrower_px']} px narrower and its lowest row {nw['iron_lowest_row_higher_px']} px higher in the wide window, {nu['iron_narrower_px']} px narrower and {nu['iron_lowest_row_higher_px']} px higher on the upright phone. "
         "The four stills of a window hold one tick, one rider, one view, as many bodies and as many pictures drawn (STATED by the page's state)."),
        ('WHAT EACH WOULD MOVE, IF TAKEN (MEASURED on the offers\' files by offer_gate.py)', f"Of the {jp['files_made']} files make.py writes, six differ from the kept ones in each offer: run_top.png (the proofs' whole), the pieces run_top_1 and run_top_2, their two feet, and part.json. "
         "No frame is added, none changes its size or its anchor; in part.json only the tops by column of those two pieces move. So the pack holds as many frames of the same sizes (land 1's room: STATED from that, NOT counted by the sheets builder; I ask before a hand-in). "
         f"THE COUNT OF THE SEVENTEENTH SHEET (dark upright columns on the wall's face at the piers' outer sides, the place the test reads): as it is 0; offer 1 {count(jp, 'joint_at_the_piers_outer_sides')}; offer 2 {count(jw, 'joint_at_the_piers_outer_sides')}. "
         f"Read at the posts' own outer sides in offer 1: {count(jp, 'joint_at_the_posts_outer_sides')}: where that is over 0, a post's own outline reads as a dark upright column, and the test's place would have to be worded for it (as the rail's posts and the side walls' stubs stand outside the count). "
         "NOT OFFERED, and owed if either is taken: the lower wall's gate (seen from its far side), the side walls' gates and the Bridge's rails' gates. Each offer makes the feet of its two pieces anew (the shade and the small stones under the posts and before the threshold): they are the feet drawn here."),
        ('THE TREE AND THE PROOF', f"The tree {f0['tree']} (agent/world-floors; the offers' scripts are committed in it; it holds origin/trial/t42 by a merge and not yet the main of 9:28 PM). The floors' dev page (tests/world/floors/dev/walls.html), the run's own view, "
         f"{nw['level']}, seed {nw['seed']}, tick {nw['tick']} wide and {nu['tick']} upright, the page's own rider, NO COMMITTED REPLAY; the game's own painter draws the wall through the door. The interface is not on this page. " + ("THE WALLS' FEET ARE DRAWN (--feet: the page lists each wall's foot piece right after the ground, under everything else, as the scene's R116 does; R116 d9197d46 rides T44 and is not in this tree), "
         "so each offer is seen with the foot it makes for itself. " if f0['feet'] else "The walls' feet are not listed on this tree, so the walls stand without their cast shade, as on main today. ") + "NOT THE GAME'S OWN PAGE: an offer cannot ride it before it is taken and packed."),
        ('THE MARGINS', f"Each panel is a box of its still at 100 percent, not scaled: {BOX['w']} px about the iron's middle column, {BOX['over']} px over and {BOX['under']} px under the iron's lowest row as it is. The ticks at the first panel of a window: the first and the last row in which any offer differs from it, "
         f"and the iron's lowest row as it is. Under each panel one cut at 200 percent, nearest px: {CUT['w']} px ending {CUT['past']} px past the last column in which an offer differs (the right pier, its side and the way before it), {CUT['over']} px over and {CUT['under']} px under that row. The columns and rows of each are written over it."),
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number)', fault),
    ]
    pad, margin, gap = 28, 200, 14
    W = pad + margin + 4 * BOX['w'] + 3 * gap + pad
    text_w = W - 2 * pad
    title = "Dusk Knight: land 1, NINETEENTH SHEET: TWO OFFERS FOR THE UPPER GATE (the piers as posts; the gate as a way through the wall), beside the gate as it is: the wide window and the upright phone"
    under = "WORKING pictures and OFFERS, not approved: what Brandon has not seen is not approved. No new take: both offers are by script from the kept working take. Nothing of the game is cut before the lead's word."
    bh = BOX['over'] + BOX['under']
    ch = (CUT['over'] + CUT['under']) * 2
    height = pad + p7.head_height(title, under, text_w) + p7.legend_height(legend, text_w) + 20 + 2 * (40 + 46 + bh + 24 + ch + 26) + 60 + 2 * pad
    sheet = Image.new('RGB', (W, height), PAPER)
    dr = ImageDraw.Draw(sheet)
    y = p7.head(dr, pad, pad, title, under, text_w)
    y = p7.lay_legend(dr, legend, pad, y, text_w) + 20
    for w in WINDOWS:
        got, b, cut, box, iron = panels[w]
        nwn = numbers['windows'][w]
        dr.text((pad, y), f"{p7.TITLES[w]} {nwn['size'][0]}x{nwn['size'][1]}: tick {nwn['tick']}; at 100% columns {b[0]} to {b[2]}, rows {b[1]} to {b[3]}; at 200% columns {cut[0]} to {cut[2]}, rows {cut[1]} to {cut[3]}", font=font(22, True), fill=INK)
        y += 40
        x = pad + margin
        for n in NAMES:
            for i, line in enumerate(wrap(dr, TITLE[n], font(17, True), BOX['w'])[:2]): dr.text((x, y + i * 21), line, font=font(17, True), fill=INK)
            x += BOX['w'] + gap
        y += 46
        x = pad + margin
        for n in NAMES:
            sheet.paste(got[n][2].crop(b), (x, y))
            if n == 'now':
                p7.ticks(dr, x, y, [(box[1] - b[1], 'first row an offer differs in', INK), (box[3] - 1 - b[1], 'last row an offer differs in', INK), (iron['now']['lowest_row'] - b[1], "the iron's lowest row", RED)], size=13)
            x += BOX['w'] + gap
        y += bh + 24
        x = pad + margin
        for n in NAMES:
            c = got[n][2].crop(cut)
            sheet.paste(c.resize((c.width * 2, c.height * 2), Image.NEAREST), (x, y))
            x += BOX['w'] + gap
        dr.text((pad, y + 4), "at 200 percent,", font=font(15), fill=DIM); dr.text((pad, y + 24), "nearest px", font=font(15), fill=DIM)
        y += ch + 26
    for i, line in enumerate(wrap(dr, p7.CLOSING, font(21, True), text_w)): dr.text((pad, y + 8 + i * 28), line, font=font(21, True), fill=INK)
    made = p7.save(sheet, "Dusk Knight - Working - Two offers for the upper gate, the piers as posts and the gate as a way through - nineteenth sheet", numbers, 'nineteenth-sheet.json')
    print(json.dumps(made))


if __name__ == '__main__':
    main()
