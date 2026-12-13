#!/usr/bin/env python3
"""THE RING'S COINS: cuts the loose coins of the death's third key as keys of the Fox's part (row O2648).

Run: PYTHONDONTWRITEBYTECODE=1 python3 assets-src/body-la1-fox-plunder-rider/ring.py
     after cut-keys.py, make-part.py and derive.py. No take is made: every pixel it writes is a pixel of a key
     that lies in keys/ already.

WHY (the lead's gp241 of Dec 12, 2026, 11:29 PM MT, a WORKING look and no finished one): the ring of the death's
last key becomes `the coins of key 3 at their painted sizes, laid in an oval about the wreck, the near half before
the wreck, fading with the key`, made `by no take`; to this painter: `cut the ten loose coins of key 3 as pictures
of the Foxs part at their painted sizes`. The giants' painter, who lays them (src/world/bodies/big/fox.ts), asked
the cut the same night for frames `beside coin-1, each with its edge- pair as coin-1 has, each anchored at the
middle of its own paint`, named in part.json and listed under `coins` of keys/index.json `as one list in a fixed
order ... the largest first`, so that his code types no count.

WHAT IS A COIN OF THE RING (keys.json, layers.coins.ring): a loose GOLD piece of the key `cutFrom`, found by
cut-keys.py's own take_coins (the same gold, the same rim, the same heart as the coins of the run), whose paint is no
more than `acrossAtMostPx` px across, the longer side of its box. The other loose gold pieces of that key (the
crowns, the goblet, the bar, the statuette) and the loose piece that is not gold (a board of the chest) are no coin
and are left where they are. The count is typed nowhere: it is what the rule finds, and the script says it.

WHAT IT WRITES, and nothing else:
  keys/<set>-<n>.png   the coin with its faint rim on the body's canvas, where it lies in `cutFrom`, pixel for pixel;
                       n from one, the largest first (pixels of paint; then the further left, then the higher)
  edge/<set>-<n>.png   its outline pair, by derive.py's rule and derive.py's own numbers (its `band`, `value`, `rgb`,
                       `strength`, `PX_PER_L` are called, not copied); a coin is no key of the rider's layer, so the
                       seam's cut does not touch it
  flash/<set>-<n>.png  its own shape in white, as derive.py writes every key's
  keys/index.json      a key for each coin, after every other key, as coin-1's is (`layer`: coin, `cutFrom`, `anchor`:
                       the middle of its solid heart in canvas px, with the sheet, the sheet's sha256, its box and its
                       factor from `cutFrom`), and the list `coins.ring` with three words beside it
  part.json            the coins' frames and their edges where make-part.py lays them (every key in the index's
                       order, then every edge), and the set `<set>` after the other sets
  marks.json           each coin's key, edge and flash with its sheet and that sheet's sha256, in derive.py's order

`cutFrom` itself is read and never written: it keeps its painted spray (it stands in `keptPainted`).

IT PROVES ITS OWN RULE BEFORE IT WRITES: the edge and the flash of the layer's one coin (coin-1) are made again in
memory by the lines below and must be, pixel for pixel, the files derive.py wrote; part.json's frames and sets and
marks.json's files, made again from the index for every key that is no coin of the ring, must be what lies there.
Where one is not, it stops and writes nothing.

IT REMOVES NO FILE AND NO FOLDER (the prober's word of Dec 12, 2026, 9:46 PM MT; the lead's knp10 (2)): a second run
writes its own files again, byte for byte; a file `<set>-<n>.png` in keys/, edge/ or flash/ that the rule does not
name stops the run by name before anything is written. It makes no temp folder and writes no bytecode.

AFTER A LATER RUN OF cut-keys.py (which writes the index anew, without the ring) this script is run again BEFORE
make-part.py and derive.py: both read every key of keys/ from the index and stop at a coin the index does not name.
"""
import sys

sys.dont_write_bytecode = True                                           # cut-keys.py and derive.py are loaded below: no __pycache__ beside them

import hashlib, importlib.util, io, json, os
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
SUBS = ('keys', 'edge', 'flash')


def stop(why):
    raise SystemExit('ring.py: ' + why)


def script(name):
    """A script of this folder as a module: its functions and its numbers are called, none is copied. Neither
    cut-keys.py nor derive.py writes anything when it is loaded (each writes in its main alone)."""
    spec = importlib.util.spec_from_file_location(name.replace('-', '_').replace('.py', ''), os.path.join(HERE, name))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def held(rel, indent, newline):
    """A record as it lies, and its text; it must be the text json writes of it, or this script would change more than it says."""
    text = open(os.path.join(HERE, rel), encoding='utf-8').read()
    data = json.loads(text)
    if json.dumps(data, indent=indent) + newline != text:
        stop(f'{rel} is not written as its script writes it (json, indent {indent}): it is not touched')
    return data


def png(array):
    """A picture's bytes as every key of the folder is saved (PNG, optimize)."""
    out = io.BytesIO()
    Image.fromarray(array, 'RGBA').save(out, format='PNG', optimize=True)
    return out.getvalue()


def pixels(rel):
    return np.asarray(Image.open(os.path.join(HERE, rel)).convert('RGBA')).copy()


def edge_of(der, im):
    """derive.py's rule for one key of no layer `over` (its main, the lines from `a = im[..., 3]` to the canvas' stop)."""
    inside = der.value('edge_dark_inside_L') * der.PX_PER_L
    outside = (der.value('edge_dark_L') - der.value('edge_dark_inside_L')) * der.PX_PER_L
    if outside > der.value('edge_dark_outside_max_L') * der.PX_PER_L + 1e-9:
        stop('the dark edge would stand further outside than the plan allows')
    ivory = der.value('edge_ivory_L') * der.PX_PER_L
    level = der.value('edge_contour_alpha_pct') / 100 * 255
    dark, pale = np.array(der.rgb('edge_dark_rgb'), float), np.array(der.rgb('edge_ivory_rgb'), float)
    m = im[..., 3].astype(float) >= level
    s = np.where(m, ndimage.distance_transform_edt(m) - 0.5, -(ndimage.distance_transform_edt(~m) - 0.5))
    cd, ci = der.band(s, -outside, inside), der.band(s, inside, inside + ivory) * der.strength()
    total = np.clip(cd + ci, 0, 1)
    out = np.zeros_like(im)
    w = np.maximum(cd + ci, 1e-9)[..., None]
    out[..., :3] = np.round((dark * cd[..., None] + pale * ci[..., None]) / w).astype(np.uint8)
    out[..., 3] = np.round(total * 255).astype(np.uint8)
    out[out[..., 3] == 0] = 0
    return out


def flash_of(im):
    """derive.py's flash: the key's own shape in white."""
    fl = np.zeros_like(im)
    fl[..., :3] = 255
    fl[..., 3] = im[..., 3]
    fl[fl[..., 3] == 0] = 0
    return fl


def cut():
    """Everything the run writes, in memory: {path under this folder: bytes}, and the lines it says. Writes nothing."""
    ck, der = script('cut-keys.py'), script('derive.py')
    spec = json.load(open(os.path.join(HERE, 'keys.json')))
    rule = spec['layers']['coins']
    ring = rule.get('ring') or stop('keys.json names no layers.coins.ring')
    src, pre = ring['cutFrom'], ring['set'] + '-'
    if src not in rule['keptPainted']:
        stop(f'{src} does not keep its painted spray (keys.json, layers.coins.keptPainted): its coins are taken out by cut-keys.py already')
    whole = held('keys/index.json', 1, '')
    index, cv = whole['keys'], whole['canvas']
    foot = (cv['footX'], cv['footY'])
    one = whole['coins']['frame']                                        # the layer's one coin: the rule is proved on it
    if src not in index or one not in index:
        stop(f'keys/index.json names no key {src} or no key {one}')
    sheet = index[src]['sheet']
    if hashlib.sha256(open(os.path.join(HERE, sheet), 'rb').read()).hexdigest() != index[src]['sheetSha256']:
        stop(f'{sheet} is not the file keys/index.json names for {src} (sha256 differs)')

    # the rule proved on coin-1 before anything is made by it
    im1 = pixels(f'keys/{one}.png')
    if not np.array_equal(edge_of(der, im1), pixels(f'edge/{one}.png')):
        stop(f'the edge of {one} made by this script is not edge/{one}.png as derive.py wrote it: the rule here is not derive.py\'s')
    if not np.array_equal(flash_of(im1), pixels(f'flash/{one}.png')):
        stop(f'the flash of {one} made by this script is not flash/{one}.png as derive.py wrote it')

    # the loose gold pieces of the key, as cut-keys.py finds the coins of the run
    px = pixels(f'keys/{src}.png')
    if [px.shape[1], px.shape[0]] != [cv['width'], cv['height']]:
        stop(f'keys/{src}.png is not on the body\'s canvas')
    _, places, gone, left, cleared = ck.take_coins(px, rule, foot)
    if gone != len(places):
        stop(f'{src}: {gone} loose gold pieces hold {len(places)} hearts: a piece of two coins is not parted by this script')
    found, others = [], []
    for place, rim in zip(places, cleared):
        paint = rim & (px[..., 3] > ck.ALPHA_MIN)
        ys, xs = np.where(paint)
        wide, tall = int(xs.max() - xs.min()) + 1, int(ys.max() - ys.min()) + 1
        if max(wide, tall) > ring['acrossAtMostPx']:
            others.append(f'{wide}x{tall} at {int(xs.min())},{int(ys.min())}')
            continue
        if ndimage.label(paint)[1] != 1:
            stop(f'{src}: the coin at {int(xs.min())},{int(ys.min())} is not one piece of paint')
        found.append((-int(paint.sum()), int(xs.min()), int(ys.min()), place, rim))
    if not found:
        stop(f'{src} holds no loose gold piece of {ring["acrossAtMostPx"]} px or less across')
    found.sort(key=lambda f: f[:3])                                      # the largest first; then the further left, then the higher

    files, said, names = {}, [], []
    for n, (area, x0, y0, place, rim) in enumerate(found, 1):
        name = f'{pre}{n}'
        names.append(name)
        alone = px.copy()
        alone[~rim] = 0
        edge = edge_of(der, alone)
        if edge[0].any() or edge[-1].any() or edge[:, 0].any() or edge[:, -1].any():
            stop(f'{name}: the edge touches the canvas')
        ys, xs = np.where(rim)
        files[f'keys/{name}.png'], files[f'edge/{name}.png'], files[f'flash/{name}.png'] = png(alone), png(edge), png(flash_of(alone))
        if name in index and index[name].get('cutFrom') != src:
            stop(f'{name} is a key of the index already, and no coin of this ring')
        index.pop(name, None)                                            # a second run: the coin is named again, after every other key
        index[name] = {'dustTakenOut': 0, 'loose': 0, 'coins': [], 'sheet': sheet, 'sheetSha256': index[src]['sheetSha256'],
                       'sheetBox': list(index[src]['sheetBox']), 'factor': index[src]['factor'],
                       'box': [int(xs.min()), int(ys.min()), int(xs.max() - xs.min()) + 1, int(ys.max() - ys.min()) + 1],
                       'layer': 'coin', 'cutFrom': src, 'anchor': [round(place[0] + foot[0], 1), round(place[1] + foot[1], 1)]}
        said.append(f'{name}: {-area} px of paint, box {index[name]["box"]}, anchor {index[name]["anchor"]}')
    for name in [k for k in index if k.startswith(pre) and k not in names]:
        stop(f'{name} is a key of the index that this rule does not name: it is taken out by hand, never by this script')
    for sub in SUBS:                                                     # this script removes nothing: a coin's file the rule does not name stops it
        for old in sorted(os.listdir(os.path.join(HERE, sub))):
            if old.startswith(pre) and old.endswith('.png') and old[:-4] not in names:
                stop(f'{sub}/{old} lies there and the rule does not name it: it is moved by hand, on its owner\'s word, and never by this script')
    whole['coins'].update({
        'ring': names, 'ringSet': ring['set'], 'ringCutFrom': src,
        'ringHow': ("Made by ring.py from keys.json (layers.coins.ring), after cut-keys.py. `ring`: the keys of the ring's coins, the largest "
                    "first, each a frame of part.json with its edge (`edge-<key>`), a layer cut on the body's canvas where the coin lies in "
                    "`ringCutFrom` at its painted size, and hung by its own `anchor` (canvas px: the middle of the coin's solid paint), as "
                    "`frame` is. `ringSet`: their set in part.json. `ringCutFrom` keeps its paint whole. A WORKING look (the lead's gp241 of "
                    "Dec 12, 2026): the pictures come into a pack only with the sheets' builder's pack."),
    })
    files['keys/index.json'] = json.dumps(whole, indent=1).encode()

    # part.json as make-part.py writes its frames and its sets from the index; what is no coin of the ring must be what lies there
    part = held('part.json', 2, '\n')
    frames, sets = [], {}
    for sub, lead in (('keys', ''), ('edge', 'edge-')):
        for k in index:
            frames.append({'name': lead + k, 'file': f'{sub}/{k}.png', 'from': index[k]['sheet'], **({'anchor': index[k]['anchor']} if 'anchor' in index[k] else {})})
    for k in index:
        sets.setdefault(k.rsplit('-', 1)[0], []).append(k)
    for keys in sets.values():
        keys.sort(key=lambda k: int(k.rsplit('-', 1)[1]))
    mine = lambda frame: os.path.basename(frame['file'])[:-4] in names
    if [f for f in frames if not mine(f)] != [f for f in part['frames'] if not mine(f)]:
        stop('part.json\'s frames are not what make-part.py and derive.py write from the index: it is not touched')
    look = part['looks'][0]
    if {k: v for k, v in sets.items() if k != ring['set']} != {k: v for k, v in look['sets'].items() if k != ring['set']} \
            or [k for k in sets if k != ring['set']] != [k for k in look['sets'] if k != ring['set']]:
        stop('part.json\'s sets are not what make-part.py writes from the index: it is not touched')
    part['frames'], look['sets'] = frames, sets
    files['part.json'] = (json.dumps(part, indent=2) + '\n').encode()

    # marks.json as derive.py's trail writes it: every key of keys/ by its name's order, its key, its edge and its flash
    marks = held('marks.json', 1, '\n')
    part_dir = os.path.relpath(HERE, ROOT).replace(os.sep, '/')
    on_disk = {f[:-4] for f in os.listdir(os.path.join(HERE, 'keys')) if f.endswith('.png')}
    if on_disk - set(names) != set(index) - set(names):
        stop('keys/ and keys/index.json do not name the same keys: marks.json is not touched')
    made = {}
    for k in sorted(on_disk | set(names)):
        sha = hashlib.sha256(open(os.path.join(HERE, index[k]['sheet']), 'rb').read()).hexdigest()
        if sha != index[k]['sheetSha256']:
            stop(f'{k}: {index[k]["sheet"]} is not the file keys/index.json names (sha256 differs)')
        for sub in SUBS:
            made[f'{part_dir}/{sub}/{k}.png'] = {'original': f'{part_dir}/{index[k]["sheet"]}', 'sha256': sha}
    is_mine = lambda path: os.path.basename(path)[:-4] in names
    if [(p, v) for p, v in made.items() if not is_mine(p)] != [(p, v) for p, v in marks['files'].items() if not is_mine(p)]:
        stop('marks.json is not what derive.py writes from the index: it is not touched')
    marks['files'] = made
    files['marks.json'] = (json.dumps(marks, indent=1) + '\n').encode()

    said.append(f'{len(names)} coins of the ring cut from {src} ({ring["acrossAtMostPx"]} px across at most); '
                f'{len(others)} loose gold pieces more are no coin ({"; ".join(others)}); {left} loose piece(s) not gold')
    return files, said


def main():
    files, said = cut()
    for rel in sorted(files):
        with open(os.path.join(HERE, rel), 'wb') as f:
            f.write(files[rel])
    for line in said:
        print(line)
    print(f'{len(files)} files written: ' + ', '.join(sorted(files)))


if __name__ == '__main__':
    main()
