#!/usr/bin/env python3
"""The proof sheets of the field's small lights (a gem and a pickup taken, a chest dropped, a heal, a level, a
revive): fx-rings.

Run from the repository's root, after
    node src/world/effects/dev/still.mjs --rings --windows wide,ipad,phoneUpright,phoneSideways --out out/work/rings
    node src/world/effects/dev/still.mjs --tick <t> --windows wide --out out/work/rings      (for each tick of TICKS)
    node src/world/effects/dev/still.mjs --tick <FOUR> --field wide --windows ipad,phoneUpright,phoneSideways --out out/work/rings
        python3 assets-src/fx-rings/proof.py
It reads the stills and FACTS files of out/work/rings/ (made by the dev page through the game's own painters and
the real level's scene) and the approved FX7-1 out of git (origin/main, never checked out), and writes two JPEGs
of quality 92 into proof/. An enlargement is by whole pixels (nearest). Nothing is repainted.
"""
import io, json, os, subprocess
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(ROOT, 'out', 'work', 'rings')
FX71 = 'references/approved/Dusk Knight - Approved - FX7-1 - Crowded test view Borderland Keep - 1672x941.png'
PAD, BG, INK = 24, (24, 24, 28), (236, 236, 230)
LOOKS = ['a gem taken', 'a pickup taken', 'a chest dropped', 'a heal', 'a level earned', 'a revive']
# the ticks of the page's own ride (seed 20261202, the wide window) and the light each shows; found by --find
TICKS = [(943, 'heal', 'a heal (2 ticks old)'), (6337, 'pickup', 'a pickup and a gem taken (2 ticks old)'), (6617, 'level', 'a level earned and a gem taken (5 ticks old), a heal (8 ticks old)')]
FOUR = 6617
WINDOWS = ['wide', 'ipad', 'phoneUpright', 'phoneSideways']
CROP, ZOOM = 240, 4          # the part about the rider shown at 100 percent, and the part of it enlarged


def font(size):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


F, FB = font(22), font(30)


def label(text, width):
    """A line of words on the sheet's ground, wrapped to `width`."""
    words, lines, cur = text.split(' '), [], ''
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    for w in words:
        t = (cur + ' ' + w).strip()
        if probe.textlength(t, font=F) > width and cur:
            lines.append(cur); cur = w
        else:
            cur = t
    lines.append(cur)
    im = Image.new('RGB', (width, 30 * len(lines) + 8), BG)
    d = ImageDraw.Draw(im)
    for i, l in enumerate(lines):
        d.text((0, 4 + 30 * i), l, font=F, fill=INK)
    return im


def stack(parts, gap=10):
    w = max(p.width for p in parts)
    im = Image.new('RGB', (w, sum(p.height for p in parts) + gap * (len(parts) - 1)), BG)
    y = 0
    for p in parts:
        im.paste(p, (0, y)); y += p.height + gap
    return im


def beside(parts, gap=16):
    h = max(p.height for p in parts)
    im = Image.new('RGB', (sum(p.width for p in parts) + gap * (len(parts) - 1), h), BG)
    x = 0
    for p in parts:
        im.paste(p, (x, 0)); x += p.width + gap
    return im


def still(name):
    return Image.open(os.path.join(OUT, name)).convert('RGB')


def facts(name):
    return json.load(open(os.path.join(OUT, name)))


def approved():
    return Image.open(io.BytesIO(subprocess.run(['git', 'show', 'origin/main:' + FX71], cwd=ROOT, capture_output=True, check=True).stdout)).convert('RGB')


def save(sheet, what):
    framed = Image.new('RGB', (sheet.width + 2 * PAD, sheet.height + 2 * PAD), BG)
    framed.paste(sheet, (PAD, PAD))
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    for old in os.listdir(os.path.join(HERE, 'proof')):
        if old.startswith(f'Dusk Knight - {what} - '):
            os.remove(os.path.join(HERE, 'proof', old))
    path = os.path.join(HERE, 'proof', f'Dusk Knight - {what} - {framed.width}x{framed.height}.jpg')
    framed.save(path, quality=92)
    print(os.path.relpath(path, ROOT), os.path.getsize(path))


def sheet_strips():
    f = facts('FACTS-rings.json')
    by = {s['window']: s for s in f['stills'] if 'window' in s and s.get('brightnessPct') == 100}
    wide = still('rings-wide.png')
    W = wide.width
    parts = [label(f"The field's small lights as the game's painters lay them, on a flat ground (the page's own; the dark disc: the rider, the dark dot: the thing taken). GENERATED pieces (gpt_image_2_6_flare), moved, scaled and faded by code. A row a light, top to bottom: {', '.join(LOOKS)}. A figure a share of the light's life: {', '.join(str(s) for s in by['wide']['shares'])}. Wide window, {by['wide']['pxPerL']:.2f} px a L, 100 percent.", W), wide]
    cell = wide.width // len(by['wide']['shares'])
    rows = wide.height // 6
    big = [wide.crop((2 * cell, j * rows, 3 * cell, (j + 1) * rows)).resize((cell * ZOOM, rows * ZOOM), Image.NEAREST) for j in range(6)]
    half = beside([b.crop((b.width // 6, b.height // 6, b.width * 5 // 6, b.height * 5 // 6)) for b in big], 8)
    half = half.resize((W, round(half.height * W / half.width)), Image.NEAREST) if half.width < W else half
    parts += [label(f'The third figure of each row (share {by["wide"]["shares"][2]}) enlarged {ZOOM} times, its middle two thirds: the six lights left to right.', half.width), half]
    parts += [label('The same lights at half the brightness of the player\'s effects (vfx_brightness_pct 50).', W), still('rings-wide-b50.png').crop((0, 0, W, rows * 6))]
    for name in WINDOWS[1:]:
        s = by[name]
        im = still(f'rings-{name}.png')
        parts += [label(f'The same at the {name} window\'s size: {s["pxPerL"]:.2f} px a L, 100 percent.', im.width), im]
    save(stack(parts), 'The small lights of a gem a pickup a chest a heal a level and a revive at the game size in the four windows')


def sheet_level():
    parts = [label("The small lights in the real level: the page's own ride of the real rules (the scene's own rider, seed 20261202, the wide window; no committed replay), drawn by the scene. The rider is the scene's stand-in: his painter's branch is not in this tree. GENERATED pieces (gpt_image_2_6_flare).", 1920 * 2 + 16)]
    key = approved()
    whole = still(f'level-wide-t{FOUR}-painted.png')
    parts += [label(f'Left: tick {FOUR} whole at the wide window, the painted lights (a level earned: the gold ring about the rider). Right: approved FX7-1 at the same size (scaled to the wide window\'s width; no approved picture shows one of these lights).', 1920 * 2 + 16),
              beside([whole, key.resize((whole.width, round(key.height * whole.width / key.width)), Image.LANCZOS)])]
    for tick, kind, said in TICKS:
        f = facts(f'FACTS-t{tick}.json')
        s = next(x for x in f['stills'] if x['window'] == 'wide' and x['mode'] == 'painted')
        at = next(r for r in s['recent'] if r['type'] == kind)
        x0 = max(0, min(1920 - CROP, at['px'] - CROP // 2)); y0 = max(0, min(1080 - CROP, at['py'] - CROP // 2))
        row = []
        for mode, word in (('painted', 'painted'), ('standin', "the scene's stand-in rings")):
            im = still(f'level-wide-t{tick}-{mode}.png').crop((x0, y0, x0 + CROP, y0 + CROP))
            row += [stack([label(f'{word}, 100 percent', CROP), im]), stack([label(f'{word}, {ZOOM} times', CROP * ZOOM), im.resize((CROP * ZOOM, CROP * ZOOM), Image.NEAREST)])]
        parts += [label(f'Tick {tick}, about the rider: {said}. {s["pxPerL"]:.2f} px a L.', 1920 * 2 + 16), beside(row)]
    row = []
    own = {x['window']: x['pxPerL'] for x in facts('FACTS-rings.json')['stills'] if 'window' in x}
    for name in WINDOWS[1:]:
        f = facts(f'FACTS-t{FOUR}.json')
        s = next(x for x in f['stills'] if x['window'] == name and x['mode'] == 'painted')
        im = still(f'level-{name}-t{FOUR}-painted.png')
        small = im.resize((im.width // 2, im.height // 2), Image.LANCZOS)
        row.append(stack([label(f'{name} {im.width}x{im.height}, shown at half size; drawn at {s["pxPerL"]:.2f} px a L (the game there: {own[name]:.2f})', small.width), small]))
    parts += [label(f'Tick {FOUR} of the same ride in the other three windows. The run is the wide window\'s (its field of view is a rule: another window plays another run, and no level was earned in the first 2,500 ticks of theirs), so each is drawn LARGER than the game draws there. The lights at each window\'s own size are on the other sheet.', 1920 * 2 + 16), beside(row)]
    save(stack(parts), 'The small lights in the real level at a level earned a heal and a pickup beside FX7-1 and the stand-ins')


if __name__ == '__main__':
    sheet_strips()
    sheet_level()
