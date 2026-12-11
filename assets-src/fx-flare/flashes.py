"""THE FLASHES OF A STORED RIDE, COUNTED ON THE DRAWN PICTURES (the lead's fx95 of Dec 10, 2026, 11:11 PM MT). A measure; no sheet of looks.

The pictures are made by the effects' dev page (src/world/effects/dev/still.mjs, --flashes): one picture a step of a stored replay, under
each word of the player's `flashing`, each with every item the scene listed for it.

  python3 assets-src/fx-flare/flashes.py reduce  --folder out/work/flashes --word on [--keep]
  python3 assets-src/fx-flare/flashes.py measure --folder out/work/flashes --main <sha of main under the work>
  python3 assets-src/fx-flare/flashes.py strip   --folder out/work/flashes --word on --main <sha>

HOW A FLASH IS COUNTED. The floors' builder's way (his FB40; tests/world/light/dev/film-leaf.py l.80 to 92 at his head b72f8067), written
anew here so that his figure and these are of one kind; nothing of his folder is read or written:
  - the picture is cut into blocks of BLOCK px; a block's value is the mean relative luminance of its pixels (the web guide's formula);
  - a TURN is a move of TENTH or more of a block's value against its last such move; a FLASH is two turns;
  - the count of a block is the most flashes it has in any run of one second of steps (`sim_step_hz`, read by name);
  - the area is BLOCK squared times the blocks counted.
Beside his figure (the blocks over the count in ANY second, laid together) this says the most px over the count IN ONE AND THE SAME second,
since the web guide speaks of flashes at one time.

NOT THE PLAN'S: "three in a second" and the guide's area are the web's accessibility guide (WCAG 2.3.1, general flash); game-plan names
no count in a second for a weapon's light (GAME-PLAN-settings.md l.36, l.96; GAME-PLAN-systems.md l.608). The numbers typed below are
this measure's own and the guide's; none is a number of the game.

WHAT FLASHED is said by geometry, not by a twin with a painter off: at every turn of a block over the count, the items the scene listed
whose figure reaches the block (within REACH px of it) on that step or on the step before. An item that stood on one of the two and not on
the other CAME OR WENT; a weapon's shape that stood on both STOOD THROUGH (its painter moves while it stands). One turn may be told of
several items.
"""
import argparse
import json
import math
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
BLOCK = 60        # px, the floors' builder's block
TENTH = 0.10      # the web guide's move of relative luminance
OVER = 3          # the web guide's count in a second
GUIDE_PX = 21824  # the web guide's area at 1024 by 768 (a quarter of ten degrees of sight there); NOT scaled to the window here
REACH = 45        # px about a block's middle an item's figure must reach to be told of it (a block's half diagonal is 42)
CAP_B = 3_000_000
WINDOWS = {'wide': 'the computer', 'ipad': 'the iPad', 'phoneUpright': 'the upright phone', 'phoneSideways': 'the sideways phone'}
LINE = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a '
        'copyright line before Brandon\'s word in writing.')


def die(why):
    print(f'flashes: {why}', file=sys.stderr)
    sys.exit(1)


def git(*a):
    return subprocess.run(['git', *a], cwd=ROOT, capture_output=True, text=True, env={'GIT_NO_LAZY_FETCH': '1', 'PATH': '/usr/bin:/bin:/usr/local/bin'})


def tree():
    commit = git('log', '-1', '--format=%H', '--', 'src').stdout.strip()
    if git('diff', '--quiet', commit, '--', 'src').returncode != 0:
        die('src/ of the tree is not the commit that last moved it: commit first, then the pictures')
    return commit, int(git('show', '-s', '--format=%ct', commit).stdout.strip())


def hz():
    return int(json.loads((ROOT / 'src/data/settings.json').read_text())['sim_step_hz']['value'])


def lum(a):
    v = a.astype(np.float32) / 255
    lin = np.where(v <= 0.04045, v / 12.92, ((v + 0.055) / 1.055) ** 2.4)
    return 0.2126 * lin[..., 0] + 0.7152 * lin[..., 1] + 0.0722 * lin[..., 2]


def turns(v):
    """The steps at which a run of values has moved TENTH or more against its last such move."""
    out, way, lo, hi, ext = [], 0, v[0], v[0], v[0]
    for i, q in enumerate(v):
        if way == 0:
            lo, hi = min(lo, q), max(hi, q)
            if q - lo >= TENTH:
                way, ext = 1, q
                out.append(i)
            elif hi - q >= TENTH:
                way, ext = -1, q
                out.append(i)
        elif way == 1:
            if q > ext:
                ext = q
            elif ext - q >= TENTH:
                way, ext = -1, q
                out.append(i)
        else:
            if q < ext:
                ext = q
            elif q - ext >= TENTH:
                way, ext = 1, q
                out.append(i)
    return out


def tag_of(a):
    return a.word


def reduce(a):
    commit, when = tree()
    folder = ROOT / a.folder
    facts = json.loads((folder / f'flashes-{tag_of(a)}-{a.window}.json').read_text())
    W, H, n = facts['width'], facts['height'], facts['pictures']
    if len(facts['list']) != n:
        die(f'{len(facts["list"])} pictures stand, {n} were asked')
    rows, cols = H // BLOCK, W // BLOCK
    blocks = np.zeros((n, rows, cols), np.float32)
    means = np.zeros(n, np.float64)
    for i, p in enumerate(facts['list']):
        f = ROOT / p['file']
        if f.stat().st_mtime < when:
            die(f'{p["file"]} is older than the commit of src/')
        im = Image.open(f).convert('RGB')
        if im.size != (W, H):
            die(f'{p["file"]} is {im.size}, the window is {(W, H)}: a picture is never read at another size than its file')
        l = lum(np.asarray(im))
        blocks[i] = l[:rows * BLOCK, :cols * BLOCK].reshape(rows, BLOCK, cols, BLOCK).mean((1, 3))
        means[i] = float(l.mean())
    np.savez_compressed(folder / f'{tag_of(a)}.blocks.npz', blocks=blocks, means=means)
    slim = {k: v for k, v in facts.items() if k != 'list'}
    slim.update(commit=commit, steps=[p['step'] for p in facts['list']], ticks=[p['tick'] for p in facts['list']], sha256=[p['sha256'] for p in facts['list']],
                pxPerL=facts['list'][0]['pxPerL'], items=[p['items'] for p in facts['list']], picturesKept=bool(a.keep))
    (folder / f'{tag_of(a)}.reduced.json').write_text(json.dumps(slim) + '\n')
    if not a.keep:
        for p in facts['list']:
            (ROOT / p['file']).unlink()
        (folder / f'flashes-{tag_of(a)}-{a.window}').rmdir()
    print(f'flashes: {tag_of(a)}: {n} pictures read into {rows} by {cols} blocks{"" if a.keep else "; the pictures are removed"}', flush=True)


def reaches(it, cx, cy):
    """Whether an item's figure, as the scene lists it, reaches within REACH px of a block's middle."""
    r = max(float(it['sizePx']), 0.0)
    if it['kind'] == 'shape' and it['shape'] == 'capsule':
        ax, ay, bx, by = it['px'], it['py'], it['p2x'], it['p2y']
        dx, dy = bx - ax, by - ay
        ll = dx * dx + dy * dy
        t = 0.0 if ll == 0 else max(0.0, min(1.0, ((cx - ax) * dx + (cy - ay) * dy) / ll))
        d = math.hypot(cx - (ax + t * dx), cy - (ay + t * dy))
    else:
        d = math.hypot(cx - it['px'], cy - it['py'])
    return d <= r + REACH


def name_of(it):
    if it['kind'] == 'shape':
        return f'shape {it["look"]} ({it["shape"]})'
    if it['kind'] in ('enemy', 'rider'):
        return it['kind'] if it['kind'] == 'rider' else f'enemy {it["look"]}'
    return f'{it["kind"]} {it["look"]}'.strip()


def count(blocks, per_s):
    """By block: its turns; the most flashes in any one second; and by second (its first step): the blocks over the count in that second."""
    n, rows, cols = blocks.shape
    marks = [[turns(blocks[:, r, c]) for c in range(cols)] for r in range(rows)]
    most = np.zeros((rows, cols), int)
    starts = range(0, max(1, n - per_s + 1))
    in_one = np.zeros((len(starts), rows, cols), int)
    for r in range(rows):
        for c in range(cols):
            for s0 in starts:
                in_one[s0, r, c] = sum(1 for q in marks[r][c] if s0 <= q < s0 + per_s) // 2
            most[r, c] = in_one[:, r, c].max()
    return marks, most, in_one


def measure(a):
    commit, _ = tree()
    folder = ROOT / a.folder
    out = HERE / 'proof' / f'flashes-of-a-ride-{commit[:8]}{"" if a.window == "wide" else "-" + a.window}.measures.json'
    if out.exists():
        die(f'{out.name} stands: a record is never written over')
    per_s = hz()
    said = {'main': a.main, 'commit': commit, 'line': LINE,
            'method': {'blockPx': BLOCK, 'turnOfRelativeLuminance': TENTH, 'aFlashIsTwoTurns': True, 'stepsInASecond_byName_sim_step_hz': per_s,
                       'overSoManyInASecond_theWebGuides': OVER, 'theWebGuidesAreaPxAt1024x768_notScaled': GUIDE_PX, 'reachPxOfAnItemAboutABlocksMiddle': REACH,
                       'as': 'the floors\' builder\'s way (FB40), written anew; whatFlashed is by geometry on the scene\'s own list, not by a twin'},
            'words': {}}
    kept = {}
    for word in ('on', 'reduced', 'off'):
        f = folder / f'{word}.reduced.json'
        if not f.exists():
            die(f'{f.name} is not made')
        facts = json.loads(f.read_text())
        if facts['commit'] != commit:
            die(f'{word} is of another commit')
        z = np.load(folder / f'{word}.blocks.npz')
        blocks, means = z['blocks'], z['means']
        n, rows, cols = blocks.shape
        marks, most, in_one = count(blocks, per_s)
        over = most > OVER
        px_one = (in_one > OVER).sum((1, 2)) * BLOCK * BLOCK
        px_one3 = (in_one >= OVER).sum((1, 2)) * BLOCK * BLOCK
        worst = int(px_one.argmax())
        # what flashed: at every turn of a block over the count, the items that reach it on that step or the step before
        came, stood, bare = {}, {}, 0
        told = 0
        for r in range(rows):
            for c in range(cols):
                if not over[r, c]:
                    continue
                cx, cy = c * BLOCK + BLOCK / 2, r * BLOCK + BLOCK / 2
                for q in marks[r][c]:
                    told += 1
                    now = {name_of(it) for it in facts['items'][q] if reaches(it, cx, cy)}
                    was = {name_of(it) for it in facts['items'][q - 1] if reaches(it, cx, cy)} if q > 0 else set()
                    moved = now ^ was
                    through = {x for x in now & was if x.startswith('shape ')}
                    for x in moved:
                        came[x] = came.get(x, 0) + 1
                    for x in through:
                        stood[x] = stood.get(x, 0) + 1
                    if not moved and not through:
                        bare += 1
        looks = {}
        for q in range(n):
            for it in facts['items'][q]:
                if it['kind'] in ('shape', 'burst', 'spark', 'ring', 'trace'):
                    x = name_of(it)
                    looks[x] = looks.get(x, 0) + 1
        said['words'][word] = {
            'replay': facts['replay'], 'rideAs': facts['rideAs'], 'window': [facts['width'], facts['height']], 'steps': [facts['steps'][0], facts['steps'][-1]], 'ticks': [facts['ticks'][0], facts['ticks'][-1]],
            'pictures': n, 'flashing': facts['flashing'], 'sceneReduce': facts['sceneReduce'], 'pxPerL': facts['pxPerL'],
            'mostFlashesOfABlockInAnyOneSecond': int(most.max()),
            'pxOfBlocksWithThreeOrMoreInAnySecond': int((most >= OVER).sum()) * BLOCK * BLOCK,
            'pxOfBlocksWithMoreThanThreeInAnySecond': int(over.sum()) * BLOCK * BLOCK,
            'mostPxWithMoreThanThreeInOneAndTheSameSecond': int(px_one.max()), 'thatSecondBeginsAtStep': facts['steps'][worst],
            'mostPxWithThreeOrMoreInOneAndTheSameSecond': int(px_one3.max()),
            'shareOfTheWindow_moreThanThreeInAnySecond': round(float(over.sum()) * BLOCK * BLOCK / (facts['width'] * facts['height']), 4),
            'theBlocksOverTheCount_rowAndColumn': [[int(r), int(c), int(most[r, c])] for r in range(rows) for c in range(cols) if over[r, c]],
            'turnsOfTheBlocksOverTheCount': told,
            'atThoseTurns_itemsThatCameOrWent': dict(sorted(came.items(), key=lambda kv: -kv[1])),
            'atThoseTurns_weaponsShapesThatStoodThrough': dict(sorted(stood.items(), key=lambda kv: -kv[1])),
            'atThoseTurns_nothingListedCameWentOrStood': bare,
            'effectsListedInTheStretch_picturesTimesItems': dict(sorted(looks.items(), key=lambda kv: -kv[1])),
            'meanRelativeLuminanceOfThePicture_leastAndMost': [round(float(means.min()), 4), round(float(means.max()), 4)],
            'largestMoveOfThePicturesMeanInOneStep': round(float(np.abs(np.diff(means)).max()), 4),
        }
        kept[word] = (facts, blocks)
    # the words against each other, on the pictures themselves: a setting that changed nothing would show here
    for word in ('reduced', 'off'):
        same = sum(1 for x, y in zip(kept['on'][0]['sha256'], kept[word][0]['sha256']) if x == y)
        if kept['on'][0]['steps'] != kept[word][0]['steps'] or kept['on'][0]['ticks'] != kept[word][0]['ticks']:
            die(f'{word} is not of the same steps and ticks as on')
        d = np.abs(kept['on'][1] - kept[word][1])
        said['words'][word]['againstOn'] = {'picturesEqualPixelForPixel': same, 'picturesThatDiffer': len(kept['on'][0]['sha256']) - same,
                                            'largestMoveOfABlocksValue': round(float(d.max()), 4), 'blocksTimesPicturesMovedATenthOrMore': int((d >= TENTH).sum())}
    out.write_text(json.dumps(said, indent=1) + '\n')
    for word, m in said['words'].items():
        print(word, json.dumps({k: v for k, v in m.items() if k not in ('theBlocksOverTheCount_rowAndColumn', 'effectsListedInTheStretch_picturesTimesItems')})[:2400], flush=True)
    print(out, flush=True)


def twins(a):
    """Whose light a flash was: runs under `on` with ONE look's added light not laid (still.mjs --unlit), each against the run under `on`."""
    commit, _ = tree()
    folder = ROOT / a.folder
    out = HERE / 'proof' / f'flashes-of-a-ride-{commit[:8]}{"" if a.window == "wide" else "-" + a.window}.twins.json'
    if out.exists():
        die(f'{out.name} stands: a record is never written over')
    per_s = hz()
    on = json.loads((folder / 'on.reduced.json').read_text())
    # the run under `on` may be of an earlier commit only where no file the game loads moved since (the dev page's own files apart)
    if on['commit'] != commit and git('diff', '--quiet', on['commit'], commit, '--', 'src', ':!src/world/effects/dev').returncode != 0:
        die(f'on is of {on["commit"][:8]} and a file the game loads moved since')
    b_on = np.load(folder / 'on.blocks.npz')['blocks']
    n, rows, cols = b_on.shape
    _, most_on, one_on = count(b_on, per_s)
    over_on = most_on > OVER
    said = {'main': a.main, 'commit': commit, 'onIsOfCommit': on['commit'], 'line': LINE, 'window': [on['width'], on['height']], 'replay': on['replay'],
            'steps': [on['steps'][0], on['steps'][-1]],
            'method': 'each twin is the same ride under Flashing on with the added light of the named looks not laid (their painter handed a sink that says reduced: dev.ts, unlightShapes); all else as under on',
            'on': {'mostFlashesOfABlockInAnyOneSecond': int(most_on.max()), 'pxOfBlocksWithMoreThanThreeInAnySecond': int(over_on.sum()) * BLOCK * BLOCK,
                   'mostPxWithMoreThanThreeInOneAndTheSameSecond': int((one_on > OVER).sum((1, 2)).max()) * BLOCK * BLOCK,
                   'pxOfBlocksWithThreeOrMoreInAnySecond': int((most_on >= OVER).sum()) * BLOCK * BLOCK},
            'twins': {}}
    for word in a.words.split(','):
        facts = json.loads((folder / f'{word}.reduced.json').read_text())
        if facts['commit'] != commit:
            die(f'{word} is of another commit')
        if facts['steps'] != on['steps'] or facts['ticks'] != on['ticks'] or facts['flashing'] != 'on' or not facts.get('unlit'):
            die(f'{word} is not a twin of on: other steps, ticks or setting, or no look named')
        b = np.load(folder / f'{word}.blocks.npz')['blocks']
        _, most, one = count(b, per_s)
        over = most > OVER
        listed = [any(it['kind'] == 'shape' and it['look'] in facts['unlit'] for it in facts['items'][q]) for q in range(n)]
        equal = [x == y for x, y in zip(on['sha256'], facts['sha256'])]
        d = np.abs(b_on - b)
        said['twins'][word] = {
            'unlit': facts['unlit'],
            'stepsWhereSuchAShapeIsListed': sum(listed),
            'picturesEqualToOnsPixelForPixel': sum(equal),
            'picturesThatDifferWhereNoSuchShapeIsListed_noughtWanted': sum(1 for q in range(n) if not listed[q] and not equal[q]),
            'picturesThatDifferWhereSuchAShapeIsListed': sum(1 for q in range(n) if listed[q] and not equal[q]),
            'largestMoveOfABlocksValueAgainstOn': round(float(d.max()), 4), 'blocksTimesPicturesMovedATenthOrMore': int((d >= TENTH).sum()),
            'mostFlashesOfABlockInAnyOneSecond': int(most.max()),
            'pxOfBlocksWithMoreThanThreeInAnySecond': int(over.sum()) * BLOCK * BLOCK,
            'mostPxWithMoreThanThreeInOneAndTheSameSecond': int((one > OVER).sum((1, 2)).max()) * BLOCK * BLOCK,
            'pxOfBlocksWithThreeOrMoreInAnySecond': int((most >= OVER).sum()) * BLOCK * BLOCK,
            'ofOnsBlocksOverTheCount_stillOver': int((over & over_on).sum()), 'ofOnsBlocksOverTheCount': int(over_on.sum()),
            'blocksOverTheCountThatOnHadNot': int((over & ~over_on).sum()),
            'onsBlocksOverTheCount_rowColumnMostUnderOnMostHere': [[int(r), int(c), int(most_on[r, c]), int(most[r, c])] for r in range(rows) for c in range(cols) if over_on[r, c]],
        }
    out.write_text(json.dumps(said, indent=1) + '\n')
    print('on', json.dumps(said['on']), flush=True)
    for word, m in said['twins'].items():
        print(word, json.dumps({k: v for k, v in m.items() if k != 'onsBlocksOverTheCount_rowColumnMostUnderOnMostHere'}), flush=True)
    print(out, flush=True)


def strip(a):
    """Eight steps in a row about the block with the most flashes, cut at the window's own pixels from the kept pictures of a word, four in a line.
    PROVEN before it is written: no two tiles are equal pixel for pixel."""
    commit, _ = tree()
    folder = ROOT / a.folder
    facts = json.loads((folder / f'{a.word}.reduced.json').read_text())
    if facts['commit'] != commit or not facts['picturesKept']:
        die('the pictures of that word are not kept, or are of another commit')
    blocks = np.load(folder / f'{a.word}.blocks.npz')['blocks']
    per_s = hz()
    marks, most, in_one = count(blocks, per_s)
    r, c = np.unravel_index(int(most.argmax()), most.shape)
    s0 = int(in_one[:, r, c].argmax())
    qs = [q for q in marks[r][c] if s0 <= q < s0 + per_s]
    first = max(0, min(qs[0] - 1, blocks.shape[0] - 8)) if a.first is None else int(a.first)
    W, H = facts['width'], facts['height']
    w, h = min(440, W // 4 - 4), 380
    x = int(max(0, min(W - w, c * BLOCK + BLOCK // 2 - w // 2)))
    y = int(max(0, min(H - h, r * BLOCK + BLOCK // 2 - h // 2)))
    tiles = [np.asarray(Image.open(ROOT / a.folder / f'flashes-{a.word}-{a.window}' / f'{i:04d}.png').convert('RGB'))[y:y + h, x:x + w] for i in range(first, first + 8)]
    for i in range(8):
        for j in range(i + 1, 8):
            if not np.any(tiles[i] != tiles[j]):
                die(f'tiles {first + i} and {first + j} are equal pixel for pixel')
    gap = 4
    sheet = Image.new('RGB', (4 * w + 3 * gap, 2 * h + gap), (40, 40, 40))
    for i, t in enumerate(tiles):
        sheet.paste(Image.fromarray(t), ((i % 4) * (w + gap), (i // 4) * (h + gap)))
    steps = [facts['steps'][first], facts['steps'][first + 7]]
    name = (f'Dusk Knight - Working - {a.where} flashes, Flashing {a.word}, steps {steps[0]} to {steps[1]} in a row from the left above about the block that flashes most, '
            f'{WINDOWS[a.window]}, {commit[:8]} - main {a.main[:8]} - {sheet.width}x{sheet.height}.png')
    out = HERE / 'proof' / name
    if out.exists():
        die(f'{out.name} stands: a sheet already made is not made again')
    sheet.save(out, optimize=True)
    if out.stat().st_size > CAP_B:
        size = out.stat().st_size
        out.unlink()
        die(f'the strip is {size} B, over {CAP_B}')
    values = [round(float(v), 3) for v in blocks[first:first + 8, r, c]]
    said = {'name': name, 'bytes': out.stat().st_size, 'word': a.word, 'steps': steps, 'cutOfTheWindow_xywh': [x, y, w, h], 'theBlock_rowAndColumn': [int(r), int(c)],
            'itsFlashesInItsWorstSecond': int(most[r, c]), 'thatSecondBeginsAtStep': facts['steps'][s0], 'itsTurnsInThatSecond_steps': [facts['steps'][q] for q in qs],
            'theBlocksValueOnTheEightTiles': values, 'noTwoTilesEqualPixelForPixel': True}
    (folder / f'strip-{a.window}-{a.word}-{steps[0]}.json').write_text(json.dumps(said, indent=1) + '\n')
    print(json.dumps(said), flush=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('stage', choices=('reduce', 'measure', 'strip', 'twins'))
    ap.add_argument('--words')
    ap.add_argument('--folder', required=True)
    ap.add_argument('--word')
    ap.add_argument('--keep', action='store_true')
    ap.add_argument('--main')
    ap.add_argument('--first')
    ap.add_argument('--window', default='wide', choices=tuple(WINDOWS))
    ap.add_argument('--where', default='the Bridge\'s')
    a = ap.parse_args()
    {'reduce': reduce, 'measure': measure, 'strip': strip, 'twins': twins}[a.stage](a)


if __name__ == '__main__':
    main()
