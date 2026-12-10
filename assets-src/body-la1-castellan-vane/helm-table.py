#!/usr/bin/env python3
"""Castellan Vane: every sheet of his keys with its helm's factor against the guard of its phase, one table.

Asked by the lead with the hand-in of cure 1 (Dec 5, 2026, 5:05 PM MT: "every sheet of Vane with its helms factor
against the guard, so that the other swells of his clips are cured in one further piece and not one by one; your
pick of which are over the line the eye catches"). It reads and writes no key: heads.json (the box of each key's
head, read by my eye on head-row.py's rows and held by head-fit.py; `apart` names the keys whose head is turned,
bowed or hid and is counted in no measure), keys/index.json (which sheet a key was cut from) and keys.json.

THE MEASURE. A key's factor is the root of (its head's width over the guard's) times (its height over the guard's),
the guard being the key `p<phase>-guard-1` of the key's own phase: one number, so that a head a turn makes narrow
and tall is not called swollen. A SHEET's factor is the median of its counted keys' factors, with the least and the
most beside it, because cut-keys.py cuts a sheet by one factor (keys.json, `headOver`) and a sheet whose keys
stand far apart is not cured by one. The phase's middle (the median width and height over the phase's counted
keys, cure1-sheet.py's measure) is given beside the guard so that a guard that is itself off the middle shows.

What it cannot say: a head's box is read to a pixel or two of the key, a twentieth of a small head; and a sheet
with one counted key has no middle but that key. A factor is a pointer to where the eye should look, not a ruling.

    python3 assets-src/body-la1-castellan-vane/helm-table.py            (prints the table, writes proof/helm-table.json and .md)
"""
import json
import os
import statistics
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
# PICK (mine): the line the eye catches. The sweep's tell stood 1.09 and 1.11 over the phase's middle and the lead
# saw it at 100 percent without looking for it (5:05 PM); head-strip.py's own line for a head that is off is a tenth.
# Under it a sheet is left; at or over it (or as far under one) the sheet is named for the further piece.
CAUGHT = 1.08
GUARD = 'p{n}-guard-1'
PHASES = {'I': 1, 'II': 2, 'III': 3}


def main():
    heads = json.load(open(os.path.join(HERE, 'heads.json'), encoding='utf8'))
    index = json.load(open(os.path.join(HERE, 'keys', 'index.json'), encoding='utf8'))
    spec = json.load(open(os.path.join(HERE, 'keys.json'), encoding='utf8'))
    apart = heads.get('apart', {})
    wide = lambda k: heads['boxes'][k][2] - heads['boxes'][k][0]
    tall = lambda k: heads['boxes'][k][3] - heads['boxes'][k][1]
    rows = []
    for ph in heads['order']:
        guard = GUARD.format(n=PHASES[ph['phase']])
        if guard not in heads['boxes'] or guard in apart:
            print(f"NOT PROVEN: phase {ph['phase']} has no counted guard key {guard}"); sys.exit(1)
        counted = [k for k in ph['keys'] if k not in apart]
        mw, mh = statistics.median(wide(k) for k in counted), statistics.median(tall(k) for k in counted)
        share = lambda k: ((wide(k) / wide(guard)) * (tall(k) / tall(guard))) ** 0.5
        by = {}
        for k in ph['keys']:
            by.setdefault(index['keys'][k].get('sheet', 'the approved picture'), []).append(k)
        for sheet, keys in by.items():
            name = sheet.replace('original/', '')
            mine = [k for k in keys if k in counted]
            row = dict(phase=ph['phase'], sheet=name, keys=keys, counted=mine, apart=[k for k in keys if k in apart],
                       headOver=spec.get('headOver', {}).get(name, {}).get('over'),
                       guard=guard, guardHead=[wide(guard), tall(guard)], middleHead=[mw, mh],
                       guardOverMiddle=round(((wide(guard) / mw) * (tall(guard) / mh)) ** 0.5, 3))
            if mine:
                f = sorted(share(k) for k in mine)
                row.update(factor=round(statistics.median(f), 3), least=round(f[0], 3), most=round(f[-1], 3),
                           each={k: round(share(k), 3) for k in mine})
                row['caught'] = bool(row['factor'] >= CAUGHT or row['factor'] <= 1 / CAUGHT)
                row['aKeyCaught'] = [k for k in mine if share(k) >= CAUGHT or share(k) <= 1 / CAUGHT]
            rows.append(row)
    out = dict(
        readBy='helm-table.py: heads.json, keys/index.json and keys.json, no picture opened',
        measure="a key's factor is the root of (its head's width over the guard's) times (its height over the guard's), the guard being p<phase>-guard-1; a sheet's factor is the median over its counted keys (heads.json, `apart` left out)",
        caughtLine=CAUGHT, caughtSay='PICK, helm-table.py: a sheet whose factor stands at or over this, or as far under one, is named for the further piece',
        rows=rows)
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    with open(os.path.join(HERE, 'proof', 'helm-table.json'), 'w', encoding='utf8') as f:
        f.write(json.dumps(out, indent=1, ensure_ascii=False))
    lines = ['| phase | sheet | keys counted (of) | factor against the guard | least to most | cut over (keys.json) | over the line |',
             '|---|---|---|---|---|---|---|']
    for r in rows:
        if 'factor' not in r:
            lines.append(f"| {r['phase']} | {r['sheet']} | 0 ({len(r['keys'])}) | not counted: {', '.join(r['apart'])} | | {r['headOver'] or ''} | |")
            continue
        word = 'YES, the sheet' if r['caught'] else ('a key: ' + ', '.join(f"{k} {r['each'][k]}" for k in r['aKeyCaught']) if r['aKeyCaught'] else 'no')
        lines.append(f"| {r['phase']} | {r['sheet']} | {len(r['counted'])} ({len(r['keys'])}) | {r['factor']:.3f} | {r['least']:.3f} to {r['most']:.3f} | {r['headOver'] or ''} | {word} |")
    md = '\n'.join(lines)
    with open(os.path.join(HERE, 'proof', 'helm-table.md'), 'w', encoding='utf8') as f:
        f.write(md + '\n')
    print(md)
    for ph in heads['order']:
        r = next(x for x in rows if x['phase'] == ph['phase'])
        print(f"phase {ph['phase']}: guard {r['guard']} head {r['guardHead'][0]} x {r['guardHead'][1]} key px, the phase's middle {r['middleHead'][0]} x {r['middleHead'][1]}, the guard over the middle {r['guardOverMiddle']}")


if __name__ == '__main__':
    main()
