#!/usr/bin/env python3
"""THE WARCHIEF'S STANDARD AT THE WALL OF HIS RING, BY THE DEV PAGE: one sheet of the page's own frames at the
windows' own size, a window a row: the standard tipped until its pole rests on the tips of the stakes, and heaved
up again from there (src/world/bodies/big/standard.ts, standardRestTurn; the lead's ruling of Dec 6, 2026,
6:36 PM MT).

Run: python3 src/world/bodies/big/dev/wall-sheet.py <short name> <what the sheet is of> <a line of what is seen>
        <row> [<row> ...]
   a <row> is  <FACTS-part.json>|<FACTS.json of still.mjs>|<frames of the clip, comma separated>

<FACTS-part.json> is what part-ride.mjs wrote of a rider's own ride in a window. <FACTS.json of still.mjs> is the
record of `node src/world/bodies/big/dev/still.mjs --replay <the ride> --windows <its window> --fight <n> --moment
raise::0 --lead <s> --clip <s> --clip-box <...> --interface off --wall on --pack committed`: the dev page of the big
bodies in a browser at the window's own pixels, the ride played again there, the painter told by the rules, a frame
a step, each cut in the page to a box round the boss's place.

NO CLAIM AT PLAY. `--wall on` makes the page hand a lying standard two words that no rules and no scene write on
this tree (dev.ts, walled): `fall`, the side away from the rider, and `room`, how far the foot line of the wall's
stakes is on that side. The sheet says so in its title and its legend.

This script lays NOTHING over the frames: a cell is the page's cut frame, whole, at 100 percent.

PROVED before the sheet is written: each clip was made from its facts' own ride, by the painter told by the rules,
with the interface off, a frame a step, the rules standing still in none; every frame
named lies inside the clip; on every frame named the page's record says `fall` and `room` where and only where the
rules hold the standard lying; no two neighbours of a row are one picture.
Reads no clock and no random number; no number of the game is typed.
"""
import glob, hashlib, json, os, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..', '..'))
SRC = os.path.join(ROOT, 'assets-src')
sys.path.insert(0, os.path.join(SRC, 'body-common'))
import differ as D   # noqa: E402
import sheet as S    # noqa: E402

PART = 'body-la1-warchief-standard'
GAP, LABEL, HEAD, BACK = 10, 44, 30, (14, 14, 14)


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def read_row(spec):
    facts_path, still_path, frames = spec.split('|')
    f, still = json.load(open(facts_path)), json.load(open(still_path))
    clip = next((s for s in still['stills'] if 'clip' in s), None)
    if clip is None:
        sys.exit('STOPPED: the record of still.mjs holds no clip')
    files = sorted(glob.glob(os.path.join(ROOT, clip['clip'], '*.png')))
    n = len(files)
    if still['replay'] != f['replay'] or clip['window'] != f['window']:
        sys.exit(f'STOPPED: the clip ({still["replay"]}, {clip["window"]}) was not made from the ride the facts are of ({f["replay"]}, {f["window"]})')
    if clip['painter'] != 'rules' or clip['interface'] is not False or clip['perSecond'] != 60 or clip['stepsTheRulesStood'] != 0 or n != clip['frames']:
        sys.exit(f'STOPPED: the clip: painter {clip["painter"]}, interface {clip["interface"]}, {clip["perSecond"]} a second, the rules stood in {clip["stepsTheRulesStood"]}, {n} pictures of {clip["frames"]}')
    step_of = [clip['fromStep'] + 1 + i for i in range(n)]
    marks = clip['phases']

    def handed(i):
        now = [m for m in marks if m['frame'] <= i][-1]['now']
        return now.split('; part: ')[1].split(', ') if '; part: ' in now else []

    def said(s):
        return next(r for r in f['stretches'] if r['from'] <= s <= r['to'])

    cells, labels, picked = [], [], [int(x) for x in frames.split(',')]
    for i in picked:
        if i < 0 or i >= n:
            sys.exit(f'STOPPED: frame {i} is not of the clip ({n} frames)')
        s, h = step_of[i], handed(i)
        r = said(s)
        lies = bool(r['boss'] and r['part'] and r['toppled'])
        walled = any(w.startswith('fall ') for w in h) and any(w.startswith('room ') for w in h)
        if lies != ('state lie' in h) or lies != walled:
            sys.exit(f'STOPPED: frame {i}, step {s}: the rules hold the standard {"lying" if lies else "not lying"}; the page handed {h or "nothing"}')
        key = clip['keys'][i]
        gave = ', '.join(w.replace('state ', '') for w in h) or 'no word'
        labels.append([f'frame {i}, step {s}: he shows {key["key"] if key else "no key"} ({r["pose"]})', f'HANDED: {gave}'])
        cells.append(Image.open(files[i]).convert('RGB'))
    for p, q, i, j in zip(cells, cells[1:], picked, picked[1:]):
        D.must_differ(p, q, f'{clip["window"]}: frames {i} and {j}')
    return {'f': f, 'still': still, 'clip': clip, 'cells': cells, 'labels': labels, 'frames': picked, 'steps': [step_of[i] for i in picked],
            'factsSha256': sha(facts_path), 'stillFactsSha256': sha(still_path), 'n': n, 'from': step_of[0], 'to': step_of[-1]}


def main(short, what, seen, specs):
    rows = [read_row(s) for s in specs]
    width = max(GAP + sum(c.width + GAP for c in r['cells']) for r in rows)
    height = sum(HEAD + r['cells'][0].height + LABEL + GAP for r in rows)
    out = Image.new('RGB', (width, height), BACK)
    draw, font, bold = ImageDraw.Draw(out), ImageFont.load_default(size=15), ImageFont.load_default(size=19)
    y = 0
    for r in rows:
        clip = r['clip']
        px = next((s.get('pxPerL') for s in r['still']['stills'] if s.get('window') == clip['window'] and s.get('pxPerL')), None)
        draw.text((GAP, y + 5), f'{clip["window"].upper()} WINDOW, {clip["width"]}x{clip["height"]} px, each cell {clip["box"]["w"]}x{clip["box"]["h"]} px of it AT 100 PERCENT'
                  + (f' ({px:.1f} px a L)' if px else '') + f': {r["f"]["level"]}, the rider `{r["f"]["rider"]}`, seed {r["f"]["seed"]}, a ride begun in this window', font=bold, fill=(255, 220, 120))
        y += HEAD
        x = GAP
        for c, words in zip(r['cells'], r['labels']):
            out.paste(c, (x, y))
            for k, line in enumerate(words):
                draw.text((x + 2, y + c.height + 3 + 19 * k), line, font=font, fill=(236, 236, 236))
            x += c.width + GAP
        y += r['cells'][0].height + LABEL + GAP
    main_ = S.main_of()
    first = rows[0]['still']
    legend = [
        'THE DEV PAGE HANDS THE WALL\'S WORDS: NO CLAIM AT PLAY. Under each cell, after HANDED: the words the dev page of the big bodies handed the standard\'s painter. '
        '`lie`, `until`: the scene\'s own, of the rules. `fall` and `room`: THE PAGE\'S (src/world/bodies/big/dev/dev.ts, walled): the side away from the rider as he stood when it fell, '
        'and the L from the standard\'s place to the foot line of the wall\'s stakes on that side, by the rules\' ring. NO RULES AND NO SCENE WRITE THOSE TWO ON THIS TREE.',
        'WHAT THE PAINTER DOES WITH THEM (src/world/bodies/big/standard.ts, standardRestTurn): where the lying key would cross the wall\'s line the standard never lies; '
        'the planted key tips to the side it falls to until its pole rests on the tips of the stakes, and is heaved up from there.',
        seen,
        'THE FRAMES: src/world/bodies/big/dev/still.mjs, the dev page in a browser (' + f'{first["browser"]}, {first["drawing"]}), each ride played again there at its window\'s own pixels, '
        f'the packs of {first["pack"]}, the interface off; each frame cut in the page round the Warchief\'s place, a cell that cut frame whole, nothing laid over. This tree was made from {main_}.',
    ]
    out = S.legend(out, f'Dusk Knight - WORK IN PROGRESS - {what}', legend)
    proof = os.path.join(SRC, PART, 'proof')
    title = f'Dusk Knight - Work In Progress - {what}, THE DEV PAGE HANDS THE WALL\'S WORDS, no claim at play, computer and upright phone at 100 percent, {main_} - {out.width}x{out.height}.jpg'
    os.makedirs(proof, exist_ok=True)
    size = S.write(out, os.path.join(proof, title))
    json.dump({'sheet': title, 'bytes': size, 'sha256': sha(os.path.join(proof, title)), 'main': main_, 'tree': S.tree(), 'claimAtPlay': False,
               'rows': [{'window': r['clip']['window'], 'level': r['f']['level'], 'rider': r['f']['rider'], 'seed': r['f']['seed'], 'steps': r['f']['steps'], 'end': r['f']['end'],
                         'clip': {'from': r['from'], 'to': r['to'], 'frames': r['n'], 'moment': r['still']['moment'], 'fight': r['still']['fight'], 'box': r['clip']['box']},
                         'cells': [{'frame': i, 'step': s, 'words': w} for i, s, w in zip(r['frames'], r['steps'], r['labels'])],
                         'browser': r['still']['browser'], 'drawing': r['still']['drawing'], 'pack': r['still']['pack'],
                         'factsSha256': r['factsSha256'], 'stillFactsSha256': r['stillFactsSha256']} for r in rows]},
              open(os.path.join(proof, f'wall-sheet-{short}.json'), 'w'), indent=1)
    print(title, size)


if __name__ == '__main__':
    v = sys.argv
    main(v[1], v[2], v[3], v[4:])
