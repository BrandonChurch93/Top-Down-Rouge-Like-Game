#!/usr/bin/env python3
"""THE OGRE'S WALL STUN IN THE GAME, ONE STRIP (O1899; the lead's order of Dec 6, 2026, 11:45 PM MT).

  python3 src/world/bodies/big/dev/stun-strip.py "<words of the tree>" <dir> <ride's place in STUN-STRIP.json> <span's place>

<dir> holds STUN-STRIP.json (dev/stun-strip.mjs: the ride, the span of the stun and a row every so many steps, with
the key the body's code names at each) and stills/, the game's own still of every row (tools/view.mjs, the wide
window). This script cuts the body out of each still by one size of box (its drawn top and side of tops.json and a
margin of the sheet's own, round the body's own place in that still, moved inside the still where it would cross
its edge), refuses a strip in which two cuts next to each other under two keys are one picture, and lays the cuts
side by side at 100 percent and under them at 200 percent (nearest neighbour), the stun's last step after the last
sixth one where it is none of them, each with its step from the wall,
the key the code names and the key that stood there before (the four keys split evenly). JPEG at quality 92 into
the part's proof/, with stun-strip.json beside it. No number of the game is typed.
"""
import hashlib
import json
import os
import sys

from PIL import Image, ImageChops, ImageDraw, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..', '..', '..'))
MOST = 3_000_000
ENLARGE = 2          # the sheet's own
MARGIN_L = 0.35      # the sheet's own: air round the body's drawn box, in L
GAP, LABEL, HEAD = 8, 54, 84   # the sheet's own px


def main():
    if len(sys.argv) != 5:
        sys.exit(__doc__)
    words, folder, ride_at, span_at = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
    facts = json.load(open(os.path.join(ROOT, folder, 'STUN-STRIP.json')))
    ride = facts['rides'][ride_at]
    span = ride['spans'][span_at]
    part = facts['part']
    top = json.load(open(os.path.join(ROOT, 'src/world/bodies/big/tops.json')))['parts'][part]
    keys = json.load(open(os.path.join(ROOT, 'src/world/bodies/big/keys.json')))['parts'][part]['clips']['wallstun']
    size = json.load(open(os.path.join(ROOT, 'config/showcase.json')))['windows'][facts['window']]
    name = os.path.basename(ride['replay'])[:-len('.json')]
    length = span['to'] - span['from'] + 1
    cuts = []
    rows = span['rows'] + ([span['end']] if span['end']['step'] not in [r['step'] for r in span['rows']] else [])
    for row in rows:
        file = os.path.join(ROOT, folder, 'stills', f"{name}-s{row['step']}-{facts['window']}.png")
        im = Image.open(file).convert('RGB')
        if im.size != (size['width'], size['height']):
            sys.exit(f'stun strip: {file} is not the window\'s size')
        px = im.width / row['view']['w']
        bw, bh = round((2 * top['sideL'] + 2 * MARGIN_L) * px), round((top['topL'] + 2 * MARGIN_L) * px)
        cx = im.width / 2 + (row['body']['x'] - row['view']['x']) * px
        fy = im.height / 2 + (row['body']['y'] - row['view']['y']) * px
        x0 = min(max(0, round(cx - bw / 2)), im.width - bw)
        y0 = min(max(0, round(fy + MARGIN_L * px - bh)), im.height - bh)
        since = row['step'] - span['from']
        # the key that stood at this step while the keys split the stun evenly (the code before this cure)
        before = f"wallstun-{min(keys, since * keys // length + 1)}"
        cuts.append({'step': row['step'], 'since': since, 'key': row['key'], 'before': before, 'box': [x0, y0, bw, bh], 'cut': im.crop((x0, y0, x0 + bw, y0 + bh)),
                     'still_sha256': hashlib.sha256(open(file, 'rb').read()).hexdigest()})
    for a, b in zip(cuts, cuts[1:]):
        if a['key'] != b['key'] and ImageChops.difference(a['cut'], b['cut']).getbbox() is None:
            sys.exit(f"stun strip: the cuts of steps {a['step']} and {b['step']} are one picture under two keys: not laid")
    bw, bh = cuts[0]['box'][2], cuts[0]['box'][3]
    per = (len(cuts) + 1) // 2
    font = ImageFont.load_default(size=13)
    head = ImageFont.load_default(size=16)
    lines = [f"Siege-Breaker Ogre, the Wall Stun {words}: every {facts['every']}th step from the wall and the stun's last step, level {ride['level']}, seed {ride['seed']}, steps {span['from']} to {span['to']}.",
             f"The game's own stills (tools/view.mjs, the {facts['window']} window), the body cut out, at 100 percent and under each at {ENLARGE * 100} percent. Over a cut: the key the code names now, and the key that stood there before.",
             'Steps a key holds now, counted step by step: ' + ', '.join(f"{k} {v['steps']}" for k, v in span['keys'].items()) + f" (of {length})."]
    row_h = LABEL + bh + GAP + bh * ENLARGE + GAP
    cell = bw * ENLARGE + GAP
    sheet = Image.new('RGB', (GAP + per * cell, HEAD + 2 * row_h), (0, 0, 0))
    d = ImageDraw.Draw(sheet)
    for i, line in enumerate(lines):
        d.text((GAP, 6 + 24 * i), line, fill=(255, 255, 255), font=head)
    for n, c in enumerate(cuts):
        x, y = GAP + (n % per) * cell, HEAD + (n // per) * row_h
        d.text((x, y + 2), f"step {c['step']}, {c['since']} from the wall" + (', the last' if c['step'] == span['to'] else ''), fill=(255, 255, 255), font=font)
        d.text((x, y + 18), f"now {c['key']}", fill=(255, 221, 120), font=font)
        d.text((x, y + 34), f"before {c['before']}", fill=(170, 170, 170), font=font)
        sheet.paste(c['cut'], (x, y + LABEL))
        sheet.paste(c['cut'].resize((bw * ENLARGE, bh * ENLARGE), Image.NEAREST), (x, y + LABEL + bh + GAP))
    out = os.path.join(ROOT, 'assets-src', part, 'proof')
    title = f"Dusk Knight - Siege-Breaker Ogre, the Wall Stun every {facts['every']}th step from the wall to its end, {words}, {facts['window']} window, level {ride['level']}, 100 and {ENLARGE * 100} percent - {sheet.width}x{sheet.height}.jpg"
    path = os.path.join(out, title)
    sheet.save(path, 'JPEG', quality=92)
    if os.path.getsize(path) > MOST:
        sys.exit(f'stun strip: {title} is over the most a proof may weigh')
    record = {'body': 'Siege-Breaker Ogre', 'tree': facts['tree'], 'words': words, 'ride': {'level': ride['level'], 'seed': ride['seed'], 'steps': ride['steps'], 'dataHash': ride['dataHash'], 'recorded': 'on this tree, played again equal from its file (dev/stun-strip.mjs); under out/, not committed'},
              'span': {'from': span['from'], 'to': span['to'], 'steps': length, 'keys': span['keys']}, 'every': facts['every'],
              'rows': [{k: c[k] for k in ('step', 'since', 'key', 'before', 'box', 'still_sha256')} for c in cuts],
              'sheet': {'file': title, 'bytes': os.path.getsize(path), 'sha256': hashlib.sha256(open(path, 'rb').read()).hexdigest()}}
    json.dump(record, open(os.path.join(out, 'stun-strip.json'), 'w'), indent=1)
    print(f'stun strip: {title}  {os.path.getsize(path)} bytes; {len(cuts)} cuts; keys now {" ".join(c["key"] for c in cuts)}')


main()
