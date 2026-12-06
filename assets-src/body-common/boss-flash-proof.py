#!/usr/bin/env python3
"""A BOSS WHEN HIT: HOW OFTEN HE STANDS WHITE, AND TWO OFFERS OF A CAP. One sheet, nothing built.

The lead's row of Dec 6, 2026, 2:14 PM MT: "A BOSS WHEN HIT IS A FLAT WHITE CUTOUT in 3 of 4 sampled frames of a thick
fight: measure the share of frames a boss stands white through one fight with Flashing on, say what the plan gives for
the flash (its length, and whether a new hit starts it again), and offer a cap so that his picture is read between
hits. If the flash is not yours, pass the row to its owner and say so." No picture is generated.

  node src/world/bodies/dev/boss-flash.mjs
  python3 assets-src/body-common/boss-flash-proof.py

Reads out/work/bodies/boss-flash/BOSS-FLASH.json and its stills: the real level of land 1 as the game draws it, a
stored ride of the repo played step for step; the boss, his fight and its thickest second found by the rules alone;
every step of that second drawn three ways and cut by one box about the boss (`built` the game's own; `capped` and
`rest` the page's levers: dev.ts, bossHit). MEASURED here on the stills: in which frames the boss is white (the share
of the box's pixels that are white), and inside his shape (the pixels white in the frame as built) how much of his
picture is left (the spread of the luminance there: none in a flat cutout). THE SCRIPT STOPS where the frames the
pixels call white are not the frames the scene flags, where a lever changed a frame the scene does not flag, or where
a lever left a frame it should change as it was.
Writes assets-src/body-common/proof/boss-flash.json (tests/world/bodies/boss-flash.test.ts holds it) and one sheet.
The sizes below are the sheet's own, none a number of the game.
"""
import hashlib, importlib.util, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import sheet as S

OUT = os.path.join(ROOT, 'out', 'work', 'bodies', 'boss-flash')
PROOF = os.path.join(HERE, 'proof')
STEM = "Dusk Knight - A boss when hit, the white as built beside two offers of a cap, each step of the thickest second of a fight"
STATUS = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."
# what the measure stands on of the bodies' own: a change of it after the measure makes its test red (the flag and its rest are the scene's)
SOURCES = ['src/world/bodies/plan.ts']
WHITE = 250        # a pixel is white where each of its three colours is this or more, of 255
SEEN = 0.01        # the boss stands white in a frame where this share of his box is white
CELL_RADII = 2     # a frame at 100 percent: this many of the boss's radii to each side of his ground point,
CELL_UP, CELL_DOWN = 3, 0.5   # this many over it (he stands up from it) and this many under it
THUMB = 38         # a frame of the strip of the whole second, in px a side
SHOWN = 10         # the frames of a row at 100 percent
PAD, GAP = 8, 14
GROUND, WORDS, TITLE, HIT, PICKED = (24, 24, 26), (236, 236, 236), (255, 222, 150), (255, 170, 60), (120, 200, 255)
WAYS = {
    'built': "AS BUILT (Flashing on): the boss's whole shape in white while the scene's flag of a hit stands",
    'capped': "OFFER A, THE CAPPED PULSE: the same flag, and on a boss the look Flashing `reduced` has today (the white shape at the capped opacity of src/world/bodies/plan.ts, HIT_LOOK.reducedAlpha, his picture read through it)",
    'rest': "OFFER B, A LONGER REST: the whole white shape, but of the scene's flashes on a boss only one a second (the rest the scene keeps under Flashing `reduced`, `flash_vignette_pulse_max_per_s`)",
}


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def lum(a):
    c = a.astype(np.float64) / 255.0
    lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return lin @ np.array([0.2126, 0.7152, 0.0722])


def font(size):
    return ImageFont.load_default(size=size)


def label(text, width, colour=WORDS, size=15):
    f = font(size)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    lines = S.wrap(probe, text, f, width)
    im = Image.new('RGB', (width, round(size * 1.35) * len(lines) + 2), GROUND)
    d = ImageDraw.Draw(im)
    for i, l in enumerate(lines):
        d.text((0, i * round(size * 1.35)), l, font=f, fill=colour)
    return im


def under(parts, gap=GAP):
    w = max(p.width for p in parts)
    out = Image.new('RGB', (w, sum(p.height for p in parts) + gap * (len(parts) - 1)), GROUND)
    y = 0
    for p in parts:
        out.paste(p, (0, y))
        y += p.height + gap
    return out


def main():
    said = json.load(open(os.path.join(OUT, 'BOSS-FLASH.json')))
    views = json.load(open(os.path.join(ROOT, 'src', 'data', 'views.json')))['prose']
    hz = said['stepHz']
    fight, flag, box = said['fight'], said['flag'], said['box']
    first = fight['thick']['from']
    pics, facts = {}, {}
    for way in WAYS:
        w = said['ways'][way]
        if len(w['stills']) != hz or [s['step'] for s in w['stills']] != list(range(first, first + hz)):
            sys.exit(f'STOPPED: {way}: the stills are not the {hz} steps of the thickest second')
        pics[way] = []
        for s in w['stills']:
            path = os.path.join(ROOT, s['file'])
            if sha(path) != s['sha256']:
                sys.exit(f"STOPPED: {s['file']} is not the still the facts name")
            pics[way].append(np.asarray(Image.open(path).convert('RGB')))
    flags = [s['flag'] == '1' for s in said['ways']['built']['stills']]
    if not any(flags):
        sys.exit('STOPPED: the scene flags no step of the thickest second')
    white = {way: [float((pics[way][i].min(axis=2) >= WHITE).mean()) for i in range(hz)] for way in WAYS}
    stands = {way: [x >= SEEN for x in white[way]] for way in WAYS}
    # 1. the pixels and the flag say one thing of the game's own picture
    if stands['built'] != flags:
        sys.exit(f"STOPPED: as built the boss is white in the frames {[first + i for i in range(hz) if stands['built'][i]]}, the scene flags {[first + i for i in range(hz) if flags[i]]}")
    let = {way: [c == '1' for c in said['ways'][way]['theSecond']] for way in WAYS}
    if let['built'] != flags or let['capped'] != flags:
        sys.exit('STOPPED: the lever noted another flag than the scene handed')
    spread = {way: [] for way in WAYS}
    for i in range(hz):
        same = {way: bool((pics[way][i] == pics['built'][i]).all()) for way in WAYS}
        if not flags[i]:
            # 2. a lever changes no frame the scene does not flag
            if not (same['capped'] and same['rest']):
                sys.exit(f'STOPPED: step {first + i} carries no flag and a lever changed its picture ({same})')
            continue
        # 3. and changes every frame it should
        if same['capped']:
            sys.exit(f'STOPPED: step {first + i}: the capped pulse is the picture as built')
        if same['rest'] != let['rest'][i]:
            sys.exit(f"STOPPED: step {first + i}: the longer rest {'let the flash through and changed' if let['rest'][i] else 'dropped the flash and left'} the picture as built")
        shape = pics['built'][i].min(axis=2) >= WHITE
        for way in WAYS:
            spread[way].append(float(lum(pics[way][i])[shape].std()))
    for way in WAYS:
        w = said['ways'][way]
        facts[way] = {
            'lever': w['lever'], 'fightSteps': w['steps'], 'fightStepsWhite': w['shown'], 'fightShare': round(w['share'], 4), 'fullestSecond': w['fullestSecond'],
            'secondLetThrough': sum(let[way]), 'secondFramesWhite': sum(stands[way]),
            'whiteShareMost': round(max(white[way]), 4), 'spreadInShapeLeast': round(min(spread[way]), 4), 'spreadInShapeMost': round(max(spread[way]), 4),
        }
    if facts['capped']['secondFramesWhite'] != 0:
        sys.exit('STOPPED: under the capped pulse the boss still stands white in a frame')
    if not facts['built']['spreadInShapeMost'] < facts['capped']['spreadInShapeLeast']:
        sys.exit('STOPPED: the capped pulse leaves no more of the picture inside the shape than the white as built')

    # the sheet: a way a block; the whole second small, then two rows at 100 percent
    side, tall = round(2 * CELL_RADII * box['radiusPx']), round((CELL_UP + CELL_DOWN) * box['radiusPx'])
    off, top = (box['side'] - side) // 2, max(0, box['side'] // 2 - round(CELL_UP * box['radiusPx']))
    lead_in = 2
    start = max(0, min(hz - SHOWN, flags.index(True) - lead_in))
    runs = list(range(start, start + SHOWN))
    even = [round(i * hz / SHOWN) for i in range(SHOWN)]
    width = SHOWN * side + (SHOWN - 1) * PAD
    hits = [s['hit'] for s in said['ways']['built']['stills']]
    blocks = []
    for way in WAYS:
        f = facts[way]
        head = label(f"{WAYS[way]}. MEASURED: white in {f['secondFramesWhite']} of the {hz} frames of this second; through the whole fight the white is shown on {f['fightStepsWhite']} of {f['fightSteps']} steps ({100 * f['fightShare']:.1f} percent), at most {f['fullestSecond']} of {hz} in any one second. Inside his shape at the flagged frames the luminance spreads by {f['spreadInShapeLeast']:.3f} to {f['spreadInShapeMost']:.3f} (0 is a flat cutout).", width, TITLE, 17)
        strip = Image.new('RGB', (width, THUMB + 8), GROUND)
        d = ImageDraw.Draw(strip)
        step = width / hz
        for i in range(hz):
            x = round(i * step)
            strip.paste(Image.fromarray(pics[way][i][top:top + tall, off:off + side]).resize((THUMB, round(THUMB * tall / side)), Image.LANCZOS), (x, 0))
            if hits[i]:
                d.rectangle([x, THUMB + 2, x + THUMB - 1, THUMB + 4], fill=HIT)
            if i in runs:
                d.rectangle([x, THUMB + 5, x + THUMB - 1, THUMB + 7], fill=PICKED)
        rows = [head, label(f"THE WHOLE SECOND, {hz} frames left to right, each a small copy of the frame (orange under a frame: a hit not guarded lands at that step; blue: the frames of the first row below)", width), strip]
        for name, picks in ((f"{SHOWN} STEPS ONE AFTER ANOTHER about the first flash of the second, at 100 percent (steps {first + runs[0]} to {first + runs[-1]})", runs), (f"EVERY {hz // SHOWN}TH STEP of the second, at 100 percent: what a clip sampled evenly holds", even)):
            row = Image.new('RGB', (width, tall), GROUND)
            for n, i in enumerate(picks):
                row.paste(Image.fromarray(pics[way][i][top:top + tall, off:off + side]), (n * (side + PAD), 0))
            rows += [label(name, width), row]
        blocks.append(under(rows, gap=4))
    body = under(blocks)
    framed = Image.new('RGB', (body.width + 2 * GAP, body.height + 2 * GAP), GROUND)
    framed.paste(body, (GAP, GAP))

    b, c, r = facts['built'], facts['capped'], facts['rest']
    lines = [
        f"THE REAL LEVEL (the lead's row of Dec 6, 2026, 2:14 PM MT): land 1 as the game draws it, the stored ride {said['fight']['ride']} played step for step, {said['window']} {said['width']}x{said['height']} at {box['pxPerL']:.2f} px a L, Flashing on. FOUND BY THE RULES ALONE: the boss hit most is {fight['body']} (id {fight['id']}): {fight['hits']} hits not guarded from step {fight['first']} to {fight['last']} ({(fight['last'] - fight['first']) / hz:.1f} s, {fight['hits'] / ((fight['last'] - fight['first']) / hz):.2f} a second); its thickest second begins at step {first} and holds {fight['thick']['hits']} hits.",
        f"MEASURED AS BUILT: the scene flags a hit on {flag['flagged']} of the fight's {flag['steps']} steps ({100 * flag['share']:.1f} percent): {flag['flashes']} flashes, each {flag['flashStepsLeast']} to {flag['flashStepsMost']} steps long, never begun less than {flag['startToStartLeast']} steps after the last; the fullest second holds {flag['fullestSecond']['flagged']} flagged steps of {hz}. In the {hz} stills of the thickest second the boss is a whole white shape in exactly the flagged frames ({b['secondFramesWhite']}), white over up to {100 * b['whiteShareMost']:.1f} percent of his box. THE 3 OF 4 of the row is not found in this ride: a frame taken at any step is white about one time in {round(1 / flag['share'])}; one taken at the step of a hit that starts a flash is always white.",
        f"THE PLAN: `HitFlash` lasts {views['HitFlash_s']['value']} s (game-plan/GAME-PLAN-settings.md l.97; ENEMIES-animation.md l.87 and l.112), which is {round(views['HitFlash_s']['value'] * hz)} steps of the rules' {hz} a second. No line of the plan says whether a new hit starts it again. THE SCENE (src/scenes/level/model.ts, case enemyHit; kinds.ts, hitFlashMostPerS; the manager's BUILD-55) lets a later hit neither hold a flash nor begin one before the rest of the plan's most flashes a second has passed (GAME-PLAN-settings.md l.353). The flag and its rest are the scene builder's; the look laid while the flag stands is the bodies' painter's (src/world/bodies/plan.ts, hitLookOf), read by the painters of the great bodies too.",
        f"TWO OFFERS, each a lever of the dev page on the same steps, NOTHING BUILT. A: on a body of the form boss alone the capped pulse in place of the whole white: white in {c['secondFramesWhite']} frames, his picture read in every frame, the hit still told (the look only: the bodies' painter's to build). B: the whole white kept and the rest lengthened for a boss to one flash a second ({r['lever']['restSteps']} steps): white on {r['fightStepsWhite']} steps of the fight ({100 * r['fightShare']:.1f} percent), at most {r['fullestSecond']} of {hz} in a second (the scene builder's to build). THE PAINTER'S PICK: A. A fresh eye would fault as built, by the kinds of kit/FAULTS.md: `flicker or pop` and `flat or plastic material`: the boss's own drawing is gone for {flag['flashStepsMost']} frames at each flash, up to {flag['fullestSecond']['flagged']} of {hz} frames a second, a flat shape with no part of him told; under B the flat shape stays, rarer, and most hits show nothing on him; under A a pale wash flickers on him as often as the white does today.",
        "THE SHEET'S FLOOR is land 1's painted floor as the game draws it. The script stops where the white frames are not the flagged frames, where a lever changed a frame with no flag, or where a lever left a flagged frame it should change as built. No comparison set holds an approved key of a boss at a hit: no picture here carries a number of the look.",
        STATUS,
    ]
    out = S.legend(framed, "A BOSS WHEN HIT: the white as built beside two offers of a cap, every step of the thickest second of a fight in the real level, upright phone", lines)
    os.makedirs(PROOF, exist_ok=True)
    for f in os.listdir(PROOF):
        if f.startswith(STEM):
            os.remove(os.path.join(PROOF, f))
    file = f"{STEM}, upright phone, {S.main_of()} - {out.width}x{out.height}.jpg"
    size = S.write(out, os.path.join(PROOF, file))
    record = {
        'tree': said['tree'], 'browser': said['browser'], 'drawing': said['drawing'], 'page': said['page'],
        'sources': {f: sha(os.path.join(ROOT, f)) for f in SOURCES},
        'ride': fight['ride'], 'window': said['window'], 'width': said['width'], 'height': said['height'], 'pxPerL': round(box['pxPerL'], 4), 'stepHz': hz,
        'boss': {'id': fight['id'], 'body': fight['body'], 'hits': fight['hits'], 'guardedHits': fight['guardedHits'], 'first': fight['first'], 'last': fight['last'], 'thickFrom': first, 'thickHits': fight['thick']['hits']},
        'flag': {k: flag[k] for k in ('steps', 'flagged', 'plain', 'notListed', 'flashes', 'flashStepsLeast', 'flashStepsMost', 'startToStartLeast')} | {'share': round(flag['share'], 4), 'fullestSecond': flag['fullestSecond']['flagged']},
        'plan': {'HitFlash_s': views['HitFlash_s']['value'], 'flash_vignette_pulse_max_per_s': views['flash_vignette_pulse_max_per_s']['value']},
        'white': WHITE, 'seen': SEEN, 'theSecond': {way: said['ways'][way]['theSecond'] for way in WAYS}, 'ways': facts, 'sheet': file,
    }
    json.dump(record, open(os.path.join(PROOF, 'boss-flash.json'), 'w'), indent=1)
    print(f'{file}  {size} bytes')
    for way in WAYS:
        f = facts[way]
        print(f"MEASURED {way}: white in {f['secondFramesWhite']} of {hz} frames of the second; the fight {f['fightStepsWhite']} of {f['fightSteps']} ({100 * f['fightShare']:.1f} percent), most in a second {f['fullestSecond']}; spread in the shape {f['spreadInShapeLeast']:.3f} to {f['spreadInShapeMost']:.3f}")


if __name__ == '__main__':
    main()
