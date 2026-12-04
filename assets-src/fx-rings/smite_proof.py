#!/usr/bin/env python3
"""The sheet of the Smite's rays (kit/REQUESTS.md R76; the lead's order of Dec 3, 2026, 12:32 PM MT: "you lay
the short burst of rays (GAME-PLAN-systems.md l.177) in the rev after R72, a sheet first"): the spark of a hit
on an elite at play size in the wide window on LA1.1's painted floor, tick by tick through the spark's life,
main's plain spark above and the rays below; and a crowd still, written beside the sheet as the page made it.

Run from the repository's root, after the stills (each run packs the art first into its own out folder):
    B="node src/world/effects/dev/still.mjs --windows wide"
    $B --find 300,11700 --out out/work/smite/find                      (the hits on an elite, a giant, a boss)
    $B --tick 5834 --more 5835,5836,5837,5838,5839,5840,5841,5842 --out out/work/smite/plain
    $B --tick 5834 --more 5835,5836,5837,5838,5839,5840,5841,5842 --smites big --out out/work/smite/rays
    $B --tick 11312 --more 11313,11314 --smites big --out out/work/smite/crowd
    python3 assets-src/fx-rings/smite_proof.py

The stills are the real rules ridden by the dev page's own rider, seed of the facts (NOT a committed replay).
NOT THE RULES' SMITE: no event of that ride says smite (MEASURED, ticks 300 to 11700; Smite comes with rank 3
of the Censer or of the Lance's couched hit), and main's scene lists no look `smite` yet (the scene's rev 8, 05e31912, is
not on main). `--smites big` lays the rays' painter on the spark of every hit that no guard halved on an elite,
a giant, a boss or a part: the bodies a Smite acts on (dev.ts, smites). One JPEG of quality 90 and one PNG into
assets-src/fx-rings/proof/. Nothing is repainted.
"""
import json, os, shutil, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import redraw_proof as R  # noqa: E402

OUT = os.path.join(R.ROOT, 'out', 'work', 'smite')
PROOF = os.path.join(HERE, 'proof')
UP = 40      # a cut is centred this many pixels above the hit's place: the body stands up from it
R.OUT = OUT
R.W = 2400


def main():
    os.makedirs(PROOF, exist_ok=True)
    rays, plain = R.stills('rays'), R.stills('plain')
    first = rays[min(rays)]
    hit = [e for e in first.get('recent', []) if e['type'] == 'bigHit'][-1]
    ticks = [hit['tick'] + o for o in range(1, 9)]
    for t in ticks:
        if t not in rays or t not in plain:
            raise SystemExit(f'no still of tick {t}')
        if rays[t].get('smites', {}).get('mode') != 'big' or 'smites' in plain[t]:
            raise SystemExit(f'tick {t}: the stills are not the two modes')
    def cuts(folder, sel, w, h, k=1):
        return [R.big(R.about(R.picture(folder, t), hit['px'], hit['py'] - UP, w, h), k) for t in sel]
    three = [ticks[0], ticks[2], ticks[5]]
    rows = [
        R.row('DUSK KNIGHT: THE SMITE\'S RAYS (R76), A SHEET BEFORE THE REV. NOT ON MAIN: the branch agent/world-effects; nothing is named for the seam yet.', size=40),
        R.row('game-plan/GAME-PLAN-systems.md l.177, the row Smite (Holy): "To be drawn: a short burst of rays at the hit". The rays are the gold starburst of assets-src/fx-rings/ (generated, gpt_image_2_6_flare; no new picture), '
              'laid as light on the body where a plain spark stands, in place of the plain spark: they shoot out from under half of their width to the whole in half of the spark\'s life and are gone by 0.85 of it (the life is the scene\'s: 9 ticks). '
              'NOT THE RULES\' SMITE: no event of this ride says smite (MEASURED, ticks 300 to 11700; Smite comes with rank 3 of the Censer or of the Lance\'s couched hit), and main\'s scene lists no look smite yet (the scene\'s rev 8 is not on main). '
              'The dev page lays the rays on the spark of every hit that no guard halved on an elite, a giant or a boss: the bodies a Smite acts on. ' + R.RIDE + '.'),
        R.row(f'MAIN TODAY, THE PLAIN SPARK, 100 PERCENT, the wide window (80 px a L): the ticks +1 to +8 after the hit of tick {hit["tick"]} on the Ironclad Captain (a named elite; {rays[ticks[0]]["bodies"]} bodies on the field). The white body of the first two ticks is his hit flash (the bodies\' painter\'s).', cuts('plain', ticks, 280, 260), gap=16),
        R.row('THE RAYS, the same ticks of the same ride.', cuts('rays', ticks, 280, 260), gap=16),
        R.row(f'The ticks +1, +3, +6 at 300 percent (enlarged for the reader: not the game\'s size): the plain spark.', cuts('plain', three, 250, 250, 3), gap=16),
        R.row('The same ticks at 300 percent: the rays.', cuts('rays', three, 250, 250, 3), gap=16),
    ]
    crowd = R.stills('crowd')
    t = sorted(crowd)[1]
    im = R.picture('crowd', t)
    hits = [e for f in crowd.values() for e in f.get('recent', []) if e['type'] == 'bigHit']
    name = f'Dusk Knight - The Smite Rays On The Hits On An Elite In The Crowd Tick {t} With {crowd[t]["bodies"]} Bodies Wide Not The Rules Smite Not In Main Yet - {im.width}x{im.height}.png'
    shutil.copyfile(os.path.join(OUT, 'crowd', f'level-wide-t{t}-painted.png'), os.path.join(PROOF, name))
    print(f'wrote {name}')
    rows.append(R.row(f'THE CROWD, THE WHOLE WINDOW AT 100 PERCENT: tick {t}, {crowd[t]["bodies"]} bodies on the field; the hits on big bodies the stills of this run list: ticks {", ".join(str(e["tick"]) for e in hits)}. '
                      f'The same picture is beside this sheet as "{name}".', [im]))
    sheet = Image.new('RGB', (R.W, sum(r.height for r in rows) + R.PAD), R.BG)
    y = 0
    for r in rows:
        sheet.paste(r, (0, y))
        y += r.height
    out = f'Dusk Knight - The Smite Rays At The Hit On An Elite At Play Size Tick By Tick Beside The Plain Spark And A Crowd Not The Rules Smite Not In Main Yet - {sheet.width}x{sheet.height}.jpg'
    for old in os.listdir(PROOF):
        if old.startswith('Dusk Knight - The Smite Rays At The Hit') and old != out:
            os.remove(os.path.join(PROOF, old))
    sheet.save(os.path.join(PROOF, out), quality=90)
    print(f'wrote {out}  {os.path.getsize(os.path.join(PROOF, out))} bytes')


if __name__ == '__main__':
    main()
