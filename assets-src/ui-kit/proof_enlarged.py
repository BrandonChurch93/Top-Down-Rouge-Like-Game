#!/usr/bin/env python3
"""The sheet of the pictures a judged window draws at one and a half times their cut or more (the lead's ruling of
Dec 5, 2026, 2:18 AM MT, (c): "ONE sheet at 100 percent of the fourteen drawn at 1.5 times their cut or more in a
judged window, each in the window that draws it largest, beside the same part where it is drawn at its own cut,
your own list of faults first; no take and no enlarging before I have looked at it").

    python3 assets-src/ui-kit/proof_enlarged.py --moments
        says the moments the sheet needs stills of and the Text sizes, for tests/world/kit/stills.mjs --text
    python3 assets-src/ui-kit/proof_enlarged.py <stills>
        writes the sheet under assets-src/ui-kit/proof/ and says every row

Which pictures: every file of the base whose largest draw in a judged window is `LEAST` times its cut or more, by
the measure of pipeline/art/ui_kit.base_draws.mjs (asked through `ui_kit.trim.mjs --where`); none is typed here.
A row holds three cells at 100 percent: the picture where a judged window draws it largest; the same picture where
a judged window draws it nearest its own cut; and the file itself. Nothing is enlarged or made by this script:
the first two are cuts of the game's own stills, the third the file as it ships. A place where the page draws a
panel or a dim over the picture is not taken where another place shows it (proof_trim.py, `hidden`). An icon that
stands in a line of words is found in the line's box by its own shape (`find`). The script stops where the two
stills of a row are one cut twice. Reads no clock and no random number.
"""
import json, os, re, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from proof_trim import HERE, ROOT, PAPER, INK, FAINT, RED, GROUND, hidden  # noqa: E402

# A picture drawn this many times its cut or more in a judged window is on the sheet (the lead's "1.5 times their cut or more").
LEAST = 1.5
# The sheet's own measures (px of the sheet, not of the game).
CELL_W, CELL_H, PAD, GAP, LABEL_W, HEAD, CAP, FOOT, EDGE = 640, 340, 20, 8, 330, 118, 50, 14, 10
QUALITY, LIMIT = 88, 3_000_000
PACK = os.path.join(ROOT, 'public', 'assets', 'ui')
LAYOUT = re.compile(r'^(?P<screen>[^/]+)/(?P<moment>.+)_(?P<family>computer|ipad|upright_phone|sideways_phone)(?:_t(?P<text>\d+))?$')
WORDS = 'words'
UNAPPROVED = 'not_approved'
# A row of the base's table of the pictures drawn larger than cut: the file and its share in a judged window.
TABLE_ROW = re.compile(r'^\| `([^`]+)` \| \d+ x \d+ \| [\d.]+ \([^)]*\) \| ([\d.]+) \(([^)]+)\) \|')


def table():
    """The base's own table (BASE-TABLE.md, "Drawn larger than cut"): the share of each of its files in a judged window."""
    out = {}
    for line in open(os.path.join(HERE, 'BASE-TABLE.md'), encoding='utf8'):
        m = TABLE_ROW.match(line)
        if m: out[m.group(1)] = (float(m.group(2)), m.group(3))
    return out


def measure(files):
    out = subprocess.run(['node', 'pipeline/art/ui_kit.trim.mjs', '--where', *files], cwd=ROOT, capture_output=True, text=True)
    if out.returncode != 0: raise SystemExit(out.stderr or out.stdout)
    return json.loads(out.stdout[out.stdout.index('\n{\n') + 1:] if not out.stdout.startswith('{') else out.stdout)


def base_files():
    """Every picture of the pack, by the file it ships as, with the rows of the register that lie on it."""
    parts = json.load(open(os.path.join(PACK, 'kit', 'register.json')))['parts']
    files = {}
    for name, row in sorted(parts.items()):
        if isinstance(row.get('file'), str): files.setdefault(row['file'], []).append((name, row))
        if isinstance(row.get('well_mask'), str): files.setdefault(row['well_mask'], [])
    return files


def plan():
    files = base_files()
    found = measure(sorted(files))
    judged = {(w['width'], w['height']): key for key, w in json.load(open(os.path.join(ROOT, 'config', 'showcase.json')))['windows'].items() if isinstance(w, dict)}
    windows = {w['name']: {**w, 'still': judged[(w['width'], w['height'])]} for w in found['windows'] if w['kind'] == 'judged'}
    rows, masks, base = [], [], table()
    for file in sorted(files):
        places = [p for p in found['where'][file]['places'] if p['window'] in windows and p['how'] == 'composed']
        if not places:
            continue
        shown = []
        for p in places:
            under = hidden(p['layout'], p['rect'], windows[p['window']]['pxPerUnit'], first=True)
            shown.append({**p, 'under': under})
        top_all = max(shown, key=lambda p: p['scale'])
        if top_all['scale'] < LEAST: continue
        bare = [p for p in shown if p['under'] is None]
        # the largest draw that shows; where the very largest stands under something, the largest that shows is taken and the sheet says both
        # of equal draws a layout the build does not mark NOT APPROVED first, then by name
        top = min(bare, key=lambda p: (-round(p['scale'], 4), UNAPPROVED in p['layout'], p['layout'])) if bare else top_all
        near_of = bare if bare else shown
        # the nearest its own cut; of equals the page's own Text size first, then the wider window
        near = min(near_of, key=lambda p: (round(abs(p['scale'] - 1), 4), UNAPPROVED in p['layout'], LAYOUT.match(p['layout']).group('text') is not None, -windows[p['window']]['width'], p['layout']))
        rows.append({'file': file, 'rows': files[file], 'top': top, 'near': near, 'largest': top_all, 'base': base.get(file)})
    # a mask of a well is no picture of a screen: it stands with its track where the base's table gives it the share
    for file, of in files.items():
        if not of and file in base and base[file][0] >= LEAST:
            track = next((f for f, rs in files.items() if any(r.get('well_mask') == file for _, r in rs)), None)
            if track is None or not any(r['file'] == track for r in rows): raise SystemExit(f'{file}: a mask of the table whose track is no row of the sheet')
            masks.append((file, track))
    rows.sort(key=lambda r: -r['largest']['scale'])
    return windows, rows, masks


def still_of(folder, windows, place):
    m = LAYOUT.match(place['layout'])
    tail = '' if m.group('text') is None else f"_t{m.group('text')}"
    return os.path.join(folder, m.group('screen'), f"{m.group('moment')}_{windows[place['window']]['still']}{tail}.png")


def find(still, rect, icon, scale):
    """Where an icon stands in a line of words: the place in the line's box where the icon, made the size it is drawn
    at, lies nearest the still (the mean difference of colour under its own alpha). Its box in px of the still."""
    w, h = max(1, round(icon.size[0] * scale)), max(1, round(icon.size[1] * scale))
    small = np.asarray(icon.resize((w, h), Image.LANCZOS), dtype=np.float32)
    rgb, a = small[..., :3], small[..., 3:] / 255.0
    x0, y0 = max(0, int(rect[0]) - EDGE), max(0, int(rect[1]) - EDGE)
    x1, y1 = min(still.size[0], int(rect[0] + rect[2]) + EDGE), min(still.size[1], max(int(rect[1] + rect[3]) + EDGE, y0 + h))
    area = np.asarray(still.crop((x0, y0, x1, y1)).convert('RGB'), dtype=np.float32)
    best, at = None, (0, 0)
    weight = float(a.sum()) * 3
    for yy in range(0, area.shape[0] - h + 1):
        for xx in range(0, area.shape[1] - w + 1):
            cost = float((np.abs(area[yy:yy + h, xx:xx + w] - rgb) * a).sum()) / weight
            if best is None or cost < best: best, at = cost, (xx, yy)
    return [x0 + at[0], y0 + at[1], w, h], best


def cut(still, place, rows, pack_file):
    """The part of a still a cell shows, at 100 percent: the picture's box, or the cell's size of it."""
    note = ''
    if place.get('in') == WORDS:
        box, cost = find(still, place['rect'], Image.open(os.path.join(PACK, pack_file)).convert('RGBA'), place['scale'])
        # the icon in its line: the line's box about the icon, as much of it as the cell holds
        r = place['rect']
        bx = [max(0, int(r[0]) - EDGE), max(0, min(int(r[1]), box[1]) - EDGE), min(still.size[0], int(r[0] + r[2]) + EDGE), min(still.size[1], max(int(r[1] + r[3]), box[1] + box[3]) + EDGE)]
        cw, ch = min(CELL_W, bx[2] - bx[0]), min(CELL_H, bx[3] - bx[1])
        ox = min(max(box[0] + box[2] // 2 - cw // 2, bx[0]), bx[2] - cw)
        oy = min(max(box[1] + box[3] // 2 - ch // 2, bx[1]), bx[3] - ch)
        note = f"the icon {box[2]} x {box[3]} px at {box[0] - ox}, {box[1] - oy} (by its shape, {cost:.1f} of 255 off)"
        return still.crop((ox, oy, ox + cw, oy + ch)).convert('RGB'), 'its line of words', note
    else:
        r = place['rect']
        box = [int(r[0]), int(r[1]), int(r[0] + r[2] + 0.999) - int(r[0]), int(r[1] + r[3] + 0.999) - int(r[1])]
    bx = [max(0, box[0] - EDGE), max(0, box[1] - EDGE), min(still.size[0], box[0] + box[2] + EDGE), min(still.size[1], box[1] + box[3] + EDGE)]
    cw, ch = min(CELL_W, bx[2] - bx[0]), min(CELL_H, bx[3] - bx[1])
    # a whole picture: its middle; a plate, a frame or a floor: its first corner
    whole = all(r.get('kind') == 'piece' and r.get('kit_kind') != 'floor' for _, r in rows) if rows else True
    ox, oy = (bx[0] + (bx[2] - bx[0] - cw) // 2, bx[1] + (bx[3] - bx[1] - ch) // 2) if whole else (bx[0], bx[1])
    part = 'the whole box' if (cw, ch) == (bx[2] - bx[0], bx[3] - bx[1]) else f'{cw} x {ch} px of a box of {bx[2] - bx[0]} x {bx[3] - bx[1]}'
    return still.crop((ox, oy, ox + cw, oy + ch)).convert('RGB'), part, note


def words_of(place):
    m = LAYOUT.match(place['layout'])
    return f"{place['window']}, {m.group('screen')}/{m.group('moment')}" + ('' if m.group('text') is None else f", Text size {m.group('text')}")


def main():
    args = sys.argv[1:]
    windows, rows, masks = plan()
    if '--moments' in args:
        ms = sorted({f"{LAYOUT.match(p['layout']).group('screen')}/{LAYOUT.match(p['layout']).group('moment')}" for r in rows for p in (r['top'], r['near'])})
        texts = sorted({int(LAYOUT.match(p['layout']).group('text')) for r in rows for p in (r['top'], r['near']) if LAYOUT.match(p['layout']).group('text')})
        print('moments: ' + ' '.join(ms))
        print('text: ' + ','.join(str(t) for t in texts))
        print(f"{len(rows)} pictures and {len(masks)} masks of their wells; of the base's table: {sum(1 for r in rows if r['base']) + len(masks)}; not of the base: {', '.join(r['file'] for r in rows if not r['base'])}")
        return
    folder = os.path.join(ROOT, args[0])
    face = os.path.join(HERE, 'fonts', 'Vollkorn-wght.ttf')
    big, mid, small = ImageFont.truetype(face, 28), ImageFont.truetype(face, 19), ImageFont.truetype(face, 16)
    W = PAD + LABEL_W + 3 * (CELL_W + GAP) + PAD
    row_h = CAP + CELL_H + FOOT
    H = HEAD + len(rows) * row_h + PAD
    sheet = Image.new('RGB', (W, H), PAPER)
    d = ImageDraw.Draw(sheet)
    of_base = sum(1 for r in rows if r['base']) + len(masks)
    d.text((PAD, 14), f"Dusk Knight, the kit: the pictures a judged window draws at {LEAST} times their cut or more, at 100 percent: the {of_base} of the base's table and {len(rows) + len(masks) - of_base} more of the pack", font=big, fill=INK)
    d.text((PAD, 54), 'First of a row: the game\'s own still where a judged window draws the picture largest. Second: the game\'s own still where a judged window draws it nearest its own cut. Third: the file as it ships.', font=small, fill=FAINT)
    d.text((PAD, 76), 'Nothing is enlarged or made for this sheet. NOT APPROVED: working pictures. A mask of a well is no picture of a screen: it stands with its track.', font=small, fill=FAINT)
    said, same = [], []
    for i, r in enumerate(rows):
        y = HEAD + i * row_h
        d.line([PAD, y - 4, W - PAD, y - 4], fill=FAINT)
        size = Image.open(os.path.join(PACK, r['file'])).size
        d.text((PAD, y + 4), r['file'], font=mid, fill=INK)
        lines = [f"{size[0]} x {size[1]} px as it ships", f"rows: {', '.join(n for n, _ in r['rows'])}"[:44], f"largest: {r['top']['scale']:.2f} times its cut", f"nearest its cut: {r['near']['scale']:.2f} times"]
        if r['largest'] is not r['top'] and r['largest']['scale'] > r['top']['scale']: lines.append(f"({r['largest']['scale']:.2f} times under a panel or a dim)")
        for m, t in masks:
            if t == r['file']: lines += ["with it, its well's mask:", os.path.basename(m)]
        lines.append("of the base's table" if r['base'] else f"NOT of the base: held with {', '.join(sorted({str(row.get('hold')) for _, row in r['rows']}))}")
        for k, line in enumerate(lines): d.text((PAD, y + CAP + k * 22), line, font=small, fill=FAINT)
        cuts = []
        for k, p in enumerate((r['top'], r['near'])):
            x = PAD + LABEL_W + k * (CELL_W + GAP)
            path = still_of(folder, windows, p)
            if not os.path.exists(path): raise SystemExit(f'a still is not made: {path}')
            still = Image.open(path).convert('RGBA')
            w = windows[p['window']]
            if still.size != (w['width'], w['height']): raise SystemExit(f'{path}: {still.size}, the window is {w["width"]} x {w["height"]}')
            im, part, note = cut(still, p, r['rows'], r['file'])
            cuts.append((path, im))
            d.rectangle([x, y + CAP, x + CELL_W - 1, y + CAP + CELL_H - 1], fill=GROUND)
            sheet.paste(im, (x, y + CAP))
            under = p['under'] is not None
            d.text((x, y + 4), f"{'LARGEST' if k == 0 else 'NEAREST ITS CUT'}: {p['scale']:.2f} times; {words_of(p)}" + ('  UNDER SOMETHING' if under else ''), font=small, fill=RED if under else INK)
            d.text((x, y + 25), f"shown: {part}" + (f"; {note}" if note else ''), font=small, fill=FAINT)
            said.append(f"{r['file']:32s} {'largest' if k == 0 else 'nearest'} {p['scale']:.3f}  {words_of(p)}  {part}  {note}{'  UNDER: ' + str(p['under']) if under else ''}")
        if cuts[0][0] == cuts[1][0] or (cuts[0][1].size == cuts[1][1].size and cuts[0][1].tobytes() == cuts[1][1].tobytes()): same.append(r['file'])
        # the file itself, at 100 percent, on the sheet's dark ground
        x = PAD + LABEL_W + 2 * (CELL_W + GAP)
        im = Image.open(os.path.join(PACK, r['file'])).convert('RGBA')
        whole = all(row.get('kind') == 'piece' and row.get('kit_kind') != 'floor' for _, row in r['rows'])
        cw, ch = min(CELL_W, im.size[0]), min(CELL_H, im.size[1])
        ox, oy = ((im.size[0] - cw) // 2, (im.size[1] - ch) // 2) if whole else (0, 0)
        piece = im.crop((ox, oy, ox + cw, oy + ch))
        d.rectangle([x, y + CAP, x + CELL_W - 1, y + CAP + CELL_H - 1], fill=GROUND)
        sheet.paste(piece.convert('RGB'), (x, y + CAP), piece.getchannel('A'))
        d.text((x, y + 4), f"THE FILE: {size[0]} x {size[1]} px", font=small, fill=INK)
        d.text((x, y + 25), 'shown: the whole file' if (cw, ch) == im.size else f'shown: {cw} x {ch} px of it', font=small, fill=FAINT)
    for line in said: print(line)
    if same: raise SystemExit('ONE CUT TWICE, the sheet is not written: ' + '; '.join(same))
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    name = f'Dusk Knight - kit the pictures drawn at one and a half times their cut or more, at 100 percent - {W}x{H}.jpg'
    out = os.path.join(HERE, 'proof', name)
    sheet.save(out, 'JPEG', quality=QUALITY, optimize=True)
    size = os.path.getsize(out)
    print(f'PROVED: the two stills of every row are two cuts that differ ({len(rows)} rows; {len(masks)} masks stand with their tracks)')
    print(f'{out}: {size:,} B')
    if size >= LIMIT: raise SystemExit(f'the sheet is {size:,} B, {LIMIT:,} or more')


if __name__ == '__main__':
    main()
