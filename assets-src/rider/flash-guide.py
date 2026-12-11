"""THE KNIGHT'S OWN FLASH AT A HIT UNDER THE ONE METHOD OF MEASURING FLASHES: ONE RECORD (the lead's kp41 of Dec 11, 2026,
1:54 AM MT: `does the knights own flash at a hit count in the cells over the limit, as it is today and with your offers A and B`).

A MEASURE, NO SHEET AND NO LOOK. The pictures are the rider's proof page's (assets-src/rider/flash-guide.mjs: Flashing on, the
stored ride played as stored to his first hit, then the stick let go so that the foes reach him; 180 steps in a row, one
whole-window PNG a step). The count is THE EFFECTS PAINTER'S TOOL'S and none of mine: assets-src/fx-flare/flash_guide.py (branch
agent/world-effects-looks; NOT A FILE OF THIS HEAD: it is given by --tool and the record names its blob). Its `reduce` brought each
run's pictures to blocks (out/work/guide-knight/, scratch), its `measure` wrote the three raw records that lie in
proof/flash-guide/. This script:
  1. copies the tool's own figures out of those raw records (tests/world/rider/flash-guide.test.ts holds the copies to them);
  2. adds the PAINTER'S OWN READING of the same reduced files, with the tool's own functions and terms and no number of mine:
     HIS BLOCKS are the blocks where an offer's run differs from today's on any picture (the offers change his flash and nothing
     else); on each hit, how many of them rise by the tool's change or more against the picture before; how many blocks are over
     three flashes in any second, and how many of those are his; and the same count with the transitions dated on the pictures of
     each flash (the plan's steps from the hit, and the one picture after them, on which the flash falls back) left out. A READING OF MINE, STATED to the effects painter, whose judgment it is.
It STOPS unless: every run's pictures are of the painter as it stands; the three lays of a run are of one ride and one stretch; the
reduced files are of the stretch's length.
  python3 assets-src/rider/flash-guide.py --tool <the tool's file> [--folder out/work/guide-knight]
  python3 assets-src/rider/flash-guide.py --tool <the tool's file> --windows   (the four windows, today's alone: proof/flash-guide-windows.json;
                                                                               no reduced file is read, see `windows` below)
The reduced files are scratch and go after it; to make the record anew the rides are ridden again (the prober's go).
"""
import argparse
import hashlib
import importlib.util
import json
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
LINE = ("Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a "
        "copyright line before Brandon's word in writing.")
PULSE = 'flash_hit_pulse_s'
# the runs: key, window, the suffix of the tool's words, the suffix of the driver's files, the tool's raw record
RUNS = (('wide', 'wide', '', '', 'record-knight-wide.json'),
        ('phoneUpright', 'phoneUpright', '', '', 'record-knight-phoneUpright.json'),
        ('wide-still', 'wide', '-still', '-rm', 'record-knight-wide-still.json'))
# the names of the lays in the mails and in the tool's words
WORDS = {'today': 'today', 'falls': 'A', 'light': 'B'}


def die(why):
    print(f'flash-guide: NOT PROVEN: {why}', file=sys.stderr)
    sys.exit(1)


def prose(node, name):
    if not isinstance(node, dict):
        return None
    if isinstance(node.get(name), dict) and 'value' in node[name]:
        return node[name]['value']
    for v in node.values():
        got = prose(v, name)
        if got is not None:
            return got
    return None


def figures(m):
    return {'mostFlashes': m['mostFlashesOfABlockInAOneSecondPeriod'], 'pxInOneField': m['byThePlace']['thatWithinOneField_px'],
            'shareOfTheSafeArea': m['byThePlace']['shareOfTheSafeArea'], 'overByThePlace': m['byThePlace']['over'],
            'shareByTheMoment': m['byTheMoment']['shareOfTheSafeArea'], 'overByTheMoment': m['byTheMoment']['over'],
            'overRed': m['red']['over'], 'over': m['overTheGuidesBar']}


def windows(a, tool_bytes, g):
    """--windows: THE FOUR WINDOWS WITH THE SHAKE AS SHIPPED, TODAY'S FLASH ALONE (the lead's kp42 of Dec 11, 2026, 2:53 AM MT: `ONE mail to
    me with the verdict a window, over or not over`). No reduced file is read: the tool's figures out of its raw record of each window and the
    facts of each ride out of the driver's own record of it. It stops unless every ride is of the painter as it stands."""
    folder = ROOT / a.folder
    painter = hashlib.sha256((ROOT / 'src/world/rider/index.ts').read_bytes()).hexdigest()
    rows = []
    for key, size in json.loads((ROOT / 'config/showcase.json').read_text())['windows'].items():
        if not isinstance(size, dict):
            continue  # a note among the windows is no window
        names = [f'ride-{key}-today.json', f'ride-{key}-today-h1.json']
        ride = next((json.loads((folder / n).read_text()) for n in names if (folder / n).exists()), None)
        if ride is None:
            die(f'{key}: no record of its ride of today\'s flash with the shake')
        if ride['painterSha256'] != painter:
            die(f'{key}: its pictures are not of the painter as it stands; ride again')
        if ride.get('reduceMotion') or ride['lay'] != 'today' or ride['flashing'] != 'on':
            die(f'{key}: not today\'s flash with Flashing on and the shake as shipped')
        probe = json.loads((HERE / 'proof' / 'flash-guide' / f'probe-{key}.json').read_text())
        ends = [h['step'] for h in probe['hits'] if h['end'] is not None] + ([probe['after']['step']] if probe.get('after', {}).get('end') is not None else [])
        raw_name = f'record-knight-{key}.json'
        raw_bytes = (HERE / 'proof' / 'flash-guide' / raw_name).read_bytes()
        m = json.loads(raw_bytes)['words']['today']
        if m['pictures'] != ride['steps'] or ride['steps'] != g.STRETCH_STEPS:
            die(f'{key}: {m["pictures"]} pictures were counted, the stretch is {ride["steps"]}')
        rows.append({
            'window': key, 'width': ride['width'], 'height': ride['height'], 'reduceMotion': False, 'flashing': ride['flashing'], 'lay': ride['lay'],
            'replay': ride['replay'], 'field': ride['field'], 'sameData': ride['sameData'], 'hz': ride['hz'],
            'riddenAs': 'as stored to his first hit, then the stick let go (riderLevel.letGo): he stands and the foes of the ride reach him',
            'firstHitAsStoredOnStep': ride['firstHitAsStored']['step'], 'painterSha256': painter, 'browser': ride['browser'], 'drawing': ride['drawing'],
            'from': ride['from'], 'to': ride['to'], 'pictures': ride['steps'], 'hitsInside': ride['hitsInside'],
            'runEndsOnStep': min(ends) if ends else None, 'riddenInTwoHalves': ride.get('half') is not None,
            'fewestStepsBetweenTwoHitsOfTheStandingRide': ride['fewestStepsBetweenTwoHits'],
            'toolRecord': f'proof/flash-guide/{raw_name}', 'toolRecordSha256': hashlib.sha256(raw_bytes).hexdigest(), 'word': 'today', 'tool': figures(m),
        })
        print(f'{key}: steps {ride["from"]} to {ride["to"]}, hits {ride["hitsInside"]}; {m["byThePlace"]["shareOfTheSafeArea"]} of the safe area; OVER {m["overTheGuidesBar"]}', flush=True)
    out = HERE / 'proof' / 'flash-guide-windows.json'
    out.write_text(json.dumps({
        'status': LINE,
        'note': 'MADE BY assets-src/rider/flash-guide.py --windows. A MEASURE OF PICTURES, NO LOOK: today\'s flash at a hit with the shake as shipped, Flashing on, the effects '
                'painter\'s count of each window, copied from his tool\'s raw records beside this file. EACH WINDOW IS ITS OWN RIDE\'S STRETCH and holds its own count of hits.',
        'tool': {'path': 'assets-src/fx-flare/flash_guide.py', 'branch': 'agent/world-effects-looks', 'blobSha1': hashlib.sha1(b'blob %d\0' % len(tool_bytes) + tool_bytes).hexdigest(),
                 'stretchSteps': g.STRETCH_STEPS},
        'windows': rows,
    }, indent=1) + '\n')
    print(out, flush=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--tool', required=True)
    ap.add_argument('--folder', default='out/work/guide-knight')
    ap.add_argument('--windows', action='store_true')
    a = ap.parse_args()
    tool_bytes = Path(a.tool).read_bytes()
    spec = importlib.util.spec_from_file_location('flash_guide', a.tool)
    g = importlib.util.module_from_spec(spec)
    sys.dont_write_bytecode = True
    spec.loader.exec_module(g)
    if a.windows:
        return windows(a, tool_bytes, g)
    folder = ROOT / a.folder
    per_s = g.hz()
    painter = hashlib.sha256((ROOT / 'src/world/rider/index.ts').read_bytes()).hexdigest()
    pick = json.loads((HERE / 'flash-offers.json').read_text())
    if list(WORDS)[1:] != list(pick['offers']):
        die('the lays are not today and the offers of flash-offers.json')
    pulse = prose(json.loads((ROOT / 'src/data/views.json').read_text()), PULSE)
    ticks = pulse * per_s
    if abs(ticks - round(ticks)) > 1e-9 or not ticks > 0:
        die(f'{PULSE} by {per_s} steps a second is no whole count of steps')
    ticks = int(round(ticks))
    runs = []
    for key, window, word_suffix, file_suffix, raw_name in RUNS:
        raw_file = HERE / 'proof' / 'flash-guide' / raw_name
        raw_bytes = raw_file.read_bytes()
        raw = json.loads(raw_bytes)
        rides = {}
        for lay in WORDS:
            names = [f'ride-{window}-{lay}{file_suffix}.json', f'ride-{window}-{lay}{file_suffix}-h1.json']
            got = next((json.loads((folder / n).read_text()) for n in names if (folder / n).exists()), None)
            if got is None:
                die(f'{key} {lay}: no record of its ride')
            if got['painterSha256'] != painter:
                die(f'{key} {lay}: its pictures are not of the painter as it stands; ride again')
            rides[lay] = got
        first = rides['today']
        for lay, r in rides.items():
            if (r['from'], r['to'], r['hitsInside'], r['replay']) != (first['from'], first['to'], first['hitsInside'], first['replay']):
                die(f'{key} {lay}: not the ride and the stretch of today\'s')
        hits = [h - first['from'] for h in first['hitsInside']]
        S, L, got = {}, {}, {}
        for lay, name in WORDS.items():
            facts, s, w = g.load(folder, name + word_suffix, window)
            if s.shape[0] != first['steps'] or s.shape[0] != g.STRETCH_STEPS:
                die(f'{key} {lay}: {s.shape[0]} pictures stand, the stretch is {first["steps"]}')
            scale, block = w['scale'], facts['blockPx']
            fw, fh = g.FIELD_CSS[0] * scale, g.FIELD_CSS[1] * scale
            S[lay], L[lay] = s, g.lum(s)
            got[lay] = g.count(L[lay], per_s, block, fw, fh, round(fw * fh * g.QUARTER), scale)
        his = np.zeros(L['today'].shape[1:], bool)
        for lay in list(WORDS)[1:]:
            his |= (S[lay][..., :3] != S['today'][..., :3]).any(-1).any(0)
        words = {}
        for lay, name in WORDS.items():
            m = raw['words'][name + word_suffix]
            differs = (S[lay][..., :3] != S['today'][..., :3]).reshape(S[lay].shape[0], -1).any(1)
            tr = got[lay]['tr'].copy()
            for h in hits:
                tr[h:h + ticks + 1] = 0  # the pictures of the flash and the one after, on which it falls back
            n, rows, cols = tr.shape
            c = np.concatenate([np.zeros((1, rows, cols), np.int32), np.abs(tr).astype(np.int32).cumsum(0)])
            starts = max(1, n - per_s + 1)
            without = (((c[per_s:per_s + starts] - c[:starts]) // 2) > g.OVER).any(0)
            over = got[lay]['over'].any(0)
            words[name + word_suffix] = {
                'lay': lay,
                'tool': figures(m),
                'mine': {'differsFromTodayOnPictures': np.nonzero(differs)[0].tolist(),
                         'blocksOverThreeInAnySecond': int(over.sum()), 'ofThemHis': int((over & his).sum()),
                         'withoutTheFlashPictures': {'blocks': int(without.sum()), 'his': int((without & his).sum())},
                         'hits': [{'picture': h, 'hisBlocksThatRise': int((his & (L[lay][h] - L[lay][h - 1] >= g.CHANGE)).sum()),
                                   'largestRise': round(float((L[lay][h] - L[lay][h - 1])[his].max()), 4)} for h in hits]},
            }
        ys, xs = np.nonzero(his)
        runs.append({
            'key': key, 'window': window, 'width': first['width'], 'height': first['height'], 'reduceMotion': bool(first.get('reduceMotion', False)),
            'flashing': first['flashing'], 'replay': first['replay'], 'field': first['field'], 'sameData': first['sameData'], 'hz': first['hz'],
            'riddenAs': 'as stored to his first hit, then the stick let go (riderLevel.letGo): he stands and the foes of the ride reach him',
            'firstHitAsStoredOnStep': first['firstHitAsStored']['step'], 'painterSha256': painter, 'browser': first['browser'], 'drawing': first['drawing'],
            'from': first['from'], 'to': first['to'], 'pictures': first['steps'], 'hitsInside': first['hitsInside'],
            'riddenInTwoHalves': any('half' in r and r['half'] is not None for r in rides.values()),
            'fewestStepsBetweenTwoHitsOfTheStandingRide': first['fewestStepsBetweenTwoHits'],
            'toolRecord': f'proof/flash-guide/{raw_name}', 'toolRecordSha256': hashlib.sha256(raw_bytes).hexdigest(),
            'hisBlocks': int(his.sum()), 'hisBlocksLie': {'rows': [int(ys.min()), int(ys.max())], 'cols': [int(xs.min()), int(xs.max())]},
            'blocks': {'rows': int(his.shape[0]), 'cols': int(his.shape[1])},
            'words': words,
        })
        print(f'{key}: hits at pictures {hits}; his blocks {int(his.sum())}; ' + '; '.join(
            f'{n}: tool over {w["tool"]["over"]} ({w["tool"]["shareOfTheSafeArea"]} of the safe area), over three {w["mine"]["blocksOverThreeInAnySecond"]} (his {w["mine"]["ofThemHis"]}), '
            f'without the flash {w["mine"]["withoutTheFlashPictures"]["blocks"]} (his {w["mine"]["withoutTheFlashPictures"]["his"]})' for n, w in words.items()), flush=True)
    out = HERE / 'proof' / 'flash-guide.json'
    out.write_text(json.dumps({
        'status': LINE,
        'note': 'MADE BY assets-src/rider/flash-guide.py. A MEASURE OF PICTURES, NO LOOK. `tool` is the effects painter\'s count, copied from his tool\'s raw records beside this file; '
                '`mine` is the knight painter\'s own reading of the same reduced files with the tool\'s functions, STATED to the effects painter, whose judgment the count is.',
        'tool': {'path': 'assets-src/fx-flare/flash_guide.py', 'branch': 'agent/world-effects-looks', 'blobSha1': hashlib.sha1(b'blob %d\0' % len(tool_bytes) + tool_bytes).hexdigest(),
                 'stretchSteps': g.STRETCH_STEPS, 'blockCssPx': g.BLOCK_CSS, 'change': g.CHANGE, 'over': g.OVER},
        'flashTicks': ticks, 'lays': {name: lay for lay, name in WORDS.items()},
        'runs': runs,
    }, indent=1) + '\n')
    print(out, flush=True)


if __name__ == '__main__':
    main()
