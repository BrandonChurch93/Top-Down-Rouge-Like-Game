"""THE PILLARS' REPEAT, AN OFFER FOR A SHEET ALONE (row O427 of work/OWED.md, the floors' builder's own list: "the same
yellow flower and violet spray stand at all three frames, so eight pillars will show the repeat"; taken as my next row,
said to the lead Dec 7, 2026, 9:38 AM MT: "ONE SHEET FIRST, nothing cut in before your look").
  python3 assets-src/floor-la1/offer_pillars.py <a folder under out/>
NOTHING OF THE GAME IS CUT and no take is made. The three pictures of the Courtyard's pillar (solid_pillar_a, _b, _c,
cut by solids.py from one take) each carry the same yellow flower at the left foot and the same violet spray at the
right. This script reads the game's own files and writes two of them anew, under the game's own file names, with
offer.json, into the folder it is given:
  solid_pillar_a   not written: it keeps both blooms
  solid_pillar_b   the yellow flower toned to the leaves of its own picture; the violet spray kept
  solid_pillar_c   the violet spray toned to the leaves of its own picture; the yellow flower kept
The still's script lays assets-src/ under out/ by links with these in place and packs it with the game's own packer
(tests/world/floors/dev/courtyard-still.mjs --offer). No frame is added, none is named anew, no px of alpha moves, so
the pack keeps each frame's sides and the lay draws it where it stood.
HOW A BLOOM IS FOUND, by its colour alone (no place typed): the px of the picture that are violet (red and blue over
green) or bloom yellow (red and green far over blue, bright), gathered into clusters; the LARGEST cluster of each colour
is the bloom, with a bud of its colour within a few px of it (the others are specks of the moss and of the picture's rim
and stay). About that cluster the weaker px of
its colour (the bloom's soft edge) are taken with it, and within it its heart (a yellow flower's orange middle, a violet
spray's pink shade), never the picture's dark line.
HOW IT IS TONED: each px of the bloom takes the colour of a LEAF of the same picture (the px greener than red and blue)
at the same place in the order of light: the bloom's darkest px the leaves' darker green, its lightest their lighter.
The picture's dark outline and every other px stay byte for byte (asserted). It says in offer.json how many px moved.

CUT IN SINCE THE LEAD'S RULING OF DEC 7, 2026, 10:39 AM MT ("YES, cut the offer in as it is"): solids.py calls `tone`
of this file on the two pictures as it cuts them from the take, so make.py writes them toned and the game's files ARE
the offer's. `main` reads the game's files, which then hold no such bloom any more: it stops and says so. The sheet of
the offer (proof_pillars.py) is of its own tree, 7867f24f.

  python3 assets-src/floor-la1/offer_pillars.py blooms     says what `said` reads of the pictures as cut from the take"""
import hashlib, json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image
from scipy import ndimage as ndi

HERE = os.path.dirname(os.path.abspath(__file__))
PART = 'floor-la1'
# Which bloom leaves which picture (the offer itself: a keeps both).
TONED = {'solid_pillar_b': 'yellow', 'solid_pillar_c': 'violet'}
# A PICK of this script's own (a look sample's measure, no number of the game): what counts as a bloom's colour, in shares of 1.
VIOLET_OVER, VIOLET_EDGE = 0.05, 0.015      # (red + blue) / 2 over green: the bloom; its soft edge
VIOLET_BLUE = 0.8                           # a violet's blue is at least this share of its red (a pink bud is of the spray)
YELLOW_OVER, YELLOW_EDGE = 0.38, 0.22       # min(red, green) over blue: the bloom; its soft edge
YELLOW_RED, YELLOW_GREEN = 0.75, 0.6        # a bloom's yellow is this bright
JOIN_PX, EDGE_PX, NEAR_PX = 3, 2, 6         # px within which a colour's specks are one cluster; the edge's reach about it; a bud's reach from the bloom
LEAF_OVER_RED, LEAF_OVER_BLUE = 0.0, 0.15   # a leaf's green over its red and over its blue
LEAF_LO, LEAF_HI = 0.25, 0.9                # the share of the leaves' order of light the bloom is laid over (not their darkest, not their brightest glint)
HEART_LIGHT = 0.25                          # darker than this a px within a bloom is the picture's line and stays
HEART_RED, HEART_BLUE = 1.25, 0.1           # a yellow flower's orange heart: red this many times green, blue under this
SHADE_RED, SHADE_BLUE = 0.08, 0.85          # a violet spray's pink shade: red this far over green, blue at least this share of green
SOLID = 0.5                                 # alpha over which a px is paint


def light(rgb):
    return rgb[..., 0] * 0.299 + rgb[..., 1] * 0.587 + rgb[..., 2] * 0.114


def bloom(a, which):
    """The px of the bloom of one colour in a picture (floats 0 to 1, RGBA): its largest cluster with its soft edge."""
    r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    paint = al > SOLID
    if which == 'violet':
        over = (r + b) / 2 - g
        core, edge = paint & (over > VIOLET_OVER) & (b > r * VIOLET_BLUE), paint & (over > VIOLET_EDGE) & (b > g)
    else:
        over = np.minimum(r, g) - b
        core, edge = paint & (over > YELLOW_OVER) & (r > YELLOW_RED) & (g > YELLOW_GREEN), paint & (over > YELLOW_EDGE) & (r > g) & (g > YELLOW_GREEN * 0.75)
    lab, n = ndi.label(ndi.binary_dilation(core, iterations=JOIN_PX))
    assert n > 0, which
    sizes = ndi.sum(core, lab, range(1, n + 1))
    big = core & (lab == 1 + int(np.argmax(sizes)))
    big = core & ndi.binary_dilation(big, iterations=NEAR_PX)  # a bud of the same colour beside the bloom is of it
    m = ndi.binary_propagation(big, structure=np.ones((3, 3), bool), mask=big | (edge & ndi.binary_dilation(big, iterations=EDGE_PX + 1)))
    # WITHIN the bloom (its px closed and filled) what is neither its colour nor the picture's dark line: a yellow
    # flower's orange heart, a violet spray's dull pink shade. Left as they are they read as a green flower's eye.
    hull = ndi.binary_fill_holes(ndi.binary_closing(m, iterations=EDGE_PX))
    lit = paint & (light(a[..., :3]) > HEART_LIGHT)
    heart = (r > g * HEART_RED) & (b < HEART_BLUE) if which == 'yellow' else (r - g > SHADE_RED) & (b > g * SHADE_BLUE)
    return m | (hull & lit & heart), sorted((int(s) for s in sizes), reverse=True)


def toned(a, m):
    """The picture with the px of `m` in the colours of its own leaves, by the order of light."""
    rgb = a[..., :3]
    leaf = (a[..., 3] > SOLID) & ~m & (rgb[..., 1] > rgb[..., 0] + LEAF_OVER_RED) & (rgb[..., 1] > rgb[..., 2] + LEAF_OVER_BLUE)
    assert int(leaf.sum()) > 200, int(leaf.sum())
    leaves = rgb[leaf][np.argsort(light(rgb[leaf]), kind='stable')]
    order = np.argsort(np.argsort(light(rgb[m]), kind='stable'), kind='stable') / max(1, int(m.sum()) - 1)
    at = np.round((LEAF_LO + order * (LEAF_HI - LEAF_LO)) * (len(leaves) - 1)).astype(int)
    out = a.copy()
    out[m, :3] = leaves[at]
    return out, int(leaf.sum())


def said(im, which):
    """What is read of one bloom of a picture as cut (a PIL image): its px, its box (x0, y0, x1, y1), the bloom's own px."""
    u8 = np.asarray(im.convert('RGBA'))
    m, clusters = bloom(u8.astype(np.float64) / 255, which)
    ys, xs = np.nonzero(m)
    return m, {'px': int(m.sum()), 'box': [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1], 'clusters_of_the_colour_px': clusters[:5]}


def tone(im, which):
    """A picture as cut (a PIL image) with its bloom of the colour `which` toned to its own leaves; and what was read.
    No px of alpha moves and every px outside the bloom stays as it was (asserted)."""
    u8 = np.asarray(im.convert('RGBA'))
    a = u8.astype(np.float64) / 255
    m, facts = said(im, which)
    out, leaves = toned(a, m)
    o8 = np.round(out * 255).astype(np.uint8)
    assert (o8[..., 3] == u8[..., 3]).all() and (o8[~m] == u8[~m]).all(), which
    # read back by the colour alone: the toned picture holds no px of the bloom's colour in the bloom's box
    x0, y0, x1, y1 = facts['box']
    assert not colour(o8.astype(np.float64) / 255, which)[y0:y1, x0:x1].any(), which
    return Image.fromarray(o8, 'RGBA'), {**facts, 'leaf_px_read': leaves}


def colour(a, which):
    """The px of a bloom's own colour (floats 0 to 1, RGBA): the reading the tests hold a toned bloom to (READ below)."""
    r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    if which == 'violet': return (al > SOLID) & ((r + b) / 2 - g > VIOLET_OVER) & (b > r * VIOLET_BLUE)
    return (al > SOLID) & (np.minimum(r, g) - b > YELLOW_OVER) & (r > YELLOW_RED) & (g > YELLOW_GREEN)


# How a bloom's colour is read, for solids.json (a test reads the pictures by it and types none of it).
READ = {'yellow': {'over': YELLOW_OVER, 'red': YELLOW_RED, 'green': YELLOW_GREEN}, 'violet': {'over': VIOLET_OVER, 'blue': VIOLET_BLUE}, 'solid': SOLID}
BLOOMS = ('yellow', 'violet')


def main(folder):
    assert folder.startswith('out/'), 'the offer is written under out/ alone'
    for name, which in TONED.items():
        u8 = np.asarray(Image.open(os.path.join(HERE, name + '.png')).convert('RGBA'))
        x = colour(u8.astype(np.float64) / 255, which)
        lab, n = ndi.label(ndi.binary_dilation(x, iterations=JOIN_PX))
        if n == 0 or max(ndi.sum(x, lab, range(1, n + 1))) < 40: sys.exit(f"the offer is CUT IN: {name}.png holds no {which} bloom any more (solids.py tones it as it cuts it); there is nothing left to offer")
    os.makedirs(folder, exist_ok=True)
    told = {'part': PART, 'what': 'the pillars\' repeat: a keeps both blooms, b the violet alone, c the yellow alone; by script, no take', 'files': {}}
    for name, which in TONED.items():
        src = os.path.join(HERE, name + '.png')
        im = Image.open(src).convert('RGBA')
        u8 = np.asarray(im)
        a = u8.astype(np.float64) / 255
        m, clusters = bloom(a, which)
        out, leaves = toned(a, m)
        o8 = np.round(out * 255).astype(np.uint8)
        assert (o8[..., 3] == u8[..., 3]).all() and (o8[~m] == u8[~m]).all(), name  # no alpha moves; every px outside the bloom stays
        ys, xs = np.nonzero(m)
        Image.fromarray(o8, 'RGBA').save(os.path.join(folder, name + '.png'))
        told['files'][name + '.png'] = {'bloom_toned': which, 'px_toned': int(m.sum()), 'box': [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1],
                                        'clusters_of_the_colour_px': clusters[:5], 'leaf_px_read': leaves, 'size': list(im.size),
                                        'sha256_of_the_games': hashlib.sha256(open(src, 'rb').read()).hexdigest(),
                                        'sha256': hashlib.sha256(open(os.path.join(folder, name + '.png'), 'rb').read()).hexdigest()}
        print(name, which, 'px toned', int(m.sum()), 'box', told['files'][name + '.png']['box'])
    json.dump(told, open(os.path.join(folder, 'offer.json'), 'w'), indent=1)


if __name__ == '__main__':
    if sys.argv[1] == 'blooms':
        import solids  # noqa: E402 (beside this file)
        for row in solids.blooms_of(): print(row)
    else: main(sys.argv[1])
