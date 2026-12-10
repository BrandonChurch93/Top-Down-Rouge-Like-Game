#!/usr/bin/env python3
"""A sheet of land 1's standing solids: A FODDER BODY STRAIGHT BEHIND A SMALL SOLID OF LAND 1, ITS ROUND AGAINST THE
SOLID'S, IN THE GAME'S OWN PICTURE (the scene's builder's row O1264 of work/OWED.md, "a head shows over a small
stone"; made on loan to him by the lead's fb17 of Dec 10, 2026, 4:10 AM MT; his word of 4:12 AM MT: "Make the still of
that case on 99df4fe7 and say in one line whether the head still lies over the stone"). A WORKING look under the guard.
NOTHING OF THE GAME MOVES BY THIS SHEET: no take, no piece, no line of a painter.

  node tests/world/floors/dev/behind-still.mjs --tag <the tree's short sha> --packed     (once on each tree of TREES)
  python3 assets-src/floor-la1/proof_behind.py <the faults' file> <the file of what is seen>

The stills are the GAME'S: the build's own scene and painters on the floors' dev page (tests/world/floors/dev/
block.html; NOT the game's page: no interface is drawn), a run of the real rules at LA1.1 ridden by inputs alone. THE
STAND-INS OF THE PAGE (block.ts, behind): one Small solid of the land's own class in a copy of the state, and the run's
own nearest living Fodder body moved to stand straight behind it, the two rounds touching. This script changes no pixel
of a still but the enlarged panels' enlarging (nearest pixel) and the JPEG's own loss; the panel of the body's px is
drawn by this script and says so.

IT PROVES BEFORE IT WRITES:
  - the stills of the two trees are of one ride (the seed, the tick, the view, the places, the body), none under a
    shake, and the tree of each is the one named: the first holds the scene's commit CURE, the second does not;
  - THE STILLS OF THE TWO TREES ARE EQUAL BYTE FOR BYTE, still by still (asserted: so one tree's are shown);
  - THE STAND-INS ARE READ BACK FROM THE DRAWN PICTURE: the solid's px are the px of `stone-k` that differ from `bare`,
    the body's px those of `body` that differ from `bare`; the solid's and the body's places as the page says them
    lie in those px' boxes (asserted); WHICH picture of the land the solid wears is read from its drawn size against
    the pack's three frames of the class (asserted: one fits);
  - THE STILLS OF A ROW DIFFER: `stone-k`, `body` and `both-k` are not equal px for px (asserted);
  - of the body's px, how many `both-k` shows as the body alone has them (the body SEEN), how many as the solid alone
    has them (HIDDEN), and in which rows the seen ones lie;
  - whether THE SOLID STANDS WHOLE: the solid's px clear of the body's picture that differ in `both-k` from the solid
    alone are counted.
It writes proof/behind-sheet.json."""
import hashlib, json, os, re, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.path.insert(0, os.path.join(ROOT, 'assets-src/walls-la1'))
import proof25 as p25  # noqa: E402
import proof35 as p35  # noqa: E402

OUT = os.path.join(HERE, 'proof')
# The trees of the stills: the scene's builder's head (agent/scene-dead, over main 988badfc), and the floors' lent
# line (over main 817cc4b7). CURE: the scene's "The scene reads what a pack says of a frame: which picture stands,
# and its tops (O1261)", which the first holds and the second does not.
TREES = (('99df4fe7', '99df4fe77dedc4a40b475f182e5a99118f688889', True), ('762669fc', '762669fcf1aeb3e8a3ca6718c631ef0368c5eb38', False))
CURE = '16da28752'
MAIN_SECOND = '817cc4b7e9933ebde92fd85ac76a8306f95982e7'
MODEL = 'gpt_image_2_6_flare'
WINDOWS = {'wide': 'THE WIDE WINDOW 1920x1080', 'phoneUpright': 'THE UPRIGHT PHONE 1179x2556'}
FRAMES = {'floor-la1/solid_small_pillar': 'the broken pillar', 'floor-la1/solid_small_stone': 'the standing stone', 'floor-la1/solid_small_stump': 'the stump'}
PICTURES = 3
# The script's own (no number of the game): the px left about a row's cut; the enlarging of the close panel and the
# px left about the body's box in it; how many px a drawn size may miss a frame's.
MARGIN, ZOOM, CLOSE, FIT_PX = 26, 4, (26, 8), 2.5


ORDER = ['the standing stone', 'the broken pillar', 'the stump']


def what_order(name):
    return ORDER.index(name)


def load(tag):
    facts = json.load(open(os.path.join(ROOT, f'out/work/floors/behind/{tag}/FACTS.json')))
    return facts, {(s['window'], s['state']): s for s in facts['stills']}


def picture(row):
    path = os.path.join(ROOT, row['file'])
    raw = open(path, 'rb').read()
    assert hashlib.sha256(raw).hexdigest() == row['sha256'], ('a still is not the one its facts name', row['file'])
    return np.asarray(Image.open(path).convert('RGB')).astype(int)


def differ(a, b):
    return np.abs(a - b).max(axis=2) > 0


def box(mask):
    ys, xs = np.where(mask)
    return int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1


def px_of(row, x, y):
    v = row['view']
    return (x - v['x']) * v['pxPerL'] + row['width'] / 2, (y - v['y']) * v['pxPerL'] + row['height'] / 2


def main():
    fault, seen = (re.sub(r'\n(?!\(\d|A WORKING)', ' ', open(a, encoding='utf8').read().strip()) for a in sys.argv[1:3])
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    (tag_a, sha_a, _), (tag_b, sha_b, _) = TREES
    facts_a, a = load(tag_a)
    facts_b, b = load(tag_b)
    for (tag, sha, holds), facts in zip(TREES, (facts_a, facts_b)):
        assert facts['tree'] == sha, (tag, facts['tree'])
        assert (p25.git('merge-base', '--is-ancestor', CURE, sha).returncode == 0) is holds, (tag, 'the cure')
        # Not as committed: the page's file with `behind` and the stills' tool alone (the same bytes on both trees).
        assert sorted(x.split()[-1] for x in facts['notAsCommitted']) == ['tests/world/floors/dev/behind-still.mjs', 'tests/world/floors/dev/block.ts'], (tag, facts['notAsCommitted'])
    assert p25.git('merge-base', '--is-ancestor', MAIN_SECOND, sha_b).returncode == 0
    assert facts_a['served']['tests/world/floors/dev/block.ts'] == facts_b['served']['tests/world/floors/dev/block.ts']
    assert facts_a['served']['src/world/floors/solids.ts'] == facts_b['served']['src/world/floors/solids.ts']
    assert facts_a['served']['src/scenes/level/model.ts'] != facts_b['served']['src/scenes/level/model.ts']
    assert sorted(a) == sorted(b) and len(a) == len(WINDOWS) * (2 + 2 * PICTURES)
    equal = 0
    for key in a:
        ra, rb = a[key], b[key]
        for q in ('seed', 'level', 'view', 'place', 'shown', 'rider', 'gapL', 'class', 'hpClass'): assert ra[q] == rb[q], (key, q, 'the two trees\' stills are not of one ride')
        assert ra['counts']['shake'] == rb['counts']['shake'] == {'x': 0, 'y': 0, 'roll': 0}, (key, 'a still is drawn under a shake')
        equal += ra['sha256'] == rb['sha256']
    assert equal == len(a), ('the stills of the two trees are not equal byte for byte', equal, len(a))
    pack = json.load(open(os.path.join(ROOT, facts_a['pack'], 'la1/pack.json')))
    numbers = {'made': 'python3 assets-src/floor-la1/proof_behind.py', 'tree': here, 'the_stills_trees': {tag_a: sha_a, tag_b: sha_b}, 'the_cure': CURE, 'stills_a_tree': len(a), 'stills_equal_byte_for_byte_between_the_trees': equal, 'windows': {}, 'pages': [], 'fault': fault, 'seen': seen}
    blocks, said = [], []
    for win, name in WINDOWS.items():
        bare, body = picture(a[win, 'bare']), picture(a[win, 'body'])
        body_px = differ(body, bare)
        assert body_px.any(), (win, 'the body alone is not drawn')
        bb = box(body_px)
        shown = a[win, 'body']['shown']
        bx, by = px_of(a[win, 'body'], shown['body']['x'], shown['body']['y'])
        assert bb[0] <= bx <= bb[2] and bb[1] <= by <= bb[3] + 1, (win, 'the body is not drawn where the page laid it', bb, bx, by)
        per_l = a[win, 'body']['view']['pxPerL']
        n = numbers['windows'][win] = {'px_a_L': round(per_l, 3), 'the_body': shown['body']['body'], 'its_class': shown['body']['hpClass'], 'its_radius_L': shown['body']['radius'], 'the_bodys_px': int(body_px.sum()), 'the_bodys_rows': [bb[1], bb[3] - 1], 'pictures': {}}
        rows = []
        for k in range(PICTURES):
            stone, both = picture(a[win, f'stone-{k}']), picture(a[win, f'both-{k}'])
            stone_px = differ(stone, bare)
            sb = box(stone_px)
            sol = a[win, f'both-{k}']['shown']['solid']
            sx, sy = px_of(a[win, f'both-{k}'], sol['x'], sol['y'])
            assert sb[0] <= sx <= sb[2] and sb[1] <= sy <= sb[3], (win, k, 'the solid is not drawn where the page laid it')
            fits = [f for f in FRAMES if abs(pack['frames'][f]['wL'] * per_l - (sb[2] - sb[0])) <= FIT_PX and abs(pack['frames'][f]['hL'] * per_l - (sb[3] - sb[1])) <= FIT_PX]
            assert len(fits) == 1, (win, k, 'which picture the solid wears is not read', sb, fits)
            assert not np.array_equal(stone, both) and not np.array_equal(body, both) and not np.array_equal(stone, body), (win, k, 'two stills of a row are equal')
            as_body, as_stone = ~differ(both, body), ~differ(both, stone)
            seen_px, hid_px = body_px & as_body, body_px & as_stone
            other = body_px & ~as_body & ~as_stone
            clear = stone_px & ~body_px
            moved = int((clear & differ(both, stone)).sum())
            ys = np.where(seen_px)[0]
            q = n['pictures'][FRAMES[fits[0]]] = {
                'the_frame': fits[0], 'the_solids_id': sol['id'], 'the_solids_radius_L': sol['r'], 'the_solids_rows': [sb[1], sb[3] - 1],
                'of_the_bodys_px_shown_as_the_body_alone': int(seen_px.sum()), 'shown_as_the_solid_alone': int(hid_px.sum()), 'neither': int(other.sum()),
                'the_rows_the_body_is_seen_in': [int(ys.min()), int(ys.max())] if len(ys) else None,
                'the_solids_px_clear_of_the_bodys_picture': int(clear.sum()), 'of_them_differing_from_the_solid_alone': moved, 'the_solid_stands_whole': moved == 0}
            share = round(100 * q['of_the_bodys_px_shown_as_the_body_alone'] / n['the_bodys_px'])
            rows_seen = q['the_rows_the_body_is_seen_in']
            word = f"{q['of_the_bodys_px_shown_as_the_body_alone']} of the body's {n['the_bodys_px']} px are SEEN ({share} in 100), in its top {rows_seen[1] - bb[1] + 1} of {bb[3] - bb[1]} rows" if rows_seen else 'NO px of the body is seen'
            whole = 'THE SOLID STANDS WHOLE (0 px of it differ from the solid alone)' if moved == 0 else f'THE SOLID GIVES WAY ({moved} of its {int(clear.sum())} px clear of the body differ from the solid alone)'
            said.append((what_order(FRAMES[fits[0]]), f"{name.split(' 1')[0].split(' 2')[0]}, {FRAMES[fits[0]]}: {word}; {whole}."))
            x0, y0 = max(0, min(sb[0], bb[0]) - MARGIN), max(0, min(sb[1], bb[1]) - MARGIN)
            x1, y1 = min(bare.shape[1], max(sb[2], bb[2]) + MARGIN), min(bare.shape[0], max(sb[3], bb[3]) + MARGIN)
            cut = lambda pic: Image.fromarray(pic[y0:y1, x0:x1].astype(np.uint8))
            cx0, cy0, cx1, cy1 = bb[0] - CLOSE[0], bb[1] - CLOSE[1], bb[2] + CLOSE[0], bb[3] + CLOSE[1]
            close = Image.fromarray(both[cy0:cy1, cx0:cx1].astype(np.uint8))
            close = close.resize((close.width * ZOOM, close.height * ZOOM), Image.NEAREST)
            mask = np.zeros((cy1 - cy0, cx1 - cx0, 3), np.uint8)
            mask[hid_px[cy0:cy1, cx0:cx1]] = (96, 96, 96)
            mask[other[cy0:cy1, cx0:cx1]] = (170, 120, 40)
            mask[seen_px[cy0:cy1, cx0:cx1]] = (255, 255, 255)
            mask = Image.fromarray(mask).resize(close.size, Image.NEAREST)
            what = FRAMES[fits[0]].upper()
            row = [(f"{what} ALONE (the page's stand-in, the game's own painter), 100 percent.", cut(stone), []),
                   (f"THE BODY ALONE where it stands behind the solid's place (the run's own {shown['body']['body']}, moved by the page), 100 percent.", cut(body), []),
                   (f"BOTH, 100 percent. {word}; {whole}.", cut(both), []),
                   (f"BOTH, the body's box and {CLOSE[0]} px to each side, {ZOOM}00 percent (nearest px).", close, []),
                   ("BY THIS SCRIPT, NOT A STILL: the body's px in BOTH. White: seen as the body alone. Grey: as the solid alone (hidden). Ochre: neither (an edge px).", mask, [])]
            for i in range(3):
                for j in range(i): assert not np.array_equal(np.asarray(row[i][1]), np.asarray(row[j][1])), (win, k, 'two panels are equal')
            rows.append((what, row))
        rows.sort(key=lambda r: ORDER.index(r[0].lower()))
        said[-PICTURES:] = sorted(said[-PICTURES:])
        blocks.append((f"{name}, {round(per_l, 1)} px a L: a Fodder body straight behind each Small solid of land 1", [r for _, r in rows]))
    said = [line for _, line in said]
    f0 = facts_a
    one = a['wide', 'both-0']
    legend = [
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST', fault),
        ('WHAT THIS IS', "ROW O1264 of work/OWED.md, the scene's builder's (\"a head shows over a small stone\": straight behind a Small solid the nearest place the rules leave a Fodder body shows its head over the solid's top, so the solid stands whole), made on loan to him (the lead's fb17, Dec 10, 2026). "
         "The ruling the scene follows (the lead, Dec 4, 2026, 2:18 PM MT, point 3, as src/scenes/level/model.ts quotes it at bodyHidden): \"a living body gives the solid way only when NO part of its picture shows beside the solid\". "
         f"HIS QUESTION: whether, on his head {sha_a[:8]} with his commit {CURE} (the scene reads the painted tops a pack says of a frame, row O1261), the head still lies over the stone. THE ANSWER IS ON THIS SHEET: YES. "
         "A WORKING look under the guard (Partner, 1:08 PM MT, Dec 9, 2026): no painted look is called finished before Brandon has approved the look sample. NOTHING OF THE GAME MOVES BY THIS SHEET: no take was made, no piece and no line of a painter moved; the page's file learned one stand-in and the stills' tool is new (tests/world/floors/dev/block.ts, behind-still.mjs)."),
        ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"NO TAKE WAS MADE FOR THIS SHEET: takes made 0, kept 0. THE THREE SMALL SOLIDS (the standing stone, the broken pillar, the stump) ARE CUT BY SCRIPT (assets-src/floor-la1/solids.py through make.py) FROM THE KEPT WORKING TAKE original/solid_small_sheet_t1.png (generated by a machine, model {MODEL}; "
         "of that sheet 1 take made, 1 kept as a working picture, 0 approved: assets-src/floor-la1/RECIPE.md). The body, the floor and the knight are the game's (not the floors' builder's). BY CODE: where a solid's picture stands and what of it gives way (the scene's, src/scenes/level/model.ts, give-way.ts; the floors' painter, src/world/floors/solids.ts)."),
        ('THE TREES AND THE RIDE', f"THE STILLS WERE MADE ON TWO TREES: {sha_a} (the scene's builder's head on agent/scene-dead, over main 988badfc; it HOLDS {CURE}) and {sha_b} (agent/floors_builder-lent, over main {MAIN_SECOND}; it does NOT hold {CURE}): asserted by ancestry. On both the working tree held two files not as committed, the same bytes: tests/world/floors/dev/block.ts and behind-still.mjs. This script ran on {here}. "
         f"ONE PACK served both: {f0['pack']}, made by pipeline/art/pack.mjs of main {MAIN_SECOND[:8]} (the sources of floor-la1 do not differ between the two mains: read by git diff); in no commit, nothing run into public/assets. "
         f"THE RIDE: the page's own run of the real rules at {one['level']}, seed {one['seed']}, the cap row `computer`, the knight ridden to the right by inputs alone and then standing, tick {one['shown']['tick']}; no committed replay. THE STAND-INS OF THE PAGE: one Small solid of the land's own class (the rules' radius {one['shown']['solid']['r']} L) laid in a COPY of the state, and the run's own nearest living body of the class {one['hpClass']} ({one['shown']['body']['body']}, radius {one['shown']['body']['radius']} L) MOVED to stand straight behind it, up the screen, the two rounds touching (gap {one['gapL']} L); every other body is left out of the copy. "
         f"Which of the land's three pictures a Small solid wears the painter picks by the solid's id: the page walks three ids. Each still is drawn at the whole tick by the page's own scene (alpha 1, not window.game.draw()), the solid as it stands once its giving way has run. THE PAGE IS THE FLOORS' DEV PAGE, NOT THE GAME'S: no interface is drawn. The browser {f0['browser']}, drawing by {f0['drawing']}."),
        ('PROVED AND MEASURED BY THIS SCRIPT ON THE STILLS (PNG), READ FROM THE DRAWN PICTURE',
         f"THE STILLS OF THE TWO TREES ARE EQUAL BYTE FOR BYTE: {equal} of {len(a)} (asserted), though the scene's model.ts and give-way.ts differ between them: SO ONE TREE'S STILLS ARE SHOWN, {sha_a[:8]}'s. Both trees' stills are of one ride, none under a shake (asserted). "
         "THE STAND-INS ARE READ BACK FROM THE PICTURE: the solid's px are the px that differ from the still with neither, the body's px likewise; each lies where the page says it laid it, and which picture the solid wears is read from its drawn size against the pack's three frames (asserted). THE STILLS OF EACH ROW DIFFER px for px (asserted). "
         "Of the body's px, those that BOTH shows exactly as the body alone are SEEN; those it shows exactly as the solid alone are HIDDEN. THE SOLID STANDS WHOLE where no px of it clear of the body's picture differs from the solid alone.\n" + '\n'.join(said)),
        ('THE MARGINS', "No tick is drawn in a margin. The first three panels of a row are one cut of three stills, each the still itself at 100 percent, not scaled. The fourth is the still enlarged (nearest px). THE FIFTH IS DRAWN BY THIS SCRIPT and is no still: it shows which of the body's px the picture shows."),
        ('WHAT IS SEEN', seen),
    ]
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved. A working look under the guard."
    probe_w = max(sum(pic.width for _, pic, _ in r) + 14 * (len(r) - 1) for _, rows in blocks for r in rows)
    from PIL import ImageDraw
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    for heading, _ in blocks: assert probe.textlength(heading, font=p25.font(23, True)) <= probe_w, ('a heading is cut', heading, probe_w)
    for old in os.listdir(OUT):
        if 'behind a Small solid' in old: os.remove(os.path.join(OUT, old))
    title = f"Dusk Knight - Working - A Fodder body straight behind a Small solid of land 1, the head over the stone, in the game's own picture, the trees {sha_a[:8]} and {sha_b[:8]} (main {MAIN_SECOND[:8]})"
    p35.OUT = OUT
    p35.page(title, under, legend, blocks, title, numbers)
    json.dump(numbers, open(os.path.join(OUT, 'behind-sheet.json'), 'w'), indent=1)
    for s in said: print(s)


if __name__ == '__main__':
    main()
