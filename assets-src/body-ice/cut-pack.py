#!/usr/bin/env python3
"""A MARK UNDER A PACK HELD IN THE PAINTED ICE AS CUT: BUILD-57 point 7, tests (b) and (c) ("Tests (b) and (c)
are for the take that is kept"; the lead's digest of Dec 4, 2026, 12:17 PM MT: "the cut of GLASS is shown by
them").
  (b) "Every gap between bodies that shows the mark when the pack is free still shows some of it when the pack
      is held. Thinned under see-through ice is seen; hidden whole is not."
  (c) "The mark's edge and a safe hole inside it are still told where they run under a held pack."

  node src/world/bodies/dev/ice-pack-still.mjs --marks <the marks' painter's tree> --modes code,built
  python3 assets-src/body-ice/cut-pack.py <the marks' painter's tree> <its sha>

THE STILLS are the marks' painter's own (src/world/marks/dev/pack-still.mjs of agent/world-marks-ice: a land's
floor with the marks and with none, with no body and with the free pack) and, for the held pack, its picture
with NO body with the same two packs of twelve Gargoyle Hounds laid held on it by the bodies' dev page: `code`
under the game's ice of code, `built` under GLASS AS CUT, by the game's own painter from the pack made of
assets-src as it is.

THE THREE SHARES are the marks' painter's own measure (its pack-sheet.py, run as it stands; take2-pack.py's
road and its CHECK: the ice of code laid by this page must give the marks' own numbers of its own held stills
again, else the script STOPS).

TEST (b), THIS SCRIPT'S OWN, on the same stills and with the marks' measure's own words (a pixel differs where
a channel is NEAR levels apart; a body is a joined patch of SPECK px or more): the twelve bodies of the free
pack are sorted into their rows; A GAP is the box between two neighbours of a row (from the one's right side to
the other's left, over the height both share) or the band between two rows; a gap SHOWS THE MARK FREE where it
holds a pixel of the mark on which nothing of the free pack lies; it SHOWS IT HELD where one of those pixels
still differs between the held pack with the mark and the held pack without it. THE GATE: every gap that shows
the mark free shows it held; the script STOPS where one does not. The least share a gap keeps is said.
TEST (c): THE MARK'S EDGE is the mark's own boundary in the pack's box (the pixels of the mark that touch a
pixel that is none; of a ring both its outer edge and the edge of the safe hole inside it); of the edge's pixels
on which nothing of the free pack lies it is said how many lie under nothing of the held pack, how many under ice
where the edge still differs, and how many where it differs no more. No share is ruled (BUILD-57): the numbers
are a report beside the picture.
"""
import importlib.util, json, os, re, sys
import cv2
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
T = module('take2_pack', 'take2-pack.py')

PACKS = T.PACKS
PROOF = os.path.join(HERE, 'proof')
STEM = "Dusk Knight - Marks between a pack of 12 held under the painted ice as cut (GLASS), beside the code ice and the free pack"
MODES = {'code': "THE GAME'S ICE of code, laid by the bodies' page", 'built': 'GLASS AS CUT (built on this tree)'}
ACROSS = 4


class Words:
    pass


def marks_words(tree):
    """The marks' measure's own words, read from its script by name and never typed here: NEAR, SPECK, BODIES, CUT; and its `change`."""
    src = open(os.path.join(tree, 'src', 'world', 'marks', 'dev', 'pack-sheet.py')).read()
    w = Words()
    for name in ('NEAR', 'SPECK', 'BODIES'):
        m = re.search(rf'^{name} = (\d+)$', src, re.M)
        if not m:
            sys.exit(f"STOPPED: the marks' pack-sheet.py names no {name}")
        setattr(w, name, int(m[1]))
    m = re.search(r'^CUT = \(([\d.]+), ([\d.]+)\)$', src, re.M)
    if not m:
        sys.exit("STOPPED: the marks' pack-sheet.py names no CUT")
    w.CUT = (float(m[1]), float(m[2]))
    w.change = lambda a, b: np.abs(a.astype(np.int16) - b.astype(np.int16)).max(axis=-1)
    return w


def gaps_and_edge(tree, theirs, folder, land, window, marks, facts):
    """Tests (b) and (c) for one land's two packs: per pack the gaps and the edge's three counts."""
    ps = marks_words(tree)

    def still(d, m, p):
        return np.array(Image.open(os.path.join(d, f'{land}-{window}-{m}-{p}.png')).convert('RGB'))
    E, F = still(theirs, marks, 'none'), still(theirs, 'none', 'none')
    B = still(theirs, 'none', 'free')
    C, D = still(folder, marks, 'held'), still(folder, 'none', 'held')
    fact = next(f for f in facts if f['land'] == land and f['window'] == window and f['marks'] == marks and f['pack'] == 'free')
    h, w = F.shape[:2]
    cw, ch = int(min(w, h) * ps.CUT[0]), int(min(w, h) * ps.CUT[1])
    out = {}
    for which, at in zip(('ring', 'lane'), fact['packs']):
        x0, y0 = int(round(at['x'])) - cw // 2, int(round(at['y'])) - ch // 2
        cut = (slice(y0, y0 + ch), slice(x0, x0 + cw))
        e, f, b, c, d = (s[cut] for s in (E, F, B, C, D))
        free = ps.change(b, f) >= ps.NEAR
        held = ps.change(d, f) >= ps.NEAR
        _, _, stats, cents = cv2.connectedComponentsWithStats(free.astype(np.uint8), connectivity=8)
        bodies = [(s, cents[i + 1]) for i, s in enumerate(stats[1:]) if s[cv2.CC_STAT_AREA] >= ps.SPECK]
        if len(bodies) != ps.BODIES:
            sys.exit(f'STOPPED: {land} {window} {which}: {len(bodies)} joined bodies in the free pack, not {ps.BODIES}')
        bodies.sort(key=lambda sc: sc[1][1])
        rows = [sorted(bodies[i:i + ACROSS], key=lambda sc: sc[1][0]) for i in range(0, ps.BODIES, ACROSS)]
        box = lambda s: (int(s[cv2.CC_STAT_LEFT]), int(s[cv2.CC_STAT_TOP]), int(s[cv2.CC_STAT_LEFT] + s[cv2.CC_STAT_WIDTH]), int(s[cv2.CC_STAT_TOP] + s[cv2.CC_STAT_HEIGHT]))
        bx0, by0 = min(box(s)[0] for s, _ in bodies), min(box(s)[1] for s, _ in bodies)
        bx1, by1 = max(box(s)[2] for s, _ in bodies), max(box(s)[3] for s, _ in bodies)
        inbox = np.zeros_like(free)
        inbox[by0:by1, bx0:bx1] = True
        mark = (ps.change(e, f) >= ps.NEAR) & inbox
        between = mark & ~free
        told = ps.change(c, d) >= ps.NEAR      # where the mark still changes the picture with the held pack
        places = []
        for r in rows:
            for (sa, _), (sb, _) in zip(r, r[1:]):
                a, bb = box(sa), box(sb)
                places.append(('beside', a[2], max(a[1], bb[1]), bb[0], min(a[3], bb[3])))
        for ra, rb in zip(rows, rows[1:]):
            places.append(('between rows', bx0, max(box(s)[3] for s, _ in ra), bx1, min(box(s)[1] for s, _ in rb)))
        gaps = []
        for kind, gx0, gy0, gx1, gy1 in places:
            if gx1 <= gx0 or gy1 <= gy0:
                continue      # the two stand against each other: no gap
            g = np.zeros_like(free)
            g[gy0:gy1, gx0:gx1] = True
            shown = between & g
            if not shown.any():
                continue      # the gap shows no mark when the pack is free
            gaps.append({'kind': kind, 'box': [gx0, gy0, gx1, gy1], 'free': int(shown.sum()), 'held': int((shown & told).sum()), 'underNothing': int((shown & ~held).sum())})
        lost = [g for g in gaps if g['held'] == 0]
        # the mark's edge: the mark's pixels that touch a pixel that is none (the whole mark of the cut, so that the box's own side is no edge)
        whole = ps.change(e, f) >= ps.NEAR
        edge = whole & ~cv2.erode(whole.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool) & inbox & ~free
        n = int(edge.sum())
        out[which] = {'gaps': gaps, 'gapsShowingFree': len(gaps), 'gapsShowingHeld': len(gaps) - len(lost), 'leastKept': min((g['held'] / g['free'] for g in gaps), default=1.0),
                      'edge': {'px': n, 'underNothing': int((edge & ~held).sum()), 'underIceTold': int((edge & held & told).sum()), 'underIceLost': int((edge & held & ~told).sum())}}
    return out


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    tree, marks_sha = os.path.abspath(sys.argv[1]), sys.argv[2]
    theirs = os.path.join(tree, 'out', 'work', 'marks', 'pack')
    said = json.load(open(os.path.join(PACKS, 'CUTS.json')))
    if sorted({c['mode'] for c in said['cuts']}) != sorted(MODES):
        sys.exit(f"STOPPED: the cuts are of {sorted({c['mode'] for c in said['cuts']})}, not of {sorted(MODES)}: run ice-pack-still.mjs with --modes code,built")
    for c in said['cuts']:
        whole = Image.open(c['into']).convert('RGB')
        cut = Image.open(os.path.join(ROOT, c['cut'])).convert('RGB')
        whole.paste(cut, (c['at']['x'], c['at']['y']))
        whole.save(os.path.join(ROOT, c['whole']))
    facts = json.load(open(os.path.join(theirs, 'FACTS.json')))['stills']
    windows = sorted({s['window'] for s in facts}, key=lambda w: list(S.WINDOWS).index(w))
    lands = list(dict.fromkeys(s['land'] for s in facts))
    measures = {'tree': S.tree(), 'marksTree': marks_sha, 'check': T.CHECK, 'rows': []}
    worst, lost = 0.0, []
    for window in windows:
        for marks in ('tell', 'live'):
            if not os.path.exists(os.path.join(theirs, f'{lands[0]}-{window}-{marks}-held.png')):
                continue
            own = T.measure(tree, theirs, window, marks, lands)
            got = {mode: T.measure(tree, os.path.join(PACKS, mode), window, marks, lands) for mode in MODES}
            tests = {mode: {land: gaps_and_edge(tree, theirs, os.path.join(PACKS, mode), land, window, marks, facts) for land in lands} for mode in MODES}
            for key in own:
                row = {'land': key[0], 'pack': key[1], 'window': window, 'marks': marks, 'marksOwn': own[key], **{mode: {**got[mode][key], **{k: v for k, v in tests[mode][key[0]][key[1]].items()}} for mode in MODES}}
                off = max(abs(own[key][k] - got['code'][key][k]) for k in ('asBuilt', 'thinned', 'noMark'))
                row['checkOff'] = off
                worst = max(worst, off)
                measures['rows'].append(row)
                b = row['built']
                if b['gapsShowingHeld'] != b['gapsShowingFree']:
                    lost.append(f"{key[0]} {window} {marks} {key[1]}: {b['gapsShowingFree'] - b['gapsShowingHeld']} of {b['gapsShowingFree']} gaps")
                print(f"MEASURED {key[0]} {window} {marks} {key[1]} (as built / thinned / NO mark, in 100; the held pack's px over the free pack's): the marks' own {own[key]['asBuilt']:.1f} / {own[key]['thinned']:.1f} / {own[key]['noMark']:.1f}, {own[key]['times']:.2f}x; "
                      + '; '.join(f"{mode} {row[mode]['asBuilt']:.1f} / {row[mode]['thinned']:.1f} / {row[mode]['noMark']:.1f}, {row[mode]['times']:.2f}x; (b) {row[mode]['gapsShowingHeld']} of {row[mode]['gapsShowingFree']} gaps, the least keeps {100 * row[mode]['leastKept']:.1f}; (c) edge {row[mode]['edge']['px']} px: {row[mode]['edge']['underNothing']} clear, {row[mode]['edge']['underIceTold']} told under ice, {row[mode]['edge']['underIceLost']} lost" for mode in MODES))
    measures['checkWorst'] = worst
    json.dump(measures, open(os.path.join(ROOT, 'out', 'work', 'bodies', 'cut-pack-measures.json'), 'w'), indent=1)
    if worst > T.CHECK:
        sys.exit(f"STOPPED: THE CHECK FAILS: the game's ice of code laid by the bodies' page stands {worst:.1f} points from the marks' painter's own held stills (the most allowed: {T.CHECK})")
    print(f"MEASURED THE CHECK: the game's ice of code laid by the bodies' page stands at most {worst:.1f} points of 100 from the marks' painter's own held stills, share by share")
    if lost:
        sys.exit('STOPPED, TEST (b): under the cut a gap that shows the mark free shows none of it held: ' + '; '.join(lost))

    R = measures['rows']
    span = lambda mode, k: f"{min(r[mode][k] for r in R):.1f} to {max(r[mode][k] for r in R):.1f}"
    total = lambda mode, k: sum(r[mode][k] for r in R)
    edge = lambda mode, k: sum(r[mode]['edge'][k] for r in R)
    least = lambda mode: 100 * min(r[mode]['leastKept'] for r in R)
    measures['spans'] = {mode: {k: [min(r[mode][k] for r in R), max(r[mode][k] for r in R)] for k in ('asBuilt', 'thinned', 'noMark', 'times', 'keptOverAll')} for mode in ('marksOwn', *MODES)}
    measures['tests'] = {mode: {'gapsShowingFree': total(mode, 'gapsShowingFree'), 'gapsShowingHeld': total(mode, 'gapsShowingHeld'), 'leastKeptOf100': least(mode), 'edge': {k: edge(mode, k) for k in ('px', 'underNothing', 'underIceTold', 'underIceLost')}} for mode in MODES}

    window, marks = 'wide', 'tell'
    fact = {s['land']: s for s in facts if s['window'] == window and s['marks'] == marks and s['pack'] == 'free'}
    w, h = fact[lands[0]]['width'], fact[lands[0]]['height']
    cut_of = marks_words(tree).CUT
    cw, ch = int(min(w, h) * cut_of[0]), int(min(w, h) * cut_of[1])   # the marks' own cut about a pack (pack-sheet.py, CUT)
    rows, pairs = [], []
    for land in lands:
        for which, at in zip(('ring', 'lane'), fact[land]['packs']):
            box = (int(round(at['x'])) - cw // 2, int(round(at['y'])) - ch // 2)
            box = (*box, box[0] + cw, box[1] + ch)
            cells = [('THE FREE PACK (built)', Image.open(os.path.join(theirs, f'{land}-{window}-{marks}-free.png')).convert('RGB').crop(box)),
                     ("HELD, THE GAME'S ICE of code (built; the marks' painter's own still)", Image.open(os.path.join(theirs, f'{land}-{window}-{marks}-held.png')).convert('RGB').crop(box)),
                     (f"HELD, {MODES['built']}", Image.open(os.path.join(PACKS, 'built', f'{land}-{window}-{marks}-held.png')).convert('RGB').crop(box))]
            pairs += [(f'{land} {which} {a[0]}', a[1], f'{land} {which} {b[0]}', b[1]) for i, a in enumerate(cells) for b in cells[i + 1:]]
            r = next(x for x in R if x['land'] == land and x['pack'] == which and x['window'] == window and x['marks'] == marks)
            says = (f"{land}, {'the palest floor' if land == lands[0] else 'the darkest floor'}, the {which} through the pack, wide at 100 percent. Of the mark's pixels seen between the free bodies (as built / thinned under see-through ice / NO mark), in 100: "
                    f"the ice of code {r['marksOwn']['asBuilt']:.1f} / {r['marksOwn']['thinned']:.1f} / {r['marksOwn']['noMark']:.1f}, the held pack {r['marksOwn']['times']:.2f} times the free pack's pixels; "
                    f"AS CUT {r['built']['asBuilt']:.1f} / {r['built']['thinned']:.1f} / {r['built']['noMark']:.1f}, {r['built']['times']:.2f} times. "
                    f"TEST (b): {r['built']['gapsShowingHeld']} of the {r['built']['gapsShowingFree']} gaps that show the mark free show it held (code: {r['code']['gapsShowingHeld']} of {r['code']['gapsShowingFree']}); the gap that keeps least keeps {100 * r['built']['leastKept']:.1f} in 100 of its mark's pixels (code: {100 * r['code']['leastKept']:.1f}). "
                    f"TEST (c): of the edge's {r['built']['edge']['px']} px beside the free bodies, {r['built']['edge']['underNothing']} lie under nothing, {r['built']['edge']['underIceTold']} are told under ice, {r['built']['edge']['underIceLost']} are lost (code: {r['code']['edge']['underNothing']}, {r['code']['edge']['underIceTold']}, {r['code']['edge']['underIceLost']})")
            rows.append(P.under([P.label(says, width=len(cells) * (cw + P.PAD)), P.beside([P.under([P.label(t), im], gap=2) for t, im in cells])], gap=4))
    for a, im_a, b, im_b in pairs:
        if np.array_equal(np.asarray(im_a), np.asarray(im_b)):
            sys.exit(f'STOPPED, no sheet: two stills set side by side are one picture: {a} and {b}')
    measures['pairs'] = len(pairs)
    print(f'MEASURED {len(pairs)} pairs of stills set side by side: each two differ')
    lines = [
        "BUILT: the floor, the marks, the free pack and the ice of code are the scene's own picture, the marks' painter's stills (agent/world-marks-ice " + marks_sha[:8] + "). GLASS AS CUT is BUILT ON THIS TREE: the same two packs of twelve Gargoyle Hounds laid held on the marks' picture with no body by the game's own painter (src/world/bodies/ice.ts, GLASS) from the pack made of assets-src as it is; it is in the game when the shared pack is made with the part (the sheets' builder's road). The pieces are a generated WORKING picture, NOT APPROVED.",
        f"Rows: the palest floor as drawn ({lands[0]}) and the darkest ({lands[1]}), each with the ring's pack and the lane's. Columns: the free pack; held under the ice of code; held under GLASS as cut. Wide window at 100 percent (80.00 px a L, zoom 1.00), the marks in their tell.",
        "THE THREE SHARES are the marks' painter's own measure (src/world/marks/dev/pack-sheet.py, run as it stands): of the mark's pixels seen between the bodies of the free pack, how many lie under nothing of the held pack, how many under ice where the mark still changes the picture (thinned), how many where it changes nothing (NO mark). "
        f"MEASURED over {len(R)} packs (wide and upright phone, tell and strike, both floors, ring and lane), in 100, as built / thinned / NO mark: the ice of code {span('marksOwn', 'asBuilt')} / {span('marksOwn', 'thinned')} / {span('marksOwn', 'noMark')}; AS CUT {span('built', 'asBuilt')} / {span('built', 'thinned')} / {span('built', 'noMark')}. The held pack's pixels over the free pack's: code {span('marksOwn', 'times')} times, as cut {span('built', 'times')} times.",
        f"BUILD-57 TEST (b), MEASURED (this script's own; a gap is the box between two neighbours of a row, or the band between two rows; it shows the mark where a pixel of the mark on which nothing of the free pack lies still differs between the held pack with the mark and without): under GLASS as cut {total('built', 'gapsShowingHeld')} of the {total('built', 'gapsShowingFree')} gaps that show the mark free show it held, and the gap that keeps least keeps {least('built'):.1f} in 100 of its mark's pixels; under the ice of code {total('code', 'gapsShowingHeld')} of {total('code', 'gapsShowingFree')}, the least {least('code'):.1f}. Every piece of the cut is laid inside its own body's box of ice (tests/world/bodies/glass.test.ts).",
        f"BUILD-57 TEST (c), MEASURED, a report (no share is ruled): the mark's edge (its own boundary in the pack's box; of a ring also the edge of the safe hole inside it), the pixels on which nothing of the free pack lies: {edge('built', 'px')} px over the {len(R)} packs; under GLASS as cut {edge('built', 'underNothing')} lie under nothing, {edge('built', 'underIceTold')} are still told under ice, {edge('built', 'underIceLost')} are lost; under the ice of code {edge('code', 'underNothing')}, {edge('code', 'underIceTold')}, {edge('code', 'underIceLost')}.",
        f"THE CHECK, MEASURED: the ice of code laid by the bodies' page on the same road gives the marks' painter's own shares again within {worst:.1f} points of 100 (the most allowed {T.CHECK}). MEASURED: {len(pairs)} pairs of stills set side by side each differ. TEST (a) (the smallest mark under the densest pack the cap allows) is the marks' painter's sheet and is not shown here.",
        "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.",
    ]
    os.makedirs(PROOF, exist_ok=True)
    for f in os.listdir(PROOF):
        if f.startswith(STEM):
            os.remove(os.path.join(PROOF, f))
    sheet = S.legend(P.under(rows, gap=P.GAP // 2), "MARKS BETWEEN A PACK OF 12 HELD UNDER THE PAINTED ICE AS CUT (GLASS), beside the game's ice of code and the free pack, by BUILD-57's tests (b) and (c): wide at 100 percent", lines)
    name = f'{STEM}, wide at 100 percent - {sheet.width}x{sheet.height}.jpg'
    size = S.write(sheet, os.path.join(PROOF, name))
    print(f'{name}  {size} bytes')
    json.dump(measures, open(os.path.join(PROOF, 'cut-pack-measures.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
