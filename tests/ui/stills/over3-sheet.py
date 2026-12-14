#!/usr/bin/env python3
"""The knight over the marks of a boss's status row: the sheet, and the proof that its stills differ.

The keeper's rows O2148 and O3808. The lead's sh3bs of Dec 13, 2026, 2:31 PM MT, point 5: "a sheet at true
size, before and after, the worst case of each of the four windows, the place enlarged beside it"; his sh3bt
of 2:38 PM MT, point 1: "one made case of a foe before him inside a marks box, enlarged"; point 3: "what it
does not follow is named on the sheet". And the rule of Dec 3, 2026, 11:34 PM MT: a sheet that sets two states
side by side is made by a script that proves the stills differ, read from the DRAWN picture.

Run after `node tests/ui/stills/over3.mjs` (which writes the stills and FACTS.json and writes neither where its
own proof fails):

    python3 tests/ui/stills/over3-sheet.py [<folder of the stills>]

For every pair of stills FACTS.json names (BEFORE and AFTER of each window; the pair with the foe) it
  PROVES, from the files: each still is the file the tool wrote (its sha256); the two are of one size; they
  differ; every pixel in which they differ lies inside a box told to the scene (a pixel of grain allowed).
  A pair that fails a clause is printed as FAIL, the script ends 1 and no sheet is written.
  DRAWS the sheet: a pair a block; in a block BEFORE over AFTER; in a line the still at true size (a pixel a
  pixel: the tool's cut about the row and the knight) and beside it THE PLACE, the box of the pixels in which
  the two differ with a little room, each of its pixels drawn as a square of several.
No number of the game is typed: the figures on the sheet are read from FACTS.json. Needs: pillow, numpy.
"""
import hashlib, io, json, os, sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
STILLS = os.path.join('out', 'work', 'stills', 'screens-3', 'over')
SHEET = "Dusk Knight - O2148 the knight over the marks of the boss's status row - before and after, four windows"
TIMES = 4                # how many pixels of the sheet a side one pixel of the place is drawn as
ROOM = 10                # pixels of room round the box of the differing pixels
GAP, LINE, EDGE = 14, 24, 18
MOST_BYTES = 3_000_000   # no proof over 3 MB
GROUND, INK, DIM = (16, 16, 20), (236, 232, 220), (160, 156, 148)

try:
    FONT = ImageFont.load_default(size=17)
    HEAD = ImageFont.load_default(size=22)
except TypeError:          # an older Pillow has one size only
    FONT = HEAD = ImageFont.load_default()


_PEN = ImageDraw.Draw(Image.new('RGB', (1, 1)))


def span(words, font):
    """How wide a line of words is drawn, in pixels: no line of the sheet is cut at its edge."""
    return int(np.ceil(_PEN.textlength(words, font=font)))


def still(folder, pic):
    path = os.path.join(REPO, pic['file']) if not os.path.isabs(pic['file']) else pic['file']
    if not os.path.exists(path):
        path = os.path.join(folder, os.path.basename(pic['file']))
    data = open(path, 'rb').read()
    if hashlib.sha256(data).hexdigest() != pic['sha256']:
        return None, f"{pic['file']} is not the file the tool wrote (sha256)"
    return Image.open(path).convert('RGB'), None


def prove(what, before, after, pic, grain):
    """The pixels in which the two differ: how many, the box they lie in (in the cut), how many outside the boxes told."""
    if before.size != after.size:
        return None, f'{what}: the two stills are not of one size ({before.size} and {after.size})'
    d = np.abs(np.asarray(before).astype(int) - np.asarray(after).astype(int)).max(axis=2) > 0
    count = int(d.sum())
    if count == 0:
        return None, f'{what}: the two stills differ in no pixel'
    x0, y0 = pic['cut'][0], pic['cut'][1]
    told = np.zeros(d.shape, dtype=bool)
    for b in pic['boxes']:
        left, top = int(np.floor(b['x'] - grain - x0)), int(np.floor(b['y'] - grain - y0))
        right, foot = int(np.ceil(b['x'] + b['w'] + grain - x0)), int(np.ceil(b['y'] + b['h'] + grain - y0))
        told[max(0, top):max(0, foot), max(0, left):max(0, right)] = True
    outside = int((d & ~told).sum())
    if outside > 0:
        return None, f'{what}: {outside} of the {count} differing pixels lie outside the boxes told'
    ys, xs = np.nonzero(d)
    return {'count': count, 'box': (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)}, None


def same(what, before, after):
    """A window where the tool found no stand that differs: PROVED from the files that the two stills are the same in every pixel."""
    if before.size != after.size:
        return f'{what}: the two stills are not of one size ({before.size} and {after.size})'
    count = int((np.abs(np.asarray(before).astype(int) - np.asarray(after).astype(int)).max(axis=2) > 0).sum())
    return None if count == 0 else f'{what}: the tool says no stand differs, and the two stills differ in {count} pixels'


def alone(head, lines, picture):
    """One still alone, with its words: a window in which BEFORE is AFTER in every pixel is not laid side by side."""
    out = Image.new('RGB', (max([picture.width, span(head, HEAD)] + [span(line, FONT) for line in lines]), LINE * (2 + len(lines)) + picture.height + GAP), GROUND)
    draw = ImageDraw.Draw(out)
    draw.text((0, 0), head, font=HEAD, fill=INK)
    y = LINE + 4
    for line in lines:
        draw.text((0, y), line, font=FONT, fill=DIM)
        y += LINE
    draw.text((0, y), 'BEFORE, which is AFTER in every pixel: true size', font=FONT, fill=INK)
    out.paste(picture, (0, y + LINE))
    return out


def place(picture, box):
    x0, y0, x1, y1 = box
    cut = picture.crop((max(0, x0 - ROOM), max(0, y0 - ROOM), min(picture.width, x1 + ROOM), min(picture.height, y1 + ROOM)))
    return cut.resize((cut.width * TIMES, cut.height * TIMES), Image.NEAREST)


def block(head, lines, before, after, box):
    """One pair: its words, then BEFORE and AFTER, each the still at true size and the place beside it."""
    rows = [('BEFORE (no box told to the scene: as the head before the cure draws)', before), ('AFTER (the row\'s boxes told: the knight drawn a second time over the marks)', after)]
    parts = [(word, pic, place(pic, box)) for word, pic in rows]
    width = max([pic.width + GAP + big.width for _, pic, big in parts] + [span(head, HEAD)] + [span(line, FONT) for line in lines] + [span(f'{word}: true size, and the place at {TIMES * 100} percent', FONT) for word, _, _ in parts])
    height = LINE * (1 + len(lines)) + sum(LINE + max(pic.height, big.height) + GAP for _, pic, big in parts)
    out = Image.new('RGB', (width, height), GROUND)
    draw = ImageDraw.Draw(out)
    draw.text((0, 0), head, font=HEAD, fill=INK)
    y = LINE + 4
    for line in lines:
        draw.text((0, y), line, font=FONT, fill=DIM)
        y += LINE
    for word, pic, big in parts:
        draw.text((0, y), f'{word}: true size, and the place at {TIMES * 100} percent', font=FONT, fill=INK)
        y += LINE
        out.paste(pic, (0, y))
        out.paste(big, (pic.width + GAP, y))
        y += max(pic.height, big.height) + GAP
    return out


def main(folder):
    facts = json.load(open(os.path.join(folder, 'FACTS.json'), encoding='utf-8'))
    grain = facts['grainPx']
    blocks, failed, shown_alone = [], 0, 0
    for row in facts['windows']:
        s, pics = row['stood'], row['pictures']
        none = row.get('noneDiffers')
        if none is not None:
            what = row['window']
            before, why = still(folder, pics['before'])
            after, why2 = still(folder, pics['after']) if why is None else (None, None)
            fault = why or why2 or same(what, before, after)
            if fault is not None:
                print(f'FAIL {fault}')
                failed += 1
                continue
            print(f"PROVED {what}: BEFORE and AFTER are the same in every pixel ({none['tried']} of {none['of']} stands drawn by the tool, none differs)")
            head = f"{row['window']} ({row['width']} by {row['height']} px), the bar of kind \"{s['kind']}\": NO STAND DIFFERS"
            lines = [
                f"The measure counts by boxes: his picture's box stands {s['under']:.2f} px under the row's foot, under the place {s['place']} of five, at the deepest of its {row.get('standsInAll', none['of'])} stands here ({none['of']} unlike in kind, place and depth).",
                f"DRAWN, the {none['tried']} deepest stands: no drawn pixel of a mark lies over a drawn pixel of him; BEFORE is AFTER in every pixel of each. PROVED from the two stills of the deepest.",
            ]
            blocks.append(alone(head, lines, before))
            shown_alone += 1
            continue
        pairs = [('before', 'after', False)] + ([('foe-before', 'foe-after', True)] if 'foe-before' in pics else [])
        for first, second, foe in pairs:
            what = f"{row['window']}{', with the foe' if foe else ''}"
            before, why = still(folder, pics[first])
            after, why2 = still(folder, pics[second]) if why is None else (None, None)
            got, why3 = prove(what, before, after, pics[second], grain) if before is not None and after is not None else (None, None)
            fault = why or why2 or why3
            if fault is not None:
                print(f'FAIL {fault}')
                failed += 1
                continue
            print(f"PROVED {what}: BEFORE and AFTER differ in {got['count']} pixels, all inside the boxes told; the place {got['box']} of the cut {pics[second]['cut']}")
            head = f"{row['window']} ({row['width']} by {row['height']} px), the bar of kind \"{s['kind']}\"" + (': THE MADE CASE, a foe just before him' if foe else f": the deepest stand of the measure that differs (the stand {len(row.get('tried', [])) or 1} of {row.get('stands', 1)} unlike in kind, place and depth)")
            lines = [
                f"His picture stands {s['under']:.2f} px under the row's foot, under the place {s['place']} of five; at the lock he stood {s['fromLeft']:.2f} L from the left wall and {s['fromTop']:.2f} L from the top wall.",
                f"{len(pics[second]['boxes'])} boxes told. PROVED from the stills: they differ in {got['count']} pixels, every one inside a box told.",
            ]
            if foe:
                m = row['measures']
                was, now = m['beforeAgainstFoeBefore'], m['afterAgainstFoeAfter']
                inside_was, inside_now = was['count'] - was['outside'], now['count'] - now['outside']
                seen = "fewer AFTER: inside a mark's box he lies under the knight's second picture" if inside_now < inside_was else 'NOT fewer AFTER: this made case shows no foe under his second picture'
                f = pics[second]['foe']
                tries = row.get('foeTries', [])
                lines.append(f"The foe ({f['body']}, {f['form']}; {f['aside']} of the knight's body aside, {f['down']} of it down the picture) shows in {inside_was} pixels inside the boxes told BEFORE and in {inside_now} AFTER; {seen}.")
                lines.append(f"The tool tried {len(tries)} bodies and places in their order and took this one; {sum(1 for t in tries if t['insideBefore'] > 0)} of them showed inside a box told BEFORE.")
            blocks.append(block(head, lines, before, after, got['box']))
    if failed > 0 or len(blocks) == shown_alone:
        print(f'NO SHEET: {failed} pair(s) failed' if failed > 0 else 'NO SHEET: FACTS.json names no pair that differs')
        return 1
    foot = [
        'A MADE CASE OF THE TOOL, NO RIDE OF THE RULES: the field is the measure\'s (a fight laid by hand on the walled map, the knight stood at the top of the ring\'s floor);',
        'the bar is bound for the data\'s first fight of its kind with ALL FIVE MARKS shown by hand. A working look, Brandon\'s to refuse at a play review.',
        'THE COST, taken by the lead (sh3bs (2), sh3bt (1)): a mark of the boss is hidden where the knight stands on it; a foe before him inside a mark\'s box lies under his second picture.',
        'NOT FOLLOWED by his second picture (src/scenes/level/view.ts): the picture before a cut under Reduce motion, which fades under it; a stand-in knight laid by shapes alone.',
        'NOT SHOWN on this sheet (STATED): his states of a hit, the gold after a rise, the fall. The second picture copies what the scene laid for him in that same drawing.',
        f"Drawn by {facts['browser']}, {facts['drawing']}. Text size 100. Made by tests/ui/stills/over3.mjs and over3-sheet.py.",
    ]
    width = max([b.width for b in blocks] + [span(line, FONT) for line in foot]) + EDGE * 2
    height = EDGE * 2 + sum(b.height + GAP for b in blocks) + LINE * len(foot)
    sheet = Image.new('RGB', (width, height), GROUND)
    y = EDGE
    for b in blocks:
        sheet.paste(b, (EDGE, y))
        y += b.height + GAP
    draw = ImageDraw.Draw(sheet)
    for line in foot:
        draw.text((EDGE, y), line, font=FONT, fill=DIM)
        y += LINE
    # The sheet as a PNG where that is not too heavy; else the same sheet as a JPEG of high quality, said by its name's ending.
    held = io.BytesIO()
    sheet.save(held, format='PNG', optimize=True)
    ending = 'png'
    if held.tell() > MOST_BYTES:
        held = io.BytesIO()
        sheet.save(held, format='JPEG', quality=92, subsampling=0)
        ending = 'jpg'
    if held.tell() > MOST_BYTES:
        print(f'NO SHEET: it weighs {held.tell()} B, over the {MOST_BYTES} B a proof may weigh')
        return 1
    path = os.path.join(folder, f'{SHEET}.{ending}')
    with open(path, 'wb') as f:
        f.write(held.getvalue())
    print(f'{path}: {sheet.width} by {sheet.height} px, {held.tell()} B')
    return 0


if __name__ == '__main__':
    sys.exit(main(os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(REPO, STILLS)))
