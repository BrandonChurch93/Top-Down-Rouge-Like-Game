#!/usr/bin/env python3
"""A BOSS WHEN HIT: THE CAPPED PULSE AS BUILT, BESIDE THE WHOLE WHITE AS IT STOOD. One sheet and its record.

The lead's row of Dec 6, 2026, 2:14 PM MT: "A BOSS WHEN HIT IS A FLAT WHITE CUTOUT in 3 of 4 sampled frames of a thick
fight: measure the share of frames a boss stands white through one fight with Flashing on, say what the plan gives for
the flash (its length, and whether a new hit starts it again), and offer a cap so that his picture is read between
hits." The lead's ruling of 3:36 PM MT on the first sheet: "OFFER A YES, as a working value of mine that Brandon may
change: on a body of the form boss alone, with Flashing on, the capped pulse that Flashing reduced has today, his
picture read in every frame; a regular and an elite keep the whole white of the plan". Built in
src/world/bodies/plan.ts (HIT_CAPPED_FORM, hitLookOf). No picture is generated.

  node src/world/bodies/dev/boss-flash.mjs
  python3 assets-src/body-common/boss-flash-proof.py

Reads out/work/bodies/boss-flash/BOSS-FLASH.json and its stills: the real level of land 1 as the game draws it, a
stored ride of the repo played step for step; the boss, his fight and its thickest second found by the rules alone;
every step of that second drawn two ways and cut by one box about the boss (`built` the game's own, the capped pulse;
`white` the page's lever: dev.ts, bossHit, the whole white as it stood before the ruling). MEASURED here on the
stills: in which frames the boss is white (the share of the box's pixels that are white), and inside his shape (the
pixels white in the frame of the whole white) how much of his picture is left (the spread of the luminance there:
none in a flat cutout). THE SCRIPT STOPS where the frames the pixels call white under the lever are not the frames
the scene flags, where the two ways differ in a frame the scene does not flag, where the game's own way is white in
any frame, or where it leaves a flagged frame as the whole white has it.
THE FLASH'S WHITE, AND NO OTHER WHITE OF THE LEVEL (Dec 6, 2026, 6:35 PM MT, on the head of round T54, the lead's
word of 6:13 PM MT for the measure made anew there): a pixel counts where it is white in the frame AND NOT white in
the frame of Flashing off at the same step. Off lays no flash (the script proves it below, 2c), so what is white there
is the level's own: on that head a white sweep of the knight's blow crosses the boss's box in frames the scene does
not flag, and by the plain count of white pixels it read as a flash of the boss. The white of the level in the box
is written to the record beside (`whiteNotOfTheFlash`). Of Flashing off itself this count is nought by its making:
what holds off is 2c (no flash laid where on lays one) and its own frames on the sheet.
WHITE BESIDE THE FLAG (Dec 10, 2026, on main 57b00891, the measure made anew for the keeper's row O1448): the white
of a blow is now paler under Flashing off than under on, so the count above leaves a part of it standing with
Flashing on (step 14938 of this ride, 1.1 percent of the box; the script first stopped there). In a frame the scene
does not flag, where the whole white and the game's own way are one picture pixel for pixel, no painter of a body
has laid a hit's look: the white there is another painter's. It is counted to no way and written to the record
(`whiteNotOfTheFlash.besideTheFlag`). In a flagged frame nothing is counted out by this.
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
STEM = "Dusk Knight - A boss when hit, the capped pulse as built with Flashing on, reduced and off, beside the whole white as it stood, each step of the thickest second of a fight"
STATUS = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."
# what the measure stands on of the bodies' own: a change of it after the measure makes its test red (the flag and its rest are the scene's)
SOURCES = ['src/world/bodies/plan.ts', 'src/world/bodies/index.ts', 'src/world/bodies/big/index.ts']
# a pixel is white (blown out) where its L* is this or more: a measure by lightness (the lead's ruling of Dec 6, 2026,
# 10:52 PM MT). Before the wiring of addendum 047 it was white where each of its three colours was 250 or more of 255,
# which a warm white whose blue is 222 never is.
BLOWN_L = 90
SEEN = 0.01        # the boss stands white in a frame where this share of his box is white
CELL_RADII = 2     # a frame at 100 percent: this many of the boss's radii to each side of his ground point,
CELL_UP, CELL_DOWN = 3, 0.5   # this many over it (he stands up from it) and this many under it
THUMB = 38         # a frame of the strip of the whole second, in px a side
SHOWN = 10         # the frames of a row at 100 percent
PAD, GAP = 8, 14
GROUND, WORDS, TITLE, HIT, PICKED = (24, 24, 26), (236, 236, 236), (255, 222, 150), (255, 170, 60), (120, 200, 255)
WAYS = {
    'built': "AS BUILT, THE CAPPED PULSE (Flashing on): while the scene's flag of a hit stands a boss wears the look Flashing `reduced` has (the white shape at the capped opacity of src/world/bodies/plan.ts, HIT_LOOK.reducedAlpha, his picture read through it)",
    'white': "AS IT STOOD BEFORE THE RULING, THE WHOLE WHITE (Flashing on; the page's lever: the boss's painter asked by itself, not as a body of the form boss): his whole shape in white while the flag stands, as a regular and an elite still have it",
    'reduced': "FLASHING REDUCED, as built and as before the ruling (the scene handed the word `reduced`): the capped pulse, for the tint's own time from the hit",
    'off': "FLASHING OFF, as built and as before the ruling (the scene handed the word `off`): no flash is laid on him",
}
# the ways the game itself draws under a word of Flashing other than on: a shorter block, and no frame of them may be white
WORDS_OF = ('reduced', 'off')


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def lstar(a):
    """L* of CIE L*a*b* of each pixel."""
    y = lum(a)
    return np.where(y > 216 / 24389, 116 * np.cbrt(y) - 16, y * 24389 / 27)


def hexa(rgb):
    return f'#{rgb:06X}'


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


def short_said(flag):
    """The flashes shorter than the longest, in words for the legend: where each stands."""
    if not flag['short']:
        return ''
    return ' (shorter: ' + '; '.join(f"{r['steps']} at step {r['from']}, {r['where']}" for r in flag['short']) + ')'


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
    flags = [s['flag'] == '1' for s in said['ways']['white']['stills']]
    if not any(flags):
        sys.exit('STOPPED: the scene flags no step of the thickest second')
    if said.get('pulse') is None:
        sys.exit('STOPPED: the stills name no colour of the hit: made by a tool of before the wiring of addendum 047')
    plain = {way: [lstar(pics[way][i]) >= BLOWN_L for i in range(hz)] for way in WAYS}
    laid = {way: [plain[way][i] & ~plain['off'][i] for i in range(hz)] for way in WAYS}   # the flash's white: not the level's own
    white = {way: [float(laid[way][i].mean()) for i in range(hz)] for way in WAYS}
    level = [float(plain['off'][i].mean()) for i in range(hz)]
    stands = {way: [x >= SEEN for x in white[way]] for way in WAYS}
    # WHITE BESIDE THE FLAG: no flag, the two ways one picture pixel for pixel, yet white with Flashing on: not a hit's look
    same = [bool((pics['built'][i] == pics['white'][i]).all()) for i in range(hz)]
    beside = [stands['white'][i] and not flags[i] and same[i] for i in range(hz)]
    beside_most = max([white['white'][i] for i in range(hz) if beside[i]], default=0.0)
    for way in ('white', 'built'):
        stands[way] = [stands[way][i] and not beside[i] for i in range(hz)]
    # 1. the pixels and the flag say one thing of the whole white
    if stands['white'] != flags:
        sys.exit(f"STOPPED: under the whole white the boss is white in the frames {[first + i for i in range(hz) if stands['white'][i]]}, the scene flags {[first + i for i in range(hz) if flags[i]]}")
    let = {way: [c == '1' for c in said['ways'][way]['theSecond']] for way in WAYS}
    if let['built'] != flags or let['white'] != flags:
        sys.exit('STOPPED: the lever noted another flag than the scene handed')
    # 2. the game's own way is white in no frame
    if any(stands['built']):
        sys.exit(f"STOPPED: as built the boss still stands white in the frames {[first + i for i in range(hz) if stands['built'][i]]}")
    # 2b. nor is he white in any frame under reduced or off
    for way in WORDS_OF:
        if said['ways'][way]['flashing'] != way or said['ways'][way]['lever']['way'] != 'built':
            sys.exit(f'STOPPED: {way}: the stills are not the game\'s own way under that word of Flashing')
        if any(stands[way]):
            sys.exit(f"STOPPED: under Flashing {way} the boss stands white in the frames {[first + i for i in range(hz) if stands[way][i]]}")
    # 2c. off is another picture than on in a flagged frame (no flash is laid), and so than the whole white in each
    if not any(flags[i] and not (pics['off'][i] == pics['built'][i]).all() for i in range(hz)):
        sys.exit('STOPPED: Flashing off is the picture of Flashing on in every flagged frame')
    if any(flags[i] and (pics['off'][i] == pics['white'][i]).all() for i in range(hz)):
        sys.exit('STOPPED: Flashing off is the picture of the whole white in a flagged frame')
    as_built = {way: sum(bool((pics[way][i] == pics['built'][i]).all()) for i in range(hz)) for way in WAYS}
    as_built_flagged = {way: sum(bool((pics[way][i] == pics['built'][i]).all()) for i in range(hz) if flags[i]) for way in WAYS}
    spread = {way: [] for way in WAYS}
    for i in range(hz):
        same = bool((pics['built'][i] == pics['white'][i]).all())
        if not flags[i]:
            # 3. the two ways are one picture in every frame the scene does not flag
            if not same:
                sys.exit(f'STOPPED: step {first + i} carries no flag and the two ways are not one picture')
            continue
        # 4. and two pictures in every frame it flags
        if same:
            sys.exit(f'STOPPED: step {first + i}: the capped pulse is the picture of the whole white')
        shape = laid['white'][i]
        for way in WAYS:
            spread[way].append(float(lum(pics[way][i])[shape].std()))
    # THE COLOUR OF THE WHOLE SHAPE, MEASURED: the commonest colour of the lever's blown out pixels in the flagged frames
    whole = np.concatenate([pics['white'][i][laid['white'][i]] for i in range(hz) if flags[i]])
    seen, counts = np.unique(whole, axis=0, return_counts=True)
    most = seen[int(counts.argmax())]
    whole_rgb, whole_share = (int(most[0]) << 16) | (int(most[1]) << 8) | int(most[2]), round(float(counts.max() / counts.sum()), 4)
    for way in WAYS:
        w = said['ways'][way]
        facts[way] = {
            'lever': w['lever'], 'flashing': w['flashing'], 'framesAsBuilt': as_built[way], 'flaggedFramesAsBuilt': as_built_flagged[way], 'fightSteps': w['steps'], 'fightStepsFlagged': w['shown'], 'fightShare': round(w['share'], 4), 'fullestSecond': w['fullestSecond'],
            'secondFlagged': sum(let[way]), 'secondFramesWhite': sum(stands[way]),
            'whiteShareMost': round(max(white[way][i] for i in range(hz) if not beside[i]), 4), 'spreadInShapeLeast': round(min(spread[way]), 4), 'spreadInShapeMost': round(max(spread[way]), 4),
        }
    if not facts['white']['spreadInShapeMost'] < facts['built']['spreadInShapeLeast']:
        sys.exit('STOPPED: the capped pulse leaves no more of the picture inside the shape than the whole white')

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
        if way in WORDS_OF:
            head = label(f"{WAYS[way]}. MEASURED: a whole white shape in {f['secondFramesWhite']} of the {hz} frames of this second (under this word the flag stands in {f['secondFlagged']} of them; through the whole fight on {f['fightStepsFlagged']} of {f['fightSteps']} steps, at most {f['fullestSecond']} of {hz} in any one second). The same picture as Flashing on as built, pixel for pixel, in {f['framesAsBuilt']} of the {hz} frames and in {f['flaggedFramesAsBuilt']} of the {sum(flags)} that on flags. In the frames on flags the luminance inside his shape spreads by {f['spreadInShapeLeast']:.3f} to {f['spreadInShapeMost']:.3f}.", width, TITLE, 17)
        else:
            head = label(f"{WAYS[way]}. MEASURED: a whole white shape in {f['secondFramesWhite']} of the {hz} frames of this second (the flag stands in {f['secondFlagged']}; through the whole fight on {f['fightStepsFlagged']} of {f['fightSteps']} steps, {100 * f['fightShare']:.1f} percent, at most {f['fullestSecond']} of {hz} in any one second). Inside his shape at the flagged frames the luminance spreads by {f['spreadInShapeLeast']:.3f} to {f['spreadInShapeMost']:.3f} (0 is a flat cutout).", width, TITLE, 17)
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
        for name, picks in ((f"{SHOWN} STEPS ONE AFTER ANOTHER about the first flash of the second under on, at 100 percent (steps {first + runs[0]} to {first + runs[-1]})", runs), (f"EVERY {hz // SHOWN}TH STEP of the second, at 100 percent: what a clip sampled evenly holds", even))[:1 if way in WORDS_OF else 2]:
            row = Image.new('RGB', (width, tall), GROUND)
            for n, i in enumerate(picks):
                row.paste(Image.fromarray(pics[way][i][top:top + tall, off:off + side]), (n * (side + PAD), 0))
            rows += [label(name, width), row]
        blocks.append(under(rows, gap=4))
    body = under(blocks)
    framed = Image.new('RGB', (body.width + 2 * GAP, body.height + 2 * GAP), GROUND)
    framed.paste(body, (GAP, GAP))

    b, w, r, o = facts['built'], facts['white'], facts['reduced'], facts['off']
    lines = [
        f"THE REAL LEVEL (the lead's row of Dec 6, 2026, 2:14 PM MT, and ruling of 3:36 PM MT): land 1 as the game draws it, the stored ride {said['fight']['ride']} played step for step, {said['window']} {said['width']}x{said['height']} at {box['pxPerL']:.2f} px a L, the word of Flashing handed to the scene as the app hands it. FOUND BY THE RULES ALONE: the boss hit most is {fight['body']} (id {fight['id']}): {fight['hits']} hits not guarded from step {fight['first']} to {fight['last']} ({(fight['last'] - fight['first']) / hz:.1f} s, {fight['hits'] / ((fight['last'] - fight['first']) / hz):.2f} a second); its thickest second begins at step {first} and holds {fight['thick']['hits']} hits.",
        f"THE FLAG, MEASURED (the scene's, unchanged): a hit is flagged on {flag['flagged']} of the fight's {flag['steps']} steps ({100 * flag['share']:.1f} percent): {flag['flashes']} flashes, each whole one {flag['wholeFlashStepsLeast']} to {flag['flashStepsMost']} steps long{short_said(flag)}, never begun less than {flag['startToStartLeast']} steps after the last; the fullest second holds {flag['fullestSecond']['flagged']} flagged steps of {hz}. THE PLAN: `HitFlash` lasts {views['HitFlash_s']['value']} s (game-plan/GAME-PLAN-settings.md l.97; ENEMIES-animation.md l.87 and l.112), {round(views['HitFlash_s']['value'] * hz)} steps of the rules' {hz} a second; no line of it says whether a new hit starts it again.",
        f"BUILT ON THE LEAD'S RULING, a working value Brandon may change: on a body of the form boss alone (a lord's body carries that form too), with Flashing on, the capped pulse Flashing `reduced` has; a regular and an elite keep the whole white of the plan. MEASURED on the {hz} stills of the thickest second: AS BUILT the boss is a whole white shape in {b['secondFramesWhite']} frames and his picture is read in each of the {b['secondFlagged']} flagged ones; AS IT STOOD he was a whole white shape in exactly those {w['secondFramesWhite']}, white over up to {100 * w['whiteShareMost']:.1f} percent of his box. The two ways are one picture in every frame without a flag. UNDER REDUCED AND OFF, which the ruling does not touch, he is a whole white shape in {r['secondFramesWhite']} and {o['secondFramesWhite']} frames; reduced is on's picture as built in {r['framesAsBuilt']} of the {hz} frames, off in {o['framesAsBuilt']}.",
        f"THE COLOURS READ (kit/addenda/047-a-hits-pulse-is-warm-white.md): the capped pulse is laid in {hexa(said['pulse'])}, the setting HitFlash_rgb as the page's painters hand it (src/world/bodies/plan.ts, hitPulseRgb, reducedHitTint). The whole shape of the lever is the lord's own painter's lay (src/world/bodies/lord.ts, the giants' painter's file): MEASURED, its commonest colour in the flagged frames is {hexa(whole_rgb)} ({100 * whole_share:.1f} percent of its blown out pixels). WHITE, HERE: a pixel whose L* is at least {BLOWN_L}, a measure by lightness (before the wiring: each of its three colours at least 250 of 255, which a warm white whose blue is 222 never is).",
        "WHAT A FRESH EYE WOULD FAULT as built, by the kinds of kit/FAULTS.md (the painter's word, no measure): `flicker or pop`, milder: a pale wash comes and goes on him as often as the white did, three frames at a time. In these frames the knight on his horse stands over the boss, so part of his shape is hidden by the knight in both ways alike.",
        (f"A WHITE THAT IS NOT THE BOSS'S: in the steps {first + min(i for i in range(hz) if level[i] >= SEEN)} to {first + max(i for i in range(hz) if level[i] >= SEEN)} a white sweep of the knight's blow crosses the box (at most {100 * max(level):.1f} percent of it white, with Flashing off too). It is counted out of every way: a pixel is the flash's white where it is white in the frame and not white in the frame of Flashing off at the same step."
         if any(x >= SEEN for x in level) else "No other white of the level reaches 1 percent of the box in this second; a pixel is the flash's white where it is white in the frame and not white in the frame of Flashing off at the same step."),
        (f"WHITE BESIDE THE FLAG: in {sum(beside)} of the {hz} frames (step {', '.join(str(first + i) for i in range(hz) if beside[i])}) the white of a blow, paler under Flashing off, stands at {100 * beside_most:.1f} percent of the box with Flashing on. The scene flags none of them and the two ways are one picture there pixel for pixel: no hit's look, counted to no way."
         if any(beside) else "No white stands with Flashing on in a frame the scene does not flag."),
        "THE SHEET'S FLOOR is land 1's painted floor as the game draws it. The script stops where the white frames of the lever are not the flagged frames, where the two ways differ in a frame with no flag, where the boss is white in a frame as built or under reduced or off, where a flagged frame as built is the whole white's, or where off is on's picture in every flagged frame. No comparison set holds an approved key of a boss at a hit: no picture here carries a number of the look.",
        STATUS,
    ]
    out = S.legend(framed, "A BOSS WHEN HIT: the capped pulse as built with Flashing on, reduced and off, beside the whole white as it stood, every step of the thickest second of a fight in the real level, upright phone", lines)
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
        'flag': {k: flag[k] for k in ('steps', 'flagged', 'plain', 'notListed', 'flashes', 'flashStepsLeast', 'flashStepsMost', 'wholeFlashStepsLeast', 'short', 'startToStartLeast')} | {'share': round(flag['share'], 4), 'fullestSecond': flag['fullestSecond']['flagged']},
        'plan': {'HitFlash_s': views['HitFlash_s']['value'], 'flash_vignette_pulse_max_per_s': views['flash_vignette_pulse_max_per_s']['value']},
        'blownFromL': BLOWN_L, 'seen': SEEN,
        'colours': {'cappedPulse': hexa(said['pulse']), 'wholeShapeMeasured': hexa(whole_rgb), 'wholeShapeShare': whole_share},
        'whiteNotOfTheFlash': {'what': 'white in the frame of Flashing off at the same step: the level\'s own, counted out of every way',
                               'shareMost': round(max(level), 4), 'steps': [first + i for i in range(hz) if level[i] >= SEEN],
                               'besideTheFlag': {'what': 'white with Flashing on and not with it off, in a frame the scene does not flag where the whole white and the game\'s own way are one picture pixel for pixel: another painter\'s, counted to no way',
                                                 'shareMost': round(beside_most, 4), 'steps': [first + i for i in range(hz) if beside[i]]}},
        'theSecond': {way: said['ways'][way]['theSecond'] for way in WAYS}, 'ways': facts, 'sheet': file,
    }
    json.dump(record, open(os.path.join(PROOF, 'boss-flash.json'), 'w'), indent=1)
    print(f'{file}  {size} bytes')
    for way in WAYS:
        f = facts[way]
        print(f"MEASURED {way}: white in {f['secondFramesWhite']} of {hz} frames of the second; the flag on {f['fightStepsFlagged']} of {f['fightSteps']} steps of the fight ({100 * f['fightShare']:.1f} percent), most in a second {f['fullestSecond']}; spread in the shape {f['spreadInShapeLeast']:.3f} to {f['spreadInShapeMost']:.3f}")


if __name__ == '__main__':
    main()
