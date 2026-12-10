#!/usr/bin/env python3
"""assets-src/floor-la1/proof_ride.py: THE BASE TILE'S RETURN ON A RIDE, the grass laid by the denser lay (the lead's
ruling of Dec 6, 2026, 7:23 AM MT, its point 1: "With it a look at the REPEAT on a ride, since stills hide it: the full
view, the computer and the upright phone, 10 s of riding straight across the open field, as a film or a strip of six
stills a second apart, LOOKED AT by you at their own px, and your plain word whether the tile's return shows.").

  node tests/world/floors/dev/ride-strip.mjs --level LA1.1 --windows wide,phoneUpright --out out/work/floors/ride-strip
  git rev-parse HEAD > out/work/floors/ride-strip/TREE.txt
  python3 assets-src/floor-la1/proof_ride.py out/work/floors/ride-strip "<main, in words>" "<a fresh eye would fault>" "<what is seen>"

The stills are the game's own picture (window.showcase, the built site), one ride of the script's own rider straight
along x from the level's start, with the whole field in view; the field alone, no interface. No picture is generated
here. This script changes no pixel of a still but to scale the strip's stills down (said in each label); the pair set
one tile apart is the still at 100 percent. The JPEG's own loss is the page's.

IT PROVES AND MEASURES BEFORE IT WRITES, for each window, ON THE STILLS (PNG):
  - each still is the picture its FACTS name (sha256); every still differs px for px from the one before;
  - THE TILE'S SIDE ON THE STILL: the still is laid over itself, moved along x, and the move at which the two are most
    alike px for px, sought about the side the lay gives, IS the tile's side as drawn; asserted within one px of the
    lay's (the figure of src/world/floors/look.ts by the painted side of src/world/floors/frames.json by the window's
    px a L);
  - HOW LIKE THE STILL IS TO ITSELF one tile along (px for px: the same blades return, as they must) and between (at
    half, four fifths, six fifths and three halves of a tile, where no blade returns); and by boxes of BOX px (the
    tones an eye at arm's length reads: the lighter and the darker stretches of the field) at whole tiles, along
    and down, against between. Written, and what they say is said; asserted of the tones: nothing.
What the knight's place and the view are in a label is what the rules held (FACTS): STATED.
It writes proof/ride-sheet.json."""
import hashlib, json, os, re, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'walls-la1'))
import proof25 as p25  # noqa: E402
import proof35 as p35  # noqa: E402

WINDOWS = {'wide': 'THE COMPUTER 1920x1080', 'ipad': 'THE IPAD 2048x1536', 'phoneUpright': 'THE UPRIGHT PHONE 1179x2556', 'phoneSideways': 'THE SIDEWAYS PHONE 2556x1179'}
MODELS = {'the base tile of the grass': 'gpt_image_2_6_sunburst', 'the paving, the worn earth and the pillar': 'gpt_image_2_6_flare'}
TAKES = 'floor reference 2 made, 1 in use; base 10, 1; decals 6, 3; earth 7, 1; drifts 2, 0; pillar reference 1, 1; pillar sheet 2, 1; none approved'
# The script's own frames, as shares or px of the page: none a number of the game.
STRIP = {'wide': (0.45, 2), 'phoneUpright': (0.23, 6)}   # the share a still is scaled to in the strip, and how many a row
PAIR_W, PAIR_H = 860, 700                                # one panel of the pair at 100 percent
SEEK = 40                                                # px about the lay's side the tile's side as drawn is sought in
SHARES = (0.5, 0.8, 1.2, 1.5)                            # of a tile: the moves between, at which no blade returns
WHOLE = (1, 2)                                           # whole tiles: the moves at which the tile returns
FIT = 12                                                 # boxes: a move is read only where the two halves share this many
BOX = 16                                                 # px: the box the tones are read by
TICK = (190, 30, 60)


def like(a, b):
    a = a - a.mean(); b = b - b.mean()
    return float((a * b).sum() / np.sqrt((a * a).sum() * (b * b).sum()))


def along(grey, dx, dy=0):
    h, w = grey.shape
    return like(grey[:h - dy, :w - dx], grey[dy:, dx:])


def boxes(grey):
    h, w = grey.shape
    return grey[:h // BOX * BOX, :w // BOX * BOX].reshape(h // BOX, BOX, w // BOX, BOX).mean((1, 3))


def main():
    src, main_said, fault, seen = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
    facts = json.load(open(os.path.join(src, 'FACTS.json')))
    tree = open(os.path.join(src, 'TREE.txt')).read().strip()
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    painted = json.load(open(os.path.join(ROOT, 'src', 'world', 'floors', 'frames.json')))['tileL']
    side = float(re.search(r'BASE_LAY = \{ side: ([0-9.]+) \}', open(os.path.join(ROOT, 'src', 'world', 'floors', 'look.ts')).read()).group(1))
    tile_l = painted * side
    numbers = {'tree_of_the_stills': tree, 'tree_of_this_script': here, 'made': facts['made'], 'the_tile_L': round(tile_l, 6), 'the_tile_as_painted_L': painted, 'the_lay': side, 'windows': {}, 'pages': []}
    p35.OUT = os.path.join(HERE, 'proof')
    for old in os.listdir(p35.OUT):
        if 'The return of the base tile on a ride' in old: os.remove(os.path.join(p35.OUT, old))
    names = [w for w in WINDOWS if any(s['window'] == w for s in facts['stills'])]
    for n, w in enumerate(names):
        rows = [s for s in facts['stills'] if s['window'] == w]
        pics, before, said = [], None, []
        for s in rows:
            raw = open(os.path.join(src, s['file']), 'rb').read()
            assert hashlib.sha256(raw).hexdigest() == s['sha256'], ('not the picture its FACTS name', s['file'])
            im = Image.open(os.path.join(src, s['file'])).convert('RGB')
            assert im.size == (s['width'], s['height']), (s['file'], im.size)
            arr = np.asarray(im)
            assert before is None or not np.array_equal(arr, before), ('two stills of the strip are equal', s['file'])
            before = arr
            pics.append((s, im, arr.astype(float).mean(2)))
        W, H = pics[0][1].size
        px_l = W / rows[0]['view']['w']
        t = tile_l * px_l
        per = []
        for s, im, grey in pics:
            moves = range(int(round(t)) - SEEK, int(round(t)) + SEEK + 1)
            best = max(moves, key=lambda dx: along(grey, dx))
            assert abs(best - t) <= 1, ('the tile as drawn is not the lay\'s', s['file'], best, t)
            b = boxes(grey)
            def by_boxes(q, down=False):
                k = int(round(t * q / BOX))
                if (b.shape[0] if down else b.shape[1]) - k < FIT: return None
                return round(like(b[:-k, :], b[k:, :]) if down else like(b[:, :-k], b[:, k:]), 3)
            whole = {f"{q} {'down' if dn else 'along'}": by_boxes(q, dn) for dn in (False, True) for q in WHOLE}
            apart = {f"{q} {'down' if dn else 'along'}": by_boxes(q, dn) for dn in (False, True) for q in SHARES}
            per.append({'file': s['file'], 'clock_s': s['clockS'], 'the_knight_L_stated': [round(s['rider']['x'], 2), round(s['rider']['y'], 2)], 'the_tile_as_drawn_px': best,
                        'alike_one_tile_along': round(along(grey, best), 3),
                        'alike_at_shares': {str(q): round(along(grey, int(round(t * q))), 3) for q in SHARES if W - t * q > FIT * BOX},
                        'by_boxes_at_whole_tiles': {k: v for k, v in whole.items() if v is not None}, 'by_boxes_between': {k: v for k, v in apart.items() if v is not None}})
        one = [p['alike_one_tile_along'] for p in per]; off = [v for p in per for v in p['alike_at_shares'].values()]
        bone = [v for p in per for v in p['by_boxes_at_whole_tiles'].values()]; boff = [v for p in per for v in p['by_boxes_between'].values()]
        mean = lambda v: round(float(np.mean(v)), 3)
        r = {'px_a_L': round(px_l, 2), 'the_tile_by_the_lay_px': round(t, 1), 'stills': per,
             'alike_one_tile_along_least_most': [min(one), max(one)], 'alike_between_least_most': [min(off), max(off)],
             'by_boxes_at_whole_tiles_least_mean_most': [min(bone), mean(bone), max(bone)], 'by_boxes_between_least_mean_most': [min(boff), mean(boff), max(boff)]}
        numbers['windows'][w] = r
        line = (f"{WINDOWS[w]}, {r['px_a_L']} px a L, the tile {r['the_tile_by_the_lay_px']} px by the lay and {sorted(set(p['the_tile_as_drawn_px'] for p in per))} px as found on the six stills: "
                f"px for px a still is alike to itself one tile along by {min(one)} to {max(one)} (1 would be the same picture, 0 no likeness) and by {min(off)} to {max(off)} between (at half, four fifths, six fifths and three halves of a tile); "
                f"by boxes of {BOX} px, moved a whole tile or two along or down, {min(bone)} to {max(bone)}, in the mean {mean(bone)} ({len(bone)} readings); between, {min(boff)} to {max(boff)}, in the mean {mean(boff)} ({len(boff)} readings).")
        print(line)
        share, a_row = STRIP[w]
        strip, cur = [], []
        for s, im, _ in pics:
            small = im.resize((round(W * share), round(H * share)), Image.LANCZOS)
            # the tile's joins along x by the view the rules held (STATED), in the small still's px
            x0 = s['view']['x'] - s['view']['w'] / 2
            cols = [round(((k * tile_l) - x0) * px_l * share) for k in range(int(np.floor(x0 / tile_l)), int(np.ceil((x0 + s['view']['w']) / tile_l)) + 1)]
            cols = [c for c in cols if 0 <= c < small.width]
            cur.append((f"{s['clockS']:.0f} s: the knight at x {s['rider']['x']:.1f} L (STATED); the still at {round(share * 100)} percent, {px_l * share:.1f} px a L", small, [(cols, TICK, False)]))
            if len(cur) == a_row: strip.append(cur); cur = []
        if cur: strip.append(cur)
        s, im, _ = pics[3]
        d = int(round(t))
        if W - d >= PAIR_W:   # one tile along
            x, y = (W - d - PAIR_W) // 2, (H - PAIR_H) // 2
            pair = [(f"{s['clockS']:.0f} s, the still at 100 percent, {px_l:.1f} px a L: columns {x} to {x + PAIR_W}", im.crop((x, y, x + PAIR_W, y + PAIR_H)), []),
                    (f"the same still ONE TILE ALONG ({d} px to the right), {px_l:.1f} px a L: what returns lies at the same place in both", im.crop((x + d, y, x + d + PAIR_W, y + PAIR_H)), [])]
            how = 'one tile along'
        else:                 # the window is narrower than two panels a tile apart: one tile down
            x, y = (W - PAIR_W) // 2, (H - d - PAIR_H) // 2
            pair = [(f"{s['clockS']:.0f} s, the still at 100 percent, {px_l:.1f} px a L: rows {y} to {y + PAIR_H}", im.crop((x, y, x + PAIR_W, y + PAIR_H)), []),
                    (f"the same still ONE TILE DOWN ({d} px lower), {px_l:.1f} px a L: what returns lies at the same place in both", im.crop((x, y + d, x + PAIR_W, y + d + PAIR_H)), [])]
            how = 'one tile down (the window is narrower than two panels a tile apart)'
        legend = [
            ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
            ('WHAT THIS IS', f"THE RETURN OF THE BASE TILE ON A RIDE, the grass laid by the denser lay (the tile of {painted} L as painted laid at {side} of it, {round(tile_l, 2)} L a side; src/world/floors/look.ts, BASE_LAY). "
             "The lead's ruling of Dec 6, 2026, 7:23 AM MT: \"a look at the REPEAT on a ride, since stills hide it: the full view, the computer and the upright phone, 10 s of riding straight across the open field, "
             f"as a film or a strip of six stills a second apart\". Page {n + 1} of {len(names)}: {WINDOWS[w]}. The level {facts['level']}, the whole field in view, the field alone (no interface)."),
            ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', "THE GRASS, THE PAVING, THE WORN EARTH AND THE PILLAR ARE CUT BY SCRIPT (assets-src/floor-la1/make.py) FROM TAKES, generated; the takes' bytes are untouched. No take was made for this page and no picture is changed: the same tile, laid closer. The models: "
             + '; '.join(f"{k}: {v}" for k, v in MODELS.items()) + f". Takes made and in use: {TAKES}. BY CODE: where each piece lies (src/world/floors/). The bodies, the knight, the things of the field and the effects are of other parts."),
            ('THE TREE AND THE RIDE', f"THE STILLS WERE MADE ON THE TREE {tree} ({main_said}). This script ran on the tree {here}. ONE RIDE: {facts['made']}; the built site read through window.showcase alone (the game's own picture, no dev page), "
             f"seed {facts['seed']}, the script's own rider steering straight along x from the level's start (no committed replay), a still each second of the rules' clock from {rows[0]['clockS']:.0f} s to {rows[-1]['clockS']:.0f} s. Chrome {facts['browser']}, drawing {facts['drawing']}."),
            ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG)', "Each still is the picture its FACTS name; each differs px for px from the one before; the tile's side as drawn, found on each still as the move along x at which the still is most alike to itself, is the lay's within one px (asserted). " + line
             + " SAID PLAINLY: the blades do return one tile along (they are the same tile); the lighter and darker stretches an eye reads at arm's length return with it FAINTLY by this measure (the mean at whole tiles stands a little over the mean between), under the worn earth and the paving, which are laid by another lay and do not return with it."),
            ('THE MARGINS', f"The red ticks over a still of the strip: the base tile's joins along x, by the view the rules held (STATED): two ticks are one tile apart. The pair below the strip is one still at 100 percent, not scaled, cut twice, {how}."),
            ('WHAT IS SEEN', seen),
        ]
        under = "WORKING pictures, not approved: what Brandon has not seen is not approved."
        blocks = [(f"{WINDOWS[w]}: six stills of one ride, a second apart, each at {round(share * 100)} percent", strip),
                  (f"{WINDOWS[w]}: one still at 100 percent beside itself {how.split(' (')[0]}", [pair])]
        title = f"Dusk Knight - Working - The return of the base tile on a ride, the grass laid denser, LA1.1 with the whole field in view, page {n + 1} of {len(names)}, {WINDOWS[w].split(' ')[1].lower() if w == 'wide' else WINDOWS[w][4:].rsplit(' ', 1)[0].lower()}, {main_said}"
        p35.page(title, under, legend, blocks, title, numbers)
    json.dump(numbers, open(os.path.join(p35.OUT, 'ride-sheet.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
