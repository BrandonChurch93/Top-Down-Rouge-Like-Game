#!/usr/bin/env python3
"""The sheet of the Smite of the rules (owed after FX 17: "a ride that reaches a Smite of the rules ..., and the
other three windows"): the spark of a hit whose event of the rules says smite, on two stored rides of main, in
the four windows, main's plain spark beside the rays.

Run from the repository's root, after the stills (each run packs the art first into its own out folder):
    B="node src/world/effects/dev/still.mjs"
    S="--replay replays/la1-1-none-seed-0.json --seed 0 --tick 22401 --more 22402,22403,22404,22405,22406,22407,22408,22409"
    A="--replay replays/la1-1-all-seed-0.json --seed 0 --tick 12207 --more 12208,12209,12210,12211,12212,12213,12214,12215"
    $B --windows wide $S --out out/work/smite2/s0 ;  $B --windows wide $S --smites event --out out/work/smite2/s0r
    $B --windows wide $A --out out/work/smite2/a0 ;  $B --windows wide $A --smites event --out out/work/smite2/a0r
    R="--replay replays/la1-1-all-seed-0.json --seed 0"
    $B --windows ipad $R --find 300,28400 --out out/work/smite2/find-ipad      (and so for phoneUpright, phoneSideways, and for the other ride)
    $B --windows ipad $R --tick 5537 --more 5538,5539,5540,5541,5542,5543 --smites big --out out/work/smite2/big-ipad
    $B --windows phoneUpright $R --tick 5754 --more 5755,5756,5757,5758,5759,5760 --smites big --out out/work/smite2/big-phoneUpright
    $B --windows phoneSideways $R --tick 6148 --more 6149,6150,6151,6152,6153,6154 --smites big --out out/work/smite2/big-phoneSideways
    python3 assets-src/fx-rings/smite_rules_proof.py <the out/work/smite2 of the stills> "<the tree, in words>"

`--smites event` (dev.ts, smites): the rays' painter is laid on the spark of every hit whose event said smite and
that no guard halved; every other spark stays main's plain one. It is what the scene's look `smite` of a spark
lists (src/scenes/level/model.ts of trial/t34; NOT on main, whose scene lists the plain spark for such a hit).
One PNG into assets-src/fx-rings/proof/. Nothing is repainted.
"""
import json, os, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import redraw_proof as R  # noqa: E402
from redraw_proof import about, big, row  # noqa: E402

OUT, TREE = os.path.abspath(sys.argv[1]), sys.argv[2]
UP = 40          # a cut is centred this many pixels above the hit's place at the wide window: the body stands up from it
WINDOWS = (('ipad', 'iPad 2048x1536'), ('phoneUpright', 'upright phone 1179x2556'), ('phoneSideways', 'sideways phone 2556x1179'))
RIDES = (('s0', 'replays/la1-1-none-seed-0.json'), ('a0', 'replays/la1-1-all-seed-0.json'))


def facts(folder, window):
    """The stills of one window of a folder, by tick: the facts of each painted still."""
    out = {}
    for name in sorted(os.listdir(os.path.join(OUT, folder))):
        if name.startswith('FACTS') and name.endswith('.json'):
            for r in json.load(open(os.path.join(OUT, folder, name))).get('stills', []):
                if isinstance(r, dict) and r.get('mode') == 'painted' and r.get('window') == window:
                    out[r['tick']] = r
    return out


def pic(folder, window, tick):
    return Image.open(os.path.join(OUT, folder, f'level-{window}-t{tick}-painted.png')).convert('RGB')


def smite(first):
    got = [e for e in first.get('recent', []) if e['type'] == 'smite']
    if not got:
        raise SystemExit('no event smite in the first still')
    return got[-1]


def body(first, e):
    near = [b for b in first['inView'] if 'smite' in b.get('shown', [])]
    return f'{near[0]["body"]}, form {near[0]["form"]}' if near else 'UNKNOWN'


def main():
    rows = [row('DUSK KNIGHT: THE SMITE OF THE RULES AT THE WIDE WINDOW; THE RAYS AT THE OTHER THREE. A dev-page proof: main\'s scene lists no look smite.', size=40),
            row(f'THE TREE: {TREE}. THE RIDES: two stored rides of main, played on the real rules; the event enemyHit of the rules says smite at the tick named (MEASURED: listed in the first still\'s facts, in view). '
                'ROWS "MAIN": the page as main is, the scene lists the plain spark for the hit. ROWS "RAYS": the dev page\'s --smites event lays the rays\' painter (src/world/effects/smite.ts) on the spark of every hit whose event said smite and no guard halved, '
                'which is what the scene of trial/t34 lists with the look smite (not on main; main\'s stored rides are refused on that tree: its data set is another, MEASURED). '
                'The rays are the gold starburst of assets-src/fx-rings/ (frame burst; generated, gpt_image_2_6_flare), laid as light. game-plan/GAME-PLAN-systems.md l.177: "To be drawn: a short burst of rays at the hit".')]
    for key, ride in RIDES:
        plain, rays = facts(key, 'wide'), facts(f'{key}r', 'wide')
        first = rays[min(rays)]
        e = smite(first)
        ticks = [e['tick'] + o for o in range(1, 9)]
        if any('smites' in plain[t] for t in ticks) or any(rays[t].get('smites', {}).get('mode') != 'event' for t in ticks):
            raise SystemExit(f'{key}: the stills are not the two modes')
        cut = lambda folder, sel, w, h, k=1: [big(about(pic(folder, 'wide', t), e['px'], e['py'] - UP, w, h), k) for t in sel]
        three = [ticks[0], ticks[2], ticks[4]]
        rows += [
            row(f'{ride}, THE SMITE OF TICK {e["tick"]} on {body(first, e)} ({first["bodies"]} bodies). WIDE 1920x1080 (80 px a L), 100 PERCENT, the ticks +1 to +8. MAIN, the plain spark:', cut(key, ticks, 280, 260), gap=16),
            row('RAYS, the same ticks of the same ride:', cut(f'{key}r', ticks, 280, 260), gap=16),
            row('The ticks +1, +3, +5 at 200 percent (enlarged for the reader: not the game\'s size): MAIN, then RAYS.', cut(key, three, 180, 200, 2) + cut(f'{key}r', three, 180, 200, 2), gap=16),
        ]
    rows.append(row('THE OTHER THREE WINDOWS. The field of view is a rule: another window, another run. MEASURED by --find on each window\'s own run of the two stored rides: NO EVENT SMITE IN THE VIEW '
                    '(la1-1-all-seed-0 rides to ticks 24166, 22803, 22066 on iPad, upright phone, sideways phone; la1-1-none-seed-0 ends there at ticks 7453, 4574, 5719, the run over). '
                    'So below, at the game\'s own size in each window, NOT THE RULES\' SMITE: --smites big lays the rays on the spark of a hit no guard halved on an elite, a giant or a boss '
                    '(the bodies a Smite acts on), on that window\'s own run of la1-1-all-seed-0.'))
    for window, said in WINDOWS:
        f = facts(f'big-{window}', window)
        w1 = f[min(f)]
        if w1.get('smites', {}).get('mode') != 'big':
            raise SystemExit(f'{window}: the stills are not --smites big')
        g = [x for x in w1.get('recent', []) if x['type'] == 'bigHit' and x.get('inView', True)][-1]
        near = sorted((b for b in w1['inView'] if b['form'] != 'regular'), key=lambda b: (b['px'] - g['px']) ** 2 + (b['py'] - g['py']) ** 2)
        k = w1['pxPerL'] / 80
        sel = [g['tick'] + o for o in (1, 2, 3, 4, 5, 6)]
        rows.append(row(f'RAYS BY --smites big (not the rules\' Smite), {said} ({w1["pxPerL"]:.1f} px a L), 100 PERCENT of that window: the ticks +1 to +6 after the hit of tick {g["tick"]} on '
                        f'{near[0]["body"] + ", form " + near[0]["form"] if near else "UNKNOWN"} ({w1["bodies"]} bodies):',
                        [about(pic(f'big-{window}', window, t), g['px'], g['py'] - UP * k, round(290 * k), round(270 * k)) for t in sel], gap=16))
    rows.append(row('WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md), no number given: on the named elite the body\'s own white hit flash covers the first ticks, so the rays are seen late and short; '
                    'beside the knight\'s own blade and the plain sparks of a crowd the gold burst is one more gold spark, told from a plain one mostly by its size; nothing of it says Holy but the gold; '
                    'the rays do not turn with the blow. NOT SHOWN: the scene\'s own look smite on a ride (no ride of the trial tree reaches a Smite: UNKNOWN there); a Smite of the rules at the other three windows; Reduce Motion; brightness under 1.'))
    sheet = Image.new('RGB', (R.W, sum(r.height for r in rows) + R.PAD), R.BG)
    y = 0
    for r in rows:
        sheet.paste(r, (0, y))
        y += r.height
    proof = os.path.join(HERE, 'proof')
    name = f'Dusk Knight - The Smite of the rules on two stored rides wide beside the plain spark of main and the rays at the other three windows not the rules Smite a dev page proof - {sheet.width}x{sheet.height}.png'
    for old in os.listdir(proof):
        if old.startswith('Dusk Knight - The Smite of the rules on two stored rides') and old != name:
            os.remove(os.path.join(proof, old))
    sheet.save(os.path.join(proof, name))
    print(f'wrote {name}  {os.path.getsize(os.path.join(proof, name))} bytes')


if __name__ == '__main__':
    main()
