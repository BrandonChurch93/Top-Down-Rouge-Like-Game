#!/usr/bin/env python3
"""The guides passed to the tool for the tall plate of the Title's painting: a take moved DOWN in its own frame
by a share of its height, the rows that fall off the bottom dropped (plain grass), and the band left empty at the
top filled with one flat grey. Nothing is scaled and no pixel is repainted: the tool is asked to paint sky into
the grey band. Why: two takes asked by words alone set the keep's towers at 17 percent of the height, under the
Title's word (RECIPE.md).
  guides/title_tall_guide.jpg    the piece's take 3 moved down (for takes 6 and 9)
  guides/title_tall_guide_2.jpg  the piece's take 9 moved down again (for take 10: under the save's notice the
                                 upright phone's word lies lower, on take 9's keep)

    python3 assets-src/ui-kit/title/guide.py            writes the guides
    python3 assets-src/ui-kit/title/guide.py --check    writes nothing; exit 1 when a guide is not what its take gives now

The shares `down`, `GREY` and the JPEG's `QUALITY` are of the picture alone (PICKS of the kit's builder), no number of the game.
Needs Pillow. Reads no clock and no random number.
"""
import io, os, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
TAKES = os.path.join(HERE, '..', 'original', 'takes')
GUIDES = [
    {'take': 'title_tall_t1.png', 'out': 'title_tall_guide.jpg', 'down': 0.12},
    {'take': 'title_tall_t5.png', 'out': 'title_tall_guide_2.jpg', 'down': 0.11},
]
GREY, QUALITY = (128, 128, 128), 92


def guide(row):
    take = Image.open(os.path.join(TAKES, row['take'])).convert('RGB')
    w, h = take.size
    by = round(h * row['down'])
    made = Image.new('RGB', (w, h), GREY)
    made.paste(take.crop((0, 0, w, h - by)), (0, by))
    buf = io.BytesIO()
    made.save(buf, 'JPEG', quality=QUALITY)
    return buf.getvalue(), (w, h), by


if __name__ == '__main__':
    wrong = 0
    for row in GUIDES:
        out = os.path.join(HERE, 'guides', row['out'])
        data, size, by = guide(row)
        if '--check' in sys.argv:
            same = os.path.exists(out) and open(out, 'rb').read() == data
            wrong += not same
            print(('ok    ' if same else 'WRONG ') + os.path.relpath(out))
            continue
        os.makedirs(os.path.dirname(out), exist_ok=True)
        open(out, 'wb').write(data)
        print(f'{os.path.relpath(out)}: {size[0]} x {size[1]}, {len(data)} B; {row["take"]} moved down {by} rows, the top {by} rows grey')
    sys.exit(1 if wrong else 0)
