"""A SIDE GATE THAT READS AS BARS STANDING: ONE TAKE, AN OFFER FOR A SHEET ALONE (row O1377 of work/OWED.md; the lead's
mail of Dec 5, 2026, 1:10 AM MT: "a side gate that reads as bars standing is one row for the look sample of Phase 3").
  python3 assets-src/walls-la1/offer_side_take.py inputs <a folder under out/>
  python3 assets-src/walls-la1/offer_side_take.py offer <a folder under out/>
  python3 assets-src/walls-la1/offer_side_take.py offer2 <a folder under out/>
THIS SCRIPT CUTS NOTHING OF THE GAME. It writes under out/ alone.
`inputs`: the two pictures handed to the take, made again from the kept pieces (no px painted): the left run's
stretch about its gate (run_left.png, rows CROP, on a clear canvas of CANVAS px, the wall OFFSET px from its left side,
each px FOUR times, smoothed) and the upper run's gate (run_top.png, TOP_HALF px to either side of the gate's middle,
each px TWICE, smoothed). Asserted: each is the file kept in references/working/ to the byte.
`offer`: the LEFT wall's gate bay as the take painted it, laid into the kept left run by script: the take brought back
to the canvas's size (smoothed, on its colours times its alpha), held against the kept run OUTSIDE the bay (asserted:
it lies on the same px, no shift of it lies nearer), and of it the bay's rows alone taken: the wall's columns whole,
and, in the rows where the take's pier stands past the wall's face line, the pier's px laid over the foot. Written:
the whole run and the pieces that differ, with offer.json, for tests/world/floors/dev/walls-still.mjs --offer.
THE RIGHT WALL IS NOT OFFERED by `offer`: its run is the left wall's stones moved (make.py) and the take is of the left wall.
`offer2`: THE SECOND AND LAST TAKE (the lead's ruling of Dec 7, 2026, 10:50 AM MT, (a): "the gate in the walls line, its
face leaning toward the field so the bars stand apart, from jamb to jamb of the bay ..., nothing past the face line"),
laid into BOTH side runs. The take is held against the kept left run outside the bay over every shift of SHIFT_2 px
to either side, and laid from where it lies nearest (asserted: not at the search's rim): the wall's columns of the
bay's rows alone, NOTHING past the face line (the take's px there are counted and not laid; the foot stays the kept
run's). THE RIGHT WALL'S BAY is the same rows of the take TURNED OVER left to right (the lead's same mail: "the right
walls gate from the same take turned over (say if the light forbids it)"), laid into the kept right run's wall
columns, its strip toward the field untouched; asserted before: the kept right run holds its gate's iron in the same
rows as the left. What the turning does to the light is said on the sheet, not here.
THE PICKS of this offer stand below and nowhere else; none is a number of the game."""
import hashlib, json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import make  # noqa: E402

WORK = os.path.join(ROOT, 'references', 'working')
NAME = 'Dusk Knight - Working - Side gate LA1 bars standing'
TAKE = f'{NAME} - take 1 - 941x1671.png'
TAKE_SHA = '9285d272dbbe91aaa5df87796bf8593b90842f65b032285e64232a27d5e8a8ce'
INPUT_1 = f"{NAME} - input 1, the left wall's gate as it is, four times - 968x1720.png"
INPUT_2 = f"{NAME} - input 2, the upper wall's gate, twice - 1320x422.png"

# PICKS (how the take's inputs were cut and how its bay is laid back; a sheet's own, no number of the game).
CROP = (1560, 1990)      # rows of run_left.png handed to the take: the gate's bay and the merlons to either side of it
CANVAS = (242, 430)      # px of the clear canvas the stretch was laid on (9:16, the take's own shape)
OFFSET = 33              # px: the stretch's left side on that canvas
TIMES = 4                # each px of the canvas so many times in input 1
TOP_AT, TOP_HALF = 1773, 330   # px of run_top.png: the gate's middle, and how far to either side input 2 reaches
RIM = 2                  # rows past the kept iron's first and last row that the bay's rows reach
SHIFT = 4                # px: how far to either side a nearer lie of the take on the kept run is looked for
PIER_PX = 9              # columns past the face line in which the take's pier may stand
PIER_LIGHT = 100         # of 255: a px past the face line as light as this is the pier's stone, not the wall's dark edge
TAKE_2 = f'{NAME} - take 2 - 941x1671.png'
TAKE_2_SHA = '816eb109e179eef03e1b2b868ccab020d4169d7d9dfa6ef24f2c990cae9b12c1'
SHIFT_2 = 12             # px: how far to either side the second take's lie on the kept run is looked for
EDGE = 14                # rows at the stretch's two ends left out of that holding (a shifted take has none there)


def png_of(im):
    import io
    b = io.BytesIO(); im.save(b, 'PNG'); return b.getvalue()


def inputs():
    left = Image.open(os.path.join(HERE, 'run_left.png')).convert('RGBA')
    canvas = Image.new('RGBA', CANVAS, (0, 0, 0, 0))
    canvas.paste(left.crop((0, CROP[0], left.width, CROP[1])), (OFFSET, 0))
    one = canvas.resize((CANVAS[0] * TIMES, CANVAS[1] * TIMES), Image.LANCZOS)
    top = Image.open(os.path.join(HERE, 'run_top.png')).convert('RGBA')
    gate = top.crop((TOP_AT - TOP_HALF, 0, TOP_AT + TOP_HALF, top.height))
    two = gate.resize((gate.width * 2, gate.height * 2), Image.LANCZOS)
    return {INPUT_1: one, INPUT_2: two}


def iron_rows(whole, wall):
    """The first and the last row of the kept run in which the gate's iron lies (dark blue-grey px on the walk)."""
    r, g, b, a = [whole[..., i].astype(int) for i in range(4)]
    iron = (a > 200) & (b > r + 8) & (r < 95) & (g < 105)
    rows = np.nonzero(iron[:, :wall].sum(axis=1) >= 4)[0]
    return int(rows.min()), int(rows.max())


def back_to_canvas(take):
    """The take at the canvas's size: smoothed on its colours times its alpha, the colours then freed again."""
    t = np.asarray(take.convert('RGBA')).astype(np.float32)
    t[..., :3] *= t[..., 3:] / 255
    s = np.asarray(Image.fromarray(np.clip(t + 0.5, 0, 255).astype(np.uint8), 'RGBA').resize(CANVAS, Image.LANCZOS)).astype(np.float32)
    al = s[..., 3:]
    s[..., :3] = np.where(al > 0, s[..., :3] * 255 / np.maximum(al, 1), 0)
    return np.clip(s + 0.5, 0, 255).astype(np.uint8)


def offer():
    facts = json.load(open(os.path.join(HERE, 'make.json')))
    wall, wide = facts['run_left']['wall_px'][0], facts['run_left']['px'][0]
    cuts = facts['run_left']['pieces']['cuts_px']
    whole = np.asarray(Image.open(os.path.join(HERE, 'run_left.png')).convert('RGBA')).copy()
    assert whole.shape[1] == wide and whole.shape[0] == cuts[-1], whole.shape
    # the kept pieces are the kept whole, cut at the face line (make.py, cut_run and cut_at_face): read back before anything moves
    kept = {}
    for k in range(len(cuts) - 1):
        for n, part in ((f'run_left_{k}.png', whole[cuts[k]:cuts[k + 1], :wall]), (f'run_left_{k}_foot.png', whole[cuts[k]:cuts[k + 1], wall:])):
            kept[n] = np.asarray(Image.open(os.path.join(HERE, n)).convert('RGBA'))
            assert np.array_equal(kept[n], part), (n, 'the kept piece is not the kept whole cut at the face line')
    path = os.path.join(WORK, TAKE)
    assert hashlib.sha256(open(path, 'rb').read()).hexdigest() == TAKE_SHA, 'the take is not the file the recipe names'
    take = back_to_canvas(Image.open(path))
    crop = whole[CROP[0]:CROP[1]]
    i0, i1 = iron_rows(whole, wall)
    r0, r1 = i0 - RIM - CROP[0], i1 + RIM + 1 - CROP[0]                 # the bay's rows, in the stretch
    assert 0 < r0 < r1 < crop.shape[0]
    # THE TAKE LIES ON THE KEPT RUN: outside the bay no shift of it is nearer to the kept wall than none.
    rows = np.r_[10:r0 - 20, r1 + 20:crop.shape[0] - 10]

    def apart(dx, dy):
        a = take[:, OFFSET + dx:OFFSET + dx + wall, :3].astype(np.float32)
        a = np.roll(a, -dy, axis=0)
        return float(np.abs(a[rows] - crop[rows, :wall, :3]).mean())
    lies = {(dx, dy): apart(dx, dy) for dx in range(-SHIFT, SHIFT + 1) for dy in range(-SHIFT, SHIFT + 1)}
    best = min(lies, key=lies.get)
    assert best == (0, 0), ('the take does not lie on the kept run', best, lies[best], lies[(0, 0)])
    bay = take[r0:r1, OFFSET:OFFSET + wall]
    was = crop[r0:r1, :wall]
    assert not ((was[..., 3] > 250) & (bay[..., 3] < 128)).any(), 'the take leaves a hole where the kept bay is stone'
    new = whole.copy()
    new[CROP[0] + r0:CROP[0] + r1, :wall] = bay
    # the pier past the face line: the rows in which the take is stone there, its px laid over the foot
    past = take[r0:r1, OFFSET + wall:OFFSET + wall + PIER_PX].astype(np.float32)
    light = past[..., 0] * 0.299 + past[..., 1] * 0.587 + past[..., 2] * 0.114
    stone = (past[..., 3] > 200) & (light >= PIER_LIGHT)
    pier_rows = np.nonzero(stone.sum(axis=1) >= 2)[0]
    laid = 0
    if len(pier_rows):
        p0, p1 = int(pier_rows.min()), int(pier_rows.max()) + 1
        src = past[p0:p1]
        dst = new[CROP[0] + r0 + p0:CROP[0] + r0 + p1, wall:wall + PIER_PX].astype(np.float32)
        a = src[..., 3:] / 255
        da = dst[..., 3:] / 255
        oa = a + da * (1 - a)
        rgb = np.where(oa > 0, (src[..., :3] * a + dst[..., :3] * da * (1 - a)) / np.maximum(oa, 1e-6), 0)
        new[CROP[0] + r0 + p0:CROP[0] + r0 + p1, wall:wall + PIER_PX] = np.clip(np.concatenate([rgb, oa * 255], axis=2) + 0.5, 0, 255).astype(np.uint8)
        laid = int((src[..., 3] > 0).sum())
    d = np.abs(new.astype(int) - whole.astype(int)).max(axis=2) > 0
    ys, xs = np.nonzero(d)
    assert ys.min() >= CROP[0] + r0 and ys.max() < CROP[0] + r1, 'the offer moves a px outside the bay\'s rows'
    files = {'run_left.png': new}
    for k in range(len(cuts) - 1):
        for n, part in ((f'run_left_{k}.png', new[cuts[k]:cuts[k + 1], :wall]), (f'run_left_{k}_foot.png', new[cuts[k]:cuts[k + 1], wall:])):
            assert part.shape == kept[n].shape                        # no piece changes its size
            if not np.array_equal(part, kept[n]): files[n] = part
    said = {'what': 'the left wall\'s gate bay as take 1 painted it, laid into the kept left run by script; nothing of the game is cut', 'take': TAKE, 'take_sha256': TAKE_SHA,
            'bay_rows_px': [CROP[0] + r0, CROP[0] + r1], 'kept_iron_rows_px': [i0, i1], 'the_take_lies_apart_of_255': {'as_it_is': round(lies[(0, 0)], 2), 'the_next_nearest_shift': round(sorted(lies.values())[1], 2)},
            'px_that_differ_in_the_whole_run': int(d.sum()), 'columns_that_differ': [int(xs.min()), int(xs.max())], 'rows_that_differ': [int(ys.min()), int(ys.max())],
            'pier_past_the_face': {'rows_px': [CROP[0] + r0 + int(pier_rows.min()), CROP[0] + r0 + int(pier_rows.max())] if len(pier_rows) else None, 'px_laid_over_the_foot': laid},
            'frames_added': 0, 'picks': {'CROP': CROP, 'CANVAS': CANVAS, 'OFFSET': OFFSET, 'RIM': RIM, 'SHIFT': SHIFT, 'PIER_PX': PIER_PX, 'PIER_LIGHT': PIER_LIGHT}}
    return files, said


def kept_pieces(name, whole, cuts, wall_cols, foot_cols):
    """The kept pieces of a run are the kept whole cut at the face line: read back before anything moves."""
    kept = {}
    for k in range(len(cuts) - 1):
        for n, part in ((f'{name}_{k}.png', whole[cuts[k]:cuts[k + 1], wall_cols]), (f'{name}_{k}_foot.png', whole[cuts[k]:cuts[k + 1], foot_cols])):
            kept[n] = np.asarray(Image.open(os.path.join(HERE, n)).convert('RGBA'))
            assert np.array_equal(kept[n], part), (n, 'the kept piece is not the kept whole cut at the face line')
    return kept


def offer2():
    facts = json.load(open(os.path.join(HERE, 'make.json')))
    L, R = facts['run_left'], facts['run_right']
    wall, cuts = L['wall_px'][0], L['pieces']['cuts_px']
    edge = R['edge_px']
    assert R['wall_px'][0] == wall and R['pieces']['cuts_px'] == cuts and R['px'][0] == edge + wall
    left = np.asarray(Image.open(os.path.join(HERE, 'run_left.png')).convert('RGBA')).copy()
    right = np.asarray(Image.open(os.path.join(HERE, 'run_right.png')).convert('RGBA')).copy()
    assert left.shape[:2] == (cuts[-1], L['px'][0]) and right.shape[:2] == (cuts[-1], R['px'][0])
    kept = {**kept_pieces('run_left', left, cuts, slice(0, wall), slice(wall, None)), **kept_pieces('run_right', right, cuts, slice(edge, None), slice(0, edge))}
    path = os.path.join(WORK, TAKE_2)
    assert hashlib.sha256(open(path, 'rb').read()).hexdigest() == TAKE_2_SHA, 'the take is not the file the recipe names'
    take = back_to_canvas(Image.open(path))
    crop = left[CROP[0]:CROP[1]]
    i0, i1 = iron_rows(left, wall)
    assert iron_rows(right[:, edge:], wall) == (i0, i1), 'the right run holds its gate in other rows than the left'
    r0, r1 = i0 - RIM - CROP[0], i1 + RIM + 1 - CROP[0]
    assert EDGE + SHIFT_2 < r0 - 20 and r1 + 20 < crop.shape[0] - EDGE - SHIFT_2
    rows = np.r_[EDGE:r0 - 20, r1 + 20:crop.shape[0] - EDGE]

    def apart(dx, dy):
        a = take[:, OFFSET + dx:OFFSET + dx + wall, :3].astype(np.float32)
        return float(np.abs(a[rows + dy] - crop[rows, :wall, :3]).mean())
    lies = {(dx, dy): apart(dx, dy) for dx in range(-SHIFT_2, SHIFT_2 + 1) for dy in range(-SHIFT_2, SHIFT_2 + 1)}
    dx, dy = best = min(lies, key=lies.get)
    assert abs(dx) < SHIFT_2 and abs(dy) < SHIFT_2, ('the take lies nearest at the rim of the search', best)
    bay = take[r0 + dy:r1 + dy, OFFSET + dx:OFFSET + dx + wall]
    was = crop[r0:r1, :wall]
    assert not ((was[..., 3] > 250) & (bay[..., 3] < 128)).any(), 'the take leaves a hole where the kept bay is stone'
    past = take[r0 + dy:r1 + dy, OFFSET + dx + wall:]
    said = {'what': "the side walls' gate bay as take 2 painted it, laid into the kept left run and, turned over left to right, into the kept right run, by script; nothing of the game is cut; nothing past the face line is laid",
            'take': TAKE_2, 'take_sha256': TAKE_2_SHA, 'bay_rows_px': [CROP[0] + r0, CROP[0] + r1], 'kept_iron_rows_px': [i0, i1],
            'the_take_lies_nearest_shifted_by_px': [dx, dy], 'the_take_lies_apart_of_255': {'there': round(lies[best], 2), 'unshifted': round(lies[(0, 0)], 2), 'the_next_nearest_shift': round(sorted(lies.values())[1], 2)},
            'px_of_the_take_past_the_face_line_in_the_bays_rows_not_laid': int((past[..., 3] > 128).sum()),
            'the_kept_right_bay_apart_from_the_kept_left_bay_of_255': round(float(np.abs(right[CROP[0] + r0:CROP[0] + r1, edge:, :3].astype(np.float32) - was[..., :3]).mean()), 2),
            'frames_added': 0, 'picks': {'CROP': CROP, 'CANVAS': CANVAS, 'OFFSET': OFFSET, 'RIM': RIM, 'SHIFT_2': SHIFT_2, 'EDGE': EDGE}}
    files = {}
    for name, whole, cols, new_bay, wall_cols, foot_cols in (('run_left', left, slice(0, wall), bay, slice(0, wall), slice(wall, None)), ('run_right', right, slice(edge, None), bay[:, ::-1], slice(edge, None), slice(0, edge))):
        new = whole.copy()
        new[CROP[0] + r0:CROP[0] + r1, cols] = new_bay
        d = np.abs(new.astype(int) - whole.astype(int)).max(axis=2) > 0
        ys, xs = np.nonzero(d)
        assert ys.min() >= CROP[0] + r0 and ys.max() < CROP[0] + r1, "the offer moves a px outside the bay's rows"
        assert not d[:, foot_cols].any(), 'the offer moves a px past the face line'
        files[f'{name}.png'] = new
        for k in range(len(cuts) - 1):
            for n, part in ((f'{name}_{k}.png', new[cuts[k]:cuts[k + 1], wall_cols]), (f'{name}_{k}_foot.png', new[cuts[k]:cuts[k + 1], foot_cols])):
                assert part.shape == kept[n].shape
                if not np.array_equal(part, kept[n]): files[n] = part
        said[name] = {'px_that_differ_in_the_whole_run': int(d.sum()), 'columns_that_differ': [int(xs.min()), int(xs.max())], 'rows_that_differ': [int(ys.min()), int(ys.max())], 'turned_over': name == 'run_right'}
    return files, said


def main():
    if len(sys.argv) != 3 or sys.argv[1] not in ('inputs', 'offer', 'offer2'): sys.exit(__doc__)
    folder = os.path.abspath(sys.argv[2])
    assert os.sep + 'out' + os.sep in folder + os.sep and not folder.startswith(HERE), 'this script writes under out/ alone'
    os.makedirs(folder, exist_ok=True)
    for n in os.listdir(folder):
        if n.endswith('.png') or n.endswith('.json'): os.remove(os.path.join(folder, n))
    if sys.argv[1] == 'inputs':
        for n, im in inputs().items():
            data = png_of(im)
            assert data == open(os.path.join(WORK, n), 'rb').read(), (n, 'not the kept input to the byte')
            open(os.path.join(folder, n), 'wb').write(data)
            print(n, hashlib.sha256(data).hexdigest())
        return
    files, said = offer() if sys.argv[1] == 'offer' else offer2()
    said['files'] = {}
    for n, rgba in sorted(files.items()):
        data = make.png(rgba)
        open(os.path.join(folder, n), 'wb').write(data)
        said['files'][n] = hashlib.sha256(data).hexdigest()
    json.dump(said, open(os.path.join(folder, 'offer.json'), 'w'), indent=1)
    print(json.dumps(said, indent=1))


if __name__ == '__main__':
    main()
