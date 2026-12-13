#!/usr/bin/env python3
"""THE OUTFITTER'S DYES, THIRD PIECE: the armour dyes of the approved Round pictures the words name, CUT by this
script, each figure whole at its own pixels, and LAID in the two rooms of the Outfitter's dyes tab in the four windows,
on ONE WORKING SHEET, NOT APPROVED (the mapper's row O1723: "The Outfitter's plinth holds no figure and its tiles are
bare").

Run: python3 assets-src/rider/outfitter/dyes.py --from <folder>            (the cuts and the record dyes.json)
     python3 assets-src/rider/outfitter/dyes.py --from <folder> --sheet    (and the sheet, written once)
     python3 assets-src/rider/outfitter/dyes.py --from <folder> --look <file.jpg>   (the sheet to a scratch file alone:
                                                                             no cut, no record and no sheet is written)

<folder> holds the Round pictures under their own file names. This tree does not hold them (references/drafts is not
laid here): they are written from the store by their blobs' ids, and this script takes a file only when its bytes and
its sha256 are those of its row of references/approved/APPROVED.tsv.

WHAT IT DOES: it reads, and changes nothing of the game. Which dye is which figure is the catalogue's own word
(src/data/catalogue.json, the dyes' group, column `Picture`: `<sheet>-<n>`): the n-th figure of the sheet in reading
order. What a figure is, and how it is cut, is the first piece's (cut.py `figures`, `cut_of`): nothing is scaled and
no pixel of a figure is changed. A dye of the catalogue that is not cut is named in the record with its reason: its
Round picture has no row of the approved list, or its picture is a row of that list (by the picture's key or by the
picture and the figure together, as the list keys the knight's own picture) and is no Round picture of this piece.

THE ROOMS are the carried layouts' (src/ui/layouts/outfitter/tab_dyes_<family>.json): the box named `preview art <id>`
over the plinth and the box `look <name> picture` on a tile, in each window's own pixels (src/data/ui/rules.json,
`shapes`). A cut is laid in a room as the game lays a picture whole (src/ui/art-fill.ts `wholeOf` over
src/ui/art-size.ts; said again in ../won-mount/stage.py `whole_of`). The record names for each dye the picture its tile
asks of the layout (`art/cache/<id>.webp`): the name a binder would lay a cut under; this script lays none.

PICK (the painter's, rule 24, this working sheet's script alone; no number of the game): the measure below and how many
dyes a row of the sheet holds (`aRow` of dyes-sheet.json). game-plan/GAME-PLAN-systems.md l.516 says the Outfitter
shows the owned dye; the plan is silent on how a dye's picture is measured or laid on a working sheet. UNDO: the four
fields named below go from the record and `aRow` from the words; the cuts stand.
HOW LARGE THE RIDER IS DRAWN is measured, since the Round pictures do not draw their figures at one size: the side of
the square of a cut's seen pixels, as drawn in the room over the plinth (`seenSidePx`) and on a tile
(`tileSeenSidePx`), and in each window the largest of those sides over the least (`seenSideSpread`,
`tileSeenSideSpread`): what the rider grows or shrinks by from one dye to another.
tests/world/rider/outfitter-dyes.test.ts holds the record.

WHAT IT DOES NOT DO: it lays nothing in the game, writes nothing under public/ and cuts nothing into a pack; the
menus' pack is the sheets' builder's. It paints nothing: a dye of a Round picture Brandon has not spoken on is not cut
here. It removes no file: a sheet of another name lying there is a stop.

No number of the game is typed here: boxes are the layouts', the windows the rules', the sizes the files' own.
"""
import argparse, hashlib, importlib.util, io, json, os, re
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


CUT = load('outfitter_cut', os.path.join(HERE, 'cut.py'))        # the first piece: what a figure is, how it is cut, the sheet's colours
STAGE, MAKE, ROOT = CUT.STAGE, CUT.MAKE, CUT.ROOT
sha, data, whole_of, rnd, flat, figures, cut_of = CUT.sha, CUT.data, CUT.whole_of, CUT.rnd, CUT.flat, CUT.figures, CUT.cut_of
AT, APPROVED, CATALOGUE, COLUMN = CUT.AT, CUT.APPROVED, CUT.CATALOGUE, CUT.COLUMN
SEEN, JOIN, LEAST, M, PAPER, INK, ROOM, QUALITIES = CUT.SEEN, CUT.JOIN, CUT.LEAST, CUT.M, CUT.PAPER, CUT.INK, CUT.ROOM, CUT.QUALITIES
PREVIEW, TILE_HEAD, TILE_TAIL, TILE_OF = CUT.PREVIEW, CUT.TILE_HEAD, CUT.TILE_TAIL, CUT.TILE_OF
RECORD, WORDS, CUTS = 'dyes.json', 'dyes-sheet.json', 'dyes'
GROUP = 'Store and Outfitter / Dyes'
LAYOUT = 'src/ui/layouts/outfitter/tab_dyes_{family}.json'      # the Outfitter's dyes tab, at the plain text size
NO_ROW = 'its Round picture has no row of the approved list'
NOT_ASKED = 'its picture is a row of the approved list and no Round picture of this piece'
NO_FIGURE = 'its Picture names no figure of a Round picture'


def stop(why):
    raise SystemExit('outfitter dyes: ' + why)


def png_of(pic):
    """A cut as the bytes of its file, made in memory: a look writes none."""
    buf = io.BytesIO()
    pic.save(buf, 'PNG', optimize=True)
    return buf.getvalue()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--from', dest='src', required=True)
    ap.add_argument('--sheet', action='store_true')
    ap.add_argument('--look')
    a = ap.parse_args()
    words = data(os.path.join(AT, WORDS))
    rows = CUT.approved()
    group = data(CATALOGUE)['groups'][GROUP]
    shapes = data('src/data/ui/rules.json')['shapes']
    families = sorted(shapes)
    layouts = {fam: list(flat(data(LAYOUT.format(family=fam))['elements'])) for fam in families}
    asked = {}                                       # what the tile of a look asks of the layout, by the look's shown name
    for el in layouts[families[0]]:
        if el['name'].startswith(TILE_HEAD) and el['name'].endswith(TILE_TAIL) and el.get('picture'):
            asked[el['name'][len(TILE_HEAD):-len(TILE_TAIL)]] = el['picture']

    wanted, not_cut = {}, []
    for item in group['order']:
        raw, name = group['items'][item][COLUMN]['raw'], group['items'][item]['Shown name']['raw']
        m = re.match(r'([A-Z]+\d+)-(\d+)', raw)
        if m and m[1] in words['sheets']:
            wanted.setdefault(m[1], {})[int(m[2])] = item
        else:
            row = None if not m else m[0] if m[0] in rows else m[1] if m[1] in rows else None    # the list keys a picture alone or a picture and its figure
            why = NO_FIGURE if not m else NO_ROW if row is None else NOT_ASKED
            not_cut.append(dict(id=item, name=name, picture=raw, row=row, why=why, layoutPicture=asked.get(name)))

    sources, cuts, pictures, files = [], {}, {}, {}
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
        sources.append(dict(key=key, tier=row['tier'], what=row['what'], planLine=int(row['plan_line']), file=row['source_path'], blob=row['blob'],
                            sha256=row['sha256'], bytes=int(row['bytes']), px=list(im.size), figures=len(order), cut=len(wanted.get(key, {})),
                            notCut=[n for n in range(1, len(order) + 1) if n not in wanted.get(key, {})],
                            shapesThatAreNoFigure=[dict(boxPx=s['box'], pixels=s['area']) for s in small],
                            pixelsOfHaze=int(((haze > 0) & (haze < SEEN)).sum()), pixelsSeen=int((haze >= SEEN).sum())))
        for n, item in sorted(wanted.get(key, {}).items()):
            if n > len(order):
                stop(f'{key} holds {len(order)} figures and the catalogue names its figure {n}')
            pic = cut_of(im, marks, solid, order[n - 1])
            body = png_of(pic)
            name = group['items'][item]['Shown name']['raw']
            pictures[item], files[item] = pic, body
            cuts[item] = dict(id=item, name=name, look=group['items'][item]['Look']['raw'], sheet=key, figure=n, boxPx=order[n - 1]['box'], px=list(pic.size),
                              seenPx=int((np.asarray(pic.getchannel('A')) >= SEEN).sum()), layoutPicture=asked.get(name),
                              file=f'{CUTS}/{item}.png', bytes=len(body), sha256=hashlib.sha256(body).hexdigest())
    items = [i for i in group['order'] if i in cuts]
    if not items:
        stop('the catalogue names no dye of ' + ', '.join(words['sheets']))

    windows = {}
    for fam in families:
        rel, by, els = LAYOUT.format(family=fam), shapes[fam]['px_per_pt'], layouts[fam]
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
                              seenSidePx=rnd(p[2] / size[0] * cuts[item]['seenPx'] ** 0.5), tilePx=rnd(t), tileScale=rnd(t[2] / size[0]),
                              tileSeenSidePx=rnd(t[2] / size[0] * cuts[item]['seenPx'] ** 0.5))
        sides, small = sorted(l['seenSidePx'] for l in laid.values()), sorted(l['tileSeenSidePx'] for l in laid.values())
        windows[fam] = dict(layout=rel, windowPx=[v * by for v in shapes[fam]['pt']], pxPerPt=by, previewRoomPx=rnd(room), tileRoomPx=rnd(tile[2:]),
                            seenSideSpread=rnd(sides[-1] / sides[0]), tileSeenSideSpread=rnd(small[-1] / small[0]), laid=laid)

    out_name, sheet_rec = None, None
    if a.sheet or a.look:
        f_t, f_b, f_s = ImageFont.truetype(MAKE.BOLD, 30), ImageFont.truetype(MAKE.FONT, 18), ImageFont.truetype(MAKE.FONT, 15)
        probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
        tile_fill = next(el['fill'] for el in layouts[families[0]] if el['name'].startswith(TILE_OF) and el.get('fill'))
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
            ts = sorted(w['laid'][i]['tileScale'] for i in items)
            text = (f'{fam}, {int(w["windowPx"][0])}x{int(w["windowPx"][1])}, AT 100 PERCENT of the window\'s pixels. THE ROOM OVER THE PLINTH {round(r[2])}x{round(r[3])} px: '
                    f'a cut drawn at {sc[0]:.2f} to {sc[-1]:.2f} of its file; the rider drawn up to {w["seenSideSpread"]:.2f} times as large in one dye as in another. '
                    f'THE TILE\'S PICTURE {round(w["tileRoomPx"][0])}x{round(w["tileRoomPx"][1])} px: a cut drawn at {ts[0]:.2f} to {ts[-1]:.2f} of its file; the rider up to {w["tileSeenSideSpread"]:.2f} times as large in one dye as in another.')
            bands.append((text, pre, til))
        per = words['aRow']                                                                # PICK: see the head of this file
        W = max(max(sum(im.width for im in pre[k:k + per]) + M * (min(per, len(pre) - k) + 1) for k in range(0, len(pre), per)) for _, pre, _ in bands)
        whole = []
        for key in words['sheets']:
            src = Image.open(os.path.join(a.src, os.path.basename(rows[key]['source_path']))).convert('RGBA')
            whole.append(Image.alpha_composite(Image.new('RGBA', src.size, ground + (255,)), src).convert('RGB').resize((src.width // 2, src.height // 2), Image.LANCZOS))
        W = max(W, sum(im.width for im in whole) + M * (len(whole) + 1))
        reasons = sorted({n['why'] for n in not_cut})
        auto = ('MEASURED by dyes.py: ' + '; '.join(f'{s["key"]} ({s["px"][0]}x{s["px"][1]} px, tier `{s["tier"]}` of the approved list, plan line {s["planLine"]}) holds {s["figures"]} figures, {s["cut"]} cut'
                                                     + (f', its figures {s["notCut"]} no dye of the catalogue' if s['notCut'] else '') for s in sources)
                + '. In order: ' + ', '.join(f'{cuts[i]["name"]} ({cuts[i]["sheet"]}-{cuts[i]["figure"]}, {cuts[i]["px"][0]}x{cuts[i]["px"][1]} px, {cuts[i]["seenPx"]} pixels seen)' for i in items)
                + f'. NOT CUT, {len(not_cut)} of the catalogue\'s {len(group["order"])} dyes: '
                + '; '.join(f'{sum(1 for n in not_cut if n["why"] == why)} since {why} ({", ".join(n["name"] + " " + n["picture"].split(" ")[0] for n in not_cut if n["why"] == why)})' for why in reasons)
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
            print(f'looked at alone: {a.look}, {sheet.width}x{sheet.height}, {os.path.getsize(a.look)} B; no cut, no record and no sheet written')
            return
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
    else:
        sheet_rec = json.load(open(os.path.join(HERE, RECORD))).get('sheet') if os.path.exists(os.path.join(HERE, RECORD)) else None

    os.makedirs(os.path.join(HERE, CUTS), exist_ok=True)
    for item in items:
        with open(os.path.join(HERE, cuts[item]['file']), 'wb') as fh:
            fh.write(files[item])
    record = dict(
        what='The Outfitter\'s dyes, third piece: the armour dyes of approved Round pictures, each figure cut whole at its own pixels and laid in the two rooms of the Outfitter\'s dyes tab in the four windows.',
        row='O1723',
        status='WORKING CUTS ON A WORKING SHEET, NOT APPROVED AS LAID. The Round pictures are rows of the approved list; the cuts, their sizes in the rooms and the sheet are not.',
        takes=0,
        bound='nowhere: neither the kit\'s register nor the menus\' pack names a cut; the layouts name `art/cache/<id>.webp` and the game draws a plain plate there',
        pack='none: the script lays nothing in a pack and writes nothing under public/',
        rules=dict(whole='src/ui/art-fill.ts wholeOf over src/ui/art-size.ts artSize', figure=f'cut.py figures: a pixel is seen at an alpha of {SEEN} or more of a byte; seen shapes nearer than {JOIN} px are one; under {rnd(LEAST)} of the largest, none',
                   seenSide='the side of the square of a cut\'s seen pixels as drawn in a room: its scale there times the root of the pixels seen; the spread of a window is the largest side over the least, in the room over the plinth and on a tile'),
        sources=sources,
        order=items,
        cuts=cuts,
        notCut=not_cut,
        windows=windows,
        sheet=sheet_rec,
    )
    with open(os.path.join(HERE, RECORD), 'w') as fh:
        json.dump(record, fh, indent=1)
        fh.write('\n')
    print(f'{RECORD} written: {len(items)} cuts, {len(not_cut)} dyes not cut' + (f'; the sheet {out_name}, {sheet_rec["bytes"]} B at quality {sheet_rec["quality"]}' if a.sheet else ''))


if __name__ == '__main__':
    main()
