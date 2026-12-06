#!/usr/bin/env python3
"""THE PENNANT'S CLOTH FROM THE GAME'S PALE TOWARD THE PLAN'S GOLD, ON A SHEET, NOTHING OF IT BUILT (the lead's
ruling of Dec 5, 2026, 11:22 PM MT: "The pennants cloth at BONE or further to gold: YES, on a sheet first, T51";
the plan's word, ENEMIES-elites.md l.45: "a ragged bone-gold pennant"). The game's own pennant
(src/world/effects/status.ts, rallyPennant) over the bodies the Rally would link, at rest, as the game lays it
and under other values of ONE word of its table, `clothPale` (src/world/effects/dev/banner.ts, pennantWith: the
game's painter line for line with its words handed in).

Run from the repository's root, a window at a time (the stills first):
    node src/world/effects/dev/still.mjs --windows <window> --replay <a stored ride> --banner <tick> --sets march:octagon:game:warm --shares 0.5 --at <x,y> --pennant --gamepennant --pennantcure <name>=clothPale:<n>/<name>=clothPale:<n>/... --out out/work/cloth_<window>
    python3 assets-src/fx-banner/cloth_proof.py --main <main's short sha> wide:<tick> phoneUpright:<tick>

THE SCRIPT PROVES, on the drawn stills against the same tick with no pennant, before it writes the sheet:
  - the stills of a window (none, the game's, each value's) are not equal pixel for pixel, two by two;
  - under each value every linked body still wears a pennant: paint is found in the box over its own top line;
  - the cloth's colour is READ BACK from the drawn still (the commonest colour of the pixels a pennant changed
    that are no staff and no edge) and stands within NEAR of the colour the value asks for, which is summed here
    from the data's two colours by name and from the game's own table; the distance is said (0 wanted).
One PNG into proof/ and the numbers into proof/cloth-measured.json. Nothing is repainted.
"""
import json, os, re, sys
from collections import Counter
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
SEEN = 24            # of 765: a pixel whose three channels changed by more than this in sum counts as painted
PALE = 190           # of 255, the mean of a pixel's channels: at or over it a pennant's pixel counts as pale paint (knot_proof.py's)
SIDE, UP = 2.0, 4.0  # body radii: the box over a body's own top line in which paint of its pennant must be found
WORN = 20            # px: at least this much paint in that box, or the body wears none
NEAR = 6.0           # of RGB distance: the cloth's colour read back stands this near the colour asked, or the script stops
ZOOM, PAD, BG, INK, DIM = 2, 20, (24, 24, 28), (236, 236, 230), (170, 170, 164)
CW, CH = 290, 240    # the crop about the knot, in the still's own pixels
NAMES = {'wide': 'COMPUTER 1920x1080', 'ipad': 'IPAD 2048x1536', 'phoneSideways': 'SIDEWAYS PHONE 2556x1179', 'phoneUpright': 'UPRIGHT PHONE 1179x2556'}
LINE = 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.'


def font(size, bold=False):
    for p in (f'/usr/share/fonts/truetype/dejavu/DejaVuSans{"-Bold" if bold else ""}.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def setting(name):
    rows = json.load(open(os.path.join(ROOT, 'src', 'data', 'settings.json')))
    rows = rows.get('settings', rows) if isinstance(rows, dict) else rows
    if isinstance(rows, dict):
        v = rows[name]
        return v.get('value', v) if isinstance(v, dict) else v
    for r in rows:
        if r.get('name') == name or r.get('key') == name:
            return r.get('value')
    raise KeyError(name)


def rgb(word):
    w = word.replace('#', '')
    return np.array([int(w[i:i + 2], 16) for i in (0, 2, 4)], dtype=float)


def mix(a, b, share):
    return np.round(a + (b - a) * share)


def table_word(path, pattern):
    """A number of the painter's own file, found by its word (never typed here)."""
    m = re.search(pattern, open(os.path.join(ROOT, path)).read())
    if not m:
        raise SystemExit(f'cloth_proof: {pattern} is not in {path}')
    return m.group(1)


def colours():
    white = rgb(setting('veteran_ring_light_rgb'))
    gold = rgb(setting('elite_rim_gold_rgb'))
    # banner.ts: the outline's warm bone, the plan's bone-white this far toward its gold.
    src = open(os.path.join(ROOT, 'src', 'world', 'effects', 'banner.ts')).read()
    m = re.search(r'export const BONE\s*=\s*([^;]+);', src)
    if not m:
        raise SystemExit('cloth_proof: BONE is not in src/world/effects/banner.ts')
    said = m.group(1)
    share = re.search(r'(\d+\s*/\s*\d+|\d*\.\d+)', said)
    if not share:
        raise SystemExit(f'cloth_proof: no share is read in BONE = {said}')
    warm = eval(share.group(1))  # a plain fraction or a decimal of the painter's own line
    bone = mix(white, gold, warm)
    game = float(table_word('src/world/effects/status.ts', r'clothPale:\s*([-\d.]+)'))
    return white, gold, bone, warm, game, said


def toward_gold(white, gold, colour):
    """How far a colour stands from the plan's bone-white toward its gold, along their line."""
    d = gold - white
    return float(np.dot(colour - white, d) / np.dot(d, d))


def measure(still, bare, over):
    paint = np.abs(still.astype(int) - bare.astype(int)).sum(axis=2) > SEEN
    pale = paint & (still.mean(axis=2) >= PALE)
    worn = 0
    h, w = paint.shape
    for b in over:
        r = b['rPx']
        x0, x1 = int(max(0, b['px'] - SIDE * r)), int(min(w, b['px'] + SIDE * r))
        y0, y1 = int(max(0, b['py'] - r - UP * r)), int(min(h, b['py'] - r))
        if paint[y0:y1, x0:x1].sum() >= WORN:
            worn += 1
    ys, xs = np.nonzero(paint)
    box = [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1] if len(xs) else None
    px = still[paint]
    # the cloth: the commonest colour among the painted pixels that are not dark (the staff and the edge are the cue's graphite)
    light = px[px.mean(axis=1) >= 120]
    common = Counter(map(tuple, light.tolist())).most_common(1)
    cloth, count = (list(common[0][0]), common[0][1]) if common else (None, 0)
    return {'paintPx': int(paint.sum()), 'palePx': int(pale.sum()), 'worn': worn, 'box': box, 'cloth': cloth, 'clothPx': count}


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--') and ':' in a]
    main_sha = sys.argv[sys.argv.index('--main') + 1] if '--main' in sys.argv else 'UNKNOWN'
    stills = sys.argv[sys.argv.index('--stills') + 1] if '--stills' in sys.argv else 'cloth'   # the stills' folders, out/work/<this>_<window>
    faults = sys.argv[sys.argv.index('--faults') + 1] if '--faults' in sys.argv else os.path.join(HERE, 'cloth_faults.txt')
    white, gold, bone, warm, game, said = colours()
    out, rows, order = {}, [], None
    for arg in args:
        window, tick = arg.split(':')[0], int(arg.split(':')[1])
        folder = os.path.join(ROOT, 'out', 'work', f'{stills}_{window}')
        facts = json.load(open(os.path.join(folder, f'ban-{window}.json')))
        cures = [f for f in facts if f.get('cure') and f['tick'] == tick]
        cures.sort(key=lambda f: -f['words']['clothPale'])
        order = [f['cure'] for f in cures]
        over = cures[0]['over']
        pic = lambda what: np.asarray(Image.open(os.path.join(folder, f'ban-{window}-t{tick}-{what}.png')).convert('RGB'))
        bare = pic('bare')
        cells = [('none', None, bare, None), ('game', game, pic('gamepennant-rest'), None)]
        for f in cures:
            assert f['inForce']['clothPale'] == f['words']['clothPale'], (window, f['cure'], 'the value asked is not the value in force')
            cells.append((f['cure'], f['words']['clothPale'], pic(f'pennantcure-{f["cure"]}'), f))
        # THE PROOFS
        least = None
        for i in range(len(cells)):
            for j in range(i + 1, len(cells)):
                n = int((cells[i][2] != cells[j][2]).any(axis=2).sum())
                assert n > 0, (window, 'two stills set side by side are equal pixel for pixel', cells[i][0], cells[j][0])
                least = n if least is None else min(least, n)
        m = {'ownPennantPx': 0, 'tick': tick, 'pxPerL': cures[0]['pxPerL'], 'bodies': len(over), 'replay': cures[0].get('replay'), 'main': main_sha, 'leastPixelsDifferingOfAnyTwo': least, 'values': {}}
        for name, value, arr, _ in cells[1:]:
            g = measure(arr, bare, over)
            assert g['worn'] == len(over), (window, name, 'a linked body wears no pennant', g['worn'], len(over))
            asked = mix(bone, white, value)
            assert g['cloth'] is not None, (window, name, 'no cloth is found')
            off = float(np.linalg.norm(np.array(g['cloth'], dtype=float) - asked))
            assert off <= NEAR, (window, name, 'the cloth read back is not the colour asked', g['cloth'], asked.tolist(), off)
            g.update({'clothPale': value, 'asked': [int(c) for c in asked], 'readBackOff': round(off, 2), 'towardGold': round(toward_gold(white, gold, asked), 3)})
            m['values'][name] = g
        # THE RIDE'S OWN PENNANTS (a Rally standing at this tick): the game's still against the last value's, outside the stand-ins' boxes: what changed
        # there is cloth of the ride's own pennants, which the page lays under the same words (dev.ts, pennantsCured).
        game_arr, last_arr = cells[1][2], cells[-1][2]
        diff = (game_arr != last_arr).any(axis=2)
        hh, ww = diff.shape
        for b in over:
            r = b['rPx']
            diff[int(max(0, b['py'] - r - UP * r)):int(min(hh, b['py'] + r)), int(max(0, b['px'] - SIDE * r)):int(min(ww, b['px'] + SIDE * r))] = False
        m['ownPennantPx'] = int(diff.sum())
        out[window] = m
        rows.append((window, m, cells))
        print(window, json.dumps(m))
    f, small, bold = font(20, True), font(15), font(15, True)
    cellW, cellH = CW * ZOOM, CH * ZOOM + CH + 8 + 16
    cols = 3
    n_cells = len(rows[0][2])
    grid_rows = -(-n_cells // cols)
    fault_lines = [l.rstrip('\n') for l in open(faults)] if os.path.exists(faults) else ['DRAFT, NOT TO BE MAILED: the faults are written after the look.']
    W = PAD + cols * (cellW + PAD)

    def wrap(d, text, fnt, width):
        lines, cur = [], ''
        for word in text.split(' '):
            t = (cur + ' ' + word).strip()
            if d.textlength(t, font=fnt) <= width:
                cur = t
            else:
                lines.append(cur)
                cur = word
        return lines + [cur]

    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    head = [
        f'A sheet, nothing built. The game\'s own pennant painter under other values of ONE word, clothPale (status.ts): the cloth = the warm bone ({said.strip()}; banner.ts) this far toward the plan\'s bone-white; under 0 it goes on past the warm bone toward the plan\'s gold (elite_rim_gold_rgb). The staff, the edge, the size and the pulse are the game\'s.',
        f'Stills of the dev page on this branch (main {main_sha} merged), seed 20261202: the bodies the Rally would link at this tick of a stored ride (the page\'s stand-in of the seam), at rest; where a Rally of the ride itself stands at the tick, its own pennants are laid under the same value. Each cell: enlarged {ZOOM} times by whole pixels, and under it at 100 percent. Nothing repainted.',
        f'MEASURED on these stills against the same tick with no pennant: all stills of a window differ two by two; every linked body wears a pennant under every value; the cloth\'s colour is read back from the still and set beside the colour asked (distance in RGB, 0 wanted). A cloth\'s light = the mean of its three channels.',
        LINE,
    ]
    head_lines = [l for h in head for l in wrap(probe, h, small, W - 2 * PAD)]
    foot_lines = [l for h in fault_lines for l in wrap(probe, h, small, W - 2 * PAD)]
    top = PAD + 34 + len(head_lines) * 20 + 14
    H = top + len(rows) * (30 + grid_rows * (cellH + PAD)) + 34 + len(foot_lines) * 20 + PAD
    sheet = Image.new('RGB', (W, H), BG)
    d = ImageDraw.Draw(sheet)
    d.text((PAD, PAD), 'THE RALLY\'S PENNANT: ITS CLOTH FROM THE GAME\'S PALE TOWARD THE PLAN\'S GOLD', font=f, fill=INK)
    y = PAD + 34
    for l in head_lines:
        d.text((PAD, y), l, font=small, fill=DIM)
        y += 20
    y = top
    for window, m, cells in rows:
        d.text((PAD, y), f'{NAMES.get(window, window)}, tick {m["tick"]}, {m["pxPerL"]:.1f} px a L, {m["bodies"]} linked bodies', font=bold, fill=INK)
        y += 30
        b = m['values']['game']['box']
        cx, cy = (b[0] + b[2]) // 2, (b[1] + b[3]) // 2 + 14
        bare = cells[0][2]
        x0, y0 = max(0, min(bare.shape[1] - CW, cx - CW // 2)), max(0, min(bare.shape[0] - CH, cy - CH // 2))
        for i, (name, value, arr, _) in enumerate(cells):
            x = PAD + (i % cols) * (cellW + PAD)
            yy = y + (i // cols) * (cellH + PAD)
            im = Image.fromarray(arr[y0:y0 + CH, x0:x0 + CW])
            sheet.paste(im.resize((CW * ZOOM, CH * ZOOM), Image.NEAREST), (x, yy))
            sheet.paste(im, (x, yy + CH * ZOOM + 8))
            tx, ty = x + CW + 12, yy + CH * ZOOM + 12
            if value is None:
                said_cell = ['NO PENNANT (the same tick)'] if not m['ownPennantPx'] else ['THE STILL AS THE GAME DRAWS IT', 'the same tick, no stand-in: a Rally of the ride stands here, so its own pennants show']
            else:
                g = m['values'][name]
                label = 'THE GAME NOW' if name == 'game' else name.upper()
                said_cell = [f'{label}: clothPale {value:g}',
                             f'{g["towardGold"] * 100:.0f} percent of the way from bone-white to gold',
                             f'cloth read back {tuple(g["cloth"])}, asked {tuple(g["asked"])}, off {g["readBackOff"]:.1f} (0 wanted)',
                             f'its light {sum(g["asked"]) / 3:.0f} of 255; {g["worn"]} of {m["bodies"]} linked bodies wear one']
            k = 0
            for n, line in enumerate(said_cell):
                for part in wrap(d, line, bold if n == 0 else small, cellW - CW - 16):
                    d.text((tx, ty + k * 20), part, font=bold if n == 0 else small, fill=INK)
                    k += 1
            if value is not None:
                d.rectangle([tx, ty + k * 20 + 8, tx + 40, ty + k * 20 + 36], fill=tuple(g['asked']))
                d.rectangle([tx + 46, ty + k * 20 + 8, tx + 86, ty + k * 20 + 36], fill=tuple(g['cloth']))
                d.text((tx + 94, ty + k * 20 + 14), 'asked | read back', font=small, fill=DIM)
        y += grid_rows * (cellH + PAD)
    d.text((PAD, y), 'MY OWN LIST OF FAULTS (by the kinds of kit/FAULTS.md; no picture gets a number), and my pick', font=bold, fill=INK)
    y += 30
    for l in foot_lines:
        d.text((PAD, y), l, font=small, fill=INK)
        y += 20
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    what = f'Pennant cloth from pale to gold nothing built - {len(rows)} windows - main {main_sha}'
    dest = sys.argv[sys.argv.index('--out') + 1] if '--out' in sys.argv else os.path.join(HERE, 'proof')
    os.makedirs(dest, exist_ok=True)
    path = os.path.join(dest, f'Dusk Knight - {what} - {sheet.width}x{sheet.height}.png')
    sheet.save(path, optimize=True)
    size = os.path.getsize(path)
    assert size < 3_000_000, size
    json.dump({'word': 'clothPale', 'game': game, 'warmBone': {'said': said.strip(), 'share': warm, 'rgb': [int(c) for c in bone]}, 'boneWhite': [int(c) for c in white], 'gold': [int(c) for c in gold], 'order': order, 'windows': out},
              open(os.path.join(dest, 'cloth-measured.json'), 'w'), indent=1)
    print(path, size)


if __name__ == '__main__':
    main()
