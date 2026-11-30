#!/usr/bin/env python3
"""Write the clean originals of one Round 5 tile out of git, and a numbered board of its moments.

Usage, from the repo's root:
    python3 research/round6/tools/clean_copy.py AT49-3              every moment and every take
    python3 research/round6/tools/clean_copy.py AT49-3 out_folder
    python3 research/round6/tools/clean_copy.py AT49-3 --width 0    full size (the default is 1100 px wide)
    python3 research/round6/tools/clean_copy.py AT49-3 --list       only list the files in git

The clean originals are in git as
    references/drafts/round-5/clean/Rouge lite Game - Round 5 <PIC> - Clean - <W>x<H>.webp
where <PIC> is a tile (EN64-2) or a moment of a tile (AT8-1_m5); a later take says ` take N`.
The script reads them with `git show`, so it works in a clone that has not checked that folder out.

It writes m<N>.jpg for the first take of moment N and m<N>_t<T>.jpg for take T (a still tile is
m1.jpg), each 1100 px wide unless --width says otherwise, and board.jpg: the moments in rows of
three, numbered, showing the latest take of each. The Round 5 README says which take the page shows.
The default folder is /tmp/dk_clean/<tile>/. PIL is needed.

The Round 6 entries name pictures this way: `AT79-3/m1.jpg` is moment 1 of AT79-3 as this script
writes it, `m2_t2` is take 2 of moment 2, and a measurement `at 1100 px` was taken on these copies.
"""
import io
import os
import re
import subprocess
import sys

from PIL import Image, ImageDraw

FOLDER = 'references/drafts/round-5/clean/'


def main(argv):
    width = 1100
    if '--width' in argv:
        k = argv.index('--width')
        width = int(argv[k + 1])
        argv = argv[:k] + argv[k + 2:]
    only_list = '--list' in argv
    args = [a for a in argv if not a.startswith('--')]
    if not args:
        print(__doc__)
        return 1
    tile = args[0].strip('`')
    out = args[1] if len(args) > 1 else f'/tmp/dk_clean/{tile}'
    names = subprocess.run(['git', 'ls-tree', '-r', '--name-only', 'HEAD', FOLDER],
                           capture_output=True, text=True).stdout.split('\n')
    pat = re.compile(r'Round 5 %s(_m(\d+))?( take (\d+))? - Clean - (\d+)x(\d+)\.webp$' % re.escape(tile))
    got = []
    for name in names:
        m = pat.search(name)
        if m:
            got.append((int(m.group(2) or 1), int(m.group(4) or 1), name))
    got.sort()
    if not got:
        print('no clean original in git for', tile)
        return 1
    if only_list:
        for mom, take, name in got:
            print(f'moment {mom} take {take}: {name}')
        return 0
    os.makedirs(out, exist_ok=True)
    latest = {}
    for mom, take, name in got:
        data = subprocess.run(['git', 'show', 'HEAD:' + name], capture_output=True).stdout
        im = Image.open(io.BytesIO(data))
        im = im.convert('RGBA') if im.mode in ('RGBA', 'LA', 'P') else im.convert('RGB')
        if width:
            im = im.resize((width, round(im.height * width / im.width)), Image.LANCZOS)
        fn = f'm{mom}' + (f'_t{take}' if take > 1 else '')
        if im.mode == 'RGBA':
            im.save(os.path.join(out, fn + '.png'))
            flat = Image.new('RGB', im.size, (128, 128, 128))
            flat.paste(im, mask=im.split()[3])
        else:
            flat = im
        flat.save(os.path.join(out, fn + '.jpg'), quality=88)
        latest[mom] = (take, flat)
    cols, tw = 3, 560
    moms = sorted(latest)
    th = max(round(latest[k][1].height * tw / latest[k][1].width) for k in moms)
    rows = (len(moms) + cols - 1) // cols
    board = Image.new('RGB', (cols * tw, rows * (th + 22)), (20, 20, 20))
    d = ImageDraw.Draw(board)
    for k, mom in enumerate(moms):
        take, im = latest[mom]
        x, y = (k % cols) * tw, (k // cols) * (th + 22)
        board.paste(im.resize((tw, round(im.height * tw / im.width)), Image.LANCZOS), (x, y + 22))
        d.text((x + 6, y + 5), f'{tile} moment {mom}' + (f' (take {take})' if take > 1 else ''), fill=(255, 255, 255))
    board.save(os.path.join(out, 'board.jpg'), quality=85)
    print(f'{len(got)} pictures written to {out} (a cut-out is written as .png with its transparency and as .jpg on grey); board.jpg {board.size[0]}x{board.size[1]}')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
