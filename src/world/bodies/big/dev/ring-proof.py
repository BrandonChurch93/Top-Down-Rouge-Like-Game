#!/usr/bin/env python3
"""One sheet of what ring.mjs wrote: the Ironclad Captain with no ring, with the veteran ring, and with the ring
drawing in at the key before his death's last; a row a window (the wide window, then the upright phone), each
row at 100 percent and then at 400 percent.

  python3 src/world/bodies/big/dev/ring-proof.py [out/work/giants/ring]

Laid by script from the page's own drawings; nothing is generated. Before it writes, the script PROVES the
stills stand apart: in each strip the cell with the ring lays paint where the cell without it shows the flat
ground, that paint reaches above the top of the body and its rim, and the dying cell differs from both; it stops
where they do not.
The sheet is written, JPEG at quality 92 (a side by side sheet), into the Captain's proof/.
"""
import json
import os
import sys

from PIL import Image, ImageChops

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..', '..', '..'))
SRC = sys.argv[1] if len(sys.argv) > 1 else 'out/work/giants/ring'
PAD = 16
# the script's own: how far a channel stands from the ground's before a pixel counts as paint (of 255)
CLEAR = 40
WHAT = 'Work In Progress - Ironclad Captain no veteran then the veteran ring then the ring drawing in as he dies, the wide window above the upright phone, at 100 and 400 percent'


def cells(im, n):
    w = im.width // n
    return [im.crop((k * w, 0, (k + 1) * w, im.height)) for k in range(n)]


def differ(a, b):
    """How many pixels differ between two cells, and the box they lie in."""
    d = ImageChops.difference(a.convert('RGB'), b.convert('RGB')).convert('L').point(lambda v: 255 if v else 0)
    return d.histogram()[255], d.getbbox()


def new_on_ground(plain, other, ground):
    """The pixels that are the flat ground in `plain` and clearly not ground in `other` (a channel differs by more
    than CLEAR): how many, and their box. A body drawn a part of a pixel aside does not count here."""
    was = ImageChops.difference(plain, Image.new('RGB', plain.size, ground)).convert('L').point(lambda v: 0 if v else 255)
    now = ImageChops.difference(other, Image.new('RGB', other.size, ground))
    clear = Image.merge('RGB', [c.point(lambda v: 255 if v > CLEAR else 0) for c in now.split()]).convert('L').point(lambda v: 255 if v else 0)
    both = ImageChops.multiply(was, clear)
    return both.histogram()[255], both.getbbox()


def main():
    facts = json.load(open(os.path.join(ROOT, SRC, 'FACTS-ring.json')))
    rows = []
    for s in facts['stills']:
        im = Image.open(os.path.join(ROOT, s['file'])).convert('RGB')
        plain, ring, dying = cells(im, s['cells'])
        ground = im.getpixel((0, 0))
        n, box = new_on_ground(plain, ring, ground)
        if n == 0:
            raise SystemExit(f"{s['file']}: the cell with the ring lays no paint where the cell without it shows ground")
        # the ring lies outside the body and its rim: its pixels reach above the highest pixel of the plain cell
        # that is not ground (the rim's top; the shadow lies under the feet and is wider than the ring there)
        body = ImageChops.difference(plain, Image.new('RGB', plain.size, ground)).getbbox()
        if not box[1] < body[1]:
            raise SystemExit(f"{s['file']}: the ring's pixels {box} do not reach above the body's box {body}")
        n2, _ = differ(ring, dying)
        n3, _ = differ(plain, dying)
        if n2 == 0 or n3 == 0:
            raise SystemExit(f"{s['file']}: the dying cell is one of the others, pixel for pixel")
        print(f"{s['file']}: the ring lays {n} px of paint on what is ground without it, in {box} (the body, its rim and its shadow alone {body}); the dying cell differs from the ring's in {n2} px and from the plain one in {n3} px")
        if s['zoom'] == 1:
            rows.append([im])
        else:
            rows[-1].append(im)
    ground = rows[0][0].getpixel((0, 0))
    w1 = max(r[0].width for r in rows)
    w = PAD * 3 + w1 + max(r[1].width for r in rows)
    h = PAD + sum(max(i.height for i in r) + PAD for r in rows)
    sheet = Image.new('RGB', (w, h), ground)
    y = PAD
    for small, big in rows:
        sheet.paste(small, (PAD, y))
        sheet.paste(big, (PAD * 2 + w1, y))
        y += max(small.height, big.height) + PAD
    proof = os.path.join(ROOT, 'assets-src', facts['stills'][0]['part'], 'proof')
    for old in os.listdir(proof):
        if old.startswith(f'Dusk Knight - {WHAT} - '):
            os.remove(os.path.join(proof, old))
    name = f'Dusk Knight - {WHAT} - {sheet.width}x{sheet.height}.jpg'
    sheet.save(os.path.join(proof, name), quality=92)
    print(f'{name}  {os.path.getsize(os.path.join(proof, name))} bytes')


if __name__ == '__main__':
    main()
