#!/usr/bin/env python3
"""The sheet of the Smite's rays under the player's settings (owed after FX 19: "Reduce Motion and brightness
under 1 for the rays as a sheet", the lead, Dec 3, 2026, 5:50 PM MT): the Smite of the rules on two stored rides
of main at the wide window, the scene's own look smite, under effect brightness 50 and 25, under Reduce Motion
as the game hands it today, under Reduce Motion with the bit read by the rays (a pick on a tree never pushed),
and under flashing off.

Run from the repository's root, after the stills (each run packs the art first into its own out folder):
    B="node src/world/effects/dev/still.mjs --windows wide"
    S="--replay replays/la1-1-none-seed-0.json --seed 0 --tick 22401 --more 22402,22403,22404,22405,22406,22407,22408,22409"
    A="--replay replays/la1-1-all-seed-0.json --seed 0 --tick 12207 --more 12208,12209,12210,12211,12212,12213,12214,12215"
    $B $S --out out/work/rays/s0-asis                                       (and so with $A into a0-...)
    $B $S --brightness 50 --out out/work/rays/s0-b50 ;  $B $S --brightness 25 --out out/work/rays/s0-b25
    $B $S --scenereduce --flashing reduced --out out/work/rays/s0-reduce
    $B $S --flashing off --out out/work/rays/s0-off
    $B $S --scenereduce --flashing reduced --stillrays --out out/work/rays/s0-still      (ON THE TREE OF THE PICK)
    python3 assets-src/fx-rings/smite_settings_proof.py <the out/work/rays of the stills> "<the tree, in words>" "<the tree of the pick, in words>"

--scenereduce and --flashing hand the scene what the app hands it (src/scenes/level/view.ts, setReduceMotion,
setFlashing); --stillrays lays the bit of Reduce Motion on a copy of the item of the Smite's spark (dev.ts,
stillRays), which the scene does not set there. One PNG into assets-src/fx-rings/proof/. Nothing is repainted.
"""
import json, os, sys
import numpy as np
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import redraw_proof as R  # noqa: E402
from redraw_proof import about, big, row  # noqa: E402

OUT, TREE, PICK_TREE = os.path.abspath(sys.argv[1]), sys.argv[2], sys.argv[3]
UP = 40          # a cut is centred this many pixels above the hit's place at the wide window: the body stands up from it
BOX = 70         # the measure reads a square of twice this many pixels a side, centred as the cuts are
BRIGHT = 215     # a pixel is counted bright over this luminance (of 255): the rays' core and a body's white flash are, the floor is not
RIDES = (('s0', 'replays/la1-1-none-seed-0.json'), ('a0', 'replays/la1-1-all-seed-0.json'))
ROWS = (
    ('asis', 'AS IT IS: effect brightness 100, flashing on, no Reduce Motion'),
    ('b50', 'EFFECT BRIGHTNESS 50 (vfx_brightness_pct, game-plan/GAME-PLAN-settings.md l.34): the rays are laid at half their strength, as every effect of the knight is'),
    ('b25', 'EFFECT BRIGHTNESS 25, the slider\'s lowest (l.34: 25 to 100)'),
    ('reduce', 'REDUCE MOTION AS THE GAME HANDS IT TODAY (the scene\'s Reduce Motion on, flashing reduced: l.96): the rays shoot out as without it; the scene sets the bit on the rider\'s item alone'),
    ('still', 'REDUCE MOTION, MY PICK, NOT PUSHED: the bit on the spark\'s item, read by the rays: they stand at their whole width from the tick of the hit and only fade'),
    ('off', 'FLASHING OFF (l.36): the rays as they are; their painter reads no word of flashing'),
)


def facts(folder):
    out = {}
    for name in sorted(os.listdir(os.path.join(OUT, folder))):
        if name.startswith('FACTS') and name.endswith('.json'):
            for r in json.load(open(os.path.join(OUT, folder, name))).get('stills', []):
                if isinstance(r, dict) and r.get('mode') == 'painted' and r.get('window') == 'wide':
                    out[r['tick']] = r
    return out


def pic(folder, tick):
    return Image.open(os.path.join(OUT, folder, f'level-wide-t{tick}-painted.png')).convert('RGB')


def bright(im, e):
    a = np.asarray(im).astype(float)
    x, y = e['px'], e['py'] - UP
    box = a[y - BOX:y + BOX, x - BOX:x + BOX]
    return int((0.2126 * box[..., 0] + 0.7152 * box[..., 1] + 0.0722 * box[..., 2] > BRIGHT).sum())


def said(first, key):
    """The still's own facts must say the row's setting, and nothing else of the dev page."""
    want = {'asis': (100, None, None, False), 'b50': (50, None, None, False), 'b25': (25, None, None, False),
            'reduce': (100, True, 'reduced', False), 'still': (100, True, 'reduced', True), 'off': (100, None, 'off', False)}[key]
    got = (first.get('brightnessPct'), first.get('sceneReduceMotion'), first.get('flashing'), 'stillRays' in first)
    if got != want or 'smites' in first:
        raise SystemExit(f'{key}: the stills say {got}, the row wants {want}')


def main():
    rows = [row('DUSK KNIGHT: THE SMITE\'S RAYS UNDER THE PLAYER\'S SETTINGS: EFFECT BRIGHTNESS 50 AND 25, REDUCE MOTION, FLASHING OFF. A dev-page proof.', size=40),
            row(f'THE TREE: {TREE}. THE ROW "MY PICK": {PICK_TREE}. THE RIDES: two stored rides of main on the real rules, the Smite of the rules at the tick named, the scene\'s own look smite (no --smites; '
                'MEASURED in every still\'s facts: one painted spark of the look smite). WIDE 1920x1080 (80 px a L), 100 PERCENT, the ticks +1 to +8 after the hit, the same cut in every row. '
                f'THE MEASURE at the end of each row\'s words: the bright pixels (luminance over {BRIGHT} of 255) in the square of {2 * BOX} px at the rays, at each of the eight ticks. It counts a body\'s white hit flash and the knight\'s blade too: '
                'read it against the row AS IT IS and against its own tick +8, where the rays are gone. The rays are the gold starburst of assets-src/fx-rings/ (frame burst; generated, gpt_image_2_6_flare).')]
    for key, ride in RIDES:
        f = {k: facts(f'{key}-{k}') for k, _ in ROWS}
        first = f['asis'][min(f['asis'])]
        e = [x for x in first.get('recent', []) if x['type'] == 'smite'][-1]
        near = [b for b in first['inView'] if 'smite' in b.get('shown', [])]
        ticks = [e['tick'] + o for o in range(1, 9)]
        rows.append(row(f'{ride}, THE SMITE OF TICK {e["tick"]} on {near[0]["body"] + ", form " + near[0]["form"] if near else "UNKNOWN"} ({first["bodies"]} bodies).', size=30))
        for k, words in ROWS:
            one = f[k][min(f[k])]
            said(one, k)
            here = [x for x in one.get('recent', []) if x['type'] == 'smite'][-1]
            if (here['px'], here['py'], one['bodies']) != (e['px'], e['py'], first['bodies']) or any(f[k][t]['counts']['painted'].get('spark|smite|', 0) < 1 for t in ticks):
                raise SystemExit(f'{key}-{k}: not the same hit, place and bodies, or no painted spark of the look smite')
            pics = [pic(f'{key}-{k}', t) for t in ticks]
            rows.append(row(f'{words}. Bright pixels: {", ".join(str(bright(p, e)) for p in pics)}.', [about(p, e['px'], e['py'] - UP, 280, 260) for p in pics], gap=16))
        two = ticks[:2]
        rows.append(row('The ticks +1 and +2 at 200 percent (enlarged for the reader: not the game\'s size): AS IT IS, then REDUCE MOTION AS THE GAME HANDS IT TODAY, then MY PICK.',
                        [big(about(pic(f'{key}-{k}', t), e['px'], e['py'] - UP, 180, 200), 2) for k in ('asis', 'reduce', 'still') for t in two], gap=16))
    rows.append(row('WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md), no number given. BRIGHTNESS: at 50 the rays are a gold spark still told from the plain ones by its size; at 25 they are a faint warm stain on the body, and a Smite is no longer told from a plain hit; '
                    'on the named elite the white hit flash is then the only sign: the player chose the slider, and the plan dims every effect of the knight by it (game-plan/BALANCE-weapons.md l.1209). '
                    'REDUCE MOTION TODAY: the rays shoot out over the first ticks as without it; what the setting takes is the body\'s white flash (a tint in its place), so on the named elite the rays are seen two ticks sooner. '
                    'MY PICK: the rays whole from the first tick; the change is small at the game\'s size and lasts three ticks. FLASHING OFF: the rays stay a bright burst of light on a body, the brightest thing at the hit once the white flash is taken. '
                    'NOT SHOWN: the other three windows (no stored ride reaches a Smite of the rules in their view); graphics_quality; the rays inside an enemy\'s danger mark.'))
    sheet = Image.new('RGB', (R.W, sum(r.height for r in rows) + R.PAD), R.BG)
    y = 0
    for r in rows:
        sheet.paste(r, (0, y))
        y += r.height
    proof = os.path.join(HERE, 'proof')
    stem = 'Dusk Knight - The Smite rays under effect brightness 50 and 25 Reduce Motion and flashing off wide on two stored rides a dev page proof with a pick not pushed'
    name = f'{stem} - {sheet.width}x{sheet.height}.png'
    for old in os.listdir(proof):
        if old.startswith(stem) and old != name:
            os.remove(os.path.join(proof, old))
    sheet.save(os.path.join(proof, name))
    print(f'wrote {name}  {os.path.getsize(os.path.join(proof, name))} bytes')


if __name__ == '__main__':
    main()
