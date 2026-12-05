#!/usr/bin/env python3
"""THE ICE'S ALLOWANCE, MEASURED: the cluster gives way where a danger mark is, and only there.

The lead's ruling of Dec 4, 2026, 3:14 PM MT: "(1) THE CLUSTER GIVES WAY WHERE A MARK IS, AND ONLY THERE. ... So the
cluster's allowance is NONE: over a mark the count of patches hidden whole equals the count with no cluster, by
construction. (2) THE TEN that the lay hides with no cluster stand as a MARKED ALLOWANCE (10 of 290 in the eight
cases) until your probe says what hides them (the ice at the feet, the wash's edge, or the measure itself). ...
(5) THE TESTS ...: (a) in each of the eight cases the patches hidden whole with the ice are no more than with no
cluster; (b) the pinned number: no more than 10 of 290 over the bare held pack's in the eight, so that it cannot
grow unseen ... (6) THE STILLS for my eye before the hand-in, one row each, wide and upright phone at 100 percent: a
held pack of twelve half over a mark in its tell (the half over the mark without clusters, the half beside it as
shown), on the palest and on the darkest floor. ... the fallback is the cluster at 25 in 100 over a mark".

  node src/world/bodies/dev/ice-mark-still.mjs --seed <seed> --marks <the marks' painter's tree>
  python3 assets-src/body-ice/mark-proof.py <the marks' painter's tree> <its sha>

THE JUDGE is the marks' painter's own (dense-sheet.py --judge, ice_tests.py, against_test), on folders where the still
it reads as the free pack IS the same held pack bare of ice and wash (the lead's line of Dec 4, 2026, 2:20 PM MT:
"TEST (a) IS JUDGED AGAINST THE SAME HELD PACK BARE OF ICE"): the patches are the joined pieces of the mark the bare
held pack leaves seen, and a patch is hidden where no pixel of it still differs with the ice. WHAT THE MARK CHANGES
under a held pack is the pack over the mark against THE SAME pack (the same bodies given way) over the same floor with
no mark: a cluster that gave way is no change of the mark's.
THE MARK'S ANSWER in every still is the page's stand-in for the scene's (dev.ts, IceMarks: the pixels of the marks' own
still); `box` is the page's stand-in for the scene's `markOver` (BUILT in the scene: the scene builder's agent/scene-r124 9b1c7fc6; the game's own answer, of
the marks' shapes and never NO where a mark's paint lies in the box), `places` the fallback of a sink with no `markOver`
(the contract's `inMark` at the 12 places of ../../src/world/bodies/ice.ts, MARK_GRID).
THE SHEET: the twelve, each column at 100 percent; the script STOPS where two stills set side by side are one picture.
Writes assets-src/body-ice/proof/mark-measures.json (tests/world/bodies/ice-mark-proof.test.ts holds it) and the sheet.
"""
import hashlib, importlib.util, io, json, os, sys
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
S, P = LP.S, LP.P
OUT = os.path.join(ROOT, 'out', 'work', 'bodies', 'icemark')
PROOF = os.path.join(HERE, 'proof')
STEM = "Dusk Knight - Ice of a Freeze over a danger mark, no cluster and the wash whole (as built, wash at half, row kept, fallback, every cluster), twelve held Boar Raiders half over a lane in its tell"
# what the measure stands on: a change of any of these after the measure makes its test red
SOURCES = ['src/world/bodies/ice.ts', 'src/world/bodies/regular.ts', 'assets-src/body-ice/pieces/index.json', 'assets-src/body-ice/part.json']
NAMES = {
    'box': "THE GAME'S PICTURE (over a mark no cluster, the row thinned, the wash whole), the sink answering by a box (markOver, the game's way: here the page's stand-in of pixels for the scene's own answer)",
    'places': "THE GAME'S PICTURE (the same), the sink answering by places (the contract's inMark at 12 places a body: the fallback of a sink with no markOver)",
    'washhalf': "THE GAME'S PICTURE by a box WITH THE WASH AT HALF on a body whose cluster gave way (the page's lever: the picture of Dec 4, 4:10 PM MT)",
    'shown': 'EVERY CLUSTER (no answer of the marks: the lay BOTH as shown on Dec 4, 2:18 PM MT)',
    'nocluster': 'NO CLUSTER on any body, every row whole (the page\'s lever)',
    'norow': 'NO CLUSTER AND NO ROW before the feet (the page\'s lever)',
    'nopane': 'NO CLUSTER AND NO PANE (the page\'s lever)',
    'row50': 'NO CLUSTER, THE ROW AT A HALF of its opacity (the page\'s lever)',
    'row25': 'NO CLUSTER, THE ROW AT A QUARTER of its opacity (the page\'s lever)',
    'wash': 'THE WASH ALONE, no piece of the ice',
}
COLUMNS = {
    'ruled': 'AS BUILT: no cluster, row at {row} in 100, wash whole',
    'washhalf': 'WASH AT HALF over the mark (lever: as at 4:10 PM)',
    'rowkept': 'ROW KEPT WHOLE: hides {kept} of {patches} (lever)',
    'fallback': 'FALLBACK: cluster at {share} in 100 (lever, NOT BUILT)',
    'shown': 'EVERY CLUSTER, as shown 2:18 PM (not allowed)',
}


def judge(tree, folder, lands, windows, kind):
    """Test (a) on one folder of dense stills of one kind of mark, by the marks' own judge."""
    code, said = LP.run(tree, 'dense-sheet.py', '--dir', folder, '--window', ','.join(windows), '--marks', kind, '--lands', ','.join(lands), '--judge')
    cases = {}
    for m in LP.A_LINE.finditer(said):
        cases[(m[1], m[2], m[3])] = {'patches': int(m[4]), 'seenFree': int(m[5]), 'shown': int(m[6]), 'hidden': int(m[7]), 'both': int(m[8]), 'heldOnly': int(m[9]), 'holds': m[10] == 'HOLDS'}
    for m in LP.A_WORDS.finditer(said):
        cases[(m[1], m[2], m[3])].update({'markPx': int(m[4])})
    if len(cases) != len(lands) * len(windows) or any('markPx' not in c for c in cases.values()):
        sys.exit(f"STOPPED: the marks' dense-sheet.py gave {len(cases)} cases of {folder}: {said.strip()[-600:]}")
    if (code == 0) != all(c['holds'] for c in cases.values()):
        sys.exit(f"STOPPED: the marks' judge ended with {code} and its lines say otherwise: {folder}")
    return cases


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    tree, marks_sha = os.path.abspath(sys.argv[1]), sys.argv[2]
    said = json.load(open(os.path.join(OUT, 'MARK.json')))
    theirs = os.path.join(tree, 'out', 'work', 'marks', 'pack-dense')
    windows, kinds = said['windows'], said['kinds']
    lands = list(dict.fromkeys(c['land'] for c in said['cuts']))
    lays = [l for l in said['lays'] if l != 'bare']

    def pic(path, sha):
        raw = open(os.path.join(ROOT, path), 'rb').read()
        if hashlib.sha256(raw).hexdigest() != sha:
            sys.exit(f'STOPPED: {path} is not the still its list names')
        return Image.open(io.BytesIO(raw)).convert('RGB')

    # each cut laid into the marks' own picture with no body, at its place
    for c in said['cuts']:
        whole = Image.open(c['into']).convert('RGB')
        whole.paste(pic(c['cut'], c['sha256']), (c['at']['x'], c['at']['y']))
        whole.save(os.path.join(ROOT, c['whole']))
    M = {'tree': S.tree(), 'marksTree': marks_sha, 'browser': said['browser'], 'drawing': said['drawing'], 'near': said['near'],
         'sources': {p: hashlib.sha256(open(os.path.join(ROOT, p), 'rb').read()).hexdigest() for p in SOURCES}, 'lays': {}}
    for lay in lays:
        cases = {}
        for kind in kinds:
            held, bare = os.path.join(OUT, lay, kind), os.path.join(OUT, 'bare', kind)
            line = os.path.join(held, 'line')
            os.makedirs(line, exist_ok=True)
            for f in os.listdir(theirs):
                if f.endswith('-none.png') or f == 'FACTS.json':
                    LP.link(os.path.join(theirs, f), os.path.join(line, f))
            for f in os.listdir(bare):
                if f.endswith('-held.png'):
                    LP.link(os.path.join(bare, f), os.path.join(line, f[:-len('-held.png')] + '-free.png'))
                    LP.link(os.path.join(held, f), os.path.join(line, f))
            cases.update(judge(tree, line, lands, windows, kind))
        gave = {(c['land'], c['window'], c['marks']): len(c['gaveWay']) for c in said['cuts'] if c['lay'] == lay and c['under'] == c['marks']}
        same = all(next(x['gaveWay'] for x in said['cuts'] if (x['lay'], x['land'], x['window'], x['marks'], x['under']) == (lay, c['land'], c['window'], c['marks'], 'none')) == c['gaveWay'] for c in said['cuts'] if c['lay'] == lay and c['under'] == c['marks'])
        if not same:
            sys.exit(f'STOPPED: {lay}: the pack over the mark and the same pack over the floor with no mark gave way otherwise')
        M['lays'][lay] = {'cases': {' '.join(k): {**v, 'gaveWay': gave[k], 'bodies': next(c['bodies'] for c in said['cuts'] if (c['land'], c['window']) == k[:2])} for k, v in cases.items()},
                          'hidden': sum(c['hidden'] for c in cases.values()), 'patches': sum(c['patches'] for c in cases.values()), 'holds': sum(c['holds'] for c in cases.values())}
        by_case = '; '.join(' '.join(k) + f" {c['hidden']} of {c['patches']} (gave way {gave[k]})" for k, c in cases.items())
        print(f"MEASURED {NAMES[lay]}: {M['lays'][lay]['hidden']} of the {M['lays'][lay]['patches']} patches the bare held pack leaves seen are hidden whole, the line holds in {M['lays'][lay]['holds']} of {len(cases)} cases ({by_case})")
    L = M['lays']
    none = L['nocluster']
    # (a): in each of the eight cases, no more hidden with the ice than with no cluster
    M['a'] = {lay: {k: L[lay]['cases'][k]['hidden'] - none['cases'][k]['hidden'] for k in none['cases']} for lay in ('box', 'places')}
    for lay in ('box', 'places'):
        over = {k: v for k, v in M['a'][lay].items() if v > 0}
        print(f"TEST (a), {lay}: " + ('HOLDS in all ' + str(len(none['cases'])) + ' cases: no case hides more than with no cluster' if not over else 'FAILS: more hidden than with no cluster in ' + ', '.join(f'{k} (+{v})' for k, v in over.items())))
    print(f"TEST (b), the pinned number: the game's picture hides {L['box']['hidden']} of {L['box']['patches']} by a box, {L['places']['hidden']} of {L['places']['patches']} by places; every cluster {L['shown']['hidden']}")
    print(f"THE PROBE OF THE TEN: no cluster {none['hidden']}; no cluster and no row {L['norow']['hidden']}; no cluster and no pane {L['nopane']['hidden']}; no cluster and the row at a half {L['row50']['hidden']}, at a quarter {L['row25']['hidden']}; the wash alone {L['wash']['hidden']}; (the bare held pack is the line: 0)")

    # THE SHEET: the twelve
    share = round(100 * said['fallback'])
    row_on_mark = float(__import__('re').search(r'rowOnMark: ([0-9.]+),', open(os.path.join(ROOT, 'src/world/bodies/ice.ts')).read())[1])
    fmt = {'share': share, 'row': round(100 * row_on_mark), 'kept': none['hidden'], 'patches': none['patches']}
    M['rowOnMark'] = row_on_mark
    M['washOnMark'] = float(__import__('re').search(r'washOnMark: ([0-9.]+),', open(os.path.join(ROOT, 'src/world/bodies/ice.ts')).read())[1])
    rows, pairs, least = [], 0, None
    twelve = said['twelve']
    floors = {lands[0]: 'the palest', lands[-1]: 'the darkest'}
    for land in lands:
        cells_of_row = []
        for window in windows:
            cells = [(col, next(t for t in twelve if (t['land'], t['window'], t['column']) == (land, window, col))) for col in COLUMNS]
            ims = [(col, pic(t['cut'], t['sha256'])) for col, t in cells]
            for i, (ca, x) in enumerate(ims):
                for cb, y in ims[i + 1:]:
                    d = np.abs(np.asarray(x, dtype=np.int16) - np.asarray(y, dtype=np.int16)).max(axis=2)
                    if x.size != y.size or not (d > 0).any():
                        sys.exit(f'STOPPED, no sheet: two stills set side by side are one picture or of two sizes: {land}, {window}: {ca} and {cb}')
                    pairs += 1
                    least = int((d > 0).sum()) if least is None else min(least, int((d > 0).sum()))
            t = cells[0][1]
            if len(t['gaveWay']) * 2 != t['bodies']:
                sys.exit(f"STOPPED: {land}, {window}: {len(t['gaveWay'])} of the {t['bodies']} give way, not half")
            head = P.label(f"{S.WINDOWS[window]}, {t['pxPerL']:.2f} px a L, zoom {S.number(t['cameraZoom'])}, {floors[land]} floor ({land}): {len(t['gaveWay'])} of the {t['bodies']} stand with their ice over the lane", width=len(ims) * (ims[0][1].width + P.PAD))
            cells_of_row.append(P.under([head, P.beside([P.under([P.label(COLUMNS[col].format(**fmt), colour=S.TITLE, width=im.width), im], gap=3) for col, im in ims])], gap=3))
        rows.append(P.beside(cells_of_row))
    print(f'MEASURED {pairs} pairs of stills set side by side each differ, the least by {least} px')
    M['twelve'] = {'pairs': pairs, 'pairsLeastPx': least, 'overMark': [len(t['gaveWay']) for t in twelve if t['column'] == 'ruled'], 'upL': sorted({t['upL'] for t in twelve}), 'pressed': [t['pressed'] for t in twelve if t['column'] == 'shown'], 'clusters': [t['clusters'] for t in twelve if t['column'] == 'shown']}
    gave = lambda lay: sorted({c['gaveWay'] for c in L[lay]['cases'].values()})
    lines = [
        f"THE ICE'S ALLOWANCE (the lead's ruling of Dec 4, 2026, 3:14 PM MT): THE CLUSTER GIVES WAY WHERE A MARK IS, AND ONLY THERE. A held body any part of whose ice lies over a live danger mark as painted wears no cluster while that is so, and (point 2 of the ruling: the probe found the row before the feet to be what hides a mark with no cluster) its row at {round(100 * row_on_mark)} in 100 of its opacity, and (the lead's ruling of 4:12 PM MT, on the stills of 4:10 PM MT, where the bodies over the mark read as set free) ITS WASH AT THE WHOLE STRENGTH; its panes stay. The cost, taken by the lead as a named fault of the look: the body's own colours pale there, and one state has two looks in one pack. At once both ways, with motion and under Reduce Motion.",
        f"ROWS: {floors[lands[0]]} and {floors[lands[-1]]} floor of the marks' painter's stills ({lands[0]}, {lands[-1]}: floors as the code draws them; the Boar Raider is land 1's, and land 1's painted floor with a mark on it is NOT DONE). In each row, left the wide window, right the upright phone, each at 100 percent of the game's window. A held pack of twelve Boar Raiders (the marks' own rows of twelve), set half over the lane in its tell.",
        f"COLUMNS of each window: {'; '.join(COLUMNS[c].format(**fmt) for c in COLUMNS)}. AS BUILT is the game's picture. WASH AT HALF is the page's lever, the game's picture of 4:10 PM MT: as built but the wash over a body whose cluster gave way at half, as on a body clear of every mark ({L['washhalf']['hidden']} of {none['patches']} hidden in the eight). ROW KEPT WHOLE is the page's lever: over the mark no cluster, the row before the feet as elsewhere; the wash at half; what the thinning of the row costs the look is the difference of the second and the third column. FALLBACK is the page's lever: over the mark the cluster at {share} in 100 of its opacity, the row as elsewhere, the wash at half.",
        "BUILT: the lay BOTH (the tall cluster, the wash at half) and the switch (no cluster, the row thinned, the wash whole), in src/world/bodies/ice.ts (iceOverMark, GLASS.rowOnMark, GLASS.washOnMark), on the tree named below. The scene's answer by a box (markOver) is BUILT in the scene (the scene builder's agent/scene-r124 9b1c7fc6, merged into this tree) and the bodies' painter asks it; IN THESE STILLS the mark's answer is THE PAGE'S STAND-IN, the pixels of the marks' own still (a pack laid by places on the marks' picture holds no list of the scene's). The scene's own answer is never NO where a mark's paint lies in the box and may say YES a little outside it (STATED by its builder).",
        f"MEASURED by the marks' painter's own judge (tree {marks_sha[:8]}) against the same held pack bare of ice, in the eight cases (two floors, two windows, tell and strike; the land's smallest mark under the cap's pack, 300 Boar Raiders wide, 150 on the phone): patches hidden whole of {none['patches']}: the game's picture by a box {L['box']['hidden']} ({'/'.join(map(str, gave('box')))} bodies give way a case), by places {L['places']['hidden']} ({'/'.join(map(str, gave('places')))} give way); NO CLUSTER on any body and every row whole {none['hidden']}; EVERY CLUSTER {L['shown']['hidden']}. TEST (a), no case hides more than with no cluster: by a box {'HOLDS' if all(v <= 0 for v in M['a']['box'].values()) else 'FAILS'}, by places {'HOLDS' if all(v <= 0 for v in M['a']['places'].values()) else 'FAILS'}.",
        f"THE PROBE OF THE TEN (what hides a patch with no cluster; 10 of 290 on the stills of 2:42 PM MT, {none['hidden']} of {none['patches']} on these, the marks' stills made anew): no cluster {none['hidden']}; no cluster and no row before the feet {L['norow']['hidden']}; no cluster and no pane {L['nopane']['hidden']}; no cluster and the row at a half {L['row50']['hidden']}, at a quarter {L['row25']['hidden']}; the wash alone, no piece {L['wash']['hidden']}. SO THE ROW BEFORE THE FEET HIDES THEM, and thinned to a half it hides none.",
        f"MEASURED: {pairs} pairs of stills set side by side (every two columns of a window in a row) each differ, the least by {least} px.",
        LP.STATUS,
    ]
    os.makedirs(PROOF, exist_ok=True)
    for f in os.listdir(PROOF):
        if f.startswith(STEM):
            os.remove(os.path.join(PROOF, f))
    sheet = S.legend(P.under(rows, gap=P.GAP // 2), "ICE OF A FREEZE OVER A DANGER MARK: the cluster gives way where a mark is; twelve held Boar Raiders half over a lane in its tell, wide and upright phone at 100 percent", lines)
    # a file's name holds 255 bytes at most: the zoom (100 percent) stands on the sheet's legend, the main in the name
    file = f'{STEM}, wide and upright phone, {S.main_of()} - {sheet.width}x{sheet.height}.jpg'
    size = S.write(sheet, os.path.join(PROOF, file))
    print(f'{file}  {size} bytes')
    M['sheet'] = file
    json.dump(M, open(os.path.join(PROOF, 'mark-measures.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
