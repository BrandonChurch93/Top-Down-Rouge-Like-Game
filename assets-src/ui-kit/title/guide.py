#!/usr/bin/env python3
"""The guides passed to the tool for the tall plate of the Title's painting: a take moved DOWN in its own frame
by a share of its height, the rows that fall off the bottom dropped (plain grass), and the band left empty at the
top filled with one flat grey. Nothing is scaled and no pixel is repainted: the tool is asked to paint sky into
the grey band. Why: two takes asked by words alone set the keep's towers at 17 percent of the height, under the
Title's word (RECIPE.md).
  guides/title_tall_guide.jpg    the piece's take 3 moved down (for takes 6 and 9)
  guides/title_tall_guide_2.jpg  the piece's take 9 moved down again (for take 10: under the save's notice the
                                 upright phone's word lies lower, on take 9's keep)
  guides/title_tall_guide_3.jpg  the piece's take 10 with its grassy bank LIFTED (for take 11: the upright phone's
                                 rider stands over the mist, his hooves on no ground): the band of the take from
                                 `band` of its height to its foot laid again with its top at `to`, its first
                                 `feather` rows faded in (mist over mist), and what lies under the lifted band
                                 flat grey, for the tool to paint plain grass there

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
    {'take': 'title_tall_t6.png', 'out': 'title_tall_guide_3.jpg', 'band': 0.78, 'to': 0.605, 'feather': 0.03},
]
GREY, QUALITY = (128, 128, 128), 92


def guide(row):
    take = Image.open(os.path.join(TAKES, row['take'])).convert('RGB')
    w, h = take.size
    if 'band' in row:
        top, to, soft = round(h * row['band']), round(h * row['to']), round(h * row['feather'])
        band = take.crop((0, top, w, h))
        fade = Image.new('L', band.size, 255)
        for y in range(soft):
            fade.paste(round(255 * y / soft), (0, y, w, y + 1))
        made = take.copy()
        made.paste(GREY, (0, to + band.height, w, h))
        made.paste(band, (0, to), fade)
        by = top - to
    else:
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
        print(f'{os.path.relpath(out)}: {size[0]} x {size[1]}, {len(data)} B; {row["take"]} ' + (f'with its bank lifted {by} rows, the rows under it grey' if 'band' in row else f'moved down {by} rows, the top {by} rows grey'))
    sys.exit(1 if wrong else 0)
