#!/usr/bin/env python3
"""The big bodies in the iPad and the two phones, from the CAPTURE AGENT'S stills (one tool rules what a window
shows: the lead's ruling of Dec 3, 2026, 5:21 PM MT). Each still is of a ride BEGUN in that window's own shape
(tools/lib/judged-ride.mjs, windowStart) and drawn by tools/view.mjs in that window; none is made here.

  python3 src/world/bodies/big/dev/window-proof.py [out/work/giants/capture]

The folder holds the capture agent's stills and its table GIANTS-STILLS.md (its mail of Dec 3, 2026, 5:51 PM MT;
under out/, never committed: the stills are 141 MB). This script (1) reads the table: of every still its file, the
first hex of its sha256, the step, the view shown, the body's place; (2) refuses a still whose bytes are not the
table's; (3) lays, a body and a moment, the three windows' stills side by side, whole, on black, JPEG at quality 92 (a
side by side sheet), into the part's proof/: at their own size where that sheet is at most 3 MB (the proof rule's
most a file, STATED by the sheets' painter, Dec 3, 2026, 7:15 PM MT), else all three made smaller alike (Lanczos)
by the largest of SHARES that fits, never at a lower quality, and the sheet's name says the percent; (4) says of every still how far
the body stands from the view's middle and whether the body as painted (tops.json: its frames' farthest top and
side) stands whole inside the window and under the top strip (the strip's share of the height is the table's own,
of each ride's start view).

The same script lays the sheets of the PAINTER'S OWN rides (dev/window-moments.mjs: the folder out/work/giants/window/stills,
whose table's first line says who made it; the lead's YES of Dec 3, 2026, 11:34 PM MT): such a sheet's name says so,
with the seed and each still's step. A moment the table holds in no window is passed over and said; a sheet names
the windows it lays.

PROVED before a sheet is written (the lead's rule of Dec 3, 2026, 11:33 PM MT, a sheet that sets two states side by
side): every still of the table differs from every other pixel for pixel (the sha256 of its size and decoded RGB),
and each still's size is its window's of config/showcase.json. Where either fails no sheet is written.

No size is typed: every length is the table's, the part's, the config's or tops.json's.
"""
import hashlib
import io
import json
import os
import re
import sys

from PIL import Image

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..', '..', '..'))
SRC = os.path.join(ROOT, sys.argv[1] if len(sys.argv) > 1 else 'out/work/giants/capture')
PAD = 16
MOST = 3_000_000
# The script's own: the most bytes of a sheet's name (a file name's most on this disk is 255).
NAME_MOST = 240
# The sizes tried, in order, in percent of the stills' own: the first whose sheet is at most MOST bytes is kept.
SHARES = [100, 90, 80, 70, 60, 50]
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
    # the painter's own rides (dev/window-moments.mjs)
    ('Boar Warcry Rally tell', 'body-la1-giant-boar-raider', 'Giant Boar Raider', 'Warcry Rally tell'),
    ('Boar frozen', 'body-la1-giant-boar-raider', 'Giant Boar Raider', 'frozen'),
    ('Ogre second loop Breaker Charge tell', 'body-la1-siege-breaker-ogre', 'Siege-Breaker Ogre', 'Breaker Charge tell in a later loop'),
    ('Ogre second loop Overhead Smash tell', 'body-la1-siege-breaker-ogre', 'Siege-Breaker Ogre', 'Overhead Smash tell in a later loop'),
    ('Ogre second loop Quake Stomp tell', 'body-la1-siege-breaker-ogre', 'Siege-Breaker Ogre', 'Quake Stomp tell in a later loop'),
    ('Ogre frozen', 'body-la1-siege-breaker-ogre', 'Siege-Breaker Ogre', 'frozen'),
    ('Captain Shield-Wall Rally tell', 'body-la1-ironclad-captain', 'Ironclad Captain', 'Shield-Wall Rally tell'),
    ('Captain frozen', 'body-la1-ironclad-captain', 'Ironclad Captain', 'frozen'),
]


def pair(cell, sep):
    return [float(x) for x in cell.strip('()').split(sep)]


def table():
    """The table's rows a window, each window's top strip as a share of its start view's height, and whose rides they are."""
    rows, strip, window, own, seed = {}, {}, None, False, None
    for line in open(os.path.join(SRC, 'GIANTS-STILLS.md')):
        if line.startswith('# '):
            own = "made by the giants' painter" in line
            seed = re.search(r'seed (\d+)', line).group(1)
        head = re.match(r'## (\w+): .*start view [\d.]+ x ([\d.]+) \(hudTop ([\d.]+)\)', line)
        if head:
            window = head.group(1)
            strip[window] = float(head.group(3)) / float(head.group(2))
            continue
        c = [x.strip() for x in line.split('|')]
        if len(c) > 10 and c[2].endswith('.png'):
            (w, h), (mx, my), (bx, by) = pair(c[6], ' x '), pair(c[7], ','), pair(c[8], ',')
            rows.setdefault(window, []).append({'moment': c[1], 'file': c[2], 'sha': c[3], 'step': int(c[4]), 'w': w, 'h': h, 'dx': bx - mx, 'dy': by - my, 'said': c[10]})
    return rows, strip, own, seed


def proved(rows):
    """Every still of the table differs from every other pixel for pixel, and is its window's size: said, and whether so."""
    sizes = json.load(open(os.path.join(ROOT, 'config/showcase.json')))['windows']
    seen, ok, count = {}, True, 0
    for window, _ in WINDOWS:
        for r in rows.get(window, []):
            im = Image.open(os.path.join(SRC, r['file'])).convert('RGB')
            count += 1
            if im.size != (sizes[window]['width'], sizes[window]['height']):
                print(f'window proof: NOT PROVED: {r["file"]} is {im.width}x{im.height}, the window {window} is {sizes[window]["width"]}x{sizes[window]["height"]}')
                ok = False
            key = hashlib.sha256(repr(im.size).encode() + im.tobytes()).hexdigest()
            if key in seen:
                print(f'window proof: NOT PROVED: {r["file"]} and {seen[key]} are one picture, pixel for pixel')
                ok = False
            seen[key] = r['file']
    print(f'window proof: MEASURED on the stills themselves: {len(seen)} of {count} differ pixel for pixel; each is its window\'s size of the config: {"yes" if ok else "NO"}')
    return ok


def main():
    rows, strip, own, seed = table()
    if not proved(rows):
        sys.exit(1)
    tops = json.load(open(os.path.join(ROOT, 'src/world/bodies/big/tops.json')))['parts']
    failed = False
    for begins, part, body, words in MOMENTS:
        stills, labels, steps = [], [], []
        if not any(x['moment'].startswith(begins) for w, _ in WINDOWS for x in rows.get(w, [])):
            print(f'window proof: {body} {words}: the table holds it in no window: passed over')
            continue
        for window, label in WINDOWS:
            r = next((x for x in rows.get(window, []) if x['moment'].startswith(begins)), None)
            if r is None:
                print(f'window proof: {body} {words}: TO SEE: the table holds no still of {label}: the sheet is laid without it')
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
            if own:
                print(f'    {r["said"]}')
            stills.append(im)
            labels.append(label)
            steps.append(str(r['step']))
        if not stills:
            continue
        proof = os.path.join(ROOT, 'assets-src', part, 'proof')
        if own:
            # the painter's own rides: said so in the name, with the seed and each still's step; the short form of the windows keeps the name a file name
            short = [l.removeprefix('the ') for l in labels]
            where = short[0] if len(short) == 1 else ', '.join(short[:-1]) + ' and ' + short[-1]
            words_of = lambda share: f"{body} {words}, {where}, own rides of the painter begun in each window shape, seed {seed}, steps {', '.join(steps)}" + ('' if share == 100 else f', at {share} percent')
        else:
            where = labels[0] if len(labels) == 1 else ', '.join(labels[:-1]) + ' and ' + labels[-1]
            words_of = lambda share: f'{body} {words} in {where}, a ride begun in each' + ('' if share == 100 else f', at {share} percent of their size')
        for old in os.listdir(proof):
            if any(old.startswith(f'Dusk Knight - {words_of(share)} - ') for share in SHARES) or (own and old.startswith(f'Dusk Knight - {body} {words}, ') and 'own rides of the painter' in old):
                os.remove(os.path.join(proof, old))
        for share in SHARES:
            laid = stills if share == 100 else [s.resize((round(s.width * share / 100), round(s.height * share / 100)), Image.LANCZOS) for s in stills]
            sheet = Image.new('RGB', (PAD + sum(s.width + PAD for s in laid), PAD * 2 + max(s.height for s in laid)), (0, 0, 0))
            x = PAD
            for s in laid:
                sheet.paste(s, (x, PAD))
                x += s.width + PAD
            held = io.BytesIO()
            sheet.save(held, 'JPEG', quality=92)
            if held.tell() <= MOST or share == SHARES[-1]:
                break
        name = f'Dusk Knight - {words_of(share)} - {sheet.width}x{sheet.height}.jpg'
        if len(name.encode()) > NAME_MOST:
            print(f'window proof: the name is {len(name.encode())} bytes, over {NAME_MOST}: not written: {name}')
            failed = True
            continue
        with open(os.path.join(proof, name), 'wb') as f:
            f.write(held.getvalue())
        print(f'window proof: {name}  {held.tell()} bytes, the stills at {share} percent of their own size{"  OVER 3 MB" if held.tell() > MOST else ""}')
    sys.exit(1 if failed else 0)


if __name__ == '__main__':
    main()
