#!/usr/bin/env python3
"""THE FIFTEENTH SHEET: A MARK AT A WALL'S FOOT, BEFORE AND AFTER THE CUT (the lead's ruling of Dec 4, 2026,
1:25 PM MT: "make.py cuts each piece at its face line into WALL and FOOT; a second painter of yours lays the feet
and the small things; the scene lists them UNDER the marks ... ONE SHEET with the hand-in: a ring and a lane
lapping the upper and the lower wall of the Courtyard and the Bridge's lower rail, before and after, wide and
upright at 100 percent, with the count of mark pixels covered before and after").

    node tests/world/floors/dev/foot-still.mjs --windows wide,phoneUpright
    python3 assets-src/walls-la1/proof14.py out/work/floors/foot "<the tree, in words>"

NO TAKE. The stills are the walls' dev page's (tests/world/floors/dev/walls.ts), seven a place and a window at
ONE tick: none, marks, wall, before-0, before-1, after-0, after-1 (foot-still.mjs says what each is). The order
of the wall among the marks is a STAND-IN OF THE PAGE; the marks are stand-ins too. So everything this sheet
says is read from the DRAWN stills:

  THE MARK'S PX: the px where `marks` (no wall, no foot) differs from `none`: what the marks' painter drew.
  THE FACE LINE: read on `wall` against `none`: in the columns of the mark, the row of the wall's picture that
    lies nearest the ground; held against the row the page's view gives (within NEAR_PX).
  ON THE GROUND: the mark's px on the ground's side of that row.
  COVERED WHOLLY: a mark's px on the ground where the still with the marks equals the still without them.
  SOMETHING LIES OVER IT: a mark's px on the ground where before-1 differs from after-1. The two hold the same
    things at the same places and differ in the order alone, so where they differ a thing that is not clear
    lies over the mark in the one and under it in the other.
  THE WALL ON THE GROUND: the px of `wall` against `none` on the ground's side of the face row: what the wall's
    painter, which stays over the marks, lays where a body can stand.

WHAT IS PROVED BEFORE THE SHEET IS WRITTEN: before-1 and after-1 are not equal pixel for pixel, at each place in
each window; each differs from its still without the marks; before-0 and after-0 are equal or their difference
is counted; the face row read on the still is the page's within NEAR_PX.
"""
import json, os, sys

import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import proof5 as p5  # noqa: E402
import proof7 as p7  # noqa: E402
from proof import font, wrap  # noqa: E402

PAPER, INK, DIM, RED = p7.PAPER, p7.INK, p7.DIM, p7.RED
ROOT = p5.ROOT
WINDOWS = {'wide': 'THE WIDE WINDOW, 1920x1080', 'phoneUpright': 'THE UPRIGHT PHONE, 1179x2556'}
PLACES = ('courtyard-upper', 'courtyard-lower', 'bridge-lower')
NEAR_PX = 1.5        # a row read on a still against the row the page's view gives
WALL_L, GROUND_L, SIDE_L = 1.1, 2.0, 0.2   # a panel: so much of the wall's side, of the ground's side, and beside the marks, in L (the sheet's own)
PAD, GAP, MARGIN = 28, 14, 190
MAP_DIM = 0.45       # the sheet's map: the after still dimmed to this share
MAP_OVER, MAP_WHOLLY = (255, 60, 200), (255, 255, 0)
MODEL = 'gpt_image_2_6_sunburst'
FAULT = ("(read at the sheet's full size) BEFORE: the small stones and flowers at a wall's foot lie over the mark, and at the upper wall the wall's cast shade too: the mark's rim line breaks where a stone or a tuft stands on it, "
         "and its wash is darker in the shade's band than on the open ground, so the mark's edge at the wall reads less sure than a step away (kind: a mark's reading). AFTER: the mark lies over all of them and its rim runs whole to the face line. "
         "STILL TO FAULT AFTER: (1) at the upper wall the shade no longer falls on the mark: the wash is as bright at the wall's foot as in the open, and the mark may read as laid over the picture, not on the ground; "
         "(2) the stones and flowers under a wash lose their own colour (the yellow flower reads orange, the violet pink, the stones rose): they read as stains in the mark; "
         "(3) past the face line the wall covers the mark, by the ruling (a wall stands over a mark; no body stands there), so a mark that laps a wall ends in a straight cut at the face: at the upper wall that cut is the wall's own foot and reads; "
         "at the LOWER wall and the Bridge's LOWER rail the wall's top begins at the face line, so the cut is hard and straight and the mark seems to slide under the stones; "
         "(4) the stand-in marks are not clipped at a wall: at the upper wall they show again past the wall, at the panel's top edge, under the dusk; a mark of the game with the walls' clip ends at the face. "
         "The stand-in marks hurt nobody and stand where no rule laid them; the lane crosses the wall at a slant no card may ask for; the knight stands between the two marks and is no part of the proof. "
         "Sharpness: the stills are at each window's own px to 1 L, nothing is scaled on this sheet.")


def read(folder, facts, window, place, still):
    row = next(r for r in facts['stills'] if r['window'] == window and r['place'] == place and r['still'] == still)
    return np.asarray(Image.open(os.path.join(ROOT, row['file'])).convert('RGB')), row


def measure(folder, facts, window, place):
    S = {}
    for k in ('none', 'marks', 'wall', 'before-0', 'before-1', 'after-0', 'after-1'):
        S[k], row = read(folder, facts, window, place, k)
    px, into = row['pxPerL'], row['into']
    H, W = S['none'].shape[:2]
    mark = p7.differ(S['marks'], S['none'])
    assert mark.any(), (window, place, 'no mark was drawn')
    cols = np.nonzero(mark.any(axis=0))[0]
    c0, c1 = int(cols.min()), int(cols.max()) + 1
    wall = p7.differ(S['wall'], S['none'])
    # The face row, read on the still: in the mark's columns, the wall's row nearest the ground.
    rows = np.nonzero(wall[:, c0:c1].any(axis=1))[0]
    assert len(rows), (window, place, 'no wall in the mark\'s columns')
    stated = (row['face'] - (row['view']['y'] - row['view']['h'] / 2)) * px
    # The wall's rows are one run from the view's edge on the wall's side to the face (a tall view holds the wall
    # across the ground too, a run of its own): the end of that run nearest the ground.
    has = wall[:, c0:c1].any(axis=1)
    if into > 0:
        k = int(rows.min())
        while k + 1 < H and has[k + 1]: k += 1
        face_row = k + 1
    else:
        k = int(rows.max())
        while k - 1 >= 0 and has[k - 1]: k -= 1
        face_row = k
    assert abs(face_row - stated) <= NEAR_PX, (window, place, face_row, stated)
    # The ground's side of the face row, as far as the wall across the ground, where the view holds it (the rows
    # of the other run of the wall's picture are left out: they are that wall's, and no mark of this sheet lies there).
    ground = np.zeros((H, W), bool)
    if into > 0: ground[face_row:, :] = True
    else: ground[:face_row, :] = True
    other = np.zeros(H, bool)
    if into > 0: other[face_row:] = has[face_row:]
    else: other[:face_row] = has[:face_row]
    assert not (mark & other[:, None]).any(), (window, place, 'a mark lies on the wall across the ground')
    ground &= ~other[:, None]
    on = mark & ground
    assert p7.differ(S['before-1'], S['after-1']).any(), (window, place, 'before and after are equal')
    assert p7.differ(S['before-1'], S['before-0']).any() and p7.differ(S['after-1'], S['after-0']).any()
    over = on & p7.differ(S['before-1'], S['after-1'])
    wholly = {k: on & ~p7.differ(S[f'{k}-1'], S[f'{k}-0']) for k in ('before', 'after')}

    def reach(m):
        r = np.nonzero(m.any(axis=1))[0]
        if not len(r): return 0
        return int(r.max()) + 1 - face_row if into > 0 else face_row - int(r.min())
    numbers = {
        'tick': row['tick'], 'level': row['level'], 'px_per_L': px, 'face_row_read_on_the_still': face_row, 'face_row_by_the_page': round(stated, 3),
        'mark_px': int(mark.sum()), 'mark_px_on_the_ground': int(on.sum()), 'mark_px_past_the_face': int((mark & ~ground).sum()),
        'before': {'mark_px_on_the_ground_with_a_thing_over_them': int(over.sum()), 'deepest_px': reach(over), 'deepest_L': round(reach(over) / px, 3),
                   'covered_wholly_px': int(wholly['before'].sum()), 'covered_wholly_deepest_px': reach(wholly['before'])},
        'after': {'wall_px_on_the_ground_in_the_marks_columns': int((wall & ground)[:, c0:c1].sum()),
                  'covered_wholly_px': int(wholly['after'].sum()), 'covered_wholly_deepest_px': reach(wholly['after'])},
        'stills_without_the_marks_px_that_differ_before_and_after': int(p7.differ(S['before-0'], S['after-0']).sum()),
        'before_and_after_px_that_differ': int(p7.differ(S['before-1'], S['after-1']).sum()),
        'marks_listed': row['order']['marks'], 'rider': row['rider'], 'marks': row['marks'],
    }
    # The panel: about the marks, the wall's side and the ground's side of the face row.
    x0, x1 = max(0, c0 - round(SIDE_L * px)), min(W, c1 + round(SIDE_L * px))
    if into > 0: y0, y1 = max(0, face_row - round(WALL_L * px)), min(H, face_row + round(GROUND_L * px))
    else: y0, y1 = max(0, face_row - round(GROUND_L * px)), min(H, face_row + round(WALL_L * px))
    chart = (S['after-1'].astype(np.float64) * MAP_DIM).astype(np.uint8)
    chart[over] = MAP_OVER
    chart[wholly['before']] = MAP_WHOLLY
    box = (x0, y0, x1, y1)
    panels = {'before': Image.fromarray(S['before-1']).crop(box), 'after': Image.fromarray(S['after-1']).crop(box), 'map': Image.fromarray(chart).crop(box)}
    numbers['panel_box_px'] = list(box)
    return numbers, panels, face_row - y0


def main():
    folder, tree_words = sys.argv[1], sys.argv[2]
    facts = json.load(open(os.path.join(folder, 'FACTS.json')))
    made = json.load(open(os.path.join(HERE, 'make.json')))
    tree = facts['tree']
    numbers = {'made': 'python3 assets-src/walls-la1/proof14.py', 'stills': facts['made'], 'tree': tree, 'tree_in_words': tree_words, 'changed_files_of_the_tree': facts['changedFilesOfTheTree'],
               'browser': facts['browser'], 'drawing': facts['drawing'], 'ring': facts['ring'], 'lane': facts['lane'], 'feet': made['feet'], 'places': {}}
    P = {}
    for place in PLACES:
        for window in WINDOWS:
            n, panels, face = measure(folder, facts, window, place)
            numbers['places'].setdefault(place, {})[window] = n
            P[(place, window)] = (n, panels, face)
    says = {r['place']: r['says'] for r in facts['stills']}

    def line(place):
        out = []
        for window in WINDOWS:
            n = numbers['places'][place][window]
            out.append(f"{'wide' if window == 'wide' else 'upright'}: of {n['mark_px_on_the_ground']} mark px on the ground BEFORE {n['before']['mark_px_on_the_ground_with_a_thing_over_them']} had a thing over them "
                       f"(to {n['before']['deepest_px']} px = {n['before']['deepest_L']:.2f} L from the face; {n['before']['covered_wholly_px']} covered wholly), AFTER {n['after']['wall_px_on_the_ground_in_the_marks_columns']} "
                       f"({n['after']['covered_wholly_px']} covered wholly)")
        return f"{says[place].upper()}: " + '; '.join(out) + '.'
    any_n = numbers['places'][PLACES[0]]['wide']
    same = all(n['stills_without_the_marks_px_that_differ_before_and_after'] == 0 for v in numbers['places'].values() for n in v.values())
    rows_ok = max(abs(n['face_row_read_on_the_still'] - n['face_row_by_the_page']) for v in numbers['places'].values() for n in v.values())
    feet = made['feet']
    legend = [
        ('THE STATUS', p7.CLOSING),
        ('WHAT IS A TAKE, WHAT IS BY SCRIPT', f"NO TAKE and no new picture. THE CUT is by script (assets-src/walls-la1/make.py, cut_at_face): each of the {len(feet)} pieces of the wall and the rail whose picture lay past its face line on the ground's side "
         f"is cut on that line into the WALL and its FOOT, a file each; the two joined are the piece as it was, checked by the script for every piece (make.json, feet, joined_equal). The pieces are made from the kept working takes of the map wall and the Bridge's rail, "
         f"generated, model {MODEL}: 6 takes made, 6 kept as working pictures, 0 approved; the tripwire of 12 takes for a piece with no kept picture is far off. The stones and flowers at a wall's foot are the kept working floor's own (generated, the same model). "
         "THE TWO MARKS are STAND-INS: a ring and a lane laid by the dev page into a copy of the state the scene is shown, painted by the marks' own locked painter; they hurt nobody and no rule laid them."),
        ('BEFORE AND AFTER, AND WHO LAYS WHAT', "BEFORE: the map's wall listed after the marks (R99) as ONE picture with its foot, so its cast shade and the small things at its foot lay over a mark. "
         "AFTER: two painters (src/world/floors/walls.ts): the FOOT's lays the cut feet (the shade and the stones' own lower rim) and the small stones and flowers, listed after the ground and UNDER every mark (kit/REQUESTS.md R116); "
         "the WALL's lays the wall alone, after the marks, and lays nothing on ground a body can stand on. THE ORDER ON THIS SHEET IS THE DEV PAGE'S STAND-IN: the tree lists a map's wall before the marks and holds neither R99 nor R116, "
         "so the page lays both orders with the game's own two painters on the scene's own items (tests/world/floors/dev/walls.ts, order); in the game the feet show when the scene lists them (R116). Until then the wall stands without its shade and small things."),
        ('MEASURED ON THE DRAWN STILLS, before this sheet was written', f"Each BEFORE still and its AFTER still are NOT equal pixel for pixel ({len(PLACES) * len(WINDOWS)} pairs), and each differs from its still without the marks. "
         f"The stills without the marks, before and after: {'EQUAL pixel for pixel in all six pairs: the cut changes nothing where no mark lies' if same else 'NOT all equal, see the numbers'}. "
         f"The face line read on each still lies within {rows_ok:.2f} px of the row the page's view gives. A MARK PX is a px the marks' painter changed on the bare floor; ON THE GROUND: on the ground's side of the face row; "
         "A THING OVER IT: where the before still and the after still differ there (they hold the same things and differ in the order alone); AFTER: the px the wall's painter lays on the ground in the marks' columns. "
         + ' '.join(line(p) for p in PLACES) +
         " Beside it, by the tool on the pack's own sheets in all four windows (assets-src/walls-la1/proof/wall-reach-cut.json): the wall's painter lays 0 px of any alpha inside the ground's bounds on every side and gate of the Courtyard and the Bridge."),
        ('THE TREE AND THE PROOF', f"{tree} ({tree_words}). The floors' dev page (tests/world/floors/dev/walls.html, foot-still.mjs), a run of the real rules, seed {facts['stills'][0]['seed']}, ridden by the page's own rider, no committed replay: "
         + '; '.join(f"{says[p]}: {numbers['places'][p]['wide']['level']}, tick {numbers['places'][p]['wide']['tick']} wide and {numbers['places'][p]['phoneUpright']['tick']} upright" for p in PLACES) +
         f". The seven stills of a place are drawn at that one tick, whole (alpha 1). {facts['browser']}, {facts['drawing']}."),
        ('THE MARGINS AND THE SIZES', f"every panel is a cut of a whole still at 100 percent of its window (wide {numbers['places'][PLACES[0]]['wide']['px_per_L']:.3f} px to 1 L, upright phone {numbers['places'][PLACES[0]]['phoneUpright']['px_per_L']:.3f}), nothing scaled: "
         f"{WALL_L} L of the wall's side and {GROUND_L} L of the ground's side of the face line, {SIDE_L} L beside the marks (the lane and the ring's far rim run on past the panel; their px there are counted too). The tick in the left margin: THE FACE LINE, the ground's bound, read on the still. "
         f"The third panel of each row is THE SHEET'S MAP, not the game's picture: the after still dimmed; in pink the mark's px on the ground that had a thing over them before; in yellow those that were covered wholly before."),
        ('A FRESH EYE WOULD FAULT', FAULT),
    ]
    widths = {w: max(P[(p, w)][1]['before'].width for p in PLACES) for w in WINDOWS}
    W = PAD + MARGIN + 3 * max(widths.values()) + 2 * GAP + PAD
    text_w = W - 2 * PAD
    title = "Dusk Knight: FIFTEENTH SHEET: A MARK AT A WALL'S FOOT, before and after the cut of the wall into WALL and FOOT: a ring and a lane at the Courtyard's upper and lower wall and the Bridge's lower rail, the wide window and the upright phone"
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved. No take: the cut is by script. The two marks and the order of the wall among them are the dev page's stand-ins; the counts are read from the drawn stills."
    cap = 30
    rows_h = sum(cap + 30 + max(P[(p, w)][1]['before'].height for w in (w,)) + GAP for p in PLACES for w in WINDOWS)
    H = PAD + p7.head_height(title, under, text_w) + p7.legend_height(legend, text_w) + 20 + rows_h + PAD
    sheet = Image.new('RGB', (W, H), PAPER)
    d = ImageDraw.Draw(sheet)
    y = p7.head(d, PAD, PAD, title, under, text_w)
    y = p7.lay_legend(d, legend, PAD, y, text_w) + 20
    f, fb = font(19), font(19, True)
    for place in PLACES:
        for window in WINDOWS:
            n, panels, face = P[(place, window)]
            d.text((PAD, y), f"{says[place].upper()}, {WINDOWS[window]}, {n['level']}, tick {n['tick']}: {n['mark_px_on_the_ground']} mark px on the ground; a thing over them BEFORE {n['before']['mark_px_on_the_ground_with_a_thing_over_them']}, AFTER {n['after']['wall_px_on_the_ground_in_the_marks_columns']}", font=fb, fill=INK)
            y += cap
            x = PAD + MARGIN
            for k, label in (('before', 'BEFORE: wall and foot one picture, over the marks (R99)'), ('after', 'AFTER: the foot under the marks (R116), the wall over them'), ('map', "THE SHEET'S MAP, not the game's: pink, a thing lay over the mark before")):
                d.text((x, y), label, font=f, fill=DIM)
                sheet.paste(panels[k], (x, y + 30))
                x += panels[k].width + GAP
            p7.ticks(d, PAD + MARGIN, y + 30, [(face, 'THE FACE LINE', INK)], size=14)
            y += 30 + panels['before'].height + GAP
    sheet = sheet.crop((0, 0, W, y + PAD))
    out = p7.save(sheet, "Dusk Knight - Working - A mark at a wall's foot - fifteenth sheet", numbers, 'fifteenth-sheet.json')
    print(json.dumps(out))
    for p in PLACES: print(line(p))
    print('stills without marks equal before/after:', same)


if __name__ == '__main__':
    main()
