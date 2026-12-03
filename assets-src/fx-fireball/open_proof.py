#!/usr/bin/env python3
"""The proof sheets of the six weapons a run opens (the Fireball, the Frost Horn, the Iron Bulwark, the
Thunder Bell, the Censer, the Blight Curse): each piece as the game's painter lays it on the data's shape, at
the wide window's pixels a L, with the approved key of its element whole beside it at the same size, the
knight of approved FX7-1 at the same size, and one figure and that part of FX7-1 enlarged pixel by pixel.

Run from the repository's root, after `node src/world/effects/dev/still.mjs --open`:
    python3 assets-src/fx-fireball/open_proof.py
It reads the rows of out/work/effects/open-*.png (made by the dev page through the game's own painters) and
FACTS.json beside them, and the approved pictures out of git (origin/main, never checked out), and writes one
JPEG of quality 92 into each part's proof/. "The same size": an approved picture is the wide window's and is
scaled so that its width is the wide window's (config/showcase.json). The enlargement is by whole pixels
(nearest), of the game's figure and of FX7-1's part alike. Nothing is repainted.
"""
import io, json, os, subprocess
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(ROOT, 'out', 'work', 'effects')
APPROVED = 'references/approved/Dusk Knight - Approved - '
FX71 = APPROVED + 'FX7-1 - Crowded test view Borderland Keep - 1672x941.png'
PAD, BG, INK = 24, (24, 24, 28), (236, 236, 230)
ZOOM = 4
KNIGHT = (0.22, 0.30, 0.56, 0.58)     # the part of FX7-1 shown, as shares of it: the knight and the bodies about him
RIDER = 'the rider is the dark disc, the page\'s own mark'
SHEETS = {
    'fx-fireball': {
        'title': 'The Fireball ball and blast on the circle of the data beside FX4-4 and FX7-1 at the game size',
        'key': ('FX4-4 - Fire attack - 1672x941.png', 'Approved FX4-4, the fire attack'),
        'rows': [
            ('ball-rank-1', f'The ball on its lob toward the place of the blast (the circle that will hurt drawn as a thin line; {RIDER})'),
            ('blast-rank-1-shape', 'The blast at rank 1 through its life, with the circle that hurts drawn as a thin line (radius of src/data)'),
            ('blast-rank-1-bodies', 'The blast at rank 1 over painted Boar Raiders'),
            ('blast-evolved', "The evolved weapon's five blasts with their circles (radius and child offset of src/data)"),
        ],
        'big': ('blast-rank-1-bodies', 4),
    },
    'fx-horn': {
        'title': 'The Frost Horn gust on the cone of the data beside FX4-6 and FX7-1 at the game size',
        'key': ('FX4-6 - Frost attack - 1672x941.png', 'Approved FX4-6, the frost attack'),
        'rows': [
            ('horn-rank-1-shape', f'The gust at rank 1 through its life, with the cone that hurts drawn as a thin line (length and angle of src/data; {RIDER})'),
            ('horn-rank-1-bodies', 'The gust at rank 1 over painted Boar Raiders'),
            ('horn-evolved', "The evolved weapon's wider cone with its line, over painted Boar Raiders"),
        ],
        'big': ('horn-rank-1-bodies', 3),
    },
    'fx-bulwark': {
        'title': 'The Iron Bulwark wave on the circle of the data beside FX4-1 and FX7-1 at the game size',
        'key': ('FX4-1 - Steel attack - 1672x941.png', 'Approved FX4-1, the steel attack (no approved picture shows a wave of a shield)'),
        'rows': [
            ('bulwark-rank-1-shape', f"The wave at rank 1 as its front grows, with the front that hurts drawn as a thin line (the page shows the front at shares of the rank's radius of src/data; the rules grow it; {RIDER})"),
            ('bulwark-rank-1-bodies', 'The wave at rank 1 over painted Boar Raiders'),
            ('bulwark-evolved', "The evolved weapon's wider wave with its line, over painted Boar Raiders"),
        ],
        'big': ('bulwark-rank-1-bodies', 3),
    },
    'fx-bell': {
        'title': 'The Thunder Bell bolt and strike on the circle of the data beside FX5-1 and FX7-1 at the game size',
        'key': ('FX5-1 - Storm attack - 1672x941.png', 'Approved FX5-1, the storm attack'),
        'rows': [
            ('bell-shape', f'Three bolts through their life, each with the circle that hurts drawn as a thin line (the strike radius of src/data; {RIDER})'),
            ('bell-bodies', 'Three bolts on painted Boar Raiders'),
        ],
        'big': ('bell-bodies', 1),
    },
    'fx-censer': {
        'title': 'The Censer circle of smoke on the circle of the data beside FX5-3 and FX7-1 at the game size',
        'key': ('FX5-3 - Holy attack - 1672x941.png', 'Approved FX5-3, the holy attack'),
        'rows': [
            ('censer-rank-1-shape', f'The circle at rank 1 between two ticks of its damage, turning, with the circle that hurts drawn as a thin line (radius of src/data; {RIDER})'),
            ('censer-rank-1-bodies', 'The circle at rank 1 with painted Boar Raiders in and out of it'),
            ('censer-evolved', "The evolved weapon's wider circle with its line and painted Boar Raiders"),
        ],
        'big': ('censer-rank-1-bodies', 0),
    },
    'fx-curse': {
        'title': 'The Blight Curse vine from body to body within the range of the data beside FX5-5 and FX7-1 at the game size',
        'key': ('FX5-5 - Blight attack - 1672x941.png', 'Approved FX5-5, the blight attack'),
        'rows': [
            ('curse-shape', f'The vine jumping from the rider to a body and on to two more, with the jumps drawn as thin lines (each within the jump range of src/data; {RIDER})'),
            ('curse-bodies', 'The same without the lines'),
        ],
        'big': ('curse-bodies', 2),
    },
}


def font(size):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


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


def approved(path, wide):
    raw = subprocess.run(['git', 'show', f'origin/main:{path}'], cwd=ROOT, capture_output=True, check=True).stdout
    im = Image.open(io.BytesIO(raw)).convert('RGB')
    return im.resize((wide, round(im.height * wide / im.width)), Image.LANCZOS)


def main():
    facts = {f.get('open'): f for f in json.load(open(os.path.join(OUT, 'FACTS.json')))['stills'] if 'open' in f}
    wide = json.load(open(os.path.join(ROOT, 'config', 'showcase.json')))['windows']['wide']['width']
    fx71 = approved(FX71, wide)
    knight = fx71.crop((round(KNIGHT[0] * fx71.width), round(KNIGHT[1] * fx71.height), round(KNIGHT[2] * fx71.width), round(KNIGHT[3] * fx71.height)))
    f = font(26)
    for part, sheet_of in SHEETS.items():
        rows = []
        for name, words in sheet_of['rows']:
            im = Image.open(os.path.join(OUT, f'open-{name}.png')).convert('RGB')
            rows.append((f'{words}. At {facts[name]["pxPerL"]:.0f} pixels a L (the wide window), 100 percent.', [im]))
        file, words = sheet_of['key']
        rows.append((f'{words}, whole, and the knight of approved FX7-1, each picture scaled to the wide window\'s width ({wide} pixels), 100 percent.', [approved(APPROVED + file, wide), knight]))
        name, n = sheet_of['big']
        strip = Image.open(os.path.join(OUT, f'open-{name}.png')).convert('RGB')
        cw = strip.width / len(facts[name]['moments'])
        cell = strip.crop((round(n * cw), 0, round((n + 1) * cw), strip.height))
        rows.append((f'At {ZOOM * 100} percent, pixel by pixel: figure {n + 1} of the row "{name}" (left) and the knight of FX7-1 (right).',
                     [cell.resize((cell.width * ZOOM, cell.height * ZOOM), Image.NEAREST), knight.resize((knight.width * ZOOM, knight.height * ZOOM), Image.NEAREST)]))
        width = max(sum(i.width for i in ims) + PAD * (len(ims) - 1) for _, ims in rows) + 2 * PAD
        laid, height = [], PAD
        for words, ims in rows:
            ls = lines_of(words, f, width - 2 * PAD)
            laid.append((height, ls, ims))
            height += 34 * len(ls) + 6 + max(i.height for i in ims) + PAD
        sheet = Image.new('RGB', (width, height), BG)
        d = ImageDraw.Draw(sheet)
        for y, ls, ims in laid:
            for k, text in enumerate(ls):
                d.text((PAD, y + 34 * k), text, fill=INK, font=f)
            x = PAD
            for i in ims:
                sheet.paste(i, (x, y + 34 * len(ls) + 6))
                x += i.width + PAD
        folder = os.path.join(ROOT, 'assets-src', part, 'proof')
        os.makedirs(folder, exist_ok=True)
        for old in os.listdir(folder):
            if old.startswith(f'Dusk Knight - {sheet_of["title"]}'):
                os.remove(os.path.join(folder, old))
        path = os.path.join(folder, f'Dusk Knight - {sheet_of["title"]} - {sheet.width}x{sheet.height}.jpg')
        sheet.save(path, quality=92)
        print(path, sheet.size, os.path.getsize(path))


main()
