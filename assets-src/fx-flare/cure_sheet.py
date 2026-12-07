#!/usr/bin/env python3
"""THE CURE BY PAINT ALONE FOR THE WINGS AND THE SPARKS, A TRIAL ON A SHEET (the lead's order of Dec 6, 2026, 9:09 PM MT:
"make the one sheet of the cure by paint alone (ON unchanged; under Reduced and Off the paint at a share of its own, same
colour, no added light, nothing that pulses), wings and sparks on both floors, computer and upright phone, two or three
shares side by side so one can be picked; on it also the sparks under ON at the size of the knight ...: one offer of them
smaller or thinner under ON, marked as an offer that changes ON. Nothing wired before my look.").

NOTHING HERE IS BUILT. The stills of the cure are made from a TRIAL in the working tree, committed nowhere as code: the two
states of the trial lie here as patches that are applied to nothing (trial/cure-1.patch, trial/cure-2.patch). This script
READS the shares from those patches and types none. A trial lays one share under the word `reduced` and another under the
word `off` so that one run of the page gives two shares; a share's cell says the word it was shot under. The built rule lays
the same paint under both words (sheet.py proves it on the stills), so the word changes nothing of the shape itself; what it
does change is the scene's own white of a hit on a body (dimmed under reduced, none under off), which is not mine.

  the built stills are those of sheet.py (out/work/ws_<what>_<f>_<word>_<shown|bare>); the trial's, with the patch applied
  to the working tree and taken off again after (two jobs at a time, never beside a tsc):
    WS_TAG=trial  /tmp/gs/ws_run.sh <holy|storm> <p|d> <red|off> shown      (cure-1.patch)
    WS_TAG=trial2 /tmp/gs/ws_run.sh <holy|storm> <p|d> red shown            (cure-2.patch)
    WS_TAG=trial2 /tmp/gs/ws_run.sh storm <p|d> on shown                    (cure-2.patch: the offer that changes ON)
  (the same command as sheet.py's head says, into out/work/ws<tag>_...; compact.py after each)
  DK_MAIN=<the main the tree holds> python3 assets-src/fx-flare/cure_sheet.py      (DK_LOOK=1: the rows alone to /tmp/gs/cure_look)

PROVES BEFORE IT WRITES, ON THE DRAWN STILLS: every still of a row is the same tick with the knight on the same pixel and
the same shapes laid; no still shown equals its twin of the same word; no two pictures set side by side are equal; a larger
share stands further off the picture without the shape than a smaller one (else the script dies: the cells would not be the
shares they say); and it MEASURES how far each stands off, how much of the place is found, and how many pixels of a cure
are LIGHTER than the same pixel under ON (a cure must not out-shine the light it stands in for).
"""
import importlib.util
import json
import re
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
_spec = importlib.util.spec_from_file_location('flare_sheet', HERE / 'sheet.py')
F = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(F)
S = F.S
LUM, FOUND = F.LUM, F.FOUND
PATCHES = {'trial': 'trial/cure-1.patch', 'trial2': 'trial/cure-2.patch'}
GOLD_PATCH = ('trial3', 'trial/cure-3.patch')
CAP = ('game-plan/BALANCE-weapons.md', 1211, 'weapon_ground_alpha_max')
FILE_OF = {'holy': 'src/world/effects/greatsword.ts', 'storm': 'src/world/effects/mutations.ts'}
WORD = {'on': 'on', 'red': 'reduced', 'off': 'off'}


def patch_part(tag, what):
    text = (HERE / (GOLD_PATCH[1] if tag == GOLD_PATCH[0] else PATCHES[tag])).read_text()
    parts = re.split(r'^diff --git ', text, flags=re.M)
    mine = [p for p in parts if p.startswith(f'a/{FILE_OF[what]} ')]
    if len(mine) != 1:
        S.die(f'{PATCHES[tag]}: no part of {FILE_OF[what]}')
    return '\n'.join(l for l in mine[0].split('\n') if l.startswith('+'))


def cures(what):
    """The shares of the trial, read from the patches: [(share as written, tag, word)], the smallest first."""
    out = []
    for tag in PATCHES:
        part = patch_part(tag, what)
        for word, key in (('red', 'reduced'), ('off', 'off')):
            m = re.search(rf"sink\.flashing === '{key}' \? ([0-9.]+) :", part)
            if m:
                out.append((m.group(1), tag, word))
    out.sort(key=lambda c: float(c[0]))
    if len(out) != 3 or len({c[0] for c in out}) != 3:
        S.die(f'{what}: the patches do not hold three shares ({out})')
    return out


def golds():
    """The offer beyond the order: the wings' paint in a deeper gold, read from the third patch: [(colour as written, word)]."""
    part = patch_part(GOLD_PATCH[0], 'holy')
    out = []
    for word, key in (('red', 'reduced'), ('off', 'off')):
        m = re.search(rf"sink\.flashing === '{key}' \? (0x[0-9a-f]{{6}}) :", part)
        if not m:
            S.die(f'{GOLD_PATCH[1]}: no colour under {key}')
        out.append((m.group(1), word))
    return out


def cap_line():
    """The plan's line of the ground effects' cap, read and held to its name."""
    path, line, name = CAP
    text = (F.ROOT / path).read_text().split('\n')[line - 1]
    if f'`{name}`' not in text or 'never draw above this opacity anywhere' not in text:
        S.die(f'{path} l.{line}: not the line of {name}')
    return f'{path} l.{line}, `{name}`: ground effects "never draw above this opacity anywhere, so a ground danger mark under them reads"'


def offer():
    """The offer that changes ON: the sparks' crackles at this share of today's size, read from the second patch."""
    m = re.search(r'\* \(flareLaid\(sink\) \? ([0-9.]+) : 1\)', patch_part('trial2', 'storm'))
    if not m:
        S.die('trial/cure-2.patch: the offer of the sparks under ON is not found')
    return m.group(1)


def facts(tag, what, f, word, kind, window, tick):
    j = json.loads(next((S.WORK / f'ws{tag}_{what}_{f}_{word}_{kind}').glob('FACTS-*.json')).read_text())
    s = [s for s in j['stills'] if s['window'] == window and s['tick'] == tick]
    if len(s) != 1:
        S.die(f'ws{tag}_{what}_{f}_{word}_{kind}: no one still of {window} at tick {tick}')
    return s[0]


def load(tag, what, f, word, kind, still):
    return np.asarray(Image.open(S.WORK / f'ws{tag}_{what}_{f}_{word}_{kind}' / Path(still['file']).name).convert('RGB'))


def case(what, f, window, built):
    where = f'{what} {f} {window}'
    b = built[where]
    tick = b['tick']
    ref = facts('', what, f, 'on', 'shown', window, tick)
    cut = ref['cut']
    x0, y0, x1, y1 = (b['pieceOnStill'][0] - cut[0], b['pieceOnStill'][1] - cut[1], b['pieceOnStill'][2] - cut[0], b['pieceOnStill'][3] - cut[1])

    def get(tag, word, kind):
        s = facts(tag, what, f, word, kind, window, tick)
        if s['knight'] != ref['knight'] or s['cut'] != ref['cut'] or s['share'] != ref['share'] or s['pulse']['laid'] != ref['pulse']['laid']:
            S.die(f'{where} ws{tag} {word} {kind}: not the knight\'s place, the share of the tick or the shapes of the built ON')
        if (s.get('flashing') or 'on') != WORD[word] or bool(s.get('hidden')) != (kind == 'bare'):
            S.die(f'{where} ws{tag} {word} {kind}: the still does not say its word, or its look hidden')
        return load(tag, what, f, word, kind, s)

    twin = {w: get('', w, 'bare') for w in WORD}
    on = get('', 'on', 'shown')
    place = np.any(on != twin['on'], axis=2)      # the shape's own place: where the built ON differs from its twin
    if int(place.sum()) != b['placePx']:
        S.die(f'{where}: the place is not the one sheet.py measured ({int(place.sum())} against {b["placePx"]} px)')
    lum_on = on.astype(float) @ LUM

    def measure(pic, word):
        if np.array_equal(pic, twin[word]):
            S.die(f'{where}: a still shown equals its twin under {word}')
        lift = (pic.astype(float) - twin[word].astype(float)) @ LUM
        same = np.all(twin[word] == twin['on'], axis=2) & place
        over = ((pic.astype(float) @ LUM) - lum_on)[same]
        return {'offMean': round(float(np.abs(lift[place]).mean()), 1), 'offMost': round(float(np.percentile(np.abs(lift[place]), 99)), 1),
                'foundShare': round(float((np.abs(lift[place]) >= FOUND).mean()), 3), 'darker': round(float((lift[place] <= -FOUND).mean()), 3),
                'lighterThanOnShare': round(float((over > 1.0).mean()), 4) if over.size else None, 'lighterThanOnMost': round(float(over.max()), 1) if over.size else None}

    def piece(a):
        return a[y0:y1, x0:x1]

    out = {'tick': tick, 'pxPerL': b['pxPerL'], 'cells': {}}
    cells = [('WITHOUT THEM (the twin under reduced).', piece(twin['red']))]
    today = get('', 'red', 'shown')
    m = measure(today, 'red')
    out['cells']['today'] = m
    last = m['offMean']
    cells.append((f'TODAY, BUILT: reduced and off, the paint at {F.shares(F.WHATS[what][1])["body"][0]}. {m["offMean"]:.0f} of 255 off in the mean; found on {m["foundShare"] * 100:.0f} percent.', piece(today)))
    held = None          # the shares that draw one picture over the shape's place (the ground layer's cap holds the wings' paint)
    for share, tag, word in cures(what):
        pic = get(tag, word, 'shown')
        m = measure(pic, word)
        out['cells'][share] = dict(m, word=WORD[word])
        if held is not None and np.array_equal(pic[place], held[1][place]):
            held[0].append(share)
            continue
        if held is not None or not m['offMean'] > last:
            S.die(f'{where}: the share {share} neither stands further off than the smaller one nor draws the same picture ({m["offMean"]} against {last})')
        last = m['offMean']
        lighter = 'no pixel lighter than under ON' if not m['lighterThanOnShare'] else f'{m["lighterThanOnShare"] * 100:.1f} percent of the place LIGHTER than under ON (by {m["lighterThanOnMost"]:.0f} at the most)'
        if what == 'holy':
            held = ([share], pic, m, word, lighter)
        else:
            cells.append((f'THE CURE, A TRIAL: the paint at {share}, shot under {WORD[word]}. {m["offMean"]:.0f} off in the mean, {m["offMost"]:.0f} at the most; found on {m["foundShare"] * 100:.0f} percent; {lighter}.', piece(pic)))
    if held is not None:
        shares_held, pic, m, word, lighter = held
        if len(shares_held) != 3:
            S.die(f'{where}: the three shares of the wings do not draw one picture ({shares_held})')
        out['oneP'] = shares_held
        cells.append((f'THE CURE, A TRIAL: the paint at {", at ".join(shares_held)}: ONE PICTURE, equal pixel for pixel over the wings\' place (MEASURED): the ground layer\'s cap holds all three. {m["offMean"]:.0f} off in the mean; '
                      f'found on {m["foundShare"] * 100:.0f} percent; {lighter}.', piece(pic)))
        for colour, word in golds():
            pic = get(GOLD_PATCH[0], word, 'shown')
            m = measure(pic, word)
            out['cells'][colour] = dict(m, word=WORD[word])
            lighter = 'no pixel lighter than under ON' if not m['lighterThanOnShare'] else f'{m["lighterThanOnShare"] * 100:.1f} percent LIGHTER than under ON'
            cells.append((f'AN OFFER BEYOND THE ORDER, THE COLOUR CHANGES (a trial): the paint whole under the same cap in a deeper gold, {colour}, shot under {WORD[word]}. {m["offMean"]:.0f} off in the mean; found on {m["foundShare"] * 100:.0f} percent; '
                          f'{lighter}.', piece(pic)))
    m = measure(on, 'on')
    out['cells']['on'] = m
    cells.append((f'ON, BUILT, unchanged by the cure. {m["offMean"]:.0f} off in the mean, {m["offMost"]:.0f} at the most; found on {m["foundShare"] * 100:.0f} percent.', piece(on)))
    if what == 'storm':
        pic = get('trial2', 'on', 'shown')
        m = measure(pic, 'on')
        # how much of the knight's own disc (the one the page lists for him) the sparks light: today's ON beside the offer
        kn = next(s for s in ref['shapes'] if s['look'] == 'the knight')
        h, w = place.shape
        yy, xx = np.mgrid[0:h, 0:w]
        disc = (xx - (kn['px'] - cut[0])) ** 2 + (yy - (kn['py'] - cut[1])) ** 2 <= (kn['sizeL'] * ref['pxPerL']) ** 2
        lit = {k: round(float(((p.astype(float) - twin['on'].astype(float)) @ LUM)[disc].mean()), 1) for k, p in (('today', on), ('offer', pic))}
        whole = {k: int(np.any(p != twin['on'], axis=2).sum()) for k, p in (('today', on), ('offer', pic))}
        out['cells']['offer'] = dict(m, knightDiscLit=lit, changedPx=whole, knightDiscRadiusPx=round(kn['sizeL'] * ref['pxPerL'], 1))
        cells.append((f'AN OFFER THAT CHANGES ON (a trial): the crackles at {offer()} of today\'s size, more of them on the same rim. Over the knight\'s own disc (the one the page lists for him, {kn["sizeL"] * ref["pxPerL"]:.0f} px about his point) the picture is lighter by {lit["offer"]:.0f} of 255 in the mean (today {lit["today"]:.0f}); '
                      f'{whole["offer"]:,} px changed (today {whole["today"]:,}).', piece(pic)))
    return out, cells


def main():
    if not S.MAIN:
        S.die('DK_MAIN: say the main the tree holds')
    built = json.loads((HERE / 'proof/measures.json').read_text())['cases']
    measures = {'main': S.MAIN, 'found': FOUND, 'patches': PATCHES, 'cases': {}, 'sheets': []}
    for what, (look, const, short, long) in F.WHATS.items():
        rows, side_all, least = [], [], None
        for f, (fshort, flong) in F.FLOORS.items():
            for window, wtitle in F.WINDOWS:
                c, cells = case(what, f, window, built)
                measures['cases'][f'{what} {f} {window}'] = c
                n = S.differ([(t[:60], p) for t, p in cells], f'{what} {f} {window}')
                least = n if least is None else min(least, n)
                rows.append((f'{long} on {flong} - {wtitle}, TRUE SIZE, {c["pxPerL"]} px a L; tick {c["tick"]}', cells))
                print(f'{what} {f} {window}: tick {c["tick"]}; ' + '; '.join(f'{k} {v["offMean"]}/{v["foundShare"]}/lighter {v["lighterThanOnShare"]}' for k, v in c['cells'].items()))
                if S.LOOK:
                    d = Path('/tmp/gs/cure_look')
                    d.mkdir(parents=True, exist_ok=True)
                    Image.fromarray(np.concatenate([p for _, p in cells], axis=1)).save(d / f'{what}-{f}-{window}.png')
        if S.LOOK:
            continue
        faults_file = HERE / f'faults/cure-{what}.txt'
        if not faults_file.exists():
            S.die(f'{faults_file}: the faults are written after the rows are looked at (DK_LOOK=1)')
        faults = [l for l in faults_file.read_text().split('\n') if l.strip()]
        sh = F.shares(const)
        cs = cures(what)
        mine = [c for name, c in measures['cases'].items() if name.startswith(f'{what} ')]
        head = [
            f'A TRIAL, NOTHING BUILT, NOTHING WIRED (the lead\'s order of Dec 6, 2026, 9:09 PM MT). {long}: under the built rule (game-plan/GAME-PLAN-settings.md l.36; the rulings of 6:44 and 7:09 PM MT) the added light is not laid under REDUCED and OFF '
            f'and the paint stays, at {sh["body"][0]} of the picture (src/world/effects/mutations.ts l.{sh["body"][1]}); on the stills of that rule the shape is lost or reads as another thing (the sheets mailed at 9:07 PM MT).',
            f'THE CURE OFFERED, BY PAINT ALONE: where the light is not laid, the paint is laid at a share of its own, the same picture in the same colour, no added light, nothing that pulses: it comes and goes with the life the shape has today. '
            f'THREE SHARES side by side: {", ".join(c[0] for c in cs)}. UNDER ON NOTHING CHANGES. The trial\'s own lines lie beside this script as patches applied to nothing (assets-src/fx-flare/{PATCHES["trial"]}, {PATCHES["trial2"]}); the shares are read from them.',
            *([f'WHAT THE TRIAL FOUND: THE THREE SHARES DRAW ONE PICTURE. The wings are listed with the ground looks, under the bodies and the knight (src/scenes/level/kinds.ts, GROUND_SHAPE_LOOKS; my own ask of Dec 3, 2026), and that one layer is shown '
               f'at the plan\'s most ({cap_line()}; the value read by name: {S.setting(CAP[2])}). A share over it changes nothing, and under ON the same cap holds the paint and the light together: that is why the wings are faint under every word. '
               f'So the last two cells are AN OFFER BEYOND THE ORDER, marked: the same picture whole under the cap in a deeper gold (two golds; assets-src/fx-flare/{GOLD_PATCH[1]}), by colour since strength is spent.'] if what == 'holy' else []),
            f'A share\'s cell says the word it was shot under: one run of the trial lays one share under reduced and another under off. The built rule lays the same paint under both; what the word does change is the scene\'s own white of a hit on a body '
            f'(dimmed under reduced, none under off), not mine.' + (f' LAST CELL: AN OFFER THAT CHANGES ON, asked for by the same order: the crackles at {offer()} of today\'s size, so more of them stand on the same rim; marked as an offer.' if what == 'storm' else ''),
            f'A STAND-IN, as on the sheets of 9:07 PM MT: the dev page lays the shapes the rules would lay now, the game\'s own painter paints them; the page\'s ride in a crowd, seed 20261202, no interface, the main\'s own pack, main {S.MAIN[:8]}; the tick of each row is the one of that sheet.',
            f'MEASURED on the drawn stills, {sum(len(c["cells"]) for c in mine) + 3 * len(mine)} read: each row is one tick with the knight on the same pixel and the same shapes laid; no still equals its twin of the same word; no two pictures set side by side are equal '
            f'(the least differ by {least:,} px); ' + ('the three shares are equal pixel for pixel over the wings\' place in every row. ' if what == 'holy' else 'a larger share stands further off than a smaller one in every row. ') + f'Under each cell: how far it stands off the picture without the shape, in the mean over the shape\'s own place, of 255; '
            f'on how much of the place it is found ({FOUND} or more off, a PICK of the script); and how much of the place is LIGHTER than the same pixel under ON.',
            S.LINE,
        ]
        im = S.build_sheet(f'{short}: a cure by paint alone under Reduced and Off, three shares, A TRIAL' + (' - and an offer that changes ON' if what == 'storm' else ''), head, rows, faults)
        name, size = S.save(im, f'Dusk Knight - {short}, a cure by paint alone under Reduced and Off, three shares beside today and ON' + (', and an offer of smaller sparks under ON' if what == 'storm' else '')
                            + f', both floors, computer and upright phone, a trial not built - main {S.MAIN[:8]}')
        measures['sheets'].append({'file': name, 'bytes': size, 'leastDiffer': least})
    if not S.LOOK:
        (S.OUT / 'cure-measures.json').write_text(json.dumps(measures, indent=1) + '\n')


if __name__ == '__main__':
    main()
