#!/usr/bin/env python3
"""One big body as the game draws it, with the pale line and at the data's strength of it, side by side.

  python3 src/world/bodies/big/dev/edge-proof.py <dir a> "<words a>" <dir b> "<words b>" <part folder> "<body's name>"

Each dir is what dev/still.mjs wrote for the SAME replay, fight and moment on two trees (under out/, never
committed): its FACTS-fight<n>.json and the still `...-wide-rules.png` it names. This script (1) refuses two stills
that are not of the same step, tick, body, place and view, or not of one size (the two trees hold two sets of data,
so each still is of its own tree's ride: the rides are held equal by these, not by a file's name); (2) PROVES the two differ: it counts the
pixels that differ inside the body's box and outside it, and stops where none differs inside; (3) cuts the same box
round the body out of both (the box is reckoned from the rules' place of the body and the view, the still's own
px a L; its half side is the body's farthest top of tops.json, read by name), and lays them at 100 percent and
enlarged (nearest neighbour: the game's own pixels, none made up) on the still's own ground, a sheet JPEG at
quality 92 into the part's proof/. No number of the game is typed: the enlargement and the margin are the sheet's own.
"""
import json, os, sys
from PIL import Image, ImageChops, ImageDraw, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), *['..'] * 5))
ENLARGE = 4          # the sheet's own: how many times the game's pixels are enlarged in the second row
MARGIN_SHARE = 0.15  # the sheet's own: air round the body's box, a share of its side
GAP, LABEL = 16, 44  # the sheet's own px between the cuts and for a line of words


def still_of(folder):
    facts = [f for f in sorted(os.listdir(folder)) if f.startswith('FACTS-') and f.endswith('.json')]
    if len(facts) != 1: sys.exit(f'edge proof: {folder} holds {len(facts)} FACTS files, not one')
    rows = [s for s in json.load(open(os.path.join(folder, facts[0])))['stills'] if s['file'].endswith('-wide-rules.png')]
    if len(rows) != 1: sys.exit(f'edge proof: {folder}: {len(rows)} stills told by the rules, not one')
    row = rows[0]
    return row, Image.open(os.path.join(ROOT, row['file'])).convert('RGB')


def main():
    if len(sys.argv) != 7: sys.exit(__doc__)
    dir_a, words_a, dir_b, words_b, part, name = sys.argv[1:]
    (ra, a), (rb, b) = still_of(dir_a), still_of(dir_b)
    same = ['step', 'tick', 'phase', 'attack', 'width', 'height']
    for k in same:
        if ra[k] != rb[k]: sys.exit(f'edge proof: the two stills differ in {k}: {ra[k]} and {rb[k]}')
    if ra['body']['id'] != rb['body']['id'] or (ra['body']['x'], ra['body']['y']) != (rb['body']['x'], rb['body']['y']):
        sys.exit('edge proof: the two stills are not of the same body at the same place')
    if ra['view'] != rb['view']: sys.exit('edge proof: the two stills are not of the same view')
    tops = json.load(open(os.path.join(ROOT, 'src/world/bodies/big/tops.json')))['parts']
    key = os.path.basename(part.rstrip('/'))
    if key not in tops: sys.exit(f'edge proof: tops.json holds no part {key}')
    top = max(tops[key]['topL'], tops[key]['sideL'])
    px = ra['width'] / ra['view']['w']
    # the view's x, y are its middle (the rules' State.view), the body's are its feet
    cx = ra['width'] / 2 + (ra['body']['x'] - ra['view']['x']) * px
    cy = ra['height'] / 2 + (ra['body']['y'] - ra['view']['y']) * px
    half = top * (1 + MARGIN_SHARE) * px
    box = tuple(int(round(v)) for v in (cx - half, cy - 2 * half + half * MARGIN_SHARE, cx + half, cy + half * MARGIN_SHARE))
    box = (max(0, box[0]), max(0, box[1]), min(a.width, box[2]), min(a.height, box[3]))
    diff = ImageChops.difference(a, b).convert('L').point(lambda v: 255 if v else 0)
    inside = diff.crop(box).histogram()[255]
    whole = diff.histogram()[255]
    if inside == 0: sys.exit(f'edge proof: NO pixel differs inside the body\'s box {box} ({whole} in the whole still): nothing to show')
    ca, cb = a.crop(box), b.crop(box)
    w, h = ca.size
    big = lambda im: im.resize((w * ENLARGE, h * ENLARGE), Image.NEAREST)
    W = GAP * 3 + w * ENLARGE * 2
    H = LABEL * 3 + GAP * 3 + h + h * ENLARGE
    sheet = Image.new('RGB', (W, H), (0, 0, 0))
    d = ImageDraw.Draw(sheet)
    try: font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 22)
    except OSError: font = ImageFont.load_default()
    d.text((GAP, 10), f'{name}, {ra["phase"]} of {ra["attack"]}, step {ra["step"]} of each tree\'s own ride: the game\'s own stills at the wide window', fill=(255, 255, 255), font=font)
    y = LABEL
    for i, (words, cut) in enumerate(((words_a, ca), (words_b, cb))):
        x = GAP + i * (w * ENLARGE + GAP)
        d.text((x, y + 8), f'{words}, 100 percent', fill=(255, 255, 255), font=font)
        sheet.paste(cut, (x, y + LABEL))
        d.text((x, y + LABEL + h + GAP + 8), f'{words}, {ENLARGE * 100} percent', fill=(255, 255, 255), font=font)
        sheet.paste(big(cut), (x, y + LABEL * 2 + h + GAP))
    out_dir = os.path.join(ROOT, part, 'proof')
    os.makedirs(out_dir, exist_ok=True)
    file = f'Dusk Knight - Work In Progress - {name} with the pale line and with it at strength 0, the game\'s own stills at the wide window, 100 percent and {ENLARGE * 100} - {W}x{H}.jpg'
    path = os.path.join(out_dir, file)
    sheet.save(path, quality=92)
    print(f'edge proof: MEASURED on the two stills: {inside} pixels differ inside the body\'s box {box} ({w}x{h}), {whole} in the whole still ({whole - inside} outside the box)')
    print(f'edge proof: {file}  {os.path.getsize(path)} bytes')


main()
