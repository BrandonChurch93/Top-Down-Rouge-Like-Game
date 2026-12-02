# panel_sheet.py  (root; written Tue Dec 1 2026, Mountain Time)
# Lays the five panel.gold takes on one sheet beside UI32-3 and the piece of today.
# Code lays marks, never bodies: every picture here is pasted as it is (or reduced by
# half, which the caption says); the readings are printed from the cutter's JSON files.
# Run: python3 -B panel_sheet.py
import json, os, hashlib
from PIL import Image, ImageDraw, ImageFont

R6 = '/home/user/workspace/r6'
INB = R6 + '/kit/redraw/inbox'
MEAS = R6 + '/kit/redraw/root_only/measures'
OUT = R6 + '/kit/out/root_pg'
UI32 = '/dev/shm/attach_hbb18/Rouge lite Game - Round 5 UI32-3 m3 Take 1 Resume Plate Crop - 746x368.png'
TODAY = '/dev/shm/attach_hbb18/panel.gold.panel.png'
FR = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'

W = 2560
M = 40
BG = (30, 30, 32)
INK = (236, 236, 236)
MUTED = (176, 176, 180)
WARN = (255, 196, 96)
GREY = (128, 128, 128)
LAY_W, LAY_H = 1029, 729
INSET_TODAY = 48


def font(size, bold=False):
    return ImageFont.truetype(FB if bold else FR, size)


def wrap(draw, text, fnt, width):
    out = []
    for para in text.split('\n'):
        words = para.split(' ')
        line = ''
        for w in words:
            t = (line + ' ' + w).strip()
            if draw.textlength(t, font=fnt) <= width or not line:
                line = t
            else:
                out.append(line)
                line = w
        out.append(line)
    return out


def put(draw, xy, text, fnt, width, fill=INK, lh=None):
    x, y = xy
    lh = lh or int(fnt.size * 1.36)
    for ln in wrap(draw, text, fnt, width):
        draw.text((x, y), ln, font=fnt, fill=fill)
        y += lh
    return y


def on_grey(im):
    t = Image.new('RGBA', im.size, GREY + (255,))
    t.alpha_composite(im.convert('RGBA'))
    return t.convert('RGB')


def nine(im, tw, th, k):
    """Nine parts: the four k x k corners 1 px to 1 px, each side stretched along its
    length only, the middle stretched both ways (Lanczos). Root's scratch lay."""
    im = im.convert('RGBA')
    w, h = im.size
    out = Image.new('RGBA', (tw, th), (0, 0, 0, 0))
    xs = [(0, k, 0, k), (k, w - k, k, tw - k), (w - k, w, tw - k, tw)]
    ys = [(0, k, 0, k), (k, h - k, k, th - k), (h - k, h, th - k, th)]
    for (sx0, sx1, dx0, dx1) in xs:
        for (sy0, sy1, dy0, dy1) in ys:
            part = im.crop((sx0, sy0, sx1, sy1))
            if part.size != (dx1 - dx0, dy1 - dy0):
                part = part.resize((dx1 - dx0, dy1 - dy0), Image.LANCZOS)
            out.paste(part, (dx0, dy0))
    return out


def sha(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()


TAKES = [
    ('C', 'Card Cleaned', 'PG_tC', 'horse_builder_b (HBB-REDRAW-18)',
     'the Resume card of UI68-3 cleaned by an edit',
     'Take C: first on this sheet by root\'s working pick 397 (an order, not an approval)',
     'exact flood-fill was not obtained; the face still has a visible pattern of hammered cells.'),
    ('C2', 'Card Cleaned', 'PG_tC2', 'horse_builder_b (HBB-REDRAW-18)',
     'the same way, a second call',
     'Take C2: the near twin of Take C',
     'exact flood-fill was not obtained; the face retains a fine but visible repeating hammered texture.'),
    ('A', 'Corner Rivets', 'PG_tA', 'look_developer_a (LDA-REDRAW-26)',
     'a fresh painting, a domed rivet in each corner',
     'Take A: corner rivets',
     'top face L* 78.50 exceeds centre 77.07, and hammered scallops are visible; no frozen fault named.'),
    ('B2', 'Side Rivets', 'PG_tB2', 'look_developer_a (LDA-REDRAW-26)',
     'a fresh painting, two rivets at each short side; the second call of that way',
     'Take B2: side rivets, second call',
     'the face shows a repeating hammered pattern and two outward reversal rays despite the centre being brightest at the nine stations.'),
    ('B', 'Side Rivets', 'PG_tB', 'look_developer_a (LDA-REDRAW-26)',
     'a fresh painting, two rivets at each short side',
     'Take B: side rivets. Shown with its fault; not offered',
     'the low source forces 2.57\u20132.58\u00d7 directional stretch in L, face and R on the 1029\u00d7729 scratch lay, and the top face is brighter than the centre with broad hammered scallops.'),
]
RAY = {'T': 'top', 'B': 'bottom', 'L': 'left', 'R': 'right', 'TL': 'top left', 'TR': 'top right',
       'BL': 'bottom left', 'BR': 'bottom right'}
ZONE = {'words_RESUME': 'where the word RESUME stood', 'diamonds': 'where the lower diamonds stood'}


def readings(code):
    d = json.load(open('%s/KBA-REDRAW-52 Take %s ROOT ONLY.json' % (MEAS, code)))
    cr = d['cut_readings']
    fl = cr['face_light_native']
    L = fl['median_L_star_9']
    lay = cr['scratch_nine_part_lays']['1029x729']
    ink = '(17, 2, 0)'
    w, h = cr['source_size']
    ins = d['insets_LTRB']
    assert len(set(ins)) == 1
    fc = d['frozen_checks']
    verd = [x.get('verdict') for x in fc['complete_frozen_checks']]
    npass = verd.count('pass')
    nnone = verd.count(None)
    assert npass + nnone == len(verd), verd
    size_res = fc['size']['explicit_1029_by_729']['result']
    corner = lay['parts']['TL']['stretch_x']
    rows = []
    rows.append(('Cut', '%d x %d px, nothing painted or resampled. Corner blocks: %d px on all four sides (%.3f of the height).' % (w, h, ins[0], ins[0] / h)))
    if size_res == 'passed':
        rows.append(('Frozen checks', '%d passed, %d not applied to a panel; no frozen fault. Size against 1,029 x 729 px: passed.' % (npass, nnone)))
    else:
        rows.append(('Frozen checks', '%d passed, %d not applied to a panel. SIZE FAULT: %d px high, %d px under the 729 px asked.' % (npass, nnone, h, 729 - h)))
    rows.append(('Face light, L* as cut', 'middle %.2f; top %.2f, bottom %.2f, left %.2f, right %.2f.' % (L['middle'], L['T'], L['B'], L['L'], L['R'])))
    rev = fl['outbound_reversal_rays']
    rap = fl['rapid_change_rays']
    rows.append(('Middle the lightest of the nine stations', 'yes' if fl['centre_lighter_than_all_eight'] else 'NO'))
    rows.append(('Rays that turn lighter on the way out', ', '.join(RAY[r] for r in rev) if rev else 'none'))
    rows.append(('Rays with a rapid change', ', '.join(RAY[r] for r in rap) if rap else 'none'))
    rows.append(('Dark ink rgb(17,2,0) on the face, lowest contrast (WCAG ratio)', '%.3f as cut, %.3f on the lay.' % (cr['ink_native_wcag']['inks'][ink]['min_contrast_ratio'], lay['ink_wcag']['inks'][ink]['min_contrast_ratio'])))
    g = cr['grain_native']
    rows.append(('Grain as cut', 'p95 %.3f L*; largest mark %d px long.' % (g['residual_p95_abs_L_star'], g['largest_mark']['longest_extent_px'])))
    an = lay['anisotropic_over_1_25']
    if an:
        vals = [lay['parts'][k]['anisotropy'] for k in an]
        rows.append(('On the lay', 'corners reduced evenly to %.3f. Parts stretched over 1.25 times more one way than the other: %s (%.2f to %.2f).' % (corner, ', '.join(an), min(vals), max(vals))))
    else:
        rows.append(('On the lay', 'corners reduced evenly to %.3f. No part stretched over 1.25 times more one way than the other.' % corner))
    gh = d.get('ghost_check')
    if gh:
        z = gh['maximum_peak_over_grain_zone']
        assert not gh['coherent_locator_zones']
        rows.append(('Ghost of the old card', 'strongest peak %s, %.3f x the grain; no boundary found.' % (ZONE[z], gh['regions'][z]['peak_over_grain'])))
    raw = d['raw']
    return rows, raw, d


def main():
    sheet = Image.new('RGB', (W, 9000), BG)
    dr = ImageDraw.Draw(sheet)
    f_title = font(44, True)
    f_sub = font(25)
    f_lab = font(30, True)
    f_cap = font(20)
    f_k = font(20, True)
    f_v = font(20)
    y = M
    y = put(dr, (M, y), 'panel.gold: five takes beside UI32-3 and the piece of today', f_title, W - 2 * M)
    y += 6
    y = put(dr, (M, y), 'Rouge lite Game, Round 7 kit. Sheet laid by root\'s code on Tue Dec 1 2026 (Mountain Time), for Project Planner\'s ask of 8:00 PM MT.', f_sub, W - 2 * M, MUTED)
    y += 10
    lines = [
        'Nothing here is approved and no bin has moved. Only Brandon approves a look. The order of the rows is root\'s working pick 397 (Take C first), not an approval.',
        'Each row: the raw as returned, at half size | the cutter\'s scratch lay in nine parts at 1,029 x 729 px, 1 px to 1 px (his lay, NOT Project Planner\'s composer lay) | his readings (MEASURED by knight_builder_a, the cutter, under KBA-REDRAW-52).',
        'The measure that judges is read on Project Planner\'s own lay, and on no other. Until a take is laid there, the piece of today is laid and listed as a stand-in.',
    ]
    for ln in lines:
        y = put(dr, (M, y), ln, f_sub, W - 2 * M)
        y += 4
    y += 22

    # reference row
    dr.line([(M, y), (W - M, y)], fill=(90, 90, 96), width=2)
    y += 16
    y = put(dr, (M, y), 'For comparison (not takes)', f_lab, W - 2 * M)
    y += 12
    ui = Image.open(UI32).convert('RGB')
    td = Image.open(TODAY).convert('RGBA')
    assert ui.size == (746, 368) and td.size == (549, 717)
    lay_today = nine(td, LAY_W, LAY_H, INSET_TODAY)
    name_today = 'Rouge lite Game - Round 7 Kit Panel Gold Piece Of Today Root Scratch Lay In Nine Parts 48 px Insets - %dx%d.png' % (LAY_W, LAY_H)
    lay_today.save(os.path.join(OUT, name_today), optimize=True)
    x1 = M
    x2 = x1 + 746 + 40
    x3 = x2 + 549 + 40
    sheet.paste(ui, (x1, y))
    sheet.paste(on_grey(td), (x2, y))
    sheet.paste(on_grey(lay_today), (x3, y))
    cy = y + 368 + 10
    cy = put(dr, (x1, cy), 'UI32-3, the Resume plate, cropped from the Round 5 reference: 746 x 368 px, 1 px to 1 px. The look that is asked for: this gold, this bevelled rim, these domed rivets, this light on the face. A reference picture, not a kit piece (its words and pictures are part of the reference).', f_cap, 746, MUTED)
    by = y + LAY_H + 10
    put(dr, (x2, by), 'The piece of today, panel.gold.panel.png: 549 x 717 px, on mid grey rgb(128,128,128), 1 px to 1 px. The stand-in that is laid now.', f_cap, 549, MUTED)
    put(dr, (x3, by), 'The piece of today laid in nine parts at 1,029 x 729 px by root\'s code: 48 px corner blocks 1 px to 1 px, sides stretched along their length, the middle stretched both ways. Root\'s scratch lay and root\'s working number (the kit record holds no nine-part entry for panel.gold); not Planner\'s composer lay.', f_cap, LAY_W, MUTED)
    y = by + 4 * 28 + 26

    col1 = M
    col2 = M + 768 + 30
    col3 = col2 + LAY_W + 30
    tw = W - M - col3
    report = []
    for (code, way, folder, maker, how, label, notwork) in TAKES:
        rows, raw, d = readings(code)
        dr.line([(M, y), (W - M, y)], fill=(90, 90, 96), width=2)
        y += 16
        y = put(dr, (M, y), label, f_lab, W - 2 * M, WARN if code == 'B' else INK)
        y += 12
        rawp = os.path.join(INB, folder, raw['file'])
        assert os.path.getsize(rawp) == raw['bytes'] and sha(rawp) == raw['sha256'], rawp
        rim = Image.open(rawp).convert('RGB')
        half = rim.resize((rim.width // 2, rim.height // 2), Image.LANCZOS)
        sheet.paste(half, (col1, y))
        cy = y + half.height + 10
        cy = put(dr, (col1, cy), 'The raw as returned, %d x %d px (%s B), shown at half size on its own key ground.' % (rim.width, rim.height, format(raw['bytes'], ',')), f_cap, 768, MUTED)
        cy = put(dr, (col1, cy), 'Maker: %s. Way: %s.' % (maker, how), f_cap, 768, MUTED)
        layn = 'Rouge lite Game - Round 7 Kit Panel Gold Take %s %s Scratch Lay In Nine Parts - %dx%d.png' % (code, way, LAY_W, LAY_H)
        layp = os.path.join(INB, 'PG_cut', layn)
        assert sha(layp) == d['scratch_lay']['sha256'], layp
        lim = Image.open(layp)
        assert lim.size == (LAY_W, LAY_H)
        sheet.paste(on_grey(lim), (col2, y))
        ly = y + LAY_H + 10
        ly = put(dr, (col2, ly), 'The cutter\'s scratch lay in nine parts, 1,029 x 729 px, 1 px to 1 px, on mid grey rgb(128,128,128). His lay, not Planner\'s composer lay.', f_cap, LAY_W, MUTED)
        ty = y
        for (k, v) in rows:
            ty = put(dr, (col3, ty), k, f_k, tw, MUTED, 26)
            ty = put(dr, (col3, ty), v, f_v, tw, WARN if ('FAULT' in v or v == 'NO') else INK, 27)
            ty += 7
        ty += 4
        ty = put(dr, (col3, ty), 'What did not work (the cutter\'s words)', f_k, tw, MUTED, 26)
        ty = put(dr, (col3, ty), '\u201c' + notwork + '\u201d', f_v, tw, INK, 27)
        y = max(cy, ly, ty) + 26
        report.append((code, ty - (ly - 10 - LAY_H), rows))
    dr.line([(M, y), (W - M, y)], fill=(90, 90, 96), width=2)
    y += 14
    y = put(dr, (M, y), 'Sources: raws and makers\' records in r6/kit/redraw/inbox/PG_tA, PG_tB, PG_tB2, PG_tC, PG_tC2; cuts and lays in r6/kit/redraw/inbox/PG_cut; readings in "KBA-REDRAW-52 Take <X> ROOT ONLY.json"; this sheet by r6/kit/out/root_pg/panel_sheet.py. L* is CIE lightness; the contrast is the WCAG ratio of dark ink against the blurred face at its darkest point.', f_cap, W - 2 * M, MUTED)
    y += M - 10
    sheet = sheet.crop((0, 0, W, y))
    name = 'Rouge lite Game - Round 7 Kit Panel Gold Five Takes Beside UI32-3 And The Piece Of Today Sheet Dec 1 - %dx%d.jpg' % (W, y)
    p = os.path.join(OUT, name)
    sheet.save(p, quality=90, subsampling=0, optimize=True)
    print(name)
    print(os.path.getsize(p), sha(p))
    print(name_today, os.path.getsize(os.path.join(OUT, name_today)))
    for (code, hgt, rows) in report:
        print(code, 'text block px', hgt)
    small = sheet.resize((1280, round(y * 1280 / W)), Image.LANCZOS)
    small.save('/dev/shm/next3/view_panel_sheet_small.jpg', quality=85)
    print('small', small.size)


main()
