"""ONE OFFER FOR THE SIDE WALLS' GATES, FOR A SHEET ALONE (row O1121; the lead's mails of Dec 4, 2026, 9:30 PM MT: "one
sheet of a side gate on the left and the right run of land 1's wall, made from the kept gate's parts, nothing new
painted, before any take", and 9:45 PM MT: "the side gates' sheet of row O1121 from the kept gate's parts, nothing
painted").
  python3 assets-src/walls-la1/offer_side.py <way|shade|now> <a folder under out/>
NOTHING OF THE GAME IS CUT: make.py makes the kept pieces as before (`make.py --check`); this script lays another
side gate through the two functions make.py makes a side gate's iron and shade with, and writes ONLY the files that
differ from the kept ones, with offer.json, into the folder it is given. No take, nothing painted: every px is a kept
file's own (run_top.png, the upper wall as it is cut) or drawn by script as the kept gate's shade is.

THE OFFER `way` (the side gate as a way through the wall, as the upper and the lower gate are cut since the lead's
ruling of 9:45 PM MT): seen from the game's eye a gate that stands in a side wall is its own edge, so the kept side
gate is a rail with a point for each bar, and what tells it as a gate must be the way it stands in:
  - THE FAR END'S SIDE: the wall's cut end at the bay's upper end faces the viewer, as the upper wall's face does. It
    is laid in the bay under that end's pier: the upper wall's own face beside its gate's right pier (the kept
    run_top.png, the rows under its parapet's low course down to its foot), as wide as the side wall's body, as high
    as the side wall throws its shade for (make.py: "the wall as high as the upper wall's low course");
  - THE THRESHOLD is the kept sill (the take's own flags), seen from that side's foot down to the lower pier;
  - THE IRON is the kept iron, px for px, before that side;
  - ONE SOFT SHADE in the ladder's place (the ruling's (b): "one soft shade ... not stripes"): the leaves' shade
    thrown as the kept one is (SHADE: across the wall, leaning down the run), deepest at the iron and gone at its
    reach, WAY['shade'] deep; and that side's own shade on the threshold under its foot.
THE LESSER OFFER `shade`: the side gate as it is kept, with the ONE SOFT SHADE of `way` in the ladder's place and
nothing else: no far end's side, the sill whole (the ruling's (b) alone, as the upper and the lower gate have it).
`now`: the side gates as they are kept, through the same door: it must make the kept files, and says so.
SINCE THE LEAD'S RULING of Dec 5, 2026, 1:06 AM MT ("THE LESSER OFFER IS CUT (one soft shade in the ladder's place,
nothing else); the far end's side is NOT cut") the lesser offer IS the kept side gate: make.py's side_gate_shade
lays it, `shade` must make the kept files as `now` does, and `way` (the far end's side, not cut) stays an offer.
THE PICKS of this offer stand in PICK below and nowhere else; none is a number of the game."""
import hashlib, io, json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import make  # noqa: E402

# 'face_from_px': how far past the upper gate's right pier's corner the face's first column is taken (clear of the
# corner's line); 'line_px': the dark line under the pier and at the face's foot; 'foot_shade': how deep that
# side's shade lies on the threshold at its foot (it is gone where the wall's shade would end: SHADE's lean).
PICK = {'way': {'face_from_px': 3, 'line_px': 2, 'foot_shade': 0.5}}

KEPT = {'iron': None, 'far': True}
FACTS = {}
_iron, _shade = make.side_gate_iron, make.side_gate_shade


def iron_kept(strip, g):
    """make.side_gate_iron as it is kept; the px it laid are remembered (the iron stands before the far end's side)."""
    out, facts = _iron(strip, g)
    KEPT['iron'] = (np.abs(out.astype(int) - strip.astype(int)).max(axis=2) > 0)
    return out, facts


def shade_way(wall, g, k, stub_high, field_px, shade_rgb):
    """In make.side_gate_shade's place: the far end's side, the kept iron before it, one soft shade."""
    p, w = PICK['way'], make.WAY
    hgt, wide = wall.shape[:2]
    kept = json.load(open(os.path.join(HERE, 'make.json')))['run_top']
    top = np.asarray(Image.open(os.path.join(HERE, 'run_top.png')).convert('RGBA'))
    kx = wide / g['rows_px'][1]
    y0, y1 = int(round(g['x_l'] * k)), int(round(g['x_r'] * k))
    c0 = int(round(g['rows_px'][0] * kx))
    wall_rows = kept['wall_px'][1]
    high = wall_rows - int(round(kept['gate']['low_top'] * kept['scale']))        # as the side wall's shade is thrown for
    a0 = int(round(kept['gate']['x_r'] * kept['scale'])) + p['face_from_px']
    face = top[wall_rows - high:wall_rows, a0:a0 + wide - c0]
    assert face.shape[:2] == (high, wide - c0), face.shape
    solid = face[..., 3] >= make.SOLID
    out = wall.copy()
    line = np.asarray(make.tones(top[wall_rows - high:wall_rows])[0], np.uint8)
    far = KEPT['far']
    if far:
        box = out[y0:y0 + high, c0:wide]
        box[solid] = face[solid]
        box[solid, 3] = 255
        box[:p['line_px'], :, :3] = line
        box[high - p['line_px']:, :, :3] = line
        box[:, 0, :3] = line; box[:, -1, :3] = line
    # the kept iron before it, px for px of the kept run
    iron = np.zeros((*KEPT['iron'].shape, 4), np.uint8)
    iron[KEPT['iron']] = 255
    iron = make.scaled(np.ascontiguousarray(np.transpose(iron, (1, 0, 2))), wide, hgt)[..., 3] >= make.SOLID
    out[iron] = wall[iron]
    # ONE SOFT SHADE: the leaves', from the iron across the wall and into the field, leaning down the run
    xc = g['rail_row_px'] * kx + g['rail_px'] * kx / 2.0
    deep = make.SHADE['per_height'] * make.SIDE_GATE['high'] * stub_high
    lean = make.SHADE['lean'] * deep
    mask = Image.new('L', (wide + field_px, hgt), 0)
    ImageDraw.Draw(mask).polygon([(xc, y0), (xc + deep, y0 + lean), (xc + deep, y1 + lean), (xc, y1)], fill=255)
    fall = np.clip(1.0 - (np.arange(wide + field_px) - xc) / (w['shade_reach'] * deep), 0.0, 1.0)
    m = np.asarray(mask.filter(ImageFilter.GaussianBlur(w['shade_soft_px'])), np.float32) / 255.0 * fall[None, :] * w['shade']
    m[:, :int(math_ceil(xc))] = 0
    if far: m[:y0 + high, :wide] = 0                                     # on the wall it lies on the threshold alone
    else: m[:y0 + 2, :wide] = 0
    m[y1 - 2:, :wide] = 0
    # the far end's own shade on the threshold under its foot
    foot_deep = int(round(make.SHADE['lean'] * make.SHADE['per_height'] * high))
    foot = np.zeros((hgt, wide + field_px), np.float32)
    for i in range(foot_deep):
        if far and y0 + high + i < y1 - 2: foot[y0 + high + i, c0:wide] = p['foot_shade'] * (1.0 - i / float(foot_deep))
    a = np.maximum(m, foot)
    on = (out[..., 3] >= make.SOLID)[..., None]
    aw = a[:, :wide, None]
    out[..., :3] = np.where(on, np.clip(out[..., :3] * (1.0 - aw) + np.array(shade_rgb, np.float32) * aw + 0.5, 0, 255), out[..., :3]).astype(np.uint8)
    half = a[(y0 + high + y1) // 2 if far else (y0 + y1) // 2, int(math_ceil(xc)) + 1:wide]
    over = half > np.median(half) + make.WAY_READ['stripe']
    said = {'far_side': far, 'far_side_rows_px': [int(y0), int(y0 + high)], 'far_side_columns_px': [int(c0), int(wide)], 'far_side_from': {'file': 'run_top.png', 'rows_px': [int(wall_rows - high), int(wall_rows)], 'columns_px': [int(a0), int(a0 + wide - c0)]},
            'far_side_px_not_solid_in_the_kept_file': int((~solid).sum()), 'threshold_rows_px': [int(y0 + high), int(y1)], 'iron_px_before_the_side': int(iron[y0:y0 + high].sum()),
            'shade_deep_px': round(deep, 1), 'shade_lean_px': round(lean, 1), 'shade_from_px': round(xc, 1), 'shade_lines': 0, 'shade_stripes_read': int((over[1:] & ~over[:-1]).sum() + int(over[0])), 'foot_shade_rows_px': foot_deep}
    FACTS.setdefault('walls', []).append(said)
    return out, a[:, wide:], {k_: said[k_] for k_ in ('shade_deep_px', 'shade_lean_px', 'shade_from_px', 'shade_lines')}


def math_ceil(x):
    return int(np.ceil(x))


def main():
    name, folder = sys.argv[1], sys.argv[2]
    assert name in ('way', 'shade', 'now'), name
    folder = os.path.abspath(folder)
    assert os.sep + 'out' + os.sep in folder + os.sep and not folder.startswith(HERE), 'an offer is written under out/ alone'
    os.makedirs(folder, exist_ok=True)
    for n in os.listdir(folder):
        if n.endswith('.png') or n.endswith('.json'): os.remove(os.path.join(folder, n))
    KEPT['far'] = name == 'way'
    if name in ('way', 'shade'):
        make.side_gate_iron, make.side_gate_shade = iron_kept, shade_way
    out = make.build()
    differ = {}
    for n, data in sorted(out.items()):
        kept = os.path.join(HERE, n)
        if os.path.exists(kept) and open(kept, 'rb').read() == data: continue
        if n == 'make.json': continue
        differ[n] = hashlib.sha256(data).hexdigest()
        open(os.path.join(folder, n), 'wb').write(data)
    if name in ('now', 'shade'): assert not differ, sorted(differ)        # `shade` is the kept gate since Dec 5, 1:06 AM MT
    kept_part = json.load(open(os.path.join(HERE, 'part.json')))
    made_part = json.loads(out['part.json'])
    kf, mf = {f['name']: f for f in kept_part['frames']}, {f['name']: f for f in made_part['frames']}
    assert kf.keys() == mf.keys()
    FACTS['part'] = {'frames': len(mf), 'frames_added': 0, 'moved': {n: sorted(k for k in set(kf[n]) | set(mf[n]) if kf[n].get(k) != mf[n].get(k)) for n in kf if kf[n] != mf[n]},
                     'else_moved': sorted(k for k in kept_part if k != 'frames' and kept_part[k] != made_part.get(k))}
    px = {}
    for n in differ:
        if not n.endswith('.png'): continue
        a, b = np.asarray(Image.open(os.path.join(HERE, n)).convert('RGBA')).astype(int), np.asarray(Image.open(io.BytesIO(out[n])).convert('RGBA')).astype(int)
        assert a.shape == b.shape, (n, a.shape, b.shape)
        d = np.abs(a - b).max(axis=2) > 0
        cols, rows = np.nonzero(d.any(axis=0))[0], np.nonzero(d.any(axis=1))[0]
        px[n] = {'size_px': [int(a.shape[1]), int(a.shape[0])], 'px_that_differ': int(d.sum()), 'columns_px': [int(cols.min()), int(cols.max())], 'rows_px': [int(rows.min()), int(rows.max())], 'alpha_px_that_differ': int((a[..., 3] != b[..., 3]).sum())}
    FACTS['differ'] = px
    json.dump({'made': f'python3 assets-src/walls-la1/offer_side.py {name} <folder>', 'pick': PICK, 'offer': name, **FACTS, 'files_made': len(out), 'files_that_differ_from_the_kept': differ, 'part_json_moves': 'part.json' in differ},
              open(os.path.join(folder, 'offer.json'), 'w'), indent=2)
    print(f'offer {name}: {len(out)} files made, {len(differ)} differ from the kept: {", ".join(sorted(differ)) or "none"}')


if __name__ == '__main__':
    main()
