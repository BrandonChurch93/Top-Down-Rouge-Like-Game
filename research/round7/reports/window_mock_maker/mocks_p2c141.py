#!/usr/bin/env python3
"""Dusk Knight, draft ruling P2C-141: mock sheets of real windows. By window_mock_maker.
Run: python3 mocks_p2c141.py [sheet ids]     (writes sheets/<id>.jpg; reads the copied source pictures in src_used/)
A tile: canvas of the real window at 2 px per pt (computer 1 px per px). Background = the source picture stretched to cover,
blurred heavily, darkened to 45%. Then the source picture resized to design window times s, pasted so its design box lies
where rule 5 puts it. Then the tile is shrunk by the sheet's one factor, and on top, thin and half clear: system insets as
grey bars, the real safe box as a 1 px cyan line, the block's box as a 1 px yellow line (drawn 1 px inside so both show)."""
import os, sys, textwrap
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
from windows_p2c141 import FAM, SHEETS, place, ins_txt, z

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, 'src_used')   # the 24 source pictures as copied from dk_compose/out at 11:57 AM Mountain Time, December 1, 2026
OUT = os.path.join(HERE, 'sheets')
SCREENS = [('store', 'tab_card_frames'), ('level_up', 'hand_standard'), ('pause', 'pause_build'), ('main_menu', 'saved')]
MORE = [('loadout', 'save_a'), ('world_map', 'realm_save_a')]
MAXW = 3190
GAP = 24
F_REG = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 22)
F_BOLD = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 24)
F_TITLE = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 30)
LINE = 28
_cache = {}


def src(screen, moment, fam):
    k = (screen, fam)
    if k not in _cache:
        _cache[k] = Image.open(os.path.join(SRC, f'{screen}__{moment}__{fam}.webp')).convert('RGB')
    return _cache[k]


def tile(screen, moment, fam, W, H, ins, f):
    """Returns (tile image at the sheet factor f, placement dict)."""
    d = place(fam, W, H, ins)
    k = 1 if fam == 'computer' else 2
    cw, ch = round(W * k), round(H * k)
    im = src(screen, moment, fam)
    # background: cover, blur, darken to 45%
    sc = max(cw / im.width, ch / im.height)
    small = im.resize((max(1, round(im.width * sc / 8)), max(1, round(im.height * sc / 8))), Image.BILINEAR).filter(ImageFilter.GaussianBlur(6))
    bg = small.resize((round(im.width * sc), round(im.height * sc)), Image.BILINEAR)
    lx, ty = (bg.width - cw) // 2, (bg.height - ch) // 2
    canvas = ImageEnhance.Brightness(bg.crop((lx, ty, lx + cw, ty + ch))).enhance(0.45)
    # the page: design window times s, its design box on the block
    dw, dh = FAM[fam]['win']
    page = im.resize((round(dw * d['s'] * k), round(dh * d['s'] * k)), Image.LANCZOS)
    canvas.paste(page, (round(d['origin'][0] * k), round(d['origin'][1] * k)))
    if f < 0.9999:
        canvas = canvas.resize((round(cw * f), round(ch * f)), Image.LANCZOS)
    q = k * f                                         # sheet px per real pt
    ov = Image.new('RGBA', canvas.size, (0, 0, 0, 0)); dr = ImageDraw.Draw(ov)
    t, b, l, r = ins
    cw2, ch2 = canvas.size
    grey = (170, 170, 170, 120)
    if t: dr.rectangle((0, 0, cw2 - 1, round(t * q) - 1), fill=grey)
    if b: dr.rectangle((0, ch2 - round(b * q), cw2 - 1, ch2 - 1), fill=grey)
    if l: dr.rectangle((0, 0, round(l * q) - 1, ch2 - 1), fill=grey)
    if r: dr.rectangle((cw2 - round(r * q), 0, cw2 - 1, ch2 - 1), fill=grey)
    sx0, sy0, sx1, sy1 = [round(v * q) for v in d['safe']]
    dr.rectangle((sx0, sy0, max(sx0, sx1 - 1), max(sy0, sy1 - 1)), outline=(0, 255, 255, 190), width=1)
    bx0, by0, bx1, by1 = [round(v * q) for v in d['block']]
    dr.rectangle((bx0 + 1, by0 + 1, bx1 - 2, by1 - 2), outline=(255, 235, 0, 190), width=1)
    canvas = Image.alpha_composite(canvas.convert('RGBA'), ov).convert('RGB')
    return canvas, d


def caption(name, W, H, ins, d):
    unit = d['unit']
    L = [f"{name}, {W:g} x {H:g} {unit}, " + ('no system insets' if not any(ins) else f"insets top/bottom/left/right {ins_txt(ins)}"),
         f"{d['family']}, s = {d['s']:.3f} (tight in {d['tight']})",
         f"smallest text {d['text']:.2f} {unit}" + (f", smallest touch side {d['touch']:.1f} pt" if d['touch'] is not None else ', no touch side in rule 6'),
         f"room to spare: {z(d['spare_w'])} {unit} wide, {z(d['spare_h'])} {unit} high"]
    c = d['cut']
    if max(c) > 0.5:
        L.append('design window cut by the window edge: ' + ', '.join(f'{n} {v:.0f}' for n, v in zip(('left', 'top', 'right', 'bottom'), c) if v > 0.5) + f' {unit}')
    if d['marks']: L.append('MARK: ' + d['marks'].replace('TEXT<11', 'text under 11').replace('s<0.916', 's under 0.916'))
    return L


def wrap(dr, text, width):
    words, lines, cur = text.split(' '), [], ''
    for w in words:
        t = (cur + ' ' + w).strip()
        if dr.textlength(t, font=F_REG) <= width or not cur: cur = t
        else: lines.append(cur); cur = w
    if cur: lines.append(cur)
    return lines


def sheet(sid, title, rows, screens, ncols=None, maxw=MAXW):
    """rows: list of (row label, window name, W, H, ins, family). screens: list of (screen, moment). ncols: tiles per line."""
    ncols = ncols or len(screens)
    maxpx = max(W * (1 if fam == 'computer' else 2) for _, _, W, H, ins, fam in rows)
    f = min(1.0, (maxw - GAP * (ncols + 1)) / (ncols * maxpx))
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    blocks = []; colw = 0
    for label, name, W, H, ins, fam in rows:
        tiles = []
        for screen, moment in screens:
            im, d = tile(screen, moment, fam, W, H, ins, f)
            tiles.append((screen, moment, im, d, caption(name, W, H, ins, d)))
            colw = max(colw, im.width)
        blocks.append((label, tiles))
    colw = max(colw, 560)
    sheet_w = max(GAP + ncols * (colw + GAP), int(probe.textlength(title, font=F_TITLE)) + 2 * GAP)
    legend = ('Grey bars: system insets. Cyan line: the real safe box. Yellow line: the design box times s (the block). '
              'Dark blurred ground: room that the design window times s does not reach. '
              f'Tiles are drawn at {"1 px per px" if rows[0][5] == "computer" else "2 px per pt"} and shrunk by {f:.3f} on this sheet.')
    head = [title] + wrap(probe, legend, sheet_w - 2 * GAP)
    # measure
    y = GAP + 40 + LINE * (len(head) - 1) + GAP
    plan = []
    for label, tiles in blocks:
        for i in range(0, len(tiles), ncols):
            chunk = tiles[i:i + ncols]
            caps = [[ln for c in t[4] for ln in wrap(probe, c, colw)] for t in chunk]
            th = max(t[2].height for t in chunk); chh = max(len(c) for c in caps) * LINE
            plan.append((y, label if i == 0 else label + ' (continued)', chunk, caps, th))
            y += 36 + 30 + th + 8 + chh + GAP
    if sheet_w * y > 15.5e6:      # keep a sheet under about 15.5 million px so that it opens in a viewer with a 64 MB limit
        return sheet(sid, title, rows, screens, ncols, maxw=int(maxw * (15.5e6 / (sheet_w * y)) ** 0.5 * 0.97))
    img = Image.new('RGB', (sheet_w, y), (24, 24, 28)); dr = ImageDraw.Draw(img)
    dr.text((GAP, GAP), head[0], font=F_TITLE, fill=(255, 255, 255))
    for i, ln in enumerate(head[1:]): dr.text((GAP, GAP + 44 + i * LINE), ln, font=F_REG, fill=(200, 200, 205))
    for y0, label, chunk, caps, th in plan:
        dr.text((GAP, y0), label, font=F_BOLD, fill=(255, 214, 90))
        for j, (screen, moment, im, d, cap) in enumerate(chunk):
            x = GAP + j * (colw + GAP)
            dr.text((x, y0 + 36), f'{screen} / {moment}', font=F_REG, fill=(170, 200, 255))
            img.paste(im, (x, y0 + 66))
            dr.rectangle((x - 1, y0 + 65, x + im.width, y0 + 66 + im.height), outline=(110, 110, 120))
            for n, ln in enumerate(caps[j]):
                dr.text((x, y0 + 66 + th + 8 + n * LINE), ln, font=F_REG, fill=(240, 240, 240))
    os.makedirs(OUT, exist_ok=True)
    p = os.path.join(OUT, f'{sid}.jpg')
    img.save(p, quality=85)
    return p, img.size, f


def all_sheets():
    jobs = {}
    spec = {s[0]: s for s in SHEETS}
    for sid, name, W, H, ins, touch, fams in SHEETS:
        rows = []
        for n, fam in enumerate(fams, 1):
            d = place(fam, W, H, ins)
            extra = ' (as if it were allowed)' if (fam == 'upright_phone' and W >= H) else ''
            rows.append((f'Row {n}: {fam} at s = {d["s"]:.3f}{extra}', name, W, H, ins, fam))
        unit = 'px' if not touch else 'pt'
        title = f'{sid}  {name}, {W:g} x {H:g} {unit}, ' + ('no system insets' if not any(ins) else f'insets top/bottom/left/right {ins_txt(ins)}')
        if touch:
            jobs[sid] = (sid, title, rows, SCREENS, None)
            jobs[sid + '_more'] = (sid + '_more', title + '  (loadout and world_map)', rows, MORE, None)
        else:
            jobs[sid] = (sid, title, rows, SCREENS, 2)
            jobs[sid + '_more'] = (sid + '_more', title + '  (loadout and world_map)', rows, MORE, 2)
    # S12: the four computer windows on one sheet at one factor, one row each
    rows = []
    for sid in ('S12a', 'S12b', 'S12c', 'S12d'):
        _, name, W, H, ins, touch, fams = spec[sid]
        d = place('computer', W, H, ins)
        rows.append((f'{name}: computer at s = {d["s"]:.3f}', name, W, H, ins, 'computer'))
    jobs['S12'] = ('S12', 'S12  four computer windows, one row each, all at one factor (larger tiles: S12a to S12d)', rows, SCREENS, None)
    return jobs


if __name__ == '__main__':
    jobs = all_sheets()
    want = sys.argv[1:] or list(jobs)
    for k in want:
        p, size, f = sheet(*jobs[k])
        print(f'{k}\t{size[0]} x {size[1]}\tfactor {f:.3f}\t{os.path.getsize(p) / 1e6:.2f} MB\t{p}', flush=True)
