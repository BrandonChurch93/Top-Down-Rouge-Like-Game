#!/usr/bin/env python3
"""THE KEYS OF THE CAMP LOOTER'S TOUGHER FORM (EN8-5) beside the regular's, at the size of the game and enlarged, on
the palest and the darkest place of land 1's painted floor. WORKING PICTURES: the look sample of Phase 3 is not
approved, no key is called passed, no picture is finished. A sheet for the eye: no gate, no pass, no figure held.

Run from the tree's root:  python3 -B assets-src/body-la1-camp-looter-tougher/proof/keys-proof.py "<the tree's words for the legend>"

It reads: this part's part.json and the regular's (assets-src/body-la1-camp-looter/part.json), the frames each names
(baked/: a key with its dark edge baked in, as the pack would be cut from it), and the judge's floors
(out/work/bodies/judge-floors/floors.json, the wide window, with the floor picture it names).
It writes TWO sheets (JPEG, quality 92, none over the kit's limit of bytes, the legend on each) into this part's proof/, where this file lies, one a place of the floor, and
nothing else. No git, no network.

THE GAME'S SIZE, typed nowhere here: the pixels a L and the two places from the judge's floors file; the body's size
and its foot from each part's own part.json. Every key is scaled by the ONE factor of its part.
PROVED before a sheet is written, else it STOPS and writes nothing: the floor picture is the one the floors file
names (sha256); the two parts name the same keys in the same order; every frame's file lies there; no two keys of a
part are one picture; on every key the tougher form's picture is not the regular's; the palest place and the darkest
are two places of one size of the game; a band of the page lies within the place; no sheet of this name lies in proof/ yet.
CELL, TALL, FEET, ZOOM, PAD, GAP, COLS and EYE are the page's own framing. A line holds one clip's keys, and no more of them
than the place the judge found is wide in cells; a band is as wide as its clip's keys, so every band of floor lies
within that place. The limit of bytes is the kit's own, read by its name out of assets-src/body-common/sheet.py (LIMIT)."""
import hashlib, json, os, re, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw, ImageFont

OUT = os.path.dirname(os.path.abspath(__file__))   # this file lies in the part's proof/, beside the sheets it writes
HERE = os.path.dirname(OUT)
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
REG = os.path.join(ROOT, 'assets-src', 'body-la1-camp-looter')
FLOORS = os.path.join(ROOT, 'out', 'work', 'bodies', 'judge-floors', 'floors.json')
WINDOW = 'wide'
CELL, TALL, FEET, ZOOM, PAD, GAP, COLS = 1.3, 1.3, 0.86, 2, 12, 2, 2   # a key's cell and a band's height in L; the feet's line; the enlarging; the page's gaps and columns
DARK, WORDS, TITLE = (20, 20, 20), (220, 220, 220), (255, 255, 255)
EYE = 16000000   # the page's own bound: no sheet of more pixels, so that a reader's viewer opens it whole (trial 2 at 3 times was 4500x3968 and did not open)
KIT = os.path.join(ROOT, 'assets-src', 'body-common', 'sheet.py')   # the kit's sheet script: its line LIMIT is the bytes no proof sheet may pass
STATUS = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."
NAME = "Dusk Knight - Camp Looter tougher form, the keys beside the regular's at the game size and enlarged on land 1's painted floor"


def stop(why):
    sys.exit('STOPPED, no sheet written: ' + why)


def part_of(folder):
    """A part's size, foot and keys as its own part.json names them: (factor's two terms, anchor, [(name, picture)])."""
    part = json.load(open(os.path.join(folder, 'part.json')))
    keys = []
    for frame in part['frames']:
        path = os.path.join(folder, frame['file'])
        if not os.path.isfile(path):
            stop(path + ' is not there')
        im = Image.open(path).convert('RGBA')
        im.load()
        keys.append((frame['name'], im))
    return part['size'], part['anchor'], keys


def band(place, px, breadth, tall):
    """A strip of the game's own floor picture round a place the judge found."""
    im = Image.open(os.path.join(ROOT, place['picture'])).convert('RGBA')
    w, h = min(im.width, round(breadth * px)), round(tall * px)
    x = round(place['placePx'][0] + place['sidePx'] / 2 - w / 2)
    y = round(place['placePx'][1] + place['sidePx'] / 2 - h / 2)
    x, y = max(0, min(x, im.width - w)), max(0, min(y, im.height - h))
    return im.crop((x, y, x + w, y + h))


def lay(strip, figures, cells):
    """Figures (picture, anchor x, anchor y) in even cells, their anchors on the feet's line."""
    cell, feet = strip.width / cells, round(strip.height * FEET)
    for i, (fig, ax, ay) in enumerate(figures):
        x, y = round(cell * (i + 0.5) - ax), round(feet - ay)
        strip.alpha_composite(fig, (max(0, x), max(0, y)), (max(0, -x), max(0, -y)))


def wrap(draw, text, font, width):
    out, line = [], ''
    for word in text.split(' '):
        trial = (line + ' ' + word).strip()
        if line and draw.textlength(trial, font=font) > width:
            out.append(line)
            line = word
        else:
            line = trial
    return out + [line]


def main():
    tree = sys.argv[1] if len(sys.argv) > 1 else 'TREE: not said'
    found = re.search(r'^LIMIT = ([\d_]+)\b', open(KIT).read(), re.M)
    if found is None:
        stop('the kit names no limit of a proof sheet in ' + KIT)
    limit = int(found.group(1).replace('_', ''))
    if any(n.startswith(NAME) for n in os.listdir(OUT)):
        stop('a sheet of this name lies in ' + OUT + ' already')
    floors = json.load(open(FLOORS))[WINDOW]
    for where in ('palest', 'darkest'):
        got = hashlib.sha256(open(os.path.join(ROOT, floors[where]['picture']), 'rb').read()).hexdigest()
        if got != floors[where]['pictureSha256']:
            stop('the floor picture of the ' + where + ' place is not the one the floors file names')
    if floors['palest']['placePx'] == floors['darkest']['placePx']:
        stop('the palest place and the darkest are one place')
    parts = [('the regular', ) + part_of(REG), ('the tougher form', ) + part_of(HERE)]
    names = [n for n, _ in parts[0][3]]
    if names != [n for n, _ in parts[1][3]]:
        stop('the two parts do not name the same keys in the same order')
    for word, _, _, keys in parts:
        seen = {}
        for n, im in keys:
            mark = hashlib.sha256(np.asarray(im).tobytes()).hexdigest()
            if mark in seen:
                stop(word + ': ' + n + ' and ' + seen[mark] + ' are one picture')
            seen[mark] = n
    for (n, a), (_, b) in zip(parts[0][3], parts[1][3]):
        if a.size == b.size and np.array_equal(np.asarray(a), np.asarray(b)):
            stop(n + ': the tougher form\'s picture is the regular\'s')
    px = floors['palest']['pxPerL']
    for where in ('palest', 'darkest'):
        if floors[where]['pxPerL'] != px:
            stop('the two places are not of one size of the game')
    a_line = int(min(floors[w]['sidePx'] for w in ('palest', 'darkest')) // (CELL * px))   # as many cells as the place the judge found is wide
    if a_line < 1 or round(TALL * px) > min(floors[w]['sidePx'] for w in ('palest', 'darkest')):
        stop('a band of the page does not lie within the place the judge found')
    lines = []                                   # a line a clip (the key's name before its last hyphen), no line over a_line keys
    for n in names:
        clip = n.rsplit('-', 1)[0]
        if lines and lines[-1][0] == clip and len(lines[-1][1]) < a_line:
            lines[-1][1].append(n)
        else:
            lines.append((clip, [n]))
    for at, where in enumerate(('palest', 'darkest')):
        blocks = []
        for clip, row in lines:
            pair = None
            for i, (word, size, (ax, ay), keys) in enumerate(parts):
                k = size['L'] * px / size['px']
                ims = dict(keys)
                strip = band(floors[where], px, CELL * len(row), TALL)
                figs = [(ims[n].resize((max(1, round(ims[n].width * k)), max(1, round(ims[n].height * k))), Image.LANCZOS), round(ax * k), round(ay * k)) for n in row]
                lay(strip, figs, len(row))
                if pair is None:
                    pair = Image.new('RGBA', (strip.width, len(parts) * strip.height + (len(parts) - 1) * GAP), DARK + (255,))
                pair.paste(strip, (0, i * (strip.height + GAP)))
            blocks.append((f'{clip}: ' + ', '.join(row) + '. ' + ' over '.join(p[0] for p in parts) + f'. Left at 100 percent ({px:.1f} px a L), right each pixel {ZOOM} times (nearest).',
                           pair, pair.resize((pair.width * ZOOM, pair.height * ZOOM), Image.NEAREST)))
        small_w, big_w, big_h = max(b[1].width for b in blocks), max(b[2].width for b in blocks), blocks[0][2].height
        block_w = small_w + PAD + big_w
        width = PAD + COLS * (block_w + PAD)
        font = ImageFont.load_default(size=max(16, width // 190))
        probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
        line_h = round(font.size * 1.4)
        worded = [(wrap(probe, words, font, block_w), small, big) for words, small, big in blocks]
        words_h = max(len(w) for w, _, _ in worded) * line_h
        rows = -(-len(worded) // COLS)
        body = Image.new('RGB', (width, PAD + rows * (words_h + big_h + PAD)), DARK)
        draw = ImageDraw.Draw(body)
        for i, (words, small, big) in enumerate(worded):
            x, y = PAD + (i % COLS) * (block_w + PAD), PAD + (i // COLS) * (words_h + big_h + PAD)
            for j, l in enumerate(words):
                draw.text((x, y + j * line_h), l, font=font, fill=WORDS)
            body.paste(small.convert('RGB'), (x, y + words_h + big_h - small.height))
            body.paste(big.convert('RGB'), (x + small_w + PAD, y + words_h))
        legend = [
            f'What it shows: the {len(names)} keys of the Camp Looter, a clip a block, the regular\'s keys over the tougher form\'s (EN8-5), every key with its dark edge baked in, as each part\'s part.json names it, every band a cut of land 1\'s painted floor within the {where} place the judge found in the wide window. Part {at + 1} of 2.',
            'NOT BUILT: the keys are laid by this script, each part by the one factor of its own size, the foot on one line; nothing went through the game\'s painter, and no zoom of the rules\' camera is in it.',
            tree,
            STATUS,
        ]
        size = max(15, width // 110)
        big_f, small_f = ImageFont.load_default(size=round(size * 1.3)), ImageFont.load_default(size=size)
        probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
        title = 'The Camp Looter\'s tougher form beside the regular, key by key: WORKING PICTURES, NOT APPROVED and not finished.'
        texts = [(l, big_f, TITLE) for l in wrap(probe, title, big_f, width - 2 * size)]
        for t in legend:
            texts += [(l, small_f, WORDS) for l in wrap(probe, t, small_f, width - 2 * size)]
        head = size + sum(round(f.size * 1.35) for _, f, _ in texts) + size
        sheet = Image.new('RGB', (width, head + body.height), DARK)
        draw, y = ImageDraw.Draw(sheet), size
        for t, f, colour in texts:
            draw.text((size, y), t, font=f, fill=colour)
            y += round(f.size * 1.35)
        sheet.paste(body, (0, head))
        if sheet.width * sheet.height > EYE:
            stop(f'the sheet of the {where} place would be {sheet.width}x{sheet.height}, more pixels than the page\'s bound')
        path = os.path.join(OUT, f'{NAME}, part {at + 1} of 2, the {where} place - {sheet.width}x{sheet.height}.jpg')
        sheet.save(path, quality=92)
        if os.path.getsize(path) > limit:
            size = os.path.getsize(path)
            os.remove(path)
            sys.exit(f'STOPPED: {os.path.basename(path)} was {size} bytes, the kit\'s limit is {limit}; that sheet is removed')
        print(f'{path} {sheet.width}x{sheet.height}, {os.path.getsize(path)} B')


if __name__ == '__main__':
    main()
