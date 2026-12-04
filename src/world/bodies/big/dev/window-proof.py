#!/usr/bin/env python3
"""The big bodies in the iPad and the two phones, from the CAPTURE AGENT'S stills (one tool rules what a window
shows: the lead's ruling of Dec 3, 2026, 5:21 PM MT). Each still is of a ride BEGUN in that window's own shape
(tools/lib/judged-ride.mjs, windowStart) and drawn by tools/view.mjs in that window; none is made here.

  python3 src/world/bodies/big/dev/window-proof.py [out/work/giants/capture]

The folder holds the capture agent's stills and its table GIANTS-STILLS.md (its mail of Dec 3, 2026, 5:51 PM MT;
under out/, never committed: the stills are 141 MB). This script (1) reads the table: of every still its file, the
first hex of its sha256, the step, the view shown, the body's place; (2) refuses a still whose bytes are not the
table's; (3) lays, a body and a moment, the three windows' stills side by side, whole and untouched, at their own
size, on black, JPEG at quality 92 (a side by side sheet), into the part's proof/; (4) says of every still how far
the body stands from the view's middle and whether the body as painted (tops.json: its frames' farthest top and
side) stands whole inside the window and under the top strip (the strip's share of the height is the table's own,
of each ride's start view).

No size is typed: every length is the table's, the part's or tops.json's.
"""
import hashlib
import json
import os
import re
import sys

from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..', '..', '..'))
SRC = os.path.join(ROOT, sys.argv[1] if len(sys.argv) > 1 else 'out/work/giants/capture')
PAD = 16
WINDOWS = [('ipad', 'the iPad'), ('phoneUpright', 'the upright phone'), ('phoneSideways', 'the sideways phone')]
# The table's moments: the words a moment's row begins with, the part, the body's name and the sheet's words.
MOMENTS = [
    ('Ogre entry', 'body-la1-siege-breaker-ogre', 'Siege-Breaker Ogre', 'entry'),
    ('Ogre Breaker Charge tell', 'body-la1-siege-breaker-ogre', 'Siege-Breaker Ogre', 'Breaker Charge tell'),
    ('Ogre Overhead Smash tell', 'body-la1-siege-breaker-ogre', 'Siege-Breaker Ogre', 'Overhead Smash tell'),
    ('Ogre Quake Stomp tell', 'body-la1-siege-breaker-ogre', 'Siege-Breaker Ogre', 'Quake Stomp tell'),
    ('Boar Giant Hook tell', 'body-la1-giant-boar-raider', 'Giant Boar Raider', 'Giant Hook tell'),
    ('Captain Heavy Cleave tell', 'body-la1-ironclad-captain', 'Ironclad Captain', 'Heavy Cleave tell'),
    ('Captain arrival', 'body-la1-ironclad-captain', 'Ironclad Captain', 'arrival'),
]


def pair(cell, sep):
    return [float(x) for x in cell.strip('()').split(sep)]


def table():
    """The table's rows a window, and each window's top strip as a share of its start view's height."""
    rows, strip, window = {}, {}, None
    for line in open(os.path.join(SRC, 'GIANTS-STILLS.md')):
        head = re.match(r'## (\w+): .*start view [\d.]+ x ([\d.]+) \(hudTop ([\d.]+)\)', line)
        if head:
            window = head.group(1)
            strip[window] = float(head.group(3)) / float(head.group(2))
            continue
        c = [x.strip() for x in line.split('|')]
        if len(c) > 10 and c[2].endswith('.png'):
            (w, h), (mx, my), (bx, by) = pair(c[6], ' x '), pair(c[7], ','), pair(c[8], ',')
            rows.setdefault(window, []).append({'moment': c[1], 'file': c[2], 'sha': c[3], 'step': int(c[4]), 'w': w, 'h': h, 'dx': bx - mx, 'dy': by - my})
    return rows, strip


def main():
    rows, strip = table()
    tops = json.load(open(os.path.join(ROOT, 'src/world/bodies/big/tops.json')))['parts']
    failed = False
    for begins, part, body, words in MOMENTS:
        stills = []
        for window, label in WINDOWS:
            r = next((x for x in rows.get(window, []) if x['moment'].startswith(begins)), None)
            if r is None:
                print(f'window proof: {body} {words}: the table holds no still of {label}')
                failed = True
                continue
            path = os.path.join(SRC, r['file'])
            sha = hashlib.sha256(open(path, 'rb').read()).hexdigest()
            if not sha.startswith(r['sha']):
                print(f'window proof: {r["file"]} is not the table\'s still (sha256 {sha[:12]}, the table\'s {r["sha"]}): not laid')
                failed = True
                continue
            im = Image.open(path).convert('RGB')
            t = tops[part]
            top = -r['h'] / 2 + strip[window] * r['h']
            inside = abs(r['dx']) + t['sideL'] <= r['w'] / 2 and r['dy'] - t['topL'] >= top and r['dy'] <= r['h'] / 2
            why = []
            if abs(r['dx']) + t['sideL'] > r['w'] / 2:
                why.append(f'its farthest side passes the edge by {abs(r["dx"]) + t["sideL"] - r["w"] / 2:.2f} L')
            if r['dy'] - t['topL'] < top:
                why.append(f'its top stands {top - (r["dy"] - t["topL"]):.2f} L into the top strip')
            if r['dy'] > r['h'] / 2:
                why.append('its feet stand under the bottom edge')
            print(f'window proof: {body} {words}: {label}: step {r["step"]}, still {r["sha"]}, {im.width}x{im.height}, the view {r["w"]} x {r["h"]} L, '
                  f'{im.width / r["w"]:.2f} px a L, the body {r["dx"]:+.2f}, {r["dy"]:+.2f} L from the middle: '
                  f'{"whole inside, under the top strip" if inside else "TO SEE: NOT whole inside: " + "; ".join(why)}')
            stills.append(im)
        if not stills:
            continue
        sheet = Image.new('RGB', (PAD + sum(s.width + PAD for s in stills), PAD * 2 + max(s.height for s in stills)), (0, 0, 0))
        x = PAD
        for s in stills:
            sheet.paste(s, (x, PAD))
            x += s.width + PAD
        proof = os.path.join(ROOT, 'assets-src', part, 'proof')
        what = f'{body} {words} in the iPad, the upright phone and the sideways phone, a ride begun in each'
        for old in os.listdir(proof):
            if old.startswith(f'Dusk Knight - {what} - '):
                os.remove(os.path.join(proof, old))
        name = f'Dusk Knight - {what} - {sheet.width}x{sheet.height}.jpg'
        sheet.save(os.path.join(proof, name), quality=92)
        print(f'window proof: {name}  {os.path.getsize(os.path.join(proof, name))} bytes')
    sys.exit(1 if failed else 0)


if __name__ == '__main__':
    main()
