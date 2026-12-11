#!/usr/bin/env python3
"""THE LEAF OF THE THICKEST CROWD (the lead's fb41 of Dec 10, 2026, 6:35 PM MT, on the third way of the shadows:
"(1) the same on the thickest crowd of Level 1 you can play from a stored ride (over 100 bodies): say whether the
thrown ovals run into one dark mass, and if they do, offer a cure; (2) its cost beside your three columns").
  python3 tests/world/light/dev/crowd-leaf.py <stills, the third way, with --cost> <stills, --looks the cure, --more off> <stills, the cure as --look, with --cost>
The stills are light-still.mjs's, of one stored ride played to the step its --scan names as the thickest crowd in
the view. Every figure on the leaf is read from the FACTS.json or counted here; the record is ../proof/crowd-leaf.json."""
import json, os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sheet import Page, COL, OUT, NAMES  # noqa: E402

WINDOW, TALL, ZOOM = 'wide', 440, 2


def lum(a):
    c = a.astype(np.float64) / 255
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return 0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2]


def main():
    dirs = sys.argv[1:4]
    facts = [json.load(open(os.path.join(d, 'FACTS.json'))) for d in dirs]
    wins = [f['windows'][WINDOW] for f in facts]
    a, t, c = wins
    for f in facts[1:]:
        for k in ('ride', 'toStep', 'seed', 'drawing'): assert f[k] == facts[0][k], k
    assert a['held']['tick'] == t['held']['tick'] == c['held']['tick']
    assert a['stills']['today']['sha256'] == t['stills']['today']['sha256'] == c['stills']['today']['sha256'], 'the game as it is differs between the runs'
    cure = t['ways'][0]
    assert cure['look']['shadow'].get('together') == facts[2]['look']['shadow'].get('together') and cure['look']['shadow'].get('together'), 'the first look of --looks is not the cure'
    assert 'together' not in facts[0]['look']['shadow'] and facts[0]['look']['shadow'].get('pool'), 'the first stills are not the third way'
    load = lambda d, f: Image.open(os.path.join(d, f)).convert('RGB')
    today, lit, fb = (load(dirs[0], a['stills'][m]['file']) for m in ('today', 'light', 'fallback'))
    plain, cured = load(dirs[1], t['stills']['fallback']['file']), None
    # the cure beside the third way, both with no light map and no added laying: the shadows alone differ
    cured = load(dirs[2], c['stills']['fallback']['file'])
    assert np.array_equal(np.asarray(plain), np.asarray(fb)), 'the fallback of the two runs of the third way differs'
    view = a['stills']['light']['view']
    W, H, px = a['width'], a['height'], view['pxPerL']
    feet = np.array([[(x - view['x']) * px + W / 2, (y - view['y']) * px + H / 2] for x, y, _r in a['held']['feet']])
    # the crop of the leaf: the box of the column's size that holds the most feet
    best, box = -1, None
    for y in range(0, H - TALL + 1, 20):
        for x in range(0, W - COL + 1, 20):
            n = int(((feet[:, 0] >= x) & (feet[:, 0] < x + COL) & (feet[:, 1] >= y) & (feet[:, 1] < y + TALL)).sum())
            if n > best: best, box = n, (x, y, x + COL, y + TALL)
    zw, zh = COL // ZOOM, TALL // ZOOM
    zbest, zb = -1, None
    for y in range(box[1], box[3] - zh + 1, 10):
        for x in range(box[0], box[2] - zw + 1, 10):
            n = int(((feet[:, 0] >= x) & (feet[:, 0] < x + zw) & (feet[:, 1] >= y) & (feet[:, 1] < y + zh)).sum())
            if n > zbest: zbest, zb = n, (x, y, x + zw, y + zh)
    big = lambda im: im.crop(zb).resize((zw * ZOOM, zh * ZOOM), Image.NEAREST)
    # how dark the crowd's box is: the mean relative luminance of the larger crop's box
    mean = lambda im: round(float(lum(np.asarray(im.crop(zb))).mean()), 4)
    dark = lambda im: round(float((lum(np.asarray(im.crop(zb))) < 0.02).mean()), 3)
    cost = lambda w, m: w['cost'][m]['median']
    record = {'made': 'python3 tests/world/light/dev/crowd-leaf.py ' + ' '.join(sys.argv[1:]), 'stills': [f['made'] for f in facts], 'ride': facts[0]['ride'], 'toStep': facts[0]['toStep'], 'tick': a['held']['tick'],
              'window': [W, H], 'pxPerL': px, 'r2': a['r2'], 'bodiesOnTheField': a['held']['enemies'], 'bodiesInView': a['held']['inView'], 'gems': a['held']['gems'],
              'shadowsLaid': a['stills']['fallback']['facts']['shadows'], 'lights': a['stills']['light']['facts']['lights'], 'crop': box, 'feetInCrop': best, 'largerCrop': zb, 'feetInLargerCrop': zbest,
              'together': cure['look']['shadow']['together'],
              'largerCropMeanLuminance': {'the game as it is': mean(today), 'the third way': mean(fb), 'the third way, together': mean(cured)},
              'largerCropShareDarkerThan0.02': {'the game as it is': dark(today), 'the third way': dark(fb), 'the third way, together': dark(cured)},
              'costMedianMs': {'the third way': {m: cost(a, m) for m in ('today', 'light', 'fallback')}, 'the third way, together': {m: cost(c, m) for m in ('today', 'light', 'fallback')}}, 'pages': []}
    r = record
    page = Page('Dusk Knight, working: the third way of the coded shadows on the thickest crowd of Level 1, and a cure offered (the light and the grade, P6)')
    page.text(f"Asked by the lead (fb41, Dec 10, 2026, 6:35 PM MT). One state: the stored ride {facts[0]['ride']} played as stored to its step {facts[0]['toStep']} (tick {a['held']['tick']}), the step after which the most "
              f"bodies stood in the view of all four stored rides of LA1.1 (the still tool's --scan): {a['held']['inView']} bodies in the view, {a['held']['enemies']} on the field, {a['held']['gems']} gems lying. "
              f"{NAMES[WINDOW]} {W}x{H}, {px:.0f} px a L, drawn by {facts[0]['drawing']}; R2 by {a['r2']}. The crops are the game's own px; the first row's holds the foot of {best} bodies.", 17)
    page.y += 8
    page.row([('THE GAME AS IT IS (no light)', today.crop(box), [f"crop at {box[0]}, {box[1]}"]),
              ('THE THIRD WAY (ruled a working pick, fb41), no light map: a pool at the foot and the pale thrown oval, each body at its own strength', fb.crop(box), [f"{r['shadowsLaid']} shadows laid in the whole view"]),
              (f"THE CURE OFFERED: the same, bodies that stand together share one shadow's darkness (together, reach {r['together']['reachR']})", cured.crop(box), [])])
    page.row([(f'THE GAME AS IT IS, {ZOOM} times larger ({zw}x{zh} px at {zb[0]}, {zb[1]}; the foot of {zbest} bodies)', big(today), [f"mean luminance of this crop {r['largerCropMeanLuminance']['the game as it is']}; {r['largerCropShareDarkerThan0.02']['the game as it is']:.1%} of it darker than 0.02"]),
              (f'THE THIRD WAY, {ZOOM} times larger', big(fb), [f"mean luminance {r['largerCropMeanLuminance']['the third way']}; {r['largerCropShareDarkerThan0.02']['the third way']:.1%} darker than 0.02"]),
              (f'THE CURE, {ZOOM} times larger', big(cured), [f"mean luminance {r['largerCropMeanLuminance']['the third way, together']}; {r['largerCropShareDarkerThan0.02']['the third way, together']:.1%} darker than 0.02"])])
    page.text("(1) DO THE SHADOWS RUN INTO ONE DARK MASS? YES, inside the horde. Where bodies stand shoulder to shoulder the pools and the thrown ovals of many lie one over the other, and the grass between the bodies goes "
              "near black: the bodies' dark edges and the gaps become one dark ground, and the mass has a dark fringe down and right. At the horde's rim and on the loose bodies the third way reads as ruled.", 18, True)
    page.text("THE CURE OFFERED (built, rule 19 of tests/world/light/light.test.ts; NOT in the land's look until ruled): a body stands together with every other body of the field whose foot is nearer than the reach "
              "times the sum of the two radii; each of n that stand together is laid at 1 - (1 - its own strength) ^ (1 / n), so that n such shadows, one over the other, are as dark as ONE alone. A body that stands "
              f"alone is laid as before. The reach ({r['together']['reachR']}: bodies that touch) is a PICK of the look, by eye from three (1, 1.5, 2); read from the rules' state alone, no clock and no random number. "
              "MY PICK: take the cure. What it costs in look: two bodies side by side have each a paler pool than one alone.", 17)
    rows = [('the game as it is', 'today'), ('the light (map, glow, shadows, added laying)', 'light'), ('the named fallback (the shadows alone)', 'fallback')]
    page.text("(2) ITS COST BESIDE THE THREE COLUMNS (ms a picture, the median of 15, software drawing, this state; two runs): "
              + '; '.join(f"{name}: {cost(a, m):.1f} the third way, {cost(c, m):.1f} with the cure" for name, m in rows)
              + f". So the {r['shadowsLaid']} shadows of this crowd cost about {cost(a, 'fallback') - cost(a, 'today'):.0f} ms of a software picture; the light map and the glow over them about {cost(a, 'light') - cost(a, 'fallback'):.0f} more, "
              f"with {r['lights']} lights of which {a['held']['gems']} are gems' (see the report: the gems' light is the dear part and a question of its own). STATED until a test holds it; no device's figure.", 18, True)
    page.save('Dusk Knight - Working - the third way of the shadows on the thickest crowd of Level 1, a cure offered, and its cost', record)
    json.dump(record, open(os.path.join(OUT, 'crowd-leaf.json'), 'w'), indent=1)
    open(os.path.join(OUT, 'crowd-leaf.json'), 'a').write('\n')


if __name__ == '__main__':
    main()
