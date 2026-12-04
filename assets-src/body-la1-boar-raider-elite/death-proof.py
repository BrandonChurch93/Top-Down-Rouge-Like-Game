#!/usr/bin/env python3
"""The proof of an elite's own death and of the veteran ring (proof/), from the strips that
src/world/bodies/dev/still.mjs wrote under out/work/bodies/ and the approved picture of the elite versions.

Run: node src/world/bodies/dev/still.mjs --seed <seed> --at <second>
     python3 assets-src/<the part>-elite/death-proof.py <approved EN27 sheet>

Two sheets (JPEG, quality 92), each on the strips' own flat ground, a row a window (wide, iPad, upright phone,
sideways phone), each row beginning with the approved elite of EN27 at the Elite's drawn length in that window's
pixels (proof.py's own cut of it):
  1. the death: the strip `death` at 100 percent (the window's own pixels): the four keys, each at its middle,
     then the last key with the rim half gone dark and with the body half gone; under the four rows the wide
     window's strip again at 300 percent (nearest pixel);
  2. the veteran ring: the elite walking (two moments of the strip `walk`) and the same two as a veteran (the
     strip `veteran`) at 100 percent, then the first of each at 300 percent, where the lines can be counted.
     The veteran's two lines are the rim's own widths in every window (the manager's ruling of Dec 4, 2026,
     work/manager/BUILD-46.md, 12 (b)), so the rows differ in neither the ring's px nor the rim's. The ring
     as built beside the letter's is body-common/ring-proof.py's sheet.
No size is typed: the pixels a L are read from out/work/bodies/FACTS.json, the length from this part's
part.json, and which side stands for it from keys.json. The pictures hold no word.
"""
import importlib.util, json, os, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location('elite_proof', os.path.join(HERE, 'proof.py'))
P = importlib.util.module_from_spec(spec)
spec.loader.exec_module(P)
OUT, SHORT, PAD, ZOOM, LABELS, PART, SPEC = P.OUT, P.SHORT, P.PAD, P.ZOOM, P.LABELS, P.PART, P.SPEC
differ = P.differ
NAMES = {'boar-raider-elite': 'Boar Raider elite', 'gargoyle-hound-elite': 'Gargoyle Hound elite'}


def strip(window, label, zoom):
    return Image.open(os.path.join(OUT, f'strip-{window}-{SHORT}-{label}-{zoom}x.png')).convert('RGB')


def row_of(parts, g):
    row = Image.new('RGB', (sum(p.width for p in parts) + PAD * (len(parts) + 1), max(p.height for p in parts) + 2 * PAD), g)
    x = PAD
    for p in parts:
        row.paste(p, (x, PAD + (row.height - 2 * PAD - p.height) // 2))
        x += p.width + PAD
    return row


def sheet_of(rows, g):
    sheet = Image.new('RGB', (max(r.width for r in rows), sum(r.height for r in rows)), g)
    y = 0
    for r in rows:
        sheet.paste(r, (0, y))
        y += r.height
    return sheet


def main():
    facts = json.load(open(os.path.join(OUT, 'FACTS.json')))
    ref = P.approved(sys.argv[1])
    upright = 'heightPx' in SPEC['reference']
    death, ring, g, seed, got = [], [], None, facts['seed'], {}
    for window in LABELS:
        f = next((s for s in facts['stills'] if s.get('window') == window and s.get('painter') == 'on'), None)
        if f is None:
            continue
        d = strip(window, 'death', 1)
        g = d.getpixel((0, 0))
        r = P.beside(ref, f, g, got)
        cell = Image.new('RGB', (r.width + 2 * PAD, d.height), g)
        cell.paste(r, (PAD, (d.height - r.height) // 2), r)
        death.append(row_of([cell, d], g))
        walk, vet = strip(window, 'walk', 1), strip(window, 'veteran', 1)
        walk3, vet3 = strip(window, 'walk', ZOOM), strip(window, 'veteran', ZOOM)
        # the veteran's strip shows the walk's first moments again: the same count of the walk's own stands beside it
        of = lambda label: next(s for s in facts['stills'] if s.get('window') == window and s.get('part') == PART['part'] and s.get('strip') == label and s.get('zoom') == 1)
        n_walk, n_vet = len(of('walk')['moments']), len(of('veteran')['moments'])
        if of('walk')['moments'][:n_vet] != of('veteran')['moments']:
            raise SystemExit(f'{window}: the veteran strip does not show the first moments of the walk strip')
        # the proof that the elite and the veteran set side by side are two pictures, and the death's moments too
        differ.must_differ(walk.crop((0, 0, walk.width * n_vet // n_walk, walk.height)), vet, f'{NAMES[SHORT]}, {window}: the elite walking and the veteran with its ring')
        differ.distinct(d, len(of('death')['moments']), f'{NAMES[SHORT]}, {window}: the death strip')
        ring.append(row_of([cell, walk.crop((0, 0, walk.width * n_vet // n_walk, walk.height)), vet,
                            walk3.crop((0, 0, walk3.width // n_walk, walk3.height)), vet3.crop((0, 0, vet3.width // n_vet, vet3.height))], g))
    death.append(row_of([strip('wide', 'death', ZOOM)], g))
    ms = lambda label: next(s['moments'] for s in facts['stills'] if s.get('window') == 'wide' and s.get('part') == PART['part'] and s.get('strip') == label and s.get('zoom') == 1)
    P.save(sheet_of(death, g), f'{NAMES[SHORT]} death of its own four keys and the rim gone dark in the four windows beside EN27 at the game size, 100 percent and wide at 300, seed {seed}', [
        P.legend_rows(facts, f'; under them the wide window again at {ZOOM}00 percent, nearest pixel'),
        P.legend_first(got),
        P.same_rows(got, death),
        f"COLUMNS after the first figure, left to right, in ticks since the death began (out/work/bodies/FACTS.json): {P.S.moments(ms('death'))}. The first of them are the death's keys before its last, each at the middle of its time; the last five are the last key in the order of time: its rim goes dark over the key's first half, the body goes over the second.",
        P.BUILT,
    ])
    P.save(sheet_of(ring, g), f'{NAMES[SHORT]} veteran ring by code in the four windows beside EN27 at the game size, the elite then the veteran at 100 and 300 percent', [
        P.legend_rows(facts),
        P.legend_first(got),
        P.same_rows(got, ring),
        f"COLUMNS after the first figure, left to right: the elite walking ({P.S.moments(ms('veteran'))}) at 100 percent; the veteran (the same elite with its ring, drawn by code) at the same ticks at 100 percent; the elite's first of them at {ZOOM}00 percent, nearest pixel; the veteran's first at {ZOOM}00 percent. MEASURED before this sheet was written: in every row the elite's and the veteran's stills are not one picture (body-common/differ.py).",
        P.BUILT,
    ])


if __name__ == '__main__':
    main()
