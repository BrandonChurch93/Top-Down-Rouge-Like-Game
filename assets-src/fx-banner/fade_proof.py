#!/usr/bin/env python3
"""THE END OF THE WAR BANNER'S TELL: THE OUTLINE GOES OUT INSIDE THE RULES' OWN HOLD (the lead, Dec 5, 2026,
12:24 AM MT: "THE POP at the tells end ... a fade of two or three ticks inside the rules own hold").

    python3 assets-src/fx-banner/fade_proof.py <stills> "<the tree of the stills, in words>"

<stills> is written by
    node src/world/effects/dev/still.mjs --windows wide --level 1.4 --ridden <the last ticks of the first outline's tell, and the tick after>
(the REAL Banner of LA1.4 on the page's own ride; each tick three stills: no outline, the sheet's painter, the
game's painter; this script reads the first and the last).

WHAT IT PROVES ON THE STILLS BEFORE THE SHEET IS WRITTEN (a check that fails stops it):
  - the stills of the game's painter set side by side differ each from each, but the two that claim nothing;
  - the STRENGTH of each is measured on the still: all that the outline changed of the same tick with no outline
    (the sum over the picture), as a share of the same sum on the first still, whose outline is whole and at
    its one strength; it must be the painter's own share for that tick within TOL;
  - on the tick after the tell the picture with the outline's painter equals the picture without, pixel for pixel.
"""
import json, os, re, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-rot'))
from look_proof import about, cell, row, finish  # noqa: E402

STILLS, TREE = os.path.abspath(sys.argv[1]), sys.argv[2]
TOL = 0.03
GAP = 12
STATUS = 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.'
STEM = 'Dusk Knight - The War Banner outline going out at the end of its tell tick by tick wide on main f66c178e'


def fade_of():
    src = open(os.path.join(ROOT, 'src', 'world', 'effects', 'banner.ts')).read()
    return int(re.search(r'\n\s*fade:\s*([0-9]+),', src).group(1))


def main():
    fade = fade_of()
    facts = json.load(open(os.path.join(STILLS, 'ridden-wide.json')))
    first = None
    cells, said, numbers = [], [], {'tree': TREE, 'fade': fade, 'ticks': []}
    games = []
    for f in facts:
        t = f['tick']
        bare = Image.open(os.path.join(STILLS, f'ridden-wide-t{t}-bare.png')).convert('RGB')
        game = Image.open(os.path.join(STILLS, f'ridden-wide-t{t}-game.png')).convert('RGB')
        ink = int(np.abs(np.asarray(game).astype(int) - np.asarray(bare).astype(int)).sum())
        o = f['outlines'][0] if f['outlines'] else None
        if first is None:
            assert o is not None and ink > 0, ('the first still holds no outline', t)
            first = (ink, o)
        live = first[1]['liveAt']
        # the picture is of the END of its tick (the page shows a whole step: the scene's sink.now is the tick and one)
        left = live - (t + 1)
        want = max(0.0, min(1.0, left / (fade + 1))) if o is not None else 0.0
        got = ink / first[0]
        assert abs(got - want) <= TOL, ('the outline\'s strength on the still is not the painter\'s share', t, got, want)
        if want == 0:
            assert ink == 0, ('paint of the outline where none is claimed', t, ink)
        numbers['ticks'].append({'tick': t, 'ticksToTheTellsEnd': left, 'listedByTheRules': o is not None, 'shareWanted': want, 'shareMeasured': round(got, 3)})
        said.append(f'tick {t} ({left} to the end): {got:.3f} measured, {want:.2f} wanted')
        bx, by = (o or first[1])['px'], (o or first[1])['py']
        games.append((want, game))
        cells.append(cell(about(game, bx, by, 440, 440).resize((320, 320), Image.LANCZOS), f'TICK {t}: {got:.2f}' + ('' if o else ', NONE LISTED')))
    for i in range(len(games)):
        for j in range(i + 1, len(games)):
            assert (np.asarray(games[i][1]) != np.asarray(games[j][1])).any(), ('two stills set side by side are equal pixel for pixel', i, j)
    rows = [row('DUSK KNIGHT: THE WAR BANNER\'S OUTLINE GOING OUT AT THE END OF ITS TELL, TICK BY TICK (src/world/effects/banner.ts, AURA.fade), THE REAL BANNER OF LA1.4, WIDE, ON MAIN f66c178e', size=26),
            row('RULED by the lead on Dec 5, 2026, 12:24 AM MT: "THE POP at the tells end: ... a fade of two or three ticks inside the rules own hold if the hazard lives that long". The rules hold the outline for its tell alone (src/sim/enemies/banner.ts): it was whole on the tell\'s last tick and gone on the next. BUILT: the painter reads the tick the scene names for the tell\'s end (`liveAt`) and the picture\'s own time (`sink.now`) and lays the same parts at a lower strength; nothing of the rules is read or written. '
                f'MEASURED on the drawn stills (each the END of its tick; all that the outline changed of the same tick with no outline, as a share of the first still\'s): ' + '; '.join(said) + f'. The stills differ each from each. THE TREE: {TREE}. ' + STATUS, size=22),
            row('The whole outline about its bearer, tick by tick, 440 px of the game\'s picture shown at 320 (the bearer is the scene\'s stand-in disc: the herald has no painted body in this pack).', cells, gap=GAP, size=20),
            row(json.load(open(os.path.join(HERE, 'fade_words.json')))['faults'], size=22)]
    out = os.path.join(HERE, 'proof')
    json.dump(numbers, open(os.path.join(out, 'fade-measured.json'), 'w'), indent=1)
    finish(rows, out, STEM)


main()
