#!/usr/bin/env python3
"""THE FIVE STATUS MARKS AS PIECES OF THE KIT (KIT 117): `status/bleed.png`, `burn.png`, `chill.png`, `rot.png`, `shock.png`.

    python3 assets-src/ui-kit/status/make.py            writes the five from the marks painter's files, where this tree holds them
    python3 assets-src/ui-kit/status/make.py --check    writes nothing; exit 1 when a piece is not the marks painter's file

NOTHING IS GENERATED, PAINTED, CUT OR REDUCED HERE. The lead's order of Dec 8, 2026, 3:31 AM MT: "THE FIVE STATUS MARKS
AS PARTS OF THE KIT, for the row under the bar of a boss ...: Bleed, Burn, Chill (the flake alone; its pips are code),
Rot, Shock. THE SAME PIXELS as the painted marks of look B that the marks painter draws over a foe (he sends you the
files and the chip sizes in one line). Each cut to its drawn pixels, so a binder can lay the tops level".
Each piece is the marks painter's file of that look BYTE FOR BYTE (`assets-src/marks/status/<look>.png`, cut by his
src/world/marks/dev/status-cut.mjs from the two references `assets-src/fx-status/original/st1_marks_bare.png` and
`st2_marks_badge.png`): his mail of Dec 8, 2026, 3:33 AM MT names each file's size and sha256 on his sha
eb5f891a69d110963b11ab827aec04a1be10227a, and `OF` below holds those sha256 as he wrote them. They were read from that
sha one file at a time (the lead's rule of the disk: no fetch of a branch); his folder is on no main yet.

--check holds, of each piece: (1) its sha256 is the one of the marks painter's mail; (2) where this tree holds his file
(`assets-src/marks/status/<look>.png`, from the day his branch is in), the two are one file byte for byte, so the kit
never stands on an old cut of his; (3) it is cut to its drawn px: each of its four edges holds a px that is drawn.
Reads no clock and no random number.
"""
import hashlib
import sys
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent.parent
# The marks painter's folder of the five, a file a look.
THEIRS = ROOT / 'assets-src/marks/status'
# A look and the sha256 of the marks painter's file of it (his mail of Dec 8, 2026, 3:33 AM MT).
OF = {
    'bleed': 'e02e41f16fd02a252d682a34c38de2c381f88b8c549b4640f2620ab1bc615ab1',
    'burn': 'fe7dfaa16afb9878d16600aa9782ba9c4ffd083b18b9c8ddf46616414f4bfcb8',
    'chill': '597587afda8cc89e6901c394098f6c47a320f68017bb99cc1c23657b0119aa76',
    'rot': '775b935325e67bd5d1b55b35e47ee4ec7537369cd0c5e80a495ea2b3fe4111e8',
    'shock': 'dd0cd74aba07c7deb410e60c737750c40073f327c5fc535d3e8b5bac599de84f',
}
# A px fainter than this is not drawn (assets-src/ui-kit/pieces/make.py `DRAWN`: what a take's drawn box is cut by).
DRAWN = 8


def edges_drawn(path):
    """The edges of a picture that hold no drawn px: none where it is cut to its drawn px."""
    alpha = Image.open(path).convert('RGBA').getchannel('A')
    w, h = alpha.size
    px = alpha.load()
    bare = []
    if not any(px[x, 0] > DRAWN for x in range(w)):
        bare.append('top')
    if not any(px[x, h - 1] > DRAWN for x in range(w)):
        bare.append('foot')
    if not any(px[0, y] > DRAWN for y in range(h)):
        bare.append('left')
    if not any(px[w - 1, y] > DRAWN for y in range(h)):
        bare.append('right')
    return (w, h), bare


def main(argv):
    check = '--check' in argv
    faults = []
    said = []
    for look, sha in OF.items():
        piece = HERE / f'{look}.png'
        theirs = THEIRS / f'{look}.png'
        if not check:
            if not theirs.exists():
                print(f'status: {theirs.relative_to(ROOT)} is not in this tree (the marks painter\'s folder is on no main yet): nothing written, the piece stands as it was read from his sha')
            else:
                piece.write_bytes(theirs.read_bytes())
        if not piece.exists():
            faults.append(f'{piece.name} is not there')
            continue
        data = piece.read_bytes()
        if hashlib.sha256(data).hexdigest() != sha:
            faults.append(f'{piece.name} is not the marks painter\'s file of his mail of Dec 8, 2026, 3:33 AM MT (sha256)')
        if theirs.exists() and theirs.read_bytes() != data:
            faults.append(f'{piece.name} is not {theirs.relative_to(ROOT)} byte for byte: his cut moved, take it anew (run this script) and say so')
        size, bare = edges_drawn(piece)
        if bare:
            faults.append(f'{piece.name} is not cut to its drawn px: no drawn px on its {", ".join(bare)}')
        said.append(f'{piece.name} {size[0]} x {size[1]}, {len(data):,} B')
    for f in faults:
        print(f'status: FAULT: {f}')
    if faults:
        return 1
    held = 'and his file in this tree byte for byte' if all((THEIRS / f'{look}.png').exists() for look in OF) else 'his folder is not in this tree'
    print(f'status: whole: {"; ".join(said)}; each the marks painter\'s file by sha256 ({held}), each cut to its drawn px')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
