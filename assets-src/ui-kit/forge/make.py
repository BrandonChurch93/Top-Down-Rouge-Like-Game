#!/usr/bin/env python3
"""The forge behind Upgrades cut to the four judged windows (the keeper's rows O1727 and O1744; the lead's kt100
(2) and kt110 of Dec 12, 2026): WORKING PICTURES, NOT APPROVED.

    python3 assets-src/ui-kit/forge/make.py            writes the four cuts and trial.json
    python3 assets-src/ui-kit/forge/make.py --check    writes nothing; exit 1 when a cut is not what its take gives now

Each cut is one box of one take (the tool's file under original/takes/, which stays as it came), as wide to high
as its window, the largest the take holds. A take is the forge of the plan's drawing (Round 4 UI11-3, and the
Round 5 picture of its window, UI37 moment 1) painted again with the interface taken out.

THE SIZE OF A CUT IS THE SMALLEST THE BAR LETS (the lead's kt110 (2): "the cuts at the bars smallest size"; the
bar is the kit's `OWED_LARGER_AT` of pipeline/art/ui_kit.trim.mjs, read here from that file and typed nowhere:
a picture a judged window draws that many times its cut OR MORE is owed a larger cut). So a cut is the fewest px,
across and down, that its window still draws UNDER the bar: one px more than the window's side divided by the
bar, rounded down. WHY SO SMALL: the forge stands over the results of an ended run (Upgrades is a row of
OVER_A_RUN), so its painting is held beside a land and every px of it rides the peak of the pictures' memory
(src/app/doorways/picture-memory.mjs). The box of the take is reduced once, whole (Lanczos), to that size; a take
whose box holds fewer px than that is NOT enlarged here: the tool stops and says so (exit 1).
The windows are read from config/showcase.json `windows`; no size of the game is typed. What IS typed is of the
picture alone: which take a window is cut from and where its box lies in that take (`at`: the share of the take's
spare width or height that is left before the box; 0.5 is the middle, 0 the top or the left), each a PICK of the
kit's builder. The cuts are WebP (`quality`, `method`: of the file alone, a PICK, as the Title's cuts).
THE SMALL FORGE ART OF THE DETAIL CARD (the lead's kt110 (3): "ONE working take is allowed after the forges sheet,
shown beside the detail card in two windows, bound nowhere and cut into no pack"): the carried layouts of Upgrades
hold it as a stand-in on the detail card of two families (`CARD_AT`), and no drawing of the plan holds it. Its cut
is one box of its take, of the stand-in's own shape and at the px the page draws the stand-in (read from the
layout named in `CARDS`: the box of the stand-in times the family's px to a pt, src/data/ui/rules.json; a part of
a px rounded up), so the page draws it once to once; the take holds more px than that and is reduced, never enlarged.
trial.json holds the four, and the card's two, as rows for the kit's trial of the painter (tests/world/kit/stills.mjs --trial).
Needs Pillow with WebP. Reads no clock and no random number.
"""
import io, json, os, re, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
TAKES = os.path.join(HERE, '..', 'original', 'takes')
WINDOWS = json.load(open(os.path.join(ROOT, 'config', 'showcase.json')))['windows']
TRIM = os.path.join(ROOT, 'pipeline', 'art', 'ui_kit.trim.mjs')
QUALITY, METHOD = 90, 6


def bar():
    """The bar of a picture drawn larger than cut, read from the kit's own export (no figure of it is typed here)."""
    found = re.findall(r'^export const OWED_LARGER_AT = ([0-9.]+);$', open(TRIM).read(), re.M)
    if len(found) != 1:
        sys.exit(f'{os.path.relpath(TRIM, ROOT)}: `export const OWED_LARGER_AT = <number>;` is looked for once and stands {len(found)} times')
    return float(found[0])


BAR = bar()

# The cut of a window: the take, and where the box lies in the take's spare room (across, down).
# PICK, the upright phone: its take is taller than the window, and the forge is painted in its top part; the box
# lies at the TOP (0), so that the forge stays in the cut and the spare cobbles go at the foot (the lead's kt111
# of Dec 12, 2026: "stands").
# THE SECOND TAKES (kt111: "ONE more take for the sideways phone and ONE for the upright phone, each with its one
# fault named in its words ... keep the better of the two as the working picture"): take 1 of the sideways phone
# holds two anvils and take 1 of the upright phone two barrels and fallen leaves; take 2 of each is the working
# picture. Take 1 of each stays under original/takes/, cut into nothing.
CUTS = {
    'wide': {'take': 'forge_wide_t1.png', 'at': (0.5, 0.5)},
    'ipad': {'take': 'forge_ipad_t1.png', 'at': (0.5, 0.5)},
    'phoneUpright': {'take': 'forge_tall_t2.png', 'at': (0.5, 0.0)},
    'phoneSideways': {'take': 'forge_sideways_t2.png', 'at': (0.5, 0.5)},
}
NAMES = {'wide': 'wide', 'ipad': 'ipad', 'phoneUpright': 'upright', 'phoneSideways': 'sideways'}
# The detail card's small forge art: its take, the stand-in's name in the carried layouts (the words before the px),
# and of each family that holds it one carried layout that does (the stand-in's box is read there, never typed).
CARD_TAKE = 'forge_card_t1.png'
CARD_AT = 'PLACEHOLDER ART OWED: forge art'
CARDS = {
    'ipad': 'src/ui/layouts/upgrades/focus_row_buy_ipad.json',
    'computer': 'src/ui/layouts/upgrades/focus_row_buy_computer_t125.json',
}
SHAPES = json.load(open(os.path.join(ROOT, 'src', 'data', 'ui', 'rules.json')))['shapes']


def least(side):
    """The fewest px a side of the window is still drawn from UNDER the bar."""
    return int(side / BAR) + 1


def cut(window):
    """The cut of a window: its bytes, its size, the box of the take, and how many times the page enlarges it."""
    row = CUTS[window]
    win = WINDOWS[window]
    w, h = win['width'], win['height']
    asked = (least(w), least(h))
    take = Image.open(os.path.join(TAKES, row['take'])).convert('RGB')
    tw, th = take.size
    # the largest box of the window's shape the take holds
    bw, bh = (tw, round(tw * h / w)) if tw * h <= th * w else (round(th * w / h), th)
    if bw < asked[0] or bh < asked[1]:
        sys.exit(f'{row["take"]}: its box of the window\'s shape is {bw} x {bh} px, fewer than the {asked[0]} x {asked[1]} px the bar asks for {w} x {h}: no take is enlarged here')
    x0, y0 = round((tw - bw) * row['at'][0]), round((th - bh) * row['at'][1])
    made = take.crop((x0, y0, x0 + bw, y0 + bh))
    if asked != (bw, bh):
        made = made.resize(asked, Image.LANCZOS)
    buf = io.BytesIO()
    made.save(buf, 'WEBP', quality=QUALITY, method=METHOD)
    return buf.getvalue(), asked, (x0, y0, bw, bh), max(w / asked[0], h / asked[1])


def stand_in(layout):
    """The px of the card's stand-in in a carried layout: its box times its family's px to a pt."""
    doc = json.load(open(os.path.join(ROOT, layout)))
    found = []

    def walk(o):
        if isinstance(o, list):
            for x in o:
                walk(x)
        elif isinstance(o, dict):
            if isinstance(o.get('name'), str) and o['name'].startswith(CARD_AT) and isinstance(o.get('box'), list):
                found.append(o['box'])
            for v in o.values():
                walk(v)

    walk(doc)
    if len(found) != 1:
        sys.exit(f'{layout}: the stand-in `{CARD_AT}` is looked for once and stands {len(found)} times')
    by = SHAPES[doc['shape']]['px_per_pt']
    return found[0][2] * by, found[0][3] * by


def card(family):
    """The card's cut of a family: its bytes, its size, the box of the take, and how many times the page draws it."""
    w, h = stand_in(CARDS[family])
    asked = (-int(-w // 1), -int(-h // 1))
    take = Image.open(os.path.join(TAKES, CARD_TAKE)).convert('RGB')
    tw, th = take.size
    bw, bh = (tw, round(tw * h / w)) if tw * h <= th * w else (round(th * w / h), th)
    if bw < asked[0] or bh < asked[1]:
        sys.exit(f'{CARD_TAKE}: its box of the stand-in\'s shape is {bw} x {bh} px, fewer than the {asked[0]} x {asked[1]} px the page draws: no take is enlarged here')
    x0, y0 = round((tw - bw) / 2), round((th - bh) / 2)
    made = take.crop((x0, y0, x0 + bw, y0 + bh)).resize(asked, Image.LANCZOS)
    buf = io.BytesIO()
    made.save(buf, 'WEBP', quality=QUALITY, method=METHOD)
    return buf.getvalue(), asked, (x0, y0, bw, bh), max(w / asked[0], h / asked[1])


def main():
    check = '--check' in sys.argv
    wrong = 0
    parts = {}
    enlarged = {}
    jobs = [(f'art.forge.{NAMES[w]}', (lambda w=w: cut(w)), CUTS[w]['take'], f'{WINDOWS[w]["width"]} x {WINDOWS[w]["height"]} (the bar {BAR})') for w in CUTS]
    jobs += [(f'art.forge_card.{f}', (lambda f=f: card(f)), CARD_TAKE, f'the stand-in of {CARDS[f]}') for f in CARDS]
    for name, make, take_name, where in jobs:
        data, size, box, times = make()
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
            print(f'{rel}: {size[0]} x {size[1]}, {len(data)} B; box {box[2]} x {box[3]} at ({box[0]}, {box[1]}) of {take_name}; the page draws it {times:.3f} times in {where}')
    trial = json.dumps({'note': 'The forge behind Upgrades, four cuts, and the small forge art of its detail card, two cuts (art.forge_card.<family>), WORKING PICTURES, NOT APPROVED: the rows of the kit\'s trial of the painter (tests/world/kit/stills.mjs --trial), by which the working sheet is made. Bound in no row of the kit and cut into no pack (the lead\'s kt110 and kt111 of Dec 12, 2026); the rows to come are art.forge.<family>, one a family, as art.ending.<family> stands. `times`: how many times the page enlarges the cut in its judged window (the most of across and down). No register of the game. Written by forge/make.py.', 'times': enlarged, 'parts': parts}, indent=2) + '\n'
    tpath = os.path.join(HERE, 'trial.json')
    if check:
        same = os.path.exists(tpath) and open(tpath).read() == trial
        wrong += 0 if same else 1
        print(f'{"ok   " if same else "WRONG"} {os.path.relpath(tpath, ROOT)}')
        sys.exit(1 if wrong else 0)
    open(tpath, 'w').write(trial)


if __name__ == '__main__':
    main()
