#!/usr/bin/env python3
"""THE TOUGHER FORM IN THE REAL LEVEL: the record and the sheet (the mapper's rows O1438 and O1426; the bodies' NOT RUN
of Dec 6, 2026, 12:56 PM MT: "the real level at a level of the tougher tier").

Reads what src/world/bodies/dev/tougher-level.mjs wrote under out/work/bodies/tougher-level/: two levels of land 1
played by the rules in the bodies' page with the game's own lines, the last level before the setting
`tier2_from_level` and the level it names, the part of every frame the register's painter laid for a regular with a
further picture, and a still of each such regular at 100 percent in both levels.

The script STOPS, and writes nothing, where
  - the measure was not made on a clean tree,
  - no regular with a further picture was met in both levels (one the levels never showed is named `notMet` in the
    record and on the sheet, and is not measured), or one was met and not drawn,
  - in the level of the tougher tier a draw did not carry the further picture, or a frame of the first part was laid,
  - in the level before it a draw carried a picture, or a frame of the tougher part was laid,
  - the two stills of one regular, set side by side, are one and the same picture (differ.py).

Writes assets-src/body-common/proof/tougher-level.json (tests/world/bodies/tougher-level.test.ts holds it) and one sheet.

  python3 assets-src/body-common/tougher-level-proof.py
"""
import hashlib, json, os, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import sheet as S
import differ as D

# --name <word>: another measure than the first (the Crossbowman's, whose record a test holds): it reads
# out/work/bodies/tougher-level-<word>/ and writes proof/tougher-level-<word>.json and a sheet of its own.
NAME = sys.argv[sys.argv.index('--name') + 1] if '--name' in sys.argv else None
WHO = {None: 'Crossbowman', 'herald': 'Warhorn Herald'}[NAME]
ROWS = {None: "the mapper's rows O1438 and O1426", 'herald': "the mapper's row O1816; the lead's word of Dec 6, 2026, 5:20 PM MT: \"The Herald by another seed or a longer ride\""}[NAME]
OUT = os.path.join(ROOT, 'out', 'work', 'bodies', 'tougher-level' + ('' if NAME is None else '-' + NAME))
RECORD = 'tougher-level' + ('' if NAME is None else '-' + NAME) + '.json'
PROOF = os.path.join(HERE, 'proof')
STEM = f"Dusk Knight - The tougher form in the real level, a regular {WHO} in the level before the tougher tier and in the first level of it, at 100 percent and enlarged"
STATUS = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."
# what the measure stands on of the bodies' own: a change of it after the measure makes its test red
SOURCES = ['src/world/bodies/index.ts']
LARGE = 3          # the enlarged cell: each pixel of the still this many times, no smoothing
PAD, GAP = 10, 16
GROUND, WORDS = (24, 24, 26), (236, 236, 236)
WINDOWS = {'phoneUpright': 'upright phone', 'phoneSideways': 'sideways phone', 'wide': 'wide', 'ipad': 'iPad'}


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def stop(why):
    sys.exit(f'STOPPED, nothing written: {why}')


def main():
    said = json.load(open(os.path.join(OUT, 'TOUGHER-LEVEL.json')))
    if 'no uncommitted file' not in said['tree']:
        stop(f"the measure is not of a clean tree: {said['tree']}")
    first, tougher = said['levels']['first'], said['levels']['tougher']
    lines = tougher['lines']
    if not lines or [l['look'] for l in first['lines']] != [l['look'] for l in lines]:
        stop('the two levels do not name the same regulars with a further picture')
    facts, differ, rows, not_met = {}, {}, [], {}
    font = ImageFont.load_default(size=17)
    for line in lines:
        look, a, b = line['look'], first['said'][line['look']], tougher['said'][line['look']]
        # a regular the levels never showed is NAMED, not measured: the record and the legend say so
        unmet = [{'level': lv['level'], 'withinS': said['within'], 'rideStoodAtTick': r['tick'], 'runEnded': r['end'], 'heldThen': r['held']}
                 for lv in (first, tougher) for r in lv['rides'] if r['look'] == look and r['found'] is None]
        if unmet:
            not_met[look] = unmet
            continue
        for tier, lv, n in (('first', first, a), ('tougher', tougher, b)):
            if n['draws'] == 0 or not any(s['look'] == look for s in lv['stills']):
                stop(f"{lv['level']}: {look} was met and not drawn, or no still of him was cut")
        if list(a['pictures']) != ['none'] or a['parts'].get(line['further'], 0) != 0 or a['parts'].get(line['first'], 0) == 0:
            stop(f"{first['level']}: {look}: pictures {a['pictures']}, frames by part {a['parts']}: the first part alone was awaited")
        if len(b['pictures']) != 1 or 'none' in b['pictures'] or b['parts'].get(line['first'], 0) != 0 or b['parts'].get(line['further'], 0) == 0:
            stop(f"{tougher['level']}: {look}: pictures {b['pictures']}, frames by part {b['parts']}: the tougher part alone was awaited")
        sa = next(s for s in first['stills'] if s['look'] == look)
        sb = next(s for s in tougher['stills'] if s['look'] == look)
        ia, ib = Image.open(os.path.join(ROOT, sa['file'])).convert('RGB'), Image.open(os.path.join(ROOT, sb['file'])).convert('RGB')
        if ia.size != ib.size:
            stop(f"{look}: the two stills are of two sizes, {ia.size} and {ib.size}: the view's scale differs between the levels")
        D.must_differ(ia, ib, f"{look}, {first['level']} beside {tougher['level']}")
        differ[look] = D.measure(ia, ib)[1]
        facts[look] = {'first': a, 'tougher': b}
        cells = [(ia, f"{first['level']}: {line['first']}, 100 percent"), (ib, f"{tougher['level']}: {line['further']}, 100 percent"),
                 (ia.resize((ia.width * LARGE, ia.height * LARGE), Image.NEAREST), f"{first['level']}, each pixel {LARGE} times"),
                 (ib.resize((ib.width * LARGE, ib.height * LARGE), Image.NEAREST), f"{tougher['level']}, each pixel {LARGE} times")]
        probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
        widths = [max(im.width, int(probe.textlength(t, font=font)) + 4) for im, t in cells]
        h = max(im.height for im, _ in cells) + 26
        row = Image.new('RGB', (sum(widths) + GAP * (len(cells) - 1), h), GROUND)
        draw, x = ImageDraw.Draw(row), 0
        for (im, t), w in zip(cells, widths):
            draw.text((x, 2), t, font=font, fill=WORDS)
            row.paste(im, (x, 26))
            x += w + GAP
        rows.append(row)
    if not rows:
        stop(f"no regular with a further picture was met in both levels: {not_met}")
    body = Image.new('RGB', (max(r.width for r in rows) + 2 * PAD, sum(r.height for r in rows) + GAP * (len(rows) - 1) + 2 * PAD), GROUND)
    y = PAD
    for r in rows:
        body.paste(r, (PAD, y))
        y += r.height + GAP
    window = WINDOWS.get(said['window'], said['window'])
    counts = '; '.join(f"{look}: {first['level']} {f['first']['draws']} draws, frames by part {f['first']['parts']}; {tougher['level']} {f['tougher']['draws']} draws, picture {list(f['tougher']['pictures'])[0]}, frames by part {f['tougher']['parts']}" for look, f in facts.items())
    words = [
        f"THE REAL LEVEL ({ROWS}): land 1 as the game draws it, two levels started by the rules themselves in the bodies' page with the game's own lines, seed {said['seed']}, the page's rider, the knight kept alive, {window} {said['width']}x{said['height']}. No judged ride of a level of the tougher tier stands in judged/: the ride is the page's own.",
        f"The setting tier2_from_level is {said['tier2FromLevel']}: {first['level']} is the last level before it, {tougher['level']} the first of the tougher tier. Each level was ridden from its start to the first tick such a regular stands well inside the view; that tick and the {said['after']} steps after it were drawn, and a note round the register's own painter wrote down the part of every frame it laid for him.",
        f"MEASURED: {counts}.",
        *([f"THE RIDE: the page's rider goes at the giant or boss of a fight's ring, so that the fight is won and the wave's clock goes on (--ride meet): on the slow round of the first measure a level stands in its first fight's ring and the {WHO}, who rides one late row of the minute pattern alone in these two levels, never comes (the first try of this measure, on the slow round, seeds 20261203 to 20261206, 600 s each of the tougher level: no form of him in the level at the ride's end; that try was stopped and wrote no record: STATED from its log)."] if said.get('ride') == 'meet' else []),
        *([f"THE SEED: the first seed tried did not show a living regular of him well inside the view in both levels; the seeds tried, in this order, each for {said['within']} s of the rules' clock, the tougher level first: "
           + '; '.join(f"{t['seed']}: " + ', '.join(f"{lv} " + (f"met at tick {m['tick']}" if m['tick'] is not None else f"NOT met (forms of him then: {m['formsThen'] or 'none'})") for lv, m in t['met'].items()) for t in said['seedsTried'])
           + f". The first seed on which both levels show him is {said['seed']}: the sheet is of that seed and of no other."] if len(said.get('seedsTried') or []) > 1 else []),
        *([f"NOT MET, NOT MEASURED: {'; '.join(f'{look}: ' + ', '.join(f'''in {u['level']} no living regular of him stood well inside the view in {u['withinS']} s of the rules' clock (the level then held {u['heldThen']} of him)''' for u in us) for look, us in not_met.items())}. His tougher part in the real level stays owed: another seed or a longer ride."] if not_met else []),
        "Each still is that first tick, cut at 100 percent, four of his radii to each side: the two of a row are not the same pose and not the same place of the level. The script stops where a frame of the wrong part is laid in either level, and where the two stills of a row are one picture.",
        "WHAT A FRESH EYE WOULD FAULT, by the kinds of kit/FAULTS.md (the painter's word, no measure): see the bodies' report of this sheet.",
        "THE SHEET'S FLOOR is land 1's painted floor as the game draws it.",
        STATUS,
    ]
    return said, first, tougher, facts, differ, not_met, body, words, window


def write(said, first, tougher, facts, differ, not_met, body, words, window, fault=None):
    if fault:
        words = [w if not w.startswith('WHAT A FRESH EYE') else fault for w in words]
    if said['tree'] != S.tree().removeprefix('TREE: '):
        words = [*words[:-1], f"THE STILLS are of the tree {said['tree']}; the sheet is laid from them by the tree named below.", words[-1]]
    out = S.legend(body, f"THE TOUGHER FORM IN THE REAL LEVEL: a regular {WHO} in {first['level']} and in {tougher['level']}, {window}", words)
    os.makedirs(PROOF, exist_ok=True)
    for f in os.listdir(PROOF):
        if f.startswith(STEM):
            os.remove(os.path.join(PROOF, f))
    file = f"{STEM}, {window}, {S.main_of()} - {out.width}x{out.height}.jpg"
    size = S.write(out, os.path.join(PROOF, file))
    still = lambda s: {k: s[k] for k in ('look', 'form', 'id', 'tick', 'sha256', 'side', 'radiusPx', 'pxPerL')} | {'file': os.path.basename(s['file'])}
    level = lambda lv: {'level': lv['level'], 'said': {k: v for k, v in lv['said'].items() if k in facts}, 'stills': [still(s) for s in lv['stills'] if s['look'] in facts]}
    record = {
        'tree': said['tree'], 'browser': said['browser'], 'drawing': said['drawing'], 'page': said['page'],
        'sources': {f: sha(os.path.join(ROOT, f)) for f in SOURCES},
        'seed': said['seed'], 'stepHz': said['stepHz'], 'tier2FromLevel': said['tier2FromLevel'], 'window': said['window'], 'width': said['width'], 'height': said['height'],
        'capRow': said['capRow'], 'within': said['within'], 'after': said['after'], 'levels': {'first': level(first), 'tougher': level(tougher)}, 'stillsDiffer': differ, 'notMet': not_met, 'sheet': file,
    }
    if said.get('seedsTried'):
        record['seedsTried'], record['only'] = said['seedsTried'], said.get('only')
    if said.get('ride'):
        record['ride'] = said['ride']
    json.dump(record, open(os.path.join(PROOF, RECORD), 'w'), indent=1)
    open(os.path.join(PROOF, RECORD), 'a').write('\n')
    print(f'WROTE {file} ({size} bytes) and {RECORD}')


if __name__ == '__main__':
    # --fault "<the line of what a fresh eye would fault>": the painter's word, written after the sheet was looked at whole
    fault = sys.argv[sys.argv.index('--fault') + 1] if '--fault' in sys.argv else None
    write(*main(), fault=fault)
