#!/usr/bin/env python3
"""assets-src/walls-la1/proof.py: the first sheet of the map wall of land 1, and what is MEASURED on it.

  python3 assets-src/walls-la1/proof.py --stills <dir> --la1 <file> [--rev <sha>]

<dir> holds the stills and FACTS.json of the walls' dev page (node tests/world/floors/dev/walls-still.mjs
--windows wide,phoneUpright, run on a tree that holds the scene's wall row); <file> is the approved LA1 (a
picture of references/approved/, read and never written). Writes into assets-src/walls-la1/proof/:
  Dusk Knight - map wall first sheet - <W>x<H>.jpg   (JPEG of quality 92, under 3,000,000 B)
  first-sheet.json                                    (every number the sheet shows, as measured here)

The sheet sets two states side by side (the scene's stand-in wall, the working wall), so before it is written
this script PROVES on the stills themselves, and stops with exit 1 if one fails:
  - the two stills of a window are not equal pixel for pixel (and how many pixels differ);
  - the working wall's face line (where its stone ends) lies on the row and the column of the scene's own
    stand-in wall, read on both DRAWN pictures, within 2 pixels. The row and the column the page summed from
    the scene's view (FACTS.json), less the scene's own shake of that tick, are shown beside them and hold no
    pass line: where the sum and the drawn picture differ, the sheet says by how much;
  - the wall's drawn depth over the face, in L of that window, and the tower's.
It also reads the runs' joins in the manner of assets-src/floor-la1/join_step.py (THE STEP of a line: the
mean step of colour from the pixel before it to the pixel after it, as a multiple of the median of all such
steps of the picture that way; 1 is a line like any other).
No clock, no random number. Needs Python 3 with Pillow and numpy.
"""
import hashlib, json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(HERE, 'proof')
LIMIT_B = 3_000_000
QUALITY = 92
MODEL = 'gpt_image_2_6_sunburst'
CLOSING = 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.'
INK, PAPER, RULE, RED, DIM = (236, 232, 220), (24, 26, 30), (120, 124, 130), (255, 120, 90), (170, 172, 176)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'


def arg(name, default=None):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default


def font(size, bold=False):
    return ImageFont.truetype(BOLD if bold else FONT, size)


def stone(rgb):
    """The pixels of a still that are the wall's: its stone (buff, red over green over blue; the grass is green
    over red, the dusk past the wall darker and bluer) or its dark outline (the shaded grass at its foot is
    lighter than that)."""
    r, g, b = (rgb[..., i].astype(np.int32) for i in range(3))
    return ((r - b > 40) & (r > g + 8) & (r > 70)) | (np.maximum(np.maximum(r, g), b) < 55)


def edge(share, sign, n=4):
    """The index where `share` steps most over `n` pixels: sign +1, where it rises (the first pixel of the
    higher side); sign -1, where it falls (the first pixel of the lower side)."""
    c = np.concatenate(([0.0], np.cumsum(share)))
    i = np.arange(n, len(share) - n + 1)
    if len(i) == 0: return 0
    step = (c[i + n] - c[i]) / n - (c[i] - c[i - n]) / n
    return int(i[int(np.argmax(sign * step))])


def stand_in(still, held):
    """The scene's stand-in wall as drawn: the first row and the first column of floor past it. The stand-in's
    foot is a stripe of one flat colour: the still's own pixel 4 pixels outward of where the page summed the face."""
    px = np.asarray(still.convert('RGB')).astype(np.int32)
    h, w = px.shape[:2]
    ppl = held['pxPerL']; laid = held['laid']
    x = int(laid['faceLeftPx'] + 3 * ppl); y = int(laid['faceTopPx'] - 4)
    m = (px == px[y, x]).all(axis=2)
    row = edge(m[:, int(laid['faceLeftPx'] + 1.5 * ppl):w - 8].mean(axis=1), -1, 1)
    col = edge(m[int(row + 1.2 * ppl):h - 8, :int(laid['faceLeftPx'] + ppl)].mean(axis=0), -1, 1)
    return row, col


def measure(still, held, mask=None):
    """The wall as it is drawn on a working still: rows and columns in pixels, depths in L. The wall's sides
    are where the share of stone-coloured pixels steps most (the floor's worn earth is stone-coloured too, so
    a share alone is no wall; its step is). `mask`: another reading of which pixels are the wall's (the
    second sheet's, whose stone is of another cast); the first sheet's is `stone`."""
    px = np.asarray(still.convert('RGB'))
    h, w = px.shape[:2]
    ppl = held['pxPerL']
    laid = held['laid']
    m = (mask or stone)(px)
    # The upper wall: rows, over the stretch right of the corner, clear of the left wall and the tower.
    x0 = int(laid['faceLeftPx'] + 1.5 * ppl)
    share = m[:, x0:w - 8].mean(axis=1)
    face = edge(share, -1)
    # The merlons' upper side: the first row, within 3 L over the face, whose share stands a fifth over the
    # share of the ground past the wall (the middle share of the rows from 3 L to 2 L over the face).
    far = share[max(0, int(face - 3 * ppl)):max(1, int(face - 2 * ppl))]
    over = np.nonzero(share[max(0, int(face - 3 * ppl)):face] >= float(np.median(far)) + 0.2)[0]
    top = max(0, int(face - 3 * ppl)) + int(over[0])
    # The left wall: columns, over the stretch under the upper wall's shade.
    y0 = int(face + 1.2 * ppl)
    cshare = m[y0:h - 8, :int(laid['faceLeftPx'] + ppl)].mean(axis=0)
    cface = edge(cshare, -1)
    cfrom = edge(cshare[:cface], +1)
    # The tower: rows, over the left wall's own columns.
    ttop = edge(m[:face, cfrom:cface].mean(axis=1), +1)
    return {
        'px_per_L': ppl,
        'face_row_px': face, 'face_row_laid_px': laid['faceTopPx'],
        'face_col_px': cface, 'face_col_laid_px': laid['faceLeftPx'],
        'merlon_top_row_px': top, 'wall_depth_L': round((face - top) / ppl, 3),
        'left_wall_from_col_px': cfrom, 'left_wall_wide_L': round((cface - cfrom) / ppl, 3),
        'tower_top_row_px': ttop, 'tower_tall_L': round((face - ttop) / ppl, 3),
        'strip_lower_row_px': laid['stripLowerPx'], 'top_row_lower_px': laid['rowLowerPx'],
        'clear_band_L': round((face - laid['stripLowerPx']) / ppl, 3),
        'tower_over_strip_lower_side_L': round(max(0.0, (laid['stripLowerPx'] - ttop) / ppl), 3),
        'wall_share_of_clear_band': round((face - top) / max(1.0, face - laid['stripLowerPx']), 3),
        'rule6_depth_L': held['depths']['y0'], 'rule6_shown_L': laid['wallTopShownL'],
    }


def join_steps(name, axis, facts):
    """The step at each join of a made run (THE STEP of join_step.py, for a line that wanders): the mean, along
    the join's own line (make.json keeps its place row by row), of the step of colour from the pixel before
    the line to the pixel after it, as a multiple of the median of the same step of all the run's straight
    lines that way; and its rank among those straight lines (1: no straight line of the run steps harder).
    Read on the made picture's own pixels, where the wall is solid on both sides."""
    img = np.asarray(Image.open(os.path.join(HERE, name)).convert('RGBA')).astype(np.float32)
    if axis == 0: img = np.transpose(img, (1, 0, 2))           # the wall along x
    solid = img[..., 3] >= 250
    both = solid[:, 2:] & solid[:, :-2]
    d = np.abs(img[:, 2:, :3] - img[:, :-2, :3]).mean(axis=2)  # the step over the pixel at column x + 1
    count = both.sum(axis=0)
    step = (d * both).sum(axis=0) / np.maximum(1, count)
    real = step[count >= 8]
    med = float(np.median(real))
    k, period, n = facts['scale'], facts['period_px'], len(facts['joins'])
    start = facts.get('start_px', 0)
    rows = np.arange(img.shape[0])
    out = []
    for j in facts['joins']:
        at = ((j['after'] + 1) % n) * period
        line = np.asarray(j['line_px'], np.float64)
        src = np.clip(((rows + 0.5) / k - 0.5).round().astype(int), 0, len(line) - 1)
        cols = np.clip(np.round((at + line[src] + 0.5) * k - 0.5).astype(int) - 1, 0, d.shape[1] - 1)
        ok = both[rows[:len(cols)], cols]
        mine = float(d[rows, cols][ok].mean()) if ok.any() else 0.0
        out.append({'join_after_piece': j['after'], 'from_px': int(cols.min()) + 1, 'to_px': int(cols.max()) + 1, 'rows_read': int(ok.sum()),
                    'step': round(mine / med, 3), 'rank': int((real > mine).sum()) + 1, 'of': int(len(real))})
    return out, round(float(real.max() / med), 3)


def ticks(draw, x, y, rows, scale=1.0, size=17):
    """Named ticks in a panel's left margin: (row in the panel, label)."""
    f = font(size)
    for row, label, colour in rows:
        yy = y + row * scale
        draw.line([(x - 26, yy), (x - 2, yy)], fill=colour, width=2)
        tw = draw.textlength(label, font=f)
        draw.text((x - 32 - tw, yy - size * 0.62), label, font=f, fill=colour)


def wrap(draw, text, f, width):
    out = []
    for para in text.split('\n'):
        line = ''
        for word in para.split(' '):
            t = (line + ' ' + word).strip()
            if draw.textlength(t, font=f) <= width: line = t
            else: out.append(line); line = word
        out.append(line)
    return out


def main():
    stills = arg('--stills'); la1 = arg('--la1'); rev = arg('--rev', '')
    facts = json.load(open(os.path.join(stills, 'FACTS.json')))
    make = json.load(open(os.path.join(HERE, 'make.json')))
    by = {(s['window'], s['kind']): s for s in facts['stills']}
    numbers = {'tree': facts['tree'], 'made': facts['made'], 'browser': facts['browser'], 'drawing': facts['drawing'], 'windows': {}}
    faults = []
    pics = {}
    for win in ('wide', 'phoneUpright'):
        a = by[(win, 'stand-ins')]; b = by[(win, 'working walls')]
        A = Image.open(os.path.join(stills, os.path.basename(a['file']))).convert('RGB')
        B = Image.open(os.path.join(stills, os.path.basename(b['file']))).convert('RGB')
        pics[win] = (A, B)
        na, nb = np.asarray(A), np.asarray(B)
        same_size = na.shape == nb.shape
        differ = float((na != nb).any(axis=2).mean()) if same_size else 1.0
        m = measure(B, b['held'])
        srow, scol = stand_in(A, a['held'])
        sh = b['held'].get('shake', {'x': 0.0, 'y': 0.0, 'roll': 0.0, 'amplitudeL': 0.0})
        m.update({'stand_in_face_row_px': srow, 'stand_in_face_col_px': scol, 'shake_L': sh,
                  'face_row_summed_less_shake_px': round(m['face_row_laid_px'] - sh['y'] * m['px_per_L'], 2), 'face_col_summed_less_shake_px': round(m['face_col_laid_px'] - sh['x'] * m['px_per_L'], 2)})
        m.update({'size': [B.width, B.height], 'stand_in_sha256': hashlib.sha256(open(os.path.join(stills, os.path.basename(a['file'])), 'rb').read()).hexdigest(),
                  'working_sha256': hashlib.sha256(open(os.path.join(stills, os.path.basename(b['file'])), 'rb').read()).hexdigest(),
                  'equal_pixel_for_pixel': bool(same_size and differ == 0.0), 'pixels_that_differ_share': round(differ, 4),
                  'level': b['level'], 'seed': b['seed'], 'tick': b['tick'], 'rider': b['rider'], 'pictures': b['pictures'], 'stand_ins_left': b['standIns']})
        numbers['windows'][win] = m
        if m['equal_pixel_for_pixel']: faults.append(f'{win}: the stand-in still and the working still are equal pixel for pixel')
        if abs(m['face_row_px'] - srow) > 2: faults.append(f"{win}: the working wall's face row is drawn at {m['face_row_px']}, the stand-in's at {srow}")
        if abs(m['face_col_px'] - scol) > 2: faults.append(f"{win}: the working wall's face column is drawn at {m['face_col_px']}, the stand-in's at {scol}")
    jt, top_max = join_steps('run_top.png', 1, make['run_top'])
    # The left run's picture holds its shade at its right: the join is read on the wall's own columns.
    jl, left_max = join_steps('run_left.png', 0, make['run_left'])
    numbers['joins'] = {'run_top': jt, 'run_top_greatest_step_of_the_run': top_max, 'run_left': jl, 'run_left_greatest_step_of_the_run': left_max}
    for line in faults: print('proof: FAULT:', line)
    if faults: sys.exit(1)

    # The sheet.
    W, pad, margin = 3000, 28, 330
    sheet = Image.new('RGB', (W, 6000), PAPER)
    d = ImageDraw.Draw(sheet)
    y = pad
    d.text((pad, y), 'Dusk Knight: the map wall of land 1, FIRST SHEET', font=font(44, True), fill=INK); y += 58
    d.text((pad, y), 'WORKING pictures, not approved. A proof from a dev page: nothing of this is in the game, in the pack or in the register.', font=font(24), fill=RED); y += 44
    w_, u_ = numbers['windows']['wide'], numbers['windows']['phoneUpright']
    worst_top = max(jt, key=lambda j: j['step']); worst_left = max(jl, key=lambda j: j['step'])
    legend = [
        ('WHAT IS A TAKE', f"the upper wall's run (3 rows of one take, joined by script), the left wall's run (3 columns of one take, joined by script), the corner's tower (one of two of one take, cut at a course line by script). Model of every take: {MODEL}. Takes made for this sheet: 4 (the look 1, the upper run 1, the left run 1, the tower 1); on the sheet: 3 (the look is a reference only); kept as approved: 0."),
        ('WHAT IS MADE BY SCRIPT', "the joins and the scale (down only); the colours sent 0.7 of the way to the kept pillar's; the shade at the foot; the dusk over the floor past the wall (the kept floor itself, no new picture); the stones and flowers at the foot (the kept floor's decals, placed by a hash of the place). The floor and the pillar are the kept ones."),
        ('THE TREE', f"{facts['tree']} (main 894a48d4 with the scene's branch e5d63234 merged, local, never pushed) with the floors' files of agent/world-floors{(', ' + rev) if rev else ''}. {facts['browser']}, {facts['drawing']}. {w_['level']}, seed {w_['seed']}, tick {w_['tick']}: the rider rode to the corner by the page's own ride; the still rides no committed replay."),
        ('THE MARGINS', "each tick is read from the scene by name through the dev page: the strip's lower side and the top row's lower side (the view's, composed for the window), the face line (the legal ground's edge; addendum 016 rule 1 holds it camera_wall_overscan_L under the strip), and rule 6's depth: how deep the scene draws the wall past its face, and how much of that the window shows. No interface is drawn on a dev page: the strip is the margin's tick, not a picture."),
        ('MEASURED on the stills', f"wide: the working wall's face at row {w_['face_row_px']}, column {w_['face_col_px']}; the scene's stand-in's at {w_['stand_in_face_row_px']}, {w_['stand_in_face_col_px']}; the page's sum from the scene's view (its shake of that tick: {w_['shake_L']['amplitudeL']} L): {w_['face_row_summed_less_shake_px']}, {w_['face_col_summed_less_shake_px']} (the column {round(w_['face_col_summed_less_shake_px'] - w_['stand_in_face_col_px'], 1)} px off the drawn stand-in: why is UNKNOWN); wall {w_['wall_depth_L']} L deep with merlons, left wall {w_['left_wall_wide_L']} L, tower {w_['tower_tall_L']} L; clear band {w_['clear_band_L']} L. Upright phone: face at row {u_['face_row_px']}, column {u_['face_col_px']}; the stand-in's at {u_['stand_in_face_row_px']}, {u_['stand_in_face_col_px']}; the page's sum: {u_['face_row_summed_less_shake_px']}, {u_['face_col_summed_less_shake_px']}; wall {u_['wall_depth_L']} L, left wall {u_['left_wall_wide_L']} L, tower {u_['tower_tall_L']} L; clear band {u_['clear_band_L']} L. The scene's stand-in still (small, under LA1) and the working still of the same tick differ in {round(100 * w_['pixels_that_differ_share'], 1)}% (wide) and {round(100 * u_['pixels_that_differ_share'], 1)}% (upright) of their pixels."),
        ('A FRESH EYE WOULD FAULT', f"(1) THE JOINS: the step at the hardest of the upper run's three joins is {worst_top['step']} times the run's middle step (rank {worst_top['rank']} of {worst_top['of']} lines; the run's own hardest line: {top_max}); the left run's: {worst_left['step']} (rank {worst_left['rank']} of {worst_left['of']}; its own hardest: {left_max}). The merlons stand at one even step: a ruler, not a ruin. (2) THE PARAPET IN THE CLEAR BAND: the wall fills {round(100 * w_['wall_share_of_clear_band'])}% of the {w_['clear_band_L']} L between the strip and the face; its face is only three courses, so it reads low, perhaps too low to stop a horse; the tower stands {w_['tower_over_strip_lower_side_L']} L (wide) and {u_['tower_over_strip_lower_side_L']} L (upright) under the strip. The stone is the take's, sent toward the pillar's colour by script: still pinker and its moss yellower than LA1's. The tower's blocks are larger than the wall's. The left wall's top meets the tower's foot with no step. The ground past the wall is the field's own floor under dusk: its paving and worn paths run on under the wall. (3) THE UPRIGHT PHONE, where the most of it shows: {round(u_['rule6_shown_L'], 2)} L of ground past the face are in the window, {round(u_['rule6_shown_L'] - u_['clear_band_L'], 2)} L of them under the strip and the top row; the wall itself is {u_['wall_depth_L']} L of that, the rest is dusk meadow with nothing in it."),
    ]
    f, fb = font(21), font(21, True)
    la = Image.open(la1).convert('RGB')
    la_w = 1040; la_h = int(la.height * la_w / la.width)
    text_w = W - la_w - 3 * pad
    for head, body in legend:
        d.text((pad, y), head, font=fb, fill=INK); y += 28
        for line in wrap(d, body, f, text_w): d.text((pad, y), line, font=f, fill=DIM); y += 27
        y += 8
    top_y = pad + 58 + 44
    sheet.paste(la.resize((la_w, la_h), Image.LANCZOS), (W - la_w - pad, top_y))
    d.text((W - la_w - pad, top_y + la_h + 6), 'LA1, the approved land painting (references/approved/), scaled to fit. It shows no wall that closes a level.', font=font(18), fill=DIM)
    # The other state: the scene's own stand-in wall today, the same corner of the same tick, small.
    sx, sy = W - la_w - pad, top_y + la_h + 40
    for win, box in (('wide', (0, 0, 1240, 620)), ('phoneUpright', (0, 480, 1179, 1049))):
        A = pics[win][0].crop(box); A = A.resize((int(A.width * 0.4), int(A.height * 0.4)), Image.LANCZOS)
        sheet.paste(A, (sx, sy))
        d.text((sx, sy + A.height + 4), f"{win}: the scene's stand-in, {box[0]},{box[1]} to {box[2]},{box[3]} at 40%", font=font(16), fill=DIM)
        sx += A.width + 24
    y = max(y, sy + 248 + 40) + 10

    def panel(win, title, crop100, crop200):
        nonlocal y
        A, B = pics[win]; m = numbers['windows'][win]
        d.text((pad, y), title, font=font(26, True), fill=INK); y += 40
        x = margin
        c = B.crop(crop100)
        sheet.paste(c, (x, y))
        rows = [(m['top_row_lower_px'], "top row's lower side", DIM), (m['strip_lower_row_px'], "strip's lower side", INK), (m['face_row_px'], 'face line (measured)', RED)]
        ticks(d, x, y - crop100[1], [r for r in rows if crop100[1] <= r[0] <= crop100[3]])
        # rule 6's depth: a bracket from the window's top to the face.
        bx = x - 300
        d.line([(bx, y), (bx, y + m['face_row_px'] - crop100[1])], fill=RULE, width=2)
        d.line([(bx, y), (bx + 10, y)], fill=RULE, width=2); d.line([(bx, y + m['face_row_px'] - crop100[1]), (bx + 10, y + m['face_row_px'] - crop100[1])], fill=RULE, width=2)
        mid = y + (m['top_row_lower_px'] - crop100[1]) / 2
        for i, t in enumerate(["rule 6: the wall is", f"drawn {round(m['rule6_depth_L'], 2)} L deep,", f"{round(m['rule6_shown_L'], 2)} L in the window"]):
            d.text((bx + 16, mid - 30 + i * 21), t, font=font(16), fill=DIM)
        d.text((x, y + c.height + 4), f"{win}, {B.width}x{B.height}, at 100%: the box {crop100[0]},{crop100[1]} to {crop100[2]},{crop100[3]}. The working wall.", font=font(18), fill=DIM)
        x2 = x + c.width + 24
        z = B.crop(crop200); z = z.resize((z.width * 2, z.height * 2), Image.NEAREST)
        sheet.paste(z, (x2, y))
        d.text((x2, y + z.height + 4), f"at 200%: the box {crop200[0]},{crop200[1]} to {crop200[2]},{crop200[3]}.", font=font(18), fill=DIM)
        y += max(c.height, z.height) + 44

    wf = numbers['windows']['wide']; uf = numbers['windows']['phoneUpright']
    fr, fc = wf['face_row_px'], wf['face_col_px']
    panel('wide', 'THE WIDE WINDOW (1920x1080): the upper left corner on the kept floor, with one kept pillar',
          (0, 0, 1240, fr + 500), (max(0, fc - 150), fr - 190, max(0, fc - 150) + 590, fr - 190 + 310))
    fr, fc = uf['face_row_px'], uf['face_col_px']
    panel('phoneUpright', 'THE UPRIGHT PHONE (1179x2556): the same corner; the strip is the deepest here',
          (0, 0, 1179, fr + 545), (max(0, fc - 150), fr - 210, max(0, fc - 150) + 560, fr - 210 + int((fr + 330) / 2)))
    d.text((pad, y), CLOSING, font=font(24, True), fill=INK); y += 44
    sheet = sheet.crop((0, 0, W, y + pad))
    os.makedirs(OUT, exist_ok=True)
    for old in os.listdir(OUT):
        if old.startswith('Dusk Knight - map wall first sheet - '): os.remove(os.path.join(OUT, old))
    name = f'Dusk Knight - map wall first sheet - {sheet.width}x{sheet.height}.jpg'
    path = os.path.join(OUT, name)
    sheet.save(path, 'JPEG', quality=QUALITY)
    size = os.path.getsize(path)
    numbers['sheet'] = {'file': name, 'bytes': size, 'quality': QUALITY, 'size': [sheet.width, sheet.height]}
    json.dump(numbers, open(os.path.join(OUT, 'first-sheet.json'), 'w'), indent=2); open(os.path.join(OUT, 'first-sheet.json'), 'a').write('\n')
    print(json.dumps(numbers, indent=1))
    if size >= LIMIT_B:
        print(f'proof: FAULT: the sheet is {size} B, the limit is {LIMIT_B} B'); sys.exit(1)


if __name__ == '__main__':
    main()
