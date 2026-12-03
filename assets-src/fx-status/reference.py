#!/usr/bin/env python3
"""The reference sheet of the status marks (P14 of work/SAMPLE-MAP.md, section 3.2), for Brandon to pick from.

Two looks of the same five marks (Bleed, Burn, Chill, Shock, Rot: references/kit/KIT-PARTS.md, section 3, the
row `Status marks`), each a file of original/ as the picture tool handed it:
    ST1  original/st1_marks_bare.png    the bare shapes
    ST2  original/st2_marks_badge.png   the same shapes on a small round badge
The sheet sets each whole, then at the size of the game over bodies of the real level, then enlarged, then in
grey. Nothing is repainted: a mark is cut from its sheet by its own alpha (the five widest clear gaps part
them), scaled down with Lanczos to the plan's size and laid over a still of the level.

Run from the repository's root:
    python3 assets-src/fx-status/reference.py [the folder of the stills] ["what tree the stills are of"]
The stills (level-<window>-t<tick>-painted.png) and FACTS-t*.json beside them are made by
`node src/world/effects/dev/still.mjs --tick .. --more .. --want ..`; FACTS holds, for every body in the
window, its place and the statuses the rules say it shows (Enemy.shown, Contract 3).
"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont, ImageOps

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(ROOT, sys.argv[1] if len(sys.argv) > 1 else 'out/work/status')
TREE = sys.argv[2] if len(sys.argv) > 2 else 'the tree is not named'
LOOKS = [('ST1', 'st1_marks_bare.png', 'the bare shapes'), ('ST2', 'st2_marks_badge.png', 'the same shapes on a small round badge')]
ORDER = ['bleed', 'burn', 'chill', 'shock', 'rot']      # left to right on both sheets, as the prompt asks them
NAMES = {'bleed': 'Bleed (Steel)', 'burn': 'Burn (Fire)', 'chill': 'Chill (Frost)', 'shock': 'Shock (Storm)', 'rot': 'Rot (Blight)'}
MARK_L = 0.40            # game-plan/BALANCE-feel.md l.161: Overhead enemy status icon, world size
PT_PX = 3                # game-plan/BALANCE-feel.md l.157, 161: the upright phone at 3 pixels a point (14.0 pt = 42.0 px)
GAP_L = 0.04             # PICK of this sheet only: the clear space between two marks of a row, and under the row
ZOOM = 4
PAD, BG, INK, DIM = 24, (24, 24, 28), (236, 236, 230), (170, 170, 164)
WIDE_TICK, PHONE_TICK = 15040, 15040
CROP = (520, 330)        # a piece of the still at 100 percent, in its pixels


def font(size):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def lines_of(text, f, width):
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    out, line = [], ''
    for word in text.split(' '):
        if line and probe.textlength(f'{line} {word}', font=f) > width:
            out.append(line)
            line = word
        else:
            line = f'{line} {word}'.strip()
    return out + [line]


def cut_marks(path):
    """The five marks of a sheet, left to right: the columns with any paint, parted at the clear gaps."""
    sheet = Image.open(path).convert('RGBA')
    a = sheet.getchannel('A').point(lambda v: 255 if v > 8 else 0)
    cols = [a.crop((x, 0, x + 1, a.height)).getbbox() is not None for x in range(a.width)]
    runs, start = [], None
    for x, on in enumerate(cols + [False]):
        if on and start is None:
            start = x
        if not on and start is not None:
            runs.append((start, x))
            start = None
    if len(runs) != 5:
        raise SystemExit(f'{path}: {len(runs)} pieces between clear gaps, 5 asked')
    out = []
    for x0, x1 in runs:
        box = a.crop((x0, 0, x1, a.height)).getbbox()
        out.append(sheet.crop((x0, box[1], x1, box[3])))
    return sheet, dict(zip(ORDER, out))


def sized(mark, px):
    """The mark with its longer side `px` pixels."""
    k = px / max(mark.size)
    return mark.resize((max(1, round(mark.width * k)), max(1, round(mark.height * k))), Image.LANCZOS)


def still_of(window, tick):
    for name in sorted(os.listdir(OUT)):
        if not name.startswith('FACTS-t') or not name.endswith('.json'):
            continue
        for s in json.load(open(os.path.join(OUT, name)))['stills']:
            if s.get('mode') == 'painted' and s['window'] == window and s.get('tick') == tick and isinstance(s.get('inView'), list):
                return s, Image.open(os.path.join(OUT, os.path.basename(s['file']))).convert('RGB')
    raise SystemExit(f'no painted still of the window {window} at tick {tick} with its bodies in {OUT}')


def lay(still, marks, rows, px, gap):
    """A copy of the still with a row of marks over each body of `rows`: (px, py, rPx, [statuses])."""
    im = still.copy().convert('RGBA')
    for bx, by, r, names in rows:
        shown = [n for n in names if n in marks]
        if not shown:
            continue
        pics = [sized(marks[n], px) for n in shown]
        width = sum(p.width for p in pics) + gap * (len(pics) - 1)
        x = round(bx - width / 2)
        bottom = round(by - r - gap)
        for p in pics:
            im.alpha_composite(p, (x, bottom - px + (px - p.height) // 2))
            x += p.width + gap
    return im.convert('RGB')


def crop_about(im, cx, cy, size):
    w, h = size
    x0 = min(max(0, round(cx - w / 2)), im.width - w)
    y0 = min(max(0, round(cy - h / 2)), im.height - h)
    return im.crop((x0, y0, x0 + w, y0 + h))


def staged(bodies, cx, cy, size, least):
    """Six bodies inside the crop about (cx, cy), no two nearer than `least` pixels, nearest the middle first."""
    w, h = size
    inside = [b for b in bodies if abs(b['px'] - cx) < w / 2 - 50 and -h / 2 + 70 < b['py'] - cy < h / 2 - 20 and not b['shown'] and b['form'] == 'regular']
    inside.sort(key=lambda b: ((b['px'] - cx) ** 2 + (b['py'] - cy) ** 2, b['id']))
    picked = []
    for b in inside:
        if all((b['px'] - o['px']) ** 2 + (b['py'] - o['py']) ** 2 >= least ** 2 for o in picked):
            picked.append(b)
        if len(picked) == 6:
            break
    picked.sort(key=lambda b: (b['px'], b['id']))
    sets = [['bleed'], ['burn'], ['chill'], ['shock'], ['rot'], ['bleed', 'chill', 'rot']]
    return [(b['px'], b['py'], b['rPx'], s) for b, s in zip(picked, sets)]


def main():
    f_head, f_text = font(30), font(21)
    wide, wide_im = still_of('wide', WIDE_TICK)
    phone, phone_im = still_of('phoneUpright', PHONE_TICK)
    k_wide, k_phone = wide['pxPerL'], phone['pxPerL']
    settings = json.load(open(os.path.join(ROOT, 'src', 'data', 'settings.json')))
    floor_pt = settings['status_icon_min_pt']['value']
    px_wide = round(MARK_L * k_wide)
    px_phone = round(max(MARK_L * k_phone, floor_pt * PT_PX))
    ruled = [b for b in wide['inView'] if any(n in ORDER for n in b['shown'])]
    said = {}
    for b in wide['inView']:
        for n in b['shown']:
            said[n] = said.get(n, 0) + 1
    # the rules' own: the piece of the still with the most bodies that show a mark
    best = max(ruled, key=lambda b: sum(1 for o in ruled if abs(o['px'] - b['px']) < CROP[0] / 2 - 40 and abs(o['py'] - b['py']) < CROP[1] / 2 - 40))
    near = [o for o in ruled if abs(o['px'] - best['px']) < CROP[0] / 2 - 40 and abs(o['py'] - best['py']) < CROP[1] / 2 - 40]
    rx = sum(o['px'] for o in near) / len(near)
    ry = sum(o['py'] for o in near) / len(near) - 20
    rule_rows = [(b['px'], b['py'], b['rPx'], b['shown']) for b in wide['inView']]
    # the sheet's own: six bodies of the densest piece that hold no status, one mark each and one with three
    crowd = max(wide['inView'], key=lambda b: (sum(1 for o in wide['inView'] if abs(o['px'] - b['px']) < 200 and abs(o['py'] - b['py']) < 120), -b['id']))
    sx, sy = crowd['px'], crowd['py']
    stage_rows = staged(wide['inView'], sx, sy, CROP, px_wide + 22)
    pk = k_phone / k_wide
    p_crowd = max(phone['inView'], key=lambda b: (sum(1 for o in phone['inView'] if abs(o['px'] - b['px']) < 200 * pk and abs(o['py'] - b['py']) < 120 * pk), -b['id']))
    p_size = (round(CROP[0] * pk), round(CROP[1] * pk))
    phone_rows = staged(phone['inView'], p_crowd['px'], p_crowd['py'], p_size, px_phone + 26)

    col_w = CROP[0] * 2 + PAD
    W = PAD * 3 + col_w * 2
    blocks = []     # (kind, payload)

    def say(text, f=f_text, ink=INK):
        blocks.append(('text', (text, f, ink)))

    def pair(a, b):
        blocks.append(('pair', (a, b)))

    say('Dusk Knight: the status marks, a reference to pick from. ST1 on the left, ST2 on the right.', f_head)
    say(f'Both were generated by the model gpt_image_2_6_flare from one prompt that differs in its last paragraph alone; approved EN1 (the painting) and CO3 (the six elements\' colours) were passed in. Left to right on each: {", ".join(NAMES[n] for n in ORDER)}. The plan gives each status a shape (GAME-PLAN-systems.md l.173 to 178) and its element\'s hue (KIT-PARTS.md l.282); Bleed is Steel, so its drop is silver, not red. Measured by research/round6/tools/danger_check.py on each whole sheet: 0.000 percent of the pixels within the danger colours\' window. The stills are of {TREE}', f_text, DIM)
    sheets, marks = {}, {}
    for code, name, what in LOOKS:
        sheets[code], marks[code] = cut_marks(os.path.join(HERE, 'original', name))
    wholes = []
    for code, name, what in LOOKS:
        s = sheets[code]
        ground = Image.new('RGB', s.size, (92, 104, 62))
        ground.paste(s, (0, 0), s)
        wholes.append((f'{code}: {what}. The tool\'s file whole ({s.width}x{s.height}), on a flat green of this sheet\'s own.', ground.resize((col_w, round(s.height * col_w / s.width)), Image.LANCZOS)))
    pair(*wholes)

    say(f'1. By the rules, at the size of the game. The real level LA1.1, wide window, 100 percent ({k_wide:.0f} pixels a L), tick {wide["tick"]}: a mark over each body the rules say shows it (in this window: {", ".join(f"{n} {c}" for n, c in sorted(said.items()))} of {len(wide["inView"])} bodies; slow has the scene\'s ring and no mark). A mark is {MARK_L:.2f} L = {px_wide} px (BALANCE-feel.md l.161), a regular body {round(0.55 * k_wide)} px. Beside each, the same piece {ZOOM} times, pixel by pixel.')
    row = []
    for code, _, _ in LOOKS:
        im = lay(wide_im, marks[code], rule_rows, px_wide, round(GAP_L * k_wide))
        c = crop_about(im, rx, ry, CROP)
        z = crop_about(im, rx, ry, (CROP[0] // ZOOM * 2, CROP[1] // ZOOM * 2)).resize((CROP[0] * 2 // 1, CROP[1] * 2 // 1), Image.NEAREST)
        both = Image.new('RGB', (col_w, CROP[1] * 2), BG)
        both.paste(c, (0, (CROP[1] * 2 - CROP[1]) // 2))
        both.paste(z.resize((CROP[0], CROP[1]), Image.NEAREST) if False else z.crop((0, 0, CROP[0], CROP[1] * 2)), (CROP[0] + PAD, 0))
        row.append((code, both))
    pair(*row)

    say(f'2. All five, placed by this sheet (Burn and Shock were not laid in this ride). The same still, its densest piece: six bodies that hold no status carry, left to right, {", ".join(n.capitalize() for n in ORDER)}, and the three a body may well hold at once (Bleed, Chill, Rot) in a row. 100 percent; beside it the same in grey: each is to be told by its shape alone (GAME-PLAN-systems.md l.182).')
    row = []
    for code, _, _ in LOOKS:
        im = lay(wide_im, marks[code], stage_rows, px_wide, round(GAP_L * k_wide))
        c = crop_about(im, sx, sy, CROP)
        both = Image.new('RGB', (col_w, CROP[1]), BG)
        both.paste(c, (0, 0))
        both.paste(ImageOps.grayscale(c).convert('RGB'), (CROP[0] + PAD, 0))
        row.append((code, both))
    pair(*row)

    say(f'3. The same six, {ZOOM} times, pixel by pixel.')
    row = []
    for code, _, _ in LOOKS:
        im = lay(wide_im, marks[code], stage_rows, px_wide, round(GAP_L * k_wide))
        c = crop_about(im, sx, sy, (col_w // ZOOM, CROP[1] * 2 // ZOOM)).resize((col_w // ZOOM * ZOOM, CROP[1] * 2 // ZOOM * ZOOM), Image.NEAREST)
        row.append((code, c))
    pair(*row)

    say(f'4. The upright phone (1179x2556, {k_phone:.2f} pixels a L), 100 percent, tick {phone["tick"]}: the mark is {px_phone} px there (the floor of {floor_pt} points, status_icon_min_pt, at {PT_PX} pixels a point; a regular body {round(0.55 * k_phone)} px). Placed by this sheet as in 2.')
    row = []
    for code, _, _ in LOOKS:
        im = lay(phone_im, marks[code], phone_rows, px_phone, round(GAP_L * k_phone))
        c = crop_about(im, p_crowd['px'], p_crowd['py'], p_size)
        both = Image.new('RGB', (col_w, p_size[1]), BG)
        both.paste(c, ((col_w - p_size[0]) // 2, 0))
        row.append((code, both))
    pair(*row)

    # ---- the sheet ----
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    height = PAD
    laid = []
    for kind, payload in blocks:
        if kind == 'text':
            text, f, ink = payload
            ls = lines_of(text, f, W - PAD * 2)
            lh = round(f.size * 1.3)
            laid.append(('text', height, (ls, f, ink, lh)))
            height += lh * len(ls) + 10
        else:
            (la, a), (lb, b) = payload
            la_lines = lines_of(la, f_text, col_w) if len(la) > 4 else [la]
            lb_lines = lines_of(lb, f_text, col_w) if len(lb) > 4 else [lb]
            lh = round(f_text.size * 1.3)
            head = lh * max(len(la_lines), len(lb_lines)) + 6
            laid.append(('pair', height, (la_lines, a, lb_lines, b, lh, head)))
            height += head + max(a.height, b.height) + PAD
    sheet = Image.new('RGB', (W, height), BG)
    d = ImageDraw.Draw(sheet)
    for kind, y, payload in laid:
        if kind == 'text':
            ls, f, ink, lh = payload
            for i, line in enumerate(ls):
                d.text((PAD, y + i * lh), line, font=f, fill=ink)
        else:
            la_lines, a, lb_lines, b, lh, head = payload
            for x, ls, im in ((PAD, la_lines, a), (PAD * 2 + col_w, lb_lines, b)):
                for i, line in enumerate(ls):
                    d.text((x, y + i * lh), line, font=f_text, fill=INK)
                sheet.paste(im, (x, y + head))
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    for old in os.listdir(os.path.join(HERE, 'proof')):
        if old.startswith('Dusk Knight - Status marks reference'):
            os.remove(os.path.join(HERE, 'proof', old))
    path = os.path.join(HERE, 'proof', f'Dusk Knight - Status marks reference ST1 bare and ST2 on a badge at the game size in the real level - {sheet.width}x{sheet.height}.jpg')
    sheet.save(path, quality=92)
    print(path, sheet.size, os.path.getsize(path))
    print('by the rules:', [(b['body'], b['form'], b['shown']) for b in near])
    print('placed by the sheet (wide):', stage_rows)
    print('placed by the sheet (phone):', phone_rows)


if __name__ == '__main__':
    main()
