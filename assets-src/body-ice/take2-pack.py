#!/usr/bin/env python3
"""THE MARKS' THREE SHARES UNDER THE PAINTED ICE, TAKE 2 (the lead's mail of Dec 4, 2026, 11:23 AM MT: "say the
same three shares for the painted ice on the marks' painter's pack ..., on the palest and the darkest floor, and
my pick is that the share that shows NO mark must not rise above the ice as built, and should fall").

  node src/world/bodies/dev/ice-pack-still.mjs --marks <the marks' painter's tree>      (out/work/bodies/icepack)
  python3 assets-src/body-ice/take2-pack.py <the marks' painter's tree>

THE MEASURE IS THE MARKS' PAINTER'S OWN, not made again here: its script (src/world/marks/dev/pack-sheet.py of
that tree) is run, as it stands, on a folder that holds its own stills of the floor, of the marks and of the free
pack, and for the held pack its own picture with NO body with the same two packs of twelve laid held on it by the
bodies' dev page (ice-pack-still.mjs). Of the mark's pixels seen between the bodies of the free pack it says how
many lie under nothing of the held pack, how many under ice where the mark still changes the picture, and how
many where the mark changes nothing.

THE CHECK, before any number of take 2 is believed: the same road with THE GAME'S ICE (`built`) must give the
marks' painter's own numbers of its own held stills again; how far the two stand apart is said, share by share,
and the script STOPS where a share is further off than CHECK points of 100 (the measure's own, no number of the
game): the page's pack is then not the scene's pack and nothing is said of take 2.

Every two stills set side by side on the sheet differ (differ.py); the sheet is written into proof/ with
take2-pack-measures.json.
"""
import importlib.util, json, os, re, subprocess, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'body-common'))
import sheet as S
import differ as D

spec = importlib.util.spec_from_file_location('painted_proof', os.path.join(HERE, 'painted-proof.py'))
P = importlib.util.module_from_spec(spec)
spec.loader.exec_module(P)

PACKS = os.path.join(ROOT, 'out', 'work', 'bodies', 'icepack')
PROOF = os.path.join(HERE, 'proof')
STEM = "Dusk Knight - Marks between a pack of 12 held under the painted ice, take 2, nothing cut, beside the code ice and the free pack"
MODES = {'built': "THE GAME'S ICE (code), laid by the bodies' page", 'held': 'TAKE 2, FULL (not built)', 'glass': 'TAKE 2, GLASS (not built)'}
# The check's own: how far (points of 100) a share of the game's ice by this road may stand from the marks' painter's own.
CHECK = 3.0
LINE = re.compile(r"pack sheet: (\S+) (\S+) (\S+) (ring|lane): .*?the pack covers (\d+) px free and (\d+) px held \(([\d.]+) times\); the mark holds (\d+) px of the box, (\d+) of them between the free bodies.*?"
                  r"HELD, of those \d+: (\d+) under nothing \(([\d.]+)%; (\d+) of them the mark as built, pixel for pixel\), (\d+) under ice with the mark still changing the picture \(([\d.]+)%\), (\d+) with the mark changing nothing \(([\d.]+)%\); "
                  r"under the ice the mark keeps ([\d.]+)% of its change, over all \d+ it keeps ([\d.]+)%")


def measure(tree, folder, window, marks, lands):
    out = '/tmp/take2-pack-theirs.png'
    r = subprocess.run([sys.executable, os.path.join(tree, 'src/world/marks/dev/pack-sheet.py'), '--dir', folder, '--window', window, '--marks', marks, '--lands', ','.join(lands), '--out', out], capture_output=True, text=True, cwd=tree)
    if r.returncode != 0:
        sys.exit(f"STOPPED: the marks' pack-sheet.py refused {folder} {window} {marks}: {(r.stdout + r.stderr).strip()[-600:]}")
    rows = {}
    for line in r.stdout.splitlines():
        m = LINE.search(line)
        if m:
            rows[(m[1], m[4])] = {'free_px': int(m[5]), 'held_px': int(m[6]), 'times': float(m[7]), 'between': int(m[9]), 'asBuilt': float(m[11]), 'asBuiltPixelForPixel': int(m[12]), 'thinned': float(m[14]), 'noMark': float(m[16]), 'keptUnderIce': float(m[17]), 'keptOverAll': float(m[18])}
    if len(rows) != 2 * len(lands):
        sys.exit(f"STOPPED: the marks' pack-sheet.py gave {len(rows)} lines of {folder} {window} {marks}, not {2 * len(lands)}")
    return rows


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    tree = os.path.abspath(sys.argv[1])
    theirs = os.path.join(tree, 'out', 'work', 'marks', 'pack')
    said = json.load(open(os.path.join(PACKS, 'CUTS.json')))
    # each cut laid into the marks' own picture with no body, at its place: the whole window with the held pack
    for c in said['cuts']:
        whole = Image.open(c['into']).convert('RGB')
        cut = Image.open(os.path.join(ROOT, c['cut'])).convert('RGB')
        if cut.size != (c['width'], c['height']):
            sys.exit(f"STOPPED: {c['cut']} is {cut.size}, the page said {c['width']}x{c['height']}")
        whole.paste(cut, (c['at']['x'], c['at']['y']))
        whole.save(os.path.join(ROOT, c['whole']))
    facts = json.load(open(os.path.join(theirs, 'FACTS.json')))['stills']
    windows = sorted({s['window'] for s in facts}, key=lambda w: list(S.WINDOWS).index(w))
    lands = list(dict.fromkeys(s['land'] for s in facts))
    tree_sha = subprocess.run(['git', 'rev-parse', 'HEAD'], capture_output=True, text=True, cwd=tree).stdout.strip()
    parents = subprocess.run(['git', 'log', '-1', '--format=%P', 'HEAD'], capture_output=True, text=True, cwd=tree).stdout.split()
    measures = {'tree': S.tree(), 'marksTree': {'head': tree_sha, 'parents': parents}, 'check': CHECK, 'rows': []}
    worst = 0.0
    for window in windows:
        for marks in ('tell', 'live'):
            if not os.path.exists(os.path.join(theirs, f'{lands[0]}-{window}-{marks}-held.png')):
                continue
            own = measure(tree, theirs, window, marks, lands)
            got = {mode: measure(tree, os.path.join(PACKS, mode), window, marks, lands) for mode in MODES}
            for key in own:
                row = {'land': key[0], 'pack': key[1], 'window': window, 'marks': marks, 'marksOwn': own[key], **{mode: got[mode][key] for mode in MODES}}
                off = max(abs(own[key][k] - got['built'][key][k]) for k in ('asBuilt', 'thinned', 'noMark'))
                row['checkOff'] = off
                worst = max(worst, off)
                measures['rows'].append(row)
                print(f"MEASURED {key[0]} {window} {marks} {key[1]} (as built / thinned / NO mark, % of the mark's pixels between the free bodies; the held pack's px over the free pack's): "
                      f"the marks' own {own[key]['asBuilt']:.1f} / {own[key]['thinned']:.1f} / {own[key]['noMark']:.1f}, {own[key]['times']:.2f}x; "
                      + '; '.join(f"{mode} {got[mode][key]['asBuilt']:.1f} / {got[mode][key]['thinned']:.1f} / {got[mode][key]['noMark']:.1f}, {got[mode][key]['times']:.2f}x" for mode in MODES))
    measures['checkWorst'] = worst
    if worst > CHECK:
        sys.exit(f"STOPPED: THE CHECK FAILS: the game's ice laid by the bodies' page stands {worst:.1f} points from the marks' painter's own held stills (the most allowed: {CHECK}); nothing is said of take 2")
    print(f"MEASURED THE CHECK: the game's ice laid by the bodies' page stands at most {worst:.1f} points of 100 from the marks' painter's own held stills, share by share")

    def span(mode, k):
        v = [r[mode][k] for r in measures['rows']]
        return f'{min(v):.1f} to {max(v):.1f}'
    measures['spans'] = {mode: {k: [min(r[mode][k] for r in measures['rows']), max(r[mode][k] for r in measures['rows'])] for k in ('asBuilt', 'thinned', 'noMark', 'times', 'keptOverAll')} for mode in ('marksOwn', *MODES)}

    # THE SHEET: wide, the marks in their tell; each land a pair of rows (the ring's pack, the lane's), free | the game's ice | take 2 full | take 2 glass, at 100 percent
    window, marks = 'wide', 'tell'
    fact = {s['land']: s for s in facts if s['window'] == window and s['marks'] == marks and s['pack'] == 'free'}
    w, h = fact[lands[0]]['width'], fact[lands[0]]['height']
    cw, ch = int(min(w, h) * 0.46), int(min(w, h) * 0.36)   # the marks' own cut about a pack (pack-sheet.py, CUT)
    rows, pairs = [], []
    for land in lands:
        for which, at in zip(('ring', 'lane'), fact[land]['packs']):
            box = (int(round(at['x'])) - cw // 2, int(round(at['y'])) - ch // 2)
            box = (*box, box[0] + cw, box[1] + ch)
            cells = [('THE FREE PACK (built)', Image.open(os.path.join(theirs, f'{land}-{window}-{marks}-free.png')).convert('RGB').crop(box)),
                     ("HELD, THE GAME'S ICE (built; the marks' painter's own still)", Image.open(os.path.join(theirs, f'{land}-{window}-{marks}-held.png')).convert('RGB').crop(box))]
            cells += [(f'HELD, {MODES[m]}', Image.open(os.path.join(PACKS, m, f'{land}-{window}-{marks}-held.png')).convert('RGB').crop(box)) for m in ('held', 'glass')]
            pairs += [(f'{land} {which} {a[0]}', a[1], f'{land} {which} {b[0]}', b[1]) for i, a in enumerate(cells) for b in cells[i + 1:]]
            r = next(x for x in measures['rows'] if x['land'] == land and x['pack'] == which and x['window'] == window and x['marks'] == marks)
            says = (f"{land}, {'the palest floor' if land == lands[0] else 'the darkest floor'}, the {which} through the pack, wide at 100 percent. Of the mark's pixels seen between the free bodies (as built / thinned under see-through ice / NO mark), in 100: "
                    f"the game's ice {r['marksOwn']['asBuilt']:.1f} / {r['marksOwn']['thinned']:.1f} / {r['marksOwn']['noMark']:.1f}, the held pack {r['marksOwn']['times']:.2f} times the free pack's pixels; "
                    f"take 2 full {r['held']['asBuilt']:.1f} / {r['held']['thinned']:.1f} / {r['held']['noMark']:.1f}, {r['held']['times']:.2f} times; "
                    f"take 2 glass {r['glass']['asBuilt']:.1f} / {r['glass']['thinned']:.1f} / {r['glass']['noMark']:.1f}, {r['glass']['times']:.2f} times")
            rows.append(P.under([P.label(says, width=len(cells) * (cw + P.PAD)), P.beside([P.under([P.label(t), im], gap=2) for t, im in cells])], gap=4))
    for a, im_a, b, im_b in pairs:
        if np.array_equal(np.asarray(im_a), np.asarray(im_b)):
            sys.exit(f'STOPPED, no sheet: two stills set side by side are one picture: {a} and {b}')
    measures['pairs'] = len(pairs)
    print(f'MEASURED {len(pairs)} pairs of stills set side by side: each two differ')
    lines = [
        f"NOT BUILT: the two columns of take 2 are the painted piece laid by the bodies' dev page (src/world/bodies/dev/ice-painted.ts) from the take as it came; nothing is cut, no frame of a pack, nothing in the game. BUILT: the floor, the marks, the free pack and the game's ice are the scene's own picture, the marks' painter's stills (src/world/marks/dev/pack-still.mjs) in a scratch union never pushed ({tree_sha[:8]}: {' with '.join(p[:8] for p in parents)}).",
        f"Rows: the palest floor as drawn ({lands[0]}) and the darkest ({lands[1]}), each with the ring's pack and the lane's. Columns: the free pack; held under the game's ice; held under take 2 full; held under take 2 glass. Wide window at 100 percent, the marks in their tell; the two packs of twelve Gargoyle Hounds are the marks' painter's (its places, read from its file).",
        "THE MEASURE is the marks' painter's own script (src/world/marks/dev/pack-sheet.py), run as it stands: of the mark's pixels seen between the bodies of the free pack, how many lie under nothing of the held pack (the mark as built), how many under ice where the mark still changes the picture (thinned), and how many where the mark changes nothing (NO mark).",
        f"MEASURED over {len(measures['rows'])} packs (wide and upright phone, tell and strike, both floors, ring and lane), in 100, as built / thinned / NO mark: the game's ice {span('marksOwn', 'asBuilt')} / {span('marksOwn', 'thinned')} / {span('marksOwn', 'noMark')}; take 2 full {span('held', 'asBuilt')} / {span('held', 'thinned')} / {span('held', 'noMark')}; take 2 glass {span('glass', 'asBuilt')} / {span('glass', 'thinned')} / {span('glass', 'noMark')}. The held pack's pixels over the free pack's: the game's ice {span('marksOwn', 'times')} times, take 2 full {span('held', 'times')}, take 2 glass {span('glass', 'times')}.",
        f"THE CHECK, MEASURED: the game's ice laid by the bodies' page on the same road gives the marks' painter's own shares again within {worst:.1f} points of 100 (the most allowed {CHECK}). MEASURED: {len(pairs)} pairs of stills set side by side each differ.",
        "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.",
    ]
    os.makedirs(PROOF, exist_ok=True)
    for f in os.listdir(PROOF):
        if f.startswith(STEM):
            os.remove(os.path.join(PROOF, f))
    sheet = S.legend(P.under(rows, gap=P.GAP // 2), "MARKS BETWEEN A PACK OF 12 HELD UNDER THE PAINTED ICE, TAKE 2, shown before anything is cut, beside the game's ice of code and the free pack: wide at 100 percent", lines)
    name = f'{STEM}, wide at 100 percent - {sheet.width}x{sheet.height}.jpg'
    size = S.write(sheet, os.path.join(PROOF, name))
    print(f'{name}  {size} bytes')
    json.dump(measures, open(os.path.join(PROOF, 'take2-pack-measures.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
