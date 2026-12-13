#!/usr/bin/env python3
"""THE REVEAL PAINTING OF MOUNT WON, LAND 1: ONE WORKING TAKE laid by this script in the four windows beside the cut of
today, on ONE WORKING SHEET, NOT APPROVED (the lead's knp9 (5) of Dec 12, 2026, 9:14 PM MT: "draw ONE working reveal
painting, one take, the mount of Land 1 in its lords land, laid in the four windows on a sheet beside the cut of today,
with your list of faults ... it is bound nowhere and cut into no pack until then"; the mapper's row O1727).

Run: python3 assets-src/rider/won-mount/reveal.py     (the record reveal.json and the sheet; its words: reveal-sheet.json)

WHAT IT DOES: it reads, and changes nothing of the game. The mount is the first a lord gives, by the data's own table,
and the land its lord's (src/data/tables.json). The take is the file reveal-sheet.json names, kept whole in
../original/; its words, its model and the pictures passed in are named there and hashed here. The painting's place is
the box the carried layouts of Mount won keep under the name `PLACEHOLDER reveal painting owed`, the mount's room the
box named `mount art <id>` (src/ui/layouts/mount_won/), in each window's own pixels (src/data/ui/rules.json, `shapes`).
The take is laid in its place THREE WAYS, each beside the cut of today (stage.py's own still, with the layout's wash):
  - BY THE GAME'S OWN RULE OF TODAY for a picture that fills its box (src/ui/art-fill.ts `fillOf`, said again in
    stage.py `fill_of`): the place covered, the shape kept, the picture's middle in view;
  - CUT FOR THE WINDOW (a PICK of the painter's, as the Title's painting is cut for each family): the largest piece of
    the take that has the place's shape and sets the middle of the figure's box on the middle of the mount's room;
  - THE FIGURE IN ITS ROOM: the take drawn at the scale at which the figure's whole box fits the room, its middle on
    the room's middle; where the take then does not cover its place, the land's ground of today shows round it.
tests/world/rider/won-mount-reveal.test.ts holds every box of the record.

THE FIGURE'S BOX is a PICK of the painter's, read by eye on the take (reveal-sheet.json `figureBoxPx`, pixels of the
take): from the tip of the cape to the tip of the lance, from the top of the plume to the lowest hoof. The sheet draws
it on the take so that an eye can hold it.

WHAT IT DOES NOT DO: it lays nothing in the game, writes nothing under public/ and cuts nothing into a pack. The plates,
the words and the buttons of the page are pale outlines of their boxes, not painted; the mount's room has a yellow edge.

No number of the game is typed here: boxes are the layouts', the windows the rules', the sizes the files' own.
"""
import importlib.util, json, os
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


STAGE = load('won_mount_stage', os.path.join(HERE, 'stage.py'))   # the folder's own two rules, layouts and today's still
MAKE = STAGE.MAKE                                                # the rider's fonts, wrap, sha, the status line
sha, flat, data = MAKE.sha, STAGE.flat, STAGE.data
AT = 'assets-src/rider/won-mount'
OWED = 'PLACEHOLDER reveal painting owed'                        # the head of the layouts' own name of the painting's place
RECORD, WORDS = 'reveal.json', 'reveal-sheet.json'
# THE SHEET'S OWN (PICKS, none a number of the game): its margin; the shares the whole windows are shown at (the widest
# window at the lesser, so that four of it stand in a row); the colours of an outline and of the room's edge; the
# qualities tried, the first that brings the sheet under the proofs' most bytes is kept; the record's digits
M, SMALL, LESS = STAGE.M, STAGE.SMALL, 1 / 5
PAPER, INK, LINE, ROOM, BOX = STAGE.PAPER, STAGE.INK, STAGE.LINE, STAGE.ROOM, (64, 255, 255)
QUALITIES = (MAKE.QUALITY, 88, 84, 80, 76, 72)
DIGITS = 9


def stop(why):
    raise SystemExit('reveal painting: ' + why)


def rnd(v):
    return [round(x, DIGITS) for x in v] if isinstance(v, (list, tuple)) else round(v, DIGITS)


def middle(b):
    return b[0] + b[2] / 2, b[1] + b[3] / 2


def drawn_of(b, cut, drawn, s):
    """Where a box of the take is drawn, by the piece cut of the take, the place it is drawn in and the scale."""
    return [drawn[0] + (b[0] - cut[0]) * s, drawn[1] + (b[1] - cut[1]) * s, b[2] * s, b[3] * s]


def share_in(b, place):
    """The share of a box that lies in a place."""
    w = max(0, min(b[0] + b[2], place[0] + place[2]) - max(b[0], place[0]))
    h = max(0, min(b[1] + b[3], place[1] + place[3]) - max(b[1], place[1]))
    return w * h / (b[2] * b[3])


def cut_for(place, room, size, fig):
    """The largest piece of the take with the place's shape that sets the figure's middle on the room's middle."""
    fx, fy = middle(fig)
    rx, ry = middle(room)
    left, up, right, down = rx - place[0], ry - place[1], place[0] + place[2] - rx, place[1] + place[3] - ry
    s = max(left / fx, up / fy, right / (size[0] - fx), down / (size[1] - fy))
    return dict(cutPx=[fx - left / s, fy - up / s, place[2] / s, place[3] / s], drawnPx=list(place), scale=s)


def fit_in(place, room, size, fig):
    """The take drawn so that the figure's whole box fits the room, its middle on the room's middle."""
    k = min(room[2] / fig[2], room[3] / fig[3])
    rx, ry = middle(room)
    at = [rx - fig[2] * k / 2, ry - fig[3] * k / 2, fig[2] * k, fig[3] * k]
    drawn = [at[0] - fig[0] * k, at[1] - fig[1] * k, size[0] * k, size[1] * k]
    return dict(scale=k, drawnPx=drawn, figurePx=at, coversOfPlace=share_in(place, drawn))


def lay(im, take, cut, drawn, clip):
    """A piece of the take drawn in a box of the window, clipped to a place; the pixels are the window's own."""
    s = drawn[2] / cut[2]
    x0, y0 = max(drawn[0], clip[0]), max(drawn[1], clip[1])
    x1, y1 = min(drawn[0] + drawn[2], clip[0] + clip[2]), min(drawn[1] + drawn[3], clip[1] + clip[3])
    X0, Y0, X1, Y1 = round(x0), round(y0), round(x1), round(y1)
    if X1 <= X0 or Y1 <= Y0:
        return
    box = (cut[0] + (X0 - drawn[0]) / s, cut[1] + (Y0 - drawn[1]) / s, cut[0] + (X1 - drawn[0]) / s, cut[1] + (Y1 - drawn[1]) / s)
    box = (max(0, box[0]), max(0, box[1]), min(take.width, box[2]), min(take.height, box[3]))
    im.paste(take.resize((X1 - X0, Y1 - Y0), Image.LANCZOS, box=box), (X0, Y0))


def outlines(im, d, by, room):
    """The page's plates, words and buttons as pale outlines of their boxes, and the mount's room with its yellow edge."""
    over = Image.new('RGBA', im.size, (0, 0, 0, 0))
    pen = ImageDraw.Draw(over)
    for el in d['elements']:
        if el.get('box') is None or not (el.get('part') is not None or el.get('text_key') is not None):
            continue
        b = [v * by for v in el['box']]
        pen.rectangle((b[0], b[1], b[0] + b[2] - 1, b[1] + b[3] - 1), outline=LINE + (170,), width=by + STAGE.EDGE)
    pen.rectangle((room[0], room[1], room[0] + room[2] - 1, room[1] + room[3] - 1), outline=ROOM + (255,), width=by + STAGE.EDGE)
    return Image.alpha_composite(im.convert('RGBA'), over).convert('RGB')


def main():
    words = data(os.path.join(AT, WORDS))
    table = data('src/data/tables.json')['tables']['mounts']
    shapes = data('src/data/ui/rules.json')['shapes']
    parts = data(f'{STAGE.KIT}/register.json')['parts']
    pack = {s['name']: s for s in data(f'{STAGE.PACK}/pack.json')['sheets']}
    land_of = lambda mid: (table['rows'][mid].get('lands') or [None])[0]
    first = next(mid for mid in table['order'] if land_of(mid) is not None)   # the first mount a lord gives, by the Stable's order
    land = land_of(first)
    t = words['take']
    for rel in [t['file'], t['words']] + t['passedIn']:
        if not os.path.exists(os.path.join(ROOT, rel)):
            stop(f'{rel} is not on this tree')
    take = Image.open(os.path.join(ROOT, t['file'])).convert('RGB')
    size = list(take.size)
    fig = words['figureBoxPx']
    if fig[0] < 0 or fig[1] < 0 or fig[0] + fig[2] > size[0] or fig[1] + fig[3] > size[1]:
        stop('the figure\'s box does not lie in the take')
    part, ground = parts[f'picture.{first}'], pack.get(f'picture.{land}')
    if ground is None:
        stop(f'the menus\' pack holds no picture.{land}')
    mount_im = Image.open(os.path.join(ROOT, f'public/assets/ui/{part["file"]}')).convert('RGBA')
    ground_im = Image.open(os.path.join(ROOT, f'{STAGE.PACK}/{ground["file"]}')).convert('RGB')
    families = sorted(shapes)
    windows, stills, plain = {}, {}, {}
    for fam in families:
        d, w = STAGE.laid(first, fam, shapes[fam], part['size'])
        by = w['pxPerPt']
        els = list(flat(d['elements']))
        owed = next((el for el in els if el['name'].startswith(OWED)), None)
        scene = next(el for el in els if el['name'].startswith(STAGE.SCENE))
        if owed is None:
            stop(f'{fam}: the layout names no place for the painting owed')
        art = next(el for el in els if el['name'] == STAGE.ART + first)
        place, room = [v * by for v in owed['box']], [v * by for v in art['box']]
        place_of_scene = [v * by for v in scene['box']]
        g = STAGE.fill_of(place_of_scene, ground_im.size)
        w.update(scenePx=STAGE.rnd(place_of_scene), ground={k: STAGE.rnd(v) for k, v in g.items()})
        today = STAGE.window(d, w, mount_im, ground_im, True)
        game = STAGE.fill_of(place, size)
        game['figurePx'] = drawn_of(fig, game['cutPx'], game['drawnPx'], game['scale'])
        cut = cut_for(place, room, size, fig)
        cut['figurePx'] = drawn_of(fig, cut['cutPx'], cut['drawnPx'], cut['scale'])
        fit = fit_in(place, room, size, fig)
        k_room = fit['scale']
        for l in (game, cut):
            l['timesTheRoomsFit'] = l['scale'] / k_room                    # how many times the figure is larger than its room holds
            l['shareOfFigureInPlace'] = share_in(l['figurePx'], place)     # how much of the figure's box lies in the painting's place
        base = Image.new('RGB', tuple(int(v) for v in w['windowPx']), STAGE.FLAT)
        a = base.copy(); lay(a, take, game['cutPx'], game['drawnPx'], place)
        b = base.copy(); lay(b, take, cut['cutPx'], cut['drawnPx'], place)
        c = base.copy(); lay(c, ground_im, g['cutPx'], g['drawnPx'], place_of_scene); lay(c, take, [0, 0] + size, fit['drawnPx'], place)
        plain[fam] = (a, b, c)
        stills[fam] = (today,) + tuple(outlines(im, d, by, room) for im in (a, b, c))
        windows[fam] = dict(layout=w['layout'], windowPx=w['windowPx'], pxPerPt=by, placePx=rnd(place), roomPx=rnd(room),
                            byTheGamesRule={k: rnd(v) for k, v in game.items()}, cutForTheWindow={k: rnd(v) for k, v in cut.items()},
                            figureInItsRoom={k: rnd(v) for k, v in fit.items()})

    # ---- the sheet ------------------------------------------------------------------------------------------------
    f_t, f_b, f_s = ImageFont.truetype(MAKE.BOLD, 30), ImageFont.truetype(MAKE.FONT, 18), ImageFont.truetype(MAKE.FONT, 15)
    small = lambda im, by: im.resize((round(im.width * by), round(im.height * by)), Image.LANCZOS)
    px = lambda fam: f'{int(windows[fam]["windowPx"][0])}x{int(windows[fam]["windowPx"][1])}'
    pct = lambda v: f'{round(v * 100)} percent'
    widest = max(families, key=lambda fam: windows[fam]['windowPx'][0])
    tallest = max(families, key=lambda fam: windows[fam]['windowPx'][1])
    first_fam = families[0]

    def row_of(fam):
        w, by = windows[fam], (LESS if fam == widest else SMALL)
        g, c, f = w['byTheGamesRule'], w['cutForTheWindow'], w['figureInItsRoom']
        said = lambda l: (f'the take drawn at {l["scale"]:.2f} of its file; the figure {l["timesTheRoomsFit"]:.2f} times what its room holds; '
                          f'{pct(l["shareOfFigureInPlace"])} of its box in the place')
        return [(f'{fam}, {px(fam)}, at {pct(by)}: THE CUT OF TODAY (the land\'s ground, the layout\'s wash, the kit\'s cut)', small(stills[fam][0], by)),
                ('BY THE GAME\'S RULE OF TODAY: ' + said(g), small(stills[fam][1], by)),
                ('CUT FOR THE WINDOW (the figure\'s middle on the room\'s): ' + said(c), small(stills[fam][2], by)),
                (f'THE FIGURE IN ITS ROOM: the take drawn at {f["scale"]:.2f} of its file covers {pct(f["coversOfPlace"])} of its place', small(stills[fam][3], by))]

    def true_size(fam):
        p = windows[fam]['placePx']
        return (f'{fam}: THE PAINTING\'S PLACE AT 100 PERCENT of the window\'s pixels, by the game\'s rule of today, no outline drawn: '
                f'{round(p[2])}x{round(p[3])} px, the take at {windows[fam]["byTheGamesRule"]["scale"]:.2f} of its file',
                plain[fam][0].crop((round(p[0]), round(p[1]), round(p[0] + p[2]), round(p[1] + p[3]))))

    marked = take.copy()
    ImageDraw.Draw(marked).rectangle((fig[0], fig[1], fig[0] + fig[2] - 1, fig[1] + fig[3] - 1), outline=BOX, width=6)
    rows = [row_of(fam) for fam in families]
    rows.append([true_size(first_fam)])
    rows.append([true_size(tallest), (f'THE TAKE WHOLE, {size[0]}x{size[1]} px, at {pct(SMALL)}, with THE FIGURE\'S BOX (a pick, read by eye): {fig[2]}x{fig[3]} px, '
                  f'{pct(fig[2] / size[0])} of the take\'s width; the words asked one quarter', small(marked, SMALL)),
                 ('PASSED IN, 1: the kit\'s cut of the approved picture, at its file\'s size', Image.alpha_composite(Image.new('RGBA', mount_im.size, PAPER + (255,)), mount_im).convert('RGB'))])
    W = max(sum(im.width for _, im in r) + M * (len(r) + 1) for r in rows)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    auto = (f"MEASURED by reveal.py: the take is {t['file']} ({size[0]}x{size[1]} px), ONE take, model {t['model']}, made {t['made']}; its words {t['words']}. "
            f"The mount is {first}, the first a lord gives by the data, its land {land}. Yellow edge: the room the layout keeps for the mount. "
            'Pale outlines: the boxes of the page\'s plates, words and buttons, not painted here; in the game they lie OVER the painting. '
            'The flat ground round the upright phone\'s panel stands for the ride, which is not drawn.')
    head = [(f_t, words['title']), (f_b, MAKE.STATUS), (f_b, words['says']), (f_s, auto), (f_b, 'WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md): ' + words['faults'])]
    lines = [(fo, l) for fo, tx in head for l in MAKE.wrap(probe, tx, fo, W - 2 * M)]
    LABEL = 3 * 18 + 6                                                      # three lines of a label over each picture
    H = sum(fo.size + 7 for fo, _ in lines) + M + sum(max(im.height for _, im in r) + LABEL + M for r in rows)
    sheet = Image.new('RGB', (W, H), PAPER)
    pen = ImageDraw.Draw(sheet)
    y = M // 2
    for fo, l in lines:
        pen.text((M, y), l, font=fo, fill=INK); y += fo.size + 7
    y += M // 2
    for r in rows:
        x = M
        for text, im in r:
            for i, l in enumerate(MAKE.wrap(probe, text, f_s, max(im.width, 280))[:3]):
                pen.text((x, y + i * 18), l, font=f_s, fill=INK)
            sheet.paste(im, (x, y + LABEL)); x += im.width + M
        y += max(im.height for _, im in r) + LABEL + M
    folder = os.path.join(HERE, '..', 'proof')
    name = f'Dusk Knight - {words["file"]} - {sheet.width}x{sheet.height}.jpg'
    out = os.path.join(folder, name)
    # THE SCRIPT REMOVES NO FILE (the prober's word of Dec 12, 2026, 9:46 PM MT): where the sheet it wrote before, by the one
    # whole name its own record holds, has another name than the new one and still lies there, it stops and writes nothing
    if os.path.exists(os.path.join(HERE, RECORD)):
        was = os.path.normpath(os.path.join(HERE, json.load(open(os.path.join(HERE, RECORD)))['sheet']['file']))
        if was != os.path.normpath(out) and os.path.exists(was):
            stop(f'a sheet of another name lies there ({os.path.basename(was)}): this script removes nothing')
    for q in QUALITIES:
        sheet.save(out, quality=q)
        if os.path.getsize(out) < MAKE.MOST:
            break
    else:
        stop(f'the sheet is {os.path.getsize(out)} B at the least quality tried')
    record = dict(
        what='The reveal painting of Mount won for land 1: ONE working take, laid in its place in the four windows three ways beside the cut of today, on one sheet.',
        row='O1727',
        status='A WORKING PICTURE ON A WORKING SHEET, NOT APPROVED. One take; no second and no other land before the lead\'s eye has seen it.',
        takes=1,
        bound='nowhere: the game lays no painting at Mount won but the land\'s ground; neither the kit\'s register nor a pack names this take',
        pack='none: the script lays nothing in a pack and writes nothing under public/',
        rules=dict(fill='src/ui/art-fill.ts fillOf', cut='reveal.py cut_for (a pick of the painter\'s)', fit='reveal.py fit_in'),
        mount=dict(id=first, land=land),
        take=dict(file=t['file'], sha256=sha(os.path.join(ROOT, t['file'])), px=size, model=t['model'], aspect=t['aspect'], made=t['made'],
                  words=t['words'], wordsSha256=sha(os.path.join(ROOT, t['words'])),
                  passedIn=[dict(file=rel, sha256=sha(os.path.join(ROOT, rel))) for rel in t['passedIn']]),
        figure=dict(boxPx=fig, middlePx=rnd(list(middle(fig))), shareOfTheTakesWidth=rnd(fig[2] / size[0]), pick='read by eye on the take; drawn on the sheet'),
        windows=windows,
        sheet=dict(file='../proof/' + name, bytes=os.path.getsize(out), sha256=sha(out), quality=q),
    )
    with open(os.path.join(HERE, RECORD), 'w') as fh:
        json.dump(record, fh, indent=1)
        fh.write('\n')
    print(f'{RECORD} and the sheet written: {name}, {os.path.getsize(out)} B at quality {q}')


if __name__ == '__main__':
    main()
