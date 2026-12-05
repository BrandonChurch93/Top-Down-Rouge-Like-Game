#!/usr/bin/env python3
"""THE ROWS PASSED IN TO THE RETAKES OF THE OTHER HEADS (the lead's ruling of Dec 5, 2026, 12:47 PM MT, on the sheet of
the retaken rest: `YES, the six by this same road (the keys own figure passed in, the walks head laid on a little
smaller, cut by sizeOf), p3-v2-tell-1 and -2 first, a sheet like this one before the next pair; the bound stays 19.5
to 21.5 broad. If a take comes softer in the face than this one at 300 percent, throw it`).

  python3 assets-src/body-la1-castellan-vane/head-row.py [row ...]        from the repo's root: every row, or those named

The road is rest-row.py's third row, made general: a row of HIS OWN CUT KEYS at one factor (rest-row.py's F, ground
line and sheet). Figure 1 is a key asked unchanged (the take's YARDSTICK). A figure named `laid` is a key AS IT WAS
CUT (read by its blob, so that this script makes the same row after the key is cut anew) with its own head taken off
and the walk's head laid on by code, ear on ear, a little smaller than the walk's (`at`). A figure named `key` is a
key as it lies in keys/, asked unchanged: a head of the size wanted beside the two to mend.

The outlines of the heads to take off (OLD: the head with its beard, and the middle of the ear) are read by my eye
on a grid of the key's pixels; they are PICKS and only say what is cut away. The walk's outlines are rest-row.py's.
`at` is a PICK: the third take of the rest laid the walk's head at 0.90 and the tool painted it to 1.04 of the
walk's middle, near the bound's upper edge; these rows lay it a little smaller still.
"""
import hashlib, importlib.util, io, json, os, subprocess, sys
from PIL import Image, ImageChops

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
spec = importlib.util.spec_from_file_location('rest_row', os.path.join(HERE, 'rest-row.py'))
RR = importlib.util.module_from_spec(spec); spec.loader.exec_module(RR)

# PICKS, read by eye on a grid of the keys' pixels (the canvas of keys/)
OLD = {
    'p3-v2-tell-1': {'blob': '317dc68333fa94057558b94817de216b7f754331', 'ear': (1014, 627),
                     'outline': [(990, 642), (985, 622), (987, 600), (999, 585), (1019, 575), (1041, 577), (1059, 589), (1069, 605), (1074, 622), (1075, 637),
                                 (1072, 651), (1069, 665), (1063, 679), (1050, 684), (1036, 678), (1026, 666), (1016, 654), (1006, 648), (996, 646)]},
    'p3-v2-tell-2': {'blob': 'c8db37dcb74a34d144c728952a37d2684430acad', 'ear': (1017, 618),
                     'outline': [(1000, 634), (996, 612), (999, 591), (1009, 577), (1027, 567), (1048, 564), (1065, 572), (1076, 587), (1082, 605), (1084, 624),
                                 (1082, 641), (1076, 655), (1067, 668), (1054, 674), (1042, 670), (1032, 660), (1024, 650), (1016, 642), (1006, 640)]},
    'p3-v2-recopen-1': {'blob': 'a3d63027b1d80551d08b29e385b98303bcd71759', 'ear': (992, 577),
                        # traced a few px OUTSIDE his dark outline: the first row, traced on it, left a ring of the old head round the laid one, and the
                        # take painted the head out to that ring (original/t1_p3recopenhead.png, thrown)
                        'outline': [(969, 594), (961, 576), (961, 554), (968, 535), (982, 523), (1002, 516), (1022, 517), (1038, 526), (1050, 539), (1057, 555), (1061, 570),
                                    (1059, 582), (1062, 596), (1063, 611), (1056, 624), (1040, 626), (1028, 618), (1016, 608), (1004, 602), (990, 598), (980, 596)]},
}
ROWS = {        # PICK: `at`, the laid head's size over the walk's
    'p3-thrust-tell': [('key', 'p3-move-1'), ('laid', 'p3-v2-tell-1', 'p3-move-1', 0.87), ('laid', 'p3-v2-tell-2', 'p3-move-2', 0.87), ('key', 'p3-v2-tell-3')],
    # the thrust's open recovery, asked twice in one take (the head of each walk key laid on), as the rest's third row did: the better of the two is the key
    'p3-thrust-recopen': [('key', 'p3-move-1'), ('laid', 'p3-v2-recopen-1', 'p3-move-1', 0.87), ('laid', 'p3-v2-recopen-1', 'p3-move-2', 0.87), ('key', 'p3-move-2')],
    'p3-thrust-recopen-2': [('key', 'p3-move-1'), ('laid', 'p3-v2-recopen-1', 'p3-move-1', 0.87), ('laid', 'p3-v2-recopen-1', 'p3-move-2', 0.87), ('key', 'p3-move-2')],
    # the second take came a hair over the bound from 0.87 (the tool broadens a laid head by a share that changes from take to take): two smaller sizes in one row
    'p3-thrust-recopen-3': [('key', 'p3-move-1'), ('laid', 'p3-v2-recopen-1', 'p3-move-1', 0.83), ('laid', 'p3-v2-recopen-1', 'p3-move-2', 0.80), ('key', 'p3-move-2')],
}
LIKE = RR.LIKE


def laid(body, old, walk, head, f):
    """The key `body` with its own head (`old`) taken off and the walk key's head laid on, ear on ear, f times its size."""
    dx, dy = old['ear'][0] - head['ear'][0], old['ear'][1] - head['ear'][1]
    ex, ey = head['ear'][0], max(y for _, y in head['outline'])        # held still: the ear across, the beard's tip up and down
    small = Image.new('RGBA', walk.size, (0, 0, 0, 0))
    small.paste(walk.resize((round(walk.width * f), round(walk.height * f)), Image.LANCZOS), (round(ex - ex * f), round(ey - ey * f)))
    pts = [(ex + (x - ex) * f, ey + (y - ey) * f) for x, y in head['outline']]
    new = RR.outline_mask(body.size, pts, (dx, dy))
    off = ImageChops.subtract(RR.outline_mask(body.size, old['outline']), new)       # the old head where the new one does not lie
    out = body.copy()
    out.putalpha(ImageChops.multiply(body.getchannel('A'), ImageChops.invert(off)))
    moved = Image.new('RGBA', body.size, (0, 0, 0, 0)); moved.paste(small, (dx, dy))
    moved.putalpha(ImageChops.multiply(moved.getchannel('A'), new))
    out.alpha_composite(moved)
    return out


def main(name):
    spec_k = json.load(open(os.path.join(HERE, 'keys.json')))
    body = spec_k['reference']['approvedBody']
    k = spec_k['reference']['heightPx'] / (body['bottom'] - body['top'])
    like = json.load(open(os.path.join(HERE, LIKE)))
    key = lambda n: Image.open(os.path.join(HERE, 'keys', n + '.png')).convert('RGBA')
    sha = lambda raw: hashlib.sha256(raw).hexdigest()
    pics, src = [], []
    for fig in ROWS[name]:
        if fig[0] == 'key':
            raw = open(os.path.join(HERE, 'keys', fig[1] + '.png'), 'rb').read()
            pics.append(Image.open(io.BytesIO(raw)).convert('RGBA')); src.append({'key': fig[1], 'sha256': sha(raw)})
        else:
            _, n, walk, at = fig
            raw = subprocess.run(['git', 'cat-file', 'blob', OLD[n]['blob']], cwd=ROOT, capture_output=True, check=True).stdout
            pics.append(laid(Image.open(io.BytesIO(raw)).convert('RGBA'), OLD[n], key(walk), RR.HEADS[walk], at))
            src.append({'key': n, 'blob': OLD[n]['blob'], 'sha256': sha(raw), 'headLaidFrom': walk, 'headLaidAt': at})
    figs = []
    for p in pics:
        t = RR.trimmed(p)
        figs.append(t.resize((round(t.width * RR.F), round(t.height * RR.F)), Image.LANCZOS))
    gap = (RR.SHEET[0] - sum(f.width for f in figs)) / (len(figs) + 1)
    ground = round(RR.SHEET[1] * RR.GROUND)
    if gap < 40 or max(f.height for f in figs) > ground - 20:
        raise SystemExit(f'{name}: the keys do not fit the row at F (gap {gap:.0f})')
    sheet = Image.new('RGBA', RR.SHEET, (0, 0, 0, 0)); boxes, x = [], gap
    for f in figs:
        box = [round(x), ground - f.height, f.width, f.height]
        sheet.alpha_composite(f, (box[0], box[1])); boxes.append(box); x += f.width + gap
    path = os.path.join(HERE, 'passed-in', name + '.png')
    sheet.save(path, optimize=True)
    json.dump({'file': f'passed-in/{name}.png', 'from': like['from'], 'figure': like['figure'], 'approvedBox': like['approvedBox'],
               'scale': k * RR.F, 'boxes': boxes, 'keysFactor': RR.F, 'figures': src, 'sha256': sha(open(path, 'rb').read()),
               'say': 'made by head-row.py from his cut keys; `scale` is the canvas\'s factor over the approved picture times keysFactor'},
              open(os.path.join(HERE, 'passed-in', name + '.json'), 'w'), indent=1)
    print('written', path, boxes, 'gap', round(gap, 1), 'scale', round(k * RR.F, 5))


if __name__ == '__main__':
    for n in (sys.argv[1:] or list(ROWS)):
        main(n)
