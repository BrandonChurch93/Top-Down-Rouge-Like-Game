#!/usr/bin/env python3
"""Cuts the head of each key as a layer of its own, by code (no picture is generated here).

Run: python3 assets-src/<this part>/crest.py      (make.py runs it last)

The plan (game-plan/ENEMIES-animation.md l.32, LR168): an elite is painted `As its regular, plus head or crest`
on a layer of its own; l.49: between keys each moving layer travels. PICK, the lead's word of Dec 3, 2026,
4:32 AM MT (`the head cut from each key by code as its own layer, eased between keys by the tick, no take`):
the head is not painted apart; it is cut out of each whole key inside the oval that crest.json marks for that
key ([centre x, centre y, half width, half height] and, where the head leans, its lean in degrees), and the body under it is closed by code. From each key keys/<key>.png:

  crest/head/<key>.png         the key inside its oval, the oval's rim feathered, with the outline pair
                               (edge/<key>.png) of that place laid over it
  crest/nohead/<key>.png       the key with the oval's core filled from its rim inward (each pixel the mean of
                               its four neighbours: colours and clearness run smoothly from the body on one side
                               to the ground on the other, and the fill closes where it is half clear), so that
                               no second head stands where the head was; with the outline pair outside the oval
                               laid over it
  crest/flash-head/<key>.png   the head's shape in white (for the rim round the head and the flash of a hit)
  crest/flash-nohead/<key>.png the shape of nohead in white (for the rim and the flash of what stays)

The outline pair is laid into the two layers here, and not handed over as two frames more, to spare the
sheets a third of the picture memory the layers cost (the painter lays the pair over the key in the same
colour and clearness, src/world/bodies/regular.ts, so the picture is the same).
head + nohead laid on the same anchor give the key again where the head has not moved. The feather is the
plan's dark edge width (`edge_dark_L`, src/world/bodies/plan-lines.json), so no number is typed for it.
Where an oval cannot part the head from what passes under it (a foreleg under the jaw), crest.json's `stays`
names that place of the key as polygons ([[x, y], ...] on the key's canvas): nothing of a place goes with the
head, and the body keeps it as the key painted it (the rim between them feathered as the oval's is).
A key of crest.json's `still` is one the head never travels from (the last key of a clip that ends by a cut or
by the body's going: clip.ts): it gets its head alone, which says where the head of the key before travels to.
Where a piece of the head stands outside the oval (a helm's spike beside the face: the oval would cut it in two,
half of it would stay on the body and the body would be filled behind the other half), crest.json's `rides`
names that place of the key as polygons: the whole of a place goes with the head, sharp at its rim, and the
body holds nothing there, for under it lies the ground (the fill meets ground at the place and closes before
it). The outline pair is the whole key's: in a place the body's rim is made anew from what the body holds, by
the plan's own widths (`edge_dark_L`, `edge_dark_inside_L`, `edge_contour_alpha_pct`, `edge_dark_rgb`), and the
head keeps of the key's pair only what runs along the head's own paint (row O3349 of work/OWED.md).
It ends by adding its frames to part.json (each with the key's own `from`) and its files to marks.json.
"""
import hashlib, json, os, shutil
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
from scipy.sparse import lil_matrix, csr_matrix
from scipy.sparse.linalg import spsolve

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
KINDS = ('nohead', 'head', 'flash-nohead', 'flash-head')
# The fill closes where it is half clear: under CLOSE_FROM of full it is ground, over CLOSE_TO it is body.
# PICK (numbers of this script's picture work, none of the game): a soft membrane would stand as a haze where
# the head was (seen on the first run, Dec 3, 2026, 4:40 AM MT); a band this narrow closes the body with an edge.
CLOSE_FROM, CLOSE_TO = 0.4, 0.6


def oval(shape, cx, cy, rx, ry, feather, lean=0.0):
    """The share of each pixel inside the oval: 1 in its core, falling to 0 over `feather` pixels at its rim.
    `lean`, in degrees: how far the oval's upright axis (the one `ry` lies on) leans, its top to the left and
    its foot to the right (a head with horns swept back stands so); 0 is an upright oval."""
    y, x = np.mgrid[0:shape[0], 0:shape[1]]
    s, c = np.sin(np.radians(lean)), np.cos(np.radians(lean))
    across, along = (x - cx) * c - (y - cy) * s, (x - cx) * s + (y - cy) * c
    # the distance inward from the rim, in pixels (exact along the axes, close between them)
    r = np.sqrt((across / rx) ** 2 + (along / ry) ** 2)
    inward = (1 - r) * min(rx, ry)
    return np.clip(inward / feather, 0, 1)


def place(shape, corners, feather):
    """The share of each pixel that lies in the polygon `corners` ([[x, y], ...], pixels of the key's canvas):
    1 from half a `feather` inside its rim, falling to 0 half a feather outside it."""
    mask = Image.new('L', (shape[1], shape[0]), 0)
    ImageDraw.Draw(mask).polygon([tuple(c) for c in corners], fill=255)
    inner = np.array(mask) > 0
    signed = ndimage.distance_transform_edt(inner) - ndimage.distance_transform_edt(~inner)
    return np.clip(0.5 + signed / feather, 0, 1)


def dark_rim(paint, outside, inside):
    """The share of each pixel in the plan's dark edge round `paint` (as derive.py's band: `outside` pixels
    beyond the contour, `inside` pixels within it, soft over one pixel)."""
    s = np.where(paint, ndimage.distance_transform_edt(paint) - 0.5, -(ndimage.distance_transform_edt(~paint) - 0.5))
    return np.clip(s + outside + 0.5, 0, 1) * np.clip(inside - s + 0.5, 0, 1)


def whole_pieces(m, solid, feather):
    """The oval's share `m` mended so that it cuts no crumb loose. Where the oval's rim runs along the key's
    edge it can cut a crumb off what stays (the tip of a nose, a jaw or a fang in the rim's feather or beyond
    it: it would stay behind as a dot while the head travels) or off what goes (a sliver of a wing inside the
    rim: it would travel with the head). What stays is the key outside the oval's core, what goes is the key
    inside the oval; of each the largest piece is the body or the head, and every other piece no larger than
    a crumb goes over to the other side, whole, with room round it for its share of the outline pair.
    PICK (numbers of this script's picture work, none of the game; first run without them Dec 3, 2026, 6:10 AM
    MT): a crumb is no larger than a square of three feathers a side (a fang's tip is, a paw the oval cuts from
    its leg is not: a paw must never travel with the head); the room is half a feather, the outline's width."""
    m = m.copy()
    room = ndimage.generate_binary_structure(2, 2)
    grow, crumb = int(np.ceil(feather / 2)), (3 * feather) ** 2
    for stays, share in ((True, 1.0), (False, 0.0)):
        pieces, n = ndimage.label(solid & ((m < 1) if stays else (m > 0)))
        if n < 2:
            continue
        sizes = ndimage.sum(np.ones_like(pieces), pieces, range(1, n + 1))
        small = [i + 1 for i in range(n) if i != int(np.argmax(sizes)) and sizes[i] <= crumb]
        m[ndimage.binary_dilation(np.isin(pieces, small), room, iterations=grow)] = share
    return m


def fill(pre, core):
    """Premultiplied RGBA `pre` with the pixels of `core` replaced by the membrane through its rim."""
    ys, xs = np.nonzero(core)
    n = len(ys)
    number = -np.ones(core.shape, int)
    number[ys, xs] = np.arange(n)
    a = lil_matrix((n, n))
    b = np.zeros((n, 4))
    for i, (y, x) in enumerate(zip(ys, xs)):
        a[i, i] = 4
        for yy, xx in ((y - 1, x), (y + 1, x), (y, x - 1), (y, x + 1)):
            j = number[yy, xx]
            if j >= 0:
                a[i, j] = -1
            else:
                b[i] += pre[yy, xx]
    a = csr_matrix(a)
    out = pre.copy()
    for c in range(4):
        out[ys, xs, c] = spsolve(a, b[:, c])
    return out


def over(top, under):
    """Straight RGBA `top` laid over `under`, as the game lays one picture over another."""
    ta, ua = top[..., 3:4] / 255, under[..., 3:4] / 255
    a = ta + ua * (1 - ta)
    out = np.zeros_like(under)
    out[..., :3] = np.where(a > 0, (top[..., :3] * ta + under[..., :3] * ua * (1 - ta)) / np.maximum(a, 1e-6), 0)
    out[..., 3:4] = a * 255
    return out


def save(arr, kind, key):
    arr = np.clip(np.round(arr), 0, 255).astype(np.uint8)
    arr[arr[..., 3] == 0] = 0
    Image.fromarray(arr, 'RGBA').save(os.path.join(HERE, 'crest', kind, key + '.png'), optimize=True)


def main():
    spec = json.load(open(os.path.join(HERE, 'crest.json')))
    part = json.load(open(os.path.join(HERE, 'part.json')))
    lines = json.load(open(os.path.join(ROOT, 'src/world/bodies/plan-lines.json')))['values']
    feather = lines['edge_dark_L']['value'] * part['size']['px'] / part['size']['L']
    index = json.load(open(os.path.join(HERE, 'keys', 'index.json')))['keys']
    if sorted(spec['heads']) != sorted(index):
        raise SystemExit(f'crest.json marks {sorted(set(spec["heads"]) ^ set(index))} apart from the keys cut')
    still = set(spec['still'])
    stays = spec.get('stays', {})
    if set(stays) - set(index) or set(stays) & set(spec['still']):
        raise SystemExit(f'crest.json: `stays` names {sorted((set(stays) - set(index)) | (set(stays) & set(spec["still"])))}, which are no keys the head travels from')
    rides = spec.get('rides', {})
    if set(rides) - set(index) or set(rides) & set(spec['still']):
        raise SystemExit(f'crest.json: `rides` names {sorted((set(rides) - set(index)) | (set(rides) & set(spec["still"])))}, which are no keys the head travels from')
    px_per_l = part['size']['px'] / part['size']['L']
    inside = lines['edge_dark_inside_L']['value'] * px_per_l
    outside = (lines['edge_dark_L']['value'] - lines['edge_dark_inside_L']['value']) * px_per_l
    level = lines['edge_contour_alpha_pct']['value'] / 100 * 255
    dark = [int(lines['edge_dark_rgb']['value'][i:i + 2], 16) for i in (1, 3, 5)]
    if still - set(index):
        raise SystemExit(f'crest.json: `still` names {sorted(still - set(index))}, which are no keys')
    shutil.rmtree(os.path.join(HERE, 'crest'), ignore_errors=True)
    for kind in KINDS:
        os.makedirs(os.path.join(HERE, 'crest', kind))
    for key, (cx, cy, rx, ry, *lean) in sorted(spec['heads'].items()):
        im = np.array(Image.open(os.path.join(HERE, 'keys', key + '.png')).convert('RGBA')).astype(float)
        edge = np.array(Image.open(os.path.join(HERE, 'edge', key + '.png')).convert('RGBA')).astype(float)
        m = whole_pieces(oval(im.shape, cx, cy, rx, ry, feather, *lean), im[..., 3] > 127, feather)
        # what stays with the body though it lies inside the oval (a leg that passes under the jaw): taken out
        # after the crumbs are mended, so that no mending hands a piece of it back to the head
        for corners in stays.get(key, ()):
            m = m * (1 - place(im.shape, corners, feather))
        # what rides with the head though it stands outside the oval (a helm's spike beside the face): the
        # whole of its place joins the head, after the stays, sharp at its rim
        ride = np.zeros(m.shape, bool)
        for corners in rides.get(key, ()):
            ride |= place(im.shape, corners, feather) > 0.5
        m = np.maximum(m, ride)
        core = m >= 1
        if core[0].any() or core[-1].any() or core[:, 0].any() or core[:, -1].any():
            raise SystemExit(f'{key}: the oval of crest.json leaves the canvas')
        head = im.copy()
        head[..., 3] *= m
        pre = im.copy()
        pre[..., :3] *= im[..., 3:4] / 255
        # under what rides lies the ground: the fill meets ground there, and the place itself is not filled
        pre[ride] = 0
        filled = fill(pre, core & ~ride)
        body = filled.copy()
        al = np.maximum(filled[..., 3:4], 1e-6)
        body[..., :3] = np.where(filled[..., 3:4] > 0.5, filled[..., :3] * 255 / al, 0)
        body[..., 3] = 255 * np.clip((filled[..., 3] / 255 - CLOSE_FROM) / (CLOSE_TO - CLOSE_FROM), 0, 1)
        body[~core] = im[~core]
        body[ride] = 0
        e_head, e_body = edge.copy(), edge.copy()
        e_head[..., 3] *= m
        e_body[..., 3] *= 1 - m
        if ride.any():
            # the body's rim in the place, made anew from what the body holds; the head keeps of the key's
            # pair what runs along its own paint (the rest is the rim of what stays under it)
            e_body[ride, :3] = dark
            e_body[ride, 3] = 255 * dark_rim(body[..., 3] >= level, outside, inside)[ride]
            e_head[ride, 3] = np.minimum(e_head[ride, 3], 255 * dark_rim((im[..., 3] >= level) & (m >= 0.5), outside, inside)[ride])
        flash, f_body = np.zeros_like(im), np.zeros_like(im)
        flash[..., :3] = f_body[..., :3] = 255
        flash[..., 3] = head[..., 3]
        f_body[..., 3] = body[..., 3]
        made = (('nohead', over(e_body, body)), ('head', over(e_head, head)), ('flash-nohead', f_body), ('flash-head', flash))
        for kind, arr in made:
            if kind == 'head' or key not in still:
                save(arr, kind, key)
    # the frames and the marks: each made file with its key's own original
    own = {f['name']: f for f in part['frames']}
    part['frames'] = [f for f in part['frames'] if not f['file'].startswith('crest/')]
    in_order = [k for keys in part['looks'][0]['sets'].values() for k in keys]
    made = [(kind, key) for kind in KINDS for key in in_order if kind == 'head' or key not in still]
    for kind, key in made:
        part['frames'].append({'name': f'{kind}-{key}', 'file': f'crest/{kind}/{key}.png', 'from': own[key]['from']})
    with open(os.path.join(HERE, 'part.json'), 'w') as f:
        json.dump(part, f, indent=2)
        f.write('\n')
    marks_path = os.path.join(HERE, 'marks.json')
    marks = json.load(open(marks_path))
    part_dir = os.path.relpath(HERE, ROOT).replace(os.sep, '/')
    marks['files'] = {p: v for p, v in marks['files'].items() if '/crest/' not in p}
    for kind, key in made:
        marks['files'][f'{part_dir}/crest/{kind}/{key}.png'] = marks['files'][f'{part_dir}/keys/{key}.png']
    if 'crest.py' not in marks['made_by']:
        marks['made_by'].append('crest.py')
    with open(marks_path, 'w') as f:
        json.dump(marks, f, indent=1)
        f.write('\n')
    print(f'{part["part"]}: the head of {len(in_order)} keys cut as its own layer (feather {feather:.2f} px), crest/ written: {len(made)} frames ({len(KINDS)} a key that travels, its head alone for {len(still)} that stand)')


if __name__ == '__main__':
    main()
