#!/usr/bin/env python3
"""THE OBSIDIAN EMBER ON A DARK FLOOR, AT THE GAME'S OWN SIZE: ONE WORKING SHEET, A LAY ON A PAINTING, NO STILL OF
THE GAME. The Obsidian Ember with its matching cloak and with the crimson, and the knight as he is today beside them,
laid on a cut of Brandon's approved picture of the darkest land. NOT APPROVED, bound nowhere, in no pack, no take.

Run: PYTHONDONTWRITEBYTECODE=1 python3 assets-src/rider/outfitter/dark-floor.py --lands <folder> --look <file.jpg>
                               (the sheet to a scratch file alone: no record and no sheet is written)
     PYTHONDONTWRITEBYTECODE=1 python3 assets-src/rider/outfitter/dark-floor.py --lands <folder> --sheet
                               (the record and the sheet, written once)

The folder holds the approved pictures of the lands, each under its key of references/approved/APPROVED.tsv and
`.png` (the key and nothing more). A seat that does not hold them lays them from the store outside the tree; each is
taken only when its sha256 is the one its row of the list names.

BY WHOSE WORD: the lead's kp136 of Dec 13, 2026, 11:22 AM MT: "(1) NOW, ONE ROW by the script, no ride and no take: the
Obsidian Ember with its matching cloak and with the crimson, and the knight as he is today beside them, laid at the
games own size on a cut of Brandons approved picture of the DARKEST land (your own measure names the picture; its
figure STATED on the sheet; its px untouched), the computer at the closer start and the upright phone, one pane of
them inside a danger mark. Said on the sheet in plain words: a lay on a painting, no still of the game."

WHAT IT READS: the list of what Brandon approved (the rows of the lands' pictures) and those pictures; the record of
the prize dyes in a fight (fight-dyes.json: at what share of its file each Ember cut was measured to be as large as
the knight the game draws, in the two scenes the words name, and which way it was turned there; the panel's size);
the two Ember cuts and the approved default cut (each taken only when its sha256 is its record's); the words
dark-floor-sheet.json; and, for the wash of a danger mark, the game's data BY THEIR NAMES: the setting NAME_KEY,
the plan's table of the palettes whose head holds that name, its column FILL_HEAD, and the view STRENGTH_KEY.

WHAT IT DOES: it reads, and changes nothing of the game. THE DARKEST LAND is the picture whose lightness, the mean of
PIL's L over all its pixels (0 black, 255 white), is the least of the lands'; all are written to the record and to
the sheet. THE FLOOR is one box of that picture at the corner the words name (`cutAtPx`), as large as a panel of
fight-dyes.json, at the picture's own pixels: nothing of the painting is resized. A FIGURE is a cut's seen box
reduced once by LANCZOS: an Ember cut to the share its scene of fight-dyes.json measured, turned as there; the
default cut to the share at which it has as many seen pixels as the Ember cut the words name beside it
(`asLargeAs`), turned as that one. It is laid with its box about the middle of the floor. INSIDE A DANGER MARK the
floor is first mixed with the palette's fill at the strength of the mark's release, then the figure is laid over it.
A PANE is the floor alone and then the figures in the words' order.

PICK (the painter's, rule 24, this working sheet's script alone; no number of the game): THE MEASURE OF DARK, the
function `light` below: the mean of PIL's L over all pixels of a picture. The lead leaves the measure to the painter
("your own measure names the picture"); the plan is silent on which land is the darkest. UNDO: `light` and the
record's `lands` go; the words name the picture instead.
PICK (the same): THE FLOOR'S BOX, `cutAtPx` of the words: which part of the darkest picture is the floor under the
figures; chosen by eye for open ground with no prop under a figure. On a working sheet the plan is silent. UNDO: the
word goes; another corner is named.
PICK (the same): THE KNIGHT OF TODAY IS THE APPROVED DEFAULT CUT (default.json), as large as the Ember beside him by
the count of seen pixels (`asLargeAs` of the words). The seat holds no still of the game on this floor, and
fight-dyes.json measured no share for this cut. UNDO: the figure goes from the words; the two Ember figures stand.
PICK (the same): INSIDE A DANGER MARK IS THE FILL ALONE, over the whole pane, at the strength of the release: a pane
that lies wholly inside a mark larger than itself. The mark's dark rim, its core stroke and its bright motion are
the marks' painter's (src/world/marks, another owner's) and are not drawn here. UNDO: the pane goes from the words.

WHAT IT DOES NOT DO: it lays nothing in the game, writes nothing under public/ and cuts nothing into a pack. It paints
nothing and makes no take. It calls no look approved. It writes no reduced cut and no cut of the painting to a file:
they live on the sheet alone. It does not draw as the game draws: a figure here is ONE STILL POSE of a Round picture,
with no shadow, on a painting at the painting's own pixels, with no foe, no light of the game and no mark's edge.
It removes no file.

No number of the game is typed here: the sizes are fight-dyes.json's, the wash is the data's.
"""
import argparse, importlib.util, json, os, re
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


FD = load('outfitter_fight_dyes', os.path.join(HERE, 'fight-dyes.py'))     # the sheet before this one, for what it carries of the pieces before it
OC, CUT, MAKE = FD.OC, FD.CUT, FD.MAKE
sha, data, rnd = FD.sha, FD.data, FD.rnd
SEEN, SOLID, M, PAPER, INK, ROOM, QUALITIES = FD.SEEN, FD.SOLID, FD.M, FD.PAPER, FD.INK, FD.ROOM, FD.QUALITIES
RECORD, WORDS, OF, DEFAULT = 'dark-floor.json', 'dark-floor-sheet.json', 'fight-dyes.json', 'default.json'
LAND = re.compile(r'LA(\d+)')                      # a land's picture in the list of what Brandon approved: its key
GAME = os.path.join(CUT.ROOT, 'src', 'data')
NAME_KEY, STRENGTH_KEY, FILL_HEAD = 'danger_mark_palette', 'mark_fill_release_pct', 'Translucent fill'
HEX = re.compile(r'#([0-9A-Fa-f]{6})')             # a colour in a cell of the plan's table, as src/world/marks/numbers.ts reads it


def stop(why):
    raise SystemExit('outfitter dark floor: ' + why)


def light(im):
    """A picture's lightness: the mean of PIL's L over all its pixels, 0 black to 255 white."""
    return float(np.asarray(im.convert('L'), dtype=np.float64).mean())


def seen(pic):
    return int((np.asarray(pic.getchannel('A')) >= SEEN).sum())


def wash_of():
    """The fill of a danger mark, by the names of the game's data: the palette the setting names, its fill in the plan's table, the strength at the release."""
    name = data(os.path.join(GAME, 'settings.json'))[NAME_KEY]['value']
    strength = data(os.path.join(GAME, 'views.json'))['prose'][STRENGTH_KEY]
    if strength['unit'] != '%':
        stop(f'{STRENGTH_KEY} is no share of a hundred')
    for table in data(os.path.join(GAME, 'plan-tables', 'GAME-PLAN-settings.json'))['tables']:
        head = table['header']
        if not head or NAME_KEY not in head[0]:
            continue
        cols = [i for i, h in enumerate(head) if h.startswith(FILL_HEAD)]
        rows = [r for r in table['rows'] if '`' + name + '`' in r[0]]
        if len(cols) != 1 or len(rows) != 1:
            stop(f'the table of danger palettes holds {len(cols)} columns "{FILL_HEAD}" and {len(rows)} rows "{name}"')
        found = HEX.search(rows[0][cols[0]])
        if not found:
            stop(f'no colour is read in "{rows[0][cols[0]]}"')
        return dict(palette=name, row=rows[0][0], column=head[cols[0]], colour='#' + found.group(1).upper(), strengthPct=strength['value'],
                    read=f'settings.json {NAME_KEY}; plan-tables/GAME-PLAN-settings.json, the table whose head holds {NAME_KEY}, the column "{FILL_HEAD}"; views.json prose.{STRENGTH_KEY}')
    stop('GAME-PLAN-settings has no table of danger palettes')


def figure(pic, share, mirrored):
    """A cut's seen box reduced once to a share of its file, turned or not."""
    if share > OC.WHOLE:
        stop(f'a cut would be drawn at {share:.3f} of its file: larger than its file')
    box = FD.seen_box(pic)
    small = box.resize((max(1, round(box.width * share)), max(1, round(box.height * share))), Image.LANCZOS)
    return small.transpose(Image.FLIP_LEFT_RIGHT) if mirrored else small


def laid(floor, small):
    """A figure with its box about the middle of the floor; the lightness of its own pixels and of the floor under them (a pixel is of its shape at SOLID of full cover or more)."""
    if small.width > floor.width or small.height > floor.height:
        stop('a figure is larger than its pane')
    at = [(floor.width - small.width) // 2, (floor.height - small.height) // 2]
    out = floor.copy()
    out.paste(small, tuple(at), small)
    shape = np.asarray(small.getchannel('A')) >= 255 * SOLID
    own = np.asarray(small.convert('RGB').convert('L'), dtype=np.float64)
    under = np.asarray(floor.convert('L'), dtype=np.float64)[at[1]:at[1] + small.height, at[0]:at[0] + small.width]
    return out, at, float(own[shape].mean()), float(under[shape].mean())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--lands', required=True)
    ap.add_argument('--sheet', action='store_true')
    ap.add_argument('--look')
    a = ap.parse_args()
    if bool(a.look) == bool(a.sheet):
        stop('either --look <file.jpg> or --sheet')
    words, fight, default = data(os.path.join(HERE, WORDS)), data(os.path.join(HERE, OF)), data(os.path.join(HERE, DEFAULT))

    lands, pictures = {}, {}
    rows = CUT.approved()
    for key in sorted((k for k in rows if LAND.fullmatch(k)), key=lambda k: int(LAND.fullmatch(k).group(1))):
        path = os.path.join(a.lands, key + '.png')
        if not os.path.exists(path) or sha(path) != rows[key]['sha256']:
            stop(f'{path} is not the picture of the row {key}')
        pictures[key] = Image.open(path).convert('RGB')
        lands[key] = dict(what=rows[key]['what'], source=rows[key]['source_path'], sha256=rows[key]['sha256'], bytes=os.path.getsize(path),
                          px=list(pictures[key].size), light=rnd(light(pictures[key])))
    if not lands:
        stop('the list of what Brandon approved names no picture of a land')
    order = sorted(lands, key=lambda k: lands[k]['light'])
    if len(order) > 1 and lands[order[0]]['light'] == lands[order[1]]['light']:
        stop('two lands are as dark as one another by this measure')
    darkest = order[0]

    w, h = fight['panelPx']
    x, y = words['cutAtPx']
    whole = pictures[darkest]
    if x < 0 or y < 0 or x + w > whole.width or y + h > whole.height:
        stop('the floor\'s box does not lie in the picture')
    floor = whole.crop((x, y, x + w, y + h))
    wash = wash_of()

    pics = {}

    def cut_of(file, sha256):
        path = os.path.join(HERE, file)
        if not os.path.exists(path) or sha(path) != sha256:
            stop(f'{path} is not the cut of its record')
        if file not in pics:
            pics[file] = Image.open(path).convert('RGBA')
        return pics[file]

    panes, told = [], []
    for p in words['panes']:
        scene = fight['scenes'][p['scene']]
        ground = Image.blend(floor, Image.new('RGB', floor.size, wash['colour']), wash['strengthPct'] / 100) if p['wash'] else floor
        panels, figures, said = [('the floor alone' + (', under the fill' if p['wash'] else ''), ground)], {}, []
        for f in words['figures']:
            if 'asLargeAs' in f:
                like = scene['looks'][f['asLargeAs']]
                pic, file, sha256 = cut_of(default['cut']['file'], default['cut']['sha256']), default['cut']['file'], default['cut']['sha256']
                share = like['scale'] * (seen(cut_of(like['file'], like['sha256'])) / seen(pic)) ** 0.5
                mirrored = like['mirrored']
            else:
                look = scene['looks'][f['id']]
                pic, file, sha256, share, mirrored = cut_of(look['file'], look['sha256']), look['file'], look['sha256'], look['scale'], look['mirrored']
            small = figure(pic, share, mirrored)
            pane, at, own, under = laid(ground, small)
            figures[f['id']] = dict(name=f['name'], file=file, sha256=sha256, scale=rnd(share), mirrored=mirrored, sizePx=list(small.size), atPx=at,
                                    figureLight=rnd(own), floorUnderLight=rnd(under))
            panels.append((f['name'], pane))
            said.append(f'{f["name"]} at {share:.3f} of its file, {small.width}x{small.height} px, its own pixels {own:.0f} of 255 on a floor of {under:.0f}')
        panes.append(dict(id=p['id'], scene=p['scene'], window=scene['window'], view=scene['view'], wash=p['wash'], floorLight=rnd(light(ground)), figures=figures))
        told.append((f'({p["id"]}) {p["says"]} MEASURED: the floor of this pane {light(ground):.0f} of 255; ' + '; '.join(said)
                     + ('; every figure MIRRORED as its scene of fight-dyes.json turned it' if all(g['mirrored'] for g in figures.values()) else '')
                     + f'. Each panel {w}x{h} px at 100 percent.', panels))

    f_t, f_b, f_s = ImageFont.truetype(MAKE.BOLD, 30), ImageFont.truetype(MAKE.FONT, 18), ImageFont.truetype(MAKE.FONT, 15)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    W = max(sum(im.width + M for _, im in panels) + M for _, panels in told)
    auto = (f'MEASURED by dark-floor.py: the lightness of each approved picture of a land, the mean of PIL\'s L over all its pixels (0 black, 255 white): '
            + ', '.join(f'{lands[k]["what"]} ({k}) {lands[k]["light"]:.1f}' for k in lands) + f'. THE DARKEST: {lands[darkest]["what"]} ({darkest}, {whole.width}x{whole.height} px). '
            f'THE FLOOR: its box {w}x{h} px at ({x}, {y}), at the picture\'s own pixels, nothing of it resized; its lightness {light(floor):.1f}. THE FIGURES: each Ember cut at the share of its file and '
            f'turned as {OF} measured it in a fight on that view; the default cut with as many seen pixels as the Ember beside it. INSIDE A DANGER MARK: the floor mixed with the fill {wash["colour"]} of the palette '
            f'{wash["row"]} at {wash["strengthPct"]} percent ({wash["read"]}), then the figure laid over it: THE FILL ALONE, no rim, no core stroke, no bright motion, no edge of a mark.')
    head = [(f_t, words['title']), (f_b, MAKE.STATUS), (f_b, words['standing']), (f_b, words['says']), (f_s, auto), (f_b, 'WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md): ' + words['faults'])]
    lines = [(fo, l) for fo, tx in head for l in MAKE.wrap(probe, tx, fo, W - 2 * M)]
    NAME = 22
    told = [(MAKE.wrap(probe, text, f_s, W - 2 * M), panels) for text, panels in told]          # every line of a pane's words is drawn: none is cut off
    H = sum(fo.size + 7 for fo, _ in lines) + M + sum(18 * len(ls) + 6 + NAME + max(im.height for _, im in panels) + M for ls, panels in told)
    sheet = Image.new('RGB', (W, H), PAPER)
    pen = ImageDraw.Draw(sheet)
    yy = M // 2
    for fo, l in lines:
        pen.text((M, yy), l, font=fo, fill=INK); yy += fo.size + 7
    yy += M // 2
    for ls, panels in told:
        for i, l in enumerate(ls):
            pen.text((M, yy + i * 18), l, font=f_s, fill=INK)
        yy += 18 * len(ls) + 6
        xx = M
        for name, im in panels:
            pen.text((xx, yy), name, font=f_s, fill=ROOM)
            sheet.paste(im, (xx, yy + NAME)); xx += im.width + M
        yy += NAME + max(im.height for _, im in panels) + M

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
        print('darkest', darkest, {k: v['light'] for k, v in lands.items()}, 'floor', rnd(light(floor)), 'wash', wash['colour'], wash['strengthPct'])
        for p in panes:
            print(p['id'], p['floorLight'], {i: (g['scale'], g['mirrored'], g['sizePx'], g['figureLight'], g['floorUnderLight']) for i, g in p['figures'].items()})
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
        of=[dict(file=OF, sha256=sha(os.path.join(HERE, OF))), dict(file=DEFAULT, sha256=sha(os.path.join(HERE, DEFAULT)))],
        rules=dict(seen=SEEN, solid=SOLID,
                   light='the mean of PIL\'s L over all pixels of a picture, 0 black to 255 white; the darkest land is the picture of the least',
                   floor='one box of the darkest picture at cutAtPx, as large as a panel of fight-dyes.json, at the picture\'s own pixels',
                   figure='a cut\'s seen box reduced once by LANCZOS: an Ember cut to the scale and the turn of its scene of fight-dyes.json; the default cut to the scale at which it has as many seen pixels '
                          'as the cut named asLargeAs, turned as that one; laid with its box about the middle of the floor',
                   wash='the floor mixed with the palette\'s fill at the strength of the mark\'s release, the figure laid over it: the fill alone, no rim, no core stroke, no bright motion, no edge',
                   lights='figureLight: the mean L of a reduced cut\'s own pixels (alpha at solid of full cover or more); floorUnderLight: the mean L of the pane\'s floor under those pixels'),
        lands=lands,
        darkest=darkest,
        floor=dict(of=darkest, atPx=[x, y], sizePx=[w, h], scale=1, light=rnd(light(floor))),
        wash=wash,
        order=[f['id'] for f in words['figures']],
        panes=panes,
        sheet=dict(file='../proof/' + out_name, bytes=os.path.getsize(out), sha256=sha(out), quality=q),
    )
    with open(os.path.join(HERE, RECORD), 'w') as fh:
        json.dump(record, fh, indent=1)
        fh.write('\n')
    print(f'{RECORD} written: {len(panes)} panes; the darkest land {darkest}; the sheet {out_name}, {os.path.getsize(out)} B at quality {q}')


if __name__ == '__main__':
    main()
