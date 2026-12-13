#!/usr/bin/env python3
"""THE PLATE OF THE SECOND REVEAL TAKE OF MOUNT WON, LAND 1: A PLATE MADE BY THIS SCRIPT THAT MARKS WHERE AND HOW LARGE
THE FIGURE STANDS (the lead's knp10 (1) of Dec 12, 2026, 10:11 PM MT: "ONE second take on this word: the same model,
the same words, with the plate made by script that marks where and how large the figure stands"; Q2: "one painting, a
piece cut for each window, held in a record, as the Titles painting is cut. The record names each windows box by its
numbers, and one test holds that the figures box lies whole inside the room in all four windows"; the mapper's row
O1727).

Run: python3 assets-src/rider/won-mount/plate.py     (writes the record plate.json and the plate plate.png, its own two)

WHAT IT DOES: it reads, and changes nothing of the game. The mount is the first a lord gives, by the data's own table.
The painting's place is the box the carried layouts of Mount won keep under the name `PLACEHOLDER reveal painting
owed`, the mount's room the box named `mount art <id>`, in each window's own pixels (as reveal.py reads them). The
painting has the size of the first take's file (the model's own file at this shape).
  - A WINDOW'S PIECE (`piece_of`): the figure is drawn as large as its room holds, and the piece is never drawn up
    more than the Title's own painting is drawn up in that family (the kit's `art.title.<family>` laid by the game's
    rule over the Title's place; never less than the file's own size). The piece has the place's shape and lies in
    the painting; the figure's box lies whole in the room, its middle as near the room's middle as the painting
    allows. Where no such piece is, there is none.
  - THE LARGEST FIGURE (`largest`): the widest box of the shape of the kit's cut of the approved picture for which one
    place on the painting gives every window a piece.
  - THE PLATE'S FIGURE: the largest less the spare (a PICK, so that a take that misses the plate a little still
    fits), set in the middle of where it may stand.
  - THE PLATE: two flat bands, the sky and the meadow, and the kit's cut of the approved picture laid whole in the
    figure's box. It is a plate for the model's eye: no picture of the game.
tests/world/rider/won-mount-plate.test.ts holds every box of the record.

WHAT IT DOES NOT DO: it makes no take and names no model; it lays nothing in the game, writes nothing under public/ and
cuts nothing into a pack; it removes no file (it writes its own two names and no other).

No number of the game is typed here: boxes are the layouts', the windows the rules', the sizes the files' own.
"""
import importlib.util, json, os
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


STAGE = load('won_mount_stage_for_plate', os.path.join(HERE, 'stage.py'))   # the folder's own rules and layouts
MAKE = STAGE.MAKE                                                          # the rider's sha
sha, flat, data = MAKE.sha, STAGE.flat, STAGE.data
AT = 'assets-src/rider/won-mount'
OWED = 'PLACEHOLDER reveal painting owed'             # the head of the layouts' own name of the painting's place
TITLE = 'PLACEHOLDER ART OWED: Title painting'        # the head of the Title's layouts' own name of its painting's place
TITLES = 'src/ui/layouts/title'
SIZE_OF = 'assets-src/rider/original/t16_won_mount_reveal.png'   # the first take: the model's own file at this shape
WORDS = 'assets-src/rider/prompts/t17_won_mount_reveal.txt'      # the words of the second take, which name this plate
RECORD, PLATE = 'plate.json', 'plate.png'
# PICKS of the painter's, none a number of the game:
SPARE = 1 / 10            # the plate's figure is this share narrower than the largest, for a take that misses a little
GROUND = 1 / 3            # the meadow's far edge stands this share of the figure's height over the lowest hoof
SKY, MEADOW = (170, 182, 214), (122, 150, 86)   # the plate's two flat bands
NEAR = 1e-6               # how near two measures of one edge stand (an edge met twice by two sums)
DIGITS = 9


def stop(why):
    raise SystemExit('reveal plate: ' + why)


def rnd(v):
    return [round(x, DIGITS) for x in v] if isinstance(v, (list, tuple)) else round(v, DIGITS)


def piece_of(fig, size, place, room, most):
    """The piece of the painting a window is given, or None: the figure as large as its room holds and the piece no
    more drawn up than `most`; the place's shape; in the painting; the figure whole in the room, its middle as near
    the room's middle as the painting allows."""
    fx, fy, fw, fh = fig
    pw, ph = place[2], place[3]
    rx, ry, rw, rh = room[0] - place[0], room[1] - place[1], room[2], room[3]
    s = min(most, rw / fw, rh / fh)
    if s < max(pw / size[0], ph / size[1]) - NEAR:
        return None
    lo = [max(0, fx + fw - (rx + rw) / s), max(0, fy + fh - (ry + rh) / s)]
    hi = [min(size[0] - pw / s, fx - rx / s), min(size[1] - ph / s, fy - ry / s)]
    if lo[0] > hi[0] + NEAR or lo[1] > hi[1] + NEAR:
        return None
    want = [fx + fw / 2 - (rx + rw / 2) / s, fy + fh / 2 - (ry + rh / 2) / s]
    at = [min(max(want[i], lo[i]), max(lo[i], hi[i])) for i in range(2)]
    return dict(scale=s, cutPx=[at[0], at[1], pw / s, ph / s], drawnPx=list(place),
                figurePx=[place[0] + (fx - at[0]) * s, place[1] + (fy - at[1]) * s, fw * s, fh * s],
                shareOfTheRoomsFit=s / min(rw / fw, rh / fh))


def may_stand(fw, shape, size, wins):
    """Where on the painting a figure of this width may stand so that every window has a piece: the span of its left
    edge and of its top edge, or None."""
    fh = fw / shape
    xl, xh, yl, yh = 0, size[0], 0, size[1]
    for w in wins.values():
        place, room = w['placePx'], w['roomPx']
        pw, ph = place[2], place[3]
        rx, ry, rw, rh = room[0] - place[0], room[1] - place[1], room[2], room[3]
        s = min(w['mostDrawnUp'], rw / fw, rh / fh)
        if s < w['coverScale']:
            return None
        xl, xh = max(xl, rx / s), min(xh, size[0] - (pw - rx - rw) / s - fw)
        yl, yh = max(yl, ry / s), min(yh, size[1] - (ph - ry - rh) / s - fh)
    return None if xl > xh or yl > yh else (xl, xh, yl, yh)


def largest(shape, size, wins):
    """The widest figure, in whole pixels of the painting, that may stand somewhere."""
    fw = next((n for n in range(size[0], 0, -1) if may_stand(n, shape, size, wins) is not None), None)
    if fw is None:
        stop('no figure of this shape fits the four windows on one painting')
    return fw


def windows_of(mount, size):
    """The four windows: the painting's place, the mount's room, and how far the Title's own painting is drawn up."""
    shapes = data('src/data/ui/rules.json')['shapes']
    parts = data(f'{STAGE.KIT}/register.json')['parts']
    wins = {}
    for fam in sorted(shapes):
        rel, d = STAGE.layout_of(mount, fam)
        by = shapes[fam]['px_per_pt']
        els = list(flat(d['elements']))
        owed = next((el for el in els if el['name'].startswith(OWED)), None)
        if owed is None:
            stop(f'{fam}: the layout names no place for the painting owed')
        art = next(el for el in els if el['name'] == STAGE.ART + mount)
        place, room = [v * by for v in owed['box']], [v * by for v in art['box']]
        title = None
        for name in sorted(os.listdir(os.path.join(ROOT, TITLES))):
            if not name.endswith(f'_{fam}.json'):
                continue
            el = next((e for e in flat(data(f'{TITLES}/{name}')['elements']) if e['name'].startswith(TITLE)), None)
            if el is not None:
                part = f'art.title.{fam}'
                file = parts[part]['size']
                box = [v * by for v in el['box']]
                title = dict(layout=f'{TITLES}/{name}', part=part, placePx=rnd(box), filePx=file, drawnUp=rnd(STAGE.fill_of(box, file)['scale']))
                break
        if title is None:
            stop(f'{fam}: no layout of the Title names its painting\'s place')
        wins[fam] = dict(layout=rel, windowPx=[v * by for v in shapes[fam]['pt']], pxPerPt=by, placePx=rnd(place), roomPx=rnd(room), title=title,
                         mostDrawnUp=max(1, title['drawnUp']), coverScale=rnd(max(place[2] / size[0], place[3] / size[1])))
    return wins


def laid(fig, size, wins):
    """The record's four windows for a figure's box: each with its piece, or a stop that names the window with none."""
    out = {}
    for fam, w in wins.items():
        p = piece_of(fig, size, w['placePx'], w['roomPx'], w['mostDrawnUp'])
        if p is None:
            stop(f'{fam}: no piece of the painting holds the figure\'s box whole in the room')
        out[fam] = dict(w, **{k: rnd(v) for k, v in p.items()})
    return out


def main():
    table = data('src/data/tables.json')['tables']['mounts']
    land_of = lambda mid: (table['rows'][mid].get('lands') or [None])[0]
    first = next(mid for mid in table['order'] if land_of(mid) is not None)   # the first mount a lord gives, by the Stable's order
    part = data(f'{STAGE.KIT}/register.json')['parts'][f'picture.{first}']
    cut_rel = f'public/assets/ui/{part["file"]}'
    for rel in (SIZE_OF, cut_rel, WORDS):
        if not os.path.exists(os.path.join(ROOT, rel)):
            stop(f'{rel} is not on this tree')
    size = list(Image.open(os.path.join(ROOT, SIZE_OF)).size)
    cut = Image.open(os.path.join(ROOT, cut_rel)).convert('RGBA')
    if cut.split()[3].getbbox() != (0, 0) + cut.size:
        stop('the kit\'s cut does not fill its file: its shape is not the figure\'s')
    shape = cut.width / cut.height
    wins = windows_of(first, size)
    most = largest(shape, size, wins)
    xl, xh, yl, yh = may_stand(most, shape, size, wins)
    big = [(xl + xh) / 2, (yl + yh) / 2, most, most / shape]
    fw = int(most * (1 - SPARE))
    fh = round(fw / shape)
    xl, xh, yl, yh = may_stand(fw, fw / fh, size, wins)
    fig = [round((xl + xh) / 2), round((yl + yh) / 2), fw, fh]
    windows = laid(fig, size, wins)
    laid(big, size, wins)                                                    # the largest too has a piece in every window, or a stop

    ground = round(fig[1] + fig[3] * (1 - GROUND))
    plate = Image.new('RGB', tuple(size), SKY)
    plate.paste(MEADOW, (0, ground, size[0], size[1]))
    plate.paste(cut.resize((fw, fh), Image.LANCZOS), (fig[0], fig[1]), cut.resize((fw, fh), Image.LANCZOS))
    out = os.path.join(HERE, PLATE)
    plate.save(out, optimize=True)
    record = dict(
        what='The plate of the second reveal take of Mount won, land 1: made by a script, it marks where and how large the figure stands on the painting, so that one painting gives each of the four windows a piece with the figure whole in the mount\'s room.',
        row='O1727',
        status='A PLATE FOR THE MODEL\'S EYE, MADE BY A SCRIPT: NO PICTURE OF THE GAME, not approved, no take. The lead\'s knp10 (1): one second take, no third before Brandon or the lead has spoken.',
        bound='nowhere: neither the kit\'s register nor a pack names the plate',
        pack='none: the script lays nothing in a pack and writes nothing under public/',
        rules=dict(piece='plate.py piece_of', largest='plate.py largest', fill='src/ui/art-fill.ts fillOf (the Title\'s painting over its place)'),
        mount=dict(id=first, land=land_of(first)),
        painting=dict(px=size, sizeOf=SIZE_OF),
        cut=dict(file=cut_rel, sha256=sha(os.path.join(ROOT, cut_rel)), px=list(cut.size)),
        picks=dict(spare=SPARE, ground=GROUND, sky=list(SKY), meadow=list(MEADOW)),
        largest=dict(boxPx=rnd(big), mayStandPx=dict(left=rnd([xl, xh]), top=rnd([yl, yh]))),
        figure=dict(boxPx=fig, groundLinePx=ground,
                    shares=dict(left=rnd(fig[0] / size[0]), right=rnd((fig[0] + fw) / size[0]), top=rnd(fig[1] / size[1]), bottom=rnd((fig[1] + fh) / size[1]),
                                width=rnd(fw / size[0]), height=rnd(fh / size[1]), groundLine=rnd(ground / size[1]))),
        windows=windows,
        plate=dict(file=PLATE, px=size, bytes=os.path.getsize(out), sha256=sha(out)),
        words=dict(file=WORDS, sha256=sha(os.path.join(ROOT, WORDS))),
    )
    with open(os.path.join(HERE, RECORD), 'w') as fh_:
        json.dump(record, fh_, indent=1)
        fh_.write('\n')
    print(f'{RECORD} and {PLATE} written: the figure {fig}, the largest {most} px wide; ' +
          '; '.join(f'{fam} at {w["scale"]:.3f}, {w["shareOfTheRoomsFit"]:.2f} of the room\'s fit' for fam, w in windows.items()))


if __name__ == '__main__':
    main()
