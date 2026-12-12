#!/usr/bin/env python3
"""Writes part.json from keys.json, keys/index.json, layers.json and layers/index.json: every key and every layer
as a frame with its edge, each with the tool's untouched file it was cut from; the sets the painter asks by clip;
and the layers' numbers the painter reads (src/world/bodies/big/layers.json).
Run after cut-keys.py, cut-layers.py and turn-crank.py, before derive.py.

The size is the class's drawn length, read from the plan's table by its row, not typed: game-plan/BALANCE-feel.md,
table Enemy class, row Boss, column Drawn length (L).

THE FRAMES
  <clip>-<n>     a body key: without bow and arms (move, rest, flinch, entry, brace), or whole with the bow baked in
                 (keys.json, `whole`: death, open). Its anchor is the part's: the feet.
  brace-1        the braced stance he shoots from: layers/body.png.
  bow-<n>        the level layer, the crossbow with both arms, in the four pictures of the crank's turn. ITS ANCHOR IS
                 THE SHOULDER (layers/index.json, bow.pivot), so the painter turns it about that point.
  bowdown-1      the layer of a steep aim down the screen, the same anchor.
  hood-1         the braced stance's own hood again (derive.py cuts it by the outline of layers.json), laid over the
                 bow so that a raised bow passes behind his head. The feet's anchor: it lies where the body lies.
  dread<clip>-<n>, dreadbow-<n>, dreadbowdown-1   HIS STRONGER FORM (the card, l.48 and l.70: EN9-2, the doubled crossbow):
                 the whole keys of its death and its opening, its level layer in the crank's four pictures and its
                 layer of a steep aim down, the same anchors as the plain form's. The body keys under the layers are
                 the plain form's own.
  edge-<frame>   the dark edge of each.

THE LAYERS' NUMBERS (src/world/bodies/big/layers.json, this part's row), in L of the picture's own space (x toward his
facing, y down) and radians (0 toward his facing, above 0 down the screen):
  pivotL         the shoulder from the feet, in the braced stance
  keys           the shoulder's place in each other body key that wears the bow, as a move from the braced stance's:
                 by how far the hood's top stands from the braced stance's hood top (the middle of the highest eighth
                 of the key's paint), MEASURED here on the cut keys
  level, down    each layer's painted aim and its mouth from the shoulder as painted (the middle bolt's tip); and
                 `knuckleL`, where layers.json names the layer's handle (`crank`, `crankDown`, `dreadCrank`,
                 `dreadCrankDown`): the knuckle of the crank from the shoulder as painted, the joint of the handle's
                 arm and its shaft about which turn-crank.py turns the handle, so it stands on this one point in
                 every place of the turn (asked by the effects painter's sheet of the crank's glint,
                 assets-src/fx-crank/faults/crank-glint.txt; the lead's yes of Dec 7, 2026, 3:19 PM MT)
  handOver, ease, rest, kick, dip, tip   the picks of layers.json, in radians
  reachL         how far the weapon ever reaches from the shoulder: the farthest painted pixel of any of its pictures
                 from its anchor, and the dark edge outside it (the body's one top stands on it, whatever the aim)
  crankTurn      the frames of one turn of the crank, in order
  stronger       his stronger form's own `level`, `down` and `crankTurn`; every other number is the plain form's, and
                 `reachL` is the farthest of both forms

FURTHER.JSON (the lead's ruling of Dec 5, 2026, 8:48 PM MT: "NOTHING A PLAYER CANNOT SEE IS PACKED"): the frames and
the sets of the stronger form (every clip whose name begins with FURTHER_WORD) are written to further.json beside
part.json, in part.json's own words, and part.json names none of them: the game's packer reads part.json alone, so
they are in no pack before a scene
draws them. Every tool of this folder and the code's
own readers read the two files as one (src/world/bodies/big/whole-part.mjs). They move into part.json, by a
FURTHER_WORD no clip begins with, in the round in which the scene shows the stronger form and the sheets' builder
packs it.
"""
import json, math, os
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
SPEC = json.load(open(os.path.join(HERE, 'keys.json')))
INDEX = json.load(open(os.path.join(HERE, 'keys', 'index.json')))['keys']
LSPEC = json.load(open(os.path.join(HERE, 'layers.json')))
LAYERS = json.load(open(os.path.join(HERE, 'layers', 'index.json')))
BODY_ID, FORM, CLASS = 'enemy_la1_brigand_quarrelmaster', 'boss', 'Boss'
OUT = 'src/world/bodies/big/layers.json'
TOP_SHARE = 0.12     # the hood's top: the middle of the paint of the highest eighth of a key, about
FIRM = 128


def drawn_length():
    path = os.path.join(ROOT, 'game-plan', 'BALANCE-feel.md')
    lines = open(path, encoding='utf-8').read().split('\n')
    head = next(i for i, l in enumerate(lines) if l.startswith('| Enemy class |') and 'Drawn length (L)' in l)
    col = [c.strip() for c in lines[head].strip('|').split('|')].index('Drawn length (L)')
    for i in range(head + 2, len(lines)):
        if not lines[i].startswith('|'):
            break
        cells = [c.strip() for c in lines[i].strip('|').split('|')]
        if cells[0] == CLASS:
            return float(cells[col]), i + 1
    raise SystemExit('the plan gives no drawn length for ' + CLASS)


def hood_top(path):
    a = np.asarray(Image.open(path).convert('RGBA'))[..., 3] > FIRM
    ys = np.where(a.any(axis=1))[0]
    y0, tall = int(ys[0]), int(ys[-1]) + 1 - int(ys[0])
    xs = np.where(a[y0:y0 + int(tall * TOP_SHARE)].any(axis=0))[0]
    return np.array([(int(xs[0]) + int(xs[-1]) + 1) / 2, y0])


FURTHER_WORD = 'dread'   # the stronger form's clips begin with it: written to further.json


def further_set(clip):
    """Whether a clip is of the stronger form: its frames stand in further.json, not in part.json."""
    return clip.startswith(FURTHER_WORD)


def is_further(name):
    return further_set((name[len('edge-'):] if name.startswith('edge-') else name).rsplit('-', 1)[0])


def down_frames(clip, layer, of, crank):
    """The frames of a layer of a steep aim down: the places of its crank's turn where turn-crank.py made them
    (layers/index.json, `crankDown`, `dreadCrankDown`), else the one picture cut-layers.py lifted."""
    row = LAYERS[of]
    if crank in LAYERS:
        return [{'name': f"{clip}-{name.rsplit('-', 1)[1]}", 'file': made['file'], 'from': row['sheet'], 'anchor': row['pivot']}
                for name, made in LAYERS[crank]['frames'].items()]
    return [{'name': f'{clip}-1', 'file': f'layers/{layer}.png', 'from': row['sheet'], 'anchor': row['pivot']}]


def main():
    L, line = drawn_length()
    px_l = SPEC['reference']['heightPx'] / L
    whole = SPEC.get('whole', [])
    names = [n for sheet in SPEC['sheets'].values() for n in sheet if n not in ('cal', 'unused')]
    pivot = LAYERS['bow']['pivot']
    plain = [{'name': n, 'file': f'keys/{n}.png', 'from': INDEX[n]['sheet']} for n in names]
    plain.append({'name': 'brace-1', 'file': 'layers/body.png', 'from': LAYERS['body']['sheet']})
    for name, made in LAYERS['crank']['frames'].items():
        plain.append({'name': name, 'file': made['file'], 'from': LAYERS['bow']['sheet'], 'anchor': pivot})
    plain.extend(down_frames('bowdown', 'bow-down', 'bowDown', 'crankDown'))
    plain.append({'name': 'hood-1', 'file': 'layers/hood.png', 'from': LAYERS['body']['sheet']})
    # his stronger form's layers (layers.json, dreadBow, dreadBowDown, dreadCrank), the same anchor as the plain form's
    strong = 'dreadBow' in LAYERS
    if strong:
        for name, made in LAYERS['dreadCrank']['frames'].items():
            plain.append({'name': name, 'file': made['file'], 'from': LAYERS['dreadBow']['sheet'], 'anchor': LAYERS['dreadBow']['pivot']})
        plain.extend(down_frames('dreadbowdown', 'dreadbow-down', 'dreadBowDown', 'dreadCrankDown'))
    frames = list(plain)
    for f in plain:
        edge = {'name': 'edge-' + f['name'], 'file': f"edge/{f['name']}.png", 'from': f['from']}
        if 'anchor' in f:
            edge['anchor'] = f['anchor']
        frames.append(edge)
    sets = {}
    for f in plain:
        sets.setdefault(f['name'].rsplit('-', 1)[0], []).append(f['name'])
    for keys in sets.values():
        keys.sort(key=lambda n: int(n.rsplit('-', 1)[1]))   # a clip's keys by their number, whichever sheet holds them
    # "dangerTest": the owner's word that this part is a body of the plan's body test (game-plan/GAME-PLAN-settings.md,
    # Body test, point (c): measured and recoloured at the final cut size). tests/world/bodies/big/danger-word.test.ts holds it.
    part = {
        'part': os.path.basename(HERE), 'pack': 'la1', 'dangerTest': True,
        'size': {'px': SPEC['reference']['heightPx'], 'L': L,
                 'pick': f"game-plan/BALANCE-feel.md l.{line}: {CLASS}, drawn length {L} L, and no setting holds it; "
                         f"{SPEC['reference']['heightPx']} px is the height this part gives the Brigand Quarrelmaster as he stands on the "
                         "approved sheet EN4 (EN4-2, the hood's top to the boots), to which cut-keys.py scales every key. "
                         "tests/world/bodies/big/keys.test.ts reads the plan's table in src/data and fails if this number parts from it."},
        'anchor': [SPEC['canvas']['footX'], SPEC['canvas']['footY']],
        'frames': frames,
        'looks': [{'kind': 'enemy', 'look': BODY_ID, 'form': FORM, 'sets': sets}],
    }
    # the stronger form's frames and sets stand aside, in the file the packer does not read
    further = {
        'note': 'MADE BY make-part.py of this folder. The frames and the sets of the stronger form, in part.json\'s own words. '
                'The game\'s packer reads part.json alone, so these are in no pack (the lead\'s ruling of Dec 5, 2026, 8:48 PM MT: '
                'nothing a player cannot see is packed); src/world/bodies/big/whole-part.mjs reads the two files as one.',
        'part': part['part'],
        'frames': [f for f in frames if is_further(f['name'])],
        'sets': {clip: keys for clip, keys in sets.items() if further_set(clip)},
    }
    part['frames'] = [f for f in frames if not is_further(f['name'])]
    part['looks'][0]['sets'] = {clip: keys for clip, keys in sets.items() if not further_set(clip)}
    with open(os.path.join(HERE, 'part.json'), 'w') as f:
        json.dump(part, f, indent=2)
        f.write('\n')
    aside = os.path.join(HERE, 'further.json')
    if further['frames']:
        with open(aside, 'w') as f:
            json.dump(further, f, indent=2)
            f.write('\n')
    elif os.path.exists(aside):
        os.remove(aside)

    # the layers' numbers for the painter
    foot = np.array([SPEC['canvas']['footX'], SPEC['canvas']['footY']], float)
    brace_top = hood_top(os.path.join(HERE, 'layers', 'body.png'))
    moves = {}
    for n in names:
        if n.rsplit('-', 1)[0] in whole:
            continue
        d = (hood_top(os.path.join(HERE, 'keys', n + '.png')) - brace_top) / px_l
        moves[n] = [round(float(d[0]), 4), round(float(d[1]), 4)]

    def layer(row, crank):
        p, tip, start = np.array(row['pivot'], float), np.array(row['mouth'], float), np.array(row['lineFrom'], float)
        along = tip - start
        m = (tip - p) / px_l
        said = {'paintedRad': round(math.atan2(along[1], along[0]), 5), 'mouthL': [round(float(m[0]), 4), round(float(m[1]), 4)]}
        # the knuckle of the crank's handle, where layers.json names the layer's handle: the outline's own point,
        # moved by `shift` where the handle was lifted off the whole man and moved to meet the layer (turn-crank.py)
        if crank in LSPEC:
            k = (np.array(LSPEC[crank]['knuckle'], float) + np.array(LSPEC[crank].get('shift', [0, 0]), float) - p) / px_l
            said['knuckleL'] = [round(float(k[0]), 4), round(float(k[1]), 4)]
        return said

    # how far the weapon reaches from its anchor, whatever its angle: the farthest painted pixel of each of its
    # pictures, and past it the dark edge derive.py lays outside the paint (the plan's width, soft over a pixel)
    lines = json.load(open(os.path.join(ROOT, 'src/world/bodies/plan-lines.json')))['values']
    outside = (lines['edge_dark_L']['value'] - lines['edge_dark_inside_L']['value']) * px_l
    far = 0.0
    for f in frames:
        if 'anchor' not in f or f['name'].startswith('edge-'):
            continue
        ys, xs = np.nonzero(np.array(Image.open(os.path.join(HERE, f['file'])).convert('RGBA'))[..., 3])
        ax, ay = f['anchor']
        far = max(far, float(np.sqrt(np.maximum(np.abs(xs - ax), np.abs(xs + 1 - ax)) ** 2 + np.maximum(np.abs(ys - ay), np.abs(ys + 1 - ay)) ** 2).max()))
    reach = math.ceil(far + outside + 2) / px_l

    aims, rad = LSPEC['aims'], math.radians
    row = {
        'pivotL': [round(float(v), 4) for v in (np.array(pivot, float) - foot) / px_l],
        'keys': moves,
        'level': layer(LAYERS['bow'], 'crank'), 'down': layer(LAYERS['bowDown'], 'crankDown'),
        'handOverRad': round(rad(LSPEC['handOverAt']['down']), 5), 'easeRad': round(rad(LSPEC['ease']['overDeg']), 5),
        'restRad': round(rad(aims['restLowDeg']), 5), 'kickRad': round(rad(aims['kickDeg']), 5),
        'dipRad': round(rad(aims['dipDeg']), 5), 'tipRad': round(rad(aims['tipDeg']), 5),
        'crankTurn': [f'bow-{k}' for k in LAYERS['crank']['turn']],
        'reachL': round(reach, 4),
    }
    if 'crankDown' in LAYERS:
        row['downTurn'] = [f'bowdown-{k}' for k in LAYERS['crankDown']['turn']]
    if strong:
        row['stronger'] = {'level': layer(LAYERS['dreadBow'], 'dreadCrank'), 'down': layer(LAYERS['dreadBowDown'], 'dreadCrankDown'),
                           'crankTurn': [f'dreadbow-{k}' for k in LAYERS['dreadCrank']['turn']]}
        if 'dreadCrankDown' in LAYERS:
            row['stronger']['downTurn'] = [f'dreadbowdown-{k}' for k in LAYERS['dreadCrankDown']['turn']]
    out = os.path.join(ROOT, OUT)
    kept = json.load(open(out)) if os.path.exists(out) else {'note': 'MADE BY assets-src/<part>/make-part.py of each body painted in layers, from its layers.json and layers/index.json. Never edit by hand.', 'parts': {}}
    kept['parts'][os.path.basename(HERE)] = row
    with open(out, 'w') as f:
        json.dump(kept, f, indent=1)
        f.write('\n')
    print(len(frames), 'frames,', len(sets), 'sets,', L, 'L at line', line)
    print(json.dumps(row))


if __name__ == '__main__':
    main()
