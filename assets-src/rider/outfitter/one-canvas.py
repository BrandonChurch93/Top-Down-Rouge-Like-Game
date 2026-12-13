#!/usr/bin/env python3
"""THE OUTFITTER, FIFTH PIECE OF ROW O1723: THE ARMOURS' CANVAS AND THE DYES' CANVAS AS ONE, so that the horse keeps
its size and its place when the player turns from the armours' tab to the dyes' tab, and ONE RECORD names for each of
the cuts its file, its place and its scale. A WORKING LAYING ON A WORKING SHEET, NOT APPROVED (the mapper's row O1723;
the painter's own pick, rule 24).

Run: python3 assets-src/rider/outfitter/one-canvas.py                    (the record one-canvas.json)
     python3 assets-src/rider/outfitter/one-canvas.py --sheet            (and the sheet, written once)
     python3 assets-src/rider/outfitter/one-canvas.py --look <file.jpg>  (the sheet to a scratch file alone)

WHAT IT READS: the two canvases as their records lay them (canvas.json of canvas.py, the armours of cuts.json;
dyes-canvas.json of dyes-canvas.py, the dyes of dyes.json), the cuts themselves (each taken only when its sha256 is
its record's) and the words one-canvas-sheet.json. It needs no Round picture.

WHY: each of the two canvases is the least box of its own cuts, and each is laid whole in its tab's room. The two
boxes are not one size, so the same horse is drawn at two sizes and in two places in the two tabs.

WHAT IT DOES: it reads, and changes nothing of the game; it writes no picture but the sheet. It sets nothing anew
inside a canvas: the armours stand to one another as canvas.json says, the dyes as dyes-canvas.json says. It seeks
ONE scale and ONE place for the dyes' canvas whole against the armours' canvas, by dyes-canvas.py's own rule and
numbers (`scale_of`, `seek`): the scale and the move at which the horse of the first dye lies nearest over the horse
of the first armour. The one canvas is the least box that holds both. The two heads are the two pieces' boxes, moved
with their canvases; none is set anew.
No pixel of a cut is changed and no scaled picture is written: a cut has a place and a scale on the canvas, no more.

LAID as the game lays a picture whole (src/ui/art-fill.ts `wholeOf`; ../won-mount/stage.py `whole_of`): the one
canvas in the room over the plinth of each tab, in the four windows; the rooms are those of cuts.json and dyes.json,
which tests/world/rider/outfitter-cuts.test.ts and outfitter-dyes.test.ts hold against the layouts.
MEASURED for each window, before (the two canvases, each in its own tab) and as laid (the one canvas in both): how
many times as large the horse is drawn in the dyes' tab as in the armours' tab (`horseRatio`), and how far one point
of the horse, the right edge and the foot of the first armour, steps in the window's pixels from the armours' tab to
the dyes' tab (`stepPx`). What is left as laid is the two rooms' own: the layouts do not give the two tabs one room.
tests/world/rider/outfitter-one-canvas.test.ts holds this record.

WHAT IT DOES NOT DO: it writes no canvas picture and no head picture, binds nothing, removes no file; the menus'
pack is the sheets' builder's and the layouts are the screens' app builder's.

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


# PICK (the painter's, rule 24, for this working sheet's script alone; no number of the game): THE TWO CANVASES ARE
# LAID AS ONE by the fourth piece's rule and its numbers, read from dyes-canvas.py and typed nowhere here.
# game-plan/GAME-PLAN-systems.md l.516 says the Outfitter shows the owned armour and the owned dye; the plan is silent
# on how their pictures stand to one another in the room over the plinth. UNDO: this script, its words, its record
# and its sheet go; the two canvases stand without them.
DC = load('outfitter_dyes_canvas', os.path.join(HERE, 'dyes-canvas.py'))    # the fourth piece: its search and its numbers
CAN, CUT, DYES, MAKE = DC.CAN, DC.CUT, DC.DYES, DC.MAKE
sha, data, whole_of, rnd, flat = DC.sha, DC.data, DC.whole_of, DC.rnd, DC.flat
M, PAPER, INK, ROOM, QUALITIES, WHOLE = DC.M, DC.PAPER, DC.INK, DC.ROOM, DC.QUALITIES, DC.WHOLE
RECORD, WORDS = 'one-canvas.json', 'one-canvas-sheet.json'
TABS = ('armours', 'dyes')                                   # the order of the record: the armours' tab, then the dyes'
CANVAS = {'armours': CAN.RECORD, 'dyes': DC.RECORD}          # each tab's canvas, as its record lays it
OTHER = (120, 200, 255)                                      # the sheet's second room edge, the dyes' tab's


def stop(why):
    raise SystemExit('outfitter one canvas: ' + why)


def read():
    """The two canvases, their cuts' records and the cuts, each proven by its sha256."""
    can, cuts, pics = {}, {}, {}
    for tab in TABS:
        can[tab] = data(os.path.join(HERE, CANVAS[tab]))
        cuts[tab] = data(os.path.join(HERE, can[tab]['of']['file']))
        if sha(os.path.join(HERE, can[tab]['of']['file'])) != can[tab]['of']['sha256']:
            stop(f'{CANVAS[tab]} is not of {can[tab]["of"]["file"]} as that lies')
        if can[tab]['order'] != cuts[tab]['order']:
            stop(f'{CANVAS[tab]} does not hold the cuts of {can[tab]["of"]["file"]} in their order')
        for item in can[tab]['order']:
            path = os.path.join(HERE, cuts[tab]['cuts'][item]['file'])
            if not os.path.exists(path) or sha(path) != cuts[tab]['cuts'][item]['sha256']:
                stop(f'{path} is not the cut of its record')
            pics[item] = Image.open(path).convert('RGBA')
    return can, cuts, pics


def corner(place, size):
    """The right edge and the foot of a box."""
    return [place[0] + size[0], place[1] + size[1]]


def laid(can, cuts, pics):
    """The scale and the place of the dyes' canvas against the armours', and every cut on the one canvas."""
    a, d = can['armours'], can['dyes']
    fa, fd = pics[a['first']], pics[d['first']]
    if a['at'][a['first']].get('scale', WHOLE) != WHOLE or d['at'][d['first']].get('scale', WHOLE) != WHOLE:
        stop('a first cut does not stand at its file\'s size on its canvas')
    s = DC.scale_of(fa, [fd])
    e, dx, dy = DC.seek(fa, DC.scaled(fd, s))
    unmoved = DC.nearest(fa, fd, (0, 0), 0, 1)[0]
    ra = corner(a['at'][a['first']]['atPx'], list(fa.size))        # the right edge and the foot of the first armour, on the armours' canvas
    rd = corner(d['at'][d['first']]['atPx'], list(fd.size))        # of the first dye, on the dyes' canvas
    move = {'armours': [0, 0], 'dyes': [ra[0] + dx - round(s * rd[0]), ra[1] + dy - round(s * rd[1])]}
    scale = {'armours': float(WHOLE), 'dyes': s}
    out = {}
    for tab in TABS:
        for item in can[tab]['order']:
            p, px = can[tab]['at'][item], cuts[tab]['cuts'][item]['px']
            was = p.get('sizePx', px)                               # the armours' canvas names no scale: each cut at its file's size
            k = rnd(p.get('scale', WHOLE) * scale[tab])
            size = list(was) if scale[tab] == WHOLE else [max(1, round(px[0] * k)), max(1, round(px[1] * k))]
            c = corner(p['atPx'], was)
            c = [move[tab][0] + round(scale[tab] * c[0]), move[tab][1] + round(scale[tab] * c[1])]
            out[item] = dict(tab=tab, file=cuts[tab]['cuts'][item]['file'], sha256=cuts[tab]['cuts'][item]['sha256'], x=c[0] - size[0], y=c[1] - size[1], scale=k, sizePx=size)
    left, top = min(o['x'] for o in out.values()), min(o['y'] for o in out.values())
    size = [max(o['x'] + o['sizePx'][0] for o in out.values()) - left, max(o['y'] + o['sizePx'][1] for o in out.values()) - top]
    at = {i: dict(tab=o['tab'], file=o['file'], sha256=o['sha256'], atPx=[o['x'] - left, o['y'] - top], scale=o['scale'], sizePx=o['sizePx']) for i, o in out.items()}
    tabs = {}
    for tab in TABS:
        h, k = can[tab]['head']['boxPx'], scale[tab]
        at_tab = [move[tab][0] - left, move[tab][1] - top]
        tabs[tab] = dict(canvas=CANVAS[tab], first=can[tab]['first'], atPx=at_tab, scale=k, wasPx=can[tab]['canvasPx'],
                         headPx=[at_tab[0] + round(k * h[0]), at_tab[1] + round(k * h[1]), round(k * h[2]), round(k * h[3])])
    point = corner(at[a['first']]['atPx'], at[a['first']]['sizePx'])                           # one point of the horse, on the one canvas
    was_point = {'armours': ra, 'dyes': [(ra[0] - move['dyes'][0]) / s, (ra[1] - move['dyes'][1]) / s]}   # the same point on each canvas of its own
    return dict(scale=s, shiftPx=[dx, dy], difference=rnd(e), differenceUnmoved=rnd(unmoved)), size, at, tabs, point, was_point


def windows_of(can, cuts, size, at, tabs, point, was_point):
    """The one canvas in each tab's room, and what the horse does from tab to tab, before and as laid."""
    fams = sorted(cuts['armours']['windows'])
    if fams != sorted(cuts['dyes']['windows']):
        stop('the two pieces do not hold the same windows')
    out = {}
    for fam in fams:
        w, now, was = dict(windowPx=cuts['armours']['windows'][fam]['windowPx']), {}, {}
        for tab in TABS:
            room = cuts[tab]['windows'][fam]['previewRoomPx']
            c, b = whole_of(room, size), whole_of(room, can[tab]['canvasPx'])
            cs, bs = c[2] / size[0], b[2] / can[tab]['canvasPx'][0]
            each = sorted(at[i]['scale'] for i in can[tab]['order'])
            now[tab], was[tab] = (c, cs), (b, bs)
            w[tab] = dict(previewRoomPx=room, canvasPx=rnd(c), canvasScale=rnd(cs), cutScale=[rnd(cs * each[0]), rnd(cs * each[-1])], wasCanvasPx=rnd(b), wasCanvasScale=rnd(bs))
        stand = {t: [now[t][0][k] + point[k] * now[t][1] for k in (0, 1)] for t in TABS}
        stood = {t: [was[t][0][k] + was_point[t][k] * was[t][1] for k in (0, 1)] for t in TABS}
        w['horseRatioBefore'] = rnd(was['dyes'][1] / (tabs['dyes']['scale'] * was['armours'][1]))
        w['horseRatio'] = rnd(now['dyes'][1] / now['armours'][1])
        w['stepBeforePx'] = rnd([stood['dyes'][k] - stood['armours'][k] for k in (0, 1)])
        w['stepPx'] = rnd([stand['dyes'][k] - stand['armours'][k] for k in (0, 1)])
        w['roomsDifferPx'] = rnd([w['dyes']['previewRoomPx'][k] - w['armours']['previewRoomPx'][k] for k in range(4)])
        out[fam] = w
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--sheet', action='store_true')
    ap.add_argument('--look')
    a = ap.parse_args()
    words = data(os.path.join(HERE, WORDS))
    can, cuts, pics = read()
    found, size, at, tabs, point, was_point = laid(can, cuts, pics)
    for tab in TABS:
        h = tabs[tab]['headPx']
        if h[0] < 0 or h[1] < 0 or h[0] + h[2] > size[0] or h[1] + h[3] > size[1]:
            stop(f'the head of the {tab} {h} does not lie in the canvas {size}')
    windows = windows_of(can, cuts, size, at, tabs, point, was_point)
    order = [i for tab in TABS for i in can[tab]['order']]

    out_name = None
    if a.sheet or a.look:
        f_t, f_b, f_s = ImageFont.truetype(MAKE.BOLD, 30), ImageFont.truetype(MAKE.FONT, 18), ImageFont.truetype(MAKE.FONT, 15)
        probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
        families = sorted(windows)
        tile_fill = next(el['fill'] for el in flat(data(DYES.LAYOUT.format(family=families[0]))['elements']) if el['name'].startswith(CUT.TILE_OF) and el.get('fill'))
        ground = tuple(int(tile_fill[i:i + 2], 16) for i in (1, 3, 5))                     # the tile's own fill, as the layout names it
        edge = {'armours': ROOM, 'dyes': OTHER}
        first = {tab: can[tab]['first'] for tab in TABS}

        def frame_of(w):
            """The least whole-pixel box of the window that holds both rooms, a little wider."""
            rooms = [w[t]['previewRoomPx'] for t in TABS]
            x0, y0 = int(min(r[0] for r in rooms)) - M // 2, int(min(r[1] for r in rooms)) - M // 2
            x1, y1 = int(max(r[0] + r[2] for r in rooms)) + 1 + M // 2, int(max(r[1] + r[3] for r in rooms)) + 1 + M // 2
            return x0, y0, x1 - x0, y1 - y0

        def drawn(fr, pic, x, y, k):
            """A cut in the window's pixels at a place and a scale, on the ground, cropped to the frame."""
            im = Image.new('RGB', (fr[2], fr[3]), ground)
            wh = (max(1, round(pic.width * k)), max(1, round(pic.height * k)))
            p = pic if wh == pic.size else pic.resize(wh, Image.LANCZOS)
            im.paste(p, (round(x - fr[0]), round(y - fr[1])), p)
            return im

        def edged(im, fr, w, which):
            pen = ImageDraw.Draw(im)
            for t in which:
                r = w[t]['previewRoomPx']
                pen.rectangle((round(r[0] - fr[0]), round(r[1] - fr[1]), round(r[0] + r[2] - fr[0]) - 1, round(r[1] + r[3] - fr[1]) - 1), outline=edge[t])
            return im

        def mean(ims):
            return Image.fromarray(np.mean([np.asarray(i).astype(np.float32) for i in ims], axis=0).round().astype(np.uint8), 'RGB')

        bands = []
        for fam in families:
            w, fr = windows[fam], frame_of(windows[fam])
            now, was = {}, {}
            for t in TABS:
                i, c = first[t], w[t]
                now[t] = drawn(fr, pics[i], c['canvasPx'][0] + at[i]['atPx'][0] * c['canvasScale'], c['canvasPx'][1] + at[i]['atPx'][1] * c['canvasScale'], c['canvasScale'] * at[i]['scale'])
                p = can[t]['at'][i]
                was[t] = drawn(fr, pics[i], c['wasCanvasPx'][0] + p['atPx'][0] * c['wasCanvasScale'], c['wasCanvasPx'][1] + p['atPx'][1] * c['wasCanvasScale'], c['wasCanvasScale'] * p.get('scale', WHOLE))
            row = [edged(now['armours'], fr, w, ('armours',)), edged(now['dyes'], fr, w, ('dyes',)), edged(mean([was[t] for t in TABS]), fr, w, TABS), edged(mean([now[t] for t in TABS]), fr, w, TABS)]
            text = (f'{fam}, {int(w["windowPx"][0])}x{int(w["windowPx"][1])}, AT 100 PERCENT of the window\'s pixels, one place of the window in all four pictures. '
                    f'1 THE ARMOURS\' TAB AS LAID, the first armour (yellow: its room). 2 THE DYES\' TAB AS LAID, the first dye (blue: its room). '
                    f'3 BEFORE, the two tabs laid over one another: the horse {w["horseRatioBefore"]:.3f} times as large in the dyes\' tab, stepping {w["stepBeforePx"][0]:+.1f} px right and {w["stepBeforePx"][1]:+.1f} px down. '
                    f'4 AS LAID, the two over one another: {w["horseRatio"]:.3f} times, {w["stepPx"][0]:+.1f} and {w["stepPx"][1]:+.1f} px; '
                    f'the rooms themselves differ by {w["roomsDifferPx"][0]:+g}, {w["roomsDifferPx"][1]:+g} px in place and {w["roomsDifferPx"][2]:+g}, {w["roomsDifferPx"][3]:+g} px in size.')
            bands.append((text, row))
        whole = {}
        for item in order:
            c = Image.new('RGBA', tuple(size), (0, 0, 0, 0))
            c.paste(DC.scaled(pics[item], at[item]['scale']), tuple(at[item]['atPx']))
            whole[item] = Image.alpha_composite(Image.new('RGBA', tuple(size), ground + (255,)), c).convert('RGB')
        over = mean([whole[i] for i in order])
        boxed = whole[first['armours']].copy()
        for t in TABS:
            h = tabs[t]['headPx']
            ImageDraw.Draw(boxed).rectangle((h[0], h[1], h[0] + h[2] - 1, h[1] + h[3] - 1), outline=edge[t], width=2)
        ends = [over, boxed]
        W = max(max(sum(im.width for im in row) + M * (len(row) + 1) for _, row in bands), sum(im.width for im in ends) + M * (len(ends) + 1))
        auto = (f'MEASURED by one-canvas.py: the one canvas {size[0]}x{size[1]} px holds the {len(order)} cuts ({", ".join(str(len(can[t]["order"])) + " " + t for t in TABS)}); '
                f'the armours\' canvas was {can["armours"]["canvasPx"][0]}x{can["armours"]["canvasPx"][1]} px, the dyes\' {can["dyes"]["canvasPx"][0]}x{can["dyes"]["canvasPx"][1]} px. '
                f'The dyes\' canvas stands at scale {found["scale"]:g}, moved {found["shiftPx"][0]:+d} px right and {found["shiftPx"][1]:+d} px down from the right edge and the foot of the first armour: '
                f'the mean difference of the first dye\'s horse to the first armour\'s {found["differenceUnmoved"]:.1f} unmoved and {found["difference"]:.1f} as laid. '
                'The ground is the tile\'s own fill of the layout; the plinth, the plates and the words of the page are not drawn.')
        heads = [(f_t, words['title']), (f_b, MAKE.STATUS), (f_b, words['says']), (f_s, auto), (f_b, 'WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md): ' + words['faults'])]
        lines = [(fo, l) for fo, tx in heads for l in MAKE.wrap(probe, tx, fo, W - 2 * M)]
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
        else:
            out_name = f'Dusk Knight - {words["file"]} - {sheet.width}x{sheet.height}.jpg'
            out = os.path.join(HERE, '..', 'proof', out_name)
            was_rec = json.load(open(os.path.join(HERE, RECORD))).get('sheet') if os.path.exists(os.path.join(HERE, RECORD)) else None
            if was_rec is not None and was_rec['file'] != '../proof/' + out_name and os.path.exists(os.path.normpath(os.path.join(HERE, was_rec['file']))):
                stop(f'a sheet of another name lies there ({was_rec["file"]}): this script takes no file away')
            for q in QUALITIES:
                sheet.save(out, quality=q)
                if os.path.getsize(out) < MAKE.MOST:
                    break
            else:
                stop(f'the sheet is {os.path.getsize(out)} B at the least quality tried')
            sheet_rec = dict(file='../proof/' + out_name, bytes=os.path.getsize(out), sha256=sha(out), quality=q)
    if a.look:
        print(json.dumps(dict(size=size, found=found, tabs=tabs, windows={f: [w['horseRatioBefore'], w['horseRatio'], w['stepBeforePx'], w['stepPx'], w['roomsDifferPx'], w['armours']['canvasScale'], w['dyes']['canvasScale']] for f, w in windows.items()})))
        return
    if not a.sheet:
        sheet_rec = json.load(open(os.path.join(HERE, RECORD))).get('sheet') if os.path.exists(os.path.join(HERE, RECORD)) else None
    record = dict(
        what='The Outfitter, fifth piece: the armours\' canvas of the second piece and the dyes\' canvas of the fourth as one canvas, the horse at one size and one place in both tabs, and for each cut its file, its place and its scale',
        row='O1723',
        status='A WORKING LAYING ON A WORKING SHEET, NOT APPROVED. The cuts are those of cuts.json and dyes.json, no pixel changed and no scaled picture written; how the two canvases stand to one another is the painter\'s pick, sought by the fourth piece\'s rule',
        takes=0,
        bound='nowhere: neither the kit\'s register nor the menus\' pack names a cut; no canvas picture and no head picture is written',
        pack='none: the script lays nothing in a pack and writes nothing under public/',
        of=[dict(file=f, sha256=sha(os.path.join(HERE, f))) for tab in TABS for f in (CANVAS[tab], can[tab]['of']['file'])],
        rules=dict(whole='src/ui/art-fill.ts wholeOf over src/ui/art-size.ts artSize',
                   within='each canvas as its record lays it: no cut is set anew against another of its tab',
                   between='dyes-canvas.py scale_of and seek, the first dye against the first armour: the one scale and the one move of the dyes\' canvas whole at which the first dye\'s horse lies nearest over the first armour\'s',
                   horseRatio='how many times as large the horse is drawn in the dyes\' tab as in the armours\' tab: the scale of the first dye there, over the scale at which its horse is the first armour\'s, over the scale of the first armour in its tab',
                   step='how far the right edge and the foot of the first armour, and the point of the dyes\' canvas that lies on it, step in the window\'s pixels from the armours\' tab to the dyes\' tab',
                   farPx=DC.FAR, finePx=DC.FINE),
        tabs=tabs,
        dyesCanvas=found,
        order=order,
        canvasPx=size,
        at=at,
        windows=windows,
        sheet=sheet_rec,
    )
    with open(os.path.join(HERE, RECORD), 'w') as fh:
        json.dump(record, fh, indent=1)
        fh.write('\n')
    print(f'{RECORD} written: canvas {size[0]}x{size[1]}, the dyes\' canvas at scale {found["scale"]:g} moved {found["shiftPx"]}' + (f'; the sheet {out_name}, {sheet_rec["bytes"]} B at quality {sheet_rec["quality"]}' if a.sheet else ''))


if __name__ == '__main__':
    main()
