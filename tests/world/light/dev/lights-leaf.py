#!/usr/bin/env python3
"""THE LEAF OF THE LIGHTS THAT MEET: what the many lights of a late build do to the ground when each is added to
the others (the look as it stands) and when the strongest alone is laid where they meet (the look's `meet`, an
OFFER of this seat, in no land's look), and what each costs. A question to the lead with a pick; nothing ruled.
  node tests/world/light/dev/light-still.mjs --windows wide --ride <late ride> --to <step> --cost 15 --looks tests/world/light/dev/lights-strongest.json --out <a>
  node tests/world/light/dev/light-still.mjs --windows wide --ride <late ride> --to <step> --cost 15 --look tests/world/light/dev/lights-strongest.json --out <b>
  node tests/world/light/dev/light-still.mjs --windows wide --ride <another> --to <step> --cost 0 --looks tests/world/light/dev/lights-strongest.json --out <c>
  python3 tests/world/light/dev/lights-leaf.py <a> <b> <c> [--see <file of text>]
Every figure on the leaf is read from the FACTS.json or counted here; the record is ../proof/lights-leaf.json."""
import json, os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sheet import Page, COL, OUT, NAMES  # noqa: E402

WINDOW, TALL, STRONGER = 'wide', 440, 6
# What counts as the flat field: the px whose light is within this many steps of 255 of the still's most. The leaf's own.
FLAT = 2


def read(d):
    facts = json.load(open(os.path.join(d, 'FACTS.json')))
    win = facts['windows'][WINDOW]
    load = lambda f: Image.open(os.path.join(d, f)).convert('RGB')
    return facts, win, load


def figures(pic, today):
    up = (np.asarray(pic).astype(int) - np.asarray(today).astype(int)).max(2)
    most = int(up.max())
    return up, {'shareOfViewBrighter': round(float((up >= 1).mean()), 3), 'shareBrighterBy8OrMore': round(float((up >= 8).mean()), 3),
                'mostOf255': most, 'shareWithinTwoOfTheMost': round(float((up >= most - FLAT).mean()), 3) if most > FLAT else 0.0,
                'meanBrighterOf255': round(float(up.clip(0).mean()), 2)}


def best_box(d, W, H):
    m = np.pad((d > 0).astype(np.int64).cumsum(0).cumsum(1), ((1, 0), (1, 0)))
    best, box = -1, None
    for y in range(0, H - TALL + 1, 20):
        for x in range(0, W - COL + 1, 20):
            n = int(m[y + TALL, x + COL] - m[y, x + COL] - m[y + TALL, x] + m[y, x])
            if n > best: best, box = n, (x, y, x + COL, y + TALL)
    return box


def main():
    dirs = [a for a in sys.argv[1:4]]
    opt = {sys.argv[i]: sys.argv[i + 1] for i in range(4, len(sys.argv) - 1, 2)}
    (fa, wa, la), (fb, wb, lb), (fc, wc, lc) = [read(d) for d in dirs]
    for k in ('ride', 'toStep', 'seed', 'drawing'): assert fa[k] == fb[k], k
    assert fa['look'].get('meet') is None and fb['look'].get('meet') == 'strongest' and fc['look'].get('meet') is None
    assert wa['ways'][0]['look'].get('meet') == 'strongest' and wc['ways'][0]['look'].get('meet') == 'strongest'
    assert wa['stills']['today']['sha256'] == wb['stills']['today']['sha256']
    # the offered look laid as a way of one page is the still of a page that was handed it as its look
    assert wa['ways'][0]['sha256'] == wb['stills']['light']['sha256'], 'the way of the first run is not the still of the second'
    cost = lambda w, mode: w['cost'][mode]['median']
    record = {'made': 'python3 tests/world/light/dev/lights-leaf.py ' + ' '.join(sys.argv[1:]), 'stills': [f['made'] for f in (fa, fb, fc)], 'flatWithinOf255': FLAT, 'states': [], 'pages': []}
    page = Page('Dusk Knight, working: the lights of a late build where they meet, added or the strongest alone, and the cost (the light and the grade, P6)')
    page.text("AN OFFER OF THIS SEAT, in no land's look. kit/03-METHOD.md l.152: \"the player's weapons light the ground and the bodies near them\". The look as it stands ADDS every light to the others, up to its most at one place. "
              f"Drawn by {fa['drawing']}, {NAMES[WINDOW]}; R2 by {wa['r2']}; the first land's look as it stands (a working pick, not approved) and the same look with the strongest alone. The crops are the game's own px.", 17)
    page.y += 8
    for facts, win, load, words in ((fa, wa, la, 'A LATE BUILD AT THE BOSS'), (fc, wc, lc, 'LATE IN THE FIRST LEVEL')):
        W, H = win['width'], win['height']
        today, added, strongest = load(win['stills']['today']['file']), load(win['stills']['light']['file']), load(win['ways'][0]['file'])
        ua, fa_ = figures(added, today)
        us, fs_ = figures(strongest, today)
        box = best_box(np.abs(np.asarray(added).astype(int) - np.asarray(strongest).astype(int)).max(2), W, H)
        lights = win['stills']['light']['facts']['lights']
        level = json.load(open(facts['ride']))['start']['level']
        state = {'ride': facts['ride'], 'toStep': facts['toStep'], 'tick': win['held']['tick'], 'level': level, 'window': [W, H], 'lights': lights, 'shapes': win['held']['shapes'], 'bodiesInView': win['held']['inView'],
                 'crop': box, 'added': fa_, 'strongest': fs_, 'pxTheTwoDifferIn': int((np.asarray(added) != np.asarray(strongest)).any(2).sum())}
        record['states'].append(state)
        page.text(f"{words}: the stored ride {facts['ride']} played as stored to its step {facts['toStep']} (tick {win['held']['tick']}), level {level}, {lights} lights of the player's weapons; bodies in the view: {win['held']['inView']}. The crop at {box[0]}, {box[1]}.", 18, True)
        line = lambda f: [f"{f['shareOfViewBrighter']:.0%} of the whole view brighter than the game as it is, {f['shareBrighterBy8OrMore']:.0%} by 8 of 255 or more; the most {f['mostOf255']}; "
                          f"{f['shareWithinTwoOfTheMost']:.0%} of the view within {FLAT} of that most (the flat field)"]
        page.row([('THE GAME AS IT IS (no light)', today.crop(box), []),
                  ('THE LIGHTS ADDED (the look as it stands)', added.crop(box), line(fa_)),
                  ("THE STRONGEST ALONE where lights meet (the offer)", strongest.crop(box), line(fs_))])
        grey = lambda u: Image.fromarray(np.stack([np.clip(u * STRONGER, 0, 255).astype('uint8')] * 3, 2)).crop(box)
        less = (np.asarray(added).astype(int) - np.asarray(strongest).astype(int)).max(2)
        page.row([(f'WHAT THE LIGHT ADDS, added: made {STRONGER} times stronger to be seen (black: no brighter)', grey(ua), []),
                  (f'WHAT THE LIGHT ADDS, the strongest alone: the same {STRONGER} times', grey(us), []),
                  (f'HOW MUCH LESS THE STRONGEST ALONE LAYS THAN ALL ADDED: the same {STRONGER} times', grey(less), [f"{state['pxTheTwoDifferIn']} px of the view differ between the two, the most by {int(less.max())} of 255"])])
    rows = [('the game as it is', 'today'), ('the light', 'light'), ('the named fallback', 'fallback')]
    record['costMedianMs'] = {'added': {mo: cost(wa, mo) for _, mo in rows}, 'strongest': {mo: cost(wb, mo) for _, mo in rows}}
    page.text(f"ITS COST at the boss's state (ms a picture, the median of 15, software drawing; a run each): " + '; '.join(f"{name}: {cost(wa, mo):.1f} added, {cost(wb, mo):.1f} the strongest alone" for name, mo in rows)
              + ". STATED until a test holds it; no device's figure.", 18, True)
    page.text('WHAT I SEE, not a ruling: ' + (open(opt['--see']).read().strip() if '--see' in opt else 'NOT LOOKED AT YET.'), 17)
    page.save('Dusk Knight - Working - the lights of a late build where they meet, added or the strongest alone, and the cost', record)
    json.dump(record, open(os.path.join(OUT, 'lights-leaf.json'), 'w'), indent=1)
    open(os.path.join(OUT, 'lights-leaf.json'), 'a').write('\n')
    print(json.dumps({k: v for k, v in record.items() if k != 'stills'}, indent=1)[:3000])


if __name__ == '__main__':
    main()
