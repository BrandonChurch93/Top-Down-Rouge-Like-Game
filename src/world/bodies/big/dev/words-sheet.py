#!/usr/bin/env python3
"""A BOSS'S PART TOLD HOW IT STANDS, BY THE DEV PAGE: a sheet of the page's own frames round the boss, with the
words the page handed the part's painter under each frame, and what the rules held of the part on that step.

Run: python3 src/world/bodies/big/dev/words-sheet.py <FACTS-part.json> <FACTS of still.mjs> <part> <short name>
        <a picture every so many frames> <frames at 300, comma separated> <what the sheet is of> <a line of what is seen>

<FACTS-part.json> is what part-ride.mjs wrote: a rider's own ride, and step by step what the rules held (the
fight's pose and card, whether the standard is planted, whether it lies, whether the part and the boss are in
the state). <FACTS of still.mjs> is the record of `node src/world/bodies/big/dev/still.mjs --replay <the ride>
--fight <n> --moment <...> --clip <s> --clip-box <...> --interface off`: the dev page of the big bodies (dev.ts)
in a browser, the ride played again there, the painter told by the rules (`says('rules')`), a frame a step, each
cut in the page to a box round the boss's place.

NO CLAIM AT PLAY. Under `rules` the dev page hands a boss's part the words asked for it in kit/REQUESTS.md (dev.ts,
partFromRules: the contract's `stand`, `how` lie with `since` and `until`, and `deadAt` once its boss is dead; the
page's record of it, read here, names them `state`, `stateSince`, `until`). No rules and no scene say those words yet. The sheet says so in its title and its legend.

This script lays NOTHING over the frames: a cell is a part of the page's frame, at 100 percent, or each pixel three
times (nearest) at 300, cut round the boss's place as still.mjs wrote it for that frame.

PROVED before a sheet is written: the clip was made from the facts' own ride (one path), by the painter told by
the rules, with the interface off, a frame a step, and the rules stood still in none; every frame's step lies
inside the facts' rows; on every frame the words handed agree with what the rules held on that step (`state lie`
where and only where the standard lies; `until` where and only where it lies and the pose is the raising;
`state held` where and only where it is neither planted nor lying; `deadAt` where and only where the boss is
out of the state); no cell leaves its frame; no two neighbours of a row are one picture.
Reads no clock and no random number; no number of the game is typed (the cells' sizes are this sheet's).
"""
import glob, hashlib, json, os, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..', '..'))
SRC = os.path.join(ROOT, 'assets-src')
sys.path.insert(0, os.path.join(SRC, 'body-common'))
import differ as D   # noqa: E402
import sheet as S    # noqa: E402

CELL = (-170, -180, 120, 60)      # a cell, from the boss's place in the page's frame
WIDTH, LABEL, BACK = 3000, 28, (14, 14, 14)
RAISING = 'raise'                 # the pose in which the page hands `until` (dev.ts, partFromRules)


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def row(cells, labels, per_row, zoom):
    w, h = cells[0].width * zoom, cells[0].height * zoom
    rows = (len(cells) + per_row - 1) // per_row
    out = Image.new('RGB', (WIDTH, rows * (h + LABEL)), BACK)
    draw, font = ImageDraw.Draw(out), ImageFont.load_default(size=15 if zoom == 1 else 19)
    gap = (WIDTH - per_row * w) // (per_row + 1)
    for k, (c, words) in enumerate(zip(cells, labels)):
        x, y = gap + (k % per_row) * (w + gap), (k // per_row) * (h + LABEL)
        out.paste(c.resize((w, h), Image.NEAREST) if zoom != 1 else c, (x, y))
        draw.text((x + 2, y + h + 2), words, font=font, fill=(236, 236, 236))
    return out


def stacked(parts):
    out = Image.new('RGB', (WIDTH, sum(p.height for p in parts)), BACK)
    y = 0
    for p in parts:
        out.paste(p, (0, y))
        y += p.height
    return out


def main(facts_path, still_path, part, short, every, large, what, seen):
    f = json.load(open(facts_path))
    still = json.load(open(still_path))
    clip = next((s for s in still['stills'] if 'clip' in s), None)
    if clip is None:
        sys.exit('STOPPED: the record of still.mjs holds no clip')
    files = sorted(glob.glob(os.path.join(ROOT, clip['clip'], '*.png')))
    n = len(files)
    if still['replay'] != f['replay'] or not os.path.exists(os.path.join(ROOT, f['replay'])):
        sys.exit('STOPPED: the clip was not made from the ride the facts are of')
    if clip['painter'] != 'rules' or clip['interface'] is not False or clip['perSecond'] != 60 or clip['stepsTheRulesStood'] != 0 or n != clip['frames'] or len(clip.get('boxes', [])) != n:
        sys.exit(f'STOPPED: the clip: painter {clip["painter"]}, interface {clip["interface"]}, {clip["perSecond"]} a second, the rules stood in {clip["stepsTheRulesStood"]}, {n} pictures of {clip["frames"]}, {len(clip.get("boxes", []))} boxes')
    # frame i is the page's picture after the step fromStep + 1 + i was taken (still.mjs: advance(1), then the picture)
    step_of = [clip['fromStep'] + 1 + i for i in range(n)]
    if step_of[0] < f['from'] or step_of[-1] > f['steps']:
        sys.exit(f'STOPPED: the clip runs from step {step_of[0]} to {step_of[-1]}; the facts hold steps {f["from"]} to {f["steps"]}')
    kill = next((k['step'] for k in f['kills'] if k['of'] == 'boss'), None)

    def said(s):
        return next(r for r in f['stretches'] if r['from'] <= s <= r['to'])

    # what the page handed, frame by frame: still.mjs records a frame where its words change
    marks = clip['phases']
    def handed(i):
        now = [m for m in marks if m['frame'] <= i][-1]['now']
        return set(now.split('; part: ')[1].split(', ')) if '; part: ' in now else set()

    def standard(r):
        """What the rules hold of the standard, in this sheet's words."""
        if not r['part']:
            return 'no standard in the rules'
        return 'standard LIES' if r['toppled'] else 'standard planted' if r['planted'] else 'standard HELD UP'

    for i, s in enumerate(step_of):
        r, h = said(s), handed(i)
        lies = bool(r['boss'] and r['part'] and r['toppled'])
        want = {
            'state lie': lies,
            'until': lies and r['pose'] == RAISING,
            'state held': bool(r['boss'] and r['part'] and not r['toppled'] and not r['planted']),
            'deadAt': not r['boss'],
        }
        for word, should in want.items():
            if (word in h) != should:
                sys.exit(f'STOPPED: frame {i}, step {s}: the page handed {sorted(h) or "nothing"}; the rules hold: {standard(r)}, pose "{r["pose"]}", boss {"in" if r["boss"] else "out"}: `{word}` should {"" if should else "not "}be handed')
        if h - set(want):
            sys.exit(f'STOPPED: frame {i}, step {s}: the page handed a word this sheet does not know: {sorted(h - set(want))}')

    def words(i, brief=False):
        s = step_of[i]
        r, h = said(s), handed(i)
        gave = ', '.join(w for w in ('state lie', 'state held', 'until', 'deadAt') if w in h) or 'nothing'
        if brief:
            return f'{s} {r["pose"] if r["boss"] else "ended"}: {gave.replace("state ", "")}'
        fight = f'{r["pose"]}{" " + r["card"] if r["card"] else ""}' if r['boss'] else f'he is ended +{s - kill}'
        return f'frame {i}, step {s}: {fight}; rules: {standard(r)}; HANDED: {gave}'

    def cell(i):
        im = Image.open(files[i]).convert('RGB')
        _, _, bx, by = clip['boxes'][i]
        box = (round(bx) + CELL[0], round(by) + CELL[1], round(bx) + CELL[2], round(by) + CELL[3])
        if box[0] < 0 or box[1] < 0 or box[2] > im.width or box[3] > im.height:
            sys.exit(f'STOPPED: the cell of frame {i} leaves the page\'s frame: a cell holds the page\'s pixels alone')
        return im.crop(box)

    small = list(range(0, n, every))
    a, b = [cell(i) for i in small], [cell(i) for i in large]
    for cells_, frames in ((a, small), (b, large)):
        for p, q, i, j in zip(cells_, cells_[1:], frames, frames[1:]):
            D.must_differ(p, q, f'frames {i} and {j}')
    parts = [row(a, [words(i, True) for i in small], 10, 1), row(b, [words(i) for i in large], 3, 3)]
    main_ = S.main_of()
    legend = [
        'THE DEV PAGE HANDS THE WORDS: NO CLAIM AT PLAY. The words after HANDED were handed to the standard\'s painter by the dev page of the big bodies '
        '(src/world/bodies/big/dev/dev.ts, partFromRules), read from the rules\' own state of that step. NO RULES AND NO SCENE SAY THEM YET '
        '(asked in kit/REQUESTS.md): this sheet shows what the painter does with them, not what the game shows at play today.',
        f'A RIDER\'S OWN RIDE: {f["level"]}, the rider `{f["rider"]}`, seed {f["seed"]}, wide window; {f["how"]}; {f["steps"]} steps, its end `{f["end"]["route"]}`. '
        f'The body: {f["look"]}; its part: {part}.',
        f'ABOVE at 100 percent, a picture every {every} frames of the clip ({n} frames, one a step, steps {step_of[0]} to {step_of[-1]}): the step, the fight\'s pose, the words handed. '
        f'BELOW at 300 percent, each pixel three times: the frame, the step, the fight\'s pose and card, what the rules hold of the standard, the words handed.',
        seen,
        f'THE FRAMES: src/world/bodies/big/dev/still.mjs, the dev page in a browser ({still["browser"]}, {still["drawing"]}), the ride played again there, the packs of {still["pack"]}, the interface off; '
        f'each frame cut in the page round the boss\'s place, a cell a part of it, nothing laid over. This tree was made from {main_}.',
    ]
    out = S.legend(stacked(parts), f'Dusk Knight - WORK IN PROGRESS - {what}', legend)
    proof = os.path.join(SRC, part, 'proof')
    title = f'Dusk Knight - Work In Progress - {what}, wide window, 100 and 300 percent, {main_} - {out.width}x{out.height}.jpg'
    os.makedirs(proof, exist_ok=True)
    size = S.write(out, os.path.join(proof, title))
    json.dump({'sheet': title, 'bytes': size, 'sha256': sha(os.path.join(proof, title)), 'main': main_, 'tree': S.tree(), 'claimAtPlay': False,
               'level': f['level'], 'rider': f['rider'], 'seed': f['seed'], 'steps': f['steps'], 'end': f['end'], 'kills': f['kills'],
               'clip': {'from': step_of[0], 'to': step_of[-1], 'frames': n, 'every': every, 'moment': still['moment'], 'fight': still['fight'], 'box': clip['box']},
               'said': [{'frame': i, 'step': step_of[i], 'words': words(i)} for i in small], 'framesAt300': large,
               'browser': still['browser'], 'drawing': still['drawing'], 'pack': still['pack'], 'factsSha256': sha(facts_path), 'stillFactsSha256': sha(still_path)},
              open(os.path.join(proof, f'words-sheet-{short}.json'), 'w'), indent=1)
    print(title, size)


if __name__ == '__main__':
    v = sys.argv
    main(v[1], v[2], v[3], v[4], int(v[5]), [int(x) for x in v[6].split(',')], v[7], v[8])
