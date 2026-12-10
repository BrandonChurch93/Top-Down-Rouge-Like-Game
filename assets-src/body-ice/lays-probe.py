#!/usr/bin/env python3
"""THE PROBE of the lay BOTH: its cluster more see-through, judged against the same held pack bare of ice.

The lead's word of Dec 4, 2026, 2:20 PM MT: "TEST (a) IS JUDGED AGAINST THE SAME HELD PACK BARE OF ICE, not against
the free pack ... THE LINE, in each of the eight cases: with the ice, no patch of the mark is hidden whole that the
bare held pack leaves seen. ... THE PROBE: YES, the cluster more see-through (GLASS.seeBehind), numbers alone, at
three or four strengths, on BOTH; and with the numbers ONE row of stills, five held on the palest and on the darkest
floor, of BOTH at the weakest see-through that holds the line, beside BOTH as shown ... If no strength holds it in
all eight, send the table and the count of patches over the bare pack's at each strength."

  node src/world/bodies/dev/ice-lays-still.mjs --seed <seed> --floors <folder> --marks <tree> --probe
  python3 assets-src/body-ice/lays-probe.py <the marks' painter's tree> <its sha>

NOTHING HERE IS BUILT: every strength is the bodies' dev page's lever over the game's own picture (dev.ts, IceLever:
`tall`, `wash`, `see`, `drop`). No take, no new painting.

THE JUDGE is the marks' painter's own (dense-sheet.py --judge, ice_tests.py, against_test), on a folder where the
still it reads as the free pack IS the same held pack bare of ice and wash (the page's `bare`): the patches are the
joined pieces of the mark the bare held pack leaves seen, and a patch is hidden where no pixel of it still differs
with the ice. Beside it, for the record, the same strengths against the free pack (the judge as it was).
THE LOUDNESS: of the row of five, over the pixels the ice changes of the same row bare (take2-proof.py's measure).
THE ROW OF STILLS: five held Boar Raiders, the palest and the darkest place, wide and upright phone, every
strength side by side at 100 percent; the script STOPS where two stills set side by side are one picture.
"""
import importlib.util, json, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))


def module(name, file):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, file))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


LP = module('lays_proof', 'lays-proof.py')
S, P, T2 = LP.S, LP.P, LP.T2
OUT = os.path.join(ROOT, 'out', 'work', 'bodies', 'iceprobe')
PROOF = os.path.join(HERE, 'proof')
STEM = "Dusk Knight - Ice of a Freeze, the lay BOTH with its cluster more see-through (the probe)"
FLOORS = ['palest', 'darkest']


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    tree, marks_sha = os.path.abspath(sys.argv[1]), sys.argv[2]
    said = json.load(open(os.path.join(OUT, 'LAYS.json')))
    if said.get('probing') is not True:
        sys.exit('STOPPED: the stills are not the probe\'s (ice-lays-still.mjs --probe)')
    lays = list(said['lays'])
    # what each strength is, from what the page was asked: the cluster's opacity as a share of the cut's
    share = {lay: (0.0 if 'drop' in v else float(v.get('see', 1.0))) for lay, v in said['lays'].items()}
    if any(not (v.get('tall') is True and v.get('wash') == said['half']) for v in said['lays'].values()):
        sys.exit('STOPPED: a strength of the probe is not the lay BOTH (the tall cluster, the wash at half)')
    see_behind = float(__import__('re').search(r'seeBehind: ([0-9.]+),', open(os.path.join(ROOT, 'src/world/bodies/ice.ts')).read())[1])
    name = {lay: ('BOTH AS SHOWN' if share[lay] == 1 else 'NO CLUSTER' if share[lay] == 0 else f"THE CLUSTER AT {round(100 * share[lay])} IN 100") + f" (opacity {S.number(round(see_behind * share[lay], 4))})" for lay in lays}
    theirs = os.path.join(tree, 'out', 'work', 'marks', 'pack-dense')
    facts = json.load(open(os.path.join(theirs, 'FACTS.json')))
    windows = said['windows']
    lands = list(dict.fromkeys(s['land'] for s in facts['stills']))

    import hashlib, io

    def pic(path, sha):
        raw = open(os.path.join(ROOT, path), 'rb').read()
        if hashlib.sha256(raw).hexdigest() != sha:
            sys.exit(f'STOPPED: {path} is not the still its list names')
        return Image.open(io.BytesIO(raw)).convert('RGB')

    # each cut laid into the marks' own picture with no body, at its place
    for c in said['cuts']:
        whole = Image.open(c['into']).convert('RGB')
        cut = pic(c['cut'], c['sha256'])
        whole.paste(cut, (c['at']['x'], c['at']['y']))
        whole.save(os.path.join(ROOT, c['whole']))
    bare = os.path.join(OUT, 'bare', 'dense')
    M = {'tree': S.tree(), 'marksTree': marks_sha, 'browser': said['browser'], 'drawing': said['drawing'], 'seeBehind': see_behind, 'strengths': {}}
    for lay in lays:
        held = os.path.join(OUT, lay, 'dense')
        # against the free pack, as the judge was
        for f in os.listdir(theirs):
            if f.endswith('-none.png') or f.endswith('-free.png') or f == 'FACTS.json':
                LP.link(os.path.join(theirs, f), os.path.join(held, f))
        free = LP.judge(tree, held, lands, windows)
        # THE LINE: against the same held pack bare of ice: the judge's "free" still is the bare held one
        line = os.path.join(OUT, lay, 'line')
        os.makedirs(line, exist_ok=True)
        for f in os.listdir(theirs):
            if f.endswith('-none.png') or f == 'FACTS.json':
                LP.link(os.path.join(theirs, f), os.path.join(line, f))
        for f in os.listdir(bare):
            if f.endswith('-held.png'):
                LP.link(os.path.join(bare, f), os.path.join(line, f[:-len('-held.png')] + '-free.png'))
                LP.link(os.path.join(held, f), os.path.join(line, f))
        a = LP.judge(tree, line, lands, windows)
        loud = []
        for s in [s for s in said['fives'] if s['lay'] == lay]:
            b = next(x for x in said['fives'] if x['lay'] == 'bare' and (x['row'], x['window'], x['floor']) == (s['row'], s['window'], s['floor']))
            l, _ = T2.loud(pic(s['file'], s['sha256']), pic(b['file'], b['sha256']))
            loud.append({'window': s['window'], 'floor': s['floor'], **l})
        M['strengths'][lay] = {'share': share[lay], 'opacity': see_behind * share[lay], 'line': {' '.join(k): v for k, v in a.items()}, 'free': {' '.join(k): v for k, v in free.items()}, 'loud': loud}
        by_case = '; '.join(' '.join(k) + f" {c['hidden']} of {c['patches']}" for k, c in a.items())
        print(f"MEASURED {name[lay]}: THE LINE (against the held pack bare of ice) holds in {sum(c['holds'] for c in a.values())} of {len(a)} cases; {sum(c['hidden'] for c in a.values())} of the {sum(c['patches'] for c in a.values())} patches the bare held pack leaves seen are hidden whole "
              f"({by_case}); of the {sum(c['seenFree'] for c in a.values())} px seen bare {sum(c['both'] for c in a.values())} are seen with the ice. "
              f"Against the FREE pack, as the judge was: {sum(c['holds'] for c in free.values())} of {len(free)}, {sum(c['hidden'] for c in free.values())} of {sum(c['patches'] for c in free.values())} hidden. "
              f"Loudness of the five {min(l['mean'] for l in loud):.1f} to {max(l['mean'] for l in loud):.1f} / {min(l['p95'] for l in loud):.1f} to {max(l['p95'] for l in loud):.1f}")
    # the bare pack against itself is no case; the bare pack against the free one, for the record
    for f in os.listdir(theirs):
        if f.endswith('-none.png') or f.endswith('-free.png') or f == 'FACTS.json':
            LP.link(os.path.join(theirs, f), os.path.join(bare, f))
    b = LP.judge(tree, bare, lands, windows)
    M['bareAgainstFree'] = {' '.join(k): v for k, v in b.items()}
    print(f"MEASURED the held pack bare of ice against the FREE pack: {sum(c['holds'] for c in b.values())} of {len(b)}, {sum(c['hidden'] for c in b.values())} of {sum(c['patches'] for c in b.values())} hidden")

    holds = [lay for lay in lays if all(c['holds'] for c in M['strengths'][lay]['line'].values())]
    with_cluster = [lay for lay in holds if share[lay] > 0]
    M['holdsTheLine'] = holds
    M['weakestSeeThroughThatHolds'] = max(with_cluster, key=lambda lay: share[lay]) if with_cluster else None
    print(f"THE LINE holds in all {len(b)} cases at: {', '.join(name[l] for l in holds) if holds else 'NO strength'}")

    # THE ROW OF STILLS: the five, each strength side by side, the stills proven to differ
    rows, pairs, least = [], 0, None
    for window in windows:
        for floor in FLOORS:
            cells = [(lay, pic(s['file'], s['sha256'])) for lay in lays for s in said['fives'] if (s['lay'], s['window'], s['floor']) == (lay, window, floor)]
            if len(cells) != len(lays):
                sys.exit(f'STOPPED: {window}, {floor}: {len(cells)} stills of five, {len(lays)} strengths')
            for i, (la, x) in enumerate(cells):
                for lb, y in cells[i + 1:]:
                    d = np.abs(np.asarray(x, dtype=np.int16) - np.asarray(y, dtype=np.int16)).max(axis=2)
                    if x.size != y.size or not (d > 0).any():
                        sys.exit(f'STOPPED, no sheet: two stills set side by side are one picture or of two sizes: {window}, {floor}: {la} and {lb}')
                    pairs += 1
                    least = int((d > 0).sum()) if least is None else min(least, int((d > 0).sum()))
            px = next(s['pxPerL'] for s in said['fives'] if s['window'] == window)
            zoom = next(s['cameraZoom'] for s in said['fives'] if s['window'] == window)
            rows.append(P.under([P.label(f"{S.WINDOWS[window]}, {px:.2f} px a L, zoom {S.number(zoom)}: five held Boar Raiders side by side, on the {floor} place of land 1's painted floor", width=len(cells) * (cells[0][1].width + P.PAD)), P.beside([c for _, c in cells])], gap=3))
    colw = max(s['width'] for s in said['fives'])
    heads = P.beside([P.label(name[lay] + (': HOLDS THE LINE' if lay in holds else ': the line fails'), colour=S.TITLE, width=colw) for lay in lays])
    M['pairs'], M['pairsLeastPx'] = pairs, least
    print(f'MEASURED {pairs} pairs of stills set side by side each differ, the least by {least} px')
    L = M['strengths']
    tot = lambda lay, side, k: sum(c[k] for c in L[lay][side].values())
    table = ' '.join(f"{name[lay]}: the line holds in {sum(c['holds'] for c in L[lay]['line'].values())} of {len(L[lay]['line'])} cases, {tot(lay, 'line', 'hidden')} of {tot(lay, 'line', 'patches')} patches hidden whole, {tot(lay, 'line', 'both')} of {tot(lay, 'line', 'seenFree')} px seen bare seen with the ice (against the free pack {tot(lay, 'free', 'hidden')} of {tot(lay, 'free', 'patches')} hidden); loudness of the five {min(l['mean'] for l in L[lay]['loud']):.1f} to {max(l['mean'] for l in L[lay]['loud']):.1f} mean, {min(l['p95'] for l in L[lay]['loud']):.1f} to {max(l['p95'] for l in L[lay]['loud']):.1f} at the 95th of 100." for lay in lays)
    lines = [
        "THE PROBE, ordered by the lead, Dec 4, 2026, 2:20 PM MT: the lay BOTH (the tall cluster, the wash at half) with its cluster behind the body more see-through. NOTHING HERE IS BUILT: every column is the bodies' dev page's levers over the game's own picture (src/world/bodies/dev/dev.ts, IceLever); no take, no new painting. The pieces are a generated WORKING picture, NOT APPROVED.",
        f"COLUMNS, left to right: BOTH as shown at 2:18 PM MT (the cluster at the cut's opacity, GLASS.seeBehind {S.number(see_behind)}); then the cluster at {', '.join(str(round(100 * share[l])) for l in lays if 0 < share[l] < 1)} in 100 of it; then no cluster at all. ROWS: five held Boar Raiders on the palest and the darkest place of land 1's painted floor, wide and upright phone, each at 100 percent of its window.",
        f"THE LINE (the lead's, of 2:20 PM MT): test (a) judged AGAINST THE SAME HELD PACK BARE OF ICE: in each of the eight cases (two floors, two windows, tell and strike; the land's smallest mark under the cap's pack, 300 Boar Raiders wide, 150 on the phone), with the ice no patch of the mark is hidden whole that the bare held pack leaves seen. MEASURED by the marks' painter's own judge (agent/world-marks-dense {marks_sha[:8]}, dense-sheet.py --judge) with the bare held still in the free pack's place: " + table,
        f"THE LINE HOLDS IN ALL EIGHT AT: {', '.join(name[l] for l in holds) if holds else 'NO STRENGTH, not even with no cluster'}." + (f" THE WEAKEST SEE-THROUGH THAT HOLDS IT WITH A CLUSTER: {name[M['weakestSeeThroughThatHolds']]}." if with_cluster else " NO STRENGTH WITH A CLUSTER HOLDS IT."),
        f"MEASURED: {pairs} pairs of stills set side by side (every two columns of a row) each differ, the least by {least} px.",
        LP.STATUS,
    ]
    os.makedirs(PROOF, exist_ok=True)
    for f in os.listdir(PROOF):
        if f.startswith(STEM):
            os.remove(os.path.join(PROOF, f))
    sheet = S.legend(P.under([heads, *rows], gap=P.GAP // 2), "ICE OF A FREEZE, THE PROBE: the lay BOTH with its cluster more see-through; five held Boar Raiders at 100 percent, wide and upright phone", lines)
    file = f'{STEM}, wide and upright phone at 100 percent - {sheet.width}x{sheet.height}.jpg'
    size = S.write(sheet, os.path.join(PROOF, file))
    print(f'{file}  {size} bytes')
    M['sheet'] = file
    json.dump(M, open(os.path.join(PROOF, 'lays-probe-measures.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
