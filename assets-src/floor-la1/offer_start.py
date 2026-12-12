"""THE PAVING, THE SMALL STONES AND THE FLOWERS CUT FOR THE CLOSER START, FOR A SHEET ALONE (the lead's order of Dec 7,
2026, 1:35 AM MT, on finding 2 of blind reading 3: "Bring ONE sheet: paving, stones and flowers as drawn today beside
the cut for the start, iPad and upright phone at the closer start at true size, with the cost in picture memory at the
heaviest moment measured by the check of the kit builder or named NOT MEASURED; the solids and the wear are not cut
anew.").
  python3 assets-src/floor-la1/offer_start.py <a folder under out/>
NOTHING OF THE GAME IS CUT and no take is made. The game cuts these frames at the px a L of the sharpest window with
the whole field in view (make.py, sharpest); where the data starts the field closer (src/data/settings.json,
field_zoom_start, read by name), every one of them is drawn LARGER than it was cut. This script cuts the same frames,
by make.py's own functions from the same takes, at the px a L of that sharpest window AT THE START (the game's px a L
over the data's start), and writes them under the game's own file names, with offer.json, into the folder it is given.
The still's script lays assets-src/ under out/ by links with these in place and packs it with the game's own packer
(courtyard-still.mjs --offer). No frame is added, none is named anew, part.json is the game's: the lay draws each
frame at the sides in L that src/world/floors/frames.json names today, so only the px under them change.
WHAT IS CUT: the two flowers, the four groups of small stones, the six groups of paving, their six quiet twins (the
Bridge's deck) and the 35 pieces of the lots. WHAT IS NOT: the base tile, the worn earth, the solids (the order).
THE PIECES are not parted anew at the larger size (pieces.py parts a group by sums in px, which a larger group could
part another way): each px of the larger group takes the piece of the game's own parting at its place, so a lot is the
same slabs. A piece's box at the larger size can lie a px off the box the lay draws it in; this script MEASURES how far
(offer.json, fit) and the sheet says it.
IT PROVES ITSELF FIRST: the same sums at the game's own px a L give every one of the 53 files of the game px for px
(asserted), so what differs in the offer is the size of the cut alone, but for three things that are named in px in
make.py and pieces.py and so are carried by the ratio here: the twins' fine blur (QUIET_FINE_PX), and the px a piece
is grown into its neighbour (pieces.py, grow), rounded up to whole px."""
import hashlib, json, math, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import make as m  # noqa: E402 (the game's own cut: its functions and its picks, none typed here)
import pieces as pc  # noqa: E402
from ground import quiet, stone  # noqa: E402

START = 'field_zoom_start'
BYTES_A_PX = 4  # red, green, blue, alpha: a unit, as the ledger of picture memory counts (src/app/doorways/picture-memory.mjs, CHANNELS)
KINDS = (('the flowers', lambda n: n.startswith('flowers_')), ('the small stones', lambda n: n.startswith('stones_')),
         ('the paving\'s six groups', lambda n: n.startswith('paving_') and '_p' not in n and not n.endswith(m.QUIET_SUFFIX)),
         ('their six quiet twins', lambda n: n.endswith(m.QUIET_SUFFIX)), ('the lots\' pieces', lambda n: n.startswith('paving_') and '_p' in n))


def setting(name):
    return json.load(open(os.path.join(m.ROOT, 'src', 'data', 'settings.json')))[name]['value']


def box_of(a):
    """The box the pack keeps of a see-through frame (make.py, kept_box): [x0, y0, x1, y1)."""
    ys, xs = np.nonzero(a[..., 3] > m.PACK_CLEAN_LO)
    return [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]


def parted(name, big, game):
    """The pieces of a group at any size, by the game's own parting: each px of `big` that holds paint takes the piece
    that pieces.py gives the game's group (`game`) at its place; a px of paint the game's parting leaves bare takes
    the nearest piece's, as pieces.py does."""
    piece_g, _, _, _ = pc.part_group(game, pc.PICK['pieces'][name])
    (H, W), (h, w) = big.shape[:2], game.shape[:2]
    ys = np.minimum(h - 1, ((np.arange(H) + 0.5) * h / H).astype(int))
    xs = np.minimum(w - 1, ((np.arange(W) + 0.5) * w / W).astype(int))
    seeds = piece_g[ys][:, xs].copy()
    paint = big[..., 3] > pc.CLEAN_LO
    seeds[~paint] = 0
    idx = ndi.distance_transform_edt(seeds == 0, return_distances=False, return_indices=True)
    piece = seeds[idx[0], idx[1]]
    piece[~paint] = 0
    return piece, paint


def cuts(px, base_px):
    """Every frame of the three kinds cut at `px` a L: {name: uint8 RGBA}, and each piece's box in its group's file."""
    ratio = px / base_px
    out, boxes = {}, {}
    orig = lambda n: os.path.join(HERE, 'original', n)
    im, found = m.parts_of(orig('floor_decals_t1.png'))
    assert len(found) == 6, found
    flowers = max(found[3][2] - found[3][0], found[4][2] - found[4][0]) / m.FLOWERS_L
    for name, box in zip(['flowers_yellow', 'flowers_violet'], found[3:5]): out[name] = np.asarray(m.cut(im, box, px / flowers))
    im, found = m.parts_of(orig('floor_decals_t2.png'), grow=81)
    assert len(found) == 8, found
    slab2 = m.one_slab_px(im) / m.SLAB_L
    for name, box in zip(['stones_a', 'stones_b', 'stones_c', 'stones_d'], found[4:]): out[name] = np.asarray(m.cut(im, box, px / slab2))
    im, groups = m.groups_of(orig('floor_decals_t6.png'), 6, 3)
    slab6 = m.SLAB_PX_SHEET_6 / m.SLAB_L
    face = int(math.ceil(m.SLAB_LOOK.get('face_l', 0.0) * slab6))
    grass = np.asarray(Image.open(os.path.join(HERE, 'base.png')).convert('RGB')).reshape(-1, 3).mean(0)
    grow = int(math.ceil(pc.PICK['grow'] * ratio - 1e-9))
    for name, (box, own) in zip(['paving_a', 'paving_b', 'paving_c', 'paving_d', 'paving_e', 'paving_f'], groups):
        own = Image.fromarray(stone(np.asarray(own), m.SLAB_LOOK, grass, slab6), 'RGBA')
        big = m.cut(own, box, px / slab6, pad=6 + face)
        out[name] = np.asarray(big)
        out[name + m.QUIET_SUFFIX] = quiet(big, m.QUIET, m.QUIET_BODY, m.QUIET_FINE_PX * ratio)[0]
        game = np.asarray(m.cut(own, box, base_px / slab6, pad=6 + face))
        piece, paint = parted(name, out[name], game)
        assert int((piece > 0).sum()) == int(paint.sum()), 'every px of paint lies in one piece'
        for j in range(1, pc.PICK['pieces'][name] + 1):
            mine = piece == j
            grown = ndi.binary_dilation(mine, iterations=grow) & paint if grow else mine
            cutout = out[name].copy()
            cutout[~grown] = 0
            x0, y0, x1, y1 = box_of(cutout)
            out[f'{name}_p{j}'] = cutout[y0:y1, x0:x1]
            boxes[f'{name}_p{j}'] = [x0, y0, x1, y1]
    return out, boxes, {'the twins\' fine blur, px': round(m.QUIET_FINE_PX * ratio, 4), 'a piece grown into its neighbour, px': grow}


def main():
    if len(sys.argv) != 2: sys.exit(__doc__)
    folder = os.path.abspath(sys.argv[1])
    assert os.sep + 'out' + os.sep in folder + os.sep and not folder.startswith(HERE), 'an offer is written under out/ alone'
    os.makedirs(folder, exist_ok=True)
    for n in os.listdir(folder):
        if n.endswith('.png') or n.endswith('.json'): os.remove(os.path.join(folder, n))
    base_px, _ = m.sharpest()
    start = setting(START)
    assert 0 < start < 1, f'the data starts the field at the whole view ({start}): nothing is drawn larger than it was cut'
    px = base_px / start
    made = json.load(open(m.FRAMES_JSON))
    assert abs(made['pxPerL'] - base_px) < 1e-5, (made['pxPerL'], base_px)
    part = json.load(open(os.path.join(HERE, 'part.json')))
    files = {f['name']: f['file'] for f in part['frames']}

    # THE PROOF OF THE SUMS: at the game's own px a L they give the game's files px for px.
    same, _, _ = cuts(base_px, base_px)
    for name, a in same.items():
        kept = np.asarray(Image.open(os.path.join(HERE, files[name])).convert('RGBA'))
        assert a.shape == kept.shape and (a == kept).all(), (name, 'the sums of this script do not make the game\'s file at the game\'s px a L')
    names = sorted(same)
    assert all(any(of(n) for _, of in KINDS) for n in names) and len(names) == sum(sum(1 for n in names if of(n)) for _, of in KINDS)

    offer, boxes, carried = cuts(px, base_px)
    assert sorted(offer) == names
    facts = {'made': 'python3 assets-src/floor-la1/offer_start.py <folder>', 'part': 'floor-la1', 'offer': 'the paving, the small stones and the flowers cut for the closer start',
             'the_datas_start_of_the_view': start, 'px_a_L_of_the_game': round(base_px, 6), 'px_a_L_of_the_offer': round(px, 6),
             'proved': f'the same sums at the game\'s px a L make the game\'s {len(names)} files px for px', 'carried_by_the_ratio': carried,
             'frames_added': 0, 'not_cut': 'the base tile, the worn earth, the solids', 'frames': {}, 'kinds': {}, 'fit': {}}
    worst = {'a side of a frame, in px of the offer': 0.0, 'one piece of a lot from another, in px of the offer': 0.0, 'a side, in parts of 100': 0.0}
    for name in names:
        a = offer[name]
        Image.fromarray(a, 'RGBA').save(os.path.join(folder, files[name]), 'PNG', optimize=False)
        row, whole = made['frames'][name], '_p' in name
        gb = row['box']
        ob = [0, 0, a.shape[1], a.shape[0]] if whole else box_of(a)
        # the lay draws the box the pack keeps wL by hL: how far the offer's box is from that at its own px a L
        for side, l in (((ob[2] - ob[0]), row['wL']), ((ob[3] - ob[1]), row['hL'])):
            off = side - l * px
            worst['a side of a frame, in px of the offer'] = max(worst['a side of a frame, in px of the offer'], abs(off))
            worst['a side, in parts of 100'] = max(worst['a side, in parts of 100'], abs(off) / (l * px) * 100)
        facts['frames'][name] = {'file': files[name], 'px_of_the_game': row['px'], 'px_of_the_offer': [int(a.shape[1]), int(a.shape[0])], 'kept_of_the_game': gb, 'kept_of_the_offer': ob,
                                 'bytes_of_the_game': (gb[2] - gb[0]) * (gb[3] - gb[1]) * BYTES_A_PX, 'bytes_of_the_offer': (ob[2] - ob[0]) * (ob[3] - ob[1]) * BYTES_A_PX,
                                 'sha256_of_the_px': hashlib.sha256(a.tobytes()).hexdigest()}
    # two pieces of one lot, as the lay places them one from the other (frames.json, lots.row: xL, yL) against the offer's own boxes
    pairs = 0
    for lot in made['lots']['row']:
        parts = [p for p in lot['parts'] if p['frame'] in boxes]
        row, g = made['frames'][lot['group']], box_of(offer[lot['group']])
        kx, ky = row['wL'] / (g[2] - g[0]), row['hL'] / (g[3] - g[1])
        mid = lambda p: ((boxes[p['frame']][0] + boxes[p['frame']][2]) / 2 * kx, (boxes[p['frame']][1] + boxes[p['frame']][3]) / 2 * ky)
        for i, p in enumerate(parts):
            for q in parts[i + 1:]:
                pairs += 1
                dx = (mid(q)[0] - mid(p)[0]) - (q['xL'] - p['xL'])
                dy = (mid(q)[1] - mid(p)[1]) - (q['yL'] - p['yL'])
                worst['one piece of a lot from another, in px of the offer'] = max(worst['one piece of a lot from another, in px of the offer'], abs(dx) * px, abs(dy) * px)
    facts['fit'] = {'what': 'the lay draws each frame at the sides in L, and each piece at the place, that frames.json names for the game\'s cut; the furthest the offer\'s own box lies from that', **{k: round(v, 3) for k, v in worst.items()},
                    'pairs_of_pieces_in_one_lot_read': pairs, 'lots': len(made['lots']['row']), 'pieces': len(boxes)}
    for kind, of in KINDS:
        mine = [facts['frames'][n] for n in names if of(n)]
        facts['kinds'][kind] = {'frames': len(mine), 'bytes_of_the_game': sum(f['bytes_of_the_game'] for f in mine), 'bytes_of_the_offer': sum(f['bytes_of_the_offer'] for f in mine)}
    facts['all'] = {'frames': len(names), 'bytes_of_the_game': sum(k['bytes_of_the_game'] for k in facts['kinds'].values()), 'bytes_of_the_offer': sum(k['bytes_of_the_offer'] for k in facts['kinds'].values()),
                    'what': 'the kept boxes at 4 bytes a px: the frames\' own sum, NOT the picture memory (a sheet of the pack is counted whole: the still\'s script packs, the kit\'s check counts)'}
    json.dump(facts, open(os.path.join(folder, 'offer.json'), 'w'), indent=2)
    a = facts['all']
    print(f"start: {len(names)} frames cut at {px:.2f} px a L (the game's {base_px:.2f} over the data's start {start}); proved: {facts['proved']}")
    print(f"start: the frames' own sum {a['bytes_of_the_game']:,} B today, {a['bytes_of_the_offer']:,} B by the offer; fit: {json.dumps(facts['fit'])}")


if __name__ == '__main__':
    main()
