#!/usr/bin/env python3
"""The Ending's painting cut to the four judged windows (rows O1727 and O1744; the lead's kt100 (1), kt102 and
kt103 of Dec 12, 2026): WORKING PICTURES, NOT APPROVED.

    python3 assets-src/ui-kit/ending/make.py            writes the four cuts and trial.json
    python3 assets-src/ui-kit/ending/make.py --check    writes nothing; exit 1 when a cut is not what its take gives now

Each cut is one box of one take (the tool's file under original/takes/, which stays as it came), as wide to high
as its window, the largest the take holds. A take is the Round 5 picture of its window (UI46 moment 4) painted
again with the six things of the interface taken out, and it came at that picture's own px, which are fewer than
the window's. So a cut is the box AT ITS OWN PX: no take is enlarged by this tool and no pixel is repainted; the
PAGE draws the cut to its window, and `times` says by how much (the window's px to the cut's), for each window,
here and in trial.json. Where a take holds more than its window asks, the box is reduced once, whole (Lanczos),
to the window's size or to the longest side the game ships (src/data/settings.json `shipped_picture_side_max_px`).
The windows are read from config/showcase.json `windows`; no size of the game is typed. What IS typed is of the
picture alone: which take a window is cut from and where its box lies in that take (`at`: the share of the take's
spare width or height that is left before the box; 0.5 is the middle), each a PICK of the kit's builder.
The cuts are WebP (`quality`, `method`: of the file alone, a PICK, as the Title's cuts).
trial.json holds the four as rows for the kit's trial of the painter (tests/world/kit/stills.mjs --trial).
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
    'wide': {'take': 'ending_wide_t1.png', 'at': (0.5, 0.5)},
    'ipad': {'take': 'ending_ipad_t1.png', 'at': (0.5, 0.5)},
    'phoneUpright': {'take': 'ending_tall_t2.png', 'at': (0.5, 0.5)},
    'phoneSideways': {'take': 'ending_sideways_t1.png', 'at': (0.5, 0.5)},
}
NAMES = {'wide': 'wide', 'ipad': 'ipad', 'phoneUpright': 'upright', 'phoneSideways': 'sideways'}


def cut(window):
    """The cut of a window: its bytes, its size, the box of the take, and how many times the page enlarges it."""
    row = CUTS[window]
    win = WINDOWS[window]
    w, h = win['width'], win['height']
    scale = min(1.0, SIDE_MAX / max(w, h))
    asked = (round(w * scale), round(h * scale))
    take = Image.open(os.path.join(TAKES, row['take'])).convert('RGB')
    tw, th = take.size
    # the largest box of the window's shape the take holds
    bw, bh = (tw, round(tw * h / w)) if tw * h <= th * w else (round(th * w / h), th)
    x0, y0 = round((tw - bw) * row['at'][0]), round((th - bh) * row['at'][1])
    made = take.crop((x0, y0, x0 + bw, y0 + bh))
    # never enlarged here: the box at its own px, or reduced once where it holds more than is asked
    out = (bw, bh) if bw <= asked[0] else asked
    if out != (bw, bh):
        made = made.resize(out, Image.LANCZOS)
    buf = io.BytesIO()
    made.save(buf, 'WEBP', quality=QUALITY, method=METHOD)
    return buf.getvalue(), out, (x0, y0, bw, bh), w / out[0]


def main():
    check = '--check' in sys.argv
    wrong = 0
    parts = {}
    enlarged = {}
    for window in CUTS:
        data, size, box, times = cut(window)
        name = f'art.ending.{NAMES[window]}'
        path = os.path.join(HERE, name + '.webp')
        rel = os.path.relpath(path, ROOT)
        parts[name] = {'file': f'trial/{name}.webp', 'size': list(size), 'frame': {'x': 0, 'y': 0, 'w': size[0], 'h': size[1]}, 'kind': 'piece', 'status': 'not approved', 'from': rel}
        enlarged[name] = round(times, 3)
        if check:
            same = os.path.exists(path) and open(path, 'rb').read() == data
            wrong += 0 if same else 1
            print(f'{"ok   " if same else "WRONG"} {rel}')
        else:
            open(path, 'wb').write(data)
            print(f'{rel}: {size[0]} x {size[1]}, {len(data)} B; box {box[2]} x {box[3]} at ({box[0]}, {box[1]}) of {CUTS[window]["take"]}; the page draws it {times:.3f} times in {WINDOWS[window]["width"]} x {WINDOWS[window]["height"]}')
    trial = json.dumps({'note': 'The Ending\'s painting, four cuts, WORKING PICTURES, NOT APPROVED: the rows of the kit\'s trial of the painter (tests/world/kit/stills.mjs --trial), by which the working sheet is made. `times`: how many times the page enlarges the cut in its judged window. No register of the game: the rows of the game are `art.ending.<family>` of binds.json, each bound to one of these cuts, byte for byte. Written by ending/make.py.', 'times': enlarged, 'parts': parts}, indent=2) + '\n'
    tpath = os.path.join(HERE, 'trial.json')
    if check:
        same = os.path.exists(tpath) and open(tpath).read() == trial
        wrong += 0 if same else 1
        print(f'{"ok   " if same else "WRONG"} {os.path.relpath(tpath, ROOT)}')
        sys.exit(1 if wrong else 0)
    open(tpath, 'w').write(trial)


if __name__ == '__main__':
    main()
