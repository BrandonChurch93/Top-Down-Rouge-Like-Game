"""THE MEND OF THE STRETCH, BEFORE AND AFTER: what moved on the floor of land 1 (the lead's question of
Dec 6, 2026, 6:34 PM MT, asked for the bodies' builder, who measured the floor of main d76bc4f5 against the
head of T54 and found about half its px moved).

    python3 assets-src/floor-la1/proof_mend.py

BEFORE: the lay main d76bc4f5 stores (tests/world/floors/layouts.json of that tree, read by git show).
AFTER: the lay this tree stores. Both are drawn by the tests' own drawer (tests/world/floors/floor_pixels.py,
draw): the base, then every decal as the pack keeps it (frames.json, `box`) at the sides its layout names.
Before the mend a layout named the sides of the whole file for a picture the pack keeps cut closer, so the
game drew each a little larger than painted; the drawer does the same with the old sides. NOT the game's own
still: no body, no wall, no light of the scene.
PROVED before a file is written: the two pictures of every layout differ, and so do the two cuts shown.
WRITTEN: for every stored layout that is not mirrored, the share of px that differ, the share that differ by
more than MUCH of 255, the largest step; of the things laid: how many keep their place, how far the others
moved, and the sides now as a share of the sides before. No clock, no random number. Nothing here is a take.
"""
import collections, json, math, os, subprocess, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.join(ROOT, 'tests', 'world', 'floors'))
import floor_pixels as fp  # noqa: E402

MAIN = 'd76bc4f5fa369c3bba11f42389b0def180772ee1'      # the landing of round T53: the floor before the mend
LAYOUTS = 'tests/world/floors/layouts.json'
OUT = os.path.join(HERE, 'proof')
MUCH = 15                       # of 255: the bodies' builder's own mark ("by more than 15 of 255")
NEAR_L = 1.0                    # L: a thing of the same frame within so far is the same thing, moved
SHOWN = ('ipad-corner-high', (500, 400, 1300, 1100))   # the layout shown and its cut (left, top, right, bottom), at 100 percent


def git(*args):
    return subprocess.run(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', *args], cwd=ROOT, capture_output=True, text=True, env={**os.environ, 'GIT_NO_LAZY_FETCH': '1'})


def things(lay):
    return [p for p in lay['parts'] if not p['frame'].endswith('/base')]


def moved(before, after):
    """Each thing of before against the nearest unused thing of after of its own frame."""
    used, far, sides, lost = set(), [], collections.defaultdict(list), 0
    for p in before:
        best = None
        for i, q in enumerate(after):
            if i in used or q['frame'] != p['frame']: continue
            d = math.hypot(q['x'] - p['x'], q['y'] - p['y'])
            if best is None or d < best[0]: best = (d, i)
        if best is None or best[0] >= NEAR_L: lost += 1; continue
        used.add(best[1]); far.append(best[0]); q = after[best[1]]
        sides[p['frame'].split('/')[-1].rsplit('_', 1)[0]].append((abs(q['sx']) / abs(p['sx']), abs(q['sy']) / abs(p['sy'])))
    far.sort()
    return {'things_before': len(before), 'things_after': len(after), 'the_same_thing_within_one_L': len(far), 'of_before_not_found': lost, 'new_after': len(after) - len(used),
            'moved_L': {'half_of_them_no_more_than': round(far[len(far) // 2], 3), 'most': round(far[-1], 3)},
            'sides_now_as_a_share_of_before': {k: {'wide': [round(min(a for a, _ in v), 3), round(max(a for a, _ in v), 3)], 'high': [round(min(b for _, b in v), 3), round(max(b for _, b in v), 3)], 'things': len(v)} for k, v in sorted(sides.items())}}


def main():
    here = git('rev-parse', 'HEAD').stdout.strip()
    assert git('merge-base', '--is-ancestor', MAIN, 'HEAD').returncode == 0
    got = git('show', f'{MAIN}:{LAYOUTS}'); assert got.returncode == 0, got.stderr
    A = json.loads(got.stdout)['layouts']; B = json.load(open(os.path.join(ROOT, LAYOUTS)))['layouts']
    assert list(A) == list(B)
    numbers = {'made': 'python3 assets-src/floor-la1/proof_mend.py', 'tree': here, 'before': MAIN, 'drawn_by': 'tests/world/floors/floor_pixels.py, draw: not the game\'s own still',
               'much_of_255': MUCH, 'layouts': {}}
    for k in A:
        la, lb = A[k], B[k]
        if la.get('mirrored'): continue
        assert la['layers'] == lb['layers'] and all(la[x] == lb[x] for x in ('width', 'height', 'pxPerL', 'cx', 'cy')), (k, 'the base or the view moved')
        a = np.clip(np.rint(fp.draw(la)), 0, 255).astype(np.uint8); b = np.clip(np.rint(fp.draw(lb)), 0, 255).astype(np.uint8)
        d = np.abs(a.astype(int) - b.astype(int)).max(axis=2)
        assert (d > 0).any(), (k, 'before and after are one picture')
        base = np.clip(np.rint(fp.draw(lb, with_decals=False)), 0, 255).astype(np.uint8)
        assert (np.clip(np.rint(fp.draw(la, with_decals=False)), 0, 255).astype(np.uint8) == base).all(), (k, 'the base alone moved')
        numbers['layouts'][k] = {'window': la['window'], 'px': [la['width'], la['height']], 'px_to_one_L': la['pxPerL'],
                                 'px_that_differ_of_100': round(100 * float((d > 0).mean()), 2), 'by_more_than_much_of_100': round(100 * float((d > MUCH).mean()), 2), 'largest_step_of_255': int(d.max()),
                                 'the_base_alone': 'px for px the same', **moved(things(la), things(lb))}
        print(k, numbers['layouts'][k]['px_that_differ_of_100'], numbers['layouts'][k]['by_more_than_much_of_100'], numbers['layouts'][k]['largest_step_of_255'], flush=True)
        if k == SHOWN[0]:
            x0, y0, x1, y1 = SHOWN[1]
            ca, cb, cd = a[y0:y1, x0:x1], b[y0:y1, x0:x1], d[y0:y1, x0:x1]
            assert (cd > 0).any(), 'the two cuts shown are one picture'
            w, h = x1 - x0, y1 - y0
            names = {'before': f'Dusk Knight - Working - Floor of land 1 BEFORE the mend of the stretch, main {MAIN[:8]}, the iPad at 100 percent, drawn by the tests\' drawer - {w}x{h}.png',
                     'after': f'Dusk Knight - Working - Floor of land 1 AFTER the mend of the stretch, the same place, the iPad at 100 percent, drawn by the tests\' drawer - {w}x{h}.png',
                     'where': f'Dusk Knight - Working - Floor of land 1, where before and after the mend differ by more than {MUCH} of 255 (white), the same place - {w}x{h}.png'}
            os.makedirs(OUT, exist_ok=True)
            Image.fromarray(ca).save(os.path.join(OUT, names['before'])); Image.fromarray(cb).save(os.path.join(OUT, names['after']))
            Image.fromarray(((cd > MUCH) * 255).astype(np.uint8)).save(os.path.join(OUT, names['where']))
            numbers['shown'] = {'layout': k, 'cut_px': list(SHOWN[1]), 'files': names, 'px_of_the_cut_that_differ_of_100': round(100 * float((cd > 0).mean()), 2), 'by_more_than_much_of_100': round(100 * float((cd > MUCH).mean()), 2)}
    json.dump(numbers, open(os.path.join(OUT, 'mend-pair.json'), 'w'), indent=1)
    print(json.dumps(numbers['shown']))


if __name__ == '__main__':
    main()
