#!/usr/bin/env python3
"""THE HURT'S OUTLINE AFTER A LORD'S HIT IN THE THREE OTHER WINDOWS (row O366 of work/OWED.md: `Left by Q4's NOT
DONE: the lord's hit in the three other windows`; kit/addenda/012-sizes-and-lengths.md, rule 7: the outline lasts
from the tick of the hit to the end of the safety that hit starts; the wide window's sheet is moment-proof.py's
`lord`). The iPad, the upright phone and the sideways phone of config/showcase.json, each MY OWN RIDE begun at the
level's lord (proof.mjs --lord), ridden twice by the same rules: once as the game draws it and once with no
outline (--hurt off: the flash alone, as before the rule), a picture a tick.

  for w in ipad phoneUpright phoneSideways; do
    node src/world/rider/dev/proof.mjs --base /out/work/rider/assets/ --replay replays/la1-1-all-seed-0.json --lord LA1.10 --window $w
    node src/world/rider/dev/proof.mjs --base /out/work/rider/assets/ --replay replays/la1-1-all-seed-0.json --lord LA1.10 --window $w --hurt off
  done
  python3 assets-src/rider/lord-windows.py "<short name of the main>" "<words of the tree>"

IT PROVES BEFORE IT WRITES, on the stills themselves: that every still is its window's own size; that the two
rides of a window are one ride (the same hit of the same lord's attack on the same step and tick, the same end of
its safety) and that safety is `lord_hit_grace_s` by name; that ON EVERY TICK from the hit to the last tick of
that safety the still with the outline differs from the still without, and that all of that difference lies in a
box round his own place; that on the tick the safety ends and on every tick after it the two stills are equal
pixel for pixel (the outline is gone). Where one of these does not hold it stops with `NOT PROVEN` and writes
nothing. It types no number of the game: the lengths are read by name from src/data; the sheet's own picks are the
named values below.
"""
import io, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont


def _removes_nothing(path, *args, **kwargs):
    """THIS SCRIPT REMOVES NO FILE AND NO FOLDER (the prober's word of Dec 12, 2026, 9:46 PM MT; the lead's knp10 (2) of
    10:11 PM MT): where it removed one before, it now stops and names it. A COARSE STOP, set by one turning over all the
    painter's scripts and not yet read for this script alone: it is turned finer when this script is next needed."""
    import os as _os
    if _os.path.lexists(path):
        raise SystemExit(f'this script removes nothing: {path} lies there, in its way; it is moved by hand, on its owner\'s word, and never by this script')


HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
PROOF = os.path.join(HERE, 'proof')
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
MOST, QUALITY = 3_000_000, 92          # no proof over 3,000,000 B a file; a sheet of two states side by side is a JPEG of quality 92
WINDOWS = (('ipad', 'iPad'), ('phoneUpright', 'upright phone'), ('phoneSideways', 'sideways phone'))
BOX_L = (2.2, 3.0, 1.2)                # the box round his place the whole difference must lie in: L either side, L above, L below
CELL_L = (2.3, 1.9, 0.7)               # a cut at 100 percent: L across, L above his place, L below it
NEAR_L = (1.7, 1.75, 0.45)             # a cut of the close look
BIG = 3                                # the close look's enlargement: 300 percent, nearest pixel
STATUS = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.')


def stop(why):
    print('NOT PROVEN: ' + why)
    sys.exit(1)


def wrap(draw, text, font, width):
    out, line = [], ''
    for word in text.split():
        t = (line + ' ' + word).strip()
        if draw.textlength(t, font=font) > width and line:
            out.append(line); line = word
        else: line = t
    return out + [line]


def still(folder, t):
    return Image.open(os.path.join(ROOT, 'out/work/rider', folder, f'lord-{t:03d}.png')).convert('RGB')


def measure(key, size, grace):
    on_f = json.load(open(os.path.join(ROOT, f'out/work/rider/lord-{key}/lord.json')))
    off_f = json.load(open(os.path.join(ROOT, f'out/work/rider/lord-{key}-plain/lord.json')))
    a, b = on_f['hits'][0], off_f['hits'][0]
    for k in ('lord', 'step', 'tick', 'attack', 'by', 'safetyUntil', 'life'):
        if a[k] != b[k]: stop(f'{key}: the two rides are not one ride: {k} is {a[k]} with the outline and {b[k]} without')
    if not a['lord']: stop(f'{key}: the first hit is not a lord\'s')
    if on_f.get('hurt') != 'on' or off_f.get('hurt') != 'off': stop(f'{key}: the folders do not say which ride holds the outline')
    life = a['life']
    if life != grace: stop(f'{key}: the safety of that hit is {life} ticks, lord_hit_grace_s is {grace}')
    L = a['riders'][0]['pxPerL']
    differs, boxes, out_of = {}, {}, {}
    for t in a['ticks']:
        x, y = still(f'lord-{key}', t), still(f'lord-{key}-plain', t)
        if x.size != size or y.size != size: stop(f'{key}: a still of tick {t} is {x.size}, the window is {size}')
        d = (np.asarray(x) != np.asarray(y)).any(axis=2)
        differs[t] = int(d.sum())
        r = a['riders'][t]
        if (r['x'], r['y']) != (b['riders'][t]['x'], b['riders'][t]['y']): stop(f'{key}: he stands at another place in the two rides on tick {t}')
        if t < life:
            if not d.any(): stop(f'{key}: on tick {t} of the safety the still with the outline equals the still without, pixel for pixel')
            ys, xs = np.where(d)
            boxes[t] = [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]
            box = (r['x'] - BOX_L[0] * L, r['y'] - BOX_L[1] * L, r['x'] + BOX_L[0] * L, r['y'] + BOX_L[2] * L)
            out_of[t] = int(((xs < box[0]) | (xs > box[2]) | (ys < box[1]) | (ys > box[3])).sum())
            if out_of[t]: stop(f'{key}: on tick {t}, {out_of[t]} px of the difference lie outside the box round his place ({boxes[t]} against {[round(v) for v in box]})')
        elif d.any(): stop(f'{key}: on tick {t}, at or after the end of the safety, the two stills differ in {differs[t]} px: the outline is not gone')
    return dict(window=key, size=list(size), pxPerL=round(L, 3), hit={k: a[k] for k in ('step', 'tick', 'attack', 'by', 'safetyUntil', 'life')},
                ticks=a['ticks'], differsPx=differs, differenceBox=boxes, rider=a['riders'][0], made=[on_f['made'], off_f['made']],
                laterHitsInside=a.get('hitsInside'), standIns=a.get('standIns'))


def cut(folder, t, r, L, how, big=1):
    w, up, down = (round(v * L) for v in how)
    im = still(folder, t).crop((round(r['x']) - w // 2, round(r['y']) - up, round(r['x']) - w // 2 + w, round(r['y']) + down))
    return im if big == 1 else im.resize((im.width * big, im.height * big), Image.NEAREST)


def main(short, tree):
    settings = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))
    prose = json.load(open(os.path.join(ROOT, 'src/data/views.json')))['prose']
    cfg = json.load(open(os.path.join(ROOT, 'config/showcase.json')))['windows']
    hz = settings['sim_step_hz']['value']
    safe, grace = round(settings['safety_after_hit_s']['value'] * hz), round(settings['lord_hit_grace_s']['value'] * hz)
    flash = round(prose['flash_hit_pulse_s']['value'] * hz)
    got = [measure(key, (cfg[key]['width'], cfg[key]['height']), grace) for key, _ in WINDOWS]
    life = got[0]['hit']['life']
    ticks, large = sorted({0, flash, safe - 1, safe, life - 1, life}), [safe, life - 1, life]
    f, fb = ImageFont.truetype(FONT, 16), ImageFont.truetype(FONT, 21)
    pad, lh = 14, 21
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    rows, W = [], 0
    for (key, words), m in zip(WINDOWS, got):
        L = m['pxPerL']
        riders = json.load(open(os.path.join(ROOT, f'out/work/rider/lord-{key}/lord.json')))['hits'][0]['riders']
        small = [[cut(f'lord-{key}{tag}', t, riders[t], L, CELL_L) for t in ticks] for tag in ('', '-plain')]
        near = [cut(f'lord-{key}', t, riders[t], L, NEAR_L, BIG) for t in large] + [cut(f'lord-{key}-plain', life - 1, riders[life - 1], L, NEAR_L, BIG)]
        rows.append((words, m, small, near))
        W = max(W, pad + sum(c.width + pad for c in small[0]), pad + sum(c.width + pad for c in near))
    head = wrap(probe, f'DUSK KNIGHT. THE HURT\'S OUTLINE AFTER A LORD\'S HIT IN THE THREE OTHER WINDOWS, ON MAIN {short} ({got[0]["hit"]["attack"]} of {got[0]["hit"]["by"]}): it lasts the safety that hit began, lord_hit_grace_s, {life} ticks, where another body\'s hit gives safety_after_hit_s, {safe} ticks. ' + tree, fb, W - 2 * pad)
    faults_file = os.path.join(HERE, 'lord-windows.txt')
    foot = (wrap(probe, open(faults_file).read().strip(), f, W - 2 * pad) if os.path.exists(faults_file) else []) + wrap(probe, STATUS, f, W - 2 * pad)
    blocks, H = [], pad + len(head) * 27 + 8
    for words, m, small, near in rows:
        d = m['differsPx']
        lines = wrap(probe, f'{words.upper()} {m["size"][0]}x{m["size"][1]}, the hit at step {m["hit"]["step"]}, tick {m["hit"]["tick"]}. MEASURED on the stills of every tick: with the outline against without, the same ride, they differ on each of ticks 0 to {life - 1} '
                     f'({", ".join(f"tick {t}: {d[str(t)] if str(t) in d else d[t]:,} px" for t in ticks if t < life)}), all of it inside a box round his place, and are equal pixel for pixel on ticks {life} to {m["ticks"][-1]}. '
                     f'Upper row: as the game draws it, ticks {", ".join(map(str, ticks))} after the hit, 100 percent. Lower row: the same ticks with no outline (the flash alone). '
                     f'Below, {BIG}00 percent: ticks {", ".join(map(str, large))} as the game draws it, then tick {life - 1} with no outline.', f, W - 2 * pad)
        blocks.append((H, lines))
        H += len(lines) * lh + 6 + 2 * (small[0][0].height + pad) + near[0].height + pad + 10
    H += len(foot) * lh + pad
    sheet = Image.new('RGB', (W, H), (24, 24, 28))
    dr = ImageDraw.Draw(sheet)
    for i, line in enumerate(head): dr.text((pad, pad + i * 27), line, font=fb, fill=(240, 236, 220))
    for (y, lines), (words, m, small, near) in zip(blocks, rows):
        for j, line in enumerate(lines): dr.text((pad, y + j * lh), line, font=f, fill=(240, 236, 220))
        y += len(lines) * lh + 6
        for row in small:
            x = pad
            for c in row: sheet.paste(c, (x, y)); x += c.width + pad
            y += row[0].height + pad
        x = pad
        for c in near: sheet.paste(c, (x, y)); x += c.width + pad
    y = H - pad - len(foot) * lh
    for i, line in enumerate(foot): dr.text((pad, y + i * lh), line, font=f, fill=(240, 236, 220))
    os.makedirs(PROOF, exist_ok=True)
    for old in os.listdir(PROOF):
        if old.startswith('Dusk Knight - Hurt outline after a lord\'s hit in the three other windows'): _removes_nothing(os.path.join(PROOF, old))
    q = QUALITY
    while True:
        buf = io.BytesIO()
        sheet.save(buf, 'JPEG', quality=q, subsampling=0)
        if buf.tell() <= MOST: break
        q -= 2
    name = f'Dusk Knight - Hurt outline after a lord\'s hit in the three other windows on main {short}, as the game draws it beside the flash alone, own rides of LA1.10 begun at its lord - {W}x{H}.jpg'
    open(os.path.join(PROOF, name), 'wb').write(buf.getvalue())
    json.dump(dict(main=short, tree=tree, ticksShown=ticks, close=large, lengths=dict(safety_after_hit_s=safe, lord_hit_grace_s=grace, flash_hit_pulse_s=flash, sim_step_hz=hz),
                   sheet=dict(file=name, bytes=buf.tell(), quality=q), windows=got), open(os.path.join(PROOF, 'lord-windows.json'), 'w'), indent=1)
    print(name, buf.tell(), q)


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
