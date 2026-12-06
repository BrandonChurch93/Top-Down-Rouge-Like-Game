#!/usr/bin/env python3
"""The Title's painting cut to the four judged windows (O1228; the lead's order of Dec 4, 2026, 11:03 PM MT, (A),
and its YES of 11:29 PM MT to the plan): WORKING PICTURES, NOT APPROVED. Since KIT 31 each is bound as the row of
its window's family, art.title.<family> (assets-src/ui-kit/binds.json; the lead's rulings of Dec 5, 12:51 to 1:43 AM MT).

    python3 assets-src/ui-kit/title/make.py            writes the four cuts and trial.json
    python3 assets-src/ui-kit/title/make.py --check    writes nothing; exit 1 when a cut is not what its take gives now

Each cut is one box of one take (the tool's file under original/takes/, which stays as it came), as wide to
high as its window, reduced once, whole (Lanczos), to the window's own size, or, where the window's longer side
is longer than the game ships a picture (src/data/settings.json `shipped_picture_side_max_px`), to that side.
No take is enlarged (said here for each cut) and no pixel is repainted. The windows are read from
config/showcase.json `windows`; no size of the game is typed. What IS typed is of the picture alone: which take
a window is cut from and where its box lies in that take (`at`: the share of the take's spare width or height
that is left before the box; 0.5 is the middle), each a PICK of the kit's builder, seen on the working sheet.
The cuts are WebP (`quality`, `method`: of the file alone, a PICK): a painting of this size as a PNG is 4 to 5 MB.
trial.json holds the four as rows for the kit's trial of the painter (tests/world/kit/stills.mjs --trial), by
which the working sheets were made before the cuts were bound.
Needs Pillow with WebP. Reads no clock and no random number.
"""
import io, json, os, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
TAKES = os.path.join(HERE, '..', 'original', 'takes')
WINDOWS = json.load(open(os.path.join(ROOT, 'config', 'showcase.json')))['windows']
SIDE_MAX = json.load(open(os.path.join(ROOT, 'src', 'data', 'settings.json')))['shipped_picture_side_max_px']['value']
QUALITY, METHOD = 90, 6

# The cut of a window: the take, and where the box lies in the take's spare room (across, down).
CUTS = {
    'wide': {'take': 'title_wide_t1.png', 'at': (0.5, 0.5)},
    'ipad': {'take': 'title_ipad_t3.png', 'at': (0.5, 0.5)},
    'phoneUpright': {'take': 'title_tall_t7.png', 'at': (0.5, 0.5)},
    'phoneSideways': {'take': 'title_wide_t1.png', 'at': (0.5, 0.0)},
}
NAMES = {'wide': 'wide', 'ipad': 'ipad', 'phoneUpright': 'upright', 'phoneSideways': 'sideways'}


def cut(window):
    """The cut of a window: its bytes, its size, the box of the take, and how much the take is reduced."""
    row = CUTS[window]
    win = WINDOWS[window]
    w, h = win['width'], win['height']
    scale = min(1.0, SIDE_MAX / max(w, h))
    out = (round(w * scale), round(h * scale))
    take = Image.open(os.path.join(TAKES, row['take'])).convert('RGB')
    tw, th = take.size
    # the largest box of the window's shape the take holds
    bw, bh = (tw, round(tw * h / w)) if tw * h <= th * w else (round(th * w / h), th)
    x0, y0 = round((tw - bw) * row['at'][0]), round((th - bh) * row['at'][1])
    if out[0] > bw or out[1] > bh:
        raise SystemExit(f'{window}: the box {bw} x {bh} of {row["take"]} is smaller than the cut {out[0]} x {out[1]}: a take is never enlarged')
    made = take.crop((x0, y0, x0 + bw, y0 + bh)).resize(out, Image.LANCZOS)
    buf = io.BytesIO()
    made.save(buf, 'WEBP', quality=QUALITY, method=METHOD)
    return buf.getvalue(), out, (x0, y0, bw, bh), out[0] / bw


def main():
    check = '--check' in sys.argv
    wrong = 0
    parts = {}
    for window in CUTS:
        data, size, box, by = cut(window)
        name = f'art.title.{NAMES[window]}'
        path = os.path.join(HERE, name + '.webp')
        rel = os.path.relpath(path, ROOT)
        parts[name] = {'file': f'trial/{name}.webp', 'size': list(size), 'frame': {'x': 0, 'y': 0, 'w': size[0], 'h': size[1]}, 'kind': 'piece', 'status': 'not approved', 'from': rel}
        if check:
            same = os.path.exists(path) and open(path, 'rb').read() == data
            wrong += 0 if same else 1
            print(f'{"ok   " if same else "WRONG"} {rel}')
        else:
            open(path, 'wb').write(data)
            print(f'{rel}: {size[0]} x {size[1]}, {len(data)} B; box {box[2]} x {box[3]} at ({box[0]}, {box[1]}) of {CUTS[window]["take"]}, reduced to {by:.4f}')
    trial = json.dumps({'note': 'The Title\'s painting, four cuts, WORKING PICTURES, NOT APPROVED: the rows of the kit\'s trial of the painter (tests/world/kit/stills.mjs --trial), by which the working sheets were made. The game\'s own rows of the same four files are art.title.<family> of binds.json, each with the word of its window. Written by title/make.py.', 'parts': parts}, indent=1) + '\n'
    tpath = os.path.join(HERE, 'trial.json')
    if check:
        same = os.path.exists(tpath) and open(tpath).read() == trial
        wrong += 0 if same else 1
        print(f'{"ok   " if same else "WRONG"} {os.path.relpath(tpath, ROOT)}')
        sys.exit(1 if wrong else 0)
    open(tpath, 'w').write(trial)


if __name__ == '__main__':
    main()
