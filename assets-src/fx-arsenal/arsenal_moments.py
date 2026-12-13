#!/usr/bin/env python3
"""
ONE moment a weapon for the leaf of the arsenal as the game draws it in the first minutes: read from the scans of
the rides (assets-src/fx-curse/rooted_ride.mjs, one ride a weapon as the starter, the real rules, seed 20261202).

  python3 assets-src/fx-arsenal/arsenal_moments.py <dir of the scans> [--level LA1.1] [--window wide] > <moments.json>

THE MOMENT of a weapon, read from the rules' own list of its shapes and from nothing else:
  1. The steps taken are those on which the knight carries the starter ALONE (the scan's `carried`), the field not
     under an overlay (`covered`), and the rules list at least one LIVE shape of the weapon. Where there is none
     while he carries it alone, the steps of its first rank; where there is none there, the whole ride. Which of
     the three it was is said (`span`), and what he carries at the step shown (`held`).
  2. Of those steps, the ones with the MOST live shapes; of those, the LATEST unbroken run of steps (the first
     blows of a ride fall on an empty field; by the last of the span the foes have come, since it is a level
     earned that ends it); of that run, its MIDDLE step.
  3. A run of ONE step (a strike listed for one step) is shown AFTER steps later, as its look lingers
     (assets-src/fx-curse/rooted_moments.py l.41, the same pick), and the shapes kept are those of the step picked.
The cell is cut by arsenal_sheet.py. Nothing is judged here and no number of the game is typed: every size comes
out of the scan (the rules' shapes and the view of each step).
"""
import json
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
AFTER = 3   # PICK, steps: as assets-src/fx-curse/rooted_moments.py l.41


def arg(name, default=None):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default


def moment_of(scan):
    covered = set(scan['covered'])
    carried = scan['carried']
    alone_until = next((c['step'] for c in carried if len(c['held'].split(' ')) > 1), scan['steps'] + 1)
    rank1_until = next((f['step'] for f in scan['forms'][1:]), scan['steps'] + 1)
    lines = {ln['step']: ln for ln in scan['lines']}
    live = {s: sum(1 for x in ln['shapes'] if x['phase'] == 'live') for s, ln in lines.items() if s not in covered}
    live = {s: n for s, n in live.items() if n > 0}
    for span, last in (('the starter alone', alone_until), ('its first rank', rank1_until), ('the whole ride', scan['steps'] + 1)):
        took = {s: n for s, n in live.items() if s < last}
        if took:
            break
    else:
        return None
    most = max(took.values())
    steps = sorted(s for s, n in took.items() if n == most)
    run = [steps[-1]]
    for s in reversed(steps[:-1]):
        if s != run[0] - 1:
            break
        run.insert(0, s)
    picked = run[len(run) // 2]
    show = picked + AFTER if len(run) == 1 else picked
    while show in covered:
        show -= 1
    held = [c for c in carried if c['step'] <= show][-1]['held']
    ln = lines[picked]
    t = scan['track'][show - 1]
    tp = scan['track'][picked - 1]
    return {
        'weapon': scan['weapon'], 'level': scan['level'], 'window': scan['window'], 'seed': scan['seed'],
        'span': span, 'aloneUntil': alone_until, 'firstRankUntil': rank1_until,
        'picked': picked, 'show': show, 'run': [run[0], run[-1]], 'liveShapes': most,
        'form': ln['form'], 'rank': ln['rank'], 'held': held,
        'shapes': ln['shapes'], 'knightAtPicked': tp[:2],
        'knight': t[:2], 'view': {'x': t[2], 'y': t[3], 'w': t[4], 'h': t[5]},
        'kinds': sorted({f"{x['shape']['kind']}/{x['phase']}" + (f"/{x['what']}" if x.get('what') else '') for x in ln['shapes']}),
        'stepsWithALiveShape': len(live), 'stepsOfTheRide': scan['steps'],
    }


def main():
    folder = sys.argv[1]
    level = arg('--level', 'LA1.1')
    window = arg('--window', 'wide')
    weapons = json.load(open(os.path.join(ROOT, 'src/data/weapons.json')))['weapons']
    out = []
    for wid, row in sorted(weapons.items(), key=lambda kv: kv[1]['number']):
        name = f"{wid}-{level.lower().replace('.', '-')}-{window}"
        scan = json.load(open(os.path.join(ROOT, folder, f'{name}.scan.json')))
        m = moment_of(scan)
        if m is None:
            out.append({'weapon': wid, 'number': row['number'], 'shown': row['armoury']['Shown name'], 'none': True, 'ride': f'{folder}/{name}.json'})
            continue
        out.append({'number': row['number'], 'shown': row['armoury']['Shown name'], 'ride': f'{folder}/{name}.json', **m})
    json.dump({'level': level, 'window': window, 'seed': 20261202, 'after': AFTER, 'moments': out}, sys.stdout)
    for m in out:
        if m.get('none'):
            print(f"{m['number']:>2} {m['weapon']}: NO live shape on any step", file=sys.stderr)
        else:
            print(f"{m['number']:>2} {m['weapon']:<16} step {m['show']:>5} (picked {m['picked']}, run {m['run'][0]}..{m['run'][1]}), {m['liveShapes']} live, {m['span']}; {' '.join(m['kinds'])}; held: {m['held']}", file=sys.stderr)


if __name__ == '__main__':
    main()
