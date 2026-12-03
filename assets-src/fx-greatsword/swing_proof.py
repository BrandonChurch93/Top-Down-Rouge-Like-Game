#!/usr/bin/env python3
"""The proof sheet of the Greatsword's cut: the cut as the game's painter lays it on the data's sector, moment
by moment, at the wide window's pixels a L, with approved FX4-1 and FX7-1 beside it at the same pixels a L.

Run from the repository's root, after `node src/world/effects/dev/still.mjs --swing`:
    python3 assets-src/fx-greatsword/swing_proof.py
It reads the rows of out/work/effects/swing-*.png (made by the dev page through the game's own painter) and
FACTS.json beside them, and the approved pictures out of git (origin/main, never checked out), and writes one
JPEG of quality 92 into assets-src/fx-greatsword/proof/. "The same size": FX7-1 is the wide window's
picture and is scaled so that its width is the wide window's (config/showcase.json); FX4-1 is a close view and
is scaled so that its Boar Raider is as tall as the game's (BODY_PX, taken on the picture; the game's is the
plan's drawn length times the window's pixels a L). The last row sets one moment of the cut and FX4-1 side by
side again, both enlarged ZOOM times. Nothing is repainted.
"""
import io, json, os, subprocess
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(ROOT, 'out', 'work', 'effects')
FX41 = 'references/approved/Dusk Knight - Approved - FX4-1 - Steel attack - 1672x941.png'
FX71 = 'references/approved/Dusk Knight - Approved - FX7-1 - Crowded test view Borderland Keep - 1672x941.png'
PAD, BG, INK = 24, (24, 24, 28), (236, 236, 230)
# the part of an approved picture shown, as shares of it (left, top, right, bottom): the slash and its knight
PART_FX41 = (0.17, 0.05, 0.95, 0.88)
PART_FX71 = (0.26, 0.26, 0.74, 0.82)
BODY_PX = 193          # STATED, by eye on FX4-1 at its full size, give or take 10: the upper right Boar Raider, head to heel, in pixels of the picture
GAME_BODY_L = 0.55     # game-plan/BALANCE-feel.md l.235: Fodder, drawn length (the bodies' part.json holds the same pick)
ZOOM = 3               # the last row's enlargement: the page's own
MOMENT = ('cut-1-rank-1-bodies', 4)   # the row and the figure of it set beside FX4-1 enlarged: cut 1 over bodies, the whole crescent
ROWS = [
    ('cut-1-rank-1-shape', 'Cut 1 at rank 1 with the sector that hurts drawn as a thin line (radius and arc of src/data; the rider, a dark disc, faces the right)'),
    ('cut-1-rank-1-bodies', 'Cut 1 at rank 1 over painted Boar Raiders'),
    ('cut-2-rank-1-bodies', 'Cut 2 at rank 1 (cut 1 mirrored) over painted Boar Raiders'),
    ('cut-1-rank-5-shape', 'Cut 1 at rank 5 (the wider arc) with its sector'),
    ('cut-3-evolved-shape', 'The evolved third cut, a whole circle clockwise from the facing, with its circle'),
    ('cut-3-evolved-bodies', 'The evolved third cut over painted Boar Raiders'),
]


def font(size):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def git_picture(path):
    raw = subprocess.run(['git', 'show', f'origin/main:{path}'], cwd=ROOT, capture_output=True, check=True).stdout
    return Image.open(io.BytesIO(raw)).convert('RGB')


def lines_of(text, f, width):
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    out, line = [], ''
    for word in text.split(' '):
        if line and probe.textlength(f'{line} {word}', font=f) > width:
            out.append(line)
            line = word
        else:
            line = f'{line} {word}' if line else word
    out.append(line)
    return out


def main():
    facts = {f.get('swing'): f for f in json.load(open(os.path.join(OUT, 'FACTS.json')))['stills'] if 'swing' in f}
    wide = json.load(open(os.path.join(ROOT, 'config', 'showcase.json')))['windows']['wide']['width']
    f = font(26)
    rows = []
    for name, words in ROWS:
        im = Image.open(os.path.join(OUT, f'swing-{name}.png')).convert('RGB')
        fact = facts[name]
        shares = ', '.join(str(s) for s in fact['shares'])
        rows.append((f'{words}. At {fact["pxPerL"]:.0f} pixels a L (the wide window), 100 percent; the shares of the cut\'s life, left to right: {shares}.', [im]))
    px = facts[ROWS[0][0]]['pxPerL']

    def part_of(path, part, scale):
        ref = git_picture(path)
        ref = ref.crop((round(part[0] * ref.width), round(part[1] * ref.height), round(part[2] * ref.width), round(part[3] * ref.height)))
        return ref.resize((round(ref.width * scale), round(ref.height * scale)), Image.LANCZOS)

    body = GAME_BODY_L * px / BODY_PX
    fx41 = part_of(FX41, PART_FX41, body)
    fx71 = part_of(FX71, PART_FX71, wide / 1672)
    rows.append((f'Approved FX4-1 (left), a close view, scaled so that its Boar Raider is as tall as the game\'s ({GAME_BODY_L * px:.0f} pixels; {BODY_PX} on the picture, by eye), and approved FX7-1 (right), the wide window\'s picture, at the same pixels a L: the slash and its knight.', [fx41, fx71]))
    strip = Image.open(os.path.join(OUT, f'swing-{MOMENT[0]}.png')).convert('RGB')
    cw = strip.width // len(facts[MOMENT[0]]['shares'])
    cell = strip.crop((MOMENT[1] * cw, 0, (MOMENT[1] + 1) * cw, strip.height))
    cell = cell.resize((cell.width * ZOOM, cell.height * ZOOM), Image.NEAREST)
    rows.append((f'At {ZOOM * 100} percent: the cut at {facts[MOMENT[0]]["shares"][MOMENT[1]]} of its life (left) and approved FX4-1 at the same size of body (right).', [cell, part_of(FX41, PART_FX41, body * ZOOM)]))
    width = max(sum(i.width for i in ims) + PAD * (len(ims) - 1) for _, ims in rows) + 2 * PAD
    laid, height = [], PAD
    for words, ims in rows:
        ls = lines_of(words, f, width - 2 * PAD)
        laid.append((height, ls, ims))
        height += 34 * len(ls) + 6 + max(i.height for i in ims) + PAD
    sheet = Image.new('RGB', (width, height), BG)
    d = ImageDraw.Draw(sheet)
    for y, ls, ims in laid:
        for n, text in enumerate(ls):
            d.text((PAD, y + 34 * n), text, fill=INK, font=f)
        x = PAD
        for i in ims:
            sheet.paste(i, (x, y + 34 * len(ls) + 6))
            x += i.width + PAD
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    for old in os.listdir(os.path.join(HERE, 'proof')):
        if old.startswith('Dusk Knight - The Greatsword cut on the sector'):
            os.remove(os.path.join(HERE, 'proof', old))
    path = os.path.join(HERE, 'proof', f'Dusk Knight - The Greatsword cut on the sector of the data beside FX4-1 and FX7-1 at the game size - {sheet.width}x{sheet.height}.jpg')
    sheet.save(path, quality=92)
    print(path, sheet.size, os.path.getsize(path))


if __name__ == '__main__':
    main()
