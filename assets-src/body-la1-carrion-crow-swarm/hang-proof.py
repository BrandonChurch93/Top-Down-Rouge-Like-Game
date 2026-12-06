#!/usr/bin/env python3
"""THE TWO HANGS OF A SWEEP'S BIRD AT PLAY, the same tick and the same cut of the game's own window side by side,
with what the outline's judge measured of each (the lead's ruling of Dec 4, 2026, 2:47 PM MT, THE OUTLINE: "A body
that falls under its gate on a floor of its own land is not packed before the lead has looked; it is mended at
that floor or that body").

Run: node src/world/bodies/dev/crow-still.mjs --seed <seed> --level <the level> --still <the sweeps> --out <a>
     (the hang of src/world/bodies/clip.ts, LEVEL_HANG, changed; the same call) --out <b>
     MAIN=<short sha> [MAIN_A=<the main of the first ride, where it is another>] A=<a>/SWEEPS.json B=<b>/SWEEPS.json JUDGE_A=<the judge's file of a> JUDGE_B=<of b> \
       python3 assets-src/body-la1-carrion-crow-swarm/hang-proof.py

EVERY PICTURE IS THE GAME'S OWN WINDOW: the stills of crow-still.mjs of two rides of the same level by the same
seed that differ in the hang alone. The script holds the two rides to each other (the same sweeps, formed at the
same ticks, of the same bodies at the same places: a hang is the painter's and changes no rule) and STOPS where
they part; it cuts both at the same box and lays nothing on them; before the sheet is written each pair is PROVEN
to differ (body-common/differ.py). The hangs' names are the stills' own (SWEEPS.json, `hang`: the words of
clip.ts's line); the judge's numbers are read from the judge's two files and typed nowhere. SHOWN, ROOM, MOST and
ZOOM are the sheet's own layout.
"""
import importlib.util, json, os, sys
from PIL import Image, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
import sheet as S    # noqa: E402
import differ        # noqa: E402

spec = importlib.util.spec_from_file_location('sweep_play_proof', os.path.join(HERE, 'sweep-play-proof.py'))
P = importlib.util.module_from_spec(spec)
spec.loader.exec_module(P)

BODY = 'body-la1-carrion-crow-swarm.regular'
MOST = (560, 400)    # the most of a cut at 100 percent
ROOM = 1.2           # the floor shown round the birds, in drawn lengths
ZOOM = 3


def need(name):
    return os.environ.get(name) or sys.exit(f'{name}=<its file> is asked')


def judged(path):
    """What the judge's file says of the bird: its lowest number of the places that stop it, and of the whole floor, a window."""
    j = json.load(open(path))
    out = {'tree': j['tree'], 'gate': j['gate'], 'underGate': [u for u in j['underGate'] if u.startswith(BODY)], 'windows': {}}
    for w, rec in j['bodies'][BODY]['windows'].items():
        cuts = [rec['palest']['worst'], rec['darkest']['worst']] + [v for side in rec['beside'].values() for v in side.values()]
        out['windows'][w] = {'cuts': len(cuts), 'lowestCut': min(cuts), 'wholeFloor': rec['whole']['worst'], 'wholeFloorUnder': rec['whole']['under'], 'places': rec['whole']['places'],
                             'touching': {'places': rec['touching']['places'], 'worst': rec['touching']['worst'], 'under': rec['touching']['under']}}
    return out


def main():
    a, b = json.load(open(os.path.join(ROOT, need('A')))), json.load(open(os.path.join(ROOT, need('B'))))
    ja, jb = judged(need('JUDGE_A')), judged(need('JUDGE_B'))
    for key in ('seed', 'level', 'look', 'every'):
        if a[key] != b[key]:
            sys.exit(f'STOPPED: the two rides part in {key}')
    if a['hang'] == b['hang']:
        sys.exit('STOPPED: the two rides hang the bird alike')
    drawn_l = P.drawn_length()
    font, head = ImageFont.load_default(size=14), ImageFont.load_default(size=18)
    rows, pairs = [], []
    for sa, sb in zip(a['sweeps'], b['sweeps']):
        for key in ('window', 'sweep', 'formed', 'size', 'heading', 'ids'):
            if sa[key] != sb[key]:
                sys.exit(f'STOPPED: {sa["window"]}, sweep {sa["sweep"]}: the two rides part in {key}')
        seen = [(x, y) for x, y in zip(sa['stills'], sb['stills']) if x['inView'] > 0]
        if not seen:
            continue
        x, y = seen[len(seen) // 2]
        if x['tick'] != y['tick'] or [(q['id'], q['px'], q['py'], q['state']) for q in x['bodies']] != [(q['id'], q['px'], q['py'], q['state']) for q in y['bodies']]:
            sys.exit(f'STOPPED: {sa["window"]}, sweep {sa["sweep"]}, tick {x["tick"]}: the two rides hold other bodies or other places')
        px_l = sa['pxPerL']
        ia, ib = (Image.open(os.path.join(ROOT, s['file'])).convert('RGB') for s in (x, y))
        inside = sorted((q for q in x['bodies'] if q['inView']), key=lambda q: (q['px'], q['py']))
        box = P.box_round([(q['px'], q['py']) for q in inside], ROOM * drawn_l * px_l, (sa['width'], sa['height']), MOST)
        mid = inside[len(inside) // 2]
        side = round(2 * ROOM * drawn_l * px_l)
        x0 = min(max(0, round(mid['px'] - side / 2)), sa['width'] - side)
        y0 = min(max(0, round(mid['py'] - side / 2)), sa['height'] - side)
        near = (x0, y0, x0 + side, y0 + side)
        cells = []
        for cut, words, big in ((box, 'at 100 percent', 1), (near, f'at {ZOOM}00 percent, nearest pixel, round body {mid["id"]}', ZOOM)):
            ca, cb = ia.crop(cut), ib.crop(cut)
            what = f'{sa["window"]} sweep {sa["sweep"]}, tick {x["tick"]}, {words}: the hang {a["hang"]} and the hang {b["hang"]}'
            differ.must_differ(ca, cb, what)
            differs, seen_px = differ.measure(ca, cb)
            pairs.append({'what': what, 'px': [ca.width, ca.height], 'differ': differs, 'differSeen': seen_px})
            for run, c in ((a, ca), (b, cb)):
                cells.append(P.captioned(c.resize((c.width * big, c.height * big), Image.NEAREST), [f'HUNG {run["hang"]} OF ITS DRAWN LENGTH', words], font))
        rows.append(P.titled(P.R.row_of(cells), f'{S.WINDOWS[sa["window"]].upper()} ({px_l:.2f} px a L), the level\'s sweep no. {sa["sweep"]}: {sa["size"]} bodies heading {sa["heading"]}, tick {x["tick"]}, {x["inView"]} in the view', head))
    if not rows:
        sys.exit('STOPPED, no sheet written: no sweep of the two rides holds a bird in the view')

    def judge_words(run, j):
        per = '; '.join(f'{S.WINDOWS[w]}: the lowest of its {v["cuts"]} cuts {v["lowestCut"]:.2f}, of the whole floor {v["wholeFloor"]:.2f} ({v["wholeFloorUnder"]} of {v["places"]} places under the gate)' for w, v in j['windows'].items())
        press = '; '.join((f'{S.WINDOWS[w]}: the lowest {v["touching"]["worst"]:.2f}, {v["touching"]["under"]} of {v["touching"]["places"]} places under the gate' if v['touching']['places'] else f'{S.WINDOWS[w]}: no such place in the still') for w, v in j['windows'].items())
        stopped = ('THE JUDGE STOPS ON IT: ' + '; '.join(j['underGate'])) if j['underGate'] else 'the judge stops on nothing of it'
        return f'HUNG {run["hang"]} OF ITS DRAWN LENGTH, MEASURED by the outline\'s judge (assets-src/body-common/outline-judge.py; the gate {j["gate"]:g} to 1; the bird heading right, one key): {per}. PRESSED AGAINST A SOLID of the level (the judge\'s walk round each solid; it names such a place and does not stop on it): {press}. {stopped}. The judge\'s {j["tree"]}.'

    common = [
        f'THE GAME\'S OWN WINDOW, TWICE: the level {a["level"]} as the real rules play the seed {a["seed"]} on the bodies\' dev page (src/world/bodies/dev/crow-still.mjs), ridden once with each hang; the two rides are held to each other (the same sweeps, bodies, ticks and places) and cut at the same box. The sheet lays nothing on them.',
        f'WHY: a sweep\'s bird hung {a["hang"]} of its drawn length (the lead\'s ruling of Dec 5, 2026, 4:05 PM MT) lies with its lower wing over its own shadow; there the dark edge stands against the shadow and not against the floor.',
        judge_words(a, ja),
        judge_words(b, jb),
        'The red lane, the bars, the gold numbers, the gems and the white flash of a hit are the game\'s own marks, not the painter\'s.',
        'NOT ON THIS SHEET: the iPad and the sideways phone (the judge measures all four windows).',
        f'THE CROW\'S KEYS are generated working pictures, NOT APPROVED. Made on main {P.MAIN}' + (f' (the ride hung {a["hang"]} was made before, on main {os.environ["MAIN_A"]}; no file of the bodies\' painter or of the floor lies between the two mains).' if os.environ.get('MAIN_A') else '.'),
        P.STATUS,
    ]
    folder = os.path.join(HERE, 'proof')
    stem = f'Dusk Knight - {P.NAME} the two hangs at play in its own level {a["level"]}, the same tick and cut (main {P.MAIN})'
    for f in os.listdir(folder):
        if f.startswith(stem):
            os.remove(os.path.join(folder, f))
    sheet = S.legend(P.stack(rows), f'{P.NAME}: THE TWO HANGS AT PLAY, hung {a["hang"]} and hung {b["hang"]} of its drawn length, the same tick and the same cut of the game\'s own window (each row is named over it)', common)
    name = f'{stem} - {sheet.width}x{sheet.height}.jpg'
    size = S.write(sheet, os.path.join(folder, name))
    print(f'WROTE {name} ({size} bytes)')
    out = json.dumps({'main': P.MAIN, 'level': a['level'], 'seed': a['seed'], 'sheet': name, 'hangs': [a['hang'], b['hang']], 'judge': {a['hang']: ja, b['hang']: jb}, 'pairs': pairs}, indent=1)
    open(os.path.join(folder, 'hang-measures.json'), 'w').write(out + '\n')


if __name__ == '__main__':
    main()
