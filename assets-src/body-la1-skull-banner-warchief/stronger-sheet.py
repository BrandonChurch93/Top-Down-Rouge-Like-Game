#!/usr/bin/env python3
"""The Skull-Banner Warchief's STRONGER FORM (EN10-2, the three-tier standard; the card, game-plan/boss-cards/
LA1-borderland-keep.md l.131 and l.153): its keys at the game's size on land 1's painted floor beside his
approved pictures.

Run: python3 assets-src/body-la1-skull-banner-warchief/stronger-sheet.py <still> <px a L> <top strip's share> <the still in words> <the takes in words>
(after cut-keys.py, make-part.py and derive.py of this folder and of the standard's)

Two sheets of the wide window:
  THE LOOK AND THE ARRIVAL          row A: the approved EN5-2, the plain arrival's first key, the approved EN10-2,
                                    the stronger arrival's first key; row B: the stronger arrival's four keys
  THE MUSTER LINE AND THE STANDARD  row A: the Muster Line's four keys of the tell and its strike's one;
                                    row B: the plain standard planted, the three-tier standard planted in its
                                    three keys, toppled
Each row at 100 percent on the palest and on the darkest clean cut of the still's floor, then at 200 percent
(nearest pixel) on the palest.

The figures are laid by this script and not drawn by the game, with the game's own numbers: the frames and the
ground points of the two parts' part.json (a frame on a canvas of its own stands on its own ground point, as
groundOf of src/world/bodies/big/tops.mjs reads it) and the baked dark edges of edge/. No shadow. The floor is the
game's own pixels. PROVED before a sheet is written: the plain arrival's key and the stronger differ; no two cells
of a row are one picture; every cell differs from its bare floor; no key is cut by its cell; each approved figure's
body is the plan's length within 1 px. Reads no clock and no random number; no number of the game is typed.
"""
import hashlib, importlib.util, json, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
import sheet as S   # noqa: E402

_spec = importlib.util.spec_from_file_location('first_sheet', os.path.join(HERE, 'first-sheet.py'))
FS = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(FS)

STANDARD = os.path.join(HERE, '..', FS.STANDARD)
APPROVED = {'EN5-2': 'passed-in/EN5-2-crop-alpha.png', 'EN10-2': 'passed-in/EN10-2-crop-alpha.png'}
CELL_W, CELL_H, FOOT_X, FOOT_Y = 2.0, 2.75, 0.4, 0.95   # a cell in drawn lengths, and where the feet stand in it
LEFT = {'lie-1': 0.05, 'dreadlie-1': 0.05}                  # where a toppled key's foot stands across its cell
WIDE = {'muster': (2.4, 0.27)}                              # a row of long keys: its cells' width in drawn lengths and where the feet stand across them
# how large the second look is: 200 percent; at 300 the first sheet is over the limit of a proof file (MEASURED Dec 5, 2026,
# 3:55 PM MT: 3,283,951 bytes against 3,000,000), the cells being as tall as the lifted three-tier standard
ZOOM = 2
ROWS = {   # (the part's folder, the key), or the name of an approved figure
    'look': ['EN5-2', (HERE, 'entry-1'), 'EN10-2', (HERE, 'dreadentry-1')],
    'arrival': [(HERE, f'dreadentry-{k}') for k in (1, 2, 3, 4)],
    'muster': [(HERE, f'muster-tell-{k}') for k in (1, 2, 3, 4)] + [(HERE, 'muster-strike-1')],
    'standard': [(STANDARD, 'stand-1'), (STANDARD, 'dreadstand-1'), (STANDARD, 'dreadstand-2'), (STANDARD, 'dreadstand-3'), (STANDARD, 'dreadlie-1')],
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


def main():
    still_file, px_l, top, words, takes = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), sys.argv[4], sys.argv[5]
    parts = {home: whole_part(home) for home in (HERE, STANDARD)}
    drawn_l = FS.plan_length()
    for part in parts.values():
        if part['size']['L'] != drawn_l or part['size']['px'] != parts[HERE]['size']['px']:
            sys.exit('STOPPED: a part holds another drawn length than the plan, or another scale than his body')
    k = px_l / (parts[HERE]['size']['px'] / drawn_l)
    want = drawn_l * px_l
    still = Image.open(still_file).convert('RGB')
    cw, ch = round(want * CELL_W), round(want * CELL_H)
    found, cuts = FS.places(still, ch, round(still.height * top))
    if found['palest'][1:] == found['darkest'][1:] or not found['palest'][0] > found['darkest'][0]:
        sys.exit('STOPPED, no sheet written: the palest place and the darkest are one')
    widths = {name: (round(want * WIDE[name][0]), WIDE[name][1]) if name in WIDE else (cw, FOOT_X) for name in ROWS}
    if max(w for w, _ in widths.values()) > ch:
        sys.exit('STOPPED: a row\'s cells are wider than the floor\'s clean cut')

    def floor(place, name):
        _, x, y = found[place]
        w = widths[name][0]
        return still.crop((x + (ch - w) // 2, y, x + (ch - w) // 2 + w, y + ch))
    ground = tuple(int(v) for v in np.asarray(floor('palest', 'look')).reshape(-1, 3).mean(axis=0))

    refs, bodies = {}, {}
    for name, file in APPROVED.items():
        approved = S.trimmed(Image.open(os.path.join(HERE, file)))
        body = approved.height - FS.body_top(np.asarray(approved.getchannel('A')))
        ref, _ = S.at_length(approved, want * approved.height / body, True, ground, f'{FS.NAME}, the approved {name} with its standard')
        got = ref.height - FS.body_top(np.asarray(ref.getchannel('A')))
        if abs(got - want) > 1:
            sys.exit(f'STOPPED, no sheet written: the body of the approved {name} is {got} px, the plan says {want:.1f} px')
        refs[name], bodies[name] = ref, {'bodyPx': got, 'wholePx': ref.height}

    figs, sizes = {}, {}

    def fig(home, n):
        if (home, n) not in figs:
            part = parts[home]
            frames = {f['name']: f for f in part['frames']}
            f = frames[n]
            gx, gy = f['anchor'] if 'canvas' in f else part['anchor']   # groundOf of tops.mjs
            whole = Image.alpha_composite(Image.open(os.path.join(home, f['file'])).convert('RGBA'), Image.open(os.path.join(home, frames['edge-' + n]['file'])).convert('RGBA'))
            small = whole.resize((round(whole.width * k), round(whole.height * k)), Image.LANCZOS)
            box = small.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()
            figs[(home, n)] = (small, round(gx * k), round(gy * k))
            sizes[n] = [box[2] - box[0], box[3] - box[1]]
        return figs[(home, n)]

    def cell(place, name, what):
        bare = floor(place, name)
        c, (w, foot) = bare.copy(), widths[name]
        if isinstance(what, str):
            ref = refs[what]
            c.paste(ref, (round(w * foot) - round(ref.width * 0.4), round(ch * FOOT_Y) - ref.height), ref)
        else:
            small, fx, fy = fig(*what)
            left, top = round(w * LEFT.get(what[1], foot)) - fx, round(ch * FOOT_Y) - fy
            box = small.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()
            if left + box[0] < 0 or top + box[1] < 0 or left + box[2] > w or top + box[3] > ch:
                sys.exit(f'STOPPED, no sheet written: {what[1]} is cut by its cell')
            c.paste(small, (left, top), small)
        if not (np.asarray(c, dtype=np.int16) != np.asarray(bare, dtype=np.int16)).any():
            sys.exit(f'STOPPED, no sheet written: the cell of {what} is its bare floor')
        return c

    for name, row in ROWS.items():
        raw = [refs[w].tobytes() if isinstance(w, str) else fig(*w)[0].tobytes() for w in row]
        if len(set(raw)) != len(raw):
            sys.exit(f'STOPPED, no sheet written: two cells of the row {name} are one picture')
    plain, strong = cell('palest', 'look', (HERE, 'entry-1')), cell('palest', 'look', (HERE, 'dreadentry-1'))
    differ = int((np.abs(np.asarray(plain, dtype=np.int16) - np.asarray(strong, dtype=np.int16)).max(axis=2) > 0).sum())
    if differ == 0:
        sys.exit('STOPPED, no sheet written: the plain arrival and the stronger are one picture')

    def sha_of(home):
        frames = parts[home]['frames']
        used = sorted({f['from'] for f in frames if any(isinstance(w, tuple) and w[0] == home and w[1] == f['name'] and (w[1].startswith('dread') or w[1].startswith('muster')) for row in ROWS.values() for w in row)})
        return {f'{os.path.basename(os.path.normpath(home))}/{t}': hashlib.sha256(open(os.path.join(home, t), 'rb').read()).hexdigest() for t in used}
    sha = {**sha_of(HERE), **sha_of(STANDARD)}
    main_said = S.main_of()
    facts = {'pxPerL': px_l, 'drawnL': drawn_l, 'planPx': round(want, 1), 'approved': bodies, 'cellPx': {name: [w, ch] for name, (w, _) in widths.items()}, 'formsDifferPx': differ, 'keysPx': sizes,
             'takes': sha, 'still': {'file': still_file, 'sha256': hashlib.sha256(open(still_file, 'rb').read()).hexdigest(), 'said': words},
             'floor': {p: {'atPx': [x, yy], 'luminance': lum} for p, (lum, x, yy) in found.items()}, 'cutsSearched': cuts, 'main': main_said,
             'tree': S.tree(), 'sheets': []}
    tall = {n: sizes[n][1] for n in ('entry-1', 'dreadentry-1', 'stand-1', 'dreadstand-1')}
    common = [
        f'SIZE: the plan\'s drawn length of the class {FS.CLASS} is {drawn_l} L (read from src/data, not typed), taken along his BODY, the mantle\'s top to the boots: {want:.1f} px at {px_l:.2f} px a L ({words}). The approved EN5-2 is laid with its body at {bodies["EN5-2"]["bodyPx"]} px (the whole figure {bodies["EN5-2"]["wholePx"]} px), the approved EN10-2 with its body at {bodies["EN10-2"]["bodyPx"]} px (the whole figure {bodies["EN10-2"]["wholePx"]} px). MEASURED on the cells: the plain arrival\'s first key stands {tall["entry-1"]} px tall with its standard, the stronger {tall["dreadentry-1"]} px; the plain standard planted {tall["stand-1"]} px, the three-tier standard planted {tall["dreadstand-1"]} px.',
        'LAID BY THIS SCRIPT, not drawn by the game, with the game\'s own numbers: the frames and ground points of the two parts\' part.json and the baked dark edges. No shadow, no flash. THE FLOOR IS the game\'s own pixels of land 1\'s painted floor. IN NO COMMITTED PACK: no player sees the stronger form before the scene says the stronger picture of the boss and of his standard and the pack holds these frames; until then the painters lay the plain form, frame by frame.',
        f'THE TAKES ({takes}), each gpt_image_2_6_flare, each passed the approved EN10-2 (a cut of the approved sheet EN10) and the approved sheet EN10 whole: ' + '; '.join(f'{t} {h}' for t, h in sha.items()) + '.',
        f'PROVED before this sheet was written: the plain arrival\'s first key and the stronger differ in {differ} px of their cells; no two cells of a row are one picture; every cell differs from its bare floor; no key is cut by its cell; each approved figure\'s body is the plan\'s length within 1 px; {cuts} clean cuts of the floor searched.',
        FS.STATUS,
    ]
    sheets = (
        ('the look and the arrival', ('look', 'arrival'), [
            'ROW A, left to right: the approved EN5-2 (a cut of the approved sheet EN5, no take, no edge laid on it); his PLAIN form\'s arrival, first key (entry-1); the approved EN10-2 (a cut of the approved sheet EN10); his STRONGER form\'s arrival, first key (dreadentry-1). His body is the plain form\'s in every key: what the stronger form paints anew is what holds the three-tier standard.',
            'ROW B, the stronger arrival\'s four keys (dreadentry-1 to -4), key for key the plain arrival\'s: he strides in with the three-tier standard, lifts it, drives its foot into the ground, stands by it. From then the standard is its own part beside him (the other sheet).',
            'FAULTS SEEN: the planted keys (3 and 4) hold the standard a little taller than the standard alone stands (the other sheet\'s numbers); the lowest banner\'s point is not one shape in the four keys.',
        ]),
        ('the Muster Line and the standard', ('muster', 'standard'), [
            'ROW A, the Muster Line (the card\'s row W4, the tell: "4: raises the three-tier standard high; swings it back; swings it down to point along the lane; held pointing, six drum beats"; the strike: "1: the point as the spectral row starts to march"): the tell\'s four keys (muster-tell-1 to -4) and the strike\'s one (muster-strike-1: the point with the bellowed command, held while the row marches). The scimitar is in his belt: both hands hold the pole. The recovery is the Rallying Roar\'s three keys, not shown here.',
            'ROW B: the PLAIN standard planted (stand-1, for the size); the three-tier standard planted in its three keys (dreadstand-1 to -3: hanging, stirring, rippling with the jaw open); toppled (dreadlie-1).',
            'FAULTS SEEN: in the two levelled keys (the tell\'s fourth and the strike) the lower horn of the skull ends on the right edge of the tool\'s sheet (6 px of paint in its last column), its tip lost; the tell\'s third key comes from a sheet whose scale figure was drawn with a longer standard than the others.',
        ]),
    )
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    for what, names, lines in sheets:
        strips = []
        for place in ('palest', 'darkest'):
            for n in names:
                strips.append(FS.row_of([cell(place, n, w) for w in ROWS[n]]))
        for n in names:
            strips.append(FS.row_of([c.resize((c.width * ZOOM, c.height * ZOOM), Image.NEAREST) for c in (cell('palest', n, w) for w in ROWS[n])]))
        width = max(s.width for s in strips)
        sheet = Image.new('RGB', (width, sum(s.height for s in strips)), S.BAND)
        y = 0
        for s in strips:
            sheet.paste(s, (0, y))
            y += s.height
        out = S.legend(sheet, f'{FS.NAME}, the stronger form (EN10-2, the three-tier standard): {what.upper()}, at the game\'s size in the wide window on land 1\'s painted floor. A WORKING PICTURE, not approved.', [
            f'ROWS 1 to 4: row A and row B at 100 percent on the palest clean cut of the still\'s floor, then both on the darkest. ROWS 5 and 6: row A and row B at {ZOOM}00 percent (nearest pixel) on the palest.', *lines, *common])
        stem = f'Dusk Knight - Work In Progress - {FS.NAME} stronger form EN10-2, {what}, wide window, at the game size on the painted floor of land 1 of {main_said}, 100 percent and {ZOOM}00'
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
