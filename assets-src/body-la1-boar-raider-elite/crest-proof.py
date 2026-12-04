#!/usr/bin/env python3
"""The proof of an elite's head on its own layer (proof/), from the strip `crest` that
src/world/bodies/dev/still.mjs wrote under out/work/bodies/ and the approved picture of the elite versions.

Run: node src/world/bodies/dev/still.mjs --seed <seed> --at <second>
     python3 assets-src/<the part>-elite/crest-proof.py <approved EN27 sheet>

One sheet (JPEG, quality 92) on the strip's own flat ground. A row a window (wide, iPad, upright phone,
sideways phone) at 100 percent (the window's own pixels), each beginning with the approved elite of EN27 at
the Elite's drawn length in that window's pixels (proof.py's own cut of it); under them the wide window's
strip again at 300 percent (nearest pixel), a row a clip. The strip reads left to right, six moments a clip
(the walk, the tell, the strike): the clip's first key on its first tick (the head in its key), a quarter, a
half and three quarters of the way through the key, its last moment (the head where the next key's stands, or
at the limit of its way), and the next key on its first tick.
No size is typed: the pixels a L are read from out/work/bodies/FACTS.json, the length from this part's
part.json, and which side stands for it from keys.json. The picture holds no word.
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
CLIPS = 3


def main():
    facts = json.load(open(os.path.join(P.OUT, 'FACTS.json')))
    ref = P.approved(sys.argv[1])
    upright = 'heightPx' in P.SPEC['reference']
    rows, g, got = [], None, {}
    for window in P.LABELS:
        f = next((s for s in facts['stills'] if s.get('window') == window and s.get('painter') == 'on'), None)
        if f is None:
            continue
        c = D.strip(window, 'crest', 1)
        # the proof that the head travels: the strip's moments are not one picture again and again (body-common/differ.py)
        D.differ.distinct(c, len(next(e for e in facts['stills'] if e.get('window') == window and e.get('part') == P.PART['part'] and e.get('strip') == 'crest' and e.get('zoom') == 1)['moments']), f'{D.NAMES[P.SHORT]}, {window}: the strip of the head on its own layer')
        g = c.getpixel((0, 0))
        r = P.beside(ref, f, g, got)
        cell = Image.new('RGB', (r.width + 2 * P.PAD, c.height), g)
        cell.paste(r, (P.PAD, (c.height - r.height) // 2), r)
        rows.append(D.row_of([cell, c], g))
    big = D.strip('wide', 'crest', P.ZOOM)
    for i in range(CLIPS):
        rows.append(D.row_of([big.crop((big.width * i // CLIPS, 0, big.width * (i + 1) // CLIPS, big.height))], g))
    P.save(D.sheet_of(rows, g), f'{D.NAMES[P.SHORT]} head on its own layer travelling between keys of the walk, the tell and the strike in the four windows beside EN27 at the game size, 100 percent and wide at 300, seed {facts["seed"]}', [
        P.legend_rows(facts, f'; under them the wide window again at {P.ZOOM}00 percent, nearest pixel, a row a clip'),
        P.legend_first(got),
        P.same_rows(got, rows),
        f"COLUMNS after the first figure, left to right, six moments a clip, in ticks of the clip (out/work/bodies/FACTS.json): {P.S.moments(next(e['moments'] for e in facts['stills'] if e.get('window') == 'wide' and e.get('part') == P.PART['part'] and e.get('strip') == 'crest' and e.get('zoom') == 1))}. Each six run from a key's first tick to its last and end on the next key's first tick: the head, on its own layer, travels between the two keys while the body under it holds its key.",
        P.BUILT,
    ])


if __name__ == '__main__':
    main()
