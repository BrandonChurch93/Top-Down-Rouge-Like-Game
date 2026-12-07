#!/usr/bin/env python3
"""A HELD BODY UNDER MANY HITS, A TICK AT A TIME: the record and the sheets of one part (the lead's order of Dec 6,
2026, 10:02 PM MT; rows (a) and (c) of the report of 8:24 PM MT: (a) "flicker or pop: a Medium body held under several
weapons turns white as often as the scene lets a flash begin"; (c) "reduced: the veil is not told from the held body
under the ice's wash and the hit's spark at 100 percent"). A SHEET FIRST, NOTHING WIRED.

Reads what src/world/bodies/dev/held-strip-still.mjs wrote under out/work/bodies/heldstrip/ for --part: for each window
and each word of the player's `flashing`, the real level ridden to the rules' first hit on a regular of the part the
ice holds that the scene hands with the flag of a hit, and from that tick on, a tick at a time, what the scene hands of
that one body (the flag of a hit, or none) and whether the rules hold it; and the body's box of each tick of the first
second of the rules' clock.

A sheet a window and a word. Each sets ticks with the flag beside ticks without it: the script PROVES the first
flagged tick's box and the first unflagged one after it are two pictures before it lays them, and stops where they are
one. It stops, and writes nothing, where the measure is not of a clean tree or a still the record names is not there.

Writes assets-src/body-common/proof/held-strip-<part>.json and the sheets.

  python3 assets-src/body-common/held-strip-proof.py --part body-la1-warhorn-herald [--fault-on "<line>"] [--fault-reduced "<line>"]
"""
import hashlib, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import sheet as S
import differ as D

PART = sys.argv[sys.argv.index('--part') + 1] if '--part' in sys.argv else sys.exit('--part <part> is asked')
WHO = {'body-la1-brigand-crossbowman': 'Brigand Crossbowman', 'body-la1-warhorn-herald': 'Warhorn Herald'}.get(PART, PART)
OUT = os.path.join(ROOT, 'out', 'work', 'bodies', 'heldstrip')
PROOF = os.path.join(HERE, 'proof')
STEM = f"Dusk Knight - A {WHO} the ice holds under many hits, every tick of one second at 100 percent and one hit enlarged"
STATUS = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."
# THE SHEET'S OWN, no number of the game: the cells of a row; the enlarged cell and how many ticks from the hit it
# shows; the width of one tick of the line of ticks; a pixel is BLOWN OUT where its L* is at least this (a measure by lightness:
# the lead's ruling of Dec 6, 2026, 10:52 PM MT; the count of before, darkest channel at least 230, reads 0 for a warm white).
PER_ROW, LARGE, LARGE_TICKS, TICK_W, BLOWN_L = 20, 3, 4, 10, 90   # 4 ticks enlarged: a sheet stays under its 3 MB
PAD, GAP, MARK = 10, 16, 8
GROUND, WORDS, GOLD = (24, 24, 26), (236, 236, 236), (255, 214, 120)
FLAG, HELD, NONE = (255, 255, 255), (96, 190, 230), (62, 62, 66)
WINDOWS = {'phoneUpright': 'upright phone', 'phoneSideways': 'sideways phone', 'wide': 'computer', 'ipad': 'iPad'}


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def stop(why):
    sys.exit(f'STOPPED, nothing written: {why}')


def light(im):
    """(mean L* of the picture, share of its pixels that are blown out: L* at least BLOWN_L), each of the inner half of the box: the body."""
    a = np.asarray(im.convert('RGB'), dtype=np.float64)
    h, w = a.shape[:2]
    a = a[h // 4: h - h // 4, w // 4: w - w // 4]
    c = a / 255
    lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    y = lin @ np.array([0.2126, 0.7152, 0.0722])
    l = np.where(y > 216 / 24389, 116 * np.cbrt(y) - 16, y * 24389 / 27)
    near = float((l >= BLOWN_L).mean())
    return round(float(l.mean()), 1), round(near * 100, 1)


def hexa(rgb):
    return f'#{rgb:06X}'


def colour_read(said):
    """The colour the game lays a hit's shape in, as the tool read it of the page (the setting HitFlash_rgb, addendum 047)."""
    if said.get('pulse') is None:
        stop('the stills name no colour of the hit: made by a tool of before the wiring of addendum 047')
    return hexa(said['pulse'])


def begun(flags):
    """The places where a run of flagged ticks begins."""
    return [n for n, f in enumerate(flags) if f and (n == 0 or not flags[n - 1])]


def mean(xs):
    return None if not xs else round(sum(xs) / len(xs), 1)


def most_perS():
    v = json.load(open(os.path.join(ROOT, 'src', 'data', 'views.json')))['hitFlashMostPerS']['perS']
    p = json.load(open(os.path.join(ROOT, 'src', 'data', 'provenance', 'views.json')))['hitFlashMostPerS']['words']
    return v, {w: f"{p[w]['file']} l.{p[w]['line']}" for w in v}


def holds():
    """The plan's lengths of a hold by their names (src/data/settings.json, made from the plan): the status' freeze, the
    time no freeze takes him after it, the Phial's freeze; and the rules' ticks a second."""
    s = json.load(open(os.path.join(ROOT, 'src', 'data', 'settings.json')))
    return {k: s[k]['value'] for k in ('status_freeze_s', 'status_freeze_immunity_s', 'phial_freeze_s', 'sim_step_hz')}


def most_in(seconds, per_s):
    """The most flashes that can begin in a hold of `seconds` where one may begin every 1 / per_s seconds."""
    n = 0
    while per_s > 0 and n / per_s < seconds:
        n += 1
    return n


def case_of(c, font, probe):
    """One window and one word: (the record's case, the picture of it, the line of its measure)."""
    window, word, hit = WINDOWS.get(c['window'], c['window']), c['word'], c['hit']
    if hit is None:
        return {'window': c['window'], 'word': word, 'hit': None}, None, f"{window}, Flashing {word}: the rules landed NO hit handed with the flag on a held regular of him well inside the view: nothing to show."
    second = round(c['hz'])
    ticks = c['ticks']
    flags, held = [t['flash'] for t in ticks], [t['held'] for t in ticks]
    starts = begun(flags)
    # the most flashes begun in any one second of the ticks noted
    most = max(sum(1 for s in starts if n <= s < n + second) for n in range(max(1, len(ticks) - second + 1)))
    # the flashes begun on a tick the rules hold him, and the length of each run of flagged ticks
    in_hold = [s for s in starts if held[s]]
    runs = sorted({next((m for m in range(s, len(flags)) if not flags[m]), len(flags)) - s for s in starts})
    cells = []
    for t in ticks[:second]:
        if 'file' not in t:
            break
        f = os.path.join(ROOT, t['file'])
        if not os.path.exists(f) or sha(f) != t['sha256']:
            stop(f"{t['file']} is not the still the record names")
        im = Image.open(f).convert('RGB')
        l, near = light(im)
        cells.append({'n': t['n'], 'im': im, 'flash': t['flash'], 'held': t['held'], 'meanL': l, 'blownPct': near})
    if len(cells) < LARGE_TICKS or not cells[0]['flash']:
        stop(f"{window}, Flashing {word}: the first second holds {len(cells)} stills, the first of them {'with' if cells and cells[0]['flash'] else 'without'} the flag")
    after = next((x for x in cells if not x['flash']), None)
    if after is None:
        stop(f'{window}, Flashing {word}: every still of the first second carries the flag: nothing to set beside')
    # THE PROOF: a tick with the flag and the first without it are two pictures
    D.must_differ(cells[0]['im'], after['im'], f"{window}, Flashing {word}: tick {hit['tick']} with the flag beside tick {hit['tick'] + after['n']} without it")
    laid = D.measure(cells[0]['im'], after['im'])
    fh = [x for x in cells if x['flash'] and x['held']]
    nh = [x for x in cells if not x['flash'] and x['held']]
    nf = [x for x in cells if not x['flash'] and not x['held']]
    in_second = [s for s in starts if s < second]
    fact = {
        'window': c['window'], 'word': word, 'hz': c['hz'],
        'hit': {k: hit[k] for k in ('tick', 'id', 'key', 'weapon', 'until', 'flash', 'tried', 'pxPerL')},
        'ticksNoted': len(ticks), 'ended': c.get('ended'),
        'withTheFlag': sum(flags), 'held': sum(held), 'heldWithTheFlag': sum(1 for f, h in zip(flags, held) if f and h),
        'flashesBegun': len(starts), 'flashesBegunAt': starts, 'mostBegunInOneSecond': most, 'flashesBegunWhileHeld': len(in_hold), 'ticksOfAFlash': runs,
        'firstSecond': {
            'stills': len(cells), 'withTheFlag': sum(1 for x in cells if x['flash']), 'held': sum(1 for x in cells if x['held']), 'flashesBegun': len(in_second),
            'heldWithTheFlag': {'ticks': len(fh), 'meanL': mean([x['meanL'] for x in fh]), 'blownPctMean': mean([x['blownPct'] for x in fh]), 'blownPctMost': max([x['blownPct'] for x in fh], default=None)},
            'heldWithout': {'ticks': len(nh), 'meanL': mean([x['meanL'] for x in nh]), 'blownPctMean': mean([x['blownPct'] for x in nh])},
            'freeWithout': {'ticks': len(nf), 'meanL': mean([x['meanL'] for x in nf])},
            'flagBesideNoFlagPx': {'differ': laid[0], 'seen': laid[1], 'ticks': [hit['tick'], hit['tick'] + after['n']]},
            'byTick': [{'n': x['n'], 'flash': x['flash'], 'held': x['held'], 'meanL': x['meanL'], 'blownPct': x['blownPct']} for x in cells],
        },
    }
    fs = fact['firstSecond']
    dl = None if fs['heldWithTheFlag']['meanL'] is None or fs['heldWithout']['meanL'] is None else round(fs['heldWithTheFlag']['meanL'] - fs['heldWithout']['meanL'], 1)
    fact['firstSecond']['meanLFlagOverNoFlagHeld'] = dl
    line = (f"{window}, Flashing {word}, from tick {hit['tick']} (body {hit['id']}, hit by {hit['weapon']}): {len(ticks)} ticks noted"
            + (f" (ended: {c['ended']['why']})" if c.get('ended') else '')
            + f": {sum(flags)} with the flag of a hit, {sum(held)} held, {len(starts)} flashes begun (each of {' or '.join(str(r) for r in runs)} ticks), {len(in_hold)} of them while the rules held him, the most in any one second {most}."
            + f" The first second: {fs['flashesBegun']} begun, {fs['withTheFlag']} of {fs['stills']} ticks with the flag ({round(100 * fs['withTheFlag'] / fs['stills'], 1)} %), {fs['held']} held;"
            + f" held with the flag: mean L* {fs['heldWithTheFlag']['meanL']}, blown out {fs['heldWithTheFlag']['blownPctMean']} % (the most {fs['heldWithTheFlag']['blownPctMost']} %);"
            + f" held without it: mean L* {fs['heldWithout']['meanL']}, blown out {fs['heldWithout']['blownPctMean']} %"
            + ('' if dl is None else f"; the flag lifts the held body's mean L* by {dl}")
            + f"; tick {hit['tick']} beside tick {hit['tick'] + after['n']}: {laid[0]} px of the box differ, {laid[1]} by more than {D.SEEN}.")
    # ---- the picture ----
    side = cells[0]['im'].width
    width = max(PER_ROW * side + (PER_ROW - 1) * 2, len(ticks) * TICK_W)
    head = S.wrap(probe, f"{window.upper()}, FLASHING {word.upper()}", font, width)
    parts = []
    # the line of ticks: every tick noted, a square each; over: white where the scene hands the flag; under: blue where the rules hold him
    bar = Image.new('RGB', (width, 26 + 2 * TICK_W + 6), GROUND)
    d = ImageDraw.Draw(bar)
    d.text((0, 0), f"EVERY TICK NOTED ({len(ticks)}, {round(len(ticks) / second, 1)} s of the rules' clock), left to right: over, WHITE where the scene hands him with the flag of a hit; under, BLUE where the rules hold him in the ice", font=font, fill=WORDS)
    for n, (f, h) in enumerate(zip(flags, held)):
        d.rectangle((n * TICK_W, 26, n * TICK_W + TICK_W - 2, 26 + TICK_W - 2), fill=FLAG if f else NONE)
        d.rectangle((n * TICK_W, 28 + TICK_W, n * TICK_W + TICK_W - 2, 28 + 2 * TICK_W - 2), fill=HELD if h else NONE)
        if n % second == 0 and n:
            d.line((n * TICK_W - 1, 22, n * TICK_W - 1, 30 + 2 * TICK_W), fill=GOLD)
    parts.append(bar)
    # the first second, every tick at 100 percent
    rows = (len(cells) + PER_ROW - 1) // PER_ROW
    grid = Image.new('RGB', (width, 26 + rows * (side + MARK + 6)), GROUND)
    d = ImageDraw.Draw(grid)
    d.text((0, 0), f"THE FIRST SECOND, every tick at 100 percent, left to right and row after row ({PER_ROW} a row); the mark over a cell: WHITE the flag of a hit, BLUE held with no flag, grey free", font=font, fill=WORDS)
    for i, x in enumerate(cells):
        cx, cy = (i % PER_ROW) * (side + 2), 26 + (i // PER_ROW) * (side + MARK + 6)
        d.rectangle((cx, cy, cx + side - 1, cy + MARK - 2), fill=FLAG if x['flash'] else HELD if x['held'] else NONE)
        grid.paste(x['im'], (cx, cy + MARK))
    parts.append(grid)
    # one hit enlarged: the ticks from the hit on
    big = Image.new('RGB', (width, 26 + side * LARGE + MARK), GROUND)
    d = ImageDraw.Draw(big)
    d.text((0, 0), f"ONE HIT, the first {LARGE_TICKS} ticks from it, each pixel {LARGE} times", font=font, fill=WORDS)
    for i, x in enumerate(cells[:LARGE_TICKS]):
        cx = i * (side * LARGE + 6)
        if cx + side * LARGE > width:
            break
        d.rectangle((cx, 26, cx + side * LARGE - 1, 26 + MARK - 2), fill=FLAG if x['flash'] else HELD if x['held'] else NONE)
        big.paste(x['im'].resize((side * LARGE, side * LARGE), Image.NEAREST), (cx, 26 + MARK))
    parts.append(big)
    top = 26 * len(head) + 4
    block = Image.new('RGB', (width, top + sum(p.height for p in parts) + GAP * (len(parts) - 1)), GROUND)
    d, y = ImageDraw.Draw(block), top
    for n, t in enumerate(head):
        d.text((0, 26 * n), t, font=font, fill=GOLD)
    for p in parts:
        block.paste(p, (0, y))
        y += p.height + GAP
    return fact, block, line


def main():
    path = os.path.join(OUT, f'HELDSTRIP-{PART}.json')
    if not os.path.exists(path):
        stop(f'{path} is not there: run src/world/bodies/dev/held-strip-still.mjs --part {PART}')
    said = json.load(open(path))
    if 'no uncommitted file' not in said['tree']:
        stop(f"the measure is not of a clean tree: {said['tree']}")
    font = ImageFont.load_default(size=17)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    per, lines_of = most_perS()
    hold = holds()
    cases, blocks, lines = [], [], []
    for c in said['cases']:
        fact, block, line = case_of(c, font, probe)
        cases.append(fact)
        lines.append(line)
        if block is not None:
            blocks.append((c['window'], c['word'], block, line))
    if not blocks:
        stop(f'no case of {PART} holds a hit on a held body: ' + ' '.join(lines))
    return said, cases, blocks, lines, per, lines_of, hold


def write(said, cases, blocks, lines, per, lines_of, hold, fault=None):
    os.makedirs(PROOF, exist_ok=True)
    for f in os.listdir(PROOF):
        if f.startswith(STEM):
            os.remove(os.path.join(PROOF, f))
    sheets = []
    for window, word, block, line in blocks:
        body = Image.new('RGB', (block.width + 2 * PAD, block.height + 2 * PAD), GROUND)
        body.paste(block, (PAD, PAD))
        words = [
            f"THE REAL LEVEL: land 1, {said['level']}, as the game draws it in the bodies' page (the game's painted floor, marks, knight and weapons), seed {said['seed']}, the starter that chills ({said['starter']}), the page's rider ({said['rider']}), the knight kept alive; {WINDOWS.get(window, window)}. The rules were ridden to their first hit on a regular {WHO} the ice holds that the scene hands with the flag of a hit; from that tick on the page noted, A TICK AT A TIME, what the scene hands of that one body and whether the rules hold it, and cut his box ({said['boxL']} L a side) on each tick of the first second. The page changes no rule and writes no state.",
            "MEASURED (this sheet): " + line,
            f"The other three sheets' figures stand on those sheets and in proof/held-strip-{PART}.json.",
            f"THE PLAN: the scene lets one body begin at most {per['on']} flashes a second with Flashing on and {per['reduced']} with Flashing reduced (src/data/views.json, hitFlashMostPerS; {lines_of['on']} and {lines_of['reduced']}); game-plan/GAME-PLAN-settings.md l.96, \"0.05 s local warm-white hit pulse\"; l.97, \"enemy HitFlash becomes a gentle 0.05 s opacity tint with no bright pulse\". BLOWN OUT: a pixel whose L* is at least {BLOWN_L}, a measure by lightness (the lead's ruling of Dec 6, 2026, 10:52 PM MT; the count of before, a pixel whose darkest channel is at least 230, reads 0 for a warm white whose blue is 222); mean L* and blown out are of the inner half of the box. THE COLOUR OF THE HIT'S SHAPE, READ of the page's painters: {colour_read(said)}, the setting HitFlash_rgb (src/world/bodies/plan.ts, hitPulseRgb; kit/addenda/047-a-hits-pulse-is-warm-white.md); under reduced the same colour at the capped share.",
            f"THE MOST THE PLAN LETS IN ONE HOLD (reckoned from the plan's names, not seen in this ride): a hold of the status lasts status_freeze_s = {hold['status_freeze_s']} s and he cannot be held again for status_freeze_immunity_s = {hold['status_freeze_immunity_s']} s; a Phial's lasts phial_freeze_s = {hold['phial_freeze_s']} s (src/data/settings.json). So at most {most_in(hold['status_freeze_s'], per['on'])} flashes can begin in one hold of the status with Flashing on and {most_in(hold['status_freeze_s'], per['reduced'])} with reduced; {most_in(hold['phial_freeze_s'], per['on'])} and {most_in(hold['phial_freeze_s'], per['reduced'])} in a Phial's.",
            "WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md): not yet said: the sheet is looked at whole first.",
            "THE SHEET'S FLOOR is land 1's painted floor as the game draws it.",
            STATUS,
        ]
        if fault and fault.get(word):
            words = [w if not w.startswith('WHAT A FRESH EYE') else fault[word] for w in words]
        name = WINDOWS.get(window, window)
        out = S.legend(body, f"A {WHO.upper()} THE ICE HOLDS UNDER MANY HITS: every tick of one second and one hit enlarged; Flashing {word}; {name}", words)
        file = f"{STEM}, Flashing {word}, {name}, {S.main_of()} - {out.width}x{out.height}.jpg"
        size = S.write(out, os.path.join(PROOF, file))
        sheets.append({'window': window, 'word': word, 'file': file, 'bytes': size})
        print(f'WROTE {file} ({size} bytes)')
    record = {'tree': said['tree'], 'browser': said['browser'], 'drawing': said['drawing'], 'page': said['page'], 'part': PART, 'seed': said['seed'], 'level': said['level'], 'starter': said['starter'], 'rider': said['rider'],
              'from': said['from'], 'within': said['within'], 'tries': said['tries'], 'seconds': said['seconds'], 'boxL': said['boxL'], 'hitColour': colour_read(said), 'blownFromL': BLOWN_L, 'seenOver': D.SEEN,
              'mostPerS': per, 'mostPerSFrom': lines_of, 'holds': hold,
              'mostBegunInOneHold': {'status': {w: most_in(hold['status_freeze_s'], per[w]) for w in ('on', 'reduced')}, 'phial': {w: most_in(hold['phial_freeze_s'], per[w]) for w in ('on', 'reduced')}},
              'cases': cases, 'sheets': sheets}
    name = f'held-strip-{PART}.json'
    json.dump(record, open(os.path.join(PROOF, name), 'w'), indent=1)
    open(os.path.join(PROOF, name), 'a').write('\n')
    print(f'WROTE {name}')
    for l in lines:
        print(l)


if __name__ == '__main__':
    # --fault-on "<line>", --fault-reduced "<line>": the painter's word of the sheets of that word of Flashing, written
    # after each was looked at whole
    fault = {w: sys.argv[sys.argv.index(f'--fault-{w}') + 1] for w in ('on', 'reduced') if f'--fault-{w}' in sys.argv}
    write(*main(), fault=fault)
