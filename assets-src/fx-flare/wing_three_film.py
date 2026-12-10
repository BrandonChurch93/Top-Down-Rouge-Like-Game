#!/usr/bin/env python3
"""THE WING'S FILM OF THREE PANES, FOR A RULING BEFORE ANYTHING IS BUILT (the lead's ruling of Dec 8, 2026, 1:16 PM MT: "a few seconds of film before anything
is built, gallop and standing, both floors, and nothing built until I have seen it move. ONE PANE MORE IN IT, by paint alone on the dev page: the offer with
its feathers grown out to the blows own reach to either side of his way, rooted at the wing, strongest at the root, palest at the tips, in the shape of a
spread wing and not of a leaf. So three stand beside each other: as built, the offer no longer than the horse, the offer at the reach. In one pass of the film
lay the hits own shape, as the rule of the sweep gives it, as a thin line over all three, so that I see what each says of the reach.").

NOTHING BUILT. WHAT IS OF THE GAME and what is not: the SCENE lists the sweep's light; in the pane AS BUILT the game's own painter lays it
(src/world/effects/mutations.ts); the two offers are the dev page's alone (src/world/effects/dev/wings.ts: wingRooted, WING_AT_REACH), on the very item the
scene lists; the wing is the knight painter's own, from the game's pack. The dev page tells the scene ONE sweep (dev.ts, flashHere `holy`: the rules' two
boxes and the line's event of that tick) and hands the rider's painter the stage and the sweep's tick (dev.ts, wingBeat), since no ride of the page reaches
the Holy line. The state is not touched.

THE HIT'S OWN SHAPE: the two boxes the dev page told the scene at the sweep's tick, AS THE RULE GIVES THEM (the stills' facts, `pulse.laid`: a box's middle,
its half way and its half width, in L of the field), drawn as a thin line where they lie ON THE GROUND: the hit is on the sweep's tick alone and stays where
it fell while he rides on. So that the reach can be read in every picture, two dotted lines run along his way through the far ends of the two boxes.

The pictures are the jobs of wing_three_stills.sh (out/work/w3_<floor>_<gait>_<built|offer|reach|wing>): a floor and a gait are ONE ride of four jobs.

  DK_MAIN=<the main the tree holds> DK_HEAD=<this tree's head> [DK_LOOK=1] python3 -u assets-src/fx-flare/wing_three_film.py [d_g d_s p_g p_s]
    a film a ride to out/work/mail (committed nowhere), one leaf a floor to proof/ and out/work/mail, proof/wing-three-film-measures.json
    (DK_LOOK=1: the leaves and the measures to /tmp/w3 alone, no film)

PROVES on the drawn pictures before it writes anything, and dies otherwise:
  - the four jobs of a ride are ONE ride (the same ticks, his place of the state and of the picture the same in every tick, the same pane cut);
  - before the sweep every pane IS the twin (the wing alone) pixel for pixel; at the spread step no pane is;
  - at the spread step no two of the three panes are equal pixel for pixel, and no pane with the line laid is equal to itself without it;
  - the gait: at the gallop every tick no slower than GALLOP of the fastest; standing he is at one place of the state from the sweep on.
MEASURES on the drawn pictures, a pane (against the twin, px lightened by FOUND of 255 or more, and by SOLID or more): how far ACROSS his way, from the line
he rode at the sweep's tick, the farthest light lies to either side, in L, at the spread step and at its farthest over the beat, beside the far end of the
hit's box on that side (read from the rule's box); the px of light at the spread step; how far AHEAD of the hit's boxes (along his way) the light's middle
lies at the spread step (the hit stays on the ground; a light that rides with him leaves it).
"""
import json
import os
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
WORK = ROOT / 'out/work'
MAIL = ROOT / 'out/work/mail'
TMP = Path('/tmp/w3')
MAIN = os.environ.get('DK_MAIN', '')
HEAD = os.environ.get('DK_HEAD', '')
LOOK = os.environ.get('DK_LOOK', '') == '1'
CAP_B = 3_000_000
LINE = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a '
        'store or given a copyright line before Brandon\'s word in writing.')
HZ = json.loads((ROOT / 'src/data/settings.json').read_text())['sim_step_hz']['value']   # the rules' ticks a second: the film's pictures a second at true speed
PW, PH = 480, 600     # the pane the stills script cuts (wing_light_film.py, PANE)
TOP, BAR = 30, 118    # PICKS of this script: the film's strip of names over the panes and its bar of words under them
FOUND = 8             # PICK of this script (as wing_light_film.py's): a pixel counts as lit where it stands this much of 255 over the twin
SOLID = 64            # PICK of this script (as wing_light_film.py's): a pixel counts as close to solid light where it is lightened by this much of 255 or more
GALLOP = 0.9          # PICK of this script (as gallop_film.py's): at the gallop = no slower than this share of the fastest tick
SLOW = 4              # a quarter: each picture so many times
TRUE_TIMES = 2        # PICK of this script: the ride is under a second long, so each pass shows it so often at true speed, then once at a quarter
CRF = 20              # PICK of this script: the film's grain (x264; lower is finer)
FILM_CAP_B = 12_000_000   # PICK of this script: a film of the mail no heavier than this
HIT_INK, REACH_INK = (120, 235, 255), (120, 235, 255)   # PICK of this script: the thin line's colour (no danger colour: a pale blue the game lays on no ground)
EDGE_INK = (10, 24, 40)   # PICK of this script: the dark edge under the thin line
BG, INK, DIM = (16, 16, 20), (236, 232, 222), (170, 166, 158)
JOBS = ('built', 'offer', 'reach')
NAMES = {'built': 'AS BUILT (the game\'s own painter)', 'offer': 'THE OFFER, no longer than the horse', 'reach': 'THE OFFER AT THE BLOW\'S REACH, a spread wing'}
FLOOR = {'d': 'the darkest floor', 'p': 'the palest paving'}
LEVEL = {'d': 'level 1.1', 'p': 'level 1.5'}
GAIT = {'g': 'at the gallop', 's': 'standing'}
LEAF_CUT = (400, 540)   # PICK of this script: a cell of the leaf, px of the pane, about its middle


def die(msg):
    sys.exit(f'wing_three_film.py: {msg}')


def font(size, bold=False):
    return ImageFont.truetype(f'/usr/share/fonts/truetype/dejavu/DejaVuSans{"-Bold" if bold else ""}.ttf', size)


def load(job):
    """A job's stills by tick: the facts and the picture (the film's pane)."""
    out = WORK / job
    stills = {}
    for jf in sorted(out.glob('FACTS-*.json')):
        for s in json.loads(jf.read_text())['stills']:
            f = out / Path(s['file']).name
            if 'riderAt' not in s or not f.exists() or 'cut' not in s:
                continue
            im = Image.open(f)
            if im.size != (PW, PH):
                die(f'{job}: the still of tick {s["tick"]} is {im.size}')
            stills[s['tick']] = (s, np.asarray(im.convert('RGB')).astype(np.int16))
    if not stills:
        die(f'{job}: no stills')
    return stills


def dotted(d, a, b, ink, on=5, off=7, width=1):
    """A dotted line from a to b."""
    n = float(np.hypot(b[0] - a[0], b[1] - a[1]))
    if n <= 0:
        return
    ux, uy = (b[0] - a[0]) / n, (b[1] - a[1]) / n
    s = 0.0
    while s < n:
        e = min(n, s + on)
        d.line([(a[0] + ux * s, a[1] + uy * s), (a[0] + ux * e, a[1] + uy * e)], fill=ink, width=width)
        s += on + off


def ride(case, at, beat, spread, close, lead, tail):
    """One ride's four jobs, proved one ride; its measures; what the film and the leaf need."""
    floor, gait = case.split('_')
    jobs = {j: load(f'w3_{case}_{j}') for j in (*JOBS, 'wing')}
    ticks = sorted(jobs['wing'])
    if ticks != list(range(at - lead, at + beat + tail)):
        die(f'{case}: the twin\'s ticks are {ticks[0]} to {ticks[-1]} ({len(ticks)}), not {at - lead} to {at + beat + tail - 1}')
    for j in JOBS:
        if sorted(jobs[j]) != ticks:
            die(f'{case}: the job {j} holds other ticks than its twin')
        for t in ticks:
            a, b = jobs[j][t][0], jobs['wing'][t][0]
            if a['cut'] != b['cut'] or any(abs(a['riderAt'][k] - b['riderAt'][k]) > 1e-9 for k in ('x', 'y', 'px', 'py')):
                die(f'{case}: the job {j} is not its twin\'s ride at tick {t}')
    # the gait
    pos = [(jobs['wing'][t][0]['riderAt']['x'], jobs['wing'][t][0]['riderAt']['y']) for t in ticks]
    step = [float(np.hypot(pos[i + 1][0] - pos[i][0], pos[i + 1][1] - pos[i][1])) for i in range(len(pos) - 1)]
    if gait == 'g':
        if min(step) < GALLOP * max(step):
            die(f'{case}: not at the gallop for the whole film (a tick of {min(step):.4f} L against the fastest {max(step):.4f} L)')
    else:
        still_from = ticks.index(at)
        if max(step[still_from:]) > 1e-9:
            die(f'{case}: he does not stand from the sweep on (a tick of {max(step[still_from:]):.5f} L)')
    # the rule's two boxes, from the facts of the sweep's tick (the same in every job)
    laid = None
    for j in JOBS:
        got = jobs[j][at][0].get('pulse')
        if not got or got['tick'] != at:
            die(f'{case}: the job {j} holds no sweep told at tick {at}')
        boxes = [x['shape'] for x in got['laid'] if x['weapon'] == 'mutation_holy' and x['shape']['kind'] == 'box']
        if len(boxes) != 2:
            die(f'{case}: the job {j} was told {len(boxes)} boxes, not 2')
        if laid is not None and boxes != laid:
            die(f'{case}: the jobs were told different boxes')
        laid = boxes
    # his line at the sweep's tick: the near ends of the two boxes meet at it; his way is across the boxes' way
    hl = [float(np.hypot(b['hx'], b['hy'])) for b in laid]
    n = [(b['hx'] / h, b['hy'] / h) for b, h in zip(laid, hl)]            # each box's way, from his line outward
    near = [(b['x'] - b['hx'], b['y'] - b['hy']) for b in laid]
    mid = ((near[0][0] + near[1][0]) / 2, (near[0][1] + near[1][1]) / 2)   # the point of his line the boxes leave from
    way = (-n[0][1], n[0][0])                                             # along his line,
    if way[0] * jobs['wing'][at][0]['riderAt']['facing'] < 0:              # the way he faces (the state's own word of it: 1 right, -1 left)
        way = (-way[0], -way[1])
    reach_l = [abs((b['x'] + b['hx'] - mid[0]) * n[0][0] + (b['y'] + b['hy'] - mid[1]) * n[0][1]) for b in laid]

    def to_px(t, x, y):
        """A place of the field in px of the pane at tick t (the still's own facts: his place of the state and of the picture)."""
        s = jobs['wing'][t][0]
        r, k, c = s['riderAt'], s['riderAt']['pxPerL'], s['cut']
        return (r['px'] + (x - r['x']) * k - c[0], r['py'] + (y - r['y']) * k - c[1])

    def lines(t):
        """The thin line of tick t: the two boxes where they lie on the ground, and the two dotted lines of the reach; an RGBA layer of the pane."""
        lay = Image.new('RGBA', (PW, PH), (0, 0, 0, 0))
        d = ImageDraw.Draw(lay)
        for b, u in zip(laid, n):
            px_, py_ = -u[1] * b['w'], u[0] * b['w']
            cs = [(b['x'] - b['hx'] + px_, b['y'] - b['hy'] + py_), (b['x'] + b['hx'] + px_, b['y'] + b['hy'] + py_),
                  (b['x'] + b['hx'] - px_, b['y'] + b['hy'] - py_), (b['x'] - b['hx'] - px_, b['y'] - b['hy'] - py_)]
            pts = [to_px(t, *c) for c in cs]
            far = (b['x'] + b['hx'], b['y'] + b['hy'])
            a_, b_ = to_px(t, far[0] - way[0] * 20, far[1] - way[1] * 20), to_px(t, far[0] + way[0] * 20, far[1] + way[1] * 20)
            # a dark edge under the line: on the palest paving the pale line alone was lost on the stone (looked at, thrown away). The darkest floor's
            # two films and its leaf were made before the edge was added and are not made again: there the line reads without it.
            d.line(pts + [pts[0]], fill=(*EDGE_INK, 150 if t == at else 90), width=3)
            dotted(d, a_, b_, (*EDGE_INK, 110), width=3)
            d.line(pts + [pts[0]], fill=(*HIT_INK, 255 if t == at else 170), width=1)
            dotted(d, a_, b_, (*REACH_INK, 200))
        return lay

    # the measures
    yy, xx = np.mgrid[0:PH, 0:PW]
    out = {}
    for j in JOBS:
        for t in ticks[:lead]:
            if not np.array_equal(jobs[j][t][1], jobs['wing'][t][1]):
                die(f'{case}: the pane {j} is not its twin before the sweep (tick {t})')
        rows = {}
        for t in ticks[lead:lead + beat]:
            up = (jobs[j][t][1] - jobs['wing'][t][1]).max(axis=2)
            lit, strong = up >= FOUND, up >= SOLID
            s = jobs['wing'][t][0]
            k, c, r = s['riderAt']['pxPerL'], s['cut'], s['riderAt']
            fx, fy = r['x'] + (xx + c[0] + 0.5 - r['px']) / k, r['y'] + (yy + c[1] + 0.5 - r['py']) / k     # each px of the pane as a place of the field
            across = (fx - mid[0]) * n[0][0] + (fy - mid[1]) * n[0][1]       # + toward the first box, - toward the second
            along = (fx - mid[0]) * way[0] + (fy - mid[1]) * way[1]
            row = {'lit_px': int(lit.sum()), 'strong_px': int(strong.sum())}
            for name, m in (('lit', lit), ('strong', strong)):
                row[f'{name}_far_L'] = [round(float(across[m].max()), 3) if m.any() and across[m].max() > 0 else 0.0,
                                        round(float(-across[m].min()), 3) if m.any() and across[m].min() < 0 else 0.0]
            row['lit_middle_along_L'] = round(float((along[lit] * up[lit]).sum() / up[lit].sum()), 3) if lit.any() else None
            rows[t - at] = row
        if rows[spread]['lit_px'] == 0:
            die(f'{case}: the pane {j} holds no light at the spread step')
        out[j] = {'at_the_spread_step': rows[spread],
                  'farthest_over_the_beat_L': {name: [max(rows[a][f'{name}_far_L'][i] for a in rows) for i in (0, 1)] for name in ('lit', 'strong')},
                  'steps_lit': [a for a in rows if rows[a]['lit_px'] > 0][:1] + [a for a in rows if rows[a]['lit_px'] > 0][-1:],
                  'px_lit_by_step': {a: rows[a]['lit_px'] for a in rows}}
    tsp = at + spread
    for i, a in enumerate(JOBS):
        for b in JOBS[i + 1:]:
            if np.array_equal(jobs[a][tsp][1], jobs[b][tsp][1]):
                die(f'{case}: the panes {a} and {b} are equal pixel for pixel at the spread step')
    lay = lines(tsp)
    for j in JOBS:
        plain = Image.fromarray(jobs[j][tsp][1].astype(np.uint8))
        lined = Image.alpha_composite(plain.convert('RGBA'), lay).convert('RGB')
        if np.array_equal(np.asarray(plain), np.asarray(lined)):
            die(f'{case}: the line laid changes no px of the pane {j}')
    side = ['below his way in the picture' if u[1] > 0 else 'above his way in the picture' if u[1] < 0 else 'beside his way' for u in n]
    measures = {'ride': f'{FLOOR[floor]} ({LEVEL[floor]}), the computer, riding right, {GAIT[gait]}', 'ticks': [ticks[0], ticks[-1]], 'sweep_at': at,
                'the_hits_boxes_as_told': laid, 'sides': side, 'the_hit_ends_across_his_way_L': [round(x, 3) for x in reach_l],
                'his_ride_a_tick_L': [round(min(step), 4), round(max(step), 4)], 'panes': out}
    return {'case': case, 'floor': floor, 'gait': gait, 'jobs': jobs, 'ticks': ticks, 'lines': lines, 'measures': measures, 'reach_l': reach_l, 'side': side}


def frame(r, t, lined, f_lab):
    """The three panes of tick t side by side (the line laid over all three, or not)."""
    im = Image.new('RGB', (3 * PW, PH), BG)
    lay = r['lines'](t) if lined else None
    for k, j in enumerate(JOBS):
        p = Image.fromarray(r['jobs'][j][t][1].astype(np.uint8))
        if lay is not None:
            p = Image.alpha_composite(p.convert('RGBA'), lay).convert('RGB')
        im.paste(p, (k * PW, 0))
    d = ImageDraw.Draw(im)
    for k in (1, 2):
        d.line([(k * PW, 0), (k * PW, PH)], fill=BG, width=2)
    return im


def main():
    cases = sys.argv[1:] or ['d_g', 'd_s', 'p_g', 'p_s']
    at, beat, spread, close, stage, halt_before, lead, tail = (int(x) for x in (TMP / 'logs/beat.txt').read_text().split())
    f_head, f_lab, f_small, f_tiny = font(19, True), font(15, True), font(13), font(12)
    rides = [ride(c, at, beat, spread, close, lead, tail) for c in cases]
    measures = {'main': MAIN, 'head': HEAD, 'picks': {'FOUND': FOUND, 'SOLID': SOLID, 'GALLOP': GALLOP, 'pane_px': [PW, PH]},
                'beat': {'steps': beat, 'spread_from': spread, 'closing_from': close, 'stage': stage, 'halted_ticks_before_the_sweep': halt_before},
                'rides': {r['case']: r['measures'] for r in rides}}
    for r in rides:
        m = r['measures']
        print(f"{r['case']}: the hit ends {m['the_hit_ends_across_his_way_L']} L across his way ({'; '.join(r['side'])})")
        for j in JOBS:
            p = m['panes'][j]
            print(f"   {j:5s} spread step: {p['at_the_spread_step']['lit_px']} px lit, {p['at_the_spread_step']['strong_px']} strong; farthest lit {p['at_the_spread_step']['lit_far_L']} L, "
                  f"strong {p['at_the_spread_step']['strong_far_L']} L; over the beat lit {p['farthest_over_the_beat_L']['lit']}, strong {p['farthest_over_the_beat_L']['strong']}; "
                  f"middle along {p['at_the_spread_step']['lit_middle_along_L']} L; lit steps {p['steps_lit']}")

    # the leaves: a floor a leaf, a gait a row, the three panes at the spread step with the line laid
    leaves = []
    cw, ch = LEAF_CUT
    for floor in ('d', 'p'):
        rs = [r for r in rides if r['floor'] == floor]
        if not rs:
            continue
        head = [f'THE WING\'S LIGHT, THREE BESIDE EACH OTHER: {FLOOR[floor]} ({LEVEL[floor]}), the computer, riding right. NOTHING BUILT: for a ruling after the film.',
                f'main {MAIN[:8]} under {HEAD[:8]}. Each cell is cut from the game\'s own window (1920x1080) at 100 percent, at the step the wing is spread (step {spread} of {beat}), seed 20261202.',
                'OF THE GAME: the scene\'s listing, the pane AS BUILT (the game\'s own painter), the wing, the rider, the floor. NOT OF THE GAME: the two offers (the dev page\'s alone) and the thin line.',
                'THE THIN LINE: the hit\'s two boxes as the rule gives them, where they fell on the ground at the sweep\'s tick; dotted: the far ends of the hit, carried along his way.',
                LINE]
        W = 3 * cw + 4 * 12
        row_h = 24 + ch + 60
        probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
        wrapped = []
        for i, words in enumerate(head):   # each line of the head broken at a word where it would pass the leaf's edge
            f, line = (f_head if i == 0 else f_small), ''
            for w_ in words.split(' '):
                if line and probe.textlength(f'{line} {w_}', font=f) > W - 24:
                    wrapped.append((line, f))
                    line = w_
                else:
                    line = f'{line} {w_}'.strip()
            wrapped.append((line, f))
        head = wrapped
        H = 14 + sum(26 if f is f_head else 19 for _, f in head) + 12 + len(rs) * row_h + 8
        leaf = Image.new('RGB', (W, H), BG)
        d = ImageDraw.Draw(leaf)
        y = 14
        for i, (words, f) in enumerate(head):
            d.text((12, y), words, font=f, fill=INK if f is f_head else DIM)
            y += 26 if f is f_head else 19
        y += 12
        cells = {}
        for r in rs:
            m = r['measures']
            d.text((12, y), f'{GAIT[r["gait"]].upper()}. The hit ends {m["the_hit_ends_across_his_way_L"][0]:.2f} L and {m["the_hit_ends_across_his_way_L"][1]:.2f} L across his way.', font=f_lab, fill=INK)
            whole = frame(r, at + spread, True, f_lab)
            for k, j in enumerate(JOBS):
                x0 = 12 + k * (cw + 12)
                cell = whole.crop((k * PW + (PW - cw) // 2, (PH - ch) // 2, k * PW + (PW - cw) // 2 + cw, (PH - ch) // 2 + ch))
                cells[(r['case'], j)] = np.asarray(cell)
                leaf.paste(cell, (x0, y + 24))
                p = m['panes'][j]
                lab = [NAMES[j], f'MEASURED: farthest light {p["at_the_spread_step"]["lit_far_L"][0]:.2f} and {p["at_the_spread_step"]["lit_far_L"][1]:.2f} L across his way',
                       f'(strong light {p["at_the_spread_step"]["strong_far_L"][0]:.2f} and {p["at_the_spread_step"]["strong_far_L"][1]:.2f} L); {p["at_the_spread_step"]["lit_px"]} px lit.']
                for i, words in enumerate(lab):
                    if d.textlength(words, font=f_tiny) > cw:
                        die(f'a label of the leaf is wider than its cell: {words}')
                    d.text((x0, y + 24 + ch + 4 + i * 16), words, font=f_tiny, fill=INK if i == 0 else DIM)
            y += row_h
        keys = sorted(cells)
        for i, a_ in enumerate(keys):
            for b_ in keys[i + 1:]:
                if np.array_equal(cells[a_], cells[b_]):
                    die(f'the leaf\'s cells {a_} and {b_} are equal pixel for pixel')
        name = (f'Dusk Knight - The wings light, three beside each other at the spread step with the hits own shape as a thin line, {FLOOR[floor]}, computer, '
                f'gallop and standing, nothing built - main {MAIN[:8]} - {leaf.width}x{leaf.height}.png')
        if len(name.encode()) > 255:
            die(f'the leaf\'s name is {len(name.encode())} bytes')
        leaves.append((name, leaf, floor))
    TMP.mkdir(exist_ok=True)
    if LOOK:
        (TMP / 'wing-three-film-measures.json').write_text(json.dumps(measures, indent=1) + '\n')
        for _, leaf, floor in leaves:
            leaf.save(TMP / f'leaf_{floor}.png')
        return

    # the films: a ride a film; first the three as they are, then the same with the line laid; each pass TRUE_TIMES at true speed, then once at a quarter
    MAIL.mkdir(parents=True, exist_ok=True)
    FW, FH = 3 * PW, TOP + PH + BAR
    measures['films'] = []
    for r in rides:
        out = MAIL / (f'Dusk Knight - The wings light, three beside each other (as built, the offer, the offer at the reach), {FLOOR[r["floor"]]}, computer, {GAIT[r["gait"]]}, '
                      f'then again with the hits own shape as a thin line, nothing built - main {MAIN[:8]} - {FW}x{FH}.mp4')
        if len(out.name.encode()) > 255:
            die(f'the film\'s name is {len(out.name.encode())} bytes, over 255')
        enc = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{FW}x{FH}', '-r', str(HZ), '-i', '-',
                                '-c:v', 'libx264', '-preset', 'slow', '-crf', str(CRF), '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709',
                                '-color_trc', 'bt709', '-vf', 'scale=out_color_matrix=bt709', '-movflags', '+faststart', '-an', str(out)], stdin=subprocess.PIPE)
        m = r['measures']
        where = (f'{FLOOR[r["floor"]]} ({LEVEL[r["floor"]]}), the computer, riding right, {GAIT[r["gait"]]}; each pane cut about him at 100 percent. main {MAIN[:8]} under {HEAD[:8]}. '
                 f'NOTHING BUILT: the two offers are the dev page\'s alone.')
        total = 0
        for lined in (False, True):
            for speed_word, times, shows in (('TRUE SPEED', 1, TRUE_TIMES), ('A QUARTER OF THE SPEED', SLOW, 1)):
                for show in range(shows):
                    for t in r['ticks']:
                        age = t - at
                        im = Image.new('RGB', (FW, FH), BG)
                        im.paste(frame(r, t, lined, f_lab), (0, TOP))
                        d = ImageDraw.Draw(im)
                        for k, j in enumerate(JOBS):
                            if d.textlength(NAMES[j], font=f_lab) > PW - 16:
                                die('a name is wider than its pane')
                            d.text((k * PW + 8, 6), NAMES[j], font=f_lab, fill=INK)
                        what = ('before the sweep; the wing folded' if age < 0 else f'after the wing\'s beat of {beat} steps' if age >= beat
                                else f'step {age} of the wing\'s {beat}, the wing {"opening" if age < spread else "spread" if age < close else "closing"}'
                                     + ('; THE HIT IS ON THIS TICK ALONE' if age == 0 else ''))
                        line = f'{speed_word}{f", showing {show + 1} of {shows}" if shows > 1 else ""}. Tick {t}: {what}.'
                        thin = (f'THE THIN LINE: the hit\'s two boxes as the rule gives them, where they fell on the ground (it ends {m["the_hit_ends_across_his_way_L"][0]:.2f} L and '
                                f'{m["the_hit_ends_across_his_way_L"][1]:.2f} L across his way); dotted: its far ends, carried along his way.'
                                if lined else 'FIRST PASS: the three as they are, no line laid. The second pass lays the hit\'s own shape over all three.')
                        ys = [TOP + PH + 8, TOP + PH + 30, TOP + PH + 52, TOP + PH + 74]
                        for words, y, ink in ((line, ys[0], INK), (thin, ys[1], INK), (where, ys[2], DIM), (LINE, ys[3], DIM)):
                            if d.textlength(words, font=f_small) > FW - 24:
                                die(f'a line of the bar is wider than the film: {words[:70]}')
                            d.text((12, y), words, font=f_small, fill=ink)
                        b = im.tobytes()
                        for _ in range(times):
                            enc.stdin.write(b)
                        total += times
        enc.stdin.close()
        if enc.wait() != 0:
            die('ffmpeg failed')
        size = out.stat().st_size
        if size > FILM_CAP_B:
            out.unlink()
            die(f'the film is {size} B, over {FILM_CAP_B}')
        measures['films'].append({'name': out.name, 'bytes': size, 'seconds': round(total / HZ, 2), 'pictures_a_second': HZ, 'crf': CRF,
                                  'order': f'the three as they are ({TRUE_TIMES} times at true speed, once at a quarter), then the same with the thin line laid'})
        print(f'{out.name}  {size} B  {total / HZ:.2f} s')
    measures['leaves'] = []
    (HERE / 'proof').mkdir(exist_ok=True)
    for name, leaf, _ in leaves:
        leaf.save(HERE / 'proof' / name, optimize=True)
        size = (HERE / 'proof' / name).stat().st_size
        if size > CAP_B:
            (HERE / 'proof' / name).unlink()
            die(f'the leaf is {size} B, over {CAP_B}')
        (MAIL / name).write_bytes((HERE / 'proof' / name).read_bytes())
        measures['leaves'].append({'name': name, 'bytes': size})
        print(f'{name}  {size} B')
    # the floors are made one after the other (the disk: a floor's stills are removed before the next floor's are drawn): the rides, films and leaves
    # of an earlier run on the same main and head are kept beside this run's
    mf = HERE / 'proof' / 'wing-three-film-measures.json'
    if mf.exists():
        old = json.loads(mf.read_text())
        if old.get('main') == MAIN and old.get('head') == HEAD:
            measures['rides'] = {**old['rides'], **measures['rides']}
            for k in ('films', 'leaves'):
                measures[k] = [x for x in old.get(k, []) if x['name'] not in {y['name'] for y in measures[k]}] + measures[k]
    mf.write_text(json.dumps(measures, indent=1) + '\n')


if __name__ == '__main__':
    main()
