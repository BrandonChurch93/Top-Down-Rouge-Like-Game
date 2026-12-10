#!/usr/bin/env python3
"""
The Plague Mire's pools the rules have let go, for the sheet's measures.

  python3 assets-src/fx-mire/mire_let_go.py <ride.scan.json[.gz]> ... --out <let-go.json>

The scene shows a shape a short time more after the rules list it no more (src/scenes/level/kinds.ts,
SHAPE_KEPT_S), so a still holds pools the rules' list of that step does not name. This reads a ride's scan
(assets-src/fx-falcon/falcon_ride.mjs) and writes, for the level and window of each, every pool's place,
size and the last step and tick the rules listed it: [id, x, y, r, last step, last tick]. No number of the game is typed here.
"""
import gzip
import json
import sys


def main():
    args = sys.argv[1:]
    out = args[args.index('--out') + 1]
    del args[args.index('--out'):args.index('--out') + 2]
    held = {}
    for path in args:
        with (gzip.open(path, 'rt') if path.endswith('.gz') else open(path)) as f:
            scan = json.load(f)
        last = {}
        for line in scan['lines']:
            for s in line['shapes']:
                last[s['id']] = [s['id'], s['x'], s['y'], s['r'], line['step'], line['tick']]
        held[f"{scan['level']}|{scan['window']}"] = {'lastStep': scan['lines'][-1]['step'], 'pools': sorted(last.values(), key=lambda q: q[4])}
        print(f"mire let go: {scan['level']} {scan['window']}: {len(last)} pools")
    with open(out, 'w') as f:
        json.dump(held, f, separators=(',', ':'))


if __name__ == '__main__':
    main()
