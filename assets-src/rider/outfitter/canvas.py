#!/usr/bin/env python3
"""THE OUTFITTER'S ARMOURS, SECOND PIECE: THE NINE CUTS ON ONE CANVAS, so that the horse keeps its size and its place
from one armour to the next, and ONE BOX OF THAT CANVAS, the helm and the shoulders, for a tile. A WORKING SHEET, NOT
APPROVED (the mapper's row O1723; the painter's own picks to the faults of the first sheet: "flicker or pop between
armours" and "one thing reads as another on the computer's tile").

Run: python3 assets-src/rider/outfitter/canvas.py                    (the record canvas.json)
     python3 assets-src/rider/outfitter/canvas.py --sheet            (and the sheet, written once)
     python3 assets-src/rider/outfitter/canvas.py --look <file.jpg>  (the sheet to a scratch file alone)

WHAT IT READS: the cuts of cut.py and their record (cuts/, cuts.json: each cut is taken only when its sha256 is the
record's) and the words canvas-sheet.json. It needs no Round picture.

WHAT IT DOES: it reads, and changes nothing of the game; it writes no picture but the sheet. The nine figures are one
horse in one gallop under nine riders (the Round pictures draw it so). Each cut is first set with its right edge and
its foot on those of the first armour (the lance's point and the lowest hoof), then MOVED WHOLE to where its lower
part, the horse, lies nearest over the first armour's: the least mean difference of the seen pixels' brightness over
the lowest BAND of the first cut's height, sought within REACH px each way. Nothing is scaled and no pixel is changed:
a cut has a place on the canvas, no more. The canvas is the least box that holds all nine at their places.

THE HEAD is one box of the canvas, the same for all nine, set by hand in canvas-sheet.json (`head`, shares of the
canvas: a PICK): the helm, its crest and the shoulders of every one of the nine.

LAID as the game lays a picture whole (src/ui/art-fill.ts `wholeOf`; ../won-mount/stage.py `whole_of`): the canvas in
the room over the plinth, the head in the tile's picture, in the four windows; the rooms are those of cuts.json, which
tests/world/rider/outfitter-cuts.test.ts holds against the layouts. tests/world/rider/outfitter-canvas.test.ts holds
this record.

WHAT IT DOES NOT DO: it writes no canvas picture and no head picture (the record names where each cut stands; the
menus' pack is the sheets' builder's), binds nothing, removes no file.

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


CUT = load('outfitter_cut', os.path.join(HERE, 'cut.py'))        # the first piece: its paths, its colours, what a seen pixel is
STAGE, MAKE = CUT.STAGE, CUT.MAKE
sha, data, whole_of, rnd, flat = CUT.sha, CUT.data, CUT.whole_of, CUT.rnd, CUT.flat
AT, SEEN, M, PAPER, INK, ROOM = CUT.AT, CUT.SEEN, CUT.M, CUT.PAPER, CUT.INK, CUT.ROOM
RECORD, WORDS, OF = 'canvas.json', 'canvas-sheet.json', CUT.RECORD
# THE SCRIPT'S OWN (PICKS, none a number of the game): the horse is sought in the lowest BAND of the first cut's
# height, within REACH px each way; the sheet's qualities
BAND, REACH = 1 / 2, 40
QUALITIES = CUT.QUALITIES


def stop(why):
    raise SystemExit('outfitter canvas: ' + why)


def grey(im):
    """The brightness of a cut's seen pixels, nothing where none is seen."""
    px = np.asarray(im).astype(np.float32)
    return px[..., :3].mean(-1) * (px[..., 3] >= SEEN)


def places(pictures, order):
    """Where each cut stands, its right edge and its foot first on the first armour's, then moved to the horse."""
    first = pictures[order[0]]
    W, H = max(p.width for p in pictures.values()) + 2 * REACH, max(p.height for p in pictures.values()) + 2 * REACH
    band = round(first.height * BAND)

    def on(p):
        g = np.zeros((H, W), np.float32)
        g[H - REACH - p.height:H - REACH, W - REACH - p.width:W - REACH] = grey(p)
        return g

    ref = on(first)[H - REACH - band:H - REACH, REACH:W - REACH]
    out = {}
    for item in order:
        g, best = on(pictures[item]), None
        for dy in range(-REACH, REACH + 1):
            rows = g[H - REACH - band - dy:H - REACH - dy]
            for dx in range(-REACH, REACH + 1):
                e = float(np.abs(ref - rows[:, REACH - dx:W - REACH - dx]).mean())
                if best is None or (e, abs(dx) + abs(dy)) < (best[0], abs(best[1]) + abs(best[2])):
                    best = (e, dx, dy)
        unmoved = float(np.abs(ref - g[H - REACH - band:H - REACH, REACH:W - REACH]).mean())
        p = pictures[item]
        out[item] = dict(x=-p.width + best[1], y=-p.height + best[2], shiftPx=[best[1], best[2]], difference=rnd(best[0]), differenceUnmoved=rnd(unmoved))
    left, top = min(o['x'] for o in out.values()), min(o['y'] for o in out.values())
    size = [max(o['x'] + pictures[i].width for i, o in out.items()) - left, max(o['y'] + pictures[i].height for i, o in out.items()) - top]
    return size, {i: dict(atPx=[o['x'] - left, o['y'] - top], shiftPx=o['shiftPx'], difference=o['difference'], differenceUnmoved=o['differenceUnmoved']) for i, o in out.items()}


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
    size, at = places(pictures, order)
    head = [round(words['head'][0] * size[0]), round(words['head'][1] * size[1]), round(words['head'][2] * size[0]), round(words['head'][3] * size[1])]
    if head[0] < 0 or head[1] < 0 or head[0] + head[2] > size[0] or head[1] + head[3] > size[1]:
        stop(f'the head {head} does not lie in the canvas {size}')

    windows = {}
    for fam, w in of['windows'].items():
        room, tile = w['previewRoomPx'], [0, 0] + w['tileRoomPx']
        c, h = whole_of(room, size), whole_of(tile, head[2:])
        whole = sorted(l['tileScale'] for l in w['laid'].values())
        windows[fam] = dict(windowPx=w['windowPx'], previewRoomPx=room, canvasPx=rnd(c), canvasScale=rnd(c[2] / size[0]),
                            tileRoomPx=w['tileRoomPx'], headPx=rnd(h), headScale=rnd(h[2] / head[2]), wholeCutScale=[whole[0], whole[-1]])

    out_name = None
    if a.sheet or a.look:
        f_t, f_b, f_s = ImageFont.truetype(MAKE.BOLD, 30), ImageFont.truetype(MAKE.FONT, 18), ImageFont.truetype(MAKE.FONT, 15)
        probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
        families = sorted(windows)
        tile_fill = next(el['fill'] for el in flat(data(CUT.LAYOUT.format(family=families[0]))['elements']) if el['name'].startswith(CUT.TILE_OF) and el.get('fill'))
        ground = tuple(int(tile_fill[i:i + 2], 16) for i in (1, 3, 5))                     # the tile's own fill, as the layout names it
        whole = {}
        for item in order:
            c = Image.new('RGBA', tuple(size), (0, 0, 0, 0))
            c.paste(pictures[item], tuple(at[item]['atPx']))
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
                    f'the canvas drawn at {w["canvasScale"]:.2f} of its pixels, every armour alike. THE TILE\'S PICTURE {round(w["tileRoomPx"][0])}x{round(w["tileRoomPx"][1])} px, '
                    f'upper row the whole cut as on the first sheet ({w["wholeCutScale"][0]:.2f} to {w["wholeCutScale"][1]:.2f} of its file), lower row the head ({w["headScale"]:.2f}).')
            bands.append((text, pre, before, after))
        per = words['aRow']
        stack = np.mean([np.asarray(Image.alpha_composite(Image.new('RGBA', tuple(size), ground + (255,)), whole[i]).convert('RGB')).astype(np.float32) for i in order], axis=0)
        over = Image.fromarray(stack.round().astype(np.uint8), 'RGB')
        boxed = Image.alpha_composite(Image.new('RGBA', tuple(size), ground + (255,)), whole[order[0]]).convert('RGB')
        ImageDraw.Draw(boxed).rectangle((head[0], head[1], head[0] + head[2] - 1, head[1] + head[3] - 1), outline=ROOM, width=2)
        ends = [over, boxed]
        W = max(max(sum(im.width for im in pre[k:k + per]) + M * (min(per, len(pre) - k) + 1) for k in range(0, len(pre), per)) for _, pre, _, _ in bands)
        W = max(W, sum(im.width for im in ends) + M * (len(ends) + 1))
        moved = ', '.join(f'{of["cuts"][i]["name"]} {at[i]["shiftPx"][0]:+d} {at[i]["shiftPx"][1]:+d}' for i in order)
        auto = (f'MEASURED by canvas.py: the canvas {size[0]}x{size[1]} px holds the {len(order)} cuts, none scaled. Moved from the right edge and the foot of {of["cuts"][order[0]]["name"]} '
                f'to the horse, px right and down: {moved}. The head: the box {head[2]}x{head[3]} px at {head[0]}, {head[1]} of the canvas, the same for every armour. '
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
        print(json.dumps(dict(size=size, head=head, at={i: at[i]['shiftPx'] for i in order}, windows={f: [w['canvasScale'], w['headScale'], w['wholeCutScale']] for f, w in windows.items()})))
        return
    if not a.sheet:
        sheet_rec = json.load(open(os.path.join(HERE, RECORD))).get('sheet') if os.path.exists(os.path.join(HERE, RECORD)) else None
    record = dict(
        what='The Outfitter\'s armours, second piece: the cuts of the first piece on one canvas, the horse at one size and one place under every armour, and one box of that canvas, the helm and the shoulders, for a tile.',
        row='O1723',
        status='A WORKING LAYING ON A WORKING SHEET, NOT APPROVED. The cuts are those of cuts.json, no pixel changed; where each stands on the canvas and the head\'s box are the painter\'s picks.',
        takes=0,
        bound='nowhere: neither the kit\'s register nor the menus\' pack names a cut; no canvas picture and no head picture is written',
        pack='none: the script lays nothing in a pack and writes nothing under public/',
        of=dict(file=OF, sha256=sha(os.path.join(HERE, OF))),
        rules=dict(whole='src/ui/art-fill.ts wholeOf over src/ui/art-size.ts artSize',
                   place=f'canvas.py places: the right edge and the foot on the first armour\'s, then moved whole to the least mean difference of the seen pixels\' brightness over the lowest {rnd(BAND)} of the first cut\'s height, within {REACH} px each way',
                   bandOfFirst=rnd(BAND), reachPx=REACH),
        first=order[0],
        order=order,
        canvasPx=size,
        at=at,
        head=dict(share=words['head'], boxPx=head),
        windows=windows,
        sheet=sheet_rec,
    )
    with open(os.path.join(HERE, RECORD), 'w') as fh:
        json.dump(record, fh, indent=1)
        fh.write('\n')
    print(f'{RECORD} written: canvas {size[0]}x{size[1]}, head {head}' + (f'; the sheet {out_name}, {sheet_rec["bytes"]} B at quality {sheet_rec["quality"]}' if a.sheet else ''))


if __name__ == '__main__':
    main()
