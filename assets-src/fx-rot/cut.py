#!/usr/bin/env python3
"""Writes the keys of the blight death's splash and its stain as files for the pack (pieces/), from the takes as
the picture tool returned them (original/t3_rot.png, original/t1_rot.png; bytes untouched).

Run from the repository's root or from this folder: python3 assets-src/fx-rot/cut.py

TAKE 3 (the lead's word of Dec 4, 2026, 11:16 AM MT: "take 3 is the working look ... its keys replace them"; the
manager's BUILD-55, point 4: "the splash at a rotted body's death is low and as wide against its body as FX5-6
shows it"). The take holds three pieces of one splash, left to right, at one scale:
  splash-burst   the bursting piece;
  splash-whole   the whole piece;
  splash-sink    the sinking piece;
each cut to what is painted, at the take's own size (no pixel is scaled; the pack scales every piece down from
here), parted where the take is empty (look_proof.py, rot_pieces, read here as a library).
  stain          take 1's right piece, the stain, as it was: made STAIN px wide so that at the part's size it is as
                 wide as the rider's body's round (twice `rider_body_radius_L`, read by name).
THE ANCHOR of each splash key is the middle of its paint, on ITS WIDEST ROW (the middle of the rows that are at
least WIDEST of its widest): there the pool lies on the ground, and the painter sets that point on the middle of
the foot of the dying body's box.
THE OUTLINE (the lead's word of 11:16 AM, on the heavy outline on the palest floor: "try the outline at a lower
strength by the script (no new take) ... and pick"): OUTLINE is the share of its opacity the take's dark outer
line keeps; 1 is as painted. `soften` makes it and is read by the sheet's script for the pair the pick stands on.
THE SIZE (part.json): the widest key's width stands for the splash of the largest body the data names: twice
`enemy_lord_body_radius_L` (proved the largest radius here) times the look's width against a body's box
(`ROT_KEYS.wide` of src/world/effects/mutations.ts, read from that file: 2 times it is part.json's "times"). The
painter never lays a key larger than the pack holds it.
"""
import hashlib, json, os, sys
from PIL import Image, ImageFilter
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import look_proof as P  # noqa: E402

SIZE_SETTING = 'enemy_lord_body_radius_L'   # part.json: the widest key's width stands for twice this times ROT_KEYS.wide
STAIN_SETTING = 'rider_body_radius_L'       # the stain is twice this wide
NAMES = ('splash-burst', 'splash-whole', 'splash-sink')
WIDEST = 0.97        # a row counts as the widest if it holds at least this share of the widest row's paint
SEEN = 8             # of 255: a pixel with more opacity than this is paint
OUTLINE = 0.5        # the share of its opacity the dark outer line keeps (1: as painted). THE PICK of the pair's sheet (take3_keys_proof.py): at half, on the palest floor the splash no longer reads as a sticker and on the darkest its own green still holds its edge
DARK = 70            # of 255: a pixel of the take darker than this (0.2126 R + 0.7152 G + 0.0722 B) is line
RIM = 14             # px of the take: the outer line lies within this of the clear ground


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def widest_row(piece):
    """The row at which a piece is widest (the middle of the rows that hold at least WIDEST of the widest row's paint), and that row's paint in px."""
    a = np.asarray(piece.split()[3]) > SEEN
    w = a.sum(axis=1)
    rows = np.nonzero(w >= w.max() * WIDEST)[0]
    return float(rows.mean()), int(w.max())


def outline(piece):
    """Where the piece's dark outer line is: paint darker than DARK within RIM px of the clear ground. A mask of 0 and 1."""
    a = np.asarray(piece).astype(float)
    luma = 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]
    clear = Image.fromarray(((a[..., 3] <= SEEN) * 255).astype(np.uint8))
    # the clear ground and the canvas's own edge (a piece is cut to its paint: beyond its sides is clear ground too)
    wide = Image.new('L', (piece.width + 2 * RIM, piece.height + 2 * RIM), 255)
    wide.paste(clear, (RIM, RIM))
    near = np.asarray(wide.filter(ImageFilter.MaxFilter(2 * RIM + 1)).crop((RIM, RIM, RIM + piece.width, RIM + piece.height))) > 0
    return (luma < DARK) & (a[..., 3] > SEEN) & near


def soften(piece, share):
    """The piece with its dark outer line at `share` of its opacity; nothing else is touched."""
    if share >= 1:
        return piece
    a = np.asarray(piece).copy()
    line = outline(piece)
    a[..., 3] = np.where(line, np.round(a[..., 3] * share), a[..., 3]).astype(np.uint8)
    return Image.fromarray(a, 'RGBA')


def main():
    take3, take1 = os.path.join(HERE, 'original', 't3_rot.png'), os.path.join(HERE, 'original', 't1_rot.png')
    take = Image.open(take3)
    assert take.mode == 'RGBA' and take.getpixel((2, 2))[3] == 0, 'the take has no clear ground'
    wide = P.share('const ROT_KEYS', 'wide')
    pieces = P.rot_pieces(take)
    keys = {n: soften(p, OUTLINE) for n, p in zip(NAMES, pieces)}
    radii = {k: v['value'] for k, v in P.SETTINGS.items() if k.startswith('enemy_') and k.endswith('_body_radius_L')}
    assert max(radii.values()) == radii[SIZE_SETTING], ('the size\'s setting is not the largest body of the data', radii)
    # PROVED on the keys: each differs from each; each is low (wider than twice its height); with OUTLINE 1 each is the take's own pixels
    for i in range(3):
        for j in range(i + 1, 3):
            a, b = keys[NAMES[i]], keys[NAMES[j]]
            assert a.size != b.size or (np.asarray(a) != np.asarray(b)).any(), ('two keys are one picture', NAMES[i], NAMES[j])
    for n, p in zip(NAMES, pieces):
        assert keys[n].width > 2 * keys[n].height, (n, 'the piece is not low', keys[n].size)
        if OUTLINE >= 1:
            assert (np.asarray(keys[n]) == np.asarray(p)).all(), (n, 'not the take\'s own pixels')
        else:
            line = outline(p)
            assert line.any() and (np.asarray(keys[n])[~line] == np.asarray(p)[~line]).all(), (n, 'more than the outer line was touched')
    widest = max(k.width for k in keys.values())
    px_a_l = widest / (2 * radii[SIZE_SETTING] * wide)
    stain_px = round(2 * P.setting(STAIN_SETTING) * px_a_l)
    s = P.rot_pieces(Image.open(take1))[2]
    assert s.width >= stain_px, ('the stain would be made larger than it is painted', s.width, stain_px)
    keys['stain'] = s.resize((stain_px, round(s.height * stain_px / s.width)), Image.LANCZOS)
    os.makedirs(os.path.join(HERE, 'pieces'), exist_ok=True)
    for old in ('burst-low', 'burst', 'burst-sag', 'splash'):   # take 2's keys, replaced
        f = os.path.join(HERE, 'pieces', old + '.png')
        if os.path.exists(f):
            os.remove(f)
    index = {'takes': {'original/t3_rot.png': sha(take3), 'original/t1_rot.png': sha(take1)},
             'shares': {'wide': wide, 'widest': WIDEST, 'outline': OUTLINE},
             'widestPx': widest, 'sizeSetting': SIZE_SETTING, 'sizeTimes': 2 * wide, 'stainSetting': STAIN_SETTING, 'stainPx': stain_px, 'pieces': {}}
    for name, im in keys.items():
        a = np.asarray(im.split()[3])
        assert (a > SEEN).any(), name
        im.save(os.path.join(HERE, 'pieces', name + '.png'), optimize=True)
        if name == 'stain':
            anchor, row_px = [im.width / 2, im.height / 2], None
        else:
            row, row_px = widest_row(im)
            anchor = [im.width / 2, round(row, 1)]
        index['pieces'][name] = {'file': f'pieces/{name}.png', 'px': [im.width, im.height], 'anchor': anchor, 'painted': int((a > SEEN).sum())}
        if row_px is not None:
            index['pieces'][name]['widestRowPx'] = row_px
    json.dump(index, open(os.path.join(HERE, 'pieces', 'index.json'), 'w'), indent=2)
    open(os.path.join(HERE, 'pieces', 'index.json'), 'a').write('\n')
    print(json.dumps(index))


if __name__ == '__main__':
    main()
