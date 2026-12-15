#!/usr/bin/env python3
"""THE SPRAY OF A DEATH LANDS, BEFORE AND AFTER, TICK BY TICK (Dec 12, 2026; the keeper's row O2814).

The fault: a death's burst outlives the body (the plan's Steel fade, `steel_blood_fade_s`, game-plan/
ENEMIES-behaviours.md l.63). The loose spray fell by the burst's WHOLE life, so at the death's end it still stood
over the feet and went on down over bare ground: a fan in the air after the body was gone. The cure:
src/world/effects/steel.ts (LOOK.sprayFlat; `land`, by the share of the DEATH), tests/world/effects/
spray-lands.test.ts (red first) and one clause of tests/world/effects/spray-fall.test.ts turned.

TWO HANDS:
  python3 -B assets-src/fx-steel/spray_lands_sheet.py stills <folder under out/work/spraylands> --painter <commit>
      ONE job of the dev page's own tool (src/world/effects/dev/still.mjs --strips --only death-blood --moments):
      a regular death, blood on and blood off, a cell for EVERY tick of the burst's life. The painter in the tree
      must be the one of <commit> (its blob at src/world/effects/steel.ts), no other tracked file may be changed,
      and between <commit> and HEAD no file under src/ may differ but the painter: so the page is the page of
      <commit>. Writes <folder>/ (the tool's four strips, FACTS-strips.json, and its copy of the pack, `assets`,
      which STAYS: this script removes nothing) and <folder>/HEAD.json.
      The disk (the seat's rule of Dec 12, 2026): no job under START_MB free or with a browser, a page's server, a
      test run or a tsc alive; the free space is read every 2 s and the job is stopped under STOP_MB.
  python3 -B assets-src/fx-steel/spray_lands_sheet.py sheet --before <folder> --after <folder> --main <sha> --faults <words> [--look]
      the leaf and its record (spray-lands.measures.json) under assets-src/fx-steel/proof/; with --look a first
      leaf into out/work/spraylands/leaves/look-<n> and no record, to be looked at before the faults are written.

PROVED before the leaf is written (the script stops where one fails):
  1. the two folders are of two painters (two blobs), each the painter of the commit its record names; between the
     two commits no file under src/ differs but src/world/effects/steel.ts;
  2. both strips are of every tick of the burst's life, the same ticks at the same pixels a L, on one flat ground;
  3. at tick 0 (the spray whole) BEFORE and AFTER are equal pixel for pixel; from the first tick at which they
     differ on, they differ at every tick (the leaf says from which);
  4. MEASURED ON THE STILLS THEMSELVES, in the cells where the page laid nothing but the spray's loose piece (from
     the death's end: the body is gone). The spray's middle is the mean row and column of every pixel off the flat
     ground, weighed by how far it stands off it; its height is the rows from its highest such pixel to its lowest.
       - at the death's end the middle stands lower AFTER than BEFORE, and the spray is less tall AFTER;
       - AFTER, from the death's end to the last tick, the middle is moved by under STILL_PX from tick to tick, down
         and across (the most measured is said: 0 wanted). The page lays every cell a part of a pixel further along
         (a cell is not a whole number of pixels wide: dev.ts, `strip`, the cell's place is (i + 0.5) * CELL_W * px),
         so on this strip the same picture is sampled anew from tick to tick, in a round of a few ticks. So it is
         also read against the tick that stands at the SAME part of a pixel (so many ticks before as make a whole
         number of pixels): moved by under SAME_PX, down and across (the most measured is said: 0 wanted);
       - BEFORE, the middle stood lower at every tick after the death's end: the fault, measured.
     Said without a bound, as a measure only: how far the middle stands over the lowest painted row of tick 0 (the
     standing body with its dust: where the feet are).
"""
import argparse
import json
import os
import shutil
import signal
import subprocess
import sys
import time
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE))
import spray_fall_sheet as F  # noqa: E402  (its readers: the strip and its facts, the middle, the lives, the settings)

S = F.S
PAINTER = 'src/world/effects/steel.ts'
WORK = 'out/work/spraylands/'
LABELS = (('death-blood-on', 'BLOOD ON'), ('death-blood-off', 'BLOOD OFF (grit in the spray\'s place)'))
# The sheet's own frame, nothing of the game: how many times each pixel is drawn, the cells of a band (a strip of
# every tick is cut in bands so the leaf stays readable), and how far the middle of a spray that lies may stand off
# from tick to tick (in pixels of the still: the page lays each cell a part of a pixel further along, so the picture is
# sampled anew at every tick), and how far from the tick that stands at the same part of a pixel.
TIMES = 2
BAND = 15
STILL_PX = 1
SAME_PX = 0.5
# The seat's rule of Dec 12, 2026 for a still job (megabytes free on the clone's disk).
START_MB = 1750
STOP_MB = 1650
ALIVE = 'chrome|vite|still.mjs|vitest|tsc'


def free_mb():
    return shutil.disk_usage(str(ROOT)).free // (1024 * 1024)


def clock():
    return subprocess.run(['date', '+%b %-d, %Y, %-I:%M %p MT'], capture_output=True, text=True, env=dict(os.environ, TZ='America/Boise')).stdout.strip()


def blob_of(commit):
    r = F.git('rev-parse', f'{commit}:{PAINTER}')
    if r.returncode != 0:
        S.die(f'{commit} holds no {PAINTER}: {r.stderr.strip()}')
    return r.stdout.strip()


def make_stills(a):
    out = Path(a.folder)
    if not str(out).startswith(WORK) or '..' in out.parts:
        S.die(f'the folder of the stills is one under {WORK}')
    if (ROOT / out).exists():
        S.die(f'{out} stands already: no job')
    painter = F.git('rev-parse', '--verify', f'{a.painter}^{{commit}}').stdout.strip()
    if not painter:
        S.die(f'no commit {a.painter}')
    head = F.git('rev-parse', 'HEAD').stdout.strip()
    changed = [l for l in F.git('-c', 'status.renames=false', 'status', '--short').stdout.splitlines() if not l.startswith('??')]
    if changed not in ([], [f' M {PAINTER}']):
        S.die(f'the tree holds changed tracked files other than the painter: {changed}')
    blob = F.git('hash-object', PAINTER).stdout.strip()
    if blob != blob_of(painter):
        S.die(f'the painter in the tree ({blob}) is not the painter of {painter} ({blob_of(painter)})')
    moved = F.git('diff', '--no-renames', '--name-only', painter, head, '--', 'src').stdout.split()
    if moved not in ([], [PAINTER]):
        S.die(f'between {painter} and HEAD more of src/ differs than the painter: {moved}')
    alive = subprocess.run(['pgrep', '-fc', ALIVE], capture_output=True, text=True).stdout.strip()
    if alive != '0':
        S.die(f'ALIVE {alive}: no job')
    before = free_mb()
    if before < START_MB:
        S.die(f'{before} MB free: under {START_MB}, no job')
    life, death = F.lives()
    ks = list(range(life))
    p = subprocess.Popen(['node', 'src/world/effects/dev/still.mjs', '--strips', '--only', 'death-blood', '--moments', ','.join(repr(k / life) for k in ks),
                          '--packed', 'public/assets', '--out', str(out)], cwd=ROOT, start_new_session=True)
    low, stopped = before, None
    while p.poll() is None:
        f = free_mb()
        low = min(low, f)
        if f < STOP_MB and stopped is None:
            stopped = f
            os.killpg(p.pid, signal.SIGTERM)
        time.sleep(2)
    after = free_mb()
    print(f'{out} | painter of {painter[:8]} | free before {before} | lowest {low} | after {after} MB | exit {p.returncode}')
    if stopped is not None:
        S.die(f'STOPPED at {stopped} MB free; nothing is removed')
    if p.returncode != 0:
        S.die('the strips tick by tick failed; nothing is removed')
    (ROOT / out / 'HEAD.json').write_text(json.dumps({'painterOf': painter, 'painterBlob': blob, 'treeOf': head, 'trackedFilesChanged': changed, 'made': clock(), 'ticks': ks,
                                                      'lifeTicks': life, 'deathTicks': death, 'freeMB': {'before': before, 'lowest': low, 'after': after}}, indent=1) + '\n')
    print(f'strips of every tick, the painter of {painter}, in {out}; the tool\'s copy of the pack stays: {out}/assets')


def rows_of(cell, ground):
    """The highest and the lowest row of a cell that holds a pixel off the flat ground."""
    seen = (np.abs(cell - ground[None, None, :]).max(axis=2) > F.SEEN).any(axis=1)
    ys = np.nonzero(seen)[0]
    return (int(ys[0]), int(ys[-1])) if len(ys) else None


def sheet(a):
    heads = {}
    for word, folder in (('before', a.before), ('after', a.after)):
        if not str(Path(folder)).startswith(WORK):
            S.die(f'{folder}: a folder under {WORK}')
        h = json.load(open(ROOT / folder / 'HEAD.json'))
        if h['painterBlob'] != blob_of(h['painterOf']):
            S.die(f'{folder}: its painter is not the painter of the commit it names')
        heads[word] = h
    if heads['before']['painterBlob'] == heads['after']['painterBlob']:
        S.die('BEFORE and AFTER are of one painter')
    moved = F.git('diff', '--no-renames', '--name-only', heads['before']['painterOf'], heads['after']['painterOf'], '--', 'src').stdout.split()
    if moved != [PAINTER]:
        S.die(f'between the two commits more of src/ differs than the painter: {moved}')
    life, death = F.lives()
    ks = list(range(life))
    for word, h in heads.items():
        if h['lifeTicks'] != life or h['deathTicks'] != death or h['ticks'] != ks:
            S.die(f'{word}: the strips are not of every tick of the lives the settings give')
    z = TIMES
    measures = {'main': a.main, 'before': heads['before'], 'after': heads['after'], 'filesOfSrcThatDiffer': moved, 'lifeTicks': life, 'deathTicks': death,
                'sprayFlat': F.look_word('sprayFlat'), 'rows': {}}
    panels = []
    for label, title in LABELS:
        b, bf = F.strip(a.before, '', label)
        f, ff = F.strip(a.after, '', label)
        if bf['shares'] != ff['shares'] or bf['pxPerL'] != ff['pxPerL'] or b.shape != f.shape:
            S.die(f'{label}: BEFORE and AFTER are not strips of the same moments')
        if len(ff['shares']) != life or any(abs(sh * life - k) > 1e-6 for sh, k in zip(ff['shares'], ks)):
            S.die(f'{label}: the strips are not of the ticks their records name')
        px = ff['pxPerL']
        r_px = F.setting('enemy_fodder_body_radius_L') * px
        cw = f.shape[1] / life
        # after so many ticks a cell stands at the same part of a pixel again
        phase = next((n for n in range(1, life - death) if abs(n * cw - round(n * cw)) < 1e-6), None)
        if phase is None:
            S.die(f'{label}: no two cells after the death\'s end stand at the same part of a pixel ({cw} px a cell)')
        cell = lambda im, i: im[:, int(round(i * cw)):int(round((i + 1) * cw))]
        ground = f[0, 0]
        for word, im in (('BEFORE', b), ('AFTER', f)):
            if not bool((im[0] == ground[None, :]).all()):
                S.die(f'{label}: the ground of {word} is not one flat colour along the strip\'s first row')
        cells = []
        for i, k in enumerate(ks):
            cb, ca = cell(b, i), cell(f, i)
            m = {'tick': k, 'pxThatDiffer': int((np.abs(cb - ca).max(axis=2) > 0).sum())}
            alone = all(set(x['laid'][i]) <= F.LOOSE and len(x['laid'][i]) > 0 for x in (bf, ff))
            m['theSprayAlone'] = alone
            if k >= death and not alone:
                S.die(f'{label}, tick {k}: the page laid more than the spray after the death\'s end: {bf["laid"][i]} | {ff["laid"][i]}')
            if k >= death:
                mb, ma = F.middle(cb, ground), F.middle(ca, ground)
                rb, ra = rows_of(cb, ground), rows_of(ca, ground)
                if mb is None or ma is None:
                    S.die(f'{label}, tick {k}: nothing stands over the ground')
                m['middle'] = {'before': [round(mb[0], 2), round(mb[1], 2)], 'after': [round(ma[0], 2), round(ma[1], 2)]}
                m['rows'] = {'before': list(rb), 'after': list(ra)}
                m['pxSeen'] = [mb[2], ma[2]]
                m['_'] = (mb, ma)
            cells.append(m)
        if cells[0]['pxThatDiffer'] != 0:
            S.die(f'{label}: the whole spray of tick 0 is not as it was')
        first = next((c['tick'] for c in cells if c['pxThatDiffer'] > 0), None)
        if first is None:
            S.die(f'{label}: BEFORE and AFTER are equal pixel for pixel at every tick')
        same = [c['tick'] for c in cells if c['tick'] > first and c['pxThatDiffer'] == 0]
        if same:
            S.die(f'{label}: BEFORE and AFTER are equal again at ticks {same}')
        # the place of the feet, as the still shows it: the lowest painted row of tick 0 (the standing body, its dust)
        feet = rows_of(cell(f, 0), ground)
        if feet is None:
            S.die(f'{label}: tick 0 holds nothing')
        end = cells[death]
        eb, ea = end['_']
        lower = round(ea[0] - eb[0], 2)
        tall = [end['rows']['before'][1] - end['rows']['before'][0] + 1, end['rows']['after'][1] - end['rows']['after'][0] + 1]
        if not lower > 0:
            S.die(f'{label}: at the death\'s end the spray does not stand lower AFTER ({lower} px)')
        if not tall[1] < tall[0]:
            S.die(f'{label}: at the death\'s end the spray is not less tall AFTER ({tall[1]} px against {tall[0]} px)')
        was = None
        mids = {c['tick']: c['_'][1] for c in cells[death:]}
        for c in cells[death:]:
            mb, ma = c.pop('_')
            if c['tick'] - phase >= death:
                same = mids[c['tick'] - phase]
                c['afterMovedFromTheTickAtTheSamePartOfAPixelByPx'] = [round(ma[0] - same[0], 2) + 0.0, round(ma[1] - same[1], 2) + 0.0]
                if not max(abs(v) for v in c['afterMovedFromTheTickAtTheSamePartOfAPixelByPx']) < SAME_PX:
                    S.die(f'{label}, tick {c["tick"]}: AFTER the spray is moved by {c["afterMovedFromTheTickAtTheSamePartOfAPixelByPx"]} px (down, across) from tick {c["tick"] - phase}, which stands at the same part of a pixel (0 wanted)')
            if was is not None:
                c['beforeLowerThanTheTickBeforeByPx'] = round(mb[0] - was[0][0], 2)
                c['afterMovedFromTheTickBeforeByPx'] = [round(ma[0] - was[1][0], 2) + 0.0, round(ma[1] - was[1][1], 2) + 0.0]
                if not c['beforeLowerThanTheTickBeforeByPx'] > 0:
                    S.die(f'{label}, tick {c["tick"]}: BEFORE the spray does not stand lower than the tick before ({c["beforeLowerThanTheTickBeforeByPx"]} px): the fault is not as said')
                if not max(abs(v) for v in c['afterMovedFromTheTickBeforeByPx']) < STILL_PX:
                    S.die(f'{label}, tick {c["tick"]}: AFTER the spray is moved by {c["afterMovedFromTheTickBeforeByPx"]} px (down, across) from the tick before (0 wanted)')
            was = (mb, ma)
        after_death = cells[death + 1:]
        in_phase = [c['afterMovedFromTheTickAtTheSamePartOfAPixelByPx'] for c in cells if 'afterMovedFromTheTickAtTheSamePartOfAPixelByPx' in c]
        row = {
            'pxPerL': px, 'bodyRadiusPx': round(r_px, 3), 'cellPx': cw, 'ticksToTheSamePartOfAPixel': phase, 'equalUntilTick': first - 1, 'differFromTick': first,
            'atTheDeathsEnd': {'lowerAfterByPx': lower, 'lowerAfterByBodyRadii': round(lower / r_px, 3), 'tallPx': {'before': tall[0], 'after': tall[1]},
                               'middleOverTheLowestPaintedRowOfTick0ByPx': {'before': round(feet[1] - eb[0], 2), 'after': round(feet[1] - ea[0], 2)},
                               'middleOverTheLowestPaintedRowOfTick0ByBodyRadii': {'before': round((feet[1] - eb[0]) / r_px, 3), 'after': round((feet[1] - ea[0]) / r_px, 3)}},
            'afterTheDeathsEnd': {'beforeWentOnDownByPx': round(sum(c['beforeLowerThanTheTickBeforeByPx'] for c in after_death), 2),
                                  'afterMostMovedDownByPx': max(abs(c['afterMovedFromTheTickBeforeByPx'][0]) for c in after_death),
                                  'afterMostMovedAcrossByPx': max(abs(c['afterMovedFromTheTickBeforeByPx'][1]) for c in after_death),
                                  'afterMovedFromTheDeathsEndToTheLastTickByPx': [round(sum(c['afterMovedFromTheTickBeforeByPx'][j] for c in after_death), 2) + 0.0 for j in (0, 1)],
                                  'afterMostMovedFromTheTickAtTheSamePartOfAPixelByPx': {'down': max(abs(v[0]) for v in in_phase), 'across': max(abs(v[1]) for v in in_phase)}},
            'cells': cells,
        }
        measures['rows'][label] = row
        panels.append((label, title, b, f, cells, cw))
    font, bold, small, title_font = S.label_font(15), S.label_font(15, True), S.label_font(12), S.label_font(22, True)
    band_w = int(round(BAND * panels[0][5]))
    W = band_w * z + 32
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    b8, a8 = heads['before']['painterOf'][:8], heads['after']['painterOf'][:8]

    def said(label, word):
        r = measures['rows'][label]
        e, t = r['atTheDeathsEnd'], r['afterTheDeathsEnd']
        return (f'{word}: equal pixel for pixel to tick {r["equalUntilTick"]}, different at every tick from {r["differFromTick"]}; at the death\'s end the spray\'s middle stands {e["lowerAfterByPx"]:g} px '
                f'({e["lowerAfterByBodyRadii"]:g} of a body\'s radius) lower AFTER and the spray is {e["tallPx"]["after"]} px tall against {e["tallPx"]["before"]} px; its middle stands '
                f'{e["middleOverTheLowestPaintedRowOfTick0ByPx"]["after"]:g} px over the lowest painted row of tick 0 (BEFORE {e["middleOverTheLowestPaintedRowOfTick0ByPx"]["before"]:g} px); from the death\'s end to the last tick '
                f'BEFORE it went on down by {t["beforeWentOnDownByPx"]:g} px, lower at every tick; AFTER it is moved from tick to tick by at most {t["afterMostMovedDownByPx"]:g} px down or up and '
                f'{t["afterMostMovedAcrossByPx"]:g} px across, and against the tick {r["ticksToTheSamePartOfAPixel"]} before, which stands at the same part of a pixel, by at most '
                f'{t["afterMostMovedFromTheTickAtTheSamePartOfAPixelByPx"]["down"]:g} px down or up and {t["afterMostMovedFromTheTickAtTheSamePartOfAPixelByPx"]["across"]:g} px across, 0 wanted '
                f'(in all, from the death\'s end to the last tick, {t["afterMovedFromTheDeathsEndToTheLastTickByPx"][0]:g} px down and {t["afterMovedFromTheDeathsEndToTheLastTickByPx"][1]:g} px across).')

    texts = [
        (title_font, S.INK, 'DUSK KNIGHT. THE SPRAY OF A DEATH LANDS, BEFORE AND AFTER, TICK BY TICK, a working look'),
        (font, S.INK, f'WHAT IT IS: the dev page of the effects (flat ground, the wide window\'s pixels a L, the pack of the tree this head stands on, main {a.main}): a regular death, a cell for EVERY tick of the '
                      f'{life} a burst lives (tick 0 to tick {life - 1}); the body is gone from tick {death} (the death\'s own time). BEFORE: the page with the painter of {b8} (made {heads["before"]["made"]}). '
                      f'AFTER: the page with the painter of {a8} (made {heads["after"]["made"]}); between the two commits no file under src/ differs but {PAINTER}. Each pixel is drawn {z} times its size; '
                      f'the strip is cut in bands of {BAND} ticks, BEFORE over AFTER.'),
        (font, S.DIM_INK, 'MEASURED on the stills themselves (the middle of the spray: the mean row and column of every pixel off the flat ground, weighed by how far it stands off it; from the death\'s end the page laid the spray alone). '
                          f'The page lays each cell {panels[0][5]:.2f} px further along, so the same picture is sampled anew at another part of a pixel from tick to tick, in a round of {measures["rows"]["death-blood-on"]["ticksToTheSamePartOfAPixel"]} ticks: '
                          'that is of this strip, not of the game, where a spray that lies is drawn in one place; the painter\'s own places are held to 0 by its test.'),
        (font, S.DIM_INK, said('death-blood-on', 'BLOOD ON')),
        (font, S.DIM_INK, said('death-blood-off', 'BLOOD OFF')),
        (font, (236, 196, 110), 'WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number): ' + a.faults),
        (font, (236, 196, 110), S.LINE),
        (font, (236, 196, 110), F.GUARD),
    ]
    lines = []
    for fnt, ink, text in texts:
        for l in S.wrap(probe, text, fnt, W - 32):
            lines.append((fnt, ink, l))
        lines.append((font, S.INK, ''))
    head_h = sum((f.size + 7) if t else 6 for f, _, t in lines) + 16
    bands = [(i, min(i + BAND, life)) for i in range(0, life, BAND)]
    strip_h = panels[0][2].shape[0] * z
    im = Image.new('RGB', (W, head_h + len(panels) * len(bands) * (2 * (24 + strip_h + 22) + 14) + 8), S.BG)
    d = ImageDraw.Draw(im)
    y = 14
    for fnt, ink, t in lines:
        if t:
            d.text((16, y), t, font=fnt, fill=ink)
            y += fnt.size + 7
        else:
            y += 6
    for label, title, b, f, cells, cw in panels:
        for i0, i1 in bands:
            x0, x1 = int(round(i0 * cw)), int(round(i1 * cw))
            for word, arr, commit in (('BEFORE', b, b8), ('AFTER', f, a8)):
                d.text((16, y + 3), f'A REGULAR DEATH, {title}, ticks {i0} to {i1 - 1}: {word} (the painter of {commit})', font=bold, fill=S.INK)
                y += 24
                cut = Image.fromarray(arr[:, x0:x1].astype(np.uint8))
                cut = cut.resize((cut.width * z, cut.height * z), Image.NEAREST)
                im.paste(cut, (16, y))
                y += cut.height
                for i in range(i0, i1):
                    c = cells[i]
                    t = f'tick {c["tick"]}'
                    if c['tick'] == death:
                        t += ' · the body is gone'
                        if word == 'AFTER':
                            t += f' · {measures["rows"][label]["atTheDeathsEnd"]["lowerAfterByPx"]:g} px lower'
                    elif c['tick'] > death and word == 'BEFORE':
                        t += f' · {c["beforeLowerThanTheTickBeforeByPx"]:g} px lower than the tick before'
                    elif 'afterMovedFromTheTickAtTheSamePartOfAPixelByPx' in c:
                        v = c['afterMovedFromTheTickAtTheSamePartOfAPixelByPx']
                        t += f' · {v[0]:g} px down, {v[1]:g} across from tick {c["tick"] - measures["rows"][label]["ticksToTheSamePartOfAPixel"]}'
                    elif c['tick'] > death:
                        t += ' · it lies'
                    elif word == 'AFTER':
                        t += ' · as BEFORE' if c['pxThatDiffer'] == 0 else f' · {c["pxThatDiffer"]} px differ'
                    d.text((16 + (int(round(i * cw)) - x0) * z + 4, y + 4), t, font=small, fill=S.DIM_INK)
                y += 22
            y += 14
    if a.look:
        # a look is never written over and never removed by this script: each into a folder of its own
        n = 1
        while (ROOT / WORK / 'leaves' / f'look-{n}').exists():
            n += 1
        S.OUT = ROOT / WORK / 'leaves' / f'look-{n}'
    stem = f'Dusk Knight - The spray of a death lands, tick by tick, BEFORE and AFTER, a regular death on the dev page, the painters of {b8} and {a8} - main {a.main[:8]}'
    name, size = S.save(im, stem)
    measures['leaf'] = {'file': name, 'bytes': size}
    measures['faults'] = a.faults
    if not a.look:
        (S.OUT / 'spray-lands.measures.json').write_text(json.dumps(measures, indent=1) + '\n')
    print(json.dumps({k: {x: v[x] for x in ('equalUntilTick', 'differFromTick', 'atTheDeathsEnd', 'afterTheDeathsEnd')} for k, v in measures['rows'].items()}))


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest='hand', required=True)
    s = sub.add_parser('stills')
    s.add_argument('folder')
    s.add_argument('--painter', required=True, help='the commit whose painter stands in the tree')
    t = sub.add_parser('sheet')
    t.add_argument('--before', required=True)
    t.add_argument('--after', required=True)
    t.add_argument('--main', required=True, help='the full sha of the main this head stands on')
    t.add_argument('--faults', default='NOT YET LOOKED AT: a first leaf into scratch.')
    t.add_argument('--look', action='store_true', help='a first leaf into out/work/spraylands/leaves, no record')
    a = ap.parse_args()
    if a.hand == 'stills':
        make_stills(a)
        return
    if not a.look and a.faults.startswith('NOT YET'):
        S.die('a leaf for the proof folder says what a fresh eye would fault: --faults')
    sheet(a)


if __name__ == '__main__':
    main()
