#!/usr/bin/env python3
"""The sheet of the Smite of the rules (owed after FX 17: "a ride that reaches a Smite of the rules ..., and the
other three windows"): the spark of a hit whose event of the rules says smite, on two stored rides of main, at
the wide window: THE SCENE'S OWN LOOK smite (src/scenes/level/model.ts lists it from main fc03d98d on, and the
rays' painter src/world/effects/smite.ts answers it by name), beside the plain spark the tree before listed for
the same hit. The other three windows: the rays by the dev page's --smites big, not the rules' Smite.

Run from the repository's root, after the stills (each run packs the art first into its own out folder):
    B="node src/world/effects/dev/still.mjs"
    S="--replay replays/la1-1-none-seed-0.json --seed 0 --tick 22401 --more 22402,22403,22404,22405,22406,22407,22408,22409"
    A="--replay replays/la1-1-all-seed-0.json --seed 0 --tick 12207 --more 12208,12209,12210,12211,12212,12213,12214,12215"
    $B --windows wide $S --out out/work/smite3/s0 ;  $B --windows wide $A --out out/work/smite3/a0      (NO --smites: the scene as it is)
    R="--replay replays/la1-1-all-seed-0.json --seed 0"
    $B --windows ipad $R --find 300,41000 --out out/work/smite3/find-all-ipad      (and so for phoneUpright, phoneSideways, and for the other ride)
    $B --windows ipad $R --tick 5537 --more 5538,5539,5540,5541,5542,5543 --smites big --out out/work/smite3/big-ipad
    $B --windows phoneUpright $R --tick 5754 --more 5755,5756,5757,5758,5759,5760 --smites big --out out/work/smite3/big-phoneUpright
    $B --windows phoneSideways $R --tick 6148 --more 6149,6150,6151,6152,6153,6154 --smites big --out out/work/smite3/big-phoneSideways
    python3 assets-src/fx-rings/smite_rules_proof.py <the out/work/smite3 of the stills> "<its tree, in words>" <the folder of the same stills of the tree before, s0 and a0> "<that tree, in words>"

The stills of the tree before (main f7c9f80a, whose scene listed the plain spark for such a hit) are the same
two commands on that tree. One PNG into assets-src/fx-rings/proof/. Nothing is repainted.
"""
import json, os, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import redraw_proof as R  # noqa: E402
from redraw_proof import about, big, row  # noqa: E402

OUT, TREE, WAS, WAS_TREE = os.path.abspath(sys.argv[1]), sys.argv[2], os.path.abspath(sys.argv[3]), sys.argv[4]
UP = 40          # a cut is centred this many pixels above the hit's place at the wide window: the body stands up from it
WINDOWS = (('ipad', 'iPad 2048x1536'), ('phoneUpright', 'upright phone 1179x2556'), ('phoneSideways', 'sideways phone 2556x1179'))
RIDES = (('s0', 'replays/la1-1-none-seed-0.json'), ('a0', 'replays/la1-1-all-seed-0.json'))


def facts(folder, window, root=None):
    """The stills of one window of a folder, by tick: the facts of each painted still."""
    out = {}
    root = root or OUT
    for name in sorted(os.listdir(os.path.join(root, folder))):
        if name.startswith('FACTS') and name.endswith('.json'):
            for r in json.load(open(os.path.join(root, folder, name))).get('stills', []):
                if isinstance(r, dict) and r.get('mode') == 'painted' and r.get('window') == window:
                    out[r['tick']] = r
    return out


def pic(folder, window, tick, root=None):
    return Image.open(os.path.join(root or OUT, folder, f'level-{window}-t{tick}-painted.png')).convert('RGB')


def sparks(r):
    """The sparks the still's facts count as painted, by look ('' is the plain one)."""
    return {k.split('|')[1]: n for k, n in r.get('counts', {}).get('painted', {}).items() if k.startswith('spark|')}


def smite(first):
    got = [e for e in first.get('recent', []) if e['type'] == 'smite']
    if not got:
        raise SystemExit('no event smite in the first still')
    return got[-1]


def body(first, e):
    near = [b for b in first['inView'] if 'smite' in b.get('shown', [])]
    return f'{near[0]["body"]}, form {near[0]["form"]}' if near else 'UNKNOWN'


def main():
    rows = [row('DUSK KNIGHT: THE SMITE OF THE RULES AT THE WIDE WINDOW, THE SCENE\'S OWN LOOK; THE RAYS AT THE OTHER THREE. A dev-page proof.', size=40),
            row(f'THE TREE: {TREE}. THE RIDES: two stored rides of main, played on the real rules; the event enemyHit of the rules says smite at the tick named (MEASURED: listed in the first still\'s facts, in view). '
                'ROWS "NOW": the page as the tree is, no switch of the dev page: the scene lists the look smite for the hit (src/scenes/level/model.ts, SPARK_SMITE) and the rays\' painter (src/world/effects/smite.ts) answers it by name; '
                'MEASURED in each still\'s facts: one spark of the look smite painted, the others plain or guard. '
                f'ROWS "BEFORE": the same ride and ticks on {WAS_TREE}, whose scene listed the plain spark for such a hit. '
                'The rays are the gold starburst of assets-src/fx-rings/ (frame burst; generated, gpt_image_2_6_flare), laid as light. game-plan/GAME-PLAN-systems.md l.177: "To be drawn: a short burst of rays at the hit".')]
    for key, ride in RIDES:
        was, now = facts(key, 'wide', WAS), facts(key, 'wide')
        first = now[min(now)]
        e = smite(first)
        ticks = [e['tick'] + o for o in range(1, 9)]
        if any('smites' in was[t] or 'smites' in now[t] for t in ticks):
            raise SystemExit(f'{key}: a still was made with --smites')
        if any(sparks(now[t]).get('smite', 0) < 1 for t in ticks) or any(sparks(was[t]).get('smite', 0) for t in ticks):
            raise SystemExit(f'{key}: the look smite is not painted now, or was painted before')
        same = all(was[t]['bodies'] == now[t]['bodies'] for t in ticks) and smite(was[min(was)]) == e
        cut = lambda root, sel, w, h, k=1: [big(about(pic(key, 'wide', t, root), e['px'], e['py'] - UP, w, h), k) for t in sel]
        three = [ticks[0], ticks[2], ticks[4]]
        rows += [
            row(f'{ride}, THE SMITE OF TICK {e["tick"]} on {body(first, e)} ({first["bodies"]} bodies). WIDE 1920x1080 (80 px a L), 100 PERCENT, the ticks +1 to +8. BEFORE, the plain spark '
                f'({"MEASURED: the same event at the same place and the same count of bodies at each tick as now" if same else "MEASURED: NOT the same count of bodies at each tick as now"}):', cut(WAS, ticks, 280, 260), gap=16),
            row(f'NOW, the scene\'s own look smite, the same ticks of the same ride (painted sparks of the look smite at tick +1: {sparks(now[ticks[0]]).get("smite", 0)}; plain: {sparks(now[ticks[0]]).get("", 0)}; guard: {sparks(now[ticks[0]]).get("guard", 0)}):', cut(OUT, ticks, 280, 260), gap=16),
            row('The ticks +1, +3, +5 at 200 percent (enlarged for the reader: not the game\'s size): BEFORE, then NOW.', cut(WAS, three, 180, 200, 2) + cut(OUT, three, 180, 200, 2), gap=16),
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
                    'the rays do not turn with the blow. NOT SHOWN: a Smite of the rules at the other three windows (no ride reaches one in their view); Reduce Motion; brightness under 1.'))
    sheet = Image.new('RGB', (R.W, sum(r.height for r in rows) + R.PAD), R.BG)
    y = 0
    for r in rows:
        sheet.paste(r, (0, y))
        y += r.height
    proof = os.path.join(HERE, 'proof')
    name = f'Dusk Knight - The Smite of the rules on two stored rides wide the scene own look smite beside the plain spark before and the rays at the other three windows not the rules Smite a dev page proof - {sheet.width}x{sheet.height}.png'
    for old in os.listdir(proof):
        if old.startswith('Dusk Knight - The Smite of the rules on two stored rides') and old != name:
            os.remove(os.path.join(proof, old))
    sheet.save(os.path.join(proof, name))
    print(f'wrote {name}  {os.path.getsize(os.path.join(proof, name))} bytes')


if __name__ == '__main__':
    main()
