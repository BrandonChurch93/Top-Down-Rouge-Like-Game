"""The twenty-second sheet: THE WALLS WITH THEIR FOOT BACK, IN THE GAME ITSELF, trial/t44 beside main (the lead's order of
Dec 4, 2026, 11:00 PM MT: "Stills of the game built on 3934a37d at LA1.3's upper wall with its gate and one side wall,
and at LA1.5's upper rail, in the wide window and the upright phone at 100 percent with a cut at 200, each beside the
same still on main e72159e3 (the walls without their foot). With it a fresh eye's list, faults first ... The tree and
the two shas in the sheet's header").
  python3 assets-src/walls-la1/proof21.py <t44's worktree> <main's worktree> "<t44's sha>" "<t44's tree>" "<main's sha>" "<answers>" "<faults>" ['<shift json>']
Each worktree holds out/sheet18 (the gate), out/sheet18s (the side wall), out/sheet18r (the rail), each made as the
eighteenth sheet's were (proof17.py: tests/world/floors/dev/game-still.mjs of agent/world-floors laid into the
worktree; the BUILT SITE of that tree, window.showcase alone, the interface on, the script's own ride, NO COMMITTED
REPLAY). The boxes and the cuts are the eighteenth sheet's (proof17.boxes).
NO TAKE. This script changes no pixel of a still but the JPEG's own loss (quality 92). It PROVES before it writes that
each pair of stills (t44, main) is not equal pixel for pixel, and it READS THE FOOT ON THE STILLS: in each box, going
from the legal ground's line into the field, the rows (a wall along x) or columns (the side wall) in which t44 is
darker than main by FOOT['darker'] of 255 in the mean of the greatest channel, counted from the line while they hold
on: the depth of the foot's shade as drawn, set beside the depth the walls' part holds for it (make.json, foot_L).
It writes proof/twenty-second-sheet.json beside the sheet."""
import json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import proof7 as p7  # noqa: E402
from proof import font, wrap  # noqa: E402
import proof17 as p17  # noqa: E402

PAPER, INK, DIM, RED = p7.PAPER, p7.INK, p7.DIM, p7.RED
PLACES, WINDOWS, BAND, SIDE, ZOOM = p17.PLACES, p17.WINDOWS, p17.BAND, p17.SIDE, p17.ZOOM
CUT = {'w': 230, 'h': 120, 'over': 50, 'out': 80, 'up': 60, 'gate': 150}   # this sheet's own cut before it is doubled: laid to hold the wall's base and the whole foot
TOP = {'rail': 40}   # the rows of the eighteenth sheet's box left off the top of what is SHOWN (the river past the rail; measured all the same)


def cut_box(place, row, shift):
    """The cut's box at 100 percent: over the legal ground's line and the foot under it (a wall along x), or over
    the side wall's gate and the foot beside it."""
    W, H, v, b, r = row['width'], row['height'], row['view'], row['bounds'], row['rider']
    k = W / v['w']
    px = lambda x: W / 2 + (x - v['x']) * k
    py = lambda y: H / 2 + (y - v['y']) * k + shift
    if place == 'side': x0, y0 = px(b['x0']) - CUT['out'], py(r['y']) - CUT['h'] / 2 - CUT['up']
    else: x0, y0 = px(r['x'] if place == 'rail' else 0) - CUT['w'] / 2 + (CUT['gate'] if place == 'gate' else 0), py(b['y0']) - CUT['over']
    x0, y0 = int(max(0, min(W - CUT['w'], x0))), int(max(0, min(H - CUT['h'], y0)))
    return (x0, y0, x0 + CUT['w'], y0 + CUT['h'])
FOOT = {'darker': 4.0, 'gap': 3, 'most_px': 140}      # how a row or column of the foot's shade is read; how many rows may fail before the count stops


def foot_depth(a, b, place, row, shift):
    """The depth in px of the band, from the legal ground's line into the field, in which still `a` (t44) is darker
    than still `b` (main): rows under the upper bound's line (a wall along x), columns right of the left bound's line."""
    W, H, v, bd = row['width'], row['height'], row['view'], row['bounds']
    k = W / v['w']
    A, B = np.asarray(a).astype(np.float32).max(axis=2), np.asarray(b).astype(np.float32).max(axis=2)
    if place == 'side':
        line = int(round(W / 2 + (bd['x0'] - v['x']) * k))
        y0, y1 = int(H * 0.3), int(H * 0.7)
        diff = [float((B[y0:y1, line + i] - A[y0:y1, line + i]).mean()) for i in range(min(FOOT['most_px'], W - line))]
    else:
        line = int(round(H / 2 + (bd['y0'] - v['y']) * k + shift))
        diff = [float((B[line + i, :] - A[line + i, :]).mean()) for i in range(min(FOOT['most_px'], H - line))]
    deep, miss = 0, 0
    for i, d in enumerate(diff):
        if d >= FOOT['darker']: deep, miss = i + 1, 0
        else:
            miss += 1
            if miss > FOOT['gap']: break
    return {'line_px': line, 'depth_px': deep, 'px_a_L': round(k, 3), 'depth_L': round(deep / k, 3), 'darker_most_of_255': round(max(diff[:max(deep, 1)]), 1)}


OLD = {'sheet': 'eighteenth sheet', 'json': 'eighteenth-sheet.json', 'patch_h': 60, 'patch_w': 200, 'patch_w_side': 70, 'lost_at_most': 6.0, 'knight_px': 130, 'far': 24}


def before_t43(S, old, T, M, place, row, box, foot):
    """The same still on the main BEFORE T43 (d45fe8dc), read from the eighteenth sheet's own JPEG, where that main's
    box lies px for px in the right column: found by the wall's own top-left patch of main e72159e3 (the wall above
    the line is one picture on both mains), then set against t44 in the foot's band outside the knight's px."""
    assert old['box'] == list(box) and old['tick'] == row['tick'] and old['knight'] == row['rider'], (place, 'the eighteenth sheet holds another box, tick or place')
    h, w = T.shape[:2]
    x0 = 28 + BAND['w'] + 24
    patch = M[:OLD['patch_h'], :OLD['patch_w_side'] if place == 'side' else OLD['patch_w']]
    lost, y = min((float(np.abs(S[y:y + patch.shape[0], x0:x0 + patch.shape[1]] - patch).mean()), y) for y in range(0, S.shape[0] - h))
    assert lost <= OLD['lost_at_most'], (place, 'the old main is not found on the eighteenth sheet', lost)
    O = S[y:y + h, x0:x0 + w]
    W, H, v = row['width'], row['height'], row['view']
    k = W / v['w']
    keep = np.ones((h, w), bool)
    if place == 'side':
        c = int(round(H / 2 + (row['rider']['y'] - v['y']) * k)) - box[1]
        keep[max(0, c - OLD['knight_px']):c + OLD['knight_px'], :] = False
        a, b = foot['line_px'] - box[0], foot['line_px'] - box[0] + foot['depth_px']
        keep[:, :a] = False; keep[:, b:] = False
    else:
        c = int(round(W / 2 + (row['rider']['x'] - v['x']) * k)) - box[0]
        keep[:, max(0, c - OLD['knight_px']):c + OLD['knight_px']] = False
        a, b = foot['line_px'] - box[1], foot['line_px'] - box[1] + foot['depth_px']
        keep[:a, :] = False; keep[b:, :] = False
    d = np.abs(T - O).max(axis=2)
    dm = np.abs(M - O).max(axis=2)
    more = {'shade': shade_shift(T, M, O, place, row, box, foot)}
    return {**more, 'found_at_sheet_row': y, 'the_patch_lost_of_255': round(lost, 2), 'band_px': int(keep.sum()),
            't44_against_before_mean_of_255': round(float(d[keep].mean()), 2), 't44_against_before_px_far': int((d[keep] > OLD['far']).sum()),
            'main_against_before_mean_of_255': round(float(dm[keep].mean()), 2), 'main_against_before_px_far': int((dm[keep] > OLD['far']).sum())}


SHIFT = {'most': 15, 'over': 10, 'under': 80, 'under_side': 110}
THINGS = {'place': 'gate-wide', 'most': 24, 'boxes': {'the flowers left of the gate': (435, 160, 50, 45), 'the stone right of the gate': (725, 150, 40, 30), 'the stones farther right': (840, 150, 50, 30)}}   # picked by eye on the still: x, y, w, h in the box at 100 percent


def shade_shift(T, M, O, place, row, box, foot):
    """How many px farther into the field the foot lies on t44 than before T43: the foot alone is each still less
    main e72159e3 (which has no foot, and the same ground and bodies), and the shift is the one at which the two
    feet are nearest in the mean, outside the knight's px."""
    FT, FO = (T - M).mean(axis=2), (O - M).mean(axis=2)
    W, H, v = row['width'], row['height'], row['view']
    k = W / v['w']
    if place == 'side':
        a = foot['line_px'] - box[0]; c = int(round(H / 2 + (row['rider']['y'] - v['y']) * k)) - box[1]
        keep = [i for i in range(T.shape[0]) if abs(i - c) > OLD['knight_px']]
        A, B = FT[keep][:, a - SHIFT['over']:a + SHIFT['under_side']].T, FO[keep][:, a - SHIFT['over']:a + SHIFT['under_side']].T
    else:
        a = foot['line_px'] - box[1]; c = int(round(W / 2 + (row['rider']['x'] - v['x']) * k)) - box[0]
        keep = [i for i in range(T.shape[1]) if abs(i - c) > OLD['knight_px']]
        A, B = FT[a - SHIFT['over']:a + SHIFT['under']][:, keep], FO[a - SHIFT['over']:a + SHIFT['under']][:, keep]
    res = sorted((float(np.abs(A[max(0, d):A.shape[0] + min(0, d)] - B[max(0, -d):B.shape[0] + min(0, -d)]).mean()), abs(d), d) for d in range(-SHIFT['most'], SHIFT['most'] + 1))
    return {'nearest_at_px': res[0][2], 'distance_there_of_255': round(res[0][0], 2), 'next_nearest_of_255': round(res[1][0], 2)}


def thing_shift(T, O, x0, y0, w, h):
    """Where a small thing of t44 lies on the old main: the shift (px right, px down) at which the cut is nearest."""
    t = T[y0:y0 + h, x0:x0 + w]; r = THINGS['most']
    res = sorted((float(np.abs(O[y0 + dy:y0 + dy + h, x0 + dx:x0 + dx + w] - t).mean()), abs(dx) + abs(dy), dx, dy) for dy in range(-r, r + 1) for dx in range(-r, r + 1)
                 if y0 + dy >= 0 and x0 + dx >= 0 and y0 + dy + h <= O.shape[0] and x0 + dx + w <= O.shape[1])
    return {'before_t43_it_lay_px_right': res[0][2], 'before_t43_it_lay_px_down': res[0][3], 'distance_there_of_255': round(res[0][0], 2)}


def main():
    roots = {'t44': sys.argv[1], 'main': sys.argv[2]}
    shas = {'t44': sys.argv[3], 'main': sys.argv[5]}
    tree44, answer, fault = sys.argv[4], sys.argv[6], sys.argv[7]
    shift = json.loads(sys.argv[8]) if len(sys.argv) > 8 else {}
    made = json.load(open(os.path.join(HERE, 'make.json')))
    numbers = {'made': 'python3 assets-src/walls-la1/proof21.py', 'trees': shas, 't44_tree': tree44, 'pairs': {},
               'foot_L_of_the_part': {'run_top': made['run_top']['foot_L'], 'run_left': made['run_left']['foot_L']}}
    cells = []
    old18 = json.load(open(os.path.join(HERE, 'proof', OLD['json'])))
    S18 = np.asarray(Image.open(os.path.join(HERE, 'proof', [f for f in os.listdir(os.path.join(HERE, 'proof')) if OLD['sheet'] in f][0])).convert('RGB')).astype(np.float32)
    numbers['before_t43'] = {'main': old18['trees']['main'], 'read_from': 'the eighteenth sheet (JPEG, quality 92), the right column, px for px'}
    for place, folder, stem, title in PLACES:
        for win, wname in WINDOWS:
            pair = {t: p17.load(roots[t], folder, stem, win) for t in roots}
            A, B = pair['t44'][2], pair['main'][2]
            d = p7.differ(A, B)
            assert d.any(), (place, win, 'the two stills are equal pixel for pixel')
            numbers['browser'], numbers['drawing'] = pair['t44'][0]['browser'], pair['t44'][0]['drawing']
            n = {'px_that_differ': int(d.sum()), 'of_px': int(d.size)}
            cut = {}
            sh = shift.get(f'{place}-{win}', shift.get(win, 0))
            for t in roots:
                row = pair[t][1]
                box, small = p17.boxes(place, row, sh)[0], cut_box(place, row, sh)
                n[t] = {'made': pair[t][0]['made'], 'file': row['file'], 'sha256': row['sha256'], 'tick': row['tick'], 'end': row['end'], 'knight': row['rider'], 'view': row['view'], 'bounds': row['bounds'], 'enemies': row['enemies'], 'box': box, 'cut': small}
                shown = (box[0], box[1] + TOP.get(place, 0), box[2], box[3]); n[t]['shown'] = shown
                cut[t] = (pair[t][2].crop(shown), pair[t][2].crop(small).resize((CUT['w'] * ZOOM, CUT['h'] * ZOOM), Image.NEAREST), shown, small, row)
            n['one_tick_and_place'] = bool(n['t44']['tick'] == n['main']['tick'] and n['t44']['knight'] == n['main']['knight'] and n['t44']['view'] == n['main']['view'])
            n['foot'] = foot_depth(A, B, place, pair['t44'][1], sh) if n['one_tick_and_place'] else None
            if n['foot']:
                box = tuple(n['t44']['box'])
                n['before_t43'] = before_t43(S18, old18['pairs'][f'{place}-{win}']['main'], np.asarray(A.crop(box)).astype(np.float32), np.asarray(B.crop(box)).astype(np.float32), place, pair['t44'][1], box, n['foot'])
                if f'{place}-{win}' == THINGS['place']:
                    S, Tb = S18[n['before_t43']['found_at_sheet_row']:, 28 + BAND['w'] + 24:][:box[3] - box[1], :box[2] - box[0]], np.asarray(A.crop(box)).astype(np.float32)
                    numbers['small_things'] = {name: thing_shift(Tb, S, *b) for name, b in THINGS['boxes'].items()}
            a, b = np.asarray(A).astype(np.int16), np.asarray(B).astype(np.int16)
            dd = (a != b).any(axis=2)
            if n['foot']:
                L, D = n['foot']['line_px'], n['foot']['depth_px']
                n['px_that_differ_on_the_walls_side_of_the_line'] = int(dd[:, :L].sum() if place == 'side' else dd[:L].sum())
                far = dd[:, L + D + 40:] if place == 'side' else dd[L + D + 40:]
                fa, fb = (a[:, L + D + 40:], b[:, L + D + 40:]) if place == 'side' else (a[L + D + 40:], b[L + D + 40:])
                n['px_that_differ_40_px_past_the_foot'] = int(far.sum())
                n['and_those_differ_by_at_most_of_255'] = int(np.abs(fa - fb).max()) if far.any() else 0
            numbers['pairs'][f'{place}-{win}'] = n
            cells.append((title, wname, cut, n))
    same = all(v['one_tick_and_place'] for v in numbers['pairs'].values())
    numbers['each_pair_one_tick_and_place'] = same
    assert same, 'a pair holds two ticks, views or places of the knight: nothing of the foot can be read'
    P = numbers['pairs']
    six = lambda f: ', '.join(str(f(v)) for v in P.values())
    legend = [
        ('THE ORDER', "The lead, Dec 4, 11:00 PM MT: the game built on trial/t44 at LA1.3's upper wall with its gate and one side wall and at LA1.5's upper rail, wide window and upright phone at 100 percent with a cut at 200, each beside the same still on main e72159e3 (the walls without their foot); a fresh eye's list, faults first, each BROKEN or PLAIN."),
        ('THE TREES', f"LEFT trial/t44 {shas['t44']}, tree {tree44} (main aad6367d and the joined head 119a6b1a; it holds the scene's R116, which lists the walls' feet). RIGHT main {shas['main']} (T43: the walls cut into wall and foot, the foot listed by nothing). Both hold the bodies of the 9:28 PM main or later."),
        ('MY ANSWERS, FAULTS FIRST (my own eye at 100 and 200 percent; no fresh reviewer has looked)', answer),
        ('WHAT IS SHOWN; WHAT IS A TAKE', "THE GAME ITSELF, the interface on: each tree's built site (npm run build) through window.showcase alone, seed 20261202, a new save's first ride by the script's own rider, NO COMMITTED REPLAY; each pair holds one tick, one view and one place of the knight (STATED by the page's state, written over each still). "
         "NO NEW TAKE, nothing built for this sheet. The walls and rails are made by script (assets-src/walls-la1/make.py) from kept WORKING takes (generated, model gpt_image_2_6_sunburst; 6 made, 6 kept as working pictures, 0 approved). Neither tree holds the gate cut as a way through the wall (the floors' WALLS 6, T45)."),
        ('MEASURED by this script (the six pairs in the order shown; every number is in proof/twenty-second-sheet.json)', f"NOT EQUAL: {six(lambda v: format(v['px_that_differ'], ','))} px differ. "
         f"THE WALL: on the wall's side of the legal ground's line {six(lambda v: v['px_that_differ_on_the_walls_side_of_the_line'])} px differ; farther than 40 px past the foot {six(lambda v: v['px_that_differ_40_px_past_the_foot'])} px, by at most {max(v['and_those_differ_by_at_most_of_255'] for v in P.values())} of 255. "
         f"THE SHADE'S DEPTH on t44 (rows or columns from the line that are at least {FOOT['darker']} of 255 darker than main): {six(lambda v: v['foot']['depth_px'])} px = {six(lambda v: v['foot']['depth_L'])} L; the part's picture is {numbers['foot_L_of_the_part']['run_top']} L deep, fading before its end. "
         f"AGAINST THE MAIN BEFORE T43 ({numbers['before_t43']['main'][:8]}), read from the eighteenth sheet's own JPEG, where that main's box lies px for px at the same tick, view and place: the foot alone (a still less main e72159e3) of t44 is nearest that of before T43 at a shift of {six(lambda v: v['before_t43']['shade']['nearest_at_px'])} px ({SHIFT['most']} tried either way); "
         f"in the foot's band outside {OLD['knight_px']} px either side of the knight, t44 stands {six(lambda v: v['before_t43']['t44_against_before_mean_of_255'])} of 255 from before T43 in the mean, main e72159e3 {six(lambda v: v['before_t43']['main_against_before_mean_of_255'])}. "
         "THE SMALL THINGS at the upper wall in the wide window, three picked by eye: " + '; '.join(f"{name} lay {-t['before_t43_it_lay_px_down']} px nearer the wall before T43" for name, t in numbers['small_things'].items()) + " (src/world/floors/look.ts, tuft.inShare: 0.3 became a half)."),
        ('THE MARGINS', f"each box is its still at 100 percent, not scaled, the eighteenth sheet's box (the rail's without its top {TOP['rail']} rows of river); the cut is {CUT['w']}x{CUT['h']} px at {ZOOM}00 percent, nearest px, laid over the wall's base and the foot. Columns and rows are written over each."),
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number)', fault),
    ]
    pad = 28
    colw = BAND['w']
    W = pad + 2 * colw + 24 + pad
    text_w = W - 2 * pad
    title = f"Dusk Knight: land 1, TWENTY-SECOND SHEET: THE WALLS WITH THEIR FOOT BACK, IN THE GAME ITSELF: trial/t44 {shas['t44']}, tree {tree44} (left) beside main {shas['main']} (right)"
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved. No new take. Nothing built for this sheet: stills of two trees as they are."
    height = pad + p7.head_height(title, under, text_w) + p7.legend_height(legend, text_w) + 20
    for _, _, cut, _ in cells:
        b = cut['t44'][0]
        height += 40 + 24 + (max(b.height, CUT['h'] * ZOOM) if b.width + 16 + CUT['w'] * ZOOM <= colw else b.height + 24 + 8 + CUT['h'] * ZOOM) + 22
    height += 120 + 2 * pad
    sheet = Image.new('RGB', (W, height), PAPER)
    dr = ImageDraw.Draw(sheet)
    y = p7.head(dr, pad, pad, title, under, text_w)
    y = p7.lay_legend(dr, legend, pad, y, text_w) + 20
    for title_, wname, cut, n in cells:
        dr.text((pad, y), f"{title_}: {wname}", font=font(24, True), fill=INK); y += 40
        bottom = y
        for i, t in enumerate(('t44', 'main')):
            x = pad + i * (colw + 24)
            b, c, box, small, row = cut[t]
            dr.text((x, y), f"{'trial/t44 ' + shas['t44'][:8] if t == 't44' else 'main ' + shas['main'][:8]}: tick {row['tick']}, the knight at ({row['rider']['x']:.2f}, {row['rider']['y']:.2f}) L; at 100% columns {box[0]} to {box[2]}, rows {box[1]} to {box[3]}", font=font(16), fill=INK)
            sheet.paste(b, (x, y + 24))
            beside = b.width + 16 + c.width <= colw
            cx, cy = (x + b.width + 16, y + 24) if beside else (x, y + 24 + b.height + 24 + 8)
            if not beside: dr.text((x, y + 24 + b.height + 6), f"at {ZOOM}00%: columns {small[0]} to {small[2]}, rows {small[1]} to {small[3]}", font=font(16), fill=INK)
            else: dr.text((cx, cy + c.height + 4), f"at {ZOOM}00%: columns {small[0]} to {small[2]}, rows {small[1]} to {small[3]}", font=font(16), fill=INK)
            sheet.paste(c, (cx, cy))
            bottom = max(bottom, cy + c.height + (26 if beside else 0), y + 24 + b.height)
        y = bottom + 22
    for line in wrap(dr, p7.CLOSING, font(22, True), text_w): dr.text((pad, y), line, font=font(22, True), fill=INK); y += 30
    sheet = sheet.crop((0, 0, W, y + pad))
    out = p7.save(sheet, f"Dusk Knight - Working - The walls with their foot back in the game, trial t44 {shas['t44'][:8]} beside main {shas['main'][:8]} - twenty-second sheet", numbers, 'twenty-second-sheet.json')
    print(json.dumps(out))


if __name__ == '__main__':
    main()
