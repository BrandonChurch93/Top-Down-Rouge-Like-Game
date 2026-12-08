#!/usr/bin/env python3
"""THE PIECE OF THE CHOSEN TILE'S SECOND CUT (KIT 110): `lock/well.art.chosen.lock.png`.

    python3 assets-src/ui-kit/lock/make.py            writes the piece
    python3 assets-src/ui-kit/lock/make.py --check    writes nothing; exit 1 when the piece is not the kit's picture

NOTHING IS GENERATED, PAINTED OR REDUCED HERE. The piece is the kit's own picture of a chosen tile
(`original/redraw/well.art.chosen.png`, the record's, which stays as it came), BYTE FOR BYTE, under a name of its
own, so that the kit ships it a second time as a file of its own: two rows of one original ship as one file
(pipeline/art/ui_kit.mjs `picture`), and the row `well.art.chosen.lock` (binds.json) must not move the menus' row.
The cut to the widest draw of a tile of the chest's locks is the trim's (pipeline/art/ui_kit.trim.mjs `CUT_TO`,
assets-src/ui-kit/trim/make.py), from this piece's px. Reads no clock and no random number.
"""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
OF = HERE.parent / 'original/redraw/well.art.chosen.png'
PIECE = HERE / 'well.art.chosen.lock.png'


def main(argv):
    of = OF.read_bytes()
    if '--check' in argv:
        if not PIECE.exists() or PIECE.read_bytes() != of:
            print(f'lock: FAULT: {PIECE.name} is not {OF.name} byte for byte (run assets-src/ui-kit/lock/make.py)')
            return 1
        print(f'lock: whole: {PIECE.name} is {OF.name} byte for byte, {len(of):,} B')
        return 0
    PIECE.write_bytes(of)
    print(f'lock: {PIECE.name}, {len(of):,} B, {OF.name} byte for byte')
    return 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
