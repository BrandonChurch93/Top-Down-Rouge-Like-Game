#!/usr/bin/env python3
"""THE OUTFITTER'S ARMOURS, FIRST PIECE: the armour sets of the approved Round pictures the words name, CUT by this
script, each figure whole at its own pixels, and LAID in the Outfitter's two rooms in the four windows, on ONE WORKING
SHEET, NOT APPROVED (the mapper's row O1723: "The Outfitter's plinth holds no figure and its tiles are bare").

Run: python3 assets-src/rider/outfitter/cut.py --from <folder>            (the cuts and the record cuts.json)
     python3 assets-src/rider/outfitter/cut.py --from <folder> --sheet    (and the sheet, written once)
     python3 assets-src/rider/outfitter/cut.py --from <folder> --look <file.jpg>   (the sheet to a scratch file alone)

<folder> holds the Round pictures under their own file names. This tree does not hold them (references/drafts is not
laid here): they are written from the store by their blobs' ids, and this script takes a file only when its bytes and
its sha256 are those of its row of references/approved/APPROVED.tsv.

WHAT IT DOES: it reads, and changes nothing of the game. Which armour is which figure is the catalogue's own word
(src/data/catalogue.json, the armours' group, column `Picture`: `<sheet>-<n>`): the n-th figure of the sheet in reading
order, rows from the top, each row from the left. A figure is one joined shape of the picture's own alpha: the pixels an
eye can see (alpha of SEEN or more; the Round pictures carry a haze of alpha under it round every figure and in
specks over the sheet, MEASURED, which no eye sees), shapes nearer than JOIN px taken as one; a shape smaller than
LEAST of the largest is no figure and is counted in the record. A cut is the box of the figure's seen pixels, every
pixel in it as the Round picture has it, the haze too, but for the pixels of a neighbour, which are cleared; nothing
is scaled.

THE ROOMS are the carried layouts' (src/ui/layouts/outfitter/owned_equip_<family>.json): the box named
`preview art <id>` over the plinth and the box `look <name> picture` on a tile, in each window's own pixels
(src/data/ui/rules.json, `shapes`). A cut is laid in a room as the game lays a picture whole (src/ui/art-fill.ts
`wholeOf` over src/ui/art-size.ts: in the middle, never larger than its file; said again in ../won-mount/stage.py
`whole_of`). tests/world/rider/outfitter-cuts.test.ts holds the record.

WHAT IT DOES NOT DO: it lays nothing in the game, writes nothing under public/ and cuts nothing into a pack; the
menus' pack is the sheets' builder's. It paints nothing: an armour of a Round picture Brandon has not spoken on is not
cut here.

No number of the game is typed here: boxes are the layouts', the windows the rules', the sizes the files' own.
"""
import argparse, csv, hashlib, importlib.util, json, os, re
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


STAGE = load('won_mount_stage', os.path.join(HERE, '..', 'won-mount', 'stage.py'))   # whole_of, flat, data, the sheet's colours
MAKE = STAGE.MAKE                                                                  # the rider's fonts, wrap, sha, the status line
sha, flat, data, whole_of = MAKE.sha, STAGE.flat, STAGE.data, STAGE.whole_of
AT = 'assets-src/rider/outfitter'
RECORD, WORDS, CUTS = 'cuts.json', 'cut-sheet.json', 'cuts'
APPROVED = 'references/approved/APPROVED.tsv'
CATALOGUE, GROUP, COLUMN = 'src/data/catalogue.json', 'Store and Outfitter / Armour', 'Picture'
LAYOUT = 'src/ui/layouts/outfitter/owned_equip_{family}.json'   # the Outfitter with a look worn, at the plain text size
PREVIEW, TILE_HEAD, TILE_TAIL, TILE_OF = 'preview art ', 'look ', ' picture', 'tile look '
# THE SCRIPT'S OWN (PICKS, none a number of the game): a pixel is seen at an alpha of SEEN or more, of a byte; shapes
# nearer than JOIN px are one figure; a shape under LEAST of the largest shape's area is no figure; the sheet's margin,
# colours and qualities; the record's digits
SEEN, JOIN, LEAST = 8, 6, 1 / 4
M, PAPER, INK, LINE, ROOM = STAGE.M, STAGE.PAPER, STAGE.INK, STAGE.LINE, STAGE.ROOM
QUALITIES = (MAKE.QUALITY, 88, 84, 80, 76, 72)
DIGITS = 4


def stop(why):
    raise SystemExit('outfitter cuts: ' + why)


def rnd(v):
    return [round(x, DIGITS) for x in v] if isinstance(v, (list, tuple)) else round(v, DIGITS)


def approved():
    with open(os.path.join(ROOT, APPROVED), newline='') as fh:
        return {r['key']: r for r in csv.DictReader(fh, delimiter='\t', quoting=csv.QUOTE_NONE)}


def figures(im):
    """The figures of a Round picture in reading order, each as (its mask over the whole picture, its box), and the shapes that are none."""
    solid = np.asarray(im.getchannel('A')) >= SEEN
    near = ndimage.binary_dilation(solid, iterations=JOIN // 2) if JOIN > 1 else solid
    marks, count = ndimage.label(near, structure=np.ones((3, 3)))
    shapes = []
    for i, where in enumerate(ndimage.find_objects(marks), 1):
        own = (marks[where] == i) & solid[where]
        ys, xs = np.nonzero(own)
        if len(ys) == 0:
            continue
        box = [where[1].start + int(xs.min()), where[0].start + int(ys.min()), int(xs.max() - xs.min()) + 1, int(ys.max() - ys.min()) + 1]
        shapes.append(dict(mark=i, area=int(own.sum()), box=box))
    most = max(s['area'] for s in shapes)
    figs = sorted((s for s in shapes if s['area'] >= most * LEAST), key=lambda s: s['box'][1] + s['box'][3] / 2)
    rows = []
    for s in figs:                                   # a new row where a figure's middle lies under the foot of the row's first
        mid = s['box'][1] + s['box'][3] / 2
        if rows and mid < rows[-1][0]['box'][1] + rows[-1][0]['box'][3]:
            rows[-1].append(s)
        else:
            rows.append([s])
    order = [s for r in rows for s in sorted(r, key=lambda s: s['box'][0])]
    return marks, solid, order, [s for s in shapes if s['area'] < most * LEAST]


def cut_of(im, marks, solid, s):
    b = s['box']
    px = np.asarray(im)[b[1]:b[1] + b[3], b[0]:b[0] + b[2]].copy()
    there = marks[b[1]:b[1] + b[3], b[0]:b[0] + b[2]]
    px[(there != s['mark']) & (there != 0)] = 0      # a neighbour's pixels alone are cleared; the haze stays as it is
    return Image.fromarray(px, 'RGBA')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--from', dest='src', required=True)
    ap.add_argument('--sheet', action='store_true')
    ap.add_argument('--look')
    a = ap.parse_args()
    words = data(os.path.join(AT, WORDS))
    rows = approved()
    group = data(CATALOGUE)['groups'][GROUP]
    shapes = data('src/data/ui/rules.json')['shapes']
    wanted = {}
    for item in group['order']:
        m = re.match(r'([A-Z]+\d+)-(\d+)', group['items'][item][COLUMN]['raw'])
        if m and m[1] in words['sheets']:
            wanted.setdefault(m[1], {})[int(m[2])] = item
    os.makedirs(os.path.join(HERE, CUTS), exist_ok=True)
    sources, cuts, pictures, strays = [], {}, {}, {}
    for key in words['sheets']:
        row = rows.get(key)
        if row is None:
            stop(f'{APPROVED} holds no row {key}: a Round picture Brandon has not spoken on is not cut here')
        path = os.path.join(a.src, os.path.basename(row['source_path']))
        if not os.path.exists(path):
            stop(f'{path} is not there')
        if os.path.getsize(path) != int(row['bytes']) or sha(path) != row['sha256']:
            stop(f'{path} is not the file of the row {key}')
        im = Image.open(path).convert('RGBA')
        marks, solid, order, small = figures(im)
        haze = np.asarray(im.getchannel('A'))
        strays[key] = [dict(boxPx=s['box'], pixels=s['area']) for s in small]
        sources.append(dict(key=key, tier=row['tier'], what=row['what'], planLine=int(row['plan_line']), file=row['source_path'], blob=row['blob'],
                            sha256=row['sha256'], bytes=int(row['bytes']), px=list(im.size), figures=len(order), cut=len(wanted.get(key, {})),
                            notCut=[n for n in range(1, len(order) + 1) if n not in wanted.get(key, {})], shapesThatAreNoFigure=strays[key],
                            pixelsOfHaze=int(((haze > 0) & (haze < SEEN)).sum()), pixelsSeen=int((haze >= SEEN).sum())))
        for n, item in sorted(wanted.get(key, {}).items()):
            if n > len(order):
                stop(f'{key} holds {len(order)} figures and the catalogue names its figure {n}')
            pic = cut_of(im, marks, solid, order[n - 1])
            rel = f'{CUTS}/{item}.png'
            pic.save(os.path.join(HERE, rel), optimize=True)
            pictures[item] = pic
            cuts[item] = dict(id=item, name=group['items'][item]['Shown name']['raw'], look=group['items'][item]['Look']['raw'], sheet=key, figure=n,
                              boxPx=order[n - 1]['box'], px=list(pic.size), file=rel, bytes=os.path.getsize(os.path.join(HERE, rel)), sha256=sha(os.path.join(HERE, rel)))
    items = [i for i in group['order'] if i in cuts]

    families, windows = sorted(shapes), {}
    for fam in families:
        rel = LAYOUT.format(family=fam)
        d, by = data(rel), shapes[fam]['px_per_pt']
        els = list(flat(d['elements']))
        pv = [el for el in els if el['name'].startswith(PREVIEW) and el.get('picture')]
        tiles = [el for el in els if el['name'].startswith(TILE_HEAD) and el['name'].endswith(TILE_TAIL) and el.get('picture')]
        sizes = sorted({(el['box'][2], el['box'][3]) for el in tiles})
        fits = sorted({el.get('fit') for el in pv + tiles})
        if len(pv) != 1 or len(sizes) != 1 or fits != ['contain']:
            stop(f'{rel}: {len(pv)} preview rooms, {len(sizes)} sizes of a tile\'s picture, fits {fits}')
        room, tile = [v * by for v in pv[0]['box']], [0, 0, sizes[0][0] * by, sizes[0][1] * by]
        laid = {}
        for item in items:
            size = cuts[item]['px']
            p, t = whole_of(room, size), whole_of(tile, size)
            laid[item] = dict(previewPx=rnd(p), previewScale=rnd(p[2] / size[0]), previewShareOfRoom=rnd(STAGE.share(room, size, p)),
                              tilePx=rnd(t), tileScale=rnd(t[2] / size[0]))
        windows[fam] = dict(layout=rel, windowPx=[v * by for v in shapes[fam]['pt']], pxPerPt=by, previewRoomPx=rnd(room), tileRoomPx=rnd(tile[2:]), laid=laid)

    out_name = None
    if a.sheet or a.look:
        f_t, f_b, f_s = ImageFont.truetype(MAKE.BOLD, 30), ImageFont.truetype(MAKE.FONT, 18), ImageFont.truetype(MAKE.FONT, 15)
        probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
        tile_fill = next(el['fill'] for el in flat(data(LAYOUT.format(family=families[0]))['elements']) if el['name'].startswith(TILE_OF) and el.get('fill'))
        ground = tuple(int(tile_fill[i:i + 2], 16) for i in (1, 3, 5))                     # the tile's own fill, as the layout names it

        def on(room_wh, at, pic):
            im = Image.new('RGB', (round(room_wh[0]), round(room_wh[1])), ground)
            size = (round(at[2]), round(at[3]))
            p = pic if size == pic.size else pic.resize(size, Image.LANCZOS)
            im.paste(p, (round(at[0]), round(at[1])), p)
            ImageDraw.Draw(im).rectangle((0, 0, im.width - 1, im.height - 1), outline=ROOM)
            return im

        bands = []
        for fam in families:
            w = windows[fam]
            r = w['previewRoomPx']
            pre = [on(r[2:], [w['laid'][i]['previewPx'][0] - r[0], w['laid'][i]['previewPx'][1] - r[1]] + w['laid'][i]['previewPx'][2:], pictures[i]) for i in items]
            til = [on(w['tileRoomPx'], w['laid'][i]['tilePx'], pictures[i]) for i in items]
            sc = sorted(w['laid'][i]['previewScale'] for i in items)
            sh = sorted(w['laid'][i]['previewShareOfRoom'] for i in items)
            ts = sorted(w['laid'][i]['tileScale'] for i in items)
            text = (f'{fam}, {int(w["windowPx"][0])}x{int(w["windowPx"][1])}, AT 100 PERCENT of the window\'s pixels. THE ROOM OVER THE PLINTH {round(r[2])}x{round(r[3])} px: '
                    f'a cut drawn at {sc[0]:.2f} to {sc[-1]:.2f} of its file, {round(sh[0] * 100)} to {round(sh[-1] * 100)} percent of what the room holds. '
                    f'THE TILE\'S PICTURE {round(w["tileRoomPx"][0])}x{round(w["tileRoomPx"][1])} px: a cut drawn at {ts[0]:.2f} to {ts[-1]:.2f} of its file.')
            bands.append((text, pre, til))
        per = words['aRow']
        W = max(max(sum(im.width for im in pre[k:k + per]) + M * (min(per, len(pre) - k) + 1) for k in range(0, len(pre), per)) for _, pre, _ in bands)
        whole = []
        for key in words['sheets']:
            src = Image.open(os.path.join(a.src, os.path.basename(rows[key]['source_path']))).convert('RGBA')
            whole.append(Image.alpha_composite(Image.new('RGBA', src.size, ground + (255,)), src).convert('RGB').resize((src.width // 2, src.height // 2), Image.LANCZOS))
        W = max(W, sum(im.width for im in whole) + M * (len(whole) + 1))
        auto = ('MEASURED by cut.py: ' + '; '.join(f'{s["key"]} ({s["px"][0]}x{s["px"][1]} px, tier `{s["tier"]}` of the approved list, plan line {s["planLine"]}) holds {s["figures"]} figures, {s["cut"]} cut'
                                                    + (f', its figures {s["notCut"]} no armour of the catalogue' if s['notCut'] else '') for s in sources)
                + '. In order: ' + ', '.join(f'{cuts[i]["name"]} ({cuts[i]["sheet"]}-{cuts[i]["figure"]}, {cuts[i]["px"][0]}x{cuts[i]["px"][1]} px)' for i in items)
                + '. Yellow edge: the room. The ground is the tile\'s own fill of the layout; the plinth, the plates and the words of the page are not drawn.')
        head = [(f_t, words['title']), (f_b, MAKE.STATUS), (f_b, words['says']), (f_s, auto), (f_b, 'WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md): ' + words['faults'])]
        lines = [(fo, l) for fo, tx in head for l in MAKE.wrap(probe, tx, fo, W - 2 * M)]
        LABEL = 2 * 18 + 6
        H = sum(fo.size + 7 for fo, _ in lines) + M
        for text, pre, til in bands:
            H += LABEL + sum(max(im.height for im in pre[k:k + per]) + M for k in range(0, len(pre), per)) + til[0].height + M
        H += LABEL + max(im.height for im in whole) + M
        sheet = Image.new('RGB', (W, H), PAPER)
        pen = ImageDraw.Draw(sheet)
        y = M // 2
        for fo, l in lines:
            pen.text((M, y), l, font=fo, fill=INK); y += fo.size + 7
        y += M // 2
        for text, pre, til in bands:
            for i, l in enumerate(MAKE.wrap(probe, text, f_s, W - 2 * M)[:2]):
                pen.text((M, y + i * 18), l, font=f_s, fill=INK)
            y += LABEL
            for k in range(0, len(pre), per):
                x = M
                for im in pre[k:k + per]:
                    sheet.paste(im, (x, y)); x += im.width + M
                y += max(im.height for im in pre[k:k + per]) + M
            x = M
            for im in til:
                sheet.paste(im, (x, y)); x += im.width + M
            y += til[0].height + M
        pen.text((M, y), 'THE ROUND PICTURES WHOLE, at half their pixels, on the same ground: ' + ', '.join(words['sheets']), font=f_s, fill=INK)
        y += LABEL
        x = M
        for im in whole:
            sheet.paste(im, (x, y)); x += im.width + M
        if a.look:
            sheet.save(a.look, quality=MAKE.QUALITY)
            print(f'looked at alone: {a.look}, {sheet.width}x{sheet.height}, {os.path.getsize(a.look)} B')
        else:
            out_name = f'Dusk Knight - {words["file"]} - {sheet.width}x{sheet.height}.jpg'
            out = os.path.join(HERE, '..', 'proof', out_name)
            was = json.load(open(os.path.join(HERE, RECORD))).get('sheet') if os.path.exists(os.path.join(HERE, RECORD)) else None
            if was is not None and was['file'] != '../proof/' + out_name and os.path.exists(os.path.normpath(os.path.join(HERE, was['file']))):
                stop(f'a sheet of another name lies there ({was["file"]}): this script removes nothing')
            for q in QUALITIES:
                sheet.save(out, quality=q)
                if os.path.getsize(out) < MAKE.MOST:
                    break
            else:
                stop(f'the sheet is {os.path.getsize(out)} B at the least quality tried')
            sheet_rec = dict(file='../proof/' + out_name, bytes=os.path.getsize(out), sha256=sha(out), quality=q)
    if a.look:
        return
    if not a.sheet:
        sheet_rec = json.load(open(os.path.join(HERE, RECORD))).get('sheet') if os.path.exists(os.path.join(HERE, RECORD)) else None
    record = dict(
        what='The Outfitter\'s armours, first piece: the armour sets of approved Round pictures, each figure cut whole at its own pixels and laid in the Outfitter\'s two rooms in the four windows.',
        row='O1723',
        status='WORKING CUTS ON A WORKING SHEET, NOT APPROVED AS LAID. The Round pictures are rows of the approved list; the cuts, their sizes in the rooms and the sheet are not.',
        takes=0,
        bound='nowhere: neither the kit\'s register nor the menus\' pack names a cut; the layouts name `art/cache/<id>.webp` and the game draws a plain plate there',
        pack='none: the script lays nothing in a pack and writes nothing under public/',
        rules=dict(whole='src/ui/art-fill.ts wholeOf over src/ui/art-size.ts artSize', figure=f'cut.py figures: a pixel is seen at an alpha of {SEEN} or more of a byte; seen shapes nearer than {JOIN} px are one; under {rnd(LEAST)} of the largest, none'),
        sources=sources,
        order=items,
        cuts=cuts,
        windows=windows,
        sheet=sheet_rec,
    )
    with open(os.path.join(HERE, RECORD), 'w') as fh:
        json.dump(record, fh, indent=1)
        fh.write('\n')
    print(f'{RECORD} written: {len(items)} cuts' + (f'; the sheet {out_name}, {sheet_rec["bytes"]} B at quality {sheet_rec["quality"]}' if a.sheet else ''))


if __name__ == '__main__':
    main()
