#!/usr/bin/env python3
"""A big body AT PLAY IN THE GAME ITSELF, one window a sheet: the field round it at 100 percent and the body at 300.

Run: python3 src/world/bodies/big/dev/game-sheet.py <dir> <window> <what the tree was made from: main's sha, or a trial's head named as one> <moments> <part> <the body's name>
        <what the pack is, in words> <a line of what is seen> [<how many times the close cell the wide one is>]

<dir> is what src/world/bodies/big/dev/window-moments.mjs left (FACTS-window.json and stills/): a ride RECORDED in
that window's own shape (tools/lib/judged-ride.mjs), played again in the rules alone to find each moment, and each
still drawn by tools/view.mjs: the build of the working tree opened in the game's own page, the ride loaded and
stepped there, the canvas read. No page of this folder draws a pixel of it: the body is the game's, laid by the
painter the game's own door names for its look, from the packs the tree holds under public/assets/.

<moments>: the rows laid, left to right, each by the words its row begins with, split by commas. A cell is the
game's pixels: ABOVE at 100 percent a cell three times as wide and as tall as the close one (or the times named
last: a sheet of a window with more pixels a L is over the proof rule's most bytes at three), so the field round
the body is seen; BELOW the close cell with each pixel three times (nearest). The close cell is the body's own
box: its farthest side and its highest top of src/world/bodies/big/tops.json at the still's pixels a L, and this
sheet's margin. A cell that would leave the window is moved inside it, and the sheet says so. Nothing is laid over
a cell.

The sheet and its record go to assets-src/<part>/proof/. PROVED before a sheet is written: every still is the
table's (its sha256), every still's size is its window's of config/showcase.json, and no two cells of a row are
one picture. Reads no clock and no random number; no number of the game is typed (the margins are this sheet's).
"""
import hashlib, json, math, os, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..', '..', '..'))
SRC = os.path.join(ROOT, 'assets-src')
sys.path.insert(0, os.path.join(SRC, 'body-common'))
import differ as D   # noqa: E402
import sheet as S    # noqa: E402

SIDE_L, OVER_L, UNDER_L = 0.6, 0.35, 0.45   # this sheet's margins round the body's own box, in L
TIMES = 3
LABEL, BACK = 28, (14, 14, 14)


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def inside(left, top, w, h, W, H):
    """The box moved inside the window, and whether it was moved."""
    l, t = min(max(left, 0), W - w), min(max(top, 0), H - h)
    return (l, t, l + w, t + h), (l, t) != (left, top)


def row(cells, labels, zoom, width):
    w, h = cells[0].width * zoom, cells[0].height * zoom
    lines = max(len(x) for x in labels)
    out = Image.new('RGB', (width, h + lines * (LABEL - 4) + 10), BACK)
    draw, font = ImageDraw.Draw(out), ImageFont.load_default(size=17)
    gap = (width - len(cells) * w) // (len(cells) + 1)
    for k, (c, words) in enumerate(zip(cells, labels)):
        x = gap + k * (w + gap)
        out.paste(c.resize((w, h), Image.NEAREST) if zoom != 1 else c, (x, 0))
        for n, line in enumerate(words):
            draw.text((x + 2, h + 3 + n * (LABEL - 4)), line, font=font, fill=(236, 236, 236))
    return out


def sheet(folder, window, main, moments, part, body, pack, seen, around=TIMES):
    facts = json.load(open(os.path.join(folder, 'FACTS-window.json')))
    rides = [r for r in facts['rides'] if r['window'] == window]
    if len(rides) != 1:
        sys.exit(f'{folder}: FACTS-window.json holds {len(rides)} rides of the window {window}')
    ride = rides[0]
    win = json.load(open(os.path.join(ROOT, 'config', 'showcase.json')))['windows'][window]
    top = json.load(open(os.path.join(ROOT, 'src', 'world', 'bodies', 'big', 'tops.json')))['parts'][part]
    rows = []
    for words in moments:
        found = [r for r in ride['rows'] if r['moment'].startswith(words) and r.get('file')]
        if len(found) != 1:
            sys.exit(f'{window}: {len(found)} rows with a still begin with "{words}"')
        rows.append(found[0])
    wide, close, labels, moved, feet = [], [], [], [], []
    for r in rows:
        path = os.path.join(folder, 'stills', r['file'])
        if sha(path) != r['sha256']:
            sys.exit(f"{r['file']}: its bytes are not the table's")
        im = Image.open(path).convert('RGB')
        if im.size != (win['width'], win['height']):
            sys.exit(f"{r['file']}: {im.size}, the window {window} is {win['width']}x{win['height']}")
        v = r['view']
        px = im.width / v['w']
        fx, fy = (r['body']['x'] - (v['x'] - v['w'] / 2)) * px, (r['body']['y'] - (v['y'] - v['h'] / 2)) * px
        cw = 2 * math.ceil((top['sideL'] + SIDE_L) * px)
        up, down = math.ceil((top['topL'] + OVER_L) * px), math.ceil(UNDER_L * px)
        ch = up + down
        cbox, cm = inside(round(fx - cw / 2), round(fy - up), cw, ch, im.width, im.height)
        ww, wh = min(cw * around, im.width), min(ch * around, im.height)
        # the wide cell: the close cell's middle in its middle
        wbox, wm = inside(round((cbox[0] + cbox[2]) / 2 - ww / 2), round((cbox[1] + cbox[3]) / 2 - wh / 2), ww, wh, im.width, im.height)
        close.append(im.crop(cbox))
        wide.append(im.crop(wbox))
        moved.append((cm, wm))
        feet.append((round(fx), round(fy)))
        labels.append([f"{r['moment']}: step {r['step']}, world tick {r['tick']}",
                       f"feet at {round(fx)}, {round(fy)} px of {im.width}x{im.height}; {px:.2f} px a L",
                       ('whole inside under the top strip' if r['whole'] else 'NOT whole inside under the top strip') + (', the knight over it' if r['covered'] else '')
                       + ('; the close cell moved inside the window' if cm else '') + ('; the wide cell moved inside' if wm else '')])
    for cells, what in ((wide, 'at 100 percent'), (close, 'at 300 percent')):
        if len({c.size for c in cells}) != 1:
            sys.exit(f'{window}: the cells {what} are not of one size: {[c.size for c in cells]}')
        for k, a in enumerate(cells):
            for j in range(k + 1, len(cells)):
                D.must_differ(a, cells[j], f"{window}: {rows[k]['moment']} and {rows[j]['moment']} {what}")
    width = max(len(rows) * (wide[0].width + 16) + 16, len(rows) * (close[0].width * TIMES + 16) + 16)
    a, b = row(wide, labels, 1, width), row(close, labels, TIMES, width)
    grid = Image.new('RGB', (width, a.height + b.height), BACK)
    grid.paste(a, (0, 0))
    grid.paste(b, (0, a.height))
    name = win['name']
    lines = [f'{body} AT PLAY IN THE GAME ITSELF, {name} ({win["width"]}x{win["height"]}): {", ".join(r["moment"] for r in rows)}. ABOVE at 100 percent, a cell of {wide[0].width}x{wide[0].height} px of the window; '
             f'BELOW the body\'s own box ({close[0].width}x{close[0].height} px) at 300 percent, each pixel three times. Nothing is laid over a cell; the interface is the game\'s, where a cell holds it.',
             f"THE GAME'S OWN STILLS: the ride {ride['name']} (recorded in this window's own shape, cap row {ride['replay']['capRow']}, {ride['replay']['steps']} steps), played again by tools/view.mjs in the build of this tree; "
             f"the moments read from the rules' state by src/world/bodies/big/dev/window-moments.mjs. No dev page draws a pixel of it.",
             f'THE PACK: {pack}',
             'WHAT THE RULES SAID at each still: ' + ' | '.join(r['said'] for r in rows),
             seen,
             f'This tree was made from {main}.']
    out = S.legend(grid, f'Dusk Knight - WORK IN PROGRESS - {body} at play in the game itself, {name}', lines)
    title = f'Dusk Knight - Work In Progress - {body} at play in the game itself, {name}, 100 and 300 percent - {out.width}x{out.height}.jpg'
    proof = os.path.join(SRC, part, 'proof')
    size = S.write(out, os.path.join(proof, title))
    json.dump({'sheet': title, 'bytes': size, 'madeFrom': main, 'tree': facts['tree'], 'window': window, 'ride': {k: ride[k] for k in ('name', 'path')} | {'sha256': ride['replay']['sha256'], 'steps': ride['replay']['steps'], 'capRow': ride['replay']['capRow']},
               'rows': [{k: r[k] for k in ('moment', 'file', 'sha256', 'step', 'tick', 'view', 'body', 'rider', 'whole', 'covered', 'said')} for r in rows],
               'feetPxOfTheWindow': feet, 'cellAt100': list(wide[0].size), 'cellAt300': list(close[0].size), 'wideCellTimesTheClose': around, 'movedInside': moved, 'pack': pack},
              open(os.path.join(proof, f'game-sheet-{window}.json'), 'w'), indent=1)
    print(title, size)


if __name__ == '__main__':
    v = sys.argv
    sheet(v[1], v[2], v[3], [w.strip() for w in v[4].split(',')], v[5], v[6], v[7], v[8], int(v[9]) if len(v) > 9 else TIMES)
