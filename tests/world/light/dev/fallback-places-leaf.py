#!/usr/bin/env python3
"""THE LEAF OF THE PLAN'S FALLBACK AT ITS NEW PLACES OF FLASHES (the keeper's row O2858; the lead's fb55 (2): "a
new place asks the same reading", its pictures one by one).
  python3 tests/world/light/dev/fallback-places-leaf.py <stills>:<row>:<col>:<picture>:<first step> [...]
Each <stills> is a folder of light-still.mjs (--ride <the stretch's ride> --to <first step + picture>): the game
as it is and the plan's named fallback as the light's code lays it (no light map; the coded shadows) at one step.
The place is a block of the bar's side (tests/world/light/the-offer.json, `bar.blockCssPx`), named by its row and
column as tests/world/light/dev/flash-places.py names it. What the leaf says of the block's brightness is read
here from the two stills (the mean of the px's relative luminance by the web guide's own formula, WCAG 2.2,
https://www.w3.org/TR/WCAG22/#dfn-relative-luminance); it is no figure of the one method: STATED.
The record is ../proof/fallback-places-leaf.json. It types no number of the game."""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sheet import Page, COL, OUT, NAMES  # noqa: E402

WINDOW = 'wide'
ZOOM = 3
TALL = 450
# The picture of the change is made this many times stronger, so that it can be seen (said on the leaf).
STRONGER = 6
HERE = os.path.dirname(os.path.abspath(__file__))
BLOCK = json.load(open(os.path.join(HERE, '..', 'the-offer.json')))['bar']['blockCssPx']


def lum(im):
    c = np.asarray(im).astype(float) / 255
    lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return float((lin @ np.array([0.2126, 0.7152, 0.0722])).mean())


def main():
    record = {'made': 'python3 tests/world/light/dev/fallback-places-leaf.py ' + ' '.join(sys.argv[1:]), 'blockCssPx': BLOCK, 'places': [], 'pages': [],
              'label': 'The pictures are of this seat\'s dev page, source served; the block\'s brightness is read here from the stills. STATED until a test holds it.'}
    page = Page("Dusk Knight, working: the plan's named fallback (no light map; the coded shadows) at the places where it flashes and the game does not")
    page.text("WHY THIS LEAF: the plan names a fallback for the light (kit/03-METHOD.md l.154: \"no light map. A grade for each land and the coded shadows alone\"). As the light's code lays it, it puts a "
              "soft dark oval under every body, which the game on main has not. Measured by the one method (the effects painter's tool) on the three stretches of the computer, it holds on the first "
              "level and lays MORE flashing than the game has without it on both stretches of level 5, at three places. Each place below is one block of the screen "
              f"({BLOCK} CSS px a side, outlined), drawn at one step where the two differ most: the game as it is, the fallback, and what the fallback changes. Crops are the game's own px, "
              f"{ZOOM} times larger.", 17)
    page.y += 8
    zw, zh = COL // ZOOM, TALL // ZOOM
    for spec in sys.argv[1:]:
        folder, row, col, picture, first = spec.split(':')
        row, col, picture, first = int(row), int(col), int(picture), int(first)
        facts = json.load(open(os.path.join(folder, 'FACTS.json')))
        assert facts['toStep'] == first + picture, (facts['toStep'], first + picture)
        w = facts['windows'][WINDOW]
        today = Image.open(os.path.join(folder, w['stills']['today']['file'])).convert('RGB')
        fall = Image.open(os.path.join(folder, w['stills']['fallback']['file'])).convert('RGB')
        x0, y0 = col * BLOCK, row * BLOCK
        blk = (x0, y0, x0 + BLOCK, y0 + BLOCK)
        cx, cy = x0 + BLOCK // 2, y0 + BLOCK // 2
        bx = min(max(cx - zw // 2, 0), today.width - zw); by = min(max(cy - zh // 2, 0), today.height - zh)
        box = (bx, by, bx + zw, by + zh)

        def big(im):
            c = im.crop(box).resize((zw * ZOOM, zh * ZOOM), Image.NEAREST)
            d = ImageDraw.Draw(c)
            d.rectangle(((x0 - bx) * ZOOM, (y0 - by) * ZOOM, (x0 - bx + BLOCK) * ZOOM - 1, (y0 - by + BLOCK) * ZOOM - 1), outline=(255, 255, 255), width=2)
            return c
        diff = np.asarray(today).astype(int) - np.asarray(fall).astype(int)
        darker = diff.max(2)
        change = Image.fromarray(np.clip(np.abs(diff) * STRONGER, 0, 255).astype('uint8'))
        said = {'stills': facts['made'], 'ride': facts['ride'], 'step': facts['toStep'], 'pictureOfTheStretch': picture, 'row': row, 'col': col, 'cssPxOfItsCorner': [x0, y0],
                'shadowsLaid': w['stills']['fallback']['facts'].get('shadows') if isinstance(w['stills']['fallback'].get('facts'), dict) else None,
                'blockRelativeLuminance': {'theGameAsItIs': round(lum(today.crop(blk)), 4), 'theFallback': round(lum(fall.crop(blk)), 4)},
                'pxOfTheBlockDarkerInTheFallback': int((darker[y0:y0 + BLOCK, x0:x0 + BLOCK] > 0).sum()), 'pxOfTheBlockBrighterInTheFallback': int((diff.min(2)[y0:y0 + BLOCK, x0:x0 + BLOCK] < 0).sum())}
        record['places'].append(said)
        lu = said['blockRelativeLuminance']
        page.text(f"{facts['ride']}, step {facts['toStep']} (picture {picture} of the stretch), {NAMES[WINDOW]}: the block of row {row}, column {col} (its corner at {x0}, {y0} CSS px)", 19, True)
        page.row([('THE GAME AS IT IS (no light pass, no coded shadow)', big(today), [f"the block's mean relative luminance {lu['theGameAsItIs']:.3f}"]),
                  ('THE PLAN\'S FALLBACK AS LAID (the coded shadows alone)', big(fall), [f"the block's mean relative luminance {lu['theFallback']:.3f}; {said['pxOfTheBlockDarkerInTheFallback']} of its {BLOCK * BLOCK} px darker, {said['pxOfTheBlockBrighterInTheFallback']} brighter"]),
                  (f'WHAT THE FALLBACK CHANGES, made {STRONGER} times stronger to be seen', big(change), ['every px that differs between the two stills'])])
    seen = os.path.join(HERE, 'fallback-places-seen.txt')
    if os.path.exists(seen):
        page.text(open(seen).read().strip(), 17)
    page.save("Dusk Knight - Working - the plan's fallback at its new places of flashes, the game as it is and with the coded shadows", record)
    with open(os.path.join(OUT, 'fallback-places-leaf.json'), 'w') as f:
        json.dump(record, f, indent=1); f.write('\n')


if __name__ == '__main__':
    main()
