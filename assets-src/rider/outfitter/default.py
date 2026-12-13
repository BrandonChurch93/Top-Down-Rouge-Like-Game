#!/usr/bin/env python3
"""THE OUTFITTER, SIXTH PIECE: THE DEFAULT ON THE ONE CANVAS. The two looks a new save owns, the armour Knight's Plate
and the dye Original Colours, have for their picture the approved KN1-1 (game-plan/GAME-PLAN-catalogue.md l.36 and
l.62). Neither is cut by the first five pieces, and the layouts lay the knight AT THE HALT for them
(`art/cache/knight.webp`), beside nineteen cuts AT THE GALLOP (the mapper's row O3501: "all nine are at the gallop
beside a default armour at the halt"). This script CUTS the galloping figure of KN1-1 whole from its approved sheet,
at its own pixels, and LAYS it on the one canvas of the fifth piece with its horse at the size and the place of the
first armour's. NO TAKE: nothing is generated and nothing is painted; no pixel of the figure is changed.

A WORKING CUT ON A WORKING SHEET, NOT APPROVED AS LAID. It is bound nowhere: no register, no pack and no layout names
it, and this script writes nothing under public/ and nothing under src/. The game is not changed by it.

    python3 assets-src/rider/outfitter/default.py --from <folder> --sheet
    python3 assets-src/rider/outfitter/default.py --from <folder> --look <file.jpg>

<folder> holds the approved sheet under its own file name, as cut.py's folder holds the Round pictures (this tree
does not hold references/drafts): its name and its sha256 are those of the row KN1-1 of
references/approved/APPROVED.tsv, and the script stops if they are not.
--sheet writes the cut `default/<the armour's id>.png`, the record `default.json` and the sheet in ../proof/.
--look writes the sheet alone to the named file, for the painter's eye, and nothing in the tree.

THE FIGURE: the approved list calls KN1-1 the "left figure of three on sheet KN1". cut.py's rule counts more shapes
there, since the third figure is drawn in its parts (the rider, the lance, the horse); the figure whose box begins
furthest left is the first of the three, the knight at the gallop, and is the one cut.

WHAT IT READS AND TYPES NOWHERE: which looks the picture is of, from src/data/catalogue.json; what a figure is, from
cut.py; the one canvas, its cuts, its heads and its rooms, from one-canvas.json and the records it is of; how a horse is sought,
from dyes-canvas.py (the fourth piece's search and its numbers, but for the scales, see the PICK); how the game lays
a picture whole in a room, from the won mount's stage.py (src/ui/art-fill.ts wholeOf); which picture the layouts lay
on the default's tile today, from the layouts.

WHAT THE RECORD HOLDS: the row of the approved list and the sheet it was cut from (name, sha256, md5, bytes), the
figure's box on that sheet, the cut (file, pixels, bytes, sha256), the scale and the place of the cut on the one
canvas and how near its horse lies to the first armour's there and unmoved, the canvas that holds the twenty and
where the fifth piece's canvas stands in it, each tab's head box on it, and for each of the four windows and each
tab the canvas in its room, the default drawn there, and on the tile the default's head by the tab's head box beside
the picture the layouts lay there today, the knight at the halt.

It removes no file. If a sheet of another name lies where its record points, it stops.
"""
import argparse, hashlib, importlib.util, json, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


ONE = load('outfitter_one_canvas', os.path.join(HERE, 'one-canvas.py'))     # the fifth piece: its record, its reading of the pieces
DC, CAN, CUT, DYES, MAKE = ONE.DC, ONE.CAN, ONE.CUT, ONE.DYES, ONE.MAKE
sha, data, whole_of, rnd, flat = ONE.sha, ONE.data, ONE.whole_of, ONE.rnd, ONE.flat
M, PAPER, INK, ROOM, OTHER, QUALITIES, WHOLE, TABS = ONE.M, ONE.PAPER, ONE.INK, ONE.ROOM, ONE.OTHER, ONE.QUALITIES, ONE.WHOLE, ONE.TABS
ROOT = CUT.ROOT
RECORD, WORDS, OF = 'default.json', 'default-sheet.json', ONE.RECORD
GROUPS = {'armours': CUT.GROUP, 'dyes': DYES.GROUP}             # the catalogue's group of each tab
LAYOUTS = {'armours': CUT.LAYOUT, 'dyes': DYES.LAYOUT}          # each tab's layout, as its piece reads it
HALT = 'public/assets/pictures/knight.webp'      # the game's file of the picture the layouts lay on the default's tile (read, never written)
# PICK (the painter's, rule 24, for this working sheet's script alone; no number of the game): THE DEFAULT IS THE
# GALLOPING FIGURE OF KN1-1, CUT WHOLE AND LAID ON THE ONE CANVAS, the four lines below. game-plan/GAME-PLAN-catalogue.md
# l.36 and l.62 name KN1-1 the picture of Knight's Plate and of Original Colours; the plan is silent on which of the
# sheet's figures is laid in the Outfitter and on how it stands beside the other looks. UNDO: this script, its words,
# its record, its cut and its sheet go; the five pieces before it stand without them.
KEY = 'KN1-1'                                    # the row of the approved list
LEFTMOST = 0                                     # its words there: "left figure of three": the figure whose box begins furthest left
SCALES = [k / 100 for k in range(50, 101, 2)]    # KN1 is drawn larger than the Round pictures: sought coarsely from half its size up
FOLDER = 'default'                               # the cut lies here under the armour's own id; the default dye is the same picture


def stop(why):
    raise SystemExit('outfitter default: ' + why)


def md5(path):
    with open(path, 'rb') as fh:
        return hashlib.md5(fh.read()).hexdigest()


def looks():
    """The looks of the catalogue whose picture is the row KEY, by tab, each owned from the start."""
    groups = data(CUT.CATALOGUE)['groups']
    out = {}
    for tab in TABS:
        ids = [i for i, row in groups[GROUPS[tab]]['items'].items() if row[CUT.COLUMN]['raw'].split(' ')[0].rstrip(';') == KEY]
        if len(ids) != 1:
            stop(f'{CUT.CATALOGUE}: {len(ids)} looks of the {tab} have {KEY} for their picture')
        row = groups[GROUPS[tab]]['items'][ids[0]]
        out[tab] = dict(id=ids[0], name=row['Shown name']['raw'], picture=row[CUT.COLUMN]['raw'], openedBy=row['Opened by']['raw'])
    return out


def on_the_tile(items, families):
    """The one picture the layouts lay on the default's tile, in both tabs and all the windows."""
    names = set()
    for tab in TABS:
        want = CUT.TILE_HEAD + items[tab]['name'] + CUT.TILE_TAIL
        for fam in families:
            got = [el['picture'] for el in flat(data(LAYOUTS[tab].format(family=fam))['elements']) if el['name'] == want and el.get('picture')]
            if len(got) != 1:
                stop(f'{LAYOUTS[tab].format(family=fam)} holds {len(got)} pictures named {want}')
            names.add(got[0])
    if len(names) != 1 or os.path.basename(next(iter(names))) != os.path.basename(HALT):
        stop(f'the layouts lay {sorted(names)} on the default\'s tile, not the one picture {os.path.basename(HALT)}')
    return next(iter(names))


def source(folder):
    """The approved sheet as the folder holds it, proven by the approved list's sha256; its figure; the cut."""
    row = CUT.approved()[KEY]
    path = os.path.join(folder, os.path.basename(row['source_path']))
    if not os.path.exists(path):
        stop(f'{path} is not there')
    if sha(path) != row['sha256']:
        stop(f'{path} is not the sheet of the row {KEY} of {CUT.APPROVED}')
    im = Image.open(path).convert('RGBA')
    marks, solid, order, none = CUT.figures(im)
    fig = sorted(order, key=lambda s: s['box'][0])[LEFTMOST]
    of = dict(key=KEY, what=row['what'], planLine=row['plan_line'], sheet=os.path.basename(row['source_path']), sha256=row['sha256'], md5=md5(path),
              bytes=os.path.getsize(path), px=list(im.size), figures=len(order), shapesThatAreNone=len(none), figureBoxPx=fig['box'])
    return of, CUT.cut_of(im, marks, solid, fig)


def one_canvas():
    """The fifth piece's record, proven against the records it is of, and the first armour's cut."""
    one = data(os.path.join(HERE, OF))
    for f in one['of']:
        if sha(os.path.join(HERE, f['file'])) != f['sha256']:
            stop(f'{OF} is not of {f["file"]} as that lies')
    first = one['tabs']['armours']['first']
    p = one['at'][first]
    path = os.path.join(HERE, p['file'])
    if sha(path) != p['sha256'] or p['scale'] != WHOLE:
        stop(f'{path} is not the first armour of {OF} at its file\'s size')
    return one, first, Image.open(path).convert('RGBA')


def sought(fa, cut):
    """ONE scale and ONE move of the default: where its horse lies nearest over the first armour's (the fourth piece's
    search; the scales of the PICK coarsely, then the fourth piece's fine steps, none over the file's size)."""
    coarse = min(SCALES, key=lambda s: (DC.seek(fa, DC.scaled(cut, s), False)[0], -s))
    around = sorted({min(float(WHOLE), round(coarse + k * DC.STEP, 3)) for k in range(-DC.AROUND, DC.AROUND + 1)})
    s = min(around, key=lambda s: (DC.seek(fa, DC.scaled(cut, s))[0], -s))
    e, dx, dy = DC.seek(fa, DC.scaled(cut, s))
    return dict(scale=s, shiftPx=[dx, dy], difference=rnd(e), differenceUnmoved=rnd(DC.nearest(fa, cut, (0, 0), 0, 1)[0]),
                soughtFrom=SCALES[0], soughtTo=SCALES[-1], coarse=coarse)


def laid(one, first, cut, found):
    """The default on the one canvas, and the canvas that holds the twenty."""
    p = one['at'][first]
    size = list(DC.scaled(cut, found['scale']).size)
    c = [p['atPx'][0] + p['sizePx'][0] + found['shiftPx'][0], p['atPx'][1] + p['sizePx'][1] + found['shiftPx'][1]]   # its right edge and its foot
    at = [c[0] - size[0], c[1] - size[1]]
    left, top = min(0, at[0]), min(0, at[1])
    canvas = [max(one['canvasPx'][0], c[0]) - left, max(one['canvasPx'][1], c[1]) - top]
    moved = [-left, -top]                                                                    # where the fifth piece's canvas stands in it
    heads = {t: [one['tabs'][t]['headPx'][0] + moved[0], one['tabs'][t]['headPx'][1] + moved[1]] + one['tabs'][t]['headPx'][2:] for t in TABS}
    return canvas, moved, [at[0] - left, at[1] - top], size, heads


def windows_of(one, cuts, canvas, at, size, heads, found, halt_px):
    """The canvas of the twenty in each tab's room and the default drawn there; on the tile, the default's head by the
    tab's head box, and the layouts' picture of today laid whole."""
    out = {}
    for fam in sorted(one['windows']):
        w = dict(windowPx=one['windows'][fam]['windowPx'])
        for tab in TABS:
            room = one['windows'][fam][tab]['previewRoomPx']
            c = whole_of(room, canvas)
            cs = c[2] / canvas[0]
            tile = cuts[tab]['windows'][fam]['tileRoomPx']
            t = whole_of([0, 0] + tile, heads[tab][2:])
            ts = t[2] / heads[tab][2]
            h = whole_of([0, 0] + tile, halt_px)
            w[tab] = dict(previewRoomPx=room, canvasPx=rnd(c), canvasScale=rnd(cs), oneCanvasScale=one['windows'][fam][tab]['canvasScale'],
                          defaultPx=rnd([c[0] + at[0] * cs, c[1] + at[1] * cs, size[0] * cs, size[1] * cs]), defaultScale=rnd(cs * found['scale']),
                          tileRoomPx=tile, tileHeadPx=rnd(t), tileHeadScale=rnd(ts), tileDefaultScale=rnd(ts * found['scale']),
                          tileHaltPx=rnd(h), tileHaltScale=rnd(h[2] / halt_px[0]))
        out[fam] = w
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--from', dest='src', required=True)
    ap.add_argument('--sheet', action='store_true')
    ap.add_argument('--look')
    a = ap.parse_args()
    if a.sheet == bool(a.look):
        stop('one of --sheet and --look')
    words = data(os.path.join(HERE, WORDS))
    items = looks()
    of, cut = source(a.src)
    one, first, fa = one_canvas()
    can, cuts, pics = ONE.read()
    for tab in TABS:
        if items[tab]['id'] in cuts[tab]['order']:
            stop(f'{items[tab]["id"]} is a cut of the {tab} already')
    file = f'{FOLDER}/{items["armours"]["id"]}.png'
    found = sought(fa, cut)
    canvas, moved, at, size, heads = laid(one, first, cut, found)
    for tab in TABS:
        h = heads[tab]
        if h[0] < 0 or h[1] < 0 or h[0] + h[2] > canvas[0] or h[1] + h[3] > canvas[1]:
            stop(f'the head of the {tab} {h} does not lie in the canvas {canvas}')
    picture = on_the_tile(items, sorted(one['windows']))
    halt = Image.open(os.path.join(ROOT, HALT)).convert('RGBA')
    windows = windows_of(one, cuts, canvas, at, size, heads, found, list(halt.size))
    least = min(one['at'][i]['scale'] for i in one['order'])

    f_t, f_b, f_s = ImageFont.truetype(MAKE.BOLD, 30), ImageFont.truetype(MAKE.FONT, 18), ImageFont.truetype(MAKE.FONT, 15)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    families = sorted(windows)
    tile_fill = next(el['fill'] for el in flat(data(DYES.LAYOUT.format(family=families[0]))['elements']) if el['name'].startswith(CUT.TILE_OF) and el.get('fill'))
    ground = tuple(int(tile_fill[i:i + 2], 16) for i in (1, 3, 5))                     # the tile's own fill, as the layout names it
    edge = {'armours': ROOM, 'dyes': OTHER}
    firsts = {t: one['tabs'][t]['first'] for t in TABS}

    def frame_of(w):
        """The least whole-pixel box of the window that holds both rooms, a little wider."""
        rooms = [w[t]['previewRoomPx'] for t in TABS]
        x0, y0 = int(min(r[0] for r in rooms)) - M // 2, int(min(r[1] for r in rooms)) - M // 2
        x1, y1 = int(max(r[0] + r[2] for r in rooms)) + 1 + M // 2, int(max(r[1] + r[3] for r in rooms)) + 1 + M // 2
        return x0, y0, x1 - x0, y1 - y0

    def drawn(fr, pic, x, y, k):
        """A picture in the window's pixels at a place and a scale, on the ground, cropped to the frame."""
        im = Image.new('RGB', (fr[2], fr[3]), ground)
        wh = (max(1, round(pic.width * k)), max(1, round(pic.height * k)))
        p = pic if wh == pic.size else pic.resize(wh, Image.LANCZOS)
        im.paste(p, (round(x - fr[0]), round(y - fr[1])), p)
        return im

    def edged(im, fr, w, tab):
        """The tab's room drawn on a picture of the frame."""
        r = w[tab]['previewRoomPx']
        ImageDraw.Draw(im).rectangle((round(r[0] - fr[0]), round(r[1] - fr[1]), round(r[0] + r[2] - fr[0]) - 1, round(r[1] + r[3] - fr[1]) - 1), outline=edge[tab])
        return im

    def mean(ims):
        return Image.fromarray(np.mean([np.asarray(i).astype(np.float32) for i in ims], axis=0).round().astype(np.uint8), 'RGB')

    def on_canvas(pic, place):
        """A picture at its place on the canvas of the twenty, the rest clear."""
        c = Image.new('RGBA', tuple(canvas), (0, 0, 0, 0))
        c.paste(pic, tuple(place))
        return c

    def grounded(im):
        return Image.alpha_composite(Image.new('RGBA', im.size, ground + (255,)), im).convert('RGB')

    def tile_of(pic, box, k):
        """A picture laid in a tile's room at a box of the tile, on the ground."""
        room = [int(-(-v // 1)) for v in k]
        im = Image.new('RGBA', tuple(room), (0, 0, 0, 0))
        p = pic.resize((max(1, round(box[2])), max(1, round(box[3]))), Image.LANCZOS)
        im.paste(p, (round(box[0]), round(box[1])))
        return grounded(im)

    whole = {'default': on_canvas(DC.scaled(cut, found['scale']), at)}
    for i in one['order']:
        whole[i] = on_canvas(DC.scaled(pics[i], one['at'][i]['scale']), [one['at'][i]['atPx'][0] + moved[0], one['at'][i]['atPx'][1] + moved[1]])

    def head_of(item, tab):
        h = heads[tab]
        return whole[item].crop((h[0], h[1], h[0] + h[2], h[1] + h[3]))

    bands = []
    for fam in families:
        w, fr = windows[fam], frame_of(windows[fam])
        row = []
        for t in TABS:
            c, i = w[t], firsts[t]
            q = one['at'][i]
            own = drawn(fr, cut, c['defaultPx'][0], c['defaultPx'][1], c['canvasScale'] * found['scale'])
            other = drawn(fr, pics[i], c['canvasPx'][0] + (q['atPx'][0] + moved[0]) * c['canvasScale'], c['canvasPx'][1] + (q['atPx'][1] + moved[1]) * c['canvasScale'], c['canvasScale'] * q['scale'])
            row += [edged(own.copy(), fr, w, t), edged(mean([own, other]), fr, w, t)]
        for t in TABS:
            c = w[t]
            row += [tile_of(halt, c['tileHaltPx'], c['tileRoomPx']), tile_of(head_of('default', t), c['tileHeadPx'], c['tileRoomPx']), tile_of(head_of(firsts[t], t), c['tileHeadPx'], c['tileRoomPx'])]
        text = (f'{fam}, {int(w["windowPx"][0])}x{int(w["windowPx"][1])}, AT 100 PERCENT of the window\'s pixels. '
                f'1 THE DEFAULT AS LAID on the canvas in the armours\' room (yellow), at {w["armours"]["defaultScale"]:.3f} of its file. 2 The default and the first armour over one another. '
                f'3 AS LAID in the dyes\' room (blue), at {w["dyes"]["defaultScale"]:.3f}. 4 The default and the first dye over one another. '
                f'THE TILES, the armours\' three and then the dyes\' three: the picture the layouts lay there today, the knight at the halt, whole (at {w["armours"]["tileHaltScale"]:.3f} and {w["dyes"]["tileHaltScale"]:.3f} of its file); '
                f'the default\'s head by the tab\'s head box (at {w["armours"]["tileDefaultScale"]:.3f} and {w["dyes"]["tileDefaultScale"]:.3f}); the first look\'s head by the same box.')
        bands.append((text, row))

    boxed = grounded(whole['default'])
    for t in TABS:
        hb = heads[t]
        ImageDraw.Draw(boxed).rectangle((hb[0], hb[1], hb[0] + hb[2] - 1, hb[1] + hb[3] - 1), outline=edge[t], width=2)
    ends = [boxed, mean([grounded(whole[i]) for i in ['default'] + one['order']])]
    W = max(max(sum(im.width for im in row) + M * (len(row) + 1) for _, row in bands), sum(im.width for im in ends) + M * (len(ends) + 1))
    auto = (f'MEASURED by default.py: the sheet of {KEY} ({of["px"][0]}x{of["px"][1]} px) holds {of["figures"]} shapes that are figures by cut.py\'s rule; the one furthest left is cut whole, {cut.width}x{cut.height} px, no pixel changed. '
            f'Sought at the scales {SCALES[0]:g} to {SCALES[-1]:g}: its horse lies nearest over the first armour\'s at scale {found["scale"]:g} (the least scale of the nineteen on the one canvas is {least:g}), its right edge and foot moved {found["shiftPx"][0]:+d} px right and {found["shiftPx"][1]:+d} px down from the first armour\'s '
            f'(the mean difference {found["differenceUnmoved"]:.1f} at its file\'s size unmoved, {found["difference"]:.1f} as laid). '
            f'The canvas of the twenty is {canvas[0]}x{canvas[1]} px; the fifth piece\'s canvas of {one["canvasPx"][0]}x{one["canvasPx"][1]} px stands in it at {moved[0]}, {moved[1]}. '
            f'The layouts lay {picture} ({halt.width}x{halt.height} px) on the default\'s tile in both tabs and lay the default in no room. '
            'The ground is the tile\'s own fill of the layout; the plinth, the plates and the words of the page are not drawn.')
    head_lines = [(f_t, words['title']), (f_b, MAKE.STATUS), (f_b, words['says']), (f_s, auto), (f_b, 'WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md): ' + words['faults'])]
    lines = [(fo, l) for fo, tx in head_lines for l in MAKE.wrap(probe, tx, fo, W - 2 * M)]
    LINES = 3
    LABEL = LINES * 18 + 6
    H = sum(fo.size + 7 for fo, _ in lines) + M + sum(LABEL + row[0].height + M for _, row in bands) + LABEL + max(im.height for im in ends) + M
    sheet = Image.new('RGB', (W, H), PAPER)
    pen = ImageDraw.Draw(sheet)
    y = M // 2
    for fo, l in lines:
        pen.text((M, y), l, font=fo, fill=INK); y += fo.size + 7
    y += M // 2
    for text, row in bands + [(words['ends'], ends)]:
        for i, l in enumerate(MAKE.wrap(probe, text, f_s, W - 2 * M)[:LINES]):
            pen.text((M, y + i * 18), l, font=f_s, fill=INK)
        y += LABEL
        x = M
        for im in row:
            sheet.paste(im, (x, y)); x += im.width + M
        y += max(im.height for im in row) + M
    if a.look:
        sheet.save(a.look, quality=MAKE.QUALITY)
        print(f'looked at alone: {a.look}, {sheet.width}x{sheet.height}, {os.path.getsize(a.look)} B')
        print(json.dumps(dict(of=of, found=found, canvas=canvas, moved=moved, at=at, size=size, heads=heads, least=least, windows={f: {t: [w[t]['canvasScale'], w[t]['oneCanvasScale'], w[t]['defaultScale'], w[t]['tileDefaultScale'], w[t]['tileHaltScale']] for t in TABS} for f, w in windows.items()})))
        return

    out_name = f'Dusk Knight - {words["file"]} - {sheet.width}x{sheet.height}.jpg'
    out = os.path.join(HERE, '..', 'proof', out_name)
    was_rec = json.load(open(os.path.join(HERE, RECORD))).get('sheet') if os.path.exists(os.path.join(HERE, RECORD)) else None
    if was_rec is not None and was_rec['file'] != '../proof/' + out_name and os.path.exists(os.path.normpath(os.path.join(HERE, was_rec['file']))):
        stop(f'a sheet of another name lies there ({was_rec["file"]}): this script takes no file away')
    os.makedirs(os.path.join(HERE, FOLDER), exist_ok=True)
    cut.save(os.path.join(HERE, file))
    for q in QUALITIES:
        sheet.save(out, quality=q)
        if os.path.getsize(out) < MAKE.MOST:
            break
    else:
        stop(f'the sheet is {os.path.getsize(out)} B at the least quality tried')
    record = dict(
        what='The Outfitter, sixth piece: the default, the galloping figure of the approved KN1-1 cut whole and laid on the one canvas of the fifth piece, its horse at the size and the place of the first armour\'s',
        row='O1723',
        status='A WORKING CUT ON A WORKING SHEET, NOT APPROVED AS LAID. The sheet it is cut from is a row of the approved list; the cut, its scale, its place and the sheet are not. Which figure is cut and how it is laid are the painter\'s pick',
        takes=0,
        bound='nowhere: neither the kit\'s register nor the menus\' pack nor a layout names the cut; no canvas picture and no head picture is written',
        pack='none: the script lays nothing in a pack and writes nothing under public/',
        of=of,
        looks=items,
        layouts=dict(picture=picture, file=HALT, px=list(halt.size), what='the knight at the halt: the one picture the layouts lay on the default\'s tile in both tabs, as read at this run; no layout lays the default in a room. The file is the sheets\' builder\'s and the layouts are the screens\' app builder\'s: read, not touched'),
        cut=dict(file=file, px=list(cut.size), bytes=os.path.getsize(os.path.join(HERE, file)), sha256=sha(os.path.join(HERE, file))),
        oneCanvas=dict(file=OF, sha256=sha(os.path.join(HERE, OF)), first=first, canvasPx=one['canvasPx']),
        rules=dict(whole='src/ui/art-fill.ts wholeOf over src/ui/art-size.ts artSize',
                   figure='cut.py figures and cut_of: the figure of the sheet whose box begins furthest left, cut whole at its own pixels',
                   sought='dyes-canvas.py seek against the first armour of one-canvas.json: the one scale and the one move at which the default\'s horse lies nearest over the first armour\'s; coarsely at the scales of this script, then finely by the fourth piece\'s steps, none over the file\'s size',
                   canvas='the least box that holds the fifth piece\'s canvas and the default; no cut of the nineteen is moved on its own canvas',
                   heads='each tab\'s head box of one-canvas.json, moved with the fifth piece\'s canvas and not set anew for the default',
                   tile='the head box laid whole in the tile\'s room of the tab\'s piece, as the game lays a picture whole',
                   farPx=DC.FAR, finePx=DC.FINE),
        found=found,
        leastScaleOfTheNineteen=least,
        canvasPx=canvas,
        oneCanvasAtPx=moved,
        atPx=at,
        sizePx=size,
        headsPx=heads,
        windows=windows,
        sheet=dict(file='../proof/' + out_name, bytes=os.path.getsize(out), sha256=sha(out), quality=q),
    )
    with open(os.path.join(HERE, RECORD), 'w') as fh:
        json.dump(record, fh, indent=1)
        fh.write('\n')
    print(f'{RECORD} written: the cut {file} {cut.width}x{cut.height}, at scale {found["scale"]:g} moved {found["shiftPx"]}, the canvas {canvas[0]}x{canvas[1]}; the sheet {out_name}, {record["sheet"]["bytes"]} B at quality {q}')


if __name__ == '__main__':
    main()
