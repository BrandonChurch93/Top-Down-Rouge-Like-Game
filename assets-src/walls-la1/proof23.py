"""The twenty-fourth sheet: THE BRIDGE'S DECK PAVED FOUR WAYS (the lead's order of Dec 5, 2026, 12:16 AM MT: "ONE SHEET,
by script from the same six pieces and the same twelve frames, none added, land 1's room unmoved, nothing landed until
I pick: (a) as ruled (each px half the way to its piece's middle colour), (b) a lesser share (a quarter of the way),
(c) your own offer: the stone toned in the large toward the ground and its fine step kept whole (pale tops and dark
joints stay), (d) the loud paving of d45fe8dc as the measure. On each: the deck of LA1.5 in the wide window and the
upright phone at 100 percent with one cut at 300, AND a Gargoyle Hound and a Boar Raider standing on the paving (the
fault the first ruling cured was a body lost on loud stone: show whether it comes back). Give for each the step, the
spread and the body's contrast against the stone under it if your script reads it. Your pick named").
  python3 assets-src/walls-la1/proof23.py <folder> "<my pick>" "<a fresh eye would fault>"
<folder> holds, for each way of WAYS, the six files of assets-src/floor-la1/offer_paving.py (<folder>/<way>) and the
stills of tests/world/floors/dev/walls-still.mjs --bridge --deck --packed --offer <folder>/<way> --bodies ...
(<folder>/still-<way>: `in the game`, and `with bodies`: the same picture with two stand-in bodies laid on).
NO TAKE, NOTHING OF THE GAME CUT. This script changes no pixel of a still but the 300 percent panels' tripling
(nearest pixel) and the JPEG's own loss of the sheet (quality 92). It PROVES before it writes:
  - the six files of `ruled` are the tree's kept quiet twins px for px and the six of `loud` the tree's loud pieces
    px for px (so (a) is the deck as the game lays it today and (d) the paving of d45fe8dc);
  - in each window the four ways' stills hold one tick, one view, one place of the knight and the same stand-in
    bodies at the same places, and no two ways' stills are equal pixel for pixel, in the still and in the box;
  - each stand-in body is read back from the DRAWN picture (the px of `with bodies` that differ from `in the game`
    about the place it was laid at: the largest patch), never from the state it was laid into; and no body of the
    rules stands in or beside the box the paving is measured in.
It MEASURES, on the PNG stills: in one box of the deck THE STEP (the mean distance of the luminance between a px and
its right and its lower neighbour), THE SPREAD (the luminance's 5th to its 95th of a hundred) and the step for each
unit of spread; and for each stand-in body, in its own box: APART (the mean distance in CIELAB between a px of the
body and the px of the deck it covers: the body's contrast against the stone under it), THE GROUND'S OWN SPREAD (the
mean distance in CIELAB of the box's bare px from their own mean: the noise the body stands in), OUT (the share of
the body's px that lie farther from the ground's mean colour than 95 of a hundred of the ground's own px), and the
share of the box's px that are paving (the px that differ between `ruled` and `loud`).
It writes proof/twenty-fourth-sheet.json beside the sheet."""
import json, os, subprocess, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import proof7 as p7  # noqa: E402
import proof12 as p12  # noqa: E402
import proof22 as p22  # noqa: E402
from proof import font, wrap  # noqa: E402

PAPER, INK, DIM, RED = p7.PAPER, p7.INK, p7.DIM, p7.RED
WINDOWS = (('wide', 'THE WIDE WINDOW 1920x1080'), ('phoneUpright', 'THE UPRIGHT PHONE 1179x2556'))
WAYS = (('ruled', '(a) AS RULED: each px half the way to its piece\'s middle colour (the deck as the game lays it today)'),
        ('quarter', '(b) A QUARTER of the way'),
        ('fine', '(c) MY OFFER: the large toned half the way, the fine step laid back whole'),
        ('loud', '(d) THE LOUD PAVING of d45fe8dc, the measure'))
LETTER = {'ruled': '(a)', 'quarter': '(b)', 'fine': '(c)', 'loud': '(d)'}
FLOOR = os.path.join(HERE, '..', 'floor-la1')
PIECES = p22.PIECES
# THE PICKS of this sheet (none is a number of the game). The box the paving is measured in, for each window, in L
# from the knight (left of him, under him) and its size in L: clear of the knight, of every prop (read by eye on the
# stills at their full size: the wide box lies right of the yellow flowers and over the small stones; the phone's
# under the yellow flowers and right of the purple ones) and of every body of the rules (proved below). The cut
# that is tripled: its size (its place is the box's place that holds the most paving). The panel at 100 percent: its width in px and how far it reaches over
# and under the stand-ins' feet, in L (the knight stands whole in it). A body's box about the place it was laid
# at: half its width, over it and under it, in L. The rest is proof12.py's (DIFFER, MIN_PX, GROUND_PCT).
BOX = {'wide': {'left_L': 4.7, 'down_L': 0.8}, 'phoneUpright': {'left_L': -2.39, 'down_L': 1.4}, 'w_L': 3.5, 'h_L': 3.0, 'body_L': 0.9}
CUT = {'w': 135, 'h': 80}
ZOOM = 3
PANEL = {'w_px': 520, 'over_L': 2.9, 'under_L': 0.9}
BODY_BOX_L = (0.5, 0.85, 0.35)
LEGEND_PT = 19
PROBE = ImageDraw.Draw(Image.new('RGB', (8, 8)))
NAMES = {'enemy_la1_gargoyle_hound': 'Gargoyle Hound', 'enemy_la1_boar_raider': 'Boar Raider'}


def lay_legend(d, legend, pad, y, text_w):
    """proof7.py's legend, a size smaller (LEGEND_PT): the sheet stays under the limit of bytes."""
    f, fb = font(LEGEND_PT), font(LEGEND_PT, True)
    for head, body in legend:
        if d is not None: d.text((pad, y), head, font=fb, fill=INK)
        y += LEGEND_PT + 7
        for ln in wrap(d or PROBE, body, f, text_w):
            if d is not None: d.text((pad, y), ln, font=f, fill=DIM)
            y += LEGEND_PT + 6
        y += 8
    return y


def load(folder, way, win, kind):
    facts = json.load(open(os.path.join(folder, f'still-{way}', 'FACTS.json')))
    row = next(s for s in facts['stills'] if s['window'] == win and s['kind'] == kind)
    im = Image.open(os.path.join(folder, f'still-{way}', os.path.basename(row['file']))).convert('RGB')
    assert im.size == (row['width'], row['height']), (im.size, row['file'])
    return facts, row, im


def place(row, x, y):
    k = row['width'] / row['view']['w']
    return row['width'] / 2 + (x - row['view']['x']) * k, row['height'] / 2 + (y - row['view']['y']) * k, k


def deck_box(win, row):
    b = BOX[win]
    kx, ky, k = place(row, row['rider']['x'] - b['left_L'], row['rider']['y'] + b['down_L'])
    x0, y0 = int(round(kx)), int(round(ky))
    x1, y1 = x0 + int(round(BOX['w_L'] * k)), y0 + int(round(BOX['h_L'] * k))
    assert 0 <= x0 and x1 <= row['width'] and 0 <= y0 and y1 <= row['height'], (win, x0, y0, x1, y1)
    far = BOX['body_L'] * k
    for body in row['standInBodies']['rules']:
        bx, by, _ = place(row, body['x'], body['y'])
        assert not (x0 - far < bx < x1 + far and y0 - far < by < y1 + 2 * far), ('a body of the rules stands in or beside the box', win, body)
    return (x0, y0, x1, y1)


def files(folder):
    """The six files of each way against the tree's own: px that differ from the kept twin and from the loud piece."""
    out = {}
    for way, _ in WAYS:
        offer = json.load(open(os.path.join(folder, way, 'offer.json')))
        assert offer['offer'] == way, (way, offer['offer'])
        twin = loud = 0
        ratio = {'step': [], 'spread': []}
        for p in PIECES:
            mine = np.asarray(Image.open(os.path.join(folder, way, p + '_quiet.png')).convert('RGBA'))
            kept = np.asarray(Image.open(os.path.join(FLOOR, p + '_quiet.png')).convert('RGBA'))
            raw = np.asarray(Image.open(os.path.join(FLOOR, p + '.png')).convert('RGBA'))
            assert mine.shape == kept.shape == raw.shape, (way, p)
            assert (mine[..., 3] == kept[..., 3]).all(), (way, p, 'alpha moved')
            twin += int((mine != kept).any(axis=2).sum()); loud += int((mine != raw).any(axis=2).sum())
            row = offer['pieces'][p]
            for k in ratio: ratio[k].append(row['twin'][k] / row['loud'][k])
        out[way] = {'px_that_differ_from_the_kept_twins': twin, 'px_that_differ_from_the_loud_pieces': loud, 'pick': offer['pick'],
                    'at_the_source_of_the_loud_pieces_mean_of_six': {k: round(sum(v) / len(v), 3) for k, v in ratio.items()}}
    assert out['ruled']['px_that_differ_from_the_kept_twins'] == 0, 'the ruled offer is not the kept twins'
    assert out['loud']['px_that_differ_from_the_loud_pieces'] == 0, 'the loud offer is not the loud pieces'
    assert out['quarter']['px_that_differ_from_the_kept_twins'] and out['fine']['px_that_differ_from_the_kept_twins']
    return out


def body_read(win, row, laid, with_im, base_im, paving):
    """A stand-in body read back from the drawn picture."""
    w, h = with_im.size
    bx, by, k = place(row, laid['x'], laid['y'])
    cx, cy = int(round(bx)), int(round(by))
    hw, over, under = (int(round(v * k)) for v in BODY_BOX_L)
    x0, y0, x1, y1 = cx - hw, cy - over, cx + hw, cy + under
    assert 0 <= x0 and x1 <= w and 0 <= y0 and y1 <= h, (win, laid)
    aw, ab = np.asarray(with_im.crop((x0, y0, x1, y1))).astype(np.int32), np.asarray(base_im.crop((x0, y0, x1, y1))).astype(np.int32)
    m = np.abs(aw - ab).max(axis=2) > p12.DIFFER
    lab_, n = ndimage.label(m)
    assert n, (win, laid, 'no px of the drawn picture differs where the body was laid')
    m = lab_ == (int(np.argmax(ndimage.sum(m, lab_, range(1, n + 1)))) + 1)
    assert m.sum() >= p12.MIN_PX, (win, laid, int(m.sum()))
    ys, xs = np.nonzero(m)
    assert xs.min() > 0 and ys.min() > 0 and xs.max() < m.shape[1] - 1, (win, laid, 'the body is not whole in its box')
    lw, lb = p12.lab(aw), p12.lab(ab)
    share, spread, away = p12.out_of(lw[m], lb[~m])
    apart = float(np.linalg.norm(lw[m] - lb[m], axis=1).mean())
    pv = paving[y0:y1, x0:x1]
    return {'body': laid['body'], 'laid_at_L': [round(laid['x'], 3), round(laid['y'], 3)], 'laid_at_px': [cx, cy], 'box': [x0, y0, x1, y1], 'px': int(m.sum()),
            'drawn_box': [int(xs.min()) + x0, int(ys.min()) + y0, int(xs.max()) + x0 + 1, int(ys.max()) + y0 + 1],
            'apart': round(apart, 2), 'ground_spread': round(spread, 2), 'apart_a_ground_spread': round(apart / spread, 3), 'out': round(share, 3),
            'paving_of_the_box': round(float(pv.mean()), 3), 'paving_under_the_body': round(float(pv[m].mean()), 3)}


def main():
    folder, pick, fault = sys.argv[1], sys.argv[2], sys.argv[3]
    here = subprocess.run(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', 'rev-parse', 'HEAD'], cwd=HERE, capture_output=True, text=True, check=True).stdout.strip()
    fl = files(folder)
    numbers = {'made': 'python3 assets-src/walls-la1/proof23.py', 'pick': {'box': BOX, 'cut': CUT, 'zoom': ZOOM, 'panel': PANEL, 'body_box_L': BODY_BOX_L, 'differ': p12.DIFFER, 'min_px': p12.MIN_PX, 'ground_pct': p12.GROUND_PCT},
               'files': fl, 'windows': {}}
    cells = []
    for win, wname in WINDOWS:
        got = {way: {kind: load(folder, way, win, kind) for kind in ('in the game', 'with bodies')} for way, _ in WAYS}
        first = got['ruled']['in the game'][1]
        for way, _ in WAYS:
            for kind in got[way]:
                facts, row, _ = got[way][kind]
                for k in ('tick', 'rider', 'view', 'level', 'seed'): assert row[k] == first[k], (win, way, kind, k)
                assert row['standInBodies'] == first['standInBodies'], (win, way, kind)
                assert facts['tree'] == got['ruled']['in the game'][0]['tree'], (win, way)
            assert got[way]['in the game'][1]['kind'] == 'in the game' and got[way]['in the game'][1]['pictures'] > 0
        assert first['level'] == 'LA1.5'
        box = deck_box(win, first)
        n = {'tick': first['tick'], 'knight': first['rider'], 'view': first['view'], 'bodies_of_the_rules': first['bodies'], 'box': list(box), 'pairs': {}, 'ways': {}}
        ways = [w for w, _ in WAYS]
        for i, a in enumerate(ways):
            for b in ways[i + 1:]:
                d = p7.differ(got[a]['in the game'][2], got[b]['in the game'][2])
                inbox = int(d[box[1]:box[3], box[0]:box[2]].sum())
                assert d.any() and inbox, (win, a, b, 'the two stills are equal pixel for pixel')
                n['pairs'][f'{a} from {b}'] = {'px_that_differ_in_the_still': int(d.sum()), 'px_that_differ_in_the_box': inbox}
        paving = p7.differ(got['ruled']['in the game'][2], got['loud']['in the game'][2])
        n['paving_of_the_box'] = round(float(paving[box[1]:box[3], box[0]:box[2]].mean()), 3)
        # the cut: the place in the box that holds the most paving (the first such, by rows then columns)
        inside = ndimage.uniform_filter(paving[box[1]:box[3], box[0]:box[2]].astype(np.float64), size=(CUT['h'], CUT['w']), mode='constant')
        inside = inside[CUT['h'] // 2: inside.shape[0] - (CUT['h'] - CUT['h'] // 2) + 1, CUT['w'] // 2: inside.shape[1] - (CUT['w'] - CUT['w'] // 2) + 1]
        iy, ix = np.unravel_index(int(np.argmax(inside)), inside.shape)
        cut = (box[0] + int(ix), box[1] + int(iy), box[0] + int(ix) + CUT['w'], box[1] + int(iy) + CUT['h'])
        assert box[0] <= cut[0] and cut[2] <= box[2] and box[1] <= cut[1] and cut[3] <= box[3], (win, cut, box)
        n['cut'] = list(cut); n['paving_of_the_cut'] = round(float(paving[cut[1]:cut[3], cut[0]:cut[2]].mean()), 3)
        laid = first['standInBodies']['laid']
        assert [b['body'] for b in laid] == list(NAMES), laid
        bx, by, k = place(first, (laid[0]['x'] + laid[1]['x']) / 2, laid[0]['y'])
        px0 = int(round(bx - PANEL['w_px'] / 2)); py0 = int(round(by - PANEL['over_L'] * k)); py1 = int(round(by + PANEL['under_L'] * k))
        panel = (px0, py0, px0 + PANEL['w_px'], py1)
        n['panel'] = list(panel)
        pics = {}
        for way in ways:
            base, withb = got[way]['in the game'][2], got[way]['with bodies'][2]
            d = p7.differ(base, withb)
            assert d.any(), (win, way, 'the still with the bodies equals the still without')
            r = {**p22.read(p22.lum_of(base.crop(box))), 'files': {kind: {'file': got[way][kind][1]['file'], 'sha256': got[way][kind][1]['sha256']} for kind in got[way]}, 'bodies': []}
            insets = []
            for b in laid:
                br = body_read(win, first, b, withb, base, paving)
                assert panel[0] <= br['drawn_box'][0] and br['drawn_box'][2] <= panel[2] and panel[1] <= br['drawn_box'][1] and br['drawn_box'][3] <= panel[3], (win, way, br)
                r['bodies'].append(br)
                c = withb.crop(tuple(br['box']))
                insets.append(c.resize((c.width * ZOOM, c.height * ZOOM), Image.NEAREST))
            n['ways'][way] = r
            pics[way] = (withb.crop(panel), base.crop(cut).resize((CUT['w'] * ZOOM, CUT['h'] * ZOOM), Image.NEAREST), insets)
        for way in ways:
            n['ways'][way]['of_the_loud'] = {k2: round(n['ways'][way][k2] / n['ways']['loud'][k2], 3) for k2 in ('step', 'spread', 'step_a_spread')}
        # the same body's drawn px: the patch read back holds nearly the same px in every way (the body is one picture)
        for i in range(len(laid)):
            px = [n['ways'][w]['bodies'][i]['px'] for w in ways]
            assert max(px) - min(px) <= 0.15 * max(px), (win, laid[i]['body'], px)
        numbers['windows'][win] = n
        numbers['tree'], numbers['browser'], numbers['drawing'] = got['ruled']['in the game'][0]['tree'], got['ruled']['in the game'][0]['browser'], got['ruled']['in the game'][0]['drawing']
        cells.append((wname, win, pics, n))
    numbers['the_sheet_is_made_on'] = here
    dw, du = numbers['windows']['wide'], numbers['windows']['phoneUpright']
    src = lambda w: fl[w]['at_the_source_of_the_loud_pieces_mean_of_six']
    ways = [w for w, _ in WAYS]
    wins = (('wide', dw), ('upright', du))
    of = lambda w, k: ' and '.join(f"{n['ways'][w]['of_the_loud'][k]} ({name})" for name, n in wins)
    lost = lambda w, i: ' and '.join(f"{round(n['ways']['ruled']['bodies'][i]['out'] - n['ways'][w]['bodies'][i]['out'], 3)} ({name})" for name, n in wins)
    aparts = [n['ways'][w]['bodies'][i]['apart'] for _, n in wins for w in ways for i in (0, 1)]
    numbers['cost'] = {w: {'step_of_the_loud': [n['ways'][w]['of_the_loud']['step'] for _, n in wins], 'spread_of_the_loud': [n['ways'][w]['of_the_loud']['spread'] for _, n in wins],
                           'out_lost_against_ruled': {NAMES[laid_b]: [round(n['ways']['ruled']['bodies'][i]['out'] - n['ways'][w]['bodies'][i]['out'], 3) for _, n in wins] for i, laid_b in enumerate(NAMES)}} for w in ways}
    cost = (f"of the loud paving's step (a) holds {of('ruled', 'step')}, (b) {of('quarter', 'step')}, (c) {of('fine', 'step')}; of its spread (a) {of('ruled', 'spread')}, (b) {of('quarter', 'spread')}, (c) {of('fine', 'spread')}. "
            f"THE BODY: against (a), OUT falls for the Hound by {lost('quarter', 0)} on (b), {lost('fine', 0)} on (c), {lost('loud', 0)} on (d); for the Boar by {lost('quarter', 1)} on (b), {lost('fine', 1)} on (c), {lost('loud', 1)} on (d). "
            f"APART lies between {min(aparts)} and {max(aparts)} in all sixteen readings: the body's own colours carry it, and what moves is the ground's spread about it.")
    legend = [
        ('THE ORDER', "The lead, Dec 5, 12:16 AM MT: \"ONE SHEET, by script from the same six pieces and the same twelve frames, none added, land 1's room unmoved, nothing landed until I pick: (a) as ruled (each px half the way to its piece's middle colour), (b) a lesser share (a quarter of the way), "
         "(c) your own offer: the stone toned in the large toward the ground and its fine step kept whole (pale tops and dark joints stay), (d) the loud paving of d45fe8dc as the measure. On each: the deck of LA1.5 in the wide window and the upright phone at 100 percent with one cut at 300, AND a Gargoyle Hound and a Boar Raider standing on the paving "
         "(the fault the first ruling cured was a body lost on loud stone: show whether it comes back). Give for each the step, the spread and the body's contrast against the stone under it if your script reads it. Your pick named; mine follows by eye from the sheet.\""),
        ('THE FOUR WAYS (by script, assets-src/floor-la1/offer_paving.py; NOTHING OF THE GAME IS CUT, nothing landed)', f"Each way writes the six quiet twins anew from the six kept loud pieces into a folder under out/, alpha untouched; the game's own packer packs the tree's sources with those six in place, and the dev page draws the deck from that pack: the same six pieces, the same twelve frames, none added, land 1's room unmoved. "
         f"(a) RULED: each px half the way to its piece's own middle colour; MEASURED: the six files equal the tree's kept twins px for px ({fl['ruled']['px_that_differ_from_the_kept_twins']} px differ), so (a) is the deck as main f66c178e lays it. "
         f"(b) QUARTER: the same sum, a quarter of the way. (c) MY OFFER: the piece is parted by a soft blur of {fl['fine']['pick']['fine_px']} px into THE LARGE (a stone's face against its neighbour's) and THE FINE (the joints' dark line, a face's lit edge, the grain); the large goes half the way to the piece's own middle colour, as ruled; the fine is laid back whole. "
         f"It is toned toward the PIECE'S OWN middle colour, as the ruling's sum is, and not toward the ground's colour as the order's words have it: the hue stays, and (a) and (c) differ in the fine step alone. (d) LOUD: the loud pieces' own px ({fl['loud']['px_that_differ_from_the_loud_pieces']} px differ from the tree's loud pieces), the paving of d45fe8dc. "
         f"AT THE SOURCE, of the loud piece's, the mean of the six (step, spread): (a) {src('ruled')['step']}, {src('ruled')['spread']}; (b) {src('quarter')['step']}, {src('quarter')['spread']}; (c) {src('fine')['step']}, {src('fine')['spread']}; (d) {src('loud')['step']}, {src('loud')['spread']}."),
        ('THE STILLS', f"The tree: agent/world-floors {numbers['tree']} with this rev's own tools (they are committed with this sheet); it holds main f66c178ee9f7fc7c641195aee51167059aedc21a (T44 landed), later than the 9:28 PM main, so the bodies are that main's. The dev page of the floors (tests/world/floors/dev/walls-still.mjs --bridge --along 6 --own-view --deck --packed --offer), the scene's own drawing, seed 20261202, LA1.5, "
         f"the rider's own ride by the script (NO COMMITTED REPLAY), held at tick {dw['tick']} (wide) and {du['tick']} (upright); the browser {numbers['browser']}, its drawing {numbers['drawing']}. PROVED by this script: in each window the four ways' stills hold one tick, one view and one place of the knight, and no two of them are equal pixel for pixel, in the still and in the box "
         f"(wide, (a) from (c): {dw['pairs']['ruled from fine']['px_that_differ_in_the_box']} px of the box differ; (a) from (d): {dw['pairs']['ruled from loud']['px_that_differ_in_the_box']}). The dev page shows no interface."),
        ('THE BODIES', f"The Boar Raiders about the knight are the rules' own ({dw['bodies_of_the_rules']} live in the wide window's ride, {du['bodies_of_the_rules']} in the upright's). The GARGOYLE HOUND (left) and the BOAR RAIDER beside it (right) are STAND-INS: copies of the rules' first live body, given the body's id and a place, standing still, laid into a COPY of the state the page draws; the rules are not touched. "
         f"On the game's own LA1.5 only Boar Raiders come in the ride's first 27 s (probed on the built site; STATED), so a Hound on the deck is a stand-in here. Each is READ BACK FROM THE DRAWN PICTURE: the px of the still with the bodies that differ from the still without, about the place it was laid at, the largest patch (the body with its shadow): "
         f"wide, the Hound {dw['ways']['ruled']['bodies'][0]['px']} px in columns {dw['ways']['ruled']['bodies'][0]['drawn_box'][0]} to {dw['ways']['ruled']['bodies'][0]['drawn_box'][2]}, rows {dw['ways']['ruled']['bodies'][0]['drawn_box'][1]} to {dw['ways']['ruled']['bodies'][0]['drawn_box'][3]}; "
         f"the Boar {dw['ways']['ruled']['bodies'][1]['px']} px in columns {dw['ways']['ruled']['bodies'][1]['drawn_box'][0]} to {dw['ways']['ruled']['bodies'][1]['drawn_box'][2]}, rows {dw['ways']['ruled']['bodies'][1]['drawn_box'][1]} to {dw['ways']['ruled']['bodies'][1]['drawn_box'][3]}. "
         f"Of the px under the Hound {dw['ways']['ruled']['bodies'][0]['paving_under_the_body']} are paving, under the Boar {dw['ways']['ruled']['bodies'][1]['paving_under_the_body']} (wide; upright {du['ways']['ruled']['bodies'][0]['paving_under_the_body']} and {du['ways']['ruled']['bodies'][1]['paving_under_the_body']}): the px that differ between (a) and (d)."),
        ('MEASURED ON THE STILLS (PNG, by this script; the numbers stand over each row)', f"THE PAVING: THE STEP is the mean distance of the luminance between a px and its right and its lower neighbour; THE SPREAD the luminance's 5th to its 95th of a hundred; a loss of contrast lowers both alike, a blur lowers the step and leaves the spread. "
         f"Read in one box of bare deck: wide, columns {dw['box'][0]} to {dw['box'][2]}, rows {dw['box'][1]} to {dw['box'][3]} ({dw['paving_of_the_box']} of its px are paving: the px that differ between (a) and (d)); upright, columns {du['box'][0]} to {du['box'][2]}, rows {du['box'][1]} to {du['box'][3]} ({du['paving_of_the_box']}). "
         "THE BODY AGAINST THE STONE UNDER IT: APART is the mean distance in CIELAB between a px of the body and the px of the deck it covers; THE GROUND'S SPREAD the mean distance of the bare px about the body from their own mean colour (the noise the body stands in); OUT the share of the body's px that lie farther from the ground's mean colour than 95 of a hundred of the ground's own px."),
        ('MY PICK', f"{pick} MEASURED BY THIS SCRIPT: {cost}"),
        ('WHAT IS A TAKE, WHAT IS BY SCRIPT', "NO NEW TAKE. The paving is the kept WORKING take assets-src/floor-la1/original/floor_decals_t6.png (generated, model gpt_image_2_6_flare; the decals: 6 takes made, 3 in use; 0 approved; assets-src/floor-la1/RECIPE.md), cut into six pieces by script; every way of this sheet is made from those six by script. "
         "The ground, the flowers and the wall are the floor's and the wall's kept working takes as the tree holds them; the knight and the bodies are their painters' pictures as main f66c178e packs them. Nothing here is approved: what Brandon has not seen is not approved."),
        ('THE MARGINS', f"Each row is one way. LEFT: the still with the stand-ins at 100 percent, not scaled, {PANEL['w_px']} px wide, from {PANEL['over_L']} L over the stand-ins' feet to {PANEL['under_L']} L under them (wide: columns {dw['panel'][0]} to {dw['panel'][2]}, rows {dw['panel'][1]} to {dw['panel'][3]}; upright: columns {du['panel'][0]} to {du['panel'][2]}, rows {du['panel'][1]} to {du['panel'][3]}). "
         f"NEXT: one cut of {CUT['w']}x{CUT['h']} px of bare deck at {ZOOM}00 percent, nearest px, of the box the paving is measured in, the place in it that holds the most paving (wide: columns {dw['cut'][0]} to {dw['cut'][2]}, rows {dw['cut'][1]} to {dw['cut'][3]}; upright: columns {du['cut'][0]} to {du['cut'][2]}, rows {du['cut'][1]} to {du['cut'][3]}); the box is {BOX['w_L']} by {BOX['h_L']} L and is not itself shown. "
         f"RIGHT: the Hound and the Boar in their boxes at {ZOOM}00 percent, nearest px. The numbers of a row stand over it."),
        ('NOT SHOWN', "Motion (a body that walks over the stones; the stills hold one tick); the iPad and the sideways phone; the deck under the other four lands' light; a crowd of the late ride; the Hound as the rules bring it (it is a stand-in). The lay of the deck (cell, share, turns, alpha) is as main lays it in all four."),
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number)', fault),
    ]
    pad, gap = 28, 12
    inset_w = max(i.width for _, _, pics, _ in cells for p in pics.values() for i in p[2])
    W = pad + PANEL['w_px'] + gap + CUT['w'] * ZOOM + gap + 2 * inset_w + gap + pad
    text_w = W - 2 * pad
    title = "Dusk Knight: land 1, TWENTY-FOURTH SHEET: THE BRIDGE'S DECK PAVED FOUR WAYS, with a Gargoyle Hound and a Boar Raider standing on it; the tree holds main f66c178e (T44 landed); the wide window and the upright phone"
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved. No new take. Nothing of the game is cut for this sheet and nothing is landed: an offer of four, for the lead's pick."
    rows_h = sum(len(WAYS) * (74 + max(pics['ruled'][0].height, CUT['h'] * ZOOM, pics['ruled'][2][0].height) + 18) + 40 for _, _, pics, _ in cells)
    height = pad + p7.head_height(title, under, text_w) + lay_legend(None, legend, pad, 0, text_w) + 20 + rows_h + 140 + 2 * pad
    sheet = Image.new('RGB', (W, height), PAPER)
    dr = ImageDraw.Draw(sheet)
    y = p7.head(dr, pad, pad, title, under, text_w)
    y = lay_legend(dr, legend, pad, y, text_w) + 20
    for wname, win, pics, n in cells:
        dr.text((pad, y), f"LA1.5, THE BRIDGE'S DECK: {wname}; tick {n['tick']}", font=font(22, True), fill=INK); y += 40
        for way, label in WAYS:
            r = n['ways'][way]
            dr.text((pad, y), label, font=font(17, True), fill=INK)
            o = r['of_the_loud']
            dr.text((pad, y + 24), f"PAVING: step {r['step']} ({o['step']} of the loud), spread {r['spread']} ({o['spread']}), step for each unit of spread {r['step_a_spread']} ({o['step_a_spread']})", font=font(16), fill=INK)
            dr.text((pad, y + 46), '      '.join(f"{NAMES[b['body']].upper()}: apart {b['apart']}, the ground's spread {b['ground_spread']}, OUT {b['out']}" for b in r['bodies']), font=font(16), fill=INK)
            y += 74
            x = pad
            sheet.paste(pics[way][0], (x, y)); x += PANEL['w_px'] + gap
            sheet.paste(pics[way][1], (x, y)); x += CUT['w'] * ZOOM + gap
            for im in pics[way][2]:
                sheet.paste(im, (x, y)); x += inset_w + gap
            y += max(pics[way][0].height, CUT['h'] * ZOOM, pics[way][2][0].height) + 18
    for ln in wrap(dr, p7.CLOSING, font(22, True), text_w): dr.text((pad, y), ln, font=font(22, True), fill=INK); y += 30
    sheet = sheet.crop((0, 0, W, y + pad))
    out = p7.save(sheet, "Dusk Knight - Working - The Bridge's deck paved four ways with a Hound and a Boar on it, the tree holds main f66c178e - twenty-fourth sheet", numbers, 'twenty-fourth-sheet.json')
    print(json.dumps(out))
    for win in ('wide', 'phoneUpright'):
        n = numbers['windows'][win]
        print(win, 'box', n['box'], 'paving', n['paving_of_the_box'])
        for way in ways:
            r = n['ways'][way]
            print(' ', way, r['step'], r['spread'], r['step_a_spread'], r['of_the_loud'], [(b['px'], b['apart'], b['ground_spread'], b['apart_a_ground_spread'], b['out'], b['paving_under_the_body']) for b in r['bodies']])


if __name__ == '__main__':
    main()
