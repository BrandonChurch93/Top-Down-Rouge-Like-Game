#!/usr/bin/env python3
"""KIT 104: THE FOLDER BY WHICH THE THIRD SCREENS HELPER'S COMPOSER LAYS THE OFFER (the kit's trial, no moment of
the game).

    PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/lit/other.py <his> <out>

`<his>` holds, under src/, the files by which the helper's head differs from main (read from GitHub with no pack).
`<out>` is made: those files, and beside them two tables in which THE OFFER'S NAME STANDS WHERE THE KEPT PLATE'S
DOES: src/ui/tail-plates.json (his, with the offer's name in every list and table that names the kept plate) and
src/ui/part-edges.json (this tree's, with the row of lit/edges.json). Nothing of the tree is written.

  node tests/world/kit/stills.mjs --source --other <out> --trial assets-src/ui-kit/lit/trial.json \
       --as "boss name plate=plate.boss_name.lit.not_approved" ...

then draws the bar with the offer in the kept plate's place AND THE NAME LAID BY HIS RULE on the offer's own lit
flat face. Reads no clock and no random number.
"""
import json
import shutil
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]


def named(node, kept, offer):
    """`node` with the offer's name wherever the kept plate's stands: in a list beside it, in a table with its value."""
    if isinstance(node, list):
        out = [named(v, kept, offer) for v in node]
        return out + [offer] if kept in node else out
    if isinstance(node, dict):
        out = {k: named(v, kept, offer) for k, v in node.items()}
        if kept in node: out[offer] = out[kept]
        return out
    return node


def main(his, out):
    his, out = Path(his), Path(out)
    numbers = json.loads((HERE / 'cut.json').read_text())
    kept, offer = numbers['of'], numbers['name']
    if out.exists(): shutil.rmtree(out)
    shutil.copytree(his / 'src', out / 'src')
    tails = out / 'src/ui/tail-plates.json'
    if not tails.exists(): raise SystemExit(f'{his} holds no src/ui/tail-plates.json: not the helper\'s head')
    tails.write_text(json.dumps(named(json.loads(tails.read_text()), kept, offer), indent=1) + '\n')
    table = json.loads((ROOT / 'src/ui/part-edges.json').read_text())
    table['parts'].update(json.loads((HERE / 'edges.json').read_text())['parts'])
    (out / 'src/ui/part-edges.json').write_text(json.dumps(table) + '\n')
    print(f'other: {out}: the helper\'s files, tail-plates.json and part-edges.json with {offer} beside {kept}')


if __name__ == '__main__':
    if len(sys.argv) != 3: raise SystemExit(__doc__)
    main(sys.argv[1], sys.argv[2])
