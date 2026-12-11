"""A BIG BODY KILLED INSIDE A CARD, BEFORE BESIDE NOW: one sheet, key by key.

    python3 src/world/bodies/big/dev/blow-sheet.py <folder> <part folder> "<body's name>" "<main>" [times=<each pixel so many times, 2>]
        [record=<the record's name in place of the part's: a body whose own part folder is another painter's is laid in a folder of mine>]

The folder is the --out of `still.mjs ... --blow <state>:<card>:<share>[,...]`: for each death named two strips of
ONE body alone on a flat ground, drawn by the game's painter through a sink of the page's own (dev.ts, blow, strip),
a cell a tick, the same ticks in both, with FACTS-fight<n>.json (each cell's tick, the key the painter named and
whether the pose is laid away from its aim):
  blow-<n>-before-<window>-1x.png   the dead item as the scene lays it under this tree: `deadAt`, `hitAt`
  blow-<n>-now-<window>-1x.png      the dead item as the contract builder's head has the scene lay it: the same and
                                    `diedIn`, `card`, `stateSince`, `until`
NO RULES AND NO SCENE: the strips show the PAINTER told those words. The scene lays none of them under this tree,
so a row NOW is no claim of what the game shows at play.

Laid: for each death two rows, BEFORE over NOW, the same ticks in both columns: the ticks alive before the blow,
then every tick at which either row's painter says another thing (a key, or the side laid away) than on the tick
before it (the fall's last ticks, in which the last key pales to nothing, are not laid). A cell is cut to the box of
all that is drawn in any cell laid, the same box for all, each pixel laid `times` times (nearest: no pixel is made
here). Under each cell its tick and what the painter said. Written under <part folder>/proof/ as a JPEG of quality
92, with BLOW-<part>.json beside it. Reads no clock and no random number; types no number of the game (the ticks
are the strips' own facts).
"""
import hashlib, json, os, subprocess, sys
from PIL import Image, ImageChops, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..', '..'))
MOST = 3_000_000   # the lead's rule: a proof file of no more bytes than this
INK, PAPER, DIM, MARK = (236, 232, 222), (24, 22, 26), (170, 164, 176), (232, 176, 84)
ROWS = [('before', 'BEFORE', 'the dead item as the scene lays it under this tree: deadAt and hitAt, no word of the card'),
        ('now', 'NOW', "the dead item as the contract builder's head has the scene lay it: the same, and diedIn, card, stateSince, until")]


def tree():
    git = lambda *a: subprocess.run(['git', *a], cwd=ROOT, capture_output=True, text=True).stdout.strip()
    dirty = [l for l in git('status', '--porcelain', '--', 'src', 'assets-src').splitlines() if '/proof/' not in l]
    return f"{git('rev-parse', 'HEAD')}, {len(dirty)} uncommitted file(s) of src/ or assets-src/"


def cut(draw, text, font, width):
    while draw.textlength(text, font=font) > width:
        text = text[:-1]
    return text


def cell(im, f, i):
    cw, ch, per = f['cellW'], f['cellH'], f['perRow']
    x, y = round((i % per) * cw), round((i // per) * ch)
    return im.crop((x, y, x + round(cw), y + round(ch)))


def key_of(label):
    return label.rsplit(': ', 1)[1]


def main():
    more = dict(a.split('=', 1) for a in sys.argv[5:] if '=' in a)
    v = sys.argv[:5]
    if len(v) != 5 or len(more) != len(sys.argv) - 5 or any(k not in ('times', 'record') for k in more):
        sys.exit(__doc__)
    folder, part, body, main_text = v[1:5]
    times = int(more.get('times', 2))
    names = [n for n in os.listdir(os.path.join(ROOT, folder)) if n.startswith('FACTS-') and n.endswith('.json')]
    if len(names) != 1:
        sys.exit(f'{folder}: one FACTS file is asked, {len(names)} stand')
    whole = json.load(open(os.path.join(ROOT, folder, names[0])))
    if whole.get('asBefore'):
        sys.exit(f'{folder}: strips of --as-before on are of another painter than the tree\'s')
    stills = [s for s in whole['stills'] if 'blow' in s and s['window'] == 'wide']
    deaths = sorted({s['of'] for s in stills})
    groups = []
    for k in deaths:
        facts = {s['blow']: s for s in stills if s['of'] == k}
        if sorted(facts) != ['before', 'now']:
            sys.exit(f'{folder}: the two strips of death {k} at the wide window are asked, {sorted(facts)} stand')
        b, n = facts['before'], facts['now']
        if len(b['labels']) != len(n['labels']) or any(b[x] != n[x] for x in ('cellW', 'cellH', 'perRow', 'lead', 'ticks', 'past', 'state', 'card', 'ground', 'pxPerL')):
            sys.exit(f'{folder}: the two strips of death {k} are not of the same ticks and cells')
        count, lead = len(b['labels']), b['lead']
        said = {w: [key_of(l) for l in facts[w]['labels']] for w in facts}
        # the cells laid: the ticks alive, and each tick either row's painter says another thing
        picks = sorted(set(range(lead)) | {lead} | {i for i in range(1, count) if any(said[w][i] != said[w][i - 1] for w in said)})
        strips = {w: Image.open(os.path.join(ROOT, facts[w]['file'])).convert('RGB') for w in facts}
        groups.append({'k': k, 'facts': facts, 'count': count, 'lead': lead, 'said': said, 'picks': picks,
                       'cells': {w: [cell(strips[w], facts[w], i) for i in picks] for w in facts},
                       'differ': [i for i in range(count) if said['before'][i] != said['now'][i]]})
    if not groups:
        sys.exit(f'{folder}: no strip of --blow at the wide window stands')
    g0 = groups[0]['facts']['before']
    if any(g['facts']['before'][x] != g0[x] for g in groups for x in ('cellW', 'cellH', 'ground', 'pxPerL')):
        sys.exit(f'{folder}: the deaths are not of the same cells')
    ground = ((g0['ground'] >> 16) & 0xff, (g0['ground'] >> 8) & 0xff, g0['ground'] & 0xff)
    # the box of all that is drawn in any cell laid: where a pixel is not the ground
    box = None
    for g in groups:
        for w in g['cells']:
            for c in g['cells'][w]:
                bb = ImageChops.difference(c, Image.new('RGB', c.size, ground)).getbbox()
                if bb:
                    box = bb if box is None else (min(box[0], bb[0]), min(box[1], bb[1]), max(box[2], bb[2]), max(box[3], bb[3]))
    if box is None:
        sys.exit(f'{folder}: nothing is drawn in any cell')
    pad = 6
    cw0, ch0 = groups[0]['cells']['before'][0].size
    box = (max(box[0] - pad, 0), max(box[1] - pad, 0), min(box[2] + pad, cw0), min(box[3] + pad, ch0))
    w, h = (box[2] - box[0]) * times, (box[3] - box[1]) * times
    big, small, tiny = ImageFont.load_default(size=22), ImageFont.load_default(size=17), ImageFont.load_default(size=15)
    head, band, label, gap = 64, 30, 46, 2
    most = max(len(g['picks']) for g in groups)
    foot = 12 + 24 * (len(groups) + 4)
    width = most * w + (most - 1) * gap
    height = head + len(groups) * len(ROWS) * (band + h + label) + foot
    im = Image.new('RGB', (width, height), PAPER)
    d = ImageDraw.Draw(im)
    d.text((12, 6), cut(d, f'Dusk Knight - Work In Progress - {body}: killed inside a card, before and now', big, width - 24), font=big, fill=INK)
    d.text((12, 36), cut(d, f"the game's painter told those words on the page's own flat ground, the body alone: NO RULES, NO SCENE, NO CLAIM AT PLAY (the scene lays none of the new words under this tree); wide window, each pixel {times} times", small, width - 24), font=small, fill=DIM)
    laid, lines = [], []
    for gi, g in enumerate(groups):
        b = g['facts']['before']
        for r, (way, name, told) in enumerate(ROWS):
            y0 = head + (gi * len(ROWS) + r) * (band + h + label)
            d.text((12, y0 + 4), cut(d, f"KILLED IN THE {b['state'].upper()} OF {b['card']}, {name}: {told}", small, width - 24), font=small, fill=MARK)
            for k, i in enumerate(g['picks']):
                x = k * (w + gap)
                c = g['cells'][way][k].crop(box)
                im.paste(c if times == 1 else c.resize((w, h), Image.NEAREST), (x, y0 + band))
                lab = g['facts'][way]['labels'][i]
                tick, named = lab.rsplit(': ', 1)
                d.text((x + 6, y0 + band + h + 4), cut(d, tick, tiny, w - 12), font=tiny, fill=INK)
                d.text((x + 6, y0 + band + h + 23), cut(d, named, tiny, w - 12), font=tiny, fill=MARK if i >= g['lead'] and g['said']['before'][i] != g['said']['now'][i] else INK)
                laid.append({'death': g['k'], 'row': way, 'cell': i, 'label': lab})
        differ = g['differ']
        lines.append(f"{b['state']} of {b['card']}: the blow with {b['past']} of its {b['ticks']} ticks past; ticks alive before it: {g['lead']}; the death {g['count'] - g['lead']} ticks (hitstop {b['hitstop']}, the fall {b['fallTicks']}); "
                     f"the two rows say another thing in {len(differ)} of them" + (f", ticks {differ[0] - g['lead']} to {differ[-1] - g['lead']}" if differ else ''))
    lines += [
        "laid: the ticks alive and each tick either row's painter says another thing (the last key then pales to nothing, not laid); what it said is marked where the two rows differ on that tick",
        "the item's aim is the strip's own in every cell (angle 0, to the side it faces); 'laid away': the pose is drawn on the side away from that aim",
        f"pack: {'the committed pack (public/assets)' if whole['pack'] == 'public/assets' else whole['pack']}",
        f'main {main_text}',
    ]
    for k, text in enumerate(lines):
        d.text((12, height - foot + 6 + 24 * k), cut(d, text, small, width - 24), font=small, fill=DIM)
    out_dir = os.path.join(ROOT, 'assets-src', part, 'proof')
    os.makedirs(out_dir, exist_ok=True)
    name = f'Dusk Knight - Work In Progress - {body}, killed inside a card, before and now - {width}x{height}.jpg'
    path = os.path.join(out_dir, name)
    im.save(path, quality=92)
    size = os.path.getsize(path)
    if size > MOST:
        os.remove(path)
        sys.exit(f'{name}: {size} bytes, more than {MOST}')
    json.dump({'sheet': name, 'bytes': size, 'sha256': hashlib.sha256(open(path, 'rb').read()).hexdigest(), 'width': width, 'height': height, 'coding': 'JPEG, quality 92',
               'main': main_text, 'pack': whole['pack'], 'folder': folder, 'times': times, 'box': box,
               'deaths': [{'strips': {w: {x: g['facts'][w][x] for x in ('file', 'sha256', 'width', 'height', 'cellW', 'cellH', 'perRow', 'pxPerL', 'state', 'card', 'share', 'ticks', 'past', 'lead', 'hitstop', 'fallTicks', 'ground')} for w in g['facts']},
                           'said': g['said'], 'ticksOfTheDeathSaidApart': [i - g['lead'] for i in g['differ']]} for g in groups],
               'laid': laid, 'treeOfTheSheet': tree()},
              open(os.path.join(out_dir, f"BLOW-{more.get('record', part.replace('body-', ''))}.json"), 'w'), indent=1)
    print(f"{name}: {size} bytes; {'; '.join(str(len(g['picks'])) + ' of ' + str(g['count']) + ' cells a row, apart in ' + str(len(g['differ'])) + ' ticks' for g in groups)}")


if __name__ == '__main__':
    main()
