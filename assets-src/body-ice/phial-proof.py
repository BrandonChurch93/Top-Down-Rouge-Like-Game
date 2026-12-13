#!/usr/bin/env python3
"""THE VEIL OF A HELD BODY IN THE REAL LEVEL, UNDER A FREEZE OF THE WHOLE SCREEN: three ways, side by side.

The lead's order of Dec 6, 2026, 8:18 AM MT, for the fifth way of the ice's veil: "(1) the draws MEASURED, not read: ...
on a real level with a Freeze at its fullest (139 held at once if a ride gives it), frame at the 95th and draw calls a
frame before and after; if it costs more than a tenth of the frame, the added lay only over a mark; (2) a real level
with a Freeze, stills at 100 and 300 percent, computer and upright phone, palest and darkest floor; ... (4) ONE trial
beside it on the same sheet ...: the added lay in the ice's colour and not the body's own, against the warm lift of
the shield's gold; your word which reads colder and still as held." No picture is generated.

  node src/world/bodies/dev/ice-phial.mjs
  python3 assets-src/body-ice/phial-proof.py

Reads out/work/bodies/phial/PHIAL.json and its stills (the real level of land 1 at the tick of a stored ride at which
the rules hold the screen by the Stillwater Phial; the game's own picture `built`, the three ways of the veil and the
floor alone, each the whole window). The game lays the fifth way's added picture over a danger mark alone
(src/world/bodies/regular.ts), by the measure this script records: `all` and `shape` are the page's levers. In each window THE BODY ON THE PALEST AND ON THE DARKEST FLOOR is found, not picked by eye: of the held
bodies of a baked part whose cut lies whole inside the still and shows them (SEEN), the one over the palest and the one over the darkest
floor (the mean luminance of the floor's own still in the square FOOT_L a side about its ground point). Each is cut
by ONE box in the three ways, shown at 100 percent and at 300 (nearest pixel). The script STOPS where two cuts set side
by side are one picture. MEASURED on the cuts, in the pixels the added lay changes (where `all` differs from `tint`):
the mean luminance and how cold the pixels are (the mean of blue less red, of 255) in each way.
Writes assets-src/body-ice/proof/phial-measures.json (tests/world/bodies/ice-phial.test.ts holds it) and a sheet a window.
The sizes below are the sheet's own, none a number of the game.
"""
import hashlib, importlib.util, json, os, subprocess, sys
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
OUT = os.path.join(ROOT, 'out', 'work', 'bodies', 'phial')
PROOF = os.path.join(HERE, 'proof')
STEM = "Dusk Knight - Ice of a Freeze by the Stillwater Phial in the real level, the veil three ways (the colour alone, the fifth way on every held body, the trial)"
# what the measure stands on: a change of any of these after the measure makes its test red
SOURCES = ['src/world/bodies/ice.ts', 'src/world/bodies/regular.ts']
CUT_L = 2.4     # a cut is this many L a side
UP_L = 0.5      # and its middle this many L above the body's ground point
FOOT_L = 1.0    # the floor under a body: the square this many L a side about its ground point
ZOOM = 3
SEEN = 0.1      # the share of the pixels of the body's own square (FOOT_L a side about the cut's middle) the added lay must
                # change for its body to be shown. Of the whole cut until Dec 10, 2026: MEASURED on the upright phone's ride
                # of main 57b00891 a body that stands alone and whole changes 0.03 of its cut, so none of 20 was shown.
WAYS = {
    'tint': "THE COLOUR ALONE (the game, clear of a mark): the body's own picture in the ice's colour",
    'all': "THE FIFTH WAY ON EVERY HELD BODY: the same, and the body's own picture ADDED at the wash's strength",
    'shape': "THE TRIAL: the same, and the body's SHAPE in the ice's colour added at that strength",
}
FLOORS = {'palest': 'THE PALEST FLOOR under a held body', 'darkest': 'THE DARKEST FLOOR under a held body'}
CASES = ['wide', 'phoneUpright', 'phoneSideways']
# THE MEASURE'S OWN RIDES (the lead's ruling of Dec 7, 2026, 5:54 AM MT): rides made for this measure, no judged view and
# no ride of the gate; the record holds each by its sum, so a ride made anew is red in the test until measured again
OWN_RIDES = 'src/world/bodies/dev/rides'


def lum(a):
    c = a.astype(np.float64) / 255.0
    lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return lin @ np.array([0.2126, 0.7152, 0.0722])


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def of_tree(commit, path):
    """Whether `path` is a file of `commit` and the file on disk is that file, byte for byte (git's own sum of each)."""
    held = subprocess.run(['git', 'rev-parse', '--verify', '-q', f'{commit}:{path}'], cwd=ROOT, capture_output=True, text=True)
    here = subprocess.run(['git', 'hash-object', path], cwd=ROOT, capture_output=True, text=True)
    return held.returncode == 0 and here.returncode == 0 and held.stdout.strip() == here.stdout.strip()


def main():
    said = json.load(open(os.path.join(OUT, 'PHIAL.json')))
    M = {'tree': said['tree'], 'into': said['into'], 'browser': said['browser'], 'drawing': said['drawing'], 'page': said['page'], 'picturesTimed': said['picturesTimed'],
         'sources': {f: sha(os.path.join(ROOT, f)) for f in SOURCES}, 'cutL': CUT_L, 'cases': {},
         # the cases the stored rides of this tree do not give (ice-phial.mjs says each: no ride of that window touches a Phial)
         'notHad': said.get('notHad', {})}
    M['ownRides'] = {}
    for f in sorted(os.listdir(os.path.join(ROOT, OWN_RIDES))):
        if f.endswith('.json'):
            M['ownRides'][f'{OWN_RIDES}/{f}'] = {'sha256': sha(os.path.join(ROOT, OWN_RIDES, f)), 'bytes': os.path.getsize(os.path.join(ROOT, OWN_RIDES, f))}
    # THE HEAVIEST REAL CASE NOW, AND THE HEAVIEST EVER MEASURED (the lead's rulings of Dec 7, 2026, 4:54 AM MT, clause 2,
    # and 11:53 AM MT): the first is of this run (madeAnew: it is a case of this run's PHIAL.json) and of this tree
    # (ofThisTree: its ride is a file of the commit the run was made on, asked of git, and the sum of that file there is
    # the sum of the file played); the second is a kept copy of an older record (phial-heaviest.json), said as not made
    # anew and not of this tree
    ever = json.load(open(os.path.join(HERE, 'phial-heaviest.json')))
    real = {n: c for n, c in said['cases'].items() if n in CASES}
    top = max(real, key=lambda n: real[n]['held']['inView'])
    M['heaviest'] = {
        'now': {'madeAnew': top in said['cases'], 'ofThisTree': of_tree(said['tree'][:40], real[top]['ride']), 'case': top, 'window': real[top]['window'],
                'heldInView': real[top]['held']['inView'], 'inView': real[top]['inView'], 'ride': real[top]['ride'], 'freeze': real[top]['freeze']},
        'everMeasured': {'madeAnew': False, 'ofThisTree': False, 'heldInView': ever['case']['held']['inView'], 'inView': ever['case']['inView'], 'window': ever['case']['window'],
                         'ride': ever['case']['ride'], 'freeze': ever['case']['freeze'], 'recordTree': ever['recordTree'], 'from': ever['from'], 'statedByTheLead': ever['statedByTheLead']},
    }
    M['heaviest']['weakerThanEverMeasured'] = M['heaviest']['now']['heldInView'] < M['heaviest']['everMeasured']['heldInView']
    # BY WHICH COUNT (the lead's ruling of Dec 7, 2026, 12:39 PM MT): the heaviest case is the heaviest by the bodies held
    # IN VIEW, as the heaviest ever measured is counted; the real case that holds the most IN ALL is named beside it
    # with both its counts (a Freeze holds bodies a little outside the view too)
    M['heaviest']['countedBy'] = 'held in view'
    all_top = max(real, key=lambda n: real[n]['held']['all'])
    M['heaviest']['mostHeldInAll'] = {'case': all_top, 'window': real[all_top]['window'], 'heldInAll': real[all_top]['held']['all'], 'heldInView': real[all_top]['held']['inView'],
                                      'inView': real[all_top]['inView'], 'ride': real[all_top]['ride']}
    heaviest_line = (f"THE HEAVIEST REAL FREEZE OF THIS TREE'S RIDES, counted by the bodies held IN VIEW, holds {M['heaviest']['now']['heldInView']} ({S.WINDOWS[real[top]['window']]})"
                     + ('' if all_top == top else f"; the {S.WINDOWS[real[all_top]['window']]}'s holds more IN ALL ({real[all_top]['held']['all']}) and {'fewer' if real[all_top]['held']['inView'] < real[top]['held']['inView'] else 'as many'} in view ({real[all_top]['held']['inView']})")
                     + f". THE HEAVIEST EVER MEASURED held {M['heaviest']['everMeasured']['heldInView']} in view "
                     f"({S.WINDOWS[ever['case']['window']]}; {ever['case']['freeze']}), on an older data set: NOT made anew, NOT a figure of this tree. "
                     + ('This measure is WEAKER than it was: its heaviest case here is not the worst of the game.' if M['heaviest']['weakerThanEverMeasured'] else 'This tree holds a case as heavy.'))
    os.makedirs(PROOF, exist_ok=True)
    for f in os.listdir(PROOF):
        if f.startswith(STEM):
            os.remove(os.path.join(PROOF, f))
    sheets = []
    for name, c in said['cases'].items():
        rec = {k: c[k] for k in ('window', 'width', 'height', 'ride', 'seed', 'capRow', 'step', 'into', 'tick', 'freeze', 'pxPerL', 'enemies', 'inView', 'drawCalls', 'timeMs')}
        rec['held'] = {k: c['held'][k] for k in ('all', 'inView', 'bakedInView')}
        M['cases'][name] = rec
        if name not in CASES:
            continue
        pics = {}
        for what in list(WAYS) + ['built', 'floor']:
            st = c['stills'][what]
            path = os.path.join(ROOT, st['file'])
            if sha(path) != st['sha256']:
                sys.exit(f"STOPPED: {st['file']} is not the still the facts name")
            pics[what] = np.asarray(Image.open(path).convert('RGB'))
        rec['stills'] = {what: {'sha256': c['stills'][what]['sha256'], 'addedPictures': c['stills'][what]['addedPictures'], 'drawCalls': c['stills'][what]['drawCalls']} for what in pics}
        # where the game's own picture is not the colour alone: its held bodies over a danger mark
        rec['builtNotTintPx'] = int((np.abs(pics['built'].astype(np.int16) - pics['tint'].astype(np.int16)).max(axis=2) > 0).sum())
        H, W = pics['floor'].shape[:2]
        k = c['pxPerL']
        side, foot = round(CUT_L * k), round(FOOT_L * k)
        floor_l = lum(pics['floor'])
        found = []
        for b in c['held']['bodies']:
            if not (b['baked'] and b['inView']):
                continue
            x0, y0 = round(b['px'] - side / 2), round(b['py'] - UP_L * k - side / 2)
            if x0 < 0 or y0 < 0 or x0 + side > W or y0 + side > H:
                continue
            # a body the level hides (under an effect's light, behind its neighbours) shows nothing of its veil: its cut
            # must change in SEEN of the pixels of the body's own square between the colour alone and the fifth way
            bx, by = x0 + (side - foot) // 2, y0 + (side - foot) // 2
            if (np.abs(pics['all'][by:by + foot, bx:bx + foot].astype(np.int16) - pics['tint'][by:by + foot, bx:bx + foot].astype(np.int16)).max(axis=2) > 0).mean() < SEEN:
                continue
            fx, fy = round(b['px'] - foot / 2), round(b['py'] - foot / 2)
            found.append((float(floor_l[fy:fy + foot, fx:fx + foot].mean()), b['id'], b, x0, y0))
        if len(found) < 2:
            sys.exit(f'STOPPED: {name}: {len(found)} held bodies of a baked part lie whole inside the still')
        found.sort(key=lambda f: f[:2])
        rows = []
        rec['bodies'] = {}
        for floor, f in (('palest', found[-1]), ('darkest', found[0])):
            _, _, b, x0, y0 = f
            cuts = {w: pics[w][y0:y0 + side, x0:x0 + side] for w in WAYS}
            names = list(WAYS)
            least = None
            for i, a in enumerate(names):
                for bb in names[i + 1:]:
                    d = np.abs(cuts[a].astype(np.int16) - cuts[bb].astype(np.int16)).max(axis=2)
                    if not (d > 0).any():
                        sys.exit(f'STOPPED, no sheet: two cuts set side by side are one picture: {name}, {floor}: {a} and {bb}')
                    least = int((d > 0).sum()) if least is None else min(least, int((d > 0).sum()))
            touched = np.abs(cuts['all'].astype(np.int16) - cuts['tint'].astype(np.int16)).max(axis=2) > 0
            fig = {w: {'luminance': round(float(lum(cuts[w])[touched].mean()), 4), 'blueLessRed': round(float((cuts[w][..., 2].astype(np.float64) - cuts[w][..., 0])[touched].mean()), 2)} for w in WAYS}
            rec['bodies'][floor] = {'id': b['id'], 'look': b['look'], 'form': b['form'], 'part': b['part'], 'floorLuminance': round(f[0], 4), 'cutPx': [x0, y0, side, side], 'pairsLeastPx': least, 'touchedPx': int(touched.sum()), 'figures': fig}
            cells = []
            for w in WAYS:
                im = Image.fromarray(cuts[w])
                words = f"{WAYS[w]}. In the {int(touched.sum())} px the added lay changes: luminance {fig[w]['luminance']:.3f}, blue less red {fig[w]['blueLessRed']:+.1f} of 255"
                cells.append(P.under([P.label(words, colour=S.TITLE, width=im.width * ZOOM), P.beside([P.big(im, ZOOM)])], gap=3))
            small = P.under([P.captioned(Image.fromarray(cuts[w]), '100 percent: ' + w) for w in WAYS], gap=6)
            head = P.label(f"{FLOORS[floor]} ({b['part']}, {b['form']}; the floor under it of luminance {f[0]:.3f}; {len(found)} held bodies of baked parts, each seen in its cut, were searched): the three ways at 100 percent in a column, then each at 300 percent", width=small.width + len(cells) * (side * ZOOM + P.PAD))
            rows.append(P.under([head, P.beside([small] + cells)], gap=3))
        t = c['timeMs']
        d = c['drawCalls']
        # THE STAND-INS AT A WINDOW'S CAP (O1216): this window's own; the iPad's, which has no sheet, stands on the computer's
        caps = [x for x in said['cases'].values() if x['freeze'].startswith('A STAND-IN OF THE PAGE') and 'timeMs' in x
                and (x['window'] == c['window'] or (c['window'] == 'wide' and x['window'] == 'ipad'))]
        r = lambda way: f"{t[way]['median']} / {t[way]['ninetyFifth']}"
        o = lambda way: f"{t[way + 'OverTint']['median']:.3f} / {t[way + 'OverTint']['ninetyFifth']:.3f}"
        lines = [
            f"A REAL LEVEL WITH A FREEZE (the lead's order of Dec 6, 2026, 8:18 AM MT): land 1's own level as the game draws it (its painted floor, marks, effects, knight and bodies; the page of the bodies plays a stored ride of the repo step for step). THE FREEZE IS THE RULES' OWN: {c['freeze']}; drawn at step {c['step']}, {c['into']} steps into it{'' if c['into'] >= said['into'] else ' (the level ends on this Freeze: the ice has not grown whole)'}, of {c['ride']} (seed {c['seed']}), {S.WINDOWS[c['window']]} {c['width']}x{c['height']}, {k:.2f} px a L; {c['held']['inView']} bodies held in view ({c['held']['bakedInView']} of baked parts) of {c['inView']} in view.",
            "THE THREE WAYS differ in ONE picture a held baked body: " + '; '.join(f'{w.upper()}: {WAYS[w]}' for w in WAYS) + ". ALL and SHAPE are the page's levers on the same tick (dev.ts, veilWay). THE GAME of this tree (src/world/bodies/regular.ts) lays the added picture OVER A DANGER MARK ALONE, by the measure below: clear of a mark it is the colour alone" + (f" (its own still of this tick differs from the colour alone in {rec['builtNotTintPx']} px)." if rec['builtNotTintPx'] else " (its own still of this tick is the colour alone's, pixel for pixel: no held body stands over a mark)."),
            f"MEASURED, THE DRAW CALLS of one picture of this tick: the colour alone {d['tint']['draws']}; the fifth way on every held body {d['all']['draws']} ({d['all']['frost']} added pictures); the trial {d['shape']['draws']}; the game as built {d['built']['draws']} ({d['built']['frost']} added pictures), with no wrap of the page {d['game']['draws']}.",
            f"MEASURED, THE TIME of one picture ({said['picturesTimed']} pictures a way, the ways in turns of ten, each timed from outside the page; {said['drawing']}, {said['page']}; A SOFTWARE DRAWING: on a phone's own chip UNKNOWN): median / 95th ms: the colour alone {r('tint')}; the fifth way on every held body {r('all')} ({o('all')} of the colour alone); the trial {r('shape')} ({o('shape')}); the game as built {r('built')} ({o('built')}), with no wrap {r('game')}."
            + ' NO STORED RIDE GIVES 139 HELD AT ONCE.' + ''.join(f" A STAND-IN OF THE PAGE AT THIS WINDOW'S CAP, {cap['window']} (every living body of the judged ride's fullest view shown frozen in a copy of the state: {cap['held']['inView']} held in view, {cap['held']['bakedInView']} of baked parts; the cap row {cap['capRow']}): draw calls: the colour alone {cap['drawCalls']['tint']['draws']}, the fifth way on every held body {cap['drawCalls']['all']['draws']}, the game as built {cap['drawCalls']['built']['draws']}; median / 95th ms {cap['timeMs']['tint']['median']} / {cap['timeMs']['tint']['ninetyFifth']}, {cap['timeMs']['all']['median']} / {cap['timeMs']['all']['ninetyFifth']} ({cap['timeMs']['allOverTint']['median']:.3f} / {cap['timeMs']['allOverTint']['ninetyFifth']:.3f}) and {cap['timeMs']['built']['median']} / {cap['timeMs']['built']['ninetyFifth']}." for cap in caps),
            f"THE SHEET'S FLOOR is land 1's painted floor as the game draws it. Every two cuts of a row set side by side differ (the script stops where two are one picture). No comparison set holds an approved key of a held crowd: no picture here carries a number of the look.",
            *[f"NOT MADE on this tree, the case {n}: {w}." for n, w in M['notHad'].items()],
            heaviest_line,
            LP.STATUS,
        ]
        sheet = S.legend(P.under(rows, gap=P.GAP // 2), f"ICE OF A FREEZE BY THE STILLWATER PHIAL IN THE REAL LEVEL: the veil of a held body three ways, {S.WINDOWS[c['window']]}, at 100 and 300 percent", lines)
        file = f"{STEM}, {S.WINDOWS[c['window']]}, {S.main_of()} - {sheet.width}x{sheet.height}.jpg"
        size = S.write(sheet, os.path.join(PROOF, file))
        print(f'{file}  {size} bytes')
        rec['sheet'] = file
        sheets.append(file)
    json.dump(M, open(os.path.join(PROOF, 'phial-measures.json'), 'w'), indent=1)
    for name, why in M['notHad'].items():
        print(f'NOT HAD {name}: {why}')
    print(heaviest_line)
    for name, c in M['cases'].items():
        t, d = c['timeMs'], c['drawCalls']
        print(f"MEASURED {name}: {c['held']['inView']} held in view ({c['held']['bakedInView']} baked) of {c['inView']}; draws " + ', '.join(f"{w} {d[w]['draws']}" for w in d) + '; ms median/95th ' + ', '.join(f"{w} {t[w]['median']}/{t[w]['ninetyFifth']}" for w in d) + '; over tint ' + ', '.join(f"{w} {t[w + 'OverTint']['median']}/{t[w + 'OverTint']['ninetyFifth']}" for w in ('built', 'all', 'shape')))


if __name__ == '__main__':
    main()
