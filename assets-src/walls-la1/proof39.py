"""The thirty-ninth sheet: THE FALLEN BLOCK'S LOWER PIVOT AND ITS DARKER, WIDER CRACKS AS THE GAME LAYS THEM, WAS AND NOW
(the thirty-seventh sheet's Q4 and Q5, my picks; the lead, Dec 5, 2026, 3:31 PM MT: "build on your picks meanwhile,
none is refused"; 12:52 PM MT: "a lower pivot or a taller standing picture is judged on the thirty-seventh sheet,
where the game lays the block falling and cracked").

  WAS: the pictures of agent/world-floors 857ac0ab packed into out/work/floors/assets-before (the three files of that
       tree checked out, packed, checked out back; `make.py --check` 0 after it);  NOW: the tree's own, out/work/floors/assets.
  node tests/world/floors/dev/block-game-still.mjs --windows wide,phoneUpright --ends 3 --after 36 --pack <pack> --packed --out out/work/floors/crack-{was,now}
  node tests/world/floors/dev/block-game-still.mjs --windows wide,phoneUpright --ends 3 --after 36 --packed --bare --out out/work/floors/crack-bare
  node tests/world/floors/dev/block-game-still.mjs --windows wide,phoneUpright --level 7 --held --pack <pack> --packed --out out/work/floors/held-{was,now}
  node tests/world/floors/dev/block-game-still.mjs --windows wide,phoneUpright --level 7 --held --packed --bare --out out/work/floors/held-bare
  python3 assets-src/walls-la1/proof39.py "<a fresh eye would fault>" "<what is seen>"

The stills are the GAME'S: the build's own scene shown a run of the real rules ridden by the page's own rider (no
committed replay); the rules raise the block, the scene lists it and the game's own painter lays it. The page lays
nothing; for the BARE stills alone it switches the painters of a raised solid off. WAS and NOW are one ride each
time: the same seed, inputs and ticks; only the pack the page enters is another. This script changes no pixel of a
still but the 300 percent panels' tripling (nearest pixel), the JPEG's own loss (quality 92) and, on the panels that
say so, the rings it draws.

IT PROVES BEFORE IT WRITES, for each window:
  - the three rides of a kind are one: at every still the rules' fight, the Skylord's bag, the view and the shake are
    the same, and they served the same painters' files;
  - WAS AND NOW DIFFER: each pair of stills set side by side is not equal pixel for pixel;
  - WHAT THE GAME LAID OF THE BLOCK IS READ BACK FROM THE DRAWN PICTURE (the px that differ from the bare still of the
    same tick): THE PIVOT: the drawn block's box about the rules' place (its shadow with it), WAS and NOW, on the
    still where the block stands clear (the knight over it; and the still 36 ticks after the landing); asserted: NOW
    its lower edge lies further under the place and its upper edge less far over it, and the two edges moved alike
    (one picture, moved);
  - THE GROUND BETWEEN THE HELD KNIGHT AND THE PICTURE: the knight's place by the rules (STATED: the rules' state)
    against the drawn block's edge (MEASURED on the still);
  - THE CRACKS: on the still of a block a lane ended at, the whole block's frame (the files of WAS for WAS, of NOW
    for NOW) is laid on the bare still at the place, moved by up to NUDGE px to where it fits best, and the px of
    the still as built that are darker than it by more than DARK of 255 are counted; the same reading on the still of
    the whole block is the reading's own noise; asserted: NOW counts more px than WAS, and each is read cracked
    (proof37.nearer).
It writes proof/thirty-ninth-sheet.json beside the pages."""
import io, json, os, subprocess, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, HERE)
import proof25 as p25  # noqa: E402
import proof35 as p35  # noqa: E402
import proof37 as p37  # noqa: E402

p37.SIDES.update({f'{kind}-{side}': f'out/work/floors/{kind}-{side}' for kind in ('crack', 'held') for side in ('was', 'now', 'bare')})
WINDOWS = p37.WINDOWS
MODEL = p37.MODEL
ZOOM = 3
# The script's own, none a number of the game, in L about the block's place (left, up, right, down).
HELD = (1.4, 2.2, 1.4, 1.6)
CLOSE = (1.0, 1.0, 1.0, 0.9)
NUDGE, DARK = 2, 20              # px each way a frame is moved to where it fits a still best; a px is a crack's where it is darker than the whole block's by more than this of 255
LATE = 2                         # the cracked block is read so many ticks before its end
ALIKE = 1.5                      # px: the two edges of the box moved alike to within this
MAIN = 'c2535c667522c30a533a7c697ab913909764f26d'
WAS = '857ac0abd0fe6524ddc4529c8902ca966e7060b2'
SCENE = 'f58369b810eed3802ad4f40a2295a1e0617b539b'
RING_BLOCK, RING_RIDER = (255, 0, 255), (0, 255, 255)


class PartAt:
    """The two standing frames of the block as their files stand in a tree (None: the working tree), at a window's px a L."""
    def __init__(self, sha):
        self.sha = sha
        part = json.loads(self.read('part.json'))
        self.rows = {f['name']: f for f in part['frames'] if f['name'] in p35.STANDS}
        one = json.loads(self.read('make.json'))['block']['pieces']['block_whole']
        self.per = one['px'][0] / one['L'][0]
        self.cache = {}

    def read(self, name):
        if self.sha is None: return open(os.path.join(HERE, name), 'rb').read()
        r = subprocess.run(['git', 'show', f'{self.sha}:assets-src/walls-la1/{name}'], cwd=ROOT, capture_output=True, env={**os.environ, 'GIT_NO_LAZY_FETCH': '1'})
        assert r.returncode == 0, (self.sha, name, r.stderr[:200])
        return r.stdout

    def at(self, name, k):
        if (name, k) not in self.cache:
            f = self.rows[name]
            im = Image.open(io.BytesIO(self.read(f['file']))).convert('RGBA')
            s = k / self.per
            w, h = max(1, round(im.width * s)), max(1, round(im.height * s))
            a = np.asarray(im.resize((w, h), Image.LANCZOS)).astype(np.float32)
            self.cache[(name, k)] = (a[..., :3], a[..., 3:] / 255, f['anchor'][0] * w / im.width, f['anchor'][1] * h / im.height)
        return self.cache[(name, k)]

    def under_L(self, name):
        """How far the picture's own foot lies under its anchor, and its top over it, in L (the files' word: STATED)."""
        f = self.rows[name]
        im = Image.open(io.BytesIO(self.read(f['file'])))
        return round((im.height - f['anchor'][1]) / self.per, 3), round(f['anchor'][1] / self.per, 3), round(im.width / self.per, 4)


def one_ride(rides, win, kind):
    a = rides[0]
    for b in rides[1:]:
        assert a.facts['seed'] == b.facts['seed'] and a.facts['painters'] == b.facts['painters'] and a.facts['tree'] == b.facts['tree'], (win, kind, 'the rides are of other trees')
        assert sorted(a.rows) == sorted(b.rows), (win, kind, 'the rides hold other ticks')
        for t in a.rows:
            for q in ('fight', 'sky', 'view', 'states'): assert a.rows[t][q] == b.rows[t][q], (win, kind, t, q, 'the rides are not one')
            assert a.rows[t]['counts']['shake'] == b.rows[t]['counts']['shake'], (win, kind, t, 'the shake')
    assert rides[0].facts['bare'] is False and rides[1].facts['bare'] is False and rides[2].facts['bare'] is True


def cracks(now, bare, tick, x, y, part):
    """The px of the still as built that are darker than the whole block's frame laid on the bare still at the place
    (moved by up to NUDGE px each way to where it fits best over the frame's own px), by more than DARK of 255 (the
    mean of the three channels), counted over the px the frame covers by more than half."""
    cx, cy = now.px(tick, x, y)
    X0, Y0, X1, Y1 = now.box(tick, x, y, p37.REACH)
    a, b = now.pic(tick)[Y0:Y1, X0:X1].astype(np.float32), bare.pic(tick)[Y0:Y1, X0:X1].astype(np.float32)
    rgb, alpha, ax, ay = part.at(p35.STANDS[0], now.k)
    h, w = alpha.shape[:2]
    best = None
    for dy in range(-NUDGE, NUDGE + 1):
        for dx in range(-NUDGE, NUDGE + 1):
            x0, y0 = int(round(cx - ax)) + dx - X0, int(round(cy - ay)) + dy - Y0
            assert x0 >= 0 and y0 >= 0 and x0 + w <= a.shape[1] and y0 + h <= a.shape[0], (now.win, tick, 'the frame leaves the looked-at box')
            comp = b[y0:y0 + h, x0:x0 + w] * (1 - alpha) + rgb * alpha
            built = a[y0:y0 + h, x0:x0 + w]
            solid = alpha[..., 0] > 0.5
            fit = float(np.abs(comp - built).max(axis=2)[solid].mean())
            if best is None or fit < best[0]: best = (fit, int(((comp.mean(axis=2) - built.mean(axis=2) > DARK) & solid).sum()), int(solid.sum()))
    return {'px_darker_than_the_whole_block': best[1], 'of_the_px_the_frame_covers': best[2], 'of_100': round(100 * best[1] / best[2], 1)}


def ringed(r, tick, x, y, reach, zoom, rings):
    """The still's cut, scaled, with rings drawn over it by this script: the rules' places and radii."""
    a0, b0, _, _ = r.box(tick, x, y, reach)
    im = r.cut(tick, x, y, reach, zoom).copy()
    d = ImageDraw.Draw(im)
    for (px, py, rad), ink in rings:
        u, v = r.px(tick, px, py)
        u, v, q = (u - a0) * zoom, (v - b0) * zoom, rad * r.k * zoom
        d.ellipse((u - q, v - q, u + q, v + q), outline=ink, width=2)
        d.line((u - 5, v, u + 5, v), fill=ink, width=1); d.line((u, v - 5, u, v + 5), fill=ink, width=1)
    return im


def main():
    fault, seen = sys.argv[1], sys.argv[2]
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    numbers = {'made': 'python3 assets-src/walls-la1/proof39.py', 'tree': here, 'main': MAIN, 'was': WAS, 'scene': SCENE, 'windows': {}, 'pages': [], 'fault': fault, 'seen': seen}
    parts = {'was': PartAt(WAS), 'now': PartAt(None)}
    numbers['the_pictures_by_their_files'] = {side: {name: dict(zip(('foot_under_the_anchor_L', 'top_over_the_anchor_L', 'wide_L'), p.under_L(name))) for name in p35.STANDS} for side, p in parts.items()}
    rides = {}
    for win in WINDOWS:
        w = numbers['windows'][win] = {}
        for kind in ('crack', 'held'):
            rides[win, kind] = [p37.Ride(f'{kind}-{side}', win) for side in ('was', 'now', 'bare')]
            one_ride(rides[win, kind], win, kind)
        # THE PIVOT AND THE HELD KNIGHT.
        was, now, bare = rides[win, 'held']
        k = now.k
        w['held'] = {'level': next(iter(now.rows.values()))['level'], 'px_per_L': round(k, 3), 'stills': len(now.rows)}
        for word in ('below', 'above'):
            f = next(g for g in now.rows.values() if g.get('held', {}).get('from') == word)
            t = f['fight']['tick']
            h = f['held']
            b, rd = h['block'], h['rider']
            assert not np.array_equal(was.pic(t), now.pic(t)), (win, word, 'WAS and NOW are equal')
            row = w['held'][word] = {'tick': t, 'the_block_by_the_rules': b, 'the_knight_by_the_rules': rd, 'the_knight_from_the_blocks_place_L': round(float(np.hypot(rd['x'] - b['x'], rd['y'] - b['y'])), 3),
                                     'the_knight_under_the_blocks_place_L': round(rd['y'] - b['y'], 3), 'px_that_differ_was_now': int((np.abs(was.pic(t) - now.pic(t)).max(axis=2) > 0).sum())}
            for side, r in (('was', was), ('now', now)):
                row[side] = p37.box_of(r, bare, t, b['x'], b['y'])
        a = w['held']['above']
        moved_up, moved_low = a['was']['upper_edge_over_the_place_L'] - a['now']['upper_edge_over_the_place_L'], a['now']['lower_edge_under_the_place_L'] - a['was']['lower_edge_under_the_place_L']
        assert moved_low > 0 and moved_up > 0 and abs(moved_low - moved_up) * k <= ALIKE, (win, 'the picture did not move down as one', a)
        w['held']['the_picture_moved_down_L'] = round((moved_up + moved_low) / 2, 2)
        for side in ('was', 'now'):
            w['held']['above'][f'ground_between_the_knights_place_and_the_pictures_upper_edge_L_{side}'] = round(-a['the_knight_under_the_blocks_place_L'] - a[side]['upper_edge_over_the_place_L'], 2)
            q = w['held']['below']
            # the lower edge is read on the still where the block stands clear (the knight covers it from below)
            q[f'ground_between_the_pictures_lower_edge_and_the_knights_place_L_{side}'] = round(q['the_knight_under_the_blocks_place_L'] - a[side]['lower_edge_under_the_place_L'], 2)
        # THE CRACKS.
        was, now, bare = rides[win, 'crack']
        k = now.k
        w['crack'] = {'level': next(iter(now.rows.values()))['level'], 'px_per_L': round(k, 3), 'stills': len(now.rows)}
        f = next(g for s, g in sorted(now.by.items()) if s.endswith('-land+36'))
        n = int(next(s for s in f['states'] if s.endswith('-land+36')).split('-')[0][1:])
        blk = next(b for b in f['sky']['blocks'] if b['id'] == n)
        assert blk['lanedAt'] < 0, (win, 'a lane ended at the block read as whole')
        t = f['fight']['tick']
        assert not np.array_equal(was.pic(t), now.pic(t)), (win, 'whole: WAS and NOW are equal')
        w['crack']['whole'] = {'tick': t, 'block': n, 'x': blk['x'], 'y': blk['y']} | {side: {'box': p37.box_of(r, bare, t, blk['x'], blk['y']), 'reading': cracks(r, bare, t, blk['x'], blk['y'], parts[side]),
                                                                                    'nearer': p37.nearer(r, bare, t, blk['x'], blk['y'], parts[side])} for side, r in (('was', was), ('now', now))}
        # the block a lane ended at, at the still LATE (the script's own) ticks before its end: the lane's own mark has gone from over it
        late = [(g, int(s.split('-')[0][1:])) for s, g in sorted(now.by.items()) if s.endswith(f'-end-{LATE}')]
        g, bn = next(((g, n) for g, n in late if next(b for b in g['sky']['blocks'] if b['id'] == n)['lanedAt'] >= 0), (None, None))
        assert g is not None, (win, 'no lane ended at a block the ride followed to its end')
        blk = next(b for b in g['sky']['blocks'] if b['id'] == bn)
        t = g['fight']['tick']
        assert blk['lanedAt'] >= 0 and not np.array_equal(was.pic(t), now.pic(t)), (win, 'cracked: WAS and NOW are equal')
        w['crack']['cracked'] = {'tick': t, 'block': bn, 'x': blk['x'], 'y': blk['y'], 'ticks_after_the_lane_ended_at_it': t - blk['lanedAt']} | {
            side: {'box': p37.box_of(r, bare, t, blk['x'], blk['y']), 'reading': cracks(r, bare, t, blk['x'], blk['y'], parts[side]), 'nearer': p37.nearer(r, bare, t, blk['x'], blk['y'], parts[side])} for side, r in (('was', was), ('now', now))}
        c = w['crack']['cracked']
        for side in ('was', 'now'):
            assert c[side]['nearer']['block_cracked'] < c[side]['nearer']['block_whole'], (win, side, 'the block a lane ended at is not read cracked', c[side])
            assert w['crack']['whole'][side]['nearer']['block_whole'] < w['crack']['whole'][side]['nearer']['block_cracked'], (win, side, 'the whole block is not read whole')
        assert c['now']['reading']['px_darker_than_the_whole_block'] > c['was']['reading']['px_darker_than_the_whole_block'], (win, 'the cracks are not more', c)
    os.makedirs('/tmp/g/p39', exist_ok=True)
    json.dump(numbers, open('/tmp/g/p39/numbers.json', 'w'), indent=1)

    def said(win):
        w = numbers['windows'][win]
        h, c = w['held'], w['crack']
        a, b = h['above'], h['below']
        cw, cc = c['whole'], c['cracked']
        return (f"{WINDOWS[win]}. THE PIVOT ({h['level']}, {h['px_per_L']} px a L; the three rides are one at all {h['stills']} stills; WAS and NOW differ at each pair, {b['px_that_differ_was_now']:,} and {a['px_that_differ_was_now']:,} px): "
                f"the drawn block's box about the rules' place, its shadow with it, read on the still where the knight stands over it (tick {a['tick']}): WAS its upper edge {a['was']['upper_edge_over_the_place_L']} L over the place and its lower {a['was']['lower_edge_under_the_place_L']} L under it; "
                f"NOW {a['now']['upper_edge_over_the_place_L']} L over and {a['now']['lower_edge_under_the_place_L']} L under: the picture moved down {h['the_picture_moved_down_L']} L, both edges alike; the rules' solid reaches {a['the_block_by_the_rules']['r']} L each way. "
                f"THE HELD KNIGHT (his place by the rules, STATED; the edge MEASURED): from above he is held {-a['the_knight_under_the_blocks_place_L']} L over the block's place, the ground between his place and the picture's upper edge WAS {a['ground_between_the_knights_place_and_the_pictures_upper_edge_L_was']} L, NOW {a['ground_between_the_knights_place_and_the_pictures_upper_edge_L_now']} L; "
                f"from below (tick {b['tick']}) he is held {b['the_knight_under_the_blocks_place_L']} L under it, the ground between the picture's lower edge and his place WAS {b['ground_between_the_pictures_lower_edge_and_the_knights_place_L_was']} L, NOW {b['ground_between_the_pictures_lower_edge_and_the_knights_place_L_now']} L. "
                f"THE CRACKS ({c['level']}, {c['px_per_L']} px a L; the three rides are one at all {c['stills']} stills): the block {cc['block']} at tick {cc['tick']}, {cc['ticks_after_the_lane_ended_at_it']} ticks after a lane ended at it and {LATE} before its end, the px of the still darker than the whole block's frame laid at the place by more than {DARK} of 255: "
                f"WAS {cc['was']['reading']['px_darker_than_the_whole_block']:,} of {cc['was']['reading']['of_the_px_the_frame_covers']:,} ({cc['was']['reading']['of_100']} of 100), NOW {cc['now']['reading']['px_darker_than_the_whole_block']:,} of {cc['now']['reading']['of_the_px_the_frame_covers']:,} ({cc['now']['reading']['of_100']} of 100); "
                f"the same reading on the whole block {cw['block']} at tick {cw['tick']} (the reading's own noise): WAS {cw['was']['reading']['px_darker_than_the_whole_block']:,}, NOW {cw['now']['reading']['px_darker_than_the_whole_block']:,}. "
                f"Each is read as its picture (how far each standing frame laid on the bare still stands from the still as built, of 255): the cracked block WAS whole {cc['was']['nearer']['block_whole']}, cracked {cc['was']['nearer']['block_cracked']}; NOW whole {cc['now']['nearer']['block_whole']}, cracked {cc['now']['nearer']['block_cracked']}; "
                f"the whole block WAS whole {cw['was']['nearer']['block_whole']}, cracked {cw['was']['nearer']['block_cracked']}; NOW whole {cw['now']['nearer']['block_whole']}, cracked {cw['now']['nearer']['block_cracked']}.")

    fw, fc = rides['wide', 'held'][1].facts, rides['wide', 'crack'][1].facts
    pf = numbers['the_pictures_by_their_files']
    legend = [
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
        ('WHAT THIS IS', "THE TWO CURES OF THE THIRTY-SEVENTH SHEET THAT ARE MINE ALONE, AS BUILT (its Q4 and Q5; the lead, Dec 5, 2026, 3:31 PM MT: \"build on your picks meanwhile, none is refused\"), EACH SET BESIDE WHAT WAS: "
         "Q4, THE LOWER PIVOT: the standing block's picture laid lower on the rules' place, by script (block.py, FOOT_UNDER); Q5, THE CRACKS DARKER AND WIDER, by script (block.py, crack()). No take was made. Nothing here is ruled: the lead rules on Q1 to Q5 of the thirty-seventh sheet."),
        ('A CORRECTION OF THE THIRTY-SEVENTH SHEET', f"Its \"1.14 L wide\" is the drawn box WITH ITS SHADOW (the px that differ from the bare still). The picture itself is {pf['now']['block_whole']['wide_L']} L wide by its file: as wide as the rules' solid."),
        ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"THE BLOCK'S PICTURES ARE CUT BY SCRIPT (assets-src/walls-la1/block.py through make.py) FROM ONE TAKE, generated, model {MODEL}: take 11 (original/fallen_chunk_t1.png: the whole block and the cracked one); the take's bytes are untouched; "
         "of the walls' takes 12 made, 12 kept as working pictures, 0 approved. BY SCRIPT: where the picture's anchor lies (the pivot) and the cracks' darkening and widening (the crack's px are found by setting the take's two chunks against each other; no px is painted by hand). "
         f"BY THEIR FILES (STATED): the whole block's foot lies {pf['was']['block_whole']['foot_under_the_anchor_L']} L under its anchor WAS, {pf['now']['block_whole']['foot_under_the_anchor_L']} L NOW; its top {pf['was']['block_whole']['top_over_the_anchor_L']} L over it WAS, {pf['now']['block_whole']['top_over_the_anchor_L']} L NOW. "
         "The floor, the knight, the pickups, the marks and the ring's wall are the game's; THE GARGOYLE IS A STAND-IN (the dark round with the spiked rim and the white wedge: he has no picture yet; the bodies' builder's row)."),
        ('THE TREE AND THE RIDES', f"THE STILLS WERE MADE ON THE TREE {fw['tree']}: a merge on my machine, pushed nowhere, of agent/world-floors with the scene's hand-in agent/scene-t49 {SCENE} (it hands the tick a lane ended at a block: without it no block is drawn cracked); both hold main {MAIN}, "
         f"which is later than the 9:28 PM main of Dec 4. This script ran on the tree {here}. WAS: the pack made from the block's three files as they stand in agent/world-floors {WAS} (the last tree before the cures); NOW: the pack made from the tree's own files. "
         "THE BLOCK IS LAID BY THE GAME: the rules raise it, the scene lists the item, the game's own painter lays it; the page lays nothing and names no painter (in the BARE ride alone it switches the painters of a raised solid off). "
         f"THE STILLS RIDE NO COMMITTED REPLAY: the page's own ride of the real rules by inputs alone, seed {fw['seed']}, the knight kept alive by the rules' own test switch. THE HELD KNIGHT: {fw['made'].split('--out')[0].strip()}: at the first block that lies he rides to a place under it and straight at it until the rules' solid holds him, then round it and at it from above. "
         f"THE CRACKS: {fc['made'].split('--out')[0].strip()}: he rides round the boss until the third block's end; a lane ended at the third. Each still is drawn at the whole tick by the page's own scene (alpha 1, not window.game.draw()). {fw['browser']}, {fw['drawing']}."),
        ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG)', "What the game laid of a block is read back from the DRAWN picture: the px of a still that differ from the bare still of the same tick. " + ' '.join(said(w) for w in WINDOWS)),
        ('THE MARGINS AND THE RINGS', "No tick is drawn in a margin. Every panel is cut about the block's place as the rules hold it, the same cut WAS and NOW, and is the still itself at 100 percent, or tripled (nearest px) where it says 300 percent. "
         "ON THE PANELS THAT SAY SO THIS SCRIPT DREW RINGS OVER THE STILL: magenta, the block's place and radius by the rules (the solid that holds the knight); cyan, the knight's place and his radius by the rules. The rings are not the game's."),
        ('WHAT IS SEEN', seen),
    ]
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved."
    short = lambda what: [('THIS PAGE', what + f" The faults, the legend and the proof stand on page 1. The block's pictures are cut by script from one take (model {MODEL}; of the walls' takes 12 made, 12 kept working, 0 approved); the Gargoyle is a stand-in. "
                           f"The stills' tree {fw['tree']} (a merge on my machine of agent/world-floors with the scene's hand-in {SCENE[:8]}; both hold main {MAIN[:8]}). The block is laid by the game; WAS is the pack of agent/world-floors {WAS[:8]}. The rings are this script's, not the game's.")]

    def blocks(win):
        w = numbers['windows'][win]
        was, now, bare = rides[win, 'held']
        rows = [[], [], []]
        for word in ('below', 'above'):
            q = w['held'][word]
            b, rd = q['the_block_by_the_rules'], q['the_knight_by_the_rules']
            for side, r in (('WAS', was), ('NOW', now)):
                rows[0].append((f"THE KNIGHT HELD FROM {word.upper()}, {side}, tick {q['tick']}, 100 percent", r.cut(q['tick'], b['x'], b['y'], HELD), []))
                rows[1].append((f"HELD FROM {word.upper()}, {side}, 300 percent", r.cut(q['tick'], b['x'], b['y'], HELD, ZOOM), []))
                rows[2].append((f"HELD FROM {word.upper()}, {side}, 300 percent, WITH THE RINGS THIS SCRIPT DREW (magenta the block's solid, cyan the knight's round, by the rules)",
                                ringed(r, q['tick'], b['x'], b['y'], HELD, ZOOM, [((b['x'], b['y'], b['r']), RING_BLOCK), ((rd['x'], rd['y'], p25.setting('rider_body_radius_L')), RING_RIDER)]), []))
            assert not np.array_equal(np.asarray(rows[0][-2][1]), np.asarray(rows[0][-1][1])), (win, word, 'the two panels are equal')
        was, now, bare = rides[win, 'crack']
        cw, cc = w['crack']['whole'], w['crack']['cracked']
        crow = []
        for z in (1, ZOOM):
            row = [(f"THE WHOLE BLOCK {cw['block']}, NOW, tick {cw['tick']}, {z * 100} percent", now.cut(cw['tick'], cw['x'], cw['y'], CLOSE, z), [])]
            for side, r in (('WAS', was), ('NOW', now)):
                row.append((f"THE CRACKED BLOCK {cc['block']}, {side}, tick {cc['tick']}, {z * 100} percent", r.cut(cc['tick'], cc['x'], cc['y'], CLOSE, z), []))
            assert not np.array_equal(np.asarray(row[1][1]), np.asarray(row[2][1])), (win, 'the cracked panels are equal')
            crow.append(row)
        return [(f"{WINDOWS[win]}: Q4, THE LOWER PIVOT: the knight held by the block's solid from below and from above, WAS and NOW ({w['held']['level']})", rows[:2]),
                (f"{WINDOWS[win]}: Q4, THE LOWER PIVOT: the same stills with the rules' solid and the knight's round drawn over them by this script ({w['held']['level']})", rows[2:]),
                (f"{WINDOWS[win]}: Q5, THE CRACKS DARKER AND WIDER: the block a lane ended at, WAS and NOW, beside the whole block ({w['crack']['level']})", [crow[0] + crow[1]])]

    for old in os.listdir(p35.OUT):
        if 'thirty-ninth sheet' in old: os.remove(os.path.join(p35.OUT, old))
    # The upright phone's panels are large: its pivot stands on a page of its own (a page stays under 3 MB).
    wide, phone = blocks('wide'), blocks('phoneUpright')
    pages = [('wide', wide), ('phoneUpright', phone[:1]), ('phoneUpright', phone[1:])]
    for i, (win, blks) in enumerate(pages):
        title = f"Dusk Knight - Working - The fallen block's lower pivot and its darker, wider cracks laid by the game, was and now, main c2535c66 with the scene's T49 - thirty-ninth sheet, page {i + 1} of {len(pages)}"
        p35.page(title, under, legend if i == 0 else short(f"{WINDOWS[win]}."), blks, title, numbers)
    json.dump(numbers, open(os.path.join(p35.OUT, 'thirty-ninth-sheet.json'), 'w'), indent=1)
    for w in WINDOWS: print(said(w))


if __name__ == '__main__':
    main()
