"""The LOWER wall's sheet (the lead's order of Dec 4, 2026, 6:12 AM MT, point 3: "A sheet first (the wide window
and the upright phone at 100 percent beside the approved LA1), then built").
  python3 assets-src/walls-la1/proof5.py <dir of the stills> <the tree the stills were made on, in words>
The stills are made by tests/world/floors/dev/walls-still.mjs --lower --gate --own-view on a scratch tree where
`make.py --lower` named the lower wall's frames (see RECIPE.md). This script changes no pixel of a still but the
JPEG's own loss (quality 92). It PROVES before it writes, on the DRAWN stills alone:
  - the scene's stand-in slab of the lower wall, read from the stand-ins still: its first row;
  - the painted wall's first row (its dark line) on the still of the game's painter, within NEAR_PX of it;
  - the two stills are not equal pixel for pixel;
  - the wall's last row of stone, and the rows of ground under it down to the window's lower side.
It writes proof/fifth-sheet.json beside the sheet."""
import hashlib, io, json, os, subprocess, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import make as mk  # noqa: E402
sys.path.insert(0, HERE)  # make puts the floor's folder first: this folder's proof.py is the one meant
from proof import font, wrap, ticks, edge, OUT, LIMIT_B, QUALITY, MODEL, CLOSING  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(HERE))
PAPER, INK, DIM, RED = (246, 244, 238), (24, 24, 28), (84, 84, 92), (170, 30, 30)
NEAR_PX = 2
DARK = 60            # a channel under which a pixel is of the dark line the wall's picture begins on
UNDER_PX = 420       # the lower wall is looked for in this many rows over the window's lower side
WINDOWS = ('wide', 'phoneUpright')


def read(folder, facts, window, kind):
    row = next(s for s in facts['stills'] if s['window'] == window and s['kind'] == kind)
    path = os.path.join(folder, os.path.basename(row['file']))
    return Image.open(path).convert('RGB'), row, hashlib.sha256(open(path, 'rb').read()).hexdigest()


def stone(px):
    """The wall's stone on a still: warm (red over green over blue) and not dark; the grass is green over red,
    the shade past the wall dark."""
    r, g, b = (px[..., i].astype(np.int32) for i in range(3))
    return (r > g + 6) & (g > b + 6) & (r > 96)


def measure(S, A):
    """The rows of the lower wall on the two stills of a window (S: stand-ins, A: the game's painter)."""
    s, a = np.asarray(S).astype(np.int32), np.asarray(A).astype(np.int32)
    h, w = s.shape[:2]
    mid = w // 2
    cols = np.r_[40:mid - 260, mid + 260:w - 40]            # beside the gate's bay
    y0 = h - UNDER_PX
    # The stand-ins page's ground is one flat colour: its most frequent in the rows over the wall.
    band = s[y0:y0 + 60][:, cols].reshape(-1, 3)
    vals, counts = np.unique(band, axis=0, return_counts=True)
    ground = vals[int(np.argmax(counts))]
    not_ground = (s[y0:, :][:, cols] != ground).any(axis=2).mean(axis=1)
    stand = y0 + int(np.argmax(not_ground > 0.9))
    assert not_ground[stand - y0] > 0.9, 'no stand-in slab is drawn under the ground on the stand-ins still'
    dark = (a[stand - 8:stand + 8][:, cols].max(axis=2) < DARK).mean(axis=1)
    first = stand - 8 + int(np.argmax(dark))
    share = stone(a[first:, :][:, cols]).mean(axis=1)
    rows = np.nonzero(share > 0.3)[0]
    last = first + int(rows.max())
    return {'stand_in_first_row_px': stand, 'stand_in_ground_rgb': [int(v) for v in ground], 'wall_first_row_px': first, 'dark_share_on_it': round(float(dark.max()), 3),
            'wall_last_stone_row_px': last, 'wall_rows_px': last - first + 1, 'rows_under_it_px': h - 1 - last, 'window_px': [w, h]}


def main():
    folder, tree_words = sys.argv[1], sys.argv[2]
    facts = json.load(open(os.path.join(folder, 'FACTS.json')))
    make = json.load(open(os.path.join(HERE, 'make.json')))
    low = make['run_low']
    numbers = {'made': 'python3 assets-src/walls-la1/proof5.py', 'tree': facts['tree'], 'tree_words': tree_words, 'browser': facts['browser'], 'drawing': facts['drawing'],
               'stills_made': facts['made'], 'windows': {}, 'made_by_script': {k: low[k] for k in ('px', 'wall_px', 'walk_L', 'depth_L', 'shown_past_bound_L', 'ground_shown_L', 'rows_src_px', 'pick')},
               'corners': {k: {j: make[k][j] for j in ('px', 'tower_px', 'anchor_px')} for k in ('corner_ll', 'corner_lr')}}
    pics, faults = {}, []
    for win in WINDOWS:
        S, rs, sha_s = read(folder, facts, win, 'stand-ins')
        A, ra, sha_a = read(folder, facts, win, 'in the game')
        assert S.size == A.size, (S.size, A.size)
        d = np.abs(np.asarray(S).astype(np.int16) - np.asarray(A).astype(np.int16)).max(axis=2)
        assert (d > 0).any(), f'{win}: the stand-ins still and the painted still are equal pixel for pixel'
        m = measure(S, A)
        m.update({'px_that_differ_from_the_stand_ins_still': int((d > 0).sum()), 'of': int(d.size), 'sha256': sha_a, 'stand_ins_sha256': sha_s, 'tick': ra['tick'], 'clockS': ra['clockS'],
                  'rider': ra['rider'], 'level': ra['level'], 'seed': ra['seed'], 'bounds': ra['bounds'], 'walls': ra['walls'], 'carried': ra['carried'], 'pictures': ra['pictures'], 'standIns': ra['standIns']})
        if abs(m['wall_first_row_px'] - m['stand_in_first_row_px']) > NEAR_PX: faults.append(f"{win}: the wall's first row is drawn at {m['wall_first_row_px']}, the stand-in's at {m['stand_in_first_row_px']}")
        if m['rows_under_it_px'] < 8: faults.append(f"{win}: no ground is shown under the wall: {m['rows_under_it_px']} rows")
        if m['dark_share_on_it'] < 0.6: faults.append(f"{win}: no dark line where the wall begins: {m['dark_share_on_it']}")
        numbers['windows'][win] = m
        pics[win] = A
    for line in faults: print('proof5: FAULT:', line)
    if faults:
        print(json.dumps(numbers, indent=1)); sys.exit(1)

    path = os.path.join(ROOT, mk.LA1)                      # read from the tree, or, in a sparse tree, from the commit (as make.py reads it)
    data = open(path, 'rb').read() if os.path.exists(path) else subprocess.run(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', '-C', ROOT, 'show', 'HEAD:' + mk.LA1], check=True, stdout=subprocess.PIPE).stdout
    la1 = Image.open(io.BytesIO(data)).convert('RGB')
    w_, u_ = numbers['windows']['wide'], numbers['windows']['phoneUpright']
    pad, margin, gap = 28, 300, 40
    left_w = max(pics['wide'].width, la1.width)
    W = margin + left_w + gap + margin + pics['phoneUpright'].width + pad
    legend = [
        ('WHAT IS A TAKE, WHAT IS BY SCRIPT', f"NO TAKE was made for the lower wall. Its run and its two corner towers are made by script (make.py, the pick LOWER) from two of the wall's takes (model of each: {MODEL}): the upper run's take (its three rows in another order: {low['pick']['order']}) and the towers' take. Takes made for the whole wall: 4 (the look 1, the upper run 1, the left run 1, the towers 1) of the 6 the order allows; kept as approved: 0; all WORKING."),
        ('HOW THE SCRIPT LAYS IT (make.json, the script\'s own count, STATED)', f"From the bound's line outward: a dark line and a lit lip; THE WALK, the take's course of flags laid {low['pick']['walk_bands']} times, each moved along the run ({low['walk_L']} L); THE PARAPET on its outer edge, the merlons ({len(low['dropped']['taken'])} of {low['dropped']['merlons']} taken away, {len(low['dropped']['halved'])} halved) and the low course between them; THE FACE the eye sees from this side, the take's own ledge and courses (not made higher, as the upper run's is); the gate's bay with its piers and bars in the middle; weeds and a shade thrown outward; then the ground. The wall is {low['depth_L']} L deep ({low['wall_px'][1]} px at the pack's size); the camera shows {low['shown_past_bound_L']} L past a wall's inner face (camera_wall_overscan_L, read by name; BALANCE-feel.md l.175), so {low['ground_shown_L']} L of ground lies past it in the window. The two lower towers: the towers' take, each from its roof's far edge at the bound's line outward, {numbers['corners']['corner_ll']['tower_px'][1]} px deep: the window shows their roofs, not their feet."),
        ('MEASURED ON THE STILLS THEMSELVES (rows of the still, 0 at its top)', f"WIDE: the scene's stand-in slab begins at row {w_['stand_in_first_row_px']} of the stand-ins still; the painted wall's dark line at row {w_['wall_first_row_px']}; its last row of stone {w_['wall_last_stone_row_px']} ({w_['wall_rows_px']} rows of wall); {w_['rows_under_it_px']} rows under it to the window's lower side. UPRIGHT PHONE: the slab at row {u_['stand_in_first_row_px']}; the wall's dark line at row {u_['wall_first_row_px']}; its last row of stone {u_['wall_last_stone_row_px']} ({u_['wall_rows_px']} rows of wall); {u_['rows_under_it_px']} rows under it. So the wall's top begins on the bound's line in both windows and covers no row of the ground over it. The stand-ins still and the painted still of each window are not equal pixel for pixel ({w_['px_that_differ_from_the_stand_ins_still']} and {u_['px_that_differ_from_the_stand_ins_still']} pixels differ)."),
        ('THE TREE AND THE PROOF', f"{numbers['tree']} ({tree_words}). A PROOF FROM A DEV PAGE: tests/world/floors/dev/walls-still.mjs --lower --gate --own-view rides the real rules ({w_['level']}, seed {w_['seed']}) down to the lower wall's gate and draws the run's own view with the game's painter; wide at tick {w_['tick']}, upright phone at tick {u_['tick']}. The lower wall's frames are named in part.json on that scratch tree alone (make.py --lower): on the branch they are made and kept, in no manifest and in no pack, until this sheet is answered. {numbers['browser']}, {numbers['drawing']}. The gate's dim slab over the bay is the scene's own stand-in for a gate, not the wall's picture. No interface is drawn on a dev page."),
        ('THE MARGINS', "the ticks are measured on the still by this script: the bound's line (the wall's first row), the wall's last row of stone, the window's lower side."),
        ('A FRESH EYE WOULD FAULT', "(1) THE WALK READS AS TWO MORE COURSES: the flags are the stones the upper wall shows, and no light tells a top from a face. (2) THE MERLONS show their lit tops and a near face, as on the upper wall; on a wall seen from behind they would show their backs. (3) THE SAME STONES TWICE: the lower run is the upper run's rows in another order; an eye that looks for it finds the same ivy and the same merlon on both walls. (4) THE GATE'S BARS stand over the wall's whole depth and rise over the walk; they are the upper gate's. (5) THE GROUND PAST THE WALL lies under the wall's shade in the whole strip the window shows: dark. (6) THE LOWER WALL IS SHALLOWER than the upper (by need: the camera shows 1.5 L past it). (7) THE LOWER TOWERS are cut by the window's lower side at every window. (8) The scene's dim gate slab lies over the bay. A take of a lower run seen from behind is allowed again (BUILD-52, the lead's mail of Dec 4, 7:23 AM MT); my judgement: this wall by script stands as the working look (one stone with the upper wall), and one take is tried only if the walk is faulted."),
    ]
    f, fb = font(21), font(21, True)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    text_w = W - 2 * pad
    legend_h = sum(28 + 27 * len(wrap(probe, body, f, text_w)) + 8 for _, body in legend)
    head_h = pad + 56 + 44
    up = pics['phoneUpright']
    made = None
    for keep in range(up.height, 900, -200):
        col_h = max(pics['wide'].height + 40 + la1.height + 40, keep + 62)
        sheet = Image.new('RGB', (W, head_h + legend_h + 20 + col_h + 44 + pad), PAPER)
        d = ImageDraw.Draw(sheet)
        y = pad
        d.text((pad, y), 'Dusk Knight: the map wall of land 1, FIFTH SHEET: THE LOWER WALL, by script and no take, beside the approved LA1', font=font(40, True), fill=INK); y += 56
        d.text((pad, y), 'WORKING pictures, not approved. The lower wall is in no manifest and in no pack: this sheet comes first, then it is built.', font=font(24), fill=RED); y += 44
        for head, body in legend:
            d.text((pad, y), head, font=fb, fill=INK); y += 28
            for line in wrap(d, body, f, text_w): d.text((pad, y), line, font=f, fill=DIM); y += 27
            y += 8
        y += 20
        x = margin
        sheet.paste(pics['wide'], (x, y))
        ticks(d, x, y, [(w_['wall_first_row_px'], "the bound's line", INK), (w_['wall_last_stone_row_px'], 'last row of stone', RED), (pics['wide'].height - 1, "window's lower side", DIM)], size=15)
        d.text((x, y + pics['wide'].height + 6), f"THE WIDE WINDOW, {pics['wide'].width}x{pics['wide'].height} at 100%, whole: the lower wall and its gate.", font=font(18), fill=DIM)
        ly = y + pics['wide'].height + 40
        sheet.paste(la1, (x, ly))
        d.text((x, ly + la1.height + 6), f'LA1, the approved land painting (references/approved/), {la1.width}x{la1.height} at 100%, whole.', font=font(18), fill=DIM)
        x2 = margin + left_w + gap + margin
        top = up.height - keep
        sheet.paste(up.crop((0, top, up.width, up.height)), (x2, y))
        ticks(d, x2, y - top, [(u_['wall_first_row_px'], "the bound's line", INK), (u_['wall_last_stone_row_px'], 'last row of stone', RED), (up.height - 1, "window's lower side", DIM)], size=15)
        words = 'whole' if keep == up.height else f'its rows {top} to {up.height} (the rows over them are cut away to hold the file under {LIMIT_B} B)'
        for j, line in enumerate(wrap(d, f'THE UPRIGHT PHONE, {up.width}x{up.height} at 100%, {words}.', font(18), up.width)):
            d.text((x2, y + keep + 6 + j * 22), line, font=font(18), fill=DIM)
        y += col_h
        d.text((pad, y), CLOSING, font=font(24, True), fill=INK); y += 44
        sheet = sheet.crop((0, 0, W, y + pad))
        name = f'Dusk Knight - map wall fifth sheet, the lower wall - {sheet.width}x{sheet.height}.jpg'
        path = os.path.join(OUT, name)
        for old in os.listdir(OUT):
            if old.startswith('Dusk Knight - map wall fifth sheet'): os.remove(os.path.join(OUT, old))
        sheet.save(path, 'JPEG', quality=QUALITY)
        size = os.path.getsize(path)
        if size < LIMIT_B:
            made = {'file': name, 'bytes': size, 'quality': QUALITY, 'size': [sheet.width, sheet.height], 'upright_rows_shown': [top, up.height]}
            break
    assert made, 'the sheet does not fit under the limit'
    numbers['sheet'] = made
    json.dump(numbers, open(os.path.join(OUT, 'fifth-sheet.json'), 'w'), indent=2); open(os.path.join(OUT, 'fifth-sheet.json'), 'a').write('\n')
    print(json.dumps({'windows': numbers['windows'], 'sheet': made}, indent=1))


if __name__ == '__main__':
    main()
