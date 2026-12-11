#!/usr/bin/env python3
"""THE THAW ON A REAL RIDE (the lead's bod162, Dec 9, 2026, 9:12 PM MT: "one sheet of a thaw on a real ride, the
ice as it breaks and falls, in the four windows as your disk allows; name what you did not run"; kit/REQUESTS.md
R211; kit/addenda/025-the-thaw-and-two-rules-for-a-mark.md l.23).

  node src/world/bodies/dev/thaw-ride-still.mjs      (the stills, out/work/bodies/thawride/THAW-RIDE.json)
  python3 assets-src/body-ice/thaw-ride-proof.py
      proves, measures and lays the sheet into proof/, with thaw-ride-measures.json

WHAT THE STILLS ARE (thaw-ride-still.mjs): cuts of the level's own window on the bodies' dev page, a stored ride of
the repo played step for step with the real rules; the hold is the Stillwater Phial's, the thaw the end of that
hold on the tick the rules end it; the item `status`, `thawed` is the scene's own (no item is made by the page).
Each cut is round the place a body stood: `held` (the hold's last picture), `motion-<k>` (tick k of the thaw),
`reduce-<k>` (the same tick with the scene's Reduce Motion on for that picture), `gone-0` (the thaw's first tick
with the item laid by nobody: the ice gone in one picture, as the game drew it before the item was listed).
THE TELLING BEFORE IT (kit/REQUESTS.md R212): `calm` (the hold's last picture before the telling), `tell-<spent>` (the
two ticks of the telling the ice stands widest aside at), `held` (the hold's last picture, the telling's last tick),
each also with Reduce Motion on for the still (`calmreduce`, `tellreduce-<spent>`, `heldreduce`).

THE PROOF, on the stills themselves; the script STOPS and writes no sheet when one fails:
- every still is the file its list names (sha256);
- THE SCENE LISTS THE ITEM AND THE PAINTER LAYS IT: on every tick of the thaw the page counted an item handed to the
  painter, and pictures laid of it on the thaw's first tick, with motion and under Reduce Motion; on the first
  picture after the thaw no item is handed;
- THE ICE BREAKS, IT DOES NOT VANISH: the thaw's first tick differs from the hold's last picture and from the same
  tick with the item laid by nobody, with motion and under Reduce Motion; the two ways differ from each other;
- THE TELLING IS IN THE LEVEL: on the calm tick the still with motion and the still under Reduce Motion are ONE
  picture; on each tick of the telling shown they differ (same tick, same rules: the telling alone differs);
- every two stills set side by side in a row differ pixel for pixel (differ.py);
- the stills of one body are of one size.
No number of the game is typed here: the thaw's ticks, the ride, its step and the bodies are the run's.
"""
import hashlib, importlib.util, io, json, os, sys
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'body-common'))
import sheet as S
import differ as D


def module(name, file):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, file))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


P = module('painted_proof', 'painted-proof.py')

PROOF = os.path.join(HERE, 'proof')
SAID = 'out/work/bodies/thawride/THAW-RIDE.json'
STEM = "Dusk Knight - Thaw of a Phial's hold on a stored ride of the real level, the ice as it breaks and falls, tick by tick, with motion and under Reduce Motion"
# the sheet's own: how many ticks of the thaw a row with motion sets between its first and the picture after it, and a row under Reduce Motion
SHOWN, SHOWN_REDUCE, SHOWN_BIG = 5, 2, 3
ORDER = ('wide', 'ipad', 'phoneUpright', 'phoneSideways')


def spread(life, n):
    """n ticks of 1..life-1, evenly, the last tick of the thaw among them."""
    inner = list(range(1, life))
    if len(inner) <= n:
        return inner
    return sorted({inner[round(i * (len(inner) - 1) / (n - 1))] for i in range(n)})


def main():
    said = json.load(open(os.path.join(ROOT, SAID)))
    # ONE SHEET A CALL: of every window of the run, or of the windows named (`thaw-ride-proof.py wide`): the four
    # windows on one sheet are over the limit of a proof's bytes (sheet.py, LIMIT), so each window has a sheet of its own
    # A window whose two bodies on one sheet are over the limit too has a sheet a body (`thaw-ride-proof.py ipad/1`,
    # `ipad/2`: the first or the second body of the run's two).
    asked = sys.argv[1].split(',') if len(sys.argv) > 1 else list(ORDER)
    only = {w.split('/')[0]: int(w.split('/')[1]) for w in asked if '/' in w}
    asked = [w.split('/')[0] for w in asked]
    cases = [n for n in ORDER if n in said['cases'] and n in asked]
    if not cases:
        sys.exit('STOPPED: the run holds no case')

    def pic(cut):
        raw = open(os.path.join(ROOT, cut['file']), 'rb').read()
        if hashlib.sha256(raw).hexdigest() != cut['sha256']:
            sys.exit(f"STOPPED: {cut['file']} is not the still its list names")
        return Image.open(io.BytesIO(raw)).convert('RGB')

    measures = {'tree': S.tree(), 'runTree': said['tree'], 'main': S.main_of(), 'browser': said['browser'], 'drawing': said['drawing'], 'notHad': said['notHad'], 'cases': {}}
    pairs = 0
    ones = 0
    parts = []
    for name in cases:
        c = said['cases'][name]
        life, ticks = c['thaw']['ticks'], c['ticks']
        what = S.WINDOWS[name]
        # THE SCENE LISTS THE ITEM AND THE PAINTER LAYS IT
        for t in ticks[:life]:
            if not (t['listed'] >= 1 and t['reduceListed'] >= 1):
                sys.exit(f"STOPPED, no sheet written: {what}: tick {t['k']} of the thaw: no item `thawed` was handed to the painter ({t['listed']} with motion, {t['reduceListed']} under Reduce Motion)")
        if not (ticks[0]['pictures'] + ticks[0]['shapes'] > 0 and ticks[0]['reducePictures'] + ticks[0]['reduceShapes'] > 0):
            sys.exit(f"STOPPED, no sheet written: {what}: the painter laid nothing of the thaw on its first tick")
        if ticks[life]['listed'] != 0 or ticks[life]['reduceListed'] != 0:
            sys.exit(f"STOPPED, no sheet written: {what}: an item `thawed` is still handed on the first picture after the thaw ({ticks[life]['listed']})")
        m = measures['cases'][name] = {
            'window': c['window'], 'width': c['width'], 'height': c['height'], 'ride': c['ride'], 'foundBy': c.get('foundBy'), 'seed': c['seed'], 'pxPerL': c['pxPerL'], 'touch': c['touch'], 'thaw': c['thaw'], 'heldBack': c['heldBack'],
            'listed': [t['listed'] for t in ticks], 'pictures': [t['pictures'] for t in ticks], 'shapes': [t['shapes'] for t in ticks],
            'reduceListed': [t['reduceListed'] for t in ticks], 'reducePictures': [t['reducePictures'] for t in ticks], 'reduceShapes': [t['reduceShapes'] for t in ticks], 'spots': [],
        }
        shown, shown_reduce = spread(life, SHOWN), spread(life, SHOWN_REDUCE)
        parts.append((
            f"{what.upper()} ({c['width']}x{c['height']}, {c['pxPerL']:.2f} px a L, every cut at 100 percent): the stored ride {c['ride']} (seed {c['seed']}). The Phial is touched at step {c['touch']['step']}: {c['touch']['heldInView']} bodies held in view. "
            f"THE THAW'S TICK is tick {c['thaw']['tick']} of the rules: {c['thaw']['heldInViewUntilIt']} bodies in view are held until it, {c['thaw']['liveInViewThroughIt']} of them live and stay in view through its {life} ticks. "
            f"Items `thawed` the scene handed the painter, tick by tick: {' '.join(str(t['listed']) for t in ticks)}; pictures it laid: {' '.join(str(t['pictures']) for t in ticks)}; under Reduce Motion: {' '.join(str(t['reducePictures']) for t in ticks)}.",
            20, S.TITLE, None))
        for i, s in enumerate(c['spots']):
            if name in only and i != only[name] - 1:
                continue
            cuts = {k: pic(v) for k, v in s['cuts'].items()}
            if len({im.size for im in cuts.values()}) != 1:
                sys.exit(f'STOPPED: {what}, body {s["id"]}: the stills are not of one size')
            who = f"{what}, body {s['id']}"
            # THE ICE BREAKS, IT DOES NOT VANISH
            D.must_differ(cuts['held'], cuts['motion-0'], f"{who}: the hold's last picture and the thaw's first tick")
            D.must_differ(cuts['gone-0'], cuts['motion-0'], f"{who}: the thaw's first tick with the item laid by nobody and as the game lays it")
            D.must_differ(cuts['held'], cuts['reduce-0'], f"{who}: the hold's last picture and the thaw's first tick under Reduce Motion")
            D.must_differ(cuts['gone-0'], cuts['reduce-0'], f"{who}: the thaw's first tick with the item laid by nobody and under Reduce Motion")
            D.must_differ(cuts['motion-0'], cuts['reduce-0'], f"{who}: the thaw's first tick with motion and under Reduce Motion")
            pairs += 5
            row = ['held', 'gone-0', 'motion-0', *[f'motion-{k}' for k in shown], f'motion-{life}']
            calm = ['held', 'reduce-0', *[f'reduce-{k}' for k in shown_reduce], f'reduce-{life}']
            # the row set larger: the hold's last picture, the tick as it was before, the thaw's first tick and two ticks on
            near = ['held', 'gone-0', 'motion-0', *[f'motion-{k}' for k in shown[:SHOWN_BIG]]]
            for line in (row, calm):
                for a, b in zip(line, line[1:]):
                    D.must_differ(cuts[a], cuts[b], f'{who}: {a} and {b}')
                    pairs += 1
            # THE TELLING IS IN THE LEVEL
            telling = c.get('telling') or {}
            tells = [t['what'] for t in telling.get('cuts', []) if t['what'] != 'calm']
            told = {}
            if tells:
                same = D.measure(cuts['calm'], cuts['calmreduce'])
                if same[0] != 0:
                    sys.exit(f'STOPPED, no sheet written: {who}: the calm tick of the hold differs with motion and under Reduce Motion by {same[0]} pixels: something but the telling reads the option')
                for k in (*tells, 'held'):
                    r = k.replace('tell', 'tellreduce') if k != 'held' else 'heldreduce'
                    D.must_differ(cuts[k], cuts[r], f'{who}: {k} with motion and under Reduce Motion')
                    told[k] = D.measure(cuts[k], cuts[r])[0]
                    pairs += 1
                line = ['calm', *tells, 'held']
                for a, b in zip(line, line[1:]):
                    D.must_differ(cuts[a], cuts[b], f'{who}: {a} and {b}')
                    pairs += 1
                D.must_differ(cuts['calm'], cuts['heldreduce'], f'{who}: calm and the last tick under Reduce Motion')
                pairs += 1
                ones += 1
            after = D.measure(cuts[f'motion-{life}'], cuts[f'reduce-{life}'])
            ice = {k: D.measure(cuts['gone-0'], cuts[k]) for k in ('motion-0', 'reduce-0')}
            m['spots'].append({'id': s['id'], 'look': s['look'], 'form': s['form'], 'part': s['part'], 'baked': s['baked'], 'neighbours': s['neighbours'], 'cut': list(cuts['held'].size),
                               'telling': {'cuts': telling.get('cuts'), 'calmWithMotionAndUnderReduceMotionDifferPx': 0, 'withMotionAndUnderReduceMotionDifferPx': told} if tells else {'notHad': telling.get('notHad')},
                               'thawOverNothingPx': {k: {'pixels': v[0], 'pixelsSeen': v[1]} for k, v in ice.items()}, 'afterWithMotionAndUnderReduceMotionDifferPx': after[0]})

            def word(k):
                if k == 'held':
                    return "THE HOLD'S LAST PICTURE"
                if k == 'gone-0':
                    return 'BEFORE R211: the next tick, the ice gone at once'
                way, n = k.split('-')
                n = int(n)
                if n == life:
                    return 'the first picture after the thaw'
                return ("THE THAW'S FIRST TICK" if n == 0 else f'tick {n} of the thaw') + (', Reduce Motion' if way == 'reduce' else '')

            kind = (f"OF THE BODIES FOLLOWED THE ONE WITH THE MOST NEIGHBOURS: {s['neighbours']} others that thaw on the same tick stand near" if i == 0
                    else f"THE ONE WITH THE FEWEST: {s['neighbours']} such neighbours")
            parts.append((
                f"body {s['id']} of the ride ({s['look']}, {s['form']}; part {s['part']}). {kind}. WITH MOTION, each cut at 100 percent, on the place the body stood: the ice breaks on the first tick and its pieces fall there while the body walks on.",
                P.SMALL, S.TITLE, P.beside([P.captioned(cuts[k], word(k)) for k in row])))
            if i == 0:
                parts.append((
                    f"the first pictures of that row of body {s['id']} at {P.ZOOM}00 percent, nearest pixel (the game draws it at the size of the row above).",
                    P.SMALL, S.TITLE, P.beside([P.captioned(P.big(cuts[k]), word(k)) for k in near])))
            if i == 0 and tells:
                spent = {t['what']: t['spent'] for t in telling['cuts'] if t['what'] != 'calm'}
                names = {'calm': 'THE HOLD, CALM: the last tick before the telling', 'held': "THE HOLD'S LAST PICTURE: the telling's last tick", 'heldreduce': 'the last tick, Reduce Motion: the ice thinned, not moved'}
                for k in tells:
                    names[k] = f"tick {spent[k] + 1} of the telling's {telling['ticks']}: the ice aside"
                    names[k.replace('tell', 'tellreduce')] = 'the same tick, Reduce Motion'
                line = ['calm', *tells, 'held', tells[-1].replace('tell', 'tellreduce'), 'heldreduce']
                parts.append((
                    f"body {s['id']} BEFORE THE THAW: A LONG HOLD TELLS ITS END (R212, in the level now), at {P.ZOOM}00 percent, nearest pixel. In the hold's last {telling['ticks']} ticks the ice trembles sideways as one piece, from nothing to its widest, and the body in it stands. Under Reduce Motion nothing moves: the ice thins.",
                    P.SMALL, S.TITLE, P.beside([P.captioned(P.big(cuts[k]), names[k]) for k in line])))
            if i == 0:
                parts.append((
                    f"body {s['id']} UNDER REDUCE MOTION (the scene's option on for the still), at 100 percent: nothing falls; the ice that stood before the body thins where it stood and is gone.",
                    P.SMALL, S.TITLE, P.beside([P.captioned(cuts[k], word(k)) for k in calm])))
    measures['pairs'] = pairs
    measures['calmPairsOnePicture'] = ones
    print(f'MEASURED {pairs} pairs of stills: each two differ')

    main_word = S.main_of()
    not_had = ' '.join(f"{S.WINDOWS[n].upper()}: NOT HAD: {why}." for n, why in said['notHad'].items())
    common = [
        "WHAT IS SHOWN: the end of a hold of ice on LIVING bodies in the real level (kit/addenda/025-the-thaw-and-two-rules-for-a-mark.md l.23: \"The ice never leaves a living body in one frame: it breaks and falls away\"). The hold is the rules' own: the Stillwater Phial touched in a stored ride of the repo, "
        "played step for step on the bodies' dev page with the game's own painted floor, marks, effects, knight and bodies. The thaw is the end of that hold on the tick the rules end it. Each cut is of the level's window at 100 percent, round the place one body STOOD; the camera follows the knight, the cut follows the ground.",
        "BUILT, AND NOW IN THE LEVEL: the scene lists one item `status`, `thawed` after a living body whose hold is over (kit/REQUESTS.md R211, the scene builder's head 61656132, merged under this tree) and the bodies' painter of that look lays it (src/world/bodies/ice.ts, thawMarkOf; index.ts): "
        "the fallen pieces of the part assets-src/body-ice, where the ice stood. The second cut of each row with motion is the same tick with that item laid by nobody: what a player saw before, the ice gone in one picture. Under Reduce Motion the scene's item wears the bit and the painter lays its plain fade.",
        "THE PIECES are those of the hold and its two fallen pieces (assets-src/body-ice, cut from the tool's second take; a generated WORKING picture, NOT APPROVED: Brandon has not seen it). No take was made for this sheet.",
        f"MEASURED before the sheet was written: on every tick of every thaw shown the page counted an item handed to the painter and none on the first picture after it; {pairs} pairs of stills each differ pixel for pixel (the hold's last picture, the tick with the item laid by nobody, the thaw's first tick with motion and under Reduce Motion, each against the others; neighbours of a row; a tick of the telling with motion and under Reduce Motion), and on {ones} calm ticks of a hold the still with motion and the still under Reduce Motion are one picture. "
        f"The bodies were chosen by the rules alone: of those held in view until the thaw's tick that live and stay in view through it, the one with the most such neighbours and the one with the fewest. Made on {main_word} with the scene builder's head merged under. {not_had}",
        "NOT RUN, NOT SEEN: the thaw as motion (no film; stills alone); the app's own window (these are the dev page's cuts of the level's scene, not a capture of the built site); a thaw over a danger mark, of an elite, of a giant or a lord; a hold of an ordinary Freeze by a weapon (the Phial's alone); sound. The frame time of a thaw is not measured on the ride.",
        "__FAULTS__",
        "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.",
    ]
    os.makedirs(os.path.join(ROOT, 'out', 'work', 'bodies'), exist_ok=True)
    # the words of a row are as wide as the widest row of stills
    wide = max(r.width for _, _, _, r in parts if r is not None)
    laid = []
    for text, size, colour, r in parts:
        words = P.label(text, size=size, colour=colour, width=wide)
        laid.append(words if r is None else P.under([words, r], gap=4))
    body = P.under(laid, gap=P.GAP // 2)
    faults = os.path.join(HERE, 'thaw-ride-faults.txt')
    if not os.path.exists(faults):
        body.save(os.path.join(ROOT, 'out', 'work', 'bodies', 'thaw-ride-look.png'))
        json.dump(measures, open(os.path.join(ROOT, 'out', 'work', 'bodies', 'thaw-ride-measures.json'), 'w'), indent=1)
        sys.exit(f'STOPPED before the sheet: {faults} is not written: what a fresh eye faults is said on the sheet, after a look at out/work/bodies/thaw-ride-look.png')
    common[common.index('__FAULTS__')] = ' '.join(open(faults).read().split())
    os.makedirs(PROOF, exist_ok=True)
    windows = ', '.join(S.WINDOWS[n] + (f" (body {only[n]} of {len(said['cases'][n]['spots'])})" if n in only else '') for n in cases)
    for f in os.listdir(PROOF):
        if f.startswith(f'{STEM}, {windows}, '):
            os.remove(os.path.join(PROOF, f))
    sheet = S.legend(body, "THE THAW OF A PHIAL'S HOLD ON A STORED RIDE OF THE REAL LEVEL: the ice breaks and falls where it stood, tick by tick (R211; a WORKING picture)", common)
    name = f"{STEM}, {windows}, {main_word} - {sheet.width}x{sheet.height}.jpg"
    size = S.write(sheet, os.path.join(PROOF, name))
    print(f'{name}  {size} bytes')
    # one record of the run: the windows (and the bodies) of an earlier call on the same run stay in it
    record = os.path.join(PROOF, 'thaw-ride-measures.json')
    key = ', '.join(n + (f'/{only[n]}' if n in only else '') for n in cases)
    if os.path.exists(record):
        was = json.load(open(record))
        if was.get('runTree') == measures['runTree'] and was.get('main') == measures['main']:
            kept = {k: v for k, v in was.get('byWindow', {}).items() if k != key}
            for k in ('pairs', 'calmPairsOnePicture'):
                measures[k] += sum(v.get(k, 0) for v in kept.values())
            for n, c in was['cases'].items():
                if n not in measures['cases']:
                    measures['cases'][n] = c
                elif n in only:
                    mine = {x['id'] for x in measures['cases'][n]['spots']}
                    measures['cases'][n]['spots'] = [x for x in c['spots'] if x['id'] not in mine] + measures['cases'][n]['spots']
            measures['byWindow'] = kept
    measures.setdefault('byWindow', {})[key] = {'pairs': pairs, 'calmPairsOnePicture': ones, 'sheet': name, 'bytes': size}
    json.dump(measures, open(record, 'w'), indent=1)


if __name__ == '__main__':
    main()
