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

  python3 src/world/bodies/big/dev/window-proof.py out/work/giants/window-seed-20261202/stills --only "Ogre second loop Overhead Smash,Ogre second loop Quake,Ogre frozen"

`--only`: the moments laid, each by the words its row begins with (all where it is absent). `--window <name>`: one
window of the table alone, and the sheet is laid a BODY: that body's moments in that window side by side, in the
order of MOMENTS, and its name says the window, the seed and each still's step.

  python3 src/world/bodies/big/dev/window-proof.py out/work/giants/window-seed-20261202/stills --hits

`--hits`: each body's hit under the three words of the player's `flashing` (the rows `<Body> hit, Flashing <word>`
of window-moments.mjs --hits: one ride and one step a window, a still a word). The body is cut out of each still
by its own box (its place in the table, its drawn top and side of tops.json and a margin) and laid at 100 percent,
a window a group, on, reduced and off side by side. PROVED before a sheet is laid, inside the box itself: the
three cuts of a window differ from each other pixel for pixel, with how many pixels each pair differs by and the
mean light of each cut; a window whose cuts do not differ is NOT laid and the script ends in a fault.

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
ARGS = sys.argv[1:]
WORDED = ('--only', '--window')
ONLY = [w.strip() for w in ARGS[ARGS.index('--only') + 1].split(',')] if '--only' in ARGS else None
ONE = ARGS[ARGS.index('--window') + 1] if '--window' in ARGS else None
HITS = '--hits' in ARGS
PLACES = [x for k, x in enumerate(ARGS) if not x.startswith('--') and (k == 0 or ARGS[k - 1] not in WORDED)]
SRC = os.path.join(ROOT, PLACES[0] if PLACES else 'out/work/giants/capture')
PAD = 16
MOST = 3_000_000
# The script's own: the most bytes of a sheet's name (a file name's most on this disk is 255).
NAME_MOST = 240
# The sizes tried, in order, in percent of the stills' own: the first whose sheet is at most MOST bytes is kept.
SHARES = [100, 90, 80, 70, 60, 50]
WINDOWS = [('ipad', 'the iPad'), ('phoneUpright', 'the upright phone'), ('phoneSideways', 'the sideways phone')]
# The table's moments: the words a moment's row begins with, the part, the body's name and the sheet's words; a fifth,
# where there is one, is the moment's shorter words in a sheet laid a body (a file name's length).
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
    ('Ogre second loop Breaker Charge tell', 'body-la1-siege-breaker-ogre', 'Siege-Breaker Ogre', 'Breaker Charge tell in a later loop', 'later loop Charge tell'),
    ('Ogre second loop Overhead Smash tell', 'body-la1-siege-breaker-ogre', 'Siege-Breaker Ogre', 'Overhead Smash tell in a later loop', 'later loop Smash tell'),
    ('Ogre second loop Quake Stomp tell', 'body-la1-siege-breaker-ogre', 'Siege-Breaker Ogre', 'Quake Stomp tell in a later loop', 'later loop Quake tell'),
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


def still(r, window, label, part, body, words, tops, strip, own):
    """A row's still, read and said: the picture, or None where its bytes are not the table's."""
    path = os.path.join(SRC, r['file'])
    sha = hashlib.sha256(open(path, 'rb').read()).hexdigest()
    if not sha.startswith(r['sha']):
        print(f'window proof: {r["file"]} is not the table\'s still (sha256 {sha[:12]}, the table\'s {r["sha"]}): not laid')
        return None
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
    return im


def write(part, stills, words_of, olds):
    """Lays the stills side by side at the largest of SHARES that fits and writes the sheet; False where its name is too long."""
    proof = os.path.join(ROOT, 'assets-src', part, 'proof')
    for old in os.listdir(proof):
        if any(old.startswith(f'Dusk Knight - {words_of(share)} - ') for share in SHARES) or olds(old):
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
        return False
    with open(os.path.join(proof, name), 'wb') as f:
        f.write(held.getvalue())
    print(f'window proof: {name}  {held.tell()} bytes, the stills at {share} percent of their own size{"  OVER 3 MB" if held.tell() > MOST else ""}')
    return True


# The hit's sheets: the body, its part, the words its rows begin with; the words of `flashing` in the table's order;
# the margin round the body's drawn box, in the body's own L (the script's own choice, no number of the game).
HIT_BODIES = [
    ('Giant Boar Raider', 'body-la1-giant-boar-raider', 'Boar hit'),
    ('Siege-Breaker Ogre', 'body-la1-siege-breaker-ogre', 'Ogre hit'),
    ('Ironclad Captain', 'body-la1-ironclad-captain', 'Captain hit'),
]
FLASHINGS = ['on', 'reduced', 'off']
HIT_MARGIN_L = 0.5


def hits(rows, seed, own, tops):
    """Lays each body's hit under on, reduced and off, cut to the body's box, a window a group; False where a proof fails."""
    if not own:
        print('window proof: --hits is for a table of the painter\'s own rides')
        return False
    ok = True
    for body, part, begins in HIT_BODIES:
        if ONLY is not None and not any(begins.startswith(w) for w in ONLY):
            continue
        groups, labels, steps = [], [], []
        for window, label in WINDOWS:
            three = [next((x for x in rows.get(window, []) if x['moment'] == f'{begins}, Flashing {f}'), None) for f in FLASHINGS]
            if any(r is None for r in three):
                print(f'window proof: {body} hit: TO SEE: the table holds not all three stills of {label}: the sheet is laid without it')
                continue
            if len({(r['step'], r['w'], r['h'], r['dx'], r['dy']) for r in three}) != 1:
                print(f'window proof: {body} hit: NOT PROVED: the three rows of {label} are not of one step and one place')
                ok = False
                continue
            r = three[0]
            ims = []
            for x in three:
                path = os.path.join(SRC, x['file'])
                if not hashlib.sha256(open(path, 'rb').read()).hexdigest().startswith(x['sha']):
                    print(f'window proof: {x["file"]} is not the table\'s still: not laid')
                    ims = None
                    break
                ims.append(Image.open(path).convert('RGB'))
            if ims is None:
                ok = False
                continue
            t = tops[part]
            px = ims[0].width / r['w']
            cx, feet = (r['dx'] / r['w'] + 0.5) * ims[0].width, (r['dy'] / r['h'] + 0.5) * ims[0].height
            box = (max(0, round(cx - (t['sideL'] + HIT_MARGIN_L) * px)), max(0, round(feet - (t['topL'] + HIT_MARGIN_L) * px)),
                   min(ims[0].width, round(cx + (t['sideL'] + HIT_MARGIN_L) * px)), min(ims[0].height, round(feet + HIT_MARGIN_L * px)))
            cuts = [im.crop(box) for im in ims]
            light = [sum(c.convert('L').tobytes()) / (c.width * c.height) for c in cuts]
            pairs = {}
            for i in range(3):
                for j in range(i + 1, 3):
                    a, b = cuts[i].tobytes(), cuts[j].tobytes()
                    pairs[(i, j)] = sum(1 for k in range(0, len(a), 3) if a[k:k + 3] != b[k:k + 3])
            differ = all(n > 0 for n in pairs.values())
            print(f'window proof: {body} hit: {label}: step {r["step"]}, the box {box[2] - box[0]}x{box[3] - box[1]} px at ({box[0]}, {box[1]}) of {ims[0].width}x{ims[0].height}, {px:.2f} px a L: '
                  + ', '.join(f'{FLASHINGS[i]} and {FLASHINGS[j]} differ in {n} of {cuts[0].width * cuts[0].height} pixels' for (i, j), n in pairs.items())
                  + '; mean light of 255: ' + ', '.join(f'{FLASHINGS[i]} {light[i]:.2f}' for i in range(3))
                  + f': {"PROVED: the three differ inside the box" if differ else "NOT PROVED: two of the three are one picture inside the box"}')
            print(f'    {r["said"]}')
            if not differ:
                ok = False
                continue
            groups.append(cuts)
            labels.append(label.removeprefix('the '))
            steps.append(str(r['step']))
        if not groups:
            continue
        flat = [c for g in groups for c in g]
        mark = f', own rides of the painter begun in each window shape, seed {seed}, '
        lead = f'{body} hit under Flashing {listed(FLASHINGS)}, the body cut out, '
        words_of = lambda share: f"{lead}{listed(labels)}{mark}steps {', '.join(steps)}" + ('' if share == 100 else f', at {share} percent')
        if not write(part, flat, words_of, lambda old: old.startswith(f'Dusk Knight - {lead}') and mark in old):
            ok = False
    return ok


def listed(seq):
    return seq[0] if len(seq) == 1 else ', '.join(seq[:-1]) + ' and ' + seq[-1]


def main():
    rows, strip, own, seed = table()
    if not proved(rows):
        sys.exit(1)
    tops = json.load(open(os.path.join(ROOT, 'src/world/bodies/big/tops.json')))['parts']
    moments = [m for m in MOMENTS if ONLY is None or any(m[0].startswith(w) for w in ONLY)]
    failed = False
    if HITS:
        sys.exit(1 if not hits(rows, seed, own, tops) else 0)
    if ONE is not None:
        # one window: a sheet a body, its moments side by side
        if not own or not rows.get(ONE):
            print(f'window proof: --window is for a table of the painter\'s own rides that holds the window; this one holds {", ".join(w for w, _ in WINDOWS if rows.get(w)) or "none"}')
            sys.exit(1)
        window, label = next(w for w in WINDOWS if w[0] == ONE)
        for part in dict.fromkeys(m[1] for m in moments):
            stills, said, steps, body = [], [], [], None
            for m in moments:
                if m[1] != part:
                    continue
                body = m[2]
                r = next((x for x in rows[window] if x['moment'].startswith(m[0])), None)
                if r is None:
                    print(f'window proof: {m[2]} {m[3]}: TO SEE: the table holds no still of {label}: the sheet is laid without it')
                    continue
                im = still(r, window, label, part, m[2], m[3], tops, strip, own)
                if im is None:
                    failed = True
                    continue
                stills.append(im)
                said.append(m[4] if len(m) > 4 else m[3])
                steps.append(str(r['step']))
            if not stills:
                continue
            mark = f", {label.removeprefix('the ')}, own ride of the painter begun in the window shape, seed {seed}, "
            words_of = lambda share: f"{body} {listed(said)}{mark}steps {', '.join(steps)}" + ('' if share == 100 else f', at {share} percent')
            if not write(part, stills, words_of, lambda old: old.startswith(f'Dusk Knight - {body} ') and mark in old):
                failed = True
        sys.exit(1 if failed else 0)
    for begins, part, body, words, *_ in moments:
        stills, labels, steps = [], [], []
        if not any(x['moment'].startswith(begins) for w, _ in WINDOWS for x in rows.get(w, [])):
            print(f'window proof: {body} {words}: the table holds it in no window: passed over')
            continue
        for window, label in WINDOWS:
            r = next((x for x in rows.get(window, []) if x['moment'].startswith(begins)), None)
            if r is None:
                print(f'window proof: {body} {words}: TO SEE: the table holds no still of {label}: the sheet is laid without it')
                continue
            im = still(r, window, label, part, body, words, tops, strip, own)
            if im is None:
                failed = True
                continue
            stills.append(im)
            labels.append(label)
            steps.append(str(r['step']))
        if not stills:
            continue
        if own:
            # the painter's own rides: said so in the name, with the seed and each still's step; the short form of the windows keeps the name a file name
            where = listed([l.removeprefix('the ') for l in labels])
            words_of = lambda share: f"{body} {words}, {where}, own rides of the painter begun in each window shape, seed {seed}, steps {', '.join(steps)}" + ('' if share == 100 else f', at {share} percent')
            olds = lambda old: old.startswith(f'Dusk Knight - {body} {words}, ') and f'own rides of the painter begun in each window shape, seed {seed}, ' in old
        else:
            where = listed(labels)
            words_of = lambda share: f'{body} {words} in {where}, a ride begun in each' + ('' if share == 100 else f', at {share} percent of their size')
            olds = lambda old: False
        if not write(part, stills, words_of, olds):
            failed = True
    sys.exit(1 if failed else 0)


if __name__ == '__main__':
    main()
