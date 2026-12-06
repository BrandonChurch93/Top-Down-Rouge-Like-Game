#!/usr/bin/env python3
"""The Powder-Badger's STRONGER FORM (EN9-3, one great barrel on his back; the card, game-plan/boss-cards/
LA1-borderland-keep.md l.75, l.90 and l.99): its keys at the game's size on land 1's painted floor beside his
approved pictures.

Run: python3 assets-src/body-la1-powder-badger/stronger-sheet.py <still> <px a L> <top strip's share> <the still in words> <the takes in words>
(after cut-keys.py, make-part.py and derive.py of this folder)

Two sheets of the wide window:
  THE LOOK AND THE ARRIVAL   row A: the approved EN4-3, the plain arrival's first key, the approved EN9-3, the
                             stronger arrival's first key; row B: the stronger arrival's four keys
  THE GREAT BARREL           row A: the four keys of the wind-up, in which the barrel is painted, and after them the
                             set barrel piece that is laid from the tick the wind-up ends (assets-src/
                             body-la1-great-barrel, the key SET_PIECE); row B: the turn, the run's four keys, the
                             look back over his shoulder
Each row at 100 percent on the palest and on the darkest clean cut of the still's floor, then at ZOOM times
(nearest pixel) on the palest.

The figures are laid by this script and not drawn by the game, with the game's own numbers: the frames and the
ground point of part.json and further.json read as one (the stronger form's frames stand in further.json, which
the game's packer does not read: make-part.py) and the baked dark edges of edge/. No shadow. The floor is the
game's own pixels. PROVED before a sheet is written: the plain arrival's key and the stronger differ; no two cells
of a row are one picture; every cell differs from its bare floor; no key is cut by its cell; the approved EN4-3 is
the plan's length within 1 px. MEASURED and said on the second sheet: how wide the painted barrel of each key that
stands it on the ground is beside the set barrel piece. Reads no clock and no random number; no number of the game
is typed.
"""
import hashlib, importlib.util, json, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
import sheet as S   # noqa: E402

_spec = importlib.util.spec_from_file_location('hunt_sheet', os.path.join(HERE, 'hunt-sheet.py'))
FS = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(FS)

BARREL = os.path.join(HERE, '..', 'body-la1-great-barrel')
# the approved figures: EN4-3 of this folder; EN9-3 as the great barrel's folder holds it cut clear
APPROVED = {'EN4-3': os.path.join(HERE, 'passed-in', 'EN4-3-crop-alpha.png'), 'EN9-3': os.path.join(BARREL, 'passed-in', 'EN9-3-crop-alpha.png')}
CELL_W, CELL_H, FOOT_X, FOOT_Y = 1.5, 1.5, 0.5, 0.92   # a cell in drawn lengths, and where the ground point stands in it
ZOOM = 3
SET_PIECE = 'fuse-2'   # the set barrel piece's first frame at the hand-over (the effects' painter's word: the piece lays fuse-2, then fuse-1)
GROUND = ('barrel-tell-2', 'barrel-tell-3', 'barrel-tell-4')   # the keys in which the barrel stands on the ground point
ALPHA = 40             # paint, as cut-keys.py reads it
ROWS = {   # (the part's folder, the key), or the name of an approved figure
    'look': ['EN4-3', (HERE, 'entry-1'), 'EN9-3', (HERE, 'dreadentry-1')],
    'arrival': [(HERE, f'dreadentry-{k}') for k in (1, 2, 3, 4)],
    'windup': [(HERE, f'barrel-tell-{k}') for k in (1, 2, 3, 4)] + [(BARREL, SET_PIECE)],
    'run': [(HERE, 'barrel-turn-1')] + [(HERE, f'barrel-run-{k}') for k in (1, 2, 3, 4)] + [(HERE, 'barrel-look-1')],
}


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


def frames_of(home, part):
    """A folder's frames by name, each with its file and its ground point: the part's, or, for the great barrel, which
    has no part.json yet, its keys/ and edge/ on its own canvas's foot (keys.json), cut at this part's pixels a L."""
    if home == HERE:
        return {f['name']: (f['file'], part['anchor']) for f in part['frames']}
    spec = json.load(open(os.path.join(home, 'keys.json')))['canvas']
    foot = [spec['footX'], spec['footY']]
    return {**{n[:-4]: (f'keys/{n}', foot) for n in os.listdir(os.path.join(home, 'keys')) if n.endswith('.png')},
            **{'edge-' + n[:-4]: (f'edge/{n}', foot) for n in os.listdir(os.path.join(home, 'edge')) if n.endswith('.png')}}


def half_width(home, frames, name):
    """How far the paint of a key reaches right of its ground point's column, in px of the key: the barrel's belly
    (he stands left of the barrel in the keys of GROUND; the set piece is the barrel alone)."""
    file, (gx, _) = frames[name]
    a = np.asarray(Image.open(os.path.join(home, file)).convert('RGBA'))[:, :, 3] > ALPHA
    cols = np.where(a[:, int(gx):].any(axis=0))[0]
    return int(cols.max())


def main():
    still_file, px_l, top, words, takes = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), sys.argv[4], sys.argv[5]
    part = whole_part(HERE)
    drawn_l = FS.plan_length()
    if part['size']['L'] != drawn_l:
        sys.exit('STOPPED: part.json holds another drawn length than the plan')
    part_px_l = part['size']['px'] / drawn_l
    k = px_l / part_px_l
    want = drawn_l * px_l
    frames = {HERE: frames_of(HERE, part), BARREL: frames_of(BARREL, part)}
    still = Image.open(still_file).convert('RGB')
    cw, ch = round(want * CELL_W), round(want * CELL_H)
    found, cuts = FS.places(still, ch, round(still.height * top))
    if found['palest'][1:] == found['darkest'][1:] or not found['palest'][0] > found['darkest'][0]:
        sys.exit('STOPPED, no sheet written: the palest place and the darkest are one')
    off = (ch - cw) // 2
    floors = {p: still.crop((x + off, y, x + off + cw, y + ch)) for p, (_, x, y) in found.items()}
    ground = tuple(int(v) for v in np.asarray(floors['palest']).reshape(-1, 3).mean(axis=0))

    # the approved EN4-3 at the plan's length; EN9-3 by the same factor (PICK of keys.json, reference: the two approved
    # sheets draw the Badger at one scale), so its barrel and its fuses rise above the plan's length
    en4 = S.trimmed(Image.open(APPROVED['EN4-3']))
    en9 = S.trimmed(Image.open(APPROVED['EN9-3']))
    ref4, got4 = S.at_length(en4, want, True, ground, f'{FS.NAME}, the approved EN4-3')
    ref9, got9 = S.at_length(en9, want * en9.height / en4.height, True, ground, f'{FS.NAME}, the approved EN9-3 by the factor of EN4-3')
    refs = {'EN4-3': ref4, 'EN9-3': ref9}

    figs, sizes = {}, {}

    def fig(home, n):
        if (home, n) not in figs:
            file, (gx, gy) = frames[home][n]
            edge = frames[home]['edge-' + n][0]
            whole = Image.alpha_composite(Image.open(os.path.join(home, file)).convert('RGBA'), Image.open(os.path.join(home, edge)).convert('RGBA'))
            small = whole.resize((round(whole.width * k), round(whole.height * k)), Image.LANCZOS)
            box = small.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()
            figs[(home, n)] = (small, round(gx * k), round(gy * k))
            sizes[n] = [box[2] - box[0], box[3] - box[1]]
        return figs[(home, n)]

    def cell(place, what):
        bare = floors[place]
        c = bare.copy()
        if isinstance(what, str):
            ref = refs[what]
            if ref.width > cw or ref.height > round(ch * FOOT_Y):
                sys.exit(f'STOPPED, no sheet written: the approved {what} is cut by its cell')
            c.paste(ref, ((cw - ref.width) // 2, round(ch * FOOT_Y) - ref.height), ref)
        else:
            small, fx, fy = fig(*what)
            left, up = round(cw * FOOT_X) - fx, round(ch * FOOT_Y) - fy
            box = small.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()
            if left + box[0] < 0 or up + box[1] < 0 or left + box[2] > cw or up + box[3] > ch:
                sys.exit(f'STOPPED, no sheet written: {what[1]} is cut by its cell')
            c.paste(small, (left, up), small)
        if not (np.asarray(c, dtype=np.int16) != np.asarray(bare, dtype=np.int16)).any():
            sys.exit(f'STOPPED, no sheet written: the cell of {what} is its bare floor')
        return c

    for name, row in ROWS.items():
        raw = [refs[w].tobytes() if isinstance(w, str) else fig(*w)[0].tobytes() for w in row]
        if len(set(raw)) != len(raw):
            sys.exit(f'STOPPED, no sheet written: two cells of the row {name} are one picture')
    plain, strong = cell('palest', (HERE, 'entry-1')), cell('palest', (HERE, 'dreadentry-1'))
    differ = int((np.abs(np.asarray(plain, dtype=np.int16) - np.asarray(strong, dtype=np.int16)).max(axis=2) > 0).sum())
    if differ == 0:
        sys.exit('STOPPED, no sheet written: the plain arrival and the stronger are one picture')

    # the painted barrel beside the set piece: how far each reaches right of its ground point, in L
    piece = half_width(BARREL, frames[BARREL], SET_PIECE)
    barrels = {n: half_width(HERE, frames[HERE], n) for n in GROUND}
    widths = {'setPiece': {'key': SET_PIECE, 'px': piece, 'L': round(piece / part_px_l, 3)},
              'keys': {n: {'px': w, 'L': round(w / part_px_l, 3), 'ofSetPiece': round(w / piece, 3)} for n, w in barrels.items()}}

    by_name = {f['name']: f for f in part['frames']}
    used = sorted({by_name[w[1]]['from'] for row in ROWS.values() for w in row if isinstance(w, tuple) and w[0] == HERE and w[1] != 'entry-1'})
    sha = {t: hashlib.sha256(open(os.path.join(HERE, t), 'rb').read()).hexdigest() for t in used}
    main_said = S.main_of()
    facts = {'pxPerL': px_l, 'drawnL': drawn_l, 'planPx': round(want, 1), 'approvedPx': {'EN4-3': got4, 'EN9-3': got9}, 'cellPx': [cw, ch], 'formsDifferPx': differ,
             'keysPx': sizes, 'barrelRightOfGroundPoint': widths, 'takes': sha,
             'still': {'file': still_file, 'sha256': hashlib.sha256(open(still_file, 'rb').read()).hexdigest(), 'said': words},
             'floor': {p: {'atPx': [x, yy], 'luminance': lum} for p, (lum, x, yy) in found.items()}, 'cutsSearched': cuts, 'main': main_said,
             'tree': S.tree(), 'sheets': []}
    common = [
        f'SIZE: the plan\'s drawn length of the class {FS.CLASS} is {drawn_l} L (read from src/data, not typed), taken along the approved EN4-3\'s painted height: {want:.1f} px at {px_l:.2f} px a L ({words}). The approved EN4-3 is laid at {got4} px; the approved EN9-3 by the same factor at {got9} px, its barrel and its fuses above the plan\'s length (PICK, keys.json: the two approved sheets draw him at one scale). The keys\' painted sizes here, width x height in px: ' + ', '.join(f'{n} {w}x{h}' for n, (w, h) in sizes.items()) + '.',
        'LAID BY THIS SCRIPT, not drawn by the game, with the game\'s own numbers: the frames and the ground point of part.json and further.json and the baked dark edges. No shadow, no flash. THE FLOOR IS the game\'s own pixels of land 1\'s painted floor. IN NO PACK: the Powder-Badger waits whole for a pack that holds him, and the stronger form\'s frames stand in further.json, which the packer does not read (the lead\'s ruling of Dec 5, 2026, 8:48 PM MT), until a scene shows a stronger form.',
        f'THE TAKES ({takes}), each gpt_image_2_6_flare, each passed the approved EN9-3 (a cut of the approved sheet EN9) and the approved sheet EN9 whole: ' + '; '.join(f'{t} {h}' for t, h in sha.items()) + '.',
        f'PROVED before this sheet was written: the plain arrival\'s first key and the stronger differ in {differ} px of their cells; no two cells of a row are one picture; every cell differs from its bare floor; no key is cut by its cell; the approved EN4-3 is the plan\'s length within 1 px; {cuts} clean cuts of the floor searched, the palest and the darkest are two places.',
        FS.STATUS,
    ]
    said = ', '.join(f'{n} {w["L"]} L ({w["ofSetPiece"]} of the set piece)' for n, w in widths['keys'].items())
    sheets = (
        ('the look and the arrival', ('look', 'arrival'), [
            'ROW A, left to right: the approved EN4-3 (a cut of the approved sheet EN4, no take, no edge laid on it); his PLAIN form\'s arrival, first key (entry-1); the approved EN9-3 (a cut of the approved sheet EN9); his STRONGER form\'s arrival, first key (dreadentry-1).',
            'ROW B, the stronger arrival\'s four keys (dreadentry-1 to -4), key for key the plain arrival\'s, the one great barrel with its three lit fuses on his back.',
            *FAULTS['the look and the arrival'],
        ]),
        ('the Great Barrel', ('windup', 'run'), [
            f'ROW A, the wind-up of the Great Barrel (the card, l.90: "unshoulders the barrel with both arms; sets it down; slaps the lid; first fuse burning"): its four keys (barrel-tell-1 to -4), the barrel PAINTED IN THE KEY, its base on the key\'s ground point from the second on; then, last in the row, THE SET BARREL PIECE alone ({SET_PIECE} of assets-src/body-la1-great-barrel), which the effects\' painter lays on the same point from the tick the wind-up ends.',
            'ROW B, from the tick the wind-up ends ("turns to run; running (walk cycle at Run); looks back over its shoulder (held as the last fuse burns)"): the turn (barrel-turn-1), the run\'s four keys (barrel-run-1 to -4), the look back (barrel-look-1). No barrel on his back: it stands where he set it.',
            f'MEASURED, the hand-over: how far the paint reaches right of the ground point (the barrel\'s belly; he stands left of it): the set piece {widths["setPiece"]["L"]} L; {said}.',
            *FAULTS['the Great Barrel'],
        ]),
    )
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    for what, names, lines in sheets:
        strips = []
        for place in ('palest', 'darkest'):
            for n in names:
                strips.append(FS.row_of([cell(place, w) for w in ROWS[n]]))
        for n in names:
            strips.append(FS.row_of([c.resize((c.width * ZOOM, c.height * ZOOM), Image.NEAREST) for c in (cell('palest', w) for w in ROWS[n])]))
        width = max(s.width for s in strips)
        sheet = Image.new('RGB', (width, sum(s.height for s in strips)), S.BAND)
        y = 0
        for s in strips:
            sheet.paste(s, (0, y))
            y += s.height
        out = S.legend(sheet, f'{FS.NAME}, the stronger form (EN9-3, one great barrel on his back): {what.upper()}, at the game\'s size in the wide window on land 1\'s painted floor. A WORKING PICTURE, not approved.', [
            f'ROWS 1 to 4: row A and row B at 100 percent on the palest clean cut of the still\'s floor, then both on the darkest. ROWS 5 and 6: row A and row B at {ZOOM}00 percent (nearest pixel) on the palest.', *lines, *common])
        stem = f'Dusk Knight - Work In Progress - {FS.NAME} stronger form EN9-3, {what}, wide window, at the game size on the painted floor of land 1 of {main_said}, 100 percent and {ZOOM}00'
        name = f'{stem} - {out.width}x{out.height}.jpg'
        for old in os.listdir(os.path.join(HERE, 'proof')):
            if old.startswith(stem + ' - '):
                os.remove(os.path.join(HERE, 'proof', old))
        size = S.write(out, os.path.join(HERE, 'proof', name))
        facts['sheets'].append({'file': name, 'bytes': size, 'sha256': hashlib.sha256(open(os.path.join(HERE, 'proof', name), 'rb').read()).hexdigest()})
    json.dump(facts, open(os.path.join(HERE, 'proof', 'stronger-sheet.json'), 'w'), indent=1)
    print(json.dumps(facts, indent=1))


# What my eye faults on each sheet (STATED, by my look at the sheet at 100 and 300 percent): written after the look.
FAULTS = {
    'the look and the arrival': [
        'FAULTS SEEN (my eye, STATED): in the first key of the arrival the barrel leans back on his shoulders and in the other three it stands upright; the three fuses read as small pale knobs under the dark edge, less as flames than on the approved EN9-3; he comes in backside first as the plain arrival does, so the first key shows his back and the other three his front.',
    ],
    'the Great Barrel': [
        'FAULTS SEEN (my eye, STATED, beside the measure above): the barrel is not one size through the wind-up: in the second key it is narrower than in the third and the fourth, and in the fourth it stands taller than the set barrel piece, so the barrel would swell as he sets it down and sink a little at the tick the wind-up ends. In the first key he holds the barrel before his chest; no key shows it leave his back. The run\'s four keys read as two poses, each shown twice with the legs changed.',
        'WOULD FAULT at play: every clip of the stronger form but the arrival and the Great Barrel is the plain form\'s, the frame of three kegs on his back: he walks in under one great barrel and then rests, lobs and rolls with the kegs.',
    ],
}


if __name__ == '__main__':
    main()
