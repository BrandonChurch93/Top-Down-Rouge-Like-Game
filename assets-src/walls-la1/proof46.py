"""The forty-sixth sheet: A DANGER MARK AT THE FOOT OF THE MAP'S WALL, AS THE GAME LAYS IT (work/OWED.md, O1348: "A still
when a danger mark falls on a wall's foot: one row by the lead's order"; the lead's mail of Dec 6, 2026, 12:02 AM MT:
"make the sheet small enough to send (one still at 100 percent with a 300 percent panel, under 3 megabytes), and say on
it which windows you saw it in").

  node tests/world/floors/dev/game-still.mjs --level LA1.3 --windows wide,phoneUpright,ipad,phoneSideways --in 0.8 --round 58,5.5 --patrol 8 --wait 25 --mark --name mark --out out/work/floors/mark-foot
  git rev-parse HEAD > out/work/floors/mark-foot/TREE.txt
  python3 assets-src/walls-la1/proof46.py "<a fresh eye would fault>" "<what is seen>"

The stills are the GAME'S with its interface on: the built site through window.showcase (gamePng), the page's own ride
of the real rules by inputs alone, no committed replay; the page lays nothing and switches nothing. This script changes
no pixel of a still but the 300 percent panel's tripling (nearest pixel) and the JPEG's own loss.

ONE STATE, no two side by side. EVERYTHING THE SHEET SAYS OF A PLACE IS READ ON THE DRAWN STILL, per window:
  - THE PALE LINE'S PX: the px no farther than PALE of 255 a channel from the palette's `Bright interior motion` on
    `default` (#FF9EB5; kit/addenda/029-the-pale-line-of-a-danger-mark.md, rule 2), in the band BAND_L over the row
    the page's view gives the wall's line and down to it.
  - THE WALL HOLDS NO SUCH PX OF ITSELF: in that band, outside the columns of the line, 0 px (asserted).
  - WHERE THE MARK'S PAINT BEGINS, AS DRAWN: in each column of the line, the first row from the band's top at which
    RUN px of the mark's wash follow one another (red over green and over blue); the median of the columns. It is held
    against the row the page's view gives the wall's line (within NEAR_PX, asserted): the paint ends at the wall.
  - THE LINE OVER THE WALL'S FACE: the pale px above that row: their count, their highest row, and so how far over
    the wall's face the line runs, in px and in L (the still's px to one L: its width by the view's width).
A window in which no pale px lies in the band is said so and is not shown.
It writes proof/forty-sixth-sheet.json beside the page."""
import json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import proof25 as p25  # noqa: E402
import proof35 as p35  # noqa: E402

STILLS = os.path.join(ROOT, 'out/work/floors/mark-foot')
WINDOWS = {'wide': 'THE WIDE WINDOW 1920x1080', 'ipad': 'THE IPAD 2048x1536', 'phoneUpright': 'THE UPRIGHT PHONE 1179x2556', 'phoneSideways': 'THE SIDEWAYS PHONE 2556x1179'}
SHOWN = 'wide'
MODEL = p25.MODEL
MAIN = '054cb0eab64119687111e5304adfd9751b198574'
PALE_INK = (0xFF, 0x9E, 0xB5)      # the palette's colour, addendum 029 rule 2: the plan's, not a number of the game typed anew
# The script's own, none a number of the game.
PALE = 12                          # of 255 a channel
BAND_L = 1.2                       # L over the wall's line: the wall's face
RUN = 8                            # px of the wash one after another in a column
WASH = (45, 25, 110)               # red over green, red over blue, red at least
NEAR_PX = 3
PANEL = (300, 110, 70)             # px of the still: half the 300 percent panel's width, over the wall's row, under it
ZOOM = 3
TICK = (190, 30, 60)


def read(s):
    """What the still itself holds of the line and of the paint at the wall's foot."""
    img = Image.open(os.path.join(STILLS, s['file'])).convert('RGB')
    im = np.asarray(img).astype(int)
    H, W = im.shape[:2]
    assert (W, H) == (s['width'], s['height'])
    v = s['view']
    ppl = W / v['w']
    row = H / 2 + (s['bounds']['y0'] - v['y']) * ppl
    top = int(row - BAND_L * ppl)
    pale = np.abs(im - np.array(PALE_INK)).max(axis=2) <= PALE
    ys, xs = np.nonzero(pale[top:int(row) - 1])
    out = {'file': s['file'], 'sha256': s['sha256'], 'tick': s['tick'], 'clock_s': round(s['clockS'], 2), 'the_knights_health': round(s['hp'], 1), 'the_run_goes_on': s['runEnd'] is None,
           'the_view': v, 'px_to_one_L': round(ppl, 2), 'the_walls_line_by_the_pages_view_row': round(row, 2), 'the_band_rows': [top, int(row) - 1]}
    if not len(ys):
        out['pale_px_in_the_band'] = 0
        return out, img, None
    c0, c1 = int(xs.min()), int(xs.max()) + 1
    band = pale[top:int(row) - 1]
    outside = int(band.sum() - band[:, c0:c1].sum())
    assert outside == 0, (s['window'], 'the wall holds the pale colour of itself', outside)
    wash = (im[:, :, 0] - im[:, :, 1] > WASH[0]) & (im[:, :, 0] - im[:, :, 2] > WASH[1]) & (im[:, :, 0] > WASH[2]) & ~pale
    firsts = []
    for c in range(c0, c1):
        run = 0
        for i, q in enumerate(wash[top:int(row + ppl), c]):
            run = run + 1 if q else 0
            if run == RUN: firsts.append(i - RUN + 1 + top); break
    assert len(firsts) * 2 > c1 - c0, (s['window'], 'the mark has no paint under the line', len(firsts), c1 - c0)
    begins = int(np.median(firsts))
    assert abs(begins - row) <= NEAR_PX, (s['window'], 'the paint does not end at the wall', begins, row)
    over = pale[top:begins, c0:c1]
    oy, ox = np.nonzero(over)
    assert len(oy) > 0
    high = int(oy.min()) + top
    out.update({'pale_px_in_the_band': int(band.sum()), 'pale_px_in_the_band_outside_the_lines_columns': outside, 'the_lines_columns': [c0, c1 - 1], 'columns_with_paint': len(firsts),
                'the_paint_begins_at_row': begins, 'pale_px_over_the_walls_face': int(len(oy)), 'the_lines_highest_row': high, 'the_line_over_the_walls_face_px': begins - high,
                'the_line_over_the_walls_face_L': round((begins - high) / ppl, 2), 'the_line_over_the_wall_from_col_to_col': [int(ox.min()) + c0, int(ox.max()) + c0]})
    return out, img, (c0, c1, begins, high)


def main():
    fault, seen = sys.argv[1], sys.argv[2]
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    tree = open(os.path.join(STILLS, 'TREE.txt')).read().strip()
    assert p25.git('merge-base', '--is-ancestor', MAIN, tree).returncode == 0, 'the stills\' tree does not hold the main'
    facts = json.load(open(os.path.join(STILLS, 'FACTS.json')))
    start = p25.setting('field_zoom_start')
    numbers = {'made': 'python3 assets-src/walls-la1/proof46.py', 'tree': here, 'the_stills_tree': tree, 'main': MAIN, 'the_datas_start_of_the_view': start, 'the_stills_made_by': facts['made'], 'seed': facts['seed'],
               'level': facts['level'], 'windows': {}, 'pages': [], 'fault': fault, 'seen': seen}
    got = {}
    for s in facts['stills']:
        assert s['view']['zoom'] == start, (s['window'], 'the still is not at the data\'s start')
        numbers['windows'][s['window']], img, at = got[s['window']] = read(s)
    json.dump(numbers, open('/tmp/g/p46-numbers.json', 'w'), indent=1)
    with_it = [w for w in WINDOWS if got[w][2] is not None]
    without = [w for w in WINDOWS if got[w][2] is None]
    assert SHOWN in with_it

    def said(w):
        r = numbers['windows'][w]
        if r['pale_px_in_the_band'] == 0: return f"{WINDOWS[w]} (tick {r['tick']}, {r['clock_s']} s): NOT SEEN at this still's tick: 0 px of the pale colour lie over the wall's line (no mark with a line reaches the wall there)."
        return (f"{WINDOWS[w]} (tick {r['tick']}, {r['clock_s']} s; the knight's health {r['the_knights_health']}, the run goes on): SEEN. The mark's paint begins at row {r['the_paint_begins_at_row']} as drawn (the wall's line by the page's view: row {r['the_walls_line_by_the_pages_view_row']}): "
                f"THE PAINT ENDS AT THE WALL. THE PALE LINE RUNS ON OVER THE WALL'S FACE: {r['pale_px_over_the_walls_face']:,} px of it above that row, the highest at row {r['the_lines_highest_row']}: {r['the_line_over_the_walls_face_px']} px, "
                f"{r['the_line_over_the_walls_face_L']} L up the wall; outside the line's columns the wall's band holds 0 px of that colour.")

    f = numbers['windows'][SHOWN]
    legend = [
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
        ('WHAT THIS IS', "A FAULT ON MAIN, FOUND ON THIS STILL: a danger mark of an enemy at the foot of the map's upper wall in the Walled Courtyard (LA1.3), about 70 seconds into a run, the knight riding along the wall. The mark's paint ends at the wall, "
         "which lies over every mark (kit/REQUESTS.md R99); the mark's pale line, which is drawn once more above the bodies (kit/addenda/029-the-pale-line-of-a-danger-mark.md, rule 2), runs on over the wall's face. "
         "The lead's ruling of Dec 4, 2026, 8:53 AM MT, as src/world/marks/wall-cut.ts l.1-3 words it: \"no edge line where the paint ends at a wall\". RULED by the lead on Dec 6, 2026, 12:02 AM MT: the pale line is cut at a map's wall as the paint is; "
         "a row of T51 of the scene builder and the marks painter. Nothing of it is cured on this sheet. No take was made."),
        ('WHICH WINDOWS I SAW IT IN', f"SEEN in {len(with_it)} of the four windows, each by a ride of its own: {', '.join(WINDOWS[w] for w in with_it)}. NOT SEEN at its still's tick in: {', '.join(WINDOWS[w] for w in without) or 'none'}. Shown here: {WINDOWS[SHOWN]}; the others are measured below and not shown."),
        ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"THE WALL'S AND THE GATE'S PICTURES ARE CUT BY SCRIPT (assets-src/walls-la1/make.py) FROM TAKES, generated, model {MODEL}; the takes' bytes are untouched; of the walls' takes 12 made, 12 kept as working pictures, 0 approved. "
         "BY CODE: the mark and its pale line (the marks' painter's, src/world/marks/), their listing (the scene's). The floor, the bodies, the knight, the effects and the interface are the game's, of other parts."),
        ('THE TREE AND THE RIDE', f"THE STILLS WERE MADE ON THE TREE {tree} (agent/world-floors; it holds main {MAIN}, which is later than the 9:28 PM main of Dec 4); the data's start of the view is {start}: THE VIEW OF THIS STILL IS NOT THE CLOSER VIEW of three quarters that T50 lays into the data. "
         f"This script ran on the tree {here}. THE STILL RIDES NO COMMITTED REPLAY: the page's own ride of the real rules by inputs alone, seed {facts['seed']}, the cap row `{facts['row']}`, a ring ridden beside the wall and then along it; the knight is not kept alive by any switch. "
         f"The still is the built game's own picture with its interface (window.showcase.gamePng), not window.game.draw(). Chrome {facts['browser']}, drawing {facts['drawing']}."),
        ('MEASURED BY THIS SCRIPT ON THE STILLS (PNG); ONE STATE, NO TWO SIDE BY SIDE', "The pale line's px are the px of the palette's `Bright interior motion` (#FF9EB5, within " + str(PALE) + " of 255 a channel) in the band of " + str(BAND_L) + " L over the wall's line; "
         "where the mark's paint begins is read in the line's columns on the still and held against the page's view (within " + str(NEAR_PX) + " px, asserted). " + ' '.join(said(w) for w in WINDOWS)
         + " STATED, not measured: that the line over the wall is the second listing of addendum 029 (read in src/scenes/level/model.ts l.2083 and l.2111-2122: the line is listed over the bodies, the map's walls under them); no still with the line's switch off was made."),
        ('THE MARGINS', "THE 300 PERCENT PANEL: the two ticks over it stand at the first and the last column in which the pale line lies over the wall's face; the two ticks under it at the same columns. The upper panel is the whole still at 100 percent, not scaled; the lower is cut about the line's middle column at the wall's foot and tripled, nearest px."),
        ('WHAT IS SEEN', seen),
    ]
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved. A FAULT ON MAIN is shown, not a cure."
    r, img, (c0, c1, begins, high) = got[SHOWN]
    a, b = r['the_line_over_the_wall_from_col_to_col']
    mid = (a + b) // 2
    half, up, down = PANEL
    x0 = max(0, min(img.width - 2 * half, mid - half))
    cut = img.crop((x0, begins - up, x0 + 2 * half, begins + down))
    close = cut.resize((cut.width * ZOOM, cut.height * ZOOM), Image.NEAREST)
    cols = [(a - x0) * ZOOM, (b - x0 + 1) * ZOOM]
    blocks = [(f"{WINDOWS[SHOWN]}, LA1.3, tick {r['tick']}: THE WHOLE STILL, 100 percent", [[(f"The game with its interface; the mark at the upper wall's foot, right of the knight. The pale line over the wall's face: {r['the_line_over_the_walls_face_px']} px, {r['the_line_over_the_walls_face_L']} L up the wall.", img, [])]]),
              (f"THE SAME STILL AT THE WALL'S FOOT, 300 percent", [[(f"The mark's paint and its dark edge end at the wall's foot (row {begins}); the pale line runs on over the stone to row {high}. Between the ticks: the columns {a} to {b} of the still.", close, [(cols, TICK, False), (cols, TICK, True)])]])]
    for old in os.listdir(p35.OUT):
        if 'forty-sixth sheet' in old: os.remove(os.path.join(p35.OUT, old))
    title = "Dusk Knight - Working - A fault on main - A danger mark's pale line runs over the map's wall, the game's own still, main 054cb0ea - forty-sixth sheet"
    p35.page(title, under, legend, blocks, title, numbers)
    json.dump(numbers, open(os.path.join(p35.OUT, 'forty-sixth-sheet.json'), 'w'), indent=1)
    for w in WINDOWS: print(said(w))


if __name__ == '__main__':
    main()
