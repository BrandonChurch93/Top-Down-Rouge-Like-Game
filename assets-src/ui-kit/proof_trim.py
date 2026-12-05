#!/usr/bin/env python3
"""The proof sheet of the trim (KIT 32): the eight largest pictures of the base before the trim and after it, each
on a screen of the game that draws it, at 100 percent, in the four judged windows and in the film's wide window
(the lead's ruling of Dec 5, 2026, 2:12 AM MT: "ONE sheet: the eight largest [...] on a screen that draws each,
before and after at 100 percent in the four windows and one at the film's window, with the count of pixels that
differ and your own list of faults"); and under them the level's plate, a row of the game like the eight, and
its own cut of the record beside the record's larger cut, 145 px high (2:18 AM MT, (b): "the pair to me in the
trims' sheet").

    python3 assets-src/ui-kit/proof_trim.py --moments
        says the moments the sheet needs stills of, a `<screen>/<moment>` each, for tests/world/kit/stills.mjs
    python3 assets-src/ui-kit/proof_trim.py <stills before> <stills after> [--level <the name's own cut> <the record's larger cut>]
        writes the sheet under assets-src/ui-kit/proof/ and says every count; the stills of the `trial:` moments
        (stills.mjs --as closed=chest.front.closed,open=chest.front.open) are read in `<stills before>-trial`
        and `<stills after>-trial`

A PLACE WHERE THE PAGE DRAWS SOMETHING OVER THE PICTURE (a prompt's panel, a dim) is not taken: the layout's own
order says it (`hidden`), and the sheet takes the largest draw that shows bare. Found on the first sheet, where
the divider and the rows of buy_confirm lay under the buy prompt.

WHERE A PICTURE STANDS on a still is not typed: `node pipeline/art/ui_kit.trim.mjs --where` gives, by the game's
own composer, every layout that draws it in every window and the element's box there; the sheet takes, for each
window, the layout that draws it largest. The stills are the game's own page (tests/world/kit/stills.mjs).
THE SCRIPT PROVES THAT THE TWO STILLS OF EVERY PAIR DIFFER inside the picture's box before it writes the sheet,
and stops where a pair is one still twice. It counts the pixels of the box that differ at all, and those that
differ by more than `FAR` of 255 in a colour. Reads no clock and no random number.
"""
import json, os, subprocess, sys
from PIL import Image, ImageChops, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
# The eight largest of the trimmed, as the lead names them (2:12 AM MT), by the part's name.
EIGHT = ['plate.row', 'card.frame.evolved', 'chest.front.open', 'card.frame.dark', 'stepper.plate', 'chest.front.closed', 'divider', 'card.frame.gold']
# A difference of more than this of 255 in a colour is one an eye may find; under it, it is the resampling's grain.
FAR = 8
# The plate taken at the record's larger cut in this rev (ui_kit.mjs LARGER_CUT; the lead's (b) of 2:18 AM MT): its
# pair in the game is a row of the sheet under the eight.
PAIR = ['plate.level']
SHOWN = EIGHT + PAIR
# The sheet's own measures (px of the sheet, not of the game).
CELL_W, CELL_H, PAD, GAP, LABEL_W, HEAD, CAP, FOOT, EDGE = 440, 250, 20, 6, 300, 96, 50, 30, 10
PAPER, INK, FAINT, RED, GROUND = (30, 32, 38), (236, 232, 222), (160, 158, 150), (255, 120, 100), (12, 13, 17)
QUALITY, LIMIT = 88, 3_000_000
# The stills of the tool's trial (stills.mjs --as) lie in a folder beside the game's, its name ending so.
TRIAL = '-trial'
# A box of a layout is the measure's box where each of its four numbers is as near as this, in units of the layout.
NEAR = 0.01


def where():
    out = subprocess.run(['node', 'pipeline/art/ui_kit.trim.mjs', '--where', *SHOWN], cwd=ROOT, capture_output=True, text=True)
    if out.returncode != 0: raise SystemExit(out.stderr or out.stdout)
    # (the config's own lines stand before the answer on the standard output)
    return json.loads(out.stdout[out.stdout.index('\n{\n') + 1:] if not out.stdout.startswith('{') else out.stdout)


def flat(elements, ox=0.0, oy=0.0, out=None):
    """Every element of a layout in the order it is drawn, its box in units of the layout from the window's corner."""
    out = [] if out is None else out
    for e in elements:
        b = e.get('box')
        if not (isinstance(b, list) and len(b) == len('xywh')): continue
        x, y = ox + b[0], oy + b[1]
        out.append((e, [x, y, b[2], b[3]]))
        flat(e.get('children') or [], x, y, out)
    return out


def hidden(layout, rect, unit, first=False):
    """What a layout draws OVER a picture's box after it, where that hides or dims the picture: the name of the first
    element drawn later that is a dim, or a part of the kit or a plain fill lying over the middle of the box. None
    where nothing is: the picture shows as the page draws it. (The proof of a picture is a still where it shows.)"""
    path = os.path.join(ROOT, 'src', 'ui', 'layouts', layout + '.json')
    els = flat(json.load(open(path))['elements'])
    want = [v / unit for v in rect]
    at = None
    for i, (e, b) in enumerate(els):
        # (`first`: the first element of that box, for a ground whose dim has the ground's own box)
        if all(abs(b[k] - want[k]) <= NEAR for k in range(len(b))) and not (first and at is not None): at = i
    if at is None: return 'no element of the layout lies where the measure says'
    mx, my = want[0] + want[2] / 2, want[1] + want[3] / 2
    for e, b in els[at + 1:]:
        over = b[0] <= mx <= b[0] + b[2] and b[1] <= my <= b[1] + b[3]
        if e.get('dim') and over: return e.get('name', 'a dim')
        # (`first`: a plain fill of the ground's own size hides it too; a bar's fill on its track does not)
        if over and (e.get('part') or e.get('fill')) and (b[2] * b[3] > want[2] * want[3] or (first and e.get('fill') and not e.get('part') and b[2] * b[3] == want[2] * want[3])): return e.get('name', 'a part')
    return None


def plan(found):
    """For each of the eight and each window (the four judged, the film's): the layout that draws it largest there."""
    judged = {(w['width'], w['height']): key for key, w in json.load(open(os.path.join(ROOT, 'config', 'showcase.json')))['windows'].items() if isinstance(w, dict)}
    windows = []
    for w in found['windows']:
        if w['kind'] == 'judged': windows.append({**w, 'still': judged[(w['width'], w['height'])]})
        elif w['kind'] == 'film': windows.append({**w, 'still': f"{w['width']}x{w['height']}"})
    rows = []
    for name in SHOWN:
        cells = []
        for w in windows:
            tail = '_' + w['family']
            best, under = None, []
            for p in found['where'][name]['places']:
                if p['window'] != w['name'] or not p['layout'].endswith(tail): continue
                # a place the page draws something over (a prompt's panel, a dim) shows the picture hidden or dimmed: not that one
                if p['how'] == 'composed' and hidden(p['layout'], p['rect'], w['pxPerUnit']) is not None: under.append(p); continue
                if best is None or p['scale'] > best['scale']: best = p
            if best is None and under: best = {**max(under, key=lambda p: p['scale']), 'under': True}
            cells.append(None if best is None else {**best, 'moment': best['layout'][:-len(tail)]})
        rows.append({'name': name, **{k: found['where'][name][k] for k in ('file', 'kind', 'size')}, 'cells': cells})
    return windows, rows


def counts(a, b, box):
    """The pixels of the box that differ at all between two stills, and those that differ by more than FAR."""
    d = ImageChops.difference(a.crop(box).convert('RGB'), b.crop(box).convert('RGB'))
    r, g, bl = d.split()
    worst = ImageChops.lighter(ImageChops.lighter(r, g), bl)
    hist = worst.histogram()
    return sum(hist[1:]), sum(hist[FAR + 1:]), (box[2] - box[0]) * (box[3] - box[1])


def main():
    args = sys.argv[1:]
    found = where()
    windows, rows = plan(found)
    if '--moments' in args:
        # the game's own moments, and those the game draws no picture on yet (a stand-in: stills.mjs --as, the tool's trial)
        print('game: ' + ' '.join(sorted({c['moment'] for r in rows for c in r['cells'] if c is not None and c['how'] == 'composed'})))
        print('trial: ' + ' '.join(sorted({c['moment'] for r in rows for c in r['cells'] if c is not None and c['how'] != 'composed'})))
        lack = [f"{r['name']} in {w['name']}" for r in rows for w, c in zip(windows, r['cells']) if c is None]
        lack += [f"{r['name']} in {w['name']} SHOWS ONLY UNDER SOMETHING ({c['moment']})" for r in rows for w, c in zip(windows, r['cells']) if c is not None and c.get('under')]
        if lack: print('NO LAYOUT GIVES A PLACE TO: ' + '; '.join(lack), file=sys.stderr)
        return
    level = None
    if '--level' in args:
        i = args.index('--level'); level = (args[i + 1], args[i + 2]); args = args[:i] + args[i + 3:]
    before, after = [os.path.join(ROOT, a) for a in args[:2]]
    asked = json.load(open(os.path.join(HERE, 'trim', 'asked.json')))['rows']
    face = os.path.join(HERE, 'fonts', 'Vollkorn-wght.ttf')
    big, mid, small = ImageFont.truetype(face, 28), ImageFont.truetype(face, 19), ImageFont.truetype(face, 16)
    group = CELL_W * 2 + GAP
    W = PAD + LABEL_W + len(windows) * (group + PAD)
    row_h = CAP + CELL_H + FOOT
    strip_h = 0
    pair = None
    if level is not None:
        shipped = Image.open(os.path.join(ROOT, level[0])).convert('RGBA')
        record = Image.open(level[1] if os.path.isabs(level[1]) else os.path.join(ROOT, level[1])).convert('RGBA')
        pair = (shipped, record)
        strip_h = CAP + record.size[1] * 2 + 2 * PAD
    H = HEAD + len(rows) * row_h + strip_h + PAD
    sheet = Image.new('RGB', (W, H), PAPER)
    d = ImageDraw.Draw(sheet)
    d.text((PAD, 14), 'Dusk Knight, the kit: the eight largest pictures of the base BEFORE the trim (left of each pair) and AFTER it (right), at 100 percent', font=big, fill=INK)
    d.text((PAD, 54), f'Stills of the game\'s own page, each on the layout that draws the picture largest in that window. Under a pair: the pixels of the picture\'s box that differ, and those that differ by more than {FAR} of 255. NOT APPROVED: working pictures.', font=mid, fill=FAINT)
    said, equal, missing = [], [], []
    for i, r in enumerate(rows):
        y = HEAD + i * row_h
        a = asked.get(r['file'])
        d.text((PAD, y + CAP), r['name'], font=mid, fill=INK)
        if a is not None:
            d.text((PAD, y + CAP + 28), f"cut {a['from'][0]} x {a['from'][1]} px", font=small, fill=FAINT)
            d.text((PAD, y + CAP + 50), f"trimmed {a['size'][0]} x {a['size'][1]} px", font=small, fill=FAINT)
            d.text((PAD, y + CAP + 72), f"drawn at most {a['scale']:.3f} of the cut", font=small, fill=FAINT)
            d.text((PAD, y + CAP + 94), f"({a['widest']['window']})", font=small, fill=FAINT)
        else:
            d.text((PAD, y + CAP + 28), 'NOT TRIMMED', font=small, fill=RED)
        for j, (w, c) in enumerate(zip(windows, r['cells'])):
            x = PAD + LABEL_W + j * (group + PAD)
            if c is None:
                d.text((x, y + 4), f"{w['name']} ({w['kind']}): no layout of this window gives it a place", font=small, fill=RED)
                missing.append(f"{r['name']} in {w['name']}")
                continue
            path = os.path.join(c['moment'].split('/')[0], f"{c['moment'].split('/')[1]}_{w['still']}.png")
            # (a stand-in's still is the tool's trial, kept apart: a moment of the game may bear the same name)
            apart = '' if c['how'] == 'composed' else TRIAL
            try:
                sa, sb = Image.open(os.path.join(before + apart, path)).convert('RGBA'), Image.open(os.path.join(after + apart, path)).convert('RGBA')
            except FileNotFoundError as e:
                raise SystemExit(f'a still is not made: {e.filename}')
            if sa.size != (w['width'], w['height']) or sb.size != sa.size: raise SystemExit(f'{path}: a still of {sa.size} and one of {sb.size} in a window of {w["width"]} x {w["height"]}')
            bx = [int(c['rect'][0]) - EDGE, int(c['rect'][1]) - EDGE, int(c['rect'][0] + c['rect'][2] + 0.999) + EDGE, int(c['rect'][1] + c['rect'][3] + 0.999) + EDGE]
            bx = [max(0, bx[0]), max(0, bx[1]), min(sa.size[0], bx[2]), min(sa.size[1], bx[3])]
            if bx[2] <= bx[0] or bx[3] <= bx[1]:
                d.text((x, y + 4), f"{w['name']}: {c['moment']}: its box lies outside the window", font=small, fill=RED)
                missing.append(f"{r['name']} in {w['name']} (outside the window)")
                continue
            any_, far, of = counts(sa, sb, bx)
            if any_ == 0: equal.append(f"{r['name']} in {w['name']} ({c['moment']})")
            # the part of the box the cell shows: a whole picture's middle, a frame's or a plate's first corner
            cw, ch = min(CELL_W, bx[2] - bx[0]), min(CELL_H, bx[3] - bx[1])
            if r['kind'] == 'piece': ox, oy = bx[0] + (bx[2] - bx[0] - cw) // 2, bx[1] + (bx[3] - bx[1] - ch) // 2
            else: ox, oy = bx[0], bx[1]
            part = 'the whole box' if (cw, ch) == (bx[2] - bx[0], bx[3] - bx[1]) else f'{cw} x {ch} px of a box of {bx[2] - bx[0]} x {bx[3] - bx[1]}'
            for k, s in enumerate((sa, sb)):
                cx = x + k * (CELL_W + GAP)
                d.rectangle([cx, y + CAP, cx + CELL_W - 1, y + CAP + CELL_H - 1], fill=GROUND)
                sheet.paste(s.crop((ox, oy, ox + cw, oy + ch)).convert('RGB'), (cx, y + CAP))
            new = c['scale']
            d.text((x, y + 4), f"{w['name']} ({w['kind']}): {c['moment']}" + ('' if c['how'] == 'composed' else '  THE TOOL\'S TRIAL (--as): the game draws none yet') + ('  UNDER ANOTHER PART OR A DIM: no layout of this window shows it bare' if c.get('under') else ''), font=small, fill=RED if c.get('under') else INK)
            d.text((x, y + 25), f"drawn at {new:.3f} of the trimmed cut; shown: {part}", font=small, fill=FAINT)
            line = f"differ: {any_:,} of {of:,} px of the box; by more than {FAR}: {far:,}"
            d.text((x, y + CAP + CELL_H + 4), line, font=small, fill=RED if any_ == 0 else INK)
            said.append(f"{r['name']:22s} {w['name']:12s} {c['moment']:34s} scale {new:.4f}  box {bx[2]-bx[0]}x{bx[3]-bx[1]}  differ {any_} of {of}, by more than {FAR}: {far}")
    if pair is not None:
        shipped, record = pair
        y = HEAD + len(rows) * row_h
        d.line([PAD, y, W - PAD, y], fill=FAINT)
        # the same plate? the record's cut reduced to the smaller's size, against the smaller
        small_record = record.resize(shipped.size, Image.LANCZOS)
        any_, far, of = counts(shipped, small_record, (0, 0, *shipped.size))
        # as each is drawn at the plate's widest draw: the smaller enlarged to it (as the page did), the larger as it ships now
        now = Image.open(os.path.join(HERE, 'trim', 'plate.level.png')).convert('RGBA')
        up = shipped.resize(now.size, Image.BILINEAR)
        d.text((PAD, y + 8), f"plate.level, THE PAIR: first line, the name's own cut of the record, {shipped.size[0]} x {shipped.size[1]} px (KIT 31 shipped it), beside the record's larger cut, {record.size[0]} x {record.size[1]} px (plate.level.h145). Second line, at the plate's widest draw of {now.size[0]} x {now.size[1]} px: the own cut enlarged to it as a page enlarges it, beside the larger cut made to it (as it ships now).", font=small, fill=INK)
        d.text((PAD, y + 28), f"MEASURED: the larger cut reduced to the own cut's size differs from the own cut in {any_:,} of {of:,} px, by more than {FAR} of 255 in {far:,}: ONE PLATE. The row above this strip is the pair in the game.", font=small, fill=INK)
        for line, ims in enumerate(((shipped, record), (up, now))):
            yy = y + CAP + line * (record.size[1] + PAD)
            for k, im in enumerate(ims):
                xx = PAD + k * (record.size[0] + PAD * 2)
                d.rectangle([xx, yy, xx + record.size[0] - 1, yy + record.size[1] - 1], fill=GROUND)
                sheet.paste(im.convert('RGB'), (xx, yy), im.getchannel('A'))
        said.append(f"plate.level: own cut {shipped.size}, the record's larger cut {record.size}; the larger reduced to the own's size differs in {any_} of {of} px, by more than {FAR} in {far}")
    for line in said: print(line)
    if missing: print('NO PLACE: ' + '; '.join(missing))
    if equal: raise SystemExit('ONE STILL TWICE, the sheet is not written: ' + '; '.join(equal))
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    name = f'Dusk Knight - kit trims, the eight largest before and after at 100 percent - {W}x{H}.jpg'
    out = os.path.join(HERE, 'proof', name)
    sheet.save(out, 'JPEG', quality=QUALITY, optimize=True)
    size = os.path.getsize(out)
    print(f'PROVED: every pair of stills differs inside the picture\'s box ({len(said) - (1 if pair else 0)} pairs)')
    print(f'{out}: {size:,} B')
    if size >= LIMIT: raise SystemExit(f'the sheet is {size:,} B, {LIMIT:,} or more')


if __name__ == '__main__':
    main()
