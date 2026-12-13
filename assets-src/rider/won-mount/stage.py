#!/usr/bin/env python3
"""THE WON MOUNT ON THE STAGE OF MOUNT WON, laid by this script and by no take, on ONE WORKING SHEET, NOT APPROVED (the
mapper's row O1727, "the won mount's stage"; the lead's naming knp6 of Dec 12, 2026, 6:45 PM MT: "where an approved
Round picture holds the thing it is cut and laid and nothing is painted anew; else a WORKING picture ... on a sheet in
the four windows, shown as not approved").

Run: python3 assets-src/rider/won-mount/stage.py      (the record stage.json and the sheet; its words: stage-sheet.json)

WHAT IT DOES: it reads, and changes nothing of the game. The mount is the first a lord gives, by the data's own table
(src/data/tables.json, the Stable's order and each row's land). Its picture is THE KIT'S OWN CUT of the approved Round
picture (public/assets/ui/kit/register.json, the row `picture.<id>`, with the kit's own word of where it is from); the
ground is the painting of its lord's land from the menus' pack (public/assets/pictures/pack.json). Both are laid in the
boxes the carried layouts of Mount won keep for them (src/ui/layouts/mount_won/), in each window's own pixels
(src/data/ui/rules.json, `shapes`), by the game's own two rules, said again here in two functions:
  - a picture laid whole is never drawn larger than its file and stands in the middle of its box
    (src/ui/art-size.ts `artSize`; src/ui/art-fill.ts `wholeOf`): `whole_of`;
  - a picture that fills its box covers it, its shape kept, the middle in view (src/ui/art-fill.ts `fillOf`): `fill_of`.
tests/world/rider/won-mount-stage.test.ts holds every box of the record against the game's own two functions.

WHAT IT DOES NOT DO: it lays nothing in the game. Today the game draws NO mount at Mount won: the kit offers the body
for the Stable alone (pipeline/art/ui_kit.mjs, "THE BODY IS OFFERED FOR THE STABLE ALONE ... Mount won is a screen
over the ride"), and the composer leaves a picture out over a ride but for the land's ground (src/ui/compose.ts,
`overScene`, `wonGround`). The binder and the register are not the painter's. The sheet shows what the stage would
hold if the kit's cut were laid there as it is.

THE SHEET draws the ground, the mount and nothing else of the page as painted: the plates, the words and the buttons
are pale outlines of their boxes, the upright phone's ride behind its panel is a flat ground. The layouts' own wash
of the placeholder (its `fill` and `stroke`, read from the layout) is drawn in the first row and left out after it.

No number of the game is typed here: boxes are the layouts', the windows the rules', the sizes the files' own.
"""
import glob, importlib.util, json, os, re
from PIL import Image, ImageDraw, ImageFont


def _removes_nothing(path, *args, **kwargs):
    """THIS SCRIPT REMOVES NO FILE AND NO FOLDER (the prober's word of Dec 12, 2026, 9:46 PM MT; the lead's knp10 (2) of
    10:11 PM MT): where it removed one before, it now stops and names it. A COARSE STOP, set by one turning over all the
    painter's scripts and not yet read for this script alone: it is turned finer when this script is next needed."""
    import os as _os
    if _os.path.lexists(path):
        raise SystemExit(f'this script removes nothing: {path} lies there, in its way; it is moved by hand, on its owner\'s word, and never by this script')


HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


MAKE = load('plinth_make', os.path.join(HERE, '..', 'plinth', 'make.py'))   # the folder's own fonts, wrap, sha, stop
sha = MAKE.sha
LAYOUTS, KIT, PACK = 'src/ui/layouts/mount_won', 'public/assets/ui/kit', 'public/assets/pictures'
ART, SCENE, OWED = 'mount art ', 'scene: land painting ', 'PLACEHOLDER'   # the heads of the layouts' own names
APPROVED = 'Dusk Knight - Approved - '                                    # the mark of an approved Round picture's file
RECORD, WORDS = 'stage.json', 'stage-sheet.json'
# THE SHEET'S OWN (PICKS, none a number of the game): its margin; the two shares the whole windows are shown at; the
# colours of its ground, of its words, of an outline and of the flat ground behind the upright phone's panel; the
# qualities tried, the first that brings the sheet under the proofs' most bytes is kept; the record's digits; an outline's width
M, SMALL, MID = 24, 1 / 4, 1 / 3
PAPER, INK, LINE, FLAT, ROOM = (24, 24, 26), (236, 232, 220), (236, 232, 220), (38, 36, 40), (255, 214, 64)
QUALITIES = (MAKE.QUALITY, 88, 84, 80)
DIGITS = 4
EDGE = 2   # px added to an outline's width over the window's px per pt, so that it shows on the reduced windows


def stop(why):
    raise SystemExit('won mount: ' + why)


def data(rel):
    return json.load(open(os.path.join(ROOT, rel)))


def flat(els):
    for el in els:
        yield el
        yield from flat(el.get('children') or [])


def whole_of(box, file):
    """src/ui/art-fill.ts `wholeOf` over src/ui/art-size.ts `artSize`: whole in the box, never larger than the file, in the middle."""
    s = min(1, box[2] / file[0], box[3] / file[1])
    w, h = file[0] * s, file[1] * s
    return [box[0] + (box[2] - w) / 2, box[1] + (box[3] - h) / 2, w, h]


def fill_of(box, file):
    """src/ui/art-fill.ts `fillOf`: the box covered, the shape kept, the middle in view. The piece cut of the file, and where it is drawn."""
    s = max(box[2] / file[0], box[3] / file[1])
    w, h = min(box[2], file[0] * s), min(box[3], file[1] * s)
    cw, ch = min(file[0], w / s), min(file[1], h / s)
    return dict(cutPx=[(file[0] - cw) / 2, (file[1] - ch) / 2, cw, ch], drawnPx=[box[0] + (box[2] - w) / 2, box[1] + (box[3] - h) / 2, w, h], scale=s)


def share(room, file, drawn):
    """The share of its room a picture laid whole takes: its drawn width over the width it has when it fills the room, its shape kept."""
    return drawn[2] / (file[0] * min(room[2] / file[0], room[3] / file[1]))


def rnd(v):
    return [round(x, DIGITS) for x in v] if isinstance(v, (list, tuple)) else round(v, DIGITS)


def colour(text):
    """A layout's `rgba(r,g,b,a)` as four numbers; None where it is another kind of fill."""
    m = re.fullmatch(r'rgba\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*,\s*([0-9.]+)\s*\)', text or '')
    return None if m is None else (int(m[1]), int(m[2]), int(m[3]), float(m[4]))


def layout_of(mount, family):
    """The carried layout of Mount won, at the plain text size, that is composed for the mount in the window's family."""
    for path in sorted(glob.glob(os.path.join(ROOT, LAYOUTS, f'*_{family}.json'))):
        d = json.load(open(path))
        els = list(flat(d['elements']))
        if any(el['name'] == ART + mount for el in els) and any(el['name'].startswith(SCENE) for el in els):
            return os.path.relpath(path, ROOT).replace(os.sep, '/'), d
    stop(f'no layout of Mount won holds {mount} for {family}')


def laid(mount, family, shape, file):
    rel, d = layout_of(mount, family)
    by = shape['px_per_pt']
    art = next(el for el in flat(d['elements']) if el['name'] == ART + mount)
    room = [v * by for v in art['box']]
    drawn = whole_of(room, file)
    return d, dict(layout=rel, windowPx=[v * by for v in shape['pt']], pxPerPt=by, roomPx=rnd(room), drawnPx=rnd(drawn), shareOfRoom=rnd(share(room, file, drawn)))


def window(d, w, mount_im, ground_im, wash):
    """One window at its own pixels: the ground, the layout's wash where asked, the mount, and pale outlines of the rest."""
    by = w['pxPerPt']
    im = Image.new('RGB', tuple(int(v) for v in w['windowPx']), FLAT)
    c, x = w['ground']['cutPx'], w['ground']['drawnPx']
    piece = ground_im.crop((round(c[0]), round(c[1]), round(c[0] + c[2]), round(c[1] + c[3]))).resize((round(x[2]), round(x[3])), Image.LANCZOS)
    im.paste(piece, (round(x[0]), round(x[1])))
    over = Image.new('RGBA', im.size, (0, 0, 0, 0))
    pen = ImageDraw.Draw(over)
    for el in d['elements']:
        if el.get('box') is None:
            continue
        b = [v * by for v in el['box']]
        xy = (b[0], b[1], b[0] + b[2] - 1, b[1] + b[3] - 1)
        if el['name'].startswith(OWED):
            if wash:
                f, s = colour(el.get('fill')), colour(el.get('stroke'))
                if f is None or s is None:
                    stop(f'{el["name"]}: the placeholder names no plain fill and stroke')
                pen.rectangle(xy, fill=(f[0], f[1], f[2], round(f[3] * 255)), outline=(s[0], s[1], s[2], round(s[3] * 255)), width=max(1, round(el.get('stroke_w', 1) * by)))
        elif el['name'].startswith(ART):
            im.paste(Image.alpha_composite(im.convert('RGBA'), over).convert('RGB'))
            over = Image.new('RGBA', im.size, (0, 0, 0, 0)); pen = ImageDraw.Draw(over)
            at = w['drawnPx']
            pic = mount_im if (round(at[2]), round(at[3])) == mount_im.size else mount_im.resize((round(at[2]), round(at[3])), Image.LANCZOS)
            im.paste(pic, (round(at[0]), round(at[1])), pic)
        elif el.get('part') is not None or el.get('text_key') is not None:
            pen.rectangle(xy, outline=LINE + (170,), width=by + EDGE)
    im.paste(Image.alpha_composite(im.convert('RGBA'), over).convert('RGB'))
    return im


def main():
    words = data(os.path.join('assets-src/rider/won-mount', WORDS))
    table = data('src/data/tables.json')['tables']['mounts']
    shapes = data('src/data/ui/rules.json')['shapes']
    parts = data(f'{KIT}/register.json')['parts']
    pack = {s['name']: s for s in data(f'{PACK}/pack.json')['sheets']}
    land_of = lambda mid: (table['rows'][mid].get('lands') or [None])[0]
    won = [mid for mid in table['order'] if land_of(mid) is not None]      # the mounts a lord gives, in the Stable's order
    families = sorted(shapes)
    every = {}
    for mid in won:
        part = parts.get(f'picture.{mid}')
        if part is None:
            stop(f'the kit holds no picture.{mid}')
        every[mid] = dict(land=land_of(mid), row=f'picture.{mid}', px=part['size'], **{'from': part['from']},
                          windows={fam: laid(mid, fam, shapes[fam], part['size'])[1] for fam in families})
    first = won[0]
    part, land = parts[f'picture.{first}'], land_of(first)
    ground = pack.get(f'picture.{land}')
    if ground is None:
        stop(f'the menus\' pack holds no picture.{land}: the first mount\'s land has no ground to lay')
    mount_file, ground_file = f'public/assets/ui/{part["file"]}', f'{PACK}/{ground["file"]}'
    mount_im = Image.open(os.path.join(ROOT, mount_file)).convert('RGBA')
    ground_im = Image.open(os.path.join(ROOT, ground_file)).convert('RGB')
    if list(mount_im.size) != part['size'] or list(ground_im.size) != [ground['width'], ground['height']]:
        stop('a file is not as large as its row says')
    if not os.path.basename(part['from']).startswith(APPROVED):
        stop(f'{first}: the kit\'s cut is from no approved picture: {part["from"]}')
    windows, stills = {}, {}
    for fam in families:
        d, w = laid(first, fam, shapes[fam], part['size'])
        scene = next(el for el in flat(d['elements']) if el['name'].startswith(SCENE))
        if scene['name'] != SCENE + land:
            stop(f'{fam}: the layout lays {scene["name"]}, not the land of the data, {land}')
        room = [v * w['pxPerPt'] for v in scene['box']]
        g = fill_of(room, ground_im.size)
        w.update(scenePx=rnd(room), ground={k: rnd(v) for k, v in g.items()})
        windows[fam] = w
        stills[fam] = (window(d, w, mount_im, ground_im, True), window(d, w, mount_im, ground_im, False))

    # ---- the sheet ------------------------------------------------------------------------------------------------
    f_t, f_b, f_s = ImageFont.truetype(MAKE.BOLD, 30), ImageFont.truetype(MAKE.FONT, 18), ImageFont.truetype(MAKE.FONT, 15)
    small = lambda im, by: im.resize((round(im.width * by), round(im.height * by)), Image.LANCZOS)

    def room_of(fam):
        """The mount's room cut from the window at 100 percent, the room's own edge drawn round it."""
        r = windows[fam]['roomPx']
        cut = stills[fam][1].crop((round(r[0]), round(r[1]), round(r[0] + r[2]), round(r[1] + r[3])))
        ImageDraw.Draw(cut).rectangle((0, 0, cut.width - 1, cut.height - 1), outline=ROOM, width=2)
        return cut

    px = lambda fam: f'{int(windows[fam]["windowPx"][0])}x{int(windows[fam]["windowPx"][1])}'
    pct = lambda v: f'{round(v * 100)} percent'
    rows = [
        [(f'{fam}, {px(fam)}, WITH the layout\'s own wash of the placeholder, at {pct(SMALL)}', small(stills[fam][0], SMALL)) for fam in families],
        [(f'{fam}, {px(fam)}, the wash left out, at {pct(MID)}', small(stills[fam][1], MID)) for fam in families],
    ]
    crops = sorted(families, key=lambda fam: windows[fam]['roomPx'][2])
    label = lambda fam: (f'{fam}: THE ROOM THE LAYOUT KEEPS (yellow edge), {round(windows[fam]["roomPx"][2])}x{round(windows[fam]["roomPx"][3])} px, AT 100 PERCENT: the mount stands at its file\'s '
                         f'{part["size"][0]}x{part["size"][1]} px, {pct(windows[fam]["shareOfRoom"])} of the room\'s fit', room_of(fam))
    rows += [[label(fam) for fam in crops[:-1]], [label(crops[-1])]]
    W = max(sum(im.width for _, im in r) + M * (len(r) + 1) for r in rows)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    table_lines = ['EVERY MOUNT A LORD GIVES, the share of its room the kit\'s cut takes when laid whole (' + ', '.join(families) + '):'] + [
        f'{mid} ({e["land"]}; {e["px"][0]}x{e["px"][1]} px; from {"an approved Round picture" if os.path.basename(e["from"]).startswith(APPROVED) else "NO approved picture: " + os.path.basename(e["from"])}): '
        + ', '.join(pct(e['windows'][fam]['shareOfRoom']) for fam in families) for mid, e in every.items()]
    not_approved = [mid for mid, e in every.items() if not os.path.basename(e['from']).startswith(APPROVED)]
    lacks = sorted({e['land'] for e in every.values() if f'picture.{e["land"]}' not in pack})
    scales = ', '.join('%.2f' % windows[fam]['ground']['scale'] for fam in families)
    lacking = ("The menus' pack holds no painting of " + ', '.join(lacks) + ': under the mounts of those lands no ground would be laid today. ') if lacks else ''
    auto = (f"MEASURED by stage.py: the mount shown is {first}, the first a lord gives by the data, on the painting of {land} from the menus' pack ({ground['width']}x{ground['height']} px, "
            f"drawn {scales} times its file in {', '.join(families)}). " + lacking +
            'Pale outlines: the boxes of the page\'s plates, words and buttons, not painted here. The flat ground round the upright phone\'s panel stands for the ride, which is not drawn.')
    head = [(f_t, words['title']), (f_b, MAKE.STATUS), (f_b, words['says']), (f_s, auto)] + [(f_s, l) for l in table_lines] + [(f_b, 'WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md): ' + words['faults'])]
    lines = [(fo, l) for fo, t in head for l in MAKE.wrap(probe, t, fo, W - 2 * M)]
    H = sum(fo.size + 7 for fo, _ in lines) + M + sum(max(im.height for _, im in r) + 30 + M for r in rows)
    sheet = Image.new('RGB', (W, H), PAPER)
    pen = ImageDraw.Draw(sheet)
    y = M // 2
    for fo, l in lines:
        pen.text((M, y), l, font=fo, fill=INK); y += fo.size + 7
    y += M // 2
    for r in rows:
        x = M
        for text, im in r:
            for i, l in enumerate(MAKE.wrap(probe, text, f_s, im.width)[:2]):
                pen.text((x, y + i * 18 - 12), l, font=f_s, fill=INK)
            sheet.paste(im, (x, y + 30)); x += im.width + M
        y += max(im.height for _, im in r) + 30 + M
    folder = os.path.join(HERE, '..', 'proof')
    name = f'Dusk Knight - {words["file"]} - {sheet.width}x{sheet.height}.jpg'
    out = os.path.join(folder, name)
    # the sheet this script wrote before, by the one whole name its own record holds, goes when the new one has another name
    if os.path.exists(os.path.join(HERE, RECORD)):
        was = os.path.normpath(os.path.join(HERE, json.load(open(os.path.join(HERE, RECORD)))['sheet']['file']))
        if was != os.path.normpath(out) and os.path.dirname(was) == os.path.normpath(folder) and os.path.exists(was):
            _removes_nothing(was)
    for q in QUALITIES:
        sheet.save(out, quality=q)
        if os.path.getsize(out) < MAKE.MOST:
            break
    else:
        stop(f'the sheet is {os.path.getsize(out)} B at the least quality tried')
    record = dict(
        what='The won mount on the stage of Mount won: the kit\'s cut of the approved Round picture laid in the rooms the carried layouts keep, by the game\'s own two rules, on one sheet in the four windows.',
        row='O1727',
        status='A WORKING SHEET, NOT APPROVED. Laid by a script; nothing is painted anew.',
        takes=0,
        bound='nowhere: the game draws no mount at Mount won today (the kit offers the body for the Stable alone; the composer leaves a picture out over a ride but for the land\'s ground)',
        pack='none: the script lays nothing in a pack and writes nothing under public/',
        rules=dict(whole='src/ui/art-fill.ts wholeOf (src/ui/art-size.ts artSize)', fill='src/ui/art-fill.ts fillOf'),
        mount={'id': first, 'row': f'picture.{first}', 'file': mount_file, 'sha256': sha(os.path.join(ROOT, mount_file)), 'px': part['size'], 'from': part['from'], 'registerStatus': part['status']},
        ground=dict(land=land, row=f'picture.{land}', file=ground_file, sha256=sha(os.path.join(ROOT, ground_file)), px=[ground['width'], ground['height']]),
        windows=windows,
        everyMount=every,
        notFromAnApprovedPicture=not_approved,
        landsThePackLacks=lacks,
        sheet=dict(file='../proof/' + name, bytes=os.path.getsize(out), sha256=sha(out), quality=q),
    )
    with open(os.path.join(HERE, RECORD), 'w') as fh:
        json.dump(record, fh, indent=1)
        fh.write('\n')
    print(f'{RECORD} and the sheet written: {name}, {os.path.getsize(out)} B at quality {q}')


if __name__ == '__main__':
    main()
