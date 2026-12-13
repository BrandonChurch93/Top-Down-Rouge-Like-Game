#!/usr/bin/env python3
"""THE THREE PRIZE DYES AT THE GAME'S OWN SIZE IN A FIGHT: ONE WORKING SHEET for Brandon's choice of the prize dyes'
cloak, the crimson beside the matching, with the knight as the game draws him today beside them. NOT APPROVED, bound
nowhere, in no pack, no take.

Run: python3 assets-src/rider/outfitter/fight-dyes.py --drawn <folder> --bare <folder> --look <file.jpg>
                               (the sheet to a scratch file alone: no record and no sheet is written)
     python3 assets-src/rider/outfitter/fight-dyes.py --drawn <folder> --bare <folder> --sheet     (the record and the sheet, written once)

The two folders hold the stills under the names the words fight-dyes-sheet.json give them: --drawn the game as it draws
it, --bare the same with the rider painted by nothing (one name in both). This tree does not hold them: a
still is a picture of some megabytes and no proof (kit/PROGRESS.md l.1168); each is taken only when its sha256 is the
one its words name, and the record keeps its name, its bytes and its sha256.

BY WHOSE WORD: the lead's kp131 of Dec 13, 2026, 6:57 AM MT: "ONE SHEET MORE IS ASKED FOR HIS CHOICE, by a script, no
take ...: THE THREE PRIZE DYES AT THE GAMES OWN SIZE IN A FIGHT, the crimson cloak beside the matching cloak, with the
knight as he is today beside them: on the computer at the closer start and at the widest view, and on the upright
phone; in a crowd of Land 1 on its palest paving and on its darkest floor; one row with the rider inside a danger
mark. ... The figure may be your cut of the Round picture reduced by the script, said so on the sheet; bound nowhere,
in no pack."

WHAT IT READS: the record of the prize dyes' cuts (dyes-prize.json: three looks with the crimson cloak and, beside
each, its matching cloak), those six cuts (each taken only when its sha256 is its record's), the words
fight-dyes-sheet.json, and for every scene of the words A PAIR OF STILLS of one step and one view: the game as it
draws it, and the same with the rider painted by nothing.

WHAT IT DOES: it reads, and changes nothing of the game. WHERE THE KNIGHT STANDS in a scene is measured from its
pair: the pixels where the two stills differ by LEAST or more of a byte in a colour; those nearer one another than
the first piece's JOIN are one shape, and the largest shape is the knight as drawn (with his shadow and with what his
items lay on him, where the game lays them); its box is `knightBoxPx`; what differs outside that box is counted
(`differsOutsidePx`). HOW LARGE A CUT IS AND WHERE IT LIES is measured ONCE, in the scene the words name `fitIn` (one
in which the knight wears no look of an item that widens his shape): there the cut's seen pixels (the first piece's
SEEN), reduced, as it stands and mirrored, at each of the scales SOUGHT around the one at which it is as high as the
knight's box, are moved to where its shape and the knight's lie most over one another (`overlap`: the pixels of both
over the pixels of either). IN EVERY OTHER SCENE the cut is laid by that one measure and the scene's own `pxPerL` and
`knightPx` (the stills tool's facts, in the words): at the fit's scale times this scene's pixels to an L over the
fit scene's, as far from the knight's point as there by the same share, and turned the way its shape lies more over
his. So a figure is as large beside the crowd as the game draws the knight there, whatever he wears. The cut is
reduced once, to that scale, and laid over the still WITHOUT the rider. A PANEL is one box of the window about the
middle of the knight's box at 100 percent of the window's pixels, the same box in the seven panels of a scene: the game's own
still first, then the three looks, each with the crimson cloak and then the matching one.

PICK (the painter's, rule 24, this working sheet's script alone; no number of the game): HOW A CUT IS SET IN THE
KNIGHT'S PLACE: the lines LEAST, SOUGHT and SOLID below, the one fit in `fitIn` and its carrying to the other scenes
by their pixels to an L. The lead gives the figure as the cut reduced by the script; on how large and where the plan
is silent (game-plan/GAME-PLAN-systems.md l.516 says the Outfitter shows the owned look, and of a fight says nothing
of a look not yet bound). UNDO: the three lines, `fitIn` and `looks` of each scene go; the pairs and the knight's
boxes stand.
PICK (the same): THE PANEL, `panelPx` of the words: how much of the window about the knight a panel shows, and
`whole`, the scenes shown once more as the whole window. A panel must hold the crowd about him, and seven must stand
in one row to be compared; on a working sheet the plan is silent. UNDO: the two words go; the record's boxes stand.

WHAT IT DOES NOT DO: it lays nothing in the game, writes nothing under public/ and cuts nothing into a pack. It
paints nothing and makes no take. It calls no look approved. It writes no reduced cut to a file: a reduced cut lives
on the sheet alone. It does not draw as the game draws: a cut here is ONE STILL POSE of a Round picture, with no
shadow of its own, laid over all that the still shows. It removes no file.

No number of the game is typed here: the windows are the stills', the knight's size the pairs'.
"""
import argparse, importlib.util, json, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage, signal

HERE = os.path.dirname(os.path.abspath(__file__))


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


OC = load('outfitter_one_canvas', os.path.join(HERE, 'one-canvas.py'))     # the fifth piece, for what it carries of the pieces before it
CUT, MAKE = OC.CUT, OC.MAKE                                               # the first piece: a seen pixel, shapes that are one; the fonts, wrap, the status line
sha, data, rnd = OC.sha, OC.data, OC.rnd
AT, SEEN, JOIN, M, PAPER, INK, ROOM, QUALITIES = CUT.AT, CUT.SEEN, CUT.JOIN, OC.M, OC.PAPER, OC.INK, OC.ROOM, OC.QUALITIES
RECORD, WORDS, OF = 'fight-dyes.json', 'fight-dyes-sheet.json', 'dyes-prize.json'
LEAST = 12                                         # PICK: two stills of a pair differ where a colour differs by this much of a byte or more
SOUGHT = [k / 100 for k in range(80, 121, 4)]      # PICK: a cut is sought at these shares of the scale at which it is as high as the knight's box
SOLID = 1 / 2                                      # PICK: a reduced cut's pixel is of its shape at this share of full cover or more
MOST_OF_WINDOW = 1 / 4                             # a pair whose largest differing shape covers more of the window than this is no pair of one step


def stop(why):
    raise SystemExit('outfitter fight dyes: ' + why)


def knight_of(drawn, bare):
    """The largest shape in which the two stills of a pair differ: its box, its mask, and what differs outside the box."""
    d = np.abs(np.asarray(drawn, np.int16) - np.asarray(bare, np.int16)).max(axis=2) >= LEAST
    if not d.any():
        stop('the two stills of a pair do not differ')
    near, n = ndimage.label(ndimage.binary_dilation(d, iterations=JOIN // 2))
    sizes = ndimage.sum(d, near, range(1, n + 1))
    k = int(np.argmax(sizes)) + 1
    mask = d & (near == k)
    ys, xs = np.where(mask)
    box = [int(xs.min()), int(ys.min()), int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1)]
    if box[2] * box[3] > MOST_OF_WINDOW * d.size:
        stop(f'the largest differing shape of a pair covers {box[2]}x{box[3]} px of its window: no pair of one step and one view')
    out = d.copy()
    out[box[1]:box[1] + box[3], box[0]:box[0] + box[2]] = False
    return box, mask, int(mask.sum()), int(out.sum())


def seen_box(pic):
    """A cut's seen box: the least box that holds every seen pixel of it."""
    ys, xs = np.where(np.asarray(pic.getchannel('A')) >= SEEN)
    return pic.crop((int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))


def set_in(mask, box, pic):
    """Where and how large a cut lies most over the knight's shape: its scale, whether mirrored, its corner in the window, the overlap; and whether that scale is the least or the greatest of those tried."""
    fig = seen_box(pic)
    level = box[3] / fig.height
    pad = max(box[2], box[3])                                                                 # the knight's shape with room around it for the search
    x0, y0 = max(0, box[0] - pad), max(0, box[1] - pad)
    area = mask[y0:box[1] + box[3] + pad, x0:box[0] + box[2] + pad].astype(np.float32)
    best = None
    tried = [s for s in sorted({round(level * k, 4) for k in SOUGHT}) if s <= OC.WHOLE]         # no cut is drawn larger than its file: such a scale is not tried
    for s in tried:
        size = (max(1, round(fig.width * s)), max(1, round(fig.height * s)))
        small = fig.resize(size, Image.LANCZOS)
        for mirrored in (False, True):
            q = small.transpose(Image.FLIP_LEFT_RIGHT) if mirrored else small
            shape = (np.asarray(q.getchannel('A')) >= 255 * SOLID).astype(np.float32)
            if shape.shape[0] > area.shape[0] or shape.shape[1] > area.shape[1]:
                continue
            both = signal.fftconvolve(area, shape[::-1, ::-1], mode='valid')                  # the pixels of both, at every place of the cut whole in the area
            y, x = np.unravel_index(int(np.argmax(both)), both.shape)
            over = float(both[y, x]) / (float(area.sum()) + float(shape.sum()) - float(both[y, x]))
            if best is None or over > best[0]:
                best = (over, s, mirrored, [x0 + int(x), y0 + int(y)], q)
    if best is None:
        stop('a cut is nowhere as small as the knight\'s box at its file\'s size or under')
    over, s, mirrored, at, q = best
    return dict(scale=rnd(s), level=rnd(level), mirrored=mirrored, atPx=at, sizePx=list(q.size), overlap=rnd(over),
                atTheEdgeOfTheSearch=bool(s in (tried[0], tried[-1]))), q                        # the edge of what was tried


def lay_as(mask, pic, fit, scene):
    """A cut in a scene other than the fit's: at the fit's scale and as far from the knight's point as there, both by this scene's pixels to an L over the fit scene's; turned the way its shape lies more over his."""
    s = fit['scale'] * scene['pxPerL'] / fit['pxPerL']
    if s > OC.WHOLE:
        stop(f'a cut would be drawn at {s:.3f} of its file in scene {scene["id"]}: larger than its file')
    fig = seen_box(pic)
    size = (max(1, round(fig.width * s)), max(1, round(fig.height * s)))
    small = fig.resize(size, Image.LANCZOS)
    kx, ky = scene['knightPx']
    dx, dy = fit['offL'][0] * scene['pxPerL'], fit['offL'][1] * scene['pxPerL']
    best = None
    for mirrored in (fit['mirrored'], not fit['mirrored']):
        q = small.transpose(Image.FLIP_LEFT_RIGHT) if mirrored else small
        x = round(kx + dx) if mirrored == fit['mirrored'] else round(kx - dx - size[0])          # turned the other way, the cut's box lies mirrored about the knight's point
        y = round(ky + dy)
        laid = np.zeros(mask.shape, bool)
        shape = np.asarray(q.getchannel('A')) >= 255 * SOLID
        x0, y0, x1, y1 = max(0, x), max(0, y), min(mask.shape[1], x + size[0]), min(mask.shape[0], y + size[1])
        if x1 <= x0 or y1 <= y0:
            continue
        laid[y0:y1, x0:x1] = shape[y0 - y:y1 - y, x0 - x:x1 - x]
        over = float((laid & mask).sum()) / float((laid | mask).sum())
        if best is None or over > best[0]:
            best = (over, mirrored, [x, y], q)
    if best is None:
        stop(f'a cut lies nowhere in the window of scene {scene["id"]}')
    over, mirrored, at, q = best
    return dict(scale=rnd(s), level=rnd(s), mirrored=mirrored, atPx=at, sizePx=list(q.size), overlap=rnd(over), atTheEdgeOfTheSearch=False), q


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--drawn', required=True)
    ap.add_argument('--bare', required=True)
    ap.add_argument('--sheet', action='store_true')
    ap.add_argument('--look')
    a = ap.parse_args()
    if bool(a.look) == bool(a.sheet):
        stop('either --look <file.jpg> or --sheet')
    words, prize = data(os.path.join(AT, WORDS)), data(os.path.join(AT, OF))
    shown, pics = [], {}
    for item in prize['order']:                                                               # each look, the crimson cloak, and right after it the matching one
        shown.append((item, prize['cuts'][item], 'crimson cloak'))
        shown += [(b, c, c['shows']) for b, c in prize['beside'].items() if c['of'] == item]
    if len(shown) != 2 * len(prize['order']):
        stop(f'{OF} does not hold one cut beside each look')
    for item, c, _ in shown:
        path = os.path.join(HERE, c['file'])
        if not os.path.exists(path) or sha(path) != c['sha256']:
            stop(f'{path} is not the cut of its record')
        pics[item] = Image.open(path).convert('RGBA')

    def still(scene, key):
        s = scene[key]
        path = os.path.join(a.drawn if key == 'asDrawn' else a.bare, s['file'])
        if not os.path.exists(path) or sha(path) != s['sha256']:
            stop(f'{path} is not the still the words name')
        im = Image.open(path).convert('RGB')
        if list(im.size) != scene['windowPx']:
            stop(f'{path} is {im.width}x{im.height} px and the words name the window {scene["windowPx"]}')
        return im, dict(file=s['file'], bytes=os.path.getsize(path), sha256=s['sha256'])

    panel_wh, found, rows, wholes = words['panelPx'], {}, {}, []
    by = {s['id']: s for s in words['scenes']}
    if words['fitIn'] not in by:
        stop(f'the words name no scene {words["fitIn"]} to fit the cuts in')
    fits = {}
    for sc in [by[words['fitIn']]] + [s for s in words['scenes'] if s['id'] != words['fitIn']]:        # the scene of the fit first; the record keeps the words' order
        (drawn, f_drawn), (bare, f_bare) = still(sc, 'asDrawn'), still(sc, 'riderOff')
        box, mask, differs, outside = knight_of(drawn, bare)
        kx, ky = sc['knightPx']
        if not (box[0] <= kx < box[0] + box[2] and box[1] <= ky < box[1] + box[3]):
            stop(f'the knight\'s point of scene {sc["id"]} ({kx}, {ky}) lies outside the shape in which its pair differs {box}')
        w, h = min(panel_wh[0], drawn.width), min(panel_wh[1], drawn.height)
        left = min(max(0, box[0] + box[2] // 2 - w // 2), drawn.width - w)
        top = min(max(0, box[1] + box[3] // 2 - h // 2), drawn.height - h)
        frame = (left, top, left + w, top + h)
        looks, panels, laid = {}, [('as the game draws him today', drawn.crop(frame))], {}
        for item, c, cloak in shown:
            if sc['id'] == words['fitIn']:
                place, q = set_in(mask, box, pics[item])
                fits[item] = dict(scale=place['scale'], mirrored=place['mirrored'], pxPerL=sc['pxPerL'], offL=[(place['atPx'][0] - kx) / sc['pxPerL'], (place['atPx'][1] - ky) / sc['pxPerL']])
            else:
                place, q = lay_as(mask, pics[item], fits[item], sc)
            im = bare.copy()
            im.paste(q, tuple(place['atPx']), q)
            looks[item] = dict(file=c['file'], sha256=c['sha256'], cloak=cloak, **place)
            laid[item] = im
            panels.append((f'{c["name"]}, {cloak}', im.crop(frame)))
        found[sc['id']] = dict(window=sc['window'], windowPx=sc['windowPx'], view=sc['view'], ground=sc['ground'], dangerMark=bool(sc['dangerMark']), level=sc['level'], ride=sc['ride'], step=sc['step'],
                               zoom=sc['zoom'], pxPerL=sc['pxPerL'], knightPx=sc['knightPx'], floorLight=sc['floorLight'], foesOverHim=sc['foesOverHim'], wears=sc['wears'],
                               asDrawn=f_drawn, riderOff=f_bare, knightBoxPx=box, differsPx=differs, differsOutsidePx=outside, panelPx=[left, top, w, h], looks=looks)
        over = sorted(p['overlap'] for p in looks.values())
        text = (f'({sc["id"]}) {sc["says"]} MEASURED: the shape in which the pair differs (the knight as drawn, with what he wears: {sc["wears"]}) {box[2]}x{box[3]} px at ({box[0]}, {box[1]}) of the window '
                f'{drawn.width}x{drawn.height}; outside that box the pair differs in {outside} px; the cuts drawn at {min(p["scale"] for p in looks.values()):.3f} to {max(p["scale"] for p in looks.values()):.3f} of their files'
                f'{", MIRRORED" if any(p["mirrored"] for p in looks.values()) else ""}, their shapes over his by {over[0]:.2f} to {over[-1]:.2f}'
                f'{" (THE ONE FIT: sought here)" if sc["id"] == words["fitIn"] else ""}. Each panel {w}x{h} px of the window at 100 percent.')
        rows[sc['id']] = (text, panels)
        for ask in words.get('whole', []):
            if ask['scene'] == sc['id']:
                wholes.append((ask['says'], [(f'({sc["id"]}) the whole window at 100 percent: {prize["cuts"].get(i, prize["beside"].get(i))["name"]}, {looks[i]["cloak"]}', laid[i]) for i in ask['looks']]))
    scenes = {s['id']: found[s['id']] for s in words['scenes']}
    rows = [rows[s['id']] for s in words['scenes']]

    f_t, f_b, f_s = ImageFont.truetype(MAKE.BOLD, 30), ImageFont.truetype(MAKE.FONT, 18), ImageFont.truetype(MAKE.FONT, 15)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    W = max([sum(im.width + M for _, im in panels) + M for _, panels in rows] + [sum(im.width + M for _, im in ims) + M for _, ims in wholes])
    auto = (f'MEASURED by fight-dyes.py: {len(rows)} scenes, each a pair of stills of one step and one view; the knight\'s place is the largest shape in which a pair differs by {LEAST} of 255 or more; '
            f'each cut is {OF}\'s, reduced by the script. ITS SIZE AND PLACE ARE MEASURED ONCE, in scene ({words["fitIn"]}): there it lies where its shape is most over his, sought at {SOUGHT[0]:.2f} to '
            f'{SOUGHT[-1]:.2f} of the scale at which it is as high as his box, as it stands and mirrored; in every other scene it is laid by that measure and the scene\'s pixels to an L and knight\'s point '
            f'(the stills tool\'s facts), turned the way its shape lies more over his. In each row: the game\'s own still, then ' + ', '.join(f'{c["name"]} with the {cloak}' for _, c, cloak in shown) + '.')
    head = [(f_t, words['title']), (f_b, MAKE.STATUS), (f_b, words['standing']), (f_b, words['says']), (f_s, auto), (f_b, 'WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md): ' + words['faults'])]
    lines = [(fo, l) for fo, tx in head for l in MAKE.wrap(probe, tx, fo, W - 2 * M)]
    NAME = 22
    told = [(MAKE.wrap(probe, text, f_s, W - 2 * M), panels) for text, panels in rows + wholes]          # every line of a row's words is drawn: none is cut off
    H = sum(fo.size + 7 for fo, _ in lines) + M + sum(18 * len(ls) + 6 + NAME + max(im.height for _, im in panels) + M for ls, panels in told)
    sheet = Image.new('RGB', (W, H), PAPER)
    pen = ImageDraw.Draw(sheet)
    y = M // 2
    for fo, l in lines:
        pen.text((M, y), l, font=fo, fill=INK); y += fo.size + 7
    y += M // 2
    for ls, panels in told:
        for i, l in enumerate(ls):
            pen.text((M, y + i * 18), l, font=f_s, fill=INK)
        y += 18 * len(ls) + 6
        x = M
        for name, im in panels:
            pen.text((x, y), name, font=f_s, fill=ROOM)
            sheet.paste(im, (x, y + NAME)); x += im.width + M
        y += NAME + max(im.height for _, im in panels) + M

    def laid_under(path):
        """The sheet written at the first quality at which it is under the most bytes of a proof."""
        for q in QUALITIES:
            sheet.save(path, quality=q)
            if os.path.getsize(path) < MAKE.MOST:
                return q
        stop(f'the sheet is {os.path.getsize(path)} B at the least quality tried')

    if a.look:
        q = laid_under(a.look)
        print(f'looked at alone: {a.look}, {sheet.width}x{sheet.height}, {os.path.getsize(a.look)} B at quality {q}; no record and no sheet written')
        for k, s in scenes.items():
            print(k, s['knightBoxPx'], s['differsPx'], s['differsOutsidePx'], {i: (p['scale'], p['mirrored'], p['atPx'], p['overlap'], p['atTheEdgeOfTheSearch']) for i, p in s['looks'].items()})
        return
    out_name = f'Dusk Knight - {words["file"]} - {sheet.width}x{sheet.height}.jpg'
    out = os.path.join(HERE, '..', 'proof', out_name)
    old = json.load(open(os.path.join(HERE, RECORD))).get('sheet') if os.path.exists(os.path.join(HERE, RECORD)) else None
    if old is not None and old['file'] != '../proof/' + out_name and os.path.exists(os.path.normpath(os.path.join(HERE, old['file']))):
        stop(f'a sheet of another name lies there ({old["file"]}): this script removes nothing')
    q = laid_under(out)
    record = dict(
        what=words['what'],
        status='A WORKING SHEET, NOT APPROVED. ' + words['standing'],
        takes=0,
        bound='nowhere: no cut of a prize dye is named by the kit\'s register, by a pack or by the rider\'s rig; the game draws the knight as it did',
        pack='none: the script lays nothing in a pack and writes nothing under public/',
        words=WORDS,
        of=[dict(file=OF, sha256=sha(os.path.join(HERE, OF)))],
        rules=dict(leastOfAByte=LEAST, joinPx=JOIN, seen=SEEN, sought=SOUGHT, solid=SOLID,
                   knight='the largest shape in which the two stills of a pair differ by leastOfAByte or more in a colour; differing pixels nearer than joinPx are one shape',
                   set='ONCE, in the scene fitIn: a cut\'s seen box, reduced by LANCZOS at each scale sought around the one at which it is as high as the knight\'s box, as it stands and mirrored, moved to '
                       'where its shape (a pixel at solid of full cover or more) and the knight\'s lie most over one another; overlap is the pixels of both over the pixels of either',
                   carried='in every other scene: the fit\'s scale times the scene\'s pxPerL over the fit scene\'s; the cut\'s corner as far from the scene\'s knightPx as in the fit scene by the same share; '
                           'turned the way (as in the fit scene, or mirrored about the knight\'s point) its shape lies more over his',
                   panel='one box of the window about the middle of the knight\'s box, kept within the window, at the window\'s own pixels'),
        panelPx=panel_wh,
        fitIn=words['fitIn'],
        order=[i for i, _, _ in shown],
        scenes=scenes,
        whole=words.get('whole', []),
        sheet=dict(file='../proof/' + out_name, bytes=os.path.getsize(out), sha256=sha(out), quality=q),
    )
    with open(os.path.join(HERE, RECORD), 'w') as fh:
        json.dump(record, fh, indent=1)
        fh.write('\n')
    print(f'{RECORD} written: {len(scenes)} scenes; the sheet {out_name}, {os.path.getsize(out)} B at quality {q}')


if __name__ == '__main__':
    main()
