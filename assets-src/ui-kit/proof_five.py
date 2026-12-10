#!/usr/bin/env python3
"""The sheet of the five pictures painted again larger (KIT 34): each of the five, old beside new, in the game's own
stills (the lead's ruling of Dec 5, 2026, 5:03 AM MT, (a): "Your sheet for my look before it goes in a round: each
of the five, old beside new, the game's own stills at the widest judged draw AND at the nearest its cut, at 100
percent, with the button's letters in view").

    python3 assets-src/ui-kit/proof_five.py --moments
        says the moments the sheet needs stills of and the Text sizes, for tests/world/kit/stills.mjs --text
    python3 assets-src/ui-kit/proof_five.py <stills old> <stills new> <the main the stills were made on>
        writes the sheet under assets-src/ui-kit/proof/ and says every row

OLD: the game built on the pack with the record's five pictures (`build(ROOT, { redrawn: {} })` of
pipeline/art/ui_kit.mjs, written to public/assets/ui/ for the stills and written over again after). NEW: the
pack of this rev. Both are the game's own page drawn by the game's own painter (tests/world/kit/stills.mjs).

WHICH PICTURES AND WHERE: nothing is typed. The five are the plan's (assets-src/ui-kit/trim/asked.json,
`redrawn`); where each is drawn is the measure's (`node pipeline/art/ui_kit.trim.mjs --where`, the game's own
composer), in the judged windows. THE WIDEST: the largest draw that shows (no panel and no dim over it:
proof_trim.py, `hidden`). THE NEAREST ITS CUT: the draw that shows nearest the size the record cut the picture
at. "Times its cut" is said of the RECORD's cut on every cell, old and new: the size a player sees it at.

A row: the widest draw, old then new, at 100 percent; the same two at `TIMES` hundred percent, by whole pixels
(for the eye: is it the same design); the nearest its cut, old then new, at 100 percent. A track shows its left
end and its right end. An icon that stands in a line of words is found in the line's box by its own shape
(proof_enlarged.py, `find`) and ITS PLACE IS MARKED by a red line above the cell (the fault of the last sheet:
said, not marked). THE SMALLEST draw that shows stands in the lower band, at 100 percent and under it enlarged:
the game's painter draws a picture smaller than its file by the two nearest pixels alone, so a picture made larger
is drawn from fewer of its pixels where it is drawn small, and the sheet shows whether that is seen. A track's row is followed by THE MASK OF ITS WELL, old and new, at 100 percent (the fault of
the last sheet: the mask was not shown). A cell of a layout the build marks NOT APPROVED says so.

THE SCRIPT PROVES THAT THE TWO STILLS OF EVERY PAIR DIFFER inside the picture's box before it writes the sheet,
and stops where a pair is one still twice. Reads no clock and no random number.
"""
import json, os, sys
from PIL import Image, ImageChops, ImageDraw, ImageFont

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from proof_trim import HERE, ROOT, PAPER, INK, FAINT, RED, GROUND, FAR, NEAR, counts, flat, hidden  # noqa: E402
from proof_enlarged import LAYOUT, PACK, UNAPPROVED, WORDS, find, measure, still_of, words_of  # noqa: E402

SRC = HERE
ASKED = os.path.join(SRC, 'trim', 'asked.json')
INDEX = os.path.join(SRC, 'redrawn', 'redrawn.json')
# The sheet's own measures (px of the sheet, not of the game): a cell, the enlargement of the third pair, the px of the still around a picture.
CELL_W, CELL_H, TIMES, AROUND = 744, 150, 3, 10
PAD, GAP, LABEL_W, HEAD, CAP, FOOT = 20, 8, 300, 150, 58, 16
# Of a track wider than a cell: this share of the cell shows its left end, the rest its right end, a gap of this many px between.
SPLIT_GAP = 6
QUALITY, LIMIT = 90, 3_000_000
# About an icon found by its shape: this many px on every side are the icon's own (its soft edge), not the letters'.
EDGE = 2


def shows(place, unit):
    """Whether a place shows as the page draws it. A picture laid by an element of its own box: proof_trim.py, `hidden`.
    A picture laid INSIDE an element by its role (a slider's groove in the slider's box, an icon in a line of words):
    the same rule from the smallest element that holds the box: no dim after it over the box's middle, and no part
    of the kit or plain fill larger than that element."""
    over = hidden(place['layout'], place['rect'], unit, first=True)
    if over is None: return True
    if 'no element' not in over: return False
    els = flat(json.load(open(os.path.join(ROOT, 'src', 'ui', 'layouts', place['layout'] + '.json')))['elements'])
    want = [v / unit for v in place['rect']]
    holds = [i for i, (e, b) in enumerate(els) if b[0] - NEAR <= want[0] and b[1] - NEAR <= want[1] and want[0] + want[2] <= b[0] + b[2] + NEAR and want[1] + want[3] <= b[1] + b[3] + NEAR]
    if not holds: return False
    at = min(holds, key=lambda i: (els[i][1][2] * els[i][1][3], -i))
    held = els[at][1]
    mx, my = want[0] + want[2] / 2, want[1] + want[3] / 2
    for e, b in els[at + 1:]:
        if not (b[0] <= mx <= b[0] + b[2] and b[1] <= my <= b[1] + b[3]): continue
        if e.get('dim'): return False
        if (e.get('part') or e.get('fill')) and b[2] * b[3] > held[2] * held[3]: return False
    return True


def plan():
    asked = json.load(open(ASKED, encoding='utf8'))['redrawn']
    index = json.load(open(INDEX, encoding='utf8'))['rows']
    found = measure(sorted(asked))
    judged = {(w['width'], w['height']): key for key, w in json.load(open(os.path.join(ROOT, 'config', 'showcase.json')))['windows'].items() if isinstance(w, dict)}
    windows = {w['name']: {**w, 'still': judged[(w['width'], w['height'])]} for w in found['windows'] if w['kind'] == 'judged'}
    rows = []
    for file in sorted(asked, key=lambda f: -asked[f]['scale']):
        a = asked[file]
        # (the measure says a draw against the pack's file as it is now: against the record's cut it is that times the made height over the record's)
        now = Image.open(os.path.join(PACK, file)).size
        places = []
        for p in found['where'][file]['places']:
            if p['window'] not in windows or p['how'] != 'composed': continue
            if not shows(p, windows[p['window']]['pxPerUnit']): continue
            places.append({**p, 'of_record': p['scale'] * now[1] / a['from'][1]})
        if not places: raise SystemExit(f'{file}: no judged window shows it')
        text = lambda p: LAYOUT.match(p['layout']).group('text') is not None  # noqa: E731
        top = min(places, key=lambda p: (-round(p['of_record'], 4), UNAPPROVED in p['layout'], text(p), p['layout']))
        near = min(places, key=lambda p: (round(abs(p['of_record'] - 1), 4), UNAPPROVED in p['layout'], text(p), -windows[p['window']]['width'], p['layout']))
        low = min(places, key=lambda p: (round(p['of_record'], 4), UNAPPROVED in p['layout'], text(p), -windows[p['window']]['width'], p['layout']))
        rows.append({'file': file, 'name': list(a['rows'])[0], 'asked': a, 'made': index[file], 'top': top, 'near': near, 'low': low, 'draws': sorted(p['of_record'] for p in places)})
    return windows, rows


def box_of(still, place, file):
    """The picture's box on a still, in whole px, and whether it was found by its shape in a line of words."""
    if place.get('in') == WORDS:
        box, cost = find(still, place['rect'], Image.open(os.path.join(PACK, file)).convert('RGBA'), place['scale'])
        return box, cost
    r = place['rect']
    return [int(r[0]), int(r[1]), int(r[0] + r[2] + 0.999) - int(r[0]), int(r[1] + r[3] + 0.999) - int(r[1])], None


def crops(still, place, box, width):
    """What a cell shows of a still: [(x0, y0, x1, y1)] in px of the still. An icon: its line's box (the button's
    letters) about it, as much as the cell holds; a track: the whole where the cell holds it, else its two ends."""
    if place.get('in') == WORDS:
        r = place['rect']
        bx = [max(0, int(r[0]) - AROUND), max(0, min(int(r[1]), box[1]) - AROUND), min(still.size[0], int(r[0] + r[2]) + AROUND), min(still.size[1], max(int(r[1] + r[3]), box[1] + box[3]) + AROUND)]
        cw, ch = min(width, bx[2] - bx[0]), min(CELL_H, bx[3] - bx[1])
        ox = min(max(box[0] + box[2] // 2 - cw // 2, bx[0]), bx[2] - cw)
        oy = min(max(box[1] + box[3] // 2 - ch // 2, bx[1]), bx[3] - ch)
        return [(ox, oy, ox + cw, oy + ch)]
    bx = [max(0, box[0] - AROUND), max(0, box[1] - AROUND), min(still.size[0], box[0] + box[2] + AROUND), min(still.size[1], box[1] + box[3] + AROUND)]
    ch = min(CELL_H, bx[3] - bx[1])
    if bx[2] - bx[0] <= width: return [(bx[0], bx[1], bx[2], bx[1] + ch)]
    half = (width - SPLIT_GAP) // 2
    return [(bx[0], bx[1], bx[0] + half, bx[1] + ch), (bx[2] - half, bx[1], bx[2], bx[1] + ch)]


def laid(sheet, pen, x, y, width, still, parts, times=1, height=None):
    """The parts of a still side by side in a cell, by whole pixels where enlarged."""
    pen.rectangle((x, y, x + width - 1, y + (CELL_H * times if height is None else height) - 1), fill=GROUND)
    at = x
    for b in parts:
        im = still.crop(b).convert('RGB')
        if times != 1: im = im.resize((im.width * times, im.height * times), Image.NEAREST)
        sheet.paste(im, (at, y))
        at += im.width + SPLIT_GAP


def main():
    args = sys.argv[1:]
    windows, rows = plan()
    if '--moments' in args:
        ms = sorted({f"{LAYOUT.match(p['layout']).group('screen')}/{LAYOUT.match(p['layout']).group('moment')}" for r in rows for p in (r['top'], r['near'], r['low'])})
        texts = sorted({int(LAYOUT.match(p['layout']).group('text')) for r in rows for p in (r['top'], r['near'], r['low']) if LAYOUT.match(p['layout']).group('text')})
        print('moments: ' + ' '.join(ms))
        print('text: ' + ','.join(str(t) for t in texts))
        for r in rows: print(f"{r['name']}: widest {r['top']['of_record']:.3f} ({words_of(r['top'])}); nearest its cut {r['near']['of_record']:.3f} ({words_of(r['near'])}); smallest {r['low']['of_record']:.3f} ({words_of(r['low'])}); {len(r['draws'])} draws that show, the middle one {r['draws'][len(r['draws']) // 2]:.3f}")
        return
    if len(args) != 3: sys.exit(__doc__)
    old_dir, new_dir, main_sha = os.path.join(ROOT, args[0]), os.path.join(ROOT, args[1]), args[2]
    face = os.path.join(HERE, 'fonts', 'Vollkorn-wght.ttf')
    big, mid, small = ImageFont.truetype(face, 28), ImageFont.truetype(face, 19), ImageFont.truetype(face, 16)
    # the columns: the label; widest old, widest new (100 percent); the same enlarged; nearest old, nearest new (100 percent)
    big_w = CELL_W
    col = [LABEL_W, CELL_W, CELL_W, big_w, big_w, CELL_W, CELL_W]
    # (two bands a row: the 100 percent cells of the widest and of the nearest; under them the enlarged pair)
    left = [PAD, PAD + LABEL_W + GAP, PAD + LABEL_W + GAP + CELL_W + GAP, PAD + LABEL_W + GAP + 2 * (CELL_W + GAP), PAD + LABEL_W + GAP + 3 * (CELL_W + GAP)]
    W = left[4] + CELL_W + PAD
    band = CAP + CELL_H
    row_h = band + CAP + CELL_H * TIMES + FOOT
    mask_h = CAP + CELL_H // 2 + FOOT
    tracks = [r for r in rows if 'mask' in r['made']]
    H = HEAD + len(rows) * row_h + len(tracks) * mask_h + PAD
    sheet = Image.new('RGB', (W, H), PAPER)
    pen = ImageDraw.Draw(sheet)
    pen.text((PAD, 14), 'Dusk Knight, the kit: the five pictures painted again larger, old beside new, in the game\'s own stills', font=big, fill=INK)
    pen.text((PAD, 54), f'The game\'s own page drawn by the game\'s own painter, main {main_sha[:8]} with the kit of this rev. OLD: the pack with the record\'s five pictures. NEW: the five painted again from one take each', font=small, fill=FAINT)
    pen.text((PAD, 76), f'(gpt_image_2_6_flare), made at their widest judged draw. Upper band: 100 percent, nothing enlarged. Lower band: the widest draw at {TIMES * 100} percent by whole pixels, for the eye.', font=small, fill=FAINT)
    pen.text((PAD, 98), 'WORKING PICTURES, generated by a machine, NOT APPROVED: Brandon has not seen them. "Times its cut" is said of the record\'s cut. A red line above a cell marks where an icon stands in its line. SMALLEST: at 100 percent, and under it at 300.', font=small, fill=FAINT)
    said, letters = [], []
    y = HEAD
    for r in rows:
        a, m = r['asked'], r['made']
        pen.line([PAD, y - 4, W - PAD, y - 4], fill=FAINT)
        pen.text((PAD, y + 4), r['name'], font=mid, fill=INK)
        lines = [f"old: {a['from'][0]} x {a['from'][1]} px", f"new: {a['size'][0]} x {a['size'][1]} px",
                 f"take: {os.path.basename(a['take'])}", f"shape {m['same']['shape']:.3f} of the record's",
                 f"colour {m['same']['colour']:.1f} of 255 off"]
        if 'tone' in m: lines.append('colours set to the record\'s (tone)')
        lines.append(f"proportions {m['stretch']:.3f} of the record's")
        for k, line in enumerate(lines): pen.text((PAD, y + CAP + k * 22), line, font=small, fill=FAINT)
        lines = lines + []
        lines.append(f"{len(r['draws'])} draws show, the middle {r['draws'][len(r['draws']) // 2]:.2f}")
        for k, line in enumerate(lines[7:]): pen.text((PAD, y + CAP + (7 + k) * 22), line, font=small, fill=FAINT)
        for k, (p, word) in enumerate(((r['top'], 'WIDEST'), (r['near'], 'NEAREST ITS CUT'), (r['low'], 'SMALLEST'))):
            w = windows[p['window']]
            stills = []
            for folder in (old_dir, new_dir):
                path = still_of(folder, windows, p)
                if not os.path.exists(path): raise SystemExit(f'a still is not made: {path}')
                still = Image.open(path).convert('RGB')
                if still.size != (w['width'], w['height']): raise SystemExit(f'{path}: {still.size}, the window is {w["width"]} x {w["height"]}')
                stills.append(still)
            box, cost = box_of(stills[1], p, r['file'])
            inner = (box[0], box[1], box[0] + box[2], box[1] + box[3])
            n, far, of = counts(stills[0], stills[1], inner)
            if n == 0: raise SystemExit(f"{r['name']}: ONE STILL TWICE, the sheet is not written: old and new do not differ in the box {inner} of {p['layout']}")
            # (an icon in a line of words: no letter of the line may differ, so nothing but the icon's own box, and what lies `EDGE` px about it, differs in the line's box)
            beside = None
            if cost is not None:
                lr = p['rect']
                line = (max(0, int(lr[0])), max(0, int(lr[1])), min(stills[1].size[0], int(lr[0] + lr[2] + 0.999)), min(stills[1].size[1], int(lr[1] + lr[3] + 0.999)))
                diff = ImageChops.difference(stills[0].crop(line), stills[1].crop(line)).convert('L').point(lambda v: 255 if v else 0)
                ImageDraw.Draw(diff).rectangle((inner[0] - EDGE - line[0], inner[1] - EDGE - line[1], inner[2] + EDGE - 1 - line[0], inner[3] + EDGE - 1 - line[1]), fill=0)
                beside = sum(1 for v in diff.getdata() if v)
                letters.append(beside)
            parts = crops(stills[1], p, box, CELL_W)
            unapproved = UNAPPROVED in p['layout']
            # the upper band: the widest and the nearest; the lower band's right half: the smallest, at 100 percent and under it enlarged
            top_y = y if k < 2 else y + band
            for i, key in enumerate(('old', 'new')):
                x = left[1 + 2 * min(k, 1) + i]
                laid(sheet, pen, x, top_y + CAP, CELL_W, stills[i], parts)
                pen.text((x, top_y + 4), f"{word}, {key.upper()}: {p['of_record']:.2f} times its cut", font=small, fill=INK)
                pen.text((x, top_y + 25), words_of(p)[:80] + ('  (layout NOT APPROVED)' if unapproved else ''), font=small, fill=RED if unapproved else FAINT)
                if cost is not None:
                    mx = x + box[0] - parts[0][0]
                    pen.line([mx, top_y + CAP - 4, mx + box[2] - 1, top_y + CAP - 4], fill=RED, width=3)
            if k != 1:
                # enlarged by whole pixels: the picture's own box (an icon), the two ends (a track)
                room = CELL_H * TIMES if k == 0 else CELL_H * (TIMES - 1)
                if cost is not None: zoom = [(max(0, inner[0] - AROUND), max(0, inner[1] - AROUND), min(stills[1].size[0], inner[2] + AROUND), min(stills[1].size[1], inner[3] + AROUND))]
                else: zoom = crops(stills[1], p, box, CELL_W // TIMES)
                zoom = [(b[0], b[1], min(b[2], b[0] + CELL_W // TIMES), min(b[3], b[1] + room // TIMES)) for b in zoom]
                for i, key in enumerate(('old', 'new')):
                    x = left[1 + 2 * min(k, 1) + i]
                    at_y = y + band + CAP + (0 if k == 0 else CELL_H)
                    laid(sheet, pen, x, at_y, CELL_W, stills[i], zoom, TIMES, room)
                    if k == 0: pen.text((x, y + band + 14), f"WIDEST, {key.upper()}, at {TIMES * 100} percent (whole pixels)", font=small, fill=INK)
            said.append(f"{r['name']:22s} {word:16s} {p['of_record']:.3f}  {words_of(p)}  box {inner}" + (f" (by its shape, {cost:.1f} of 255 off)" if cost is not None else '') + f": {n} of {of} px differ, {far} by more than {FAR} of 255" + ('' if beside is None else f"; in its line's box and not in the icon's, {beside} px differ"))
        y += row_h
        if 'mask' in m:
            # the mask of the well, old (the record's, as the pack of the old shipped it) and new, at 100 percent: its two ends
            old_mask = os.path.join(SRC, 'wells', f"{r['name']}.well.png")
            new_mask = os.path.join(SRC, m['mask']['file'])
            pen.text((PAD, y + 4), 'its well\'s mask', font=mid, fill=INK)
            for i, (path, key) in enumerate(((old_mask, 'OLD'), (new_mask, 'NEW'))):
                im = Image.open(path).convert('RGBA')
                x = left[1 + 2 * i]
                width = 2 * CELL_W + GAP
                pen.rectangle((x, y + CAP, x + width - 1, y + CAP + CELL_H // 2 - 1), fill=GROUND)
                half = (width - SPLIT_GAP) // 2
                ends = [(0, 0, im.width, im.height)] if im.width <= width else [(0, 0, half, im.height), (im.width - half, 0, im.width, im.height)]
                at = x
                for b in ends:
                    piece = im.crop(b)
                    sheet.paste(piece.convert('RGB'), (at, y + CAP), piece.getchannel('A'))
                    at += piece.width + SPLIT_GAP
                well = m['mask']['well'] if key == 'NEW' else m['rows'] and json.load(open(os.path.join(SRC, 'wells', 'wells.json'), encoding='utf8'))['rows'][r['name']]['well']
                pen.text((x, y + 4), f"THE MASK, {key}: {im.width} x {im.height} px, the well {well} px in from the left, the top, the right, the bottom", font=small, fill=INK)
                pen.text((x, y + 25), 'white: where a fill may show; shown at 100 percent of the file' + ('' if im.width <= width else ', its two ends'), font=small, fill=FAINT)
            y += mask_h
    for line in said: print(line)
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    out = os.path.join(HERE, 'proof', f'Dusk Knight - kit the five pictures painted again larger, old beside new in the game\'s own stills (main {main_sha[:8]}) - {W}x{H}.jpg')
    sheet.save(out, 'JPEG', quality=QUALITY, optimize=True)
    size = os.path.getsize(out)
    if letters: print(f'MEASURED: in the box of an icon\'s line of words and not in the icon\'s own box (with {EDGE} px about it), the px that differ between old and new: {sum(letters)} over {len(letters)} pairs')
    print(f'PROVED: the two stills of every pair differ inside the picture\'s box ({3 * len(rows)} pairs of {len(rows)} pictures; {len(tracks)} masks shown)')
    print(f'{os.path.relpath(out, ROOT)}: {W} x {H}, {size:,} B')
    if size >= LIMIT: raise SystemExit(f'the sheet is {size:,} B, {LIMIT:,} or more')


if __name__ == '__main__':
    main()
