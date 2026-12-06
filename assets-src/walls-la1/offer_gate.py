"""TWO OFFERS FOR THE UPPER GATE, FOR A SHEET ALONE (the lead's mail of Dec 4, 2026, 8:58 PM MT: "The two faults you
name that R116 does not cure: the upper gate's piers that no longer read as piers on t43, and the gate that reads as
a grille set flat against the wall on both trees; one offer each on a sheet, nothing cut before my word").
  python3 assets-src/walls-la1/offer_gate.py <piers|way|both|now|cut> <a folder under out/>
NOTHING OF THE GAME IS CUT: make.py makes the kept pieces as before (`make.py --check`); this script hangs another
gate on the same run through make.OFFER and writes ONLY the upper run's files that differ from the kept ones, with
offer.json, into the folder it is given. No take: every px is the kept take's own (original/wall_run_top_t1.png) or
drawn by script as the kept iron is.

OFFER `piers` (the fault: on t43 the piers no longer read as piers, a merlon beside a gap): each pier is a post of its
own dressed blocks from the merlon's block down to the foot. The blocks are merlons' blocks of the same take, laid
one under another BEFORE the cast and the wear, so they take the run's light, stain and moss as the run does. The
pier has no line of its own down the wall's face: its side is the blocks' own outlines, a block a notch. After the
cast it is a little lighter than the run (it stands before it) and throws a soft shade on the run at its right.

OFFER `way` (the fault: the gate reads as a grille set flat against the wall): the wall is as deep as its two lowest
courses are high (the lower wall's walk is as deep, make.json run_low.walk_L). The sill's course of wall goes; in its
place a THRESHOLD seen from above (those two courses made the flags of a top, as the lower wall's walk is: make.py,
as_top); the iron hangs at the wall's far side, so its feet stand at the threshold's far edge and the threshold lies
before it; each pier shows the side that faces the way (the left one in deep shade, the right one a little under its
face, the light of LA1 from the upper left), its foot running back to the iron's; the left pier and the bars throw their shade on the
threshold.

`both`: the two together. `now`: the gate as it was kept until the cut (the grille on the sill's course).
`cut`: THE WAY AS IT IS CUT since the lead's ruling of Dec 4, 2026, 9:45 PM MT (offer 2 after its one pass, way2
below: make.upper_way) through the same door: it must make the kept files, and says so. The lower gate is cut by
make.py alone (way_through) and has no offer here.
THE PICKS of these offers stand in PICK below and nowhere else; none is a number of the game."""
import hashlib, json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import make  # noqa: E402

PICK = {
    'piers': {'blocks': 3, 'margin_px': 3, 'salt': 'walls-la1 offer pier', 'light': 1.03, 'shade_px': 16, 'shade': 0.42},
    'way': {'courses': 2, 'jamb_px': 12, 'jamb_from_px': 36, 'jamb_left_shade': 0.5, 'jamb_right_shade': 0.18,
            'top': {'paler': 1.1, 'sat': 0.8, 'dark_kept': 0.75, 'light_kept': 0.6, 'moss_kept': 0.0},
            'edge_px': 3, 'edge_dark': 0.45, 'far_shade_px': 9, 'far_shade': 0.4, 'bar_shade_px': 5, 'bar_shade': 0.42, 'pier_shade': 0.5},
}


def stacked(c):
    """The run before the cast with each pier a post of blocks (the offer `piers`)."""
    p, whole, g = PICK['piers'], c['whole'], c['gate']
    out = c['bayed'].copy()
    ms, _ = make.spans(whole)
    hgt, row0, mg = out.shape[0], c['row0'], p['margin_px']
    line = np.asarray(c['line_rgb'], np.uint8)
    used = {pier['merlon'] for pier in g['piers']}
    said = []
    for pier in g['piers']:
        to, end = pier['at_px']
        m0, m1 = ms[pier['merlon']]
        wide = m1 - m0 + 2 * mg
        # the pier's own merlon stands at the way's edge (its outline the pier's corner), the post under it
        src0 = m1 + mg - (end - to) if pier['side'] == 'left' else m0 - mg
        out[:row0 + 1, to:end] = whole[:row0 + 1, src0:src0 + end - to]
        x0 = end - wide if pier['side'] == 'left' else to
        step = (hgt - row0) / p['blocks']
        laid = []
        for j in range(p['blocks']):
            fit = [i for i in range(len(ms)) if i not in used and abs((ms[i][1] - ms[i][0]) - (m1 - m0)) <= 2]
            i = fit[int(make.share_of(p['salt'], pier['side'], j) * len(fit))]
            used.add(i)
            block = whole[:row0 + 1, ms[i][0] - mg:ms[i][0] - mg + wide].copy()
            y = row0 + int(round(j * step))
            rows = min(block.shape[0], hgt - y)
            block = block[:rows]
            clear = block[..., 3] < make.SOLID
            block[clear, :3] = line; block[..., 3] = 255
            out[y:y + rows, x0:x0 + wide] = block
            laid.append({'merlon': int(i), 'rows_src_px': [int(y), int(y + rows)]})
        out[hgt - 2:hgt, x0:x0 + wide, :3] = line
        said.append({'side': pier['side'], 'columns_src_px': [int(x0), int(x0 + wide)], 'pier_src_px': [int(to), int(end)], 'top_from_src_px': [int(src0), int(src0 + end - to)], 'blocks': laid})
    return out, said


def with_posts(kept, cast, c, said):
    """The kept run (cast, worn, the face under the piers the run's own) with the posts' px alone from `cast`, the
    same run cast and worn with the posts in it: no other px of the run moves."""
    out = kept.copy()
    for s in said:
        x0, x1 = s['columns_src_px']
        out[c['row0']:, x0:x1] = cast[c['row0']:, x0:x1]
        t0, t1 = s['pier_src_px']
        out[:c['row0'], t0:t1] = cast[:c['row0'], t0:t1]
    return out


def _tone(px, k):
    return np.clip(px.astype(np.float32) * k + 0.5, 0, 255).astype(np.uint8)


def piers_after(made, c, said):
    """After the cast: the post a little lighter, a lit edge down its left side, a soft shade on the run at its right."""
    p, g = PICK['piers'], c['gate']
    out = made.copy()
    hgt, row0 = out.shape[0], c['row0']
    for s in said:
        x0, x1 = s['columns_src_px']
        dark = out[row0:, x0:x1, :3].max(axis=2) < 70
        lit = _tone(out[row0:, x0:x1, :3], p['light'])
        out[row0:, x0:x1, :3] = np.where(dark[..., None], out[row0:, x0:x1, :3], lit)
        # the shade the post throws to its right, on the wall alone (never on the way, never on the iron)
        r0, r1 = x1, min(x1 + p['shade_px'], g['x_l'] if s['side'] == 'left' else out.shape[1])
        if r1 > r0:
            fall = (1.0 - (np.arange(r0, r1) - r0) / float(p['shade_px'])) * p['shade']
            rows = np.arange(row0, hgt)[:, None]
            begins = row0 + (np.arange(r0, r1) - r0)[None, :] * 1.0          # it falls down as it goes right
            k = np.where(rows >= begins, fall[None, :], 0.0)
            out[row0:, r0:r1, :3] = np.clip(out[row0:, r0:r1, :3] * (1.0 - k[..., None]) + 0.5, 0, 255).astype(np.uint8)
    return out


def way(base, c, stack=None):
    """The offer `way` on `base` (the cast run with its piers, before the iron). Returns the run with its iron."""
    p, g = PICK['way'], c['gate']
    out = base.copy()
    hgt = out.shape[0]
    x_l, x_r = g['x_l'], g['x_r']
    lines_px = [l for l in c['lines'] if l < hgt - 4]
    far = lines_px[-p['courses']] if len(lines_px) >= p['courses'] else hgt - 50          # the threshold's far edge: a course line
    deep = hgt - far
    j = p['jamb_px']
    # THE THRESHOLD: the passing wall's two lowest courses under the way, made the flags of a top.
    flags, _ = make.as_top(c['passes'][far:hgt, x_l:x_r].copy(), p['top'])
    flags[..., 3] = 255
    out[far:hgt, x_l:x_r] = flags
    out[:far, x_l:x_r] = 0
    shade = np.zeros((hgt, out.shape[1]), np.float32)
    # the wall's far edge lies in shade on the threshold; its near edge is the step down to the ground
    for k in range(p['far_shade_px']): shade[far + k, x_l:x_r] = max(shade[far + k, x_l], p['far_shade'] * (1.0 - k / p['far_shade_px']))
    for k in range(p['edge_px']): shade[hgt - 1 - k, x_l:x_r] = np.maximum(shade[hgt - 1 - k, x_l:x_r], p['edge_dark'] * (1.0 - k / p['edge_px']))
    # THE IRON at the wall's far side, between the piers' sides
    gi = {**g, 'x_l': x_l + j, 'x_r': x_r - j, 'sill_top': far + 1}
    mask = Image.new('L', (out.shape[1], hgt), 0)
    d = ImageDraw.Draw(mask)
    lean = make.SHADE['lean']
    # the left pier's shade on the threshold: from its near corner back to the iron and to the right
    d.polygon([(x_l, hgt), (x_l + j, far), (x_l + j + lean * deep * 1.6, far), (x_l + lean * deep * 0.6, hgt)], fill=int(255 * p['pier_shade'] / max(p['pier_shade'], p['bar_shade'])))
    iron, bars = make.gate_bars(np.zeros_like(out), gi)
    cols = np.nonzero((iron[far - 12:far - 1, :, 3] >= make.SOLID).all(axis=0))[0]
    runs = []
    for x in cols:
        if runs and x - runs[-1][1] <= 1: runs[-1][1] = int(x)
        else: runs.append([int(x), int(x)])
    for a, b in runs:
        xc = (a + b) / 2.0
        d.line([(xc, far), (xc + lean * deep, hgt)], fill=int(255 * p['bar_shade'] / max(p['pier_shade'], p['bar_shade'])), width=p['bar_shade_px'])
    m = np.asarray(mask.filter(ImageFilter.GaussianBlur(0.8)), np.float32) / 255.0 * max(p['pier_shade'], p['bar_shade'])
    m[:far] = 0; m[:, :x_l] = 0; m[:, x_r:] = 0
    shade = np.maximum(shade, m)
    rgb = np.asarray(make.SHADE['rgb'], np.float32)
    on = (out[..., 3] >= make.SOLID)
    out[..., :3] = np.where(on[..., None], np.clip(out[..., :3] * (1.0 - shade[..., None]) + rgb * shade[..., None] + 0.5, 0, 255), out[..., :3]).astype(np.uint8)
    # THE PIERS' SIDES that face the way: the pier's own nearest columns, the left in deep shade, the right a little under its face; each
    # side's foot runs back from the pier's near corner to the iron's foot.
    top = g['low_top']
    n = p['jamb_from_px']
    for side, a0, at in (('left', x_l - n, x_l), ('right', x_r, x_r - j)):
        face = base[:, a0:a0 + n, :3].astype(np.float32)
        row_rgb = np.median(face, axis=1)                            # the pier's face beside the way, a row a colour: its courses turn the corner
        tone = 1.0 - (p['jamb_left_shade'] if side == 'left' else p['jamb_right_shade'])
        for i in range(j):
            x = at + i
            inward = i if side == 'left' else j - 1 - i               # 0 at the pier's near corner, j-1 at the iron
            foot = int(round(hgt - deep * (inward + 1) / float(j)))
            out[top:foot, x, :3] = np.clip(row_rgb[top:foot] * tone + 0.5, 0, 255).astype(np.uint8)
            out[top:foot, x, 3] = 255
            out[foot - 2:foot, x, :3] = c['line_rgb']
    out_iron, bars = make.gate_bars(out, gi)
    return out_iron, bars, {'threshold_rows_src_px': [int(far), int(hgt)], 'deep_src_px': int(deep), 'iron_columns_src_px': [int(gi['x_l']), int(gi['x_r'])], 'bar_shades': len(runs)}


def way2(base, c):
    """THE ONE PASS on the offer `way` (the lead's mail of Dec 4, 2026, 9:45 PM MT: "(a) the threshold reads as a top
    that is walked on, with no courses showing through it; lay it as the lower wall's walk is laid since the sixth
    sheet's mend; (b) the bars' shades become one soft shade falling from the iron toward the viewer, not stripes;
    (c) its two ends are the piers' sides, not straight uprights"), by make.upper_way: the function make.py cuts
    the upper gate with."""
    out, bars = make.upper_way(base, c['passes'], c['gate'], c['row0'], c['ledge_top'], c['line_rgb'])
    return out, {k: v for k, v in bars.items() if k != 'way'}, bars['way']


def offer(name, dump=None):
    def run(c):
        said = {'offer': name}
        kept = make.face_as_run(c['made'], c['passes'], c['gate'], c['row0'], make.GATE['jamb_px'])
        if name in ('piers', 'both'):
            pre, blocks = stacked(c)
            cast = c['wear'](c['cast'](pre), c['top_of'])
            if dump: np.save(os.path.join(dump, 'ctx.npy'), {**{k: v for k, v in c.items() if not callable(v)}, 'kept': kept, 'stack_cast': cast, 'blocks': blocks}, allow_pickle=True)
            made = piers_after(with_posts(kept, cast, c, blocks), c, blocks)
            said['piers'] = blocks
        else:
            made = kept
        if name in ('way', 'both'):
            out, bars, facts = way(made, c)
            said['way'] = facts
        elif name == 'cut':
            out, bars, facts = way2(made, c)
            said['cut'] = facts
        else:
            out, bars = make.gate_bars(made, c['gate'])
        # THE COUNT OF THE SEVENTEENTH SHEET, read back on this run (make.py, joint_facts): dark upright columns on the
        # wall's face at each pier's outer side (the place the kept count reads), and at each post's own outer side.
        piers = c['gate']['piers']
        said['joint_at_the_piers_outer_sides'] = make.joint_facts(out, piers[0]['at_px'][0], piers[1]['at_px'][1], c['row0'])
        if 'piers' in said: said['joint_at_the_posts_outer_sides'] = make.joint_facts(out, said['piers'][0]['columns_src_px'][0], said['piers'][1]['columns_src_px'][1], c['row0'])
        FACTS.update(said)
        if dump: Image.fromarray(out).save(os.path.join(dump, f'{name}-src.png'))
        return out, bars
    return run


FACTS = {}


def main():
    name, folder = sys.argv[1], sys.argv[2]
    assert name in ('piers', 'way', 'both', 'now', 'cut'), name
    folder = os.path.abspath(folder)
    assert os.sep + 'out' + os.sep in folder + os.sep and not folder.startswith(HERE), 'an offer is written under out/ alone'
    os.makedirs(folder, exist_ok=True)
    for n in os.listdir(folder):
        if n.endswith('.png') or n.endswith('.json'): os.remove(os.path.join(folder, n))
    make.OFFER = offer(name, folder if '--dump' in sys.argv else None)
    out = make.build()
    differ = {}
    for n, data in sorted(out.items()):
        kept = os.path.join(HERE, n)
        if os.path.exists(kept) and open(kept, 'rb').read() == data: continue
        if n == 'make.json': continue
        differ[n] = hashlib.sha256(data).hexdigest()
        open(os.path.join(folder, n), 'wb').write(data)
    if name == 'cut': assert not differ, sorted(differ)
    part_moves = 'part.json' in differ
    kept_part = json.load(open(os.path.join(HERE, 'part.json')))
    made_part = json.loads(out['part.json'])
    kf, mf = {f['name']: f for f in kept_part['frames']}, {f['name']: f for f in made_part['frames']}
    assert kf.keys() == mf.keys()
    FACTS['part'] = {'frames': len(mf), 'frames_added': 0, 'moved': {n: sorted(k for k in set(kf[n]) | set(mf[n]) if kf[n].get(k) != mf[n].get(k)) for n in kf if kf[n] != mf[n]},
                     'else_moved': sorted(k for k in kept_part if k != 'frames' and kept_part[k] != made_part.get(k))}
    px = {}
    for n in differ:
        if not n.endswith('.png'): continue
        a, b = np.asarray(Image.open(os.path.join(HERE, n)).convert('RGBA')).astype(int), np.asarray(Image.open(os.path.join(folder, n)).convert('RGBA')).astype(int)
        assert a.shape == b.shape, (n, a.shape, b.shape)
        d = np.abs(a - b).max(axis=2) > 0
        cols = np.nonzero(d.any(axis=0))[0]
        px[n] = {'size_px': [int(a.shape[1]), int(a.shape[0])], 'px_that_differ': int(d.sum()), 'columns_px': [int(cols.min()), int(cols.max())], 'alpha_px_that_differ': int((a[..., 3] != b[..., 3]).sum())}
    FACTS['differ'] = px
    json.dump({'made': f'python3 assets-src/walls-la1/offer_gate.py {name} <folder>', 'pick': PICK, **FACTS, 'files_made': len(out), 'files_that_differ_from_the_kept': differ, 'part_json_moves': part_moves},
              open(os.path.join(folder, 'offer.json'), 'w'), indent=2)
    print(f'offer {name}: {len(out)} files made, {len(differ)} differ from the kept: {", ".join(sorted(differ)) or "none"}')


if __name__ == '__main__':
    main()
