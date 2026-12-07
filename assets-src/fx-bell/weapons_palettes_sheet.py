#!/usr/bin/env python3
"""SOME WEAPONS' PICTURES NEAR THE DANGER MARK'S COLOUR UNDER THE TWO SAFE PALETTES: A SHEET FIRST, NOTHING BUILT (row O1895
of work/OWED.md, the lead's ruling of Dec 6, 2026, 10:58 PM MT as the data's builder has it: "the Bell, the Rune Stones, the
Horn and the Fireball under the two safe palettes beside a danger mark of that palette on the palest and the darkest floor,
nothing built; the lead rules after the sheet").

THE RULE: game-plan/BALANCE-weapons.md, `weapon_mark_colour_rule` (the script reads the line and dies if the words are not on
it). THE PALETTES: the plan's own table of `danger_mark_palette`, read from src/data/plan-tables by the heads of its columns;
no colour is typed here.

NOTHING HERE IS BUILT. The weapons' painters are the game's own and are not touched. The dev page hands the palette's word to
the scene as the app would (src/world/effects/dev/dev.ts, markPalette; src/scenes/level/view.ts, setMarkPalette) and lays one
stand-in danger mark (dev.ts, marksStand: a copy of a mark of a ride, it hurts nobody), its rim through the middle of the
weapon's picture, so that half the picture lies inside the mark and half beside it on the bare floor.

  the moments (pass 1; /tmp scripts, said in the report): every tick of one blow of the page's own rider begun with the weapon
    (--starter), drawn with the weapon's look and with it painted by nothing (--hide); the tick the look paints most is taken.
    The places are in weapons-palettes-places.json beside this file (the effect's point of that still, and how far from the
    knight's place two ticks before the mark is laid).
  the stills (two jobs at a time, never beside a tsc), into out/work/wm_<weapon>_<level>_<palette>_<with|hid>:
    node src/world/effects/dev/still.mjs --windows wide --level <1.5|1.1> --zoom 0.75 --starter <weapon> [--meet 900]
      --tick <laidAt - 1> --more <tick> --marksat <laidAt> --marksstand "circle,<dxL + the mark's radius>,<dyL>,0.5"
      --marksfrom out/work/tf_scan2/tellscan-wide.json [--palette red_green|blue_yellow] [--hide <weapon>] --packed public/assets
  DK_MAIN=<the head the tree holds> python3 assets-src/fx-bell/weapons_palettes_sheet.py   (DK_LOOK=1: to /tmp/gs/wm/look)

PROVES BEFORE IT WRITES, ON THE DRAWN STILLS (else it dies): the stills of a case are of one tick with the knight on one
pixel; the still with the mark is not the still without it, the still with the weapon's look is not the still without it, and
no two palettes' stills are equal pixel for pixel; the mark read back from the drawn picture stands where it was laid (the
offset is said, 0 wanted) and is as wide as the copy says. MEASURES, on the pixels the weapon's look changes: how many are
of a colour the drawn mark itself shows, how many lie near the palette's core or fill by the data builder's yard (the way
from the core to the fill), and how many pixels of the mark's dark edge the look changes.
"""
import importlib.util
import json
import os
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
_spec = importlib.util.spec_from_file_location('pyre_sheet', ROOT / 'assets-src/fx-pyre/sheet.py')
S = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(S)

STRONG = 24     # PICK of this script: a pixel is of the weapon's look where it stands this much of 255 off the same still without the look
BIN = 16        # PICK of this script: two drawn colours are "one colour" where each channel falls in the same step of this many of 255
SHOWN = 12      # PICK of this script: a colour is one "the mark shows" where at least this many of the mark's drawn pixels have it
EDGE_DARK = 70  # PICK (as assets-src/fx-flare/wings_under_sheet.py): a mark's pixel is of its EDGE where the marked picture's light is under this ...
EDGE_DROP = 50  # ... and at least this much darker than the picture without the mark
CUT = (-1.6, 4.6, -2.55, 2.55)  # PICK of this script: the cell, in L from the effect's point: left, right, up, down (the whole stand-in mark is in it)

WEAPONS = [('thunder_bell', 'THE THUNDER BELL'), ('rune_stones', 'THE RUNE STONES'), ('frost_horn', 'THE FROST HORN'), ('fireball', 'THE FIREBALL')]
FLOORS = [('1.5', 'the palest paving (level 1.5)'), ('1.1', 'the darkest floor (level 1.1)')]
RULE = ('game-plan/BALANCE-weapons.md', '`weapon_mark_colour_rule` = never the danger colour (rule): no weapon effect uses the enemy danger mark colour or its dark outer border')
OPEN = ('game-plan/GAME-PLAN-settings.md', 'weapon layering, is `UNKNOWN` until drawn and verified in the running build')


def line_of(path, words):
    for i, l in enumerate((ROOT / path).read_text().split('\n')):
        if words in l:
            return i + 1
    S.die(f'{path} holds no line with: {words}')


def palettes():
    t = next((t for t in json.loads((ROOT / 'src/data/plan-tables/GAME-PLAN-settings.json').read_text())['tables'] if t['header'] and '`danger_mark_palette`' in t['header'][0]), None)
    if t is None:
        S.die('the data holds no table of danger palettes')
    out = {}
    for row in t['rows']:
        name = row[0].split('`')[1]
        cols = {}
        for word, key in (('Dark outer rim', 'rim'), ('Core stroke', 'core'), ('Translucent fill', 'fill'), ('Bright interior motion', 'bright')):
            i = next(j for j, h in enumerate(t['header']) if h.startswith(word))
            hexa = row[i].strip().strip('`').lstrip('#')
            cols[key] = np.array([int(hexa[o:o + 2], 16) for o in (0, 2, 4)])
        out[name] = {'words': row[0].replace('`', ''), **cols}
    return out


def load(weapon, level, palette, twin):
    d = S.WORK / f'wm_{weapon}_{level}_{palette}_{twin}'
    j = json.loads(next(d.glob('FACTS-*.json')).read_text())
    s = [x for x in j['stills'] if 'marks' in x]
    if len(s) != 1:
        S.die(f'{d}: {len(s)} stills with the mark, 1 wanted')
    s = s[0]
    word = (s.get('markPalette') or {}).get('word', 'default')
    if word != palette:
        S.die(f'{d}: the still says the palette {word}')
    if (twin == 'hid') != ('hidden' in s):
        S.die(f'{d}: the still\'s word of the hidden look is not the twin\'s')
    a = np.asarray(Image.open(d / Path(s['file']).name).convert('RGB')).astype(np.int16)
    n = np.asarray(Image.open(d / Path(s['nomarks']).name).convert('RGB')).astype(np.int16)
    return s, a, n, j.get('rideAs', {}).get('wide') if isinstance(j.get('rideAs'), dict) else j.get('rideAs')


def bins(px):
    q = (px // BIN).astype(np.int64)
    return q[:, 0] * 4096 + q[:, 1] * 64 + q[:, 2]


def case(weapon, level, pal, place):
    out, pics, first = {}, {}, None
    for name, cols in pal.items():
        s, a, an, ride = load(weapon, level, name, 'with')
        t, b, bn, _ = load(weapon, level, name, 'hid')
        k = s['pxPerL']
        if s['tick'] != t['tick'] or s['tick'] != place['tick'] or abs(s['riderAt']['px'] - t['riderAt']['px']) > 1e-9 or abs(s['riderAt']['py'] - t['riderAt']['py']) > 1e-9:
            S.die(f'{weapon} {level} {name}: the twins are not one tick with the knight on one pixel')
        if first is None:
            first = s
        elif s['tick'] != first['tick'] or abs(s['riderAt']['px'] - first['riderAt']['px']) > 1e-9 or json.dumps(s['marks']['laid'][0]['shape']) != json.dumps(first['marks']['laid'][0]['shape']):
            S.die(f'{weapon} {level} {name}: not the tick, the place or the mark of the first palette\'s still')
        for what, x, y in (('the still with the mark and the still without it', b, bn), ('the still with the weapon\'s look and the still without it', a, b)):
            if not np.any(x != y):
                S.die(f'{weapon} {level} {name}: {what} are equal pixel for pixel')
        # THE MARK, READ BACK FROM THE DRAWN PICTURE (the twin without the weapon's look: the mark alone changes it)
        mark = np.abs(b - bn).max(axis=2) > 0
        ys, xs = np.nonzero(mark)
        shape = s['marks']['laid'][0]['shape']
        want = (t['marksPx'][0]['px'], t['marksPx'][0]['py'])  # the mark's middle in this picture by the scene's own camera and shake (dev.ts, pointsDrawn)
        outer = (shape['r'] + S.setting('mark_paint_outset_L')) * k  # the marks' painter lays a mark out by `mark_paint_outset_L` (src/world/marks/numbers.ts, outsetL)
        # each edge of the drawn mark against the edge the copy, the outset and the scene's camera say; an edge the window cuts is not measured and is said
        H, W = mark.shape
        edges = {'left': (int(xs.min()), want[0] - outer, 0), 'right': (int(xs.max()) + 1, want[0] + outer, W),
                 'top': (int(ys.min()), want[1] - outer, 0), 'bottom': (int(ys.max()) + 1, want[1] + outer, H)}
        cutBy = sorted(e for e, (g, w, lim) in edges.items() if g == lim)
        offs = {e: round(float(g - w), 2) for e, (g, w, lim) in edges.items() if g != lim}
        if not ({'left', 'right'} & set(offs)) or not ({'top', 'bottom'} & set(offs)):
            S.die(f'{weapon} {level} {name}: the window cuts the drawn mark on both edges of one way: its place cannot be measured')
        if max(abs(v) for v in offs.values()) > 1.0:
            S.die(f'{weapon} {level} {name}: an edge of the drawn mark stands off the place it was laid at: {offs} px')
        mean = lambda es: round(sum(offs[e] for e in es if e in offs) / len([e for e in es if e in offs]), 2)
        off = (mean(('left', 'right')), mean(('top', 'bottom')))
        wide = (xs.max() + 1 - xs.min()) / 2 if not ({'left', 'right'} & set(cutBy)) else (ys.max() + 1 - ys.min()) / 2
        if {'left', 'right'} & set(cutBy) and {'top', 'bottom'} & set(cutBy):
            S.die(f'{weapon} {level} {name}: the window cuts the drawn mark both ways: its width cannot be measured')
        if abs(wide - outer) > 1.0:
            S.die(f'{weapon} {level} {name}: the drawn mark is {wide} px to its outer edge, the copy and the outset say {outer}')
        # THE WEAPON'S LOOK: the pixels it changes, with the mark laid
        far = np.abs(a - b).max(axis=2)
        look = far > STRONG
        beside, inside = look & ~mark, look & mark
        mark_alone = mark & ~look
        shown_bins, counts = np.unique(bins(b[mark_alone]), return_counts=True)
        shown = set(shown_bins[counts >= SHOWN].tolist())
        floor_bins, fcounts = np.unique(bins(bn[~mark & ~look]), return_counts=True)
        floor = set(floor_bins[fcounts >= SHOWN].tolist())
        own = shown - floor  # the colours the mark shows that the floor about it does not
        def of_mark(mask):
            if not mask.any():
                return 0
            return int(np.isin(bins(a[mask]), list(own)).sum()) if own else 0
        yard = float(np.linalg.norm(cols['core'] - cols['fill']))
        def near(mask):
            px = a[mask].astype(float)
            if not len(px):
                return 0
            d = np.minimum(np.linalg.norm(px - cols['core'], axis=1), np.linalg.norm(px - cols['fill'], axis=1))
            return int((d < yard).sum())
        def least(mask):
            px = a[mask].astype(float)
            if not len(px):
                return None
            d = np.min(np.stack([np.linalg.norm(px - cols[c], axis=1) for c in ('core', 'fill', 'bright')]), axis=0)
            return {'least': round(float(d.min()), 1), 'tenthOfThePixelsWithin': round(float(np.percentile(d, 10)), 1), 'halfWithin': round(float(np.median(d)), 1)}
        light = b.max(axis=2)
        edge = mark & (light < EDGE_DARK) & (bn.max(axis=2) - light >= EDGE_DROP)
        edge_changed = edge & (far > 0)
        out[name] = {
            'tick': s['tick'], 'markOffsetPx': off, 'markEdgesOffPx': offs, 'markEdgesCutByTheWindow': cutBy, 'markOuterEdgePx': float(wide), 'markRadiusPx': round(shape['r'] * k, 2), 'markOuterEdgeWantedPx': round(outer, 2), 'pxPerL': k, 'mark': f'{s["marks"]["laid"][0]["attack"]} {s["marks"]["laid"][0]["class"]}',
            'markTellSpentAtTheStill': round((s['tick'] - s['marks']['laid'][0]['tellAt']) / (s['marks']['laid'][0]['liveAt'] - s['marks']['laid'][0]['tellAt']), 2),
            'lookPx': int(look.sum()), 'lookPxBesideTheMark': int(beside.sum()), 'lookPxInTheMark': int(inside.sum()),
            'coloursTheMarkAloneShows': len(own),
            'besideOfAColourTheMarkShows': of_mark(beside), 'insideOfAColourTheMarkShows': of_mark(inside),
            'besideNearCoreOrFill': near(beside), 'insideNearCoreOrFill': near(inside), 'yardCoreToFill': round(yard, 1),
            'besideToThePalette': least(beside), 'insideToThePalette': least(inside),
            'meanColourOfTheLookBeside': [int(v) for v in a[beside].mean(axis=0).round()] if beside.any() else None,
            'meanColourOfTheMarkAlone': [int(v) for v in b[mark_alone].mean(axis=0).round()],
            'edgePx': int(edge.sum()), 'edgePxTheLookChanges': int(edge_changed.sum()),
            'edgeMeanChange': round(float(far[edge_changed].mean()), 1) if edge_changed.any() else 0,
            'edgeLightWithTheLook': round(float(a.max(axis=2)[edge].mean()), 1), 'edgeLightWithout': round(float(light[edge].mean()), 1),
            'ride': ride,
        }
        ex, ey = want[0] - shape['r'] * k, want[1]  # the effect's point: the stills' script laid the mark's middle its radius to the right of it
        h, w = a.shape[:2]
        x0, x1 = max(int(round(ex + CUT[0] * k)), 0), min(int(round(ex + CUT[1] * k)), w)
        y0, y1 = max(int(round(ey + CUT[2] * k)), 0), min(int(round(ey + CUT[3] * k)), h)
        out[name]['cut'] = [x0, y0, x1, y1]
        pics[name] = a[y0:y1, x0:x1].astype(np.uint8)
    names = list(pics)
    S.differ([(n, pics[n]) for n in names], f'{weapon} {level}')
    return out, pics


def pct(n, of):
    return '0' if not of else f'{100 * n / of:.1f}'


def main():
    if not S.MAIN:
        S.die('DK_MAIN: say the head the tree holds')
    rule_at, open_at = line_of(*RULE), line_of(*OPEN)
    pal = palettes()
    places = json.loads((HERE / 'weapons-palettes-places.json').read_text())
    set_word = S.setting('danger_mark_palette')
    measures = {'head': S.MAIN, 'picksOfTheScript': {'strong': STRONG, 'bin': BIN, 'shown': SHOWN, 'edgeDark': EDGE_DARK, 'edgeDrop': EDGE_DROP, 'cutL': CUT}, 'palettes': {n: {c: '#%02X%02X%02X' % tuple(int(v) for v in p[c]) for c in ('rim', 'core', 'fill', 'bright')} for n, p in pal.items()}, 'cases': {}, 'sheets': []}
    for level, floor in FLOORS:
        rows = []
        for weapon, title in WEAPONS:
            m, pics = case(weapon, level, pal, places[f'{weapon}_{level}'])
            measures['cases'][f'{weapon} {level}'] = m
            cells = []
            for name in pal:
                r = m[name]
                cells.append((f'{pal[name]["words"]}{" (the setting\'s start)" if name == set_word else ""}: of the look\'s {r["lookPxBesideTheMark"]} px BESIDE the mark {r["besideOfAColourTheMarkShows"]} are of a colour the mark shows ({pct(r["besideOfAColourTheMarkShows"], r["lookPxBesideTheMark"])} in 100), {r["besideNearCoreOrFill"]} near its core or fill; '
                              f'of its {r["lookPxInTheMark"]} px IN the mark {r["insideOfAColourTheMarkShows"]} ({pct(r["insideOfAColourTheMarkShows"], r["lookPxInTheMark"])} in 100) and {r["insideNearCoreOrFill"]}; the mark\'s dark edge: {r["edgePxTheLookChanges"]} of {r["edgePx"]} px changed, its light {r["edgeLightWithout"]} without the look, {r["edgeLightWithTheLook"]} with it. Mark\'s offset {r["markOffsetPx"][0]}, {r["markOffsetPx"][1]} px (0 wanted){("; the window cuts its " + " and ".join(r["markEdgesCutByTheWindow"]) + " edge, which is not measured") if r["markEdgesCutByTheWindow"] else ""}.', pics[name]))
            r0 = m[set_word]
            rows.append((f'{title}, tick {r0["tick"]} of a ride of the dev page (not a stored ride){", steered at the bodies nearest him from tick 900" if places[f"{weapon}_{level}"]["meet"] else ", no steering"}; the stand-in mark a copy of {r0["mark"]}, {r0["markTellSpentAtTheStill"]} of its tell spent', cells))
        head = [
            f'A SHEET FIRST, NOTHING BUILT (row O1895 of work/OWED.md; the lead\'s ruling of Dec 6, 2026, 10:58 PM MT, as the data\'s builder has it). {floor}, the computer\'s window, every cell at 100 percent of the still ({r0["pxPerL"]:.2f} px a L). Seed 20261202, no interface, the tree\'s own committed pack. THE TREE: the T55 trial head {S.MAIN[:8]} (not main yet) under the effects\' branch.',
            f'THE RULE ({RULE[0]} l.{rule_at}): "never the danger colour (rule): no weapon effect uses the enemy danger mark colour or its dark outer border". THE PLAN LEAVES THE LAYERING OPEN ({OPEN[0]} l.{open_at}): "UNKNOWN until drawn and verified in the running build".',
            'WHAT IS SHOWN: the weapon\'s own picture as the game paints it, at the tick of one blow at which it paints most, and ONE stand-in danger mark of the palette (a copy of a mark of a ride; it hurts nobody) with its rim through the middle of the picture: the left half of the picture lies on the bare floor beside the mark, the right half inside it, where the game holds the listed weapons\' light down. '
            'The first column is the control, the palette a player starts with; the other two are the safe palettes. THE PALETTE IS HANDED TO THE SCENE BY THE DEV PAGE: no line of the app hands it on this tree (said to the lead Dec 7).',
            f'MEASURED ON THE DRAWN STILLS, each beside its twin with the weapon\'s look painted by nothing: "the look\'s px" are those that stand more than {STRONG} of 255 off the twin. "Of a colour the mark shows": the pixel\'s colour falls in the same step of {BIN} of 255 a channel as at least {SHOWN} pixels of the drawn mark where the look does not touch it, and as fewer than {SHOWN} of the floor about it. '
            '"Near its core or fill": nearer to the palette\'s core stroke or fill than those two lie to each other (the data builder\'s yard, tests/data/weapon-mark-colour-in-play.test.ts of agent/data-views 0e70a031, here on the drawn pixel and not on the piece). '
            f'THE MARK\'S DARK EDGE: its pixels under {EDGE_DARK} of 255 and at least {EDGE_DROP} darker than the still without the mark; "changed": the look alters them at all.',
            'NOT SHOWN, NOT MEASURED: the other three windows; the evolved forms; the fusions; a colour-blind eye\'s own view (no simulation is made: the two palettes are read as a full-colour eye sees them); the mark\'s live flash; more than one moment a blow.',
            S.LINE,
        ]
        stem = f'Dusk Knight - The Bell, the Rune Stones, the Horn and the Fireball beside a danger mark in the three palettes, {floor.split(" (")[0]}, wide, nothing built - T55 trial {S.MAIN[:8]}'
        im = S.build_sheet(stem.replace('Dusk Knight - ', ''), head, rows, FAULTS)
        if S.LOOK:
            Path('/tmp/gs/wm/look').mkdir(parents=True, exist_ok=True)
            im.save(f'/tmp/gs/wm/look/sheet_{level}.png')
            print('look', level, im.size)
        else:
            name, size = S.save(im, stem)
            measures['sheets'].append({'file': name, 'bytes': size})
    target = Path('/tmp/gs/wm/weapons-palettes-measures.json') if S.LOOK else HERE / 'proof' / 'weapons-palettes-measures.json'
    target.write_text(json.dumps(measures, indent=1) + '\n')
    print('measures:', target)


FAULTS_FILE = HERE / 'faults' / 'weapons-palettes.txt'
FAULTS = [l for l in FAULTS_FILE.read_text().split('\n') if l.strip()] if FAULTS_FILE.exists() else ['(the faults are not written yet)']

if __name__ == '__main__':
    main()
