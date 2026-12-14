"""The twenty-third sheet: THE BRIDGE'S PAVING, main d45fe8dc beside the landed main of T44 (the lead's order of Dec 4,
2026, 11:18 PM MT: "measure the paving: the same place and tick of LA1.5 on the built sites of d45fe8dc and of the
landed main of T44 (I name it), stills as PNG and not read from a sheet's JPEG, wide and upright phone at 100 and 300
percent, one number for sharpness by script (the mean step between neighbouring px in the same box), and the cause by
name (the denser paving of your mend, the pack's lay, the scene's R116, or another), with your pick").
  python3 assets-src/walls-la1/proof22.py <the old main's worktree> <the new main's worktree> "<old sha>" "<new sha>" "<my answer>" "<a fresh eye would fault>"
Each worktree holds out/paving (LA1.5, the Bridge) and out/pavingf (LA1.3, the field: the check), each made by
tests/world/floors/dev/game-still.mjs of agent/world-floors laid into the worktree (the BUILT SITE of that tree,
window.showcase alone, the interface on, the script's own ride, NO COMMITTED REPLAY).
NO TAKE. This script changes no pixel of a still but the JPEG's own loss of the sheet (quality 92); every number is read
from the PNG stills and from the trees' own files. It PROVES before it writes that the two stills of a window hold one
tick, one view and one place of the knight and are not equal pixel for pixel, and it MEASURES:
  - ON THE STILLS, in one box of the deck (PICK below: clear of the wall's foot, of the knight and of every body the
    page's state names) and in one box of the field's paving at LA1.3 (the check: the field's paving is the same six
    pieces, never quieted): THE STEP, the mean distance of the luminance between a px and its right and its lower
    neighbour; THE SPREAD, the luminance's 5th to its 95th of a hundred; and the step for each unit of spread, which
    a loss of contrast leaves as it is and a blur lowers;
  - IN THE TREES' FILES: the same three numbers on the six paving pieces as the source holds them (the new tree:
    each piece and its quiet twin, assets-src/floor-la1), and as each tree's pack holds them (public/assets/la1: the
    old tree's pieces, the new tree's pieces and their quiet twins), over the px that are solid in both.
It writes proof/twenty-third-sheet.json beside the sheet."""
import json, os, subprocess, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import proof7 as p7  # noqa: E402
from proof import font, wrap  # noqa: E402
import proof17 as p17  # noqa: E402

PAPER, INK, DIM, RED = p7.PAPER, p7.INK, p7.DIM, p7.RED
WINDOWS = p17.WINDOWS
LUM = np.array([0.299, 0.587, 0.114])
# THE PICKS of this sheet (none is a number of the game). The deck's box, in L from the knight (left, down) and its
# size in L: clear of the upper rail's foot, of the knight, of every prop (read by eye on both trees' stills at their
# full size: the flowers stand left of it, the small stones right of it) and of every body. The field's box at LA1.3:
# one patch of paving left of the upper gate and under the wall's shade, in px of the wide still (read by eye on both
# trees' stills at their full size). The cut that is tripled.
BOX = {'left_L': 4.95, 'down_L': 0.8, 'w_L': 3.5, 'h_L': 3.0, 'body_L': 0.9}
FIELD = {'wide': (285, 465, 370, 535)}
CUT = {'w': 150, 'h': 90}
ZOOM = 3
PIECES = ('paving_a', 'paving_b', 'paving_c', 'paving_d', 'paving_e', 'paving_f')
SOLID = 250


def read(lum, mask=None):
    """The step, the spread and the step for each unit of spread of a luminance picture (over `mask` where given:
    a step is counted where both px are of the mask)."""
    dx, dy = np.abs(lum[:, 1:] - lum[:, :-1]), np.abs(lum[1:, :] - lum[:-1, :])
    if mask is None:
        steps, body = np.concatenate([dx.ravel(), dy.ravel()]), lum.ravel()
    else:
        steps, body = np.concatenate([dx[mask[:, 1:] & mask[:, :-1]], dy[mask[1:, :] & mask[:-1, :]]]), lum[mask]
    lo, hi = np.percentile(body, [5, 95])
    step, spread = float(steps.mean()), float(hi - lo)
    return {'step': round(step, 3), 'spread': round(spread, 2), 'step_a_spread': round(step / spread, 4), 'px': int(body.size)}


def lum_of(im):
    return np.asarray(im.convert('RGB')).astype(np.float64) @ LUM


def deck_box(row):
    W, H, v, r = row['width'], row['height'], row['view'], row['rider']
    k = W / v['w']
    x0 = int(round(W / 2 + (r['x'] - v['x'] - BOX['left_L']) * k)); y0 = int(round(H / 2 + (r['y'] - v['y'] + BOX['down_L']) * k))
    x1, y1 = min(W, x0 + int(round(BOX['w_L'] * k))), y0 + int(round(BOX['h_L'] * k))
    for b in row.get('bodies', []):
        bx, by = W / 2 + (b['x'] - v['x']) * k, H / 2 + (b['y'] - v['y']) * k
        assert not (x0 - BOX['body_L'] * k < bx < x1 + BOX['body_L'] * k and y0 - BOX['body_L'] * k < by < y1 + 2 * BOX['body_L'] * k), ('a body stands in the box', b)
    return (x0, y0, x1, y1)


SHEETS = {}


def packed(root, name):
    """A frame as the tree's pack holds it (RGBA), or None where the pack names none."""
    pack = json.load(open(os.path.join(root, 'public/assets/la1/pack.json')))
    f = pack['frames'].get(f'floor-la1/{name}')
    if f is None: return None, pack
    key = (root, f['sheet'])
    if key not in SHEETS: SHEETS[key] = Image.open(os.path.join(root, 'public/assets/la1', pack['sheets'][f['sheet']]['file'])).convert('RGBA')
    return SHEETS[key].crop((f['x'], f['y'], f['x'] + f['w'], f['y'] + f['h'])), pack


def piece(root, name):
    p = os.path.join(root, 'assets-src/floor-la1', name + '.png')
    return Image.open(p).convert('RGBA') if os.path.exists(p) else None


def files(roots):
    """The six pieces in the trees' own files: the source and the pack, the loud piece and its quiet twin."""
    out = {'pieces': {}, 'packs': {}}
    for t, root in roots.items():
        pack = json.load(open(os.path.join(root, 'public/assets/la1/pack.json')))
        out['packs'][t] = {'packer': pack.get('packer'), 'format': pack.get('format'), 'pxPerL': pack.get('pxPerL'), 'sheets': [[s['width'], s['height']] for s in pack['sheets']], 'frames': len(pack['frames'])}
    for name in PIECES:
        row = {}
        for t, root in roots.items():
            for twin in ('', '_quiet'):
                src, (pk, _) = piece(root, name + twin), packed(root, name + twin)
                key = f"{t}{' quiet twin' if twin else ''}"
                if src is None and pk is None: row[key] = None; continue
                r = {}
                if src is not None:
                    a = np.asarray(src); r['source'] = read(a[..., :3].astype(np.float64) @ LUM, a[..., 3] >= SOLID); r['source_size'] = list(src.size)
                if pk is not None:
                    b = np.asarray(pk); r['pack_size'] = list(pk.size)
                    m = b[..., 3] >= SOLID
                    if src is not None and src.size == pk.size: m = m & (np.asarray(src)[..., 3] >= SOLID)
                    r['pack'] = read(b[..., :3].astype(np.float64) @ LUM, m)
                    if src is not None and src.size == pk.size:
                        r['source_on_the_same_px'] = read(np.asarray(src)[..., :3].astype(np.float64) @ LUM, m)
                        r['pack_from_source_mean_of_255'] = round(float(np.abs(b[..., :3].astype(np.float64) - np.asarray(src)[..., :3])[m].mean()), 2)
                row[key] = r
        po, pn = packed(roots['old'], name)[0], packed(roots['new'], name)[0]
        row['the_packed_loud_piece_new_from_old'] = None if po is None or pn is None or po.size != pn.size else {'px_that_differ': int((np.asarray(po) != np.asarray(pn)).any(axis=2).sum()), 'of_px': po.size[0] * po.size[1]}
        out['pieces'][name] = row
    return out


def mean(vals):
    vals = [v for v in vals if v is not None]
    return round(sum(vals) / len(vals), 3) if vals else None


def main():
    roots = {'old': sys.argv[1], 'new': sys.argv[2]}
    shas = {'old': sys.argv[3], 'new': sys.argv[4]}
    answer, fault = sys.argv[5], sys.argv[6]
    here = subprocess.run(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', 'rev-parse', 'HEAD'], cwd=HERE, capture_output=True, text=True, check=True).stdout.strip()
    numbers = {'made': 'python3 assets-src/walls-la1/proof22.py', 'trees': shas, 'the_stills_script_is_of': here, 'pick': {'box': BOX, 'field': FIELD, 'cut': CUT, 'zoom': ZOOM, 'solid_alpha': SOLID}, 'deck': {}, 'field': {}}
    cells = []
    for win, wname in WINDOWS:
        got = {t: p17.load(roots[t], 'out/paving', 'game-LA1.5-', win) for t in roots}
        ro, rn = got['old'][1], got['new'][1]
        for k in ('tick', 'rider', 'view'): assert ro[k] == rn[k], (win, k, ro[k], rn[k])
        d = p7.differ(got['old'][2], got['new'][2])
        assert d.any(), (win, 'the two stills are equal pixel for pixel')
        box = deck_box(rn)
        assert box == deck_box(ro), win
        n = {'tick': rn['tick'], 'knight': rn['rider'], 'view': rn['view'], 'box': list(box), 'px_that_differ_in_the_still': int(d.sum()), 'px_that_differ_in_the_box': int(d[box[1]:box[3], box[0]:box[2]].sum()), 'of_px_in_the_box': (box[2] - box[0]) * (box[3] - box[1])}
        cx, cy = (box[0] + box[2]) // 2, (box[1] + box[3]) // 2
        cut = (cx - CUT['w'] // 2, cy - CUT['h'] // 2, cx - CUT['w'] // 2 + CUT['w'], cy - CUT['h'] // 2 + CUT['h'])
        n['cut'] = list(cut)
        pics = {}
        for t in roots:
            im = got[t][2]
            n[t] = {**read(lum_of(im.crop(box))), 'file': got[t][1]['file'], 'sha256': got[t][1]['sha256'], 'made': got[t][0]['made']}
            pics[t] = (im.crop(box), im.crop(cut).resize((CUT['w'] * ZOOM, CUT['h'] * ZOOM), Image.NEAREST))
        n['new_of_old'] = {k: round(n['new'][k] / n['old'][k], 3) for k in ('step', 'spread', 'step_a_spread')}
        numbers['deck'][win] = n
        numbers['browser'], numbers['drawing'] = got['new'][0]['browser'], got['new'][0]['drawing']
        cells.append((wname, win, pics, n))
    for win, fb in FIELD.items():
        got = {t: p17.load(roots[t], 'out/pavingf', 'game-LA1.3-', win) for t in roots}
        for k in ('tick', 'rider', 'view'): assert got['old'][1][k] == got['new'][1][k], ('field', win, k)
        n = {'tick': got['new'][1]['tick'], 'box': list(fb)}
        for t in roots:
            row = got[t][1]; k = row['width'] / row['view']['w']
            for b in row.get('bodies', []):
                bx, by = row['width'] / 2 + (b['x'] - row['view']['x']) * k, row['height'] / 2 + (b['y'] - row['view']['y']) * k
                assert not (fb[0] - BOX['body_L'] * k < bx < fb[2] + BOX['body_L'] * k and fb[1] - BOX['body_L'] * k < by < fb[3] + 2 * BOX['body_L'] * k), ('a body stands in the field\'s box', t, b)
        for t in roots: n[t] = read(lum_of(got[t][2].crop(fb)))
        n['new_of_old'] = {k: round(n['new'][k] / n['old'][k], 3) for k in ('step', 'spread', 'step_a_spread')}
        n['px_that_differ_in_the_box'] = int(p7.differ(got['old'][2].crop(fb), got['new'][2].crop(fb)).sum())
        n['the_most_they_differ_of_255'] = int(np.abs(np.asarray(got['old'][2].crop(fb)).astype(int) - np.asarray(got['new'][2].crop(fb)).astype(int)).max())
        numbers['field'][win] = n
    numbers['files'] = fl = files(roots)
    pc = fl['pieces']
    src_ratio = {k: mean([pc[p]['new quiet twin']['source'][k] / pc[p]['new']['source'][k] for p in PIECES if pc[p].get('new quiet twin') and pc[p].get('new')]) for k in ('step', 'spread', 'step_a_spread')}
    pack_keep = {key: mean([pc[p][key]['pack'][k2] / pc[p][key]['source'][k2] for p in PIECES if pc[p].get(key) and 'pack' in pc[p][key] and 'source' in pc[p][key]]) for key in ('old', 'new', 'new quiet twin') for k2 in ('step',)}
    pack_keep_r = {key: mean([pc[p][key]['pack']['step_a_spread'] / pc[p][key]['source']['step_a_spread'] for p in PIECES if pc[p].get(key) and 'pack' in pc[p][key] and 'source' in pc[p][key]]) for key in ('old', 'new', 'new quiet twin')}
    same = [pc[p]['the_packed_loud_piece_new_from_old'] for p in PIECES]
    assert all(x is not None for x in same), 'a packed loud piece changed its size between the trees'
    pack_differ = sum(x['px_that_differ'] for x in same); pack_of = sum(x['of_px'] for x in same)
    sizes = sorted({(tuple(pc[p]['new']['source_size']), tuple(pc[p]['new']['pack_size'])) for p in PIECES})
    numbers['read'] = {'the_quiet_twin_of_the_loud_piece_at_the_source': src_ratio, 'the_packs_step_of_the_sources_step': pack_keep, 'the_packs_step_a_spread_of_the_sources': pack_keep_r,
                       'the_packed_loud_pieces_new_from_old': {'px_that_differ': pack_differ, 'of_px': pack_of},
                       'the_old_tree_holds_quiet_twins': any(pc[p].get('old quiet twin') for p in PIECES)}
    dw, du = numbers['deck']['wide'], numbers['deck']['phoneUpright']
    fw = numbers['field']['wide']
    three = lambda n, t: f"step {n[t]['step']}, spread {n[t]['spread']}, step for each unit of spread {n[t]['step_a_spread']}"
    legend = [
        ('THE ORDER', "The lead, Dec 4, 11:18 PM MT: \"measure the paving: the same place and tick of LA1.5 on the built sites of d45fe8dc and of the landed main of T44 (I name it), stills as PNG and not read from a sheet's JPEG, wide and upright phone at 100 and 300 percent, "
         "one number for sharpness by script (the mean step between neighbouring px in the same box), and the cause by name (the denser paving of your mend, the pack's lay, the scene's R116, or another), with your pick.\""),
        ('THE TREES', f"LEFT: main {shas['old']} (before T43). RIGHT: main {shas['new']} (T44 landed). Each tree's built site (npm run build), window.showcase alone, the interface on, seed 20261202, a new save's first ride by the script's own rider, NO COMMITTED REPLAY; "
         f"the two stills of a window hold one tick ({dw['tick']} wide, {du['tick']} upright), one view and one place of the knight (STATED by each page's state). The left tree is older than the 9:28 PM main (the lead's order names it): this script proves that no body the page's state names stands in or beside a box, and no box or cut shows the knight. The stills are made by tests/world/floors/dev/game-still.mjs of agent/world-floors {here}, laid into each tree as a scratch file; that script reads the page and writes nothing into it."),
        ('MY ANSWER', answer),
        ('MEASURED ON THE STILLS (PNG, by this script)', f"THE STEP is the mean distance of the luminance between a px and its right and its lower neighbour; THE SPREAD the luminance's 5th to its 95th of a hundred; a loss of contrast lowers both alike, a blur lowers the step and leaves the spread. "
         f"THE DECK, the wide window, columns {dw['box'][0]} to {dw['box'][2]}, rows {dw['box'][1]} to {dw['box'][3]}: before T43 {three(dw, 'old')}; T44 landed {three(dw, 'new')}; the new of the old: {dw['new_of_old']['step']}, {dw['new_of_old']['spread']}, {dw['new_of_old']['step_a_spread']}. "
         f"In the wide box {dw['px_that_differ_in_the_box']} of {dw['of_px_in_the_box']} px differ (the paving; the ground between is equal px for px). The upright phone, columns {du['box'][0]} to {du['box'][2]}, rows {du['box'][1]} to {du['box'][3]}: before T43 {three(du, 'old')}; T44 landed {three(du, 'new')}; the new of the old: {du['new_of_old']['step']}, {du['new_of_old']['spread']}, {du['new_of_old']['step_a_spread']}. "
         f"THE CHECK, the field's paving at LA1.3 (the same six pieces, never quieted), the wide window, columns {fw['box'][0]} to {fw['box'][2]}, rows {fw['box'][1]} to {fw['box'][3]}, tick {fw['tick']}: before T43 {three(fw, 'old')}; T44 landed {three(fw, 'new')}; the new of the old: {fw['new_of_old']['step']}, {fw['new_of_old']['spread']}, {fw['new_of_old']['step_a_spread']}; {fw['px_that_differ_in_the_box']} of that box's {fw['old']['px']} px differ, by {fw['the_most_they_differ_of_255']} of 255 at the most."),
        ('MEASURED IN THE TREES\' FILES (by this script)', f"THE SOURCE (assets-src/floor-la1, the new tree): a quiet twin against its loud piece, the mean of the six, over the solid px: step {src_ratio['step']}, spread {src_ratio['spread']}, step for each unit of spread {src_ratio['step_a_spread']} of the loud piece's. "
         f"The old tree holds {'quiet twins too' if numbers['read']['the_old_tree_holds_quiet_twins'] else 'no quiet twin'}. THE PACK (public/assets/la1, made by each tree's own build): both packs lay a piece at {fl['packs']['new']['pxPerL']} px a L (the old: {fl['packs']['old']['pxPerL']}), "
         f"so the smallest piece, {sizes[0][0][0]}x{sizes[0][0][1]} px stands in the pack at {sizes[0][1][0]}x{sizes[0][1][1]}; the six loud pieces as the new pack holds them differ from the old pack's in {pack_differ} of {pack_of} px; "
         f"the pack's step of the source's step, the mean of the six: the old tree's pieces {pack_keep['old']}, the new tree's pieces {pack_keep['new']}, the new tree's quiet twins {pack_keep['new quiet twin']}; "
         f"its step for each unit of spread of the source's: {pack_keep_r['old']}, {pack_keep_r['new']}, {pack_keep_r['new quiet twin']}. THE LAY (src/world/floors/look.ts, DECK.paving, read by git diff of the two trees): one line moves, `frames`, to the quiet twins; the cell, the share, the turns and the alpha stand as they stood."),
        ('WHAT IS A TAKE, WHAT IS BY SCRIPT', "NO NEW TAKE, nothing built for this sheet: stills of two trees as they are. The paving is the kept WORKING take assets-src/floor-la1/original/floor_decals_t6.png (generated; the floor's takes and their models stand in assets-src/floor-la1/RECIPE.md; 0 approved), cut into six pieces by script; "
         "the quiet twins are made from those six by script (make.py, QUIET: each px half the way to its piece's own middle colour, alpha untouched), by the lead's ruling of Dec 4, 4:00 PM MT on the sixteenth sheet."),
        ('THE MARGINS', f"each box is its still at 100 percent, not scaled: {BOX['w_L']} by {BOX['h_L']} L of the deck, its left edge {BOX['left_L']} L left of the knight and its upper edge {BOX['down_L']} L under him; beside it one cut of {CUT['w']}x{CUT['h']} px at {ZOOM}00 percent, nearest px, about the box's middle. Columns and rows are written over each."),
        ('A FRESH EYE WOULD FAULT (the kinds of kit/FAULTS.md; no number)', fault),
    ]
    pad, gap = 28, 16
    bw = max(p[0].width for _, _, pics, _ in cells for p in pics.values())
    colw = bw + gap + CUT['w'] * ZOOM
    W = pad + 2 * colw + 24 + pad
    text_w = W - 2 * pad
    title = f"Dusk Knight: land 1, TWENTY-THIRD SHEET: THE BRIDGE'S PAVING IN THE GAME ITSELF: main {shas['old'][:8]} before T43 (left) beside main {shas['new'][:8]}, T44 landed (right), the wide window and the upright phone"
    under = "WORKING pictures, not approved: what Brandon has not seen is not approved. No new take. Nothing built for this sheet: stills of two trees as they are."
    height = pad + p7.head_height(title, under, text_w) + p7.legend_height(legend, text_w) + 20 + sum(56 + 24 + max(pics['old'][0].height, CUT['h'] * ZOOM) + 22 for _, _, pics, _ in cells) + 120 + 2 * pad
    sheet = Image.new('RGB', (W, height), PAPER)
    dr = ImageDraw.Draw(sheet)
    y = p7.head(dr, pad, pad, title, under, text_w)
    y = p7.lay_legend(dr, legend, pad, y, text_w) + 20
    for wname, win, pics, n in cells:
        dr.text((pad, y), f"LA1.5, THE BRIDGE'S DECK: {wname}; tick {n['tick']}", font=font(20, True), fill=INK); y += 28
        dr.text((pad, y), f"at 100 percent columns {n['box'][0]} to {n['box'][2]}, rows {n['box'][1]} to {n['box'][3]}; at {ZOOM}00 percent columns {n['cut'][0]} to {n['cut'][2]}, rows {n['cut'][1]} to {n['cut'][3]}", font=font(16), fill=INK); y += 28
        for i, t in enumerate(('old', 'new')):
            x = pad + i * (colw + 24)
            dr.text((x, y), f"main {shas[t][:8]} ({'before T43' if t == 'old' else 'T44 landed'}): step {n[t]['step']}, spread {n[t]['spread']}, step for each unit of spread {n[t]['step_a_spread']}", font=font(16), fill=INK)
            sheet.paste(pics[t][0], (x, y + 24)); sheet.paste(pics[t][1], (x + bw + gap, y + 24))
        y += 24 + max(pics['old'][0].height, CUT['h'] * ZOOM) + 22
    for line in wrap(dr, p7.CLOSING, font(22, True), text_w): dr.text((pad, y), line, font=font(22, True), fill=INK); y += 30
    sheet = sheet.crop((0, 0, W, y + pad))
    numbers['pair'] = []
    for _, win, pics, n in cells:
        if win != 'wide': continue
        for t in ('old', 'new'):
            stem = f"Dusk Knight - Working - The Bridge's paving, main {shas[t][:8]} {'before T43' if t == 'old' else 'T44 landed'}, the wide window, the box of the twenty-third sheet"
            for f in os.listdir(p7.OUT):
                if f.startswith(stem): os.remove(os.path.join(p7.OUT, f))
            name = f'{stem} - {pics[t][0].width}x{pics[t][0].height}.png'
            pics[t][0].save(os.path.join(p7.OUT, name))
            numbers['pair'].append({'file': name, 'tree': shas[t], 'box': n['box'], 'bytes': os.path.getsize(os.path.join(p7.OUT, name))})
    out = p7.save(sheet, f"Dusk Knight - Working - The Bridge's paving in the game, main {shas['old'][:8]} before T43 beside main {shas['new'][:8]} - twenty-third sheet", numbers, 'twenty-third-sheet.json')
    print(json.dumps(out))


if __name__ == '__main__':
    main()
