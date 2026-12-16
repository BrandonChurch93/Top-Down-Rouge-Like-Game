#!/usr/bin/env python3
"""A TOUGHER BODY IN THE REAL LEVEL ON A CLEAR GROUND, THE STILL CHOSEN BY HAND: the record and the sheets (the
mapper's row O1995, by its owner's words of Dec 8, 2026: "no still was chosen for a clear ground"; the keeper's word
of Dec 13, 2026, 2:31 AM MT: "the still for a clear ground chosen by hand, by script, no take").

Reads what `node src/world/bodies/dev/tougher-level.mjs --window <window> --clear <seconds>
--out out/work/bodies/tougher-clear/<window>` wrote for the four windows: levels of land 1 played by the rules alone
in the bodies' page (no stored ride), and for each regular with a further picture a body without the word and one
with it, each followed from the tick the ride met it well inside the view and cut again each time it stood clearer of
the other living bodies in the view. THAT TICK is his first of the level for the first body a level's ride met; a
body met after another was followed is met where the ride seeks again (while one is followed no other is watched):
the run says so (`metAtIs`) and the record and the sheets carry its words.
WHAT "CLEAR" MEASURES: the gap from the body's rim to the rim of the nearest other living body in the view, in
thousandths of the body's own radius. NOT MEASURED: the knight, the effects, the floor's props; of those the
choosing eye alone speaks.

THREE WAYS:
  python3 assets-src/body-common/tougher-clear-proof.py --look
      lays every cut of every followed body side by side, a sheet a window, under out/work/bodies/tougher-clear/
      (scratch of the tree, for the choosing eye; nothing of proof/ is written).
  python3 assets-src/body-common/tougher-clear-proof.py --draft --choose "<window> <look> <word> <tick> <why>" ...
      the two sheets alone, under out/work/bodies/tougher-clear/draft/ (scratch of the tree), to be looked at whole
      before a fault line is written of them; no record, nothing of proof/ is written.
  python3 assets-src/body-common/tougher-clear-proof.py --choose "<window> <look> <word> <tick> <why, in words>" ...
       [--fault "<line>"] [--fault2 "<line>"]
      one --choose for every followed body (<look>: the end of the look's id, as `crossbowman`; <word>: plain or
      tougher; <tick>: the tick of one of its cuts). THE CHOICE IS THE HAND'S: the script takes it as given, checks
      that it is a cut of the ride and writes it down with its why. --fault, --fault2: what a fresh eye would fault
      on the first and the second sheet, written after that sheet's draft was looked at whole.

The script STOPS, and writes nothing, where a window's run is missing, was not made with --clear or on a clean tree,
the windows are not of one tree, seed and ride, a cut's picture is not the one the run summed, a followed body has no
choice or two, a choice names no cut of the ride or carries no why, no regular was met with the word in a window, a
sheet would be over the 3 MB of a proof sheet, or a sheet of this stem lies under another name where it would write.
IT REMOVES NOTHING: such a sheet is named by its whole path, and its removal is asked of the keeper of the machine.

Writes assets-src/body-common/proof/tougher-clear.json (tests/world/bodies/tougher-clear.test.ts holds it) and two
sheets, one for two windows. A still is a proof of what the game draws: it judges no look and calls none finished.
"""
import hashlib, io, json, os, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import sheet as S

OUT = os.path.join(ROOT, 'out', 'work', 'bodies', 'tougher-clear')
RECORD = 'tougher-clear.json'
PROOF = os.path.join(HERE, 'proof')
STEM = "Dusk Knight - A tougher body in the real level on a clear ground beside the tick the ride met it at, the still chosen by hand, WORKING PICTURE NOT APPROVED, at 100 percent and enlarged"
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
LARGE = 3          # the enlarged cell: each pixel of the still this many times, no smoothing
FIELD_RADII = 8    # the field cell: this many of his radii to each side of the body, of the run's wider cut (the sheet's 3 MB)
PAD, GAP = 10, 16
GROUND, WORDS, MARK = (24, 24, 26), (236, 236, 236), (236, 236, 236)
NAMES = {'enemy_la1_brigand_crossbowman': 'Brigand Crossbowman', 'enemy_la1_warhorn_herald': 'Warhorn Herald'}
ORDER = ('tougher', 'plain')


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def stop(why):
    sys.exit(f'STOPPED, nothing written: {why}')


def name_of(look):
    return NAMES.get(look, look)


def radii(milli):
    """A gap for the eye: in radii, two places; none in the view."""
    return 'no other body in the view' if milli is None else f'{milli / 1000:.2f} of his radii'


def window(key):
    """One window's run: its facts, and for each regular with a further picture the bodies followed (by word)."""
    path = os.path.join(OUT, key, 'TOUGHER-LEVEL.json')
    if not os.path.exists(path):
        stop(f"no run of {WINDOWS[key]}: node src/world/bodies/dev/tougher-level.mjs --window {key} --clear <seconds> --out out/work/bodies/tougher-clear/{key}")
    said = json.load(open(path))
    if 'no uncommitted file' not in said['tree']:
        stop(f"{key}: the run is not of a clean tree: {said['tree']}")
    if said['window'] != key or said['word'] != 'Enemy.tougher':
        stop(f"{key}: the run is of the window {said['window']} and the word {said.get('word')}")
    if not said.get('clearS'):
        stop(f"{key}: the run was made without --clear")
    first, levels = said['levels']['first'], said['levels']['tougher']
    looks, not_met = {}, {}
    for line in first['lines']:
        look = line['look']
        lv = next((l for l in levels if any(s['look'] == look and s['word'] == 'tougher' for s in l['stills'])), None)
        if lv is None:
            # a regular no level showed with the word is NAMED, not followed: the record and the legend say why
            not_met[look] = [{'level': l['level'], 'withinS': u['withinS'],
                              'why': f"no living regular of him carrying the word stood well inside the view (the ride stood at tick {u['rideStoodAtTick']}"
                                     + (f", the run ended: {u['runEnded']}" if u['runEnded'] else '') + f"; the level then held {u['heldThen']} such)"}
                             for l in levels for u in l['notFound'] if u['look'] == look and u['word'] == 'tougher']
            if not not_met[look]:
                stop(f"{key}: {look}: no level shows him with the word and none says why")
            continue
        by_word = {'tougher': next(s for s in lv['stills'] if s['look'] == look and s['word'] == 'tougher')}
        plain = next((s for s in lv['stills'] if s['look'] == look and s['word'] == 'plain'), None) or next((s for s in first['stills'] if s['look'] == look and s['word'] == 'plain'), None)
        if plain is not None:
            by_word['plain'] = plain
        for word, s in by_word.items():
            cuts = (s.get('clear') or {}).get('cuts') or []
            if not cuts or cuts[0]['tick'] != s['tick']:
                stop(f"{key}: {look} {word}: the run holds no cut of the tick he was met at, {s['tick']}")
            for c in cuts:
                for f, want in ((c['file'], c['sha256']), (c['field']['file'], c['field']['sha256'])):
                    if sha(os.path.join(ROOT, f)) != want:
                        stop(f"{key}: {f} is not the picture the run summed")
        looks[look] = by_word
    if not looks:
        stop(f"{key}: no regular with a further picture was met with the word")
    return said, looks, not_met


def field_cell(cut):
    """The field round the body on a cut's tick at 100 percent, FIELD_RADII of his radii each way, of the run's wider cut; his box marked by four corners outside it."""
    f = cut['field']
    im = Image.open(os.path.join(ROOT, f['file'])).convert('RGB')
    r = cut['radiusPx']
    half = round(FIELD_RADII * r)
    cx, cy = cut['px'] - f['x'], cut['py'] - f['y']
    x0, y0 = max(0, min(im.width - 2 * half, round(cx - half))), max(0, min(im.height - 2 * half, round(cy - half)))
    cell = im.crop((x0, y0, min(im.width, x0 + 2 * half), min(im.height, y0 + 2 * half)))
    d = ImageDraw.Draw(cell)
    bx, by, side, arm = cut['x'] - f['x'] - x0, cut['y'] - f['y'] - y0, cut['side'], max(6, round(r / 2))
    for px, py, sx, sy in ((bx, by, 1, 1), (bx + side, by, -1, 1), (bx, by + side, 1, -1), (bx + side, by + side, -1, -1)):
        d.line([(px, py), (px + sx * arm, py)], fill=MARK, width=1)
        d.line([(px, py), (px, py + sy * arm)], fill=MARK, width=1)
    return cell


def box_cell(cut, times):
    im = Image.open(os.path.join(ROOT, cut['file'])).convert('RGB')
    return im.resize((im.width * times, im.height * times), Image.NEAREST) if times != 1 else im


def row_of(cells, font):
    """Cells side by side, each under its words (a list of lines)."""
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    line = round(font.size * 1.3)
    laid = []
    for words, im in cells:
        lines = [l for w in words for l in S.wrap(probe, w, font, max(im.width, 200))]
        laid.append((lines, im))
    top = max(len(lines) for lines, _ in laid) * line + 6
    width = sum(max(im.width, 200) for _, im in laid) + GAP * (len(laid) - 1)
    out = Image.new('RGB', (width, top + max(im.height for _, im in laid)), GROUND)
    d, x = ImageDraw.Draw(out), 0
    for lines, im in laid:
        for i, l in enumerate(lines):
            d.text((x, i * line), l, font=font, fill=WORDS)
        out.paste(im, (x, top))
        x += max(im.width, 200) + GAP
    return out


def stack(rows):
    width = max(r.width for r in rows) + 2 * PAD
    out = Image.new('RGB', (width, sum(r.height for r in rows) + GAP * (len(rows) - 1) + 2 * PAD), GROUND)
    y = PAD
    for r in rows:
        out.paste(r, (PAD, y))
        y += r.height + GAP
    return out


def band(text, font, width):
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    lines = S.wrap(probe, text, font, width)
    out = Image.new('RGB', (width, round(font.size * 1.4) * len(lines) + 4), GROUND)
    d = ImageDraw.Draw(out)
    for i, l in enumerate(lines):
        d.text((0, i * round(font.size * 1.4)), l, font=font, fill=WORDS)
    return out


def look_sheets(got):
    """--look: every cut of every followed body, a sheet a window, in the scratch of the tree."""
    font = ImageFont.load_default(size=15)
    for key, (said, looks, _not_met) in got.items():
        rows = []
        for look, by_word in looks.items():
            for word in ORDER:
                if word not in by_word:
                    continue
                s = by_word[word]
                rows.append(band(f"{key}: {name_of(look)}, {word.upper()}, id {s['id']}, {s['level']}; {len(s['clear']['cuts'])} cuts; the following ended because {s['clear']['ended']}", font, 1800))
                cuts = s['clear']['cuts']
                for i in range(0, len(cuts), 4):
                    rows.append(row_of([([f"tick {c['tick']}", f"gap {radii(c['gapMilliRadii'])}", f"{c['others']} others in the view"], im)
                                        for c in cuts[i:i + 4] for im in (field_cell(c), box_cell(c, 2))][:8], font))
        out = stack(rows)
        path = os.path.join(OUT, f'LOOK-{key}.png')
        out.save(path)
        print(f'WROTE {os.path.relpath(path, ROOT)} ({out.width}x{out.height})')


def choices():
    """--choose "<window> <look> <word> <tick> <why>": the hand's choices, by (window, look's end, word)."""
    got = {}
    for i, a in enumerate(sys.argv):
        if a != '--choose':
            continue
        parts = sys.argv[i + 1].split(' ', 4)
        if len(parts) != 5 or parts[0] not in WINDOWS or parts[2] not in ORDER or not parts[3].isdigit() or not parts[4].strip():
            stop(f'--choose "{sys.argv[i + 1]}": it asks "<window> <look> <word> <tick> <why, in words>"')
        k = (parts[0], parts[1], parts[2])
        if k in got:
            stop(f'--choose: two choices for {k}')
        got[k] = (int(parts[3]), parts[4].strip())
    return got


def main(faults):
    got = {key: window(key) for key in WINDOWS}
    saids = [g[0] for g in got.values()]
    said = saids[0]
    for k in ('tree', 'seed', 'ride', 'within', 'clearS', 'stepMilliRadii', 'stepHz', 'tier2FromLevel', 'measuredAgainst', 'notMeasured', 'metAtIs'):
        if any(s[k] != said[k] for s in saids):
            stop(f"the windows are not of one {k}: {[s[k] for s in saids]}")
    if '--look' in sys.argv:
        look_sheets(got)
        return
    chosen, used = choices(), set()
    windows = {}
    for key, (s, looks, not_met) in got.items():
        out = {}
        for look, by_word in looks.items():
            out[look] = {}
            for word, st in by_word.items():
                mine = [k for k in chosen if k[0] == key and look.endswith(k[1]) and k[2] == word]
                if len(mine) != 1:
                    stop(f"{key}: {look} {word}: {len(mine)} choices; one --choose is asked for every followed body")
                used.add(mine[0])
                tick, why = chosen[mine[0]]
                cut = next((c for c in st['clear']['cuts'] if c['tick'] == tick), None)
                if cut is None:
                    stop(f"{key}: {look} {word}: tick {tick} is no cut of the ride (its cuts: {[c['tick'] for c in st['clear']['cuts']]})")
                out[look][word] = {
                    'level': st['level'], 'id': st['id'], 'metAt': st['tick'],
                    'cuts': [{k: c[k] for k in ('tick', 'gapMilliRadii', 'others', 'sha256')} for c in st['clear']['cuts']],
                    'ended': st['clear']['ended'],
                    'chosen': {'tick': tick, 'sha256': cut['sha256'], 'by': 'hand', 'why': why},
                }
        windows[key] = {'width': s['width'], 'height': s['height'], 'looks': out, 'notMet': not_met}
    if used != set(chosen):
        stop(f"--choose names what no run followed: {sorted(set(chosen) - used)}")

    # every sheet is laid and summed in memory first: nothing is written before every check has passed
    draft = '--draft' in sys.argv
    to = os.path.join(OUT, 'draft') if draft else PROOF
    made = []
    font = ImageFont.load_default(size=17)
    for keys, by, flag in SHEETS:
        rows, words = [], []
        for key in keys:
            _s, looks, not_met = got[key]
            rows.append(band(f"{WINDOWS[key].upper()}, {windows[key]['width']}x{windows[key]['height']}", ImageFont.load_default(size=22), 1600))
            for look, by_word in looks.items():
                cells = []
                for word in ORDER:
                    if word not in by_word:
                        continue
                    st, rec = by_word[word], windows[key]['looks'][look][word]
                    first = st['clear']['cuts'][0]
                    pick = next(c for c in st['clear']['cuts'] if c['tick'] == rec['chosen']['tick'])
                    who = f"{name_of(look)}, {'WITH the word (tougher)' if word == 'tougher' else 'without the word (plain)'}, {st['level']}"
                    if word == 'tougher':
                        cells.append(([who, f"MET AT tick {first['tick']}", f"gap {radii(first['gapMilliRadii'])}; {first['others']} others"], field_cell(first)))
                    cells.append(([who, f"CHOSEN BY HAND, tick {pick['tick']}", f"gap {radii(pick['gapMilliRadii'])}; {pick['others']} others"], field_cell(pick)))
                    cells.append(([f"the chosen still, each pixel {LARGE} times"], box_cell(pick, LARGE)))
                    count = len(st['clear']['cuts'])
                    span = f"1 cut (tick {first['tick']}" if count == 1 else f"{count} cuts (ticks {first['tick']} to {st['clear']['cuts'][-1]['tick']}"
                    words.append(f"{WINDOWS[key]}, {name_of(look)} {word}: of {span}; the following ended because {st['clear']['ended']}) the hand chose tick {pick['tick']}: {rec['chosen']['why']}")
                rows.append(row_of(cells, font))
            for look, why in not_met.items():
                words.append(f"{WINDOWS[key]}, {name_of(look)}: NOT MET with the word and not followed: " + '; '.join(f"{u['level']}, {u['withinS']} s: {u['why']}" for u in why))
        body = stack(rows)
        lines = [
            "WORKING PICTURE, NOT APPROVED. A proof of what the game draws; it judges no look and calls none finished. The mapper's row O1995.",
            f"BUILT: every picture is a cut of the game's own window in a level of land 1, played by the rules alone in the bodies' page (no stored ride), seed {said['seed']}. The field cells are at 100 percent; four corners mark the box of the still.",
            f"HOW: from the tick the ride met a body well inside the view the same ride went on for at most {said['clearS']} s of the rules' clock and cut him again each time he stood clearer by {said['stepMilliRadii'] / 1000:.2f} of his radius than in every cut before. CLEAR IS MEASURED AGAINST {said['measuredAgainst']} ALONE, rim to rim. NOT MEASURED: {', '.join(said['notMeasured'])}: of those the choosing eye alone speaks.",
            f"\"MET AT\" on this sheet is {said['metAtIs']}.",
            f"THE STILLS WERE CUT ON THE TREE {said['tree']}; the last line names the tree this sheet was laid on.",
            *words,
            *([f"WHAT A FRESH EYE WOULD FAULT: {faults[flag]}"] if flag in faults else []),
            STATUS,
        ]
        sheet = S.legend(body, f"A TOUGHER BODY IN THE REAL LEVEL ON A CLEAR GROUND, THE STILL CHOSEN BY HAND, beside the tick the ride met him at: {by}", lines)
        file = f"{STEM}, {by}, seed {said['seed']} - {sheet.width}x{sheet.height}.jpg"
        data = io.BytesIO()
        sheet.convert('RGB').save(data, 'JPEG', quality=92)   # a proof sheet: JPEG of quality 92, as sheet.py's write
        if data.tell() > S.LIMIT:
            stop(f"{file} would be {data.tell()} bytes, the limit of a proof sheet is {S.LIMIT}")
        made.append((file, data.getvalue()))
    files = [file for file, _data in made]
    # THIS SCRIPT REMOVES NOTHING. A sheet of this stem under another name at the place it writes to (an earlier
    # run's, of another size) stops it: that path is asked of the keeper of the machine, by its whole name.
    os.makedirs(to, exist_ok=True)
    stale = sorted(f for f in os.listdir(to) if f.startswith(STEM) and f not in files)
    if stale:
        stop("a sheet of this stem lies there under another name; this script removes nothing, ask its removal by whole path: "
             + '; '.join(os.path.relpath(os.path.join(to, f), ROOT) for f in stale))
    for file, data in made:
        with open(os.path.join(to, file), 'wb') as handle:
            handle.write(data)
        print(f'WROTE {os.path.relpath(os.path.join(to, file), ROOT)} ({len(data)} bytes)')
    if draft:
        print('DRAFT: the sheets alone, in the scratch of the tree; no record, nothing of proof/ written')
        return
    record = {
        'row': 'O1995', 'tree': said['tree'], 'browser': said['browser'], 'drawing': said['drawing'], 'page': said['page'],
        'sources': {f: sha(os.path.join(ROOT, f)) for f in SOURCES},
        'seed': said['seed'], 'stepHz': said['stepHz'], 'tier2FromLevel': said['tier2FromLevel'], 'word': said['word'], 'ride': said['ride'], 'within': said['within'],
        'clearS': said['clearS'], 'stepMilliRadii': said['stepMilliRadii'], 'measuredAgainst': said['measuredAgainst'], 'notMeasured': said['notMeasured'],
        'metAtIs': said['metAtIs'],
        'windows': windows,
        'sheets': files,
    }
    with open(os.path.join(PROOF, RECORD), 'w') as handle:
        json.dump(record, handle, indent=1)
        handle.write('\n')
    print(f'WROTE {RECORD}')


if __name__ == '__main__':
    main({flag: sys.argv[sys.argv.index(flag) + 1] for _keys, _by, flag in SHEETS if flag in sys.argv})
