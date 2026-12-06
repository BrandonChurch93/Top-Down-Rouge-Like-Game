#!/usr/bin/env python3
"""THE ROW PASSED IN TO THE RETAKE OF PHASE III'S REST (passed-in/p3-rest.png and .json): his own cut keys in a row.

  python3 assets-src/body-la1-castellan-vane/rest-row.py        from the repo's root: both rows

WHY (the lead's ruling of Dec 5, 2026, 12:11 PM MT, on the strip of his heads): `in Phase III the rest stands at
24.3 px against the walks 20.2 and 20.8, so his bare head grows by a fifth each time he halts and shrinks as he
steps off`; `a first take of p3-rest-1 now`; `the heads width within 5 percent of the walks middle (20.5 px) by
your own measure, its height within 5 percent of the walks; the body under it not changed in size`.

The rows of rows.py are the approved picture's figure, several times. This row is his KEYS, so that the tool sees the
head it is to match and the body it is to keep, at one scale: figure 1 the walk's first key (the YARDSTICK of the
take, asked unchanged), figure 2 the walk's second key (asked unchanged, a second head to match), figures 3 and 4
the rest as it was cut (KEYS: the walk's two as they lie in keys/, the rest by its blob, so that this script makes
the same row after the rest is cut anew). Every key is made smaller by ONE factor, F (a PICK: the earlier takes
came back 1.09 to 1.15 as large as passed in, and the tallest figure must still stand clear of the sheet's top),
its lowest paint on the ground line of rows.py, the figures spread evenly.

THE SECOND ROW (passed-in/p3-rest-2.png), made after the first take (original/t3_p3rest.png) brought the rest's head
down by a part only (RECIPE.md): words did not carry the size, so the row carries it. Figures 3 and 4 are the rest as
it was cut with its own head taken off and THE WALK'S HEAD LAID ON by code, ear on ear: figure 3 wears the head of the
walk's first key, figure 4 the head of the second. It is a rough paste, not a key: the take is asked to keep the laid
head's size and place and to mend the neck and the collar into one painting. The outlines of the heads (HEADS, OLD)
are read by eye on a grid of the keys' pixels; they are PICKS and only say what is cut and laid.

THE THIRD ROW (passed-in/p3-rest-3.png), made after the second take (original/t4_p3rest.png) painted the laid head
broader again by about a ninth (a deeper skull behind the ear; the face itself kept its size): the same paste with
the laid head made SMALLER than the walk's (LAID, a PICK: two factors that bracket the size wanted if the tool
broadens it as it did), about the ear across and about the beard's tip up and down, so that the beard still lies
on the collar.

Writes what cut-keys.py reads of a row, so that it types nothing: `scale` is the sheet's px over one px of the
approved picture, here the canvas's own factor (keys.json, reference) times F.
"""
import hashlib, io, json, os, subprocess, sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
SHEET = (2172, 724)         # rows.py's: the size the tool returns for a sheet of this shape
GROUND = 0.92               # rows.py's: the ground line's share of the sheet's height
F = 0.88                    # PICK: the keys' factor on the row
ALPHA_MIN = 24              # cut-keys.py's: paint is alpha over this
NAME = 'p3-rest'
WALK = ['p3-move-1', 'p3-move-2']
REST = 'p3-rest-1'
REST_BLOB = 'fbf68172e35b1fc9e1b9766aaf1936bcba2921a8'      # keys/p3-rest-1.png as cut from original/t2_p3flinch.png (the hand-in 1bc2c8a2)
LIKE = 'passed-in/p3-four.json'                             # Phase III's row of rows.py: the approved picture and his box in it

# PICKS, read by eye on a grid of the keys' pixels (the canvas of keys/): the outline of the head with its beard, and the middle of the ear.
HEADS = {
    'p3-move-1': {'ear': (1098, 656), 'outline': [(1081, 640), (1084, 624), (1095, 613), (1112, 608), (1130, 611), (1143, 620), (1150, 636), (1153, 655), (1153, 672),
                                                  (1150, 688), (1146, 700), (1136, 706), (1124, 704), (1114, 696), (1106, 686), (1098, 676), (1090, 668), (1083, 658)]},
    'p3-move-2': {'ear': (1052, 652), 'outline': [(1032, 640), (1034, 622), (1045, 610), (1065, 604), (1085, 608), (1098, 620), (1104, 640), (1105, 662), (1102, 680),
                                                  (1098, 696), (1088, 702), (1075, 698), (1065, 690), (1058, 680), (1048, 668), (1040, 662), (1033, 655)]},
}
OLD = {'ear': (977, 540), 'outline': [(948, 535), (952, 512), (965, 496), (985, 486), (1008, 484), (1025, 492), (1036, 510), (1040, 535), (1040, 560), (1036, 580),
                                      (1028, 590), (1014, 590), (1000, 584), (990, 575), (982, 566), (975, 560), (962, 556), (953, 550)]}
LAID = {'p3-rest-2': (1, 1), 'p3-rest-3': (0.90, 0.94)}       # PICK: the laid head's size over the walk's, figure 3 and figure 4
SOFT = 1.2                  # PICK: the blur of a laid outline's edge, key px


def outline_mask(size, pts, shift=(0, 0)):
    m = Image.new('L', size, 0)
    ImageDraw.Draw(m).polygon([(x + shift[0], y + shift[1]) for x, y in pts], fill=255)
    return m.filter(ImageFilter.GaussianBlur(SOFT))


def laid(rest, walk, head, f=1):
    """The rest key with its own head taken off and the walk key's head laid on, ear on ear, f times its size."""
    dx, dy = OLD['ear'][0] - head['ear'][0], OLD['ear'][1] - head['ear'][1]
    if f != 1:
        ex, ey = head['ear'][0], max(y for _, y in head['outline'])        # held still: the ear across, the beard's tip up and down
        small = Image.new('RGBA', walk.size, (0, 0, 0, 0))
        small.paste(walk.resize((round(walk.width * f), round(walk.height * f)), Image.LANCZOS), (round(ex - ex * f), round(ey - ey * f)))
        walk = small
        head = {'outline': [(ex + (x - ex) * f, ey + (y - ey) * f) for x, y in head['outline']]}
    new = outline_mask(rest.size, head['outline'], (dx, dy))
    off = ImageChops.subtract(outline_mask(rest.size, OLD['outline']), new)          # the old head where the new one does not lie
    out = rest.copy()
    out.putalpha(ImageChops.multiply(rest.getchannel('A'), ImageChops.invert(off)))
    moved = Image.new('RGBA', rest.size, (0, 0, 0, 0)); moved.paste(walk, (dx, dy))
    moved.putalpha(ImageChops.multiply(moved.getchannel('A'), new))
    out.alpha_composite(moved)
    return out


def trimmed(im):
    a = im.getchannel('A').point(lambda v: 255 if v > ALPHA_MIN else 0)
    return im.crop(a.getbbox())


def main(name=NAME):
    spec = json.load(open(os.path.join(HERE, 'keys.json')))
    body = spec['reference']['approvedBody']
    k = spec['reference']['heightPx'] / (body['bottom'] - body['top'])       # cut-keys.py's: canvas px over one px of the approved picture
    like = json.load(open(os.path.join(HERE, LIKE)))
    pics, src = [], []
    for key in WALK:
        raw = open(os.path.join(HERE, 'keys', key + '.png'), 'rb').read()
        pics.append(Image.open(io.BytesIO(raw)).convert('RGBA')); src.append({'key': key, 'sha256': hashlib.sha256(raw).hexdigest()})
    raw = subprocess.run(['git', 'cat-file', 'blob', REST_BLOB], cwd=ROOT, capture_output=True, check=True).stdout
    rest = Image.open(io.BytesIO(raw)).convert('RGBA')
    for i in range(2):
        one = {'key': REST, 'blob': REST_BLOB, 'sha256': hashlib.sha256(raw).hexdigest()}
        if name == NAME:
            pics.append(rest)
        else:
            pics.append(laid(rest, pics[i], HEADS[WALK[i]], LAID[name][i])); one['headLaidFrom'] = WALK[i]
            if LAID[name][i] != 1:
                one['headLaidAt'] = LAID[name][i]
        src.append(one)
    figs = []
    for p in pics:
        t = trimmed(p)
        figs.append(t.resize((round(t.width * F), round(t.height * F)), Image.LANCZOS))
    gap = (SHEET[0] - sum(f.width for f in figs)) / (len(figs) + 1)
    ground = round(SHEET[1] * GROUND)
    if gap < 40 or max(f.height for f in figs) > ground - 20:
        raise SystemExit('the keys do not fit the row at F')
    sheet = Image.new('RGBA', SHEET, (0, 0, 0, 0)); boxes, x = [], gap
    for f in figs:
        box = [round(x), ground - f.height, f.width, f.height]
        sheet.alpha_composite(f, (box[0], box[1])); boxes.append(box); x += f.width + gap
    path = os.path.join(HERE, 'passed-in', name + '.png')
    sheet.save(path, optimize=True)
    json.dump({'file': f'passed-in/{name}.png', 'from': like['from'], 'figure': like['figure'], 'approvedBox': like['approvedBox'],
               'scale': k * F, 'boxes': boxes, 'keysFactor': F, 'figures': src, 'sha256': hashlib.sha256(open(path, 'rb').read()).hexdigest(),
               'say': 'made by rest-row.py from his cut keys; `scale` is the canvas\'s factor over the approved picture times keysFactor'},
              open(os.path.join(HERE, 'passed-in', name + '.json'), 'w'), indent=1)
    print('written', path, boxes, 'gap', round(gap, 1), 'scale', round(k * F, 5))


if __name__ == '__main__':
    for n in (sys.argv[1:] or [NAME] + list(LAID)):
        main(n)
