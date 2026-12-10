#!/usr/bin/env python3
"""A big body AT PLAY: a sheet of the game's own frames, its keys laid by the game's painter in a fight.

Run: python3 src/world/bodies/big/dev/play-sheet.py <dir> <name> <main's sha> <frames at 100> <frames at 300>
        <what, in words> <part> <the body's name> <the code that lays it, in words> <a line of what is seen>

<dir>/<name>/ is what crop-clip.py (assets-src/body-la1-skull-banner-warchief/) left of a clip of
src/world/bodies/big/dev/still.mjs (--replay <ride> --fight N --moment ... --clip S --pack kept): the frames of the
game played again from a recorded ride, one a step of the rules, cut round the body. This script lays NOTHING over
them: a cell is the game's pixels, at 100 percent, or each pixel three times (nearest) at 300. Under each cell: the
clip's frame and what the rules said the body was doing in it (FACTS-fight0.json, the clip's `phases`).

The sheet and its record go to assets-src/<part>/proof/. It is the Warchief's play-sheet.py with the body, its part
and its words handed in, for a body whose part is another painter's.

PROVED before a sheet is written: no two neighbours of a row are one picture. Reads no clock and no random number;
no number of the game is typed (the cells' sizes are this sheet's).
"""
import hashlib, json, os, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', '..', '..', '..', '..', 'assets-src')
sys.path.insert(0, os.path.join(SRC, 'body-common'))
import differ as D   # noqa: E402
import sheet as S    # noqa: E402

SMALL = (-110, -200, 110, 50)     # a cell at 100 percent, from the feet
LARGE = (-110, -195, 110, 45)     # a cell at 300 percent, from the feet
WIDTH, LABEL, BACK = 2640, 28, (14, 14, 14)
WINDOW = 'wide window'
COMMITTED = 'public/assets'   # what still.mjs --pack committed writes as the facts' pack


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


def named(clip, i):
    """The key the body's code named for the item its painter was handed in frame `i` (still.mjs, `keys`), where the clip holds it."""
    keys = clip.get('keys')
    if not keys:
        return None
    k, before = keys[i], keys[i - 1] if i > 0 else None
    if not k or (before and before['now'] == k['now']):
        return 'not painted'
    return k['key']


def row(cells, labels, per_row, zoom):
    w, h = cells[0].width * zoom, cells[0].height * zoom
    rows = (len(cells) + per_row - 1) // per_row
    size = 15 if zoom == 1 else 19
    # a label of more lines than one (the key the code named, under what the rules said): each row as high as its longest
    label = LABEL + (size + 3) * (max(words.count(chr(10)) for words in labels))
    out = Image.new('RGB', (WIDTH, rows * (h + label)), BACK)
    draw, font = ImageDraw.Draw(out), ImageFont.load_default(size=size)
    gap = (WIDTH - per_row * w) // (per_row + 1)
    for k, (c, words) in enumerate(zip(cells, labels)):
        x, y = gap + (k % per_row) * (w + gap), (k // per_row) * (h + label)
        out.paste(c.resize((w, h), Image.NEAREST) if zoom != 1 else c, (x, y))
        for n, line in enumerate(words.split(chr(10))):
            if draw.textlength(line, font=font) > w + gap - 4:
                sys.exit(f'the label "{line}" is wider than its cell: it would run into the next')
            draw.text((x + 2, y + h + 2 + n * (size + 3)), line, font=font, fill=(236, 236, 236))
    return out


def stacked(parts):
    out = Image.new('RGB', (WIDTH, sum(p.height for p in parts)), BACK)
    y = 0
    for p in parts:
        out.paste(p, (0, y))
        y += p.height
    return out


def clip(root, name, main, small, large, what, part, body, code, seen):
    f = json.load(open(os.path.join(root, name, 'FACTS-fight0.json')))
    c = clip_of(f)
    boxes = json.load(open(os.path.join(root, name, 'boxes.json')))

    def cells(frames, box):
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

    a, b = cells(small, SMALL), cells(large, LARGE)
    def words(i, lead):
        key = named(c, i)
        if key is None:
            return f'{lead}{i}: {said(c, i)}'
        # the two layers of a ridden body on a line each, so that no label runs into the next cell
        return chr(10).join([f'{lead}{i}: {said(c, i)}'] + key.split(' + '))

    parts = [row(a, [words(i, '') for i in small], 11, 1), row(b, [words(i, 'frame ') for i in large], 4, 3)]
    s = f['stills'][0]
    # the ride names the commit it was recorded on (bots/run.mjs, buildCommit); a replay plays only on the data it was recorded on
    ride = os.path.join(HERE, '..', '..', '..', '..', '..', f['replay'])
    recorded = (json.load(open(ride)).get('buildCommit') or '')[:8] if os.path.exists(ride) else ''
    recorded = f'the commit {recorded}' if recorded else 'this tree'
    lines = [f'{what}. ABOVE at 100 percent, the frames {small[0]} to {small[-1]} of the clip (60 a second, from step {c["fromStep"]} of the ride); BELOW at 300 percent, each pixel three times. '
             'Under each: the frame and what the rules said he was doing'
             + ("; under that, the key his code named for that frame (BigBody.poseAt on the item his painter was handed: the mount's key, then the rider's over it)." if c.get('keys') else '.'),
             seen,
             f"THE GAME'S OWN FRAMES: the ride {os.path.basename(f['replay'])} recorded on {recorded} and played again on this tree, {s['width']}x{s['height']} ({WINDOW}), {s['pxPerL']:.2f} px a L; "
             f'the body is laid by the game\'s painter ({code}), not by this script.',
             (f"THE PACK is the committed one ({f['pack']}, as this tree holds it and as the game enters it): no private pack. "
              if f['pack'] == COMMITTED else
              f"THE PACK is a private one made under out/ from this tree's parts ({f['pack']}): the committed pack la1 does not hold this body's frames yet. ")
             + f'This tree was made from main {main}.']
    out = S.legend(stacked(parts), f'Dusk Knight - WORK IN PROGRESS - {body} at play: {what}', lines)
    title = f'Dusk Knight - Work In Progress - {body} at play, {name}, {WINDOW}, the frames of the game at 100 percent and 300 - {out.width}x{out.height}.jpg'
    proof = os.path.join(SRC, part, 'proof')
    size = S.write(out, os.path.join(proof, title))
    json.dump({'sheet': title, 'bytes': size, 'main': main, 'clip': {k: v for k, v in c.items() if k not in ('track', 'boxes')}, 'framesAt100': small, 'framesAt300': large,
               'replay': f['replay'], 'moment': f['moment'], 'factsSha256': sha(os.path.join(root, name, 'FACTS-fight0.json'))},
              open(os.path.join(proof, f'play-sheet-{name}.json'), 'w'), indent=1)
    print(title, size)


if __name__ == '__main__':
    v = sys.argv
    clip(v[1], v[2], v[3], [int(x) for x in v[4].split(',')], [int(x) for x in v[5].split(',')], v[6], v[7], v[8], v[9], v[10])
