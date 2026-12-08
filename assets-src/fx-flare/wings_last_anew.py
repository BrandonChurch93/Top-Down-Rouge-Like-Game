#!/usr/bin/env python3
"""
THE WING'S SHEET RUN ANEW ON THE JOINED MAIN (the keeper's row O1967: "the wing's sheet (--wingslast) was NOT run anew on the joined page").

What was run (said in work/reports/effects_painter.md, the entry of this file's commit): wings_last_stills.sh and wings_last_sheet.py, both floors,
both rides, on a checkout of the main named in the new measures file, a floor and a ride at a time so the disk held. This script only READS the
two measures files, the one stored with the sheet of Dec 7 and the one made anew, and sets them side by side. It draws nothing.

IT STOPS (exit 1) where the sheet made anew no longer says what the stored one said:
  (1) the wing's beat read from the rig, the scene's kept steps, the ages at which the built light is lit and the ages at which each offer is
      AS BUILT pixel for pixel are equal in both;
  (2) every cell (floor, ride, Flashing on or reduced, as built or an offer, an age) is lit in both or dark in both.
What it SAYS and does not hold: how far the px counts, the sums and the boxes of the lit cells part, the largest of each, by case. A parting of
a few px is the ride's own (the crowd, the knight's place and his way come of the rules of that main), not the light's.
No number of the game is typed here.

    python3 assets-src/fx-flare/wings_last_anew.py [new measures file]
"""
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
OLD = HERE / 'proof' / 'wings-last-measures.json'
NEW = Path(sys.argv[1]) if len(sys.argv) > 1 else sorted(HERE.glob('proof/wings-last-measures-main-*.json'))[-1]

old = json.loads(OLD.read_text())
new = json.loads(NEW.read_text())
bad = []


def same(what, a, b):
    if a != b:
        bad.append(f'{what}: stored {a}, anew {b}')


same('the beat', old['beat'], new['beat'])
same('the kept steps', old['keptSteps'], new['keptSteps'])
same('the cases', sorted(old['cases']), sorted(new['cases']))

rows = {}
for case in sorted(old['cases']):
    o, n = old['cases'][case], new['cases'].get(case)
    if n is None:
        continue
    for key in ('laidAtTick', 'ages', 'stands', 'secondShare', 'builtLitAges', 'equalToBuiltAges'):
        same(f'{case}: {key}', o.get(key), n.get(key))
    row = {'cells': 0, 'litCells': 0, 'cellsEqual': 0, 'pxMost': 0, 'pxMostAt': '', 'pxMostShare': 0.0, 'sumMostShare': 0.0, 'sumMostAt': '',
           'boxMostPx': 0, 'boxMostAt': '', 'offMost': 0.0,
           'wayForward': {'stored': o.get('wayForward'), 'anew': n.get('wayForward')},
           'pxPerL': {'stored': o.get('pxPerL'), 'anew': n.get('pxPerL')},
           'secondPassPeakOfFirst': {'stored': o.get('secondPassPeakOfFirst'), 'anew': n.get('secondPassPeakOfFirst')},
           'builtPxByAge': {'stored': [], 'anew': []}}
    for flashing in ('ways', 'reduced'):
        for way in sorted(o[flashing]):
            for age in o[flashing][way]:
                a, b = o[flashing][way][age], n[flashing][way].get(age)
                at = f'{"on" if flashing == "ways" else "reduced"}, {way}, age {age}'
                if b is None:
                    bad.append(f'{case}: {at}: not in the measures made anew')
                    continue
                row['cells'] += 1
                if (a['px'] > 0) != (b['px'] > 0):
                    bad.append(f'{case}: {at}: stored {a["px"]} px lit, anew {b["px"]}')
                    continue
                if flashing == 'ways' and way == 'built':
                    row['builtPxByAge']['stored'].append(a['px'])
                    row['builtPxByAge']['anew'].append(b['px'])
                if a['px'] == 0:
                    row['cellsEqual'] += 1
                    continue
                row['litCells'] += 1
                if a == b:
                    row['cellsEqual'] += 1
                d = abs(a['px'] - b['px'])
                if d > row['pxMost']:
                    row['pxMost'], row['pxMostAt'], row['pxMostShare'] = d, at, round(d / a['px'], 4)
                s = abs(a['sum'] - b['sum']) / a['sum']
                if s > row['sumMostShare']:
                    row['sumMostShare'], row['sumMostAt'] = round(s, 4), at
                bx = max(abs(x - y) for x, y in zip(a['box'], b['box']))
                if bx > row['boxMostPx']:
                    row['boxMostPx'], row['boxMostAt'] = bx, at
                row['offMost'] = max(row['offMost'], round(abs(a['off'] - b['off']), 1))
    rows[case] = row

out = {'stored': {'file': OLD.name, 'main': old['main'], 'head': old['head'], 'rigReadFrom': old['rigReadFrom']},
       'anew': {'file': NEW.name, 'main': new['main'], 'head': new['head'], 'rigReadFrom': new['rigReadFrom']},
       'held': ['the beat, the kept steps, the lit ages of the built light and the ages each offer is as built: equal',
                'every cell lit in both or dark in both'],
       'failed': bad, 'cases': rows}
(HERE / 'proof' / 'wings-last-anew-measures.json').write_text(json.dumps(out, indent=1) + '\n')
for case, row in rows.items():
    print(f"{case}: {row['cells']} cells, {row['litCells']} lit, {row['cellsEqual']} equal in every measure; px parts at most {row['pxMost']} "
          f"({row['pxMostShare']:.2%}; {row['pxMostAt']}); the sum at most {row['sumMostShare']:.2%} ({row['sumMostAt']}); "
          f"a box edge at most {row['boxMostPx']} px ({row['boxMostAt']}); the mean distance at most {row['offMost']}")
if bad:
    print('NOT AS STORED:')
    for line in bad:
        print('  ' + line)
    sys.exit(1)
print('AS STORED: the beat, the kept steps, the lit ages and every cell lit or dark as on the sheet of Dec 7.')
