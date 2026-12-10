"""The forty-sixth sheet AGAIN: A DANGER MARK'S PALE LINE AT THE MAP'S WALL, BEFORE AND AFTER THE CURE, as the game lays
it (the lead's order of Dec 6, 2026: "Sheet 46 again after T51 lands", "with game-still.mjs --mark, on the main that
holds the cure, at the data's start then, the before and after side by side with cells proved to differ").

  # BEFORE, on the tree that did not hold the cure (kept from that tree; no tree is made for it again):
  node tests/world/floors/dev/game-still.mjs --level LA1.3 --windows wide,phoneUpright,ipad,phoneSideways --in 0.8 --round 58,5.5 --patrol 8 --wait 25 --mark --name mark --out out/work/floors/mark-foot-now
  # AFTER, on the tree that holds the main with the cure, the same call:
  node tests/world/floors/dev/game-still.mjs ... --out out/work/floors/mark-foot-after
  git rev-parse HEAD > out/work/floors/mark-foot-after/TREE.txt
  python3 assets-src/walls-la1/proof46_again.py "<the main of BEFORE, full sha>" "<the main of AFTER, full sha>" "<a fresh eye would fault>" "<what is seen>"

The stills are the GAME'S with its interface on: the built site through window.showcase (gamePng), the page's own ride
of the real rules by inputs alone, no committed replay; the page lays nothing and switches nothing. The same call on
both trees. This script changes no pixel of a still but a panel's tripling (nearest pixel) and the JPEG's own loss.

IT PROVES BEFORE IT WRITES, per window shown, ON THE STILLS (PNG):
  - each still is the picture its FACTS name (sha256);
  - ONE MOMENT: the two rides stand at the same tick with the same view, the same place of the knight and the same
    legal ground (the two FACTS; what the rules held: STATED);
  - BEFORE and AFTER differ px for px, as the whole still and as each cell of the page;
  - THE WALL'S FOOT AS DRAWN: in the columns of BEFORE's line, the row at which the mark's wash begins (RUN px of it one
    after another, from the band's top), the row most columns agree on, in each still; held within NEAR_PX of the row
    the page's view gives the wall's line (asserted): the paint ends at the wall in both;
  - THE PALE LINE'S PX (the palette's `Bright interior motion`, #FF9EB5, within PALE of 255 a channel;
    kit/addenda/029-the-pale-line-of-a-danger-mark.md, rule 2) in the band of BAND_L over the wall's line: BEFORE more
    than none, their highest row and so how far the line ran up the wall's face, in px and in L; AFTER 0 (asserted);
  - THE LINE IS CUT, NOT GONE: under the wall's line, in the same columns, both stills hold pale px (asserted).
A window in which BEFORE holds no pale px over the wall is said so and not shown.
It writes proof/forty-sixth-sheet-again.json beside the page."""
import hashlib, json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import proof25 as p25  # noqa: E402
import proof35 as p35  # noqa: E402
import proof46 as p46  # noqa: E402

BEFORE = os.path.join(ROOT, 'out/work/floors/mark-foot-now')
AFTER = os.path.join(ROOT, 'out/work/floors/mark-foot-after')
WINDOWS = p46.WINDOWS
PALE_INK, PALE, BAND_L, RUN, WASH, NEAR_PX, ZOOM, TICK = p46.PALE_INK, p46.PALE, p46.BAND_L, p46.RUN, p46.WASH, p46.NEAR_PX, p46.ZOOM, p46.TICK
# The script's own, none a number of the game.
UNDER_L = 2.0                      # L under the wall's line in which the line that is left is counted
WHOLE = (430, 250, 170)            # px of the still: half the 100 percent cell's width, over the wall's row, under it
CLOSE = (143, 90, 40)              # the same of the cell that is tripled


def read(folder, s):
    raw = open(os.path.join(folder, s['file']), 'rb').read()
    assert hashlib.sha256(raw).hexdigest() == s['sha256'], ('not the picture its FACTS name', s['file'])
    img = Image.open(os.path.join(folder, s['file'])).convert('RGB')
    im = np.asarray(img).astype(int)
    assert im.shape[:2] == (s['height'], s['width'])
    ppl = s['width'] / s['view']['w']
    row = s['height'] / 2 + (s['bounds']['y0'] - s['view']['y']) * ppl
    pale = np.abs(im - np.array(PALE_INK)).max(axis=2) <= PALE
    wash = (im[:, :, 0] - im[:, :, 1] > WASH[0]) & (im[:, :, 0] - im[:, :, 2] > WASH[1]) & (im[:, :, 0] > WASH[2]) & ~pale
    return img, im, pale, wash, ppl, row


def begins(wash, top, row, ppl, c0, c1):
    """The row most of the columns agree the mark's wash begins at, read from the band's top."""
    firsts = []
    for c in range(c0, c1):
        run = 0
        for i, q in enumerate(wash[top:int(row + ppl), c]):
            run = run + 1 if q else 0
            if run == RUN: firsts.append(i - RUN + 1 + top); break
    assert firsts, 'the mark has no paint in the line\'s columns'
    rows, counts = np.unique(firsts, return_counts=True)
    return int(rows[np.argmax(counts)]), len(firsts)


def main():
    main_before, main_after, fault, seen = sys.argv[1:5]
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    tb, ta = (open(os.path.join(d, 'TREE.txt')).read().strip() for d in (BEFORE, AFTER))
    assert p25.git('merge-base', '--is-ancestor', main_before, tb).returncode == 0 and p25.git('merge-base', '--is-ancestor', main_after, ta).returncode == 0, 'a tree does not hold its main'
    assert p25.git('merge-base', '--is-ancestor', main_after, tb).returncode != 0, 'the tree of BEFORE holds the main of AFTER'
    fb, fa = (json.load(open(os.path.join(d, 'FACTS.json'))) for d in (BEFORE, AFTER))
    call = lambda f: f['made'].split(' --out ')[0]
    assert call(fb) == call(fa) and fb['seed'] == fa['seed'] and fb['row'] == fa['row'], 'the two calls are not one'
    start = p25.setting('field_zoom_start')
    numbers = {'made': 'python3 assets-src/walls-la1/proof46_again.py', 'tree': here, 'the_tree_of_before': tb, 'the_main_of_before': main_before, 'the_tree_of_after': ta, 'the_main_of_after': main_after,
               'the_datas_start_of_the_view_on_this_tree': start, 'the_stills_made_by': call(fa), 'seed': fa['seed'], 'level': fa['level'], 'windows': {}, 'pages': [], 'fault': fault, 'seen': seen}
    shown, cells = [], {}
    for w in WINDOWS:
        sb = next(s for s in fb['stills'] if s['window'] == w); sa = next(s for s in fa['stills'] if s['window'] == w)
        for k in ('tick', 'view', 'rider', 'bounds', 'hp'): assert sb[k] == sa[k], (w, 'the two rides are not at one moment', k)
        ib, mb, pb, wb, ppl, row = read(BEFORE, sb)
        ia, ma, pa, wa, _, _ = read(AFTER, sa)
        assert not np.array_equal(mb, ma), (w, 'the two stills are equal')
        top = int(row - BAND_L * ppl)
        ys, xs = np.nonzero(pb[top:int(row) - 1])
        r = {'tick': sb['tick'], 'clock_s': round(sb['clockS'], 2), 'the_knights_health': round(sb['hp'], 1), 'the_view_at_the_tick': sb['view'], 'px_to_one_L': round(ppl, 2), 'the_walls_line_by_the_pages_view_row': round(row, 2),
             'the_band_rows': [top, int(row) - 1], 'before_pale_px_over_the_walls_line': int(len(ys)), 'after_pale_px_over_the_walls_line': int(pa[top:int(row) - 1].sum()),
             'share_of_the_stills_px_that_differ': round(float((mb != ma).any(axis=2).mean()), 4)}
        numbers['windows'][w] = r
        assert r['after_pale_px_over_the_walls_line'] == 0, (w, 'AFTER holds the pale colour over the wall\'s line', r['after_pale_px_over_the_walls_line'])
        if not len(ys): continue
        c0, c1 = int(xs.min()), int(xs.max()) + 1
        high = int(ys.min()) + top
        bb, nb = begins(wb, top, row, ppl, c0, c1)
        ba, na = begins(wa, top, row, ppl, c0, c1)
        assert abs(bb - row) <= NEAR_PX and abs(ba - row) <= NEAR_PX, (w, 'the paint does not end at the wall', bb, ba, row)
        under = lambda p: int(p[int(row):int(row + UNDER_L * ppl), c0:c1].sum())
        assert under(pb) > 0 and under(pa) > 0, (w, 'no line is left under the wall')
        r.update({'the_lines_columns': [c0, c1 - 1], 'the_paint_begins_at_row_before': bb, 'the_paint_begins_at_row_after': ba, 'columns_with_paint_before_after': [nb, na], 'the_lines_highest_row_before': high,
                  'the_line_over_the_walls_face_before_px': bb - high, 'the_line_over_the_walls_face_before_L': round((bb - high) / ppl, 2), 'pale_px_under_the_walls_line_before': under(pb), 'pale_px_under_the_walls_line_after': under(pa)})
        mid = (c0 + c1) // 2
        both = []
        for half, up, down, zoom in (WHOLE + (1,), CLOSE + (ZOOM,)):
            x0 = max(0, min(ib.width - 2 * half, mid - half))
            box = (x0, bb - up, x0 + 2 * half, bb + down)
            cb, ca = ib.crop(box), ia.crop(box)
            assert not np.array_equal(np.asarray(cb), np.asarray(ca)), (w, 'two cells are equal', zoom)
            if zoom > 1: cb, ca = (c.resize((c.width * zoom, c.height * zoom), Image.NEAREST) for c in (cb, ca))
            cols = [c * zoom for c in (max(c0, x0) - x0, min(c1, x0 + 2 * half) - x0)]
            both.append((cb, ca, cols, zoom, box))
        cells[w] = both
        shown.append(w)
    assert shown, 'no window holds the line over the wall BEFORE'
    without = [w for w in WINDOWS if w not in shown]

    def said(w):
        r = numbers['windows'][w]
        if w not in shown: return (f"{WINDOWS[w]} (tick {r['tick']}): NOT SEEN BEFORE at this still's tick (0 px of the pale colour over the wall's line), and 0 px AFTER; the two stills differ in {r['share_of_the_stills_px_that_differ']:.0%} of their px (the tree of AFTER holds all of round T51 and the grass laid closer).")
        return (f"{WINDOWS[w]} (tick {r['tick']}, {r['clock_s']} s, {r['px_to_one_L']} px a L; the knight's health {r['the_knights_health']}, the run goes on): the wall's line by the page's view at row {r['the_walls_line_by_the_pages_view_row']}; the mark's paint begins as drawn at row {r['the_paint_begins_at_row_before']} BEFORE and {r['the_paint_begins_at_row_after']} AFTER. "
                f"THE PALE LINE OVER THE WALL'S LINE: BEFORE {r['before_pale_px_over_the_walls_line']:,} px, the highest at row {r['the_lines_highest_row_before']}: {r['the_line_over_the_walls_face_before_px']} px, {r['the_line_over_the_walls_face_before_L']} L up the wall's face; AFTER 0 px. "
                f"Under the wall's line, in the same columns, the line that is left: {r['pale_px_under_the_walls_line_before']} px BEFORE, {r['pale_px_under_the_walls_line_after']} px AFTER. The two stills differ in {r['share_of_the_stills_px_that_differ']:.0%} of their px (the tree of AFTER holds all of round T51 and the grass laid closer: not the line alone).")

    legend = [
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
        ('WHAT THIS IS', "THE FORTY-SIXTH SHEET AGAIN, WITH THE CURE: a danger mark of an enemy at the foot of the map's upper wall in the Walled Courtyard (LA1.3), about 70 seconds into a run. The forty-sixth sheet showed the mark's pale line, which is drawn once more above the bodies "
         "(kit/addenda/029-the-pale-line-of-a-danger-mark.md, rule 2), running on over the wall's face. RULED by the lead on Dec 6, 2026, 12:02 AM MT: the pale line is cut at a map's wall as the paint is; a row of T51 of the scene builder and the marks painter, landed with round T51. "
         "The cure is theirs; this sheet shows it in the game. No take was made and no picture of the wall is changed."),
        ('WHICH WINDOWS', f"The same call rode all four windows on both trees. SHOWN, the windows in which BEFORE holds the line over the wall: {', '.join(WINDOWS[w] for w in shown)}. NOT SHOWN, measured below: {', '.join(WINDOWS[w] for w in without) or 'none'}."),
        ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"THE WALL'S AND THE GATE'S PICTURES ARE CUT BY SCRIPT (assets-src/walls-la1/make.py) FROM TAKES, generated, model {p46.MODEL}; the takes' bytes are untouched; of the walls' takes 12 made, 12 kept as working pictures, 0 approved. "
         "BY CODE: the mark and its pale line (the marks' painter's, src/world/marks/), their listing (the scene's). The floor, the bodies, the knight, the effects and the interface are the game's, of other parts."),
        ('THE TREES AND THE RIDE', f"BEFORE: THE STILLS WERE MADE ON THE TREE {tb} (agent/world-floors; it holds main {main_before} and not the main of AFTER). AFTER: ON THE TREE {ta} (agent/world-floors; it holds main {main_after}, the landing of round T51, and the floors' own later work: the grass laid closer, as the ground in the cells shows). Both mains are later than the 9:28 PM main of Dec 4. "
         f"The data's start of the view is {start} on this tree; the view at each still's tick is the rules' own ({', '.join(str(round(numbers['windows'][w]['the_view_at_the_tick']['zoom'], 2)) for w in shown)} in the windows shown, the same BEFORE and AFTER). This script ran on the tree {here}. "
         f"THE STILLS RIDE NO COMMITTED REPLAY: the page's own ride of the real rules by inputs alone, seed {fa['seed']}, the cap row `{fa['row']}`, a ring ridden beside the wall and then along it; the knight is not kept alive by any switch. ONE CALL on both trees: {call(fa)}. "
         f"Each still is the built game's own picture with its interface (window.showcase.gamePng), not window.game.draw(). Chrome {fb['browser']} BEFORE and {fa['browser']} AFTER, drawing {fa['drawing']}."),
        ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG)', "Each still is the picture its FACTS name; the two rides stand at one tick with one view, one place of the knight and one legal ground (the two FACTS: STATED); BEFORE and AFTER are not equal px for px, as the whole still and as each cell below (asserted); "
         f"the mark's paint begins as drawn within {NEAR_PX} px of the wall's line in both (asserted); the pale line's px (#FF9EB5 within {PALE} of 255 a channel) in the band of {BAND_L} L over the wall's line are more than none BEFORE and 0 AFTER (asserted); under the wall's line both hold the line (asserted). "
         + ' '.join(said(w) for w in WINDOWS)),
        ('THE MARGINS', "The two ticks over and under each cell: the first and the last column in which BEFORE's pale line lies over the wall's face (where a cell is narrower than the line, the cell's own edge). The upper pair of a window is the still at 100 percent, not scaled, cut about the line's middle column at the wall's foot; the lower pair is tripled, nearest px."),
        ('WHAT IS SEEN', seen),
    ]
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved."
    blocks = []
    for w in shown:
        r = numbers['windows'][w]
        (wb_, wa_, wc, _, _), (cb_, ca_, cc, _, _) = cells[w]
        blocks.append((f"{WINDOWS[w]}, LA1.3, tick {r['tick']}: the wall's foot at 100 percent, {r['px_to_one_L']} px a L",
                       [[(f"BEFORE (main {main_before[:8]}): the pale line runs {r['the_line_over_the_walls_face_before_px']} px, {r['the_line_over_the_walls_face_before_L']} L up the wall's face; {r['px_to_one_L']} px a L", wb_, [(wc, TICK, False), (wc, TICK, True)]),
                         (f"AFTER (main {main_after[:8]}): 0 px of the pale line over the wall's line; {r['px_to_one_L']} px a L", wa_, [(wc, TICK, False), (wc, TICK, True)])]]))
        blocks.append((f"{WINDOWS[w]}: the same at 300 percent",
                       [[(f"BEFORE at 300 percent, {round(r['px_to_one_L'] * ZOOM, 1)} px a L: the paint ends at the wall's foot (row {r['the_paint_begins_at_row_before']}), the line goes on to row {r['the_lines_highest_row_before']}", cb_, [(cc, TICK, False), (cc, TICK, True)]),
                         (f"AFTER at 300 percent, {round(r['px_to_one_L'] * ZOOM, 1)} px a L: the paint and the line both end at the wall's foot (row {r['the_paint_begins_at_row_after']})", ca_, [(cc, TICK, False), (cc, TICK, True)])]]))
    for old in os.listdir(p35.OUT):
        if 'forty-sixth sheet again' in old: os.remove(os.path.join(p35.OUT, old))
    title = f"Dusk Knight - Working - A danger mark's pale line at the map's wall, before and after the cure, the game's own stills, main {main_before[:8]} and main {main_after[:8]} - forty-sixth sheet again"
    p35.page(title, under, legend, blocks, title, numbers)
    json.dump(numbers, open(os.path.join(p35.OUT, 'forty-sixth-sheet-again.json'), 'w'), indent=1)
    for w in WINDOWS: print(said(w))


if __name__ == '__main__':
    main()
