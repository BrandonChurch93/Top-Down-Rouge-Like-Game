#!/usr/bin/env python3
"""THE OUTFITTER, EIGHTH PIECE OF ROW O1723: ONE BOX A TAB. Every look of a tab that is cut stands on the ONE CANVAS of
the fifth piece, and its TILE shows one box of that canvas, the same box for every look of the tab, so that from tile
to tile only the look turns; the room over the plinth shows the whole rider as before. WORKING LOOKS ON WORKING
SHEETS, NOT APPROVED (the mapper's row O1723: "The Outfitter's plinth holds no figure and its tiles are bare").

Run: python3 assets-src/rider/outfitter/tile-box.py                              (the tiles' cuts and the record)
     python3 assets-src/rider/outfitter/tile-box.py --sheet                      (and the three sheets, each written once)
     python3 assets-src/rider/outfitter/tile-box.py --tab <tab> --look <file.jpg>
                                 (one tab's sheet to a scratch file alone: no cut, no record and no sheet is written)

BY WHOSE WORD: the lead's kp130 (1) of Dec 13, 2026, 5:51 AM MT: "A tile shows ONE BOX of the figure and the room
shows the whole rider: head and shoulders for an armour, the flank for a cloth; for a dye the box is yours to pick.
Bounds: one box a tab, the same for every look of that tab, cut from the one canvas, so that from tile to tile only
the look turns; cut by the script, nothing painted, no take; a working look, shown before and after on a sheet in the
four windows with the tiles at true size."

WHAT IT READS: the one canvas's record (one-canvas.json: the place and the scale of each cut of cuts.json and
dyes.json), the records of the looks with no row of the approved list that the words name for each tab, every cut
(taken only when its sha256 is its record's), the catalogue's order of each tab's group, and the words
tile-box-sheet.json. It needs no Round picture.

WHAT IT DOES: it reads, and changes nothing of the game. A look of the one canvas keeps its place and its scale there.
Every other look is SET ON THE ONE CANVAS by the fourth piece's rule (dyes-canvas.py `seek`, `scaled`, its numbers
read from there): the cuts of one Round picture get ONE scale, never over their file's size, the one at which the sum
of their least differences to the horse of the one canvas's first armour is least; then each cut, at that scale, is
set with its right edge and its foot on those of the first armour and MOVED WHOLE to where its lower part, the horse,
lies nearest over the first armour's. The canvas is the fifth piece's and is not grown: what of a look stands out of
it is named (`outOfCanvasPx`). THE BOX of a tab is four shares of the canvas, set by hand in the words (`box`). THE
TILE'S CUT of a look is that box of the canvas taken from the look's own file AT THE FILE'S OWN PIXELS: the box's
corner and its sides over the look's scale, each rounded to a whole pixel; where the box leaves the file the cut is
clear. No pixel of a look is changed and no scaled picture is written.

PICK (the painter's, rule 24, this script alone; no number of the game): THE SCALES SOUGHT for a Round picture that is
drawn at another size than the first armour, the two lines NEAR and FINER below. The fourth piece seeks between seven
tenths and the whole of a file; the Round pictures of Round 4 draw one figure over a whole picture. So the search
stands around the scale at which the picture's tallest cut is as high as the first armour. On any canvas the plan is
silent (game-plan/GAME-PLAN-systems.md l.516 says the Outfitter shows the owned look). UNDO: the two lines go and
`level` from the record; a look then stands where the fourth piece's own scales set it.
PICK (the same): THE THREE BOXES, `box` of each tab in tile-box-sheet.json, four shares of the canvas set by hand on
the sheets. The lead names what a box shows for an armour and for a cloth and gives the dye's to the painter; the
dye's is the rider from the helm's crown to the knee, where the plate, the one thing a dye colours, is largest and
the cape, the plume's tail and the horse cloth are least; on what a tile shows of a look the plan is silent. UNDO:
the four shares of a tab go from the words, and with
them that tab's tile cuts, its part of the record and its sheet.
PICK (the same): A TILE'S CUT IS WRITTEN AT ITS FILE'S OWN PIXELS, not at the canvas's, so that no scaled picture is
written (the rule of every piece before this one); whoever draws it draws the file whole in the tile's picture, as
the game lays every picture of a menu. On a tile's picture the plan is silent. UNDO: the folder of the tile cuts
goes; the record's boxes stand and name the same box of each file.
PICK (the same): THE BANNERS' TAB HAS NO BOX. The lead's word is of the figure and the whole rider; a banner's cut is
a banner and no rider, and it stands on no canvas; on a banner's tile the plan is silent. UNDO: a fourth tab in the
words once the lead names its box.
PICK (the same, the working sheets alone): one sheet a tab, not one of the three, and how many tiles a row holds
(`aRow` of a tab). It rests on kit/PROGRESS.md l.1168 (no new proof over 3 MB); on a working sheet the plan is silent.
UNDO: one sheet's words for the three.

WHAT IT DOES NOT DO: it lays nothing in the game, writes nothing under public/ and cuts nothing into a pack; the
menus' pack is the sheets' builder's. It paints nothing and makes no take. It calls no look approved. It removes no
file: a sheet of another name lying there is a stop.

No number of the game is typed here: the canvas is the fifth piece's, the rooms the records', the sizes the files'.
"""
import argparse, hashlib, importlib.util, io, json, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


OC = load('outfitter_one_canvas', os.path.join(HERE, 'one-canvas.py'))     # the fifth piece: the one canvas, a box's corner
DC, CUT, MAKE = OC.DC, OC.CUT, OC.MAKE                                    # the fourth piece's search; the first piece's paths and colours
sha, data, whole_of, rnd = OC.sha, OC.data, OC.whole_of, OC.rnd
AT, CATALOGUE, SEEN, M, PAPER, INK, ROOM, QUALITIES, WHOLE = CUT.AT, CUT.CATALOGUE, CUT.SEEN, OC.M, OC.PAPER, OC.INK, OC.ROOM, OC.QUALITIES, OC.WHOLE
RECORD, WORDS, CUTS, ONE = 'tile-box.json', 'tile-box-sheet.json', 'tile-box', OC.RECORD
NEAR = [k / 100 for k in range(80, 121, 4)]        # PICK: sought coarsely at these shares of the level scale (see the head)
FINER = 8                                          # PICK: then finely, this many steps of the fourth piece's STEP of the level to each side
BY_ROW = 'a row of the approved list, cut by that row in another piece and set on the one canvas by the fifth'


def stop(why):
    raise SystemExit('outfitter tile box: ' + why)


def png_of(pic):
    """A cut as the bytes of its file, made in memory: a look writes none."""
    buf = io.BytesIO()
    pic.save(buf, 'PNG', optimize=True)
    return buf.getvalue()


def scale_for(first, pics):
    """ONE scale for the cuts of one Round picture, sought around the level scale, never over the file's size."""
    level = first.height / max(p.height for p in pics)

    def total(s, fine):
        return sum(DC.seek(first, DC.scaled(p, s), fine)[0] for p in pics)

    coarse = sorted({min(float(WHOLE), round(level * k, 4)) for k in NEAR})
    c = min(coarse, key=lambda s: (total(s, False), -s))
    around = sorted({min(float(WHOLE), round(c + k * level * DC.STEP, 4)) for k in range(-FINER, FINER + 1)})
    s = min(around, key=lambda s: (total(s, True), -s))
    edge = s != WHOLE and ((s == around[0] and c == coarse[0]) or (s == around[-1] and c == coarse[-1]))    # the search ended where it could go no farther
    return s, level, edge


def tile_of(pic, at, scale, box):
    """The box of the canvas, taken from a look's own file at the file's pixels; clear where the box leaves the file."""
    rect = [round((box[0] - at[0]) / scale), round((box[1] - at[1]) / scale), max(1, round(box[2] / scale)), max(1, round(box[3] / scale))]
    out = Image.new('RGBA', (rect[2], rect[3]), (0, 0, 0, 0))
    out.paste(pic, (-rect[0], -rect[1]))
    return out, rect


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--sheet', action='store_true')
    ap.add_argument('--tab')
    ap.add_argument('--look')
    a = ap.parse_args()
    if bool(a.tab) != bool(a.look) or (a.look and a.sheet):
        stop('--tab and --look go together, and without --sheet')
    words, one = data(os.path.join(AT, WORDS)), data(os.path.join(AT, ONE))
    names = [t['tab'] for t in words['tabs']]
    if a.tab and a.tab not in names:
        stop(f'{a.tab} is no tab of {WORDS}')
    size, first = one['canvasPx'], one['tabs'][OC.TABS[0]]['first']
    if one['at'][first]['scale'] != WHOLE:
        stop('the first armour does not stand at its file\'s size on the one canvas')
    groups = data(CATALOGUE)['groups']

    def opened(rel, want):
        path = os.path.join(HERE, rel)
        if not os.path.exists(path) or sha(path) != want:
            stop(f'{path} is not the cut of its record')
        return Image.open(path).convert('RGBA')

    fp = opened(one['at'][first]['file'], one['at'][first]['sha256'])
    ref = OC.corner(one['at'][first]['atPx'], one['at'][first]['sizePx'])      # the right edge and the foot of the first armour, on the one canvas
    of, tabs, at, pics, tiles, files, windows, grounds = [dict(file=ONE, sha256=sha(os.path.join(HERE, ONE)))], {}, {}, {}, {}, {}, {}, {}
    for t in words['tabs']:
        tab = t['tab']
        if a.tab and tab != a.tab:
            continue
        recs = {name: data(os.path.join(AT, name)) for name in t['records']}
        for name, rec in recs.items():
            if rec['group'] != t['group']:
                stop(f'{name} is of {rec["group"]} and the words name it for {t["group"]}')
            of.append(dict(file=name, sha256=sha(os.path.join(HERE, name))))
        rooms = {json.dumps({f: [w['previewRoomPx'], w['tileRoomPx']] for f, w in rec['windows'].items()}, sort_keys=True) for rec in recs.values()}
        if len(rooms) != 1:
            stop(f'the records of {tab} do not hold the same rooms')
        rooms = json.loads(rooms.pop())
        here, rounds = {}, {}
        for item, p in one['at'].items():
            if p['tab'] == tab:
                here[item] = dict(tab=tab, of=ONE, file=p['file'], sha256=p['sha256'], standing=BY_ROW, atPx=p['atPx'], scale=p['scale'], sizePx=p['sizePx'], sought=None)
        for name, rec in recs.items():
            for item in rec['order']:
                if item in here or item in at:
                    stop(f'{item} is cut twice for {tab}')
                c = rec['cuts'][item]
                here[item] = dict(tab=tab, of=name, file=c['file'], sha256=c['sha256'], standing=c['standing'])
                rounds.setdefault((name, c['sheet']), []).append(item)
        order = [i for i in groups[t['group']]['order'] if i in here]
        if len(order) != len(here):
            stop(f'a cut of {tab} is no look of the catalogue\'s {t["group"]}')
        for item in order:
            pics[item] = opened(here[item]['file'], here[item]['sha256'])
        for (name, key), items in rounds.items():
            s, level, edge = scale_for(fp, [pics[i] for i in items])
            for item in items:
                q = DC.scaled(pics[item], s)
                e, dx, dy = DC.seek(fp, q)
                here[item].update(atPx=[ref[0] - q.width + dx, ref[1] - q.height + dy], scale=s, sizePx=list(q.size),
                                  sought=dict(round=key, level=rnd(level), shiftPx=[dx, dy], difference=rnd(e), atTheEdgeOfTheSearch=edge))
        box = [round(t['box'][0] * size[0]), round(t['box'][1] * size[1]), round(t['box'][2] * size[0]), round(t['box'][3] * size[1])]
        if box[0] < 0 or box[1] < 0 or box[0] + box[2] > size[0] or box[1] + box[3] > size[1]:
            stop(f'the box {box} of {tab} does not lie in the canvas {size}')
        for item in order:
            p = here[item]
            x, y, (w, h) = p['atPx'][0], p['atPx'][1], p['sizePx']
            p['outOfCanvasPx'] = [max(0, -x), max(0, -y), max(0, x + w - size[0]), max(0, y + h - size[1])]
            tile, rect = tile_of(pics[item], p['atPx'], p['scale'], box)
            seen = int((np.asarray(tile.getchannel('A')) >= SEEN).sum())
            if not seen:
                stop(f'the box of {tab} holds no seen pixel of {item}')
            body = png_of(tile)
            tiles[item], files[item] = tile, body
            p['tile'] = dict(file=f'{CUTS}/{item}.png', bytes=len(body), sha256=hashlib.sha256(body).hexdigest(), px=list(tile.size), ofFilePx=rect,
                             seenPx=seen, seenShare=rnd(seen / (tile.width * tile.height)))
            at[item] = p
        tabs[tab] = dict(group=t['group'], records=t['records'], shows=t['shows'], boxPx=box, order=order)
        layout = data(os.path.join(AT, recs[t['records'][0]]['words']))['layout']           # the tab's carried layout, as its first record's words name it
        fill = next(el['fill'] for el in OC.flat(data(layout.format(family=sorted(rooms)[0]))['elements']) if el['name'].startswith(CUT.TILE_OF) and el.get('fill'))
        grounds[tab] = tuple(int(fill[i:i + 2], 16) for i in (1, 3, 5))                     # the tile's own fill, as the layout names it
        for fam, (room, tile_wh) in rooms.items():
            b = whole_of([0, 0] + tile_wh, box[2:])
            bs = b[2] / box[2]
            now = sorted(bs * at[i]['scale'] for i in order)
            was = sorted(whole_of([0, 0] + tile_wh, list(pics[i].size))[2] / pics[i].width for i in order)
            more = sorted(bs * at[i]['scale'] / (whole_of([0, 0] + tile_wh, list(pics[i].size))[2] / pics[i].width) for i in order)
            windows.setdefault(fam, {})[tab] = dict(previewRoomPx=room, tileRoomPx=tile_wh, boxOnTilePx=rnd(b), boxScale=rnd(bs), cutScale=[rnd(now[0]), rnd(now[-1])],
                                                    wholeCutScale=[rnd(was[0]), rnd(was[-1])], timesAsLarge=[rnd(more[0]), rnd(more[-1])])

    sheets = {}
    if a.sheet or a.look:
        f_t, f_b, f_s = ImageFont.truetype(MAKE.BOLD, 30), ImageFont.truetype(MAKE.FONT, 18), ImageFont.truetype(MAKE.FONT, 15)
        probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))

        def on(room_wh, box, pic, ground):
            im = Image.new('RGB', (round(room_wh[0]), round(room_wh[1])), ground)
            wh = (max(1, round(box[2])), max(1, round(box[3])))
            p = pic if wh == pic.size else pic.resize(wh, Image.LANCZOS)
            im.paste(p, (round(box[0]), round(box[1])), p)
            ImageDraw.Draw(im).rectangle((0, 0, im.width - 1, im.height - 1), outline=ROOM)
            return im

        for t in words['tabs']:
            tab = t['tab']
            if tab not in tabs:
                continue
            order, box, per, ground = tabs[tab]['order'], tabs[tab]['boxPx'], t['aRow'], grounds[tab]    # PICK: see the head of this file
            bands = []
            for fam in sorted(windows):
                w = windows[fam][tab]
                tile = [0, 0] + w['tileRoomPx']
                was = [on(w['tileRoomPx'], whole_of(tile, list(pics[i].size)), pics[i], ground) for i in order]
                now = [on(w['tileRoomPx'], w['boxOnTilePx'], tiles[i], ground) for i in order]
                text = (f'{fam}, THE TILE\'S PICTURE {round(w["tileRoomPx"][0])}x{round(w["tileRoomPx"][1])} px AT 100 PERCENT of the window\'s pixels. FIRST ROWS, BEFORE: each cut whole on its tile, drawn at '
                        f'{w["wholeCutScale"][0]:.2f} to {w["wholeCutScale"][1]:.2f} of its file. NEXT ROWS, AS CUT: the tab\'s one box on its tile, drawn at {w["cutScale"][0]:.2f} to {w["cutScale"][1]:.2f} of '
                        f'its file: a look {w["timesAsLarge"][0]:.1f} to {w["timesAsLarge"][1]:.1f} times as large as before.')
                bands.append((text, was, now))
            whole = []
            for item in order:                                                               # each look on the one canvas, at the canvas's own pixels
                c = Image.new('RGBA', tuple(size), ground + (255,))
                q = DC.scaled(pics[item], at[item]['scale'])
                c.paste(q, tuple(at[item]['atPx']), q)
                whole.append(np.asarray(c.convert('RGB')).astype(np.float32))
            edge = (box[0], box[1], box[0] + box[2] - 1, box[1] + box[3] - 1)
            ends = [Image.fromarray(whole[0].astype(np.uint8)), Image.fromarray(np.mean(whole, axis=0).astype(np.uint8))]
            for im in ends:
                pen = ImageDraw.Draw(im)
                pen.rectangle(edge, outline=ROOM)
                pen.rectangle((0, 0, im.width - 1, im.height - 1), outline=INK)
            W = max([sum(im.width for im in ends) + 3 * M] + [min(per, len(order)) * (b[1][0].width + M) + M for b in bands])
            out_of = [f'{i} by {at[i]["outOfCanvasPx"]}' for i in order if any(at[i]['outOfCanvasPx'])]
            sought = [at[i] for i in order if at[i]['sought']]
            auto = (f'MEASURED by tile-box.py: the one canvas {size[0]}x{size[1]} px; the box of this tab {box} px of it, {t["shows"]}; {len(order)} looks, in the catalogue\'s order: '
                    + ', '.join(f'{i} ({at[i]["of"]}, at {at[i]["scale"]:.3f} of its file, its tile\'s cut {at[i]["tile"]["px"][0]}x{at[i]["tile"]["px"][1]} px, {at[i]["tile"]["seenShare"]:.2f} of it seen)' for i in order)
                    + (f'. SET ON THE CANVAS HERE, {len(sought)} looks: the least difference to the first armour\'s horse {min(p["sought"]["difference"] for p in sought):.1f} to {max(p["sought"]["difference"] for p in sought):.1f}; '
                       f'at the edge of the scales sought: {sum(1 for p in sought if p["sought"]["atTheEdgeOfTheSearch"])}' if sought else '')
                    + ('. OUT OF THE CANVAS (px left, top, right, foot): ' + '; '.join(out_of) if out_of else '. No look stands out of the canvas')
                    + '. Yellow edge: a tile\'s picture, and on the last two pictures the box. The ground is the tile\'s own fill of the layout; the plates and the words of the page are not drawn.')
            head = [(f_t, t['title']), (f_b, MAKE.STATUS), (f_b, words['standing']), (f_b, t['says']), (f_s, auto), (f_b, 'WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md): ' + t['faults'])]
            lines = [(fo, l) for fo, tx in head for l in MAKE.wrap(probe, tx, fo, W - 2 * M)]
            LABEL = 3 * 18 + 6
            rows = -(-len(order) // per)
            H = sum(fo.size + 7 for fo, _ in lines) + M + sum(LABEL + 2 * rows * (b[1][0].height + M) + M for b in bands) + LABEL + max(im.height for im in ends) + M
            sheet = Image.new('RGB', (W, H), PAPER)
            pen = ImageDraw.Draw(sheet)
            y = M // 2
            for fo, l in lines:
                pen.text((M, y), l, font=fo, fill=INK); y += fo.size + 7
            y += M // 2
            for text, was, now in bands:
                for i, l in enumerate(MAKE.wrap(probe, text, f_s, W - 2 * M)[:3]):
                    pen.text((M, y + i * 18), l, font=f_s, fill=INK)
                y += LABEL
                for group in (was, now):
                    for k in range(0, len(group), per):
                        x = M
                        for im in group[k:k + per]:
                            sheet.paste(im, (x, y)); x += im.width + M
                        y += group[0].height + M
                y += M
            for i, l in enumerate(MAKE.wrap(probe, t['ends'], f_s, W - 2 * M)[:3]):
                pen.text((M, y + i * 18), l, font=f_s, fill=INK)
            y += LABEL
            x = M
            for im in ends:
                sheet.paste(im, (x, y)); x += im.width + M
            if a.look:
                sheet.save(a.look, quality=MAKE.QUALITY)
                print(f'looked at alone: {a.look}, {sheet.width}x{sheet.height}, {os.path.getsize(a.look)} B; no cut, no record and no sheet written')
                for i in order:
                    print(i, at[i]['atPx'], at[i]['scale'], at[i]['sizePx'], at[i]['sought'], at[i]['outOfCanvasPx'], at[i]['tile']['px'], at[i]['tile']['bytes'])
                return
            out_name = f'Dusk Knight - {t["file"]} - {sheet.width}x{sheet.height}.jpg'
            out = os.path.join(HERE, '..', 'proof', out_name)
            old = (json.load(open(os.path.join(HERE, RECORD))).get('sheets') or {}).get(tab) if os.path.exists(os.path.join(HERE, RECORD)) else None
            if old is not None and old['file'] != '../proof/' + out_name and os.path.exists(os.path.normpath(os.path.join(HERE, old['file']))):
                stop(f'a sheet of another name lies there ({old["file"]}): this script removes nothing')
            for q in QUALITIES:
                sheet.save(out, quality=q)
                if os.path.getsize(out) < MAKE.MOST:
                    break
            else:
                stop(f'the sheet is {os.path.getsize(out)} B at the least quality tried')
            sheets[tab] = dict(file='../proof/' + out_name, bytes=os.path.getsize(out), sha256=sha(out), quality=q)
    else:
        sheets = json.load(open(os.path.join(HERE, RECORD))).get('sheets') if os.path.exists(os.path.join(HERE, RECORD)) else None

    os.makedirs(os.path.join(HERE, CUTS), exist_ok=True)
    for item, body in files.items():
        with open(os.path.join(HERE, at[item]['tile']['file']), 'wb') as fh:
            fh.write(body)
    record = dict(
        what=words['what'],
        row='O1723',
        status='WORKING CUTS ON WORKING SHEETS, NOT APPROVED. ' + words['standing'],
        takes=0,
        bound='nowhere: neither the kit\'s register nor the menus\' pack names a tile\'s cut; the layouts name `art/cache/<id>.webp` and the game draws a plain plate there',
        pack='none: the script lays nothing in a pack and writes nothing under public/',
        words=WORDS,
        of=of,
        rules=dict(whole='src/ui/art-fill.ts wholeOf over src/ui/art-size.ts artSize', farPx=DC.FAR, finePx=DC.FINE, near=NEAR, finerSteps=FINER, stepOfScale=DC.STEP,
                   set='dyes-canvas.py seek and scaled against the first armour of the one canvas: one scale for the cuts of one Round picture, sought around the scale at which its tallest cut is as high as the first armour, never over the file\'s size; then each cut moved whole to where its horse lies nearest',
                   tile='the tab\'s box of the canvas, from the look\'s own file: the box\'s corner less the look\'s place and its sides, each over the look\'s scale and rounded to a whole pixel; clear where the box leaves the file; no pixel changed, nothing scaled',
                   timesAsLarge='how many times as large a look is drawn on its tile as when its cut lay whole there: the box\'s scale on the tile times the look\'s scale on the canvas, over the scale of the cut laid whole'),
        canvasPx=size,
        first=first,
        tabs=tabs,
        at=at,
        windows=windows,
        sheets=sheets,
    )
    with open(os.path.join(HERE, RECORD), 'w') as fh:
        json.dump(record, fh, indent=1)
        fh.write('\n')
    print(f'{RECORD} written: {len(at)} tile cuts of {len(tabs)} tabs' + ('; the sheets ' + '; '.join(f'{s["file"]}, {s["bytes"]} B at quality {s["quality"]}' for s in sheets.values()) if a.sheet else ''))


if __name__ == '__main__':
    main()
