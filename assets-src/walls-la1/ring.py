#!/usr/bin/env python3
"""THE RING'S WALL OF LAND 1, A WORKING CUT FOR ITS LOOK SHEET (the lead's order of Dec 5, 2026, 3:44 AM MT:
"ONE SHEET FIRST, nothing built into the game"; game-plan/boss-cards/LA1-borderland-keep.md l.5: "Arena wall:
sharpened stakes and torn blue banners."; game-plan/ENEMIES-bosses.md l.83, l.540).

    python3 assets-src/walls-la1/ring.py out/work/floors/ring-src

NOTHING OF THIS IS IN THE GAME: it writes a part of its own under out/ (git ignores it), `ring-la1`, with a
part.json for the game's own packer, which the dev page tests/world/floors/dev/ring-wall.ts enters as a pack of
its own (`ringdev`). No file of assets-src/ and none of public/assets/ is written.

FROM THE THREE TAKES (the tool's files, bytes untouched: original/ring_stakes_t1.png, original/ring_gate_t1.png,
original/ring_banners_t1.png):
each piece is one joined part of a take's paint (the parts told by the take's own alpha), cut by its box,
its alpha cleaned (the tool leaves a faint haze about its paint and its solid paint a few steps under whole:
under HAZE of 255 becomes clear, SOLID of 255 and over becomes whole) and scaled down, by its alpha's weight,
to the game's size: PX_PER_L, the px a L of the walls' own part (part.json, `size`).

HOW LARGE (each a PICK of this sheet, a look value the plan does not name; they go to src/world/floors/look.ts
with the build): a stake stands STAKE_L tall (the plan: "a low wall", ENEMIES-bosses.md l.83); a gate's two posts
stand CLEAR_L apart, inner face to inner face (look.ts, RING_GATE.widthL: the data's `runner_ring_gate_width_L`, the
clear way of a Runner's gate), the barred and the unbarred gate at one size of post.
THE STAND-IN RUNNER: the fox raider on the war boar of the approved sheet EN5 (references/approved/, read from
the tree's HEAD by git, never checked out), cut as assets-src/walls-la1/proof13.py cuts it; the land's pack
holds no picture of the Runner. It is the sheet's figure, not the game's.
"""
import io, json, os, shutil, subprocess, sys

import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
PART = 'ring-la1'
PACK = 'ringdev'
STAKES = 'original/ring_stakes_t1.png'
GATE = 'original/ring_gate_t1.png'
BANNERS = 'original/ring_banners_t1.png'   # take 10: the banners anew, bluer and larger (the lead's ruling 3 of Dec 5, 2026, 4:39 AM MT)
EN5 = 'references/approved/Dusk Knight - Approved - EN5 - Borderland Keep bosses B - 1672x941.png'
FOX_BOX = (1120, 330, 1672, 870)     # proof13.py, FOX_BOX
HAZE, SOLID = 40, 245                # of 255
JOINED = 128                         # of 255: a px with this alpha or more is paint, to tell the joined parts
SMALL = 300                          # px: a joined part smaller than this is no piece of its own
STAKE_L = 0.8                        # PICK: how tall a stake stands, in L
BANNER_L = 0.8                       # PICK: how wide a banner's spar is, in L (take 7's four, the twenty-seventh sheet's)
BLUE_L = 1.0                         # PICK: how wide a spar of take 10's banners is, in L
BLUE_LEFT_OUT = (2, 4)               # of take 10's six, in reading order, the ones not cut: the upright bar's (the lead's pick of Dec 5, 2026,
                                     # 4:59 AM MT: "leave out the upright bar's (torn up its middle it reads as a pair of legs at 100 percent") and
                                     # the pale cross (PICK: it reads as a flag of the world)
GAME = 'ring_'                       # a piece's name in the walls' own part, for the game (make.py, build): `ring_<name>`
FOOT_ROWS = 6                        # px of the take: the rows over a piece's lowest row its foot is read in
POST_ROWS = (16, 6)                  # px of the take: the rows over a gate's lowest row its posts' feet are read in


def settings():
    return json.load(open(os.path.join(ROOT, 'src', 'data', 'settings.json')))


def look_number(name, field):
    """A number of src/world/floors/look.ts, read as written there (this script types none of them). Where the
    look reads the field from the data by name (`<field>: settingNumber('<a name>')`; row O3535: the width of a
    ring's gate), it is the data's own figure under that name. Read in the block of `name` alone."""
    import re
    text = open(os.path.join(ROOT, 'src', 'world', 'floors', 'look.ts')).read()
    block = text[text.index(f'export const {name}'):]
    block = block[:block.index('\n} as const;')]
    named = re.search(rf"\b{field}:\s*settingNumber\('([A-Za-z0-9_]+)'\)", block)
    if named:
        return float(settings()[named.group(1)]['value'])
    m = re.search(rf'\b{field}:\s*([0-9.]+)', block)
    assert m, f'look.ts: {name} holds no {field}'
    return float(m.group(1))


def clean(a):
    out = a.copy()
    al = out[..., 3]
    al[al < HAZE] = 0
    al[al >= SOLID] = 255
    return out


def parts(a):
    """The joined parts of a take's paint, each (box, mask), the small ones laid to the nearest large one's side."""
    lab, n = ndimage.label(a[..., 3] >= JOINED)
    out = []
    for i, sl in enumerate(ndimage.find_objects(lab)):
        if (lab[sl] == i + 1).sum() >= SMALL: out.append((sl[1].start, sl[0].start, sl[1].stop, sl[0].stop))
    return out


def scaled(piece, k):
    """`piece` (RGBA) at k of its size, by its alpha's weight (no dark rim from clear px)."""
    w, h = max(1, round(piece.shape[1] * k)), max(1, round(piece.shape[0] * k))
    f = piece.astype(np.float64) / 255
    pre = np.dstack([f[..., :3] * f[..., 3:], f[..., 3]])
    chans = [np.asarray(Image.fromarray(pre[..., c].astype(np.float32), 'F').resize((w, h), Image.LANCZOS)) for c in range(4)]
    al = np.clip(chans[3], 0, 1)
    rgb = np.dstack(chans[:3]) / np.maximum(al[..., None], 1e-6)
    return np.clip(np.round(np.dstack([rgb, al]) * 255), 0, 255).astype(np.uint8)


def foot(piece, rows):
    """The middle of a piece's foot: of the paint in its lowest `rows` rows, in px of the piece."""
    xs = np.nonzero((piece[-rows:, :, 3] >= JOINED).any(axis=0))[0]
    return (xs.min() + xs.max() + 1) / 2


def cut(px_per_l, clear_l, write, said, game):
    """Every piece of the three takes, each handed to `write(name, piece, k, anchor, src)`: the piece as the
    take holds it (RGBA, cleaned), the share it is scaled by, its anchor in px of the piece, its take. `game`:
    the pieces the game's part holds (no banner of take 7)."""
    # THE STAKES' TAKE: the upper row twelve stakes, the lower row four banners and what is left of a broken stake.
    a = clean(np.asarray(Image.open(os.path.join(HERE, STAKES)).convert('RGBA')))
    boxes = parts(a)
    half = a.shape[0] * 0.6
    stakes = sorted((b for b in boxes if b[3] < half), key=lambda b: b[0])
    low = sorted((b for b in boxes if b[3] >= half), key=lambda b: b[0])
    assert len(stakes) == 12, f'the take holds {len(stakes)} stakes, not twelve'
    banners = [b for b in low if b[2] - b[0] > 150 and b[3] - b[1] > 150]
    assert len(banners) == 4, f'the take holds {len(banners)} banners, not four'
    tall = float(np.median([b[3] - b[1] for b in stakes]))
    k = STAKE_L * px_per_l / tall
    for i, b in enumerate(stakes):
        p = a[b[1]:b[3], b[0]:b[2]]
        write(f'stake_{i}', p, k, (foot(p, FOOT_ROWS), p.shape[0]), [STAKES])
    kb = BANNER_L * px_per_l / float(np.median([b[2] - b[0] for b in banners]))
    for i, b in enumerate(banners):
        if game: break                 # take 7's four are the twenty-seventh sheet's alone: the game hangs take 10's
        p = a[b[1]:b[3], b[0]:b[2]]
        write(f'banner_{i}', p, kb, (p.shape[1] / 2, 0), [STAKES])
    # TAKE 10'S BANNERS: six, in reading order (the upper row, then the lower), each one joined part with what
    # of its cloth hangs loose of it (its box takes in the smaller parts that lie inside it).
    t = clean(np.asarray(Image.open(os.path.join(HERE, BANNERS)).convert('RGBA')))
    tb = [b for b in parts(t) if b[2] - b[0] > 250]
    assert len(tb) == 6, f'take 10 holds {len(tb)} banners, not six'
    tb = sorted(tb, key=lambda b: (b[1] > t.shape[0] * 0.4, b[0]))
    kt = BLUE_L * px_per_l / float(np.median([b[2] - b[0] for b in tb]))
    lab, _ = ndimage.label(t[..., 3] >= JOINED)
    n_blue = 0
    for i, b in enumerate(tb):
        if i in BLUE_LEFT_OUT: continue
        # Its box, and with it every joined part whose middle lies under its spar (a strip torn loose of it).
        x0, y0, x1, y1 = b
        for sl in ndimage.find_objects(lab):
            cx, cy = (sl[1].start + sl[1].stop) / 2, (sl[0].start + sl[0].stop) / 2
            if x0 <= cx < x1 and y0 <= cy < y1 + 80: y1 = max(y1, sl[0].stop); x0 = min(x0, sl[1].start); x1 = max(x1, sl[1].stop)
        p = t[y0:y1, x0:x1]
        write(f'blue_{n_blue}', p, kt, ((b[0] + b[2]) / 2 - x0, 0), [BANNERS])
        n_blue += 1
    said['blue'] = {'count': n_blue, 'of': len(tb), 'leftOut': list(BLUE_LEFT_OUT), 'spanL': BLUE_L, 'scale': round(kt, 5)}

    # What is left of a broken stake: the lying one, the stump, and the loose splinters with the rope as one piece.
    rest = [b for b in low if b not in banners]
    lying = max(rest, key=lambda b: b[2] - b[0])
    stump = max((b for b in rest if b is not lying), key=lambda b: b[3] - b[1])
    loose = [b for b in rest if b is not lying and b is not stump]
    for name, b in (('broken_lying', lying), ('broken_stump', stump), ('broken_loose', (min(q[0] for q in loose), min(q[1] for q in loose), max(q[2] for q in loose), max(q[3] for q in loose)))):
        p = a[b[1]:b[3], b[0]:b[2]]
        write(name, p, k, (p.shape[1] / 2, p.shape[0]), [STAKES])
    said['stakes'] = {'count': len(stakes), 'medianTallPx': tall, 'scale': round(k, 5), 'bannerL': BANNER_L, 'bannerScale': round(kb, 5)}

    # THE GATE'S TAKE: the gate barred (the upper picture, one joined part) and unbarred (the lower: a post with
    # its bars to the left, one to the right). The clear way is read between the posts' feet.
    g = clean(np.asarray(Image.open(os.path.join(HERE, GATE)).convert('RGBA')))
    gb = sorted(parts(g), key=lambda b: b[1])
    assert len(gb) == 3, f'the gate\'s take holds {len(gb)} joined parts, not three'
    barred = gb[0]
    left, right = sorted(gb[1:], key=lambda b: b[0])
    p = g[barred[1]:barred[3], barred[0]:barred[2]]

    def runs(mask):
        d = np.diff(np.concatenate([[0], mask.astype(np.int8), [0]]))
        return list(zip(np.nonzero(d == 1)[0].tolist(), np.nonzero(d == -1)[0].tolist()))
    feet = runs((p[-POST_ROWS[0]:-POST_ROWS[1], :, 3] >= JOINED).all(axis=0))
    feet = [r for r in feet if r[1] - r[0] > 40]
    assert len(feet) == 2, f'the barred gate stands on {len(feet)} feet, not two'
    clear_px = feet[1][0] - feet[0][1]
    post_px = ((feet[0][1] - feet[0][0]) + (feet[1][1] - feet[1][0])) / 2
    kg = clear_l * px_per_l / clear_px
    write('gate_barred', p, kg, ((feet[0][1] + feet[1][0]) / 2, p.shape[0]), [GATE])
    said['gate'] = {'clearPx': clear_px, 'postPx': post_px, 'scale': round(kg, 5), 'postL': round(post_px * kg / px_per_l, 4)}
    for name, b, inner in (('gate_open_left', left, 'right'), ('gate_open_right', right, 'left')):
        q = g[b[1]:b[3], b[0]:b[2]]
        fr = max(runs((q[-POST_ROWS[0]:-POST_ROWS[1], :, 3] >= JOINED).all(axis=0)), key=lambda r: r[1] - r[0])
        ko = kg * post_px / (fr[1] - fr[0])       # the unbarred post at the barred post's size
        # Its inner face: the innermost column that holds any paint in the feet's rows (the foot's soft edge with
        # it), so that no px of the foot stands in the clear way.
        soft = [r for r in runs((q[-POST_ROWS[0]:, :, 3] > 0).any(axis=0)) if r[0] <= fr[0] and r[1] >= fr[1]][0]
        face = soft[1] if inner == 'right' else soft[0]
        write(name, q, ko, (face, q.shape[0]), [GATE])
        said['gate'][name] = {'postPx': fr[1] - fr[0], 'scale': round(ko, 5), 'facePx': face, 'footPx': list(fr)}



def build(mk, ppl):
    """FOR THE GAME (make.py calls it; the lead's word of Dec 5, 2026, 4:59 AM MT: "THE CUT AND THE BUILD behind
    the seam"): the ring's pieces as files (name -> RGBA), their frames for the walls' part.json and their facts
    for make.json. The same cut as the working one, at the walls' own px a L, each name behind GAME."""
    files, frames = {}, []
    said = {'stakeL': STAKE_L, 'blueL': BLUE_L, 'clearL': look_number('RING_GATE', 'widthL'), 'pieces': {},
            'sha256': {t: mk.sha(os.path.join(HERE, t)) for t in (STAKES, GATE, BANNERS)}}

    def write(name, piece, k, anchor, src):
        im = scaled(piece, k)
        files[f'{GAME}{name}.png'] = im
        frames.append({'name': f'{GAME}{name}', 'file': f'{GAME}{name}.png', 'anchor': [round(float(anchor[0] * k), 3), round(float(anchor[1] * k), 3)], 'from': src[0]})
        said['pieces'][f'{GAME}{name}'] = {'px': [im.shape[1], im.shape[0]], 'L': [round(im.shape[1] / ppl, 4), round(im.shape[0] / ppl, 4)], 'scale': round(k, 5)}
    cut(ppl, said['clearL'], write, said, True)
    said['memory_B'] = int(sum(im.shape[0] * im.shape[1] * 4 for im in files.values()))
    return files, frames, said


def main():
    out = sys.argv[1] if len(sys.argv) > 1 else 'out/work/floors/ring-src'
    assert out.startswith('out/'), 'the working cut is written under out/ alone'
    walls = json.load(open(os.path.join(HERE, 'part.json')))
    s = settings()
    px_per_l = walls['size']['px'] / s[walls['size']['setting']]['value']
    clear_l = look_number('RING_GATE', 'widthL')
    folder = os.path.join(ROOT, out, PART)
    shutil.rmtree(folder, ignore_errors=True)
    os.makedirs(os.path.join(folder, 'original'))
    frames, said = [], {'pxPerL': px_per_l, 'stakeL': STAKE_L, 'bannerL': BANNER_L, 'clearL': clear_l, 'pieces': {}}

    def write(name, piece, k, anchor, src):
        im = scaled(piece, k)
        Image.fromarray(im, 'RGBA').save(os.path.join(folder, f'{name}.png'))
        frames.append({'name': name, 'file': f'{name}.png', 'anchor': [round(anchor[0] * k, 3), round(anchor[1] * k, 3)], 'from': src})
        said['pieces'][name] = {'px': [im.shape[1], im.shape[0]], 'L': [round(im.shape[1] / px_per_l, 4), round(im.shape[0] / px_per_l, 4)], 'scale': round(k, 5)}
    cut(px_per_l, clear_l, write, said, False)

    # THE STAND-IN RUNNER (proof13.py, runner): the sheet's own alpha, without its neighbour's part.
    en5 = subprocess.run(['git', 'show', f'HEAD:{EN5}'], cwd=ROOT, capture_output=True, check=True, env={**os.environ, 'GIT_NO_LAZY_FETCH': ''}).stdout
    f = np.asarray(Image.open(io.BytesIO(en5)).convert('RGBA').crop(FOX_BOX))
    ink = f[..., 3] > JOINED
    lab, n = ndimage.label(ink)
    keep = np.zeros_like(ink)
    for i, sl in enumerate(ndimage.find_objects(lab)):
        part = lab[sl] == i + 1
        if part.sum() >= 60 and sl[1].start > 0: keep[sl] |= part
    ys, xs = np.nonzero(keep)
    fox = f.copy(); fox[..., 3] = np.where(keep, f[..., 3], 0)
    fox = fox[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    with open(os.path.join(folder, 'original', 'en5.txt'), 'w') as fh: fh.write(f'{EN5}\n')
    # A frame of the dev part at the cut's own size, its anchor the middle of its foot: the page lays it at the
    # plan's drawn length of a Boss (tests/world/floors/dev/ring-wall.ts reads that length from the plan's table).
    write('runner_standin', fox, 1.0, (fox.shape[1] / 2, fox.shape[0]), ['original/en5.txt'])
    said['runner'] = {'from': EN5, 'box': FOX_BOX, 'px': [fox.shape[1], fox.shape[0]]}

    for src in (STAKES, GATE, BANNERS): shutil.copyfile(os.path.join(HERE, src), os.path.join(folder, src))
    part = {
        'part': PART, 'pack': PACK,
        'working': 'WORKING pictures cut by script for a look sheet (the lead\'s order of Dec 5, 2026, 3:44 AM MT): not approved, not in the game, in no pack the game loads.',
        'size': {'px': walls['size']['px'], 'setting': walls['size']['setting']}, 'alpha': 'asis', 'anchor': 'centre', 'frames': frames,
    }
    json.dump(part, open(os.path.join(folder, 'part.json'), 'w'), indent=1)
    json.dump(said, open(os.path.join(folder, 'ring.json'), 'w'), indent=1)
    print(json.dumps({k: v for k, v in said.items() if k != 'pieces'}))
    print('pieces:', ' '.join(f"{n} {v['px'][0]}x{v['px'][1]}" for n, v in said['pieces'].items()))


if __name__ == '__main__':
    main()
