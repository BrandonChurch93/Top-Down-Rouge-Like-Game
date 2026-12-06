#!/usr/bin/env python3
"""A big body WHOLE IN THE WINDOW at play: a few named frames of a clip, wide at 100 percent and close at 300.

Run: python3 src/world/bodies/big/dev/whole-sheet.py <dir> <name> <main's sha> <frames> <what, in words> <part>
        <the body's name> <the code that lays it, in words> <how the moment was found, in words> <a line of what is seen>

<dir>/<name>/ is what crop-clip.py (assets-src/body-la1-skull-banner-warchief/) left of a clip of
src/world/bodies/big/dev/still.mjs (--clip S --clip-box WxH:left:above --interface off): the frames of the game played
again from a recorded ride, one a step of the rules, each cut by the page round the body's feet, the interface over the
field not drawn. This script lays NOTHING over a cell: a cell is the game's pixels, at 100 percent (the wide cell, to
show the field round the body) or each pixel three times (nearest) at 300 (the close cell). Under each cell: the
clip's frame, the ride's step, what the rules said the body was doing (FACTS-fight0.json, the clip's `phases`) with
the tick of that phase, and where the body's feet stand in the window, in px, MEASURED from the page's own boxes
(boxes.json: the box's left and top in the window, the feet's place in the box).

The sheet and its record go to assets-src/<part>/proof/. PROVED before a sheet is written: no two cells of a row are
one picture, and no cell leaves the frame the page cut. Reads no clock and no random number; no number of the game
is typed (the cells' sizes are this sheet's).
"""
import hashlib, json, os, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', '..', '..', '..', '..', 'assets-src')
sys.path.insert(0, os.path.join(SRC, 'body-common'))
import differ as D   # noqa: E402
import sheet as S    # noqa: E402

WIDE = (-330, -260, 330, 300)     # a cell at 100 percent, from the feet
CLOSE = (-110, -195, 110, 45)     # a cell at 300 percent, from the feet
LABEL, BACK = 28, (14, 14, 14)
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
    """What the rules said in frame i, and the tick of that phase it is (from one) with the phase's ticks in the clip."""
    at = 0
    for k, p in enumerate(clip['phases']):
        if p['frame'] <= i:
            at = k
    start = clip['phases'][at]['frame']
    end = clip['phases'][at + 1]['frame'] if at + 1 < len(clip['phases']) else clip['frames']
    return f"{clip['phases'][at]['now'].strip()}, tick {i - start + 1} of {end - start}"


def row(cells, labels, zoom, width):
    w, h = cells[0].width * zoom, cells[0].height * zoom
    out = Image.new('RGB', (width, h + 2 * LABEL), BACK)
    draw, font = ImageDraw.Draw(out), ImageFont.load_default(size=17)
    gap = (width - len(cells) * w) // (len(cells) + 1)
    for k, (c, words) in enumerate(zip(cells, labels)):
        x = gap + k * (w + gap)
        out.paste(c.resize((w, h), Image.NEAREST) if zoom != 1 else c, (x, 0))
        for n, line in enumerate(words):
            draw.text((x + 2, h + 3 + n * (LABEL - 4)), line, font=font, fill=(236, 236, 236))
    return out


def sheet(root, name, main, frames, what, part, body, code, found, seen):
    f = json.load(open(os.path.join(root, name, 'FACTS-fight0.json')))
    c = clip_of(f)
    boxes = json.load(open(os.path.join(root, name, 'boxes.json')))
    s = f['stills'][0]

    def cells(box):
        out = []
        for i in frames:
            im = Image.open(os.path.join(root, name, 'clip', f'{i:04d}.png')).convert('RGB')
            cx, cy = round(boxes[i][2]), round(boxes[i][3])
            if cx + box[0] < 0 or cy + box[1] < 0 or cx + box[2] > im.width or cy + box[3] > im.height:
                sys.exit(f'{name}: the cell of frame {i} leaves the frame cut round the body: a cell holds the game\'s pixels alone')
            out.append(im.crop((cx + box[0], cy + box[1], cx + box[2], cy + box[3])))
        for a, b, i, j in zip(out, out[1:], frames, frames[1:]):
            D.must_differ(a, b, f'{name}: frames {i} and {j}')
        return out

    feet = [(round(boxes[i][0] + boxes[i][2]), round(boxes[i][1] + boxes[i][3])) for i in frames]
    labels = [[f"frame {i}, step {c['fromStep'] + i}: {said(c, i)}", f"feet at {x}, {y} px of the window's {s['width']}x{s['height']}"] for i, (x, y) in zip(frames, feet)]
    width = len(frames) * (CLOSE[2] - CLOSE[0]) * 3
    a, b = row(cells(WIDE), labels, 1, width), row(cells(CLOSE), labels, 3, width)
    body_im = Image.new('RGB', (width, a.height + b.height), BACK)
    body_im.paste(a, (0, 0))
    body_im.paste(b, (0, a.height))
    low = max(y for _, y in feet)
    lines = [f'{what}. ABOVE at 100 percent, a cell of {WIDE[2] - WIDE[0]}x{WIDE[3] - WIDE[1]} px of the window round his feet; BELOW the same frames at 300 percent, each pixel three times. '
             f'The interface over the field is NOT drawn (the game\'s own call). 60 frames a second, the clip from step {c["fromStep"]} of the ride.',
             f'HOW THE MOMENT WAS FOUND: {found}',
             f'WHOLE IN THE WINDOW (MEASURED from the page\'s boxes): his feet stand at {", ".join(f"{x}, {y}" for x, y in feet)} px of {s["width"]}x{s["height"]}; the lowest, {low}, is {s["height"] - low} px above the window\'s lower edge, '
             f'and every wide cell here lies inside the window.',
             seen,
             f"THE GAME'S OWN FRAMES: the ride {os.path.basename(f['replay'])} played again, {s['width']}x{s['height']} ({WINDOW}), {s['pxPerL']:.2f} px a L; "
             f'the body is laid by the game\'s painter ({code}), not by this script.',
             f"THE PACK is a private one made under out/ from this tree's parts ({f['pack']}) by the game's own packer, with the parts it passes by today packed too "
             f'(src/world/bodies/big/dev/pack-passed.mjs): the committed pack la1 does not hold this body\'s frames yet. This tree was made from main {main}.']
    out = S.legend(body_im, f'Dusk Knight - WORK IN PROGRESS - {body} at play, whole in the window: {what}', lines)
    title = f'Dusk Knight - Work In Progress - {body} at play, {name}, whole in the {WINDOW}, interface off, 100 and 300 percent - {out.width}x{out.height}.jpg'
    proof = os.path.join(SRC, part, 'proof')
    size = S.write(out, os.path.join(proof, title))
    json.dump({'sheet': title, 'bytes': size, 'main': main, 'clip': {k: v for k, v in c.items() if k not in ('track', 'boxes')}, 'frames': frames, 'feetPxOfTheWindow': feet,
               'cellAt100': WIDE, 'cellAt300': CLOSE, 'replay': f['replay'], 'moment': f['moment'], 'nth': f.get('nth'), 'seen': f.get('seen'),
               'factsSha256': sha(os.path.join(root, name, 'FACTS-fight0.json'))},
              open(os.path.join(proof, f'whole-sheet-{name}.json'), 'w'), indent=1)
    print(title, size)


if __name__ == '__main__':
    v = sys.argv
    sheet(v[1], v[2], v[3], [int(x) for x in v[4].split(',')], v[5], v[6], v[7], v[8], v[9], v[10])
