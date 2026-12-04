"""The LOWER wall's hand-in sheet (the lead's answer to the fifth sheet, Dec 4, 2026, 7:36 AM MT: "with the hand-in
the strip again at 100 and 200 percent in both windows"; the mend: "the walk told as a top by light and by surface").
  python3 assets-src/walls-la1/proof6.py <stills before the mend> <stills of this tree> "<the trees, in words>"
Both folders are made by tests/world/floors/dev/walls-still.mjs --lower --gate --own-view (see RECIPE.md): the
first on the tree the fifth sheet was made on, the second on a union that holds this tree. This script changes no
pixel of a still but the 200 percent strips' doubling (nearest pixel) and the JPEG's own loss (quality 92).
It PROVES before it writes, on the DRAWN stills alone, in each window:
  - the still before the mend and the still after it are not equal pixel for pixel, and the stand-ins still and
    the painted still are not equal pixel for pixel;
  - the painted wall's first row (its dark line) within NEAR_PX of the scene's stand-in slab's first row;
  - THE MEND, measured on the still itself: the middle light of the walk's clear rows (the rows of the walk no
    merlon lies over) against the middle light of the face's rows, and the spread of light in the walk's rows
    (its joints), before and after. It stops unless the walk after the mend is paler than the face by
    PALER_LEAST, paler than the walk before, and its spread is less than before.
It writes proof/sixth-sheet.json beside the sheet."""
import hashlib, json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import proof5 as p5  # noqa: E402
sys.path.insert(0, HERE)
from proof import font, wrap, ticks, OUT, LIMIT_B, QUALITY, MODEL, CLOSING  # noqa: E402

PAPER, INK, DIM, RED = p5.PAPER, p5.INK, p5.DIM, p5.RED
WINDOWS = p5.WINDOWS
PALER_LEAST = 0.08   # of the whole light (0 to 1): the least by which the walk's middle light exceeds the face's
OVER_PX = 70         # rows of the field shown over the wall in a strip
NAME = 'Dusk Knight - map wall sixth sheet, the lower wall built'


def light_of(still, m, low):
    """The middle light (the greatest channel, 0 to 1) of the walk's clear rows and of the face's rows on a
    still, beside the gate's bay; and the spread (the 10th to the 90th of a hundred) of the walk's."""
    a = np.asarray(still).astype(np.float32) / 255.0
    h, w = a.shape[:2]
    mid = w // 2
    cols = np.r_[40:mid - 260, mid + 260:w - 40]
    rows = m['wall_rows_px']
    src = low['rows_src_px']
    whole = src['walk'] + (src['parapet_foot'] + 1 - src['low_course_top']) + src['face']
    y0 = m['wall_first_row_px']
    clear = (src['walk'] - src['low_course_top']) / whole          # the walk's rows over which no merlon lies
    walk = a[y0 + 4:y0 + max(6, int(clear * rows) - 1)][:, cols].max(axis=2)
    face_top = y0 + int(round((1 - src['face'] / whole) * rows))
    face = a[face_top + 2:m['wall_last_stone_row_px'] - 6][:, cols].max(axis=2)
    lo, hi = np.percentile(walk, [10, 90])
    return {'walk_rows_px': [y0 + 4, y0 + max(6, int(clear * rows) - 1)], 'face_rows_px': [face_top + 2, m['wall_last_stone_row_px'] - 6],
            'walk_middle_light': round(float(np.median(walk)), 3), 'face_middle_light': round(float(np.median(face)), 3), 'walk_light_spread': round(float(hi - lo), 3)}


def main():
    before_dir, after_dir, tree_words = sys.argv[1], sys.argv[2], sys.argv[3]
    fb_, fa_ = (json.load(open(os.path.join(d, 'FACTS.json'))) for d in (before_dir, after_dir))
    make = json.load(open(os.path.join(HERE, 'make.json')))
    low = make['run_low']
    part = json.load(open(os.path.join(HERE, 'part.json')))
    lower_named = sorted(f['name'] for f in part['frames'] if f['name'].startswith('run_low_') or f['name'] in ('corner_ll', 'corner_lr'))
    assert len(lower_named) >= 3, lower_named
    numbers = {'made': 'python3 assets-src/walls-la1/proof6.py', 'tree_before': fb_['tree'], 'tree': fa_['tree'], 'tree_words': tree_words, 'browser': fa_['browser'], 'drawing': fa_['drawing'],
               'stills_made': fa_['made'], 'part_names': lower_named, 'pick_top': low['pick']['top'], 'made_by_script': {k: low[k] for k in ('px', 'wall_px', 'walk_L', 'depth_L', 'shown_past_bound_L', 'ground_shown_L', 'rows_src_px', 'top')}, 'windows': {}}
    pics, faults = {}, []
    for win in WINDOWS:
        S, _, sha_s = p5.read(after_dir, fa_, win, 'stand-ins')
        A, ra, sha_a = p5.read(after_dir, fa_, win, 'in the game')
        SB, _, _ = p5.read(before_dir, fb_, win, 'stand-ins')
        B, rb, sha_b = p5.read(before_dir, fb_, win, 'in the game')
        assert S.size == A.size == B.size, (S.size, A.size, B.size)
        d_sa = np.abs(np.asarray(S).astype(np.int16) - np.asarray(A).astype(np.int16)).max(axis=2)
        d_ba = np.abs(np.asarray(B).astype(np.int16) - np.asarray(A).astype(np.int16)).max(axis=2)
        assert (d_sa > 0).any(), f'{win}: the stand-ins still and the painted still are equal pixel for pixel'
        assert (d_ba > 0).any(), f'{win}: the still before the mend and the still after it are equal pixel for pixel'
        m, mb = p5.measure(S, A), p5.measure(SB, B)
        la, lb = light_of(A, m, low), light_of(B, mb, low)
        rows_differ = np.nonzero((d_ba > 0).any(axis=1))[0]
        m.update({'after': la, 'before': lb, 'before_wall_first_row_px': mb['wall_first_row_px'], 'before_wall_last_stone_row_px': mb['wall_last_stone_row_px'],
                  'px_that_differ_from_the_still_before': int((d_ba > 0).sum()), 'rows_that_differ_from_the_still_before': [int(rows_differ.min()), int(rows_differ.max())],
                  'px_that_differ_from_the_stand_ins_still': int((d_sa > 0).sum()), 'of': int(d_sa.size), 'sha256': sha_a, 'before_sha256': sha_b, 'stand_ins_sha256': sha_s,
                  'tick': ra['tick'], 'before_tick': rb['tick'], 'rider': ra['rider'], 'before_rider': rb['rider'], 'level': ra['level'], 'seed': ra['seed'], 'walls': ra['walls'],
                  'pictures': ra['pictures'], 'standIns': ra['standIns'], 'standInIds': ra.get('standInIds')})
        if abs(m['wall_first_row_px'] - m['stand_in_first_row_px']) > p5.NEAR_PX: faults.append(f"{win}: the wall's first row is drawn at {m['wall_first_row_px']}, the stand-in's at {m['stand_in_first_row_px']}")
        if la['walk_middle_light'] - la['face_middle_light'] < PALER_LEAST: faults.append(f"{win}: the walk is not paler than the face: {la['walk_middle_light']} against {la['face_middle_light']}")
        if not la['walk_middle_light'] > lb['walk_middle_light']: faults.append(f"{win}: the walk is not paler than before: {la['walk_middle_light']} against {lb['walk_middle_light']}")
        if not la['walk_light_spread'] < lb['walk_light_spread']: faults.append(f"{win}: the walk's joints are not quieter than before: {la['walk_light_spread']} against {lb['walk_light_spread']}")
        numbers['windows'][win] = m
        pics[win] = (B, A)
    for line in faults: print('proof6: FAULT:', line)
    if faults:
        print(json.dumps(numbers, indent=1)); sys.exit(1)

    w_, u_ = numbers['windows']['wide'], numbers['windows']['phoneUpright']
    say = lambda m: (f"the walk's clear rows {m['after']['walk_rows_px'][0]} to {m['after']['walk_rows_px'][1]}: middle light {m['before']['walk_middle_light']} before, {m['after']['walk_middle_light']} after; "
                     f"the face's rows {m['after']['face_rows_px'][0]} to {m['after']['face_rows_px'][1]}: {m['before']['face_middle_light']} before, {m['after']['face_middle_light']} after; "
                     f"the spread of light in the walk (its joints) {m['before']['walk_light_spread']} before, {m['after']['walk_light_spread']} after; "
                     f"{m['px_that_differ_from_the_still_before']} px differ from the still before, in rows {m['rows_that_differ_from_the_still_before'][0]} to {m['rows_that_differ_from_the_still_before'][1]}; "
                     f"the scene's stand-in slab begins at row {m['stand_in_first_row_px']}, the painted wall's dark line at row {m['wall_first_row_px']}, its last row of stone at {m['wall_last_stone_row_px']}, {m['rows_under_it_px']} rows of ground under it")
    t = low['pick']['top']
    legend = [
        ('WHAT IS A TAKE, WHAT IS BY SCRIPT', f"NO TAKE was made for the lower wall. Its run and its two towers are made by script (make.py, the pick LOWER) from two of the wall's takes (model of each: {MODEL}): the upper run's take and the towers' take, each 1 made, 1 kept. Takes of the map wall in all: 4 made, 4 kept, 0 approved. Since this hand-in the part names them ({', '.join(lower_named)}); the pack and its ledger are the sheets' builder's."),
        ('THE ONE MEND (the lead, 7:36 AM MT: "the walk told as a top by light and by surface"; one pass, by script)', f"as_top() and shade_by(), the pick LOWER['top'] (STATED, the script's own): the walk's flags {t['paler']} times as light and {t['sat']} times as saturated as the take's; of each flag's dark (its joints) {t['dark_kept']} is kept about the walk's middle light and of its light (its lit edge) {t['light_kept']}; of the take's own moss on it {t['moss_kept']}; a shade {t['shade_depth']} deep, {t['shade_px']} px of the take wide, on the walk along the parapet that rises from it. Nothing else of the wall is changed."),
        ('MEASURED ON THE STILLS THEMSELVES (rows of the still, 0 at its top; light is the greatest channel, 0 to 1, beside the gate\'s bay)', f"WIDE: {say(w_)}. UPRIGHT PHONE: {say(u_)}."),
        ('THE TREES AND THE PROOF', f"BEFORE: {numbers['tree_before']}. AFTER: {numbers['tree']}. ({tree_words}). A PROOF FROM A DEV PAGE, on no committed replay: tests/world/floors/dev/walls-still.mjs --lower --gate --own-view rides the real rules ({w_['level']}, seed {w_['seed']}) down to the lower wall's gate by the page's own rider and draws the run's own view; tick {w_['tick']} wide (before: {w_['before_tick']}), tick {u_['tick']} upright (before: {u_['before_tick']}). {numbers['browser']}, {numbers['drawing']}. In the game on that page: {w_['pictures']} pictures and {w_['standIns']} stand-ins wide, {u_['pictures']} and {u_['standIns']} upright; the stand-ins left are others' ({', '.join(w_['standInIds'] or [])})."),
        ('THE MARGINS', "the ticks of the 100 percent strips are measured on the still by this script: the bound's line (the wall's first row), the walk's last clear row (under it the merlons stand over the walk), the wall's last row of stone. Each strip runs from a little over the wall to the window's lower side. The 200 percent strips are the middle of the strip, each pixel doubled."),
        ('A FRESH EYE WOULD FAULT', "(1) THE WALK IS CLEAN where the face is mossy and stained: it reads a little new beside a wall that is low and worn. (2) THE WALK ENDS AT THE GATE'S BAY in a straight cut on either side; the piers stand beside it with no join. (3) THE GATE'S BARS rise over the walk's line into the field's side. (4) The scene's dim gate slab lies over the bay (the scene's). (5) The same stones stand on both walls in another order. (6) The ground past the wall lies whole in the wall's shade. (7) The low course between the merlons shows lit tops as a row of small blocks, where a parapet seen from this side would be one course."),
    ]
    pad, margin, gap = 28, 250, 40
    wide_w, up_w = pics['wide'][1].width, pics['phoneUpright'][1].width
    W = pad + margin + wide_w + gap + margin + up_w + pad
    f, fbold = font(21), font(21, True)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    text_w = W - 2 * pad
    legend_h = sum(28 + 27 * len(wrap(probe, body, f, text_w)) + 8 for _, body in legend)
    head_h = pad + 56 + 44

    def strips(win, m):
        B, A = pics[win]
        top = m['wall_first_row_px'] - OVER_PX
        box = (0, top, A.width, A.height)
        half = A.width // 4
        box2 = (A.width // 2 - half, top, A.width // 2 + half, A.height)
        twice = lambda im: im.crop(box2).resize((2 * (box2[2] - box2[0]), 2 * (box2[3] - box2[1])), Image.NEAREST)
        return top, [('BEFORE the mend, at 100%', B.crop(box), True), ('AFTER, as handed in, at 100%', A.crop(box), True), ('BEFORE, at 200%', twice(B), False), ('AFTER, at 200%', twice(A), False)], box2

    cols = {win: strips(win, numbers['windows'][win]) for win in WINDOWS}
    col_h = max(sum(im.height + 34 for _, im, _ in cols[win][1]) for win in WINDOWS)
    sheet = Image.new('RGB', (W, head_h + legend_h + 20 + 34 + col_h + 44 + pad), PAPER)
    d = ImageDraw.Draw(sheet)
    y = pad
    d.text((pad, y), 'Dusk Knight: the map wall of land 1, SIXTH SHEET: THE LOWER WALL BUILT, its walk made a top by script; the strip at 100 and 200 percent', font=font(38, True), fill=INK); y += 56
    d.text((pad, y), 'WORKING pictures, not approved: what Brandon has not seen is not approved. By script, no take.', font=font(24), fill=RED); y += 44
    for head, body in legend:
        d.text((pad, y), head, font=fbold, fill=INK); y += 28
        for line in wrap(d, body, f, text_w): d.text((pad, y), line, font=f, fill=DIM); y += 27
        y += 8
    y += 20
    x = pad + margin
    for win, title in zip(WINDOWS, ('THE WIDE WINDOW', 'THE UPRIGHT PHONE')):
        m = numbers['windows'][win]
        top, panels, box2 = cols[win]
        A = pics[win][1]
        yy = y
        d.text((x, yy), f"{title}, {A.width}x{A.height}: its rows {top} to {A.height}; at 200 percent its columns {box2[0]} to {box2[2]}", font=font(19, True), fill=INK); yy += 34
        for label, im, tick in panels:
            sheet.paste(im, (x, yy))
            if tick:
                before = label.startswith('BEFORE')
                first = m['before_wall_first_row_px'] if before else m['wall_first_row_px']
                last = m['before_wall_last_stone_row_px'] if before else m['wall_last_stone_row_px']
                ticks(d, x, yy - top, [(first, "the bound's line", INK), (m['after']['walk_rows_px'][1], "walk's last clear row", DIM), (last, 'last row of stone', RED)], size=14)
            d.text((x, yy + im.height + 5), label, font=font(18), fill=DIM)
            yy += im.height + 34
        x += wide_w + gap + margin
    y += 34 + col_h
    d.text((pad, y), CLOSING, font=font(24, True), fill=INK); y += 44
    sheet = sheet.crop((0, 0, W, y + pad))
    name = f'{NAME} - {sheet.width}x{sheet.height}.jpg'
    for old in os.listdir(OUT):
        if old.startswith(NAME): os.remove(os.path.join(OUT, old))
    path = os.path.join(OUT, name)
    sheet.save(path, 'JPEG', quality=QUALITY)
    size = os.path.getsize(path)
    assert size < LIMIT_B, (size, LIMIT_B)
    numbers['sheet'] = {'file': name, 'bytes': size, 'quality': QUALITY, 'size': [sheet.width, sheet.height]}
    json.dump(numbers, open(os.path.join(OUT, 'sixth-sheet.json'), 'w'), indent=2); open(os.path.join(OUT, 'sixth-sheet.json'), 'a').write('\n')
    print(json.dumps({'windows': {k: {j: v[j] for j in ('after', 'before', 'px_that_differ_from_the_still_before', 'rows_that_differ_from_the_still_before', 'stand_in_first_row_px', 'wall_first_row_px', 'wall_last_stone_row_px', 'rows_under_it_px')} for k, v in numbers['windows'].items()}, 'sheet': numbers['sheet']}, indent=1))


if __name__ == '__main__':
    main()
