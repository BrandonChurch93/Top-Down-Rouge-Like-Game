#!/usr/bin/env python3
"""A BOSS'S FIGHT READ ON AN OWN RIDE, STILL BY STILL: the sheet of single stills of still.mjs.

  python3 src/world/bodies/big/dev/fight-stills-sheet.py <stills' folder> <part folder> "<the body's name>" "<what the ride is, in words>"
        "<a line of what is seen>" "<row's words>=<cell>,<cell>,..." ... [close=<cell>,<cell>,...]
        [name=<a word>] [cut=<left>,<right>,<up>,<down>] [laid=<run's folder>=<what was laid over the tree for that run, in words>] ...
        [ride=<what the ride is called in the title, `an own ride` where none is given: `the game's stored ride` for a replay of replays/>]

`name=`: a further sheet of one part: the record is fight-stills-sheet-<a word>.json (fight-stills-sheet.json
where none is given), so that a second sheet of a body does not write over the first's record. `cut=`: the cells'
cut round the body's feet in px of the window, where the sheet's own (150,250,240,65) hides what the row is of.
`laid=`: a run whose
stills were made with files of ANOTHER HEAD laid over the tree by single files and put back (the tree and `main` the
sheet names are then not that run's whole truth): the words are written in the record with every cell of that run,
and the row's own words must say it to the eye.

<stills' folder> holds one folder a run of
    node src/world/bodies/big/dev/still.mjs --replay <ride> --fight <n> --moment <phase>:<card>:<share> --nth <k> --pack kept
        [--after <ticks>]
each with the run's FACTS-fight<n>.json and its stills of the painter `item` (the body laid by the game's own
painter from the item the SCENE says that step). A <cell> is `<run's folder>` (a run of one moment) or
`<run's folder>@<ticks after>` (a still of an --after run).

WHAT A STILL IS: the dev page of this folder (dev/index.html), the game's own scene, rules, camera, floor, knight
and interface playing the ride again, the big bodies' painters named by the page and their packs entered by it. It
is NOT the build: no picture of this sheet proves what the built game's page shows (the pack is the page's own, made
of assets-src; the build's is Q1's).

A cell is the game's pixels and nothing is laid over one: cut round the body's feet as the rules' view and place of
that step say where they are (the cut is this sheet's own, in px of the window). ABOVE every cell at 100 percent,
a row a line of the call; BELOW the cells named by `close=` with each pixel twice (nearest).

PROVED before a sheet is written: every still is the facts' own (its sha256), is of the painter `item`, and no two
cells of the sheet are one picture. Writes `Dusk Knight - Work In Progress - <what>, <main> - <W>x<H>.jpg` (JPEG,
quality 92) and fight-stills-sheet.json (see `name=`) into <part folder>/proof/ (for each cell its step, its still's sha256, its
cut, and `again`: the line that makes its still again from the ride). Reads no clock and no random number; no number
of the game is typed.
"""
import hashlib, json, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..', '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'body-common'))
from sheet import main_of  # noqa: E402  which main the tree stands on

LEFT, RIGHT, UP, DOWN = 150, 250, 240, 65   # the sheet's own: a cell's cut round the body's feet, px of the window
PAD, GAP, LABEL, MOST, TIMES = 28, 8, 20, 3_000_000, 2
INK, PAPER, FAINT = (238, 232, 213), (24, 24, 28), (160, 156, 140)


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def git(*a):
    return subprocess.run(['git', *a], cwd=ROOT, capture_output=True, text=True, check=True).stdout


def main():
    if len(sys.argv) < 7:
        sys.exit(__doc__)
    stills, part, body_name, ride_words, seen = sys.argv[1:6]
    global LEFT, RIGHT, UP, DOWN
    specs = [a for a in sys.argv[6:] if not a.startswith(('close=', 'name=', 'laid=', 'cut=', 'ride='))]
    ride_kind = next((a[len('ride='):] for a in sys.argv[6:] if a.startswith('ride=')), 'an own ride')
    for a in sys.argv[6:]:
        if a.startswith('cut='):
            LEFT, RIGHT, UP, DOWN = (int(n) for n in a[len('cut='):].split(','))
    slug = next((a[len('name='):] for a in sys.argv[6:] if a.startswith('name=')), '')
    laid = dict(a[len('laid='):].split('=', 1) for a in sys.argv[6:] if a.startswith('laid='))
    close = next((a[len('close='):].split(',') for a in sys.argv[6:] if a.startswith('close=')), [])
    facts_of, place = {}, {}

    def cell_of(name):
        run, _, after = name.partition('@')
        if run not in facts_of:
            folder = os.path.join(ROOT, stills, run)
            files = [f for f in os.listdir(folder) if f.startswith('FACTS-fight') and f.endswith('.json')]
            if len(files) != 1:
                sys.exit(f'fight stills sheet: {run} holds {len(files)} facts')
            facts_of[run] = json.load(open(os.path.join(folder, files[0])))
        facts = facts_of[run]
        rows = [s for s in facts['stills'] if s.get('painter') == 'item' and (str(s.get('after')) == after if after else 'after' not in s)]
        if len(rows) != 1:
            sys.exit(f'fight stills sheet: {name}: {len(rows)} stills of the painter item')
        s = rows[0]
        path = os.path.join(ROOT, stills, run, os.path.basename(s['file']))
        if sha(path) != s['sha256']:
            sys.exit(f'fight stills sheet: {name}: the still is not the facts\' own')
        # a dead body is out of the rules' state: its last place of this run stands for it
        b = s.get('body') or place.get(run)
        if b is None:
            sys.exit(f'fight stills sheet: {name}: no place of the body')
        place[run] = b
        v = s['view']
        fx, fy = ((b['x'] - v['x']) / v['w'] + 0.5) * s['width'], ((b['y'] - v['y']) / v['h'] + 0.5) * s['height']
        x0, y0 = round(fx) - LEFT, round(fy) - UP
        x0, y0 = min(max(x0, 0), s['width'] - LEFT - RIGHT), min(max(y0, 0), s['height'] - UP - DOWN)
        cut = Image.open(path).convert('RGB').crop((x0, y0, x0 + LEFT + RIGHT, y0 + UP + DOWN))
        word = ' '.join(x for x in (s.get('phase') or 'no fight stands', s.get('attack') or '') if x)
        # a still after the fight left the rules (still.mjs, --past-end): what the dead item its painter was handed said
        handed = s.get('handed') if s.get('pastEnd') else None
        if handed is not None:
            word += f", the dead item says diedIn {handed['diedIn']}" if handed.get('diedIn') else ', the dead item says no diedIn'
        again = (f"node src/world/bodies/big/dev/still.mjs --replay {s['replay']} --fight {facts['fight']} --moment \"{':'.join(str(m) for m in facts['moment'])}\" --nth {facts['nth']} --pack kept"
                 + (f" --after {after}" if after else '') + (' --past-end on' if s.get('pastEnd') else '')
                 + ('' if s['window'] == 'wide' else f" --windows {s['window']}"))
        return {'name': name, 'again': again, 'cut': cut, 'handed': handed, 'laid': laid.get(run), 'step': s['step'], 'tick': s['tick'], 'word': word, 'sha256': s['sha256'], 'box': [x0, y0, LEFT + RIGHT, UP + DOWN],
                'window': s['window'], 'pxPerL': s['pxPerL'], 'replay': s['replay'], 'pack': facts['pack'], 'browser': facts['browser'], 'fight': facts['fight']}

    rows = []
    for spec in specs:
        words, _, names = spec.rpartition('=')
        rows.append((words, [cell_of(n) for n in names.split(',')]))
    cells = [c for _, r in rows for c in r]
    by_name = {c['name']: c for c in cells}
    for n in close:
        if n not in by_name:
            sys.exit(f'fight stills sheet: close= names {n}, no cell of a row')
    seen_bytes = {}
    for c in cells:
        k = c['cut'].tobytes()
        if k in seen_bytes:
            sys.exit(f"fight stills sheet: two cells are one picture: {seen_bytes[k]} and {c['name']}")
        seen_bytes[k] = c['name']
    one = {k: sorted({str(c[k]) for c in cells}) for k in ('window', 'replay', 'pack', 'browser', 'fight')}
    for k, v in one.items():
        if len(v) != 1:
            sys.exit(f'fight stills sheet: the stills are of more than one {k}: {v}')
    pxs = sorted({round(c['pxPerL'], 2) for c in cells})
    window_name = json.load(open(os.path.join(ROOT, 'config/showcase.json')))['windows'][one['window'][0]]['name'].replace(' screen', '')
    px_words = f'{pxs[0]} px a L' if len(pxs) == 1 else f'{pxs[0]} to {pxs[-1]} px a L'
    cw, ch = LEFT + RIGHT, UP + DOWN
    most = max(len(r) for _, r in rows)
    per_close = max(1, (most * cw + most * GAP) // (cw * TIMES + GAP))
    width = max(most * cw + (most - 1) * GAP, per_close * cw * TIMES + (per_close - 1) * GAP) + 2 * PAD
    font, small, big = ImageFont.load_default(size=17), ImageFont.load_default(size=14), ImageFont.load_default(size=24)
    main_words, tree = main_of(), git('rev-parse', 'HEAD').strip()
    changed = sorted(l[3:] for l in git('status', '--porcelain', '--', 'src/world/bodies/big').splitlines())
    head = [
        f"NOT THE BUILD. The dev page of src/world/bodies/big/dev: the game's own scene, rules, camera, floor, knight and interface play the ride again; the big bodies are laid by the game's own painters,",
        f"named by the page, from the item the scene says each step, out of a pack the page made of assets-src. A still a run of still.mjs (single files). Nothing is laid over a cell.",
        f"The ride: {ride_words} ({one['replay'][0]}). The {window_name} window, {px_words} (the camera's own, step by step). Made from {main_words}, the tree {tree[:8]}" + (' with this commit\'s own dev files.' if changed else '.'),
        f"SEEN (STATED): {seen}",
    ]
    close_rows = [close[i:i + per_close] for i in range(0, len(close), per_close)]
    height = PAD + 34 + len(head) * 20 + 10 + 30 + len(rows) * (LABEL + ch + LABEL + GAP) + (30 + len(close_rows) * (ch * TIMES + LABEL + GAP) if close else 0) + PAD
    sheet = Image.new('RGB', (width, height), PAPER)
    d = ImageDraw.Draw(sheet)
    d.text((PAD, PAD), f'DUSK KNIGHT, WORK IN PROGRESS: {body_name}, his fight read on {ride_kind}, still by still', font=big, fill=INK)
    y = PAD + 34
    for line in head:
        d.text((PAD, y), line, font=small, fill=INK if line.startswith(('NOT THE BUILD', 'SEEN')) else FAINT)
        y += 20
    y += 10
    d.text((PAD, y), 'AT 100 PERCENT (each pixel once). Under a cell: the step of the ride, and the word the rules held of his fight', font=font, fill=INK)
    y += 30
    for words, r in rows:
        d.text((PAD, y), words, font=small, fill=INK)
        y += LABEL
        x = PAD
        for c in r:
            sheet.paste(c['cut'], (x, y))
            d.text((x + 2, y + ch + 2), f"step {c['step']}: {c['word']}", font=small, fill=FAINT)
            x += cw + GAP
        y += ch + LABEL + GAP
    if close:
        d.text((PAD, y), f'AT {TIMES}00 PERCENT (each pixel {TIMES} times, nearest): cells of the rows above', font=font, fill=INK)
        y += 30
        for names in close_rows:
            x = PAD
            for n in names:
                c = by_name[n]
                sheet.paste(c['cut'].resize((cw * TIMES, ch * TIMES), Image.NEAREST), (x, y))
                d.text((x + 2, y + ch * TIMES + 2), f"step {c['step']}: {c['word']}", font=small, fill=FAINT)
                x += cw * TIMES + GAP
            y += ch * TIMES + LABEL + GAP
    what = f"{body_name}, his fight read on {ride_kind}, still by still, the dev page's own stills, NOT THE BUILD, 100 and {TIMES}00 percent, {main_words}"
    name = f'Dusk Knight - Work In Progress - {what} - {sheet.width}x{sheet.height}.jpg'
    proof = os.path.join('assets-src', part, 'proof')
    os.makedirs(os.path.join(ROOT, proof), exist_ok=True)
    out = os.path.join(ROOT, proof, name)
    sheet.save(out, 'JPEG', quality=92)
    size = os.path.getsize(out)
    if size > MOST:
        os.remove(out)
        sys.exit(f'fight stills sheet: {size} B is over {MOST}')
    record = {'sheet': name, 'bytes': size, 'sha256': sha(out), 'main': main_words, 'tree': tree, 'dirty': bool(changed),
              'madeWith': {p: sha(os.path.join(ROOT, p)) for p in changed if os.path.isfile(os.path.join(ROOT, p))},
              'notTheBuild': True, 'ride': ride_words, 'replay': one['replay'][0], 'replaySha256': sha(os.path.join(ROOT, one['replay'][0])), 'window': one['window'][0],
              'pxPerL': pxs, 'fight': int(one['fight'][0]), 'pack': one['pack'][0], 'browser': one['browser'][0], 'cutPx': {'left': LEFT, 'right': RIGHT, 'up': UP, 'down': DOWN},
              'rows': [{'words': w, 'cells': [{k: c[k] for k in ('name', 'step', 'tick', 'word', 'pxPerL', 'sha256', 'box', 'again', 'handed', 'laid') if c[k] is not None} for c in r]} for w, r in rows], 'close': close, 'seen': seen}
    with open(os.path.join(ROOT, proof, f"fight-stills-sheet{'-' + slug if slug else ''}.json"), 'w') as f:
        json.dump(record, f, indent=1)
        f.write('\n')
    print(f'fight stills sheet: {proof}/{name}  {size} B')


if __name__ == '__main__':
    main()
