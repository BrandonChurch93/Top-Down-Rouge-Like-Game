#!/usr/bin/env python3
"""THE SHEET OF LAYS of the painted ice (the lead's mail of Dec 4, 2026, 1:35 PM MT): "ORDERED, ONE SHEET, by the
lay and by script alone, no take and no new painting: four columns at 100 percent: as cut; the tall cluster; the
wash at half; both. Rows: five held Boar Raiders side by side; five with a Gargoyle Hound among them; the pack of
12 over the ring and over the lane. Wide and upright phone, the palest and the darkest place. MEASURED for each
column: tests (a), (b), (c) and the loudness. I pick from it". And, before it, "test (a) on the cut (a sheet, no
code)": the first column is the cut, and its test (a) is said for the game's own picture too.

  node src/world/bodies/dev/ice-lays-still.mjs --seed <seed> --floors <folder> --marks <the marks' painter's tree>
  python3 assets-src/body-ice/lays-proof.py <the marks' painter's tree> <its sha>

THE STILLS. Column 1, AS CUT, is the game's own painter with the pack made of assets-src as it is (GLASS, the
cut the lead took as 3fd18c11). Columns 2 to 4 are the same picture with the bodies' dev page's two levers over it
(src/world/bodies/dev/dev.ts, IceLever): NOT BUILT, nothing of the game. The rows of five stand on land 1's
painted floor at its palest and its darkest place; the packs stand on the marks' painter's own picture with no
body (its pack-still.mjs: the scene's floor of the palest and the darkest land as drawn, the marks in their tell
and their strike), the held pack laid into it by the bodies' page.

THE MEASURES, each from the drawn stills:
  TEST (a) (BUILD-57 point 7 (a), judged HELD AGAINST FREE by the lead's ruling of 1:19 PM MT): the marks'
      painter's own judge, run as it stands (src/world/marks/dev/dense-sheet.py --judge: the land's smallest mark
      under the densest pack the cap allows; 8 cases: two floors, two windows, tell and strike).
      THE CHECK: the densest pack held AS CUT is ALSO the game's own picture in the marks' painter's stills
      (made on the tree of the cut): the page's lay of it and the game's own are held against each other, pixel
      by pixel, and judged both.
  TESTS (b) and (c): the marks' painter's own lines (src/world/marks/dev/pack-sheet.py with ice_tests.py: gap by
      gap between two neighbours; along the mark's edge and the edge of the safe hole), and beside them the
      counts of the cut's own sheet (cut-pack.py, gaps_and_edge: the box between two neighbours of a row and the
      band between two rows; the edge's pixels clear, told under ice, lost), so that the columns can be read
      against the numbers the cut was handed with. And the marks' three shares (as built, thinned, NO mark).
  THE LOUDNESS: over the pixels the ice changes of the same row of five held with no ice and no wash, the mean
      and the 95th of 100 of the CIELAB distance (take2-proof.py, loud).
  WHY TEST (a) FAILS, on the same densest pack, by the same judge (a measure's own, on the sheet as numbers
      alone): the held bodies with no ice and no wash; with the wash and no piece; the cut without its row,
      without its panes, without its cluster (dev.ts, IceLever.drop).
  THE STILLS DIFFER: every two columns of a row, pixel by pixel. Where two columns of a row ARE one picture
      (a Gargoyle Hound's box is wider than it is high, and the cut's cluster already stands at the take's
      height behind it: the tall cluster changes nothing there) the second is NOT set beside the first: its
      cell says so in words, and the legend counts those pairs apart.
The script STOPS before the sheet until lays-faults.txt says what a fresh eye faults in each column (the looks
are written to out/work/bodies/lays-look-*.png for that).
"""
import hashlib, importlib.util, io, json, os, re, subprocess, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'body-common'))
import sheet as S


def module(name, file):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, file))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


P = module('painted_proof', 'painted-proof.py')
T2 = module('take2_proof', 'take2-proof.py')
TP = module('take2_pack', 'take2-pack.py')
CP = module('cut_pack', 'cut-pack.py')

OUT = os.path.join(ROOT, 'out', 'work', 'bodies', 'icelays')
PROOF = os.path.join(HERE, 'proof')
FAULTS = os.path.join(HERE, 'lays-faults.txt')
STEM = "Dusk Knight - Ice of a Freeze, four lays of the cut (as cut, the tall cluster, the wash at half, both)"
LAYS = {
    'cut': 'AS CUT (GLASS; the game\'s own painter)',
    'tall': 'THE TALL CLUSTER (the page\'s lever, NOT BUILT)',
    'half': 'THE WASH AT HALF (the page\'s lever, NOT BUILT)',
    'both': 'BOTH (the page\'s levers, NOT BUILT)',
}
ROWS = {'five': 'five held Boar Raiders side by side', 'hound': 'five held, a Gargoyle Hound among four Boar Raiders'}
FLOORS = ['palest', 'darkest']
KINDS = ('tell', 'live')
# of the marks' painter's cut about the mark (dense-sheet.py, ABOUT), the share of each side this sheet shows
A_SHARE = 0.7
PROBES = {
    'bare': 'held with no ice and no wash',
    'wash': 'the wash alone, no piece',
    'norow': 'the cut without its row before the feet',
    'nopane': 'the cut without its panes',
    'nocluster': 'the cut without its cluster',
}
STATUS = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."

A_LINE = re.compile(r"dense sheet: (\S+) (\S+) (\S+): TEST \(a\) held against free: the free pack leaves (\d+) patches .*?, (\d+) px in all; held, (\d+) of \d+ patches still show some of the mark and (\d+) of \d+ are hidden whole; (\d+) of the \d+ px seen free are seen held too, and (\d+) px only held: (HOLDS|FAILS)")
A_WORDS = re.compile(r"dense sheet: (\S+) (\S+) (\S+): .*?(\d+) px of mark; TEST \(a\) as the words stand: with the free pack (\d+) of them still differ .*?keeps ([\d.]+)% of its change; with the held pack (\d+) still differ \(([\d.]+)%\) and it keeps ([\d.]+)%")
B_LINE = re.compile(r"pack sheet: (\S+) (\S+) (\S+) (ring|lane): TEST \(b\): (\d+) gaps between neighbours, (\d+) of them show the mark free .*?held, (\d+) still show some of it and (\d+) show none; the gap that keeps least: (\d+) of (\d+) px")
B_NONE = re.compile(r"pack sheet: (\S+) (\S+) (\S+) (ring|lane): TEST \(b\): no gap")
C_LINE = re.compile(r"pack sheet: (\S+) (\S+) (\S+) (ring|lane): TEST \(c\): (the edge of the safe hole inside the mark|the mark's edge), (\d+) places long: under the free pack (\d+) of (\d+).*? places are told, under the held one (\d+) of (\d+).*?; the longest stretch not told: (\d+) px free, (\d+) px held")


def link(src, dst):
    if os.path.lexists(dst):
        os.remove(dst)
    os.symlink(src, dst)


def run(tree, script, *args):
    r = subprocess.run([sys.executable, os.path.join(tree, 'src/world/marks/dev', script), *args], capture_output=True, text=True, cwd=tree)
    return r.returncode, r.stdout + r.stderr


def marks_dense(tree):
    """The marks' painter's dense-sheet.py as a module (its own differ.py and ice_tests.py beside it): for its cut about the mark."""
    dev = os.path.join(tree, 'src', 'world', 'marks', 'dev')
    mine = sys.modules.pop('differ', None)
    sys.path.insert(0, dev)
    try:
        spec = importlib.util.spec_from_file_location('marks_dense_sheet', os.path.join(dev, 'dense-sheet.py'))
        m = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(m)
    finally:
        sys.path.remove(dev)
        sys.modules.pop('differ', None)
        if mine is not None:
            sys.modules['differ'] = mine
    return m


def panel(size, text):
    """A cell of words in a picture's place: the picture it would hold is another column's, pixel for pixel."""
    out = Image.new('RGB', size, S.BAND)
    words = P.label(text, width=size[0] - 2 * P.PAD)
    out.paste(words, (P.PAD, max(0, (size[1] - words.height) // 2)))
    return out


def judge(tree, folder, lands, windows):
    """Test (a) on one folder of dense stills, by the marks' own judge: the 8 cases and the tool's last line."""
    code, said = run(tree, 'dense-sheet.py', '--dir', folder, '--window', ','.join(windows), '--marks', ','.join(KINDS), '--lands', ','.join(lands), '--judge')
    cases = {}
    for m in A_LINE.finditer(said):
        cases[(m[1], m[2], m[3])] = {'patches': int(m[4]), 'seenFree': int(m[5]), 'shown': int(m[6]), 'hidden': int(m[7]), 'both': int(m[8]), 'heldOnly': int(m[9]), 'holds': m[10] == 'HOLDS'}
    for m in A_WORDS.finditer(said):
        cases[(m[1], m[2], m[3])].update({'markPx': int(m[4]), 'wholeSeenFree': int(m[5]), 'keptFree': float(m[6]), 'wholeSeenHeld': int(m[7]), 'keptHeld': float(m[9])})
    want = len(lands) * len(windows) * len(KINDS)
    if len(cases) != want or any('markPx' not in c for c in cases.values()):
        sys.exit(f"STOPPED: the marks' dense-sheet.py gave {len(cases)} cases of {folder}, not {want}: {said.strip()[-600:]}")
    if (code == 0) != all(c['holds'] for c in cases.values()):
        sys.exit(f"STOPPED: the marks' judge ended with {code} and its lines say otherwise: {folder}")
    return cases


def packs(tree, folder, lands, window, marks):
    """Tests (b) and (c) and the three shares of one window and kind of mark, by the marks' own pack-sheet.py: a row a land and pack."""
    code, said = run(tree, 'pack-sheet.py', '--dir', folder, '--window', window, '--marks', marks, '--lands', ','.join(lands), '--out', '/tmp/lays-pack-theirs.png')
    if code != 0:
        sys.exit(f"STOPPED: the marks' pack-sheet.py refused {folder} {window} {marks}: {said.strip()[-600:]}")
    rows = {}
    for line in said.splitlines():
        m = TP.LINE.search(line)
        if m:
            rows[(m[1], m[4])] = {'asBuilt': float(m[11]), 'thinned': float(m[14]), 'noMark': float(m[16]), 'times': float(m[7]), 'b': None, 'c': []}
    for m in B_LINE.finditer(said):
        rows[(m[1], m[4])]['b'] = {'gaps': int(m[5]), 'showFree': int(m[6]), 'showHeld': int(m[7]), 'showNone': int(m[8]), 'leastHeld': int(m[9]), 'leastFree': int(m[10])}
    for m in B_NONE.finditer(said):
        rows[(m[1], m[4])]['b'] = {'gaps': 0, 'showFree': 0, 'showHeld': 0, 'showNone': 0, 'leastHeld': 0, 'leastFree': 0}
    for m in C_LINE.finditer(said):
        rows[(m[1], m[4])]['c'].append({'hole': m[5].startswith('the edge of the safe hole'), 'places': int(m[6]), 'underFree': int(m[8]), 'toldUnderFree': int(m[7]), 'underHeld': int(m[10]), 'toldUnderHeld': int(m[9]), 'longestFree': int(m[11]), 'longestHeld': int(m[12])})
    if len(rows) != 2 * len(lands) or any(r['b'] is None or not r['c'] for r in rows.values()):
        sys.exit(f"STOPPED: the marks' pack-sheet.py gave no whole lines of {folder} {window} {marks}: {said.strip()[-900:]}")
    return rows


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    tree, marks_sha = os.path.abspath(sys.argv[1]), sys.argv[2]
    said = json.load(open(os.path.join(OUT, 'LAYS.json')))
    if list(said['lays']) != list(LAYS):
        sys.exit(f"STOPPED: the stills are of {list(said['lays'])}, the sheet's columns are {list(LAYS)}")
    theirs = {'pack': os.path.join(tree, 'out', 'work', 'marks', 'pack'), 'dense': os.path.join(tree, 'out', 'work', 'marks', 'pack-dense')}
    facts = {k: json.load(open(os.path.join(d, 'FACTS.json'))) for k, d in theirs.items()}
    windows = said['windows']
    lands = list(dict.fromkeys(s['land'] for s in facts['pack']['stills']))
    if lands != list(dict.fromkeys(s['land'] for s in facts['dense']['stills'])):
        sys.exit('STOPPED: the two folders of the marks\' stills are of different lands')

    def pic(path, sha):
        raw = open(os.path.join(ROOT, path), 'rb').read()
        if hashlib.sha256(raw).hexdigest() != sha:
            sys.exit(f'STOPPED: {path} is not the still its list names')
        return Image.open(io.BytesIO(raw)).convert('RGB')

    # each cut laid into the marks' own picture with no body, at its place; the marks' other stills beside it, so that the marks' scripts read each folder as their own
    for c in said['cuts']:
        whole = Image.open(c['into']).convert('RGB')
        cut = pic(c['cut'], c['sha256'])
        if cut.size != (c['width'], c['height']):
            sys.exit(f"STOPPED: {c['cut']} is {cut.size}, the page said {c['width']}x{c['height']}")
        whole.paste(cut, (c['at']['x'], c['at']['y']))
        whole.save(os.path.join(ROOT, c['whole']))
    for lay, kind in [(lay, kind) for lay in LAYS for kind in theirs] + [(p, 'dense') for p in PROBES]:
        if True:
            d = theirs[kind]
            folder = os.path.join(OUT, lay, kind)
            for f in os.listdir(d):
                if f.endswith('-none.png') or f.endswith('-free.png') or f == 'FACTS.json':
                    link(os.path.join(d, f), os.path.join(folder, f))

    M = {'tree': S.tree(), 'marksTree': marks_sha, 'browser': said['browser'], 'drawing': said['drawing'], 'lays': {}}

    # THE CHECK: the densest pack held as cut, the page's lay against the game's own picture
    near = int(re.search(r'^NEAR = (\d+)$', open(os.path.join(tree, 'src/world/marks/dev/ice_tests.py')).read(), re.M)[1])
    check = []
    for c in [c for c in said['cuts'] if c['kind'] == 'dense' and c['lay'] == 'cut']:
        own = np.asarray(Image.open(os.path.join(theirs['dense'], f"{c['land']}-{c['window']}-{c['marks']}-held.png")).convert('RGB'), dtype=np.int16)
        mine = np.asarray(Image.open(os.path.join(ROOT, c['whole'])).convert('RGB'), dtype=np.int16)
        d = np.abs(own - mine).max(axis=2)
        check.append({'land': c['land'], 'window': c['window'], 'marks': c['marks'], 'px': int(d.size), 'differ': int((d > 0).sum()), 'differNear': int((d >= near).sum()), 'most': int(d.max())})
    M['check'] = {'near': near, 'stills': check}
    print(f"MEASURED THE CHECK, the densest pack held as cut, the page's lay against the game's own still ({len(check)} stills): at most {max(c['differ'] for c in check)} px of a still differ at all, at most {max(c['differNear'] for c in check)} by {near} levels of 255 or more, the most a channel parts {max(c['most'] for c in check)}")
    game = judge(tree, theirs['dense'], lands, windows)
    M['gameOwn'] = {'a': {' '.join(k): v for k, v in game.items()}}

    for lay in LAYS:
        a = judge(tree, os.path.join(OUT, lay, 'dense'), lands, windows)
        rows = []
        for window in windows:
            for marks in KINDS:
                own = packs(tree, os.path.join(OUT, lay, 'pack'), lands, window, marks)
                mine = {land: CP.gaps_and_edge(tree, theirs['pack'], os.path.join(OUT, lay, 'pack'), land, window, marks, facts['pack']['stills']) for land in lands}
                for (land, which), r in own.items():
                    g = mine[land][which]
                    rows.append({'land': land, 'pack': which, 'window': window, 'marks': marks, **r, 'own': {'gapsShowingFree': g['gapsShowingFree'], 'gapsShowingHeld': g['gapsShowingHeld'], 'leastKept': g['leastKept'], 'edge': g['edge']}})
        loud = []
        for s in [s for s in said['fives'] if s['lay'] == lay]:
            bare = next(b for b in said['fives'] if b['lay'] == 'bare' and (b['row'], b['window'], b['floor']) == (s['row'], s['window'], s['floor']))
            l, _ = T2.loud(pic(s['file'], s['sha256']), pic(bare['file'], bare['sha256']))
            loud.append({'row': s['row'], 'window': s['window'], 'floor': s['floor'], **l})
        M['lays'][lay] = {'a': {' '.join(k): v for k, v in a.items()}, 'packs': rows, 'loud': loud}
        print(f"MEASURED {lay}: TEST (a) holds on {sum(c['holds'] for c in a.values())} of {len(a)}, {sum(c['hidden'] for c in a.values())} of {sum(c['patches'] for c in a.values())} patches hidden whole; "
              f"TEST (b), the marks' own: {sum(r['b']['showHeld'] for r in rows)} of {sum(r['b']['showFree'] for r in rows)} gaps; the cut's sheet's: {sum(r['own']['gapsShowingHeld'] for r in rows)} of {sum(r['own']['gapsShowingFree'] for r in rows)}; "
              f"loudness of the five {min(l['mean'] for l in loud if l['row'] == 'five'):.1f} to {max(l['mean'] for l in loud if l['row'] == 'five'):.1f} / {min(l['p95'] for l in loud if l['row'] == 'five'):.1f} to {max(l['p95'] for l in loud if l['row'] == 'five'):.1f}")
    mine_a = {k: M['lays']['cut']['a'][' '.join(k)] for k in game}
    apart = [' '.join(k) for k in game if (game[k]['patches'], game[k]['hidden'], game[k]['holds']) != (mine_a[k]['patches'], mine_a[k]['hidden'], mine_a[k]['holds'])]
    M['checkJudge'] = {'casesApart': apart, 'gameHidden': sum(c['hidden'] for c in game.values()), 'pageHidden': sum(c['hidden'] for c in mine_a.values()), 'patches': sum(c['patches'] for c in game.values())}
    print(f"MEASURED THE CHECK, the judge: the game's own still {M['checkJudge']['gameHidden']} of {M['checkJudge']['patches']} patches hidden whole, the page's lay of the cut {M['checkJudge']['pageHidden']}; the two part in their count of hidden patches on {len(apart)} of {len(game)} cases")
    if any(game[k]['holds'] != mine_a[k]['holds'] for k in game):
        sys.exit("STOPPED: THE CHECK FAILS: the judge holds on the game's own still and fails on the page's lay of the cut, or the other way")

    # WHY: the same pack with parts of the held picture left out, by the same judge
    M['probes'] = {}
    for probe in PROBES:
        a = judge(tree, os.path.join(OUT, probe, 'dense'), lands, windows)
        M['probes'][probe] = {' '.join(k): v for k, v in a.items()}
        print(f"MEASURED {probe} ({PROBES[probe]}): TEST (a) holds on {sum(c['holds'] for c in a.values())} of {len(a)}, {sum(c['hidden'] for c in a.values())} of {sum(c['patches'] for c in a.values())} patches hidden whole")

    # the tall cluster, as the page said it laid it behind the rows of five
    tall = {}
    for s in [s for s in said['fives'] if s['lay'] == 'tall']:
        for t in s['tall']:
            tall.setdefault((s['row'], s['window']), []).append({**t, 'px': s['pxPerL']})
    M['tall'] = {' '.join(k): v for k, v in tall.items()}
    over = max(t['wideL'] / t['boxWL'] for v in tall.values() for t in v)
    if over > 1 + 1e-9:
        sys.exit(f'STOPPED: a tall cluster is {over:.3f} of its box\'s breadth: it leaves the box to a side')
    pressed_packs = sum(c['tallPressed'] for c in said['cuts'] if c['lay'] == 'tall')
    laid_packs = sum(c['tallLaid'] for c in said['cuts'] if c['lay'] == 'tall')

    # THE SHEET: a block a window; in it, floor by floor, the two rows of five and the two packs, four columns each
    blocks, pairs, least, same = {}, 0, None, []
    dense = marks_dense(tree)
    for window in windows:
        px = next(s['pxPerL'] for s in said['fives'] if s['window'] == window)
        zoom = next(s['cameraZoom'] for s in said['fives'] if s['window'] == window)
        fact = {s['land']: s for s in facts['pack']['stills'] if s['window'] == window and s['marks'] == 'tell' and s['pack'] == 'free'}
        w, h = fact[lands[0]]['width'], fact[lands[0]]['height']
        cut_of = CP.marks_words(tree).CUT
        cw, ch = int(min(w, h) * cut_of[0]), int(min(w, h) * cut_of[1])
        rows = []
        for n, floor in enumerate(FLOORS):
            land = lands[n]
            for row, words in ROWS.items():
                cells = [(lay, pic(s['file'], s['sha256'])) for lay in LAYS for s in said['fives'] if (s['row'], s['lay'], s['window'], s['floor']) == (row, lay, window, floor)]
                rows.append((f"{S.WINDOWS[window]}, {px:.2f} px a L, zoom {S.number(zoom)}: {words}, on the {floor} place of land 1's painted floor", cells, 'lays'))
            for which, at in zip(('ring', 'lane'), fact[land]['packs']):
                box = (int(round(at['x'])) - cw // 2, int(round(at['y'])) - ch // 2)
                box = (*box, box[0] + cw, box[1] + ch)
                cells = [(lay, Image.open(os.path.join(OUT, lay, 'pack', f'{land}-{window}-tell-held.png')).convert('RGB').crop(box)) for lay in LAYS]
                rows.append((f"{S.WINDOWS[window]}, {fact[land]['pxPerL']:.2f} px a L: the pack of 12 Gargoyle Hounds held over the {which} in its tell, on the {floor} floor as drawn ({land})", cells, 'lays'))
            # TEST (a)'s own picture: the land's smallest mark under the densest pack, the marks' painter's own cut about the mark (100 percent) and the mark's box (each pixel two across)
            # the sheet's own: of the marks' painter's cut the middle A_SHARE of each side (the whole cut of four lays is over the limit of a proof)
            def middle(a):
                im = Image.fromarray(a)
                dx, dy = int(im.width * (1 - A_SHARE) / 2), int(im.height * (1 - A_SHARE) / 2)
                return im.crop((dx, dy, im.width - dx, im.height - dy))
            both = lambda rows2: P.beside([middle(rows2[0]), Image.fromarray(rows2[1])], gap=3)
            got = {lay: dense.measure(os.path.join(OUT, lay, 'dense'), facts['dense']['stills'], land, window, 'tell')[1] for lay in LAYS}
            dfact = next(s for s in facts['dense']['stills'] if (s['land'], s['window'], s['marks'], s['pack']) == (land, window, 'tell', 'free'))
            first = got['cut']
            rows.append((f"{S.WINDOWS[window]}, {dfact['pxPerL']:.2f} px a L: TEST (a)'s picture, the land's smallest mark (the Raking Pair's cone, in its tell) on the {floor} floor as drawn ({land}). LEFT PAIR: the mark with no body. RIGHT PAIR: under the FREE densest pack ({dfact['enemies']} Boar Raiders, the cap; built). Each pair: the middle of the marks' painter's cut about the mark at 100 percent ({A_SHARE:.2f} of each side), and the mark's own box with each pixel two across", [('the mark alone', both([first[0][0], first[1][0]])), ('the free pack', both([first[0][1], first[1][1]]))], f'test (a), the {floor} floor'))
            rows.append((f"{S.WINDOWS[window]}: the same mark under the same pack HELD, in the four lays (each: at 100 percent, and the mark's box with each pixel two across)", [(lay, both([got[lay][0][2], got[lay][1][2]])) for lay in LAYS], f'test (a), the {floor} floor'))
        laid = {}
        colws = {g: max(c.width for _, cells, gg in rows if gg == g for _, c in cells) for g in dict.fromkeys(g for _, _, g in rows)}

        def column(im, colw):
            # every cell in a column of one width, so that the heads stand over their columns
            out = Image.new('RGB', (colw, im.height), S.BAND)
            out.paste(im, (0, 0))
            return out
        for words, cells, group in rows:
            colw = colws[group]
            shown = []
            for i, (la, a) in enumerate(cells):
                twin = None
                for lb, b in cells[:i]:
                    if a.size != b.size:
                        sys.exit(f'STOPPED, no sheet: two stills of a row are of two sizes: {words}: {lb} and {la}')
                    d = np.abs(np.asarray(a, dtype=np.int16) - np.asarray(b, dtype=np.int16)).max(axis=2)
                    if not (d > 0).any():
                        twin = twin or lb
                        same.append({'row': words, 'a': lb, 'b': la})
                    else:
                        pairs += 1
                        least = int((d > 0).sum()) if least is None else min(least, int((d > 0).sum()))
                if twin is not None and la in LAYS and twin in LAYS:
                    # one picture is not set beside itself: the cell says whose picture it is
                    shown.append(panel(a.size, f"THE SAME PICTURE as the column \"{LAYS[twin]}\", pixel for pixel (MEASURED): the tall cluster changes nothing behind a Gargoyle Hound, whose cluster already stands at the take's height as cut."))
                elif twin is not None:
                    sys.exit(f'STOPPED, no sheet: two stills set side by side are one picture: {words}: {twin} and {la}')
                else:
                    shown.append(a)
            laid.setdefault(group, []).append(P.under([P.label(words, width=len(LAYS) * (colw + P.PAD) - P.PAD), P.beside([column(c, colw) for c in shown])], gap=3))
        for group, these in laid.items():
            colw = colws[group]
            heads = P.beside([P.label(LAYS[lay], colour=S.TITLE, width=colw).crop((0, 0, colw, P.label(LAYS[lay], colour=S.TITLE, width=colw).height)) for lay in LAYS])
            # the columns' heads stand right over the rows of four lays: in a block of test (a) after its first row (the mark alone, the free pack)
            blocks[(window, group)] = P.under([heads, *these] if group == 'lays' else [these[0], heads, *these[1:]], gap=P.GAP // 2)
    M['pairs'], M['pairsLeastPx'], M['same'] = pairs, least, same
    print(f'MEASURED {pairs} pairs of stills set side by side (every two columns of a row): each two differ, the least by {least} px; {len(same)} pairs of columns are one picture and are NOT set side by side (their cell says so)')
    if any('Gargoyle Hounds' not in x['row'] for x in same):
        sys.exit('STOPPED, no sheet: two columns are one picture in a row that is no pack of Gargoyle Hounds: ' + '; '.join(sorted({x['row'] for x in same if 'Gargoyle Hounds' not in x['row']})))

    os.makedirs(os.path.join(ROOT, 'out', 'work', 'bodies'), exist_ok=True)
    for (window, group), b in blocks.items():
        b.save(os.path.join(ROOT, 'out', 'work', 'bodies', f"lays-look-{window}-{group.replace(' ', '-').replace(',', '').replace('(', '').replace(')', '')}.png"))
    json.dump(M, open(os.path.join(ROOT, 'out', 'work', 'bodies', 'lays-measures.json'), 'w'), indent=1)
    if not os.path.exists(FAULTS):
        sys.exit(f'STOPPED before the sheet: look at out/work/bodies/lays-look-*.png at their full size and write {os.path.relpath(FAULTS, ROOT)} (a line a column: what a fresh eye faults)')
    faults = [l.strip() for l in open(FAULTS) if l.strip()]

    L = M['lays']
    cases = lambda lay: list(L[lay]['a'].values())
    tot = lambda lay, k: sum(c[k] for c in cases(lay))
    a_said = lambda lay: f"{sum(c['holds'] for c in cases(lay))} of {len(cases(lay))} cases hold; {tot(lay, 'hidden')} of the {tot(lay, 'patches')} patches the free pack shows are hidden whole (the worst case {max(c['hidden'] for c in cases(lay))} of {max(cases(lay), key=lambda c: c['hidden'])['patches']}); of the {tot(lay, 'seenFree')} px seen free {tot(lay, 'both')} are seen held"
    R = lambda lay: L[lay]['packs']
    b_said = lambda lay: f"{sum(r['b']['showHeld'] for r in R(lay))} of {sum(r['b']['showFree'] for r in R(lay))} gaps that show the mark free show it held, {sum(r['b']['showNone'] for r in R(lay))} show none (the cut's sheet's count: {sum(r['own']['gapsShowingHeld'] for r in R(lay))} of {sum(r['own']['gapsShowingFree'] for r in R(lay))}, the least keeps {100 * min(r['own']['leastKept'] for r in R(lay)):.1f} in 100)"
    edges = lambda lay: [e for r in R(lay) for e in r['c']]
    oe = lambda lay, k: sum(r['own']['edge'][k] for r in R(lay))
    c_said = lambda lay: f"of the edges' places under the held pack {sum(e['toldUnderHeld'] for e in edges(lay))} of {sum(e['underHeld'] for e in edges(lay))} are told, the longest stretch not told {max(e['longestHeld'] for e in edges(lay))} px (free: {max(e['longestFree'] for e in edges(lay))} px) (the cut's sheet's count of {oe(lay, 'px')} px: {oe(lay, 'underNothing')} clear, {oe(lay, 'underIceTold')} told under ice, {oe(lay, 'underIceLost')} lost)"
    span = lambda lay, k: f"{min(r[k] for r in R(lay)):.1f} to {max(r[k] for r in R(lay)):.1f}"
    lo = lambda lay, row, k: f"{min(l[k] for l in L[lay]['loud'] if l['row'] == row):.1f} to {max(l[k] for l in L[lay]['loud'] if l['row'] == row):.1f}"
    loud_said = lambda lay: f"the five Boar Raiders {lo(lay, 'five', 'mean')} mean, {lo(lay, 'five', 'p95')} at the 95th of 100; with the Hound {lo(lay, 'hound', 'mean')}, {lo(lay, 'hound', 'p95')}"
    g = list(game.values())
    t5 = tall[('five', 'wide')]
    hi = lambda v: f"{min(t['highL'] / t['boxHL'] for t in v):.2f} to {max(t['highL'] / t['boxHL'] for t in v):.2f}"
    was = lambda v: f"{min(t['cutHighL'] / t['boxHL'] for t in v):.2f} to {max(t['cutHighL'] / t['boxHL'] for t in v):.2f}"
    hound = [t for t in tall[('hound', 'wide')] if t['boxWL'] != t5[0]['boxWL']]
    pieces = sorted({t['piece'] for v in tall.values() for t in v if t['boxWL'] == t5[0]['boxWL']})
    press = [t['wideL'] * t['boxHL'] for t in t5]
    pr = lambda probe: (lambda v: f"{sum(c['holds'] for c in v)} of {len(v)} hold, {sum(c['hidden'] for c in v)} of {sum(c['patches'] for c in v)} patches hidden whole, {sum(c['both'] for c in v)} of {sum(c['seenFree'] for c in v)} px seen free seen held")(list(M['probes'][probe].values()))
    lines = [
        "ORDERED by the lead, Dec 4, 2026, 1:35 PM MT: one sheet, by the lay and by script alone, no take and no new painting. COLUMN 1, AS CUT, is BUILT: the game's own painter with the pack made of assets-src as it is (GLASS, the cut taken as 3fd18c11; in the game when the shared pack is made with the part). COLUMNS 2 TO 4 ARE NOT BUILT: the same picture with the bodies' dev page's two levers over it (src/world/bodies/dev/dev.ts, IceLever), nothing of the game. The pieces are a generated WORKING picture, NOT APPROVED.",
        f"COLUMNS, left to right: as cut; the tall cluster (the cluster behind a body rises to the height of the lay shown at 11:58 AM, the share GLASS.tall of the ice's box, its breadth inside the box's breadth); the wash at half its strength; both. ROWS, a window a block, in each the palest and then the darkest place: five held Boar Raiders side by side; five with a Gargoyle Hound among them; the pack of 12 Gargoyle Hounds over the ring; over the lane. Every cell at 100 percent of its window (wide {next(s['pxPerL'] for s in said['fives'] if s['window'] == 'wide'):.2f} px a L, upright phone {next(s['pxPerL'] for s in said['fives'] if s['window'] == 'phoneUpright'):.2f} px a L, zoom 1.00). The rows of five stand on land 1's painted floor; the packs on the scene's floor of {lands[0]} (the palest as drawn) and {lands[1]} (the darkest), the marks' painter's own stills (agent/world-marks-dense {marks_sha[:8]}).",
        f"THE TALL CLUSTER, MEASURED from what the page laid: behind a Boar Raider (the ice's box {t5[0]['boxWL']:.3f} L wide, {t5[0]['boxHL']:.3f} L high) it stands {hi(t5)} of the box's height (as cut: {was(t5)}); behind the Gargoyle Hound (box {hound[0]['boxWL']:.3f} by {hound[0]['boxHL']:.3f} L) {hi(hound)}, AND AS CUT {was(hound)}: a Hound's box is wider than high, its cluster already stands at the take's height, and the lever changes nothing in the pack of 12 (those cells say so). No cluster is wider than its box (the widest {100 * over:.0f} in 100 of it). THE PAGE'S PICK: by the body's id a cluster whose own shape at that height stands inside the box's breadth; behind a Boar Raider none does, and the two clusters that are taller than wide ({', '.join(pieces)}) stand with their BREADTH PRESSED to the box's, their shape not kept ({pressed_packs} of the {laid_packs} clusters of the packs' stills).",
        f"TEST (a), MEASURED by the marks' painter's own judge (dense-sheet.py --judge: the land's smallest mark, the Raking Pair's cone, under the densest pack the cap allows, 300 Boar Raiders wide and 150 on the phone; held against free; two floors, two windows, tell and strike): AS CUT {a_said('cut')}. THE TALL CLUSTER {a_said('tall')}. THE WASH AT HALF {a_said('half')}. BOTH {a_said('both')}.",
        f"TEST (a), THE CHECK: the same pack held as cut is the game's own picture in the marks' painter's stills (made on the cut's tree, 3fd18c11): by the same judge {sum(c['holds'] for c in g)} of {len(g)} cases hold, {sum(c['hidden'] for c in g)} of {sum(c['patches'] for c in g)} patches hidden whole. The page's lay against the game's own still, pixel by pixel: at most {max(c['differ'] for c in check)} px of a still differ at all, at most {max(c['differNear'] for c in check)} by {near} levels of 255 or more (the most a channel parts: {max(c['most'] for c in check)}).",
        f"WHY TEST (a) FAILS, MEASURED on the same pack by the same judge, parts of the held picture left out (numbers alone, no look): {'; '.join(f'{PROBES[p]}: {pr(p)}' for p in PROBES)}. SO: a held pack with NO ICE AT ALL fails the judge on half the cases (a held body stands in its one held frame, a free one in its walk's: the crumbs of floor between 300 bodies fall elsewhere), and of the cut's pieces the cluster behind the body hides the most. The free pack itself covers the mark nearly whole (TEST (a)'s picture, below the packs).",
        f"TEST (b), MEASURED over {len(R('cut'))} packs (two floors, two windows, tell and strike, ring and lane) by the marks' painter's own lines (pack-sheet.py): AS CUT {b_said('cut')}. THE TALL CLUSTER {b_said('tall')}. THE WASH AT HALF {b_said('half')}. BOTH {b_said('both')}.",
        f"TEST (c), MEASURED, a report (no share is ruled), the mark's edge and the edge of the safe hole: AS CUT {c_said('cut')}. THE TALL CLUSTER {c_said('tall')}. THE WASH AT HALF {c_said('half')}. BOTH {c_said('both')}.",
        f"THE THREE SHARES of the mark's pixels between the free bodies (as built / thinned under see-through ice / NO mark, in 100), MEASURED: as cut {span('cut', 'asBuilt')} / {span('cut', 'thinned')} / {span('cut', 'noMark')}; the tall cluster {span('tall', 'asBuilt')} / {span('tall', 'thinned')} / {span('tall', 'noMark')}; the wash at half {span('half', 'asBuilt')} / {span('half', 'thinned')} / {span('half', 'noMark')}; both {span('both', 'asBuilt')} / {span('both', 'thinned')} / {span('both', 'noMark')}.",
        f"THE LOUDNESS, MEASURED over the pixels the ice changes of the same row held with no ice and no wash (CIELAB distance; two windows, two places): AS CUT {loud_said('cut')}. THE TALL CLUSTER {loud_said('tall')}. THE WASH AT HALF {loud_said('half')}. BOTH {loud_said('both')}.",
        f"MEASURED: {pairs} pairs of stills set side by side (every two columns of a row) each differ, the least by {least} px; {len(same)} pairs of columns are one picture pixel for pixel (the tall cluster behind the 12 Gargoyle Hounds) and are not set side by side: the second cell says so in words. WHAT A FRESH EYE FAULTS (no number is given: no comparison set exists): " + ' '.join(faults),
        STATUS,
    ]
    os.makedirs(PROOF, exist_ok=True)
    for f in os.listdir(PROOF):
        if f.startswith(STEM):
            os.remove(os.path.join(PROOF, f))
    title = "ICE OF A FREEZE, FOUR LAYS OF THE CUT: as cut; the tall cluster; the wash at half; both. Held Boar Raiders, a Gargoyle Hound among them, and the pack of 12 over a ring and a lane, at 100 percent"

    def size_of(im):
        buf = io.BytesIO()
        im.convert('RGB').save(buf, 'JPEG', quality=92)
        return buf.tell()
    # one sheet in as few parts as stay under the limit, each with the whole legend (no proof over the limit: the lead's rule of
    # Dec 3, 8:41 PM MT): the blocks in their order, a window after a window, each window's lays and then its pictures of test (a)
    said_of = lambda key: f"{S.WINDOWS[key[0]]}, {'the four lays' if key[1] == 'lays' else key[1]}"
    parts = []
    for key, b in blocks.items():
        if parts and parts[-1][0][0][0] == key[0] and size_of(S.legend(P.under([x for _, x in parts[-1]] + [b], gap=P.GAP), title, lines)) <= S.LIMIT:
            parts[-1].append((key, b))
        else:
            parts.append([(key, b)])
    written = []
    for n, part in enumerate(parts):
        what = '; '.join(said_of(k) for k, _ in part)
        short = f"{S.WINDOWS[part[0][0][0]]}, {'the lays' if part[0][0][1] == 'lays' else 'test (a)'}" + ('' if len(part) == 1 else ' and more')
        sheet = S.legend(P.under([x for _, x in part], gap=P.GAP), f'{title}: part {n + 1} of {len(parts)}: {what} (one sheet in {len(parts)} parts: whole it is over 3 MB)', lines)
        name = f'{STEM}, part {n + 1} of {len(parts)}, {short} at 100 percent - {sheet.width}x{sheet.height}.jpg'
        written.append((name, S.write(sheet, os.path.join(PROOF, name))))
    for name, size in written:
        print(f'{name}  {size} bytes')
    M['sheets'] = [n for n, _ in written]
    M['faults'] = faults
    json.dump(M, open(os.path.join(PROOF, 'lays-measures.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
