#!/usr/bin/env python3
"""The proof of an elite's own clips (proof/), from the strips `hook`, `walk` and `rest` that
src/world/bodies/dev/still.mjs wrote under out/work/bodies/ and the approved picture of the elite versions.

Run: node src/world/bodies/dev/still.mjs --seed <seed> --at <second>
     python3 assets-src/<the part>-elite/clips-proof.py <approved EN27 sheet>

Two sheets (JPEG, quality 92) on the strips' own flat ground.
  the attack: a row a window (wide, iPad, upright phone, sideways phone) at 100 percent (the window's own
      pixels), each beginning with the approved elite of EN27 at the Elite's drawn length in that window's
      pixels (proof.py's own cut of it), then every key of the elite's own card at the middle of its time:
      the wind-up's keys, the strike's, the recovery's; under them the wide window's strip again at 300 percent
      (nearest pixel), the wind-up in one row, the strike and the recovery in the next.
  the other clips: the same rows of the walk's keys, then the idle's, the arrival's and the hit's (the hit's
      first key on its first tick, where the flash lies) and three moments of the death; under them the wide
      window's at 300 percent, the walk in one row, the others in two.
How many keys a clip has is read from this part's part.json; no size is typed: the pixels a L are read from
out/work/bodies/FACTS.json, the length from part.json, and which side stands for it from keys.json. The
pictures hold no word.
"""
import importlib.util, json, os, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))


def module(name):
    spec = importlib.util.spec_from_file_location(name.replace('-', '_'), os.path.join(HERE, name + '.py'))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


D = module('death-proof')
P = D.P
SETS = P.PART['looks'][0]['sets']


def cells(strip, n, a, b):
    """The cells a to b (b not among them) of a strip of n equal cells."""
    return strip.crop((strip.width * a // n, 0, strip.width * b // n, strip.height))


def sheet(facts, ref, labels, rows_big, what):
    """`labels`: the strips of one 100 percent row, in order. `rows_big`: for the 300 percent rows, (strip, cells of it, from, to)."""
    upright = 'heightPx' in P.SPEC['reference']
    rows, g = [], None
    for window in P.LABELS:
        f = next((s for s in facts['stills'] if s.get('window') == window and s.get('painter') == 'on'), None)
        if f is None:
            continue
        strips = [D.strip(window, label, 1) for label in labels]
        g = strips[0].getpixel((0, 0))
        k = P.PART['size']['L'] * f['pxPerL'] / (ref.height if upright else ref.width)
        r = ref.resize((max(1, round(ref.width * k)), max(1, round(ref.height * k))), Image.LANCZOS)
        cell = Image.new('RGB', (r.width + 2 * P.PAD, strips[0].height), g)
        cell.paste(r, (P.PAD, (cell.height - r.height) // 2), r)
        rows.append(D.row_of([cell, *strips], g))
    for label, n, a, b in rows_big:
        rows.append(D.row_of([cells(D.strip('wide', label, P.ZOOM), n, a, b)], g))
    P.save(D.sheet_of(rows, g), f'{D.NAMES[P.SHORT]} {what} in the four windows beside EN27 at the game size, 100 percent and wide at 300, seed {facts["seed"]}')


def main():
    facts = json.load(open(os.path.join(P.OUT, 'FACTS.json')))
    ref = P.approved(sys.argv[1])
    w, s, r = (len(SETS[c]) for c in ('windup', 'strike', 'recovery'))
    sheet(facts, ref, ['hook'], [('hook', w + s + r, 0, w), ('hook', w + s + r, w, w + s + r)],
          f'own attack of {w} keys of the wind-up, {s} of the strike and {r} of the recovery')
    m, i, a, h = (len(SETS[c]) for c in ('move', 'idle', 'arrival', 'hit'))
    rest = i + a + h + 3
    sheet(facts, ref, ['walk', 'rest'], [('walk', m, 0, m), ('rest', rest, 0, i + a), ('rest', rest, i + a, rest)],
          f'own walk of {m} keys, idle of {i}, arrival of {a} and hit of {h}, then three moments of the death')


if __name__ == '__main__':
    main()
