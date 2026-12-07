#!/usr/bin/env python3
"""THE TWO `--lay` FILES OF THE SHEET OF THE BOSS'S NAME PLATE (KIT 104): the Dread bar's carried layout of the
upright phone with THE WIDEST NAME OF TWO LINES in the place of its own ("Gold-Thief on a Sand Strider": the key
run.boss.dread_name writes Dread before it; the third screens helper's word of Dec 7, 2026, 9:58 AM MT), once as it
is (<out>/lay.json) and once with the offer's picture named as the plate's part (<out>/lay_offer.json: the kit's
stills tool answers a laid layout ahead of its `--as`, so the part is named in the file).

  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/lit/lay.py <out folder>

Writes nothing of the game: the carried layout is read, never written. Reads no clock and no random number.
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
LAYOUT, KEY, NAME, PART = 'bar_dread_upright_phone', 'run.boss.dread_name', 'Gold-Thief on a Sand Strider', 'plate.boss_name'

if __name__ == '__main__':
    if len(sys.argv) != 2: raise SystemExit(__doc__)
    out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
    offer, = json.loads((Path(__file__).resolve().parent / 'trial.json').read_text())['parts']
    for file, part in (('lay.json', PART), ('lay_offer.json', offer)):
        elements = json.loads((ROOT / 'src/ui/layouts/boss_bar' / f'{LAYOUT}.json').read_text())['elements']
        names = [e for e in elements if e.get('text_key') == KEY]
        plates = [e for e in elements if e.get('part') == PART]
        if len(names) != 1 or len(plates) != 1: raise SystemExit(f'{LAYOUT}: {len(names)} names and {len(plates)} plates: one of each is wanted')
        names[0]['vars'] = {'base_boss': NAME}
        plates[0]['part'] = part
        (out / file).write_text(json.dumps({LAYOUT: elements}))
        print(f'lay: {out / file}: the name "{NAME}", the plate {part}')
