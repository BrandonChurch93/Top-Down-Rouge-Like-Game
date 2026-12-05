#!/usr/bin/env python3
"""How a proof sheet of the effects is written: JPEG of quality 92, at most 3 MB a file (the lead's rule for
side by side proof sheets; a still of the game's window stays PNG). A sheet whose JPEG is larger is parted
between its rows (at a band of the page's own ground from side to side) into as few files as hold the line,
each named `<stem> part <i> of <n> - <W>x<H>.jpg`.

    from sheet_file import write_sheet          (a proof script: write_sheet(sheet, folder, stem))
    python3 assets-src/fx-rings/sheet_file.py   (once: the sheets committed as PNG are written again as JPEG, the PNG removed)
"""
import io, os, re, sys
import numpy as np
from PIL import Image

QUALITY = 92
MOST = 3_000_000
HERE = os.path.dirname(os.path.abspath(__file__))


def _jpeg(im):
    b = io.BytesIO()
    im.convert('RGB').save(b, 'JPEG', quality=QUALITY)
    return b.getvalue()


def _bands(im):
    """The rows of pixels that are the page's ground from side to side (the colour of the first pixel): where a sheet may be parted."""
    a = np.asarray(im.convert('RGB'))
    return np.flatnonzero((a == a[0, 0]).all(axis=(1, 2)))


def parts_of(im, ends=None):
    """The sheet as the fewest JPEG files that each hold the line: [(bytes, width, height)]. `ends`: the heights at
    which a row of the sheet ends (its words AND its stills); where they are given the sheet is parted at a row's end
    alone (the lead, Dec 4, 2026, 5:25 PM MT: "cut a sheet at a row's end"), never between a row's words and its stills."""
    whole = _jpeg(im)
    if len(whole) <= MOST:
        return [(whole, im.width, im.height)]
    free = np.asarray(sorted(e for e in ends if 0 < e < im.height), dtype=int) if ends else _bands(im)
    for n in range(2, 40):
        cuts = [0]
        for i in range(1, n):
            want = im.height * i // n
            near = free[np.argmin(np.abs(free - want))] if len(free) else want
            cuts.append(int(near))
        cuts.append(im.height)
        if any(b <= a for a, b in zip(cuts, cuts[1:])):
            continue
        made = [_jpeg(im.crop((0, a, im.width, b))) for a, b in zip(cuts, cuts[1:])]
        if all(len(m) <= MOST for m in made):
            return [(m, im.width, b - a) for m, (a, b) in zip(made, zip(cuts, cuts[1:]))]
    raise SystemExit('the sheet cannot be parted under the line')


def write_sheet(im, folder, stem, ends=None):
    """Writes the sheet under `folder`, removes every older file of the same stem, and returns the names written.
    `ends`: the rows' ends, for `parts_of`."""
    made = parts_of(im, ends)
    names = [f'{stem}{f" part {i + 1} of {len(made)}" if len(made) > 1 else ""} - {w}x{h}.jpg' for i, (_, w, h) in enumerate(made)]
    for old in os.listdir(folder):
        if old.startswith(stem) and old not in names:
            os.remove(os.path.join(folder, old))
    for name, (data, _, _) in zip(names, made):
        with open(os.path.join(folder, name), 'wb') as f:
            f.write(data)
        print(f'wrote {name}  {len(data)} bytes')
    return names


WINDOWS = ('1920x1080', '2048x1536', '1179x2556', '2556x1179')
KEEP = ('as the tool gave it',)     # a picture that shows a file's own bytes stays PNG


def main():
    root = os.path.dirname(HERE)
    for part in sorted(os.listdir(root)):
        proof = os.path.join(root, part, 'proof')
        if not part.startswith('fx-') or not os.path.isdir(proof):
            continue
        for name in sorted(os.listdir(proof)):
            m = re.match(r'(.*) - (\d+x\d+)\.png$', name)
            if not m or m.group(2) in WINDOWS or any(k in name for k in KEEP):
                continue
            write_sheet(Image.open(os.path.join(proof, name)), proof, m.group(1))


if __name__ == '__main__':
    main()
