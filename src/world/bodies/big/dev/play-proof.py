#!/usr/bin/env python3
"""A big body AT PLAY as the game draws it on one tree: a tell, its hit under Flashing on, reduced and off, its flinch.

  python3 src/world/bodies/big/dev/play-proof.py "<words of the tree, for the sheets' names>" <dir> [<dir> ...]

Each dir is what dev/window-moments.mjs --hits wrote on ONE tree for ONE level (under out/, never committed): its
stills/GIANTS-STILLS.md and the stills that table names (each drawn by tools/view.mjs in the ride's own window). This
script
(1) reads the table and refuses a still whose bytes are not its table's;
(2) cuts the body out of every still of a window by one box in L (its place in the table, its drawn top and side
    of tops.json and a margin of the sheet's own), each still's box round the body's own place in that still and at
    that still's OWN px a L (the field's zoom moves the width of the view through a level, src/sim/rider/
    field-zoom.ts: two stills of two steps may be of two scales, and each is laid as the game drew it, none
    resized; a box that would cross the still's edge is moved inside it, never made smaller); a moment whose still
    is an earlier moment's own file is laid once, under both names;
(3) PROVES inside the boxes that the cuts of a window differ from each other pixel for pixel (a sheet that sets
    states side by side: the lead's rule of Dec 3, 2026, 11:33 PM MT), with how many pixels each pair of one step
    differs by (two cuts of two scales are two sizes of picture and differ by that); a window where two cuts are
    one picture is not laid and the script ends in a fault;
(4) lays a sheet a body, JPEG at quality 92, into the part's proof/: a window a group, the moments side by side in
    the order of MOMENTS at 100 percent and under them at 300 percent (nearest neighbour: the game's own pixels,
    none made up), each with its words and its step; where the sheet of all windows is over 3 MB (the proof rule's
    most a file) it is laid a window a sheet instead. What was proved is written beside the sheets as at-play.json.

A moment the table does not hold in a window is passed over and said. No number of the game is typed: every length
is the table's, the config's or tops.json's; the margin, the enlargement and the gaps are the sheet's own.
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
GAP, LABEL = 12, 46  # the sheet's own px between the cuts and for a line of words
WINDOWS = [('wide', 'wide'), ('ipad', 'iPad'), ('phoneUpright', 'upright phone'), ('phoneSideways', 'sideways phone')]
# A giant's moments: the end of the row's words (after the body's own word) and the words over the cut.
GIANT = [(' giant tell', 'a tell'), (' giant hit, Flashing on', 'hit, Flashing on'), (' giant hit, Flashing reduced', 'hit, Flashing reduced'),
         (' giant hit, Flashing off', 'hit, Flashing off'), (' giant flinch, Flashing off', 'flinch, Flashing off')]
ELITE = [(' Kennel Call tell', 'Kennel Call, tell'), (' Chain-Collar Lash tell', 'Chain-Collar Lash, tell'), (' hit, Flashing on', 'hit, Flashing on'),
         (' hit, Flashing reduced', 'hit, Flashing reduced'), (' hit, Flashing off', 'hit, Flashing off'), (' frozen', 'frozen')]
# The bodies: the name, the part, the word its rows begin with (dev/window-moments.mjs, MOMENTS) and its moments.
BODIES = [
    ('Houndmaster', 'body-la1-houndmaster', 'Houndmaster', ELITE),
    ('Giant Jackal Raider', 'body-la4-giant-jackal-raider', 'Jackal', GIANT),
    ('Giant Sand Skitterer', 'body-la4-giant-sand-skitterer', 'Skitterer', GIANT),
    ('Giant Sandstone Golem', 'body-la4-giant-sandstone-golem', 'Golem', GIANT),
    ('Giant Frost Draugr', 'body-la5-giant-frost-draugr', 'Draugr', GIANT),
    ('Giant Snow Stalker', 'body-la5-giant-snow-stalker', 'Stalker', GIANT),
    ('Giant Glacial Ram', 'body-la5-giant-glacial-ram', 'Glacial Ram', GIANT),
    ('Giant Redcap Cutthroat', 'body-la7-giant-redcap-cutthroat', 'Redcap', GIANT),
    ('Giant Gloam Hound', 'body-la7-giant-gloam-hound', 'Gloam Hound', GIANT),
    ('Giant Blackthorn Knight', 'body-la7-giant-blackthorn-knight', 'Blackthorn Knight', GIANT),
    ('Giant Brazen Eye-Wheel', 'body-la8-giant-brazen-eye-wheel', 'Eye-Wheel', GIANT),
    ('Giant Dawn Lancer', 'body-la8-giant-dawn-lancer', 'Dawn Lancer', GIANT),
    ('Giant Marble Acolyte', 'body-la8-giant-marble-acolyte', 'Marble Acolyte', GIANT),
]


def pair(cell, sep):
    return [float(x) for x in cell.strip('()').split(sep)]


def table(folder):
    """A folder's table: its level, seed and tree, and a window's rows with the sha256 of that window's ride."""
    src = os.path.join(ROOT, folder, 'stills')
    rows, level, seed, tree, window, ride = {}, None, None, None, None, None
    for line in open(os.path.join(src, 'GIANTS-STILLS.md')):
        if line.startswith('# '):
            if "made by the giants' painter" not in line:
                sys.exit(f'play proof: {folder}: not a table of the painter\'s own rides')
            level = re.search(r': (\S+), rider ', line).group(1)
            seed = re.search(r'seed (\d+)', line).group(1)
        said = re.match(r'Tree: (\w+)', line)
        if said:
            tree = said.group(1)
        head = re.match(r'## (\w+): .*ride sha256 (\w+)', line)
        if head:
            window, ride = head.group(1), head.group(2)
            continue
        c = [x.strip() for x in line.split('|')]
        if len(c) > 10 and c[2].endswith('.png'):
            (w, h), (mx, my), (bx, by) = pair(c[6], ' x '), pair(c[7], ','), pair(c[8], ',')
            rows.setdefault(window, []).append({'moment': c[1], 'file': os.path.join(src, c[2]), 'sha': c[3], 'step': int(c[4]), 'w': w, 'h': h, 'dx': bx - mx, 'dy': by - my, 'ride': ride, 'said': c[10]})
    if level is None or tree is None:
        sys.exit(f'play proof: {folder}: the table names no level or no tree')
    return {'folder': folder, 'level': level, 'seed': seed, 'tree': tree, 'rows': rows}


def read(row):
    """A row's still, or None where its bytes are not the table's."""
    if not hashlib.sha256(open(row['file'], 'rb').read()).hexdigest().startswith(row['sha']):
        print(f'play proof: {row["file"]} is not its table\'s still: not laid')
        return None
    return Image.open(row['file']).convert('RGB')


def differing(a, b):
    """How many pixels of two pictures of one size differ (by colour: red, green or blue)."""
    r, g, bl = ImageChops.difference(a, b).split()
    any_ = ImageChops.lighter(ImageChops.lighter(r, g), bl).point(lambda v: 255 if v else 0)
    return any_.histogram()[255]


def listed(seq):
    return seq[0] if len(seq) == 1 else ', '.join(seq[:-1]) + ' and ' + seq[-1]


def lay(body, groups, tree_words):
    """The sheet of these groups (a window each): its picture. A cut's words stand in two lines (the moment, its step)
    and the sheet is as wide as its widest line, so that no words run into their neighbour's or off the sheet."""
    try:
        font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 30)
    except OSError:
        font = ImageFont.load_default()
    head = f'{body} at play, {tree_words}. The game\'s own stills (tools/view.mjs), the body cut out.'
    scale = lambda g: (f'{g["px"][0]:.2f} px a L' if len(set(g['px'])) == 1 else f'{min(g["px"]):.2f} to {max(g["px"]):.2f} px a L (the field\'s zoom moves the view; each cut at its still\'s own)')
    lines = [f'{g["label"]}: level {g["level"]}, seed {g["seed"]}, {scale(g)}; above at 100 percent, under it at {ENLARGE * 100} percent' for g in groups]
    most = [(max(c.width for c in g['cuts']), max(c.height for c in g['cuts'])) for g in groups]
    pitch = [max([m[0] * ENLARGE] + [int(font.getlength(t)) + 1 for t in g['words']]) + GAP for g, m in zip(groups, most)]
    width = max([GAP + len(g['cuts']) * p for g, p in zip(groups, pitch)] + [int(font.getlength(t)) + 1 + GAP * 2 for t in [head, *lines]])
    height = LABEL + sum(LABEL * 3 + m[1] * (1 + ENLARGE) + GAP * 2 for m in most)
    sheet = Image.new('RGB', (width, height), (0, 0, 0))
    d = ImageDraw.Draw(sheet)
    d.text((GAP, 6), head, fill=(255, 255, 255), font=font)
    y = LABEL
    for g, line, p, (_, h) in zip(groups, lines, pitch, most):
        d.text((GAP, y + 6), line, fill=(255, 220, 120), font=font)
        y += LABEL
        for k, cut in enumerate(g['cuts']):
            x = GAP + k * p
            d.text((x, y + 6), g['words'][k], fill=(255, 255, 255), font=font)
            d.text((x, y + LABEL + 6), f'step {g["steps"][k]}' + ('' if len(set(g['px'])) == 1 else f', {g["px"][k]:.2f} px a L'), fill=(190, 190, 190), font=font)
            # a smaller cut (a wider view at its step) stands on the row's floor, so that the feet of the cuts line up
            sheet.paste(cut, (x, y + LABEL * 2 + h - cut.height))
            sheet.paste(cut.resize((cut.width * ENLARGE, cut.height * ENLARGE), Image.NEAREST), (x, y + LABEL * 2 + h + GAP + (h - cut.height) * ENLARGE))
        y += LABEL * 2 + h * (1 + ENLARGE) + GAP * 2
    return sheet


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    tree_words = sys.argv[1]
    tables = [table(folder) for folder in sys.argv[2:]]
    tops = json.load(open(os.path.join(ROOT, 'src/world/bodies/big/tops.json')))['parts']
    sizes = json.load(open(os.path.join(ROOT, 'config/showcase.json')))['windows']
    ok = True
    for body, part, begins, moments in BODIES:
        groups = []
        for t in tables:
            for window, label in WINDOWS:
                found = [(next((x for x in t['rows'].get(window, []) if x['moment'] == begins + end), None), words) for end, words in moments]
                missing = [words for row, words in found if row is None]
                found = [(row, words) for row, words in found if row is not None]
                if not found:
                    continue
                if missing:
                    print(f'play proof: {body}: {label}, level {t["level"]}: the table holds no {listed(missing)} in this window: passed over')
                # A moment whose still is an earlier moment's own file (one step, one word of `flashing`) is laid once, under both names.
                once = []
                for row, words in found:
                    same = next((k for k, (r, _) in enumerate(once) if r['file'] == row['file']), None)
                    if same is None:
                        once.append((row, words))
                    else:
                        both = f'{once[same][1].split(",")[0]} and {words}'
                        print(f'play proof: {body}: {label}, level {t["level"]}: {words} is the still of {once[same][1]} (step {row["step"]}): laid once, as {both}')
                        once[same] = (once[same][0], both)
                found = once
                ims = [read(row) for row, _ in found]
                if any(im is None for im in ims):
                    ok = False
                    continue
                first = ims[0]
                if any(im.size != (sizes[window]['width'], sizes[window]['height']) for im in ims):
                    print(f'play proof: {body}: {label}: NOT PROVED: a still is not the window\'s size of the config: not laid')
                    ok = False
                    continue
                top = tops[part]
                cuts, boxes, pxs = [], [], []
                for (row, _), im in zip(found, ims):
                    px = im.width / row['w']  # this still's own scale: the field's zoom moves the view's width
                    bw, bh = round(2 * (top['sideL'] + MARGIN_L) * px), round((top['topL'] + 2 * MARGIN_L) * px)
                    pxs.append(px)
                    cx, feet = (row['dx'] / row['w'] + 0.5) * im.width, (row['dy'] / row['h'] + 0.5) * im.height
                    x0 = min(max(0, round(cx - bw / 2)), im.width - bw)
                    y0 = min(max(0, round(feet + MARGIN_L * px) - bh), im.height - bh)
                    boxes.append([x0, y0, x0 + bw, y0 + bh])
                    cuts.append(im.crop((x0, y0, x0 + bw, y0 + bh)))
                # (3) every cut differs from every other; the pairs of one step are counted and said
                differ, pairs = True, []
                for i in range(len(cuts)):
                    for j in range(i + 1, len(cuts)):
                        if cuts[i].size != cuts[j].size:
                            if found[i][0]['step'] == found[j][0]['step']:
                                print(f'play proof: {body}: {label}: NOT PROVED: two stills of one step are of two scales: not laid')
                                differ = False
                            continue  # two scales, two sizes of picture
                        n = differing(cuts[i], cuts[j])
                        differ = differ and n > 0
                        if found[i][0]['step'] == found[j][0]['step']:
                            pairs.append({'a': found[i][1], 'b': found[j][1], 'step': found[i][0]['step'], 'differ': n, 'of': cuts[i].width * cuts[i].height})
                print(f'play proof: {body}: {label}: level {t["level"]}, seed {t["seed"]}, tree {t["tree"]}, the boxes {' '.join(sorted({f'{c.width}x{c.height}' for c in cuts}))} px, {min(pxs):.2f} to {max(pxs):.2f} px a L; {len(cuts)} cuts, every one differs from every other: {"yes" if differ else "NO"}; '
                      + '; '.join(f'{p["a"]} and {p["b"]} (one step) differ in {p["differ"]} of {p["of"]} px' for p in pairs))
                if not differ:
                    print(f'play proof: {body}: {label}: NOT PROVED: two cuts are one picture inside the box: not laid')
                    ok = False
                    continue
                groups.append({'window': window, 'label': label, 'level': t['level'], 'seed': t['seed'], 'tree': t['tree'], 'px': pxs, 'cuts': cuts, 'boxes': boxes,
                               'words': [words for _, words in found], 'steps': [row['step'] for row, _ in found], 'rides': sorted({row['ride'] for row, _ in found}), 'pairs': pairs,
                               'stills': [{'moment': row['moment'], 'file': os.path.basename(row['file']), 'sha256': row['sha'], 'step': row['step'], 'said': row['said']} for row, _ in found]})
        if not groups:
            print(f'play proof: {body}: no window holds a moment of it in the tables given: passed over')
            continue
        proof = os.path.join(ROOT, 'assets-src', part, 'proof')
        os.makedirs(proof, exist_ok=True)
        lead = f'Dusk Knight - {body} at play, {tree_words}, '
        for old in os.listdir(proof):
            if old.startswith(lead):
                os.remove(os.path.join(proof, old))
        sheets = []
        whole = lay(body, groups, tree_words)
        held = io.BytesIO()
        whole.save(held, 'JPEG', quality=92)
        if held.tell() <= MOST or len(groups) == 1:
            sheets.append((groups, whole, held))
        else:
            for g in groups:
                one = lay(body, [g], tree_words)
                held = io.BytesIO()
                one.save(held, 'JPEG', quality=92)
                sheets.append(([g], one, held))
        written = []
        for laid, sheet, held in sheets:
            levels = listed(sorted({g['level'] for g in laid}))
            name = f'{lead}{listed([g["label"] for g in laid])}, level {levels}, 100 and {ENLARGE * 100} percent - {sheet.width}x{sheet.height}.jpg'
            if len(name.encode()) > NAME_MOST:
                print(f'play proof: the name is {len(name.encode())} bytes, over {NAME_MOST}: not written: {name}')
                ok = False
                continue
            with open(os.path.join(proof, name), 'wb') as f:
                f.write(held.getvalue())
            written.append({'file': name, 'bytes': held.tell(), 'sha256': hashlib.sha256(held.getvalue()).hexdigest()})
            print(f'play proof: {name}  {held.tell()} bytes{"  OVER 3 MB" if held.tell() > MOST else ""}')
            if held.tell() > MOST:
                ok = False
        with open(os.path.join(proof, 'at-play.json'), 'w', newline='\n') as f:
            json.dump({'body': body, 'tree': tree_words, 'sheets': written,
                       'windows': [{k: g[k] for k in ('window', 'level', 'seed', 'tree', 'rides', 'boxes', 'pairs', 'stills')} | {'pxPerL': [round(v, 3) for v in g['px']]} for g in groups]}, f, indent=1)
            f.write('\n')
    sys.exit(0 if ok else 1)


if __name__ == '__main__':
    main()
