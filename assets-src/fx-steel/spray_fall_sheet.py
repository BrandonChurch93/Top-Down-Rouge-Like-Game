#!/usr/bin/env python3
"""THE SPRAY OF A DEATH FALLS, BEFORE AND AFTER (Dec 10, 2026).

The fault: a death's burst outlives the body (the plan's Steel fade, `steel_blood_fade_s`, game-plan/
ENEMIES-behaviours.md l.63), and the specks of the spray stood where the death's end left them: crumbs, tufts or
flies hung in the air over bare ground. The same over a big body's wreck as it pales (bigDeathSpray). The cure:
src/world/effects/steel.ts, LOOK.sprayFall and `fallen` (tests/world/effects/spray-fall.test.ts, red first).

TWO HANDS:
  python3 assets-src/fx-steel/spray_fall_sheet.py strips <folder under out/work>
      the dev page's strips of the head the tree holds (src/world/effects/dev/still.mjs --strips): a regular death
      with blood on and off, and a big body's spray with blood on and off over the Giant Boar Raider's last death
      key. Refuses a tree with a tracked file changed. Writes <folder>/HEAD.json (the commit, made when).
  python3 assets-src/fx-steel/spray_fall_sheet.py sheet --before <folder> --after <folder> --main <sha> [--look]
      the leaf and its record under assets-src/fx-steel/proof/.
  ... game --before --after --main --death --ticks --box --where --said: the same on the game's own floor.
  ... ticks <folder>, then ticksheet --of <folder> --main <sha>: ONE state tick by tick (still.mjs --moments), from
      two ticks before the death's end to the burst's last; the step of every tick measured on the strip.

PROVED before the leaf is written (the script stops where one fails):
  1. the two folders are of two commits, each made on a clean tree; between the two no file under src/ differs
     but src/world/effects/steel.ts (the painter alone);
  2. the strips are of the same moments at the same pixels a L;
  3. where the spray is still whole (a regular death's first cell) BEFORE and AFTER are equal pixel for pixel;
     from the first cell of a strip in which they differ on, they differ in every cell (the leaf says from which);
  4. MEASURED ON THE STILLS THEMSELVES, in the cells of a regular death where the page laid nothing but the
     spray's loose piece (the body is gone): the spray's middle (the mean row and column of what stands over the
     flat ground, weighed by how far it stands off it) is lower AFTER than BEFORE in every such cell, lower from
     cell to cell, and not moved across (the offset across is said: 0 wanted).
"""
import argparse
import hashlib
import json
import os
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE.parent / 'fx-pyre'))
import sheet as S  # noqa: E402

S.OUT = HERE / 'proof'
GIANT = 'assets-src/body-la1-giant-boar-raider'
ROWS = (('regular', 'death-blood-on', 'A REGULAR DEATH, BLOOD ON'), ('regular', 'death-blood-off', 'A REGULAR DEATH, BLOOD OFF (grit in the spray\'s place)'),
        ('big', 'giant-spray-blood-on', 'THE GIANT BOAR RAIDER\'S LAST DEATH KEY, BLOOD ON'), ('big', 'giant-spray-blood-off', 'THE GIANT BOAR RAIDER\'S LAST DEATH KEY, BLOOD OFF'))
# The sheet's own frame, nothing of the game: the cells shown (from the third moment on), how many times each
# pixel is drawn, the difference of a colour over which a pixel counts as seen (0: the page's ground is one flat
# colour, proved on the strip's first row, so every pixel off it is paint; at 6 the palest cell lost most of its
# spray and its middle wandered 2 px across), and how far across the spray's middle may stand off (in pixels of
# the still: a picture drawn anew at another height is sampled anew).
FROM_CELL = 2
TIMES = {'regular': 3, 'big': 2}
SEEN = 0
ACROSS_PX = 0.5
# The strip tick by tick: the ticks shown before the death's end, and how many times each pixel is drawn.
LEAD_IN = 2
TICK_TIMES = 2
# From tick to tick the middle may stand off across by under one pixel of the still: MEASURED, it wanders by up to
# 0.62 px (blood on) and 0.87 px (blood off) to either side and back, mostly the same way in both at the same ticks, as a pale picture drawn
# anew at another part of a pixel each tick does; the painter's own places are held to 0 by the test
# (tests/world/effects/spray-fall.test.ts, "it falls straight down"). The leaf says the most it measured.
TICK_ACROSS_PX = 1
LOOSE = {'fx-steel/blood-2', 'fx-steel/grit'}
GUARD = ('A working look under the guard: no painted look is called finished or judged before Brandon has approved the look sample, '
         'Borderland Keep level 1.')


def git(*a, **kw):
    env = dict(os.environ, GIT_NO_LAZY_FETCH='1')
    return subprocess.run(['git', '-C', str(ROOT), *a], capture_output=True, text=True, env=env, **kw)


def setting(name):
    def find(o):
        if isinstance(o, dict):
            if name in o and isinstance(o[name], dict) and 'value' in o[name]:
                return o[name]['value']
            for v in o.values():
                got = find(v)
                if got is not None:
                    return got
        return None
    got = find(json.load(open(ROOT / 'src/data/settings.json')))
    if got is None:
        S.die(f'src/data/settings.json holds no {name}')
    return float(got)


def look_word(name):
    src = (ROOT / 'src/world/effects/steel.ts').read_text()
    m = re.search(r'^\s*%s:\s*([0-9.]+),' % re.escape(name), src, re.M)
    if not m:
        S.die(f'steel.ts holds no word {name}')
    return float(m.group(1))


def make_strips(folder):
    out = Path(folder)
    if not str(out).startswith('out/'):
        S.die('the folder of the strips is one under out/')
    dirty = [l for l in git('-c', 'status.renames=false', 'status', '--short').stdout.splitlines() if not l.startswith('??')]
    if dirty:
        S.die(f'the tree holds changed tracked files: {dirty}')
    head = git('rev-parse', 'HEAD').stdout.strip()
    for sub, only, more in (('regular', 'death-blood', []), ('big', 'giant-spray-blood', ['--giant', GIANT])):
        r = subprocess.run(['node', 'src/world/effects/dev/still.mjs', '--strips', '--only', only, *more, '--packed', 'public/assets', '--out', str(out / sub)], cwd=ROOT)
        if r.returncode != 0:
            S.die(f'the strips of {only} failed')
        # the copy of the pack the page was served: scratch
        subprocess.run(['rm', '-rf', str(ROOT / out / sub / 'assets')], check=True)
    made = subprocess.run(['date', '+%b %-d, %Y, %-I:%M %p MT'], capture_output=True, text=True, env=dict(os.environ, TZ='America/Boise')).stdout.strip()
    (ROOT / out / 'HEAD.json').write_text(json.dumps({'commit': head, 'cleanTree': True, 'made': made}, indent=1) + '\n')
    print(f'strips of {head} in {out}')


def strip(folder, sub, label):
    d = ROOT / folder / sub
    path = d / f'strip-{label}-1x.png'
    if not path.exists():
        S.die(f'no strip {path}')
    facts = json.load(open(d / 'FACTS-strips.json'))
    mine = [s for s in facts['stills'] if os.path.basename(s['file']) == path.name]
    if len(mine) != 1:
        S.die(f'{d}/FACTS-strips.json holds {len(mine)} lines of {path.name}')
    if hashlib.sha256(path.read_bytes()).hexdigest() != mine[0]['sha256']:
        S.die(f'{path} is not the file its facts name')
    return np.asarray(Image.open(path).convert('RGB')).astype(np.int16), mine[0]


def middle(cell, ground):
    """The middle of what stands over the flat ground of a cell: (row, column, pixels seen), weighed by how far each stands off the ground."""
    off = np.abs(cell - ground[None, None, :]).max(axis=2).astype(np.float64)
    off[off <= SEEN] = 0
    w = off.sum()
    if w == 0:
        return None
    ys, xs = np.mgrid[0:off.shape[0], 0:off.shape[1]]
    return float((ys * off).sum() / w), float((xs * off).sum() / w), int((off > 0).sum())


def sheet(a):
    heads = {}
    for word, folder in (('before', a.before), ('after', a.after)):
        h = json.load(open(ROOT / folder / 'HEAD.json'))
        if not h.get('cleanTree'):
            S.die(f'{folder}: not made on a clean tree')
        heads[word] = h
    if heads['before']['commit'] == heads['after']['commit']:
        S.die('BEFORE and AFTER are of one commit')
    moved = git('diff', '--name-only', heads['before']['commit'], heads['after']['commit'], '--', 'src').stdout.split()
    if moved != ['src/world/effects/steel.ts']:
        S.die(f'between the two commits more of src/ differs than the painter: {moved}')
    life = setting('steel_blood_fade_s') * setting('sim_step_hz')
    r_px = None
    measures = {'main': a.main, 'before': heads['before'], 'after': heads['after'], 'filesOfSrcThatDiffer': moved, 'lifeTicks': life, 'sprayFall': look_word('sprayFall'), 'rows': {}}
    panels = []
    for sub, label, title in ROWS:
        b, bf = strip(a.before, sub, label)
        f, ff = strip(a.after, sub, label)
        if bf['shares'] != ff['shares'] or bf['pxPerL'] != ff['pxPerL'] or b.shape != f.shape or bf.get('under') != ff.get('under'):
            S.die(f'{label}: BEFORE and AFTER are not strips of the same moments')
        shares, px = ff['shares'], ff['pxPerL']
        r_px = setting('enemy_fodder_body_radius_L') * px
        n = len(shares)
        cw = f.shape[1] / n
        cell = lambda im, i: im[:, int(round(i * cw)):int(round((i + 1) * cw))]
        ground = f[0, 0]
        for word, im in (('BEFORE', b), ('AFTER', f)):
            if not bool((im[0] == ground[None, :]).all()):
                S.die(f'{label}: the ground of {word} is not one flat colour along the strip\'s first row')
        rows = []
        for i, share in enumerate(shares):
            cb, ca = cell(b, i), cell(f, i)
            differ = int((np.abs(cb - ca).max(axis=2) > 0).sum())
            m = {'share': share, 'pxThatDiffer': differ}
            if sub == 'regular':
                m['tickOfTheBurst'] = round(share * life, 2)
                alone = set(ff['laid'][i]) <= LOOSE and set(bf['laid'][i]) <= LOOSE and len(ff['laid'][i]) > 0
                m['theSprayAlone'] = alone
                if alone:
                    mb, ma = middle(cb, ground), middle(ca, ground)
                    if mb is None or ma is None:
                        S.die(f'{label}, share {share}: nothing stands over the ground')
                    m['lowerByPx'] = round(ma[0] - mb[0], 2)
                    m['lowerByBodyRadii'] = round((ma[0] - mb[0]) / r_px, 3)
                    m['acrossByPx'] = round(ma[1] - mb[1], 2) + 0.0
                    m['pxSeen'] = [mb[2], ma[2]]
                    if not m['lowerByPx'] > 0:
                        S.die(f'{label}, share {share}: the spray alone is not lower AFTER ({m["lowerByPx"]} px)')
                    if abs(m['acrossByPx']) > ACROSS_PX:
                        S.die(f'{label}, share {share}: the spray is moved across by {m["acrossByPx"]} px (0 wanted)')
            rows.append(m)
        if sub == 'regular':
            if rows[0]['pxThatDiffer'] != 0:
                S.die(f'{label}: the whole spray of the first moment is not as it was')
            falls = [m['lowerByPx'] for m in rows if 'lowerByPx' in m]
            if len(falls) < 2 or any(y <= x for x, y in zip(falls, falls[1:])):
                S.die(f'{label}: the spray alone is not lower from cell to cell: {falls}')
        first = next((i for i, m in enumerate(rows) if m['pxThatDiffer'] > 0), None)
        if first is None or first == len(rows) - 1:
            S.die(f'{label}: BEFORE and AFTER differ in no cell, or in the last alone')
        late = [m['share'] for m in rows[first:] if m['pxThatDiffer'] == 0]
        if late:
            S.die(f'{label}: BEFORE and AFTER are equal pixel for pixel at share {late}, after they first differ at {rows[first]["share"]}')
        measures['rows'][label] = {'differFromShare': rows[first]['share'], 'pxPerL': px, 'bodyRadiusPx': round(r_px, 3) if sub == 'regular' else None, 'cells': rows}
        panels.append((sub, label, title, b, f, shares, rows, cw))

    # the leaf
    font, bold, small = S.label_font(15), S.label_font(15, True), S.label_font(13)
    title_font = S.label_font(22, True)
    widths = [int(round((len(p[5]) - FROM_CELL) * p[7])) * TIMES[p[0]] for p in panels]
    W = max(widths) + 32
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    reg = measures['rows']['death-blood-on']['cells']
    alone = [m for m in reg if m.get('theSprayAlone')]
    said = '; '.join(f'at tick {m["tickOfTheBurst"]:g} of {life:g} by {m["lowerByPx"]:g} px ({m["lowerByBodyRadii"]:g} of a body\'s radius), across {m["acrossByPx"]:g} px (0 wanted)' for m in alone)
    equal = [str(m['share']) for m in reg if m['pxThatDiffer'] == 0]
    texts = [
        (title_font, S.INK, 'DUSK KNIGHT. THE SPRAY OF A DEATH FALLS: BEFORE AND AFTER, a working look'),
        (font, S.INK, f'WHAT IT IS: the dev page of the effects (flat ground, the wide window\'s pixels a L, the pack as it stands on main {a.main[:8]}), a death moment by moment; a cell is one moment, '
                      f'its share of the burst\'s life under it. BEFORE: the page of {heads["before"]["commit"][:8]} (made {heads["before"]["made"]}). AFTER: the page of {heads["after"]["commit"][:8]} '
                      f'(made {heads["after"]["made"]}); of src/ the painter alone differs between the two (src/world/effects/steel.ts). A regular\'s burst lives {life:g} ticks (the plan\'s Steel fade) and its body is '
                      'gone before the burst is: from then on the specks of the spray stood where they were and only thinned. Now the spray, once it has flown apart, comes down, slow at first and faster, '
                      'and the spurts over a big body\'s wreck come down to its foot, where the dust lies, and every one of them thins with the whole spray (the late ones stood whole and dark over a wreck nearly gone).'),
        (font, S.DIM_INK, 'MEASURED on the stills themselves: BEFORE and AFTER are NOT equal pixel for pixel in every cell ' + '; '.join(f'from share {v["differFromShare"]:g} on of {k}' for k, v in measures['rows'].items())
                          + f' (the count of pixels that differ stands under each cell); in the cells before, the spray is whole or still flying apart and they ARE equal (a regular death: share {", ".join(equal)}). '
                          f'Where the page laid the spray alone (blood on), its middle stands lower AFTER than BEFORE: {said}. The same is measured with blood off (the record). '
                          'Of the big body no height is claimed: its cells are proved to differ, no more.'),
        (font, (236, 196, 110), 'WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number): ' + a.faults),
        (font, (236, 196, 110), S.LINE),
        (font, (236, 196, 110), GUARD),
    ]
    lines = []
    for fnt, ink, text in texts:
        for l in S.wrap(probe, text, fnt, W - 32):
            lines.append((fnt, ink, l))
        lines.append((font, S.INK, ''))
    head_h = sum((f.size + 7) if t else 6 for f, _, t in lines) + 16
    body_h = 0
    for sub, label, title, b, f, shares, rows, cw in panels:
        body_h += 2 * (24 + b.shape[0] * TIMES[sub]) + 26 + 18
    im = Image.new('RGB', (W, head_h + body_h + 16), S.BG)
    d = ImageDraw.Draw(im)
    y = 14
    for fnt, ink, t in lines:
        if t:
            d.text((16, y), t, font=fnt, fill=ink)
            y += fnt.size + 7
        else:
            y += 6
    for sub, label, title, b, f, shares, rows, cw in panels:
        z = TIMES[sub]
        x0 = int(round(FROM_CELL * cw))
        for word, arr, head in (('BEFORE', b, heads['before']), ('AFTER', f, heads['after'])):
            d.text((16, y + 3), f'{word} ({head["commit"][:8]})  ·  {title}  ·  each pixel drawn {z} times its size', font=bold, fill=S.INK)
            y += 24
            cut = Image.fromarray(arr[:, x0:].astype(np.uint8))
            cut = cut.resize((cut.width * z, cut.height * z), Image.NEAREST)
            im.paste(cut, (16, y))
            y += cut.height
        for i in range(FROM_CELL, len(shares)):
            m = rows[i]
            t = f'share {m["share"]:g}'
            if 'tickOfTheBurst' in m:
                t += f' · tick {m["tickOfTheBurst"]:g}'
            if 'lowerByPx' in m:
                t += f' · the spray alone, {m["lowerByPx"]:g} px lower'
            elif m['pxThatDiffer'] == 0:
                t += ' · equal pixel for pixel'
            else:
                t += f' · {m["pxThatDiffer"]} px differ'
            d.text((16 + int(round((i - FROM_CELL) * cw)) * z + 4, y + 4), t, font=small, fill=S.DIM_INK)
        y += 26 + 18
    if a.look:
        S.OUT = ROOT / 'out/work/sprayfall/leaves'
    stem = f'Dusk Knight - The spray of a death falls, before and after, a regular death and the Giant Boar Raider, on the dev page, the pages of {heads["before"]["commit"][:8]} and {heads["after"]["commit"][:8]} - main {a.main[:8]}'
    name, size = S.save(im, stem)
    measures['leaf'] = {'file': name, 'bytes': size}
    measures['faults'] = a.faults
    if not a.look:
        (S.OUT / 'spray-fall.measures.json').write_text(json.dumps(measures, indent=1) + '\n')
    print(json.dumps({k: [{kk: c[kk] for kk in ('share', 'pxThatDiffer', 'lowerByPx', 'acrossByPx') if kk in c} for c in v['cells']] for k, v in measures['rows'].items()}))


def game(a):
    """The same in the game: moments of one ride of the dev page's own rider, the computer's window."""
    ticks = [int(t) for t in a.ticks.split(',')]
    box = tuple(int(v) for v in a.box.split(','))
    heads, F = {}, {}
    for word, folder in (('before', a.before), ('after', a.after)):
        heads[word] = json.load(open(ROOT / folder / 'HEAD.json'))
        if not heads[word].get('cleanTree'):
            S.die(f'{folder}: not made on a clean tree')
        facts = json.load(open(next((ROOT / folder).glob('FACTS-t*.json'))))
        F[word] = {s['tick']: s for s in facts['stills'] if s['mode'] == 'painted'}
    if heads['before']['commit'] == heads['after']['commit']:
        S.die('BEFORE and AFTER are of one commit')
    moved = git('diff', '--name-only', heads['before']['commit'], heads['after']['commit'], '--', 'src').stdout.split()
    if moved != ['src/world/effects/steel.ts']:
        S.die(f'between the two commits more of src/ differs than the painter: {moved}')
    life = setting('steel_blood_fade_s') * setting('sim_step_hz')
    cells, pics = [], {}
    for t in ticks:
        fb, fa = F['before'].get(t), F['after'].get(t)
        if fb is None or fa is None:
            S.die(f'tick {t}: no still of it in both')
        for word, f in (('before', fb), ('after', fa)):
            path = ROOT / f['file']
            if hashlib.sha256(path.read_bytes()).hexdigest() != f['sha256']:
                S.die(f'{path} is not the file its facts name')
            if f['window'] != 'wide' or not f['blood']:
                S.die(f'{path}: not the computer\'s window with blood on')
            pics[word, t] = np.asarray(Image.open(path).convert('RGB')).astype(np.int16)
        if json.dumps(fb['knight'], sort_keys=True) != json.dumps(fa['knight'], sort_keys=True) or fb.get('riderAt') != fa.get('riderAt') or fb['bodies'] != fa['bodies']:
            S.die(f'tick {t}: the knight or the bodies do not stand alike in the two: not one ride')
        d = np.abs(pics['before', t] - pics['after', t]).max(axis=2) > 0
        ys, xs = np.nonzero(d)
        if len(xs) == 0:
            S.die(f'tick {t}: BEFORE and AFTER are equal pixel for pixel')
        dbox = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
        if dbox[0] < box[0] or dbox[1] < box[1] or dbox[2] > box[2] or dbox[3] > box[3]:
            S.die(f'tick {t}: pixels differ outside the cut: {dbox} beside {box}')
        cells.append({'tick': t, 'ticksAfterTheDeaths': t - a.death, 'pxThatDiffer': int(d.sum()), 'boxOfWhatDiffers': dbox})
    first = min(F['after'])
    quiet = bool((np.asarray(Image.open(ROOT / F['before'][first]['file']).convert('RGB')) == np.asarray(Image.open(ROOT / F['after'][first]['file']).convert('RGB'))).all())
    if first >= a.death or not quiet:
        S.die(f'the still of tick {first}, before the deaths, is not equal pixel for pixel in the two')
    z = 2
    cw, ch = (box[2] - box[0]) * z, (box[3] - box[1]) * z
    gap = 8
    W = len(ticks) * cw + (len(ticks) - 1) * gap + 32
    font, bold, small, title_font = S.label_font(15), S.label_font(15, True), S.label_font(13), S.label_font(22, True)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    texts = [
        (title_font, S.INK, 'DUSK KNIGHT. THE SPRAY OF A DEATH FALLS, IN THE GAME: BEFORE AND AFTER, a working look'),
        (font, S.INK, f'WHAT IT IS: the dev page\'s ride of {a.where} (seed {setting_seed()}, the computer\'s window 1920x1080, the pack as it stands on main {a.main[:8]}; '
                      f'NOT a stored ride: {a.said}), the same moments of the same ride twice. Three Boar Raiders die on tick {a.death}; a regular\'s burst lives {life:g} ticks and its body is gone before the burst is. A cell is the same cut of the window '
                      f'(x {box[0]} to {box[2]}, y {box[1]} to {box[3]}), each pixel drawn {z} times its size; the camera follows the knight, so the floor moves from cell to cell. '
                      f'BEFORE: {heads["before"]["commit"][:8]} (made {heads["before"]["made"]}). AFTER: {heads["after"]["commit"][:8]} (made {heads["after"]["made"]}); of src/ the painter alone differs between the two.'),
        (font, S.DIM_INK, 'MEASURED on the stills themselves: the two are NOT equal pixel for pixel at any tick shown (the count stands under each cell, and every pixel that differs lies inside the cut); the knight and the count of bodies '
                          f'are the same in the two at every tick (one ride); the still of tick {first}, before the deaths, IS equal pixel for pixel in the two. No height is claimed here: over this floor the spray alone is too pale to be told from '
                          'the floor by a count; the fall is measured on the flat ground of the dev page (the other leaf).'),
        (font, (236, 196, 110), 'WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number): ' + a.faults),
        (font, (236, 196, 110), S.LINE),
        (font, (236, 196, 110), GUARD),
    ]
    lines = []
    for fnt, ink, text in texts:
        for l in S.wrap(probe, text, fnt, W - 32):
            lines.append((fnt, ink, l))
        lines.append((font, S.INK, ''))
    head_h = sum((f.size + 7) if t else 6 for f, _, t in lines) + 16
    im = Image.new('RGB', (W, head_h + 2 * (24 + ch) + 26 + 16), S.BG)
    d = ImageDraw.Draw(im)
    y = 14
    for fnt, ink, t in lines:
        if t:
            d.text((16, y), t, font=fnt, fill=ink)
            y += fnt.size + 7
        else:
            y += 6
    for word in ('before', 'after'):
        d.text((16, y + 3), f'{word.upper()} ({heads[word]["commit"][:8]})', font=bold, fill=S.INK)
        y += 24
        for i, t in enumerate(ticks):
            cut = Image.fromarray(pics[word, t][box[1]:box[3], box[0]:box[2]].astype(np.uint8)).resize((cw, ch), Image.NEAREST)
            im.paste(cut, (16 + i * (cw + gap), y))
        y += ch
    for i, c in enumerate(cells):
        d.text((16 + i * (cw + gap) + 4, y + 4), f'tick {c["tick"]}, {c["ticksAfterTheDeaths"]} of {life:g} after the deaths · {c["pxThatDiffer"]} px differ', font=small, fill=S.DIM_INK)
    if a.look:
        S.OUT = ROOT / 'out/work/sprayfall/leaves'
    stem = f'Dusk Knight - The spray of a death falls, in the game, before and after, three Boar Raiders on {a.where}, {heads["before"]["commit"][:8]} and {heads["after"]["commit"][:8]} - main {a.main[:8]}'
    name, size = S.save(im, stem)
    if not a.look:
        (S.OUT / 'spray-fall-game.measures.json').write_text(json.dumps({'main': a.main, 'before': heads['before'], 'after': heads['after'], 'filesOfSrcThatDiffer': moved, 'death': a.death, 'lifeTicks': life,
                                                                         'cut': box, 'madeBy': a.said, 'cells': cells, 'equalBeforeTheDeathsAtTick': first, 'leaf': {'file': name, 'bytes': size}, 'faults': a.faults}, indent=1) + '\n')
    print(json.dumps(cells))


def ticks_of(sec):
    """As the rules count ticks (src/sim/contract/ticks.ts, ticksOf: whole thousandths of a second, rounded up)."""
    return (round(sec * 1000) * int(setting('sim_step_hz')) + 999) // 1000


def lives():
    """The ticks a burst lives (the plan's Steel fade) and the ticks a regular body's death takes (the plan's card)."""
    row = next(l for l in (ROOT / 'game-plan/ENEMIES-behaviours.md').read_text().splitlines() if l.startswith('| Death |'))
    regular_s = float(re.match(r'(\d+) over ([\d.]+) s', row.split('|')[2].strip()).group(2))
    return ticks_of(setting('steel_blood_fade_s')), ticks_of(regular_s)


def make_ticks(folder):
    out = Path(folder)
    if not str(out).startswith('out/'):
        S.die('the folder of the strips is one under out/')
    dirty = [l for l in git('-c', 'status.renames=false', 'status', '--short').stdout.splitlines() if not l.startswith('??')]
    if dirty:
        S.die(f'the tree holds changed tracked files: {dirty}')
    head = git('rev-parse', 'HEAD').stdout.strip()
    life, death = lives()
    ks = list(range(death - LEAD_IN, life))
    r = subprocess.run(['node', 'src/world/effects/dev/still.mjs', '--strips', '--only', 'death-blood', '--moments', ','.join(repr(k / life) for k in ks),
                        '--packed', 'public/assets', '--out', str(out / 'ticks')], cwd=ROOT)
    if r.returncode != 0:
        S.die('the strips tick by tick failed')
    subprocess.run(['rm', '-rf', str(ROOT / out / 'ticks' / 'assets')], check=True)
    made = subprocess.run(['date', '+%b %-d, %Y, %-I:%M %p MT'], capture_output=True, text=True, env=dict(os.environ, TZ='America/Boise')).stdout.strip()
    (ROOT / out / 'ticks' / 'HEAD.json').write_text(json.dumps({'commit': head, 'cleanTree': True, 'made': made, 'ticks': ks, 'lifeTicks': life, 'deathTicks': death}, indent=1) + '\n')
    print(f'strips tick by tick of {head} in {out}/ticks: ticks {ks[0]} to {ks[-1]} of {life}')


def ticksheet(a):
    """ONE state, tick by tick: no pair is claimed to differ; what is claimed is measured on the strip itself."""
    head = json.load(open(ROOT / a.of / 'ticks' / 'HEAD.json'))
    if not head.get('cleanTree'):
        S.die(f'{a.of}: not made on a clean tree')
    life, death = lives()
    if head['lifeTicks'] != life or head['deathTicks'] != death:
        S.die('the strips are of other lives than the settings give')
    ks = head['ticks']
    z = TICK_TIMES
    measures = {'main': a.main, 'of': head, 'rows': {}}
    panels = []
    for label, title in (('death-blood-on', 'BLOOD ON'), ('death-blood-off', 'BLOOD OFF (grit in the spray\'s place)')):
        f, ff = strip(a.of, 'ticks', label)
        if len(ff['shares']) != len(ks) or any(abs(sh * life - k) > 1e-6 for sh, k in zip(ff['shares'], ks)):
            S.die(f'{label}: the strip is not of the ticks its record names')
        px = ff['pxPerL']
        r_px = setting('enemy_fodder_body_radius_L') * px
        cw = f.shape[1] / len(ks)
        cell = lambda i: f[:, int(round(i * cw)):int(round((i + 1) * cw))]
        ground = f[0, 0]
        if not bool((f[0] == ground[None, :]).all()):
            S.die(f'{label}: the ground is not one flat colour along the strip\'s first row')
        cells, was = [], None
        for i, k in enumerate(ks):
            alone = set(ff['laid'][i]) <= LOOSE and len(ff['laid'][i]) > 0
            m = {'tick': k, 'theSprayAlone': alone}
            if k >= death and not alone:
                S.die(f'{label}, tick {k}: the page laid more than the spray after the death\'s end: {ff["laid"][i]}')
            if alone:
                mid = middle(cell(i), ground)
                if mid is None:
                    S.die(f'{label}, tick {k}: nothing stands over the ground')
                m['pxSeen'] = mid[2]
                if was is not None:
                    m['lowerThanTheTickBeforeByPx'] = round(mid[0] - was[0], 2)
                    m['acrossFromTheTickBeforeByPx'] = round(mid[1] - was[1], 2) + 0.0
                    if not m['lowerThanTheTickBeforeByPx'] > 0:
                        S.die(f'{label}, tick {k}: the spray does not stand lower than the tick before ({m["lowerThanTheTickBeforeByPx"]} px)')
                    if not abs(m['acrossFromTheTickBeforeByPx']) < TICK_ACROSS_PX:
                        S.die(f'{label}, tick {k}: the spray is moved across by {m["acrossFromTheTickBeforeByPx"]} px from the tick before (0 wanted)')
                was = mid
            cells.append(m)
        steps = [c['lowerThanTheTickBeforeByPx'] for c in cells if 'lowerThanTheTickBeforeByPx' in c]
        if len(steps) < life - death - 1:
            S.die(f'{label}: fewer steps measured than the ticks after the death\'s end: {len(steps)}')
        if not steps[-1] > steps[0]:
            S.die(f'{label}: the last step is not larger than the first: it does not fall faster to the end')
        jumps = [round(y - x, 2) for x, y in zip(steps, steps[1:])]
        measures['rows'][label] = {'pxPerL': px, 'bodyRadiusPx': round(r_px, 3), 'stepsPx': steps, 'changeOfTheStepFromTickToTickPx': jumps, 'cells': cells}
        panels.append((label, title, f, cells, cw, steps, jumps))
    font, bold, small, title_font = S.label_font(15), S.label_font(15, True), S.label_font(12), S.label_font(22, True)
    W = int(round(len(ks) * panels[0][4])) * z + 32
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    on, off = measures['rows']['death-blood-on'], measures['rows']['death-blood-off']
    texts = [
        (title_font, S.INK, 'DUSK KNIGHT. THE SPRAY OF A DEATH FALLS, TICK BY TICK, a working look'),
        (font, S.INK, f'WHAT IT IS: the dev page of the effects (flat ground, the wide window\'s pixels a L, the pack as it stands on main {a.main[:8]}), the page of {head["commit"][:8]} (made {head["made"]}): ONE state, a regular death, '
                      f'a cell a tick, from tick {ks[0]} to tick {ks[-1]} of the {life} a burst lives; the body is gone from tick {death} (the death\'s own time). Each pixel is drawn {z} times its size. No BEFORE stands here: '
                      'the other leaf sets the two side by side.'),
        (font, S.DIM_INK, f'MEASURED on the strip itself, in the cells where the page laid the spray alone (its middle: the mean row and column of every pixel off the flat ground, weighed by how far it stands off it): '
                          f'it stands LOWER THAN THE TICK BEFORE AT EVERY TICK, blood on by {min(on["stepsPx"]):g} to {max(on["stepsPx"]):g} px a tick, blood off by {min(off["stepsPx"]):g} to {max(off["stepsPx"]):g} px; the step of the last tick is larger than the first\'s; '
                          f'from one tick to the next the step changes by {min(on["changeOfTheStepFromTickToTickPx"]):g} to {max(on["changeOfTheStepFromTickToTickPx"]):g} px (blood on) and {min(off["changeOfTheStepFromTickToTickPx"]):g} to {max(off["changeOfTheStepFromTickToTickPx"]):g} px (blood off); '
                          f'the offset across from tick to tick is at most {max(abs(c.get("acrossFromTheTickBeforeByPx", 0)) for c in on["cells"]):g} px (blood on) and {max(abs(c.get("acrossFromTheTickBeforeByPx", 0)) for c in off["cells"]):g} px (blood off), 0 wanted (the painter\'s own places are held to 0 by its test; on the strip the middle of a pale picture drawn anew each tick wanders by parts of a pixel and comes back). '
                          'The step of each tick stands under its cell.'),
        (font, (236, 196, 110), 'WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number): ' + a.faults),
        (font, (236, 196, 110), S.LINE),
        (font, (236, 196, 110), GUARD),
    ]
    lines = []
    for fnt, ink, text in texts:
        for l in S.wrap(probe, text, fnt, W - 32):
            lines.append((fnt, ink, l))
        lines.append((font, S.INK, ''))
    head_h = sum((f.size + 7) if t else 6 for f, _, t in lines) + 16
    im = Image.new('RGB', (W, head_h + sum(24 + p[2].shape[0] * z + 26 + 12 for p in panels) + 8), S.BG)
    d = ImageDraw.Draw(im)
    y = 14
    for fnt, ink, t in lines:
        if t:
            d.text((16, y), t, font=fnt, fill=ink)
            y += fnt.size + 7
        else:
            y += 6
    for label, title, f, cells, cw, steps, jumps in panels:
        d.text((16, y + 3), f'A REGULAR DEATH, {title} ({head["commit"][:8]})', font=bold, fill=S.INK)
        y += 24
        cut = Image.fromarray(f.astype(np.uint8))
        cut = cut.resize((cut.width * z, cut.height * z), Image.NEAREST)
        im.paste(cut, (16, y))
        y += cut.height
        for i, c in enumerate(cells):
            t = f'tick {c["tick"]}'
            if 'lowerThanTheTickBeforeByPx' in c:
                t += f' · {c["lowerThanTheTickBeforeByPx"]:g} px lower'
            elif c['theSprayAlone']:
                t += ' · the spray alone'
            else:
                t += ' · the body fades'
            d.text((16 + int(round(i * cw)) * z + 4, y + 5), t, font=small, fill=S.DIM_INK)
        y += 26 + 12
    if a.look:
        S.OUT = ROOT / 'out/work/sprayfall/leaves'
    stem = f'Dusk Knight - The spray of a death falls, tick by tick, a regular death on the dev page, the page of {head["commit"][:8]} - main {a.main[:8]}'
    name, size = S.save(im, stem)
    measures['leaf'] = {'file': name, 'bytes': size}
    measures['faults'] = a.faults
    if not a.look:
        (S.OUT / 'spray-fall-ticks.measures.json').write_text(json.dumps(measures, indent=1) + '\n')
    print(json.dumps({k: {'stepsPx': v['stepsPx'], 'change': v['changeOfTheStepFromTickToTickPx']} for k, v in measures['rows'].items()}))


def setting_seed():
    return json.load(open(next((ROOT / 'out/work/sprayfall').glob('game_*/FACTS-t*.json'))))['seed']


def main():
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest='hand', required=True)
    s = sub.add_parser('strips')
    s.add_argument('folder')
    t = sub.add_parser('sheet')
    t.add_argument('--before', required=True)
    t.add_argument('--after', required=True)
    t.add_argument('--main', required=True)
    t.add_argument('--faults', default='NOT YET LOOKED AT: a first leaf into scratch.')
    t.add_argument('--look', action='store_true', help='a first leaf into out/work/sprayfall/leaves, no record: to be looked at before the faults are written')
    g = sub.add_parser('game')
    g.add_argument('--before', required=True)
    g.add_argument('--after', required=True)
    g.add_argument('--main', required=True)
    g.add_argument('--death', type=int, required=True, help='the tick of the deaths (the page\'s --rotcount on the same ride)')
    g.add_argument('--ticks', required=True)
    g.add_argument('--box', required=True, help='the cut of the window: x0,y0,x1,y1')
    g.add_argument('--where', required=True, help='the land and the level, in words')
    g.add_argument('--said', required=True, help='the words of the command the stills were made by')
    g.add_argument('--faults', default='NOT YET LOOKED AT: a first leaf into scratch.')
    g.add_argument('--look', action='store_true')
    k = sub.add_parser('ticks')
    k.add_argument('folder')
    ks = sub.add_parser('ticksheet')
    ks.add_argument('--of', required=True)
    ks.add_argument('--main', required=True)
    ks.add_argument('--faults', default='NOT YET LOOKED AT: a first leaf into scratch.')
    ks.add_argument('--look', action='store_true')
    a = ap.parse_args()
    if a.hand == 'strips':
        make_strips(a.folder)
        return
    if a.hand == 'ticks':
        make_ticks(a.folder)
        return
    if not a.look and a.faults.startswith('NOT YET'):
        S.die('a leaf for the proof folder says what a fresh eye would fault: --faults')
    if a.hand == 'sheet':
        sheet(a)
    elif a.hand == 'ticksheet':
        ticksheet(a)
    else:
        game(a)


if __name__ == '__main__':
    main()
