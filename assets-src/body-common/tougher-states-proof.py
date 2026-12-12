#!/usr/bin/env python3
"""A TOUGHER BODY UNDER A HIT, HELD IN THE ICE AND DYING, IN THE REAL LEVEL: the record and its sheets, one for two windows (the lead's
order of Dec 7, 2026, 4:09 PM MT: "a tougher body under a hit (Flashing on, reduced, off), held in the ice of a freeze,
and dying: does it keep its tougher look through each or fall to the first picture for a step? ... a small sheet on the
computer and the upright phone at true size and enlarged").

Reads what src/world/bodies/dev/tougher-states.mjs wrote under out/work/bodies/tougher-states/<window>/ for the
computer (wide) and the upright phone: the last level before the setting `tier2_from_level` (the plain bodies) and the
level it names (the tougher ones), played by the rules in the bodies' page with the game's own lines; from the first
tick a level holds a regular with a further picture, EVERY draw of such a body on EVERY tick under the player's
Flashing on, reduced and off, noted by the word of its body (Enemy.tougher) and the state its item says, with the
`picture` it carried and the part of every frame and made shape laid; and the stills of a second ride of the same seed.

The script STOPS, and writes nothing, where
  - a measure was not made on a clean tree, or the windows are not of one tree, seed, ride and starter,
  - a draw went wrong: a body with the word carried another picture than the further or laid a frame of the first
    part (IT FELL TO THE FIRST PICTURE), or one without the word carried a picture or laid a frame of the further part,
  - a body that should have been drawn laid nothing, or a dead body whose own death is spent laid a frame (the page
    names the spent apart: `spent`),
  - a draw's item named a body whose word the page did not know,
  - the level before the setting's drew a body with the word,
  - no look was met both with the word and without it, well inside the view, under a hit, in the ice or dying (the
    sheet shows each of the three states by the first look, in the bodies' order, that has both stills in that window),
  - two stills set side by side are one and the same picture (differ.py).

Writes assets-src/body-common/proof/tougher-states.json (tests/world/bodies/tougher-states.test.ts holds it) and two sheets: the computer with the upright phone, the iPad with the sideways phone
(the lead's ruling of Dec 7, 2026, 6:34 PM MT: "YES, the iPad and the sideways phone").

  python3 assets-src/body-common/tougher-states-proof.py [--bed "<what the tree is, beyond its main>"] [--fault "<line>"]
       [--over "<what stands over the main in the tree the stills are of, not yet on main>"]
"""
import json, os, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import sheet as S
import differ as D

OUT = os.path.join(ROOT, 'out', 'work', 'bodies', 'tougher-states')
RECORD = 'tougher-states.json'
PROOF = os.path.join(HERE, 'proof')
STEM = "Dusk Knight - A tougher body under a hit with Flashing on, reduced and off, in the ice and dying, beside the plain one, at 100 percent and enlarged"
STATUS = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."
# the four windows, by the names of config/showcase.json, in the sheets' order
WINDOWS = {'wide': 'the computer (wide)', 'phoneUpright': 'the upright phone', 'ipad': 'the iPad', 'phoneSideways': 'the sideways phone'}
# ONE SHEET FOR TWO WINDOWS (a proof sheet is at most 3 MB): the order's two first ("a small sheet on the computer and the
# upright phone ...; the iPad and the sideways phone after it"), each with the words its name and its title say it by,
# and the flag its line of what a fresh eye would fault comes by
SHEETS = [
    (('wide', 'phoneUpright'), 'the computer and the upright phone', '--fault'),
    (('ipad', 'phoneSideways'), 'the iPad and the sideways phone', '--fault2'),
]
# the states the sheet shows, in its order: each by the first look, in the bodies' order, with a still of both words in that window
SHEET = ['flash', 'held', 'dying']
OVER = None
FLASHINGS = ['on', 'reduced', 'off']
TAGS = ['flash', 'hit', 'held', 'heldFlash', 'dying', 'dyingHeld', 'spent', 'leaving', 'other']
# the states the order names, as an item says them: under Flashing off the scene sets no flag of a hit, so a hit is its hit clip there
ORDERED = [('on', 'flash'), ('reduced', 'flash'), ('off', 'hit'), ('on', 'held'), ('on', 'dying')]
TAG_WORDS = {'flash': 'under a hit (the flag)', 'hit': 'in its hit clip, no flag', 'held': 'held in the ice', 'heldFlash': 'held and hit', 'dying': 'dying', 'dyingHeld': 'dying inside a Freeze', 'spent': 'dead with its own death spent, where it lays nothing:', 'leaving': 'going off', 'other': 'none of these'}
LARGE = 3          # the enlarged cell: each pixel of the still this many times, no smoothing
MIDDLE = 3 / 4     # and it holds the middle of the still, three of its four radii to each side (the sheet's 3 MB)
PAD, GAP = 10, 16
GROUND, WORDS = (24, 24, 26), (236, 236, 236)
NAMES = {'enemy_la1_brigand_crossbowman': 'Brigand Crossbowman', 'enemy_la1_warhorn_herald': 'Warhorn Herald', 'enemy_la1_battering_rammer': 'Battering Rammer'}


def stop(why):
    sys.exit(f'STOPPED, nothing written: {why}')


def name_of(look):
    return NAMES.get(look, look)


def gate(where, look, n, word, awaited):
    """THE GATE of one look's bodies of one word in one level: no draw went wrong. `awaited`: draws are awaited at all."""
    mine, other = (n['further'], n['first']) if word == 'tougher' else (n['first'], n['further'])
    picture = str(n['picture']) if word == 'tougher' else 'none'
    wrong = draws = 0
    for flashing in FLASHINGS:
        for tag in TAGS:
            t = n['said'][flashing][word][tag]
            at = f"{where}: {look} {'with' if word == 'tougher' else 'without'} the word, Flashing {flashing}, {TAG_WORDS[tag]}"
            wrong += t['wrong']
            draws += t['draws']
            if t['wrong'] or t['parts'].get(other, 0):
                stop(f"{at}: {t['wrong']} of {t['draws']} draw(s) went wrong, frames by part {t['parts']}, pictures {t['pictures']}; the first named: {n['wrongAt'][:3]}")
            if t['draws'] and list(t['pictures']) != [picture]:
                stop(f"{at}: pictures {t['pictures']}: {picture} alone was awaited")
            if tag == 'spent':
                if t['nothing'] != t['draws'] or t['parts']:
                    stop(f"{at}: {t['draws'] - t['nothing']} of {t['draws']} draw(s) laid a frame, by part {t['parts']}: a body whose own death is spent lays nothing")
            elif t['nothing']:
                stop(f"{at}: {t['nothing']} of {t['draws']} draw(s) laid no frame of either part: a body that should have been drawn was not")
            elif t['draws'] and not t['parts'].get(mine, 0):
                stop(f"{at}: {t['draws']} draw(s) and no frame of {mine}")
    if not awaited and draws:
        stop(f"{where}: {look}: {draws} draw(s) of a body {'with' if word == 'tougher' else 'without'} the word, none was awaited")
    return wrong


def cells_row(ims, caps, font, large):
    """One line of cells, each under its caption; `large`: each pixel that many times."""
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    ims = [im.resize((im.width * large, im.height * large), Image.NEAREST) for im in ims] if large > 1 else ims
    wraps = [S.wrap(probe, c, font, max(im.width, 150)) for im, c in zip(ims, caps)]
    top = 20 * max(len(w) for w in wraps) + 4
    row = Image.new('RGB', (sum(max(im.width, 150) for im in ims) + GAP * (len(ims) - 1), top + max(im.height for im in ims)), GROUND)
    draw, x = ImageDraw.Draw(row), 0
    for im, w in zip(ims, wraps):
        for i, l in enumerate(w):
            draw.text((x, 2 + 20 * i), l, font=font, fill=WORDS)
        row.paste(im, (x, top))
        x += max(im.width, 150) + GAP
    return row


def middle(im):
    """The middle of a still: MIDDLE of its side each way."""
    w, h = round(im.width * MIDDLE), round(im.height * MIDDLE)
    x, y = (im.width - w) // 2, (im.height - h) // 2
    return im.crop((x, y, x + w, y + h))


def window(key):
    """One window's measure: its facts for the record, its rows for the sheet, its words for the legend."""
    path = os.path.join(OUT, key, 'TOUGHER-STATES.json')
    if not os.path.exists(path):
        stop(f"no measure of {WINDOWS[key]}: node src/world/bodies/dev/tougher-states.mjs --window {key}")
    said = json.load(open(path))
    if 'no uncommitted file' not in said['tree']:
        stop(f"{key}: the measure is not of a clean tree: {said['tree']}")
    if said['window'] != key or said['word'] != 'Enemy.tougher' or said['flashings'] != FLASHINGS:
        stop(f"{key}: the measure is of the window {said['window']}, the word {said.get('word')} and the Flashings {said.get('flashings')}")
    plain_lv, tougher_lv = said['levels']
    if plain_lv['level'] != f"LA1.{said['tier2FromLevel'] - 1}" or tougher_lv['level'] != f"LA1.{said['tier2FromLevel']}":
        stop(f"{key}: the levels ridden are {plain_lv['level']} and {tougher_lv['level']}")
    wrong, looks, differ, counts = 0, {}, {}, []
    for look in plain_lv['said']:
        a, b = plain_lv['said'][look], tougher_lv['said'][look]
        for lv, n in ((plain_lv, a), (tougher_lv, b)):
            if n['unknown']:
                stop(f"{key} {lv['level']}: {look}: {n['unknown']} draw(s) whose item names a body the page knew no word of")
        wrong += gate(f"{key} {plain_lv['level']}", look, a, 'plain', True) + gate(f"{key} {plain_lv['level']}", look, a, 'tougher', False)
        wrong += gate(f"{key} {tougher_lv['level']}", look, b, 'tougher', True) + gate(f"{key} {tougher_lv['level']}", look, b, 'plain', True)
        by_word = lambda n, word: {f: {t: {k: n['said'][f][word][t][k] for k in ('draws', 'bodies', 'wrong', 'nothing', 'pictures', 'parts', 'firstTick')} for t in TAGS} for f in FLASHINGS}
        still = lambda s: {k: s[k] for k in ('level', 'id', 'tick', 'into', 'of', 'near', 'side', 'radiusPx', 'pxPerL')} | {'files': {f: {'file': os.path.basename(v['file']), 'sha256': v['sha256']} for f, v in s['files'].items()}}
        stills = {'plain': {s['tag']: still(s) for s in plain_lv['stills'] if s['look'] == look and s['word'] == 'plain'},
                  'tougher': {s['tag']: still(s) for s in tougher_lv['stills'] if s['look'] == look and s['word'] == 'tougher'}}
        t = by_word(b, 'tougher')
        not_met = {tag: f"no tick of {tougher_lv['level']} from tick {tougher_lv['watchedFrom']} to tick {tougher_lv['rideStoodAtTick']} ({tougher_lv['watchedTicks']} ticks asked) handed a body of him with the word {TAG_WORDS[tag]} under Flashing {flashing}"
                   for flashing, tag in ORDERED if t[flashing][tag]['draws'] == 0}
        looks[look] = {'first': a['first'], 'further': a['further'], 'picture': a['picture'],
                       'plain': {'level': plain_lv['level'], 'said': by_word(a, 'plain')}, 'tougher': {'level': tougher_lv['level'], 'said': t},
                       'unknown': a['unknown'] + b['unknown'], 'stills': stills, 'notMet': not_met}
        line = lambda said_, flashing: ', '.join(f"{TAG_WORDS[tag]} {said_[flashing][tag]['draws']} draws of {said_[flashing][tag]['bodies']} bodies" for tag in TAGS if said_[flashing][tag]['draws'])
        p = looks[look]['plain']['said']
        counts.append(f"{name_of(look)} WITH THE WORD in {tougher_lv['level']} (picture {a['picture']}, the part {a['further']}), draws under Flashing on: {line(t, 'on') or 'none'}; under off, where the scene sets no flag: {line(t, 'off') or 'none'}; "
                      f"draws that went wrong under the three Flashings: 0. WITHOUT IT in {plain_lv['level']} (no picture, the part {a['first']}), under Flashing on: {line(p, 'on') or 'none'}; went wrong: 0"
                      + (f". NOT MET with the word: {'; '.join(not_met.values())}" if not_met else ''))
    # the sheet's states: each by the first look with a still of a body without the word and of one with it
    raw = {look: {'plain': {x['tag']: x for x in plain_lv['stills'] if x['look'] == look and x['word'] == 'plain'}, 'tougher': {x['tag']: x for x in tougher_lv['stills'] if x['look'] == look and x['word'] == 'tougher'}} for look in looks}
    shown = {}
    for tag in SHEET:
        shown[tag] = next((look for look in looks if tag in raw[look]['plain'] and tag in raw[look]['tougher']), None)
        if shown[tag] is None:
            stop(f"{key}: no look has a still of a body without the word and of one with it {TAG_WORDS[tag]}: " + '; '.join(f"{look}: without {sorted(raw[look]['plain'])}, with {sorted(raw[look]['tougher'])}" for look in looks))
    opened = lambda x, flashing: Image.open(os.path.join(ROOT, x['files'][flashing]['file'])).convert('RGB')
    font = ImageFont.load_default(size=15)
    head_font = ImageFont.load_default(size=17)
    blocks = []
    for tags in (['flash'], ['held', 'dying']):
        ims, caps = [], []
        for tag in tags:
            look = shown[tag]
            a, b = raw[look]['plain'][tag], raw[look]['tougher'][tag]
            ia, ib = opened(a, 'on'), opened(b, 'on')
            # the view's scale is the tick's own: where the two boxes of four radii differ in size, the middle both hold is set against each other
            side = min(ia.width, ib.width)
            mid = lambda im: im.crop(((im.width - side) // 2, (im.height - side) // 2, (im.width - side) // 2 + side, (im.height - side) // 2 + side))
            D.must_differ(mid(ia), mid(ib), f"{key}, {look}, {tag}: plain of {a['level']} beside tougher of {b['level']}")
            differ[f'{key} {tag} plain | tougher'] = D.measure(mid(ia), mid(ib))[1]
            what = lambda x, w: (f"{name_of(look)} {w}, {TAG_WORDS[tag]}" + (f", {x['into']} of its {x['of']:.0f} ticks" if tag == 'dying' else f", {x['into']} ticks in" if tag == 'held' else '')
                                 + f": {x['level']} tick {x['tick']}, {x['pxPerL']:.1f} px a L")
            if tag == 'flash':
                for word, x in (('plain', a), ('tougher', b)):
                    three = {f: opened(x, f) for f in FLASHINGS}
                    for p, q in (('on', 'reduced'), ('on', 'off'), ('reduced', 'off')):
                        D.must_differ(three[p], three[q], f"{key}, {look} {word}, a hit at tick {x['tick']}: Flashing {p} beside {q}")
                        differ[f'{key} flash {word} {p} | {q}'] = D.measure(three[p], three[q])[1]
                ims += [ia, ib, opened(b, 'reduced'), opened(b, 'off')]
                caps += [what(a, 'PLAIN') + ', Flashing on', what(b, 'TOUGHER') + ', Flashing ON', 'TOUGHER, the same tick, Flashing REDUCED', 'TOUGHER, the same tick, Flashing OFF']
            else:
                ims += [ia, ib]
                caps += [what(a, 'PLAIN'), what(b, 'TOUGHER')]
        blocks += [cells_row(ims, caps, font, 1), cells_row([middle(im) for im in ims], ['its middle, each pixel %d times' % LARGE] * len(ims), font, LARGE)]
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    wide = max(b.width for b in blocks)
    head = S.wrap(probe, f"{WINDOWS[key].upper()} {said['width']}x{said['height']}: a regular without the word (PLAIN, its first part) and one with it (TOUGHER, the part `-tougher`), "
                         + ', '.join(f"{TAG_WORDS[tag]} the {name_of(shown[tag])}" for tag in SHEET)
                         + f". Every still is cut at 100 percent of the game's window, four of his radii to each side, and its middle (three of the four radii) is repeated under it with each pixel {LARGE} times.", head_font, wide)
    rows = Image.new('RGB', (wide, 24 * len(head) + 6 + sum(b.height for b in blocks) + GAP * (len(blocks) - 1)), GROUND)
    draw, y = ImageDraw.Draw(rows), 24 * len(head) + 6
    for i, l in enumerate(head):
        draw.text((0, 2 + 24 * i), l, font=head_font, fill=WORDS)
    for b in blocks:
        rows.paste(b, (0, y))
        y += b.height + GAP
    words = [f"{WINDOWS[key].upper()}, MEASURED ({plain_lv['level']}: {plain_lv['watchedTicks']} ticks asked, from tick {plain_lv['watchedFrom']} to {plain_lv['rideStoodAtTick']}; {tougher_lv['level']}: {tougher_lv['watchedTicks']} ticks, from tick {tougher_lv['watchedFrom']} to {tougher_lv['rideStoodAtTick']}; each tick three times, a Flashing each): " + ' | '.join(counts) + '.']
    fact = {'width': said['width'], 'height': said['height'], 'capRow': said['capRow'],
            'levels': {'plain': {k: plain_lv[k] for k in ('level', 'watchedFrom', 'watchedTicks', 'rideStoodAtTick', 'runEnded')}, 'tougher': {k: tougher_lv[k] for k in ('level', 'watchedFrom', 'watchedTicks', 'rideStoodAtTick', 'runEnded')}},
            'shown': shown, 'looks': looks}
    return said, fact, wrong, differ, rows, words


def main(bed):
    got = {key: window(key) for key in WINDOWS}
    saids = [g[0] for g in got.values()]
    for k in ('tree', 'seed', 'ride', 'starter', 'within', 'stepHz', 'tier2FromLevel', 'browser', 'drawing', 'page', 'heldInto', 'nearL', 'boxRadii'):
        if len({json.dumps(s[k]) for s in saids}) != 1:
            stop(f"the windows' measures are not of one {k}: {[s[k] for s in saids]}")
    said = saids[0]
    return said, got, [(keys, by, sheet_of(said, got, keys, bed), flag) for keys, by, flag in SHEETS]


def sheet_of(said, got, keys, bed):
    """One sheet's picture and its legend's words: the rows and the measures of its windows alone."""
    rows = [got[key][4] for key in keys]
    body = Image.new('RGB', (max(r.width for r in rows) + 2 * PAD, sum(r.height for r in rows) + 2 * GAP * (len(rows) - 1) + 2 * PAD), GROUND)
    y = PAD
    for r in rows:
        body.paste(r, (PAD, y))
        y += r.height + 2 * GAP
    words = [
        f"THE REAL LEVEL (the lead's order of Dec 7, 2026, 4:09 PM MT): land 1 as the game draws it, two levels started by the rules themselves in the bodies' page with the game's own lines, seed {said['seed']}, the page's rider (he goes at a fight's giant or boss), the knight kept alive, the starter `{said['starter']}` (it chills, so the rules freeze bodies of the crowd); each level ridden {said['within']} s of the rules' clock. The setting tier2_from_level is {said['tier2FromLevel']}: the level before it holds the plain bodies, the level it names the tougher ones (a body is tougher by its own word, Enemy.tougher).",
        *([f"THE TREE IS A PROOF BED: {bed}."] if bed else []),
        *([f"OVER THE MAIN ITS NAME SAYS THE TREE OF THE STILLS HOLDS, not on main at the making: {OVER}."] if OVER else []),
        "THE QUESTION: does a tougher body keep its tougher look under a hit, in the ice and dying, or fall to the first picture for a step? THE ANSWER, MEASURED: IT KEEPS IT. From the first tick a level held a regular with a further picture the scene was asked its list on every tick under the player's Flashing on, reduced and off, and every draw of such a body was noted by the word of its body and the state its item says: no draw of a body with the word carried another picture than the further or laid a frame or a made shape of the first part, and none without the word carried a picture or laid a frame of the further part. A body the rules hold no more (a dying one) is noted by the word it carried on the last tick it lived.",
        *[w for key in keys for w in got[key][5]],
        f"THE STILLS are of a second ride of the same seed to the tick the first ride kept: of each state the tick a body in it stood well inside the view with the fewest other living bodies within {said['nearL']} L of it and, of equals, farthest from the knight (a hit on its first ticks, the hold after {said['heldInto']} ticks, a death between three and six tenths of its clip); the second ride asks the scene whether that body is in that state there and stops if not. The plain and the tougher of a pair are not the same pose, tick or place. A hit's three stills are ONE tick drawn under the three Flashings. The script stops where two stills set side by side are the same picture (differ.py).",
        "WHAT A FRESH EYE WOULD FAULT, by the kinds of kit/FAULTS.md (the painter's word, no measure): see the bodies' report of this sheet.",
        "THE SHEET'S FLOOR is land 1's painted floor as the game draws it.",
        STATUS,
    ]
    return body, words


def write(said, got, sheets, bed, faults):
    os.makedirs(PROOF, exist_ok=True)
    for f in os.listdir(PROOF):
        if f.startswith(STEM):
            os.remove(os.path.join(PROOF, f))
    files = []
    for keys, by, (body, words), flag in sheets:
        if faults.get(flag):
            words = [w if not w.startswith('WHAT A FRESH EYE') else faults[flag] for w in words]
        if said['tree'] != S.tree().removeprefix('TREE: '):
            words = [*words[:-1], f"THE STILLS are of the tree {said['tree']}; the sheet is laid from them by the tree named below.", words[-1]]
        out = S.legend(body, f"A TOUGHER BODY UNDER A HIT (FLASHING ON, REDUCED, OFF), HELD IN THE ICE AND DYING, beside the plain body in the same state, on {by}", words)
        file = f"{STEM}, {by}, {S.main_of()}{' with the join' if bed else ''}{' with ' + OVER if OVER else ''} - {out.width}x{out.height}.jpg"
        size = S.write(out, os.path.join(PROOF, file))
        files.append(file)
        print(f'WROTE {file} ({size} bytes)')
    record = {
        'tree': said['tree'], **({'bed': bed} if bed else {}), **({'over': OVER} if OVER else {}), 'browser': said['browser'], 'drawing': said['drawing'], 'page': said['page'],
        'seed': said['seed'], 'stepHz': said['stepHz'], 'tier2FromLevel': said['tier2FromLevel'], 'word': said['word'], 'ride': said['ride'], 'starter': said['starter'], 'keptAlive': said['keptAlive'], 'within': said['within'],
        'flashings': said['flashings'], 'heldInto': said['heldInto'], 'nearL': said['nearL'], 'boxRadii': said['boxRadii'],
        'windows': {key: g[1] for key, g in got.items()},
        'wrong': sum(g[2] for g in got.values()),
        'stillsDiffer': {k: v for g in got.values() for k, v in g[3].items()},
        'sheets': files,
    }
    json.dump(record, open(os.path.join(PROOF, RECORD), 'w'), indent=1)
    open(os.path.join(PROOF, RECORD), 'a').write('\n')
    print(f'WROTE {RECORD}')


if __name__ == '__main__':
    # --fault "<the line of what a fresh eye would fault>" of the first sheet, --fault2 of the second: the painter's
    # word, written after that sheet was looked at whole
    faults = {flag: sys.argv[sys.argv.index(flag) + 1] for _keys, _by, flag in SHEETS if flag in sys.argv}
    # --bed "<words>": what the measured tree is beyond the main its name says (a join made for the proof)
    bed = sys.argv[sys.argv.index('--bed') + 1] if '--bed' in sys.argv else None
    # --over "<words>": what the tree of the stills holds over that main and main does not yet (a hand-in under trial);
    # the sheets' names and legends say it
    OVER = sys.argv[sys.argv.index('--over') + 1] if '--over' in sys.argv else None
    write(*main(bed), bed, faults)
