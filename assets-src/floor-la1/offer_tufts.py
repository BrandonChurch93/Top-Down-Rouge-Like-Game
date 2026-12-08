"""MORE PICTURES OF TUFTS, AN OFFER FOR A SHEET ALONE (the lead's ruling of Dec 7, 2026, 2:33 AM MT, on finding 1 of
blind reading 3, the tufts that repeat: "Q2 YES, two or three more pictures of tufts on ONE sheet first, nothing of
them cut in before my look.").
  python3 assets-src/floor-la1/offer_tufts.py <a folder under out/>
NOTHING OF THE GAME IS CUT: no file of assets-src/ but this script's own, no row of src/world/floors/look.ts, no line
of part.json or frames.json changes, and nothing is packed for the game.
THE TAKE: original/floor_tufts_t2.png (six cut-outs: two yellow clumps, two violet, two scatters of stones), made
with the kept takes of the flowers (original/floor_decals_t1.png) and of the stones (original/floor_decals_t2.png)
as its references. Its bytes are read, never written.
THE CUT is the game's own (make.py: parts_of, cut, kept_box, png_bytes), at the game's px a L (make.py, sharpest),
each kind AT THE SCALE OF THE TAKE IT FOLLOWS: a flower at the px a L make.py gives the flowers of take 1 (its wider
clump FLOWERS_L wide), a stone at the px a L it gives the stones of take 2 (that sheet's lone slab SLAB_L). So a
bloom here is drawn as large as a bloom of the take beside it only if the tool painted it as large; this script
MEASURES that (the middle bloom's and the middle stone's area, this take over the kept one) and writes it down; it
asserts no more than that neither is off by half.
WHAT IS WRITTEN into the folder:
  - CHOSEN's pictures, under the names a cut-in would give them, and a part.json that is the game's with those
    frames more: the still's script lays assets-src/ under out/ by links with these in place and packs it with the
    game's own packer (tests/world/floors/dev/courtyard-still.mjs --offer <folder> --tufts);
  - all/<n>.png: every one of the six, cut the same way, for the sheet's strip (not packed: no PNG of the folder's
    own floor);
  - offer.json: the part, `more` (each chosen picture's row of look.ts, its name and its sides in L, as
    frames.json would name them), the six with their px and boxes, the measures above, the take's sha256.
THE PICK OF THREE (CHOSEN; a look, not a number of the game): one more yellow, one more violet, one more scatter of
stones, so that the flowers' row still names the violet as often as the yellow (look.ts, TUFT's note) and a cell of
flowers keeps its colour (the lay picks a row's frame by the cell's number over the row's length, layout.ts,
spotOf: with yellow, violet, yellow, violet in the row a cell that was yellow is one of the two yellows). The long
line of yellow is left out because a line is the shape an eye knows again soonest; the round violet tuft and the
arc of five stones are left out for the count alone."""
import hashlib, json, os, sys
sys.dont_write_bytecode = True
import cv2
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import make as m  # noqa: E402 (the game's own cut: its functions and its picks, none typed here)

TAKE = 'floor_tufts_t2.png'
# The six of the take in reading order (make.py, parts_of): what each is, the row of look.ts it would join, the kept
# take that sets its scale, and the name a cut-in would give it (None: not chosen for the field).
SIX = (('a yellow clump, a crescent', 'flowers', 'flowers_yellow_b'), ('a yellow clump, a long line', 'flowers', None),
       ('a violet clump, one round tuft', 'flowers', None), ('a violet clump, two tufts side by side', 'flowers', 'flowers_violet_b'),
       ('five stones in an arc', 'stones', None), ('six cobbles spread wide', 'stones', 'stones_e'))
GROW = 81  # the scatter of cobbles is one cut-out, as make.py reads the stones of take 2
OFF_BY_HALF = (2 / 3, 3 / 2)


def orig(n):
    return os.path.join(HERE, 'original', n)


def bodies(im, box, row, yellow):
    """The areas in px of the blooms (or stones) of one cut-out, least first: the px of that colour, closed and
    opened by a small square, in joined bodies; a body under a tenth of the largest is a bud or a chip, not counted."""
    r, g, b, al = [np.asarray(im.crop(box)).astype(float)[..., i] for i in range(4)]
    if row == 'stones': mask = (al > 128) & ~((g > r + 4) & (g > b + 25))
    elif yellow: mask = (r > 170) & (g > 120) & (b < 130) & (r > b + 70) & (al > 128)
    else: mask = (b > g + 20) & (r > g + 8) & (al > 128)
    k = np.ones((5, 5), np.uint8)
    mask = cv2.morphologyEx(cv2.morphologyEx(mask.astype(np.uint8), cv2.MORPH_CLOSE, k), cv2.MORPH_OPEN, k)
    _, _, st, _ = cv2.connectedComponentsWithStats(mask)
    areas = sorted(int(s[4]) for s in st[1:])
    return [a for a in areas if a * 10 >= areas[-1]]


def main():
    if len(sys.argv) != 2: sys.exit(__doc__)
    folder = os.path.abspath(sys.argv[1])
    assert os.sep + 'out' + os.sep in folder + os.sep and not folder.startswith(HERE), 'an offer is written under out/ alone'
    os.makedirs(os.path.join(folder, 'all'), exist_ok=True)
    for d in (folder, os.path.join(folder, 'all')):
        for n in os.listdir(d):
            if n.endswith('.png') or n.endswith('.json'): os.remove(os.path.join(d, n))
    px, _ = m.sharpest()
    made = json.load(open(m.FRAMES_JSON))
    assert abs(made['pxPerL'] - px) < 1e-5, (made['pxPerL'], px)

    # The kept takes' scales, by make.py's own sums, and their own blooms and stones.
    im1, b1 = m.parts_of(orig('floor_decals_t1.png'))
    assert len(b1) == 6, b1
    im2, b2 = m.parts_of(orig('floor_decals_t2.png'), grow=GROW)
    assert len(b2) == 8, b2
    scale = {'flowers': max(b1[3][2] - b1[3][0], b1[4][2] - b1[4][0]) / m.FLOWERS_L, 'stones': m.one_slab_px(im2) / m.SLAB_L}
    for k, v in scale.items(): assert abs(v - made['source_px_per_L'][{'flowers': 'flowers', 'stones': 'stones of sheet 2'}[k]]) < 1e-3, (k, v)
    mid = lambda areas: float(np.median(areas))
    kept = {'yellow': mid(bodies(im1, b1[3], 'flowers', True)), 'violet': mid(bodies(im1, b1[4], 'flowers', False)),
            'stones': mid([a for b in b2[4:] for a in bodies(im2, b, 'stones', False)])}

    im, boxes = m.parts_of(orig(TAKE), grow=GROW)
    assert len(boxes) == len(SIX), boxes
    part = json.load(open(os.path.join(HERE, 'part.json')))
    names = {f['name'] for f in part['frames']}
    six, more = [], []
    for i, ((what, row, name), box) in enumerate(zip(SIX, boxes)):
        out = m.cut(im, box, px / scale[row])
        png = m.png_bytes(out)
        kb = m.kept_box(png, False)
        colour = 'stones' if row == 'stones' else 'yellow' if 'yellow' in what else 'violet'
        own = bodies(im, box, row, colour == 'yellow')
        ratio = (mid(own) / kept[colour]) ** 0.5
        assert OFF_BY_HALF[0] < ratio < OFF_BY_HALF[1], (what, ratio, 'a bloom or a stone of the take is off the kept one by half: not cut')
        fact = {'n': i + 1, 'what': what, 'row': row, 'name': name, 'file': f'all/{i + 1}.png', 'box_in_the_take': list(box), 'px': [out.width, out.height], 'box': kb,
                'wL': round((kb[2] - kb[0]) / px, 6), 'hL': round((kb[3] - kb[1]) / px, 6), 'bodies': len(own),
                'a_body_s_side_over_the_kept_take_s': round(ratio, 3), 'sha256': hashlib.sha256(png).hexdigest(), 'bytes': len(png)}
        open(os.path.join(folder, 'all', f'{i + 1}.png'), 'wb').write(png)
        six.append(fact)
        if name is None: continue
        # SINCE THE CUT-IN (the lead's ruling of Dec 7, 2026, 5:44 AM MT: the violet (4) and the cobbles (6) are in the
        # game, make.py, TUFTS_MORE): a chosen picture the part already holds is the game's and no offer; it stays in
        # the strip (all/). The sheet of more pictures of tufts is of its own tree (13ebe938), where all three were offers.
        if name in names: continue
        open(os.path.join(folder, name + '.png'), 'wb').write(png)
        part['frames'].append({'name': name, 'file': name + '.png', 'from': 'original/' + TAKE})
        more.append({'row': row, 'name': name, 'wL': fact['wL'], 'hL': fact['hL'], 'n': i + 1})
    part['frames'].sort(key=lambda f: f['name'])
    json.dump(part, open(os.path.join(folder, 'part.json'), 'w'), indent=2)
    facts = {'made': 'python3 assets-src/floor-la1/offer_tufts.py <folder>', 'part': 'floor-la1', 'offer': 'more pictures of tufts',
             'take': 'assets-src/floor-la1/original/' + TAKE, 'take_sha256': hashlib.sha256(open(orig(TAKE), 'rb').read()).hexdigest(),
             'px_a_L_of_the_game': round(px, 6), 'px_a_L_of_the_take': {k: round(v, 3) for k, v in scale.items()},
             'a_kept_body_px2': {k: round(v, 1) for k, v in kept.items()}, 'more': more, 'six': six,
             'frames_of_the_part_today': len(names), 'frames_of_the_part_by_the_offer': len(part['frames'])}
    json.dump(facts, open(os.path.join(folder, 'offer.json'), 'w'), indent=2)
    for f in six:
        print(f"tufts: {f['n']} {f['what']}: {f['px'][0]}x{f['px'][1]} px, {f['wL']} x {f['hL']} L, {f['bodies']} bodies, a body's side {f['a_body_s_side_over_the_kept_take_s']} of the kept take's{'' if f['name'] is None else '; CHOSEN as ' + f['name']}")
    print(f"tufts: {len(more)} frames more for the part ({len(names)} today, {len(part['frames'])} by the offer), written under {os.path.relpath(folder, m.ROOT)}")


if __name__ == '__main__':
    main()
