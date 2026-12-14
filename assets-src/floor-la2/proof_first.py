"""LAND 2, ITS GROUND, A FIRST SHEET (the lead's mail of Dec 6, 2026, 1:04 AM MT). Nothing packed, nothing in src/.

  python3 assets-src/floor-la2/proof_first.py

One sheet a window (the wide window, the upright phone) into assets-src/floor-la2/proof/, JPEG, and
first-sheet.json beside them. What a sheet holds, all of it laid BY THIS SCRIPT and nothing by the game:
  - the first working take of land 2's ground (original/floor2_base_t1.png, the tool's file, bytes untouched),
    joined into a tile that repeats by itself by land 1's own join (assets-src/floor-la1/ground.py, quilt, the
    same overlap as land 1's base) and laid as an endless floor at the game's two views: the closer start (the
    row 0.75 of field_zoom_start_choices) and the far view (1.00), the px to one L by the packer's own sum
    (pipeline/art/pack.mjs, sharpest: the equal visible area rule) parted by the view;
  - the knight (the rig as the painter lays it: assets-src/rider/rigdraw.py) and two bodies of land 1 (the Boar
    Raider and the Ogre-Knight: their key `move-1` and its dark outline `edge-move-1` over it), for scale and for
    the read of the dark outline on that ground. No shadow lies under them here (the game lays one);
  - the approved picture LA2 beside it (read from git, its sha256 held to references/approved/APPROVED.tsv);
  - the two faults a floor is looked at for first: THE TILE LINE (the take laid raw, without its join, beside the
    joined tile, at a tile's cross) and THE REPEAT (the whole window at a third; the second take, with paving in
    it, laid the same way).
PROVED before a sheet is written: the stills of the two views differ px for px, and the bodies' sizes are
measured ON THE STILLS (the still less the same still without its bodies) and stand as the views' ratio.
The floor is scaled by the script's Lanczos; the game's own filter is its painter's and is not judged here.
"""
import hashlib, io, json, math, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
for p in ('walls-la1', 'floor-la1', 'rider'): sys.path.insert(0, os.path.join(ROOT, 'assets-src', p))
import proof25 as p25   # noqa: E402
import proof35 as p35   # noqa: E402
import rigdraw          # noqa: E402
from ground import quilt  # noqa: E402

OUT = os.path.join(HERE, 'proof')
p35.OUT = OUT
MODEL = 'gpt_image_2_6_sunburst'
# The main whose bodies stand on the sheet (the lead's rule: a sheet that shows a body names its main); held to the tree below.
MAIN = '054cb0eab64119687111e5304adfd9751b198574'
TAKES = {'base': 'original/floor2_base_t1.png', 'paved': 'original/floor2_paved_t1.png'}
APPROVED = 'references/approved/Dusk Knight - Approved - LA2 - Land 2 Blackwood Weald - 1672x941.png'
WINDOWS = {'wide': ('THE WIDE WINDOW 1920x1080', 'the wide window'), 'phoneUpright': ('THE UPRIGHT PHONE 1179x2556', 'the upright phone')}
FAR = 1.0
# The cells of a sheet, in px of the window (a sheet stays under the limit of bytes): the crop about the knight
# at 100 percent, the strip that is tripled, the cells at a tile's cross.
CROP = {'wide': (1280, 640), 'phoneUpright': (1179, 760)}
STRIP_L = (3.5, 1.5)
CROSS = (560, 300)
THIRD = 3
# Where the two bodies stand from the knight, in L (a place of this sheet alone).
BODIES = (('body-la1-ogre-knight', 'move-1', (-1.45, 0.25)), ('body-la1-boar-raider', 'move-1', (1.25, 0.2)))
KNIGHT = 'gallop-2'
# The camera: the knight this far right of and below a cross of the tile, in L, so that the tile's lines cross inside the crop.
FROM_CROSS = (2.3, 1.6)

FAULT = os.path.join(HERE, 'first-sheet-faults.txt')


def sh256(b): return hashlib.sha256(b).hexdigest()


def packer():
    js = "import('./pipeline/art/pack.mjs').then(m=>console.log(JSON.stringify(m.sharpest())))"
    return json.loads(subprocess.run(['node', '-e', js], cwd=ROOT, capture_output=True, text=True, check=True).stdout)


def approved():
    b = subprocess.run(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', 'show', f'HEAD:{APPROVED}'], cwd=ROOT, capture_output=True, check=True).stdout
    rows = subprocess.run(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', 'show', 'HEAD:references/approved/APPROVED.tsv'], cwd=ROOT, capture_output=True, text=True, check=True).stdout
    assert sh256(b) in rows, 'the approved picture is not the bytes APPROVED.tsv names'
    return Image.open(io.BytesIO(b)).convert('RGB'), sh256(b)


def floor(tile, s, size, pxl, corner):
    """The endless floor of `tile` (a tile that repeats, `s` px to one L) in a window `size` whose left top
    corner is at `corner` (L), `pxl` px to one L. The lines of the tile in the window's px: (cols, rows)."""
    w, h = size
    t = tile.shape[0]
    x0, y0 = corner[0] * s, corner[1] * s
    x1, y1 = x0 + w / pxl * s, y0 + h / pxl * s
    ox, oy = (math.floor(x0 / t) - 1) * t, (math.floor(y0 / t) - 1) * t
    nx, ny = math.ceil((x1 - ox) / t) + 1, math.ceil((y1 - oy) / t) + 1
    big = Image.fromarray(np.tile(tile, (ny, nx, 1)))
    pic = big.resize((w, h), Image.LANCZOS, box=(x0 - ox, y0 - oy, x1 - ox, y1 - oy))
    tl = t / s
    cols = [round((n * tl - corner[0]) * pxl, 1) for n in range(math.ceil(corner[0] / tl), math.floor((corner[0] + w / pxl) / tl) + 1)]
    rows = [round((n * tl - corner[1]) * pxl, 1) for n in range(math.ceil(corner[1] / tl), math.floor((corner[1] + h / pxl) / tl) + 1)]
    return pic, cols, rows


def bodies_on(size, pxl, at):
    """The knight and the two bodies alone on nothing, `at` the knight's place in the window's px."""
    canvas = Image.new('RGBA', size, (0, 0, 0, 0))
    for part, key, (dx, dy) in BODIES:
        man = json.load(open(os.path.join(ROOT, 'assets-src', part, 'part.json')))
        own = man['size']['px'] / man['size']['L']
        # a part whose edge is BAKED (part.json `edge`, since the landing of round T53) holds key and outline in one frame
        for name in ((key,) if man.get('edge') == 'baked' else (key, f'edge-{key}')):
            f = next(f for f in man['frames'] if f['name'] == name)
            rigdraw._frames[f'{part}/{name}'] = (os.path.join(ROOT, 'assets-src', part, f['file']), f.get('anchor') or man['anchor'], own)
            rigdraw.layer(canvas, at, pxl, f'{part}/{name}', (dx, dy))
    rigdraw.rig(canvas, at, pxl, KNIGHT)
    return canvas


def over(pic, layer):
    out = pic.convert('RGBA'); out.alpha_composite(layer); return out.convert('RGB')


def box_of(mask):
    ys, xs = np.nonzero(mask)
    return [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]


def edge_and_ground(tile_rgb):
    """The read of the dark outline: the outline's own colour (the solid px of the bodies' edge frames) and the ground's."""
    lum = p25.luminance
    edge = []
    for part, key, _ in BODIES:
        man = json.load(open(os.path.join(ROOT, 'assets-src', part, 'part.json')))
        if man.get('edge') == 'baked': file = next(f for f in man['frames'] if f['name'] == key)['of'][1]      # the outline alone, of which the frame is baked
        else: file = next(f for f in man['frames'] if f['name'] == f'edge-{key}')['file']
        a = np.asarray(Image.open(os.path.join(ROOT, 'assets-src', part, file)).convert('RGBA'))
        edge.append(a[a[..., 3] > 200][:, :3])
    e = lum(np.concatenate(edge))
    g = lum(np.asarray(tile_rgb).reshape(-1, 3))
    med_e = float(np.median(e))
    ratio = lambda a, b: (max(a, b) + 0.05) / (min(a, b) + 0.05)
    return {'the_outlines_luminance_median': round(med_e, 4),
            'the_grounds_luminance_5th_median_95th': [round(float(np.percentile(g, q)), 4) for q in (5, 50, 95)],
            'contrast_of_the_grounds_median_to_the_outline': round(ratio(float(np.median(g)), med_e), 2),
            'contrast_of_the_grounds_darkest_twentieth_to_the_outline': round(ratio(float(np.percentile(g, 5)), med_e), 2),
            'share_of_the_ground_no_lighter_than_the_outline': round(float((g <= med_e).mean()), 4)}


def weight(cut, la1_px, tile_px):
    """A DRY FIGURE, a sum and no pack: land 1's base as the pack last made in this tree holds it (out/, committed
    nowhere), and the same pieces of the same sizes in L cut at land 2's px to one L."""
    f = os.path.join(ROOT, 'out/work/floors/assets/la1/pack.json')
    if not os.path.exists(f): return None
    p = json.load(open(f))
    mine = ('floor-la1', 'props-la1', 'walls-la1')
    area = {m: 0 for m in mine}; sheets = set(); base = 0
    for k, v in p['frames'].items():
        part, name = k.split('/', 1)
        if part not in mine: continue
        area[part] += v['w'] * v['h'] * 4; sheets.add(v['sheet'])
        if p['sheets'][v['sheet']].get('repeat'): base += v['w'] * v['h'] * 4
    frames = sum(area.values())
    held = sum(p['sheets'][i]['width'] * p['sheets'][i]['height'] * 4 for i in sheets)
    k = (cut / la1_px) ** 2
    la1_l = (base / 4) ** 0.5 / la1_px
    same = round(la1_l * cut)
    return {'read_from': 'out/work/floors/assets/la1/pack.json (the pack as last made in this tree; committed nowhere)', 'land_1_frames_B': area, 'land_1_frames_sum_B': frames, 'land_1_the_sheets_that_hold_them_B': held, 'land_1_the_ground_tile_B': base,
            'each_side_times': round(cut / la1_px, 4), 'each_area_times': round(k, 4),
            'land_2_frames_sum_B': round(tile_px * tile_px * 4 + (frames - base) * k), 'land_2_as_sheets_B': round(tile_px * tile_px * 4 + (held - base) * k),
            'a_ground_tile_that_comes_round_as_land_1s_px': same, 'and_its_B_more': same * same * 4 - tile_px * tile_px * 4}


def margins(pic, cols, rows):
    """The picture with a paper margin over it and at its left; a black tick in the margin at each line of the tile."""
    m = 18
    out = Image.new('RGB', (pic.width + m, pic.height + m), p25.PAPER)
    out.paste(pic, (m, m))
    d = ImageDraw.Draw(out)
    for c in cols: d.line([(m + c, 1), (m + c, m - 3)], fill=p25.INK, width=2)
    for r in rows: d.line([(1, m + r), (m - 3, m + r)], fill=p25.INK, width=2)
    return out


def main():
    os.makedirs(OUT, exist_ok=True)
    here = p25.git('rev-parse', 'HEAD').stdout.strip()
    assert p25.git('merge-base', '--is-ancestor', MAIN, 'HEAD').returncode == 0, 'the main named is not in this tree'
    pk = packer()
    choices = p25.setting('field_zoom_start_choices'); start = p25.setting('field_zoom_start')
    closer = 0.75
    assert closer in choices, choices
    cut = pk['pxPerL'] / closer     # the px to one L at which land 2 is cut: the sharpest window's at the closer start
    raw = {k: np.asarray(Image.open(os.path.join(HERE, v)).convert('RGB')) for k, v in TAKES.items()}
    sha = {k: sh256(open(os.path.join(HERE, v), 'rb').read()) for k, v in TAKES.items()}
    # land 1's overlap of the join, read from what its make.py wrote and not typed here
    overlap = json.load(open(os.path.join(ROOT, 'src/world/floors/frames.json')))['base_join']['overlap_px']
    tile = {k: quilt(v, overlap)[0] for k, v in raw.items()}
    la1 = json.load(open(os.path.join(ROOT, 'assets-src/floor-la1/part.json')))
    la1_px = la1['size']['px'] / la1['size']['L'] if 'size' in la1 else pk['pxPerL']
    la1_base = np.asarray(Image.open(os.path.join(ROOT, 'assets-src/floor-la1/base.png')).convert('RGB'))
    numbers = {'made': 'python3 assets-src/floor-la2/proof_first.py', 'tree': here, 'main_in_it': MAIN, 'model': MODEL, 'takes': {k: {'file': f'assets-src/floor-la2/{TAKES[k]}', 'sha256': sha[k], 'px': list(raw[k].shape[1::-1])} for k in TAKES},
               'the_datas_start_of_the_view': start, 'the_datas_choices': choices, 'the_closer_view_drawn': closer,
               'px_to_one_L_by_the_packers_sum': pk, 'land_2_cut_px_to_one_L': round(cut, 3),
               'the_take_px': int(raw['base'].shape[0]), 'the_take_L': round(raw['base'].shape[0] / cut, 3), 'the_joins_overlap_px': overlap,
               'the_tile_px': int(tile['base'].shape[0]), 'the_tile_L': round(tile['base'].shape[0] / cut, 3),
               'land_1_tile_px_to_one_L': round(la1_px, 3), 'land_1_tile_px': int(la1_base.shape[0]), 'land_1_tile_L': round(la1_base.shape[0] / la1_px, 3),
               'drawn_over_its_cut_size': {}, 'the_outline': {}, 'windows': {}, 'pages': []}
    for win, v in pk['windows'].items():
        numbers['drawn_over_its_cut_size'][win] = {'px_to_one_L_far': round(v, 3), 'px_to_one_L_closer': round(v / closer, 3),
                                                   'land_1_tile_times_at_the_closer_view': round(v / closer / la1_px, 3), 'land_1_tile_times_at_the_far_view': round(v / la1_px, 3),
                                                   'land_2_tile_times_at_the_closer_view': round(v / closer / cut, 3), 'land_2_tile_times_at_the_far_view': round(v / cut, 3),
                                                   'land_2_tile_times_at_a_start_of_0.67': round(v / 0.67 / cut, 3)}
    numbers['the_outline'] = {'land_2_first_take_joined': edge_and_ground(tile['base']), 'land_2_second_take_joined': edge_and_ground(tile['paved']), 'land_1_base_tile': edge_and_ground(la1_base)}
    numbers['a_dry_weight'] = weight(cut, la1_px, int(tile['base'].shape[0]))
    appr, appr_sha = approved()
    numbers['approved'] = {'file': APPROVED, 'sha256': appr_sha}
    fault = open(FAULT).read().strip() if os.path.exists(FAULT) else 'NOT WRITTEN YET: a dry page.'
    tl = tile['base'].shape[0] / cut
    for old in os.listdir(OUT):
        if 'first sheet' in old: os.remove(os.path.join(OUT, old))
    for win, (WORD, word) in WINDOWS.items():
        W, H = (1920, 1080) if win == 'wide' else (1179, 2556)
        cfg = json.load(open(os.path.join(ROOT, 'config/showcase.json')))['windows'][win]
        assert (cfg['width'], cfg['height']) == (W, H)
        base = pk['windows'][win]
        got = {}
        for view in (closer, FAR):
            pxl = base / view
            knight = (tl + FROM_CROSS[0], tl + FROM_CROSS[1])            # in L: a cross of the tile is up and left of him
            corner = (knight[0] - W / 2 / pxl, knight[1] - H / 2 / pxl)
            bare, cols, rows = floor(tile['base'], cut, (W, H), pxl, corner)
            layer = bodies_on((W, H), pxl, (W / 2, H / 2))
            still = over(bare, layer)
            # MEASURED ON THE STILL: where it differs from the same still without its bodies.
            diff = np.abs(np.asarray(still).astype(int) - np.asarray(bare).astype(int)).max(2) > 12
            sizes = {}
            for part, key, (dx, dy) in BODIES:
                cx, cy = W / 2 + dx * pxl, H / 2 + dy * pxl
                man = json.load(open(os.path.join(ROOT, 'assets-src', part, 'part.json')))
                reach = man['size']['L'] * pxl * 0.72
                x0, x1 = int(cx - reach), int(cx + reach); y0, y1 = int(cy - 1.75 * reach), int(cy + 0.5 * reach)
                b = box_of(diff[y0:y1, x0:x1])
                sizes[part] = {'tall_px': b[3] - b[1], 'tall_L': round((b[3] - b[1]) / pxl, 3), 'the_plans_drawn_length_L': man['size']['L']}
            kb = box_of(diff[int(H / 2 - 1.3 * pxl):int(H / 2 + 0.6 * pxl), int(W / 2 - 0.85 * pxl):int(W / 2 + 0.85 * pxl)])
            sizes['the knight on his horse'] = {'wide_px': kb[2] - kb[0], 'wide_L': round((kb[2] - kb[0]) / pxl, 3)}
            got[view] = {'pxl': pxl, 'corner': corner, 'bare': bare, 'still': still, 'cols': cols, 'rows': rows, 'sizes': sizes, 'layer': layer}
        a, b = got[closer], got[FAR]
        assert not np.array_equal(np.asarray(a['still']), np.asarray(b['still'])), (win, 'the two views are equal px for px')
        ratios = {}
        for part in a['sizes']:
            k = 'tall_px' if 'tall_px' in a['sizes'][part] else 'wide_px'
            ratios[part] = round(a['sizes'][part][k] / b['sizes'][part][k], 3)
            assert abs(a['sizes'][part][k] - b['sizes'][part][k] / closer) <= 3, (win, part, 'the size on the stills is not the views\' ratio', a['sizes'][part], b['sizes'][part])
        cw, ch = CROP[win]
        crop = lambda g: (int(W / 2 - cw / 2), int(H / 2 - ch * 0.56), int(W / 2 - cw / 2) + cw, int(H / 2 - ch * 0.56) + ch)
        cells, strips = [], []
        for view, g in got.items():
            x0, y0, x1, y1 = crop(g)
            pic = margins(g['still'].crop((x0, y0, x1, y1)), [c - x0 for c in g['cols'] if x0 <= c < x1], [r - y0 for r in g['rows'] if y0 <= r < y1])
            name = 'THE CLOSER START' if view == closer else 'THE FAR VIEW'
            cells.append((f"{name}, a view of {view:.2f}: {g['pxl']:.2f} px to one L; the middle {cw}x{ch} of the window, 100 percent. The tile is drawn at {g['pxl'] / cut:.3f} of its cut size.", pic, []))
            sw, sh = int(STRIP_L[0] * g['pxl']), int(STRIP_L[1] * g['pxl'])
            sx, sy = int(W / 2 - 0.53 * sw), int(H / 2 - 0.78 * sh)
            st = g['still'].crop((sx, sy, sx + sw, sy + sh)).resize((sw * 3, sh * 3), Image.NEAREST)
            strips.append((f"{name}: the three bodies, 300 percent, nearest px. On this still: the Ogre-Knight {g['sizes']['body-la1-ogre-knight']['tall_px']} px tall with his outline ({g['sizes']['body-la1-ogre-knight']['tall_L']} L), "
                           f"the Boar Raider {g['sizes']['body-la1-boar-raider']['tall_px']} px ({g['sizes']['body-la1-boar-raider']['tall_L']} L), the knight on his horse {g['sizes']['the knight on his horse']['wide_px']} px across.", st, []))
        # THE TILE LINE: the take raw beside the joined tile, the far view, a cross of each in the middle of the cell.
        qw, qh = CROSS
        line = []
        for kind, t, word2 in (('raw', raw['base'], 'THE TAKE LAID RAW, without a join'), ('joined', tile['base'], 'THE TILE AS JOINED by land 1\'s script')):
            t_l = t.shape[0] / cut
            pic, cols, rows = floor(t, cut, (qw, qh), base / closer, (t_l - qw / 2 / (base / closer), t_l - qh / 2 / (base / closer)))
            line.append((kind, pic, cols, rows, word2))
        assert not np.array_equal(np.asarray(line[0][1]), np.asarray(line[1][1])), (win, 'the raw take and the joined tile are equal px for px')
        seam = []
        for kind, pic, cols, rows, word2 in line:
            # MEASURED ON THE CELL: the step across the tile's line beside the step between two neighbour columns elsewhere.
            p = np.asarray(pic).astype(float); c = int(round(cols[0])); r = int(round(rows[0]))
            across = float(np.abs(p[:, c] - p[:, c - 1]).mean()); other = float(np.mean([np.abs(p[:, x] - p[:, x - 1]).mean() for x in range(40, qw - 40, 37) if abs(x - c) > 6]))
            down = float(np.abs(p[r] - p[r - 1]).mean()); other_d = float(np.mean([np.abs(p[y] - p[y - 1]).mean() for y in range(30, qh - 30, 29) if abs(y - r) > 6]))
            seam.append({'what': kind, 'step_across_the_upright_line': round(across, 2), 'step_between_two_columns_elsewhere': round(other, 2), 'step_across_the_level_line': round(down, 2), 'step_between_two_rows_elsewhere': round(other_d, 2)})
        line_cells = [(f"{word2}, the closer start, 100 percent, a cross of the tile in the middle. The step across the upright line {s['step_across_the_upright_line']} beside {s['step_between_two_columns_elsewhere']} elsewhere; across the level line {s['step_across_the_level_line']} beside {s['step_between_two_rows_elsewhere']}.",
                       margins(pic, cols, rows), []) for (kind, pic, cols, rows, word2), s in zip(line, seam)]
        # THE REPEAT: the whole window at a third, the far view, the first take and the second.
        rep = []
        for kind in ('base', 'paved'):
            g = got[FAR]
            pic, cols, rows = floor(tile[kind], cut, (W, H), g['pxl'], g['corner'])
            if kind == 'base': pic = over(pic, g['layer'])
            small = pic.resize((W // THIRD, H // THIRD), Image.LANCZOS)
            rep.append((f"{'THE FIRST TAKE (the ground alone), the three bodies on it' if kind == 'base' else 'THE SECOND TAKE (paving in it), no body'}: THE WHOLE WINDOW AT THE FAR VIEW, a third of its size. The tile repeats every {tile[kind].shape[0] / cut:.2f} L: {W / g['pxl'] / (tile[kind].shape[0] / cut):.1f} times across, {H / g['pxl'] / (tile[kind].shape[0] / cut):.1f} times down.",
                        margins(small, [c / THIRD for c in cols], [r / THIRD for r in rows]), []))
        assert not np.array_equal(np.asarray(rep[0][1]), np.asarray(rep[1][1]))
        aw = 760 if win == 'wide' else 440
        appr_cell = (f"THE APPROVED PICTURE, key LA2 (Land 2, Blackwood Weald), {appr.width}x{appr.height} shown {aw} px wide. It is the land's painting from a raised, tilted camera: its open ground gives the colour and the stuff, not the view.", appr.resize((aw, round(aw * appr.height / appr.width)), Image.LANCZOS), [])
        o2, o1 = numbers['the_outline']['land_2_first_take_joined'], numbers['the_outline']['land_1_base_tile']
        d = numbers['drawn_over_its_cut_size']
        legend = [
            ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number), MY OWN LIST FIRST, WORST FIRST', fault),
            ('WHAT THIS IS', f"The lead's row of Dec 6, 2026, 1:04 AM MT: LAND 2, ITS GROUND, A FIRST SHEET. {WORD}. Nothing is packed and nothing is in src/: every picture on this sheet is laid by one script (assets-src/floor-la2/proof_first.py), none by the game. "
             "WORKING pictures, not approved: what Brandon has not seen is not approved."),
            ('WHICH PIECE IS A TAKE AND WHICH IS BY SCRIPT', f"TAKES, generated, model {MODEL} named in the call: 2 made, 2 kept as working pictures, 0 approved; the tool's files, bytes untouched: {TAKES['base']} (the ground alone; sha256 {sha['base'][:16]}...) and {TAKES['paved']} (the same ground with sunk paving; sha256 {sha['paved'][:16]}...), each {raw['base'].shape[1]}x{raw['base'].shape[0]}. "
             f"BY SCRIPT: the join that makes a take repeat by itself (land 1's own: assets-src/floor-la1/ground.py, quilt, an overlap of {overlap} px, which leaves a tile of {tile['base'].shape[0]} px), the laying as an endless floor, the scaling (Lanczos), the three bodies (the knight's rig as assets-src/rider/rigdraw.py lays it; of the Boar Raider and the Ogre-Knight the key move-1 and its dark outline edge-move-1 over it; no shadow under them, the game lays one), the crops and this page. "
             "The knight and the two bodies are other parts' working pictures of land 1, here for scale alone. The approved picture is read from git and scaled down."),
            ('THE TREE', f"{here} (branch agent/world-floors; main {MAIN} is in it, and the knight and the two bodies are as that main holds them; the cut of T50 is not in it). The data's start of the view on this tree: {start:.2f}; its choices: {', '.join(f'{c:.2f}' for c in choices)}. The closer start drawn here is the choice {closer:.2f} of the trial."),
            ('MEASURED BY THIS SCRIPT', f"THE PX TO ONE L (the packer's own sum, pipeline/art/pack.mjs sharpest, parted by the view): this window {base:.2f} at the far view and {base / closer:.2f} at the closer start; the sharpest window, the iPad, {pk['pxPerL']:.2f} and {cut:.2f}. "
             f"LAND 1'S TILE is cut at {la1_px:.2f} px to one L ({la1_base.shape[0]} px, {la1_base.shape[0] / la1_px:.2f} L): the closer start draws it at {d['ipad']['land_1_tile_times_at_the_closer_view']} of its cut size on the iPad, {d['phoneUpright']['land_1_tile_times_at_the_closer_view']} on the phones, {d['wide']['land_1_tile_times_at_the_closer_view']} in the wide window (above 1 is the fault found on the knight). "
             f"LAND 2'S TAKE is laid here at {cut:.2f} px to one L, the size the closer start asks of the sharpest window: the take's {raw['base'].shape[0]} px are {raw['base'].shape[0] / cut:.2f} L, the joined tile's {tile['base'].shape[0]} px are {tl:.2f} L; it is drawn at {d['ipad']['land_2_tile_times_at_the_closer_view']} of its cut size on the iPad at the closer start, {d['phoneUpright']['land_2_tile_times_at_the_closer_view']} on the phones, {d['wide']['land_2_tile_times_at_the_closer_view']} in the wide window: never above it. "
             f"(A start of 0.67 would draw it at {d['ipad']['land_2_tile_times_at_a_start_of_0.67']} on the iPad.) "
             f"THE TWO VIEWS DIFFER: the stills of {closer:.2f} and {FAR:.2f} are not equal px for px (asserted), and each body's size, read off the still less the same still without its bodies, stands {', '.join(f'{v}' for v in ratios.values())} times larger at the closer start (the views' ratio {1 / closer:.3f}; asserted within 3 px). "
             f"THE DARK OUTLINE ON THIS GROUND (the luminance of the outline's own px beside the ground's): the outline {o2['the_outlines_luminance_median']}; land 2's ground at its median {o2['the_grounds_luminance_5th_median_95th'][1]} (a contrast of {o2['contrast_of_the_grounds_median_to_the_outline']} to 1) and at its darkest twentieth {o2['the_grounds_luminance_5th_median_95th'][0]} ({o2['contrast_of_the_grounds_darkest_twentieth_to_the_outline']} to 1); "
             f"land 1's tile at its median {o1['the_grounds_luminance_5th_median_95th'][1]} ({o1['contrast_of_the_grounds_median_to_the_outline']} to 1) and its darkest twentieth {o1['the_grounds_luminance_5th_median_95th'][0]} ({o1['contrast_of_the_grounds_darkest_twentieth_to_the_outline']} to 1). "
             "THE RAW TAKE AND THE JOINED TILE are not equal px for px (asserted); the step across each line of the tile is written over its cell."),
            ('A DRY FIGURE OF THE WEIGHT (a sum by this script; no pack was made)', (lambda w: 'The pack is not in this tree: no figure.' if w is None else
             f"LAND 1'S BASE (floor, walls, props) as the pack last made in this tree holds it: {w['land_1_frames_sum_B'] / 1e6:.1f} megabytes as its frames (floor {w['land_1_frames_B']['floor-la1'] / 1e6:.1f}, walls {w['land_1_frames_B']['walls-la1'] / 1e6:.1f}, props {w['land_1_frames_B']['props-la1'] / 1e6:.1f}), {w['land_1_the_sheets_that_hold_them_B'] / 1e6:.1f} as the three sheets that hold them. "
             f"LAND 2 WITH THE SAME PIECES OF THE SAME SIZES IN L, cut at {cut:.2f} px to one L: each side {w['each_side_times']} times, each area {w['each_area_times']} times, but the ground tile, which stays the tool's {tile['base'].shape[0]} px: {w['land_2_frames_sum_B'] / 1e6:.1f} megabytes as frames, about {w['land_2_as_sheets_B'] / 1e6:.1f} as sheets: about {(w['land_2_as_sheets_B'] - w['land_1_the_sheets_that_hold_them_B']) / 1e6:.0f} more than land 1. "
             f"A ground tile that comes round no sooner than land 1's would be {w['a_ground_tile_that_comes_round_as_land_1s_px']} px a side, {w['and_its_B_more'] / 1e6:.1f} megabytes more, and larger than one take of this tool.")(numbers['a_dry_weight'])),
            ('THE MARGINS', "A BLACK TICK in the margin over a picture and at its left stands at a line of the tile: where the tile ends and begins again. Two ticks over a picture are one tile apart. No tick is drawn on a picture. The 300 percent strips carry no tick."),
        ]
        if win == 'wide':
            blocks = [(f"{WORD}: LAND 2'S GROUND AT THE GAME'S TWO VIEWS, 100 percent, beside the approved picture", [[cells[0], appr_cell], [cells[1], rep[1]]]),
                      ('THE THREE BODIES AT 300 PERCENT', [strips]),
                      ('THE TILE LINE AND THE REPEAT', [line_cells + [rep[0]]])]
        else:
            blocks = [(f"{WORD}: LAND 2'S GROUND AT THE GAME'S TWO VIEWS, 100 percent, beside the approved picture", [cells]),
                      ('THE THREE BODIES AT 300 PERCENT', [strips]),
                      ('THE TILE LINE, THE REPEAT, AND THE APPROVED PICTURE', [line_cells + rep + [appr_cell]])]
        title = f"Dusk Knight - Working - Land 2 Blackwood Weald, its ground, a first take at the closer start and the far view beside the approved picture, {word}, by script and not the game, the bodies as on main {MAIN[:8]} - first sheet"
        under = f"WORKING pictures, not approved. Model {MODEL}; takes 2 made, 2 kept as working. Tree {here}."
        p35.page(title, under, legend, blocks, title, numbers)
        numbers['windows'][win] = {'views': {f'{v:.2f}': {'px_to_one_L': round(g['pxl'], 3), 'sizes_on_the_still': g['sizes'], 'lines_of_the_tile_px': {'cols': g['cols'], 'rows': g['rows']}} for v, g in got.items()},
                                   'times_larger_at_the_closer_start': ratios, 'the_two_views_differ_px_for_px': True, 'the_tile_line': seam}
    json.dump(numbers, open(os.path.join(OUT, 'first-sheet.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
