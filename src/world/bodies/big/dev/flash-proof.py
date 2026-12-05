#!/usr/bin/env python3
"""A big body's hit as the game draws it BEFORE and AFTER a change of its painter, under Flashing on, reduced and off.

  python3 src/world/bodies/big/dev/flash-proof.py "<words before>" "<words after>" "<words of the sheets' names>" <dir before>=<dir after> [<dir before>=<dir after> ...]

Each dir is what dev/window-moments.mjs --hits wrote on ONE tree for ONE level (under out/, never committed): its
stills/GIANTS-STILLS.md and the stills that table names (each drawn by tools/view.mjs in the ride's own window, under
one word of the player's `flashing`). A pair is the same level on the two trees. This script
(1) reads both tables and refuses a still whose bytes are not its table's;
(2) refuses a pair of rows that is not of the same ride (the ride's sha256 of the table), step, view and place of
    the body: the two trees then drew the very same moment of the rules;
(3) cuts the body out of every still by one box (its place in the table, its drawn top and side of tops.json and a
    margin of the sheet's own);
(4) PROVES inside the box that on, reduced and off differ from each other on each tree, pixel for pixel (a sheet
    that sets states side by side: the lead's rule of Dec 3, 2026, 11:33 PM MT); a window where they do not is not laid;
(5) COUNTS, a word of `flashing`, the pixels that differ between before and after, inside the box and in the whole
    still, and the most one channel differs by (of 255): this count is what the sheet is for, and none differing
    is said as it is, not refused;
(6) lays a sheet a body, JPEG at quality 92, into the part's proof/: a window a group, the six cuts (a word before,
    the same word after) at 100 percent and under them at 300 percent (nearest neighbour: the game's own pixels,
    none made up), each with its words; where the sheet of all windows is over 3 MB (the proof rule's most a file)
    it is laid a window a sheet instead. The counts are written beside the sheets as flash-by-shape.json.

No number of the game is typed: every length is the table's, the config's or tops.json's; the margin, the
enlargement and the gaps are the sheet's own.
"""
import hashlib
import io
import json
import os
import re
import sys

from PIL import Image, ImageChops, ImageDraw, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..', '..', '..'))
MOST = 3_000_000
NAME_MOST = 240
ENLARGE = 3          # the sheet's own: the second row's enlargement
MARGIN_L = 0.25      # the sheet's own: air round the body's drawn box, in L
GAP, LABEL = 12, 30  # the sheet's own px between the cuts and for a line of words
WINDOWS = [('wide', 'wide'), ('ipad', 'iPad'), ('phoneUpright', 'upright phone'), ('phoneSideways', 'sideways phone')]
BODIES = [
    ('Giant Boar Raider', 'body-la1-giant-boar-raider', 'Boar hit'),
    ('Giant Gargoyle Hound', 'body-la1-giant-gargoyle-hound', 'Hound hit'),
    ('Giant Battering Rammer', 'body-la1-giant-battering-rammer', 'Rammer hit'),
    ('Ironclad Captain', 'body-la1-ironclad-captain', 'Captain hit'),
    ('Siege-Breaker Ogre', 'body-la1-siege-breaker-ogre', 'Ogre hit'),
]
FLASHINGS = ['on', 'reduced', 'off']


def pair(cell, sep):
    return [float(x) for x in cell.strip('()').split(sep)]


def table(folder):
    """A folder's table: its level and seed, and a window's rows with the sha256 of that window's ride."""
    src = os.path.join(ROOT, folder, 'stills')
    rows, level, seed, window, ride = {}, None, None, None, None
    for line in open(os.path.join(src, 'GIANTS-STILLS.md')):
        if line.startswith('# '):
            if "made by the giants' painter" not in line:
                sys.exit(f'flash proof: {folder}: not a table of the painter\'s own rides')
            level = re.search(r': (\S+), rider ', line).group(1)
            seed = re.search(r'seed (\d+)', line).group(1)
        head = re.match(r'## (\w+): .*ride sha256 (\w+)', line)
        if head:
            window, ride = head.group(1), head.group(2)
            continue
        c = [x.strip() for x in line.split('|')]
        if len(c) > 10 and c[2].endswith('.png'):
            (w, h), (mx, my), (bx, by) = pair(c[6], ' x '), pair(c[7], ','), pair(c[8], ',')
            rows.setdefault(window, []).append({'moment': c[1], 'file': os.path.join(src, c[2]), 'sha': c[3], 'step': int(c[4]), 'w': w, 'h': h, 'dx': bx - mx, 'dy': by - my, 'ride': ride, 'said': c[10]})
    return {'level': level, 'seed': seed, 'rows': rows}


def read(row):
    """A row's still, or None where its bytes are not the table's."""
    if not hashlib.sha256(open(row['file'], 'rb').read()).hexdigest().startswith(row['sha']):
        print(f'flash proof: {row["file"]} is not its table\'s still: not laid')
        return None
    return Image.open(row['file']).convert('RGB')


def differing(a, b):
    """How many pixels of two pictures of one size differ, and the most a channel differs by."""
    d = ImageChops.difference(a, b)
    most = max(hi for _, hi in d.getextrema())
    r, g, bl = d.split()
    any_ = ImageChops.lighter(ImageChops.lighter(r, g), bl).point(lambda v: 255 if v else 0)
    return any_.histogram()[255], most


def listed(seq):
    return seq[0] if len(seq) == 1 else ', '.join(seq[:-1]) + ' and ' + seq[-1]


def lay(body, groups, words_before, words_after):
    """The sheet of these groups (a window each): its picture."""
    try:
        font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 18)
    except OSError:
        font = ImageFont.load_default()
    width = max(GAP + 6 * (g['cuts'][0][0].width * ENLARGE + GAP) for g in groups)
    height = LABEL + sum(LABEL * 3 + g['cuts'][0][0].height * (1 + ENLARGE) + GAP * 2 for g in groups)
    sheet = Image.new('RGB', (width, height), (0, 0, 0))
    d = ImageDraw.Draw(sheet)
    d.text((GAP, 6), f'{body}, a hit. Before: {words_before}. After: {words_after}. The game\'s own stills (tools/view.mjs), the body cut out.', fill=(255, 255, 255), font=font)
    y = LABEL
    for g in groups:
        w, h = g['cuts'][0][0].size
        d.text((GAP, y + 6), f'{g["label"]}: level {g["level"]}, seed {g["seed"]}, step {g["step"]}, {g["px"]:.2f} px a L; above at 100 percent, under it at {ENLARGE * 100} percent', fill=(255, 220, 120), font=font)
        y += LABEL
        for k, word in enumerate(FLASHINGS):
            for side in range(2):
                x = GAP + (k * 2 + side) * (w * ENLARGE + GAP)
                n, most = g['counts'][word]['box'], g['counts'][word]['most']
                said = f'Flashing {word}, before' if side == 0 else f'Flashing {word}, after: {n} of {w * h} px differ' + (f', most by {most} of 255' if n else '')
                d.text((x, y + 6), said, fill=(255, 255, 255), font=font)
                cut = g['cuts'][k][side]
                sheet.paste(cut, (x, y + LABEL))
                sheet.paste(cut.resize((w * ENLARGE, h * ENLARGE), Image.NEAREST), (x, y + LABEL + h + GAP))
        y += LABEL * 2 + h * (1 + ENLARGE) + GAP * 2
    return sheet


def main():
    if len(sys.argv) < 5 or any('=' not in p for p in sys.argv[4:]):
        sys.exit(__doc__)
    words_before, words_after, name_words = sys.argv[1:4]
    pairs = [(table(b), table(a)) for b, a in (p.split('=') for p in sys.argv[4:])]
    tops = json.load(open(os.path.join(ROOT, 'src/world/bodies/big/tops.json')))['parts']
    sizes = json.load(open(os.path.join(ROOT, 'config/showcase.json')))['windows']
    ok = True
    for body, part, begins in BODIES:
        groups = []
        for before, after in pairs:
            if before['level'] != after['level'] or before['seed'] != after['seed']:
                sys.exit(f'flash proof: a pair is of two levels or two seeds: {before["level"]} seed {before["seed"]} and {after["level"]} seed {after["seed"]}')
            for window, label in WINDOWS:
                six = [[next((x for x in t['rows'].get(window, []) if x['moment'] == f'{begins}, Flashing {f}'), None) for t in (before, after)] for f in FLASHINGS]
                flat = [r for two in six for r in two]
                if all(r is None for r in flat):
                    continue
                if any(r is None for r in flat):
                    print(f'flash proof: {body}: {label}, level {before["level"]}: TO SEE: not all six stills stand in the two tables: not laid')
                    ok = False
                    continue
                if len({(r['ride'], r['step'], r['w'], r['h'], r['dx'], r['dy']) for r in flat}) != 1:
                    print(f'flash proof: {body}: {label}: NOT PROVED: the six rows are not of one ride, one step, one view and one place: not laid')
                    ok = False
                    continue
                ims = [[read(r) for r in two] for two in six]
                if any(im is None for two in ims for im in two):
                    ok = False
                    continue
                r, first = flat[0], ims[0][0]
                if any(im.size != (sizes[window]['width'], sizes[window]['height']) for two in ims for im in two):
                    print(f'flash proof: {body}: {label}: NOT PROVED: a still is not the window\'s size of the config: not laid')
                    ok = False
                    continue
                t = tops[part]
                px = first.width / r['w']
                cx, feet = (r['dx'] / r['w'] + 0.5) * first.width, (r['dy'] / r['h'] + 0.5) * first.height
                box = (max(0, round(cx - (t['sideL'] + MARGIN_L) * px)), max(0, round(feet - (t['topL'] + MARGIN_L) * px)),
                       min(first.width, round(cx + (t['sideL'] + MARGIN_L) * px)), min(first.height, round(feet + MARGIN_L * px)))
                cuts = [[im.crop(box) for im in two] for two in ims]
                # (4) the three words differ on each tree
                states = True
                for side, tree in enumerate(('before', 'after')):
                    said = []
                    for i in range(3):
                        for j in range(i + 1, 3):
                            n, _ = differing(cuts[i][side], cuts[j][side])
                            said.append(f'{FLASHINGS[i]} and {FLASHINGS[j]} differ in {n} px')
                            states = states and n > 0
                    print(f'flash proof: {body}: {label}: {tree}: inside the box {", ".join(said)}')
                if not states:
                    print(f'flash proof: {body}: {label}: NOT PROVED: two words of `flashing` are one picture inside the box on a tree: not laid')
                    ok = False
                    continue
                # (5) before against after, a word
                counts = {}
                for k, word in enumerate(FLASHINGS):
                    inside, most = differing(cuts[k][0], cuts[k][1])
                    whole, most_whole = differing(ims[k][0], ims[k][1])
                    counts[word] = {'box': inside, 'boxPx': cuts[k][0].width * cuts[k][0].height, 'most': most, 'whole': whole, 'wholePx': first.width * first.height, 'mostWhole': most_whole,
                                    'before': os.path.basename(six[k][0]['file']), 'beforeSha256': six[k][0]['sha'], 'after': os.path.basename(six[k][1]['file']), 'afterSha256': six[k][1]['sha']}
                print(f'flash proof: {body}: {label}: level {before["level"]}, seed {before["seed"]}, step {r["step"]}, ride {r["ride"]}, the box {box[2] - box[0]}x{box[3] - box[1]} px at ({box[0]}, {box[1]}) of {first.width}x{first.height}, {px:.2f} px a L. MEASURED, before against after: '
                      + '; '.join(f'Flashing {w}: {c["box"]} of {c["boxPx"]} px differ inside the box (most by {c["most"]} of 255), {c["whole"]} of {c["wholePx"]} in the whole still (most by {c["mostWhole"]})' for w, c in counts.items()))
                print(f'    {r["said"]}')
                groups.append({'window': window, 'label': label, 'level': before['level'], 'seed': before['seed'], 'step': r['step'], 'ride': r['ride'], 'px': px, 'box': list(box), 'cuts': cuts, 'counts': counts})
        if not groups:
            print(f'flash proof: {body}: no window holds its hit in the tables given: passed over')
            continue
        proof = os.path.join(ROOT, 'assets-src', part, 'proof')
        os.makedirs(proof, exist_ok=True)
        lead = f'Dusk Knight - {body} hit, Flashing on, reduced and off, {name_words}, '
        for old in os.listdir(proof):
            if old.startswith(lead):
                os.remove(os.path.join(proof, old))
        sheets = []
        whole = lay(body, groups, words_before, words_after)
        held = io.BytesIO()
        whole.save(held, 'JPEG', quality=92)
        if held.tell() <= MOST or len(groups) == 1:
            sheets.append((groups, whole, held))
        else:
            for g in groups:
                one = lay(body, [g], words_before, words_after)
                held = io.BytesIO()
                one.save(held, 'JPEG', quality=92)
                sheets.append(([g], one, held))
        for laid, sheet, held in sheets:
            name = f'{lead}{listed([g["label"] for g in laid])}, 100 and {ENLARGE * 100} percent, steps {", ".join(str(g["step"]) for g in laid)} - {sheet.width}x{sheet.height}.jpg'
            if len(name.encode()) > NAME_MOST:
                print(f'flash proof: the name is {len(name.encode())} bytes, over {NAME_MOST}: not written: {name}')
                ok = False
                continue
            with open(os.path.join(proof, name), 'wb') as f:
                f.write(held.getvalue())
            print(f'flash proof: {name}  {held.tell()} bytes{"  OVER 3 MB" if held.tell() > MOST else ""}')
            if held.tell() > MOST:
                ok = False
        with open(os.path.join(proof, 'flash-by-shape.json'), 'w', newline='\n') as f:
            json.dump({'body': body, 'before': words_before, 'after': words_after,
                       'windows': [{k: g[k] for k in ('window', 'level', 'seed', 'step', 'ride', 'box', 'counts')} | {'pxPerL': round(g['px'], 3)} for g in groups]}, f, indent=1)
            f.write('\n')
    sys.exit(0 if ok else 1)


if __name__ == '__main__':
    main()
