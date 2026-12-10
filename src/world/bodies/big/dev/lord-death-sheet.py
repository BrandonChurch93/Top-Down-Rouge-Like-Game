#!/usr/bin/env python3
"""A LORD'S DEATH AT PLAY: a sheet of the game's own frames, from the last steps of his fight to the frame in
which nothing of him is left.

Run: python3 src/world/bodies/big/dev/lord-death-sheet.py <FACTS-ride.json> <frames dir> <view.json> <part>
        <frame>,<x>,<y> <frames at 300, comma separated> <a line of what is seen>

<FACTS-ride.json> is what lord-ride.mjs wrote: a TEST RIDE (the knight KEPT ALIVE, a test's switch), the first
step of `dying`, the step the rules ended him, and the rules' words step by step. <frames dir> holds the
pictures of `node tools/view.mjs --replay <the ride> --tick <FACTS.from> --window wide --interface off --clip <s>
--fps <n> --keep-frames` (the capture agent's tool, unedited: the built game in its page, the ride played again
there, the canvas read), and <view.json> is its record. <part> is the lord's folder under assets-src/ (read
alone: the count of his death's keys). <frame>,<x>,<y>: where his ground point stands in one frame, in that
frame's pixels, READ BY EYE (STATED): the one place this sheet is told.

This script lays NOTHING over the frames: a cell is the game's pixels, at 100 percent, or each pixel three times
(nearest) at 300. The scene's camera follows the knight, so the lord's place in the window moves; from the told
frame it is followed by the floor round him: the shift of a square of the frame about his place from one picture
to the next (phase correlation of the two grey squares under a window that fades to their edges), summed. The
square and not the whole frame, because the camera's zoom changes at his end and the whole frame then has no one
shift. The lord does not move while he dies (PROVED from the facts: one place in every row of `dying`).

PROVED before a sheet is written: the clip was made from the facts' own ride (one sha256) and begins no earlier
than the facts; the
lord's place is one through his death; the death lasts the count of his death's keys times the plan's line
`lord_death_key_every_s` (src/world/bodies/plan-lines.json) in ticks at `sim_step_hz` (src/data/settings.json);
no cell leaves its frame; no two neighbours of a row are one picture; the clip's last picture stands past the
end of the fall (`boss_death_fall_s` of src/data/settings.json), over which the painter fades his last key
(src/world/bodies/lord.ts, lordPoseAt). NOT MEASURED: how much of him is left in a picture past his end (the
knight's effects and the level's pickups cross the place, and the camera's zoom changes there: two measures of
the picture were tried and neither held); it is for the eye, at 300 percent.

The sheet and its record go to tests/world/bodies/big/proof/ (the lord's own folder is another painter's).
Reads no clock and no random number; no number of the game is typed (the cells' sizes are this sheet's).
"""
import glob, hashlib, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..', '..'))
SRC = os.path.join(ROOT, 'assets-src')
sys.path.insert(0, os.path.join(SRC, 'body-common'))
import differ as D   # noqa: E402
import sheet as S    # noqa: E402

SMALL = (-150, -130, 110, 40)     # a cell at 100 percent, from his ground point
LARGE = (-135, -120, 105, 35)     # a cell at 300 percent
SQUARE = 384                      # the square of the floor round him that is followed, px
WIDTH, LABEL, BACK = 3000, 28, (14, 14, 14)
PROOF = os.path.join(ROOT, 'tests', 'world', 'bodies', 'big', 'proof')


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def square(path, place):
    """The grey square of SQUARE px about a place of a frame, faded to its edges; the script stops where it leaves the frame."""
    im, half = Image.open(path).convert('L'), SQUARE // 2
    x, y = place
    if x - half < 0 or y - half < 0 or x + half > im.width or y + half > im.height:
        sys.exit(f'STOPPED: the square about ({x}, {y}) leaves the frame {os.path.basename(path)}')
    a = np.asarray(im.crop((x - half, y - half, x + half, y + half)), dtype=np.float32)
    return (a - a.mean()) * np.outer(np.hanning(SQUARE), np.hanning(SQUARE)).astype(np.float32)


def shift(a, b):
    """(dx, dy, peak): how far the picture's content moved from a to b, by phase correlation."""
    A, B = np.fft.rfft2(a), np.fft.rfft2(b)
    R = B * np.conj(A)
    R /= np.abs(R) + 1e-6
    c = np.fft.irfft2(R, s=a.shape)
    dy, dx = np.unravel_index(np.argmax(c), c.shape)
    peak = float(c[dy, dx])
    if dy > a.shape[0] // 2:
        dy -= a.shape[0]
    if dx > a.shape[1] // 2:
        dx -= a.shape[1]
    return int(dx), int(dy), peak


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


def main(facts_path, frames_dir, view_path, part, told, large, seen):
    f = json.load(open(facts_path))
    view = json.load(open(view_path))
    if f.get('keptAlive') is not True:
        sys.exit('STOPPED: the facts are not of a test ride with the knight kept alive; this sheet says what it is')
    files = sorted(glob.glob(os.path.join(frames_dir, '*.png')))
    clip = next(c for c in view['files'] if c['kind'] == 'clip')
    if clip['replaySha256'] != sha(os.path.join(ROOT, f['replay'])):
        sys.exit('STOPPED: the clip was not made from the ride the facts are of (the two files\' sha256 part)')
    first, last, n = clip['firstStep'], clip['lastStep'], len(files)
    if first < f['from'] or n < 2 or n != clip['pictures'] or (last - first) % (n - 1) or view.get('interface') is not False:
        sys.exit(f'STOPPED: the clip runs from step {first} to {last} in {n} pictures ({clip["pictures"]} by its record), interface {view.get("interface")}; the facts begin at step {f["from"]}')
    every = (last - first) // (n - 1)
    step_of = [first + i * every for i in range(n)]
    rows = {r['step']: r for r in f['rows']}
    dying, kill = f['dying']['step'], f['kill']['step']

    # PROVED from the facts: he stands in one place through his death, and the death is his keys at the plan's pace
    places = {(r['lord']['x'], r['lord']['y']) for r in f['rows'] if r['lord'] and r['step'] >= first}
    if len(places) != 1:
        sys.exit(f'STOPPED: the lord stands in {len(places)} places over the clip; this sheet follows the floor alone')
    settings = json.load(open(os.path.join(ROOT, 'src', 'data', 'settings.json')))
    lines = json.load(open(os.path.join(ROOT, 'src', 'world', 'bodies', 'plan-lines.json')))
    hz = settings['sim_step_hz']['value']
    ticks = lambda s: (round(s * 1000) * hz + 999) // 1000   # src/sim/contract/ticks.ts, ticksAtRate
    keys = sum(1 for fr in json.load(open(os.path.join(SRC, part, 'part.json')))['frames'] if fr['name'].startswith('death-'))
    key_ticks, fall = ticks(lines['values']['lord_death_key_every_s']['value']), ticks(settings['boss_death_fall_s']['value'])
    if kill - dying != keys * key_ticks:
        sys.exit(f'STOPPED: the death lasts {kill - dying} steps; his {keys} keys at the plan\'s pace make {keys * key_ticks}')
    if step_of[-1] < kill + fall:
        sys.exit(f'STOPPED: the clip\'s last frame (step {step_of[-1]}) does not stand past the fall\'s end (step {kill + fall})')

    # the lord's place in each frame: the told place, carried by the shift of the floor round him
    t, tx, ty = told
    at, peaks = {t: (tx, ty)}, {t: None}
    for i in range(t + 1, n):
        dx, dy, peak = shift(square(files[i - 1], at[i - 1]), square(files[i], at[i - 1]))
        at[i], peaks[i] = (at[i - 1][0] + dx, at[i - 1][1] + dy), round(peak, 3)
    for i in range(t - 1, -1, -1):
        dx, dy, peak = shift(square(files[i], at[i + 1]), square(files[i + 1], at[i + 1]))
        at[i], peaks[i] = (at[i + 1][0] - dx, at[i + 1][1] - dy), round(peak, 3)

    def cell(i, box):
        im = Image.open(files[i]).convert('RGB')
        x, y = at[i]
        if x + box[0] < 0 or y + box[1] < 0 or x + box[2] > im.width or y + box[3] > im.height:
            sys.exit(f'STOPPED: the cell of frame {i} leaves the game\'s frame: a cell holds the game\'s pixels alone')
        return im.crop((x + box[0], y + box[1], x + box[2], y + box[3]))

    def words(i):
        s = step_of[i]
        if s < dying:
            return f'{rows[s]["pose"]}, {dying - s} before'
        if s < kill:
            return f'dying, key {min((s - dying) // key_ticks + 1, keys)}'
        return f'ended +{s - kill}'

    small = list(range(n))
    a, b = [cell(i, SMALL) for i in small], [cell(i, LARGE) for i in large]
    for cells_, frames in ((a, small), (b, large)):
        for p, q, i, j in zip(cells_, cells_[1:], frames, frames[1:]):
            D.must_differ(p, q, f'frames {i} and {j}')
    la = [f'{step_of[i]}: {words(i)}' for i in small]
    lb = [f'frame {i}, step {step_of[i]}: {words(i)}' for i in large]
    parts = [row(a, la, 11, 1), row(b, lb, 4, 3)]
    body, main_ = f['dying']['card'], S.main_of()
    what = 'his death at play, from the last steps of the fight to nothing of him'
    legend = [
        f'A TEST RIDE, NOT A PLAYER\'S: {f["level"]}, the rider `{f["rider"]}`, seed {f["seed"]}, the knight KEPT ALIVE (RunStart.keptAlive, a test\'s switch); {f["how"]}; '
        f'{f["steps"]} steps, its end `{f["end"]["route"]}`. The rules begin his death at step {dying} and end him at step {kill}.',
        f'ABOVE at 100 percent, every picture of the clip ({n} pictures, one every {every} steps, from step {first} to {last}); BELOW at 300 percent, each pixel three times. '
        f'Under each: the step and what the rules said (his pose before; `dying` and which of his {keys} death keys the plan\'s pace gives; the steps since the rules ended him).',
        f'PROVED from the rules\' steps: he stands in one place through his death; the death lasts his {keys} keys at the plan\'s pace ({kill - dying} steps); the fall over which his last key fades ends at step {kill + fall}, '
        f'before the clip\'s last picture. How much of him is left in a picture is for the eye: not measured.',
        seen,
        f'THE GAME\'S OWN FRAMES: tools/view.mjs, unedited, the game built from the tree of commit {view["commit"]}{" with uncommitted files" if view.get("dirty") else ", no uncommitted file"} and the ride played again in its page, {clip["width"]}x{clip["height"]} (wide window), the interface off; the pack is the committed la1. '
        f'The lord\'s place in a frame is followed by the shift of the floor round him from the one place told by eye (frame {t}: {tx}, {ty}). This tree was made from {main_}.',
    ]
    out = S.legend(stacked(parts), f'Dusk Knight - WORK IN PROGRESS - {body}: {what}', legend)
    title = f'Dusk Knight - Work In Progress - {body}, {what}, a test ride with the knight kept alive, wide window, 100 and 300 percent, {main_} - {out.width}x{out.height}.jpg'
    os.makedirs(PROOF, exist_ok=True)
    size = S.write(out, os.path.join(PROOF, title))
    json.dump({'sheet': title, 'bytes': size, 'sha256': sha(os.path.join(PROOF, title)), 'main': main_, 'tree': f['tree'], 'testRide': True, 'keptAlive': True,
               'level': f['level'], 'rider': f['rider'], 'seed': f['seed'], 'steps': f['steps'], 'end': f['end'], 'dying': f['dying'], 'kill': f['kill'],
               'deathKeys': keys, 'deathKeyTicks': key_ticks, 'fallTicks': fall, 'clip': {'from': first, 'to': last, 'pictures': n, 'every': every},
               'told': {'frame': t, 'x': tx, 'y': ty, 'how': 'read by eye in the frame'}, 'shift': [{'frame': i, 'x': at[i][0], 'y': at[i][1], 'peak': peaks[i]} for i in range(n)],
               'framesAt300': large, 'framesMadeOn': view['commit'], 'factsSha256': sha(facts_path), 'viewSha256': sha(view_path)},
              open(os.path.join(PROOF, 'lord-death-sheet.json'), 'w'), indent=1)
    print(title, size)
    print('MEASURED the weakest peak of a shift:', min(p for p in peaks.values() if p is not None))


if __name__ == '__main__':
    v = sys.argv
    main(v[1], v[2], v[3], v[4], tuple(int(x) for x in v[5].split(',')), [int(x) for x in v[6].split(',')], v[7])
