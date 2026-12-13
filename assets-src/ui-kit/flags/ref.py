#!/usr/bin/env python3
"""THE SHEET PASSED TO THE TAKE OF THE EIGHT LORD FLAGS (KIT 142, the keeper's row O1425): the eight flags of
Round 6's UI70-1, each cut with its pole out of the picture and enlarged, four over four as the picture has them
(top row LA1, LA2, LA3, LA4; bottom row LA8, LA7, LA6, LA5).

    python3 assets-src/ui-kit/flags/ref.py <UI70-1's file> <the sheet to write>

The picture is `references/drafts/round-6/clean/Rouge lite Game - Round 6 UI70-1 - Clean - 1672x941.webp` (sha256
`SOURCE_SHA256`; the script refuses another). NOTHING OF THE GAME IS TYPED HERE: `POLES` is where each pole's top
stands IN THAT PICTURE, in its own px, a PICK read by eye from the picture by the kit's builder (Dec 10, 2026);
`BEFORE`, `CELL` and `TIMES` say how much of the picture around a pole is shown and how many times enlarged (Lanczos).
The sheet is a reference for a take and no piece of the kit: it is written where it is asked and is not committed.
Reads no clock and no random number. Needs Pillow.
"""
import hashlib
import sys
from pathlib import Path

from PIL import Image

SOURCE_SHA256 = 'a7e6ad4ce393951a01e7f357ea3d634c4a08b759b868410b2b9f942de6e725e7'
POLES = {'LA1': (131, 240), 'LA2': (532, 246), 'LA3': (936, 243), 'LA4': (1328, 240),
         'LA8': (135, 620), 'LA7': (524, 622), 'LA6': (915, 622), 'LA5': (1326, 622)}
ORDER = ('LA1', 'LA2', 'LA3', 'LA4', 'LA8', 'LA7', 'LA6', 'LA5')
BEFORE = (14, 14)
CELL = (128, 175)
TIMES = 3
ACROSS = 4


def main() -> None:
    source, out = Path(sys.argv[1]), Path(sys.argv[2])
    got = hashlib.sha256(source.read_bytes()).hexdigest()
    if got != SOURCE_SHA256:
        sys.exit(f'ref: {source} is not UI70-1 (sha256 {got})')
    picture = Image.open(source).convert('RGB')
    wide, high = CELL[0] * TIMES, CELL[1] * TIMES
    sheet = Image.new('RGB', (ACROSS * wide, (len(ORDER) // ACROSS) * high))
    for at, land in enumerate(ORDER):
        left, top = POLES[land][0] - BEFORE[0], POLES[land][1] - BEFORE[1]
        cut = picture.crop((left, top, left + CELL[0], top + CELL[1])).resize((wide, high), Image.LANCZOS)
        sheet.paste(cut, ((at % ACROSS) * wide, (at // ACROSS) * high))
    out.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out)
    print(f'ref: {out}, {sheet.width} x {sheet.height}, sha256 {hashlib.sha256(out.read_bytes()).hexdigest()}')


if __name__ == '__main__':
    main()
