"""The twenty-fifth sheet: THE SIDE WALLS' GATES, AS THEY ARE BESIDE TWO OFFERS FROM THE KEPT GATE'S PARTS (row O1121;
the lead's mails of Dec 4, 2026, 9:30 PM MT: "one sheet of a side gate on the left and the right run of land 1's
wall, made from the kept gate's parts, nothing new painted, before any take", and 9:45 PM MT, QUESTION 2).
  python3 assets-src/walls-la1/proof20.py <the stills' folder> <the offer's folder> <the lesser offer's folder> "<my pick>" "<a fresh eye would fault>"
The stills' folder holds, each made on ONE tree (FACTS.json names it) by
  node tests/world/floors/dev/walls-still.mjs --windows wide,phoneUpright --side [--corner right] --own-view --feet [--packed --offer <the offer's folder>]
    now-left/, now-right/     the tree's own kept files (no --offer)
    way-left/, way-right/     the offer's files in the kept ones' places (offer_side.py way)
    shade-left/, shade-right/ the lesser offer's files in the kept ones' places (offer_side.py shade)
the walls' dev page, the game's own painter through the door, a pack made under out/ (never public/assets/).
NO TAKE, NOTHING OF THE GAME CUT. This script changes no pixel of a still but the JPEG's own loss (quality 92). It
PROVES before it writes, on the DRAWN stills alone:
  - the three stills of a wall in a window hold one tick, one rider, one view, as many bodies and as many pictures,
    and no two of them are equal pixel for pixel;
  - THE LADDER: in the column of the still that holds the most of them, the runs of rows in which the gate as it is
    is darker than the lesser offer by LADDER['darker'] (the ladder's lines, which the one soft shade takes away);
  - WHERE: every px in which an offer differs from the gate as it is lies in one box at the wall (written);
  - THE FAR END'S SIDE: read where the offer differs from the lesser offer, in its first columns (the wall's body
    beside its outer stubs, where no shade of the leaves falls in either still): the rows that differ there are the
    side's, and their count is the side's height on the still; it is set beside the height the offer's file holds,
    brought to the window's px.
It writes proof/twenty-fifth-sheet.json beside the sheet."""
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
WALLS = ('left', 'right')
FILE = {'left': 'walls-{w}-side-in-the-game.png', 'right': 'walls-{w}-right-side-in-the-game.png'}
STATES = ('now', 'shade', 'way')
TITLE = {'now': 'AS IT IS', 'shade': 'THE LESSER OFFER', 'way': 'THE OFFER'}
LADDER = {'darker': 12, 'least': 3}   # of 255 of luminance; the least lines the still must show for the ladder to be read
LUM = np.array([0.299, 0.587, 0.114])
BOX = {'w': 300, 'h': 400}          # the box at 100 percent, about the middle of all that differs
CUT = {'w': 150, 'h': 230}          # the cut that is doubled, about the same middle
SIDE = {'from': 2, 'cols': 6, 'slack_px': 4}   # the far end's side is read in these columns past the box's first; how far its height may stand from the file's


def read(folder, name, window):
    facts = json.load(open(os.path.join(folder, 'FACTS.json')))
    row = next(r for r in facts['stills'] if r['kind'] == 'in the game' and r['window'] == window and os.path.basename(r['file']) == name)
    im = Image.open(os.path.join(folder, name)).convert('RGB')
    assert im.size == (row['width'], row['height']), im.size
    return facts, row, im


def clamp(lo, size, most):
    return min(max(0, lo), most - size)


def main():
    stills, offer_dir, lesser_dir, pick, fault = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4], sys.argv[5]
    offer = json.load(open(os.path.join(offer_dir, 'offer.json')))
    assert offer['offer'] == 'way', offer['offer']
    lesser = json.load(open(os.path.join(lesser_dir, 'offer.json')))
    assert lesser['offer'] == 'shade' and not lesser['walls'][0]['far_side'], lesser['offer']
    assert sorted(lesser['files_that_differ_from_the_kept']) == sorted(offer['files_that_differ_from_the_kept']) and lesser['part'] == offer['part']
    import make                                               # make.py makes every file anew: each is the tree's, byte for byte (nothing is cut)
    sys.argv = sys.argv[:1]
    built = make.build()
    for n_, data in built.items(): assert open(os.path.join(HERE, n_), 'rb').read() == data, n_
    made = json.load(open(os.path.join(HERE, 'make.json')))
    run_ppl = made['run_left']['wall_px'][0] / made['run_left']['depth_L']
    bay_px = (made['run_left']['gate']['x_r'] - made['run_left']['gate']['x_l']) * made['run_left']['scale']
    keys = ('pick', 'walls', 'part', 'differ', 'files_made', 'files_that_differ_from_the_kept', 'part_json_moves')
    numbers = {'made': 'python3 assets-src/walls-la1/proof20.py', 'windows': {}, 'offer': {k: offer[k] for k in keys}, 'lesser_offer': {k: lesser[k] for k in keys},
               'make_py': 'every file it makes is the tree\'s, byte for byte: nothing of the game is cut', 'run_px_a_L': round(run_ppl, 3)}
    panels, f0 = {}, None
    for w in WINDOWS:
        numbers['windows'][w] = {}
        for i, wall in enumerate(WALLS):
            got = {s: read(os.path.join(stills, f'{s}-{wall}'), FILE[wall].format(w=w), w) for s in STATES}
            fa, ra, ima = got['now']
            f0 = f0 or fa
            for s in STATES:
                for k in ('tick', 'seed', 'level', 'rider', 'view', 'bodies', 'pictures', 'parts', 'alpha'): assert got[s][1][k] == ra[k], (w, wall, s, k)
                assert got[s][0]['tree'] == f0['tree'], (s, got[s][0]['tree'])
                assert (got[s][0].get('offer') is None) == (s == 'now'), s
                assert got[s][0]['feet'] == f0['feet'], s
            d = p7.differ(got['now'][2], got['way'][2])
            d2 = p7.differ(got['now'][2], got['shade'][2])
            d3 = p7.differ(got['shade'][2], got['way'][2])
            assert d.any() and d2.any() and d3.any(), (w, wall, 'equal pixel for pixel')
            # THE LADDER: the lines of the gate as it is that the one soft shade takes away
            y2, x2 = np.nonzero(d2)
            darker = ((np.asarray(got['shade'][2]).astype(np.float64) @ LUM) - (np.asarray(got['now'][2]).astype(np.float64) @ LUM)) > LADDER['darker']
            runs = [(int((darker[1:, x] & ~darker[:-1, x]).sum() + int(darker[0, x])), int(x)) for x in range(int(x2.min()), int(x2.max()) + 1)]
            lines, line_col = max(runs)
            assert lines >= LADDER['least'], (w, wall, lines)
            ys, xs = np.nonzero(d | d2)
            box = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]
            assert box[2] - box[0] < BOX['w'] and box[3] - box[1] < BOX['h'], box
            # THE FAR END'S SIDE, read in the box's first columns
            wy, wx = np.nonzero(d3)                                    # the far end's side: where the offer differs from the lesser offer
            sx0 = int(wx.min())
            strip = d3[:, sx0 + SIDE['from']:sx0 + SIDE['from'] + SIDE['cols']].any(axis=1)
            rows = np.nonzero(strip)[0]
            side_rows = [int(rows.min()), int(rows.max())]
            high = side_rows[1] - side_rows[0] + 1
            ppl = ra['view']['ppl'] if isinstance(ra.get('view'), dict) and 'ppl' in ra['view'] else None
            file_high = offer['walls'][i]['far_side_rows_px'][1] - offer['walls'][i]['far_side_rows_px'][0]
            said = {'size': list(ima.size), 'level': ra['level'], 'seed': ra['seed'], 'tick': ra['tick'], 'rider': ra['rider'], 'view': ra['view'], 'bodies': ra['bodies'], 'pictures_drawn': ra['pictures'],
                    'sha256': {s: got[s][1]['sha256'] for s in STATES}, 'stills_made': {s: got[s][0]['made'] for s in STATES}, 'px_that_differ': int(d.sum()), 'px_that_differ_lesser_from_now': int(d2.sum()), 'px_that_differ_offer_from_lesser': int(d3.sum()), 'box_of_all_that_differs': box,
                    'ladder_lines_read': lines, 'ladder_read_in_column': line_col,
                    'far_side_rows': side_rows, 'far_side_high_px': high, 'far_side_high_px_of_the_run_file': file_high}
            if ppl:
                want = file_high * ppl / run_ppl
                assert abs(high - want) <= SIDE['slack_px'], (w, wall, high, want)
                said['far_side_high_px_by_the_file'] = round(want, 1)
                said['bay_long_px_by_the_file'] = round(bay_px * ppl / run_ppl, 1)
            cx, cy = (box[0] + box[2]) // 2, (box[1] + box[3]) // 2
            b = (clamp(cx - BOX['w'] // 2, BOX['w'], ima.width), clamp(cy - BOX['h'] // 2, BOX['h'], ima.height))
            b = (b[0], b[1], b[0] + BOX['w'], b[1] + BOX['h'])
            assert b[0] <= box[0] and box[2] <= b[2] and b[1] <= box[1] and box[3] <= b[3], (b, box)
            c = (clamp(cx - CUT['w'] // 2, CUT['w'], ima.width), clamp(cy - CUT['h'] // 2, CUT['h'], ima.height))
            c = (c[0], c[1], c[0] + CUT['w'], c[1] + CUT['h'])
            said['shown'] = {'box': list(b), 'cut': list(c)}
            numbers['windows'][w][wall] = said
            panels[(w, wall)] = (got, b, c, box, side_rows)
    numbers.update({'tree': f0['tree'], 'browser': f0['browser'], 'drawing': f0['drawing']})
    nw, nu = numbers['windows']['wide'], numbers['windows']['phoneUpright']
    ow = offer['walls']
    pngs = sorted(n for n in offer['files_that_differ_from_the_kept'] if n.endswith('.png'))
    others = sorted(n for n in offer['files_that_differ_from_the_kept'] if not n.endswith('.png'))
    gl = made['run_left']['gate']
    by = lambda n, k: f"{n['left'][k]} on the left wall and {n['right'][k]} on the right"
    legend = [
        ('THE ORDER, AND WHAT THIS SHEET IS', "The lead, Dec 4, 9:30 PM MT: \"After the two gate offers (row O1121): one sheet of a side gate on the left and the right run of land 1's wall, made from the kept gate's parts, nothing new painted, before any take.\" "
         "And 9:45 PM MT, QUESTION 2: \"the side gates' sheet of row O1121 from the kept gate's parts, nothing painted, after the pass above or beside it as your machine allows.\" THIS IS AN OFFER: NOTHING OF THE GAME IS CUT "
         "(make.py makes every kept file as it is: proved by this script before it writes). For each wall three columns: the side gate as the game holds it since the seventh sheet; the lesser offer; the offer."),
        ('WHAT IS A TAKE, WHAT IS BY SCRIPT', "NO NEW TAKE, no new picture from a tool, nothing painted. Every stone is a px of the kept WORKING takes original/wall_run_left_t1.png and original/wall_run_top_t1.png (generated, model gpt_image_2_6_sunburst; "
         "the walls' and the rail's takes: 6 made, 6 kept as working pictures, 0 approved; the tripwire of 12 takes for a piece with no kept picture is far off), moved, toned or shaded by script; the iron is drawn by script in the kept gate's iron tones, as it was."),
        ('THE SIDE GATE AS IT IS (make.py: side_gate_bay, side_gate_iron, side_gate_shade; kept since the seventh sheet)', f"The side walls are seen from above. In the run's middle the stubs are taken away over the gate's width ({gl['wide_L']} L) and a sill of the take's own flags lies through the wall's depth; "
         f"a pier of three stubs stands at each end; the iron is the gate seen from above, a rail with a point for each of its {gl['bars']} bars; what tells the rail as bars standing is a ladder of shade thrown as the wall's own shade is ({gl['shade_lines']} lines)."),
        ('THE LESSER OFFER: ONE SOFT SHADE IN THE LADDER\'S PLACE AND NOTHING ELSE (offer_side.py shade)', "The kept side gate, its piers, its sill whole and its iron px for px. The ladder of shade is gone; in its place the leaves' ONE SOFT SHADE, thrown as the kept one is, "
         f"deepest at the iron, gone at its reach: the ruling's (b) alone, as the upper and the lower gate carry it since 9:45 PM MT. No far end's side. MEASURED on the stills: in the column that holds the most of them the gate as it is has "
         + by(nw, 'ladder_lines_read') + " runs of rows in the wide window that are darker than the lesser offer by more than " + f"{LADDER['darker']} of 255, " + by(nu, 'ladder_lines_read') + f" on the upright phone: the ladder as that column crosses it (make.py lays {gl['shade_lines']} lines), which the one shade takes away."),
        ('THE OFFER: THE SIDE GATE AS A WAY THROUGH THE WALL (offer_side.py way), from the kept gate\'s parts', "As the upper and the lower gate are cut since the ruling of 9:45 PM MT. Seen from the game's eye a gate that stands in a side wall is its own edge, so the way it stands in must tell it. "
         f"(1) THE FAR END'S SIDE: the wall's cut end at the bay's upper end faces the viewer as the upper wall's face does. It is laid in the bay under that end's pier: the upper wall's own face beside its gate's right pier, px of the kept run_top.png "
         f"(rows {ow[0]['far_side_from']['rows_px'][0]} to {ow[0]['far_side_from']['rows_px'][1] - 1}, columns {ow[0]['far_side_from']['columns_px'][0]} to {ow[0]['far_side_from']['columns_px'][1] - 1}), as wide as the side wall's body and "
         f"{ow[0]['far_side_rows_px'][1] - ow[0]['far_side_rows_px'][0]} px of the run high: the height make.py throws the side wall's shade for. (2) THE THRESHOLD is the kept sill, seen from that side's foot to the lower pier. "
         f"(3) THE IRON is the kept iron px for px, before that side ({ow[0]['iron_px_before_the_side']} of its px on the left run lie before it). (4) ONE SOFT SHADE in the ladder's place (the ruling's (b)): the leaves' shade thrown as the kept one is, deepest at the iron, gone at its reach "
         f"(read on the made run: {ow[0]['shade_stripes_read']} stripes on the left, {ow[1]['shade_stripes_read']} on the right), and that side's own shade on the threshold under its foot. The piers of three stubs and the sill's flags stay as they are."),
        ('MEASURED ON THE STILLS, by this script', "No two of the three stills of a wall in a window are equal pixel for pixel. Px that differ, the offer from the gate as it is: wide " + by(nw, 'px_that_differ') + "; upright " + by(nu, 'px_that_differ')
         + ". The lesser offer from the gate as it is: wide " + by(nw, 'px_that_differ_lesser_from_now') + "; upright " + by(nu, 'px_that_differ_lesser_from_now') + ". The offer from the lesser: wide " + by(nw, 'px_that_differ_offer_from_lesser') + "; upright " + by(nu, 'px_that_differ_offer_from_lesser') + ". "
         "WHERE: every px in which an offer differs from the gate as it is lies in one box at the wall: " + '; '.join(f"{p7.TITLES[w_].lower()}, {wall} wall: columns {n_[wall]['box_of_all_that_differs'][0]} to {n_[wall]['box_of_all_that_differs'][2] - 1}, rows {n_[wall]['box_of_all_that_differs'][1]} to {n_[wall]['box_of_all_that_differs'][3] - 1}" for w_, n_ in (('wide', nw), ('phoneUpright', nu)) for wall in WALLS) + ". "
         "THE FAR END'S SIDE, read where the offer differs from the lesser offer, in its first columns (the wall's body, where no shade of the leaves falls): it is " + by(nw, 'far_side_high_px') + " px high in the wide window, " + by(nu, 'far_side_high_px') + " on the upright phone"
         + (f"; by the offer's file brought to the window's px it would be {nw['left']['far_side_high_px_by_the_file']} and {nu['left']['far_side_high_px_by_the_file']} (the gate's bay: {nw['left']['bay_long_px_by_the_file']} and {nu['left']['bay_long_px_by_the_file']} px long)" if 'far_side_high_px_by_the_file' in nw['left'] else '')
         + ". The stills of a wall hold one tick, one rider, one view, as many bodies and as many pictures drawn (STATED by the page's state)."),
        ('WHAT WOULD MOVE IF IT WERE CUT (MEASURED by offer_side.py against the kept files)', f"By either offer the same files: {len(offer['files_that_differ_from_the_kept'])} of the {offer['files_made']} files make.py writes: {len(pngs)} pictures ({', '.join(pngs)})" + (f" and {', '.join(others)}" if others else '')
         + f", and make.json. {offer['part']['frames']} frames as before, NONE added; no frame changes its size. " + ("part.json: " + '; '.join(f"{k} ({', '.join(v)})" for k, v in offer['part']['moved'].items()) + '. ' if offer['part']['moved'] else "part.json does not move. ")
         + "LAND 1'S ROOM is NOT counted for these offers: I ask the sheets builder before a hand-in, if the lead takes one."),
        ('THE TREE AND THE PROOF', f"The tree {f0['tree']} (agent/world-floors; it holds main f66c178ee9f7fc7c641195aee51167059aedc21a, T44 landed, later than the 9:28 PM main; the offer's script and this one are committed with the sheet). The floors' dev page (tests/world/floors/dev/walls.html), the run's own view, {nw['left']['level']}, seed {nw['left']['seed']}, "
         f"tick {nw['left']['tick']} (left) and {nw['right']['tick']} (right) wide, {nu['left']['tick']} and {nu['right']['tick']} upright, the page's own rider, NO COMMITTED REPLAY; the game's own painter draws the wall through the door. The interface is not on this page. "
         + ("THE WALLS' FEET ARE DRAWN (--feet). " if f0['feet'] else '') + "The offers' stills are drawn from a pack in which the offer's files lie in the kept ones' places; the others from the tree's own files. NOT THE GAME'S OWN PAGE. "
         "THE KNIGHT'S OUTLINE where he stands in a still is the rules' own outline of a hurt (a Boar Raider had struck him on the page's ride), not a standing line and not of this part."),
        ('THE MARGINS', f"Each panel is a box of its still at 100 percent, not scaled: {BOX['w']} by {BOX['h']} px about the middle of all that differs. The ticks at the first panel of a wall: the first and the last row of the far end's side as read on the offer. "
         f"Under each panel one cut at 200 percent, nearest px: {CUT['w']} by {CUT['h']} px about the same middle. The columns and rows of each are written over the row."),
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number)', fault),
        ('MY PICK', pick),
    ]
    pad, margin, gap, mid = 28, 150, 14, 176
    W = pad + margin + len(STATES) * (BOX['w'] + gap) + mid + len(STATES) * (BOX['w'] + gap) + pad
    text_w = W - 2 * pad
    title = "Dusk Knight: land 1, TWENTY-FIFTH SHEET: THE SIDE WALLS' GATES (O1121): the left and the right wall's gate as they are, beside two offers from the kept gate's parts (nothing painted, nothing cut); the tree holds main f66c178e (T44 landed); the wide window and the upright phone"
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved. No take: the offers are by script from kept working files."
    ch = CUT['h'] * 2
    height = pad + p7.head_height(title, under, text_w) + p7.legend_height(legend, text_w) + 20 + 2 * (62 + 30 + BOX['h'] + 24 + ch + 26) + 90 + 2 * pad
    sheet = Image.new('RGB', (W, height), PAPER)
    dr = ImageDraw.Draw(sheet)
    y = p7.head(dr, pad, pad, title, under, text_w)
    y = p7.lay_legend(dr, legend, pad, y, text_w) + 20
    xs_at = {'left': pad + margin, 'right': pad + margin + len(STATES) * (BOX['w'] + gap) + mid}
    for w in WINDOWS:
        n_ = numbers['windows'][w]
        dr.text((pad, y), f"{p7.TITLES[w]} {n_['left']['size'][0]}x{n_['left']['size'][1]}", font=font(22, True), fill=INK)
        for wall in WALLS:
            b, c = n_[wall]['shown']['box'], n_[wall]['shown']['cut']
            dr.text((xs_at[wall], y + 32), f"{wall} wall, tick {n_[wall]['tick']}: at 100% columns {b[0]} to {b[2]}, rows {b[1]} to {b[3]}; at 200% columns {c[0]} to {c[2]}, rows {c[1]} to {c[3]}", font=font(15), fill=INK)
        y += 62
        for wall in WALLS:
            for j, s in enumerate(STATES):
                dr.text((xs_at[wall] + j * (BOX['w'] + gap), y), f"{wall.upper()}: {TITLE[s]}", font=font(17, True), fill=INK)
        y += 30
        for wall in WALLS:
            got, b, c, box, side_rows = panels[(w, wall)]
            for j, s in enumerate(STATES):
                sheet.paste(got[s][2].crop(b), (xs_at[wall] + j * (BOX['w'] + gap), y))
            p7.ticks(dr, xs_at[wall], y, [(side_rows[0] - b[1], "the far side's first row", RED), (side_rows[1] - b[1], "the far side's last row", RED)], size=13)
        y += BOX['h'] + 24
        for wall in WALLS:
            got, b, c, box, side_rows = panels[(w, wall)]
            for j, s in enumerate(STATES):
                k = got[s][2].crop(c)
                sheet.paste(k.resize((k.width * 2, k.height * 2), Image.NEAREST), (xs_at[wall] + j * (BOX['w'] + gap), y))
        dr.text((pad, y + 4), "at 200 percent,", font=font(15), fill=DIM); dr.text((pad, y + 24), "nearest px", font=font(15), fill=DIM)
        y += ch + 26
    for i, line in enumerate(wrap(dr, p7.CLOSING, font(21, True), text_w)): dr.text((pad, y + 8 + i * 28), line, font=font(21, True), fill=INK)
    out = p7.save(sheet, "Dusk Knight - Working - The side walls' gates as they are beside two offers from the kept gate's parts, the tree holds main f66c178e - twenty-fifth sheet", numbers, 'twenty-fifth-sheet.json')
    print(json.dumps(out))


if __name__ == '__main__':
    main()
