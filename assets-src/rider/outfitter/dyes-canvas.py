#!/usr/bin/env python3
"""THE OUTFITTER'S DYES, FOURTH PIECE OF ROW O1723: THE TEN CUTS OF THE THIRD PIECE ON ONE CANVAS, so that the horse
keeps its size and its place from one dye to the next, and ONE BOX OF THAT CANVAS, the helm and the shoulders, for a
tile. A WORKING LAYING ON A WORKING SHEET, NOT APPROVED (the mapper's row O1723; the painter's own picks to two faults
of the third piece's sheet: "one thing reads as another" on a tile and "flicker or pop between dyes").

Run: python3 assets-src/rider/outfitter/dyes-canvas.py                    (the record dyes-canvas.json)
     python3 assets-src/rider/outfitter/dyes-canvas.py --sheet            (and the sheet, written once)
     python3 assets-src/rider/outfitter/dyes-canvas.py --look <file.jpg>  (the sheet to a scratch file alone)

WHAT IT READS: the cuts of dyes.py and their record (dyes/, dyes.json: each cut is taken only when its sha256 is the
record's) and the words dyes-canvas-sheet.json. It needs no Round picture.

WHAT IT DOES: it reads, and changes nothing of the game; it writes no picture but the sheet. It is the second piece's
way (canvas.py: one canvas, a place for each cut, the horse of each over the horse of the first) with ONE THING MORE,
A SCALE. The second piece's nine armours are one horse at one size; the ten dyes are not: the Round picture CO4 draws
its whole figure larger than CO3 does, so at their files' size the four of CO4 never meet the horse of the six
(canvas.py's rule runs to the bound of its reach on each of them). So:
  - the cuts of the first dye's Round picture stand at their files' size;
  - for every other Round picture ONE scale is sought for all its cuts together, the one at which the sum over its
    cuts of the least difference to the first dye's horse is least: coarsely over SCALES, then finely by STEP around;
  - each cut, at its picture's scale, is first set with its right edge and its foot on those of the first dye, then
    MOVED WHOLE to where its lower part, the horse, lies nearest over the first dye's: the least mean difference of
    the seen pixels' brightness over the lowest BAND of the first cut's own box, sought coarsely (the pictures at one
    COARSE-th of their size, within FAR px each way) and then finely (at their size, within FINE px of that place).
No pixel of a cut is changed and no scaled picture is written: a cut has a place and a scale on the canvas, no more,
and whoever draws it draws the file at that scale (the game draws every picture of a menu at a scale of its room
already). For the sheet alone a cut is drawn at its scale by Lanczos. The canvas is the least box that holds all ten.

THE HEAD is one box of the canvas, the same for all ten, set by hand in dyes-canvas-sheet.json (`head`, shares of the
canvas: a PICK): the helm, its plume and the shoulders, where the plate, the one thing a dye colours, is largest.

LAID as the game lays a picture whole (src/ui/art-fill.ts `wholeOf`; ../won-mount/stage.py `whole_of`): the canvas in
the room over the plinth, the head in the tile's picture, in the four windows; the rooms are those of dyes.json, which
tests/world/rider/outfitter-dyes.test.ts holds against the layouts. tests/world/rider/outfitter-dyes-canvas.test.ts
holds this record.

WHAT IT DOES NOT DO: it writes no canvas picture and no head picture (the record names where each cut stands and at
what scale; the menus' pack is the sheets' builder's), binds nothing, removes no file.

No number of the game is typed here.
"""
import argparse, importlib.util, json, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


CAN = load('outfitter_canvas', os.path.join(HERE, 'canvas.py'))   # the second piece: what a cut's brightness is, its BAND
CUT = CAN.CUT                                                    # the first piece: its paths, its colours, what a seen pixel is
DYES = load('outfitter_dyes', os.path.join(HERE, 'dyes.py'))     # the third piece: the dyes tab's layouts
MAKE = CUT.MAKE
sha, data, whole_of, rnd, flat, grey = CUT.sha, CUT.data, CUT.whole_of, CUT.rnd, CUT.flat, CAN.grey
AT, M, PAPER, INK, ROOM, QUALITIES = CUT.AT, CUT.M, CUT.PAPER, CUT.INK, CUT.ROOM, CUT.QUALITIES
RECORD, WORDS, OF = 'dyes-canvas.json', 'dyes-canvas-sheet.json', DYES.RECORD
# PICK (the painter's, rule 24, for this working sheet's script alone; none is a number of the game): HOW THE HORSE OF
# A DYE IS SOUGHT, the seven lines below. game-plan/GAME-PLAN-systems.md l.516 says the Outfitter shows the owned
# dye; the plan is silent on how a dye's picture is laid in the room over the plinth and on a tile, and on any
# canvas. UNDO: this script, its words, its record and its sheet go; dyes.py and its cuts stand without them.
BAND = CAN.BAND                                   # the horse is sought in this lowest share of the first cut's height
COARSE, FAR, FINE = 4, 160, 8                     # coarsely at one COARSE-th of the size within FAR px, then within FINE px
SCALES = [k / 100 for k in range(70, 101, 2)]     # the scales sought coarsely for a Round picture
STEP, AROUND = 1 / 200, 4                         # then finely: AROUND steps of STEP to each side, none over the file's size
WHOLE = 1                                         # a cut at its file's own size


def stop(why):
    raise SystemExit('outfitter dyes canvas: ' + why)


def scaled(p, s):
    """A cut as drawn at a scale (for the search and the sheet alone; no such picture is written)."""
    return p if s == WHOLE else p.resize((max(1, round(p.width * s)), max(1, round(p.height * s))), Image.LANCZOS)


def nearest(first, q, centre, reach, part):
    """How far (px right, px down) q is moved from its right edge and its foot on the first's so that its lower part
    lies nearest over the first's: the least mean difference of the seen pixels' brightness over the lowest BAND of
    the first's own box, sought around `centre` within `reach`, on the pictures at one `part`-th of their size."""
    a = first if part == 1 else first.resize((first.width // part, first.height // part), Image.BOX)
    b = q if part == 1 else q.resize((max(1, q.width // part), max(1, q.height // part)), Image.BOX)
    cx, cy, r = round(centre[0] / part), round(centre[1] / part), reach // part
    pad = max(abs(cx), abs(cy)) + r
    W, H = max(a.width, b.width) + 2 * pad, max(a.height, b.height) + 2 * pad
    band = round(a.height * BAND)

    def on(im):
        g = np.zeros((H, W), np.float32)
        g[H - pad - im.height:H - pad, W - pad - im.width:W - pad] = grey(im)
        return g

    left, right = W - pad - a.width, W - pad                       # the first's own box: one area for every cut and every scale
    ref, g, best = on(a)[H - pad - band:H - pad, left:right], on(b), None
    for dy in range(cy - r, cy + r + 1):
        rows = g[H - pad - band - dy:H - pad - dy]
        for dx in range(cx - r, cx + r + 1):
            e = float(np.abs(ref - rows[:, left - dx:right - dx]).mean())
            if best is None or (e, abs(dx) + abs(dy)) < (best[0], abs(best[1]) + abs(best[2])):
                best = (e, dx, dy)
    return best[0], best[1] * part, best[2] * part


def seek(first, q, fine=True):
    """The least difference of a cut at its scale and the move that gives it: coarsely, then finely."""
    e, dx, dy = nearest(first, q, (0, 0), FAR, COARSE)
    return nearest(first, q, (dx, dy), FINE, 1) if fine else (e, dx, dy)


def scale_of(first, pics):
    """ONE scale for the cuts of one Round picture: where the sum of their least differences is least."""
    def total(s, fine):
        return sum(seek(first, scaled(p, s), fine)[0] for p in pics)

    coarse = min(SCALES, key=lambda s: (total(s, False), -s))
    around = sorted({min(float(WHOLE), round(coarse + k * STEP, 3)) for k in range(-AROUND, AROUND + 1)})
    return min(around, key=lambda s: (total(s, True), -s))


def places(pictures, order, sheet_of):
    """The scale of each Round picture, and where each cut stands at it."""
    first = pictures[order[0]]
    scales = {sheet_of[order[0]]: float(WHOLE)}
    for item in order:
        if sheet_of[item] not in scales:
            scales[sheet_of[item]] = scale_of(first, [pictures[i] for i in order if sheet_of[i] == sheet_of[item]])
    out = {}
    for item in order:
        s = scales[sheet_of[item]]
        q = scaled(pictures[item], s)
        e, dx, dy = (0.0, 0, 0) if item == order[0] else seek(first, q)
        unmoved = nearest(first, pictures[item], (0, 0), 0, 1)[0]
        out[item] = dict(q=q, x=-q.width + dx, y=-q.height + dy, scale=s, sizePx=[q.width, q.height], shiftPx=[dx, dy], difference=rnd(e), differenceUnmoved=rnd(unmoved))
    left, top = min(o['x'] for o in out.values()), min(o['y'] for o in out.values())
    size = [max(o['x'] + o['sizePx'][0] for o in out.values()) - left, max(o['y'] + o['sizePx'][1] for o in out.values()) - top]
    drawn = {i: o['q'] for i, o in out.items()}
    return size, scales, drawn, {i: dict(atPx=[o['x'] - left, o['y'] - top], scale=o['scale'], sizePx=o['sizePx'], shiftPx=o['shiftPx'], difference=o['difference'], differenceUnmoved=o['differenceUnmoved'])
                                 for i, o in out.items()}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--sheet', action='store_true')
    ap.add_argument('--look')
    a = ap.parse_args()
    words, of = data(os.path.join(AT, WORDS)), data(os.path.join(AT, OF))
    order, pictures = of['order'], {}
    for item in order:
        path = os.path.join(HERE, of['cuts'][item]['file'])
        if not os.path.exists(path) or sha(path) != of['cuts'][item]['sha256']:
            stop(f'{path} is not the cut of {OF}')
        pictures[item] = Image.open(path).convert('RGBA')
    size, scales, drawn, at = places(pictures, order, {i: of['cuts'][i]['sheet'] for i in order})
    # PICK (the painter's, rule 24; no number of the game): THE HEAD'S BOX, `head` of dyes-canvas-sheet.json, four shares of
    # the canvas set by hand on the sheet. The plan is silent on what a dye's tile shows of the knight. UNDO: the four
    # shares go from the words, and with them the head of the record and the lower row of tiles on the sheet.
    head = [round(words['head'][0] * size[0]), round(words['head'][1] * size[1]), round(words['head'][2] * size[0]), round(words['head'][3] * size[1])]
    if head[0] < 0 or head[1] < 0 or head[0] + head[2] > size[0] or head[1] + head[3] > size[1]:
        stop(f'the head {head} does not lie in the canvas {size}')

    windows = {}
    for fam, w in of['windows'].items():
        room, tile = w['previewRoomPx'], [0, 0] + w['tileRoomPx']
        c, h = whole_of(room, size), whole_of(tile, head[2:])
        whole = sorted(l['tileScale'] for l in w['laid'].values())
        cs, hs = c[2] / size[0], h[2] / head[2]
        each = sorted(at[i]['scale'] for i in order)
        windows[fam] = dict(windowPx=w['windowPx'], previewRoomPx=room, canvasPx=rnd(c), canvasScale=rnd(cs), cutScale=[rnd(cs * each[0]), rnd(cs * each[-1])],
                            tileRoomPx=w['tileRoomPx'], headPx=rnd(h), headScale=rnd(hs), headCutScale=[rnd(hs * each[0]), rnd(hs * each[-1])], wholeCutScale=[whole[0], whole[-1]])

    out_name = None
    if a.sheet or a.look:
        f_t, f_b, f_s = ImageFont.truetype(MAKE.BOLD, 30), ImageFont.truetype(MAKE.FONT, 18), ImageFont.truetype(MAKE.FONT, 15)
        probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
        families = sorted(windows)
        tile_fill = next(el['fill'] for el in flat(data(DYES.LAYOUT.format(family=families[0]))['elements']) if el['name'].startswith(CUT.TILE_OF) and el.get('fill'))
        ground = tuple(int(tile_fill[i:i + 2], 16) for i in (1, 3, 5))                     # the tile's own fill, as the layout names it
        whole = {}
        for item in order:
            c = Image.new('RGBA', tuple(size), (0, 0, 0, 0))
            c.paste(drawn[item], tuple(at[item]['atPx']))
            whole[item] = c

        def on(room_wh, box, pic):
            im = Image.new('RGB', (round(room_wh[0]), round(room_wh[1])), ground)
            wh = (max(1, round(box[2])), max(1, round(box[3])))
            p = pic if wh == pic.size else pic.resize(wh, Image.LANCZOS)
            im.paste(p, (round(box[0]), round(box[1])), p)
            ImageDraw.Draw(im).rectangle((0, 0, im.width - 1, im.height - 1), outline=ROOM)
            return im

        bands = []
        for fam in families:
            w, was = windows[fam], of['windows'][fam]
            r = w['previewRoomPx']
            pre = [on(r[2:], [w['canvasPx'][0] - r[0], w['canvasPx'][1] - r[1]] + w['canvasPx'][2:], whole[i]) for i in order]
            before = [on(w['tileRoomPx'], was['laid'][i]['tilePx'], pictures[i]) for i in order]
            after = [on(w['tileRoomPx'], w['headPx'], whole[i].crop((head[0], head[1], head[0] + head[2], head[1] + head[3]))) for i in order]
            text = (f'{fam}, {int(w["windowPx"][0])}x{int(w["windowPx"][1])}, AT 100 PERCENT of the window\'s pixels. THE ROOM OVER THE PLINTH {round(r[2])}x{round(r[3])} px: '
                    f'the canvas drawn at {w["canvasScale"]:.2f} of its pixels, a cut at {w["cutScale"][0]:.2f} to {w["cutScale"][1]:.2f} of its file. THE TILE\'S PICTURE {round(w["tileRoomPx"][0])}x{round(w["tileRoomPx"][1])} px, '
                    f'upper row the whole cut as on the third piece\'s sheet ({w["wholeCutScale"][0]:.2f} to {w["wholeCutScale"][1]:.2f} of its file), lower row the head (a cut at {w["headCutScale"][0]:.2f} to {w["headCutScale"][1]:.2f} of its file).')
            bands.append((text, pre, before, after))
        per = words['aRow']
        stack = np.mean([np.asarray(Image.alpha_composite(Image.new('RGBA', tuple(size), ground + (255,)), whole[i]).convert('RGB')).astype(np.float32) for i in order], axis=0)
        over = Image.fromarray(stack.round().astype(np.uint8), 'RGB')
        boxed = Image.alpha_composite(Image.new('RGBA', tuple(size), ground + (255,)), whole[order[0]]).convert('RGB')
        ImageDraw.Draw(boxed).rectangle((head[0], head[1], head[0] + head[2] - 1, head[1] + head[3] - 1), outline=ROOM, width=2)
        ends = [over, boxed]
        W = max(max(sum(im.width for im in pre[k:k + per]) + M * (min(per, len(pre) - k) + 1) for k in range(0, len(pre), per)) for _, pre, _, _ in bands)
        W = max(W, sum(im.width for im in ends) + M * (len(ends) + 1), max(sum(im.width for im in after) + M * (len(after) + 1) for _, _, _, after in bands))
        moved = ', '.join(f'{of["cuts"][i]["name"]} {at[i]["shiftPx"][0]:+d} {at[i]["shiftPx"][1]:+d}' for i in order)
        auto = (f'MEASURED by dyes-canvas.py: the canvas {size[0]}x{size[1]} px holds the {len(order)} cuts. The scale of each Round picture\'s cuts: ' + ', '.join(f'{k} {v:g}' for k, v in scales.items())
                + f'. Moved from the right edge and the foot of {of["cuts"][order[0]]["name"]} to the horse, px right and down: {moved}. The mean difference to the first dye\'s horse, at the file\'s size unmoved and as laid: '
                + ', '.join(f'{of["cuts"][i]["name"]} {at[i]["differenceUnmoved"]:.1f} and {at[i]["difference"]:.1f}' for i in order[1:])
                + f'. The head: the box {head[2]}x{head[3]} px at {head[0]}, {head[1]} of the canvas, the same for every dye. '
                'Yellow edge: the room. The ground is the tile\'s own fill of the layout; the plinth, the plates and the words of the page are not drawn.')
        heads = [(f_t, words['title']), (f_b, MAKE.STATUS), (f_b, words['says']), (f_s, auto), (f_b, 'WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md): ' + words['faults'])]
        lines = [(fo, l) for fo, tx in heads for l in MAKE.wrap(probe, tx, fo, W - 2 * M)]
        LABEL = 2 * 18 + 6
        H = sum(fo.size + 7 for fo, _ in lines) + M
        for text, pre, before, after in bands:
            H += LABEL + sum(max(im.height for im in pre[k:k + per]) + M for k in range(0, len(pre), per)) + before[0].height + M + after[0].height + M
        H += LABEL + max(im.height for im in ends) + M
        sheet = Image.new('RGB', (W, H), PAPER)
        pen = ImageDraw.Draw(sheet)
        y = M // 2
        for fo, l in lines:
            pen.text((M, y), l, font=fo, fill=INK); y += fo.size + 7
        y += M // 2
        for text, pre, before, after in bands:
            for i, l in enumerate(MAKE.wrap(probe, text, f_s, W - 2 * M)[:2]):
                pen.text((M, y + i * 18), l, font=f_s, fill=INK)
            y += LABEL
            for k in range(0, len(pre), per):
                x = M
                for im in pre[k:k + per]:
                    sheet.paste(im, (x, y)); x += im.width + M
                y += max(im.height for im in pre[k:k + per]) + M
            for row in (before, after):
                x = M
                for im in row:
                    sheet.paste(im, (x, y)); x += im.width + M
                y += row[0].height + M
        for i, l in enumerate(MAKE.wrap(probe, words['ends'], f_s, W - 2 * M)[:2]):
            pen.text((M, y + i * 18), l, font=f_s, fill=INK)
        y += LABEL
        x = M
        for im in ends:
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
        print(json.dumps(dict(size=size, head=head, scales=scales, at={i: [at[i]['scale'], at[i]['shiftPx'], at[i]['differenceUnmoved'], at[i]['difference']] for i in order},
                              windows={f: [w['canvasScale'], w['cutScale'], w['headScale'], w['headCutScale'], w['wholeCutScale']] for f, w in windows.items()})))
        return
    if not a.sheet:
        sheet_rec = json.load(open(os.path.join(HERE, RECORD))).get('sheet') if os.path.exists(os.path.join(HERE, RECORD)) else None
    record = dict(
        what='The Outfitter\'s dyes, fourth piece: the cuts of the third piece on one canvas, each at the one scale of its Round picture and at one place, the horse at one size and one place under every dye, and one box of that canvas, the helm and the shoulders, for a tile.',
        row='O1723',
        status='A WORKING LAYING ON A WORKING SHEET, NOT APPROVED. The cuts are those of dyes.json, no pixel changed and no scaled picture written; the scale of a Round picture\'s cuts, where each stands on the canvas and the head\'s box are the painter\'s picks.',
        takes=0,
        bound='nowhere: neither the kit\'s register nor the menus\' pack names a cut; no canvas picture and no head picture is written',
        pack='none: the script lays nothing in a pack and writes nothing under public/',
        of=dict(file=OF, sha256=sha(os.path.join(HERE, OF))),
        rules=dict(whole='src/ui/art-fill.ts wholeOf over src/ui/art-size.ts artSize',
                   scale=f'dyes-canvas.py scale_of: the cuts of the first dye\'s Round picture at their files\' size; for another Round picture the one scale at which the sum over its cuts of the least difference is least, sought over the scales named here and then by steps of {rnd(STEP)}, {AROUND} to each side, none over the file\'s size',
                   place=f'dyes-canvas.py nearest: the right edge and the foot on the first dye\'s, then moved whole to the least mean difference of the seen pixels\' brightness over the lowest {rnd(BAND)} of the first cut\'s own box, sought at one {COARSE}th of the size within {FAR} px each way and then at the size within {FINE} px of that place',
                   bandOfFirst=rnd(BAND), coarse=COARSE, farPx=FAR, finePx=FINE, scales=SCALES, stepOfScale=rnd(STEP), stepsAround=AROUND),
        first=order[0],
        order=order,
        scaleOf=scales,
        canvasPx=size,
        at=at,
        head=dict(share=words['head'], boxPx=head),
        windows=windows,
        sheet=sheet_rec,
    )
    with open(os.path.join(HERE, RECORD), 'w') as fh:
        json.dump(record, fh, indent=1)
        fh.write('\n')
    print(f'{RECORD} written: canvas {size[0]}x{size[1]}, scales {scales}, head {head}' + (f'; the sheet {out_name}, {sheet_rec["bytes"]} B at quality {sheet_rec["quality"]}' if a.sheet else ''))


if __name__ == '__main__':
    main()
