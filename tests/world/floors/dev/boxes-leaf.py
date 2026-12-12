#!/usr/bin/env python3
"""The leaf of A MARK AT A MAP'S WALL, BEFORE AND AFTER THE SCENE BUILDER'S CURE (the keeper's row O3094 of
Dec 11, 2026, the still of O3080; what it must show is the scene builder's word of 4:45 and 4:59 AM MT).

  python3 tests/world/floors/dev/boxes-leaf.py <folder of the stills> --ride <name> --step <n> --window <name> \\
      --cut x,y,w,h --made-cut x,y,w,h --before <full sha> --after <full sha> \\
      [--also <ride>:<step>:x,y,w,h] [--seen <a text file>]

It lays what light-film.mjs (--overlay, with and without --no-walls) and boxes-still.mjs (--overlay) wrote for
the two heads, and measures one thing itself: how many pixels of the two heads' pictures differ (any channel).
The leaf goes to assets-src/walls-la1/proof/ as a JPEG under 3 MB with a record of it. It types no number of
the game: steps, cuts and shas are the caller's.
"""
import glob, json, os, sys
from PIL import Image
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'light', 'dev'))
import sheet  # noqa: E402  the light's sheet: the page, its type, the status line

OUT = os.path.normpath(os.path.join(HERE, '..', '..', '..', '..', 'assets-src', 'walls-la1', 'proof'))
sheet.OUT = OUT


def arg(name, default=None):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default


def differ(a, b):
    """How many pixels of two pictures of one size differ in any channel, and the rows they lie in."""
    d = np.abs(np.asarray(a).astype(int) - np.asarray(b).astype(int)).max(axis=2)
    ys = np.nonzero(d)[0]
    return {'pixels': int(len(ys)), 'rows': [int(ys.min()), int(ys.max())] if len(ys) else None, 'of': a.width * a.height}


def cut(im, box):
    x, y, w, h = box
    return sheet.fit(im.crop((x, y, x + w, y + h)))


def main():
    root = sys.argv[1]
    ride, step, window = arg('--ride'), int(arg('--step')), arg('--window')
    box = [int(v) for v in arg('--cut').split(',')]
    made_box = [int(v) for v in arg('--made-cut').split(',')]
    before, after = arg('--before'), arg('--after')
    seen = arg('--seen')
    def four(ride, step):
        got = {}
        for head in ('before', 'after'):
            for walls in ('', '-nowalls'):
                folder = os.path.join(root, f'{ride}-{step}-{window}-{head}{walls}')
                facts = json.load(open(os.path.join(folder, 'FACTS.json')))
                sha = before if head == 'before' else after
                assert facts['overlay']['folder'].endswith(sha), (folder, facts['overlay']['folder'])
                assert bool(facts.get('noWalls')) == bool(walls), folder
                got[head + walls] = (Image.open(glob.glob(os.path.join(folder, 'today', '*.png'))[0]).convert('RGB'), facts)
        return got
    game = four(ride, step)
    # --also <ride>:<step>:x,y,w,h : a second mark of the game, a row of three cuts
    also = arg('--also')
    if also:
        also_ride, also_step, also_box = also.split(':')
        also_box = [int(v) for v in also_box.split(',')]
        second = four(also_ride, int(also_step))
    made = {}
    for head in ('before', 'after'):
        folder = os.path.join(root, f'made-{head}')
        facts = json.load(open(os.path.join(folder, 'FACTS.json')))
        assert facts['overlay']['folder'].endswith(before if head == 'before' else after), folder
        for still in facts['stills']:
            made[f"{head}-{still['still']}"] = (Image.open(still['file']).convert('RGB'), still)
        made[head] = facts
    f0 = game['before'][1]
    said = {
        'made': 'python3 tests/world/floors/dev/boxes-leaf.py ' + ' '.join(sys.argv[1:]),
        'row': 'O3094 (the still of O3080)', 'before': before, 'after': after,
        'sharedHead': f0['overlay']['sharedHead'], 'filesServedOverThisTree': f0['overlay']['files'],
        'thisTree': made['before']['tree'], 'ride': f0['ride'], 'step': step, 'window': [f0['width'], f0['height']],
        'drawing': f0['drawing'], 'browser': f0['browser'],
        'game': {'withTheWall': differ(game['before'][0], game['after'][0]), 'withNoWall': differ(game['before-nowalls'][0], game['after-nowalls'][0])},
        'madeMarks': {'ring': made['before']['ring'], 'lane': made['before']['lane'], 'level': made['before-tree'][1]['level'], 'tick': made['before-tree'][1]['tick'],
                      'shapes': made['before-tree'][1]['marks'],
                      'withTheWall': differ(made['before-tree'][0], made['after-tree'][0]), 'withNoWall': differ(made['before-marks'][0], made['after-marks'][0])},
        'second': None if not also else {'ride': second['before'][1]['ride'], 'step': int(also_step), 'cut': also_box,
                                           'withTheWall': differ(second['before'][0], second['after'][0]), 'withNoWall': differ(second['before-nowalls'][0], second['after-nowalls'][0])},
        'label': 'The pictures are of my dev pages, source served, with the src files of his two heads served over this tree; the pixel counts are this script\'s. STATED until a test holds them.',
        'pages': [],
    }
    g, m = said['game'], said['madeMarks']
    page = sheet.Page('Dusk Knight, working: a mark at a wall of the map, before and after the scene builder\'s cure (O3094, the still of O3080)')
    page.text(f"BEFORE is {before} and AFTER is {after} (the scene builder's heads, both over main {said['sharedHead'][:8]}). I fetched no tree: the {len(said['filesServedOverThisTree'])} files of src/ "
              f"his heads change were read one by one from the host and served over my tree {said['thisTree'][:8]} by the page's own server; the packs and the marks' painter are my tree's. "
              f"Drawn by {said['drawing']}, {said['window'][0]}x{said['window'][1]}. A WORKING picture: no look is called finished by it.")
    page.text(f"1. THE GAME'S OWN MARK: {said['ride']}, step {step}. The round mark without the walls' clip that lies against the lower wall. LAND 7 IS ON STAND-INS: the wall is a flat slab, not a painting.", 16, True)
    page.row([
        ('The whole window, BEFORE', sheet.fit(game['before'][0]), [f"the cut beside it is {box[2]}x{box[3]} px from ({box[0]}, {box[1]})"]),
        ('BEFORE, the cut, as the game paints it', cut(game['before'][0], box), ['as BEFORE names it: no wall on the first listing of the mark']),
        ('AFTER, the cut, as the game paints it', cut(game['after'][0], box), [f"{g['withTheWall']['pixels']} pixels of {g['withTheWall']['of']} differ from BEFORE, rows {g['withTheWall']['rows']}"]),
    ])
    page.row([
        ('BEFORE, the same cut, NO WALL PAINTED (my page hides it)', cut(game['before-nowalls'][0], box), ['the mark\'s paint with nothing over it']),
        ('AFTER, the same cut, NO WALL PAINTED', cut(game['after-nowalls'][0], box), [f"{g['withNoWall']['pixels']} pixels differ from BEFORE, rows {g['withNoWall']['rows']}"]),
        ('AFTER, the whole window, NO WALL PAINTED', sheet.fit(game['after-nowalls'][0]), ['the same picture, whole']),
    ])
    if also:
        z = said['second']
        page.text(f"1b. A MARK OF THE GAME AT A PAINTED WALL: {z['ride']}, step {z['step']}, the Bridge's lower wall (Land 1 is painted). Two round marks without the walls' clip. The cuts are {also_box[2]}x{also_box[3]} px from ({also_box[0]}, {also_box[1]}).", 16, True)
        page.row([
            ('BEFORE, as the game paints it', cut(second['before'][0], also_box), ['as BEFORE names it: no wall on the first listing of the mark']),
            ('AFTER, as the game paints it', cut(second['after'][0], also_box), [f"{z['withTheWall']['pixels']} pixels of {z['withTheWall']['of']} differ from BEFORE, rows {z['withTheWall']['rows']}"]),
            ('AFTER, NO WALL PAINTED', cut(second['after-nowalls'][0], also_box), [f"{z['withNoWall']['pixels']} pixels differ from BEFORE with no wall painted, rows {z['withNoWall']['rows']}"]),
        ])
    page.text(f"2. TWO MARKS MADE BY MY PAGE, NOT THE GAME'S ({m['level']}, the Walled Courtyard's upper wall, tick {m['tick']}; Land 1 is painted). Left, a round mark WITHOUT the walls' clip; right, a LANE THAT CARRIES "
              "the walls' clip and runs out over the wall. No rule made them, they hurt nobody, and the scene builder found a clipped lane on no stored ride.", 16, True)
    page.row([
        ('The whole window, BEFORE', sheet.fit(made['before-tree'][0]), [f"the cut beside it is {made_box[2]}x{made_box[3]} px from ({made_box[0]}, {made_box[1]})"]),
        ('BEFORE, the cut, in the tree\'s own order', cut(made['before-tree'][0], made_box), ['the made marks listed and painted, the wall after them']),
        ('AFTER, the cut, in the tree\'s own order', cut(made['after-tree'][0], made_box), [f"{m['withTheWall']['pixels']} pixels of {m['withTheWall']['of']} differ from BEFORE, rows {m['withTheWall']['rows']}"]),
    ])
    page.row([
        ('BEFORE, the same cut, NO WALL PAINTED', cut(made['before-marks'][0], made_box), ['the made marks\' paint with nothing over it']),
        ('AFTER, the same cut, NO WALL PAINTED', cut(made['after-marks'][0], made_box), [f"{m['withNoWall']['pixels']} pixels differ from BEFORE, rows {m['withNoWall']['rows']}"]),
        ('The wall alone (the marks listed, not painted)', cut(made['after-wall'][0], made_box), ['the wall\'s picture with no mark over or under it']),
    ])
    page.text('WHAT I SEE, not a ruling: ' + (open(seen).read().strip() if seen else 'NOT LOOKED AT YET.'))
    page.save('Dusk Knight - Working - a mark at a wall of the map, before and after the cure', said)
    with open(os.path.join(OUT, 'mark-at-a-wall.json'), 'w') as f:
        json.dump(said, f, indent=1); f.write('\n')
    print(json.dumps({'game': g, 'made': {k: m[k] for k in ('withTheWall', 'withNoWall')}}))


if __name__ == '__main__':
    main()
