#!/usr/bin/env python3
"""The sheet of the Smite's look at effect brightness 100 and its cures (the manager's word BUILD-36B, the lead,
Dec 3, 2026, 8:14 PM MT: "the body's white flash over the rays' first ticks, and a gold burst that reads as one
more gold spark"; owed: a Smite on the named elite and a Smite among plain sparks in a crowd, tick by tick at 100
and 400 percent, as it is, and at most three cures beside it, each named in one line, then a pick and whose file
each cure touches). NOTHING OF THE CURES IS IN A REV: they are painted by a scratch tree that is never pushed.

Run from the repository's root, after the stills (each run packs the art first into its own out folder):
    B="node src/world/effects/dev/still.mjs --windows wide --replay replays/la1-1-none-seed-0.json --seed 0"
    $B --tick 17951 --more 17952,17953,17954,17955,17956,17957,17958,17959 --out out/work/cure/n-17951
    $B --tick 33861 --more 33862,33863,33864,33865,33866,33867,33868,33869 --out out/work/cure/n-33861
    (on the scratch tree, for c in a b c:)  ... --cure $c --out out/work/cure/n-17951-$c   and   n-33861-$c
    mkdir -p /tmp/ref; for k in FX5-3 FX5-4_m1: git show "origin/main:<its path under references/approved/>" > /tmp/ref/$k.png
    python3 assets-src/fx-rings/smite_cure_proof.py <out/work/cure of the tree as it is> "<that tree, in words>" <out/work/cure of the scratch tree> "<the scratch tree, in words>" /tmp/ref

The ticks are found by `--find 300,41000` on the stored ride (the events that say smite, in the view). JPEG of
quality 92 into assets-src/fx-rings/proof/, at most 3 MB a file (sheet_file.py). Nothing is repainted.
"""
import json, os, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import redraw_proof as R  # noqa: E402
from redraw_proof import about, big, row  # noqa: E402
from sheet_file import write_sheet  # noqa: E402

NOW, TREE, CURES, CURE_TREE, REF = os.path.abspath(sys.argv[1]), sys.argv[2], os.path.abspath(sys.argv[3]), sys.argv[4], sys.argv[5]
UP = 30           # a cut is centred this many pixels above the hit's place at the wide window: the body stands up from it
RIDE = 'replays/la1-1-none-seed-0.json'
SCENES = ((17951, 'A SMITE ON THE NAMED ELITE'), (33861, 'A SMITE AMONG PLAIN SPARKS IN A CROWD'))
A = ('CURE A, THE PAINT UNDER THE LIGHT, AND HELD (the order of drawing against the body\'s flash): today\'s starburst, laid first as paint and then as light, whole for the first 0.4 of the spark\'s life '
     '(the three ticks of nine the white flash stands), the paint gone 0.2 of the life after, the light fading to the end of the life. Today: light alone, which is nothing on white, fading from the tick of the hit')
B = ('CURE B, THE CROSS (the rays\' count, length and core, held against approved FX5-4_m1 and FX5-3): four rays upright, the frame burst squeezed to 0.2 of its height and laid twice at a right angle, '
     '7 of the radius the hit\'s pieces are painted for from tip to tip (today 4.6), and a round heart of 2.6; light alone, today\'s fade. No new frame, no take')
C = 'CURE C, A AND B TOGETHER: the cross of B, laid as paint under the light and held as in A'
ROWS = (('', 'AS IT IS'), ('a', A), ('b', B), ('c', C))


def facts(root, folder):
    out = {}
    for name in sorted(os.listdir(os.path.join(root, folder))):
        if name.startswith('FACTS') and name.endswith('.json'):
            for r in json.load(open(os.path.join(root, folder, name))).get('stills', []):
                if isinstance(r, dict) and r.get('mode') == 'painted' and r.get('window') == 'wide':
                    out[r['tick']] = r
    return out


def pic(root, folder, tick):
    return Image.open(os.path.join(root, folder, f'level-wide-t{tick}-painted.png')).convert('RGB')


def main():
    unit = json.load(open(os.path.join(R.ROOT, 'src', 'data', 'settings.json')))['enemy_fodder_body_radius_L']['value']
    rows = [row('DUSK KNIGHT: THE SMITE\'S LOOK AT EFFECT BRIGHTNESS 100, AS IT IS, AND THREE CURES. A dev-page proof; nothing of the cures is in a rev.', size=40),
            row(f'THE MANAGER\'S WORD (BUILD-36B): "the body\'s white flash over the rays\' first ticks, and a gold burst that reads as one more gold spark". THE PLAN: game-plan/GAME-PLAN-systems.md l.177, "a short burst of rays at the hit". '
                f'AS IT IS: {TREE}. THE CURES: {CURE_TREE}. THE RIDE: {RIDE}, a stored ride of main on the real rules, the wide window 1920x1080 (80 px a L), the Smite of the rules at the tick named, the scene\'s own look smite '
                '(MEASURED in every still\'s facts: one painted spark of the look smite, the same hit and place in every row). T35 MADE THE STORED RIDES ANEW, SO THE SMITES MOVED: the ticks 22401 and 12207 of my earlier sheets hold no Smite now; MEASURED by --find 300,41000 on this ride at the wide window: 21 events smite in the view, the first at tick 17951. '
                'Effect brightness 100, flashing on, no Reduce Motion. The rays are the frame burst of assets-src/fx-rings/ '
                '(generated, gpt_image_2_6_flare) in every row: no new picture, no take. Each row: the ticks +0 to +8 at 100 PERCENT, then the same ticks at 400 PERCENT (enlarged for the reader: not the game\'s size).')]
    ref = lambda k: Image.open(os.path.join(REF, f'{k}.png')).convert('RGB')
    m1, atk = about(ref('FX5-4_m1'), 666, 470, 460, 380), about(ref('FX5-3'), 1153, 480, 460, 380)
    small = lambda im: im.resize((im.width // 4, im.height // 4), Image.LANCZOS)
    rows.append(row('THE APPROVED PICTURES THE CROSS IS HELD AGAINST (cuts, not repainted): FX5-4_m1, Holy death moment 1, the star on a hound, at the picture\'s size and at a quarter (its hound then about as wide as an elite at the wide window); '
                    'FX5-3, Holy attack, the star at its heart, the same two sizes. Both: a white heart, four long thin rays upright, pale gold; neither is a round spray.',
                    [m1, small(m1), atk, small(atk)], gap=24))
    for tick, what in SCENES:
        f = {k: facts(CURES if k else NOW, f'n-{tick}-{k}' if k else f'n-{tick}') for k, _ in ROWS}
        first = f[''][tick]
        e = [x for x in first.get('recent', []) if x['type'] == 'smite' and x['tick'] == tick][0]
        body = min(first['inView'], key=lambda b: (b['px'] - e['px']) ** 2 + (b['py'] - e['py']) ** 2)
        c = first['counts']['painted']
        ticks = [tick + o for o in range(9)]
        rows.append(row(f'{what}: {RIDE}, TICK {tick} AND THE EIGHT AFTER IT, on {body["body"]}, form {body["form"]} (radius {body["rPx"]} px); {first["bodies"]} bodies, {c.get("spark||", 0)} plain sparks and {c.get("number||", 0)} numbers painted at the tick of the hit.', size=30))
        for k, words in ROWS:
            one = f[k][tick]
            if one.get('smiteCure', '') != k or one.get('brightnessPct') != 100 or 'smites' in one or 'flashing' in one:
                raise SystemExit(f'{tick}-{k}: the stills do not say this row')
            here = [x for x in one.get('recent', []) if x['type'] == 'smite' and x['tick'] == tick][0]
            if (here['px'], here['py'], one['bodies']) != (e['px'], e['py'], first['bodies']) or any(f[k][t]['counts']['painted'].get('spark|smite|', 0) < 1 for t in ticks):
                raise SystemExit(f'{tick}-{k}: not the same hit, place and bodies, or no painted spark of the look smite')
            root, folder = (CURES, f'n-{tick}-{k}') if k else (NOW, f'n-{tick}')
            pics = [pic(root, folder, t) for t in ticks]
            rows.append(row(f'{words}. 100 percent, ticks +0 to +8:', [about(p, e['px'], e['py'] - UP, 248, 220) for p in pics], gap=16))
            cuts = [big(about(p, e['px'], e['py'] - UP, 104, 100), 4) for p in pics]
            rows.append(row('400 percent, ticks +0 to +4:', cuts[:5], gap=16, size=22))
            rows.append(row('400 percent, ticks +5 to +8:', cuts[5:], gap=16, size=22))
    px = lambda share: round(share * unit * first['pxPerL'])
    rows.append(row('WHOSE FILE EACH CURE TOUCHES: A, B and C are src/world/effects/smite.ts alone (the effects\' painter\'s), with its test. NOT TOUCHED, NOT BUILT: the white flash, which is the bodies\' painter\'s and the giants\' '
                    '(src/world/bodies/regular.ts, the plan\'s HitFlash_s, held by the scene\'s flag); the number, which is the marks\' painter\'s (src/world/marks/field.ts) and is laid last by the scene, over the rays, in every row; '
                    'the scene\'s list and order. A cure on the flash\'s side (a Smite hit that flashes less) would change the plan\'s hit flash for every weapon: not mine to pick, not drawn.', size=26))
    rows.append(row(f'MY PICK: C. On the white flash the Smite is seen from the tick of the hit, and it is a cross where a plain hit is a round spray: told by its shape, not by its colour. A alone is seen on the flash but is the same round gold spray, '
                    'only heavier: the second fault stays. B alone is told by its shape but is nothing on the white flash and is thin beside a weapon\'s own light: the first fault stays. '
                    f'WHAT A FRESH EYE WOULD FAULT IN C (kit/FAULTS.md; no number): covers what must be read: for the flash\'s ticks the cross is paint on the body\'s middle; one thing reads as another: on the named elite a Lance\'s thrust of the same gold '
                    f'crosses it from tick +2; the cross\'s tips pass an elite\'s outline (about {px(7)} px from tip to tip at the wide window, an elite\'s body {round(2 * body["rPx"])} px across): light in the air beside a body for a spark\'s life, as the star of FX5-4_m1 is; '
                    f'if LR328 (3) is read as strictly as for the glints, the cross is held to the body\'s width and reads less as rays. Does not match the approved picture: the star of FX5-4_m1 has a white heart and hair-thin rays; '
                    'this cross is the tool\'s gold starburst squeezed, golder and thicker: a ray frame of its own would be a take (not needed for this pick; needed if the cross must match FX5-4_m1 closely). '
                    'NOT SHOWN: the other three windows (no stored ride reaches a Smite of the rules in their view); Reduce Motion (the cures stand whole from the first tick, as FX 20 has it); effect brightness under 100 (the paint dims with the light).'))
    sheet = Image.new('RGB', (R.W, sum(r.height for r in rows) + R.PAD), R.BG)
    y = 0
    for r in rows:
        sheet.paste(r, (0, y))
        y += r.height
    write_sheet(sheet, os.path.join(HERE, 'proof'), 'Dusk Knight - The Smite at brightness 100 on the named elite and in a crowd as it is and three cures wide 100 and 400 percent a dev page proof not in a rev')


if __name__ == '__main__':
    main()
