#!/usr/bin/env python3
"""A STRIP TICK BY TICK of a big body at play: every frame of a stretch of a clip, none left out, at 100 percent.

Run: python3 src/world/bodies/big/dev/tick-strip.py <dir> <name> <main's sha> <first frame> <last frame>
        <the cell: left,top,right,bottom in the frame cut round the body> <cells a row> <what, in words> <part>
        <the body's name> <the code that lays it, in words> <a line of what is seen>

<dir>/<name>/ is what crop-clip.py (assets-src/body-la1-skull-banner-warchief/) left of a clip of
src/world/bodies/big/dev/still.mjs (--clip S --clip-box WxH:left:above, with `--interface off` where the field alone
is asked): the frames of the game played again from a recorded ride, one a step of the rules, each cut by the page
round the body's feet. A cell here is one part of such a frame, the same part in every frame, so the body's feet
stand at one place in every cell and the field moves under them. Nothing is laid over a cell. Under each cell: the
clip's frame, the ride's step and what the rules said the body was doing (FACTS-fight0.json, the clip's `phases`).

The sheet and its record go to assets-src/<part>/proof/. PROVED before a sheet is written: no two neighbours are one
picture. Reads no clock and no random number; no number of the game is typed (the cells' sizes are this sheet's).
"""
import hashlib, json, os, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', '..', '..', '..', '..', 'assets-src')
sys.path.insert(0, os.path.join(SRC, 'body-common'))
import differ as D   # noqa: E402
import sheet as S    # noqa: E402

LABEL, GAP, BACK = 26, 8, (14, 14, 14)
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


def strip(root, name, main, first, last, box, per_row, what, part, body, code, seen):
    f = json.load(open(os.path.join(root, name, 'FACTS-fight0.json')))
    c = clip_of(f)
    frames = list(range(first, last + 1))
    cells = []
    for i in frames:
        im = Image.open(os.path.join(root, name, 'clip', f'{i:04d}.png')).convert('RGB')
        if box[0] < 0 or box[1] < 0 or box[2] > im.width or box[3] > im.height:
            sys.exit(f'{name}: the cell leaves the frame cut round the body ({im.width}x{im.height})')
        cells.append(im.crop(box))
    for a, b, i, j in zip(cells, cells[1:], frames, frames[1:]):
        D.must_differ(a, b, f'{name}: frames {i} and {j}')
    w, h = cells[0].size
    rows = (len(cells) + per_row - 1) // per_row
    out = Image.new('RGB', (GAP + per_row * (w + GAP), rows * (h + LABEL)), BACK)
    draw, font = ImageDraw.Draw(out), ImageFont.load_default(size=17)
    for k, (cell, i) in enumerate(zip(cells, frames)):
        x, y = GAP + (k % per_row) * (w + GAP), (k // per_row) * (h + LABEL)
        out.paste(cell, (x, y))
        # frame i of the clip is the ride's step fromStep + i + 1 (still.mjs steps the game once, then draws)
        draw.text((x + 2, y + h + 2), f'frame {i}, step {c["fromStep"] + i + 1}: {said(c, i)}', font=font, fill=(236, 236, 236))
    s = f['stills'][0]
    face = 'the interface over the field NOT drawn (the game\'s own call)' if c.get('interface') is False else 'the interface drawn'
    lines = [f'{what}. EVERY frame from {first} to {last} of the clip, none left out (60 a second, from step {c["fromStep"]} of the ride), at 100 percent, {face}. '
             f'Each cell is the same {w}x{h} px of the frame the page cut round the body\'s feet: his feet stand at one place in every cell.',
             seen,
             f"THE GAME'S OWN FRAMES: the ride {os.path.basename(f['replay'])} recorded on this tree and played again, {s['width']}x{s['height']} ({WINDOW}), {s['pxPerL']:.2f} px a L; "
             f'the body is laid by the game\'s painter ({code}), the lanes and the knives by the game\'s own marks, none by this script.',
             f"THE PACK is a private one made under out/ from this tree's parts ({f['pack']}): the committed pack la1 does not hold this body's frames yet. "
             f'This tree was made from main {main}.']
    out = S.legend(out, f'Dusk Knight - WORK IN PROGRESS - {body} at play: {what}', lines)
    title = f'Dusk Knight - Work In Progress - {body} at play, {name}, {WINDOW}, tick by tick at 100 percent - {out.width}x{out.height}.jpg'
    proof = os.path.join(SRC, part, 'proof')
    size = S.write(out, os.path.join(proof, title))
    json.dump({'sheet': title, 'bytes': size, 'main': main, 'clip': {k: v for k, v in c.items() if k not in ('track', 'boxes')}, 'frames': [first, last], 'cell': list(box),
               'replay': f['replay'], 'moment': f['moment'], 'factsSha256': sha(os.path.join(root, name, 'FACTS-fight0.json'))},
              open(os.path.join(proof, f'tick-strip-{name}.json'), 'w'), indent=1)
    print(title, size)


if __name__ == '__main__':
    v = sys.argv
    strip(v[1], v[2], v[3], int(v[4]), int(v[5]), tuple(int(x) for x in v[6].split(',')), int(v[7]), v[8], v[9], v[10], v[11], v[12])
