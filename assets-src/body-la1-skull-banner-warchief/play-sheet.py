#!/usr/bin/env python3
"""The Skull-Banner Warchief AT PLAY: sheets of the game's own frames, his keys laid by the game's painter in a fight.

Run: python3 assets-src/body-la1-skull-banner-warchief/play-sheet.py clip <dir> <name> <main's sha> <frames at 100> <frames at 300> <what, in words>

<dir>/<name>/ is what crop-clip.py left of a clip of src/world/bodies/big/dev/still.mjs (--replay <ride> --fight N
--moment ... --clip S --pack kept): the frames of the game played again from a recorded ride, one a step of the rules,
cut round the body. This script lays NOTHING over them: a cell is the game's pixels, at 100 percent, or each pixel
three times (nearest) at 300. Under each cell: the clip's frame and what the rules said the body was doing in it
(FACTS-fight0.json, the clip's `phases`).

`clip`  one sheet: the named frames at 100 percent, then the named frames at 300 percent.

PROVED before a clip's sheet is written: no two neighbours of a row are one picture. Reads no clock and no random
number; no number of the game is typed (the cells' sizes are this sheet's).
"""
import hashlib, json, os, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
import differ as D   # noqa: E402
import sheet as S    # noqa: E402

SMALL = (-90, -245, 130, 50)      # a cell at 100 percent, from the feet
LARGE = (-90, -240, 130, 45)      # a cell at 300 percent, from the feet
WIDTH, LABEL, BACK = 2640, 28, (14, 14, 14)
WINDOW = 'wide window'


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def clip_of(o):
    if isinstance(o, dict):
        if 'track' in o and 'clip' in o:
            return o
        o = list(o.values())
    if isinstance(o, list):
        for v in o:
            found = clip_of(v)
            if found:
                return found
    return None


def said(clip, i):
    now = ''
    for p in clip['phases']:
        if p['frame'] <= i:
            now = p['now'].strip()
    return now


def row(cells, labels, per_row, zoom):
    w, h = cells[0].width * zoom, cells[0].height * zoom
    rows = (len(cells) + per_row - 1) // per_row
    out = Image.new('RGB', (WIDTH, rows * (h + LABEL)), BACK)
    draw, font = ImageDraw.Draw(out), ImageFont.load_default(size=15 if zoom == 1 else 19)
    gap = (WIDTH - per_row * w) // (per_row + 1)
    for k, (c, words) in enumerate(zip(cells, labels)):
        x, y = gap + (k % per_row) * (w + gap), (k // per_row) * (h + LABEL)
        out.paste(c.resize((w, h), Image.NEAREST) if zoom != 1 else c, (x, y))
        draw.text((x + 2, y + h + 2), words, font=font, fill=(236, 236, 236))
    return out


def stacked(parts):
    out = Image.new('RGB', (WIDTH, sum(p.height for p in parts)), BACK)
    y = 0
    for p in parts:
        out.paste(p, (0, y))
        y += p.height
    return out


def facts_of(root, name):
    f = json.load(open(os.path.join(root, name, 'FACTS-fight0.json')))
    return f, clip_of(f)


def ride_words(f, main):
    s = f['stills'][0]
    return [f"THE GAME'S OWN FRAMES: the ride {os.path.basename(f['replay'])} recorded on this tree and played again, {s['width']}x{s['height']} ({WINDOW}), {s['pxPerL']:.2f} px a L; "
            f"the body is laid by the game's painter (src/world/bodies/big/warchief.ts; his standard by src/world/bodies/big/standard.ts), not by this script.",
            f"THE PACK is a private one made under out/ from this tree's parts ({f['pack']}): the committed pack la1 does not hold this body's frames yet. "
            f"This tree was made from main {main}."]


def clip(root, name, main, small, large, what):
    f, c = facts_of(root, name)
    boxes = json.load(open(os.path.join(root, name, 'boxes.json')))

    def cells(frames, box):
        out = []
        for i in frames:
            im = Image.open(os.path.join(root, name, 'clip', f'{i:04d}.png')).convert('RGB')
            cx, cy = round(boxes[i][2]), round(boxes[i][3])
            out.append(im.crop((cx + box[0], cy + box[1], cx + box[2], cy + box[3])))
        for a, b, i, j in zip(out, out[1:], frames, frames[1:]):
            D.must_differ(a, b, f'{name}: frames {i} and {j}')
        return out

    a, b = cells(small, SMALL), cells(large, LARGE)
    parts = [row(a, [f'{i}: {said(c, i)}' for i in small], 12, 1), row(b, [f'frame {i}: {said(c, i)}' for i in large], 4, 3)]
    body = stacked(parts)
    lines = [f'{what}. ABOVE at 100 percent, the frames {small[0]} to {small[-1]} of the clip (60 a second, from step {c["fromStep"]} of the ride); BELOW at 300 percent, each pixel three times. '
             'Under each: the frame and what the rules said he was doing.',
             'WHOLE KEYS: the scimitar arm and the cloak are in each key. HIS STANDARD is a part of its own, laid by the game beside the place the rules plant it on (its pole on the rim of its own target circle, on the side it faces); the guards, the entry marks, the cone and every effect are the game\'s own of today, not this body\'s.',
             *ride_words(f, main)]
    out = S.legend(body, f'Dusk Knight - WORK IN PROGRESS - Skull-Banner Warchief at play: {what}', lines)
    title = f'Dusk Knight - Work In Progress - Skull-Banner Warchief at play, {name}, {WINDOW}, the frames of the game at 100 percent and 300 - {out.width}x{out.height}.jpg'
    path = os.path.join(HERE, 'proof', title)
    size = S.write(out, path)
    json.dump({'sheet': title, 'bytes': size, 'main': main, 'clip': {k: v for k, v in c.items() if k != 'track'}, 'framesAt100': small, 'framesAt300': large,
               'replay': f['replay'], 'moment': f['moment'], 'factsSha256': sha(os.path.join(root, name, 'FACTS-fight0.json'))},
              open(os.path.join(HERE, 'proof', f'play-sheet-{name}.json'), 'w'), indent=1)
    print(title, size)


if __name__ == '__main__':
    clip(sys.argv[2], sys.argv[3], sys.argv[4], [int(v) for v in sys.argv[5].split(',')], [int(v) for v in sys.argv[6].split(',')], sys.argv[7])
