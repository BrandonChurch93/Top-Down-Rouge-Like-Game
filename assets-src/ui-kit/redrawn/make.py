#!/usr/bin/env python3
"""The kit's pictures painted again larger: for every row of trim/asked.json `redrawn` (the plan, written by
pipeline/art/ui_kit.trim.mjs from the game's own composer), a file of the same name in this folder, made of
the kept take the plan names, and for a track with a well the mask of its well, read on the made file.

    python3 assets-src/ui-kit/redrawn/make.py            writes the pictures, the masks and redrawn.json
    python3 assets-src/ui-kit/redrawn/make.py --check    writes nothing; exit 1 when a file or redrawn.json is
                                                         not what the plan, the takes and the record give now

THE ORDER (the lead, Dec 5, 2026, 5:03 AM MT, (a)): "redraw the five met at the page's own Text size
(icon.castle, icon.crossed_swords, icon.coin, bar.groove.track with its well mask, bar.escape.track), each at
its widest judged draw and no wider. The same design: silhouette, colours, light from the same side; a player
must not tell the new from the old but by its sharpness."

WHAT IS DONE TO A TAKE, in this order, and nothing else. No size is worked out here: every one is the plan's.
(1) ITS INSIDE IS SET WHOLE, as pieces/make.py sets it: the tool leaves the inside of a shape at an alpha of 250
    to 254 (MEASURED, RECIPE.md), and a pixel that near whole is made whole.
(2) It is cut to its drawn box.
(3) A WHOLE PICTURE (an icon) is reduced once to the plan's size (Lanczos, on colour times alpha), its width
    and its height each by its own factor: the made picture has the record's proportions to the px, so the page
    lays it in the box it laid the record's in and no letter beside it moves. `stretch` says how far the take's
    own proportions were from the record's (its width over its height, against the record's).
(4) A PLATE (a track: two caps and a run) is reduced once, each block between two cut lines by itself, as
    trim/make.py makes a trim: the record's cut lines are laid on the take at the take's own scale (its height
    over the record's), so a cap of the take is reduced whole and in proportion to the plan's cap, and the run
    between the caps to the plan's run. A run is one section along its length: made a little longer or shorter
    it is the same run.
(5) A PLATE'S COLOURS ARE SET TO THE RECORD'S (`tone`; MY PICK, said to the lead with the sheet). MEASURED on the
    takes (RECIPE.md, KIT 34): the tool painted the groove's gold deeper and its floor darker than the record's
    (the mean of the shape 25 of 255 darker in every channel), which a player would tell from the old at a
    glance. So ONE rule of colour is laid on the whole made plate: the made plate is laid on the record's
    (reduced to its size), and the straight rule (each channel of the record a sum of the made plate's three
    channels and a constant) that comes nearest the record's over every pixel both hold whole is found by least
    squares; its twelve numbers stand in the index (`tone.rule`), with how far the two stood apart before and
    after (`off_before`, `off_after`). The shapes, the edges and the sharpness are the take's; one rule for
    every pixel makes no grain and moves no edge; no alpha is touched. (Tried first and thrown away, SEEN: each
    pixel given the record's colour of its own place in the order from dark to light: it laid the record's
    grain into the made floor as specks.) An icon is left as painted: the means of the three icons stand
    within 7 of 255 of the record's in every channel (MEASURED, the same section).
(6) THE MASK OF A TRACK'S WELL is read on the made picture by the record's own measure, the method
    wells/make.py reads the record's tracks by (the same text, by the blob wells.json names), and with that
    script's own rules (the one piece that holds the middle; a hole one row deep closed). Its bounds are the
    row's `well`.
(7) A SHORT OUTERMOST ROW IS CUT from the mask of the tracks `SHORT_ROW` names and of no other (KIT 87; the lead's
    yes of Dec 6, 2026, 3:14 PM MT on the sixth reader's E3: "a picture, red first"), by the rule wells/make.py
    cuts the record's XP and boss tracks by (its head, A THIRD THING; the lead's rulings of Dec 4, 2026). Why, on
    bar.escape.track painted for 1651 x 104: its row 15 is a soft row between the rim's gold and the floor's
    dark; the measure reads a few px of it as well, the closing of holes one row deep makes a run of them from
    column 93 to 1587, and the row under it begins at column 58. The rim's picture (rims/make.py: the track with
    the well cut clear) then kept row 15 over 35 columns alone, and a fill covered the row beside them: a piece
    of rim one row low at the left end of the fill. With the row cut the well begins on the row under it, whole
    from end to end, and the soft row is the rim's all along. The table is this script's own and not
    wells/make.py's: the record's picture of the same track holds no such row, and the script stops where a
    named row is not short.
    KIT 90, the same at the foot of bar.groove.track painted for its larger size: the well's last row was a piece
    of 16 px under a whole row of 1,172 (it stepped in 1,156 px, both ends together; the first row steps in 2):
    the rim kept a one-row gap of 16 px in its lower inner edge. With `last` named the well ends on the whole
    row over it.
(8) A LONG PLATE WITH A SHORT RUN (KIT 165; a row of the plan with `short`, pipeline/art/ui_kit.trim.mjs
    `REDRAW_SHORT`): the plan gives its caps and its height at the widest judged draw and its run the few px
    `short` says, the painter stretching a run along every box. Its take was painted of the record's plate with
    its run made `take_run` px long, so (4) lays it as it lays any plate: the caps from the take's two ends at the
    take's own scale, what lies between them reduced to the plan's run. Two things are read otherwise, for such a
    row alone: `stretch` is the take's width over its height against THE PICTURE PASSED IN (the record's caps and
    `take_run` px of run between them, over the record's height); and where the made plate is laid on the
    record's (`tone`, `same`), it is laid BLOCK FOR BLOCK, each cap reduced onto the record's cap and the short
    run drawn out along the record's run, as the painter draws it. A block of the take is never enlarged.

BY CODE (KIT 136; the lead's mail kt44 of Dec 10, 2026, 11:09 AM MT: "take the next open row of the kit ... among
them the light icons of the spent tools under O1401"): A ROW OF THE PLAN WITH NO TAKE (`by_code`,
pipeline/art/ui_kit.trim.mjs `ENLARGE`) IS MADE OF THE RECORD'S OWN PICTURE AND OF NOTHING ELSE. NOTHING IS
GENERATED. It is for a flat shape of one ink (the hand's three tools: Reroll, Hold, Banish), whose whole design is
its edge, and the record's picture holds that edge to a part of a px in the soft px along it. In this order:
(a) the record's whole canvas is enlarged once to the plan's size (Lanczos; its colour and its alpha each by
    itself, the clear px given the mean colour of the whole ones first, so that no colour of a clear px is drawn
    into the edge); nothing is cut away, so the made picture lies canvas on canvas with the record's (`box` is the
    record's canvas, `stretch` 1);
(b) THE EDGE IS BROUGHT BACK TO THE RECORD'S SHARPNESS: an enlarged edge is as many times softer as it was
    enlarged, so the alpha is steepened about its half (alpha' = 1/2 + (alpha - 1/2) x gain, held to 0 and 1) by
    the LEAST gain at which the made picture holds no more soft px (neither clear nor whole: over `DRAWN`, under
    `WHOLE`) than the record's times the scale of its height. A shape enlarged and left soft holds the square of
    the scale as many soft px; one whose edge is as sharp, px for px, as the record's holds the scale as many.
    The gain is found by halving between `GAIN` (1, nothing steepened, and its upper bound) `HALVINGS` times, and
    stands in the index (`gain`) with the soft px of the record's and of the made picture (`soft`);
(c) no colour is touched after (a): the made picture's colours are the record's own.
The edge moves nowhere by this: a steepening about the half leaves the line of the half alpha where the enlarged
record's lay. A PICK OF MINE, said with the rev: by code and not by a take, because a take of a line icon is told
from the old by the width of its stroke (four takes of the close icon, RECIPE.md) and this is not.

The record's file is read and never written. Needs Pillow and numpy. Reads no clock and no random number: the
same sources give the same pixels.
"""
import hashlib
import importlib.util
import io
import json
import os
import subprocess
import sys

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.dirname(HERE)
ROOT = os.path.dirname(os.path.dirname(SRC))
FOLDER = 'redrawn'
ASKED = os.path.join(SRC, 'trim', 'asked.json')
INDEX = 'redrawn.json'
# The tracks painted again whose mask loses a short outermost row, each with the row (`first`, the topmost row of
# the well; `last`, the bottommost). See the head, (7).
SHORT_ROW = {'bar.escape.track': 'first', 'bar.groove.track': 'last'}
# An alpha this high is whole: the tool's inside is 250 to 254 (pieces/make.py, the same word).
WHOLE = 250
# A pixel fainter than this is not drawn: the drawn box is cut by it (pieces/make.py, the same word).
DRAWN = 8
# A pixel at least this strong is of the shape, where two shapes are laid on each other (`same`).
HALF = 128
# The steps of a channel: a value is one of this many.
STEPS = 256
# The rule of colour is held to this many places, so that the index says the rule that was laid.
PLACES = 6
# BY CODE: the gain that steepens an enlarged edge is sought between these two (1: nothing steepened), by this many
# halvings; it is held to PLACES places in the index. Figures of this script, of no size of the game.
GAIN = (1.0, 8.0)
HALVINGS = 12
NOTE = ('Written by `python3 assets-src/ui-kit/redrawn/make.py`; never by hand. Every picture of trim/asked.json `redrawn` painted '
        'again larger: `file` in this folder with its sha256, made of the kept take `take` (the tool\'s file, untouched) for the '
        'record\'s picture `of` (untouched). `box`: the drawn box of the take, in its px. `stretch`: the take\'s width over its '
        'height against the record\'s. `tone`: where the made picture\'s colours were set to the record\'s, the one rule laid on '
        'every pixel (`rule`: for each channel of the record, the weights of the made picture\'s red, green and blue and a '
        'constant), the mean of the shape before and after and the record\'s, and the mean difference from the record before '
        'and after, of 255. `same`: how near the made picture stands to the record\'s, laid on it at the record\'s size: `shape`, '
        'the px both draw over the px either draws; `colour`, the mean difference of a channel where both are whole, of 255. `mask`: the well of a track, read on the made picture by the record\'s '
        'measure (wells/wells.json `measure`), with its bounds. `rows` are the numbers of each row that draws the picture, in the '
        'made file\'s px. A row with no `take` (`by_code`) is made of the record\'s own picture by code and of nothing else: `gain`, how far its '
        'enlarged edge was steepened about its half; `soft`, the px neither clear nor whole of the record\'s and of the made picture. '
        'A plate with `short` is painted again with a short run: its caps and its height at its draw, its run `short` px; `take_run`, the px '
        'of the record\'s run its take was painted of; its `stretch` is against that picture, and it is laid on the record\'s block for block. '
        'The rest is the plan\'s own (pipeline/art/ui_kit.trim.mjs).')


def sha256(b):
    return hashlib.sha256(b).hexdigest()


def encode(img):
    out = io.BytesIO()
    img.save(out, format='PNG', optimize=False, compress_level=9)
    return out.getvalue()


def pixels(b):
    return np.asarray(Image.open(io.BytesIO(b)).convert('RGBA'))


def wells_script():
    """assets-src/ui-kit/wells/make.py, loaded as it stands: the measure and the kit's rules of a mask are its own."""
    spec = importlib.util.spec_from_file_location('ui_kit_wells', os.path.join(SRC, 'wells', 'make.py'))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


def measure(wells):
    """The record's measure, by the blob wells.json names: the same text the record's tracks were read by."""
    held = json.load(open(os.path.join(SRC, 'wells', wells.INDEX), encoding='utf8'))['measure']
    whole = subprocess.run(['git', '-C', ROOT, 'cat-file', 'blob', held['blob']], check=True, capture_output=True).stdout.decode('utf8')
    lines = whole.split('\n')
    text = '\n'.join(lines[held['lines'][0] - 1:held['lines'][1]]).rstrip() + '\n'
    if sha256(text.encode('utf8')) != held['sha256']:
        raise SystemExit(f'{wells.MEASURE}: blob {held["blob"]} is not the text wells/{wells.INDEX} holds (sha256)')
    return wells.measure_of(text), held


def reduced(block, size):
    return block if block.size == tuple(size) else block.convert('RGBa').resize(tuple(size), Image.LANCZOS).convert('RGBA')


def laid_on(made, record, xs=None):
    """The made picture at the record's size, as the game would have drawn it there. With no lines: reduced whole.
    With the plan's lines (a plate with a short run, the head, (8)): block for block, each block between two cut
    lines onto the record's block, so its caps lie on the record's caps and its short run is drawn out along
    the record's run."""
    if xs is None:
        return made.convert('RGBa').resize(record.size, Image.LANCZOS).convert('RGBA')
    out = Image.new('RGBA', record.size, (0, 0, 0, 0))
    for i in range(len(xs) - 1):
        block = made.crop((xs[i][1], 0, xs[i + 1][1], made.height))
        out.paste(block.convert('RGBa').resize((xs[i + 1][0] - xs[i][0], record.height), Image.LANCZOS).convert('RGBA'), (xs[i][0], 0))
    return out


def toned(made, record, xs=None):
    """The made picture's colours set to the record's by ONE rule for the whole picture: the made picture is laid
    on the record's (reduced to its size, as the game would have drawn it there), and the one straight rule of
    colour (each channel of the record a sum of the three channels of the made picture and a constant) that
    comes nearest the record's over every pixel both hold whole is found by least squares and laid on the made
    picture at its full size. One rule for every pixel: nothing is sharpened, blurred or moved, no grain is
    made, no alpha is touched. -> (the picture, the rule's twelve numbers, the mean difference from the record
    before and after, over the pixels compared, of 255)"""
    small = np.asarray(laid_on(made, record, xs)).astype(float)
    r = np.asarray(record).astype(float)
    both = (small[..., 3] >= WHOLE) & (r[..., 3] >= WHOLE)
    x = np.concatenate([small[both][:, :3], np.ones((int(both.sum()), 1))], axis=1)
    rule, *_ = np.linalg.lstsq(x, r[both][:, :3], rcond=None)
    rule = np.round(rule, PLACES)
    a = np.asarray(made).copy()
    there = a[..., 3] > 0
    full = np.concatenate([a[..., :3].astype(float), np.ones(a.shape[:2] + (1,))], axis=2) @ rule
    a[..., :3] = np.where(there[..., None], np.rint(full).clip(0, STEPS - 1).astype('uint8'), a[..., :3])
    before = float(np.abs(small[both][:, :3] - r[both][:, :3]).mean())
    after = float(np.abs((x @ rule).clip(0, STEPS - 1) - r[both][:, :3]).mean())
    return Image.fromarray(a, 'RGBA'), rule.T.tolist(), round(before, 2), round(after, 2)


def same_of(made, record, xs=None):
    """How near the made picture stands to the record's, laid on it at the record's size (reduced as the game
    would have drawn it there): `shape`, the px both draw over the px either draws (1 is one silhouette);
    `colour`, the mean difference of a channel over the px both hold whole, of 255."""
    small = np.asarray(laid_on(made, record, xs)).astype(float)
    r = np.asarray(record).astype(float)
    a, b = small[..., 3] >= HALF, r[..., 3] >= HALF
    both = (small[..., 3] >= WHOLE) & (r[..., 3] >= WHOLE)
    return {'shape': round(float((a & b).sum() / max(1, (a | b).sum())), 4), 'colour': round(float(np.abs(small[both][:, :3] - r[both][:, :3]).mean()), 2)}


def soft_of(alpha):
    """The soft px of a shape: neither clear nor whole (over DRAWN, under WHOLE). They lie along its edge."""
    return int(((alpha > DRAWN) & (alpha < WHOLE)).sum())


def enlarged(record, size):
    """The record's own picture made larger by code (the head, BY CODE). -> (the picture, the gain laid on its
    alpha, the soft px of the record's, the soft px of the made picture)"""
    r = np.asarray(record).astype(float)
    alpha = r[..., 3]
    whole = alpha >= WHOLE
    if not whole.any():
        raise SystemExit('a picture made larger by code holds no whole px: no flat shape')
    rgb = r[..., :3].copy()
    rgb[alpha == 0] = r[whole][:, :3].mean(axis=0)
    def up(channel):
        return np.asarray(Image.fromarray(channel.astype('float32'), 'F').resize(tuple(size), Image.LANCZOS)).astype(float)
    colour = [np.rint(up(rgb[..., i])).clip(0, STEPS - 1) for i in range(3)]
    wide = up(alpha / (STEPS - 1))
    was = soft_of(alpha)
    most = was * (size[1] / record.size[1])
    def at(gain):
        made = np.rint((0.5 + (wide - 0.5) * gain).clip(0, 1) * (STEPS - 1))
        return made, soft_of(made)
    low, high = GAIN
    if at(high)[1] > most:
        raise SystemExit(f'a gain of {high} leaves {at(high)[1]} soft px, over the record\'s {was} times its scale: no flat shape of one edge')
    if at(low)[1] <= most:
        high = low
    else:
        for _ in range(HALVINGS):
            mid = (low + high) / 2
            if at(mid)[1] <= most:
                high = mid
            else:
                low = mid
    gain = round(high, PLACES)
    made, now = at(gain)
    return Image.fromarray(np.dstack(colour + [made]).astype('uint8'), 'RGBA'), gain, was, now


def mean_of(img):
    a = np.asarray(img)
    there = a[..., 3] > DRAWN
    return [round(float(v), 1) for v in a[there][:, :3].mean(axis=0)]


def make(encoded=True):
    """The made pictures, the masks and their index. `encoded` False (a check) makes the pixels and not the files'
    bytes: a check holds the files on disk to the pixels made now (as trim/make.py)."""
    asked = json.load(open(ASKED, encoding='utf8')).get('redrawn', {})
    kit = json.load(open(os.path.join(SRC, 'kit.json'), encoding='utf8'))['rows']
    wells = wells_script()
    Tool, held = measure(wells)
    rows, files = {}, {}
    for out in sorted(asked):
        a = asked[out]
        if ('take' in a) == ('by_code' in a):
            raise SystemExit(f'{out}: a row of the plan is made of a take or by code, one of the two')
        raw = open(os.path.join(SRC, a['take']), 'rb').read() if 'take' in a else None
        if raw is not None and sha256(raw) != a['take_sha256']:
            raise SystemExit(f'{out}: {a["take"]} is not the file trim/asked.json holds (sha256: run pipeline/art/ui_kit.trim.mjs)')
        of = open(os.path.join(ROOT, a['of']), 'rb').read()
        if sha256(of) != a['of_sha256']:
            raise SystemExit(f'{out}: {a["of"]} is not the file trim/asked.json holds (sha256: run pipeline/art/ui_kit.trim.mjs)')
        record = Image.open(io.BytesIO(of)).convert('RGBA')
        if list(record.size) != a['from']:
            raise SystemExit(f'{out}: {a["of"]} is {record.size[0]} x {record.size[1]}, the plan says {a["from"][0]} x {a["from"][1]}')
        xs, ys = a['x'], a['y']
        if xs[0] != [0, 0] or ys[0] != [0, 0] or xs[-1][0] != record.size[0] or ys[-1][0] != record.size[1] or [xs[-1][1], ys[-1][1]] != a['size']:
            raise SystemExit(f'{out}: the plan\'s lines do not span the record\'s picture and the made size')
        if len(ys) != 2:
            raise SystemExit(f'{out}: the plan cuts it across its height: a whole picture or a plate is painted again, no frame')
        if raw is None:
            # BY CODE (the head): a whole picture of the record's own, no take.
            if len(xs) != 2 or any(isinstance(kit.get(n, {}).get('well'), list) for n in a['rows']):
                raise SystemExit(f'{out}: made larger by code, and the plan cuts it or a row of it has a well: a whole flat picture is made so')
            made, gain, was, now = enlarged(record, a['size'])
            row = dict(a)
            row['box'] = [0, 0, record.size[0], record.size[1]]
            row['stretch'] = 1
            row['gain'] = gain
            row['soft'] = {'record': was, 'made': now}
            row['same'] = same_of(made, record)
            file = f'{FOLDER}/{os.path.basename(out)}'
            data = encode(made) if encoded else None
            if encoded and not np.array_equal(pixels(data), np.asarray(made)):
                raise SystemExit(f'{file}: the file read back is not the picture made')
            files[file] = (data, np.asarray(made))
            row['file'] = file
            row['sha256'] = sha256(data) if encoded else None
            rows[out] = row
            continue
        take = Image.open(io.BytesIO(raw)).convert('RGBA')
        alpha = take.getchannel('A').point(lambda v: 255 if v >= WHOLE else v)
        take.putalpha(alpha)
        box = alpha.point(lambda v: 255 if v > DRAWN else 0).getbbox()
        take = take.crop(box)
        # A long plate with a short run (the head, (8)).
        short = 'short' in a
        if short and (len(xs) != 4 or xs[2][1] - xs[1][1] != a['short'] or 'take_run' not in a):
            raise SystemExit(f'{out}: a short run, and the plan is not two caps with a run of {a["short"]} px between them, or names no run of its take')
        if take.width < a['size'][0] or take.height < a['size'][1]:
            raise SystemExit(f'{out}: the take holds {take.width} x {take.height} px of it, fewer than the plan\'s {a["size"][0]} x {a["size"][1]}: nothing is enlarged')
        W, H = record.size
        # The record's cut lines on the take, at the take's own scale (its height over the record's); the last is the take's width.
        k = take.height / H
        if len(xs) == 2:
            on_take = [0, take.width]
        elif len(xs) == 4:
            # (The right cap is laid from the take's right end.)
            on_take = [0, round(xs[1][0] * k), take.width - round((W - xs[2][0]) * k), take.width]
        else:
            raise SystemExit(f'{out}: the plan cuts it in {len(xs) - 1} blocks: a whole picture or a plate of two caps and a run is painted again')
        made = Image.new('RGBA', tuple(a['size']), (0, 0, 0, 0))
        for i in range(len(xs) - 1):
            block = take.crop((on_take[i], 0, on_take[i + 1], take.height))
            size = (xs[i + 1][1] - xs[i][1], a['size'][1])
            if block.width < 1 or size[0] < 1:
                raise SystemExit(f'{out}: a block of {block.width} px of the take for {size[0]} px: the plan leaves it no px')
            if short and block.width < size[0]:
                raise SystemExit(f'{out}: a block of {block.width} px of the take for {size[0]} px of a plate with a short run: nothing is enlarged')
            made.paste(reduced(block, size), (xs[i][1], 0))
        name = os.path.basename(out)
        row = dict(a)
        row['box'] = list(box)
        row['stretch'] = round((take.width / take.height) / ((xs[1][0] + a['take_run'] + W - xs[2][0] if short else W) / H), 4)
        plate = len(xs) > 2
        on_record = xs if short else None
        if plate:
            before = mean_of(made)
            made, rule, off, near = toned(made, record, on_record)
            row['tone'] = {'rule': rule, 'before': before, 'after': mean_of(made), 'record': mean_of(record), 'off_before': off, 'off_after': near}
        row['same'] = same_of(made, record, on_record)
        file = f'{FOLDER}/{name}'
        data = encode(made) if encoded else None
        if encoded and not np.array_equal(pixels(data), np.asarray(made)):
            raise SystemExit(f'{file}: the file read back is not the picture made')
        files[file] = (data, np.asarray(made))
        row['file'] = file
        row['sha256'] = sha256(data) if encoded else None
        # The mask of a track's well, read on the made picture by the record's measure.
        tracks = [n for n in a['rows'] if isinstance(kit.get(n, {}).get('well'), list)]
        if tracks:
            if len(tracks) != 1 or not plate:
                raise SystemExit(f'{out}: {len(tracks)} rows with a well draw it: one track is read')
            track = tracks[0]
            caps = a['rows'][track]['caps']
            mask, well, own, dropped, closed, cut = wells.read_well(Tool, track, {'kind': 'plate', 'caps': caps}, made, SHORT_ROW)
            png = wells.png_of(mask)
            mask_file = f'{FOLDER}/{track}.well.png'
            files[mask_file] = (png, pixels(png))
            row['mask'] = {'file': mask_file, 'sha256': sha256(png), 'size': [int(mask.shape[1]), int(mask.shape[0])], 'measure': held, 'measure_well': well, 'well': own,
                           'dropped_px': dropped, 'closed_px': closed, 'cut_px': cut}
            row['rows'] = {**a['rows'], track: {**a['rows'][track], 'well': own}}
        rows[out] = row
    return {'note': NOTE, 'rows': rows}, files


def main(argv):
    check = '--check' in argv
    index, files = make(encoded=not check)
    index_path = os.path.join(HERE, INDEX)
    if check:
        faults = []
        held = json.load(open(index_path, encoding='utf8')) if os.path.exists(index_path) else None
        if held is None:
            faults.append(f'{FOLDER}/{INDEX} is not there')
        else:
            # The files' own bytes may differ from one build of the encoder to another; their pixels may not.
            def bare(i):
                i = json.loads(json.dumps(i))
                for r in i['rows'].values():
                    r.pop('sha256', None)
                    r.get('mask', {}).pop('sha256', None)
                return i
            if bare(held) != bare(index):
                faults.append(f'{FOLDER}/{INDEX} is not what the plan, the takes and the record give now')
            for r in held['rows'].values():
                for one in [r, r.get('mask')]:
                    if one is None:
                        continue
                    path = os.path.join(SRC, one['file'])
                    if not os.path.exists(path):
                        faults.append(f'{one["file"]} is not there')
                        continue
                    data = open(path, 'rb').read()
                    if sha256(data) != one['sha256']:
                        faults.append(f'{one["file"]} is not the file {FOLDER}/{INDEX} holds (sha256)')
                    if one['file'] not in files or not np.array_equal(pixels(data), files[one['file']][1]):
                        faults.append(f'{one["file"]} is not the picture the plan gives now, pixel for pixel')
        for f in sorted(f'{FOLDER}/{n}' for n in os.listdir(HERE) if n.lower().endswith(('.png', '.webp'))):
            if f not in files:
                faults.append(f'{f} is a picture of this folder the plan does not ask')
        for f in faults:
            print(f'redrawn: {f}')
        if faults:
            return 1
    else:
        for n in os.listdir(HERE):
            if n.lower().endswith(('.png', '.webp')) and f'{FOLDER}/{n}' not in files:
                os.remove(os.path.join(HERE, n))
        for f, (data, _) in files.items():
            with open(os.path.join(SRC, f), 'wb') as o:
                o.write(data)
        with open(index_path, 'w', encoding='utf8') as o:
            o.write(json.dumps(index, indent=2) + '\n')
    for out, r in index['rows'].items():
        if 'take' not in r:
            print(f'redrawn: {out} {r["from"][0]} x {r["from"][1]} made larger by code at {r["size"][0]} x {r["size"][1]} of {r["of"]} (its edge steepened by {r["gain"]}: {r["soft"]["record"]} soft px in the record\'s, {r["soft"]["made"]} in the made picture; laid on the record\'s: shape {r["same"]["shape"]}, colour {r["same"]["colour"]} of 255)')
            continue
        print(f'redrawn: {out} {r["from"][0]} x {r["from"][1]} painted again at {r["size"][0]} x {r["size"][1]} from {r["take"]} (its box {r["box"]}, its proportions {r["stretch"]} of {"the picture passed in, a run of " + str(r["take_run"]) + " px; its run " + str(r["short"]) + " px" if "short" in r else "the record\'s"})'
              + (f', its colours set to the record\'s (mean {r["tone"]["before"]} to {r["tone"]["after"]}, the record\'s {r["tone"]["record"]}; off the record by {r["tone"]["off_before"]} before, {r["tone"]["off_after"]} after)' if 'tone' in r else '')
              + (f', its well {r["mask"]["well"]}' + (f', {r["mask"]["closed_px"]} px of holes closed' if r['mask']['closed_px'] else '') + (f', {r["mask"]["dropped_px"]} px dropped' if r['mask']['dropped_px'] else '') if 'mask' in r else ''))
    print(f'redrawn: {len(index["rows"])} pictures' + (', whole' if check else ''))
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
