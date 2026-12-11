#!/usr/bin/env python3
"""WHERE THE LIGHT ADDS A BLOCK THAT FLASHES (the films' leaves counted them; this says where they lie and what an
offered look does to them).
  python3 tests/world/light/dev/flash-where.py <film: light-film.mjs --ways today,plain,eased --offers ...> [--of <words>] [--see <file>]
Every way of the film against the game as it is (`today`): the blocks of the whole window (film-leaf.py's own
blocks and its own count of a flash) that flash three times or more in any one second, which of them the game
as it is does not have, where those lie from the view's middle, and how far each of them swings. One picture:
a step of the film for each way, its flashing blocks framed (the game's own in one colour, the added in
another). The record is ../proof/flash-where[, <words>].json. Every figure is counted here from the pictures."""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import importlib.util  # noqa: E402
from sheet import Page, OUT, COL  # noqa: E402
_spec = importlib.util.spec_from_file_location('film_leaf', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'film-leaf.py'))
_leaf = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(_leaf)
BLOCK, lum, turns = _leaf.BLOCK, _leaf.lum, _leaf.turns

NAME0 = 'Dusk Knight - Working - where the light adds a block that flashes, and three offers'
# the colours of the frames on the picture, the leaf's own: the game's own flashing blocks, and the added ones
OWN, ADDED = (40, 120, 255), (255, 40, 40)
# a panel of the picture: so many px of the game about the view's middle, shown a column wide
PANEL_W, PANEL_H = 1560, 936


def main():
    args = sys.argv[1:]
    d = args[0]
    of = ', ' + args[args.index('--of') + 1] if '--of' in args else ''
    seen = args[args.index('--see') + 1] if '--see' in args else None
    facts = json.load(open(os.path.join(d, 'FACTS.json')))
    Wp, Hp = facts['width'], facts['height']
    ways = [w for w in facts['ways'] if w != 'today']
    steps = [f['step'] for f in facts['ways']['today']['frames']]
    n = len(steps)
    rows, cols = Hp // BLOCK, Wp // BLOCK
    hz = int(json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '..', 'src', 'data', 'settings.json')))['sim_step_hz']['value'])

    def read(way):
        assert [f['step'] for f in facts['ways'][way]['frames']] == steps, way
        b = np.zeros((n, rows, cols), np.float32)
        for i, f in enumerate(facts['ways'][way]['frames']):
            l = lum(np.asarray(Image.open(os.path.join(d, f['file'])).convert('RGB')))
            b[i] = l[:rows * BLOCK, :cols * BLOCK].reshape(rows, BLOCK, cols, BLOCK).mean((1, 3))
        fl = np.zeros((rows, cols), int)
        for r in range(rows):
            for c in range(cols):
                marks = turns(b[:, r, c])
                for s0 in range(0, max(1, n - hz + 1)):
                    fl[r, c] = max(fl[r, c], sum(1 for q in marks if s0 <= q < s0 + hz) // 2)
        return b, fl

    def most(b):
        """The most flashes of each block in any one second, of a run of values a block."""
        fl = np.zeros((rows, cols), int)
        for r in range(rows):
            for c in range(cols):
                marks = turns(b[:, r, c])
                for s0 in range(0, max(1, n - hz + 1)):
                    fl[r, c] = max(fl[r, c], sum(1 for q in marks if s0 <= q < s0 + hz) // 2)
        return fl

    blocks, flashes = {}, {}
    for w in ['today'] + ways: blocks[w], flashes[w] = read(w)
    own = flashes['today'] >= 3
    record = {'made': 'python3 tests/world/light/dev/flash-where.py ' + ' '.join(args), 'film': facts['made'], 'ride': facts['ride'], 'steps': [steps[0], steps[-1]],
              'window': [Wp, Hp], 'drawing': facts['drawing'], 'blockPx': BLOCK,
              'theGameAsItIs': {'pxOfBlocksWithThreeOrMore': int(own.sum()) * BLOCK * BLOCK, 'pxOfBlocksWithMoreThanThree': int((flashes['today'] > 3).sum()) * BLOCK * BLOCK},
              'ways': {}, 'pages': [], 'label': 'MEASURED on these pictures: one run of steps, one window, software drawing, JPEG pictures. Relative luminance by the web guide\'s formula.'}
    cx, cy = Wp / 2, Hp / 2
    for w in ways:
        has = flashes[w] >= 3
        added, gone = has & ~own, own & ~has
        look = facts['ways'][w]['look']
        # THE LIGHT'S OWN SHARE: what this way adds to the game as it is, block by block and step by step, counted
        # as a picture of its own by the same count (does the LIGHT flash, or the picture under it?)
        add = blocks[w] - blocks['today']
        alone = most(add)
        swing = add.max(0) - add.min(0)
        where = []
        for r, c in zip(*np.nonzero(added)):
            v, t = blocks[w][:, r, c], blocks['today'][:, r, c]
            where.append({'fromTheViewsMiddlePx': [int((c + 0.5) * BLOCK - cx), int((r + 0.5) * BLOCK - cy)], 'flashesInItsWorstSecond': int(flashes[w][r, c]),
                          'inTheGameAsItIs': int(flashes['today'][r, c]), 'itsSwing': round(float(v.max() - v.min()), 3), 'itsSwingInTheGameAsItIs': round(float(t.max() - t.min()), 3),
                          'theLightAddsAtTheMost': round(float((v - t).max()), 3), 'theLightAddsAtTheLeast': round(float((v - t).min()), 3),
                          'flashesOfWhatTheLightAddsAloneInItsWorstSecond': int(alone[r, c])})
        record['ways'][w] = {'look': {'weapon': look.get('weapon'), 'most': look.get('most'), 'ease': look.get('ease')},
                             'pxOfBlocksWithThreeOrMore': int(has.sum()) * BLOCK * BLOCK, 'pxOfBlocksWithMoreThanThree': int((flashes[w] > 3).sum()) * BLOCK * BLOCK,
                             'pxAddedToTheGamesOwn': int(added.sum()) * BLOCK * BLOCK, 'pxOfTheGamesOwnTakenAway': int(gone.sum()) * BLOCK * BLOCK,
                             'whatTheLightAddsAlone': {'pxOfBlocksWithOneFlashOrMoreInASecond': int((alone >= 1).sum()) * BLOCK * BLOCK, 'pxOfBlocksWithThreeOrMore': int((alone >= 3).sum()) * BLOCK * BLOCK,
                                                       'mostFlashesOfABlockInASecond': int(alone.max()), 'largestSwingOfABlock': round(float(swing.max()), 3),
                                                       'pxOfBlocksSwingingATenthOrMore': int((swing >= _leaf.TENTH).sum()) * BLOCK * BLOCK},
                             'theAddedBlocks': where}

    # the picture: the film's last step for each way, the view's middle, the flashing blocks framed
    page = Page(f'Dusk Knight, working: where the light adds a block that flashes{of} (the light and the grade, P6)')
    page.text(f"A count of film-leaf.py's own kind, with where: {n} steps ({n / hz:.1f} s) of the stored ride {facts['ride']}, steps {steps[0]} to {steps[-1]}; the window {Wp}x{Hp}, drawn by "
              f"{facts['drawing']}. The whole window in blocks of {BLOCK} px; a flash is two moves of a tenth of relative luminance, one against the other; a block is framed where it flashes three "
              f"times or more in any one second: BLUE where the game as it is (no light) does so too, RED where the light adds it. Each panel is {PANEL_W}x{PANEL_H} px of the game about the "
              f"view's middle shown at {COL} px, the film's last step. The game as it is: {record['theGameAsItIs']['pxOfBlocksWithThreeOrMore']:,} px of such blocks. THE OFFERS are of this seat, in no "
              f"land's look: no setting of src/core/look/index.ts is moved by this leaf.")
    pw, ph = min(PANEL_W, Wp), min(PANEL_H, Hp)
    px0, py0 = int(cx - pw / 2), int(cy - ph / 2)
    cells = []
    for w in ways:
        m = record['ways'][w]
        im = Image.open(os.path.join(d, facts['ways'][w]['frames'][-1]['file'])).convert('RGB')
        dr = ImageDraw.Draw(im)
        for r in range(rows):
            for c in range(cols):
                if flashes[w][r, c] >= 3:
                    dr.rectangle([c * BLOCK + 2, r * BLOCK + 2, (c + 1) * BLOCK - 3, (r + 1) * BLOCK - 3], outline=OWN if own[r, c] else ADDED, width=6)
        panel = im.crop((px0, py0, px0 + pw, py0 + ph)).resize((COL, int(ph * COL / pw)), Image.LANCZOS)
        lk = m['look']
        cells.append((f"{w}: weapon gain {lk['weapon']['gain']}, most {lk['most']}, ease {json.dumps(lk['ease']) if lk['ease'] else 'none'}", panel,
                      [f"three flashes or more in a second: {m['pxOfBlocksWithThreeOrMore']:,} px; more than three: {m['pxOfBlocksWithMoreThanThree']:,} px",
                       f"added to the game's own: {m['pxAddedToTheGamesOwn']:,} px; of the game's own taken away: {m['pxOfTheGamesOwnTakenAway']:,} px",
                       f"WHAT THE LIGHT ADDS, ALONE (this way less the game as it is): a flash or more in a second on {m['whatTheLightAddsAlone']['pxOfBlocksWithOneFlashOrMoreInASecond']:,} px, "
                       f"three or more on {m['whatTheLightAddsAlone']['pxOfBlocksWithThreeOrMore']:,} px; its largest swing of a block {m['whatTheLightAddsAlone']['largestSwingOfABlock']:.3f}"]))
    for i in range(0, len(cells), 3): page.row(cells[i:i + 3])
    page.text('WHAT I SEE, not a ruling: ' + (open(seen).read().strip() if seen else 'NOT LOOKED AT YET.'))
    page.save(NAME0 + of, record)
    json.dump(record, open(os.path.join(OUT, 'flash-where' + of + '.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
