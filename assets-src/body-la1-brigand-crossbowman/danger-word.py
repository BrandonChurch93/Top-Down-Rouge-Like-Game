#!/usr/bin/env python3
"""THE QUARREL'S BOX ON EACH FRAME OF part.json, for the body test at the game's cut size.

  python3 assets-src/body-la1-brigand-crossbowman/danger-word.py                    writes this folder's part.json
  python3 assets-src/body-la1-brigand-crossbowman/danger-word.py <a folder>         writes that folder's (the tougher form's)
  python3 assets-src/body-la1-brigand-crossbowman/danger-word.py --check [<a folder>]
                                                                                     writes nothing; ends with 1 where
                                                                                     part.json is not what it would write

WHY (the keeper's row O3229; the bodies' builder's line of Dec 12, 2026, 2:13 AM MT; the sheets' builder's words of
2:18 and 2:25 AM MT): the body test (game-plan/GAME-PLAN-settings.md, the line `Body test, the one measure`) is measured
and cured at the game's cut size by the sheets' builder's packer, on every part whose part.json says `dangerTest`. The
Crossbowman's quarrel is the danger source his card names: the lead ruled on Dec 4, 2026, 9:32 AM MT that it stays
crimson and is the only crimson on him (RECIPE.md, `The plan's lines`, THE QUARREL), and the plan's point (a) of the
body test leaves such a part out by its box. A recolour at the cut that knew no box would take the crimson off the one
part ruled to keep it. So each frame whose key carries the quarrel names the quarrel's box.

THE FORM is the sheets' builder's, and nothing of it is a pick of mine: on the frame's row
    "dangerExclude": [[x0, y0, x1, y1]]
a LIST of boxes; left, top, right, bottom in the pixels of the frame's own picture (the PNG its `file` names) before
the packer's trim and scale; right and bottom NOT included; whole numbers, inside the picture; ABSENT where the key
carries no quarrel. He refuses the word on a part that does not say `dangerTest`, and so does this script.

WHERE THE BOX COMES FROM: keys/quarrel.json of the SAME folder (made by quarrel.py on the key at its cut size), each
key's `after.box`, where its `quarrel` is `on`. That box is of the same convention (look-sheet.py, `danger_of`: the
right and the bottom are one past the last pixel). The frame's picture (baked/) is the key with its edge laid in, on
the same canvas: the script stops where the two pictures are not of one size, where a key is on with no box, where a
box leaves the picture, or where quarrel.json says a key does not pass.

THE TOUGHER FORM: its make.py lays the regular's part.json down again under its own name, the regular's boxes with
it. They are NOT its boxes (its keys are other takes). After make.py and the bake, run this script on the tougher's
folder; tests/world/rider/danger-word.test.ts is red until then.

IT RUNS LAST: after derive.py (a regular) or make.py (a tougher form), and after assets-src/body-common/bake.py
--again, which loses no word but lays each frame's `of` down after the box. This script writes the box as the
frame's last word, so part.json's bytes are one thing whatever ran before it.

It reads and writes one part.json and nothing else: no picture is made or changed.
"""
import json, os, struct, sys

HERE = os.path.dirname(os.path.abspath(__file__))
WORD, BOXES = 'dangerTest', 'dangerExclude'
RECORD = os.path.join('keys', 'quarrel.json')


def stop(msg):
    raise SystemExit(f'danger-word.py: {msg}')


def png_size(path):
    """Width and height out of the PNG's own header (no picture is opened whole)."""
    with open(path, 'rb') as f:
        head = f.read(24)
    if head[:8] != b'\x89PNG\r\n\x1a\n' or head[12:16] != b'IHDR':
        stop(f'{path} is not a PNG')
    return struct.unpack('>II', head[16:24])


def made(folder):
    """part.json's text as this script would write it, and how many frames name a box."""
    part_path = os.path.join(folder, 'part.json')
    part = json.load(open(part_path, encoding='utf8'))
    if part.get(WORD) is not True:
        stop(f'{part_path} does not say "{WORD}": true; the sheets\' builder refuses a box on such a part')
    if not os.path.isfile(os.path.join(folder, RECORD)):
        stop(f'{folder} holds no {RECORD}: its keys carry no quarrel, and its frames name no box')
    record = json.load(open(os.path.join(folder, RECORD), encoding='utf8'))['keys']
    names = [frame['name'] for frame in part['frames']]
    if sorted(names) != sorted(record):
        stop(f'{folder}: the frames of part.json and the keys of {RECORD} are not the same names: {sorted(set(names) ^ set(record))}')
    count = 0
    for frame in part['frames']:
        if 'sheet' in frame:
            stop(f'{folder}: the frame {frame["name"]} is a sheet of cells; the sheets\' builder refuses a box there')
        key = record[frame['name']]
        if not key['passes']:
            stop(f'{folder}: {RECORD} says the key {frame["name"]} does not pass; cure the key first (quarrel.py)')
        frame.pop(BOXES, None)
        if key['quarrel'] != 'on':
            continue
        box = key['after']['box']
        if not box:
            stop(f'{folder}: the key {frame["name"]} carries the quarrel and {RECORD} names no box for it')
        size = png_size(os.path.join(folder, frame['file']))
        if size != png_size(os.path.join(folder, 'keys', frame['name'] + '.png')):
            stop(f'{folder}: {frame["file"]} and keys/{frame["name"]}.png are not of one size; the box was measured on the key')
        x0, y0, x1, y1 = box
        if not (all(isinstance(v, int) for v in box) and 0 <= x0 < x1 <= size[0] and 0 <= y0 < y1 <= size[1]):
            stop(f'{folder}: the box {box} of {frame["name"]} is not whole numbers inside its picture of {size[0]}x{size[1]}')
        frame[BOXES] = [[x0, y0, x1, y1]]
        count += 1
    return part_path, json.dumps(part, indent=2) + '\n', count


def main():
    args = sys.argv[1:]
    check = '--check' in args
    rest = [a for a in args if a != '--check']
    if len(rest) > 1:
        stop('one folder at most')
    folder = os.path.abspath(rest[0]) if rest else HERE
    path, text, count = made(folder)
    same = open(path, encoding='utf8').read() == text
    where = os.path.relpath(path, os.path.join(HERE, '..', '..'))
    if check:
        print(f'{where}: {count} frames name the quarrel\'s box; {"as written" if same else "NOT as this script would write it"}')
        sys.exit(0 if same else 1)
    if not same:
        with open(path, 'w', encoding='utf8') as f:
            f.write(text)
    print(f'{where}: {count} frames name the quarrel\'s box; {"nothing to write" if same else "written"}')


if __name__ == '__main__':
    main()
