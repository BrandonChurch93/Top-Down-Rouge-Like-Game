#!/usr/bin/env python3
"""The cutter's point 4: a run laid the third way built again from the record alone. Nothing of compose.py or lay.py is called: the source picture, the record's numbers and words
("medians_taken_over", "row_field_scale", "arithmetic_in_order", "strength", "crop", "texture") and the grain-only control. Compared px for px with the files "row_field" and "run" and with
the lay on the run's span. Then the grain itself is built from its donor, as "tile_the_tool_reads".how and "field_light" say, and compared with the control. No browser.
  python3 replay_way3.py <record.lay.json> [more]        exit 0: every comparison is 0 px apart"""
import sys, os, io, json, numpy as np
from PIL import Image, ImageOps
REPO = os.environ.get('DK_REPO') or '.'; bad = 0      # the repo's root: DK_REPO, or run it from there
def rgba(p): return np.asarray(Image.open(p).convert('RGBA')).astype(int)
def src_path(s, here):
    return os.path.join(REPO, s['repo_path']) if s.get('repo_path') else os.path.normpath(os.path.join(here, s['path_from_the_tool_folder']))
def far(a, b): d = np.abs(a.astype(int) - b.astype(int)); return int((d > 0).any(axis=-1).sum() if d.ndim == 3 else (d > 0).sum()), int(d.max())
for rec in sys.argv[1:]:
    J = json.load(open(rec)); here = os.path.dirname(os.path.abspath(rec)); seg = [q for q in J['map']['segments'] if q.get('generated')]
    if not seg: print(os.path.basename(rec), ': no run laid the third way'); bad += 1; continue
    g = seg[0]; r = g['recipe']; f = g['files']; x0, x1 = g['x']; H = J['map']['raster_px'][1]; W = x1 - x0; box = r['medians_taken_over']['source_box']
    src = Image.open(src_path(J['source'], here)).convert('RGBA')
    R = np.asarray(src.crop(tuple(box))).astype(float); sh = R.shape[0]; solid = R[..., 3] > 128; prof = np.zeros((sh, 4)); last = None; first = None      # steps 1 to 3
    for y in range(sh):
        if solid[y].sum() > 4:
            prof[y, :3] = np.median(R[y][solid[y]][:, :3], axis=0); last = prof[y, :3].copy(); first = y if first is None else first
        elif last is not None: prof[y, :3] = last
        prof[y, 3] = np.median(R[y, :, 3])
    prof[:first, :3] = prof[first, :3]
    col = np.asarray(Image.fromarray(prof[:, None, :].clip(0, 255).astype('uint8'), 'RGBA').resize((1, H), Image.LANCZOS)).astype(float)      # steps 4 and 5
    field = np.repeat(col, W, axis=1)      # step 6
    grain = np.load(os.path.join(here, f['grain']['file']))      # step 7: the control
    run = field.copy(); run[..., :3] = run[..., :3] * grain[..., None]; run = run.clip(0, 255).astype('uint8')      # steps 8 and 9
    lay = rgba(os.path.join(here, J['lay']['file']))
    res = [('row field built here against the file "row_field"', far(field.clip(0, 255).astype('uint8'), rgba(os.path.join(here, f['row_field']['file'])))),
           ('run built here (medians times the control) against the file "run"', far(run, rgba(os.path.join(here, f['run']['file'])))),
           (f'run built here against the lay at x = {x0} to {x1}', far(run, lay[:, x0:x1]))]
    # the grain from its donor, as the record says it is made
    t = r['texture']; don = Image.open(src_path(t['source'], here)).convert('RGB'); w, h = don.size; tile = Image.new('RGB', (2 * w, 2 * h))
    tile.paste(don, (0, 0)); tile.paste(ImageOps.mirror(don), (w, 0)); tile.paste(ImageOps.flip(don), (0, h)); tile.paste(ImageOps.flip(ImageOps.mirror(don)), (w, h))
    buf = io.BytesIO(); tile.save(buf, 'JPEG', quality=93); buf.seek(0); grey = np.asarray(Image.open(buf).convert('L')).astype(float)
    (cx, cy), (cw, ch) = r['crop']['origin_px'], r['crop']['size_px']
    crop = grey.take(np.arange(cy, cy + ch), axis=0, mode='wrap').take(np.arange(cx, cx + cw), axis=1, mode='wrap')
    light = np.asarray(Image.fromarray(crop.clip(0, 255).astype('uint8'), 'L').resize((W, H), Image.LANCZOS)).astype(float); light = light / max(1.0, light.mean())
    mine = 1 + r['strength'] * (light - 1); dg = float(np.abs(mine - grain).max())
    print(os.path.basename(rec), f': run {W} by {H} px from source box {box}; strength {r["strength"]}; donor {t["part"]}')
    for what, (n, m) in res: print(f'  {what}: {n} px differ, the largest difference {m}'); bad += n > 0
    print(f'  the grain built here from its donor (through a JPEG, quality 93, this machine\'s library) against the control: the largest difference {dg!r}'); bad += dg > 0
print('RESULT', 'PASS' if not bad else 'FAIL'); sys.exit(1 if bad else 0)
