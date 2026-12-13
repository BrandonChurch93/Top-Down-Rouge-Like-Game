#!/usr/bin/env python3
"""THE LEAF OF THE ADDED LAYING (the lead's fb40 (a) of Dec 10, 2026, 5:52 PM MT: "the bodies near a weapon are lit
by a second, added laying ... the added laying under the same cap as the glow; its cost read beside the three
columns").
  python3 tests/world/light/dev/more-leaf.py <stills with it> <stills without it>
The stills are light-still.mjs's, of one stored ride played to one step with --cost, once as the page's stand-in
of R2 lays the added pictures (R2's `more`) and once with `--more off`. Every figure on the leaf is read from the
two FACTS.json or counted here; the record is ../proof/more-leaf.json."""
import json, os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sheet import Page, COL, OUT, NAMES  # noqa: E402

WINDOW = 'wide'
TALL = 440
ZOOM = 4
# The picture of the change is made this many times stronger, so that it can be seen at all (said on the leaf).
STRONGER = 6


def box_of_most(d, w, h, step):
    m = np.pad(d.astype(np.int64).cumsum(0).cumsum(1), ((1, 0), (1, 0)))
    best, at = -1, None
    for y in range(0, d.shape[0] - h + 1, step):
        for x in range(0, d.shape[1] - w + 1, step):
            n = int(m[y + h, x + w] - m[y, x + w] - m[y + h, x] + m[y, x])
            if n > best: best, at = n, (x, y)
    return (at[0], at[1], at[0] + w, at[1] + h)


def main():
    on_dir, off_dir = sys.argv[1], sys.argv[2]
    on, off = json.load(open(os.path.join(on_dir, 'FACTS.json'))), json.load(open(os.path.join(off_dir, 'FACTS.json')))
    assert on['more'] is True and off['more'] is False
    for k in ('ride', 'toStep', 'seed', 'look', 'drawing'): assert on[k] == off[k], k
    a, b = on['windows'][WINDOW], off['windows'][WINDOW]
    assert a['held']['tick'] == b['held']['tick'] and a['stills']['light']['view'] == b['stills']['light']['view']
    assert a['stills']['today']['sha256'] == b['stills']['today']['sha256'], 'the game as it is differs between the two runs'
    assert a['stills']['fallback']['sha256'] == b['stills']['fallback']['sha256'], 'the fallback differs: nothing is added without the map'
    today = Image.open(os.path.join(on_dir, a['stills']['today']['file'])).convert('RGB')
    without = Image.open(os.path.join(off_dir, b['stills']['light']['file'])).convert('RGB')
    with_ = Image.open(os.path.join(on_dir, a['stills']['light']['file'])).convert('RGB')
    d = np.asarray(with_).astype(int) - np.asarray(without).astype(int)
    assert d.min() >= 0, 'an added laying darkened a px'
    up = d.max(2)
    laid = a['stills']['light']['laid']
    cost = lambda w, mode: w['cost'][mode]['median'] if isinstance(w.get('cost'), dict) and mode in w['cost'] else None
    record = {'made': 'python3 tests/world/light/dev/more-leaf.py ' + ' '.join(sys.argv[1:]), 'stillsWith': on['made'], 'stillsWithout': off['made'], 'ride': on['ride'], 'toStep': on['toStep'],
              'tick': a['held']['tick'], 'window': [a['width'], a['height']], 'r2': a['r2'], 'picturesLaidAgain': laid['added'], 'pxBrighter': int((up > 0).sum()), 'mostBrighterOf255': int(up.max()),
              'liveShapes': [s for s in a['held']['shapes'] if ' live ' in s], 'costMedianMs': {'with': {m: cost(a, m) for m in ('today', 'light', 'fallback')}, 'without': {m: cost(b, m) for m in ('today', 'light', 'fallback')}}, 'pages': []}
    page = Page("Dusk Knight, working: the bodies near a weapon lit by an added laying (R2's one line more; the light and the grade, P6)")
    page.text(f"Asked by the lead (fb40 (a), Dec 10, 2026, 5:52 PM MT). One state: the stored ride {on['ride']} played as stored to its step {on['toStep']} (tick {a['held']['tick']}), level LA1.1, "
              f"{NAMES[WINDOW]} {a['width']}x{a['height']}, drawn by {on['drawing']}; the land's look with the shadows of way 3 of the shadows' leaf (my pick, not ruled). The crops are the game's own px. "
              f"R2 is stood in for by the dev page ({a['r2']}): each PICTURE of a thing of the field or of a body is laid once more over itself, ADDED, its colour times light.more() at the "
              "thing's foot; a picture that is added already and the flat shapes of a stand-in are not laid again. What more() answers is the glow the ground is given at that place: one light on the "
              "floor and on the figure standing on it, under the same cap (weapon_ground_alpha_max, read by name; rule 17 of tests/world/light/light.test.ts).", 17)
    page.y += 8
    box = box_of_most(up, COL, TALL, 20)
    page.row([('THE GAME AS IT IS (no light)', today.crop(box), []), ('THE LIGHT WITHOUT THE ADDED LAYING (as on the first sheet, shadows of way 3)', without.crop(box), []),
              ('THE LIGHT WITH THE ADDED LAYING', with_.crop(box), [f"crop at {box[0]}, {box[1]}; {laid['added']} pictures laid again in the whole view"])])
    zw, zh = COL // ZOOM, TALL // ZOOM
    zb = box_of_most(up, zw, zh, 5)
    big = lambda im: im.crop(zb).resize((zw * ZOOM, zh * ZOOM), Image.NEAREST)
    change = Image.fromarray(np.clip(d * STRONGER, 0, 255).astype('uint8'))
    page.row([(f'WITHOUT, {ZOOM} times larger ({zw}x{zh} px at {zb[0]}, {zb[1]})', big(without), []), (f'WITH, {ZOOM} times larger', big(with_), []),
              (f'WHAT THE LAYING ADDS, made {STRONGER} times stronger to be seen (the first crop)', change.crop(box), [f"{int((up > 0).sum())} px of the whole view are brighter, the most by {int(up.max())} of 255; none darker"])])
    rows = [('the game as it is', 'today'), ('the light', 'light'), ('the named fallback', 'fallback')]
    if cost(a, 'today') is not None:
        page.text('ITS COST BESIDE THE THREE COLUMNS (ms a picture, the median of the pictures timed, software drawing, this state; two runs, so the columns that do not differ show the run\'s own spread): '
                  + '; '.join(f"{name}: {cost(b, mode):.1f} without the added laying, {cost(a, mode):.1f} with it" for name, mode in rows) + '.', 18, True)
    page.text("WHAT I SEE, not a ruling: it is faint. With the land's look as it stands (the weapon's light, the look's most and its share laid back as glow) the most a px of a body gains here is "
              f"{int(up.max())} of 255; it shows as a little warmth on the bodies beside the fire and is hard to see at true size. It is the ground's own glow at the body's foot, no more: a "
              "stronger share for bodies is a setting of the look (a PICK to tune at the look sample), still under the cap. NOT MEASURED: the outline judge of the bodies with the laying on (the "
              "pale line of a pair would take the added colour; the scene cannot tell the pair apart); the scene's own laying (this is the page's stand-in); a device's own drawing.", 17)
    page.save('Dusk Knight - Working - the bodies near a weapon lit by an added laying, with and without, and its cost', record)
    json.dump(record, open(os.path.join(OUT, 'more-leaf.json'), 'w'), indent=1)
    open(os.path.join(OUT, 'more-leaf.json'), 'a').write('\n')


if __name__ == '__main__':
    main()
