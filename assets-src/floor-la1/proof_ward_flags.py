#!/usr/bin/env python3
"""assets-src/floor-la1/proof_ward_flags.py: THE LORD'S WARD OF FLAGSTONES, TAKE 12, LAID BY SCRIPT UNDER WHAT THE GAME
ITSELF LAYS ON ITS GROUND: A WARNING, A STRIKE AND WHAT LIES TO BE PICKED UP, in every window and at the closer view
(row O1565; the lead's fb114 (4) of Dec 13, 2026, dealt by floor reader 2 at 6:28:21 PM MT: "the ward of take 12 under a
warning, a strike and a pickup on the flags, and the other windows with the closer view, ONE sheet by script"; "no
take, no key, nothing cut, nothing in a pack, no file of src; a working look, not approved, the take's faults named
beside it; the bodies and marks the game's own, read from state").

  WARD_FLAGS_SCRATCH=<an empty folder> python3 -B assets-src/floor-la1/proof_ward_flags.py

A WORKING LOOK ONLY. The game draws no ward. So tests/world/floors/dev/ward-flags-still.mjs drew ONE STATE of one
lord's locked ring several times: with the game's own ground, and with the ground's line laying nothing over a flat
canvas (black, dim, grey, pale, white). This script reads from BLACK, GREY and WHITE how each px of the picture answers
to what lies under it (PICK 1), holds that reading against DIM and PALE, which it was not read from (asserted, and the
check is first shown to fail on a law it must not pass), and lays the plate of take 12 under all the game drew: inside
the ring's line alone, where the plate reaches. Outside the ring's line every px is the game's own still (asserted).
It paints nothing and makes no take. What is the take's own is READ from its record; the plate's place against the
ring is the first input record's, taken from it, not typed again. The pages are weighed in the scratch folder first;
this script takes nothing out and writes over nothing.

THE BOUND OF PICK 1 IS SET ASIDE BY THE LEAD FOR THIS ONE SHEET (fb115 of Dec 13, 2026, 7:48 PM MT, (1) to (3)): in some
of the captures more px inside the ring's line than OFF_MOST answer to the flat grounds by another law than PICK 1's
(counted by the run, a capture, in its record); the cause is UNKNOWN. So nothing is asserted of that share: it is COUNTED, a capture, in px of a thousand, SAID on
every page, and where a capture is over the bound a MAP under its pictures shows where those px lie (PICK 6).

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.
"""
import hashlib, importlib.util, io, json, os, sys

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.dont_write_bytecode = True


def load(name):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, name + '.py'))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m


pl = load('proof_ward_look')            # for the input record's name and the sheets' whole width alone; its build is NOT called
pw = pl.pw; p25, p35, p11 = pw.p25, pw.p35, pw.p11
INPUT_RECORD, WHOLE_WIDE, INSIDE_PX = pl.INPUT_RECORD, pl.WHOLE_WIDE, pw.INSIDE_PX
TAKE = 12                               # the ward's one take for the look sample (the lead's fb113 (1)); the number of a take, not of the game
FACTS = os.environ.get('WARD_FLAGS_FACTS') or 'out/work/floors/ward-flags/FACTS-ward-flags.json'
MAKER = 'tests/world/floors/dev/ward-flags-still.mjs'
RECORD = 'ward-flags-sheet.json'
FAULTS = 'ward-flags-sheet-faults.txt'
T = "Dusk Knight - Working - Land 1 Borderland Keep, the lord's ward of flagstones, fourteenth sheet"
# PICK 1 (mine, a working pick, to be read by floor reader 2; undo: this script and its sheet). HOW A PX ANSWERS TO WHAT
# LIES UNDER IT. Each thing the game draws over its ground is blended by the drawing's fixed laws (laid over, added,
# multiplied), each of which gives, a channel a px, a straight line of what lies under it, held at the channel's top.
# So for a channel of a px: shown(under) = the lesser of (black + slope * under) and white, where black and white are
# what the px shows over the black and the white canvas, and slope = (grey - black) / grey's level; where the px shows
# over grey what it shows over white already (the line is at its top before grey), slope = (dim - black) / dim's level.
# HELD: against PALE everywhere, and against DIM where the slope was read from grey: a px that differs in a channel by
# more than TOL levels from what the reading says is counted OFF. THE BOUND, OFF_MOST: of the px inside the ring's
# line at most so many may be off. IT WAS ASSERTED, and the sheet's one run of 7:18 PM MT fell by it; the lead has SET
# IT ASIDE for this ONE sheet (fb115 (1): "for this ONE sheet of this working look, and for nothing else: no plate, no
# other row and no other sheet passes by it"). It is not raised and not taken out: a capture is held against it and
# said OVER it. ASSERTED still: at least SEEN_LEAST of the px inside the ring's line let the canvas through by SEEN
# and more (else the ground was not taken off and the sheet would show nothing of the plate). No number of the game:
# the maker's picks.
# NOT HELD, COUNTED AND SAID ON THE SHEET: where in a channel the px shows over DIM already what it shows over white,
# while over black it shows less (the line is at its top before dim's level), no still holds the slope under dim's
# level: the slope read is the least it can be, so a px of the plate darker than dim may show darker there than the
# game would blend it.
TOL, OFF_MOST, SEEN, SEEN_LEAST = 3, 0.005, 0.5, 0.5
# PICK 2 (mine; undo: lay the plate px for px). THE PLATE IS BROUGHT, whole, by LANCZOS, to the square the first
# picture passed in to the earlier takes was cut from (proof_ward_plate.py's PICK 1), at THIS still's px a L, and read
# at each px of the still by the still's own view: its middle, its px a L and its shake (src/scenes/level/view.ts
# l.1170 to l.1180: the picture is moved and rolled about its centre), between four px of the plate brought.
# PICK 3 (mine; undo: one page, the cuts left off). THE SHEET IS AS MANY PAGES AS ITS PICTURES WEIGH: the blocks are
# dealt to pages in their order, and a page is closed where the next block would carry what the page's legend and
# pictures weigh as JPEGs of the page-maker's quality, each alone in memory, over PAGE_FILL of the page-maker's limit
# (assets-src/walls-la1/proof.py l.33, LIMIT_B). Each page is then weighed whole in the scratch folder, as every
# sheet of the ward is. The limit and the quality are not turned.
PAGE_FILL = 0.8
# PICK 4 (mine; undo: the cuts left off). ONE CUT AT 100 PERCENT a picture, CUT px, about the middle of the first
# thing pictured there for the first time (a warning's or a strike's shape, a thing that lies), held inside the still.
CUT = (WHOLE_WIDE, 400)
# PICK 5 (mine; WRITTEN, NOT ASSERTED; a measure of my own, STATED until a test holds it; the kit's R33: nothing dims
# a hazard, a warning, an arena or a ring). HOW FAR A MARK STANDS OFF ITS GROUND: over the px of a hazard's shape
# inside the ring's line where the plate is laid, the game laid something (the px over black, over grey or over white is not
# the canvas's own), the canvas comes through by S_LEAST and more and the game's still is under its top:
# the mean, over px and channels, of |shown - ground|, once on the game's own ground (ground = (still - black) /
# slope) and once on the plate; and the mean of (shown - ground), which says lighter or darker. A body that stands
# in the shape counts in.
S_LEAST = 0.2
# PICK 6 (mine, with floor reader 2, a working pick once he has read it: pr247 (1); the lead's fb115 (3): "show where
# those pixels lie, once for each capture that is over the bound. How (a small map, a line round them) is yours and
# floor reader 2s"; undo: the maps left off). A MAP, NOT A LINE ON THE LOOK: under the pictures of a capture over the
# bound, the laid picture once more IN GREY with the px off inside the ring's line in ONE FLAT COLOUR, MARK: the whole
# still at the whole pictures' size (a px of the map is many of the still: the colour's strength is the share of them
# that are off, so a lone px off is faint), and the cut's own rows and columns px for px. The look's own pictures
# carry no line. MARK is the maker's colour, no number of the game.
MARK = (0, 255, 255)
LEAD = "Your bound of 0.005 is SET ASIDE BY MY WORD for this ONE sheet of this working look, and for nothing else"   # fb115 (1), sign for sign
FIND_ROW = 'O3852'                       # the keeper's row for the find (his line of Dec 13, 2026, 7:51 PM MT)
DRAWS = 'out/work/floors/ward-flags-draws/SUMS-ward-flags-draws.json'   # the draws probe's one text (tests/world/floors/dev/ward-flags-draws.mjs)
MUST_SAY = ('SET ASIDE BY THE LEAD', 'fb115', 'IN A THOUSAND', 'THE CAUSE IS UNKNOWN', 'NO STILL OF THE GAME')   # fb115 (2), on every page
STATUS = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."


def sha(b): return hashlib.sha256(b).hexdigest()


def jpeg_b(im):
    b = io.BytesIO(); im.save(b, 'JPEG', quality=p25.QUALITY); return b.tell()


def answer(black, grey, white, dim, levels):
    """PICK 1: the slope a channel a px, and what is held: (black, slope, white) as float32."""
    b, g, w, d = (a.astype(np.float32) for a in (black, grey, white, dim))
    return b, np.where(g < w, (g - b) / levels['grey'], (d - b) / levels['dim']), w


def over(b, s, w, under):
    return np.minimum(b + s * under, w)


def off_px(b, s, w, grey, white, dim, pale, levels):
    """PICK 1, HELD: True where a px is not what the reading says, over pale everywhere and over dim where the slope is grey's."""
    by_grey = (grey.astype(np.float32) < w)
    bad_pale = np.abs(over(b, s, w, levels['pale']) - pale) > TOL
    bad_dim = by_grey & (np.abs(over(b, s, w, levels['dim']) - dim) > TOL)
    return (bad_pale | bad_dim).any(axis=-1)


def fails_first(levels):
    """THE FAILING ASSERT FIRST: six px of one channel, each under a law; the sixth answers by a law the drawing has not
    (a curve). The check must count the sixth OFF and none of the five."""
    top = levels['white']
    laws = [lambda u: 0.6 * 40 + 0.4 * u, lambda u: min(top, u + 50), lambda u: 0.5 * u, lambda u: u, lambda u: 77, lambda u: top * (u / top) ** 2]
    px = {k: np.array([[[round(f(v))] for f in laws]], dtype=np.uint8) for k, v in levels.items()}
    b, s, w = answer(px['black'], px['grey'], px['white'], px['dim'], levels)
    got = off_px(b, s, w, px['grey'], px['white'], px['dim'], px['pale'], levels)[0].tolist()
    assert got == [False] * 5 + [True], ('the check of PICK 1 does not fail where it must, or fails where it must not', got)
    return got


def says(legend):
    """fb115 (2): True where a page's legend says, in plain words, each thing every page must say."""
    words = ' '.join(t + ' ' + w for t, w in legend)
    return all(q in words for q in MUST_SAY)


def where_maps(out, off_in, cut):
    """PICK 6: the two maps of one capture: the whole still, and the cut's rows and columns px for px."""
    grey = Image.fromarray(out).convert('L'); mark = np.array(MARK, dtype=np.float32)
    small = whole(grey); g = np.asarray(small).astype(np.float32)[..., None]
    share = np.asarray(Image.fromarray(off_in.astype(np.uint8) * 255).resize(small.size, Image.BOX)).astype(np.float32)[..., None] / 255
    a = Image.fromarray(np.clip(np.rint(g * (1 - share) + mark * share), 0, 255).astype(np.uint8))
    x0, y0, x1, y1 = cut; gc = np.asarray(grey)[y0:y1, x0:x1][..., None].repeat(3, axis=-1)
    b = Image.fromarray(np.where(off_in[y0:y1, x0:x1][..., None], np.array(MARK, dtype=np.uint8), gc).astype(np.uint8))
    return a, b, int(off_in[y0:y1, x0:x1].sum())


def shape_mask(sh, wx, wy):
    """Where a hazard's shape lies, in L (src/sim/contract/types.ts l.1025 to l.1078)."""
    k = sh['kind']
    if k == 'holed': return shape_mask(sh['of'], wx, wy) & ~shape_mask(sh['hole'], wx, wy)
    if k == 'capsule':
        ax, ay = sh['x1'] - sh['x0'], sh['y1'] - sh['y0']; ll = ax * ax + ay * ay
        t = np.clip(((wx - sh['x0']) * ax + (wy - sh['y0']) * ay) / ll, 0, 1) if ll else np.zeros_like(wx)
        return np.hypot(wx - sh['x0'] - t * ax, wy - sh['y0'] - t * ay) <= sh['r']
    dx, dy = wx - sh['x'], wy - sh['y']; d = np.hypot(dx, dy)
    if k == 'circle': return d <= sh['r']
    if k == 'ring': return (d >= sh['rInner']) & (d <= sh['rOuter'])
    if k == 'sector':
        turn = np.abs((np.arctan2(dy, dx) - sh['dir'] + np.pi) % (2 * np.pi) - np.pi)
        return (d >= sh['rInner']) & (d <= sh['rOuter']) & (turn <= sh['halfAngle'])
    if k == 'box':
        hl = float(np.hypot(sh['hx'], sh['hy'])); assert hl > 0, ('a box without a long side', sh)
        ux, uy = sh['hx'] / hl, sh['hy'] / hl
        return (np.abs(dx * ux + dy * uy) <= hl) & (np.abs(-dx * uy + dy * ux) <= sh['w'])
    raise AssertionError(('a shape this script does not know', k))


def middle_of(sh):
    if sh['kind'] == 'holed': return middle_of(sh['of'])
    if sh['kind'] == 'capsule': return (sh['x0'] + sh['x1']) / 2, (sh['y0'] + sh['y1']) / 2
    return sh['x'], sh['y']


def lay(cap, plate, irec, radius_l, levels):
    """One capture: the plate laid under all the game drew. Nothing is written here."""
    W, H = cap['width'], cap['height']; pics = {}
    for word, row in cap['stills'].items():
        raw = open(os.path.join(ROOT, row['file']), 'rb').read()
        assert sha(raw) == row['sha256'] and len(raw) == row['bytes'], ('a still on disk is not the still the facts name', row['file'])
        im = Image.open(io.BytesIO(raw)); assert im.size == (W, H), (row['file'], im.size)
        pics[word] = np.asarray(im.convert('RGB'))
    assert cap['theSameBytesWhenDrawnWithTheGameAgain'], 'the game\'s own still was not the same bytes when drawn again after the flat canvases'
    ring, v = cap['ring'], cap['view']; k = v['pxPerL']
    assert ring['r'] == radius_l and ring['locked'], ('the ring is not the settings\' radius, or is not locked', ring, radius_l)
    shake = cap['stills']['game']['shake']
    for word in cap['stills']: assert cap['stills'][word]['shake'] == shake, ('the stills of one state are drawn under different shakes', word)
    # a px of the still, in L (PICK 2): world = the view's middle + the shake + the px's place from the centre, rolled back, by the px a L
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    u, w_ = (xx + 0.5 - W / 2) / k, (yy + 0.5 - H / 2) / k
    co, si = np.cos(shake['roll']), np.sin(shake['roll'])
    wx = v['x'] + shake['x'] + u * co + w_ * si; wy = v['y'] + shake['y'] - u * si + w_ * co
    del u, w_, xx, yy
    dist = np.hypot(wx - ring['x'], wy - ring['y']); inside = dist < radius_l - INSIDE_PX / k
    # the plate, brought to the square of the first picture passed in, at this still's px a L
    first = irec['first']; box = first['box_of_the_view']; mid0 = first['the_rings_middle_px']; k0 = first['px_a_L']
    side = (round((box[2] - box[0]) * k / k0), round((box[3] - box[1]) * k / k0))
    brought = np.asarray(plate.resize(side, Image.LANCZOS)).astype(np.float32)
    px = ((wx - ring['x']) * k0 + mid0[0] - box[0]) * side[0] / (box[2] - box[0]) - 0.5
    py = ((wy - ring['y']) * k0 + mid0[1] - box[1]) * side[1] / (box[3] - box[1]) - 0.5
    reach = (px >= 0) & (px <= side[0] - 1) & (py >= 0) & (py <= side[1] - 1)
    laid = inside & reach
    under = np.stack([ndi.map_coordinates(brought[..., c], [py, px], order=1, mode='nearest') for c in range(3)], axis=-1)
    del px, py, brought
    b, s, w = answer(pics['black'], pics['grey'], pics['white'], pics['dim'], levels)
    off = off_px(b, s, w, pics['grey'], pics['white'], pics['dim'], pics['pale'], levels)
    seen = (s >= SEEN).all(axis=-1)
    early = ((pics['dim'].astype(np.float32) >= w) & (b < w)).any(axis=-1)      # PICK 1, NOT HELD: the line at its top before dim's level
    n_in = int(inside.sum()); assert n_in, 'the ring\'s line holds no px of this still'
    off_share, seen_share = float(off[inside].sum()) / n_in, float(seen[inside].sum()) / n_in
    assert seen_share >= SEEN_LEAST, ('inside the ring\'s line the canvas does not come through: the ground was not taken off', cap['view_name'], cap['capture'], seen_share)
    over_bound = off_share > OFF_MOST                                             # fb115 (1): held against the bound and SAID, not asserted
    game = pics['game']
    shown = np.clip(np.rint(over(b, s, w, under)), 0, 255).astype(np.uint8)
    out = np.where(laid[..., None], shown, game)
    assert (out[~laid] == game[~laid]).all(), 'where the plate is not laid the picture is not the game\'s own still'
    bare = laid & (pics['black'] == levels['black']).all(axis=-1) & (pics['grey'] == levels['grey']).all(axis=-1) & (pics['white'] == levels['white']).all(axis=-1)
    plate_px = np.clip(np.rint(under), 0, 255).astype(np.uint8)
    assert (out[bare] == plate_px[bare]).all(), 'where the game laid nothing over its ground, inside the ring\'s line, the picture is not the plate\'s px'
    # PICK 5: how far each mark stands off its ground
    touched = laid & ~bare; g32 = game.astype(np.float32)
    fit = touched & (s >= S_LEAST).all(axis=-1) & (g32 < w - TOL).all(axis=-1)
    marks = []
    for phase, rows in (('tell', cap['inTheRing']['tells']), ('live', cap['inTheRing']['lives'])):
        for hz in rows:
            m = shape_mask(hz['shape'], wx, wy) & fit; n = int(m.sum())
            row = {'id': hz['id'], 'attack': hz['attack'], 'owner': hz['owner'], 'phase': phase, 'shape': hz['shape']['kind'], 'px_measured': n,
                   'px_of_the_shape_inside_the_rings_line': int((shape_mask(hz['shape'], wx, wy) & inside).sum())}
            if n:
                ground = np.clip((g32[m] - b[m]) / s[m], 0, 255); on_game = g32[m] - ground; on_plate = shown[m].astype(np.float32) - under[m]
                row.update({'off_its_ground_on_the_games_own': round(float(np.abs(on_game).mean()), 1), 'off_its_ground_on_the_plate': round(float(np.abs(on_plate).mean()), 1),
                            'lighter_than_its_ground_on_the_games_own': round(float(on_game.mean()), 1), 'lighter_than_its_ground_on_the_plate': round(float(on_plate.mean()), 1),
                            'the_ground_under_it_the_games_own_mean': [round(float(x), 1) for x in ground.mean(axis=0)], 'the_ground_under_it_the_plate_mean': [round(float(x), 1) for x in under[m].mean(axis=0)]})
            marks.append(row)
    # where the first thing pictured here for the first time lies, in px of the still (PICK 4)
    what = cap['firstPicturedHere'][0]; ring_in = cap['inTheRing']
    at = middle_of(ring_in['tells'][0]['shape']) if what == 'warning' else middle_of(ring_in['lives'][0]['shape']) if what == 'strike' else (ring_in['lying'][0]['x'], ring_in['lying'][0]['y'])
    dx, dy = (at[0] - v['x'] - shake['x']) * k, (at[1] - v['y'] - shake['y']) * k
    fx, fy = W / 2 + dx * co - dy * si, H / 2 + dx * si + dy * co
    cw, ch = min(CUT[0], W), min(CUT[1], H)
    x0, y0 = int(min(max(round(fx - cw / 2), 0), W - cw)), int(min(max(round(fy - ch / 2), 0), H - ch))
    made = {'view': cap['view_name'], 'capture': cap['capture'], 'tick': cap['tick'], 'shows': cap['shows'], 'first_pictured_here': cap['firstPicturedHere'], 'size': [W, H], 'px_a_L': round(k, 4),
            'the_views_zoom': v['zoom'], 'the_ride_began_at_zoom': cap['theRideBeganAtZoom'], 'shake': shake, 'the_fight': {q: cap['fight'][q] for q in ('stage', 'phase', 'card', 'step')},
            'in_the_ring': {'in_their_tell': len(ring_in['tells']), 'live': len(ring_in['lives']), 'lying': [r['what'] for r in ring_in['lying']]},
            'the_plate_brought_to_px': list(side), 'px_inside_the_rings_line': n_in, 'px_of_them_the_plate_does_not_reach': int((inside & ~reach).sum()), 'px_laid': int(laid.sum()),
            'px_of_them_where_the_game_laid_something': int(touched.sum()), 'share_inside_the_rings_line_where_the_canvas_comes_through': round(seen_share, 4),
            'px_off_inside_the_rings_line': int(off[inside].sum()), 'share_off_inside_the_rings_line': round(off_share, 6), 'px_in_a_thousand_off_inside_the_rings_line': round(off_share * 1000, 1),
            'over_the_bound_set_aside': bool(over_bound), 'px_off_in_the_cut': None, 'px_off_in_the_whole_still': int(off.sum()), 'px_laid_whose_line_is_at_its_top_before_dim': int((early & laid).sum()),
            'most_slope': round(float(s.max()), 4), 'least_slope': round(float(s.min()), 4), 'marks': marks, 'the_cut': [x0, y0, x0 + cw, y0 + ch], 'cut_about': what,
            'stills': {word: {q: row[q] for q in ('file', 'sha256', 'bytes', 'ground')} for word, row in cap['stills'].items()}}
    maps = None
    if over_bound:
        a_, b_, n_cut = where_maps(out, off & inside, made['the_cut']); made['px_off_in_the_cut'] = n_cut; maps = (a_, b_)
    return Image.fromarray(game), Image.fromarray(out), made, maps


def whole(im):
    f = WHOLE_WIDE / max(im.size)
    return im.resize((round(im.width * f), round(im.height * f)), Image.LANCZOS)


def build():
    """Everything of the pages but their writing: nothing is written here."""
    tr = json.load(open(os.path.join(HERE, 'prompts', f'ward take {TAKE}.json'), encoding='utf-8'))
    assert tr['take'] == TAKE and tr.get('kind') == 'the ward alone', ("the record is another take's, or is not a plate's", tr['take'], tr.get('kind'))
    raw_take = open(os.path.join(HERE, tr['file']), 'rb').read()
    assert sha(raw_take) == tr['sha256'] and len(raw_take) == tr['bytes'], ('the take on disk is not the take its record names', sha(raw_take))
    plate = Image.open(io.BytesIO(raw_take)).convert('RGB')
    irec = json.load(open(os.path.join(HERE, INPUT_RECORD)))
    appr_raw = p11.blob(pw.APPROVED); bx = irec['second']['box']
    assert sha(appr_raw) == irec['second']['the_approved_pictures_sha256']
    second = Image.open(io.BytesIO(appr_raw)).convert('RGB').crop(tuple(bx))
    settings = json.load(open(os.path.join(ROOT, 'src/data/settings.json'))); radius_l = settings['lord_arena_radius_L']['value']
    facts_raw = open(os.path.join(ROOT, FACTS), 'rb').read(); facts = json.loads(facts_raw)
    assert facts['complete'] is True and facts['failed'] is False and facts['captures'], ('the stills\' maker was cut short or failed, or made no capture', facts['complete'], facts['failed'])
    assert facts['playersRide'] is False, 'the facts do not say that the ride is no player\'s'
    for f, h in facts['served'].items():
        assert sha(open(os.path.join(ROOT, f), 'rb').read()) == h, ('a file that drew the stills is not the file on this tree', f)
    levels = dict(facts['flat']); assert set(levels) == {'black', 'dim', 'grey', 'pale', 'white'} and all(v == (v & 0xff) * 0x010101 for v in levels.values()), ('the flat canvases are not the five greys', levels)
    levels = {q: v & 0xff for q, v in levels.items()}; assert levels['black'] == 0 and levels['white'] == 255 and 0 < levels['dim'] < levels['grey'] < levels['pale'] < 255
    proved = fails_first(levels)
    faults = open(os.path.join(HERE, FAULTS), encoding='utf-8').read().strip() if os.path.exists(os.path.join(HERE, FAULTS)) else None
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    first_view = facts['views'][0]['name']; made, blocks = [], []
    for cap in facts['captures']:
        cap = {**cap, 'view_name': cap['viewName']}
        game, out, m, maps = lay(cap, plate, irec, radius_l, levels); made.append(m)
        zoom = f"the ride begun at {m['the_ride_began_at_zoom']}, the view's zoom here {m['the_views_zoom']}, {m['px_a_L']:.2f} px a L"
        head = f"{m['view'].upper()} {m['size'][0]}x{m['size'][1]}, TICK {m['tick']}: " + ', '.join(q.upper() for q in m['shows']) + ' IN THE RING'
        count = (f" Inside the ring's line {m['px_in_a_thousand_off_inside_the_rings_line']} px in a thousand answer by another law"
                 + (': OVER THE BOUND SET ASIDE, see the map under these pictures for where not to judge the flags.' if m['over_the_bound_set_aside'] else ', under the bound.'))
        cut = tuple(m['the_cut'])
        blocks.append((head, [[(f"THE GAME'S OWN GROUND, the whole still ({zoom}).", whole(game), []), (f"TAKE {TAKE} LAID BY SCRIPT inside the ring's line, under all the game drew. NOT APPROVED." + count, whole(out), [])],
                              [(f"THE GAME'S OWN GROUND, 100 percent, about the {m['cut_about']}.", game.crop(cut), []), (f"TAKE {TAKE} LAID BY SCRIPT, the same rows and columns.", out.crop(cut), [])]]))
        if maps:
            blocks[-1][1].append([(f"WHERE NOT TO JUDGE THE FLAGS: the laid picture in grey, the px that answer by another law in one flat colour ({m['px_off_inside_the_rings_line']} px inside the ring's line; a lone px is faint at this size).", maps[0], []),
                                  (f"The same map at 100 percent, the rows and columns of the cut above, px for px: {m['px_off_in_the_cut']} of those px lie here.", maps[1], [])])
        assert (len(blocks[-1][1]) == 3) == m['over_the_bound_set_aside'], ('a capture over the bound without its map, or a map where none is owed', m['view'], m['tick'])
        del game, out, maps
    said = facts['said']
    not_pictured = '; '.join(f"{q['view']}: {', '.join(q['notPictured'])}" for q in said if q['notPictured']) or 'nothing'
    marks_words = ' '.join(
        f"{m['view']}, tick {m['tick']}: " + ('; '.join(
            (f"{r['attack']} ({r['owner']}, {r['phase']}, a {r['shape']}): on the game's own ground {r['off_its_ground_on_the_games_own']} levels off its ground ({r['lighter_than_its_ground_on_the_games_own']:+} lighter), "
             f"on the plate {r['off_its_ground_on_the_plate']} ({r['lighter_than_its_ground_on_the_plate']:+}), over {r['px_measured']} px" if r['px_measured'] else
             f"{r['attack']} ({r['owner']}, {r['phase']}, a {r['shape']}): no px to measure of {r['px_of_the_shape_inside_the_rings_line']} of its shape inside the ring's line") for r in m['marks']) or 'no mark in the ring') + '.'
        for m in made)
    views_words = '; '.join(f"{q['name']} ({'the ride begun at the closest row of the list field_zoom_start_choices, ' + str(facts['theClosestRow']) if q['closer'] else 'the ride begun at the setting field_zoom_start, ' + str(facts['theSettingsStart'])})" for q in facts['views'])
    zooms = sorted({(m['view'], m['the_views_zoom'], m['px_a_L']) for m in made})
    unreached = '; '.join(f"{m['view']} tick {m['tick']}: {m['px_of_them_the_plate_does_not_reach']} of {m['px_inside_the_rings_line']}" for m in made)
    off_words = '; '.join(f"{m['view']} tick {m['tick']}: {m['px_off_inside_the_rings_line']} of {m['px_inside_the_rings_line']}" for m in made)
    over_n = sum(1 for m in made if m['over_the_bound_set_aside'])
    thousand_words = '; '.join(f"{m['view']} tick {m['tick']}: {m['px_in_a_thousand_off_inside_the_rings_line']} ({m['px_off_inside_the_rings_line']} of {m['px_inside_the_rings_line']} px)" + (', OVER THE BOUND, MAPPED' if m['over_the_bound_set_aside'] else '') for m in made)
    assert LEAD.count(str(OFF_MOST)) == 1, 'the bound the lead names is not this script\'s'
    draws_raw = open(os.path.join(ROOT, DRAWS), 'rb').read(); dr = json.loads(draws_raw)
    assert dr['theFactsSha256'] == sha(facts_raw) and dr['exit'] == 0 and dr['notHeld'] == [] and dr['sums'] == dr['toMake']['sums'] and dr['draws'] == dr['toMake']['draws'] and all(r['held'] for r in dr['rows']), 'the draws probe is of other stills, or a row of it was not held'
    said_every_page = ('THE BOUND SET ASIDE BY THE LEAD (fb115): WHERE NOT TO JUDGE THE FLAGS',
                       f"THIS SHEET IS LAID BY A SCRIPT AND IS NO STILL OF THE GAME. The script's own bound (inside the ring's line at most {OFF_MOST} of the px may answer to the flat grounds otherwise than the script reads them) "
                       f"WAS SET ASIDE BY THE LEAD for this one sheet and for nothing else (fb115 of Dec 13, 2026, 7:48 PM MT: \"{LEAD}\"). PX IN A THOUSAND, inside the ring's line, THAT ANSWER BY ANOTHER LAW, a capture: {thousand_words}. "
                       f"{over_n} of {len(made)} captures are over the bound. THE CAUSE IS UNKNOWN: a find, the keeper's row {FIND_ROW}, the scene builder's to answer by a read of his own code (fb115 (5)); not shown to be a fault of the game, since no player sees a flat ground. "
                       "SEEN BY EYE in the crops of the probe that counted them (two captures looked at), not asserted: those px lie where a see-through look of the knight's weapon lies over a danger mark. Under the pictures of each capture over the bound a MAP shows them: THERE THE FLAGS ARE NOT TO BE JUDGED.")
    early_words = '; '.join(f"{m['view']} tick {m['tick']}: {m['px_laid_whose_line_is_at_its_top_before_dim']} of {m['px_laid']}" for m in made)
    under_t = (f"HAND-SET: the ride is no player's (a first ride's start with the level changed, the knight kept alive by the rules' own test switch; from there the rules alone, the knight steered by inputs). "
               f"WORKING pictures, not approved. The ward's take {TAKE}, laid by script under what the game lays on its ground. A look: nothing cut into a piece, no key, nothing in a pack, no file of src. Tree {here}.")
    legend = [('WHAT THIS SHEET IS', f"HAND-SET (tests/sim/cards/outside-rides.list.ts l.7 to l.10: the stills hang on the dev page tests/world/floors/dev/block.ts, which makes its sim outside the app's chain). "
               f"Row O1565: THE LORD'S WARD OF FLAGSTONES, TAKE {TAKE}, the ward's one take for the look sample (the lead's fb113), A WORKING LOOK, NOT APPROVED, shown UNDER WHAT THE GAME ITSELF LAYS ON ITS GROUND in one lord's locked ring: "
               f"a warning (a hazard of the rules in its tell), a strike (a live one) and what lies to be picked up, in these views: {views_words}. THE BODIES AND THE MARKS ARE THE GAME'S OWN, DRAWN BY THE GAME FROM ITS STATE; no body is drawn by this script. "
               "Nothing of the ward is in the game: the game draws no ward, and this sheet decides nothing of how the game would lay one."),
              (f"TAKE {TAKE}'s FAULTS, NAMED BESIDE IT WHEREVER IT IS SHOWN, AND WHAT IS OWED", faults or 'NOT YET WRITTEN.'),
              ('HOW THE STILLS WERE MADE', f"{facts['made']} ({MAKER}; browser {facts['browser']}, {facts['drawing']}; seed {facts['seed']}; the tree it was told {facts['tree']}; the pack's record sha256 {facts['pack']['sha256']}). "
               "At the first tick after the lord's wall had stood at which the rules held, inside the ring's line, a warning, a strike or a thing to be picked up not yet pictured, that ONE state was drawn in seven pairs at the whole tick, the first picture of each pair kept: "
               "with the game's own painter of the ground; with the ground's line laying nothing over a canvas cleared to black, dim, grey, pale and white; and with the game's own painter again, which gave the same bytes as the first (asserted there and here). "
               f"A PROBE AFTER THE SHEET'S FIRST RUN FELL ({dr['made']}): the two states of {dr['view']} (ticks {', '.join(str(t) for t in sorted({r['tick'] for r in dr['rows']}))}) were drawn {dr['draws']} times more, over the game's ground and over the flat grounds, in the stills' order and in others; "
               f"each of the {dr['sums']} pictures it took had the sum of its still: ONE STATE IS ONE PICTURE AT EVERY DRAW. "
               f"Looked for and NOT pictured in the ticks ridden: {not_pictured}."),
              ('HOW THE PLATE IS LAID, by script, nothing painted', f"From the black, the grey and the white still this script reads, a channel a px, how the picture answers to what lies under it (PICK 1 of the script: a straight line, held at the channel's top), "
               f"and lays the plate (assets-src/floor-la1/{tr['file']}, {plate.width}x{plate.height}, sha256 {tr['sha256']}, bytes untouched) under it: brought whole by LANCZOS to the square the first picture of the earlier takes was cut from, at each still's own px a L, "
               f"and read at each px by the still's own view and shake (PICK 2), inside the ring's line alone, {INSIDE_PX} px inside it. Outside the ring's line, and where the plate does not reach, every px is the game's own still. "
               "So a shadow, a warning's wash, a strike, a gem and a body lie on the flags as the game blends them on its own ground. NOT SO: what the game's painter of the ground itself lays inside the ring is gone with the ground; "
               "the ward's end at the stakes is the ring's line itself, a round cut, not a painted edge; the light the game lays over its ground is laid over the plate as over the canvas."),
              ('MEASURED BY THIS SCRIPT', f"ASSERTED: the take is the file its record names; every still is the file the facts name; the files that drew them are this tree's; the ring is the settings' radius, locked; the stills of one state are under one shake; "
               f"THE CHECK OF PICK 1 FAILS WHERE IT MUST (six px under six laws, the sixth a curve the drawing has not: counted off {proved}); every page says what the lead's fb115 (2) asks, and the check of that was first shown a page that does not; "
               f"every capture over the bound has its map and no other has one; inside the ring's line at least {SEEN_LEAST} of the px let the canvas through; where the plate is not laid every px is the game's own; where the game laid nothing over its ground (the px is the canvas's own over black, grey and white) the px is the plate's. "
               f"NOT ASSERTED ANY LONGER, THE BOUND SET ASIDE BY THE LEAD (fb115): px inside the ring's line that answer otherwise than PICK 1 reads them, held against the dim and the pale still by more than {TOL} levels (a view and a tick: {off_words}); "
               f"the bound was at most {OFF_MOST} of them, and {over_n} of {len(made)} captures are over it. "
               f"WRITTEN, NOT ASSERTED: px inside the ring's line that the plate does not reach (the plate was made for the iPad's view and ends below the ring's middle; there the game's own ground stays): {unreached}. "
               f"Px where the plate is laid and where, in a channel, the picture over dim is already what it is over white while over black it is less (PICK 1, NOT HELD: no still holds the slope under dim's level there, "
               f"and a px of the plate darker than dim may show darker than the game would blend it): {early_words}. "
               f"The view's zoom and px a L, a view: {'; '.join(f'{a} {b} ({c:.2f} px a L)' for a, b, c in zooms)}. "
               "NOT MEASURED: whether a mark reads to an eye; a number on the flags; the ward without the ring and at the broken gate; how the game would lay it (no file of src moves before the look sample)."),
              ('HOW FAR EACH MARK STANDS OFF ITS GROUND (PICK 5; WRITTEN, NOT ASSERTED; my own measure, STATED)', marks_words),
              ('SEEN ON THESE PAGES', "Written after the run, by eye, in assets-src/floor-la1/RECIPE.md and in the report's block: this script is run once and cannot hold what its own pages show.")]
    legend.insert(1, said_every_page)
    first_block = ("THE APPROVED PICTURE (key LA1), px untouched: the cut that was passed in to the takes", [[("Approved by Brandon: the bridge, the path of slabs to it and the meadow.", second, [])]])
    blocks = [first_block] + blocks
    # PICK 3: the blocks dealt to pages by what their pictures weigh
    wide = max(sum(p.width for _, p, _ in row) + 14 * (len(row) - 1) for _, rows in blocks for row in rows)
    def legend_b(lg):
        h = p25.p23.lay_legend(None, lg, 0, 0, wide); im = Image.new('RGB', (wide, h), p25.PAPER); p25.p23.lay_legend(ImageDraw.Draw(im), lg, 0, 0, wide); return jpeg_b(im)
    later = [('WHAT THIS PAGE IS', f"HAND-SET. A page of the sheet of the ward's take {TAKE} under what the game lays on its ground (row O1565), A WORKING LOOK, NOT APPROVED. The legend whole stands on page 1."),
             said_every_page,
             (f"TAKE {TAKE}'s FAULTS, NAMED BESIDE IT WHEREVER IT IS SHOWN, AND WHAT IS OWED", faults or 'NOT YET WRITTEN.')]
    # fb115 (2), A FAILING ASSERT FIRST: a page's legend without those words must be refused; then every page's own is held
    assert not says([q for q in later if q is not said_every_page]), 'the check of what every page says does not fail where it must'
    assert says(legend) and says(later), 'a page does not say what the lead\'s fb115 (2) asks of every page'
    weigh = lambda bl: sum(jpeg_b(p) for row in bl[1] for _, p, _ in row)
    room = PAGE_FILL * p25.LIMIT_B; pages = [[]]; load_b = legend_b(legend + [('THIS SHEET IS SEVERAL PAGES', 'x' * 400)]); weights = [[]]
    for bl in blocks:
        b_ = weigh(bl)
        if pages[-1] and load_b + b_ > room: pages.append([]); weights.append([]); load_b = legend_b(later)
        pages[-1].append(bl); weights[-1].append(b_); load_b += b_
    n = len(pages)
    legend.insert(1, (f'THIS SHEET IS {n} PAGE' + ('S' if n > 1 else ''), f"The blocks are dealt to pages in their order by what their pictures weigh (PICK 3 of the script: a page is closed where the next block would carry it over {PAGE_FILL} of the page-maker's limit of {p25.LIMIT_B} B); "
                      "nothing is left off and no picture is made smaller than the block's head says. Each page is weighed whole in the scratch folder before it is written under proof/."))
    title = f"{T}: THE WARD'S TAKE {TAKE} LAID BY SCRIPT UNDER WHAT THE GAME LAYS ON ITS GROUND: A WARNING, A STRIKE AND WHAT LIES TO BE PICKED UP, in every window and at the closer view"
    parts = [(title + (f". PAGE {i + 1} OF {n}" if n > 1 else ''), legend if i == 0 else later, bl, f"{T}, take {TAKE} under the game's own warning, strike and pickup" + (f", page {i + 1} of {n}" if n > 1 else '')) for i, bl in enumerate(pages)]
    numbers = {'sheet': T, 'row': 'O1565', 'tree': here, 'handSet': True, 'playersRide': False, 'takes_made_for_this_sheet': 0, 'the_ward_takes_made': tr['the_ward_takes_made'],
               'the_take': {'take': TAKE, 'kind': tr['kind'], 'file': 'assets-src/floor-la1/' + tr['file'], 'bytes': len(raw_take), 'sha256': tr['sha256'], 'px': list(plate.size), 'record': f'assets-src/floor-la1/prompts/ward take {TAKE}.json'},
               'the_facts': {'file': FACTS, 'sha256': sha(facts_raw), 'made': facts['made'], 'tree_told': facts['tree'], 'served': facts['served'], 'pack': facts['pack'], 'browser': facts['browser'], 'drawing': facts['drawing'],
                             'seed': facts['seed'], 'way': facts['way'], 'flat': facts['flat'], 'views': facts['views'], 'said': said, 'the_closest_row': facts['theClosestRow'], 'the_settings_start': facts['theSettingsStart']},
               'the_approved_picture': {'file': pw.APPROVED, 'sha256': sha(appr_raw), 'cut': bx}, 'the_rings_radius_L': radius_l,
               'the_check_fails_where_it_must': proved, 'captures': made,
               'the_bound_set_aside': {'by': 'the lead, fb115 of Dec 13, 2026, 7:48 PM MT, (1)', 'his_words': LEAD, 'OFF_MOST': OFF_MOST, 'captures_over_it': over_n, 'captures': len(made), 'the_cause': 'UNKNOWN', 'the_keepers_row_for_the_find': FIND_ROW, 'every_page_says': list(MUST_SAY), 'MARK': list(MARK)},
               'the_draws_probe': {'file': DRAWS, 'sha256': sha(draws_raw), 'made': dr['made'], 'sums': dr['sums'], 'draws': dr['draws'], 'not_held': dr['notHeld'], 'exit': dr['exit']},
               'picks': {'TOL': TOL, 'OFF_MOST': OFF_MOST, 'SEEN': SEEN, 'SEEN_LEAST': SEEN_LEAST, 'PAGE_FILL': PAGE_FILL, 'CUT': list(CUT), 'S_LEAST': S_LEAST, 'INSIDE_PX': INSIDE_PX, 'WHOLE_WIDE': WHOLE_WIDE,
                         'the_plates_square': {'from': 'assets-src/floor-la1/' + INPUT_RECORD, **{q: irec['first'][q] for q in ('box_of_the_view', 'the_rings_middle_px', 'px_a_L')}}},
               'pictures_weighed_a_block_a_page_B': weights, 'status': STATUS, 'pages': []}
    return {'under': under_t, 'parts': parts, 'numbers': numbers, 'faults': faults}


def main():
    OUT, scratch = os.environ.get('WARD_FLAGS_OUT') or os.path.join(HERE, 'proof'), os.environ.get('WARD_FLAGS_SCRATCH')
    assert scratch, 'WARD_FLAGS_SCRATCH (an empty folder for the pages weighed first; this script takes nothing out) must be named'
    assert os.path.isdir(scratch) and not os.listdir(scratch), ('WARD_FLAGS_SCRATCH is no folder or is not empty', scratch)
    assert not os.path.exists(os.path.join(OUT, RECORD)), ('the sheet\'s record stands already: this script writes over nothing', RECORD)
    b = build()
    assert b['faults'], 'the list of faults is not written'
    for _, lg, bl, nm in b['parts']:
        assert says(lg), ('a page does not say what the lead\'s fb115 (2) asks of every page', nm)
        pw.fits(bl, lg, nm)
    weighed = {'pages': []}; p35.OUT = scratch                      # weighed in the scratch folder first, as proof_ward.py does
    for t, lg, bl, nm in b['parts']: p35.page(t, b['under'], lg, bl, nm, weighed)
    numbers = b['numbers']; p35.OUT = OUT
    for t, lg, bl, nm in b['parts']: p35.page(t, b['under'], lg, bl, nm, numbers)
    assert [(p['file'], p['bytes']) for p in numbers['pages']] == [(p['file'], p['bytes']) for p in weighed['pages']], 'the pages under proof/ are not the pages weighed'
    with open(os.path.join(OUT, RECORD), 'w') as f: f.write(json.dumps(numbers, indent=1) + '\n')
    print(json.dumps({'pages': numbers['pages'], 'the_check_fails_where_it_must': numbers['the_check_fails_where_it_must'],
                      'captures': [{q: m[q] for q in ('view', 'tick', 'shows', 'px_off_inside_the_rings_line', 'px_inside_the_rings_line', 'px_in_a_thousand_off_inside_the_rings_line', 'over_the_bound_set_aside', 'px_off_in_the_cut', 'px_of_them_the_plate_does_not_reach', 'px_laid_whose_line_is_at_its_top_before_dim', 'marks')} for m in numbers['captures']]}))


if __name__ == '__main__':
    main()
