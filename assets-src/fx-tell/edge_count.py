#!/usr/bin/env python3
"""
THE COUNT OF A DANGER MARK'S EDGE UNDER THE ROUND'S LIGHT (the lead's word of Dec 7, 2026, 4:47 AM MT: "THE COUNT YOU OFFER: YES ... the px of the marks
dark edge and of its pale line under the rounds light against beside it, RIM and HALF, the four windows, at the tick of the rounds strongest light; that is
the measure that says whether a weapons light hides where a danger ends."). It takes the place of fault (5) of faults/film-darkest.txt, which counted every
rose-leaning px of the whole cut, floor included, and proved nothing.

THE STILLS (still.mjs --tellfilm, one picture a step of ONE ride of the page each: level 1.1, the darkest floor of land 1; the Pyre Nova; the mark a stand-in
that hurts nobody, a copy of a mark a scan of the same ride saw), six states a window, the same ticks in each:
  out/work/ec/tellfilm-<window>-rim, -half     the mark AND the round's tell, the two ways
  out/work/ec/tellfilm-<window>-none           the mark alone (--tellway none: no twin of the round)
  out/work/ec_bare/tellfilm-<window>-rim, -half  the round alone, no mark
  out/work/ec_bare/tellfilm-<window>-none      neither
  for w in wide ipad phoneSideways phoneUpright: for way in rim half none:
    node src/world/effects/dev/still.mjs --windows $w --level 1.1 --zoom 0.75 --packed public/assets --starter pyre_nova --meet 900 --tellfilm 19 --tellfrom 957
      --tellway $way --tellmark sector,<0.5; the upright phone -0.5>,0,958 --tellmarkfrom out/work/tf_scan2/tellscan-<wide; the upright phone its own>.json --out out/work/ec
    and the same three with no --tellmark and no --tellmarkfrom, --out out/work/ec_bare          (two jobs at once, never beside a tsc or a packer)
  DK_MAIN=<main> DK_HEAD=<this tree's head> python3 -u assets-src/fx-tell/edge_count.py

WHAT IS COUNTED, on the drawn pictures alone, for each window and each way, at the tick the round alone lights the floor about the mark most (the sum of the light it adds,
the two ways together, one tick a window):
  a px of the mark         the mark alone is FOUND or more off neither, in any channel
  its DARK EDGE            a px of the mark under EDGE_DARK of light and EDGE_DROP or more darker than the picture without the mark (the sheets' own pick)
  its PALE LINE            a px of the mark PALE_RISE or more lighter than the picture without the mark, within NEAR px of a px of the dark edge
  UNDER THE ROUND'S LIGHT  where the round alone is FOUND or more off neither; BESIDE IT: the rest
  (the pictures are cut about the mark first, edge_count_cut.py: the tick and the light are of that cut)
  STILL READ under it      the same two tests made on the picture of the mark and the round against the picture of the round alone
The script proves first that the six states are one ride (the same ticks, his point the same px), that each differs from each on the tick counted, and that
beside the light the mark and the round are the mark alone pixel for pixel. It writes proof/edge-count-measures.json and one proof picture (the place where
the mark's edge lies under the strongest light, at 100 percent: the mark alone, under the RIM, under the HALF).
"""
import json
import os
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
WORK = ROOT / 'out/work'
MAIN = os.environ.get('DK_MAIN', '')
HEAD = os.environ.get('DK_HEAD', '')
LINE = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a '
        'store or given a copyright line before Brandon\'s word in writing.')
WINDOWS = [('wide', 'computer'), ('ipad', 'iPad'), ('phoneSideways', 'sideways phone'), ('phoneUpright', 'upright phone')]
WAYS = [('rim', 'RIM'), ('half', 'HALF')]
FOUND = 8         # PICK of this script (as the sheets'): a px is changed where any channel stands so far off
EDGE_DARK = 70    # PICK (gallop_film.py's own, l.66): a mark's px is of its dark edge where its light is under this ...
EDGE_DROP = 50    # ... and at least this much darker than the picture without the mark (l.67)
PALE_RISE = 40    # PICK of this script: a mark's px is of its pale line where it is so much lighter than the picture without the mark ...
NEAR = 4          # ... and within so many px of a px of the dark edge (the line runs along the edge's inner side)
BOX = 340         # PICK: the side of the proof's cut, px of the picture itself (100 percent)
CAP_B = 3_000_000
BG, INK, DIM = (24, 24, 28), (236, 232, 222), (170, 166, 158)


def die(msg):
    sys.exit(f'edge_count.py: {msg}')


def font(size, bold=False):
    return ImageFont.truetype(f'/usr/share/fonts/truetype/dejavu/DejaVuSans{"-Bold" if bold else ""}.ttf', size)


def lum(a):
    return (a[..., 0] * 299 + a[..., 1] * 587 + a[..., 2] * 114) / 1000


def off(a, b):
    return np.abs(a - b).max(axis=2)


def grown(mask, by):
    """The mask grown by so many px every way (a square of 2*by+1)."""
    return np.asarray(Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(2 * by + 1))) > 0


def load(folder, window, way):
    j = json.loads((WORK / folder / f'tellfilm-{window}-{way}.json').read_text())
    pics = {p['tick']: p for p in j['pictures']}
    return j, pics, WORK / folder / f'tellfilm-{window}-{way}'


def picture(d, pic):
    return np.asarray(Image.open(d / f'{pic["frame"]:04d}.png').convert('RGB')).astype(np.int32)


def main():
    if not MAIN or not HEAD:
        die('DK_MAIN and DK_HEAD name the main and the head the stills were drawn on')
    measures = {'main': MAIN, 'head': HEAD, 'floor': 'the darkest floor of land 1 (level 1.1)',
                'picksOfTheScript': {'found': FOUND, 'edgeDark': EDGE_DARK, 'edgeDrop': EDGE_DROP, 'paleRise': PALE_RISE, 'near': NEAR, 'box': BOX}, 'windows': {}}
    cuts = []
    for window, said in WINDOWS:
        states = {'mark+rim': load('ec', window, 'rim'), 'mark+half': load('ec', window, 'half'), 'mark': load('ec', window, 'none'),
                  'rim': load('ec_bare', window, 'rim'), 'half': load('ec_bare', window, 'half'), 'neither': load('ec_bare', window, 'none')}
        ticks = sorted(states['neither'][1])
        for name, (j, pics, _) in states.items():
            if sorted(pics) != ticks:
                die(f'{window}: {name} holds other ticks')
            for t in ticks:   # one ride: his point drawn at the same px in every state
                a, b = pics[t]['drawn']['knight'], states['neither'][1][t]['drawn']['knight']
                if abs(a['px'] - b['px']) > 1e-6 or abs(a['py'] - b['py']) > 1e-6:
                    die(f'{window}: {name}: his point at tick {t} is not the px of the state with neither')
            if ('mark' in name) != (j.get('mark') is not None):
                die(f'{window}: {name}: the mark is {"not " if "mark" in name else ""}laid, against its name')
        tell = sorted({tw['tick'] for tw in states['mark+rim'][0]['twins']})
        if not tell or any(t not in ticks for t in tell):
            die(f'{window}: the tell\'s ticks {tell[:1]}..{tell[-1:]} are not all in the stills {ticks[0]}..{ticks[-1]}')
        if sorted({tw['tick'] for tw in states['mark+half'][0]['twins']}) != tell or states['neither'][0]['twins'] or states['mark'][0]['twins']:
            die(f'{window}: the twins shown are not the tell\'s ticks in both ways and none without the round')
        row = {'px_per_L': states['neither'][0]['pxPerL'], 'size': [int(states['neither'][0]['width']), int(states['neither'][0]['height'])],
               'tell_ticks': [tell[0], tell[-1]], 'mark': {k: states['mark'][0]['mark'][k] for k in ('kind', 'attack', 'class', 'tellAt', 'liveAt', 'endAt')}, 'ways': {}}
        shots = {}
        # the tick of the round's strongest light: where the round alone adds the most light to the floor about the mark, the two ways' sums together, so that
        # one tick of a window is counted for both and shown for both (each way's sum at each tick is written beside)
        adds = {way: {} for way, _ in WAYS}
        for t in tell:
            n = lum(picture(states['neither'][2], states['neither'][1][t]))
            for way, _ in WAYS:
                adds[way][t] = float(np.clip(lum(picture(states[way][2], states[way][1][t])) - n, 0, None).sum())
        t = max(tell, key=lambda k: sum(adds[way][k] for way, _ in WAYS))
        row['tick_counted'] = t
        for way, way_said in WAYS:
            added = adds[way]
            N = picture(states['neither'][2], states['neither'][1][t])
            M = picture(states['mark'][2], states['mark'][1][t])
            R = picture(states[way][2], states[way][1][t])
            X = picture(states['mark+' + way][2], states['mark+' + way][1][t])
            pairs = {'the mark alone against neither': (M, N), 'the round alone against neither': (R, N), 'the mark and the round against the mark alone': (X, M),
                     'the mark and the round against the round alone': (X, R)}
            differ = {k: int((off(a, b) > 0).sum()) for k, (a, b) in pairs.items()}
            if min(differ.values()) == 0:
                die(f'{window} {way}: two states of the count are equal pixel for pixel at tick {t}: {differ}')
            mark = off(M, N) >= FOUND
            dark = mark & (lum(M) < EDGE_DARK) & (lum(N) - lum(M) >= EDGE_DROP)
            pale = mark & (lum(M) - lum(N) >= PALE_RISE) & grown(dark, NEAR)
            light = off(R, N) >= FOUND
            if not dark.any() or not pale.any():
                die(f'{window} {way}: no dark edge or no pale line found on the mark alone')
            # beside the light the round changes nothing: the mark and the round are the mark alone there, pixel for pixel
            beside_changed = int(((off(X, M) > 0) & ~(off(R, N) > 0)).sum())
            dark_now = (lum(X) < EDGE_DARK) & (lum(R) - lum(X) >= EDGE_DROP)
            pale_now = lum(X) - lum(R) >= PALE_RISE
            rise_before, rise_now = lum(M) - lum(N), lum(X) - lum(R)

            def part(kind, now, where):
                n = int((kind & where).sum())
                return {'px': n, 'still_read': int((kind & where & now).sum()), 'changed_by_the_round_at_all': int((kind & where & (off(X, M) > 0)).sum()),
                        'off_the_picture_without_the_mark_mean': None if n == 0 else round(float(rise_now[kind & where].mean()), 1),
                        'the_same_before_the_round_mean': None if n == 0 else round(float(rise_before[kind & where].mean()), 1)}
            got = {'tick': t, 'the_light_added_at_each_tell_tick': {str(k): round(v) for k, v in added.items()},
                   'its_own_strongest_tick_and_this_ticks_share_of_it': [max(added, key=added.get), round(added[t] / max(added.values()), 4)], 'the_states_differ_px': differ,
                   'px_under_the_rounds_light': int(light.sum()), 'the_light_there_mean_and_most': [round(float((lum(R) - lum(N))[light].mean()), 1), round(float((lum(R) - lum(N)).max()), 1)],
                   'beside_the_light_px_the_round_changes': beside_changed,
                   'dark_edge': {'under_the_light': part(dark, dark_now, light), 'beside_it': part(dark, dark_now, ~light)},
                   'pale_line': {'under_the_light': part(pale, pale_now, light), 'beside_it': part(pale, pale_now, ~light)}}
            if got['dark_edge']['beside_it']['still_read'] != got['dark_edge']['beside_it']['px'] and beside_changed == 0:
                die(f'{window} {way}: beside the light, where nothing is changed, the dark edge does not pass its own test')
            row['ways'][way] = got
            shots[way] = (t, M, R, X, dark, pale, light, lum(R) - lum(N))
            u, b = got['dark_edge']['under_the_light'], got['pale_line']['under_the_light']
            print(f'{said:15s} {way_said:4s} tick {t}: dark edge under the light {u["still_read"]} of {u["px"]} still read (beside {got["dark_edge"]["beside_it"]["still_read"]} of '
                  f'{got["dark_edge"]["beside_it"]["px"]}); pale line {b["still_read"]} of {b["px"]} (beside {got["pale_line"]["beside_it"]["still_read"]} of {got["pale_line"]["beside_it"]["px"]}); '
                  f'pale line off the picture without the mark {b["off_the_picture_without_the_mark_mean"]} (before the round {b["the_same_before_the_round_mean"]}); beside changed {beside_changed}')
        # the proof's cut: about the px of the pale line where the RIM's light is strongest (the mean of the light added over the line's px near it)
        t, M, R, X, dark, pale, light, add = shots['rim']
        ys, xs = np.nonzero(pale & light)
        if len(ys) == 0:
            ys, xs = np.nonzero(pale)
        k = int(np.argmax(add[ys, xs]))
        H, W = M.shape[:2]
        l, tp = int(min(max(xs[k] - BOX // 2, 0), W - BOX)), int(min(max(ys[k] - BOX // 2, 0), H - BOX))
        row['the_proofs_cut'] = [l, tp, l + BOX, tp + BOX]
        if shots['half'][0] != t:
            die(f'{window}: the two ways are not counted on one tick')
        cuts.append((said, [(f'the mark alone, tick {t}', t, M), ('under the RIM', t, X), ('under the HALF', t, shots['half'][3])], (l, tp)))
        measures['windows'][window] = row

    # the proof picture: a row a window, the three states at 100 percent
    f_lab, f_small = font(17, True), font(13)
    pad, head, foot = 10, 30, 64
    W = pad + 3 * (BOX + pad)
    Hh = head + len(cuts) * (BOX + 24 + pad) + foot
    sheet = Image.new('RGB', (W, Hh), BG)
    d = ImageDraw.Draw(sheet)
    title = 'A danger mark\'s edge under the round\'s light: the mark alone, under the RIM, under the HALF'
    if d.textlength(title, font=f_lab) > W - 2 * pad:
        die('the sheet\'s title is wider than the sheet')
    d.text((pad, 6), title, font=f_lab, fill=INK)
    y = head
    for said, cols, (l, tp) in cuts:
        for c, (label, t, pic) in enumerate(cols):
            x = pad + c * (BOX + pad)
            words = f'{said}: {label}'
            if d.textlength(words, font=f_small) > BOX:
                die(f'a label is wider than its cut: {words}')
            d.text((x, y + 2), words, font=f_small, fill=INK)
            sheet.paste(Image.fromarray(pic[tp:tp + BOX, l:l + BOX].astype(np.uint8)), (x, y + 24))
        y += BOX + 24 + pad
    where = f'One ride of the page each, the darkest floor of land 1, cut at 100 percent where the pale line lies under the RIM\'s strongest light. Main {MAIN[:8]} under {HEAD[:8]}.'
    for k, words in enumerate((where, LINE)):
        size = 13
        while d.textlength(words, font=font(size)) > W - 2 * pad:
            size -= 1
            if size < 9:
                die('a line of the sheet\'s foot does not fit it')
        d.text((pad, y + 6 + k * 22), words, font=font(size), fill=DIM)
    stem = f'Dusk Knight - A danger marks dark edge and pale line alone, under the RIM and under the HALF of the rounds tell, the four windows, the darkest floor - main {MAIN[:8]} under {HEAD[:8]} - {W}x{Hh}'
    (HERE / 'proof').mkdir(exist_ok=True)
    out = HERE / 'proof' / f'{stem}.png'
    if len(out.name.encode()) > 255:
        die(f'the proof\'s name is {len(out.name.encode())} bytes, over 255')
    sheet.save(out, optimize=True)
    if out.stat().st_size > CAP_B:
        out.unlink()
        die(f'the proof is over {CAP_B} B')
    measures['proof'] = {'name': out.name, 'bytes': out.stat().st_size, 'size': [W, Hh]}
    (HERE / 'proof' / 'edge-count-measures.json').write_text(json.dumps(measures, indent=1) + '\n')
    print(f'{out.name}  {out.stat().st_size} B')


if __name__ == '__main__':
    main()
