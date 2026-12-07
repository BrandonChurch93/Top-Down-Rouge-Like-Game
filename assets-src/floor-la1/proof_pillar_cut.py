"""THE PILLARS' REPEAT AND THE PILLAR'S SHADOW, CUT IN: THE PROOF SHEET (the lead's rulings of Dec 7, 2026: 10:39 AM
MT, "proof stills at both phones and with the knight beside a pillar (his shadow and the pillar's together); one still
with a danger mark across the pillar's shadow, the mark's colour MEASURED on the shadow and beside it (the mark must
not be dimmed by it)"; 11:18 AM MT, on the builder's finding that the mark WAS dimmed: the ground's painter lays the
pillars' shadows, "(1) the marks four drawings made anew ... (2) one still with a foe standing in the shadow and one
with the knight in it, at true size"). The game as it draws the pillars on this tree: the pictures b and c with one
bloom toned (offer_pillars.py, cut in by solids.py) and the pillar's shadow at its own width (src/world/floors/look.ts,
PILLAR_SHADOW) laid by the ground's painter (src/world/floors/index.ts, paintGround; solids.ts, pillarShadows), beside
the same state with the shadow at every other solid's width (SOLID_SHADOW, the pillar's own before the ruling), laid
by the dev page.
  python3 assets-src/floor-la1/proof_pillar_cut.py <beside picture b> <beside picture c> <the mark> <the knight on
      the shadow> <a foe on the shadow> "<which main>"
The first two folders are each one run of tests/world/floors/dev/courtyard-still.mjs --windows
phoneUpright,phoneSideways --toward <a pillar> --beside <L> --view data --shadow solids,0; the third is one run
with --mark (its four drawings of one state); the fourth and fifth one run each with --on-shadow knight and
--on-shadow foe (the state in three parts, each with the shadow and with none). Each holds FACTS.json and TREE.txt,
the tree it was made on.
IT PROVES, on the stills (PNG), READ FROM THE DRAWN PICTURE, before a page is written:
  1 the still with the shadow at the other solids' width differs from the game's, only within GROW px of the box of
    a shadow that drawing laid, and is nowhere darker than the game's; the still with no shadow likewise;
  2 the knight and the pillar he stands beside lie whole in the window, and how far apart (the facts' places);
  3 THE MARK: the px the danger mark paints (the whole against the same state with no hazard listed) lie both on the
    pillar's shadow (ground the shadow darkens by SEEN or more where no mark is) and beside it (ground it does not
    darken at all); the mark's mean colour on the shadow and beside it; THE SHADOW LIES UNDER THE MARK: with the
    mark over them the shadow darkens those px in no channel more than with no mark, and in all three channels by
    ONE share of what it darkens the bare ground (within SAME): the share of the ground a see-through mark lets
    through. (A shadow laid OVER the mark darkens the mark's own paint, each channel by its own share: the tree
    before the cure did, MEASURED by this script on 51793e44.)
  4 A BODY ON THE SHADOW: in the middle part of the shadow's oval (CORE of its half sides, where the shadow moves
    every px of bare ground) the px that a body covers are not moved by the shadow at all: the foe's (the px the
    shadow moves with no enemy drawn and does not move in the whole), the knight's (the px near him the shadow
    does not move with no enemy and no solid drawn); and the shadow nowhere lightens a px.
SHEET_DRY=1: a page under out/ of a tree not as committed, named DRY. It writes proof/pillar-cut-sheet.json."""
import json, os, sys
sys.dont_write_bytecode = True

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'walls-la1'))
sys.path.insert(0, HERE)
import proof25 as p25  # noqa: E402
import proof35 as p35  # noqa: E402
import proof_tufts as pt  # noqa: E402
import proof_pillars as pp  # noqa: E402

OFFER = "the pillars' shadow, an offer: "
MARK = 'the mark on the shadow: '
# PICKS of this script's own (a sheet's measure, no number of the game).
PACKS_APART = 0      # of 255: one pack, one ride: two stills lie apart where a channel differs at all
GROW = 8             # px: as on the sheet of the pillar's shadow (the still is drawn half-way between two ticks)
SEEN = 8             # of 255: a px the shadow darkens by this much or more is counted as ON the shadow
MARKED = 8           # of 255: a px the mark moves by this much or more in a channel is counted as a px of the mark
NEAR = 2.0           # the px BESIDE the shadow are sought within this many of the shadow's own box about its middle
SAME = 0.06          # the three channels' shares of the bare ground's darkening lie this near each other where the mark is over the shadow
CORE = 0.8           # of the oval's half sides: the middle part of a shadow, where it moves every px of bare ground
KNIGHT_L = 1.5       # L: the knight's own px are sought this near his place
BODY = 'a body on the shadow: '
ZOOM = 2
RIM = (64, 30)       # px of the still kept beside and over or under a pillar's picture in a close cut
CUT = (560, 460)     # px of the still in a cut at 100 percent
INK = (60, 60, 60)
WINDOW = {'phoneUpright': 'THE UPRIGHT PHONE 1179x2556', 'phoneSideways': 'THE PHONE HELD SIDEWAYS 2556x1179', 'ipad': 'THE iPAD 2048x1536', 'wide': 'THE COMPUTER 1920x1080'}
PHONES = ('phoneUpright', 'phoneSideways')
FAULTS = os.path.join(HERE, 'proof', 'pillar-cut-faults.txt')


def light(a):
    return a[..., 0] * 0.299 + a[..., 1] * 0.587 + a[..., 2] * 0.114


def box_of(sh, px_of, ppl, W, H, k=1.0, grow=GROW):
    X, Y = px_of(sh['x'], sh['y'])
    rx, ry = sh['wL'] * k / 2 * ppl, sh['hL'] * k / 2 * ppl
    return [max(0, int(np.floor(X - rx)) - grow), max(0, int(np.floor(Y - ry)) - grow), min(W, int(np.ceil(X + rx)) + grow), min(H, int(np.ceil(Y + ry)) + grow)]


def picture_box(p, px_of, ppl):
    name = pp.ROWS[p['id'] % len(pp.ROWS)]
    fr, (ax, ay) = pp.FRAMES[name], pp.ANCHOR[name]
    s = fr['wL'] * ppl / (fr['box'][2] - fr['box'][0])
    X, Y = px_of(p['x'], p['y'])
    return name, (X, Y), [X + (fr['box'][0] - ax) * s, Y + (fr['box'][1] - ay) * s, X + (fr['box'][2] - ax) * s, Y + (fr['box'][3] - ay) * s]


def beside(folder, window):
    """One window of a run with the knight beside a pillar: the game's still, the other solids' width and no shadow."""
    facts = json.load(open(os.path.join(ROOT, folder, 'FACTS.json')))
    mine = [s for s in facts['stills'] if s['window'] == window]
    today = [s for s in mine if s['kind'] == pp.KIND]
    offers = {s['file'].rsplit('-shadow-', 1)[1][:-4]: s for s in mine if s['kind'].startswith(OFFER)}
    assert len(today) == 1 and set(offers) == {'solids', '0'} and facts['offer'] is None, (folder, window, sorted(offers))
    t = today[0]
    for s in [t] + list(offers.values()):
        assert pp.sha(s['file']) == s['sha256'], (s['file'], 'the still is not the picture the facts name')
        for k in ('window', 'width', 'height', 'seed', 'level', 'tick', 'view', 'rider'): assert s[k] == t[k], (s['file'], k)
    W, H, v = t['width'], t['height'], t['view']
    ppl = W / v['w']
    px_of = lambda x, y: ((x - v['x']) * ppl + W / 2, (y - v['y']) * ppl + H / 2)
    A = pt.read(t['file'])
    games = offers['solids']['shadow']['today']
    others = offers['solids']['shadow']['wide']
    assert others < games and offers['0']['shadow']['wide'] == 0 and offers['0']['shadow']['today'] == games
    # the pillar he stands beside: the nearest to the knight; both whole in the window
    rider = t['rider']
    p = min(t['pillars'], key=lambda q: (q['x'] - rider['x']) ** 2 + (q['y'] - rider['y']) ** 2)
    name, (X, Y), b = picture_box(p, px_of, ppl)
    assert b[0] >= 0 and b[1] >= 0 and b[2] <= W and b[3] <= H, (folder, window, 'the pillar is not whole in the window', b)
    RX, RY = px_of(rider['x'], rider['y'])
    assert 0 <= RX < W and 0 <= RY < H, (folder, window, 'the knight is not in the window')
    apart_L = float(np.hypot(p['x'] - rider['x'], p['y'] - rider['y']))
    # the shadows as the game's width lays them (the offer of 'solids' laid them narrower by the two widths' share)
    laid = offers['solids']['shadow']['laid']
    k_games = games / others
    near = np.zeros(A.shape[:2], bool)
    ends = {}
    for sh in laid:
        g = box_of(sh, px_of, ppl, W, H, k_games)
        if g[2] > g[0] and g[3] > g[1]: near[g[1]:g[3], g[0]:g[2]] = True
        sx, _ = px_of(sh['x'], sh['y'])
        ends[sh['id']] = {'solids': [sx - sh['wL'] / 2 * ppl, sx + sh['wL'] / 2 * ppl], 'games': [sx - sh['wL'] * k_games / 2 * ppl, sx + sh['wL'] * k_games / 2 * ppl]}
    rows = {}
    for word, o in offers.items():
        B = pt.read(o['file'])
        apart = np.abs(A - B).max(axis=2) > PACKS_APART
        assert apart.any(), (o['file'], 'the still does not differ from the game\'s')
        assert not (apart & ~near).any(), (o['file'], 'the stills differ away from a shadow', int((apart & ~near).sum()))
        d = light(B) - light(A)       # over 0: the game's still is darker there
        assert not (apart & (d < 0)).any(), (o['file'], 'a narrower shadow is darker than the game\'s somewhere')
        rows[word] = {'wide': o['shadow']['wide'], 'file': o['file'], 'sha256': o['sha256'], 'px_that_differ_from_the_games': int(apart.sum()),
                      'the_games_is_darker_by_SEEN_or_more_px': int((apart & (d >= SEEN)).sum()), 'the_games_is_darker_at_most_by_of_255': round(float(d[apart].max()), 1), 'the_games_is_darker_in_the_mean_of_those_px_by_of_255': round(float(d[apart].mean()), 2), 'darker_in_all': float(d[apart].sum()),
                      'still': Image.open(os.path.join(ROOT, o['file'])).convert('RGB')}
    assert rows['0']['darker_in_all'] > rows['solids']['darker_in_all'], (folder, window, 'the game\'s shadow darkens no more against no shadow than against the narrower one')
    got = {'window': window, 'folder': folder, 'the_games_still': t['file'], 'sha256': t['sha256'], 'made': facts['made'], 'seed': t['seed'], 'level': t['level'], 'tick': t['tick'], 'bodies': t['bodies'], 'view': v,
           'px_a_L': round(ppl, 3), 'the_games_width': games, 'the_other_solids_width': others, 'pillar': p['id'], 'picture': name, 'pillar_at_px': [round(X, 1), round(Y, 1)], 'picture_box_px': [round(c) for c in b],
           'knight_at_px': [round(RX, 1), round(RY, 1)], 'knight_from_the_pillars_middle_L': round(apart_L, 3),
           'widths': {w: {k: x for k, x in r.items() if k not in ('still', 'darker_in_all')} for w, r in rows.items()}, 'ends_px': {k: [round(x, 1) for x in e] for k, e in ends[p['id']].items()}}
    return got, Image.open(os.path.join(ROOT, t['file'])).convert('RGB'), rows, ends[p['id']], b, (RX, RY)


def mark(folder):
    """The one state in four drawings: the mark's px on the pillar's shadow and beside it, read from the drawn pictures."""
    facts = json.load(open(os.path.join(ROOT, folder, 'FACTS.json')))
    four = {s['file'].rsplit('-mark-', 1)[1][:-4]: s for s in facts['stills'] if s['kind'].startswith(MARK)}
    assert set(four) == {'whole', 'bare', 'whole-no-shadow', 'bare-no-shadow'} and facts['offer'] is None, (folder, sorted(four))
    t = four['whole']
    door = [s for s in facts['stills'] if s['kind'] == pp.KIND]
    assert len(door) == 1 and door[0]['sha256'] == t['sha256'], 'the whole of the four is not the still through the door'
    for s in four.values():
        assert pp.sha(s['file']) == s['sha256'], (s['file'], 'the still is not the picture the facts name')
        for k in ('window', 'width', 'height', 'seed', 'level', 'tick', 'view', 'rider', 'mark'): assert s[k] == t[k], (s['file'], k)
    W, H, v = t['width'], t['height'], t['view']
    ppl = W / v['w']
    px_of = lambda x, y: ((x - v['x']) * ppl + W / 2, (y - v['y']) * ppl + H / 2)
    Wh, Ba, Wn, Bn = (pt.read(four[k]['file']) for k in ('whole', 'bare', 'whole-no-shadow', 'bare-no-shadow'))
    p = next(q for q in t['pillars'] if q['id'] == t['pillar'])
    name, (X, Y), b = picture_box(p, px_of, ppl)
    sh = next(s for s in t['shadow']['laid'] if s['id'] == p['id'])
    sbox = box_of(sh, px_of, ppl, W, H)
    wide = box_of(sh, px_of, ppl, W, H, NEAR)
    region = np.zeros((H, W), bool); region[wide[1]:wide[3], wide[0]:wide[2]] = True
    # WHAT THE SHADOW DOES TO THE GROUND where no mark is: the bare with no shadow against the bare
    dark = light(Bn) - light(Ba)                       # over 0: the shadow darkens that px
    touched = np.abs(Bn - Ba).max(axis=2) > PACKS_APART
    inbox = np.zeros((H, W), bool); inbox[sbox[1]:sbox[3], sbox[0]:sbox[2]] = True
    on = touched & (dark >= SEEN) & inbox              # ON the pillar's shadow
    off = ~touched & region                            # BESIDE it: the shadow moves nothing there
    # WHAT THE MARK PAINTS: the whole against the bare, with the shadow and without it
    m = np.abs(Wh - Ba).max(axis=2) >= MARKED
    mn = np.abs(Wn - Bn).max(axis=2) >= MARKED
    on_m, off_m = m & mn & on, m & mn & off
    assert on_m.sum() > 0 and off_m.sum() > 0, (folder, 'the mark does not lie both on the shadow and beside it', int(on_m.sum()), int(off_m.sum()))
    mean = lambda a, w: [round(float(c), 1) for c in a[w].mean(axis=0)]
    # THE SHADOW LIES UNDER THE MARK: what it darkens with the mark over it against with no mark, channel by channel
    with_mark = (Wn - Wh)[on_m].mean(axis=0)
    no_mark = (Bn - Ba)[on_m].mean(axis=0)
    assert (no_mark > 0).all() and (with_mark <= no_mark).all(), (folder, 'THE MARK IS DIMMED: the shadow darkens a channel of the mark\'s px more than of the bare ground', with_mark, no_mark)
    shares = with_mark / no_mark
    assert shares.max() - shares.min() <= SAME, (folder, 'THE MARK IS DIMMED: the shadow darkens the channels of the mark\'s px by unlike shares, as a shadow over the mark does', shares)
    more = int((((Wn - Wh) - (Bn - Ba))[on_m].max(axis=1) > 1).sum())
    alike = int((np.abs(Wn - Wh)[on_m].max(axis=1) == 0).sum())
    got = {'folder': folder, 'window': t['window'], 'made': facts['made'], 'seed': t['seed'], 'level': t['level'], 'tick': t['tick'], 'bodies': t['bodies'], 'view': v, 'px_a_L': round(ppl, 3),
           'the_mark_of_the_rules': t['mark'], 'pillar': p['id'], 'picture': name, 'the_games_width': t['shadow']['today'], 'shadow_box_px': sbox,
           'stills': {k: {'file': s['file'], 'sha256': s['sha256']} for k, s in four.items()},
           'px_the_shadow_darkens_by_SEEN_or_more_with_no_mark': int((touched & (dark >= SEEN) & inbox).sum()),
           'px_of_the_mark_on_the_shadow': int(on_m.sum()), 'px_of_the_mark_beside_the_shadow': int(off_m.sum()),
           'the_marks_mean_colour_on_the_shadow_rgb': mean(Wh, on_m), 'the_marks_mean_colour_beside_the_shadow_rgb': mean(Wh, off_m),
           'the_same_px_on_the_shadow_with_no_shadow_laid_rgb': mean(Wn, on_m),
           'the_same_px_with_no_mark_rgb': {'on_the_shadow': mean(Ba, on_m), 'beside': mean(Ba, off_m), 'on_the_shadow_with_no_shadow_laid': mean(Bn, on_m)},
           'with_the_mark_over_them_the_shadow_darkens_those_px_by_rgb_of_255': [round(float(c), 2) for c in with_mark],
           'with_no_mark_the_shadow_darkens_the_same_px_by_rgb_of_255': [round(float(c), 2) for c in no_mark],
           'the_share_of_the_bare_grounds_darkening_left_under_the_mark_rgb': [round(float(c), 3) for c in shares],
           'px_of_the_mark_on_the_shadow_the_shadow_does_not_move_at_all': alike,
           'px_of_the_mark_on_the_shadow_darkened_by_more_than_1_of_255_over_the_bare_ground_in_a_channel': more,
           'the_shadow_darkens_a_px_of_the_mark_by_of_255': round(float((light(Wn) - light(Wh))[on_m].mean()), 2),
           'the_shadow_darkens_the_same_px_with_no_mark_by_of_255': round(float(dark[on_m].mean()), 2),
           'the_mark_moves_a_px_on_the_shadow_by_of_255': round(float(np.abs(Wh - Ba).max(axis=2)[on_m].mean()), 2),
           'the_mark_moves_a_px_beside_the_shadow_by_of_255': round(float(np.abs(Wh - Ba).max(axis=2)[off_m].mean()), 2),
           'the_mark_moves_the_same_px_on_the_shadow_with_no_shadow_laid_by_of_255': round(float(np.abs(Wn - Bn).max(axis=2)[on_m].mean()), 2)}
    ims = {k: Image.open(os.path.join(ROOT, four[k]['file'])).convert('RGB') for k in four}
    sx, _ = px_of(sh['x'], sh['y'])
    return got, ims, [sx - sh['wL'] / 2 * ppl, sx + sh['wL'] / 2 * ppl], b, (on_m, off_m)


def body(folder, who):
    """A body on the shadow: the state in three parts, each with the shadow and with none; the px of the shadow the body covers."""
    facts = json.load(open(os.path.join(ROOT, folder, 'FACTS.json')))
    six = {tuple(s['file'][:-4].rsplit('-part-', 1)[1].split('-', 1)): s for s in facts['stills'] if s['kind'].startswith(BODY)}
    assert set(six) == {(p, w) for p in ('whole', 'pillars', 'bare') for w in ('shadow', 'no-shadow')} and facts['offer'] is None, (folder, sorted(six))
    t = six[('whole', 'shadow')]
    door = [s for s in facts['stills'] if s['kind'] == pp.KIND]
    assert len(door) == 1 and door[0]['sha256'] == t['sha256'], 'the whole of the parts is not the still through the door'
    for s in six.values():
        assert pp.sha(s['file']) == s['sha256'], (s['file'], 'the still is not the picture the facts name')
        for k in ('window', 'width', 'height', 'seed', 'level', 'tick', 'view', 'rider', 'onShadow'): assert s[k] == t[k], (s['file'], k)
    W, H, v = t['width'], t['height'], t['view']
    ppl = W / v['w']
    px_of = lambda x, y: ((x - v['x']) * ppl + W / 2, (y - v['y']) * ppl + H / 2)
    o = t['onShadow']
    assert o['whole'] and (o['knight'] if who == 'knight' else (len(o['foes']) > 0 and not o['knight'])), (folder, who, 'the facts name no such body on the shadow')
    p = next(q for q in t['pillars'] if q['id'] == o['pillar'])
    name, (X, Y), b = picture_box(p, px_of, ppl)
    yy, xx = np.mgrid[0:H, 0:W]
    far = np.hypot((xx - X) / (o['rx'] * ppl), (yy - Y) / (o['ry'] * ppl))
    core = far <= CORE
    moved, darker = {}, {}
    for part in ('whole', 'pillars', 'bare'):
        A, B = pt.read(six[(part, 'shadow')]['file']), pt.read(six[(part, 'no-shadow')]['file'])
        moved[part] = np.abs(A - B).max(axis=2) > PACKS_APART
        assert moved[part].any() and not (moved[part] & (light(B) - light(A) < 0)).any(), (folder, part, 'the shadow lightens a px, or moves none')
    assert not (moved['whole'] & ~moved['bare']).any(), (folder, 'the shadow moves a px of the whole that it does not move on the bare field')
    if who == 'foe':
        feet = [px_of(f['x'], f['y']) for f in o['foes']]
        at = min(f['at'] for f in o['foes'])
        assert not (core & ~moved['bare']).any(), (folder, 'the shadow does not move every px of its middle part on the bare field')
        covered = core & moved['pillars'] & ~moved['whole']                     # the foes cover them, and there the shadow moves nothing
    else:
        feet = [px_of(t['rider']['x'], t['rider']['y'])]
        at = o['knightAt']
        near = np.hypot(xx - feet[0][0], yy - feet[0][1]) <= KNIGHT_L * ppl
        covered = core & near & ~moved['bare']                                  # nothing but the knight is drawn over the bare field there
    assert covered.sum() > 0, (folder, who, 'no px of the shadow\'s middle part is covered by the body')
    assert not (covered & moved['whole']).any()
    got = {'folder': folder, 'who': who, 'window': t['window'], 'made': facts['made'], 'seed': t['seed'], 'level': t['level'], 'tick': t['tick'], 'bodies': t['bodies'], 'view': v, 'px_a_L': round(ppl, 3),
           'pillar': p['id'], 'picture': name, 'the_shadows_half_sides_L': [o['rx'], o['ry']], 'the_feet_must_stand_within_of_the_half_sides': o['inner'],
           'the_feet_stand_at_of_the_ovals_half_sides_from_its_middle': round(at, 3), 'the_feet_px': [[round(c, 1) for c in f] for f in feet],
           'stills': {'-'.join(k): {'file': s['file'], 'sha256': s['sha256']} for k, s in six.items()},
           'px_of_the_shadows_middle_part': int(core.sum()),
           'of_them_moved_by_the_shadow': {part: int((core & moved[part]).sum()) for part in moved},
           'px_of_the_shadows_middle_part_the_body_covers_not_moved_by_the_shadow': int(covered.sum()),
           'px_the_shadow_moves_in_the_whole': int(moved['whole'].sum())}
    ims = {k: Image.open(os.path.join(ROOT, six[(k, w)]['file'])).convert('RGB') for k, w in (('whole', 'shadow'),)}
    ims['none'] = Image.open(os.path.join(ROOT, six[('whole', 'no-shadow')]['file'])).convert('RGB')
    sx = X
    return got, ims, [sx - o['rx'] * ppl, sx + o['rx'] * ppl], b, feet, (covered, core & moved['whole'])


def ticks_at(ends, box, zoom=1):
    cols = [round((e - box[0]) * zoom) for e in ends if box[0] <= e < box[2]]
    return [(cols, INK, False)] if cols else []


def main():
    if len(sys.argv) != 7: sys.exit(__doc__)
    dirs = [os.path.relpath(os.path.abspath(a), ROOT) for a in sys.argv[1:6]]
    main_words = sys.argv[6]
    dry = bool(os.environ.get('SHEET_DRY'))
    trees = {open(os.path.join(ROOT, d, 'TREE.txt')).read().strip() for d in dirs}
    assert len(trees) == 1, ('the stills are not of one tree', trees)
    tree = trees.pop()
    head = p25.git('rev-parse', 'HEAD').stdout.strip()
    if not dry:
        assert p25.git('status', '--porcelain').stdout.strip() == '', 'the tree is not as committed'
        apart_files = p25.git('diff', '--name-only', tree, head).stdout.split('\n')
        own = {'assets-src/floor-la1/proof_pillar_cut.py', 'assets-src/floor-la1/proof/pillar-cut-faults.txt', 'assets-src/floor-la1/RECIPE.md', 'work/reports/floors_builder.md', ''}
        assert set(apart_files) <= own, ('the stills are of a tree that differs from this one by more than this script, its faults, the recipe and the report', apart_files)
    got = [(letter, beside(d, w)) for d, letter in zip(dirs[:2], ('b', 'c')) for w in PHONES]
    for letter, g in got: assert g[0]['picture'][-1] == letter, (g[0]['folder'], g[0]['picture'], 'not the picture the folder is for')
    mk = mark(dirs[2])
    bodies = [body(dirs[3], 'knight'), body(dirs[4], 'foe')]
    start = p25.setting('field_zoom_start')
    games, others = got[0][1][0]['the_games_width'], got[0][1][0]['the_other_solids_width']
    assert all(g[0]['the_games_width'] == games and g[0]['the_other_solids_width'] == others for _, g in got) and mk[0]['the_games_width'] == games
    solids = json.load(open(os.path.join(ROOT, 'src/world/floors/solids.json')))
    toned = [f"picture {r['frame'][-1]} the {r['bloom']} ({r['px']} px of its file)" for r in solids['blooms'] if not r['kept']]
    numbers = {'made': 'python3 assets-src/floor-la1/proof_pillar_cut.py ' + ' '.join(dirs + [json.dumps(main_words)]), 'dry': dry, 'the_tree_of_the_stills': tree, 'the_tree_of_this_script': head, 'main': main_words,
               'PACKS_APART_of_255': PACKS_APART, 'GROW_px': GROW, 'SEEN_of_255': SEEN, 'MARKED_of_255': MARKED, 'NEAR': NEAR, 'SAME': SAME, 'CORE': CORE, 'KNIGHT_L': KNIGHT_L, 'beside': [g[0] for _, g in got], 'the_mark': mk[0], 'a_body_on_the_shadow': [x[0] for x in bodies], 'the_blooms_of_solids_json': solids['blooms'], 'pages': []}
    faults = open(FAULTS).read().strip().split('\n')
    line = pt.line_of('src/world/floors/look.ts', 'export const PILLAR_SHADOW')
    line_s = pt.line_of('src/world/floors/look.ts', 'export const SOLID_SHADOW')
    title = f"Dusk Knight - Working - The pillars' repeat and the pillar's own shadow cut in, the knight beside a pillar at both phones, a danger mark across the shadow, LA1.3, {main_words}" + (' DRY' if dry else '')
    under = ("WORKING pictures, not approved: what Brandon has not seen is not approved. Generated pictures are in the game by Partner's ruling of Dec 4, 2026. "
             "Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.")
    m = mk[0]

    def proved(g):
        f = g[0]
        s, n = f['widths']['solids'], f['widths']['0']
        return (f"{WINDOW[f['window']]}, pillar {f['pillar']} (picture {f['picture'][-1]}), tick {f['tick']}, {f['px_a_L']} px a L, the knight {f['knight_from_the_pillars_middle_L']} L from the pillar's middle, both whole in the window: "
                f"against the width {others} the game's still differs in {s['px_that_differ_from_the_games']:,} px, each darker in the game's (by {s['the_games_is_darker_at_most_by_of_255']} of 255 at the most; {s['the_games_is_darker_by_SEEN_or_more_px']:,} by {SEEN} or more); "
                f"against no shadow in {n['px_that_differ_from_the_games']:,} px (by {n['the_games_is_darker_at_most_by_of_255']} at the most; {n['the_games_is_darker_by_SEEN_or_more_px']:,} by {SEEN} or more); every such px within {GROW} px of a shadow's box.")

    mark_said = (f"THE MARK ({WINDOW[m['window']]}, tick {m['tick']}, the rules' hazard \"{m['the_mark_of_the_rules']['attack']}\", a {m['the_mark_of_the_rules']['kind']}, {round(m['the_mark_of_the_rules']['tellShare'] * 100)} percent of its tell as this ride saw it): "
                 f"{m['px_of_the_mark_on_the_shadow']:,} px of the mark lie ON the shadow of pillar {m['pillar']} and {m['px_of_the_mark_beside_the_shadow']:,} BESIDE it (within {NEAR} of the shadow's box). "
                 f"THE MARK'S MEAN COLOUR on the shadow rgb {m['the_marks_mean_colour_on_the_shadow_rgb']}, beside it rgb {m['the_marks_mean_colour_beside_the_shadow_rgb']}; the same px on the shadow with no shadow laid rgb {m['the_same_px_on_the_shadow_with_no_shadow_laid_rgb']}. "
                 f"THE SHADOW LIES UNDER THE MARK (asserted): with the mark over them the shadow darkens those px by rgb {m['with_the_mark_over_them_the_shadow_darkens_those_px_by_rgb_of_255']} of 255 in the mean, with no mark by rgb {m['with_no_mark_the_shadow_darkens_the_same_px_by_rgb_of_255']}: "
                 f"in no channel more, and in all three by one share of the bare ground's darkening ({m['the_share_of_the_bare_grounds_darkening_left_under_the_mark_rgb']}, within {SAME}): the share of the ground this see-through mark lets through. "
                 f"SO THE MARK'S OWN PAINT IS NOT DIMMED, AND THE PX ARE NOT ALIKE WITH THE SHADOW AND WITHOUT IT: the ground shows through the mark's fill, its shadow with it, as its grass does; {m['px_of_the_mark_on_the_shadow_the_shadow_does_not_move_at_all']:,} of those px the shadow does not move at all (where the mark's paint is whole); "
                 f"in {m['px_of_the_mark_on_the_shadow_darkened_by_more_than_1_of_255_over_the_bare_ground_in_a_channel']:,} px a channel is darkened by more than 1 of 255 over the bare ground's (why I have not read: UNKNOWN). "
                 f"THE MARK MOVES A PX by {m['the_mark_moves_a_px_on_the_shadow_by_of_255']} of 255 on the shadow, {m['the_mark_moves_a_px_beside_the_shadow_by_of_255']} beside it, and {m['the_mark_moves_the_same_px_on_the_shadow_with_no_shadow_laid_by_of_255']} on the same px with no shadow laid (the largest channel, in the mean). "
                 "BEFORE THE CURE (the tree 51793e44, the shadow laid by the pillar's own painter among the bodies, MEASURED by this script's dry run there): the shadow darkened a px of the mark by 14.43 of 255 and the same px with no mark by 17.14.")

    def stood(x):
        f = x[0]
        who = 'THE KNIGHT' if f['who'] == 'knight' else 'A FOE'
        return (f"{who} ON THE SHADOW ({WINDOW[f['window']]}, pillar {f['pillar']}, tick {f['tick']}): the feet stand {f['the_feet_stand_at_of_the_ovals_half_sides_from_its_middle']} of the oval's half sides from its middle (the facts' places; the way asks {f['the_feet_must_stand_within_of_the_half_sides']} or nearer); "
                f"of the {f['px_of_the_shadows_middle_part']:,} px of the shadow's middle part (within {CORE} of its half sides) the shadow moves {f['of_them_moved_by_the_shadow']['bare']:,} with no enemy and no solid drawn, {f['of_them_moved_by_the_shadow']['pillars']:,} with no enemy drawn and {f['of_them_moved_by_the_shadow']['whole']:,} in the whole; "
                f"{f['px_of_the_shadows_middle_part_the_body_covers_not_moved_by_the_shadow']:,} px of it are covered by {'the knight or what he swings (sought within ' + str(KNIGHT_L) + ' L of his place)' if f['who'] == 'knight' else 'the foes'} and there the shadow moves nothing; it lightens no px anywhere.")

    legend = [
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), THE LEAD\'S FAULTS THAT STAY FIRST', ' '.join(faults)),
        ('WHAT THIS IS',
         "THE LEAD'S RULING of Dec 7, 2026, 10:39 AM MT, CUT IN on this tree: (1) the pillars' repeat: \"YES, cut the offer in as it is\"; (2) the pillar's shadow: \"YES, width 1.9 for the pillar alone, a value of its own in src/world/floors/look.ts, red first, a WORKING PICK\"; \"The fallen block and the pikes keep 1.15.\" AND HIS RULING of 11:18 AM MT on my finding that the mark was dimmed: \"The grounds painter lays the eight pillars shadows flat with the ground, the pillars painter lays none; the shadow then lies under every mark and every body\" (src/world/floors/index.ts, paintGround; solids.ts, pillarShadows). "
         f"THE PILLAR'S WIDTH is src/world/floors/look.ts l.{line}, PILLAR_SHADOW.wide = {games} of the pillar's body: THE BUILD'S PICK (the plan gives a contact shadow for the rider alone, game-plan/BALANCE-feel.md l.216, and no width for a pillar); every other solid keeps l.{line_s}, SOLID_SHADOW.wide = {others}. "
         f"THE REPEAT: {'; '.join(toned)} toned to the leaves beside it by script; picture a keeps both blooms. "
         f"EVERY STILL IS AT THE CLOSER START (the tick, the px a L and the bodies of each are in the proved lines below and in the numbers). EACH ROW OF THE PHONES: left, THE SAME STATE WITH THE SHADOW AT {others}, as the pillar stood before the ruling, laid by the dev page; right, THE GAME ON THIS TREE. Cuts at 100 percent are the still's own px, not scaled; the close cuts are each px of the still twice, not smoothed. PAGE 3: the mark. PAGE 4: a foe and the knight with their feet on the shadow, beside the same state with no pillar's shadow laid."),
        ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT',
         "NO TAKE WAS MADE FOR THIS SHEET OR FOR THE CUT. THE TONED BLOOMS ARE BY SCRIPT (assets-src/floor-la1/offer_pillars.py, run by solids.py from make.py): the px of a bloom's colour moved to the leaves' own colour of that picture, no alpha, size or anchor moved. "
         f"THE NARROWER SHADOW OF THE LEFT PANELS IS BY CODE on the dev page (tests/world/floors/dev/courtyard.ts, pngShadow): the game's own painter of the ground, run with a sink that hands every call on as it is but the shadow's, whose two sides it lays at {others} over {games}, or not at all for a panel with no shadow laid. "
         "THE SHADOW'S PICTURE is the common pack's soft shadow, another part's (body-common/shadow, the bodies'; how it was made I have not read: UNKNOWN to me). "
         "THE THREE PICTURES OF THE PILLAR are cut by script (make.py through solids.py) from ONE TAKE, generated: original/solid_pillar_sheet_t2.png, model gpt_image_2_6_flare, the tool's bytes untouched; pillar sheet takes 2 made, 1 in use; pillar reference 1 made, 1 in use. "
         "THE GROUND, THE FLOWERS AND STONES OF THE FIELD are cut by script from takes, generated: " + '; '.join(f'{k}: {v}' for k, v in pt.MODELS.items()) + '. Takes made and in use before: ' + pt.TAKES
         + '. The knight, the bodies and the danger mark are of other parts, drawn by the build\'s own scene.'),
        ('THE TREE AND THE RIDES',
         f"THE STILLS WERE MADE ON THE TREE {tree} ({main_words}, merged under it); this script ran on {head}" + (', NOT AS COMMITTED (a dry page)' if dry else ', as committed') + '; the two differ by this script, its list of faults, the recipe and my report at most (asserted). '
         f"The dev page's own rides of the real rules by inputs alone, seed {got[0][1][0]['seed']} (no committed replay; no stored ride was recorded or played): toward a pillar until the knight stands beside it; for the mark, a ring by pillar {m['pillar']} until an enemy's hazard in its tell lies on the shadow and beside it; for the bodies, the knight's way onto the shadow from beside the pillar, and the crowd's ring until a foe's feet stand on it (tests/world/floors/dev/courtyard-on-shadow.json; tests/world/floors/pillar-shadow.test.ts holds both rides). "
         f"The field starts at the closer start (field_zoom_start {start} of src/data/settings.json, read). assets-src/ packed by the game's own packer under out/ and entered through the app's door; the build's own scene and painters, no interface; "
         "each still drawn by the page's own scene half-way between two ticks, not window.game.draw(); after the other drawings the whole was drawn once more and was the game's still to the byte."),
        ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG), READ FROM THE DRAWN PICTURE',
         'THE TWO PANELS OF EACH ROW DIFFER, ONLY AT A SHADOW, AND THE GAME\'S IS NOWHERE LIGHTER. ' + ' '.join(proved(g) for _, g in got) + ' ' + mark_said
         + f" ON the shadow: a px the shadow darkens by {SEEN} of 255 or more where no hazard is listed; BESIDE: a px the shadow does not move at all; a px OF THE MARK: one the hazard's drawing moves by {MARKED} of 255 or more in a channel, with the shadow and without it. These are this script's own words for its measure, not a measure of seeing. " + ' '.join(stood(x) for x in bodies)
         + " A BODY'S FEET STAND ON THE SHADOW'S TWO ENDS ALONE: the pillar's own round of the rules keeps every body off the oval's middle (read from the facts' places, not asserted)."),
        ('THE MARGIN', f"THE TICKS OVER A PANEL stand at the two ends of the pillar's shadow as that panel's drawing laid it (left: at the width {others}; right, in the mark's panels and on page 4: at {games}), DARK GREY. A panel with no tick: the shadow's ends lie past the cut."),
        ('NOT ON THIS SHEET', "THE PACK: the game's own packer under out/ made the pack of these stills; the pack the game loads is the sheets builder's, on the lead's word. THE iPAD AND THE COMPUTER: on the two sheets the lead ruled on (691864c9, 1e1ef7c4)."),
    ]
    p35.OUT = os.path.join(ROOT, 'out', 'work', 'floors', 'pillar-cut-sheet') if dry else os.path.join(HERE, 'proof')
    os.makedirs(p35.OUT, exist_ok=True)
    for old in os.listdir(p35.OUT):
        if "pillar's own shadow cut in" in old: os.remove(os.path.join(p35.OUT, old))
    blocks, blocks2, cuts = [], [], []
    for letter, (f, today, rows, ends, b, (RX, RY)) in got:
        W, H = today.size
        cx = min(max((b[0] + b[2]) / 2, RX - CUT[0] / 2 + 60), RX + CUT[0] / 2 - 60)      # the knight stays in the cut
        cy = min(max((b[1] + b[3]) / 2, RY - CUT[1] / 2 + 60), RY + CUT[1] / 2 - 60)
        box = pp.cut_about(W, H, (cx + RX) / 2, (cy + RY) / 2, *CUT)
        assert box[0] <= RX < box[2] and box[1] <= RY < box[3] and box[0] <= b[0] and b[2] <= box[2] and box[1] <= b[1] and b[3] <= box[3], (f['folder'], f['window'], 'the cut does not hold the knight and the pillar', box, b, (RX, RY))
        cb = (max(0, round(b[0]) - RIM[0]), max(0, round(b[1]) - RIM[1]), min(W, round(b[2]) + RIM[0]), min(H, round(b[3]) + RIM[1]))
        big = lambda im: im.crop(cb).resize(((cb[2] - cb[0]) * ZOOM, (cb[3] - cb[1]) * ZOOM), Image.NEAREST)
        before = rows['solids']['still']
        whole = [(f"THE SHADOW AT {others}, as before the ruling (by the dev page), at 100 percent", before.crop(box), ticks_at(ends['solids'], box)),
                 (f"THE GAME ON THIS TREE: the shadow at {games}, pillar {f['pillar']} (picture {letter}), at 100 percent", today.crop(box), ticks_at(ends['games'], box))]
        close = [(f"THE SHADOW AT {others}, {ZOOM}00 percent", big(before), ticks_at(ends['solids'], cb, ZOOM)),
                 (f"THE GAME ON THIS TREE, {ZOOM}00 percent", big(today), ticks_at(ends['games'], cb, ZOOM))]
        cuts.append({'window': f['window'], 'pillar': f['pillar'], 'cut_px': list(box), 'close_cut_px': list(cb)})
        (blocks if letter == 'b' else blocks2).append((f"{WINDOW[f['window']]}: THE KNIGHT BESIDE pillar {f['pillar']} (picture {letter})", [whole, close]))
    f, ims, ends, b, (on_m, off_m) = mk
    W, H = ims['whole'].size
    s = f['shadow_box_px']
    box = pp.cut_about(W, H, (s[0] + s[2]) / 2, (b[1] + s[3]) / 2, *CUT)
    cb = (max(0, round(b[0]) - RIM[0]), max(0, round(b[1]) - RIM[1]), min(W, round(b[2]) + RIM[0]), min(H, round(b[3]) + RIM[1]))
    big = lambda im: im.crop(cb).resize(((cb[2] - cb[0]) * ZOOM, (cb[3] - cb[1]) * ZOOM), Image.NEAREST)
    where = np.zeros((H, W, 3), np.uint8); where[...] = 40
    where[on_m] = (255, 255, 255); where[off_m] = (150, 150, 150)
    where = Image.fromarray(where)
    blocksm = []
    blocksm.append((f"{WINDOW[f['window']].rsplit(' ', 1)[0]}: A DANGER MARK ACROSS THE SHADOW OF pillar {f['pillar']} (picture {f['picture'][-1]})",
                   [[("THE GAME ON THIS TREE: the mark over the pillar's shadow, at 100 percent", ims['whole'].crop(box), ticks_at(ends, box)),
                     ("THE SAME STATE WITH NO HAZARD LISTED (no mark), at 100 percent", ims['bare'].crop(box), ticks_at(ends, box))],
                    [(f"THE GAME ON THIS TREE, {ZOOM}00 percent", big(ims['whole']), ticks_at(ends, cb, ZOOM)),
                     (f"THE SAME WITH NO PILLAR'S SHADOW LAID, {ZOOM}00 percent", big(ims['whole-no-shadow']), ticks_at(ends, cb, ZOOM))],
                    [("WHERE THE MEASURE READ THE MARK: WHITE on the shadow, GREY beside it (a map by this script, at 100 percent)", where.crop(box), ticks_at(ends, box))]]))
    cuts.append({'window': f['window'], 'pillar': f['pillar'], 'the_mark': True, 'cut_px': list(box), 'close_cut_px': list(cb)})
    blocks3 = []
    for f, ims, ends, b, feet, (covered, shown) in bodies:
        W, H = ims['whole'].size
        fx, fy = feet[0]
        box = pp.cut_about(W, H, ((b[0] + b[2]) / 2 + fx) / 2, ((b[1] + b[3]) / 2 + fy) / 2, *CUT)
        assert box[0] <= fx < box[2] and box[1] <= fy < box[3] and box[0] <= b[0] and b[2] <= box[2] and box[1] <= b[1] and b[3] <= box[3], (f['folder'], 'the cut does not hold the body and the pillar', box, b, feet)
        cb = (max(0, round(min(b[0], ends[0])) - RIM[0]), max(0, round(b[1]) - RIM[1]), min(W, round(max(b[2], ends[1])) + RIM[0]), min(H, round(b[3]) + RIM[1]))
        big = lambda im: im.crop(cb).resize(((cb[2] - cb[0]) * ZOOM, (cb[3] - cb[1]) * ZOOM), Image.NEAREST)
        where = np.zeros((H, W, 3), np.uint8); where[...] = 40
        where[shown] = (150, 150, 150); where[covered] = (255, 255, 255)
        where = Image.fromarray(where)
        who = 'THE KNIGHT' if f['who'] == 'knight' else 'A FOE'
        blocks3.append((f"{WINDOW[f['window']]}: {who} WITH THE FEET ON THE SHADOW OF pillar {f['pillar']} (picture {f['picture'][-1]})",
                        [[("THE GAME ON THIS TREE: the shadow under the body, at 100 percent", ims['whole'].crop(box), ticks_at(ends, box)),
                          ("THE SAME STATE WITH NO PILLAR'S SHADOW LAID, at 100 percent", ims['none'].crop(box), ticks_at(ends, box))],
                         [(f"THE GAME ON THIS TREE, {ZOOM}00 percent", big(ims['whole']), ticks_at(ends, cb, ZOOM)),
                          (f"THE SAME WITH NO PILLAR'S SHADOW LAID, {ZOOM}00 percent", big(ims['none']), ticks_at(ends, cb, ZOOM))],
                         [("THE SHADOW'S MIDDLE PART: GREY where the shadow shows in the whole, WHITE where the body covers it and is not darkened (a map by this script, at 100 percent)", where.crop(box), ticks_at(ends, box))]]))
        cuts.append({'window': f['window'], 'pillar': f['pillar'], 'who': f['who'], 'cut_px': list(box), 'close_cut_px': list(cb)})
    for bl in (blocks, blocks2, blocksm, blocks3):
        text_w = max(sum(im.size[0] for _, im, _ in row) + 14 * (len(row) - 1) for _, rows in bl for row in rows)  # the page's own width between its margins (proof35.page)
        for heading, _ in bl:
            assert p25.font(23, True).getlength(heading) <= text_w, ('a heading is wider than its page and would be cut', heading, text_w)
    for n, (what, bl) in enumerate((('picture b', blocks), ('picture c', blocks2), ('the mark', blocksm), ('a foe and the knight on the shadow', blocks3)), 1):
        name = title.replace(', LA1.3,', f', LA1.3, page {n} of 4, {what},')
        p35.page(name, under, legend, bl, name, numbers)
    numbers['the_panels_cuts'] = cuts
    json.dump(numbers, open(os.path.join(p35.OUT, 'pillar-cut-sheet.json'), 'w'), indent=1)
    for _, g in got: print(proved(g))
    print(mark_said)
    for x in bodies: print(stood(x))


if __name__ == '__main__':
    main()
