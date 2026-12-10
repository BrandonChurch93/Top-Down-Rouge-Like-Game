#!/usr/bin/env python3
"""EVERY ATTACK of a big body AS THE DEV PAGE DRAWS IT: one sheet, the game's still above the painter's own cells.

Run: python3 src/world/bodies/big/dev/attacks-sheet.py <dir> <part> <the body's name> <main's sha>
        <what the still shows, in words> <further lines, split by |> [<the still's part, WxH px of the window>] [times=2]

<dir> is what src/world/bodies/big/dev/still.mjs left of ONE body (--replay <ride> --fight N --moment ... --nth seen):
fight0-wide-rules.png (the game playing the ride again at the wide window, the painter told by the rules),
strip-wide-1x.png (the body alone, every key of every clip at the middle of its time, at the wide window's own pixels
a L, laid by the game's painter through the scene's sink) and FACTS-fight0.json (the labels of the strip's cells and the frame the
painter named in each).

The sheet, top to bottom, all of it at 300 percent of the wide window (nearest pixel):
  the STILL: a part of the game's still round the body, the same pixels three times;
  a ROW AN ATTACK: the strip's cells of that attack, its tell, its strike, its recovery, in the page's order, and a
  cell the page lays after an attack's own (a key between two blows) at the end of that attack's row;
  the LAST ROW: the opening, the flinch (the first cell with the hit's light as the game's door lays it) and the fall.
Nothing is laid over a cell but a thin line between cells; the words stand under it. A cell is cut from the strip
by the strip's own cell size (FACTS: cellW, cellH) and each of its pixels laid three times: what the window shows
of the body, enlarged, and no pixel of it made here. (The page's strip at four times is the painter asked at four
times the window's pixels a L: more than a player sees, and a sheet of it is over the proof rule's most bytes.)

MEASURED and said on the sheet: for each key of the fall and the opening's, the mean colour of the key's own pixels
(assets-src/<part>/keys/, the pixels with ink), so that a change of colour from one key to the next is a number.

The sheet and its record go to assets-src/<part>/proof/. Reads no clock and no random number; no number of the game
is typed (the cell sizes are the strip's, the still's part is this sheet's).
"""
import hashlib, json, os, re, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..', '..'))
SRC = os.path.join(ROOT, 'assets-src')
sys.path.insert(0, os.path.join(SRC, 'body-common'))
import sheet as S    # noqa: E402

ZOOM = 3                          # each pixel of the window this many times (nearest): this sheet's; `times=2`
                                  # where a sheet of a larger body is over the proof rule's most bytes at three
TIMES = {2: 'twice', 3: 'three times', 4: 'four times'}
STILL = (1350, 380)               # the part of the still round the body, px of the window (this sheet's; a
                                  # smaller one is named last where the sheet is over the proof rule's most bytes)
LABEL, BACK, LINE = 44, (14, 14, 14), (60, 60, 60)
WARM = 40                         # of 255, red over blue: this sheet's own measure of a warm pixel
WINDOW = 'wide window'
ATTACK = re.compile(r'^(.*), (tell|strike|recovery) (\d+)$')


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def mean_ink(path):
    """Of a key's pixels with ink (alpha over half): the mean colour, the share of them that are WARM (red over blue
    by more than WARM of 255: an ember, a glowing crack, warm hide) in parts of a hundred, and how many they are."""
    a = np.asarray(Image.open(path).convert('RGBA')).astype(int)
    ink = a[a[..., 3] > 127][:, :3]
    return tuple(int(round(v)) for v in ink.mean(0)), int(round(100 * float(((ink[:, 0] - ink[:, 2]) > WARM).mean()))), len(ink)


def sheet(root, part, body, main, shown, more, STILL=STILL):
    f = json.load(open(os.path.join(root, 'FACTS-fight0.json')))
    st = next(s for s in f['stills'] if s['file'].endswith('-wide-rules.png'))
    sp = next(s for s in f['stills'] if s['file'].endswith('strip-wide-1x.png'))
    strip = Image.open(os.path.join(root, os.path.basename(sp['file']))).convert('RGB')
    labels, frames, per = sp['labels'], sp['frames'], sp['perRow']
    cw, ch = sp['cellW'], sp['cellH']
    if strip.size != (sp['width'], sp['height']) or sha(os.path.join(root, os.path.basename(sp['file']))) != sp['sha256']:
        sys.exit('attacks-sheet: the strip is not the one the facts name')

    def cell(i):
        x, y = round((i % per) * cw), round((i // per) * ch)
        c = strip.crop((x, y, x + round(cw), y + round(ch)))
        return c.resize((c.width * ZOOM, c.height * ZOOM), Image.NEAREST)

    # the rows: an attack a row, in the page's order; a cell between the attacks and the fall joins the row before it
    rows, names, rest = [], [], []
    first = next(i for i, l in enumerate(labels) if ATTACK.match(l))
    fall = next(i for i, l in enumerate(labels) if l.startswith('death'))
    for i in range(first, fall):
        m = ATTACK.match(labels[i])
        if m and (not names or names[-1] != m.group(1)):
            names.append(m.group(1))
            rows.append([])
        rows[-1].append(i)
    for i, l in enumerate(labels):
        if i < first and (l.startswith('opening') or l.startswith('flinch')) or i >= fall:
            rest.append(i)
    rows.append(rest)
    names.append('the opening, the flinch and the fall')

    cwi, chi = round(cw) * ZOOM, round(ch) * ZOOM
    width = max(max(len(r) for r in rows) * cwi, STILL[0] * ZOOM)

    def under(i):
        m = ATTACK.match(labels[i])
        return f"{m.group(2) + ' ' + m.group(3) if m else labels[i]}: {frames[i].split('/')[-1]}"

    # the words under a cell: the largest letters with which the longest of them stays inside its cell
    probe, size = ImageDraw.Draw(Image.new('RGB', (8, 8))), 32
    while size > 12 and max(probe.textlength(under(i), font=ImageFont.load_default(size=size)) for r in rows for i in r) > cwi - 12:
        size -= 1
    font = ImageFont.load_default(size=size)
    head = ImageFont.load_default(size=36)

    # the still's part round the body, the game's own pixels
    still = Image.open(os.path.join(root, os.path.basename(st['file']))).convert('RGB')
    if sha(os.path.join(root, os.path.basename(st['file']))) != st['sha256']:
        sys.exit('attacks-sheet: the still is not the one the facts name')
    b, v = st['body'], st['view']
    bx = st['width'] / 2 + (b['x'] - v['x']) * st['pxPerL']
    by = st['height'] / 2 + (b['y'] - v['y']) * st['pxPerL']
    left = min(max(round(bx - STILL[0] / 2), 0), st['width'] - STILL[0])
    top = min(max(round(by - STILL[1] * 0.55), 0), st['height'] - STILL[1])
    part_im = still.crop((left, top, left + STILL[0], top + STILL[1])).resize((STILL[0] * ZOOM, STILL[1] * ZOOM), Image.NEAREST)

    height = LABEL + 8 + part_im.height + sum(LABEL + 8 + chi + LABEL for _ in rows)
    out = Image.new('RGB', (width, height), BACK)
    draw, y = ImageDraw.Draw(out), 4
    draw.text((8, y), f"THE GAME'S STILL, {STILL[0]}x{STILL[1]} px of the window's {st['width']}x{st['height']} from {left}, {top}, each pixel {TIMES[ZOOM]}: {shown} "
                      f"(step {st['step']} of the ride)", font=head, fill=(255, 214, 120))
    y += LABEL + 4
    out.paste(part_im, ((width - part_im.width) // 2, y))
    y += part_im.height + 4
    for name, row in zip(names, rows):
        keysOf = sorted({frames[i].split('/')[-1].split('-')[0] for i in row}) if ATTACK.match(labels[row[0]]) else []
        draw.text((8, y), f'THE PAINTER ALONE, each pixel {TIMES[ZOOM]}: {name}' + (f" (keys {', '.join(k + '-*' for k in keysOf)})" if keysOf else ''), font=head, fill=(255, 214, 120))
        y += LABEL + 4
        for k, i in enumerate(row):
            out.paste(cell(i), (k * cwi, y))
            if k:
                draw.line([(k * cwi, y), (k * cwi, y + chi + LABEL - 4)], fill=LINE)
            draw.text((k * cwi + 6, y + chi + 2), under(i), font=font, fill=(236, 236, 236))
        y += chi + LABEL + 4

    # the mean colour of the keys of the fall and the opening's
    keys = os.path.join(SRC, part, 'keys')
    said = []
    for i in rest:
        name = frames[i].split('/')[-1]
        path = os.path.join(keys, name + '.png')
        if os.path.exists(path) and not any(s[0] == name for s in said):
            rgb, warm, n = mean_ink(path)
            said.append((name, rgb, warm, n))
    colours = '; '.join(f'{n} {rgb[0]}, {rgb[1]}, {rgb[2]}, warm {warm} of 100' for n, rgb, warm, _ in said)
    lines = [f'Every attack of the {body} as the dev page of the big bodies draws it (src/world/bodies/big/dev/): ABOVE the game itself playing a recorded ride again, the painter told by the rules; '
             f'BELOW a row an attack, every key of it at the middle of its time, laid by the game\'s painter through the scene\'s sink on a flat ground, the body alone. All of it at {ZOOM}00 percent of the {WINDOW} ({st["pxPerL"]:.2f} px a L).',
             f'THE RIDE: {os.path.basename(f["replay"])}, recorded today by tools/lib/judged-ride.mjs and played again equal; under out/, not committed, no stored ride.',
             f"THE PACK is a private one made under out/ from this tree's parts ({f['pack']}) by the game's own packer: the committed packs do not hold this body's frames and the game does not draw it yet.",
             f'MEASURED on each key of the last row (assets-src/{part}/keys/, its pixels with ink): the mean colour (red, green, blue of 255) and how many of a hundred are WARM (red over blue by more than {WARM} of 255): {colours}.',
             *[m.strip() for m in more.split('|') if m.strip()],
             f'A WORKING LOOK: the look sample is not approved and nothing here is called finished. This tree was made from main {main}.']
    done = S.legend(out, f'Dusk Knight - WORK IN PROGRESS - {body}: every attack as the dev page draws it', lines)
    title = f'Dusk Knight - Work In Progress - {body} every attack as the dev page draws it, the games still and the painters cells at {ZOOM}00 percent of the {WINDOW}, keys of the branch on main {main[:8]} - {done.width}x{done.height}.jpg'
    proof = os.path.join(SRC, part, 'proof')
    size = S.write(done, os.path.join(proof, title))
    json.dump({'sheet': title, 'bytes': size, 'sha256': sha(os.path.join(proof, title)), 'main': main, 'replay': f['replay'], 'moment': f['moment'], 'nth': f.get('nth'), 'seen': f.get('seen'),
               'still': {k: st[k] for k in ('step', 'tick', 'phase', 'attack', 'width', 'height', 'pxPerL', 'sha256')}, 'stillPart': [left, top, STILL[0], STILL[1]],
               'strip': {k: sp[k] for k in ('width', 'height', 'zoom', 'perRow', 'cellW', 'cellH', 'sha256')}, 'eachPixelTimes': ZOOM,
               'rows': [{'row': n, 'cells': [{'label': labels[i], 'frame': frames[i]} for i in r]} for n, r in zip(names, rows)],
               'meanInk': [{'key': n, 'rgb': list(rgb), 'warmOf100': w, 'pixels': c} for n, rgb, w, c in said], 'warmIsRedOverBlueBy': WARM,
               'factsSha256': sha(os.path.join(root, 'FACTS-fight0.json'))},
              open(os.path.join(proof, 'ATTACKS-SHEET.json'), 'w'), indent=1)
    print(title, size)


if __name__ == '__main__':
    v = sys.argv
    for word in v[7:]:
        if word.startswith('times='):
            ZOOM = int(word[6:])
        else:
            STILL = tuple(int(x) for x in word.split('x'))
    sheet(v[1], v[2], v[3], v[4], v[5], v[6] if len(v) > 6 else '', STILL)
