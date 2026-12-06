#!/usr/bin/env python3
"""The Brigand Quarrelmaster's STRONGER FORM (EN9-2, the doubled crossbow; the card, game-plan/boss-cards/
LA1-borderland-keep.md l.48 and l.70): its look and its set at the game's size on land 1's painted floor beside his
approved pictures.

Run: python3 assets-src/body-la1-brigand-quarrelmaster/stronger-sheet.py <still> <px a L> <top strip's share> <the still in words> <the takes in words>
(after cut-keys.py, cut-layers.py, turn-crank.py, make-part.py and derive.py)

Two sheets of the wide window:
  THE LOOK AND THE AIMS   row 1: the approved EN4-2, his plain form braced at a level aim, the approved EN9-2, his
                          stronger form braced at a level aim; row 2: the stronger form braced, its bow at five aims
  THE CRANK AND THE WHOLE KEYS   row 1: the crank's four pictures at rest; row 2: the Reload's two keys and the
                          death's three, the doubled bow painted in them
Each row at 100 percent on the palest and on the darkest clean cut of the still's floor, then at 300 percent (nearest
pixel) on the palest.

The figures are laid by this script and not drawn by the game, with the game's own numbers: the frames and anchors of
part.json, the baked edges of edge/, and the layers' numbers of src/world/bodies/big/layers.json as bowAt of
src/world/bodies/big/layered.ts reads them (the picture of an aim, its turn about the shoulder, the eased move past
the hand-over; the hood over a level bow). No shadow. The floor is the game's own pixels. PROVED before a sheet is
written: the plain form and the stronger differ; no two cells of a row are one picture; every cell differs from its
bare floor. Reads no clock and no random number; no number of the game is typed.
"""
import hashlib, importlib.util, json, math, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
import sheet as S   # noqa: E402

_spec = importlib.util.spec_from_file_location('first_sheet', os.path.join(HERE, 'first-sheet.py'))
FS = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(FS)


def whole_part(home):
    """part.json with the frames and the sets of further.json after its own (the stronger form's, which the game's
    packer does not read: make-part.py; src/world/bodies/big/whole-part.mjs reads the two files the same way)."""
    part = json.load(open(os.path.join(home, 'part.json')))
    aside = os.path.join(home, 'further.json')
    if os.path.exists(aside):
        more = json.load(open(aside))
        part['frames'] = part['frames'] + more['frames']
        part['looks'][0]['sets'] = {**part['looks'][0]['sets'], **more['sets']}
    return part


STILL, PX_L, TOP, WORDS, TAKES = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), sys.argv[4], sys.argv[5]
PART = whole_part(HERE)
ROW = json.load(open(os.path.join(ROOT, 'src/world/bodies/big/layers.json')))['parts'][os.path.basename(HERE)]
KEYS = json.load(open(os.path.join(HERE, 'keys.json')))
FRAMES = {f['name']: f for f in PART['frames']}
PART_PX_L = PART['size']['px'] / PART['size']['L']
APPROVED = {'EN4-2': 'passed-in/EN4-2-crop-alpha.png', 'EN9-2': 'passed-in/EN9-2-crop-alpha.png'}
HOOD_SHARE = KEYS['hoodScale']['share']
CELL_W, CELL_H, FOOT_X, FOOT_Y = 1.9, 1.7, 0.38, 0.9   # a cell in drawn lengths, and where the feet stand in it
ZOOM, BRACE, HOOD, DOWN = 3, 'brace-1', 'hood-1', {'plain': 'bowdown-1', 'stronger': 'dreadbowdown-1'}
AIMS = (-45, 0, None, 60, 90)   # the sheet's own asking, degrees down the screen above 0; None: the rest's low aim of layers.json


def frame(name):
    return Image.open(os.path.join(HERE, FRAMES[name]['file'])).convert('RGBA')


def turned(p, a):
    c, s = math.cos(a), math.sin(a)
    return (p[0] * c - p[1] * s, p[0] * s + p[1] * c)


def bow_at(form, rad, turn):
    """bowAt of layered.ts: the frame of an aim, how far it is turned from its painting, and its eased move in L."""
    f = ROW if form == 'plain' else ROW['stronger']
    hand, ease = ROW['handOverRad'], ROW['easeRad']
    if rad <= hand:
        n = len(f['crankTurn'])
        return f['crankTurn'][min(int((turn - math.floor(turn)) * n), n - 1)], rad - f['level']['paintedRad'], (0.0, 0.0)
    lm = turned(f['level']['mouthL'], hand - f['level']['paintedRad'])
    dm = turned(f['down']['mouthL'], hand - f['down']['paintedRad'])
    left = min(max(1 - (rad - hand) / ease, 0), 1) if ease > 0 else 0
    return DOWN[form], rad - f['down']['paintedRad'], ((lm[0] - dm[0]) * left, (lm[1] - dm[1]) * left)


def over(base, name, at=None, rot=0.0):
    """`base` with the frame `name` and its edge over it; a layer is turned about its anchor and its anchor laid at `at`."""
    for n in (name, 'edge-' + name):
        im = frame(n)
        if at is not None:
            ax, ay = FRAMES[n]['anchor']
            im = im.rotate(-math.degrees(rot), resample=Image.BICUBIC, center=(ax, ay))
            moved = Image.new('RGBA', im.size, (0, 0, 0, 0))
            moved.paste(im, (round(at[0] - ax), round(at[1] - ay)))
            im = moved
        base = Image.alpha_composite(base, im)
    return base


def man(form, body, rad=None, turn=0.0):
    """The man as the painter lays him: a body key and its edge; over it, where `rad` is said, the form's bow at that
    aim, hung on the key's shoulder; over a level bow on the braced stance, the hood."""
    cv = KEYS['canvas']
    out = over(Image.new('RGBA', (cv['width'], cv['height']), (0, 0, 0, 0)), body)
    if rad is None:
        return out
    name, rot, (dx, dy) = bow_at(form, rad, turn)
    move = ROW['keys'].get(body, [0, 0])
    at = (cv['footX'] + (ROW['pivotL'][0] + move[0] + dx) * PART_PX_L, cv['footY'] + (ROW['pivotL'][1] + move[1] + dy) * PART_PX_L)
    out = over(out, name, at, rot)
    if body == BRACE and name not in DOWN.values():
        out = over(out, HOOD)
    return out


def hood_top(alpha):
    left = alpha[:, :int(alpha.shape[1] * HOOD_SHARE)] > 24
    return int(np.where(left.any(axis=1))[0][0])


def approved_at(name, want):
    """The approved figure with its hood's top to its boots at `want` px (on EN4-2 that is its whole painted height)."""
    ref = S.trimmed(Image.open(os.path.join(HERE, APPROVED[name])))
    k = want / (ref.height - hood_top(np.asarray(ref)[..., 3]))
    fig = ref.resize((max(1, round(ref.width * k)), max(1, round(ref.height * k))), Image.LANCZOS)
    got = fig.height - hood_top(np.asarray(fig)[..., 3])
    if abs(got - want) > S.WITHIN + 1:
        sys.exit(f'STOPPED: {name} stands {got} px from hood to boots, the plan says {want:.1f}')
    return fig, got


def main():
    drawn_l = FS.plan_length()
    if PART['size']['L'] != drawn_l:
        sys.exit('STOPPED: part.json holds another drawn length than the plan')
    k = PX_L / PART_PX_L
    ax, ay = PART['anchor']
    want = drawn_l * PX_L
    still = Image.open(STILL).convert('RGB')
    cw, ch = round(want * CELL_W), round(want * CELL_H)
    found, cuts = FS.places(still, ch, round(still.height * TOP))
    if found['palest'][1:] == found['darkest'][1:]:
        sys.exit('STOPPED: the palest place and the darkest are one')
    off = (cw - ch) // 2
    floors = {}
    for p, (_, x, y) in found.items():
        x0 = min(max(x - off, 0), still.width - cw)
        floors[p] = still.crop((x0, y, x0 + cw, y + ch))
    refs = {n: approved_at(n, want) for n in APPROVED}
    rest = ROW['restRad']
    rad = math.radians

    def small(whole):
        return whole.resize((round(whole.width * k), round(whole.height * k)), Image.LANCZOS)

    def cell(floor, fig, is_ref=False):
        c = floor.copy()
        if is_ref:
            c.paste(fig, (round(cw * FOOT_X) - round(fig.width * 0.4), round(ch * FOOT_Y) - fig.height), fig)
        else:
            c.paste(fig, (round(cw * FOOT_X) - round(ax * k), round(ch * FOOT_Y) - round(ay * k)), fig)
        if not (np.asarray(c, dtype=np.int16) != np.asarray(floor, dtype=np.int16)).any():
            sys.exit('STOPPED: a cell is its bare floor')
        return c

    plain, strong = small(man('plain', BRACE, 0.0)), small(man('stronger', BRACE, 0.0))
    differ = int((np.abs(np.asarray(plain, dtype=np.int16) - np.asarray(strong, dtype=np.int16)).max(axis=2) > 0).sum())
    if differ == 0:
        sys.exit('STOPPED: the two forms are one picture')
    aims = [rest if a is None else rad(a) for a in AIMS]
    aim_said = [f'the rest\'s low aim ({math.degrees(rest):.0f} down)' if a is None else ('level' if a == 0 else f'{abs(a)} {"up" if a < 0 else "down"}') for a in AIMS]
    turn = ROW['stronger']['crankTurn']
    steps = sorted(set(turn), key=turn.index)
    rows = {
        'look': [(refs['EN4-2'][0], True), (plain, False), (refs['EN9-2'][0], True), (strong, False)],
        'aims': [(small(man('stronger', BRACE, a)), False) for a in aims],
        'crank': [(small(man('stronger', 'rest-1', rest, turn.index(s) / len(turn))), False) for s in steps],
        'whole': [(small(man('stronger', n)), False) for n in ('dreadopen-1', 'dreadopen-2', 'dreaddeath-1', 'dreaddeath-2', 'dreaddeath-3')],
    }
    for name, figs in rows.items():
        raw = [f.tobytes() for f, _ in figs]
        if len(set(raw)) != len(raw):
            sys.exit(f'STOPPED: two cells of the row {name} are one picture')
    frames_laid = sorted({bow_at('stronger', a, 0)[0] for a in aims} | set(steps))
    sha = {t: hashlib.sha256(open(os.path.join(HERE, 'original', t), 'rb').read()).hexdigest() for t in sorted({FRAMES[n]['from'].split('/')[-1] for n in FRAMES if n.startswith('dread')})}
    main_said = S.main_of()
    facts = {'pxPerL': PX_L, 'drawnL': drawn_l, 'planPx': round(want, 1), 'approvedHoodToBootsPx': {n: refs[n][1] for n in refs},
             'formsDifferPx': differ, 'aimsDeg': [round(math.degrees(a), 1) for a in aims], 'bowFramesLaid': frames_laid,
             'crankFrames': steps, 'takes': sha, 'still': {'file': STILL, 'sha256': hashlib.sha256(open(STILL, 'rb').read()).hexdigest(), 'said': WORDS},
             'floor': {p: {'atPx': [x, yy], 'luminance': lum} for p, (lum, x, yy) in found.items()}, 'cutsSearched': cuts, 'main': main_said,
             'tree': S.tree(), 'sheets': []}
    common = [
        f'SIZE: the plan\'s drawn length of the class Boss is {drawn_l} L (read from src/data, not typed), from the hood\'s top to the boots: {want:.1f} px at {PX_L:.2f} px a L ({WORDS}); the approved EN4-2 is laid at {refs["EN4-2"][1]} px and the approved EN9-2 at {refs["EN9-2"][1]} px, hood to boots (on EN9-2 the doubled bow\'s upper limb stands above the hood).',
        f'LAID BY THIS SCRIPT, not drawn by the game, with the game\'s own numbers: the frames and anchors of part.json, the baked dark edges, and the layers\' numbers as src/world/bodies/big/layered.ts reads them. No shadow. The body keys under the doubled bow are the plain form\'s own. THE FLOOR IS the game\'s own pixels of land 1\'s painted floor ({main_said}).',
        f'THE TAKES ({TAKES}), each gpt_image_2_6_flare: ' + '; '.join(f'{t} {h}' for t, h in sha.items()) + '.',
        f'PROVED before this sheet was written: the plain form and the stronger differ in {differ} px at the game\'s size; no two cells of a row are one picture; every cell differs from its bare floor; {cuts} clean cuts of the floor searched, the palest and the darkest are two places.',
        FS.STATUS,
    ]
    sheets = (
        ('the look and the aims', ('look', 'aims'), [
            'ROW A, left to right: the approved EN4-2 (a cut of the approved sheet EN4, no take, no edge laid on it); his PLAIN form as the game lays it braced at a level aim; the approved EN9-2 (a cut of the approved sheet EN9); his STRONGER form, the same braced body under the doubled bow at a level aim.',
            f'ROW B, the stronger form braced, the doubled bow turned about the shoulder: {", ".join(aim_said)}. The first three are the level layer turned; past the hand-over ({math.degrees(ROW["handOverRad"]):.0f} down) the layer painted for a steep aim down.',
            'FAULTS SEEN: the level layer shows six bolt tips; its scale figure on the same sheet shows seven and the approved EN9-2 a taller fan. The layer of a steep aim down shows the crank\'s grip and no arm of the crank.',
        ]),
        ('the crank and the whole keys', ('crank', 'whole'), [
            f'ROW A: at rest, the doubled bow held low, the crank in its four pictures ({", ".join(steps)}), made by turn-crank.py of the level layer and no take; a turn shows them in the order {", ".join(turn)}.',
            'ROW B: the Reload\'s two keys (on one knee, the bow\'s foot on the ground; cranking) and the death\'s three (the bow leaves his hands; he kneels; he lies), each a whole key with the doubled bow painted in it.',
            'FAULTS SEEN: in the death\'s first key the falling bow is painted small beside him; in the Reload the doubled bow stands as a narrow stack with its tips on the ground.',
        ]),
    )
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    for what, names, lines in sheets:
        strips = []
        for place in ('palest', 'darkest'):
            for n in names:
                strips.append(FS.row_of([cell(floors[place], f, r) for f, r in rows[n]]))
        for n in names:
            strips.append(FS.row_of([c.resize((c.width * ZOOM, c.height * ZOOM), Image.NEAREST) for c in (cell(floors['palest'], f, r) for f, r in rows[n])]))
        width = max(s.width for s in strips)
        sheet = Image.new('RGB', (width, sum(s.height for s in strips)), S.BAND)
        y = 0
        for s in strips:
            sheet.paste(s, (0, y))
            y += s.height
        out = S.legend(sheet, f'Brigand Quarrelmaster, the stronger form (EN9-2, the doubled crossbow): {what.upper()}, at the game\'s size in the wide window on land 1\'s painted floor. A WORKING PICTURE, not approved.', [
            f'ROWS 1 to 4: row A and row B at 100 percent on the palest clean cut of the still\'s floor, then both on the darkest. ROWS 5 and 6: row A and row B at {ZOOM}00 percent (nearest pixel) on the palest.', *lines, *common])
        stem = f'Dusk Knight - Work In Progress - Brigand Quarrelmaster stronger form EN9-2, {what}, wide window, at the game size on the painted floor of land 1 of {main_said}, 100 percent and {ZOOM}00'
        name = f'{stem} - {out.width}x{out.height}.jpg'
        for old in os.listdir(os.path.join(HERE, 'proof')):
            if old.startswith(stem + ' - '):
                os.remove(os.path.join(HERE, 'proof', old))
        size = S.write(out, os.path.join(HERE, 'proof', name))
        facts['sheets'].append({'file': name, 'bytes': size, 'sha256': hashlib.sha256(open(os.path.join(HERE, 'proof', name), 'rb').read()).hexdigest()})
    json.dump(facts, open(os.path.join(HERE, 'proof', 'stronger-sheet.json'), 'w'), indent=1)
    print(json.dumps(facts, indent=1))


if __name__ == '__main__':
    main()
