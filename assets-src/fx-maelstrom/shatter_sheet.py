#!/usr/bin/env python3
"""
THE FROSTFIRE MAELSTROM'S SHATTERS THROUGH THEIR LIVES, AS THE GAME DRAWS THEM (the lead's fx58, fault (iii) of the
Maelstrom's sheet: no shatter stood on the game's page; a ride that meets them is LA1.4 with the fusion as the starter).
The game's own built page, twice, at the same steps of that one ride: THE GAME, the page of the clean head, and
WITHOUT THE BURSTS, the page of a LOCAL TRIAL of that head (never pushed) in which the shatter's painter lays nothing
(one line of src/world/effects/maelstrom.ts, iceShatter). The two pages differ in the bursts alone, so what differs
between two stills of one step IS the bursts as drawn: their place, their reach and their going out are measured on that.

  node assets-src/fx-maelstrom/shatter_moments.mjs ...                                  # the groups of bursts and the steps shown
  python3 assets-src/fx-maelstrom/rings_cells.py <moments.json> --replay <ride.json> --out <dir>    # once on each head, the page built of it
  python3 assets-src/fx-maelstrom/shatter_sheet.py --off <the trial's cells> --off-head <sha> --on <the head's cells> --on-head <sha> --main <sha> --out assets-src/fx-maelstrom/proof

THE LEAF: a group of bursts a block (one alone; bursts whose lives overlap near one another together, as a player
meets them); a step a column; rows WITHOUT THE BURSTS and THE GAME, cut about the group's middle to the painter's own
farthest reach and a margin, each pixel drawn BIG times its size where the leaf is wide enough for it, and then THE
GAME at true size under them.

A still stands at its tick's END (src/capture/game-interface.ts, renderGame), so on a still a burst in the n-th tick
of its life stands at n of its life's ticks: in its last tick the share is whole and the painter lays nothing.

PROVES before the leaf is written, and breaks if a proof fails:
  1. THE SAME STATE: at every step the two pages stand at the same step of the same ride with the same hash of the
     rules' state, each built of its clean head;
  2. THE LIFE: on every step where a burst of the group is laid the two cells are NOT equal pixel for pixel; on the
     last step of a group shown whole (its last burst's last tick) they ARE equal: nothing of it is left on the ground;
  3. THE PLACE: on a burst's own first step, where no other burst of its group is laid, the middle of the pixels
     that differ lies no further than NEAR pixels from the beat's place as the rules' event and the view of that
     step place it (0 wanted);
  4. THE REACH: no pixel that differs lies further from the place of a burst then laid than the painter's own word
     (SHATTER.most status marks, `status_icon_L` of src/data/views.json, both read by name) and SLACK pixels;
  5. THE GOING OUT: in a group shown whole, the paint (the sum of what differs) on the last step it is laid is less
     than on the step of the most.
"""
import argparse
import json
import os
import re
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-snare'))
from snare_sheet import BOLD, DIM, FONT, GROUND, INK, PARTNER, WARN, fit_text, head_of, save_under  # noqa: E402

GUARD = 'A working look under the guard: no painted look is called finished or judged before Brandon has approved the look sample, Borderland Keep level 1.'
BIG = 2        # PICK: a pixel of the upper rows is drawn so many times its size, where the block then is no wider than MAXW
MAXW = 3000    # PICK, px: the widest a leaf is made
MARGIN = 0.15  # PICK, L: the cut reaches so far past the painter's farthest reach
NEAR = 3.0     # PICK of the proof, px: the middle of what differs on the beat's own step lies no further from the beat's place
SLACK = 2.0    # PICK of the proof, px: what a pixel that differs may lie past the painter's farthest reach (a soft edge; the place is a pixel's)
LIMIT = 3_000_000


def find(o, key):
    if isinstance(o, dict):
        if key in o and isinstance(o[key], dict) and 'value' in o[key]:
            return o[key]['value']
        for v in o.values():
            got = find(v, key)
            if got is not None:
                return got
    return None


def words():
    src = open(os.path.join(ROOT, 'src/world/effects/maelstrom.ts')).read()
    body = src[src.index('export const SHATTER = {'):]
    body = body[:body.index('} as const;')]
    def pick(name):
        m = re.search(r'\b' + name + r':\s*([0-9.]+)', body)
        if not m:
            raise SystemExit(f'shatter sheet: maelstrom.ts, SHATTER holds no `{name}`')
        return float(m.group(1))
    icon = find(json.load(open(os.path.join(ROOT, 'src/data/views.json'))), 'status_icon_L')
    if icon is None:
        raise SystemExit('shatter sheet: src/data/views.json holds no status_icon_L')
    return {'most': pick('most'), 'fadeFrom': pick('fadeFrom'), 'glintGone': pick('glintGone'), 'iconL': float(icon)}


def main():
    ap = argparse.ArgumentParser()
    for k in ('off', 'off-head', 'on', 'on-head', 'main', 'out'):
        ap.add_argument('--' + k, required=True)
    a = ap.parse_args()
    w = words()
    sides = {}
    for side, folder, head in (('off', a.off, a.off_head), ('on', a.on, a.on_head)):
        files = [f for f in os.listdir(os.path.join(ROOT, folder)) if f.endswith('.cells.json')]
        if len(files) != 1:
            raise SystemExit(f'shatter sheet: {folder} holds {len(files)} records of cells, one wanted')
        d = json.load(open(os.path.join(ROOT, folder, files[0])))
        if d['page'].get('dirty') or not str(d['page'].get('commit', '')).startswith(head):
            raise SystemExit(f"shatter sheet: {folder}: the page was built of {d['page'].get('commit')} dirty {d['page'].get('dirty')}, not of the clean head {head}")
        sides[side] = (d, folder)
    off, on = sides['off'][0], sides['on'][0]
    window, level = on['window'], on['level']
    by_off = {c['asked']: c for c in off['cells']}
    groups = {}
    for c in on['cells']:
        o = by_off[c['asked']]
        where = f"{c['asked']}"
        # PROOF 1
        if c['hash'] is None or c['hash'] != o['hash'] or c['replaySha256'] != o['replaySha256'] or c['show'] != o['show'] or c['cut'] != o['cut']:
            raise SystemExit(f"shatter sheet: BROKEN: {where}: the two pages do not stand in one state ({o['hash']} and {c['hash']})")
        A = np.asarray(Image.open(os.path.join(ROOT, sides['off'][1], o['file'])).convert('RGB')).astype(int)
        B = np.asarray(Image.open(os.path.join(ROOT, sides['on'][1], c['file'])).convert('RGB')).astype(int)
        D = np.abs(A - B).max(axis=2)
        ys, xs = np.nonzero(D)
        mx, my = c['middle']
        per, life = c['per'], c['life']
        cap = w['most'] * w['iconL'] * per
        # each burst of the group on this step: the tick of its life the still stands at the end of, and its place on the cell
        bursts = [{'beat': b['beat'], 'tick': c['show'] - b['beat'] + 1, 'px': [mx + (b['at'][0] - c['at'][0]) * per, my + (b['at'][1] - c['at'][1]) * c['perY']]} for b in c['beats']]
        laid = [b for b in bursts if 1 <= b['tick'] <= life - 1]
        spread = max(float(np.hypot(b['px'][0] - mx, b['px'][1] - my)) for b in bursts)
        m = {'asked': c['asked'], 'group': c['group'], 'step': c['show'], 'life': life, 'shut': c['shut'], 'per': per, 'capPx': cap, 'spreadPx': spread, 'bursts': bursts, 'laid': len(laid),
             'hash': c['hash'], 'differ': int(len(xs)), 'paint': float(D.sum() / 255.0), '_A': A.astype(np.uint8), '_B': B.astype(np.uint8), 'middle': [mx, my]}
        # PROOF 2
        if not laid and len(xs):
            raise SystemExit(f"shatter sheet: BROKEN: {where}: no burst is laid on this step and {len(xs)} pixels differ")
        if laid and not len(xs):
            raise SystemExit(f"shatter sheet: BROKEN: {where}: a burst is laid on this step and the two cells are equal pixel for pixel")
        if len(xs):
            near = np.min([np.hypot(xs + 0.5 - b['px'][0], ys + 0.5 - b['px'][1]) for b in laid], axis=0)
            m['far'] = float(near.max())
            m['most'] = int(D.max())
            # PROOF 4
            if m['far'] > cap + SLACK:
                raise SystemExit(f"shatter sheet: BROKEN: {where}: a pixel differs {m['far']:.1f} px from the nearest burst laid, past the painter's farthest reach ({cap:.1f} px) and {SLACK} px")
            if len(laid) == 1:
                cx, cy = float((xs + 0.5).mean()), float((ys + 0.5).mean())
                m['off'] = [cx - laid[0]['px'][0], cy - laid[0]['px'][1]]
                m['offPx'] = float(np.hypot(*m['off']))
                # PROOF 3
                if laid[0]['tick'] == 1 and m['offPx'] > NEAR:
                    raise SystemExit(f"shatter sheet: BROKEN: {where}: on the beat's own step the burst's middle lies {m['offPx']:.2f} px from the beat's place")
        groups.setdefault(c['group'], []).append(m)
    for g, ms in groups.items():
        ms.sort(key=lambda m: m['step'])
        live = [m for m in ms if m['differ']]
        if ms[0]['shut'] is None:
            # PROOF 2, the end; PROOF 5
            if ms[-1]['differ'] or ms[-1]['laid']:
                raise SystemExit(f'shatter sheet: BROKEN: group {g}: its last step is not the step where nothing is laid')
            if not live[-1]['paint'] < max(m['paint'] for m in live):
                raise SystemExit(f'shatter sheet: BROKEN: group {g} does not go out: the last step it is laid holds its most paint')
        print(f"shatter sheet: group {g} (beats {' '.join(str(b['beat']) for b in ms[0]['bursts'])}): " + '; '.join(
            f"step {m['step']}: {m['laid']} laid, {m['differ']} px, paint {m['paint']:.0f}" + (f", farthest {m['far']:.1f} of {m['capPx']:.1f} px" if m['differ'] else ', equal')
            + (f", middle {m['offPx']:.2f} px off" if 'offPx' in m else '') for m in ms), flush=True)

    every = [m for ms in groups.values() for m in ms]
    live = [m for m in every if m['differ']]
    firsts = [m for m in every if 'offPx' in m and m['laid'] == 1 and any(b['tick'] == 1 for b in m['bursts'])]
    alone = [m for m in every if 'offPx' in m]
    gap = 6
    blocks = []
    for g, ms in groups.items():
        half = int(np.ceil(max(m['spreadPx'] for m in ms) + ms[0]['capPx'] + MARGIN * ms[0]['per']))
        side = 2 * half
        big = next(b for b in (BIG, 1) if b == 1 or len(ms) * side * b + (len(ms) - 1) * gap <= MAXW)
        height = 30 + 24 + 2 * (side * big + gap) + (24 + side + 4 if big > 1 else 0) + 46 + 14
        blocks.append({'g': g, 'ms': ms, 'half': half, 'side': side, 'big': big, 'w': len(ms) * side * big + (len(ms) - 1) * gap, 'h': height})
    W = max(b['w'] for b in blocks)
    cap, per = every[0]['capPx'], every[0]['per']
    n_all = sum(len(ms[0]['bursts']) for ms in groups.values())
    shut = [ms for ms in groups.values() if ms[0]['shut'] is not None]
    whole = [ms for ms in groups.values() if ms[0]['shut'] is None]
    lines = [
        (f"The game's own built page, twice, over main {a.main}, at the same steps of ONE ride of the real rules: level {level.split('.')[-1]} of land 1, the computer (wide screen), seed 20261202, the fusion as the starter, "
         f"{on['steps']} steps: {on['shatters']} shatters by the rules' own beat (levels 1 and 5 met none in 3,000 and 9,000 steps); {n_all} shown. THE GAME: the page of the clean head {a.on_head}. "
         f"WITHOUT THE BURSTS: the page of a local trial of that head, never pushed ({a.off_head}), in which the shatter's painter lays nothing. No dev page, no stand-in, nothing laid by hand.", DIM),
        (f"A burst lives {every[0]['life']} ticks by the scene's own word; a still stands at its tick's end, so in its last tick the painter lays nothing. A block a group of bursts (one alone; then "
         + ('; '.join(f"{len(ms[0]['bursts'])} within {ms[0]['bursts'][-1]['beat'] - ms[0]['bursts'][0]['beat']} steps, as the ride met them: a card opens at step {ms[0]['shut']} and the world stands, so that group is shown to step {ms[-1]['step']}" for ms in shut) or 'no other')
         + f"). A column a step. Each cut reaches to the painter's farthest reach ({cap / per:.2f} L, {cap:.0f} px here) and a margin about the bursts.", DIM),
        (f"MEASURED ON THE STILLS (what differs between the two pages of one step is the bursts as drawn): every pair stands in one state of the rules (the same hash); on each of the {len(live)} steps where a burst is laid the two cells "
         f"are NOT equal" + (f", and on the last tick of the burst shown whole they ARE equal pixel for pixel: nothing of it is left" if whole else '') + ". The middle of what differs against the beat's place, on a burst's own first step with no other laid: "
         + ', '.join('%.2f px' % m['offPx'] for m in firsts) + f" (0 wanted); on every step where one burst alone is laid {min(m['offPx'] for m in alone):.2f} to {max(m['offPx'] for m in alone):.2f} px. "
         f"The farthest pixel that differs lies {max(m['far'] for m in live):.1f} px from the nearest burst laid, the painter's own reach {cap:.1f} px. The paint (the sum of what differs, in whole pixels) goes "
         + '; '.join(' -> '.join(f"{m['paint']:.0f}" for m in ms) for ms in groups.values()) + '.', INK),
        (GUARD, WARN),
        (PARTNER, INK),
    ]
    title = "DUSK KNIGHT  ·  THE FROSTFIRE MAELSTROM'S SHATTERS THROUGH THEIR LIVES, ON THE GAME'S OWN PAGE  ·  the computer, a working look"
    head, head_font, head_h = head_of(lines, W)
    cap_font = ImageFont.truetype(FONT, 15)
    H = head_h + sum(b['h'] for b in blocks)
    im = Image.new('RGB', (W, H), GROUND)
    dr = ImageDraw.Draw(im)
    dr.text((16, 12), title, font=fit_text(dr, title, BOLD, 36, W - 32), fill=INK)
    for t, ink, y in head:
        dr.text((16, y), t, font=head_font, fill=ink)
    y0 = head_h
    for b in blocks:
        ms, side, big, half = b['ms'], b['side'], b['big'], b['half']
        beats = [x['beat'] for x in ms[0]['bursts']]
        times = '' if big == 1 else f' x{big}'
        l1 = (f"THE SHATTER OF STEP {beats[0]}, ALONE" if len(beats) == 1 else f"THE {len(beats)} SHATTERS OF STEPS {', '.join(map(str, beats))}, TOGETHER") + f"  ·  rows: WITHOUT THE BURSTS{times}; THE GAME{times}" + ('; THE GAME, true size' if big > 1 else ' (true size)')
        dr.text((8, y0 + 4), l1, font=fit_text(dr, l1, BOLD, 18, W - 16), fill=INK)
        for ci, m in enumerate(ms):
            x = ci * (side * big + gap)
            ticks = ' / '.join(str(q['tick']) if 1 <= q['tick'] <= m['life'] else '–' for q in m['bursts'])
            t = f"step {m['step']}  ·  tick {ticks} of {m['life']}" if len(beats) == 1 else f"step {m['step']}  ·  ticks {ticks} of {m['life']}"
            dr.text((x + 6, y0 + 30), t, font=fit_text(dr, t, BOLD, 16, side * big - 12), fill=INK)
            mx, my = m['middle']
            cx0, cy0 = int(round(mx)) - half, int(round(my)) - half
            if cx0 < 0 or cy0 < 0 or cx0 + side > m['_A'].shape[1] or cy0 + side > m['_A'].shape[0]:
                raise SystemExit(f"shatter sheet: {m['asked']}: the cut about the group's middle does not lie in its cell")
            y = y0 + 54
            for arr in (m['_A'], m['_B']):
                cut = Image.fromarray(arr[cy0:cy0 + side, cx0:cx0 + side])
                im.paste(cut if big == 1 else cut.resize((side * big, side * big), Image.NEAREST), (x, y))
                y += side * big + gap
            if big > 1:
                dr.text((x + 6, y + 2), 'THE GAME, true size', font=cap_font, fill=DIM)
                y += 24
                im.paste(Image.fromarray(m['_B'][cy0:cy0 + side, cx0:cx0 + side]), (x + (side * big - side) // 2, y))
                y += side + 4
            if m['differ']:
                c1 = f"MEASURED: {m['laid']} laid, {m['differ']} px differ, paint {m['paint']:.0f}"
                c2 = (f"middle {m['offPx']:.2f} px off (0 wanted); " if 'offPx' in m else '') + f"farthest {m['far']:.1f} of {m['capPx']:.1f} px"
            else:
                c1, c2 = 'MEASURED: the two cells are equal', 'pixel for pixel: the burst is gone'
            dr.text((x + 6, y), c1, font=fit_text(dr, c1, FONT, 15, side * big - 12), fill=DIM)
            dr.text((x + 6, y + 20), c2, font=fit_text(dr, c2, FONT, 15, side * big - 12), fill=DIM)
        y0 += b['h']
    out = a.out if os.path.isabs(a.out) else os.path.join(ROOT, a.out)
    os.makedirs(out, exist_ok=True)
    what = f"The Frostfire Maelstroms shatters through their lives on the games page beside the page without them, level 4 of land 1, computer, the page of {a.on_head[:8]}"
    tmp = os.path.join(out, '_leaf.png')
    im.save(tmp, 'PNG', optimize=True)
    ext, q = 'png', None
    if os.path.getsize(tmp) > LIMIT:
        os.remove(tmp)
        tmp = os.path.join(out, '_leaf.jpg')
        q = save_under(im, tmp)
        ext = 'jpg'
    name = f"Dusk Knight - {what} - main {a.main} - {W}x{H}.{ext}"
    os.replace(tmp, os.path.join(out, name))
    if Image.open(os.path.join(out, name)).size != (W, H):
        raise SystemExit(f'shatter sheet: {name} is not {W}x{H}')
    json.dump({'partner': PARTNER, 'guard': GUARD, 'main': a.main, 'game': a.on_head, 'without': a.off_head, 'withoutIs': "a local trial of the game's head, never pushed: the shatter's painter lays nothing", 'stillsAt': "the tick's end (src/capture/game-interface.ts, renderGame: alpha 1 unless asked), STATED from that file",
               'pages': {'game': on['page'], 'without': off['page']}, 'level': level, 'window': window, 'steps': on['steps'], 'shatters': on['shatters'], 'words': w, 'picks': {'BIG': BIG, 'MAXW': MAXW, 'MARGIN': MARGIN, 'NEAR': NEAR, 'SLACK': SLACK},
               'leaf': {'file': name, 'bytes': os.path.getsize(os.path.join(out, name)), 'quality': q, 'size': [W, H]},
               'groups': [{'group': g, 'moments': [{k: v for k, v in m.items() if not k.startswith('_')} for m in ms]} for g, ms in groups.items()]},
              open(os.path.join(out, 'shatter-in-game.measures.json'), 'w'), indent=1)
    print(f"shatter sheet: {name}: {os.path.getsize(os.path.join(out, name))} B{'' if q is None else f', quality {q}'}")


if __name__ == '__main__':
    main()
