#!/usr/bin/env python3
"""THE OFFERS OF KEY 2 OF THE OGRE-KNIGHT'S WIND-UP, ONE SHEET FOR A RULING, NOTHING BUILT (the lead, Dec 6, 2026, 7:09 PM MT:
"the 2 takes left go to a key 2 with both feet planted, the weight on the rear heel, the upper rim of the slab tipped
forward ... If neither of the 2 takes gives the rim forward, STOP and send the sheet: I rule then between take 5 key 2
mended by hand and the tell of two keys (1 then 3)").

  python3 assets-src/body-la1-ogre-knight/windup-key2-offers.py [--floors <a tree's out/work/bodies>]

A row an offer: the idle, key 1, the offer's key 2 and key 3, at the game's size on the upright phone on the darkest and
on the palest place of land 1's painted floor (the floor as the game draws it: out/work/bodies/FLOOR-PAINTED.json of
node src/world/bodies/dev/still.mjs --floor painted; its places by look-proof.py), then the three keys each pixel
ZOOM times. THE FIGURES ARE REDUCED BY THIS SCRIPT, NOT LAID BY THE GAME'S PAINTER: no baked edge, no shadow, no lean
of the clip; the sheet is for the choice of a pose alone, and what is chosen is cut, edged, baked and proved by
windup-proof.py before it rides. THE SIZE is the part's own and typed nowhere: a sheet's first figure is brought to
the approved figure's height (keys.json, reference; cut-keys.py's one factor a sheet), that height is the body's
length in L (part.json, size), and the window's px a L is the floor still's own. Key 1 is shown CUT TO THE IDLE'S
HEIGHT (the lead's ruling of 7:09 PM MT). ZOOM, CLEAR and the layout are the sheet's own.
"""
import importlib.util, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
import sheet as S   # noqa: E402


def load(name):
    spec = importlib.util.spec_from_file_location(name.replace('-', '_'), os.path.join(HERE, name + '.py'))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


look = load('look-proof')
WINDOW, NAME = 'phoneUpright', 'upright phone'
ZOOM = look.ZOOM
CLEAR = 0.12     # clear floor round the widest figure, in L: the sheet's own layout
SEEN = 32        # of 255: a pixel of a take with more cover than this is paint (the figures of a sheet are told apart by it)
GROUND, WORDS, GAP, PAD, LABEL = (22, 22, 24), (232, 228, 216), 4, 16, 18
# THE SHEET IN proof/ WAS MADE AT 52508290, when take 5 and its cut lay in windup-take5/ and take 6 in not-kept/ (nothing rode).
# After the lead's ruling of 7:19 PM MT they are the part's own (original/, keys/), and key 1 is cut to the idle's height by cut-keys.py:
# run today, the script reads them there, and its line of key 1 says the same height twice.
# The offers: (its word on the sheet, the picture, which figure of it from the left, the picture whose first figure sets its scale).
OFFERS = (
    ('A', "take 5's key 2 as it lies: the slab thrown up, the front leg thrown out, the rim leaning back", 'original/t5_windup.png', 3, 'original/t5_windup.png'),
    ('B', "take 6's key 2: both feet planted, the weight on the rear heel; the rim still leans back", 'original/t6_windup.png', 3, 'original/t6_windup.png'),
    ('C', "take 7's key 2 (asked with the paste-up of row D passed in): planted; the rim still leans back", 'not-kept/t7_windup.png', 3, 'not-kept/t7_windup.png'),
    ('D', "NOT PAINTED, a paste-up by script: take 6's key 2 with its slab mirrored so that the rim leans forward (the arm a flat bar): what a mend by hand would paint", 'passed-in/t7-guide.png', 1, 'original/t6_windup.png'),
    ('E', "no key 2: the tell of two keys, 1 then 3", None, 0, None),
)
STEM = "Dusk Knight - The Ogre-Knight's wind-up, the offers of key 2 for a ruling (take 5, take 6, take 7, a paste-up with the rim forward, and the tell of two keys), reduced by script to the game's size"
STATUS = ("Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line "
          "before Brandon's word in writing.")
# What a fresh eye sees, written after the look at the sheet at its full size (the painter's word, no measure).
EYE = "WHAT A FRESH EYE SEES (the painter's word after the look at this sheet at its full size, Dec 6, 2026, 7:16 PM MT; no measure, by the kinds of kit/FAULTS.md): A is the largest change of outline and the one that reads wrong: a stagger or a kick, a foot in the air (`one thing reads as another`, `motion that stutters or floats`). B stands: both feet down, he sits back and the slab comes up off his chest with his head clear of it: at the game's size it reads as a heavy body gathering behind its shield, and the outline is wider and lower than key 1's; its only departure is the rim, which leans back where the plan says forward (l.170). C is B with less of it: taller, the slab nearer the chest, the least change from key 1. D shows what the plan's words give: the slab's top juts out in front of him and the outline is plainly another; but it is a paste-up, the arm is a bar and the cut edges show: as it lies it is `unfinished`, and a mend by hand must paint an arm and the tunic behind the slab. E has no warning between key 1 and the crouch: the tell is two stills, the second 0.5 s before the strike. MY PICK: B rides now (cut, edged, baked, judged and shown by the game's painter first); D as a mend by hand of B is the better picture by the plan's words and is asked of the lead as a row behind it, not built on my own word."


def figures(path):
    """The figures of a take, left to right: its paint cut at the widest columns with none."""
    im = Image.open(os.path.join(HERE, path)).convert('RGBA')
    cols = (np.asarray(im)[:, :, 3] > SEEN).any(axis=0)
    runs, start = [], None
    for x, on in enumerate(list(cols) + [False]):
        if on and start is None:
            start = x
        elif not on and start is not None:
            runs.append([start, x])
            start = None
    out = []
    for a, b in runs:
        part = im.crop((a, 0, b, im.height))
        box = Image.fromarray(((np.asarray(part)[:, :, 3] > SEEN) * 255).astype(np.uint8)).getbbox()
        out.append(part.crop(box))
    return out


def cut(path):
    im = Image.open(os.path.join(HERE, path)).convert('RGBA')
    return im.crop(Image.fromarray(((np.asarray(im)[:, :, 3] > SEEN) * 255).astype(np.uint8)).getbbox())


def main():
    at = sys.argv[sys.argv.index('--floors') + 1] if '--floors' in sys.argv else os.path.join(ROOT, 'out', 'work', 'bodies')
    floors = json.load(open(os.path.join(at, 'FLOOR-PAINTED.json')))
    st = next(s for s in floors['stills'] if s['window'] == WINDOW)
    px_l = st['pxPerL']
    still = Image.open(os.path.join(at, os.path.basename(st['file']))).convert('RGB')
    part, spec = json.load(open(os.path.join(HERE, 'part.json'))), json.load(open(os.path.join(HERE, 'keys.json')))
    ref_h = spec['reference']['heightPx']
    per_px = part['size']['L'] / part['size']['px'] * px_l          # a pixel of a cut key, in the window's px
    def small(im, by):
        return im.resize((max(1, round(im.width * by)), max(1, round(im.height * by))), Image.LANCZOS)
    idle = small(cut('keys/idle-1.png'), per_px)
    k1, k3 = cut('keys/windup-1.png'), cut('keys/windup-3.png')
    key1 = small(k1, per_px * cut('keys/idle-1.png').height / k1.height)    # cut to the idle's height
    key3 = small(k3, per_px)
    rows_of, facts = [], {'made': 'assets-src/body-la1-ogre-knight/windup-key2-offers.py', 'window': WINDOW, 'pxPerL': px_l, 'zoom': ZOOM, 'floorOf': floors.get('seed'),
                          'key1': {'asCutPx': [round(k1.width * per_px), round(k1.height * per_px)], 'shownPx': list(key1.size)}, 'idlePx': list(idle.size), 'key3Px': list(key3.size), 'offers': {}}
    for letter, word, path, nth, cal in OFFERS:
        key2 = None
        if path:
            figs = figures(path)
            cal_h = figures(cal)[0].height
            if nth > len(figs):
                sys.exit(f'STOPPED: {path} holds {len(figs)} figures, the offer names its figure {nth}')
            key2 = small(figs[nth - 1], per_px * ref_h / cal_h)
            facts['offers'][letter] = {'what': word, 'from': path, 'figure': nth, 'scaleBy': cal, 'px': list(key2.size)}
        else:
            facts['offers'][letter] = {'what': word}
        rows_of.append((letter, word, [('idle', idle), ('key 1, cut to the idle\'s height', key1), *([(f'key 2, offer {letter}', key2)] if key2 else []), ('key 3', key3)]))
    widest = max(im.width for _, _, cells in rows_of for _, im in cells)
    tallest = max(im.height for _, _, cells in rows_of for _, im in cells)
    side = max(widest, tallest) + 2 * int(np.ceil(CLEAR * px_l))
    found, _ = look.places(still, side, px_l)
    under = {place: still.crop((x, y, x + side, y + side)) for place, (lum, x, y) in found.items()}
    facts['floors'] = {place: {'atPx': [x, y], 'sidePx': side, 'luminance': lum} for place, (lum, x, y) in found.items()}
    font, bold = ImageFont.load_default(size=13), ImageFont.load_default(size=16)

    def cell(im, place):
        c = under[place].convert('RGBA')
        c.alpha_composite(im, ((side - im.width) // 2, side - int(np.ceil(CLEAR * px_l)) - im.height))
        return c.convert('RGB')

    rows = []
    for letter, word, cells in rows_of:
        made = [(cell(im, place), f'{name}, {place}') for place in ('darkest', 'palest') for name, im in cells]
        made += [(cell(im, 'darkest').resize((side * ZOOM, side * ZOOM), Image.NEAREST), f'{name}, each pixel {ZOOM} times') for name, im in cells[1:]]
        row = Image.new('RGB', (sum(im.width for im, _ in made) + GAP * (len(made) - 1), max(im.height for im, _ in made) + LABEL), GROUND)
        draw, x = ImageDraw.Draw(row), 0
        for im, t in made:
            draw.text((x + 2, 1), t if im.width > side else t.replace(", cut to the idle's height", ' (cut)'), font=font, fill=WORDS)
            row.paste(im, (x, LABEL))
            x += im.width + GAP
        rows.append((f'OFFER {letter}: {word}', row))
    body = Image.new('RGB', (max(r.width for _, r in rows) + 2 * PAD, sum(r.height + LABEL + GAP + 6 for _, r in rows) + 2 * PAD), GROUND)
    draw, y = ImageDraw.Draw(body), PAD
    for word, r in rows:
        draw.text((PAD, y), word, font=bold, fill=WORDS)
        body.paste(r, (PAD, y + LABEL + 4))
        y += r.height + LABEL + GAP + 6
    words = [
        f"FOR A RULING, NOTHING BUILT: each row is the tell as it would stand with one offer of key 2: the idle, key 1 and key 3 of take 5 (ruled to stay) and the offer between them, at the game's size on the {NAME} ({px_l:.2f} px a L at the view 0.75 of a level of land 1), on the darkest and on the palest place of the floor; then the keys each pixel {ZOOM} times on the darkest.",
        "THE FIGURES ARE REDUCED BY SCRIPT, NOT LAID BY THE GAME'S PAINTER: no baked dark edge, no shadow, no lean of the clip. The size is the part's own (a sheet's first figure brought to the approved figure's height, as cut-keys.py does). What is ruled is cut, edged, baked, judged and shown by the game's painter before it rides.",
        f"KEY 1 is shown cut to the idle's height (the lead, 7:09 PM MT): {facts['key1']['asCutPx'][1]} px as cut, {key1.height} px here; the idle {idle.height} px.",
        "THE TAKES (all gpt_image_2_6_flare; the lead's 6 are used, none is left): take 6 (7:11 PM MT) and take 7 (7:13 PM MT) both asked the upper rim of the slab tipped forward (game-plan/ENEMIES-behaviours.md l.170) with both feet planted (l.36); both gave the feet and the weight, NEITHER GAVE THE RIM FORWARD, take 7 not even with the paste-up of row D passed in as its guide. In both, figures 2 and 4 were painted anew as the standing figure and are of no use: only their third figure is an offer.",
        EYE or 'WHAT A FRESH EYE SEES: not yet looked at.',
        "THE SHEET'S FLOOR is land 1's painted floor as the game draws it: the darkest and the palest place of the upright phone's still of it.",
        STATUS,
    ]
    out = S.legend(body, "THE OGRE-KNIGHT'S WIND-UP OF THE SHIELD SHOVE: THE OFFERS OF KEY 2, for the lead's ruling", words)
    proof = os.path.join(HERE, 'proof')
    for f in os.listdir(proof):
        if f.startswith(STEM[:70]):
            os.remove(os.path.join(proof, f))
    file = f"{STEM}, {NAME}, {S.main_of()} - {out.width}x{out.height}.jpg"
    facts['sheet'] = {'file': file, 'bytes': S.write(out, os.path.join(proof, file))}
    facts['eye'] = EYE
    json.dump(facts, open(os.path.join(proof, 'windup-key2-offers.json'), 'w'), indent=1)
    print(f"WRITTEN {file} ({facts['sheet']['bytes']} bytes)")
    print('MEASURED', json.dumps({k: v.get('px') for k, v in facts['offers'].items()}), 'key1', facts['key1'], 'idle', facts['idlePx'], 'key3', facts['key3Px'])


if __name__ == '__main__':
    main()
