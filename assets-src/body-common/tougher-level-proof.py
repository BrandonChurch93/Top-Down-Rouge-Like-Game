#!/usr/bin/env python3
"""THE TOUGHER FORM IN THE REAL LEVEL, BODY BY BODY: the record and the two sheets (the mapper's rows O1438 and O1426;
the lead's order of Dec 7, 2026, 3:28 PM MT: "your proof that a tougher body is drawn with its further picture in the
game on the computer and the upright phone at true size, one sheet"; the mapper's row O1995, by its owner's words:
"The iPad and the sideways phone", a second sheet for those two).

Reads what src/world/bodies/dev/tougher-level.mjs wrote under out/work/bodies/tougher-level/<window>/ for the
four windows: levels of land 1 played by the rules in the bodies' page with the game's own
lines, the last level before the setting `tier2_from_level` and from the level it names upward; for each regular with
a further picture, BY THE WORD OF THE BODY each drawn item names (Enemy.tougher), the `picture` the item carried and
the part of every frame the register's painter laid, and a still at 100 percent of a body without the word and of one
with it.

The script STOPS, and writes nothing, where
  - a measure was not made on a clean tree, or the windows are not of one tree, seed and ride,
  - a drawn picture did not agree with the word of its body (THE GATE), or an item named no body of the state,
  - a body with the word laid a frame of the first part, or one without it a frame of the tougher part,
  - in the level before the setting's a body carried the word,
  - no regular with a further picture was met with the word in a window (one never met is named `notMet` in the
    record and on the sheet with the reason, and is not measured),
  - the two stills of one regular, set side by side, are one and the same picture (differ.py).

Writes assets-src/body-common/proof/tougher-level.json (tests/world/bodies/tougher-level.test.ts holds it) and two
sheets, one for two windows.

  python3 assets-src/body-common/tougher-level-proof.py [--bed "<what the tree is, beyond its main>"] [--fault "<line>"]
       [--fault2 "<line>"] [--over "<what stands over the main in the tree the stills are of, not yet on main>"]
"""
import hashlib, json, os, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import sheet as S
import differ as D

OUT = os.path.join(ROOT, 'out', 'work', 'bodies', 'tougher-level')
RECORD = 'tougher-level.json'
PROOF = os.path.join(HERE, 'proof')
STEM = "Dusk Knight - The tougher form in the real level, body by body, a regular without the word and one with it at 100 percent and enlarged"
STATUS = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."
# what the measure stands on of the bodies' own: a change of it after the measure makes its test red
SOURCES = ['src/world/bodies/index.ts']
# the four windows, by the names of config/showcase.json, in the sheets' order
WINDOWS = {'wide': 'the computer (wide)', 'phoneUpright': 'the upright phone', 'ipad': 'the iPad', 'phoneSideways': 'the sideways phone'}
# a sheet is of two windows (the 3 MB of a proof sheet): its windows, what its name says them by, the flag of its fault line
SHEETS = [
    (('wide', 'phoneUpright'), 'the computer and the upright phone', '--fault'),
    (('ipad', 'phoneSideways'), 'the iPad and the sideways phone', '--fault2'),
]
OVER = None
LARGE = 3          # the enlarged cell: each pixel of the still this many times, no smoothing
# the field cell: this many of his radii to each side of the body with the word, of the probe's wider cut (the sheet's 3 MB).
# PICK, Dec 12, 2026: 7, was 8; with the Battering Rammer a third body on each sheet, the sheet of the iPad and the
# sideways phone came to 3,039,719 bytes at 8 (the lead's rule of Dec 3, 8:41 PM MT: no proof over 3 MB).
FIELD_RADII = 7
PAD, GAP = 10, 16
GROUND, WORDS, MARK = (24, 24, 26), (236, 236, 236), (236, 236, 236)
NAMES = {'enemy_la1_brigand_crossbowman': 'Brigand Crossbowman', 'enemy_la1_warhorn_herald': 'Warhorn Herald', 'enemy_la1_battering_rammer': 'Battering Rammer'}


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def stop(why):
    sys.exit(f'STOPPED, nothing written: {why}')


def name_of(look):
    return NAMES.get(look, look)


def gate(where, look, n, first_only):
    """THE GATE of one look in one level: every drawn picture agrees with the word of its body."""
    if n['disagree'] or n['noBody']:
        stop(f"{where}: {look}: {n['disagree']} draw(s) whose picture is not the word's, {n['noBody']} whose item names no body")
    a, b = n['plain'], n['tougher']
    if a['draws'] and (list(a['pictures']) != ['none'] or a['parts'].get(n['further'], 0) != 0 or a['parts'].get(n['first'], 0) == 0):
        stop(f"{where}: {look} without the word: pictures {a['pictures']}, frames by part {a['parts']}: the first part alone was awaited")
    if b['draws'] and (list(b['pictures']) != [str(n['picture'])] or b['parts'].get(n['first'], 0) != 0 or b['parts'].get(n['further'], 0) == 0):
        stop(f"{where}: {look} with the word: pictures {b['pictures']}, frames by part {b['parts']}: the tougher part alone was awaited")
    if first_only and b['draws']:
        stop(f"{where}: {look}: {b['draws']} draw(s) of a body with the word in the level before the setting's")


def window(key):
    """One window's measure: its facts for the record, its rows for the sheet, its words for the legend."""
    path = os.path.join(OUT, key, 'TOUGHER-LEVEL.json')
    if not os.path.exists(path):
        stop(f"no measure of {WINDOWS[key]}: node src/world/bodies/dev/tougher-level.mjs --window {key}")
    said = json.load(open(path))
    if 'no uncommitted file' not in said['tree']:
        stop(f"{key}: the measure is not of a clean tree: {said['tree']}")
    if said['window'] != key or said['word'] != 'Enemy.tougher':
        stop(f"{key}: the measure is of the window {said['window']} and the word {said.get('word')}")
    first, levels = said['levels']['first'], said['levels']['tougher']
    where = lambda lv: f"{key} {lv['level']}"
    if first['wordHeld'] is not None:
        stop(f"{where(first)}: a body carried the word at tick {first['wordHeld']['tick']}: the level is before the setting's")
    disagreements = 0
    for lv in (first, *levels):
        for look, n in lv['said'].items():
            gate(where(lv), look, n, lv is first)
            disagreements += n['disagree']
    still = lambda s: {k: s[k] for k in ('level', 'word', 'look', 'form', 'id', 'tick', 'waveS', 'sha256', 'side', 'radiusPx', 'pxPerL')} | {'file': os.path.basename(s['file'])}
    note = lambda n: {k: n[k] for k in ('plain', 'tougher', 'disagree', 'noBody')}
    looks, not_met, differ, rows, counts = {}, {}, {}, [], []
    font = ImageFont.load_default(size=17)
    for line in first['lines']:
        look = line['look']
        lv = next((l for l in levels if any(s['look'] == look and s['word'] == 'tougher' for s in l['stills'])), None)
        if lv is None:
            # a regular no level showed with the word is NAMED, not measured: the record and the legend say why
            not_met[look] = [{'level': l['level'], 'withinS': u['withinS'],
                              'why': f"no living regular of him carrying the word stood well inside the view (the ride stood at tick {u['rideStoodAtTick']}, the wave's clock at {u['waveS']:.1f} s"
                                     + (f", the run ended: {u['runEnded']}" if u['runEnded'] else '') + f"; the level then held {u['heldThen']} such, forms of him {u['formsThen'] or 'none'})"}
                             for l in levels for u in l['notFound'] if u['look'] == look and u['word'] == 'tougher']
            if not not_met[look]:
                stop(f"{key}: {look}: no level shows him with the word and none says why")
            continue
        b = next(s for s in lv['stills'] if s['look'] == look and s['word'] == 'tougher')
        a = next((s for s in lv['stills'] if s['look'] == look and s['word'] == 'plain'), None)
        elsewhere = None
        if a is None:
            a = next((s for s in first['stills'] if s['look'] == look and s['word'] == 'plain'), None)
            if a is None:
                stop(f"{key}: {look}: no body of him without the word stood well inside the view in {lv['level']} nor in {first['level']}")
            u = next(u for u in lv['notFound'] if u['look'] == look and u['word'] == 'plain')
            elsewhere = (f"no living regular of him without the word stood well inside the view in {lv['level']} in {u['withinS']} s of the rules' clock "
                         f"(the ride stood at tick {u['rideStoodAtTick']}; the level then held {u['heldThen']} such): his plain still is of {first['level']}")
        n = lv['said'][look]
        if n['tougher']['draws'] == 0:
            stop(f"{where(lv)}: {look} was met with the word and not drawn")
        if lv['wordHeld'] is None:
            stop(f"{where(lv)}: {look} was met with the word and the ride saw no body carry it")
        ia, ib = Image.open(os.path.join(ROOT, a['file'])).convert('RGB'), Image.open(os.path.join(ROOT, b['file'])).convert('RGB')
        # the view's scale is the tick's own (the camera's): where the two boxes of four radii differ in size, the
        # middle both hold is what is set against each other; the cells show each still whole
        side = min(ia.width, ib.width)
        mid = lambda im: im.crop(((im.width - side) // 2, (im.height - side) // 2, (im.width - side) // 2 + side, (im.height - side) // 2 + side))
        D.must_differ(mid(ia), mid(ib), f"{key}, {look}, plain of {a['level']} beside tougher of {b['level']}")
        differ[f'{key} {look}'] = D.measure(mid(ia), mid(ib))[1]
        looks[look] = {'level': lv['level'], 'said': note(n), 'firstWord': {'tick': b['tick'], 'waveS': b['waveS'], 'id': b['id']}, 'wordFirstHeld': lv['wordHeld'],
                       'beside': b['beside'], 'heldThen': b['heldThen'], 'stills': {'plain': still(a), 'tougher': still(b)}} | ({'plainElsewhere': elsewhere} if elsewhere else {})
        field = Image.open(os.path.join(ROOT, b['field']['file'])).convert('RGB')
        fx, fy = round(b['px'] - b['field']['x']), round(b['py'] - b['field']['y'])
        half = round(FIELD_RADII * b['radiusPx'])
        x0, y0 = max(0, min(field.width - 2 * half, fx - half)), max(0, min(field.height - 2 * half, fy - half))
        field, fx, fy = field.crop((x0, y0, min(field.width, x0 + 2 * half), min(field.height, y0 + 2 * half))), fx - x0, fy - y0
        # the field with a mark OUTSIDE the picture: a tick above and one to the left, at his column and his row
        framed = Image.new('RGB', (field.width + 14, field.height + 14), GROUND)
        framed.paste(field, (14, 14))
        fd = ImageDraw.Draw(framed)
        fd.polygon([(14 + fx - 6, 1), (14 + fx + 6, 1), (14 + fx, 12)], fill=MARK)
        fd.polygon([(1, 14 + fy - 6), (1, 14 + fy + 6), (12, 14 + fy)], fill=MARK)
        cells = [ia, ib, ia.resize((ia.width * LARGE, ia.height * LARGE), Image.NEAREST), ib.resize((ib.width * LARGE, ib.height * LARGE), Image.NEAREST), framed]
        probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
        head = (f"{WINDOWS[key].upper()} {said['width']}x{said['height']}: a regular {name_of(look)}. The cells from the left: without the word in {a['level']} at tick {a['tick']}, the part {line['first']}, 100 percent "
                f"({a['pxPerL']:.1f} px a L); with the word in {b['level']} at tick {b['tick']}, the part {line['further']}, 100 percent ({b['pxPerL']:.1f} px a L); the same two with each pixel {LARGE} times; "
                f"the field round the body with the word on that tick, 100 percent, the two ticks outside the picture at his column and his row.")
        wide = sum(im.width for im in cells) + GAP * (len(cells) - 1)
        lines = S.wrap(probe, head, font, wide)
        top = 24 * len(lines) + 6
        row = Image.new('RGB', (max(wide, max(int(probe.textlength(l, font=font)) for l in lines) + 4), top + max(im.height for im in cells)), GROUND)
        draw, x = ImageDraw.Draw(row), 0
        for i, l in enumerate(lines):
            draw.text((0, 2 + 24 * i), l, font=font, fill=WORDS)
        for im in cells:
            row.paste(im, (x, top))
            x += im.width + GAP
        rows.append(row)
        t, p = n['tougher'], n['plain']
        counts.append(f"{name_of(look)} in {lv['level']}: with the word {t['draws']} draws, picture {list(t['pictures'])[0]}, frames by part {t['parts']}; without it {p['draws']} draws"
                      + (f", no picture, frames by part {p['parts']}" if p['draws'] else '') + f"; draws whose picture is not the word's: {n['disagree']}. "
                      f"The level's first body with the word at tick {lv['wordHeld']['tick']} (the wave's clock at {lv['wordHeld']['waveS']:.1f} s), {lv['wordHeld']['plainHeld']} living regulars without it then; "
                      f"his own first well inside the view at tick {b['tick']} (the wave's clock at {b['waveS']:.1f} s), regulars of every look then: in the view {b['beside']['plain']} without the word and {b['beside']['tougher']} with it, in the level {b['heldThen']['plain']} and {b['heldThen']['tougher']}"
                      + (f". HIS PLAIN STILL IS OF ANOTHER LEVEL: {elsewhere}" if elsewhere else ''))
    if not looks:
        stop(f"{key}: no regular with a further picture was met with the word: {not_met}")
    first_said = {look: note(n) for look, n in first['said'].items() if n['plain']['draws'] > 0}
    words = [f"{WINDOWS[key].upper()}, MEASURED: " + ' | '.join(counts) + f". In {first['level']}, ridden to tick {first['rideStoodAtTick']}: no body carried the word; "
             + '; '.join(f"{name_of(look)} {n['plain']['draws']} draws, no picture, frames by part {n['plain']['parts']}" for look, n in first_said.items()) + '.']
    if not_met:
        words.append(f"{WINDOWS[key].upper()}, NOT MET, NOT MEASURED: " + '; '.join(f"{name_of(look)}: " + ', '.join(f"in {u['level']} within {u['withinS']} s {u['why']}" for u in us) for look, us in not_met.items()) + '. His tougher part in the real level stays owed in this window.')
    fact = {'width': said['width'], 'height': said['height'], 'capRow': said['capRow'],
            'first': {'level': first['level'], 'wordHeld': first['wordHeld'], 'rideStoodAtTick': first['rideStoodAtTick'], 'said': first_said},
            'looks': looks, 'notMet': not_met, 'levelsRidden': [first['level'], *[l['level'] for l in levels]]}
    return said, fact, disagreements, differ, rows, words


def main(bed):
    got = {key: window(key) for key in WINDOWS}
    saids = [g[0] for g in got.values()]
    for k in ('tree', 'seed', 'ride', 'within', 'after', 'stepHz', 'tier2FromLevel', 'browser', 'drawing', 'page'):
        if len({json.dumps(s[k]) for s in saids}) != 1:
            stop(f"the windows' measures are not of one {k}: {[s[k] for s in saids]}")
    said = saids[0]
    return said, got, [(keys, by, sheet_of(said, got, keys, bed), flag) for keys, by, flag in SHEETS]


def sheet_of(said, got, keys, bed):
    """One sheet's picture and its legend's words: the rows and the measures of its windows alone."""
    rows = [r for key in keys for r in got[key][4]]
    body = Image.new('RGB', (max(r.width for r in rows) + 2 * PAD, sum(r.height for r in rows) + GAP * (len(rows) - 1) + 2 * PAD), GROUND)
    y = PAD
    for r in rows:
        body.paste(r, (PAD, y))
        y += r.height + GAP
    words = [
        f"THE REAL LEVEL (the mapper's rows O1438, O1426 and O1995; the lead's orders of Dec 7, 2026, 3:28 PM MT and Dec 8, 1:04 PM MT: the four windows on one tree, two sheets): land 1 as the game draws it, levels started by the rules themselves in the bodies' page with the game's own lines, seed {said['seed']}, the page's rider (he goes at a fight's giant or boss, so that the wave's clock goes on), the knight kept alive, each level ridden once for at most {said['within']} s of the rules' clock. No judged ride of a level of the tougher tier stands in judged/: the ride is the page's own.",
        *([f"THE TREE IS A PROOF BED: {bed}."] if bed else []),
        *([f"OVER THE MAIN ITS NAME SAYS THE TREE OF THE STILLS HOLDS, not on main at the making: {OVER}."] if OVER else []),
        f"THE WORD: a body is tougher by its own word (Enemy.tougher, written at its spawn; the director's tier turns one learned role a block of the minute pattern). The setting tier2_from_level is {said['tier2FromLevel']}: the level before it and the levels from it on were ridden. On the first tick a living body of the look stood well inside the view, without the word and with it, that tick and the {said['after']} steps after it were drawn, and a note round the register's own painter wrote down, by the word of the body each item names, the picture the item carried and the part of every frame laid.",
        *[w for key in keys for w in got[key][5]],
        "Each still is that first tick, cut at 100 percent of the game's window, four of his radii to each side (the view's scale is that tick's own, said over each cell): the two of a row are not the same pose and not the same place. The script stops where a drawn picture does not agree with the word of its body, where a frame of the wrong part is laid, and where the two stills of a row are one picture.",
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
        out = S.legend(body, f"THE TOUGHER FORM IN THE REAL LEVEL, BODY BY BODY: a regular without the word and one with it, on {by}", words)
        file = f"{STEM}, {by}, {S.main_of()}{' with the join' if bed else ''}{' with ' + OVER if OVER else ''} - {out.width}x{out.height}.jpg"
        size = S.write(out, os.path.join(PROOF, file))
        files.append(file)
        print(f'WROTE {file} ({size} bytes)')
    record = {
        'tree': said['tree'], **({'bed': bed} if bed else {}), **({'over': OVER} if OVER else {}), 'browser': said['browser'], 'drawing': said['drawing'], 'page': said['page'],
        'sources': {f: sha(os.path.join(ROOT, f)) for f in SOURCES},
        'seed': said['seed'], 'stepHz': said['stepHz'], 'tier2FromLevel': said['tier2FromLevel'], 'word': said['word'], 'ride': said['ride'], 'within': said['within'], 'after': said['after'],
        'windows': {key: g[1] for key, g in got.items()},
        'disagreements': sum(g[2] for g in got.values()),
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
