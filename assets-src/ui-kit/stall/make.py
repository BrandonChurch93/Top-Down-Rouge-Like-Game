#!/usr/bin/env python3
"""The stall behind the mount of the Stable (the lead's kt100 (4) of Dec 12, 2026: "the Stables stall backdrop"):
WORKING PICTURES, NOT APPROVED.

    python3 assets-src/ui-kit/stall/make.py            writes the four cuts and trial.json
    python3 assets-src/ui-kit/stall/make.py --check    writes nothing; exit 1 when a cut is not what its take gives now

The carried layouts of the Stable hold the stall as a stand-in (`STALL_AT`, with the layout's word `bleed`), in a
box whose shape moves with the family, the moment and the Text size. The plan's drawing of the screen (Round 3
UI8-1, approved) holds the stall WITH its horse and in one shape, so the stall alone is one take painted after it
(the tool's file under original/takes/, which stays as it came).

A cut here is one box of that take, of the shape of the stand-in's box in ONE carried layout of each family
(`SHOWN`, a PICK of the kit's builder: the moment the working sheet shows), at the px the page draws that box (the
box times the family's px to a pt, src/data/ui/rules.json; a part of a px rounded up), so the page draws it once
to once; the take holds more px than that and is reduced once, whole (Lanczos), never enlarged: a take whose box
holds fewer px stops the tool (exit 1).
WHERE THE BOX LIES IN THE TAKE (`AT`, a PICK): across, in the middle; down, AT THE FOOT, so that the floor stays
whole in every shape (the plan's game-plan/SCREENS-menus.md: the mount turns on the stall's floor). A box lower
than the take therefore loses the take's top first.
NOT DONE HERE, and said in the report: the other shapes of the stand-in's box (each family holds several); how one
painting fills a room of many shapes is a rule of the painter or a cut a shape, and is asked of the lead.
No size of the game is typed: the boxes are read from the layouts, the px to a pt from the rules. The cuts are WebP
(`QUALITY`, `METHOD`: of the file alone, a PICK, as the forge's cuts).
trial.json holds the four as rows for the kit's trial of the painter (tests/world/kit/stills.mjs --trial); they
are bound in no row of the kit and cut into no pack (the lead's kt110 (5)).
Needs Pillow with WebP. Reads no clock and no random number.
"""
import io, json, os, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
TAKES = os.path.join(HERE, '..', 'original', 'takes')
QUALITY, METHOD = 90, 6
TAKE = 'stall_t1.png'
STALL_AT = 'PLACEHOLDER stall backdrop'
AT = (0.5, 1.0)
# Of each family one carried layout: the stand-in's box is read there, never typed.
SHOWN = {
    'computer': 'src/ui/layouts/stable/earned_mount_computer.json',
    'ipad': 'src/ui/layouts/stable/earned_mount_ipad.json',
    'upright_phone': 'src/ui/layouts/stable/earned_mount_upright_phone.json',
    'sideways_phone': 'src/ui/layouts/stable/earned_mount_sideways_phone.json',
}
SHAPES = json.load(open(os.path.join(ROOT, 'src', 'data', 'ui', 'rules.json')))['shapes']


def stand_in(layout):
    """The px of the stall's stand-in in a carried layout: its box times its family's px to a pt."""
    doc = json.load(open(os.path.join(ROOT, layout)))
    found = []

    def walk(o):
        if isinstance(o, list):
            for x in o:
                walk(x)
        elif isinstance(o, dict):
            if o.get('name') == STALL_AT and isinstance(o.get('box'), list):
                found.append(o['box'])
            for v in o.values():
                walk(v)

    walk(doc)
    if len(found) != 1:
        sys.exit(f'{layout}: the stand-in `{STALL_AT}` is looked for once and stands {len(found)} times')
    by = SHAPES[doc['shape']]['px_per_pt']
    return found[0][2] * by, found[0][3] * by


def cut(family):
    """The cut of a family: its bytes, its size, the box of the take, and how many times the page draws it."""
    w, h = stand_in(SHOWN[family])
    asked = (-int(-w // 1), -int(-h // 1))
    take = Image.open(os.path.join(TAKES, TAKE)).convert('RGB')
    tw, th = take.size
    bw, bh = (tw, round(tw * h / w)) if tw * h <= th * w else (round(th * w / h), th)
    if bw < asked[0] or bh < asked[1]:
        sys.exit(f'{TAKE}: its box of the stand-in\'s shape is {bw} x {bh} px, fewer than the {asked[0]} x {asked[1]} px the page draws: no take is enlarged here')
    x0, y0 = round((tw - bw) * AT[0]), round((th - bh) * AT[1])
    made = take.crop((x0, y0, x0 + bw, y0 + bh)).resize(asked, Image.LANCZOS)
    buf = io.BytesIO()
    made.save(buf, 'WEBP', quality=QUALITY, method=METHOD)
    return buf.getvalue(), asked, (x0, y0, bw, bh), max(w / asked[0], h / asked[1])


def main():
    check = '--check' in sys.argv
    wrong = 0
    parts = {}
    enlarged = {}
    for family in SHOWN:
        name = f'art.stall.{family}'
        data, size, box, times = cut(family)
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
            print(f'{rel}: {size[0]} x {size[1]}, {len(data)} B; box {box[2]} x {box[3]} at ({box[0]}, {box[1]}) of {TAKE}; the page draws it {times:.3f} times in the stand-in of {SHOWN[family]}')
    trial = json.dumps({'note': 'The stall behind the mount of the Stable, four cuts of ONE take, each of the shape of the stand-in in one carried layout of its family, WORKING PICTURES, NOT APPROVED: the rows of the kit\'s trial of the painter (tests/world/kit/stills.mjs --trial), by which the working sheet is made. Bound in no row of the kit and cut into no pack (the lead\'s kt100 (4) and kt110 (5) of Dec 12, 2026).', 'times': enlarged, 'parts': parts}, indent=2) + '\n'
    tpath = os.path.join(HERE, 'trial.json')
    if check:
        same = os.path.exists(tpath) and open(tpath).read() == trial
        wrong += 0 if same else 1
        print(f'{"ok   " if same else "WRONG"} {os.path.relpath(tpath, ROOT)}')
        sys.exit(1 if wrong else 0)
    open(tpath, 'w').write(trial)


if __name__ == '__main__':
    main()
