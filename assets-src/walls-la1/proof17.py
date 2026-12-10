"""The eighteenth sheet: THE WALLS WITHOUT THEIR FOOT, IN THE GAME ITSELF, trial/t43 beside main (the lead's order of
Dec 4, 2026, 8:48 PM MT: "does a wall without its foot read as BROKEN (a pasted strip, a seam, a wall that floats) or
as PLAIN (a wall with less at its foot)? ... stills of the GAME ITSELF on that tree ..., level LA1.3 at its upper wall
with the gate and at one side wall, level LA1.5 at the Bridge's upper rail; the wide window and the upright phone at
100 percent, and one cut of each at 200; BESIDE each the same place on main").
  python3 assets-src/walls-la1/proof17.py <t43's worktree> <main's worktree> "<t43's sha>" "<main's sha>"
Each worktree holds out/sheet18 (the gate), out/sheet18s (the side wall), out/sheet18r (the rail), each made by
tests/world/floors/dev/game-still.mjs with a `--side` way added in a scratch copy (the goal inside the left wall): the
BUILT SITE of that tree, window.showcase alone, the interface on, the script's own ride, NO COMMITTED REPLAY.
NO TAKE. This script changes no pixel of a still but the JPEG's own loss (quality 92). It PROVES before it writes that
each pair of stills (t43, main) is not equal pixel for pixel, and says each still's tick and the knight's place as the
page's state holds them (STATED: not read from the picture). The boxes are placed by that state's view and legal
ground; they are crops at 100 percent, not scaled; the cuts are at 200 percent, nearest px.
It writes proof/eighteenth-sheet.json beside the sheet."""
import json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import proof7 as p7  # noqa: E402
from proof import font, wrap  # noqa: E402

PAPER, INK, DIM, RED = p7.PAPER, p7.INK, p7.DIM, p7.RED
PLACES = (('gate', 'out/sheet18', 'game-LA1.3-gate-', "LA1.3, THE WALLED COURTYARD'S UPPER WALL AND ITS GATE"),
          ('side', 'out/sheet18s', 'game-LA1.3-side-', "LA1.3, THE WALLED COURTYARD'S LEFT WALL"),
          ('rail', 'out/sheet18r', 'game-LA1.5-rail-', "LA1.5, THE BRIDGE'S UPPER RAIL"))
WINDOWS = (('wide', 'the wide window 1920x1080'), ('phoneUpright', 'the upright phone 1179x2556'))
BAND = {'w': 1180, 'over': 150, 'under': 80}     # a wall along x: the box about the bound's line, in px
SIDE = {'out': 290, 'in': 240, 'h': 320}          # a wall along y: px outside the bound's line, inside it, and the box's height
CUT = {'w': 290, 'h': 150}                        # the cut's box before it is doubled
ZOOM = 2


def load(root, folder, stem, win):
    facts = json.load(open(os.path.join(root, folder, 'FACTS.json')))
    row = next(s for s in facts['stills'] if s['window'] == win and s['interface'])
    im = Image.open(os.path.join(root, folder, row['file'])).convert('RGB')
    assert im.size == (row['width'], row['height']) and row['file'].startswith(stem), (im.size, row['file'])
    return facts, row, im


def boxes(place, row, shift):
    """The box at 100 percent and the cut's box, by the state's view and legal ground (`shift`: the px the field's
    middle lies under the window's, read once by eye on the still and written on the sheet)."""
    W, H, v, b, r = row['width'], row['height'], row['view'], row['bounds'], row['rider']
    k = W / v['w']
    px = lambda x: W / 2 + (x - v['x']) * k
    py = lambda y: H / 2 + (y - v['y']) * k + shift
    clamp = lambda x0, y0, w, h: (int(max(0, min(W - w, x0))), int(max(0, min(H - h, y0))), int(max(0, min(W - w, x0))) + w, int(max(0, min(H - h, y0))) + h)
    if place == 'side':
        line = px(b['x0']); mid = py(r['y'])
        w = min(W, SIDE['out'] + SIDE['in'])
        return clamp(line - SIDE['out'], mid - SIDE['h'] / 2, w, SIDE['h']), clamp(line - CUT['w'] * 0.7, mid - CUT['h'] / 2 - 60, CUT['w'], CUT['h'])
    line = py(b['y0']); mid = px(r['x'] if place == 'rail' else 0)
    w = min(W, BAND['w'])
    return clamp(mid - w / 2, line - BAND['over'], w, BAND['over'] + BAND['under']), clamp(mid - CUT['w'] / 2 + (90 if place == 'gate' else 0), line - CUT['h'] + 45, CUT['w'], CUT['h'])


def main():
    roots = {'t43': sys.argv[1], 'main': sys.argv[2]}
    shas = {'t43': sys.argv[3], 'main': sys.argv[4]}
    answer, fault = sys.argv[5], sys.argv[6]
    shift = json.loads(sys.argv[7]) if len(sys.argv) > 7 else {}
    numbers = {'made': 'python3 assets-src/walls-la1/proof17.py', 'trees': shas, 'pairs': {}}
    cells = []
    for place, folder, stem, title in PLACES:
        for win, wname in WINDOWS:
            pair = {t: load(roots[t], folder, stem, win) for t in roots}
            A, B = pair['t43'][2], pair['main'][2]
            d = p7.differ(A, B)
            assert d.any(), (place, win, 'the two stills are equal pixel for pixel')
            numbers['browser'], numbers['drawing'] = pair['t43'][0]['browser'], pair['t43'][0]['drawing']
            n = {'px_that_differ': int(d.sum()), 'of_px': int(d.size)}
            cut = {}
            for t in roots:
                row = pair[t][1]
                box, small = boxes(place, row, shift.get(f'{place}-{win}', shift.get(win, 0)))
                n[t] = {'made': pair[t][0]['made'], 'file': row['file'], 'sha256': row['sha256'], 'tick': row['tick'], 'end': row['end'], 'knight': row['rider'], 'view': row['view'], 'bounds': row['bounds'], 'enemies': row['enemies'], 'box': box, 'cut': small}
                cut[t] = (pair[t][2].crop(box), pair[t][2].crop(small).resize((CUT['w'] * ZOOM, CUT['h'] * ZOOM), Image.NEAREST), box, small, row)
            numbers['pairs'][f'{place}-{win}'] = n
            cells.append((title, wname, cut, n))
    same = all(v['t43']['tick'] == v['main']['tick'] and v['t43']['knight'] == v['main']['knight'] for v in numbers['pairs'].values())
    numbers['each_pair_one_tick_and_place'] = same
    legend = [
        ('THE QUESTION AND MY ANSWER', answer),
        ('WHAT IS SHOWN', f"THE GAME ITSELF, the interface on: the built site of each tree (npm run build), read through window.showcase alone (startRun, queueInputs, advance, gamePng), no dev page and no lever. LEFT: origin/trial/t43 {shas['t43']} "
         f"(the floors' rev 7f21b959 and its pack are in it; the scene's R116, the walls' feet, is not). RIGHT: main {shas['main']}. Seed 20261202, a new save's first ride, the script's own rider steering straight at a goal inside the wall, NO COMMITTED REPLAY. "
         + ("In each of the six pairs the two stills hold one tick and the knight at one place (STATED by each page's state)." if same else "The pairs do not all hold one tick and one place of the knight: only the wall, its foot and the ground under it are to be compared.")),
        ('WHAT IS A TAKE, WHAT IS BY SCRIPT', "NO NEW TAKE, no new picture. The walls and the rails are made by script (assets-src/walls-la1/make.py) from kept WORKING takes (generated, model gpt_image_2_6_sunburst; 6 made, 6 kept as working pictures, 0 approved; the tripwire of 12 takes is far off). "
         "The floor, the deck and the bodies are the game's own kept pictures. WHAT DIFFERS AT A WALL between the trees, by the revs: on main the wall is one picture with its cast shade and the small stones and weeds at its foot, drawn over the marks; "
         "on t43 the wall is cut at its face line into WALL and FOOT, the wall's painter lays nothing inside the legal ground, and nothing lists the foot yet. On t43 the upper gate's piers carry the mend of the seventeenth sheet and the Bridge's deck is laid from the quiet twins."),
        ('MEASURED AND STATED', "MEASURED by this script: each of the six pairs is not equal pixel for pixel (" + '; '.join(f"{k}: {v['px_that_differ']:,} of {v['of_px']:,} px differ" for k, v in numbers['pairs'].items()) + "). "
         "STATED from the page's state, not read from the picture: each still's tick and the knight's place, written over it; the boxes are placed by that state's view and legal ground."),
        ('THE MARGINS', f"each box is a crop of its still at 100 percent, not scaled (a wall along x: {BAND['w']} px wide where the window has them, {BAND['over']} px over the legal ground's line and {BAND['under']} under it; the side wall: {SIDE['out']} px outside the line and {SIDE['in']} inside); "
         f"beside or under it one cut of {CUT['w']}x{CUT['h']} px at {ZOOM}00 percent, nearest px. The columns and rows of each are written over it."),
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number)', fault),
    ]
    pad = 28
    colw = BAND['w']
    W = pad + 2 * colw + 24 + pad
    text_w = W - 2 * pad
    title = "Dusk Knight: land 1, EIGHTEENTH SHEET: THE WALLS WITHOUT THEIR FOOT, IN THE GAME ITSELF: trial/t43 (left) beside main (right), the wide window and the upright phone"
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved. No new take. Nothing built for this sheet: stills of two trees as they are."
    height = pad + p7.head_height(title, under, text_w) + p7.legend_height(legend, text_w) + 20
    for _, _, cut, _ in cells:
        b = cut['t43'][0]
        height += 40 + 24 + (max(b.height, CUT['h'] * ZOOM) if b.width + 16 + CUT['w'] * ZOOM <= colw else b.height + 24 + 8 + CUT['h'] * ZOOM) + 22
    height += 120 + 2 * pad
    sheet = Image.new('RGB', (W, height), PAPER)
    dr = ImageDraw.Draw(sheet)
    y = p7.head(dr, pad, pad, title, under, text_w)
    y = p7.lay_legend(dr, legend, pad, y, text_w) + 20
    for title_, wname, cut, n in cells:
        dr.text((pad, y), f"{title_}: {wname}", font=font(24, True), fill=INK); y += 40
        bottom = y
        for i, t in enumerate(('t43', 'main')):
            x = pad + i * (colw + 24)
            b, c, box, small, row = cut[t]
            dr.text((x, y), f"{'trial/t43' if t == 't43' else 'main'}: tick {row['tick']}, the knight at ({row['rider']['x']:.2f}, {row['rider']['y']:.2f}) L; at 100% columns {box[0]} to {box[2]}, rows {box[1]} to {box[3]}", font=font(16), fill=INK)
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
    made = p7.save(sheet, "Dusk Knight - Working - The walls without their foot in the game, t43 beside main - eighteenth sheet", numbers, 'eighteenth-sheet.json')
    print(json.dumps(made))


if __name__ == '__main__':
    main()
