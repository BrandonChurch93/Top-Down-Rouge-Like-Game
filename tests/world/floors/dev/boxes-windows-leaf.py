#!/usr/bin/env python3
"""The second leaf of A MARK AT A MAP'S WALL, BEFORE AND AFTER THE SCENE BUILDER'S CURE (the keeper's row O3094,
the still of O3080): THE OTHER THREE WINDOWS, each on its own stored ride of Land 1's fifth level. The first
leaf (boxes-leaf.py) is the wide window's and left this not done.

  python3 tests/world/floors/dev/boxes-windows-leaf.py <folder of the stills> --before <full sha> --after <full sha> \\
      --mark <window>:<ride's name>:<step>:x,y,w,h:<the mark, in words> [--mark ...] \\
      [--made <folder of BEFORE's made stills>,<folder of AFTER's> --made-cut <window>:x,y,w,h ...] [--seen <a text file>]

It lays what light-film.mjs (--overlay, with and without --no-walls) wrote for the two heads, a row of four cuts
a window, then (--made) what boxes-still.mjs wrote for the two heads on the same windows, and measures one thing itself: how many pixels of the two heads' pictures differ (any channel), over
the whole window. The leaf goes to assets-src/walls-la1/proof/ as a JPEG under 3 MB with a record of it. It
types no number of the game: windows, rides, steps, cuts and shas are the caller's.
"""
import glob, json, os, sys
from PIL import Image
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', '..', 'light', 'dev'))
import sheet  # noqa: E402  the light's sheet: the page, its type, the status line

OUT = os.path.normpath(os.path.join(HERE, '..', '..', '..', '..', 'assets-src', 'walls-la1', 'proof'))
sheet.OUT = OUT
QUARTER = (sheet.W - 2 * sheet.PAD - 3 * sheet.GAP) // 4


def arg(name, default=None):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default


def args(name):
    return [sys.argv[i + 1] for i, v in enumerate(sys.argv) if v == name]


def differ(a, b):
    """How many pixels of two pictures of one size differ in any channel, and the rows they lie in."""
    d = np.abs(np.asarray(a).astype(int) - np.asarray(b).astype(int)).max(axis=2)
    ys = np.nonzero(d)[0]
    return {'pixels': int(len(ys)), 'rows': [int(ys.min()), int(ys.max())] if len(ys) else None, 'of': a.width * a.height}


def row4(page, cells):
    """A row of four cells (the sheet's own row lays three): a label, a picture, lines under it, each laid whole."""
    dr, f, fu = page.dr, sheet.font(15, True), sheet.font(14)
    tops = [sheet.wrap(dr, c[0], f, QUARTER) for c in cells]
    top = max(len(t) for t in tops) * 20 + 6
    pics = [c[1].resize((QUARTER, round(c[1].height * QUARTER / c[1].width)), Image.LANCZOS) for c in cells]
    tall = max(p.height for p in pics)
    unders = [sum((sheet.wrap(dr, u, fu, QUARTER) for u in c[2]), []) for c in cells]
    for i in range(len(cells)):
        x = sheet.PAD + i * (QUARTER + sheet.GAP)
        for k, ln in enumerate(tops[i]): dr.text((x, page.y + k * 20), ln, font=f, fill=sheet.INK)
        page.im.paste(pics[i], (x, page.y + top))
        for k, ln in enumerate(unders[i]): dr.text((x, page.y + top + tall + 8 + k * 19), ln, font=fu, fill=sheet.INK)
    page.y += top + tall + 8 + max(len(u) for u in unders) * 19 + 18


def main():
    root = sys.argv[1]
    before, after = arg('--before'), arg('--after')
    seen = arg('--seen')
    said = {
        'made': 'python3 tests/world/floors/dev/boxes-windows-leaf.py ' + ' '.join(sys.argv[1:]),
        'row': 'O3094 (the still of O3080), the other three windows', 'before': before, 'after': after,
        'label': 'The pictures are of my dev pages, source served, with the src files of his two heads served over this tree; the pixel counts are this script\'s. STATED until a test holds them.',
        'marks': [], 'pages': [],
    }
    page = sheet.Page('Dusk Knight, working: a mark at a wall of the map, before and after the scene builder\'s cure, on the iPad and the two phones (O3094)')
    rows = []
    for m in args('--mark'):
        window, ride, step, box, words = m.split(':', 4)
        box = [int(v) for v in box.split(',')]
        got = {}
        for head in ('before', 'after'):
            for walls in ('', '-nowalls'):
                folder = os.path.join(root, f'{ride}-{step}-{window}-{head}{walls}')
                facts = json.load(open(os.path.join(folder, 'FACTS.json')))
                assert facts['overlay']['folder'].endswith(before if head == 'before' else after), (folder, facts['overlay']['folder'])
                assert bool(facts.get('noWalls')) == bool(walls), folder
                assert facts['window'] == window, folder
                got[head + walls] = (Image.open(glob.glob(os.path.join(folder, 'today', '*.png'))[0]).convert('RGB'), facts)
        f0 = got['before'][1]
        z = {'window': window, 'size': [f0['width'], f0['height']], 'ride': f0['ride'], 'step': int(step), 'cut': box, 'mark': words,
             'sharedHead': f0['overlay']['sharedHead'], 'filesServedOverThisTree': len(f0['overlay']['files']), 'drawing': f0['drawing'], 'browser': f0['browser'],
             'stills': {k: v[1]['made'] for k, v in got.items()},
             'withTheWall': differ(got['before'][0], got['after'][0]), 'withNoWall': differ(got['before-nowalls'][0], got['after-nowalls'][0])}
        said['marks'].append(z)
        rows.append((z, got, box))
    z0 = said['marks'][0]
    page.text(f"BEFORE is {before} and AFTER is {after} (the scene builder's heads, both over main {z0['sharedHead'][:8]}). I fetched no tree: the {z0['filesServedOverThisTree']} files of src/ his heads "
              f"change were read one by one from the host and served over my tree by the page's own server; the packs and the marks' painter are my tree's. Drawn by {z0['drawing']}. "
              "Each window plays ITS OWN stored ride of Land 1's fifth level (the Bridge; Land 1 is painted), so each shows what a player at that window is shown. A WORKING picture: no look is called finished by it. "
              "The first leaf (the wide window; Land 7's stand-in wall; two marks made by my page) lies beside this one.")
    for z, got, box in rows:
        def c(k):
            return got[k][0].crop((box[0], box[1], box[0] + box[2], box[1] + box[3]))
        page.text(f"{sheet.NAMES[z['window']].upper()}, {z['size'][0]}x{z['size'][1]}: {z['ride']}, step {z['step']}. {z['mark']} The cuts are {box[2]}x{box[3]} px from ({box[0]}, {box[1]}).", 16, True)
        row4(page, [
            ('BEFORE, as the game paints it', c('before'), ['the wall painted over the mark']),
            ('AFTER, as the game paints it', c('after'), [f"{z['withTheWall']['pixels']} pixels of {z['withTheWall']['of']} differ from BEFORE over the whole window, rows {z['withTheWall']['rows']}"]),
            ('BEFORE, NO WALL PAINTED (my page hides it)', c('before-nowalls'), ['the mark\'s paint with nothing over it']),
            ('AFTER, NO WALL PAINTED', c('after-nowalls'), [f"{z['withNoWall']['pixels']} pixels differ from BEFORE over the whole window, rows {z['withNoWall']['rows']}"]),
        ])
    made = arg('--made')
    if made:
        folders = dict(zip(('before', 'after'), made.split(',')))
        facts = {h: json.load(open(os.path.join(f, 'FACTS.json'))) for h, f in folders.items()}
        for h, sha in (('before', before), ('after', after)):
            assert facts[h]['overlay']['folder'].endswith(sha), (folders[h], facts[h]['overlay']['folder'])
        stills = {(h, st['window'], st['still']): st for h in facts for st in facts[h]['stills']}
        one = facts['before']['stills'][0]
        said['madeMarks'] = {'made': {h: facts[h]['made'] for h in facts}, 'folders': folders, 'thisTree': facts['before']['tree'], 'ring': facts['before']['ring'], 'lane': facts['before']['lane'],
                             'level': one['level'], 'windows': []}
        page.text(f"THE TWO MARKS MADE BY MY PAGE, NOT THE GAME'S ({one['level']}, the Walled Courtyard's upper wall, a run ridden by the page's rider in each window's own view; Land 1 is painted). Left, a round mark WITHOUT "
                  "the walls' clip; right, a LANE THAT CARRIES the walls' clip and runs out over the wall. No rule made them, they hurt nobody, and the scene builder found a clipped lane on no stored ride.", 16, True)
        for m in args('--made-cut'):
            window, box = m.split(':')
            box = [int(v) for v in box.split(',')]
            def pic(h, k):
                return Image.open(stills[(h, window, k)]['file']).convert('RGB')
            z = {'window': window, 'tick': stills[('before', window, 'tree')]['tick'], 'cut': box,
                 'withTheWall': differ(pic('before', 'tree'), pic('after', 'tree')), 'withNoWall': differ(pic('before', 'marks'), pic('after', 'marks'))}
            assert stills[('after', window, 'tree')]['tick'] == z['tick'], window
            said['madeMarks']['windows'].append(z)
            def c(h, k):
                return pic(h, k).crop((box[0], box[1], box[0] + box[2], box[1] + box[3]))
            page.text(f"{sheet.NAMES[window].upper()}, the made marks at tick {z['tick']}. The cuts are {box[2]}x{box[3]} px from ({box[0]}, {box[1]}).", 16, True)
            row4(page, [
                ('BEFORE, in the tree\'s own order', c('before', 'tree'), ['the made marks listed and painted, the wall after them']),
                ('AFTER, in the tree\'s own order', c('after', 'tree'), [f"{z['withTheWall']['pixels']} pixels of {z['withTheWall']['of']} differ from BEFORE over the whole window, rows {z['withTheWall']['rows']}"]),
                ('BEFORE, NO WALL PAINTED', c('before', 'marks'), ['the made marks\' paint with nothing over it']),
                ('AFTER, NO WALL PAINTED', c('after', 'marks'), [f"{z['withNoWall']['pixels']} pixels differ from BEFORE over the whole window, rows {z['withNoWall']['rows']}"]),
            ])
    page.text('WHAT I SEE, not a ruling: ' + (open(seen).read().strip() if seen else 'NOT LOOKED AT YET.'))
    page.save('Dusk Knight - Working - a mark at a wall of the map, before and after the cure, on the iPad and the two phones', said)
    with open(os.path.join(OUT, 'mark-at-a-wall-other-windows.json'), 'w') as f:
        json.dump(said, f, indent=1); f.write('\n')
    print(json.dumps([{k: z[k] for k in ('window', 'withTheWall', 'withNoWall')} for z in said['marks']]))


if __name__ == '__main__':
    main()
