#!/usr/bin/env python3
"""The proof sheets of the other three starters (the Knight's Lance, the Spiked Flail, the Longbow): each
piece as the game's painter lays it on the data's shape, at the wide window's pixels a L, with approved FX7-1
beside it at the same size, and one figure and the same part of FX7-1 enlarged pixel by pixel.

Run from the repository's root, after `node src/world/effects/dev/still.mjs --starters`:
    python3 assets-src/fx-lance/starters_proof.py
It reads the rows of out/work/effects/starters-*.png (made by the dev page through the game's own painters)
and FACTS.json beside them, and the approved picture out of git (origin/main, never checked out), and writes
one JPEG of quality 92 into each part's proof/. "The same size": FX7-1 is the wide window's picture and is
scaled so that its width is the wide window's (config/showcase.json). The enlargement is by whole pixels
(nearest), of the game's figure and of FX7-1's part alike. Nothing is repainted.
"""
import io, json, os, subprocess
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(ROOT, 'out', 'work', 'effects')
FX71 = 'references/approved/Dusk Knight - Approved - FX7-1 - Crowded test view Borderland Keep - 1672x941.png'
PAD, BG, INK = 24, (24, 24, 28), (236, 236, 230)
ZOOM = 4
# the parts of FX7-1 shown, as shares of it (left, top, right, bottom)
KNIGHT = (0.22, 0.30, 0.56, 0.58)     # the knight, his lance and its white-hot point
BOLT = (0.03, 0.34, 0.25, 0.50)       # a crossbowman and his bolt in flight (an enemy's shot: its colour is the danger's, the arrow's is not)
SHEETS = {
    'fx-lance': {
        'title': "The Knight's Lance thrust on the lane of the data beside FX7-1 at the game size",
        'rows': [
            ('lance-jab-rank-1-shape', "The jab at rank 1 with the lane that hurts drawn as a thin line (length and width of src/data, a capsule; the rider, a dark disc, faces the right)"),
            ('lance-jab-rank-1-bodies', 'The jab at rank 1 over painted Boar Raiders'),
            ('lance-jab-rank-1-facing-left', 'The jab at rank 1, the rider facing left'),
            ('lance-couch-rank-1-shape', 'The couched thrust at rank 1 with its lane, over painted Boar Raiders'),
            ('lance-couch-evolved', "The evolved couched thrust (the data's longest lane) with its lane"),
        ],
        'ref': (KNIGHT, "Approved FX7-1, the knight and his lance's white-hot point"),
        'big': ('lance-jab-rank-1-bodies', 3),
    },
    'fx-sunder': {
        'title': "The Sunderlance burst on the circle of the data beside FX7-1 at the game size",
        'rows': [
            ('sunder-shape', "The burst the evolved Lance's line ends in, through its life, with the circle that hurts drawn as a thin line (radius of src/data; the rider is a whole line away)"),
            ('sunder-bodies', 'The burst over painted Boar Raiders: one in it, one on its rim, one out of it'),
        ],
        'ref': (KNIGHT, "Approved FX7-1, the knight and his lance's white-hot point"),
        'big': ('sunder-bodies', 2),
    },
    'fx-flail': {
        'title': "The Spiked Flail ball on its chain on the circle of the data beside FX7-1 at the game size",
        'rows': [
            ('flail-rank-1-shape', "The ball at rank 1 round its circle, clockwise, with the disc that hurts and the chain's circle drawn as thin lines (radius and chain of src/data; the rider is the dark disc)"),
            ('flail-rank-1-bodies', 'The ball at rank 1 beside painted Boar Raiders'),
            ('flail-evolved-shape', "The evolved form's longer chain with its lines (one ball of its two shown)"),
        ],
        'ref': (KNIGHT, 'Approved FX7-1, the knight (no approved picture shows a flail)'),
        'big': ('flail-rank-1-bodies', 1),
    },
    'fx-longbow': {
        'title': "The Longbow arrow in flight on the disc of the data beside FX7-1 at the game size",
        'rows': [
            ('arrow-shape', "The arrow flying seven ways, with the disc that hurts drawn as a thin line (radius of src/data; the rider is the dark disc)"),
            ('arrow-bodies', 'The arrow flying at painted Boar Raiders'),
        ],
        'ref': (BOLT, "Approved FX7-1, a crossbowman's bolt in flight (an enemy's shot, in the danger's colour; the knight's arrow has none of it)"),
        'big': ('arrow-bodies', 0),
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


def main():
    facts = {f.get('starters'): f for f in json.load(open(os.path.join(OUT, 'FACTS.json')))['stills'] if 'starters' in f}
    wide = json.load(open(os.path.join(ROOT, 'config', 'showcase.json')))['windows']['wide']['width']
    raw = subprocess.run(['git', 'show', f'origin/main:{FX71}'], cwd=ROOT, capture_output=True, check=True).stdout
    fx71 = Image.open(io.BytesIO(raw)).convert('RGB')
    fx71 = fx71.resize((wide, round(fx71.height * wide / fx71.width)), Image.LANCZOS)
    f = font(26)
    for part, sheet_of in SHEETS.items():
        rows = []
        for name, words in sheet_of['rows']:
            im = Image.open(os.path.join(OUT, f'starters-{name}.png')).convert('RGB')
            rows.append((f'{words}. At {facts[name]["pxPerL"]:.0f} pixels a L (the wide window), 100 percent.', [im]))
        share, words = sheet_of['ref']
        ref = fx71.crop((round(share[0] * fx71.width), round(share[1] * fx71.height), round(share[2] * fx71.width), round(share[3] * fx71.height)))
        rows.append((f'{words}, the picture scaled to the wide window\'s width ({wide} pixels), 100 percent.', [ref]))
        name, n = sheet_of['big']
        strip = Image.open(os.path.join(OUT, f'starters-{name}.png')).convert('RGB')
        cw = strip.width / len(facts[name]['moments'])
        cell = strip.crop((round(n * cw), 0, round((n + 1) * cw), strip.height))
        rows.append((f'At {ZOOM * 100} percent, pixel by pixel: figure {n + 1} of the row "{name}" (left) and the same part of FX7-1 (right).',
                     [cell.resize((cell.width * ZOOM, cell.height * ZOOM), Image.NEAREST), ref.resize((ref.width * ZOOM, ref.height * ZOOM), Image.NEAREST)]))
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
