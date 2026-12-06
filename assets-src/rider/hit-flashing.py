#!/usr/bin/env python3
"""THE KNIGHT AT A HIT WITH FLASHING ON, REDUCED AND OFF, THE GAME'S OWN STILLS (the lead's order of Dec 5, 2026,
12:38 AM MT: `Flashing reduced and off on the same two rides (stills alone)`).

The same two rides, the same steps and the same cut as hit-main.py's (its record, proof/hit-main-record.json, gives
each window's replay, hit step and box), on a tree of the main named, after `npm run art`:

  for f in reduced off; do for s in <the steps of hit-main>; do
    npm run view -- --replay <the window's replay> --tick $s --window <key> --flashing $f --out <the window's folder>-$f/s$s
  done; done
  python3 assets-src/rider/hit-flashing.py "<short main>" "<words of the tree>"

THREE STATES SIDE BY SIDE, so the script proves on the stills what the sheet shows before it writes it, and stops
with NOT PROVEN otherwise: each state's stills are there at the same steps and the same size; no two states are
equal pixel for pixel inside the box on every still (a sheet of three would then show two); and on the still before
the hit the three ARE equal inside the box (the setting changes nothing where no flash is). Whatever else is equal
is not hidden: under each still of `reduced` and `off` the sheet says where it is the still of `on` pixel for pixel.
It measures, and claims nothing of, on each still: the near-white pixels, the pixels at the pale line's full colour,
the band's most frequent run across (hit-main.py's three readings), and `shapeMean`: the mean of the three channels
over the pixels that are near-white on the still of Flashing on at the same step, where that still holds his white
shape (the ticks of the flash).
Times are read by name as in hit-main.py. The words of the fresh eye are hit-flashing.json's. Writes, under proof/,
one sheet a window (JPEG, quality 92) and hit-flashing-record.json.
"""
import hashlib, importlib.util, io, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
_spec = importlib.util.spec_from_file_location('hit_main', os.path.join(HERE, 'hit-main.py'))
HM = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(HM)

STATES = (('on', '', 'FLASHING ON'), ('reduced', '-reduced', 'FLASHING REDUCED'), ('off', '-off', 'FLASHING OFF'))
SHOW = (-1, 0, 2, 3, 8, 15, 29)         # the ticks after the hit laid at 100 percent, where a still of them is there
BIG = HM.BIG


def still(state, step, key):
    w = HM.WINDOWS[key]
    suffix = dict((s[0], s[1]) for s in STATES)[state]
    stem = os.path.basename(w['replay'])[:-len('.json')]
    said = '' if state == 'on' else f'-flashing-{state}'   # tools/view.mjs names the setting where it is not the default
    p = os.path.join(ROOT, w['folder'] + suffix, f's{step}', f'{stem}-s{step}-{key}{said}.png')
    if not os.path.exists(p):
        HM.stop(f'no still {p}')
    return p


def main():
    if len(sys.argv) < 3:
        HM.stop('usage: hit-flashing.py "<short main>" "<words of the tree>"')
    main_sha, tree = sys.argv[1], sys.argv[2]
    words = json.load(open(os.path.join(HERE, 'hit-flashing.json')))
    base = json.load(open(os.path.join(HERE, 'proof', 'hit-main-record.json')))
    if base['main'] != main_sha:
        HM.stop(f"hit-main-record.json is of main {base['main']}, not {main_sha}")
    safety, pulse = base['safetyTicks'], base['flashTicks']
    h = base['edgeIvoryRgb'].lstrip('#')
    pale = np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)])
    record = dict(note='MADE BY assets-src/rider/hit-flashing.py. The three values of the setting Flashing on the stills of the game\'s page, the cut and the steps of hit-main-record.json. `equalToOn`: the still\'s box is the box of Flashing on at the same step, pixel for pixel. `shapeMean`: the mean of the three channels over the pixels that are near-white on the still of Flashing on at the same step, on the ticks of the flash. The other readings are hit-main.py\'s.',
                  main=main_sha, tree=tree, safetyTicks=safety, flashTicks=pulse, windows={})
    made = []
    for key, w in base['windows'].items():
        name, hit, box = HM.WINDOWS[key]['name'], w['hit'], w['box']
        steps = [r['step'] for r in w['stills']]
        cuts, rows = {}, {}
        for state, _, _ in STATES:
            for s in steps:
                a = np.asarray(Image.open(still(state, s, key)).convert('RGB'))
                if [a.shape[1], a.shape[0]] != w['size']:
                    HM.stop(f'{key} {state} step {s}: another size')
                cuts[state, s] = a[box[1]:box[3], box[0]:box[2]].astype(int)
        for state, _, _ in STATES:
            rows[state] = []
            for s in steps:
                c, on = cuts[state, s], cuts['on', s]
                row = dict(step=s, afterHit=s - hit, stillSha256=hashlib.sha256(open(still(state, s, key), 'rb').read()).hexdigest(),
                           nearWhitePx=int((c.min(axis=2) >= HM.NEAR_WHITE).sum()), palePx=int((np.abs(c - pale).max(axis=2) <= HM.PALE_WITHIN).sum()),
                           bandRunPx=HM.band_run(c), equalToOn=bool((c == on).all()))
                if 0 <= s - hit < pulse:
                    shape = on.min(axis=2) >= HM.NEAR_WHITE
                    row['shapeMean'] = round(float(c[shape].mean()), 1)
                rows[state].append(row)
        # ---- what the sheet shows, proven on the stills
        for state in ('reduced', 'off'):
            if all(r['equalToOn'] for r in rows[state]):
                HM.stop(f'{key}: every still of Flashing {state} is the still of Flashing on pixel for pixel in the box')
        if all((cuts['reduced', s] == cuts['off', s]).all() for s in steps):
            HM.stop(f'{key}: every still of Flashing reduced is the still of Flashing off pixel for pixel in the box')
        for state in ('reduced', 'off'):
            if not rows[state][steps.index(hit - 1)]['equalToOn']:
                HM.stop(f'{key}: before the hit the still of Flashing {state} is not the still of Flashing on in the box')
        for r_, o_ in zip(rows['reduced'], rows['off']):
            r_['equalToOff'] = bool((cuts['reduced', r_['step']] == cuts['off', o_['step']]).all())
        record['windows'][key] = dict(size=w['size'], replay=w['replay'], hit=hit, box=box, states=rows)

        # ---- the sheet of this window
        bw, bh = box[2] - box[0], box[3] - box[1]
        show = [s for s in steps if s - hit in SHOW]
        big = [hit + min(1, pulse - 1), hit + pulse]     # a tick of the flash and the first tick after it
        pad, gap, label, side = 28, 10, 40, 250
        width = max(HM.LEAST, pad * 2 + side + max(len(show) * (bw + gap), len(big) * (bw * BIG + gap)))
        probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
        fault_lines = []
        for line in words['faults']:
            fault_lines += HM.wrap(probe, line, 19, width - pad * 2 - 20) + ['']
        status_lines = HM.wrap(probe, HM.STATUS, 15, width - pad * 2)
        head_lines = HM.wrap(probe, f"{tree} The game's own stills (npm run view --flashing <value>), the interface on; {w['replay']}, recorded in this window, the hit at step {hit}; the safety after a hit is {safety} ticks, the flash {pulse}. The same steps and the same cut for the three values. Measured on the stills by hit-flashing.py; no picture is given a number.", 17, width - pad * 2)
        height = pad + 46 + len(head_lines) * 23 + 14 + 34 + len(fault_lines) * 25 + 6 + 36 + len(STATES) * (label + bh + 14) + 30 + 36 + len(STATES) * (label + bh * BIG + 14) + 20 + len(status_lines) * 20 + pad
        img = Image.new('RGB', (width, height), HM.BG)
        d = ImageDraw.Draw(img)
        y = pad
        title = f'Dusk Knight - the knight at a hit with Flashing on, reduced and off, {name} {w["size"][0]}x{w["size"][1]}, on main {main_sha}'
        size = 30
        while size > 16 and d.textlength(title, font=ImageFont.truetype(HM.BOLD, size)) > width - pad * 2:
            size -= 1                      # the title is never cut at the sheet's edge
        HM.text(d, (pad, y), title, size, bold=True)
        y += 46
        for line in head_lines:
            HM.text(d, (pad, y), line, 17, HM.DIM)
            y += 23
        y += 14
        HM.text(d, (pad, y), words['faultsTitle'], 21, bold=True)
        y += 34
        for line in fault_lines:
            HM.text(d, (pad + 10, y), line, 19)
            y += 25
        y += 6
        HM.text(d, (pad, y), "AT 100 PERCENT, the pixels of the still. Under each: near-white pixels, pixels at the pale line's full colour, the band's most frequent run across in px", 19, bold=True)
        y += 36
        for state, _, title in STATES:
            HM.text(d, (pad, y + label + bh // 2 - 12), title, 19, bold=True)
            for i, s in enumerate(show):
                r = rows[state][steps.index(s)]
                a = r['afterHit']
                x = pad + side + i * (bw + gap)
                what = 'before the hit' if a < 0 else 'the hit' if a == 0 else f'{a} ticks after'
                HM.text(d, (x, y), f"step {s}: {what}", 14)
                same = '' if state == 'on' or not r['equalToOn'] else '  = ON'
                HM.text(d, (x, y + 19), f"white {r['nearWhitePx']}, pale {r['palePx']}, run {r['bandRunPx']}{same}", 13, HM.DIM)
                img.paste(Image.fromarray(cuts[state, s].astype(np.uint8)), (x, y + label))
            y += label + bh + 14
        y += 30
        HM.text(d, (pad, y), f'AT {BIG * 100} PERCENT, each pixel of the still drawn {BIG} by {BIG}, none made up', 19, bold=True)
        y += 36
        for state, _, title in STATES:
            HM.text(d, (pad, y + label + bh * BIG // 2 - 12), title, 19, bold=True)
            for i, s in enumerate(big):
                r = rows[state][steps.index(s)]
                x = pad + side + i * (bw * BIG + gap)
                mean = f", the mean over his shape {r['shapeMean']} of 255" if 'shapeMean' in r else ''
                same = '' if state == 'on' or not r['equalToOn'] else '; the still of ON pixel for pixel'
                ticks = '1 tick' if r['afterHit'] == 1 else f"{r['afterHit']} ticks"
                HM.text(d, (x, y), f"step {s}: {ticks} after the hit{mean}{same}", 17)
                img.paste(Image.fromarray(cuts[state, s].astype(np.uint8)).resize((bw * BIG, bh * BIG), Image.NEAREST), (x, y + label))
            y += label + bh * BIG + 14
        y += 6
        for line in status_lines:
            HM.text(d, (pad, y), line, 15, HM.DIM)
            y += 20
        out = os.path.join(HERE, 'proof', f"Dusk Knight - Knight at a hit with Flashing on, reduced and off, {name}, the game's own stills on main {main_sha} - {width}x{height}.jpg")
        buf = io.BytesIO()
        img.save(buf, 'JPEG', quality=HM.QUALITY, subsampling=0)
        if buf.tell() > HM.MOST:
            HM.stop(f'{os.path.basename(out)} is {buf.tell()} B, over {HM.MOST}')
        open(out, 'wb').write(buf.getvalue())
        made.append((out, buf.tell()))
        record['windows'][key]['sheet'] = os.path.relpath(out, ROOT)
    with open(os.path.join(HERE, 'proof', 'hit-flashing-record.json'), 'w') as f:
        json.dump(record, f, indent=1)
        f.write('\n')
    for out, n in made:
        print(f'PROVEN: {os.path.basename(out)} ({n} B)')


if __name__ == '__main__':
    main()
