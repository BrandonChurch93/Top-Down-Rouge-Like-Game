"""THE SIX GROUPS OF PAVING CUT INTO PIECES, FOR A SHEET ALONE (the lead's order of Dec 6, 2026, 8:30 AM MT: "the paving
groups' repeat (the thing that does read as a repeat): a sheet of two ways to break it at the whole field and at the
closer start, nothing built before my word"). This is the second way's cut: each kept group parted along its own
joints into a few pieces, so that a laid group may lie as some of its pieces and the field holds many more outlines
than six.
  python3 assets-src/floor-la1/offer_pieces.py <a folder under out/>
NOTHING OF THE GAME IS CUT and no take is made: it reads the six kept files paving_a.png to paving_f.png and writes,
into the folder it is given, each piece as a file of its group's own size with the group's px of that piece and
nothing else (paving_a_p1.png ...), a part.json (the floor's own with one frame more for each piece) and offer.json
(the table the dev page lays the pieces by). The still's script lays assets-src/ under out/ by links with those files
beside the kept ones and packs it with the game's own packer (courtyard-still.mjs, --offer).
HOW A GROUP IS PARTED: its slabs are found (the pale tops: light and warmer than green, opened by one px, each joined
patch of at least SLAB px one slab); every px that holds paint goes to the slab nearest to it (so the line between
two pieces runs in the joint between two slabs, never through a slab's face); the slabs are gathered into the
group's number of pieces by their middles (the plain k-means, begun from slabs spread along the group's long way, the
same every run: no random number). A piece is then grown by GROW px into its neighbours' px, so that two pieces laid
side by side leave no line of grass in the joint they share.
WHERE A PIECE LIES: the game lays a group with the middle of its packed frame on the group's place (the packer cuts a
frame to the box of its alpha as cleaned: above CLEAN_LO of 255; pipeline/art/lib/image.mjs, cleanAlpha and alphaBox)
and draws it as wide as the file is (src/world/floors/frames.json). A piece's frame carries that middle as its anchor,
in px of the file, and the table gives the anchor as shares of the piece's own packed box and the piece's size as it
is drawn, so that all of a group's pieces laid at the group's place make the group where it lies today.
The PICKS stand in PICK below and nowhere else; none is a number of the game."""
import hashlib, json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
# 'pieces': how many pieces each group is parted into (by eye on the six at three times their size: a piece of two
# to five whole slabs still reads as paving; the two strips and the large block bear four, the small ones three).
# 'lum', 'warm': a slab's top is lighter than 'lum' of 255 and its red is more than its green by 'warm' (the joints,
# the side faces and the moss are darker or greener). 'slab': the least px of a slab that may begin a piece.
# 'grow': px a piece is grown into its neighbours.
PICK = {'pieces': {'paving_a': 4, 'paving_b': 4, 'paving_c': 4, 'paving_d': 3, 'paving_e': 3, 'paving_f': 3},
        'lum': 120, 'warm': 12, 'slab': 40, 'grow': 1}
# The packer's own cleaning of a see-through frame's alpha (pipeline/art/lib/image.mjs, cleanAlpha: lo = 12).
CLEAN_LO = 12
LUM = np.array([0.299, 0.587, 0.114])


def box_of(mask):
    ys, xs = np.nonzero(mask)
    return int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1


def part_group(a, pieces):
    """The piece's number (1..pieces) of every px that holds paint after the packer's cleaning; 0 elsewhere."""
    paint = a[..., 3] > CLEAN_LO
    rgb = a[..., :3].astype(np.float64)
    top = paint & (rgb @ LUM > PICK['lum']) & (rgb[..., 0] > rgb[..., 1] + PICK['warm'])
    top = ndi.binary_opening(top, iterations=1)
    lab, n = ndi.label(top)
    sizes = ndi.sum(top, lab, range(1, n + 1))
    keep = [i + 1 for i in range(n) if sizes[i] >= PICK['slab']]
    assert len(keep) >= pieces, (len(keep), pieces)
    mids = np.array(ndi.center_of_mass(top, lab, keep))[:, ::-1]  # x, y
    wts = np.array([sizes[i - 1] for i in keep], dtype=np.float64)
    # the long way of the group: the first axis of its slabs' middles
    c = (mids * wts[:, None]).sum(0) / wts.sum()
    _, _, vt = np.linalg.svd((mids - c) * np.sqrt(wts)[:, None], full_matrices=False)
    along = (mids - c) @ vt[0]
    order = np.argsort(along, kind='stable')
    # begun from the slabs at even steps along that way
    cent = mids[[order[int((j + 0.5) * len(order) / pieces)] for j in range(pieces)]].copy()
    own = np.zeros(len(keep), dtype=int)
    for _ in range(50):
        d = ((mids[:, None, :] - cent[None, :, :]) ** 2).sum(2)
        new = d.argmin(1)
        for j in range(pieces):
            if not (new == j).any(): new[d[:, j].argmin()] = j
        if (new == own).all() and _ > 0: break
        own = new
        for j in range(pieces): cent[j] = (mids[own == j] * wts[own == j, None]).sum(0) / wts[own == j].sum()
    # pieces numbered along the long way
    rank = np.argsort([along[own == j].mean() for j in range(pieces)], kind='stable')
    number = {int(j): r + 1 for r, j in enumerate(rank)}
    seeds = np.zeros(lab.shape, dtype=np.int32)
    for i, slab in enumerate(keep): seeds[lab == slab] = number[int(own[i])]
    # every px of paint to the nearest slab's piece
    idx = ndi.distance_transform_edt(seeds == 0, return_distances=False, return_indices=True)
    piece = seeds[idx[0], idx[1]]
    piece[~paint] = 0
    return piece, paint, len(keep)


def main():
    if len(sys.argv) != 2: sys.exit(__doc__)
    folder = os.path.abspath(sys.argv[1])
    assert os.sep + 'out' + os.sep in folder + os.sep and not folder.startswith(HERE), 'an offer is written under out/ alone'
    os.makedirs(folder, exist_ok=True)
    for n in os.listdir(folder):
        if n.endswith('.png') or n.endswith('.json'): os.remove(os.path.join(folder, n))
    part = json.load(open(os.path.join(HERE, 'part.json')))
    meta = json.load(open(os.path.join(ROOT, 'src', 'world', 'floors', 'frames.json')))
    ppl = meta['pxPerL']
    table, said = {}, {}
    frames = list(part['frames'])
    for name, pieces in PICK['pieces'].items():
        row = next(f for f in part['frames'] if f['name'] == name)
        a = np.asarray(Image.open(os.path.join(HERE, row['file'])).convert('RGBA'))
        piece, paint, slabs = part_group(a, pieces)
        gx0, gy0, gx1, gy1 = box_of(paint)
        # the game draws the packed frame (gx1-gx0 px wide) as wide as the file: frames.json's wL
        kx, ky = meta['frames'][name]['wL'] * ppl / (gx1 - gx0), meta['frames'][name]['hL'] * ppl / (gy1 - gy0)
        mid = [(gx0 + gx1) / 2, (gy0 + gy1) / 2]
        rows, px = [], 0
        for j in range(1, pieces + 1):
            own = piece == j
            grown = ndi.binary_dilation(own, iterations=PICK['grow']) & paint if PICK['grow'] else own
            out = a.copy()
            out[~grown] = 0
            x0, y0, x1, y1 = box_of(out[..., 3] > CLEAN_LO)
            file = f'{name}_p{j}.png'
            Image.fromarray(out).save(os.path.join(folder, file))
            frames.append({'name': f'{name}_p{j}', 'file': file, 'from': row['from'], 'anchor': mid})
            rows.append({'frame': f'{name}_p{j}', 'px': [x1 - x0, y1 - y0], 'wL': round((x1 - x0) * kx / ppl, 6), 'hL': round((y1 - y0) * ky / ppl, 6),
                         'ax': round((mid[0] - x0) / (x1 - x0), 6), 'ay': round((mid[1] - y0) / (y1 - y0), 6), 'paint_px': int(own.sum())})
            px += (x1 - x0) * (y1 - y0)
        assert int((piece > 0).sum()) == int(paint.sum()), 'every px of paint lies in one piece'
        table[name] = rows
        said[name] = {'file_px': [a.shape[1], a.shape[0]], 'packed_px': [gx1 - gx0, gy1 - gy0], 'slabs': slabs, 'pieces': pieces, 'pieces_px': px,
                      'sha256': hashlib.sha256(open(os.path.join(HERE, row['file']), 'rb').read()).hexdigest()}
        print(f"{name}: {slabs} slabs in {pieces} pieces; the group's packed box {gx1 - gx0}x{gy1 - gy0} px, its pieces' boxes {px} px together: " + ', '.join(f"{r['px'][0]}x{r['px'][1]}" for r in rows))
    part['frames'] = sorted(frames, key=lambda f: f['name'])
    json.dump(part, open(os.path.join(folder, 'part.json'), 'w'), indent=2)
    groups_px = sum(v['packed_px'][0] * v['packed_px'][1] for v in said.values())
    pieces_px = sum(v['pieces_px'] for v in said.values())
    json.dump({'part': 'floor-la1', 'made_by': 'assets-src/floor-la1/offer_pieces.py', 'pick': PICK, 'pieces': table, 'groups': said,
               'groups_px': groups_px, 'pieces_px': pieces_px, 'pieces_megabytes': round(pieces_px * 4 / 2 ** 20, 3)}, open(os.path.join(folder, 'offer.json'), 'w'), indent=2)
    print(f'the six groups {groups_px} px of boxes, their {sum(PICK["pieces"].values())} pieces {pieces_px} px ({pieces_px * 4 / 2 ** 20:.2f} megabytes of picture memory as px by four bytes)')


if __name__ == '__main__':
    main()
