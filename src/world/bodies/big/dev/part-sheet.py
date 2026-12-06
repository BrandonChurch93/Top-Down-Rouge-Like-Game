#!/usr/bin/env python3
"""A BOSS'S PART AT PLAY: a sheet of the game's own frames round the boss, with what the rules held of his part
under each frame.

Run: python3 src/world/bodies/big/dev/part-sheet.py <FACTS-part.json> <frames dir> <view.json> <part>
        <short name> <frames at 300, comma separated> <what the sheet is of> <a line of what is seen> [<px more above>]

<px more above>, where given: every cell is that many pixels of the game taller at its top (a standard lifted
over his head stands above the cell that holds it planted).

<FACTS-part.json> is what part-ride.mjs wrote: a rider's own ride, and step by step what the rules held (the
fight's pose and card, whether the standard is planted, whether it lies, whether the part and the boss are in
the state, the view). <frames dir> holds the pictures of `node tools/view.mjs --replay <the ride> --tick <step>
--window wide --interface off --clip <s> --fps <n> --keep-frames` (the capture agent's tool, unedited: the built
game in its page, the ride played again there, the canvas read), and <view.json> is its record. <part> is the
part's folder under assets-src/: the sheet and its record go to its proof/.

This script lays NOTHING over the frames: a cell is the game's pixels, at 100 percent, or each pixel three times
(nearest) at 300. WHERE a cell is cut: round the boss's place (his last place, once he is out of the state), found
from the rules' own view of that step (State.view: its middle and its size, the rectangle the window shows) and
the frame's size. STATED, not proved by this script: that the frame of a step shows exactly the rules' view of
that step; it is for the eye, the boss stands at one place of every cell while he stands in the field.

PROVED before a sheet is written: the clip was made from the facts' own ride (one sha256), with the interface
off, and lies inside the facts' rows; no cell leaves its frame; no two neighbours of a row are one picture.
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

SMALL = (-175, -205, 155, 65)     # a cell at 100 percent, from the boss's place
LARGE = (-150, -190, 130, 60)     # a cell at 300 percent
WIDTH, LABEL, BACK = 3000, 28, (14, 14, 14)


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


def main(facts_path, frames_dir, view_path, part, short, large, what, seen, above=0):
    f = json.load(open(facts_path))
    view = json.load(open(view_path))
    files = sorted(glob.glob(os.path.join(frames_dir, '*.png')))
    clip = next(c for c in view['files'] if c['kind'] == 'clip')
    if clip['replaySha256'] != sha(os.path.join(ROOT, f['replay'])):
        sys.exit('STOPPED: the clip was not made from the ride the facts are of (the two files\' sha256 part)')
    first, last, n = clip['firstStep'], clip['lastStep'], len(files)
    if first < f['from'] or last > f['steps'] or n < 2 or n != clip['pictures'] or (last - first) % (n - 1) or view.get('interface') is not False:
        sys.exit(f'STOPPED: the clip runs from step {first} to {last} in {n} pictures ({clip["pictures"]} by its record), interface {view.get("interface")}; the facts hold steps {f["from"]} to {f["steps"]}')
    every = (last - first) // (n - 1)
    step_of = [first + i * every for i in range(n)]
    rows = {r['step']: r for r in f['rows']}
    kill = next((k['step'] for k in f['kills'] if k['of'] == 'boss'), None)

    def said(s):
        return next(r for r in f['stretches'] if r['from'] <= s <= r['to'])

    def standard(r):
        """What the rules hold of the standard, in this sheet's words."""
        if not r['part']:
            return 'NO STANDARD in the rules'
        return 'standard LIES' if r['toppled'] else 'standard planted' if r['planted'] else 'standard HELD UP'

    def brief(r):
        """The same in one word, for a cell at 100 percent."""
        return 'NONE' if not r['part'] else 'LIES' if r['toppled'] else 'planted' if r['planted'] else 'HELD UP'

    def words(i, short=False):
        s = step_of[i]
        r = said(s)
        std = brief(r) if short else standard(r)
        if not r['boss']:
            return f'ended +{s - kill}; {std}' if short else f'he is ended +{s - kill}; {std}'
        return f'{r["pose"]}{" " + r["card"] if r["card"] else ""}; {std}'

    def cell(i, box):
        im = Image.open(files[i]).convert('RGB')
        r = rows[step_of[i]]
        v, b = r['view'], r['boss']
        x = round((b['x'] - (v['x'] - v['w'] / 2)) / v['w'] * im.width)
        y = round((b['y'] - (v['y'] - v['h'] / 2)) / v['h'] * im.height)
        if x + box[0] < 0 or y + box[1] < 0 or x + box[2] > im.width or y + box[3] > im.height:
            sys.exit(f'STOPPED: the cell of frame {i} leaves the game\'s frame: a cell holds the game\'s pixels alone')
        return im.crop((x + box[0], y + box[1], x + box[2], y + box[3]))

    small = list(range(n))
    taller = lambda box: (box[0], box[1] - above, box[2], box[3])
    a, b = [cell(i, taller(SMALL)) for i in small], [cell(i, taller(LARGE)) for i in large]
    for cells_, frames in ((a, small), (b, large)):
        for p, q, i, j in zip(cells_, cells_[1:], frames, frames[1:]):
            D.must_differ(p, q, f'frames {i} and {j}')
    la = [f'{step_of[i]}: {words(i, True)}' for i in small]
    lb = [f'frame {i}, step {step_of[i]}: {words(i)}' for i in large]
    parts = [row(a, la, 9, 1), row(b, lb, 3, 3)]
    main_ = S.main_of()
    seen_words = sorted({standard(said(s)) for s in step_of})
    legend = [
        f'A RIDER\'S OWN RIDE: {f["level"]}, the rider `{f["rider"]}`, seed {f["seed"]}, wide window; {f["how"]}; {f["steps"]} steps, its end `{f["end"]["route"]}`. '
        f'The body: {f["look"]}; its part: {part}.',
        f'ABOVE at 100 percent, every picture of the clip ({n} pictures, one every {every} steps, from step {first} to {last}); BELOW at 300 percent, each pixel three times. '
        f'Under each: the step; the fight\'s pose and card, which the scene is handed; and what the rules hold of the standard, which the scene is NOT handed '
        f'(in this clip: {"; ".join(seen_words)}; at 100 percent in one word: planted, LIES, HELD UP, or NONE where the state holds no standard).',
        seen,
        f'THE GAME\'S OWN FRAMES: tools/view.mjs, unedited, the game built from the tree of commit {view["commit"]}{" with uncommitted files" if view.get("dirty") else ", no uncommitted file"} and the ride played again in its page, the interface off; nothing is laid over a frame. '
        f'A cell is cut round the boss\'s place by the rules\' own view of that step (STATED: not proved against the frame). This tree was made from {main_}.',
    ]
    title_words = f'{what}'
    out = S.legend(stacked(parts), f'Dusk Knight - WORK IN PROGRESS - {title_words}', legend)
    proof = os.path.join(SRC, part, 'proof')
    title = f'Dusk Knight - Work In Progress - {title_words}, wide window, 100 and 300 percent, {main_} - {out.width}x{out.height}.jpg'
    os.makedirs(proof, exist_ok=True)
    size = S.write(out, os.path.join(proof, title))
    json.dump({'sheet': title, 'bytes': size, 'sha256': sha(os.path.join(proof, title)), 'main': main_, 'tree': f['tree'],
               'level': f['level'], 'rider': f['rider'], 'seed': f['seed'], 'steps': f['steps'], 'end': f['end'], 'kills': f['kills'],
               'clip': {'from': first, 'to': last, 'pictures': n, 'every': every}, 'said': [{'frame': i, 'step': step_of[i], 'words': words(i)} for i in small],
               'framesAt300': large, 'framesMadeOn': view['commit'], 'dirty': bool(view.get('dirty')), 'factsSha256': sha(facts_path), 'viewSha256': sha(view_path)},
              open(os.path.join(proof, f'part-sheet-{short}.json'), 'w'), indent=1)
    print(title, size)


if __name__ == '__main__':
    v = sys.argv
    main(v[1], v[2], v[3], v[4], v[5], [int(x) for x in v[6].split(',')], v[7], v[8], int(v[9]) if len(v) > 9 else 0)
