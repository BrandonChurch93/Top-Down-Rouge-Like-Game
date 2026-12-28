#!/usr/bin/env python3
"""The sheet of the five by-code rows of the kit (the lead's order sm3 of Dec 9, 2026, 2:33 PM MT, to the keeper of
the look sample). It reads the stills and records of work/reports/look-sample-sheet.mjs and lays ONE picture: for
each row and each of the four judged windows the part as the game draws it at true size, a part of it at 300
percent, and the approved picture beside it where one shows the same thing, with one line on how it was reached.
It judges nothing. Everything is read and written OUTSIDE the repo but the layouts and the kit's register:
  python3 work/reports/look-sample-sheet.py <folder of the stills> <folder of the approved pictures> <sheet.jpg> [the main's sha]
Where a part lies is read from the carried layout of its moment (src/ui/layouts) and the window's size; the fill's
colour from the kit's register (by_code). No number of the game is typed. The boxes on the approved pictures are
set by eye by the keeper and are bounds of this sheet alone."""
import json, sys
from PIL import Image, ImageDraw, ImageFont

STILLS, REFS, OUT = sys.argv[1:4]
MAIN = sys.argv[4] if len(sys.argv) > 4 else '988badfc'  # the main whose built page the stills were taken on
L = 'src/ui/layouts/'
REG = json.load(open('public/assets/ui/kit/register.json'))
SHAPE = {'wide': 'computer', 'ipad': 'ipad', 'phoneUpright': 'upright_phone', 'phoneSideways': 'sideways_phone'}
NAME = {'wide': 'computer', 'ipad': 'iPad', 'phoneUpright': 'upright phone', 'phoneSideways': 'sideways phone'}
TRUE_MOST, PART_W, ZOOM, PAD_PT, SEEK_PT, LETTER_PT, REF_MOST = 520, 300, 3, 8, 40, 30, 560
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
f_s, f_m, f_l = (ImageFont.truetype(FONT, n) for n in (20, 26, 38))
A = 'Dusk Knight - Approved - '
HUD = {'wide': 'UI2-1', 'ipad': 'UI18-1', 'phoneUpright': 'UI18-2'}
# (the approved picture, its box by eye): health, the bar of a boss on the HUD, experience; the kit's sheet.
REF_BOX = {
    ('UI2-1', 'health'): (175, 49, 536, 103), ('UI2-1', 'boss'): (547, 131, 1123, 183), ('UI2-1', 'xp'): (690, 3, 1052, 35),
    ('UI18-1', 'health'): (228, 61, 515, 117), ('UI18-1', 'boss'): (532, 164, 1012, 216), ('UI18-1', 'xp'): (772, 6, 1146, 47),
    ('UI18-2', 'health'): (129, 68, 404, 126), ('UI18-2', 'boss'): (384, 220, 749, 263), ('UI18-2', 'xp'): (468, 6, 819, 49),
    ('UI17-1', 'health'): (1286, 40, 1630, 122), ('UI17-1', 'xp'): (994, 134, 1438, 181), ('UI17-1', 'gold button'): (152, 357, 655, 468),
}
kid = lambda part: (lambda e: any(c.get('part') == part for c in e.get('children', [])))
# A line of the sheet: the kit's row, what it is, the still, the layout that says where, which element, met on level 1.
LINES = [
    ('bar.fill.red', 'the health bar of the HUD', 'tape-hud', ('hud', 'hud_wave'), lambda e: e.get('part') == 'bar.health.track', 'health', 'MET on level 1, every ride'),
    ('bar.fill.red', "the giant's bar in the fight of level 1", 'tape-boss_bar', ('boss_bar', 'bar_giant'), lambda e: e.get('part') == 'bar.boss.track', 'boss', 'MET on level 1, both fights'),
    ('bar.fill.cyan', 'the experience bar of the HUD', 'tape-hud', ('hud', 'hud_wave'), lambda e: e.get('part') == 'bar.xp.track', 'xp', 'MET on level 1, every ride'),
    ('bar.fill.gold', 'a slider of Settings', 'open-settings-slider_part_full', ('settings', 'slider_part_full'), lambda e: e.get('role') == 'slider' and 0 < e.get('value', 0) < 1, 'gold', 'MET by choice (the sliders of Settings)'),
    ('bar.fill.gold', "the Runner's gate clock, running", 'open-boss_bar-bar_runner_running', ('boss_bar', 'bar_runner_running'), kid('bar.fill.gold'), None, 'NOT MET on level 1 (no Runner there)'),
    ('bar.fill.steel', "the Runner's gate clock, paused", 'open-boss_bar-bar_runner_paused', ('boss_bar', 'bar_runner_paused'), kid('bar.fill.steel'), None, 'NOT MET on level 1 (no Runner there)'),
    ('button.tool.spent', 'a spent tool of the Level up hand', 'open-level_up-hand_tools_used_up', ('level_up', 'hand_tools_used_up'), lambda e: e.get('part') == 'button.tool.spent', 'spent', 'MET on level 1 once a tool is spent'),
    ('button.tool.spent', "the chest summary's Redraw with none left", 'open-chest-chest_summary_redraw_0', ('chest', 'chest_summary_redraw_0'), lambda e: e.get('part') == 'button.tool.spent', 'spent chest', 'MET on level 1 at a chest with no redraw left'),
]

def element(screen, moment, shape, pred):
    d = json.load(open(f'{L}{screen}/{moment}_{shape}.json'))
    width = max(e['box'][0] + e['box'][2] for e in d['elements'] if e.get('box'))
    found = []
    def walk(els, ox, oy):
        for e in els:
            b = e.get('box'); x, y = (ox + b[0], oy + b[1]) if b else (ox, oy)
            if b and pred(e): found.append((e.get('name'), (x, y, b[2], b[3])))
            walk(e.get('children', []), x, y)
    walk(d['elements'], 0, 0)
    return found[0], width

def rgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))

def fill_end(im, box, part, k):
    """Where the fill ends along the middle of the part's box: the end of the stretch that wears a colour of the
    fill (the register's by_code), reading on over a gap no wider than a letter standing on the fill."""
    row = REG['by_code'].get(part, {})
    cols = [rgb(row[c]) for c in ('top', 'bottom') if c in row]
    if not cols: return None
    x0, y0, x1, y1 = box; ends = []
    for frac in (0.5, 0.62):
        y = int(y0 + (y1 - y0) * frac); last = None
        for x in range(max(0, x0), min(im.width, x1)):
            p = im.getpixel((x, y))[:3]
            if min(sum(abs(a - b) for a, b in zip(p, c)) for c in cols) < 90:
                if last is not None and x - last > LETTER_PT * k: break
                last = x
        if last is not None: ends.append(last)
    return max(ends) if ends else None

def settle(im, box, part, k):
    """Where the game stands the part higher or lower than its carried file (a stack that closed up), the box is
    moved up or down onto the rows that wear the fill's colour. The box of a part with no fill stays."""
    row = REG['by_code'].get(part, {})
    cols = [rgb(row[c]) for c in ('top', 'bottom') if c in row]
    if not cols: return box, 0
    x0, y0, x1, y1 = box; seek = round(SEEK_PT * k); counts = {}
    for y in range(max(0, y0 - seek), min(im.height, y1 + seek)):
        counts[y] = sum(1 for x in range(max(0, x0), min(im.width, x1), 3) if min(sum(abs(a - b) for a, b in zip(im.getpixel((x, y))[:3], c)) for c in cols) < 90)
    top = max(counts.values(), default=0)
    if top < 6: return box, 0
    best = max(counts, key=counts.get); lo = hi = best
    while lo - 1 in counts and counts[lo - 1] * 2 >= top: lo -= 1
    while hi + 1 in counts and counts[hi + 1] * 2 >= top: hi += 1
    move = round((lo + hi) / 2 - (y0 + y1) / 2)
    return (x0, y0 + move, x1, y1 + move), move

def cell(win, line):
    part, what, still, (screen, moment), pred, refkey, met = line
    rec = json.load(open(f'{STILLS}/{win}.json'))
    s = next(x for x in rec['stills'] if x['name'] == still)
    im = Image.open(f"{STILLS}/{s['file']}").convert('RGB')
    (name, (x, y, w, h)), shape_w = element(screen, moment, SHAPE[win], pred)
    k = im.width / shape_w; pad = PAD_PT * k
    box = (round(x * k - pad), round(y * k - pad), round((x + w) * k + pad), round((y + h) * k + pad))
    box = (max(0, box[0]), max(0, box[1]), min(im.width, box[2]), min(im.height, box[3]))
    # a moment opened by the page's door stands where its carried file says; a ride's HUD may have closed up
    box, moved = settle(im, box, part, k) if still.startswith('tape-') else (box, 0)
    end = fill_end(im, box, part, k)
    bw = box[2] - box[0]
    # at true size: the whole part, or where it is wider than the cell the stretch about the fill's end
    tx0 = box[0] if bw <= TRUE_MOST else min(max(box[0], (end if end is not None else box[0]) - TRUE_MOST * 2 // 3), box[2] - TRUE_MOST)
    true = im.crop((tx0, box[1], min(box[2], tx0 + TRUE_MOST), box[3]))
    px0 = box[0] if end is None else min(max(box[0], end - PART_W * 2 // 3), max(box[0], box[2] - PART_W))
    part_im = im.crop((px0, box[1], min(box[2], px0 + PART_W), box[3]))
    zoom = part_im.resize((part_im.width * ZOOM, part_im.height * ZOOM), Image.NEAREST)
    ref, ref_words = None, 'approved picture: NONE shows it'
    pic = HUD.get(win)
    if refkey in ('health', 'boss', 'xp'):
        if pic:
            ref = (pic, refkey); ref_words = f'approved {pic}' + (', the bar of a boss on its HUD (a lord, not the giant)' if refkey == 'boss' else '')
        elif refkey != 'boss':
            ref = ('UI17-1', refkey); ref_words = 'no approved HUD of the sideways phone: the kit sheet UI17-1'
        else: ref_words = 'approved picture: NONE of the sideways phone'
    elif refkey == 'gold':
        ref = ('UI17-1', 'gold button'); ref_words = 'NO approved picture shows a gold fill: the gold button of UI17-1, whose face gave its two colours (the kit row, STATED)'
    elif refkey == 'spent': ref_words = 'approved picture: NONE; UI3-1 (Level up) shows no spent tool (looked)'
    elif refkey == 'spent chest': ref_words = 'approved picture: NONE known; the chest pictures UI13 not opened by me'
    ref_im = None
    if ref:
        r = Image.open(f'{REFS}/{ref[0]}.png').convert('RGB').crop(REF_BOX[ref])
        z = min(zoom.height / r.height, REF_MOST / r.width)
        ref_im = r.resize((max(1, round(r.width * z)), max(1, round(r.height * z))), Image.LANCZOS)
    how = s['how'].replace(' on the built page', '')
    words = [f"{NAME[win]}, {im.width} x {im.height}: {name}; the part's box {box[2] - box[0]} x {box[3] - box[1]} px" + (f', found {abs(moved)} px {"above" if moved < 0 else "below"} its place in the carried file' if abs(moved) > 2 * k else ''),
             f'reached by {how}', ref_words]
    return true, zoom, ref_im, words

def wrap(d, text, font, width):
    out, cur = [], ''
    for w in text.split(' '):
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=font) <= width: cur = t
        else: out.append(cur); cur = w
    return out + [cur]

GAP = 24; CELL_W = TRUE_MOST + GAP + PART_W * ZOOM + GAP + REF_MOST; W = 2 * CELL_W + 3 * 40
probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
blocks = []
for line in LINES:
    cells = [cell(w, line) for w in SHAPE]
    blocks.append((line, cells))
status = lambda part: REG['by_code'][part].get('status', 'no status in the register')
HEAD = [
    'The five by-code rows of the kit as the game draws them. Built page of main ' + MAIN + ', the four judged windows at their true size. NOT JUDGED HERE: the look is the lead\'s.',
    'In each cell: LEFT the part at true size (where it is wider than the cell, the stretch about the fill\'s end); MIDDLE a part of it at 300 percent, pixel for pixel; RIGHT the approved picture where one shows the same thing, fitted to the height of the middle.',
    'Reached by a judged tape of level 1 where one reaches it; else by the page\'s own door openScreen at the carried moment (the fixed state of that moment), named under each. Keeper of the look sample, Dec 9, 2026.',
]
def height(cells):
    hs = []
    for true, zoom, ref, words in cells:
        lines = sum(len(wrap(probe, t, f_s, CELL_W)) for t in words)
        hs.append(max(true.height, zoom.height, ref.height if ref else 0) + 10 + lines * 26)
    return max(hs[0], hs[1]) + GAP + max(hs[2], hs[3]) + GAP, max(hs[0], hs[1])
head_h = 30 + sum(len(wrap(probe, t, f_m, W - 80)) for t in HEAD) * 34 + 20
H = head_h + sum(70 + height(c)[0] for _, c in blocks) + 30
sheet = Image.new('RGB', (W, H), (24, 24, 28)); d = ImageDraw.Draw(sheet)
y = 30
for t in HEAD:
    for ln in wrap(d, t, f_m, W - 80): d.text((40, y), ln, font=f_m, fill=(235, 235, 235)); y += 34
y += 20
for (part, what, still, lay, pred, refkey, met), cells in blocks:
    d.rectangle((0, y, W, y + 56), fill=(52, 44, 30))
    title = f'{part}: {what}. Kit register: by code, {status(part)}. {met}.'
    assert d.textlength(title, font=f_l) < W - 80, title
    d.text((40, y + 6), title, font=f_l, fill=(250, 215, 130))
    y += 70
    total, first = height(cells)
    for i, (true, zoom, ref, words) in enumerate(cells):
        cx = 40 + (i % 2) * (CELL_W + 40); cy = y + (0 if i < 2 else first + GAP)
        sheet.paste(true, (cx, cy)); sheet.paste(zoom, (cx + TRUE_MOST + GAP, cy))
        if ref: sheet.paste(ref, (cx + TRUE_MOST + GAP + PART_W * ZOOM + GAP, cy))
        ty = cy + max(true.height, zoom.height, ref.height if ref else 0) + 10
        for t in words:
            for ln in wrap(d, t, f_s, CELL_W): d.text((cx, ty), ln, font=f_s, fill=(200, 200, 205)); ty += 26
    y += total
sheet = sheet.crop((0, 0, W, y + 20))
out = OUT.replace('SIZE', f'{sheet.width}x{sheet.height}')
sheet.save(out, 'JPEG', quality=90)
print(out, sheet.size)
