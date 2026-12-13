#!/usr/bin/env python3
"""THE LEAF OF THE PLAYER'S WORDS: what Effect brightness, Flashing and Graphics quality take away from the light
(kit/03-METHOD.md l.152: "What Reduce Motion, `flashing` and `graphics_quality` take away is
game-plan/GAME-PLAN-settings.md, sections 1 and 2"; rule 13 of the light, tests/world/light/light.test.ts).
  python3 tests/world/light/dev/words-leaf.py <stills: light-still.mjs --windows wide ... --words a,b,c> [--see <file>]
One state, one window. Every figure on the leaf is counted here from the stills; the record is ../proof/words-leaf.json."""
import json, os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sheet import Page, COL, OUT, NAMES  # noqa: E402

WINDOW, TALL = 'wide', 440
NAME = "Dusk Knight - Working - what the player's settings take away from the light, Effect brightness, Flashing, Graphics quality"
SAID = {'brightness-lowest': 'EFFECT BRIGHTNESS at the low end of its range', 'flashing-reduced': 'FLASHING reduced', 'flashing-off': 'FLASHING off',
        'quality-medium': 'GRAPHICS QUALITY medium', 'quality-low': 'GRAPHICS QUALITY low'}


def main():
    args = sys.argv[1:]
    seen = args[args.index('--see') + 1] if '--see' in args else None
    d = args[0]
    facts = json.load(open(os.path.join(d, 'FACTS.json')))
    w = facts['windows'][WINDOW]
    load = lambda f: Image.open(os.path.join(d, f)).convert('RGB')
    arr = lambda im: np.asarray(im).astype(int)
    today, light, fallback = (load(w['stills'][m]['file']) for m in ('today', 'light', 'fallback'))
    W, H = w['width'], w['height']
    # the crop: where the light moves the most px of the game as it is
    diff = np.abs(arr(light) - arr(today)).max(2)
    m = np.pad((diff > 0).astype(np.int64).cumsum(0).cumsum(1), ((1, 0), (1, 0)))
    best, box = -1, None
    for y in range(0, H - TALL + 1, 20):
        for x in range(0, W - COL + 1, 20):
            n = int(m[y + TALL, x + COL] - m[y, x + COL] - m[y + TALL, x] + m[y, x])
            if n > best: best, box = n, (x, y, x + COL, y + TALL)

    def adds(lit, plain):
        up = (arr(lit) - arr(plain)).max(2)
        return {'shareOfViewBrighter': round(float((up >= 1).mean()), 3), 'shareBrighterBy8OrMore': round(float((up >= 8).mean()), 3), 'meanBrighterOf255': round(float(np.clip(up, 0, None).mean()), 2), 'mostBrighterOf255': int(up.max())}

    ways = []
    for x in w['worded']:
        lit, plain = load(x['file']), load(x['asIs'])
        ways.append({'name': x['name'], 'words': x['words'], 'sceneTook': x['sceneTook'], 'lights': x['facts']['lights'], 'shadows': x['facts']['shadows'], 'sha256': x['sha256'],
                     'theLightAddsOverTheGameUnderTheSameWord': adds(lit, plain),
                     'pxOfTheGameAsItIsMovedByTheWordAlone': round(float((np.abs(arr(plain) - arr(today)).max(2) > 0).mean()), 4),
                     'sameBytesAsTheLightWithNoWord': x['sha256'] == w['stills']['light']['sha256'], 'sameBytesAsTheNamedFallback': x['sha256'] == w['stills']['fallback']['sha256'],
                     'pxThatDifferFromTheNamedFallback': int((np.abs(arr(lit) - arr(fallback)).max(2) > 0).sum())})
    none = adds(light, today)
    for x in ways:
        x['meanAddedOfTheMeanWithNoWord'] = round(x['theLightAddsOverTheGameUnderTheSameWord']['meanBrighterOf255'] / none['meanBrighterOf255'], 3) if none['meanBrighterOf255'] else None
    record = {'made': 'python3 tests/world/light/dev/words-leaf.py ' + ' '.join(sys.argv[1:]), 'stills': facts['made'], 'ride': facts['ride'], 'toStep': facts['toStep'], 'tick': w['held']['tick'],
              'window': [W, H], 'r2': w['r2'], 'drawing': facts['drawing'], 'crop': box, 'noWord': {'lights': w['stills']['light']['facts']['lights'], 'shadows': w['stills']['light']['facts']['shadows'], 'theLightAddsOverTheGame': none},
              'ways': ways, 'label': 'MEASURED on these stills: one state, one window, software drawing. A share is of the whole view.', 'pages': []}
    by = {x['name']: x for x in ways}
    pic = {x['name']: load(x['file']) for x in w['worded']}
    line = lambda a: f"the light adds over the game under the same word: {a['shareBrighterBy8OrMore']:.1%} of the view brighter by 8 or more of 255, {a['meanBrighterOf255']} in the mean, {a['mostBrighterOf255']} at the most"
    page = Page("Dusk Knight, working: what the player's settings take away from the light (the light and the grade, P6)")
    page.text('kit/03-METHOD.md l.152: "What Reduce Motion, `flashing` and `graphics_quality` take away is `game-plan/GAME-PLAN-settings.md`, sections 1 and 2." '
              "THE LIGHT'S RULES 13 to 15 and 27 (tests/world/light/light.test.ts): Effect brightness (l.34) dims a weapon's light and nothing else; Flashing (l.36) `off` lays no weapon's light and `reduced` the look's share of it; "
              "Graphics quality (l.41) `low` is the named fallback. THE LAST TWO ARE PICKS OF THIS SEAT. The shadows and the grade stay under every word. "
              f"One state: the stored ride {facts['ride']} played as stored to its step {facts['toStep']} (tick {w['held']['tick']}); {NAMES[WINDOW]} {W}x{H}, drawn by {facts['drawing']}; R2 by {w['r2']}. "
              f"Each word is handed to the scene where it has the door for one (it took: {', '.join(ways[0]['sceneTook']) or 'none'}; Graphics quality has no door on the scene of main) and to the light as the scene's door will hand it. "
              f"The crops are the game's own px, at {box[0]}, {box[1]}.", 17)
    page.y += 8
    page.row([('THE GAME AS IT IS (no light, no word)', today.crop(box), []),
              ('THE LIGHT, every setting at its start', light.crop(box), [f"{record['noWord']['lights']} lights, {record['noWord']['shadows']} shadows; " + line(none)]),
              ('THE NAMED FALLBACK (no light map; the grade and the coded shadows)', fallback.crop(box), [])])
    order = [n for n in ('brightness-lowest', 'flashing-reduced', 'flashing-off', 'quality-medium', 'quality-low') if n in by]
    for k in range(0, len(order), 3):
        cells = []
        for n in order[k:k + 3]:
            x = by[n]
            same = ('THE SAME BYTES as the light with no word. ' if x['sameBytesAsTheLightWithNoWord'] else '') + ('THE SAME BYTES as the named fallback. ' if x['sameBytesAsTheNamedFallback'] else '')
            cells.append((f"{SAID[n]} ({json.dumps(x['words'])})", pic[n].crop(box), [f"{x['lights']} lights, {x['shadows']} shadows; " + line(x['theLightAddsOverTheGameUnderTheSameWord']) + f" (that mean is {x['meanAddedOfTheMeanWithNoWord']:.0%} of the mean with no word)",
                          same + f"The word alone moves {x['pxOfTheGameAsItIsMovedByTheWordAlone']:.1%} of the px of the game as it is; {x['pxThatDifferFromTheNamedFallback']} px differ from the named fallback."]))
        while len(cells) < 3: cells.append(('', Image.new('RGB', (1, 1), (244, 242, 236)), []))
        page.row(cells)
    page.text('WHAT I SEE, not a ruling: ' + (open(seen).read().strip() if seen else 'NOT LOOKED AT YET.'), 16)
    for old in os.listdir(OUT):
        if old.startswith(NAME + ' - '): os.remove(os.path.join(OUT, old))
    page.save(NAME, record)
    json.dump(record, open(os.path.join(OUT, 'words-leaf.json'), 'w'), indent=1)
    open(os.path.join(OUT, 'words-leaf.json'), 'a').write('\n')


if __name__ == '__main__':
    main()
