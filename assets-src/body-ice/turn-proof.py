#!/usr/bin/env python3
"""THE ICE OVER A MARK, THE MOST HELD BODIES THAT TURN IN ONE TICK: the sheet of the still pair (the lead's ruling of
Dec 4, 2026, 4:12 PM MT, point 3: "the largest count of held bodies whose look changes in one tick on the stored
rides, and one still pair of that tick").

Run, after the measure and the stills:
  node src/world/bodies/dev/ice-turn.mjs                 (the measure: proof/turn-measures.json)
  node src/world/bodies/dev/ice-turn-still.mjs           (the pair: out/work/bodies/iceturn/)
  python3 assets-src/body-ice/turn-proof.py

PROVES before it lays a pixel that the two stills differ, whole and in each crop set side by side, and stops if a
pair is one picture. Writes one sheet into proof/ (JPEG of quality 92) and the pair's facts into turn-measures.json.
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
S, P = LP.S, LP.P
OUT = os.path.join(ROOT, 'out', 'work', 'bodies', 'iceturn')
PROOF = os.path.join(HERE, 'proof')
STEM = 'Dusk Knight - Ice of a Freeze over a danger mark, the tick on which the most held bodies turn on the stored rides, before and after'
# the sheet's own framing, no number of the game: the margin round the bodies that turn (px of the window), a body's
# crop (px about its feet: to a side, upward, downward) and how many times it is enlarged
MARGIN, SIDE, UP, DOWN, TIMES = 220, 70, 100, 40, 4
SLACK = 1e-6   # of the ride's shape against a window's, as src/world/bodies/dev/ice-turn-still.mjs has it


def window_of(ride):
    """The window a stored ride was made in: the one of config/showcase.json whose shape is the ride's own view (as the still's script finds it)."""
    view = json.load(open(os.path.join(ROOT, ride)))['start']['view']
    windows = json.load(open(os.path.join(ROOT, 'config', 'showcase.json')))['windows']
    for name, w in windows.items():
        if abs(w['width'] / w['height'] - view['w'] / view['h']) < SLACK:
            return name
    sys.exit(f'STOPPED: no window of the showcase has the shape of {ride}')


def differ(a, b):
    return int((np.asarray(a, dtype=int) != np.asarray(b, dtype=int)).any(axis=2).sum())


def main():
    M = json.load(open(os.path.join(PROOF, 'turn-measures.json')))
    T = json.load(open(os.path.join(OUT, 'ICE-TURN.json')))
    most = M['mostTurnsInOneTick']
    WIN = S.WINDOWS[T['window']]
    if window_of(most['ride']) != T['window']:
        sys.exit(f"STOPPED: the stills are of the window {T['window']}, the ride of the pair was made in {window_of(most['ride'])}")
    if T['turn'] != most or T['measuresTree'] != M['tree']:
        sys.exit('STOPPED: the stills are of another measure than proof/turn-measures.json')
    stills = {s['what']: s for s in T['stills']}
    ims = {w: Image.open(os.path.join(ROOT, s['file'])).convert('RGB') for w, s in stills.items()}
    whole = differ(ims['before'], ims['after'])
    if whole == 0:
        sys.exit('STOPPED: the two stills are one picture')
    width, height = ims['after'].size
    bodies = {w: {b['id']: b for b in s['bodies'] if b.get('px') is not None} for w, s in stills.items()}
    ids = [i for i in most['at']['bodies'] if i in bodies['before'] and i in bodies['after']]
    if not ids:
        sys.exit('STOPPED: no body that turned was handed to a painter in both stills')
    xs = [bodies[w][i]['px'] for w in bodies for i in ids]
    ys = [bodies[w][i]['py'] for w in bodies for i in ids]
    box = (max(0, round(min(xs)) - MARGIN), max(0, round(min(ys)) - MARGIN), min(width, round(max(xs)) + MARGIN), min(height, round(max(ys)) + MARGIN))
    area = differ(ims['before'].crop(box), ims['after'].crop(box))
    if area == 0:
        sys.exit('STOPPED: the two crops of the window are one picture')
    words = {'before': f"THE TICK BEFORE (tick {stills['before']['tick']})", 'after': f"THE TICK OF THE TURN (tick {stills['after']['tick']})"}
    px = stills['after']['bodies'][0]
    top = P.beside([P.under([P.label(f"{words[w]}: the {WIN} window at 100 percent, {px['pxPerL']:.2f} px a L, zoom {S.number(px['zoom'])}, the part of it round the bodies that turn", colour=S.TITLE, width=box[2] - box[0]), ims[w].crop(box)], gap=3) for w in ('before', 'after')])
    cells, pairs = [], [whole, area]
    for i in ids:
        crop = {}
        for w in ('before', 'after'):
            b = bodies[w][i]
            x, y = round(b['px']), round(b['py'])
            crop[w] = ims[w].crop((x - SIDE, y - UP, x + SIDE, y + DOWN))
        d = differ(crop['before'], crop['after'])
        if d == 0:
            sys.exit(f'STOPPED: body {i}: its two crops are one picture')
        pairs.append(d)
        big = lambda im: im.resize((im.width * TIMES, im.height * TIMES), Image.NEAREST)
        cells.append(P.under([P.label(f"body {i} at {TIMES * 100} percent: before, after", colour=S.TITLE), P.beside([big(crop['before']), big(crop['after'])], gap=4)], gap=3))
    rides = M['rides']
    held = sum(r['heldBodyTicks'] for r in rides)
    plain = sum(r['plainBodyTicks'] for r in rides)
    missile = sum(r['plainByMissileAloneBodyTicks'] for r in rides)
    places = sum(r['plainByPlacesBodyTicks'] for r in rides)
    box_only = sum(r['plainByBoxNotByPlaces'] for r in rides)
    places_only = sum(r['plainByPlacesNotByBox'] for r in rides)
    turns = sum(r['turns'] for r in rides)
    at = most['at']
    # a ride that does not end as stored (the rules' code of the tree is not the code it was stored on), named on the sheet
    fell = [r for r in rides if not r['endsAsStored']]
    # the rides' data set is the tree's own: the loop refuses a ride of another, and the measure lists it as refused
    if M['anyData'] or M['refused'] or 'no uncommitted file' not in M['tree']:
        sys.exit("STOPPED: the measure is not of the stored rides on a clean tree (another data set, a ride refused, or an uncommitted file)")
    if any(r['ride'] == most['ride'] for r in fell):
        sys.exit('STOPPED: the ride of the pair does not end as stored')
    short = '' if not fell else ' NOT AS STORED TO ITS END: ' + ', '.join(f"{os.path.basename(r['ride'])[:-5]} ({r['heldBodyTicks']} held body ticks in it)" for r in fell) + ": the rules' code of this round is not the code that ride was stored on; the ride of the pair ends as stored."
    # BY WINDOW (row O1242: the iPad and the two phones on the turn's sheet): the turns of the rides made in each window; a window
    # with no turn on any stored ride has no pair to show, and the sheet says so
    wins = {}
    for r in rides:
        w = wins.setdefault(window_of(r['ride']), {'rides': 0, 'held': 0, 'plain': 0, 'turns': 0, 'most': 0})
        w['rides'] += 1; w['held'] += r['heldBodyTicks']; w['plain'] += r['plainBodyTicks']; w['turns'] += r['turns']; w['most'] = max(w['most'], r['mostTurns'])
    outside = [r for r in rides if r['heldNotPainted']]
    if any('/la1-' in r['ride'] for r in outside):
        sys.exit(f"STOPPED: a ride of land 1 holds a held body no painter of this folder paints: {[r['ride'] for r in outside]}")
    not_painted = 'NOT IN THE MEASURE: ' + ('; '.join(f"{r['ride']}: {r['heldNotPainted']:,} held body ticks of bodies no painter of this folder paints (another land's)" for r in outside) if outside else 'nothing: every held body of every ride is painted by a painter of this folder') + '.'
    by_window = 'BY THE WINDOW A RIDE WAS MADE IN: ' + '; '.join(f"{S.WINDOWS[n]} {w['rides']} rides, {w['held']:,} held body ticks, {w['plain']:,} over a mark, {w['turns']} turns, the most in a tick {w['most']}" for n, w in ((n, wins[n]) for n in S.WINDOWS if n in wins)) + '. A STORED RIDE IS PLAYED IN ITS OWN WINDOW ONLY: where a window holds 0 turns there is no pair to show in it, and this sheet shows the one pair of the most turns.'
    lines = [
        "THE ORDER (the lead's ruling of Dec 4, 2026, 4:12 PM MT, point 3): \"the largest count of held bodies whose look changes in one tick on the stored rides, and one still pair of that tick; if a whole pack turns pale in one tick at a mark's first tick, name it to me with the pair before the hand-in\". The look: over a live danger mark a held body wears NO cluster, the row before its feet at a half and its wash at the whole strength; clear of every mark the cluster and the wash at half. The switch is at once both ways.",
        f"MEASURED, headless, on the {len(rides)} stored rides (replays/ and judged/, each played on the real loop as stored and ending as stored: {sum(1 for r in rides if r['endsAsStored'])} of {len(rides)}), every held body that a painter of this folder paints, painted by it into a sink that answers markOver (a box of the ground against the marks' paint) and inMark as the scene's own sink does (src/scenes/level/view.ts): {held:,} held body ticks, of them {plain:,} with the ice over a mark; a body held on two ticks running whose look is not the same on both: {turns} in all the rides. THE MOST IN ONE TICK: {most['count']} of the {at['held']} held on that tick ({most['ride']}, tick {at['tick']}: {at['toPlain']} to the pale look, {at['back']} back; marks first listed on that tick: {at['marksFirstListedOnThisTick']}). NO WHOLE PACK TURNS IN ONE TICK on these rides. By ride, the most in a tick: {'; '.join(f"{os.path.basename(r['ride'])[:-5]} {r['mostTurns']} (most held on a tick {r['heldMost']})" for r in rides)}.",
        f"THE FALLBACK BESIDE IT (a sink with inMark alone, 12 places a body: the game before the scene's markOver): the same bodies on the same ticks, {places:,} with the ice over a mark; pale by the box and not by places {box_only}, by places and not by the box {places_only}. THE FALLBACK'S KNOWN FAULT (the ice pale by a drawn missile alone, no mark under it): {missile} held body ticks on these rides; by the box a missile changes no look (the script stops on one).",
        f"TOP ROW: left the tick before, right the tick of the turn, the same part of the {WIN} window at 100 percent. BOTTOM ROW: each body that turned, before and after, enlarged without smoothing.",
        "BUILT: the lay BOTH and the switch over a mark (src/world/bodies/ice.ts), asked of the scene's own markOver (src/scenes/level/view.ts, its sink); the stills are the real level the ride was stored in, the game's own painted floor and marks, this folder's painters, the scene's own sink, the ride as stored. NOT BUILT on this page: the knight and the weapons' effects are the scene's stand-ins (their painters are not this folder's).",
        f"THE DATA SET: the stored rides are of this tree's own data set ({M['dataSet'][:12]}), replays/ and judged/ as the tree named below holds them: nothing is laid over the tree, and the loop plays each ride as stored. The code that draws and the rules' code are the tree's." + short,
        by_window,
        not_painted,
        f"MEASURED: the two stills differ in {whole:,} px of the window, in {area:,} px of the part shown, and each body's pair differs (least {min(pairs[2:]):,} px).",
        LP.STATUS,
    ]
    os.makedirs(PROOF, exist_ok=True)
    for f in os.listdir(PROOF):
        if f.startswith(STEM):
            os.remove(os.path.join(PROOF, f))
    sheet = S.legend(P.under([top, P.beside(cells)], gap=P.GAP // 2), f"ICE OF A FREEZE OVER A DANGER MARK: the tick on which the most held bodies turn on the stored rides, before and after, {WIN} window", lines)
    file = f'{STEM}, {WIN} at 100 percent, {S.main_of()} - {sheet.width}x{sheet.height}.jpg'
    size = S.write(sheet, os.path.join(PROOF, file))
    print(f'{file}  {size} bytes')
    M['pair'] = {'sheet': file, 'stills': [{k: s[k] for k in ('what', 'tick', 'steps', 'held', 'sha256')} for s in T['stills']], 'byWindow': wins, 'differPx': {'window': whole, 'partShown': area, 'bodies': pairs[2:]}, 'window': T['window'], 'browser': T['browser'], 'drawing': T['drawing'], 'sheetTree': S.tree()}
    json.dump(M, open(os.path.join(PROOF, 'turn-measures.json'), 'w'), indent=1)
    print(f"MEASURED: the stills differ in {whole} px; the part shown in {area}; the bodies' pairs in {pairs[2:]}")


if __name__ == '__main__':
    main()
