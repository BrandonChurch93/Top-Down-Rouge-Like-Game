#!/usr/bin/env python3
"""THE OUTFITTER, SEVENTH PIECE: the looks whose Round pictures hold NO ROW of the approved list, CUT by this script,
each figure whole at its own pixels, and LAID in the two rooms of their tab of the Outfitter in the four windows, on
ONE WORKING SHEET a tab, NOT APPROVED (the mapper's row O1723: "The Outfitter's plinth holds no figure and its tiles
are bare").

Run: python3 assets-src/rider/outfitter/unlisted.py --words <words.json> --from <folder>            (the cuts and the record)
     python3 assets-src/rider/outfitter/unlisted.py --words <words.json> --from <folder> --sheet    (and the sheet, written once)
     python3 assets-src/rider/outfitter/unlisted.py --words <words.json> --from <folder> --look <file.jpg>
                                              (the sheet to a scratch file alone: no cut, no record and no sheet is written)

<words.json> is a file of this folder, by its name alone: it names the tab (the catalogue's group, the carried layout),
the record and the folder of the cuts, and each Round picture by its key, its file's name and its blob's id.
<folder> holds the Round pictures under their own file names. This tree does not hold them (references/drafts is not
laid here): they are written from the store by their blobs' ids.

BY WHOSE WORD: the first piece and the third cut a Round picture only by its row of references/approved/APPROVED.tsv,
and stop where there is none. These Round pictures hold none. The lead's kp128 (1) of Dec 13, 2026, 3:47 AM MT: "cuts
of CO5, CO6, CO8 and CO9 to CO13 are used as WORKING looks, each shown as not approved, named on its sheet as holding
no row of the approved list, and named to Brandon in a status." So this script cuts them, says of every source and of
every cut that it holds no row, and stops on a key that DOES hold a row (that one is cut.py's or dyes.py's).

PICK (the painter's, rule 24, this script alone; no number of the game): a source is taken by its blob's id, the git
id of its bytes, as its words file names it. The approved list gives a sheet's bytes and its sha256, and these sheets
are no rows of it; the plan is silent on how a Round picture with no row is told from another file of its name. UNDO:
once a sheet is a row of the approved list its key goes from the words file here and it is cut by its row.
PICK (the same, this working sheet's script alone): the measure below and how many looks a row of the sheet holds
(`aRow` of the words file). game-plan/GAME-PLAN-systems.md l.516 says the Outfitter shows the owned look; the plan is
silent on how a look's picture is measured or laid on a working sheet. UNDO: the four fields named below go from the
record and `aRow` from the words; the cuts stand.

WHAT IT DOES: it reads, and changes nothing of the game. Which look is which figure is the catalogue's own word
(src/data/catalogue.json, the tab's group, column `Picture`: `<sheet>-<n>`): the n-th figure of the sheet in reading
order. What a figure is, and how it is cut, is the first piece's (cut.py `figures`, `cut_of`): nothing is scaled and
no pixel of a figure is changed. A look of the group that is not cut is named in the record with its reason.
A ROUND PICTURE THAT IS ONE LOOK (the second lot, the armours of Round 4): where the words file's key is the
`<sheet>-<n>` whole (CO9-3; the catalogue's `CO9-1 take 2` is the key CO9-1 and the file of that take), the store
holds one file for that one look. It must hold ONE figure, which is the look; its file's name must hold the
catalogue's `Picture` whole; two rows of the catalogue naming it, or another count of figures, is a stop.
A LOOK OF SEVERAL ROUND PICTURES (the third lot, the prize dyes): where the catalogue's `Picture` names several, a
part each (`CO13-1 crimson cloak; CO13-2 matching cloak`), game-plan/GAME-PLAN-catalogue.md l.58 says they are two
reference tiles and not two items, both shown in preview, the crimson-cloak look worn by default, the choice
Brandon's. The lead's kp130 (2) of Dec 13, 2026, 5:51 AM MT: "the crimson cloak is the looks picture in the tile and
the room, and the matching cloak is cut beside it under its own name and bound nowhere"; on the sheet they stand "as
three pairs, crimson beside matching, in the room at true size". So the look is cut from its FIRST picture, and each
other picture is cut BESIDE it (the record's `beside`), named `<the look's id>-<what its part shows>`, asked by no
room of the layout; on the sheet it is laid in the room over the plinth right after its look. Every picture of such
a look must be a key of the words file, and each file's name must hold its own figure: else a stop.

THE ROOMS are the carried layouts' (the words file's `layout`): the box named `preview art <id>` over the plinth and
the box `look <name> picture` on a tile, in each window's own pixels (src/data/ui/rules.json, `shapes`). A cut is laid
in a room as the game lays a picture whole (src/ui/art-fill.ts `wholeOf` over src/ui/art-size.ts; said again in
../won-mount/stage.py `whole_of`). The record names for each look the picture its tile asks of the layout
(`art/cache/<id>.webp`): the name a binder would lay a cut under; this script lays none.
HOW LARGE A LOOK IS DRAWN is measured, since the Round pictures do not draw their figures at one size: the side of
the square of a cut's seen pixels, as drawn in the room over the plinth (`seenSidePx`) and on a tile
(`tileSeenSidePx`), and in each window the largest of those sides over the least (`seenSideSpread`,
`tileSeenSideSpread`): what a look grows or shrinks by from one to another.

WHAT IT DOES NOT DO: it lays nothing in the game, writes nothing under public/ and cuts nothing into a pack; the
menus' pack is the sheets' builder's. It paints nothing and makes no take. It calls no look approved: every cut is a
WORKING look. It removes no file: a sheet of another name lying there is a stop.

No number of the game is typed here: boxes are the layouts', the windows the rules', the sizes the files' own.
"""
import argparse, hashlib, importlib.util, io, json, os, re
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


CUT = load('outfitter_cut', os.path.join(HERE, 'cut.py'))        # the first piece: what a figure is, how it is cut, the sheet's colours
STAGE, MAKE, ROOT = CUT.STAGE, CUT.MAKE, CUT.ROOT
sha, data, whole_of, rnd, flat, figures, cut_of = CUT.sha, CUT.data, CUT.whole_of, CUT.rnd, CUT.flat, CUT.figures, CUT.cut_of
AT, APPROVED, CATALOGUE, COLUMN = CUT.AT, CUT.APPROVED, CUT.CATALOGUE, CUT.COLUMN
SEEN, JOIN, LEAST, M, PAPER, INK, ROOM, QUALITIES = CUT.SEEN, CUT.JOIN, CUT.LEAST, CUT.M, CUT.PAPER, CUT.INK, CUT.ROOM, CUT.QUALITIES
PREVIEW, TILE_HEAD, TILE_TAIL, TILE_OF = CUT.PREVIEW, CUT.TILE_HEAD, CUT.TILE_TAIL, CUT.TILE_OF
PLAIN = r'[a-z]+(-[a-z]+)*'                                      # a name of this folder: small letters and hyphens, no path in it
NO_ROW = 'no row of the approved list: a WORKING look by the lead\'s kp128 (1) of Dec 13, 2026, 3:47 AM MT, shown as not approved'
NOT_OF = 'its Picture names a Round picture that is none of this words file'
NOT_ASKED = 'its picture is a row of the approved list and no Round picture of this piece'
NO_FIGURE = 'its Picture names no figure of a Round picture'
BY_ROW = 'its picture is a row of the approved list and is cut by that row in another piece of the Outfitter, not here'
ONE_LOOK = re.compile(r'[A-Z]+\d+-\d+')                          # a key that is a picture and its number whole: one look
ASKED = 'art/cache/{}.webp'                                      # what a tile asks of the layout for a picture of its own


def stop(why):
    raise SystemExit('outfitter unlisted: ' + why)


def png_of(pic):
    """A cut as the bytes of its file, made in memory: a look writes none."""
    buf = io.BytesIO()
    pic.save(buf, 'PNG', optimize=True)
    return buf.getvalue()


def blob_of(path):
    """The git id of a file's bytes, as the store names a blob: no git is called."""
    with open(path, 'rb') as fh:
        body = fh.read()
    return hashlib.sha1(b'blob %d\x00' % len(body) + body).hexdigest()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--words', required=True)
    ap.add_argument('--from', dest='src', required=True)
    ap.add_argument('--sheet', action='store_true')
    ap.add_argument('--look')
    a = ap.parse_args()
    if not re.fullmatch(PLAIN + r'\.json', a.words):
        stop(f'{a.words} is no words file of this folder by its name alone')
    words = data(os.path.join(AT, a.words))
    RECORD, CUTS, GROUP, LAYOUT, KIND = words['record'], words['cuts'], words['group'], words['layout'], words['kind']
    if not re.fullmatch(PLAIN + r'\.json', RECORD) or not re.fullmatch(PLAIN, CUTS):
        stop(f'the record {RECORD} or the folder {CUTS} is no plain name of this folder')
    rows = CUT.approved()
    group = data(CATALOGUE)['groups'][GROUP]
    shapes = data('src/data/ui/rules.json')['shapes']
    families = sorted(shapes)
    layouts = {fam: list(flat(data(LAYOUT.format(family=fam))['elements'])) for fam in families}
    asked = {}                                       # what the tile of a look asks of the layout, by the look's shown name
    for el in layouts[families[0]]:
        if el['name'].startswith(TILE_HEAD) and el['name'].endswith(TILE_TAIL) and el.get('picture'):
            asked[el['name'][len(TILE_HEAD):-len(TILE_TAIL)]] = el['picture']
    keys = [s['key'] for s in words['sheets']]
    for key in keys:
        if key in rows:
            stop(f'{APPROVED} holds a row {key}: that Round picture is cut by its row, by cut.py or dyes.py, and not here')

    wanted, not_cut, whole_raw, beside_of = {}, [], {}, {}
    for item in group['order']:
        raw, name = group['items'][item][COLUMN]['raw'], group['items'][item]['Shown name']['raw']
        m = re.match(r'([A-Z]+\d+)-(\d+)', raw)
        heads = [re.fullmatch(r'([A-Z]+\d+-\d+) (.+)', p) for p in raw.split('; ')]
        if len(heads) > 1 and all(heads) and any(h[1] in keys for h in heads):    # a look of several Round pictures: worn in its first, the others beside it
            for n, h in enumerate(heads):
                if h[1] not in keys:
                    stop(f'{item} names {h[1]} among the pictures of its look, and that is no key of the words')
                if h[1] in wanted or h[1] in beside_of:
                    stop(f'the catalogue names {h[1]} for two looks, and it is one look by its key')
                whole_raw[h[1]] = h[1]               # its file names its own figure
                if n == 0:
                    wanted[h[1]] = {1: item}
                else:
                    beside_of[h[1]] = (item, h[2])
        elif m and m[0] in keys:                     # a Round picture that is one look: its one figure
            if m[0] in wanted:
                stop(f'the catalogue names {m[0]} for two looks, and it is one look by its key')
            wanted[m[0]] = {1: item}
            whole_raw[m[0]] = raw
        elif m and m[1] in keys:
            wanted.setdefault(m[1], {})[int(m[2])] = item
        else:
            row = None if not m else m[0] if m[0] in rows else m[1] if m[1] in rows else None    # the list keys a picture alone or a picture and its figure
            own = asked.get(name) == ASKED.format(item)                                           # its tile asks a picture of its own: another piece's cut
            why = NO_FIGURE if not m else NOT_OF if row is None else BY_ROW if own else NOT_ASKED
            not_cut.append(dict(id=item, name=name, picture=raw, row=row, why=why, layoutPicture=asked.get(name)))

    sources, cuts, pictures, files, opened, beside = [], {}, {}, {}, {}, {}
    for s in words['sheets']:
        key = s['key']
        path = os.path.join(a.src, os.path.basename(s['file']))
        if not os.path.exists(path):
            stop(f'{path} is not there')
        if blob_of(path) != s['blob']:
            stop(f'{path} is not the blob {s["blob"]} the words name for {key}')
        im = Image.open(path).convert('RGBA')
        opened[key] = im
        marks, solid, order, small = figures(im)
        if ONE_LOOK.fullmatch(key) and len(order) != 1:
            stop(f'{key} is one look by its key and holds {len(order)} figures')
        if key in whole_raw and f' {whole_raw[key]} - ' not in os.path.basename(s['file']):
            stop(f'{s["file"]} does not name the catalogue\'s Picture {whole_raw[key]} whole')
        haze = np.asarray(im.getchannel('A'))
        sources.append(dict(key=key, approvedRow=None, standing=NO_ROW, file=s['file'], blob=s['blob'], sha256=sha(path), bytes=os.path.getsize(path),
                            px=list(im.size), figures=len(order), cut=len(wanted.get(key, {})) + (1 if key in beside_of else 0),
                            notCut=[n for n in range(1, len(order) + 1) if n not in wanted.get(key, {}) and key not in beside_of],
                            shapesThatAreNoFigure=[dict(boxPx=f['box'], pixels=f['area']) for f in small],
                            pixelsOfHaze=int(((haze > 0) & (haze < SEEN)).sum()), pixelsSeen=int((haze >= SEEN).sum())))
        for n, item in sorted(wanted.get(key, {}).items()):
            if n > len(order):
                stop(f'{key} holds {len(order)} figures and the catalogue names its figure {n}')
            pic = cut_of(im, marks, solid, order[n - 1])
            body = png_of(pic)
            name = group['items'][item]['Shown name']['raw']
            pictures[item], files[item] = pic, body
            cuts[item] = dict(id=item, name=name, look=group['items'][item]['Look']['raw'], sheet=key, figure=n, approvedRow=None, standing=NO_ROW,
                              boxPx=order[n - 1]['box'], px=list(pic.size), seenPx=int((np.asarray(pic.getchannel('A')) >= SEEN).sum()),
                              layoutPicture=asked.get(name), file=f'{CUTS}/{item}.png', bytes=len(body), sha256=hashlib.sha256(body).hexdigest())
        if key in beside_of:                         # another picture of a look: its one figure, cut beside the look, asked by no room
            item, shows = beside_of[key]
            pic = cut_of(im, marks, solid, order[0])
            body = png_of(pic)
            bid = f'{item}-{shows.replace(" ", "-")}'
            pictures[bid], files[bid] = pic, body
            beside[bid] = dict(id=bid, of=item, shows=shows, name=group['items'][item]['Shown name']['raw'], sheet=key, figure=1, approvedRow=None, standing=NO_ROW,
                               boxPx=order[0]['box'], px=list(pic.size), seenPx=int((np.asarray(pic.getchannel('A')) >= SEEN).sum()),
                               layoutPicture=None, file=f'{CUTS}/{bid}.png', bytes=len(body), sha256=hashlib.sha256(body).hexdigest())
    items = [i for i in group['order'] if i in cuts]
    if not items:
        stop(f'the catalogue names no look of {GROUP} in ' + ', '.join(keys))

    windows = {}
    for fam in families:
        rel, by, els = LAYOUT.format(family=fam), shapes[fam]['px_per_pt'], layouts[fam]
        pv = [el for el in els if el['name'].startswith(PREVIEW) and el.get('picture')]
        tiles = [el for el in els if el['name'].startswith(TILE_HEAD) and el['name'].endswith(TILE_TAIL) and el.get('picture')]
        sizes = sorted({(el['box'][2], el['box'][3]) for el in tiles})
        fits = sorted({el.get('fit') for el in pv + tiles})
        if len(pv) != 1 or len(sizes) != 1 or fits != ['contain']:
            stop(f'{rel}: {len(pv)} preview rooms, {len(sizes)} sizes of a tile\'s picture, fits {fits}')
        room, tile = [v * by for v in pv[0]['box']], [0, 0, sizes[0][0] * by, sizes[0][1] * by]
        laid = {}
        for item in items:
            size = cuts[item]['px']
            p, t = whole_of(room, size), whole_of(tile, size)
            laid[item] = dict(previewPx=rnd(p), previewScale=rnd(p[2] / size[0]), previewShareOfRoom=rnd(STAGE.share(room, size, p)),
                              seenSidePx=rnd(p[2] / size[0] * cuts[item]['seenPx'] ** 0.5), tilePx=rnd(t), tileScale=rnd(t[2] / size[0]),
                              tileSeenSidePx=rnd(t[2] / size[0] * cuts[item]['seenPx'] ** 0.5))
        sides, small = sorted(l['seenSidePx'] for l in laid.values()), sorted(l['tileSeenSidePx'] for l in laid.values())
        windows[fam] = dict(layout=rel, windowPx=[v * by for v in shapes[fam]['pt']], pxPerPt=by, previewRoomPx=rnd(room), tileRoomPx=rnd(tile[2:]),
                            seenSideSpread=rnd(sides[-1] / sides[0]), tileSeenSideSpread=rnd(small[-1] / small[0]), laid=laid)
        if beside:                                   # a cut beside its look, laid in the room over the plinth as its look is; no tile holds it
            windows[fam]['besideLaid'] = {}
            for bid in beside:
                size = beside[bid]['px']
                p = whole_of(room, size)
                windows[fam]['besideLaid'][bid] = dict(previewPx=rnd(p), previewScale=rnd(p[2] / size[0]))

    out_name, sheet_rec = None, None
    if a.sheet or a.look:
        f_t, f_b, f_s = ImageFont.truetype(MAKE.BOLD, 30), ImageFont.truetype(MAKE.FONT, 18), ImageFont.truetype(MAKE.FONT, 15)
        probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
        tile_fill = next(el['fill'] for el in layouts[families[0]] if el['name'].startswith(TILE_OF) and el.get('fill'))
        ground = tuple(int(tile_fill[i:i + 2], 16) for i in (1, 3, 5))                     # the tile's own fill, as the layout names it

        def on(room_wh, at, pic):
            im = Image.new('RGB', (round(room_wh[0]), round(room_wh[1])), ground)
            size = (round(at[2]), round(at[3]))
            p = pic if size == pic.size else pic.resize(size, Image.LANCZOS)
            im.paste(p, (round(at[0]), round(at[1])), p)
            ImageDraw.Draw(im).rectangle((0, 0, im.width - 1, im.height - 1), outline=ROOM)
            return im

        bands = []
        for fam in families:
            w = windows[fam]
            r = w['previewRoomPx']
            at = {**w['laid'], **w.get('besideLaid', {})}
            shown = [j for i in items for j in [i] + [b for b in beside if beside[b]['of'] == i]]     # each look and, right after it, the cuts beside it
            pre = [on(r[2:], [at[j]['previewPx'][0] - r[0], at[j]['previewPx'][1] - r[1]] + at[j]['previewPx'][2:], pictures[j]) for j in shown]
            til = [on(w['tileRoomPx'], w['laid'][i]['tilePx'], pictures[i]) for i in items]
            sc = sorted(w['laid'][i]['previewScale'] for i in items)
            ts = sorted(w['laid'][i]['tileScale'] for i in items)
            text = (f'{fam}, {int(w["windowPx"][0])}x{int(w["windowPx"][1])}, AT 100 PERCENT of the window\'s pixels. THE ROOM OVER THE PLINTH {round(r[2])}x{round(r[3])} px: '
                    f'a cut drawn at {sc[0]:.2f} to {sc[-1]:.2f} of its file; a look drawn up to {w["seenSideSpread"]:.2f} times as large in one cut as in another. '
                    f'THE TILE\'S PICTURE {round(w["tileRoomPx"][0])}x{round(w["tileRoomPx"][1])} px: a cut drawn at {ts[0]:.2f} to {ts[-1]:.2f} of its file; a look up to {w["tileSeenSideSpread"]:.2f} times as large in one cut as in another.')
            bands.append((text, pre, til))
        per = words['aRow']                                                                # PICK: see the head of this file
        W = max(max(sum(im.width for im in pre[k:k + per]) + M * (min(per, len(pre) - k) + 1) for k in range(0, len(pre), per)) for _, pre, _ in bands)
        W = max([W] + [max(sum(im.width for im in til[k:k + per]) + M * (min(per, len(til) - k) + 1) for k in range(0, len(til), per)) for _, _, til in bands])
        whole = []
        for key in keys:
            src = opened[key]
            whole.append(Image.alpha_composite(Image.new('RGBA', src.size, ground + (255,)), src).convert('RGB').resize((src.width // 2, src.height // 2), Image.LANCZOS))
        W = max([W] + [sum(im.width for im in whole[k:k + per]) + M * (len(whole[k:k + per]) + 1) for k in range(0, len(whole), per)])
        reasons = sorted({n['why'] for n in not_cut})
        auto = ('MEASURED by unlisted.py: ' + '; '.join(f'{s["key"]} ({s["px"][0]}x{s["px"][1]} px, NO ROW of the approved list) holds {s["figures"]} figures, {s["cut"]} cut'
                                                         + (f', its figures {s["notCut"]} no look of the catalogue\'s group' if s['notCut'] else '') for s in sources)
                + '. In order: ' + ', '.join(f'{cuts[i]["name"]} ({cuts[i]["sheet"] if ONE_LOOK.fullmatch(cuts[i]["sheet"]) else str(cuts[i]["sheet"]) + "-" + str(cuts[i]["figure"])}, {cuts[i]["px"][0]}x{cuts[i]["px"][1]} px, {cuts[i]["seenPx"]} pixels seen)' for i in items)
                + (f'. NOT CUT, {len(not_cut)} of the catalogue\'s {len(group["order"])} {KIND}: '
                   + '; '.join(f'{sum(1 for n in not_cut if n["why"] == why)} since {why} ({", ".join(n["name"] + " " + n["picture"].split(" ")[0] for n in not_cut if n["why"] == why)})' for why in reasons)
                   if not_cut else f'. Every one of the catalogue\'s {len(group["order"])} {KIND} is cut')
                + ('. CUT BESIDE ITS LOOK by the lead\'s kp130 (2), bound nowhere, on no tile; in each room over the plinth below a look stands first, as worn, and right after it the cut beside it: '
                   + ', '.join(f'{b["name"]}, {b["shows"]} ({b["sheet"]}, {b["px"][0]}x{b["px"][1]} px, {b["seenPx"]} pixels seen)' for b in beside.values()) if beside else '')
                + '. Yellow edge: the room. The ground is the tile\'s own fill of the layout; the plinth, the plates and the words of the page are not drawn.')
        head = [(f_t, words['title']), (f_b, MAKE.STATUS), (f_b, 'NO ROW OF THE APPROVED LIST: ' + words['standing']), (f_b, words['says']), (f_s, auto),
                (f_b, 'WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md): ' + words['faults'])]
        lines = [(fo, l) for fo, tx in head for l in MAKE.wrap(probe, tx, fo, W - 2 * M)]
        LABEL = 2 * 18 + 6
        H = sum(fo.size + 7 for fo, _ in lines) + M
        for text, pre, til in bands:
            H += LABEL + sum(max(im.height for im in pre[k:k + per]) + M for k in range(0, len(pre), per)) + sum(til[0].height + M for k in range(0, len(til), per))
        H += LABEL + sum(max(im.height for im in whole[k:k + per]) + M for k in range(0, len(whole), per))
        sheet = Image.new('RGB', (W, H), PAPER)
        pen = ImageDraw.Draw(sheet)
        y = M // 2
        for fo, l in lines:
            pen.text((M, y), l, font=fo, fill=INK); y += fo.size + 7
        y += M // 2
        for text, pre, til in bands:
            for i, l in enumerate(MAKE.wrap(probe, text, f_s, W - 2 * M)[:2]):
                pen.text((M, y + i * 18), l, font=f_s, fill=INK)
            y += LABEL
            for k in range(0, len(pre), per):
                x = M
                for im in pre[k:k + per]:
                    sheet.paste(im, (x, y)); x += im.width + M
                y += max(im.height for im in pre[k:k + per]) + M
            for k in range(0, len(til), per):
                x = M
                for im in til[k:k + per]:
                    sheet.paste(im, (x, y)); x += im.width + M
                y += til[0].height + M
        pen.text((M, y), 'THE ROUND PICTURES WHOLE, at half their pixels, on the same ground, NO ROW OF THE APPROVED LIST: ' + ', '.join(keys), font=f_s, fill=INK)
        y += LABEL
        for k in range(0, len(whole), per):
            x = M
            for im in whole[k:k + per]:
                sheet.paste(im, (x, y)); x += im.width + M
            y += max(im.height for im in whole[k:k + per]) + M
        if a.look:
            sheet.save(a.look, quality=MAKE.QUALITY)
            print(f'looked at alone: {a.look}, {sheet.width}x{sheet.height}, {os.path.getsize(a.look)} B; no cut, no record and no sheet written')
            return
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
    else:
        sheet_rec = json.load(open(os.path.join(HERE, RECORD))).get('sheet') if os.path.exists(os.path.join(HERE, RECORD)) else None

    os.makedirs(os.path.join(HERE, CUTS), exist_ok=True)
    for item in items + list(beside):
        with open(os.path.join(HERE, (cuts.get(item) or beside[item])['file']), 'wb') as fh:
            fh.write(files[item])
    record = dict(
        what=words['what'],
        row='O1723',
        status='WORKING CUTS ON A WORKING SHEET, NOT APPROVED AS LAID. The Round pictures hold NO ROW of the approved list: ' + words['standing'],
        takes=0,
        bound='nowhere: neither the kit\'s register nor the menus\' pack names a cut; the layouts name `art/cache/<id>.webp` and the game draws a plain plate there',
        pack='none: the script lays nothing in a pack and writes nothing under public/',
        words=a.words,
        group=GROUP,
        rules=dict(whole='src/ui/art-fill.ts wholeOf over src/ui/art-size.ts artSize', figure=f'cut.py figures: a pixel is seen at an alpha of {SEEN} or more of a byte; seen shapes nearer than {JOIN} px are one; under {rnd(LEAST)} of the largest, none',
                   source='a Round picture is taken by its blob\'s id, the git id of its bytes, as the words file names it: it is no row of the approved list',
                   seenSide='the side of the square of a cut\'s seen pixels as drawn in a room: its scale there times the root of the pixels seen; the spread of a window is the largest side over the least, in the room over the plinth and on a tile'),
        sources=sources,
        order=items,
        cuts=cuts,
        notCut=not_cut,
        windows=windows,
        sheet=sheet_rec,
    )
    if beside:                                       # the record of a tab with no such look keeps its form
        record['beside'] = beside
    with open(os.path.join(HERE, RECORD), 'w') as fh:
        json.dump(record, fh, indent=1)
        fh.write('\n')
    print(f'{RECORD} written: {len(items)} cuts, {len(beside)} cut beside a look, {len(not_cut)} {KIND} not cut' + (f'; the sheet {out_name}, {sheet_rec["bytes"]} B at quality {sheet_rec["quality"]}' if a.sheet else ''))


if __name__ == '__main__':
    main()
