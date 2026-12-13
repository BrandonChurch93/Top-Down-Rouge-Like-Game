#!/usr/bin/env python3
"""THE TWO REVEAL TAKES OF MOUNT WON, LAND 1, LAID BY THIS SCRIPT IN THE FOUR WINDOWS SIDE BY SIDE, AND THE PIECE EACH
WINDOW IS GIVEN OF THE SECOND, HELD IN A RECORD, on ONE WORKING SHEET, NOT APPROVED (the lead's knp10 (1) of Dec 12,
2026, 10:11 PM MT: "Lay it in the four windows beside the first on one sheet. NO THIRD TAKE before Brandon or I have
spoken. It is bound nowhere and cut into no pack"; Q2: "one painting, a piece cut for each window, held in a record, as
the Titles painting is cut. The record names each windows box by its numbers, and one test holds that the figures box
lies whole inside the room in all four windows"; the mapper's row O1727).

Run: python3 assets-src/rider/won-mount/pieces.py     (the record pieces.json and the sheet; its words: pieces-sheet.json)

WHAT IT DOES: it reads, and changes nothing of the game. The first take, its words and its figure's box are those
reveal-sheet.json names; the second take, its words, its plate and its figure's box those pieces-sheet.json names. For
each take and each of the four windows it asks plate.py's own rule (`piece_of`) for THE PIECE: the figure as large as
the mount's room holds, the painting never drawn up more than the Title's own is in that family, the piece of its
place's shape and in the painting, the figure's box whole in the room. Where a take has no such piece in a window the
record says so (`fits` false) and the sheet lays it the way reveal.py does (`cut_for`: the largest piece that sets the
figure's middle on the room's middle), so that an eye sees by how much it misses.
tests/world/rider/won-mount-pieces.test.ts holds every box of the record.

THE FIGURE'S BOX of a take is a PICK of the painter's, read by eye on the take (pixels of the take): from the tip of
the cape to the tip of the lance, from the top of the plume to the lowest hoof. The sheet draws it on the take.

WHAT IT DOES NOT DO: it makes no take and names no model but as the words files say it; it lays nothing in the game,
writes nothing under public/ and cuts nothing into a pack; it removes no file: where the sheet it wrote before, by the
one whole name its own record holds, has another name than the new one and still lies there, it stops.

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


REVEAL = load('won_mount_reveal_for_pieces', os.path.join(HERE, 'reveal.py'))   # the first take's laying: cut_for, lay, outlines
PLATE = load('won_mount_plate_for_pieces', os.path.join(HERE, 'plate.py'))      # the windows and the rule of a piece
STAGE, MAKE = REVEAL.STAGE, REVEAL.MAKE
sha, flat, data = MAKE.sha, STAGE.flat, STAGE.data
AT = 'assets-src/rider/won-mount'
RECORD, WORDS, FIRST = 'pieces.json', 'pieces-sheet.json', 'reveal-sheet.json'
# THE SHEET'S OWN (PICKS, none a number of the game): its margin; the share the whole windows and the whole takes are
# shown at; the share the plate is shown at; the pixels of the window kept round the mount's room where it is shown at
# 100 percent; the colours; the qualities tried, the first that brings the sheet under the proofs' most bytes is kept
M, SHOWN, LESS, ROUND = STAGE.M, 2 / 5, 1 / 5, 60
PAPER, INK, BOX = STAGE.PAPER, STAGE.INK, (64, 255, 255)
QUALITIES = (MAKE.QUALITY, 88, 84, 80, 76, 72)
DIGITS = 9


def stop(why):
    raise SystemExit('reveal pieces: ' + why)


def rnd(v):
    return [round(x, DIGITS) for x in v] if isinstance(v, (list, tuple)) else round(v, DIGITS)


def within(inner, outer):
    return (inner[0] >= outer[0] - PLATE.NEAR and inner[1] >= outer[1] - PLATE.NEAR and
            inner[0] + inner[2] <= outer[0] + outer[2] + PLATE.NEAR and inner[1] + inner[3] <= outer[1] + outer[3] + PLATE.NEAR)


def take_of(t, fig):
    for rel in [t['file'], t['words']] + t['passedIn']:
        if not os.path.exists(os.path.join(ROOT, rel)):
            stop(f'{rel} is not on this tree')
    im = Image.open(os.path.join(ROOT, t['file'])).convert('RGB')
    if fig[0] < 0 or fig[1] < 0 or fig[0] + fig[2] > im.width or fig[1] + fig[3] > im.height:
        stop(f'{t["file"]}: the figure\'s box does not lie in the take')
    return im


def main():
    words = data(os.path.join(AT, WORDS))
    first_words = data(os.path.join(AT, FIRST))
    plate = data(os.path.join(AT, PLATE.RECORD))
    table = data('src/data/tables.json')['tables']['mounts']
    shapes = data('src/data/ui/rules.json')['shapes']
    parts = data(f'{STAGE.KIT}/register.json')['parts']
    land_of = lambda mid: (table['rows'][mid].get('lands') or [None])[0]
    mount = next(mid for mid in table['order'] if land_of(mid) is not None)   # the first mount a lord gives, by the Stable's order
    part = parts[f'picture.{mount}']
    mount_im = Image.open(os.path.join(ROOT, f'public/assets/ui/{part["file"]}')).convert('RGBA')
    takes = [('first', first_words['take'], first_words['figureBoxPx']), ('second', words['take'], words['figureBoxPx'])]
    ims = {name: take_of(t, fig) for name, t, fig in takes}
    if ims['first'].size != ims['second'].size:
        stop('the two takes are not of one size')
    size = list(ims['second'].size)
    if plate['painting']['px'] != size or sha(os.path.join(HERE, plate['plate']['file'])) != plate['plate']['sha256']:
        stop('the plate\'s record is not of this painting\'s size, or the plate is not the record\'s')
    if words['take']['passedIn'][-1] != f'{AT}/{plate["plate"]["file"]}':
        stop('the last picture passed in to the second take is not the plate')
    wins = PLATE.windows_of(mount, size)
    families = sorted(wins)
    layouts = {fam: STAGE.laid(mount, fam, shapes[fam], part['size'])[0] for fam in families}

    record_takes, stills, rooms = {}, {}, {}
    for name, t, fig in takes:
        laid = {}
        for fam in families:
            w = wins[fam]
            place, room = w['placePx'], w['roomPx']
            p = PLATE.piece_of(fig, size, place, room, w['mostDrawnUp'])
            if p is None:
                c = REVEAL.cut_for(place, room, size, fig)
                shown = dict(by='reveal.py cut_for (no piece holds the figure whole in the room)', cutPx=c['cutPx'], drawnPx=c['drawnPx'], scale=c['scale'],
                             figurePx=REVEAL.drawn_of(fig, c['cutPx'], c['drawnPx'], c['scale']))
            else:
                shown = dict(by='plate.py piece_of', cutPx=p['cutPx'], drawnPx=p['drawnPx'], scale=p['scale'], figurePx=p['figurePx'])
            fit = min(room[2] / fig[2], room[3] / fig[3])
            shown.update(timesTheRoomsFit=shown['scale'] / fit, shareOfFigureInRoom=REVEAL.share_in(shown['figurePx'], room))
            fits = p is not None and within(shown['figurePx'], room)
            laid[fam] = dict(layout=w['layout'], windowPx=w['windowPx'], pxPerPt=w['pxPerPt'], placePx=w['placePx'], roomPx=w['roomPx'],
                             mostDrawnUp=w['mostDrawnUp'], coverScale=w['coverScale'], fits=fits, shown={k: rnd(v) if not isinstance(v, str) else v for k, v in shown.items()})
            base = Image.new('RGB', tuple(int(v) for v in w['windowPx']), STAGE.FLAT)
            REVEAL.lay(base, ims[name], shown['cutPx'], shown['drawnPx'], place)
            r = [max(place[0], room[0] - ROUND), max(place[1], room[1] - ROUND), min(place[0] + place[2], room[0] + room[2] + ROUND), min(place[1] + place[3], room[1] + room[3] + ROUND)]
            rooms[name, fam] = base.crop(tuple(round(v) for v in r))
            stills[name, fam] = REVEAL.outlines(base, layouts[fam], w['pxPerPt'], room)
        record_takes[name] = dict(
            file=t['file'], sha256=sha(os.path.join(ROOT, t['file'])), px=size, model=t['model'], aspect=t['aspect'], made=t['made'],
            words=t['words'], wordsSha256=sha(os.path.join(ROOT, t['words'])), passedIn=[dict(file=rel, sha256=sha(os.path.join(ROOT, rel))) for rel in t['passedIn']],
            figure=dict(boxPx=fig, shareOfTheTakesWidth=rnd(fig[2] / size[0]), pick='read by eye on the take; drawn on the sheet'),
            fitsAllFour=all(l['fits'] for l in laid.values()), windows=laid)
    pf = plate['figure']['boxPx']
    sf = words['figureBoxPx']
    record_takes['second']['figure']['againstThePlatePx'] = dict(plate=pf, left=sf[0] - pf[0], top=sf[1] - pf[1], right=sf[0] + sf[2] - pf[0] - pf[2],
                                                                 bottom=sf[1] + sf[3] - pf[1] - pf[3], timesThePlatesWidth=rnd(sf[2] / pf[2]))

    # ---- the sheet ------------------------------------------------------------------------------------------------
    f_t, f_b, f_s = ImageFont.truetype(MAKE.BOLD, 30), ImageFont.truetype(MAKE.FONT, 18), ImageFont.truetype(MAKE.FONT, 15)
    small = lambda im, by: im.resize((round(im.width * by), round(im.height * by)), Image.LANCZOS)
    px = lambda fam: f'{int(wins[fam]["windowPx"][0])}x{int(wins[fam]["windowPx"][1])}'
    pct = lambda v: f'{round(v * 100)} percent'
    order = ('first', 'second')
    head_of = dict(first='THE FIRST TAKE', second='THE SECOND TAKE')

    def said(name, fam):
        l = record_takes[name]['windows'][fam]
        s = l['shown']
        if l['fits']:
            return f'{head_of[name]}, ITS PIECE: drawn at {s["scale"]:.2f} of its file; THE FIGURE WHOLE IN ITS ROOM, {s["timesTheRoomsFit"]:.2f} of what the room holds'
        return (f'{head_of[name]}, NO PIECE FITS: at {s["scale"]:.2f} of its file the figure is {s["timesTheRoomsFit"]:.2f} times what its room holds, '
                f'{pct(s["shareOfFigureInRoom"])} of it in the room')

    rows = [[(f'{fam}, {px(fam)}, at {pct(SHOWN)}: ' + said(name, fam), small(stills[name, fam], SHOWN)) for name in order] for fam in families]
    for fam in (families[0], max(families, key=lambda f: wins[f]['windowPx'][1])):
        rows.append([(f'{fam}: THE MOUNT\'S ROOM AT 100 PERCENT of the window\'s pixels, {head_of[name]}, no outline drawn', rooms[name, fam]) for name in order] +
                    ([('PASSED IN, 1: the kit\'s cut of the approved picture, at its file\'s size: THE MOUNT HE HAS JUST RIDDEN',
                       Image.alpha_composite(Image.new('RGBA', mount_im.size, PAPER + (255,)), mount_im).convert('RGB'))] if fam == families[0] else []))
    whole = []
    for name, t, fig in takes:
        marked = ims[name].copy()
        ImageDraw.Draw(marked).rectangle((fig[0], fig[1], fig[0] + fig[2] - 1, fig[1] + fig[3] - 1), outline=BOX, width=6)
        whole.append((f'{head_of[name]} WHOLE, {size[0]}x{size[1]} px, at {pct(SHOWN)}, with THE FIGURE\'S BOX (a pick, read by eye): {fig[2]}x{fig[3]} px, '
                      f'{pct(fig[2] / size[0])} of the take\'s width', small(marked, SHOWN)))
    whole.append((f'THE PLATE of the second take, made by plate.py, at {pct(LESS)}: its figure {pf[2]}x{pf[3]} px, {pct(pf[2] / size[0])} of the width',
                  small(Image.open(os.path.join(HERE, plate['plate']['file'])).convert('RGB'), LESS)))
    rows.append(whole)
    W = max(sum(im.width for _, im in r) + M * (len(r) + 1) for r in rows)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    auto = ('MEASURED by pieces.py: ' + ' '.join(
        f"{head_of[name]} is {t['file']} ({size[0]}x{size[1]} px), model {t['model']}, made {t['made']}; its words {t['words']}; "
        f"the figure's box whole in the room in {sum(l['fits'] for l in record_takes[name]['windows'].values())} of {len(families)} windows." for name, t, _ in takes) +
            f' The mount is {mount}, its land {land_of(mount)}. Yellow edge: the room the layout keeps for the mount. Pale outlines: the boxes of the page\'s plates, '
            'words and buttons, not painted here; in the game they lie OVER the painting. The flat ground round the upright phone\'s panel stands for the ride, which is not drawn.')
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
            label = MAKE.wrap(probe, text, f_s, max(im.width, 280))
            if len(label) > 3:                                              # no label is cut short without a word
                stop(f'a label is longer than the three lines it is given: {text}')
            for i, l in enumerate(label):
                pen.text((x, y + i * 18), l, font=f_s, fill=INK)
            sheet.paste(im, (x, y + LABEL)); x += im.width + M
        y += max(im.height for _, im in r) + LABEL + M
    folder = os.path.join(HERE, '..', 'proof')
    name = f'Dusk Knight - {words["file"]} - {sheet.width}x{sheet.height}.jpg'
    out = os.path.join(folder, name)
    # THE SCRIPT REMOVES NO FILE: where the sheet it wrote before, by the one whole name its own record holds, has
    # another name than the new one and still lies there, it stops and writes nothing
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
        what='The two reveal takes of Mount won for land 1 laid in the four windows side by side, and the piece of the painting each window is given, by its numbers.',
        row='O1727',
        status='WORKING PICTURES ON A WORKING SHEET, NOT APPROVED. Two takes; no third before Brandon or the lead has spoken (the lead\'s knp10 (1)).',
        takesMade=len(takes),
        bound='nowhere: the game lays no painting at Mount won but the land\'s ground; neither the kit\'s register nor a pack names a take',
        pack='none: the script lays nothing in a pack and writes nothing under public/',
        rules=dict(piece='plate.py piece_of', noPiece='reveal.py cut_for', title='src/ui/art-fill.ts fillOf (the Title\'s painting over its place)'),
        mount=dict(id=mount, land=land_of(mount)),
        plate=dict(file=plate['plate']['file'], sha256=plate['plate']['sha256'], figureBoxPx=pf),
        takes=record_takes,
        sheet=dict(file='../proof/' + name, bytes=os.path.getsize(out), sha256=sha(out), quality=q),
    )
    with open(os.path.join(HERE, RECORD), 'w') as fh:
        json.dump(record, fh, indent=1)
        fh.write('\n')
    print(f'{RECORD} and the sheet written: {name}, {os.path.getsize(out)} B at quality {q}; ' +
          '; '.join(f'{n}: whole in the room in {sum(l["fits"] for l in record_takes[n]["windows"].values())} of {len(families)}' for n in order))


if __name__ == '__main__':
    main()
