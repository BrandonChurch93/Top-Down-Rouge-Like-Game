#!/usr/bin/env python3
"""THE SHEET OF FIGURES of the flash paint ride (row O2983; the lead's pr240 of Dec 12, 2026, 11:17 PM MT: "for each job the paint
it names, the worst second, and the count of cells over three flashes in it; UNKNOWN where a job did not finish").

READS ALONE. It rides nothing, starts no browser and reads no picture: it reads the records that flash_paint_ride.py left in its
out folder (record-<job>.json, each flash_guide.py's own; guide-<word>-base-<window>.json for what the scene listed) and writes
ONE sheet as text and the same rows as json into the folder named by --to. It types no figure: every one is the record's.

    python3 -B assets-src/fx-flare/flash_paint_sheet.py --out out/work/paint-o2983 --to <a folder> [--stage kinds|looks]

A CELL is one block of the working bar's size (the tool's block times its coarsest step, in CSS px, squared). THE COUNT OF CELLS
is the record's px of such blocks over three flashes in one and the same second over the WHOLE WINDOW, divided by a cell's px (a
whole number); the px WITHIN ONE FIELD of the worst second (the figure the bar is held to; a field cuts cells, so it is no whole
count of them) stands beside it. The two seconds may not be one, as the tool says of its own record. THE WORST SECOND
the record names is that of the tool's own fine block; at the bar's block the record names the px and not the second: said so
on the sheet, not guessed.
"""
import argparse
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import flash_guide as FG  # noqa: E402  (its terms alone)
import flash_paint_ride as R  # noqa: E402  (its names of the jobs alone; nothing of it is run)

HOW = {'mute': 'painted by nothing', 'noflash': 'its white of a hit not laid'}


def jobs(out, stage):
    """Every job the stage was to ride, in its order, with the paint it leaves out: read as the ride reads it."""
    rows = []
    for w in R.WORDS:
        rows.append((f'{w}-base', w, 'nothing left out (the base)'))
        there = R.listed(out, w)
        for k, h in R.KINDS:
            if k in there:
                rows.append((f'{w}-no-{k}', w, f'the kind {k}, {HOW[h]}'))
        both = [k for k, _ in R.KINDS if k in there]
        if len(both) > 1:
            rows.append((f'{w}-no-all', w, 'all of those kinds at once: ' + ', '.join(both)))
        if stage == 'looks':
            for look in R.listed(out, w, 'shape'):
                rows.append((f'{w}-no-look-{look}', w, f'the look {look} (kind shape), painted by nothing'))
    return rows


def main():
    p = argparse.ArgumentParser()
    p.add_argument('--out', required=True)
    p.add_argument('--to', required=True)
    p.add_argument('--stage', default='kinds', choices=('kinds', 'looks'))
    a = p.parse_args()
    out, to = Path(a.out), Path(a.to)
    to.mkdir(parents=True, exist_ok=True)
    block = FG.BLOCK_CSS * R.BAR_K
    rows, base, heads, mains = [], {}, set(), set()
    for name, word, paint in jobs(out, a.stage):
        f = out / f'record-{name}.json'
        if not f.exists():
            rows.append({'job': name, 'flashing': word, 'paintLeftOut': paint, 'finished': False})
            continue
        rec = json.loads(f.read_text())
        m = rec['words'][name]
        heads.add(rec.get('head'))
        mains.add(rec.get('main'))
        scale = m['deviceScale']
        cell = (block * scale) ** 2
        px = R.bar_px(m)
        whole = m['atCoarserBlocks'][f'{block} css px']['pxOverInOneSecond']
        if name.endswith('-base'):
            base[word] = px
        place = m['byThePlace']
        rows.append({'job': name, 'flashing': word, 'paintLeftOut': paint, 'finished': True, 'pxAtTheBarsBlock': px, 'cellPx': cell, 'cellsOverTheWholeWindow': whole / cell, 'pxOverTheWholeWindow': whole,
                     'shareOfTheSafeArea': round(px / m['safeAreaPx'], 3), 'lessThanItsBase_px': base[word] - px if word in base else None,
                     'mostFlashesOfACellInASecond': m['atCoarserBlocks'][f'{block} css px']['mostFlashes'],
                     'atTheToolsBlock': {'cssPx': FG.BLOCK_CSS, 'worstSecondBeginsAtStep': place['thatSecondBeginsAtStep'], 'pxWithinOneField': place['thatWithinOneField_px'],
                                         'mostFlashesOfABlockInASecond': m['mostFlashesOfABlockInAOneSecondPeriod']},
                     'steps': m['steps'], 'pictures': m['pictures'], 'window': m['windowPx'], 'safeAreaPx': m['safeAreaPx']})
    done = [r for r in rows if r['finished']]
    first = done[0] if done else None
    L = []
    L.append('# Dusk Knight: what paints the flashing screen (row O2983), the figures of the ride')
    L.append('')
    L.append(FG.LINE)
    L.append('')
    L.append(f'{R.BESIDE} (STATED by the prober for the lead; not measured here).')
    L.append('')
    if first:
        L.append(f'MEASURED by assets-src/fx-flare/flash_guide.py on the pictures of each job, read here from the records alone. The stretch: steps {first["steps"][0]} to {first["steps"][1]} '
                 f'({first["pictures"]} pictures) of replays/la1-5-all-seed-0.json, window {first["window"][0]}x{first["window"][1]}. '
                 f'Tree: main {", ".join(sorted(str(x) for x in mains))}; head of the records {", ".join(sorted(str(x) for x in heads))}.')
        L.append('')
        L.append(f'A CELL is a block of {block} CSS px a side ({first["cellPx"]} px). CELLS = the cells with more than {FG.OVER} flashes inside one and the same second, over the whole window. '
                 f'IN ONE FIELD = the px of such cells of the worst second inside one field of {FG.FIELD_CSS[0]}x{FG.FIELD_CSS[1]} CSS px, the figure the bar is held to '
                 f'({first["safeAreaPx"]} px is the safe area; the lead\'s working bar of fx115 is 0.8 of it at this block); a field cuts cells, so it is no whole count of them. '
                 f'The two seconds may not be one (the tool\'s own word of its record). '
                 f'LESS = what the job reads in one field under the base of its word: what the paint left out carries. The parts need not add up: two paints may flash one cell.')
        L.append('')
        L.append(f'THE WORST SECOND is named by the record at the tool\'s own block of {FG.BLOCK_CSS} CSS px alone (the step it begins at); at the {block} px block the record '
                 f'holds the px of the worst second and not which second: UNKNOWN at that block.')
        L.append('')
    L.append(f'| job | Flashing | the paint left out | cells over {FG.OVER} flashes in the worst second, whole window ({block} px) | px of them in one field | of the safe area | less than its base, px in one field | most flashes of a cell | worst second at {FG.BLOCK_CSS} px begins at step | px at {FG.BLOCK_CSS} px |')
    L.append('|---|---|---|---|---|---|---|---|---|---|')
    for r in rows:
        if not r['finished']:
            L.append(f'| {r["job"]} | {r["flashing"]} | {r["paintLeftOut"]} | UNKNOWN (the job did not finish: no record) | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN | UNKNOWN |')
            continue
        cells = r['cellsOverTheWholeWindow']
        less = '' if r['job'].endswith('-base') else f'{r["lessThanItsBase_px"]}'
        t = r['atTheToolsBlock']
        L.append(f'| {r["job"]} | {r["flashing"]} | {r["paintLeftOut"]} | {cells:g} | {r["pxAtTheBarsBlock"]} | {r["shareOfTheSafeArea"]} | {less} | {r["mostFlashesOfACellInASecond"]} | '
                 f'{t["worstSecondBeginsAtStep"]} | {t["pxWithinOneField"]} |')
    L.append('')
    L.append(f'Jobs: {len(rows)} named, {len(done)} finished, {len(rows) - len(done)} UNKNOWN.')
    (to / 'flash-paint-o2983.md').write_text('\n'.join(L) + '\n')
    (to / 'flash-paint-o2983.json').write_text(json.dumps({'line': FG.LINE, 'beside': R.BESIDE, 'barsBlockCssPx': block, 'rows': rows}, indent=1) + '\n')
    print(f'{len(rows)} jobs named, {len(done)} finished; written to {to}')


if __name__ == '__main__':
    main()
