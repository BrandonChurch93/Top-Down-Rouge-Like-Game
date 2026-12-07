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
 - run_side_left_<a|b>.png, run_side_left_<a|b>_foot.png   THE LEFT SIDE IN THE GAME'S OWN VIEW, of
                             original/rim_side_upright_t1.png (the lead's rulings of 4:25 and 4:34 AM MT: "this side is
                             the working side. Cut it next: the foot cut by script to the leaves' depth; every root
                             inside the line that is thick or lit is DROPPED; a thin tip may stay only as flat paint at
                             the ground's own lightness ... One row more, by script, no take: the side's bark is brought
                             toward the upper run's"). Its two strips are read as the left run's are. Then, by script:
                             THE HAZE the tool laid beside each strip (px under SOLID_FROM) is left out; THE FOOT: in each
                             stretch of SIDE_DROP (where a root, a trunk or a stone crosses the line: read by eye on the
                             take at twice its size) all that lies inside the line is thrown away, thick or thin, and the
                             take's own leaves of a stretch without one are laid there (lay_leaves: the one whose foot
                             reaches as far as the take's own where the two meet), from OVER px past the line on, so
                             that a root ends under leaves and the foot is leaves alone; no
                             tip is kept as paint; THE BARK: the side goes into the dark as far from the line as the
                             upper run does (its lit depth is the upper run's), and every px is taken times ONE figure,
                             found so that the bark AS CUT (the boxes of BARK, read back from the written runs) is as
                             dark as the upper run's as cut, its median lightness within BARK_NEAR; the colour is kept.
 - run_side_right_<a|b>.png, run_side_right_<a|b>_foot.png   THE RIGHT SIDE IN THE GAME'S OWN VIEW, of
                             original/rim_side_right_t1.png (the lead's ruling of 5:22 AM MT, (c): "GO NOW: the right
                             side cut the same way"), lit from the upper left, the wood to its right: read turned about
                             left to right (cut_take, mirror), cut as the left side is with its own stretches
                             (RIGHT_DROP, and RIGHT_SHUT: rows whose leaves are laid nowhere else) and its own boxes of
                             bark, and written turned back.
                             BOTH SIDES, the same mail's (b): "by script first, a root shaded toward the leaves over its
                             last pixels; AND the foot's line broken: the laid leaves reach in and out by a few pixels
                             along the run (a noise by script from the take's own leaves, nothing painted), so no
                             straight edge runs longer than about one length": lay_leaves, THE WAVE and THE SHADE.
 - make.json                 what was read and cut: the rows, the line, the depths, the dark, the picks; the left
                             run under `left`, the left side under `side_left`, the right side under `side_right`.
The pieces keep the take's own px (no resize): one px of the take is one px of the cut (PX_AS_CUT), the cut the
lead ruled for land 2 (2:34 AM MT, (1): the packer's own, as land 1's floor). There is NO part.json here: the
packer takes a folder by its part.json, so nothing of this is packed (no pack until land 2 is back on the
game's list: the same mail, (4)).
"""
import hashlib, json, os, subprocess
import numpy as np
from PIL import Image, ImageFilter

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
SRC_SIDE = 'original/rim_side_upright_t1.png'  # take 4: the left side in the game's own view, two columns (the lead's ruling of 4:34 AM MT, (1): the working side)
# where a root, a trunk or a stone crosses the line of the left side's take: rows of the take, from and to, read by
# eye on the take at twice its size with the line drawn in; a strip's name, then its stretches
SIDE_DROP = {'a': ((236, 450), (762, 842), (1186, 1486), (1825, 2032)),
             'b': ((245, 455), (985, 1635))}
SRC_RIGHT = 'original/rim_side_right_t1.png'   # take 5: the right side in the game's own view, lit from the upper left, two columns (the lead's ruling of 5:22 AM MT, (c): "the right side cut the same way")
# the same of the right side's take (the wood to its right, the line read at col 118 of its left strip and col 475 of its right one)
RIGHT_DROP = {'a': ((370, 558), (785, 970), (1405, 1540), (1785, 2045)),
              'b': ((245, 395), (775, 880), (1255, 1450), (1655, 1860))}
# rows of the right side's take that are no drop, yet whose leaves are laid nowhere else: a trunk or a stone stands there nearer the line than the laid leaves begin
RIGHT_SHUT = {'a': ((330, 370), (1060, 1110), (1225, 1405)),
              'b': ((395, 525), (1095, 1255), (1535, 1655))}
OVER = 22            # px past the line from which the leaves of another stretch are laid over a dropped root's end
JOIN = 24            # px outside either end of a stretch within which the laid leaves and the take's own may meet
RAG = 0.8            # how far the lightness of the laid leaves moves the edge at which they begin (of OVER): a ragged edge, no ramp
SOFT = 2             # px: the lightness is read over a box of this radius, so that the edge follows whole leaves
NEAR = 2             # px: two feet that differ by no more at a join meet well enough; among such the stretch with fewer flowers, then the snuggest
BLOOM = 40           # px of violet flower in the laid band that count as one step worse
BARK_NEAR = 2        # of 255, the median lightness: the side's bark as cut is as dark as the upper run's within this
WAVE = 7             # px: THE FOOT'S LINE BROKEN (the lead's ruling of Dec 6, 2026, 5:22 AM MT, (b)): the laid leaves reach in and out by so much along the run
WAVE_KEEP = 6        # px: the wave draws the laid leaves back only so far that this much of their foot is left inside the line (a foot drawn back to nought leaves the wood's edge on the rules' line, straight)
BARE = 12            # px: a stretch whose own foot is thinner than WAVE_KEEP for longer than this along the run counts against it, a px for a px of difference at the joins (its leaves would end ON the rules' line, straight)
GROW = 9             # px: where they reach in, they begin so much farther past the line too, and where they draw back, so much nearer it: a band of no one width
WAVE_SOFT, WAVE_LONG = 14, 56    # px along the run: the wave is the lightness of the laid leaves themselves, read over the first less its own mean over the second: nothing painted
WAVE_FULL = 50       # of 100: the swing of the wave that this share of its rows stays under comes to three quarters of WAVE (tanh of 1)
EDGE_SOFT = 25       # px along the run (a quarter of one L): an edge is read as its mean over so many rows, as an eye reads it from afar (a single leaf's tooth is no step)
STRAIGHT = 6         # px: a stretch of an edge that stays within so much is A STRAIGHT EDGE; of the edge at which the laid leaves begin none may run longer than one L (asserted)
SHADE = 12           # px: A ROOT SHADED TOWARD THE LEAVES OVER ITS LAST PX (the same ruling): what is not laid, within so far of the laid leaves, is taken toward their shade
SHADE_BY = 0.8       # the share of the way, at the leaves' edge; never lighter than it was
LIGHT_NEAR, LIGHT_STEPS = 0.5, 14    # of 255: how near the right side's runs as cut come to the left side's in mean lightness; the most halvings to find its one figure
OWN_FROM = 2 * JOIN + WAVE_SOFT     # px along the run: a stretch of the take's own that is neither laid nor shut is waved in its place if it is at least this long (shorter, the wave is nought at both its ends and next to nought between)
OWN_OVER = 10        # px past the line from which such a stretch's moved px are laid over its own: nearer the line than OVER, so that a trunk or a stone that stands beyond it is not touched
TWIN = 1000          # what a stretch laid once before costs against one not yet laid (px of difference at the joins)
# the bark: boxes (left, top, right, bottom) of each take that hold trunk alone, read by eye on the take with a grid
BARK = {'upper': ((520, 40, 620, 120), (360, 290, 410, 340), (320, 530, 380, 590), (1010, 560, 1090, 620)),
        'side_left': ((100, 230, 170, 340), (110, 570, 170, 690), (480, 120, 550, 250), (490, 840, 590, 1080)),
        'side_right': ((170, 255, 215, 335), (135, 1260, 220, 1400), (180, 1630, 255, 1760), (510, 1100, 590, 1240), (545, 620, 595, 720))}


def cut_px():
    js = "import('./pipeline/art/pack.mjs').then(m=>console.log(JSON.stringify(m.sharpest())))"
    return json.loads(subprocess.run(['node', '-e', js], cwd=ROOT, capture_output=True, text=True, check=True).stdout)['pxPerL']


def smooth(t):
    t = np.clip(t, 0, 1); return t * t * (3 - 2 * t)


def bark_of(src, boxes):
    """The median colour and the median lightness of a take's solid px in `boxes`."""
    a = np.asarray(Image.open(os.path.join(HERE, src)))
    p = np.concatenate([a[y0:y1, x0:x1].reshape(-1, 4) for (x0, y0, x1, y1) in boxes]); p = p[p[:, 3] >= SOLID_FROM][:, :3].astype(float)
    return {'px': int(len(p)), 'median': [float(v) for v in np.median(p, 0)], 'median_lightness': round(float(np.median(p @ [0.299, 0.587, 0.114])), 1)}


def lay_leaves(blocks, depth, x0, drop, one_L, shut_rows=None, twice=False):
    """THE FOOT OF A SIDE. `blocks`: a strip's name to its px from `depth` rows past the line to the deepest foot's
    end (float, RGBA), the columns the take's rows from x0 on. In each stretch of `drop` the take's own px of a
    stretch that is free of every drop (of either strip) are laid: inside the line all of them, so that what lay
    there, root, trunk or stone, is thrown away whole; past the line from OVER px on, beginning at a ragged edge.
    WHICH stretch, and where the two meet: of all free stretches the one whose foot, within JOIN px outside either
    end, reaches as far inside the line as the take's own does there (the least sum of the two differences; a
    stretch laid once before only if no other is as near); the two meet at those rows, so that the foot's outline
    takes no step. A stretch longer than any free one is laid in parts, each meeting the one before it the same way.
    `shut_rows`: rows that are no drop, yet no source either.
    `twice` (the tenth sheet, a take with more root across its line than leaves beside it; no piece of the repo is
    cut with it): a part is as long as the longest stretch free of every drop, laid before or not; without it a
    part is as long as the longest stretch not yet laid, and a take whose free stretches run out cannot be cut.
    THE WAVE (ruling (b) of 5:22 AM MT): the laid stretch is moved across the line, row of the take by row, by up to
    WAVE px (drawn back only so far that WAVE_KEEP px of its foot are left, and moved IN by what a foot thinner than that lacks): by the lightness of its own leaves along the run (wave_of), nought at its two joins; so the edge at
    which the leaves begin and the edge at which they end on the ground both reach in and out, and no stretch of
    the first stays straight (STRAIGHT px) for longer than `one_L` px (asserted; the same edge without the wave is
    measured beside it). Inside the line all is still thrown away; past the line the run still loses no px.
    THE SHADE (the same ruling): what is not laid and lies within SHADE px of the laid leaves, a root's or a stone's
    last px before it goes under them, is taken toward the leaves' own shade (the darker quarter of the laid
    leaves' px), by SHADE_BY at their edge and by nought SHADE px away; a px as dark as that shade is left as it is.
    THE WHOLE FOOT (ruling of 7:06 AM MT): after the drops, every stretch of the take's own that is neither laid nor
    shut and at least OWN_FROM long is laid on itself with its own wave. Returns what was laid, what was waved in
    its place, and the longest straight stretch of each strip's whole outline as the take gives it and as cut."""
    from scipy import ndimage
    src = {k: v.copy() for k, v in blocks.items()}
    n = next(iter(blocks.values())).shape[1]
    reach = {k: np.where((v[depth:, :, 3] > 0).any(0), v.shape[0] - depth - np.argmax((v[depth:, :, 3] > 0)[::-1], 0), 0) for k, v in src.items()}
    busy = {k: np.zeros(n, bool) for k in blocks}
    for k, d in drop.items():
        for (s0, s1) in d: busy[k][s0 - x0:s1 - x0] = True
    dropped = {k: v.copy() for k, v in busy.items()}
    for k, d in (shut_rows or {}).items():
        for (s0, s1) in d: busy[k][s0 - x0:s1 - x0] = True          # no source
    LUM = np.array([0.299, 0.587, 0.114], dtype=np.float32)
    rows_across = next(iter(blocks.values())).shape[0]

    def wave_of(new):
        """The wave of a laid stretch along the run, -1 to 1, nought at its two joins: its own leaves' lightness."""
        px = new[depth - OVER:depth]; l = (px[..., :3] @ LUM).mean(0)
        box = lambda v, r: np.convolve(np.pad(v, r, mode='edge'), np.ones(2 * r + 1) / (2 * r + 1), mode='valid')
        low = box(box(l, WAVE_SOFT), WAVE_SOFT // 2) - box(l, WAVE_LONG)
        low = np.tanh(low / max(float(np.percentile(np.abs(low), WAVE_FULL)), 1e-6))     # most of its swings come to the full wave, none past it
        i = np.arange(len(low)); taper = smooth(np.minimum(i, len(low) - 1 - i) / JOIN)
        return low * taper

    def longest_straight(edge):
        """The longest stretch (px along the run) over which the edge, read as its mean over EDGE_SOFT rows, stays within STRAIGHT px."""
        e = ndimage.uniform_filter1d(edge.astype(float), size=EDGE_SOFT, mode='nearest'); lo = 0; best = 0
        for hi in range(len(e)):
            while e[lo:hi + 1].max() - e[lo:hi + 1].min() > STRAIGHT: lo += 1
            best = max(best, hi + 1 - lo)
        return best
    def moved(new0, u, over=OVER):
        """A stretch's own px, each row of the take moved across the line by the wave `u` (-1 to 1 a row): the px,
        where they are laid (inside the line all; past it from a ragged edge on), and the move of each row in px."""
        m = new0.shape[1]; t = np.arange(rows_across)[:, None]; cols = np.arange(m)[None, :]
        foot0 = np.where((new0[depth:, :, 3] > 0).any(0), rows_across - depth - np.argmax((new0[depth:, :, 3] > 0)[::-1], 0), 0)     # how far inside the line the stretch's own leaves reach
        room = ndimage.uniform_filter1d(np.clip(ndimage.minimum_filter1d(foot0, 2 * WAVE_SOFT + 1, mode='nearest') - WAVE_KEEP, 0, WAVE).astype(float), size=WAVE_SOFT, mode='nearest')    # how far they may be drawn back
        i = np.arange(m); taper = smooth(np.minimum(i, m - 1 - i) / JOIN)
        push = ndimage.uniform_filter1d(np.clip(WAVE_KEEP - ndimage.minimum_filter1d(foot0, WAVE_SOFT, mode='nearest'), 0, WAVE).astype(float), size=WAVE_SOFT, mode='nearest') * taper     # where its own foot is next to nought the stretch is moved IN by what it lacks
        base = np.where(u < 0, room, WAVE) * u; wv = np.rint(np.where((push > 0) & u.any(), push + np.maximum(base, 0), base)).astype(int); grow = GROW * u * over / OVER      # a foot of next to nought is moved in by what it lacks AND by the wave's reach in: it swings as the others do, and does not lie straight at WAVE_KEEP
        at = t - wv[None, :]; ok = (at >= 0) & (at < rows_across)
        new = np.where(ok[..., None], new0[np.clip(at, 0, rows_across - 1), cols], 0)        # the stretch's own px, each row of the take moved across the line
        lum = new[..., :3] @ LUM
        light = np.clip(lum / (2 * max(float(np.median(lum[new[..., 3] > 0])), 1.0)), 0, 1)
        light = np.asarray(Image.fromarray((light * 255).astype(np.uint8)).filter(ImageFilter.BoxBlur(SOFT))).astype(np.float32) / 255     # whole leaves, no single px
        ramp = np.clip((t - (depth - over) + grow[None, :]) / over, 0, 1)      # 0 where the leaves begin (`over` px past the line, and by the wave more or less), 1 from the line on
        w = (t >= depth) | ((ramp + RAG * (light - 0.5) > 0.5) & (new[..., 3] >= 255))   # inside the line all is thrown away; past the line a px is laid only where the laid stretch is solid: the run loses none
        return new, w, wv

    reach_of = lambda px: np.where((px[depth:, :, 3] > 0).any(0), px.shape[0] - depth - np.argmax((px[depth:, :, 3] > 0)[::-1], 0), 0)     # how far inside the line a foot reaches, a row of the take

    used = {k: np.zeros(n, bool) for k in blocks}
    laid = {k: [] for k in blocks}

    def lay(k, s0, s1, start, end, to_the_end):
        """Lay over [start, end) of strip k: the left join within JOIN before `start`; the right one within JOIN
        after `end`, or, if not `to_the_end`, none (the next part of a long stretch meets this one)."""
        tail = JOIN if to_the_end else 0
        best = None
        for dk in sorted(blocks):
            for d in range(-(start - JOIN), n - (end + tail) + 1):
                if busy[dk][start - JOIN + d:end + tail + d].any(): continue
                da = np.abs(now[k][start - JOIN:start + 1] - reach[dk][start - JOIN + d:start + 1 + d])
                ja = int(np.argmin(da[::-1])); cost = int(da[::-1][ja]); jb = 0            # the join nearest the stretch
                if to_the_end:
                    db = np.abs(now[k][end - 1:end + JOIN] - reach[dk][end - 1 + d:end + JOIN + d]); jb = int(np.argmin(db)); cost += int(db[jb])
                a0, a1 = start - ja + d, end + jb + d                      # the rows of the strip whose leaves would be laid
                gap = min(int(np.argmax(shut[dk][a0::-1])), int(np.argmax(shut[dk][a1 - 1:])))     # how far from the nearer end of its free, unlaid stretch: a snug place leaves the rest whole
                bare = max((len(r) for r in ''.join('x' if v else ' ' for v in reach[dk][a0:a1] < WAVE_KEEP).split()), default=0)      # the longest stretch of it with next to no foot
                cost = (max(cost - NEAR, 0) + max(bare - BARE, 0) + (TWIN if used[dk][a0:a1].any() else 0), int(bloom[dk][a0:a1].sum()) // BLOOM, cost, gap)     # a px of bare foot past BARE counts as a px of difference at the joins
                if best is None or cost < best[0]: best = (cost, dk, d, start - ja, end + jb)
        assert best is not None, ('no stretch free of roots is as long as this one', k, start, end)
        cost, dk, d, jl, jr = best
        used[dk][jl + d:jr + d] = True; shut[dk][jl + d:jr + d] = True
        new0 = src[dk][:, jl + d:jr + d]; old = blocks[k][:, jl:jr]
        t = np.arange(rows_across)[:, None]; cols = np.arange(jr - jl)[None, :]

        u = wave_of(new0)
        _, w_flat, _ = moved(new0, np.zeros(jr - jl)); new, w, wv = moved(new0, u)
        begin = lambda q: depth - np.argmax(q, 0)                     # how far past the line the laid leaves begin
        ends = lambda q, px: np.where((px[depth:, :, 3] > 0).any(0), px.shape[0] - depth - np.argmax((px[depth:, :, 3] > 0)[::-1], 0), 0)     # how far inside the line they reach
        straight = {'where_the_leaves_begin': {'without_the_wave': longest_straight(begin(w_flat)), 'with_it': longest_straight(begin(w))},
                    'where_they_end_on_the_ground': {'without_the_wave': longest_straight(ends(w_flat, new0)), 'with_it': longest_straight(ends(w, new))}}
        assert straight['where_the_leaves_begin']['with_it'] <= one_L, ('a straight edge of the laid leaves runs longer than one L', k, s0, s1, straight, one_L)
        # the shade: the leaves' own, the darker quarter of what is laid past the line
        leaf = new[:depth][w[:depth]]; ll = leaf[:, :3] @ LUM; shade = np.median(leaf[ll <= np.percentile(ll, 25)][:, :3], 0)
        far = ndimage.distance_transform_edt(~w)
        by = (smooth(1 - far / SHADE) * SHADE_BY).astype(np.float32) * (~w) * (t < depth) * (old[..., 3] > 0) * ((old[..., :3] @ LUM) > float(shade @ LUM))
        shaded = old.copy(); shaded[..., :3] = old[..., :3] * (1 - by[..., None]) + shade.astype(np.float32) * by[..., None]
        out = np.where(w[..., None], new, shaded)
        # no square step at a join: the laid foot reaches no farther inside the line than its neighbour does at the join and one px more for each px along the run from it
        c = np.arange(jr - jl); far_l = int(now[k][max(jl - JOIN // 2, 0):jl].max()) if jl > 0 else rows_across; far_r = int(now[k][jr:jr + JOIN // 2].max()) if jr < n else rows_across
        most = np.minimum(far_l + NEAR + c, far_r + NEAR + (jr - jl - 1 - c))
        over = (t >= depth + most[None, :]) & (out[..., 3] > 0)
        out[over] = 0
        blocks[k][:, jl:jr] = out
        now[k][jl:jr] = np.minimum(np.clip(reach[dk][jl + d:jr + d] + wv, 0, None), most)
        laid[k].append({'rows_of_the_take': [s0, s1], 'laid_from_to': [jl + x0, jr + x0], 'the_leaves_are_those_of': dk, 'of_its_rows': [jl + d + x0, jr + d + x0],
                        'the_feet_differ_at_the_joins_px': cost[2], 'violet_px_laid_with_them': int(bloom[dk][jl + d:jr + d].sum()), 'laid_once_before': cost[0] >= TWIN, 'its_longest_stretch_with_next_to_no_foot_px': int(max((len(r) for r in ''.join('x' if v else ' ' for v in reach[dk][jl + d:jr + d] < WAVE_KEEP).split()), default=0)), 'px_cut_at_its_joins_so_that_the_foot_takes_no_square_step': int(over.sum()),
                        'the_wave_px': [int(wv.min()), int(wv.max())], 'steepest_step_of_the_wave_px_a_row': int(np.abs(np.diff(wv)).max()), 'rows_to_a_step': round(len(wv) / max(int(np.abs(np.diff(wv)).sum()), 1), 1), 'longest_straight_edge_px': straight,
                        'px_shaded': int((by > 0.02).sum()), 'the_shade': [int(round(float(c))) for c in shade]})

    now = {k: v.copy() for k, v in reach.items()}       # how far the foot reaches as it is laid so far
    shut = {k: np.concatenate([[True], busy[k][1:-1], [True]]) for k in blocks}     # a row that is a drop's, laid already, or the strip's end
    source = {k: v.copy() for k, v in shut.items()}                                   # a row that is a drop's or the strip's end, whatever is laid after
    # violet flowers in the band that would be laid, a row of the take: a stretch with fewer is laid first, so that no flower stands twice
    band = {k: v[depth - OVER:] for k, v in src.items()}
    bloom = {k: ((v[..., 2] > v[..., 1] + 25) & (v[..., 0] > v[..., 1] + 8) & (v[..., 3] > 0)).sum(0) for k, v in band.items()}
    for k, (s0, s1) in sorted(((k, st) for k in drop for st in drop[k]), key=lambda e: e[1][0] - e[1][1]):       # the longest first
            lo, hi = s0 - x0, s1 - x0
            assert lo - JOIN >= 0 and hi + JOIN <= n and not dropped[k][lo - JOIN:lo].any() and not dropped[k][hi:hi + JOIN].any(), (k, s0, s1, 'two stretches stand nearer than JOIN')
            parts = 1
            free = max(len(run) for q in blocks for run in ''.join('x' if v else ' ' for v in (source[q] if twice else shut[q])).split('x'))     # the longest stretch free of every drop and not yet laid (`twice`: laid before or not)
            while (hi - lo) / parts + 2 * JOIN > free: parts += 1          # a stretch longer than any such is laid in parts, one meeting the next
            at = lo
            for i in range(parts):
                end = hi if i == parts - 1 else lo + round((hi - lo) * (i + 1) / parts) + JOIN
                lay(k, s0, s1, at, end, i == parts - 1); at = end
    # THE WAVE ON THE WHOLE FOOT (the lead's ruling of Dec 6, 2026, 7:06 AM MT: "the wave on the WHOLE foot, the take's
    # own stretches too, before any take of leaves alone"): every stretch of a strip that is neither laid nor shut
    # is laid ON ITSELF, each row of the take moved across the line by its own leaves' wave (nought at its two
    # ends, so it meets its neighbours as it did); no root lies there, so nothing is shaded.
    own = {k: [] for k in blocks}; whole = {}; deepest = {k: int(reach_of(v).max()) for k, v in blocks.items()}
    for k in sorted(blocks):
        free = np.ones(n, bool)
        for l in laid[k]: free[l['laid_from_to'][0] - x0:l['laid_from_to'][1] - x0] = False
        for (s0, s1) in (shut_rows or {}).get(k, ()): free[s0 - x0:s1 - x0] = False
        at = None
        for i, v in enumerate(list(free) + [False]):
            if v and at is None: at = i
            if not v and at is not None:
                a0, a1 = at, i; at = None
                if a1 - a0 < OWN_FROM: own[k].append({'rows_of_the_take': [a0 + x0, a1 + x0], 'waved': False}); continue
                new0 = blocks[k][:, a0:a1].copy()
                new, w, wv = moved(new0, wave_of(new0), OWN_OVER)
                out = np.where(w[..., None], new, new0); out[depth + deepest[k]:] = 0        # the wave carries no foot farther inside the line than the strip's deepest reached before it
                blocks[k][:, a0:a1] = out
                own[k].append({'rows_of_the_take': [a0 + x0, a1 + x0], 'waved': True, 'the_wave_px': [int(wv.min()), int(wv.max())], 'steepest_step_of_the_wave_px_a_row': int(np.abs(np.diff(wv)).max()),
                               'longest_straight_stretch_of_its_outline_px': {'before': longest_straight(reach_of(new0)), 'after': longest_straight(reach_of(blocks[k][:, a0:a1]))}})
        whole[k] = {'as_the_take_gives_it': longest_straight(reach[k]), 'as_cut': longest_straight(reach_of(blocks[k])),
                    'share_of_its_rows_laid_or_waved': round(1 - sum(o['rows_of_the_take'][1] - o['rows_of_the_take'][0] for o in own[k] if not o['waved']) / n - sum(s1 - s0 for (s0, s1) in (shut_rows or {}).get(k, ())) / n, 4)}
        assert whole[k]['as_cut'] <= one_L, ('a straight stretch of the whole foot\'s outline runs longer than one L', k, whole[k], one_L)
    return laid, own, whole


def cut_take(src, prefix, turned, cut, dark=None, names=None, top_share=TOP_SHARE, soft_out=False, drop=None, gains=None, mirror=False, shut=None, twice=False):
    """One take of strips into runs and feet. `turned`: the strips stand upright (a side run): the take is read with
    its columns as rows, so that `top` is the wood's side and the line lies toward the ground, and the pieces are
    written turned back. For a side in the game's own view: `soft_out` (the tool's haze, px under SOLID_FROM, left
    out), `drop` (lay_leaves), `gains` (a figure a channel on every px; the side's are one figure), `top_share` (how much of the depth goes
    into the dark). `mirror`: the wood stands to the take's RIGHT (the right side): the take is read left to right
    turned about, so that all below holds as for the left side, and the pieces are written turned back; the strips
    keep the names of the take's own order, and `rows_of_the_take`, `top` and `line` count from the take's right edge."""
    names = names or NAMES
    if mirror: names = tuple(names)[::-1]
    raw = open(os.path.join(HERE, src), 'rb').read()
    im = Image.open(os.path.join(HERE, src)); assert im.mode == 'RGBA', im.mode
    a = np.asarray(im).copy()
    if soft_out: a[a[..., 3] < SOLID_FROM] = 0
    if mirror: a = a[:, ::-1].copy()
    if turned: a = a.transpose(1, 0, 2).copy()
    solid = a[..., 3] >= SOLID_FROM
    on = solid.mean(1) > ROW_ON
    strips = []; s = None
    for y, v in enumerate(list(on) + [False]):
        if v and s is None: s = y
        if not v and s is not None: strips.append((s, y)); s = None
    assert len(strips) == len(names), strips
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
    ramp = smooth(1 - np.arange(depth) / (top_share * depth))[:, None, None]     # 1 at the wood's edge, 0 from top_share on
    turn = (lambda q: q.transpose(1, 0, 2)) if turned else (lambda q: q)
    back = (lambda q: turn(q)[:, ::-1]) if mirror else turn
    out = {'source': {'file': f'assets-src/walls-la2/{src}', 'sha256': hashlib.sha256(raw).hexdigest(), 'px': list(im.size)}, 'turned': turned, 'mirrored': mirror,
           'columns_of_the_take': [x0, x1], 'the_run': {'depth_px': depth, 'depth_L': round(depth / cut, 4), 'length_px': x1 - x0, 'length_L': round((x1 - x0) / cut, 4)},
           'the_dark': [int(round(c)) for c in dark], 'the_takes_own_dark': [int(round(c)) for c in own], 'pieces': []}
    laid, own, whole = {}, {}, {}
    if drop:
        deep = max(r['foot_to'] - r['line'] for r in read) + WAVE       # room for the wave
        a = a.astype(np.float32); a[..., 3] = np.where(a[..., 3] >= SOLID_FROM, 255, a[..., 3])
        blocks = {name: a[r['line'] - depth:r['line'] + deep, x0:x1].copy() for name, r in zip(names, read)}
        laid, own, whole = lay_leaves(blocks, depth, x0, drop, cut, shut, twice)
        for name, r in zip(names, read):
            block = blocks[name]
            if gains is not None: block[..., :3] = np.clip(block[..., :3] * np.asarray(gains, dtype=np.float32), 0, 255)
            r['foot_to'] = r['line'] + int(np.nonzero((block[depth:, :, 3] > 0).any(1))[0].max()) + 1
            a[r['line'] - depth:r['line'] + deep, x0:x1] = block
    for name, r in zip(names, read):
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
        out['pieces'].append({'name': name, **r, 'run': fr, 'foot': ff, **({'the_leaves_laid': laid[name], 'its_own_stretches': own[name], 'longest_straight_stretch_of_the_whole_foots_outline_px': whole[name]} if name in laid else {}),
                              'the_runs_lowest_row_share_solid': round(on_line, 4), 'the_runs_px_share_solid': round(float((run[..., 3] == 255).mean()), 4),
                              'foot_depth_px': int(foot.shape[0]), 'foot_depth_L': round(foot.shape[0] / cut, 4), 'foot_solid_reach_L': round((int(reach.max()) + 1) / cut, 4),
                              'foot_px_share_solid': round(float((foot[..., 3] == 255).mean()), 4),
                              'sha256': {fr: hashlib.sha256(open(os.path.join(HERE, fr), 'rb').read()).hexdigest(), ff: hashlib.sha256(open(os.path.join(HERE, ff), 'rb').read()).hexdigest()}})
        assert on_line >= FULL, (name, on_line)
    return out


def bark_as_cut(d, boxes, turned):
    """The median colour and lightness of the bark AS CUT: the take's `boxes` read back from the written runs of `d`."""
    px = []; wide = d['source']['px'][0]
    for (x0, y0, x1, y1) in boxes:
        if d.get('mirrored'): x0, x1 = wide - x1, wide - x0
        across, along = ((x0, x1), (y0, y1)) if turned else ((y0, y1), (x0, x1))        # across the strip, and along it
        p = next(p for p in d['pieces'] if p['rows_of_the_take'][0] <= across[0] < p['rows_of_the_take'][1])
        top = p['line'] - d['the_run']['depth_px']; c0 = d['columns_of_the_take'][0]
        run = np.asarray(Image.open(os.path.join(HERE, p['run'])))
        if d.get('mirrored'): run = run[:, ::-1]
        if turned: run = run.transpose(1, 0, 2)
        q = run[max(across[0] - top, 0):max(across[1] - top, 0), along[0] - c0:along[1] - c0].reshape(-1, 4)
        px.append(q[q[:, 3] == 255][:, :3].astype(float))
    px = np.concatenate(px)
    return {'px': int(len(px)), 'median': [round(float(v), 1) for v in np.median(px, 0)], 'median_lightness': round(float(np.median(px @ [0.299, 0.587, 0.114])), 1)}


def run_as_cut(d):
    """The mean lightness of a side's runs AS CUT: every solid px of the written runs, the dark they go into too."""
    px = [a[a[..., 3] >= SOLID_FROM][:, :3].astype(float) for a in (np.asarray(Image.open(os.path.join(HERE, p['run']))) for p in d['pieces'])]
    px = np.concatenate(px)
    return {'px': int(len(px)), 'mean_lightness': round(float((px @ [0.299, 0.587, 0.114]).mean()), 2)}


def side_of(src, prefix, key, cut, top, drop=None, shut=None, mirror=False, as_light_as=None, twice=False):
    """A side in the game's own view: cut, its foot leaves alone, its bark the upper run's AS CUT.
    `as_light_as` (ruling of 7:06 AM MT, the right side): another side, cut already. The one figure is then not the
    one that gives this side's bark the upper run's lightness but the one that gives ITS RUNS AS CUT, every solid px
    of them, the mean lightness of that side's runs as cut (within LIGHT_NEAR of 255), so that the two walls of one
    window do not differ; still one figure for the three channels, the colour kept. What its bark then differs from
    the upper run's by is written, not asserted."""
    names = tuple(sorted(SIDE_DROP if drop is None else drop))
    # read once as it comes, for the line and the depth alone: the side is lit as deep as the upper run is, the rest of it goes into the dark
    plain = cut_take(src, prefix, True, cut, top['the_dark'], names=names, soft_out=True, mirror=mirror)
    here = plain['the_run']['depth_px']
    share = round(1 - (1 - TOP_SHARE) * top['the_run']['depth_px'] / here, 4)
    up, own = bark_of(SRC, BARK['upper']), bark_of(src, BARK[key])
    up_cut = bark_as_cut(top, BARK['upper'], False)
    # ONE figure for the three channels (darker, the colour kept: a figure a channel made the bark the upper run's and the leaves, most of the side, warmer than the upper run's):
    # the one with which this take's bark, gone into the dark as the cut takes it, has the upper run's median lightness as cut
    a = np.asarray(Image.open(os.path.join(HERE, src))).astype(float); dark = np.asarray(top['the_dark'], dtype=float)
    if mirror: a = a[:, ::-1]
    px, w = [], []
    for (x0, y0, x1, y1) in BARK[key]:
        if mirror: x0, x1 = a.shape[1] - x1, a.shape[1] - x0
        p = next(p for p in plain['pieces'] if p['rows_of_the_take'][0] <= x0 < p['rows_of_the_take'][1])
        for x in range(x0, x1):
            row = x - (p['line'] - here)                 # 0 at the wood's edge
            if not 0 <= row < here: continue
            q = a[y0:y1, x]; q = q[q[:, 3] >= SOLID_FROM][:, :3]
            px.append(q); w.append(np.full(len(q), float(smooth(1 - row / (share * here)))))
    px, w = np.concatenate(px), np.concatenate(w)
    light = np.asarray([0.299, 0.587, 0.114])
    lo, hi = 0.25, 2.0
    for _ in range(40):
        mid = (lo + hi) / 2
        if np.median((np.clip(px * mid, 0, 255) * (1 - w[:, None]) + dark * w[:, None]) @ light) < up_cut['median_lightness']: lo = mid
        else: hi = mid
    gain = round((lo + hi) / 2, 4); gains = [gain] * 3
    before_cut = bark_as_cut(cut_take(src, prefix, True, cut, top['the_dark'], names=names, top_share=share, soft_out=True, mirror=mirror), BARK[key], True)
    side = cut_take(src, prefix, True, cut, top['the_dark'], names=names, top_share=share, soft_out=True, drop=SIDE_DROP if drop is None else drop, gains=gains, mirror=mirror, shut=shut, twice=twice)
    by_bark = {'one_figure': gain, 'its_bark_as_cut': bark_as_cut(side, BARK[key], True), 'its_runs_as_cut': run_as_cut(side)}
    if as_light_as is not None:
        want = run_as_cut(as_light_as)['mean_lightness']
        assert by_bark['its_runs_as_cut']['mean_lightness'] < want, ('this side is no darker than the other by its bark\'s figure', by_bark, want)
        lo, hi = gain, 2.0
        for _ in range(LIGHT_STEPS):
            mid = round((lo + hi) / 2, 4)
            side = cut_take(src, prefix, True, cut, top['the_dark'], names=names, top_share=share, soft_out=True, drop=SIDE_DROP if drop is None else drop, gains=[mid] * 3, mirror=mirror, shut=shut, twice=twice)
            if run_as_cut(side)['mean_lightness'] < want: lo = mid
            else: hi = mid
            if abs(run_as_cut(side)['mean_lightness'] - want) <= LIGHT_NEAR / 4: break
        gain = mid; gains = [gain] * 3
        got = run_as_cut(side)
        assert abs(got['mean_lightness'] - want) <= LIGHT_NEAR, ('the side\'s runs as cut are not as light as the other side\'s', got, want)
    after_cut = bark_as_cut(side, BARK[key], True)
    if as_light_as is not None:
        side['as_light_as_the_other_side'] = {'the_other_sides_runs_as_cut': run_as_cut(as_light_as), 'by_the_figure_of_its_bark': by_bark, 'its_runs_as_cut_now': run_as_cut(side), 'one_figure_now': gain,
                                              'its_bark_as_cut_now_less_the_upper_runs_lightness': round(after_cut['median_lightness'] - up_cut['median_lightness'], 1)}
    assert as_light_as is not None or abs(up_cut['median_lightness'] - after_cut['median_lightness']) <= BARK_NEAR < abs(up_cut['median_lightness'] - before_cut['median_lightness']), ('the side\'s bark as cut is not as dark as the upper run\'s', up_cut, before_cut, after_cut)
    side['the_bark'] = {'as_the_tool_gave_it': {'the_upper_takes': up, 'this_takes': own},
                        'as_cut': {'the_upper_runs': up_cut, 'this_before_the_figures': before_cut, 'this_after': after_cut},
                        'one_figure_on_every_px': gain, 'this_after_less_the_upper_runs_a_channel': [round(v - u, 1) for u, v in zip(up_cut['median'], after_cut['median'])],
                        'into_the_dark_over_this_share_of_the_depth': share, 'the_upper_runs_share': TOP_SHARE,
                        'lit_depth_L': {'upper': round((1 - TOP_SHARE) * top['the_run']['depth_px'] / cut, 4), 'this_before': round((1 - TOP_SHARE) * here / cut, 4), 'this_after': round((1 - share) * here / cut, 4)}}
    return side


def main():
    cut = cut_px()
    top = cut_take(SRC, 'run_top', False, cut)
    left = cut_take(SRC_LEFT, 'run_left', True, cut, top['the_dark'])     # one dark for the whole rim: the upper run's
    side = side_of(SRC_SIDE, 'run_side_left', 'side_left', cut, top)
    right = side_of(SRC_RIGHT, 'run_side_right', 'side_right', cut, top, drop=RIGHT_DROP, shut=RIGHT_SHUT, mirror=True, as_light_as=side)
    out = {'made': 'python3 assets-src/walls-la2/make.py', 'px_to_one_L': cut,
           'picks': {'SOLID_FROM': SOLID_FROM, 'ROW_ON': ROW_ON, 'FULL': FULL, 'END_IN': END_IN, 'TOP_SHARE': TOP_SHARE, 'TOP_ROWS': TOP_ROWS, 'PX_AS_CUT': True,
                     'SIDE_DROP': {k: [list(v) for v in d] for k, d in SIDE_DROP.items()}, 'RIGHT_DROP': {k: [list(v) for v in d] for k, d in RIGHT_DROP.items()}, 'RIGHT_SHUT': {k: [list(v) for v in d] for k, d in RIGHT_SHUT.items()},
                     'OWN_FROM': OWN_FROM, 'OWN_OVER': OWN_OVER, 'LIGHT_NEAR': LIGHT_NEAR, 'LIGHT_STEPS': LIGHT_STEPS, 'WAVE': WAVE, 'WAVE_KEEP': WAVE_KEEP, 'BARE': BARE, 'WAVE_SOFT': WAVE_SOFT, 'WAVE_LONG': WAVE_LONG, 'WAVE_FULL': WAVE_FULL, 'GROW': GROW, 'EDGE_SOFT': EDGE_SOFT, 'STRAIGHT': STRAIGHT, 'SHADE': SHADE, 'SHADE_BY': SHADE_BY, 'OVER': OVER, 'JOIN': JOIN, 'RAG': RAG, 'SOFT': SOFT, 'NEAR': NEAR, 'BLOOM': BLOOM, 'TWIN': TWIN, 'BARK_NEAR': BARK_NEAR, 'BARK': {k: [list(v) for v in d] for k, d in BARK.items()}},
           **top, 'left': left, 'side_left': side, 'side_right': right}
    json.dump(out, open(os.path.join(HERE, 'make.json'), 'w'), indent=1)
    print('THE LEFT SIDE, ITS BARK', json.dumps(side['the_bark']))
    print('THE RIGHT SIDE, ITS BARK', json.dumps(right['the_bark']))
    for what, o in (('THE UPPER RUN', top), ('THE LEFT RUN', left), ('THE LEFT SIDE', side), ('THE RIGHT SIDE', right)):
        print(what, json.dumps({k: v for k, v in o.items() if k != 'pieces'}))
        for p in o['pieces']:
            for l in p.get('the_leaves_laid', ()): print('   laid', l['rows_of_the_take'], 'from', l['the_leaves_are_those_of'], l['of_its_rows'], 'wave', l['the_wave_px'], l['rows_to_a_step'], 'straight', [list(v.values()) for v in l['longest_straight_edge_px'].values()], 'shaded', l['px_shaded'], 'twice' if l['laid_once_before'] else '')
            print({k: p[k] for k in ('name', 'top', 'line', 'foot_to', 'the_runs_lowest_row_share_solid', 'foot_depth_L', 'foot_solid_reach_L', 'foot_px_share_solid')})


if __name__ == '__main__':
    main()
