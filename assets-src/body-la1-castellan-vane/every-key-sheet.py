#!/usr/bin/env python3
"""Castellan Vane, EVERY KEY THE GAME LAYS IN ONE FIGHT, EACH ONCE IN THE GAME'S OWN STILL, at the size of the game
(my own order under rule 24, Dec 10, 2026). No take, nothing cut: the keys as they lie in this tree, working pictures
for the look sample. One state alone, so nothing is set side by side with another state.

    node assets-src/body-la1-castellan-vane/every-key-stills.mjs --way at --windows wide --out out/work/bodies-q4/every/at-wide
    node assets-src/body-la1-castellan-vane/every-key-stills.mjs --way round --nopack --windows wide --out out/work/bodies-q4/every/round-wide
    python3 assets-src/body-la1-castellan-vane/every-key-sheet.py
    python3 assets-src/body-la1-castellan-vane/every-key-sheet.py --window phoneUpright     (after the two rides with --windows phoneUpright)

THE PAGE'S RIDER NOT DRAWN (Dec 10, 2026, 6:55 PM MT): in the first sheets the page's plain rider stood over him in
eleven cells of the upright phone's. Two rides made with the word --norider (the head of every-key-stills.mjs) say
`riderDrawn: false`; the sheets and the record then say that he is not drawn, and no sheet mixes a ride with him and
a ride without.

One window a run, the wide window where no word is given. Each window has its own record and its own sheets, and a
run removes and writes the sheets of its own window alone.

This script lays no figure: every cell is the rectangle the riding script cut out of a still of the game about the
place the page itself gives for his feet. A key stilled by both rides is shown from the ride ROUND him (where the
page's rider is drawn he stands off him there and hides less of him); a key that ride did not still is shown from the
ride AT him, and every label says which.
IT PROVES BEFORE IT WRITES, and stops with `NOT PROVEN` where one does not hold:
  - the two rides are of one seed, level and drawing, in the window asked, the rider kept alive, one of each way,
    and both with the page's rider drawn or both without;
  - each still is of a key of the part's index, named for it, taken while the page said no hit's flash lay on him,
    not before its key's first tick, its cell whole in the window, and the picture is the cell's size;
  - no two cells of the sheets are one picture;
  - every key of the index is shown or named as not stilled, with what the rides say of it.
JPEG at the kit's quality; a sheet of 3 MB or more is not written.
"""
import glob, importlib.util, io, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont


def _removes_nothing(path, *args, **kwargs):
    """THIS SCRIPT REMOVES NO FILE AND NO FOLDER (the prober's word of Dec 12, 2026, 9:46 PM MT; the lead's knp10 (2) of
    10:11 PM MT): where it removed one before, it now stops and names it. A COARSE STOP, set by one turning over all the
    painter's scripts and not yet read for this script alone: it is turned finer when this script is next needed."""
    import os as _os
    if _os.path.lexists(path):
        raise SystemExit(f'this script removes nothing: {path} lies there, in its way; it is moved by hand, on its owner\'s word, and never by this script')


HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
    return mod


# the look rows' sheet beside this file: its page's measures, the kit's quality and the status line
LK = load('look_stills_sheet', os.path.join(HERE, 'look-stills-sheet.py'))
LS = LK.LS
STILLS = 'out/work/bodies-q4/every'
# THE WINDOWS this script lays sheets of (config/showcase.json's own names), each with the words its sheets and their files say of it
WINDOWS = {'wide': 'wide window', 'phoneUpright': 'upright phone'}
WAYS = ['round', 'at']                 # the order of choice: the ride round him first (the page's rider stands off him there and hides less of him)
RECORD = 'every-key-sheet'             # the record's name: every-key-sheet.json of the wide window, every-key-sheet-<window>.json of another
NAME = "Dusk Knight - Castellan Vane, every key the game lays in one fight, the game's own stills"
WIDE = 1900                            # the sheet's width
NARROW = 176                           # a cell's least width, for the two lines under it
# other sheets of the game's own stills in this folder, by the files that name their clips: a key these rides did not still may stand there
ELSEWHERE = ['open-stills.json', 'rec-stills.json', 'look-stills.json']
# THE PAGES a ride may be of (every-key-stills.mjs, `PAGE`): the bodies' own, which a ride made before the word --norider does not name, and mine that hides the knight
BODIES_PAGE = 'src/world/bodies/dev/index.html'
UNSEEN_PAGE = 'src/world/rider/dev/bodies-unseen.html'
# the order of the keys in a row, by the pieces of the key's own name: the walk and the stand, then a card's tell, strike and recoveries
ORDER = ['move', 'guard', 'rest', 'flinch', 'open', 'tell', 'strike', 'rec', 'recopen']
# THE SHEETS: which keys stand on which, by the first piece of the key's own name (keys/index.json); no key is typed.
SHEETS = [
    ('his entry, Phase I and the first Last Gate', ['entry', 'p1', 'gate1']),
    ('Phase II and the second Last Gate', ['p2', 'gate2']),
    ('Phase III and his fall', ['p3', 'death']),
]
HEADS = {'entry': 'His entry', 'p1': 'Phase I', 'gate1': 'The first Last Gate', 'p2': 'Phase II', 'gate2': 'The second Last Gate', 'p3': 'Phase III', 'death': 'His fall'}


def stop(why):
    print('NOT PROVEN: ' + why); sys.exit(1)


def rows_of(keys):
    """The keys of one heading in rows: the keys of no card first, then a row a card, each in the order of the index."""
    def place(k):
        n = k.split('-')
        return (ORDER.index(n[-2]) if n[-2] in ORDER else len(ORDER), int(n[-1]) if n[-1].isdigit() else 0)
    keys = sorted(keys, key=place)
    plain = [k for k in keys if len(k.split('-')) < 4]
    cards = []
    for k in keys:
        n = k.split('-')
        if len(n) == 4 and n[1] not in cards: cards.append(n[1])
    return [r for r in [plain] + [[k for k in keys if len(k.split('-')) == 4 and k.split('-')[1] == c] for c in cards] if r]


def record_of(window):
    return RECORD + ('' if window == next(iter(WINDOWS)) else '-' + window) + '.json'


def main(WINDOW):
    LABEL_W = WINDOWS[WINDOW]
    index = json.load(open(os.path.join(HERE, 'keys', 'index.json'), encoding='utf8'))
    cfg = json.load(open(os.path.join(ROOT, 'config', 'showcase.json'), encoding='utf8'))['windows'][WINDOW]
    all_keys = list(index['keys'].keys())
    heads = [h for _, hs in SHEETS for h in hs]
    for k in all_keys:
        if k.split('-')[0] not in heads: stop(f'{k} stands under no heading of the sheets')
    tree = LK.git('rev-parse', '--short=8', 'HEAD').strip()
    rides = {}
    for way in WAYS:
        p = os.path.join(ROOT, STILLS, f'{way}-{WINDOW}', 'EVERY.json')
        if not os.path.exists(p): stop(f'no ride {way}: run every-key-stills.mjs (the head of this file)')
        e = json.load(open(p, encoding='utf8'))
        if e['way'] != way or e['keptAlive'] is not True or e['windows'] != [WINDOW] or len(e['rides']) != 1: stop(f"{way}: the ride is of way {e['way']}, kept alive {e['keptAlive']}, windows {e['windows']}")
        r = e['rides'][0]
        if (r['width'], r['height']) != (cfg['width'], cfg['height']): stop(f'{way}: the ride is not of the window\'s size')
        rides[way] = (e, r)
    first = rides[WAYS[0]][0]
    for way, (e, _) in rides.items():
        for k in ('seed', 'level', 'drawing', 'readWholeBeforeAPass'):
            if e[k] != first[k]: stop(f'the rides differ in {k}')
        # a ride made before the word --norider says nothing of it: its rider was drawn
        if e.get('riderDrawn', True) is not first.get('riderDrawn', True): stop("one ride drew the page's rider and the other did not")
    drawn = first.get('riderDrawn', True)
    for way, (e, _) in rides.items():
        if e.get('page', BODIES_PAGE) != (BODIES_PAGE if drawn else UNSEEN_PAGE): stop(f"{way}: the ride is of the page {e.get('page', BODIES_PAGE)}, which does not fit a rider {'drawn' if drawn else 'not drawn'}")
    shown = {}
    for way in WAYS:
        e, r = rides[way]
        for s in r['stills']:
            n = s['key']
            if n not in index['keys']: stop(f'{way}: {n} is no key of the index')
            if s['at']['key'] != n or not os.path.basename(s['file']).endswith(f'-{way}-{n}.png'): stop(f"{way}: {s['file']} is not named for the key the page laid")
            if s['at'].get('flash') is not False: stop(f"{way} {n}: a still was taken while the page said a hit's flash lay on him")
            if s['tick'] < s['keyFirstTick'] or r['keys'][n]['stilledAt'] != s['tick']: stop(f'{way} {n}: the still\'s tick is not the key\'s')
            c = s['cell']
            if c[0] < 0 or c[1] < 0 or c[2] > r['width'] or c[3] > r['height']: stop(f'{way} {n}: its cell is not whole in the window')
            if n in shown: continue
            im = Image.open(os.path.join(ROOT, s['file'])).convert('RGB')
            if im.size != (c[2] - c[0], c[3] - c[1]): stop(f'{way} {n}: the picture is not its cell')
            shown[n] = dict(way=way, im=im, still=s)
    seen_px = {}
    for n, v in shown.items():
        sig = (v['im'].size, v['im'].tobytes())
        if sig in seen_px: stop(f'{n} and {seen_px[sig]} are one picture')
        seen_px[sig] = n
    lacking = {}
    for n in all_keys:
        if n in shown: continue
        said = []
        for way in WAYS:
            k = rides[way][1]['keys'].get(n)
            said.append(f'{way}: not laid at a tick drawn' if k is None else f"{way}: drawn at {k['drawnAt']} ticks, {k['underAFlash']} under a hit's flash, {k['notWhole']} not whole in the window, {k['white']} white")
        lacking[n] = '; '.join(said)
    not_laid = [n for n, why in lacking.items() if all(rides[way][1]['keys'].get(n) is None for way in WAYS)]
    elsewhere = {}
    for f in ELSEWHERE:
        for c in json.load(open(os.path.join(HERE, f), encoding='utf8')).get('clips', []):
            for n in c.get('keys', []) + c.get('maybe', []):
                if n in lacking: elsewhere.setdefault(n, []).append(f)
    if sorted(list(shown) + list(lacking)) != sorted(all_keys): stop('a key of the index is neither shown nor named')

    per = sorted({round(v['still']['at']['pxPerL'], 1) for v in shown.values()})
    zooms = sorted({round(v['still']['at']['zoom'], 3) for v in shown.values() if v['still']['at'].get('zoom')})
    ride_says = []
    for way in WAYS:
        e, r = rides[way]
        ride_says.append(f"the ride {'AT him' if way == 'at' else 'ROUND him'} ({e['rider']}): from tick {r['firstStepTick']} to {r['lastTick']} ({r['ended']}); {r['ticksDrawn']} ticks drawn, {r['ticksPassed']} passed with {r['peeks']} peeks (one every {e['peek']} ticks); "
                         f"{len(r['keys'])} keys laid at a tick drawn, {len(r['stills'])} stilled")
    from_round = sorted(n for n, v in shown.items() if v['way'] != WAYS[0])
    says = [
        f"NOTHING IS CUT HERE AND NO TAKE WAS MADE: WORKING PICTURES FOR THE LOOK SAMPLE, EVERY KEY AS IT LIES, AT THE SIZE OF THE GAME (100 percent, the {LABEL_W} {cfg['width']}x{cfg['height']}, drawn at {' and '.join(str(p) for p in per)} px a L"
        + (f"; the rules' camera stands back by {' and '.join(f'{z:.3g}' for z in zooms)}" if zooms and zooms != [1] else '') + "). "
        f"THE GAME'S OWN STILLS (every-key-stills.mjs on the bodies' dev page: the real rules of {first['level']}, seed {first['seed']}, the page's rider kept alive{'' if drawn else ' and NOT DRAWN (nor his bar of health)'}, the game's floor and marks, the lord laid by the game's code from a pack of assets-src/). "
        "This script lays no figure: each cell is the rectangle of a still about the place the page gives for his feet. Under each cell stands the key's own name, the ride it is from and the tick.",
        f"TWO RIDES OF ONE FIGHT EACH: {'. '.join(LK.cap(x) for x in ride_says)}. A step of his fight read whole once, every key of it stilled, is passed after, drawn only at its peeks "
        "(the head of every-key-stills.mjs says what that can miss).",
        f"{len(shown)} OF THE PART'S {len(all_keys)} KEYS ARE SHOWN ON THESE SHEETS, from the ride round him where it stilled the key" + (" (the page's rider stands off him there and hides less of him)" if drawn else '') + (f"; from the ride at him, the ride round him not having stilled them: {', '.join(from_round)}" if from_round else '') + '. '
        + (f"NOT STILLED BY EITHER RIDE ({len(lacking)}): "
           + (f"laid at no tick drawn of either ride: {', '.join(not_laid)}. " if not_laid else '')
           + ''.join(f'{n} ({why}). ' for n, why in lacking.items() if n not in not_laid)
           + ''.join(f"{n} stands in the game's own stills on the sheets of {' and '.join(sorted(set(fs)))} in this folder. " for n, fs in elsewhere.items())
           + "The first read of a step draws every tick, so a key named here was laid in no step's first read and at no peek; RECIPE.md says which of them the tools' builder's count of a fight under Node names as never laid." if lacking else 'None is lacking.'),
        "A still is taken at the first tick drawn of its key at which the page says no hit's flash lies on him, the key's cell lies whole in the window and the picture holds no white flash. "
        "What else stands in a cell is the game's (a number of a hit, the marks on the ground, a body of the level, coins) or the page's "
        + ("(its rider, a plain white figure on a plain mount, no picture of the knight)." if drawn else
           "(the plain lines of its rider's weapon). THE PAGE'S RIDER IS NOT DRAWN IN THESE STILLS, NOR THE BAR OF HEALTH UNDER HIS MOUNT: he rides and stands where the rules have him, often on the lord himself, and the page names for him "
           "and for his bar a painter that lays nothing (src/world/rider/dev/unseen.ts), so that no key is hidden by a plain figure that is no picture of the game. In the game the knight stands there."),
    ]
    foot = [f"Ridden on one working tree (git's HEAD as this sheet was made: {tree}). Drawing: {first['drawing']}. {LS.STATUS}"]
    f_t, f_h, f_b, f_s = (ImageFont.truetype(LS.BOLD, 30), ImageFont.truetype(LS.BOLD, 20), ImageFont.truetype(LS.FONT, 18), ImageFont.truetype(LS.FONT, 14))
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    out = os.path.join(HERE, 'proof'); os.makedirs(out, exist_ok=True)
    for old in glob.glob(os.path.join(out, glob.escape(NAME) + '*' + glob.escape(f', {LABEL_W} at 100 percent - ') + '*')): _removes_nothing(old)
    M, GAP, GUT, DARK = LK.M, LK.GAP, LK.GUT, LK.DARK
    LABEL = 38                         # two lines under a cell

    record = dict(made_by='every-key-sheet.py', stillsBy='every-key-stills.mjs', tree=tree, window=WINDOW, width=cfg['width'], height=cfg['height'], seed=first['seed'], level=first['level'], drawing=first['drawing'],
                  readWholeBeforeAPass=first['readWholeBeforeAPass'], riderDrawn=drawn,
                  rides={way: dict(rider=rides[way][0]['rider'], page=rides[way][0].get('page', BODIES_PAGE), peek=rides[way][0]['peek'], firstStepTick=rides[way][1]['firstStepTick'], lastTick=rides[way][1]['lastTick'], ended=rides[way][1]['ended'], ticksDrawn=rides[way][1]['ticksDrawn'],
                                   ticksPassed=rides[way][1]['ticksPassed'], ticksJumped=rides[way][1]['ticksJumped'], peeks=rides[way][1]['peeks'], stepsReadWhole=sum(s['readWhole'] for s in rides[way][1]['steps'].values()),
                                   stepsPassed=sum(s['passedUndrawn'] for s in rides[way][1]['steps'].values()), keysDrawn=sorted(rides[way][1]['keys'].keys()), keysStilled=sorted(s['key'] for s in rides[way][1]['stills'])) for way in WAYS},
                  keys={n: dict(way=v['way'], flash=v['still']['at']['flash'], tick=v['still']['tick'], keyFirstTick=v['still']['keyFirstTick'], cell=v['still']['cell'], facing=v['still']['at']['facing'],
                                state=v['still']['at'].get('state'), card=v['still']['at'].get('card'), pxPerL=round(v['still']['at']['pxPerL'], 3)) for n, v in sorted(shown.items())},
                  notStilled=lacking, inTheGamesStillsElsewhere={n: sorted(set(fs)) for n, fs in elsewhere.items()}, sheets=[])

    def lines_of(keys):
        """Cells of one row set on one ground line, wrapped to the sheet's width."""
        out_rows, row, x = [], [], 0
        for n in keys:
            w = max(shown[n]['im'].width, NARROW)
            if row and x + w > WIDE - 2 * M: out_rows.append(row); row, x = [], 0
            row.append(n); x += w + GUT
        if row: out_rows.append(row)
        return out_rows

    for what, hs in SHEETS:
        blocks = []                    # (heading or None, [keys of one line])
        for h in hs:
            keys = [n for n in all_keys if n.split('-')[0] == h and n in shown]
            head = HEADS[h]
            miss = [n for n in all_keys if n.split('-')[0] == h and n not in shown]
            if miss: head += f" (not stilled: {', '.join(miss)})"
            for r in rows_of(keys):
                for line in lines_of(r):
                    blocks.append((head, line)); head = None
            if head is not None: blocks.append((head, []))
        title_l = LS.wrap(probe, f"Dusk Knight: Castellan Vane, every key the game lays in one fight, in the game's own stills (working pictures, nothing finished). 100 percent, the {LABEL_W}. {LK.cap(what)}", f_t, WIDE - 2 * M)
        says_l = [l for para in says for l in LS.wrap(probe, para, f_b, WIDE - 2 * M) + ['']]
        foot_l = [l for para in foot for l in LS.wrap(probe, para, f_s, WIDE - 2 * M)]
        high = M + len(title_l) * 38 + 8 + len(says_l) * 24 + len(foot_l) * 20 + M
        for head, line in blocks:
            if head is not None: high += len(LS.wrap(probe, head, f_h, WIDE - 2 * M)) * 26 + 6
            if line: high += max(shown[n]['im'].height for n in line) + LABEL + GAP
        s = Image.new('RGB', (WIDE, high), DARK); d = ImageDraw.Draw(s); y = M
        for l in title_l: d.text((M, y), l, font=f_t, fill=(255, 255, 255)); y += 38
        y += 8
        for l in says_l: d.text((M, y), l, font=f_b, fill=(232, 232, 232)); y += 24
        for head, line in blocks:
            if head is not None:
                for l in LS.wrap(probe, head, f_h, WIDE - 2 * M): d.text((M, y), l, font=f_h, fill=(255, 214, 120)); y += 26
                y += 6
            if not line: continue
            tall = max(shown[n]['im'].height for n in line); x = M
            for n in line:
                v = shown[n]; im = v['im']; w = max(im.width, NARROW)
                s.paste(im, (x, y + tall - im.height))
                d.text((x, y + tall + 3), n, font=f_s, fill=(255, 255, 255))
                d.text((x, y + tall + 20), f"{'at him' if v['way'] == 'at' else 'round him'}, tick {v['still']['tick']}", font=f_s, fill=(200, 200, 200))
                x += w + GUT
            y += tall + LABEL + GAP
        for l in foot_l: d.text((M, y), l, font=f_s, fill=(210, 210, 210)); y += 20
        buf = io.BytesIO(); s.save(buf, 'JPEG', quality=LS.QUALITY, optimize=True, progressive=True); b = buf.getvalue()
        if len(b) > LS.MOST: stop(f'the sheet of {what} is over the proof\'s limit ({len(b)} B)')
        name = f"{NAME}, {what}, {LABEL_W} at 100 percent - {s.size[0]}x{s.size[1]}.jpg"
        open(os.path.join(out, name), 'wb').write(b)
        record['sheets'].append(dict(file=name, bytes=len(b), percent=100, keys=[n for _, line in blocks for n in line])); print('written', name, len(b), 'B')
    with open(os.path.join(out, record_of(WINDOW)), 'w', encoding='utf8') as f: f.write(json.dumps(record, indent=1, ensure_ascii=False))


if __name__ == '__main__':
    words = sys.argv[1:]
    if words and (len(words) != 2 or words[0] != '--window' or words[1] not in WINDOWS): stop(f"every-key-sheet.py takes no word, or --window and one of {', '.join(WINDOWS)}")
    main(words[1] if words else next(iter(WINDOWS)))
