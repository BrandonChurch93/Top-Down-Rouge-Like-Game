"""TWO HALVES OF ONE RUN, REDUCED APART BY THE EFFECTS PAINTER'S TOOL, LAID END TO END (the knight's flash at a hit under the one
method of measuring flashes; assets-src/rider/flash-guide.mjs --half 1 and --half 2). WHY: a phone's whole run of whole-window
pictures is too much for this seat's disk at once. The tool (assets-src/fx-flare/flash_guide.py, `reduce`) reads every picture
alone and writes its blocks one after another, so the two files end to end are the whole run's file: PROVEN on the computer's
run of today's flash, Dec 11, 2026, 2:04 AM MT (cmp, byte for byte). Nothing is counted or changed here.
  python3 assets-src/rider/flash-guide-join.py --folder out/work/guide-knight --window phoneUpright --word today
It reads guide-<word>-h1-<window>.{f32,json} and guide-<word>-h2-<window>.{f32,json} and writes guide-<word>-<window>.{f32,json}
in the tool's own form. It stops unless the two halves are of one window and one cut, and the second's pictures sort after the first's.
"""
import argparse
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def die(why):
    print(f'flash-guide-join: NOT JOINED: {why}', file=sys.stderr)
    sys.exit(1)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--folder', required=True)
    ap.add_argument('--window', required=True)
    ap.add_argument('--word', required=True)
    a = ap.parse_args()
    folder = ROOT / a.folder
    halves = [json.loads((folder / f'guide-{a.word}-h{h}-{a.window}.json').read_text()) for h in (1, 2)]
    same = [k for k in halves[0] if k not in ('pictures', 'steps', 'first', 'last')]
    if any(halves[0][k] != halves[1].get(k) for k in same) or set(halves[0]) != set(halves[1]):
        die('the two halves are not of one window and one cut')
    if not halves[0]['last'] < halves[1]['first']:
        die(f'the second half begins at {halves[1]["first"]}, the first ends at {halves[0]["last"]}')
    out = folder / f'guide-{a.word}-{a.window}.f32'
    if out.exists():
        die(f'{out.name} stands: never written over')
    size = 0
    with out.open('wb') as to:
        for h, facts in zip((1, 2), halves):
            b = (folder / f'guide-{a.word}-h{h}-{a.window}.f32').read_bytes()
            if len(b) != facts['pictures'] * facts['rows'] * facts['cols'] * 4 * 4:
                die(f'half {h}: {len(b)} bytes stand, its facts tell another count')
            to.write(b)
            size += len(b)
    n = halves[0]['pictures'] + halves[1]['pictures']
    whole = dict(halves[0])
    whole.update({'pictures': n, 'steps': list(range(n)), 'first': halves[0]['first'], 'last': halves[1]['last']})
    (folder / f'guide-{a.word}-{a.window}.json').write_text(json.dumps(whole) + '\n')
    print(f'flash-guide-join: {out}: {n} pictures ({halves[0]["pictures"]} and {halves[1]["pictures"]}), {size} bytes')


if __name__ == '__main__':
    main()
