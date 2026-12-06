"""LAND 2, THE RIM'S UPPER RUN: THE CUT (the lead's rulings of Dec 6, 2026, 3:21 AM MT: "Root flares and trunk
bases CUT LOW, no trunk as tall as the band; one more take of a run in three rows as land 1's wall was made";
"THE FOOT: ragged, roots and stones stepping in and out of the line by script; the rules' line does not move,
and a body can never stand under a root that is drawn as solid nor be stopped by air: the test of land 1's
wall holds here too").

  python3 assets-src/walls-la2/make.py

Reads original/rim_run_top_t1.png (the tool's file, bytes untouched) and writes, beside this script, for each
of its three strips a RUN and a FOOT, cut as land 1's wall is cut at its face line (the lead's ruling of
Dec 4, 2026, 1:25 PM MT, tests/world/floors/wall-foot.test.ts):
 - run_top_<a|b|c>.png       all of the strip past THE LINE: the lowest row of the strip that is solid from end
                             to end (FULL of its px). It is the wall's part: laid past the rules' line alone.
                             The three are cut to one depth (the least of the three), from the line up; toward
                             its upper edge each goes over into THE DARK (TOP_SHARE of its depth), so that the
                             trunks, which the take cuts off flat at the strip's upper edge, end in the dark.
 - run_top_<a|b|c>_foot.png  what of the strip lies on the ground's side of the line: the ragged foot. It is the
                             floor's part: laid on the ground under every body, as land 1's wall's foot is.
 - run_left_<a|b|c>.png, run_left_<a|b|c>_foot.png   the same of original/rim_run_left_t1.png, whose three strips stand
                             upright (the wood to the left, the ground to the right): read with its columns as rows
                             and written turned back; "row" below is then a column of the take. Its dark is the
                             upper run's, so that the whole rim goes into one dark.
 - make.json                 what was read and cut: the rows, the line, the depths, the dark, the picks; the left
                             run under `left`.
The pieces keep the take's own px (no resize): one px of the take is one px of the cut (PX_AS_CUT), the cut the
lead ruled for land 2 (2:34 AM MT, (1): the packer's own, as land 1's floor). There is NO part.json here: the
packer takes a folder by its part.json, so nothing of this is packed (no pack until land 2 is back on the
game's list: the same mail, (4)).
"""
import hashlib, json, os, subprocess
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
SRC = 'original/rim_run_top_t1.png'
SRC_LEFT = 'original/rim_run_left_t1.png'      # take 3: the left run in three columns, seen from above (the lead's word of 4:06 AM MT: the pick stands as working)
# PICKS (PLAN.md draws no rim of land 2; each the lead's to hold or turn)
SOLID_FROM = 240     # of 255: a px of the take with this alpha or more is solid (the tool's solid px come at 250 to 253)
ROW_ON = 0.02        # a row belongs to a strip where this share of its px is solid
FULL = 0.995         # THE LINE: the lowest row of a strip of which this share is solid, end to end
END_IN = 2           # px taken off each end of a strip (the tool's soft ends)
TOP_SHARE = 0.4      # of the run's depth, from its upper edge: over it the run goes into the dark
TOP_ROWS = 6         # the dark is the median colour of this many of each strip's uppermost solid rows
NAMES = ('a', 'b', 'c')


def cut_px():
    js = "import('./pipeline/art/pack.mjs').then(m=>console.log(JSON.stringify(m.sharpest())))"
    return json.loads(subprocess.run(['node', '-e', js], cwd=ROOT, capture_output=True, text=True, check=True).stdout)['pxPerL']


def smooth(t):
    t = np.clip(t, 0, 1); return t * t * (3 - 2 * t)


def cut_take(src, prefix, turned, cut, dark=None):
    """One take of three strips into three runs and three feet. `turned`: the strips stand upright (a side run):
    the take is read with its columns as rows, so that `top` is the wood's side and the line lies toward the ground,
    and the pieces are written turned back."""
    raw = open(os.path.join(HERE, src), 'rb').read()
    im = Image.open(os.path.join(HERE, src)); assert im.mode == 'RGBA', im.mode
    a = np.asarray(im).copy()
    if turned: a = a.transpose(1, 0, 2).copy()
    solid = a[..., 3] >= SOLID_FROM
    on = solid.mean(1) > ROW_ON
    strips = []; s = None
    for y, v in enumerate(list(on) + [False]):
        if v and s is None: s = y
        if not v and s is not None: strips.append((s, y)); s = None
    assert len(strips) == len(NAMES), strips
    cols = np.nonzero(solid.any(0))[0]; x0, x1 = int(cols.min()) + END_IN, int(cols.max()) + 1 - END_IN
    read = []
    for (r0, r1) in strips:
        cov = solid[r0:r1, x0:x1].mean(1)
        # the longest stretch of rows, one under the other, each solid from end to end: its last row is the line's
        best = (0, 0); at = None
        for i, v in enumerate(list(cov >= FULL) + [False]):
            if v and at is None: at = i
            if not v and at is not None:
                if i - at > best[1] - best[0]: best = (at, i)
                at = None
        assert best[1] > best[0], ('no row of this strip is solid from end to end', r0, r1)
        top, line = r0 + best[0], r0 + best[1]              # `line`: the first row on the ground's side of the line
        low = np.nonzero(a[line:min(r1 + END_IN * 4, a.shape[0]), x0:x1, 3].max(1) > 0)[0]
        read.append({'rows_of_the_take': [r0, r1], 'top': top, 'line': line, 'foot_to': line + int(low.max()) + 1})
    depth = min(r['line'] - r['top'] for r in read)
    own = np.median(np.concatenate([a[r['line'] - depth:r['line'] - depth + TOP_ROWS, x0:x1][solid[r['line'] - depth:r['line'] - depth + TOP_ROWS, x0:x1]] for r in read])[:, :3], 0)
    if dark is None: dark = own
    ramp = smooth(1 - np.arange(depth) / (TOP_SHARE * depth))[:, None, None]     # 1 at the wood's edge, 0 from TOP_SHARE on
    back = (lambda q: q.transpose(1, 0, 2)) if turned else (lambda q: q)
    out = {'source': {'file': f'assets-src/walls-la2/{src}', 'sha256': hashlib.sha256(raw).hexdigest(), 'px': list(im.size)}, 'turned': turned,
           'columns_of_the_take': [x0, x1], 'the_run': {'depth_px': depth, 'depth_L': round(depth / cut, 4), 'length_px': x1 - x0, 'length_L': round((x1 - x0) / cut, 4)},
           'the_dark': [int(round(c)) for c in dark], 'the_takes_own_dark': [int(round(c)) for c in own], 'pieces': []}
    for name, r in zip(NAMES, read):
        run = a[r['line'] - depth:r['line'], x0:x1].astype(np.float32)
        run[..., 3] = np.where(run[..., 3] >= SOLID_FROM, 255, run[..., 3])
        run[..., :3] = run[..., :3] * (1 - ramp) + np.asarray(dark, dtype=np.float32) * ramp
        run[..., 3] = run[..., 3] * (1 - ramp[..., 0]) + 255 * ramp[..., 0]
        foot = a[r['line']:r['foot_to'], x0:x1].astype(np.float32)
        foot[..., 3] = np.where(foot[..., 3] >= SOLID_FROM, 255, foot[..., 3])
        fr, ff = f'{prefix}_{name}.png', f'{prefix}_{name}_foot.png'
        Image.fromarray(np.ascontiguousarray(back(np.clip(run + 0.5, 0, 255).astype(np.uint8))), 'RGBA').save(os.path.join(HERE, fr))
        Image.fromarray(np.ascontiguousarray(back(np.clip(foot + 0.5, 0, 255).astype(np.uint8))), 'RGBA').save(os.path.join(HERE, ff))
        on_line = float((run[-1, :, 3] == 255).mean())
        reach = np.nonzero((foot[..., 3] >= SOLID_FROM).any(1))[0]
        out['pieces'].append({'name': name, **r, 'run': fr, 'foot': ff,
                              'the_runs_lowest_row_share_solid': round(on_line, 4), 'the_runs_px_share_solid': round(float((run[..., 3] == 255).mean()), 4),
                              'foot_depth_px': int(foot.shape[0]), 'foot_depth_L': round(foot.shape[0] / cut, 4), 'foot_solid_reach_L': round((int(reach.max()) + 1) / cut, 4),
                              'foot_px_share_solid': round(float((foot[..., 3] == 255).mean()), 4),
                              'sha256': {fr: hashlib.sha256(open(os.path.join(HERE, fr), 'rb').read()).hexdigest(), ff: hashlib.sha256(open(os.path.join(HERE, ff), 'rb').read()).hexdigest()}})
        assert on_line >= FULL, (name, on_line)
    return out


def main():
    cut = cut_px()
    top = cut_take(SRC, 'run_top', False, cut)
    left = cut_take(SRC_LEFT, 'run_left', True, cut, top['the_dark'])     # one dark for the whole rim: the upper run's
    out = {'made': 'python3 assets-src/walls-la2/make.py', 'px_to_one_L': cut,
           'picks': {'SOLID_FROM': SOLID_FROM, 'ROW_ON': ROW_ON, 'FULL': FULL, 'END_IN': END_IN, 'TOP_SHARE': TOP_SHARE, 'TOP_ROWS': TOP_ROWS, 'PX_AS_CUT': True},
           **top, 'left': left}
    json.dump(out, open(os.path.join(HERE, 'make.json'), 'w'), indent=1)
    for what, o in (('THE UPPER RUN', top), ('THE LEFT RUN', left)):
        print(what, json.dumps({k: v for k, v in o.items() if k != 'pieces'}))
        for p in o['pieces']: print({k: p[k] for k in ('name', 'top', 'line', 'foot_to', 'the_runs_lowest_row_share_solid', 'foot_depth_L', 'foot_solid_reach_L', 'foot_px_share_solid')})


if __name__ == '__main__':
    main()
