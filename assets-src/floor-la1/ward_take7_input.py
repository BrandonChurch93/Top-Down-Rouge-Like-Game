#!/usr/bin/env python3
"""The first picture passed in with THE WARD'S TAKE 7 (the ward alone, its slabs asked small), written by script.
Nothing painted here.

Row O1565, fault (10), the lord's ward of flagstones (the lead's kp129 (b) of Dec 13, 2026: the ward is the floors
builder's, a working look, 12 takes a piece; his fb105 (3) and (4)). A WORKING LOOK ONLY: nothing of it goes into a
pack, no key and no file of src before the look sample is approved.

  python3 -B assets-src/floor-la1/ward_take7_input.py

WHY. Laid in the ring (the seventh sheet), a slab of take 6 is as wide as the knight on his horse; the slabs of the
approved path are far smaller (the lead's fb106 of Dec 13, 2026, 10:09 AM MT: "THE SCALE first"), and take 6's cross
joints lie steeper than the path's (floor reader 2's fault (h) on that sheet). Takes 2 to 6 were each handed a picture
with large slabs and gave large slabs back. So this script hands the tool take 6 brought small and sheared: its two
families of seams are measured, the approved path's two are measured in the approved cut, and take 6 is mapped so that
its seams lie as the path's and a slab is about as many px across as a slab of the path is in the approved picture;
the plate is filled with copies of it. The picture it writes is a picture shown to the tool, NOT a picture of the
game: it repeats, its copies meet in plain breaks, and it is never laid in a view and never cut.

NO COLOUR IS TURNED. The faces of the approved path's slabs and take 6's measure the same tan (my probe of Dec 13,
2026, STATED in the recipe's section of the seventh sheet); the script writes both means into its record.

It writes two files into assets-src/floor-la1/prompts/ and nothing else, and takes nothing out:
  1. take 6 brought small, sheared and laid over the plate, a JPEG;
  2. a record of it, with its sums and what was measured.
It refuses to write over a file that stands.

Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.
"""
import hashlib, io, json, os, sys

import numpy as np
import PIL
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
sys.dont_write_bytecode = True

TAKE = 'original/ward_look_t6.png'          # the ward's take 6, bytes untouched (the seventh sheet's)
TAKES_RECORD = 'prompts/ward take 6.json'   # its record: the take's sha256 and the approved cut's are read from it, not typed
SEED = 20261202                             # the build's one seed; it spreads each seam px over its own square, no more
# PICK 1 (mine, a working pick, read by floor reader 2; undo: another box): where in the approved cut the path's slabs
# lie clear of the bridge and the wall, as left, top, right, bottom in px of the cut. Seen by me in the cut at five
# times its px. Not a number of the game: where a picture is measured.
PATH_BOX = (290, 130, 520, 240)
# PICK 2 (mine, a working pick; undo: another sieve): a px is a seam where it is darker by DARKER of 255 than the mean
# of the square of px round it, BREADTH px wide (61 on the take, where a slab is about 76 px across; 15 on the cut,
# where one is about 20); the slants are tried STEP degrees apart, each family in its own SPAN of degrees clockwise from
# level: the seams that fall to the right from 8 to 82, those that rise from 98 to 172, clear of level and of upright,
# where the breaks between the copies lie in the picture this script writes. Not numbers of the game: how a picture is
# measured.
DARKER, BREADTH_TAKE, BREADTH_CUT, STEP, SPANS = 10, 61, 15, 0.5, ((8, 82), (98, 172))
# PICK 3 (mine, a working pick; undo: other figures, or 1 and 1 for the take at its own size): how many times smaller
# the take is brought, ALONG the seams that fall to the right and ALONG those that rise. By my probe of the seams'
# rhythm (STATED, held by no test) a slab of take 6 is about 76 px of the plate across its long seams and about 131
# across its cross joints; a slab of the approved path about 15 to 24 px of the approved picture both ways. 4 and 6
# bring take 6's to about 19 and 22. Not numbers of the game: a picture shown to the tool.
SMALLER_ALONG_FALL, SMALLER_ALONG_RISE = 4, 6
# PICK 4 (mine, a working pick; undo: 1, no such step): before it is brought small, each px of the take becomes the
# darkest of the square of px round it, this many px wide, so that the dark joints (a few px wide on the take) are not
# lost when 24 px become one. It darkens the picture as a whole; the record says by how much.
DARKEST_OF_PX = 5
# PICK 5 (mine, a working pick; undo: another count, a PNG): each px of the picture is the mean of FINE x FINE px of
# the take; a JPEG of this quality, as the first picture of take 5 (ward_take5_input.py, PICK 2).
FINE, QUALITY = 4, 95
OUT = os.path.join(HERE, 'prompts')
N_LAID = 'ward take 7 input take 6 small and sheared - {w}x{h}.jpg'
N_REC = 'ward take 7 input.json'


def sha(b): return hashlib.sha256(b).hexdigest()


def seams(rgb, breadth):
    """The px that are darker than the mean of their neighbourhood: the gaps between slabs."""
    g = Image.fromarray(np.clip(rgb.mean(axis=2) + .5, 0, 255).astype(np.uint8))
    return np.asarray(g).astype(np.float64) < np.asarray(g.filter(ImageFilter.BoxBlur(breadth // 2))).astype(np.float64) - DARKER


def lie(mask):
    """The two slants on which the seams lie, in degrees clockwise from level on the screen (y runs down): first the
    one that falls to the right, then the one that rises to the right (told as 180 less its rise). For each slant the
    seam px inside the widest round of the picture are counted in lanes one px wide that run along it; the slant on
    which the lanes differ most is the seams' own."""
    rng = np.random.default_rng(SEED)
    ys, xs = np.nonzero(mask)
    ys = ys - mask.shape[0] / 2 + rng.uniform(-.5, .5, len(ys)); xs = xs - mask.shape[1] / 2 + rng.uniform(-.5, .5, len(xs))
    r = min(mask.shape) / 2; keep = xs * xs + ys * ys < r * r; xs, ys = xs[keep], ys[keep]
    out = []
    for lo, hi in SPANS:
        best = None
        for th in np.arange(lo, hi, STEP):
            p = -xs * np.sin(np.radians(th)) + ys * np.cos(np.radians(th))
            h, e = np.histogram(p, bins=int(2 * r), range=(-r, r)); c = (e[:-1] + e[1:]) / 2
            chord = 2 * np.sqrt(np.maximum(r * r - c * c, 1)); ok = chord > r
            v = float((h[ok] / chord[ok]).var())
            if best is None or v > best[1]: best = (float(th), v)
        assert lo < best[0] < hi - STEP, ('the slant found lies at the edge of what was tried', best[0])
        out.append(best[0])
    return out


def unit(deg): return np.array([np.cos(np.radians(deg)), np.sin(np.radians(deg))])


def laid(take, t_lie, p_lie):
    """The take brought small and sheared, so that its two slants become the path's, and laid as often as fills a
    picture of the take's own size, the take's middle on the picture's middle."""
    h, w = take.shape[:2]
    t = np.array([unit(t_lie[0]), unit(t_lie[1])]).T; p = np.array([unit(p_lie[0]), unit(p_lie[1])]).T
    a = p @ np.diag([1 / SMALLER_ALONG_FALL, 1 / SMALLER_ALONG_RISE]) @ np.linalg.inv(t); back = np.linalg.inv(a)
    acc = np.zeros((h, w, 3)); ys, xs = np.mgrid[0:h, 0:w].astype(np.float64)
    for i in range(FINE):
        for j in range(FINE):
            ox = xs + (j + .5) / FINE - w / 2; oy = ys + (i + .5) / FINE - h / 2
            u = back[0, 0] * ox + back[0, 1] * oy + w / 2; v = back[1, 0] * ox + back[1, 1] * oy + h / 2
            acc += take[np.floor(v).astype(np.int64) % h, np.floor(u).astype(np.int64) % w]
    return np.clip(acc / (FINE * FINE) + .5, 0, 255).astype(np.uint8), a


def main():
    tr = json.load(open(os.path.join(HERE, TAKES_RECORD), encoding='utf-8'))
    assert tr['file'] == TAKE, (tr['file'], TAKE)
    raw = open(os.path.join(HERE, TAKE), 'rb').read()
    assert sha(raw) == tr['sha256'] and len(raw) == tr['bytes'], 'take 6 on disk is not the take its record names'
    cut = tr['passed_in'][1]; cut_raw = open(os.path.join(HERE, cut['file']), 'rb').read()
    assert 'approved' in cut['file'] and sha(cut_raw) == cut['sha256'], 'the approved cut on disk is not the cut the record names'
    take = Image.open(io.BytesIO(raw)); mode = take.mode; take = take.convert('RGB')
    appr = np.asarray(Image.open(io.BytesIO(cut_raw)).convert('RGB')).astype(np.float64)
    x0, y0, x1, y1 = PATH_BOX; assert 0 <= x0 < x1 <= appr.shape[1] and 0 <= y0 < y1 <= appr.shape[0]
    a = np.asarray(take).astype(np.float64)
    t_lie = lie(seams(a, BREADTH_TAKE)); p_lie = lie(seams(appr[y0:y1, x0:x1], BREADTH_CUT))
    assert t_lie == lie(seams(a, BREADTH_TAKE)), 'the measure does not give the same slants twice'
    dark = np.asarray(take.filter(ImageFilter.MinFilter(size=DARKEST_OF_PX))).astype(np.float64)
    out, m = laid(dark, t_lie, p_lie)
    assert out.shape == a.shape and (laid(dark, t_lie, p_lie)[0] == out).all(), 'the map does not give the same px twice'
    o_lie = lie(seams(out.astype(np.float64), BREADTH_CUT))
    b_laid = io.BytesIO(); Image.fromarray(out).save(b_laid, 'JPEG', quality=QUALITY, subsampling=0); b_laid = b_laid.getvalue()
    n_laid = N_LAID.format(w=out.shape[1], h=out.shape[0])
    mean = lambda v: [round(float(c), 1) for c in v.reshape(-1, 3).mean(axis=0)]
    record = {'what': "the first picture passed in with the ward's take 7: take 6 brought small and sheared by script and laid over the plate, a picture shown to the tool, not a picture of the game",
              'row': 'O1565, fault (10)',
              'first': {'file': n_laid, 'bytes': len(b_laid), 'sha256': sha(b_laid), 'px': [out.shape[1], out.shape[0]], 'jpeg_quality': QUALITY,
                        'made_of': 'assets-src/floor-la1/' + TAKE, 'its_sha256': tr['sha256'], 'its_mode_as_given': mode,
                        'by': (f'the take as RGB; PIL.ImageFilter.MinFilter(size={DARKEST_OF_PX}); then one linear map of the plane about the middle (the_map: a px of the take at x, y from the middle goes to the_map times (x, y)), '
                               f'the take repeated to fill the picture, each px the mean of {FINE} x {FINE} px of the take; no colour turned'),
                        'pillow': PIL.__version__, 'numpy': np.__version__,
                        'slants_in_degrees_clockwise_from_level_falling_then_rising': {'of_the_take': t_lie, 'of_the_approved_path': p_lie, 'of_this_picture_written_not_asserted': o_lie},
                        'the_map': [[round(float(v), 6) for v in row] for row in m],
                        'smaller_along_the_falling_seams': SMALLER_ALONG_FALL, 'smaller_along_the_rising_seams': SMALLER_ALONG_RISE,
                        'mean_colour_of_the_take': mean(a), 'mean_colour_of_the_take_after_the_darkest_of': mean(dark), 'mean_colour_of_this_picture': mean(out.astype(np.float64))},
              'measured_in': {'file': cut['file'], 'sha256': cut['sha256'], 'box_left_top_right_bottom': list(PATH_BOX),
                              'mean_colour_of_the_box': mean(appr[y0:y1, x0:x1])},
              'picks': {'1': f'the path is measured in the box {list(PATH_BOX)} of the approved cut',
                        '2': f'a seam px is darker by {DARKER} of 255 than the mean of {BREADTH_TAKE} px round it on the take, of {BREADTH_CUT} px on the cut and on this picture; slants tried {STEP} degrees apart',
                        '3': f'{SMALLER_ALONG_FALL} times smaller along the falling seams, {SMALLER_ALONG_RISE} times along the rising',
                        '4': f'the darkest of {DARKEST_OF_PX} px before it is brought small', '5': f'the mean of {FINE} x {FINE} px; a JPEG of quality {QUALITY}'}}
    b_rec = (json.dumps(record, indent=1) + '\n').encode()
    for n in (n_laid, N_REC):
        assert not os.path.exists(os.path.join(OUT, n)), ('a file stands and is not written over', n)
    for n, b in ((n_laid, b_laid), (N_REC, b_rec)):
        with open(os.path.join(OUT, n), 'wb') as fh: fh.write(b)
        print(n, len(b), sha(b))
    print('written', len(b_laid) + len(b_rec), 'B in 2 files')


if __name__ == '__main__':
    main()
