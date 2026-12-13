"""A GIANT KILLED AS ITS OPENING CLOSES, BEFORE BESIDE NOW: one sheet, key by key.

    python3 src/world/bodies/big/dev/closing-sheet.py <folder> <part folder> "<body's name>" "<main>" [times=<each pixel so many times, 2>]

The folder is the --out of `still.mjs ... --closing <share>:<ticks alive>:<cells a row>`: two strips of ONE body
alone on a flat ground, drawn by the game's painter through a sink of the page's own (dev.ts, closing, strip), a
cell a tick, the same ticks in both, with FACTS-fight<n>.json (each cell's tick and the key the painter named):
  closing-before-<window>-1x.png   the dead item as the scene lays it under this tree: `deadAt`, `hitAt`, the bit `open`
  closing-now-<window>-1x.png      the dead item as the contract builder's clause has the scene lay it: the same and
                                   `stateSince`, `until`, `diedIn`
NO RULES AND NO SCENE: the strips show the PAINTER told those words. The scene lays none of them under this tree,
so the row NOW is no claim of what the game shows at play.

Laid: two rows, BEFORE over NOW, the same ticks in both columns: the ticks alive before the blow, then every tick
at which either row's painter names another key than on the tick before it (the fall's last ticks, in which
the last key pales to nothing, are not laid). A cell is cut to the box of all that is drawn in any cell laid, the same
box for all, each pixel laid `times` times (nearest: no pixel is made here). Under each cell its tick and the key
named. Written under <part folder>/proof/ as a JPEG of quality 92, with CLOSING-<part>.json beside it. Reads no
clock and no random number; types no number of the game (the ticks are the strips' own facts).
"""
import hashlib, json, os, subprocess, sys
from PIL import Image, ImageChops, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..', '..'))
MOST = 3_000_000   # the lead's rule: a proof file of no more bytes than this
INK, PAPER, DIM, MARK = (236, 232, 222), (24, 22, 26), (170, 164, 176), (232, 176, 84)
ROWS = [('before', 'BEFORE', 'the dead item as the scene lays it under this tree: deadAt, hitAt and the bit open, no clock'),
        ('now', 'NOW', "the dead item as the contract builder's clause has the scene lay it: the same, and stateSince, until, diedIn")]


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
    return label.rsplit(': ', 1)[1].split(',')[0]


def main():
    more = dict(a.split('=', 1) for a in sys.argv[5:] if '=' in a)
    v = sys.argv[:5]
    if len(v) != 5 or len(more) != len(sys.argv) - 5 or any(k != 'times' for k in more):
        sys.exit(__doc__)
    folder, part, body, main_text = v[1:5]
    times = int(more.get('times', 2))
    names = [n for n in os.listdir(os.path.join(ROOT, folder)) if n.startswith('FACTS-') and n.endswith('.json')]
    if len(names) != 1:
        sys.exit(f'{folder}: one FACTS file is asked, {len(names)} stand')
    whole = json.load(open(os.path.join(ROOT, folder, names[0])))
    if whole.get('asBefore'):
        sys.exit(f'{folder}: strips of --as-before on are of another painter than the tree\'s')
    facts = {s['closing']: s for s in whole['stills'] if 'closing' in s and s['window'] == 'wide'}
    if sorted(facts) != ['before', 'now']:
        sys.exit(f'{folder}: the two strips of --closing at the wide window are asked, {sorted(facts)} stand')
    b, n = facts['before'], facts['now']
    if len(b['labels']) != len(n['labels']) or any(b[k] != n[k] for k in ('cellW', 'cellH', 'perRow', 'lead', 'tail', 'left', 'ground', 'pxPerL')):
        sys.exit(f'{folder}: the two strips are not of the same ticks and cells')
    count, lead = len(b['labels']), b['lead']
    keys = {w: [key_of(l) for l in facts[w]['labels']] for w in facts}
    # the cells laid: the ticks alive, and each tick a key is switched in either row
    picks = sorted(set(range(lead)) | {lead} | {i for i in range(1, count) if any(keys[w][i] != keys[w][i - 1] for w in keys)})
    strips = {w: Image.open(os.path.join(ROOT, facts[w]['file'])).convert('RGB') for w in facts}
    ground = ((b['ground'] >> 16) & 0xff, (b['ground'] >> 8) & 0xff, b['ground'] & 0xff)
    cells = {w: [cell(strips[w], facts[w], i) for i in picks] for w in facts}
    # the box of all that is drawn in any cell laid: where a pixel is not the ground
    box = None
    for w in cells:
        for c in cells[w]:
            flat = Image.new('RGB', c.size, ground)
            bb = ImageChops.difference(c, flat).getbbox()
            if bb:
                box = bb if box is None else (min(box[0], bb[0]), min(box[1], bb[1]), max(box[2], bb[2]), max(box[3], bb[3]))
    if box is None:
        sys.exit(f'{folder}: nothing is drawn in any cell')
    pad = 6
    cw0, ch0 = cells['before'][0].size
    box = (max(box[0] - pad, 0), max(box[1] - pad, 0), min(box[2] + pad, cw0), min(box[3] + pad, ch0))
    w, h = (box[2] - box[0]) * times, (box[3] - box[1]) * times
    big, small, tiny = ImageFont.load_default(size=22), ImageFont.load_default(size=17), ImageFont.load_default(size=15)
    head, band, label, foot, gap = 64, 30, 46, 156, 2
    width = len(picks) * w + (len(picks) - 1) * gap
    height = head + len(ROWS) * (band + h + label) + foot
    im = Image.new('RGB', (width, height), PAPER)
    d = ImageDraw.Draw(im)
    d.text((12, 6), cut(d, f'Dusk Knight - Work In Progress - {body}: killed as its opening closes, before and now', big, width - 24), font=big, fill=INK)
    d.text((12, 36), cut(d, f"the game's painter told those words on the page's own flat ground, the body alone: NO RULES, NO SCENE, NO CLAIM AT PLAY (the scene lays none of the new words under this tree); wide window, each pixel {times} times", small, width - 24), font=small, fill=DIM)
    laid = []
    for r, (way, name, said) in enumerate(ROWS):
        y0 = head + r * (band + h + label)
        d.text((12, y0 + 4), cut(d, f'{name}: {said}', small, width - 24), font=small, fill=MARK)
        for k, i in enumerate(picks):
            x = k * (w + gap)
            c = cells[way][k].crop(box)
            im.paste(c if times == 1 else c.resize((w, h), Image.NEAREST), (x, y0 + band))
            lab = facts[way]['labels'][i]
            tick, named = lab.rsplit(': ', 1)
            d.text((x + 6, y0 + band + h + 4), cut(d, tick, tiny, w - 12), font=tiny, fill=INK)
            d.text((x + 6, y0 + band + h + 23), cut(d, named, tiny, w - 12), font=tiny, fill=MARK if i >= lead and keys['before'][i] != keys['now'][i] else INK)
            laid.append({'row': way, 'cell': i, 'label': lab})
    differ = [i for i in range(count) if keys['before'][i] != keys['now'][i]]
    lines = (
        f"the blow falls with {b['left']} of the {b['tail']} ticks left in which the body's keys of coming up stand as the opening closes; ticks alive before it: {lead}; then the death tick by tick ({count - lead} ticks, hitstop {b['hitstop']}, the fall {b['fallTicks']})",
        f"laid: the ticks alive and each tick either row's painter names another key (the last key then pales to nothing, not laid): {len(picks)} of {count} cells a row; the key's name is marked where the two rows name another key on that tick",
        f"the two rows name another key in {len(differ)} of the {count - lead} ticks of the death" + (f", ticks {differ[0] - lead} to {differ[-1] - lead}" if differ else ''),
        "an ease the body's clips name out of the opening's key (the row BEFORE alone) is drawn in the cells it falls in and not laid tick by tick here",
        f"pack: {'the committed pack (public/assets)' if whole['pack'] == 'public/assets' else whole['pack']}",
        f'main {main_text}',
    )
    for k, text in enumerate(lines):
        d.text((12, height - foot + 6 + 24 * k), cut(d, text, small, width - 24), font=small, fill=DIM)
    out_dir = os.path.join(ROOT, 'assets-src', part, 'proof')
    os.makedirs(out_dir, exist_ok=True)
    name = f'Dusk Knight - Work In Progress - {body}, killed as its opening closes, before and now - {width}x{height}.jpg'
    path = os.path.join(out_dir, name)
    im.save(path, quality=92)
    size = os.path.getsize(path)
    if size > MOST:
        os.remove(path)
        sys.exit(f'{name}: {size} bytes, more than {MOST}')
    json.dump({'sheet': name, 'bytes': size, 'sha256': hashlib.sha256(open(path, 'rb').read()).hexdigest(), 'width': width, 'height': height, 'coding': 'JPEG, quality 92',
               'main': main_text, 'pack': whole['pack'], 'folder': folder, 'times': times, 'box': box,
               'strips': {w: {k: facts[w][k] for k in ('file', 'sha256', 'width', 'height', 'cellW', 'cellH', 'perRow', 'pxPerL', 'gone', 'lead', 'tail', 'left', 'opening', 'hitstop', 'fallTicks', 'ground')} for w in facts},
               'keys': keys, 'ticksOfTheDeathNamedApart': [i - lead for i in differ], 'laid': laid, 'treeOfTheSheet': tree()},
              open(os.path.join(out_dir, f"CLOSING-{part.replace('body-', '')}.json"), 'w'), indent=1)
    print(f'{name}: {size} bytes; {len(picks)} of {count} cells a row; the rows name another key in {len(differ)} ticks of the death')


if __name__ == '__main__':
    main()
