#!/usr/bin/env python3
"""THE SWEEP OF LIGHT OVER THE WORDS, ON A SHEET FIRST (the lead's ruling of Dec 6, 2026, 11:42 AM MT: "One sweep of light over the letters between
the strike and the rest of the heading, cut to the letters by the layer of the apps builder; its breadth, slant, strength and length on a sheet
first (three moments, computer and upright phone); Flashing reduced or off: no sweep, a steady highlight (037 rule 14)").

WHAT IS ON IT. Every picture is DRAWN BY THE GAME'S OWN DRAWER: `levelUpShow` of src/app/level-up-show.ts on the dev page
src/world/effects/dev/levelup.ts (Pixi, the game's renderer), over a still of the game, with the STAND-INS of the words, the plate, the pill, the
cards and the pips as pictures (standins.py; none of them the game's, none mine). The sweep's Container is masked by the stand-in words' own
picture, as the apps builder's layer will mask it. Each frame is one step of the schedule's own shares (show_run.ts).

  1. stills:  DK_STEP=asks python3 assets-src/fx-levelup/sweep_sheet.py            (writes the asks' files)
              node src/world/effects/dev/levelup-still.mjs --window <w> --page <page> --shares <page>/shares.json --out <stills>/<w> --asks <stills>/<w>.asks.json
  2. sheet:   DK_MAIN=<main> DK_PARTS=<sha of the schedule> [DK_LOOK=1] python3 assets-src/fx-levelup/sweep_sheet.py

IT DIES, before a page is written, if a moment's still with the sweep equals its still without it; if any light of the sweep falls off the
letters AS DRAWN (the letters are read from the drawn picture: the still with the words beside the still without them); if the band's middle,
read on the still, is not where the drawer was told to lay it (within a tenth of its breadth); if Reduce Motion draws a sweep; or if the steady
highlight differs between two steps by more than a rounding (a highlight that moves is no steady one).
"""
import importlib.util
import json
import math
import os
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(ROOT / 'assets-src/fx-pyre'))
import sheet as S  # noqa: E402
sys.path.insert(0, str(ROOT / 'assets-src/fx-greatsword'))
import reach_sheet as RS  # noqa: E402

PAGE = Path(os.environ.get('DK_PAGE', 'out/work/lu_page'))
STILLS = Path(os.environ.get('DK_SWEEP_STILLS', 'out/work/lu_sweep'))
# the stills of the first build (the same asks, made before the sweep had a colour of its own): a last row of the page where the folder stands
FIRST = Path(os.environ.get('DK_SWEEP_FIRST', 'out/work/lu_sweep_first'))
MAIN = os.environ.get('DK_MAIN', '')
PARTS = os.environ.get('DK_PARTS', '')
WINDOWS = (('wide', 'computer'), ('phoneUpright', 'upright phone'))
MOVED = 2          # of 255: a pixel is lit by the sweep where a channel moved by more than this
REST = 60          # a step at rest (one second in), for the calm forms
OTHER = ['ring', 'rays', 'sparks', 'pip']


def rows_of():
    j = json.loads((ROOT / PAGE / 'shares.json').read_text())
    return j['hz'], {(r['reduce'], r['step']): r for r in j['rows']}


def run_steps(rows):
    """The steps on which the stage's words are between the strike and their rest: from their largest size to the step before fall is whole."""
    moving = [r for (reduce, _), r in sorted(rows.items(), key=lambda kv: kv[0][1]) if not reduce and r['stage']['words']]
    big = max(r['stage']['words']['scale'] for r in moving)
    strike = next(r['step'] for r in moving if r['stage']['words']['scale'] == big)
    rest = next(r['step'] for r in moving if r['stage']['words']['fall'] >= 1)
    return strike, rest


def moments(strike, rest):
    """Three moments: a quarter, a half and three quarters of the way from the strike to the rest."""
    return [strike + round((rest - strike) * q) for q in (0.25, 0.5, 0.75)]


def crop_of(win, rows, strike, rest):
    """The box of the window every still of this sheet is cut to: the words through their fall and their largest size, and a margin."""
    P = json.loads((ROOT / PAGE / win / 'places.json').read_text())
    W = P['window']['width']
    rest_box = P['words']['rest']
    size = rest_box['height']
    pad = int(0.75 * size)
    big = max(rows[(False, s)]['stage']['words']['scale'] for s in range(strike, rest + 1))
    cw = min(W, int(rest_box['width'] * big + 2 * pad))
    cx0 = int(max(0, min(W - cw, rest_box['x'] + rest_box['width'] / 2 - cw / 2)))
    cy0 = int(max(0, rest_box['y'] - P['words']['drop'] - pad))
    ch = int(rest_box['y'] + rest_box['height'] * (1 + big) / 2 + pad) - cy0
    return cx0, cy0, cw, ch


def asks():
    hz, rows = rows_of()
    strike, rest = run_steps(rows)
    st = []
    for step in range(strike - 1, rest + 2):
        st.append({'file': f's{step:03d}-with.png', 'step': step, 'reduce': False, 'flashing': 'on'})
        st.append({'file': f's{step:03d}-without.png', 'step': step, 'reduce': False, 'flashing': 'on', 'paint': OTHER})
        st.append({'file': f's{step:03d}-bare.png', 'step': step, 'reduce': False, 'flashing': 'on', 'paint': False})
        st.append({'file': f's{step:03d}-nowords.png', 'step': step, 'reduce': False, 'flashing': 'on', 'paint': False, 'words': False})
    for word in ('reduced', 'off'):
        for step in (REST, REST + 7):
            st.append({'file': f'{word}-{step:03d}-with.png', 'step': step, 'reduce': False, 'flashing': word})
            st.append({'file': f'{word}-{step:03d}-without.png', 'step': step, 'reduce': False, 'flashing': word, 'paint': OTHER})
        # and through the run: under Flashing reduced or off no band crosses
        for step in moments(strike, rest):
            st.append({'file': f'{word}-{step:03d}-with.png', 'step': step, 'reduce': False, 'flashing': word})
            st.append({'file': f'{word}-{step:03d}-without.png', 'step': step, 'reduce': False, 'flashing': word, 'paint': OTHER})
    for step in (10, REST):
        st.append({'file': f'calm-{step:03d}-with.png', 'step': step, 'reduce': True, 'flashing': 'on'})
        st.append({'file': f'calm-{step:03d}-without.png', 'step': step, 'reduce': True, 'flashing': 'on', 'paint': OTHER})
    (ROOT / STILLS).mkdir(parents=True, exist_ok=True)
    for win, _ in WINDOWS:
        box = list(crop_of(win, rows, strike, rest))
        (ROOT / STILLS / f'{win}.asks.json').write_text(json.dumps({'stills': [dict(a, crop=box) for a in st]}))
    print(f'the strike is step {strike}, the rest step {rest}; {len(st)} stills a window; the three moments: {moments(strike, rest)}')


def rgb(path):
    return np.asarray(Image.open(path).convert('RGB')).astype(np.int32)


def placed(path, box, W, H):
    """A still cut to `box`, set back at its place in a window of nothing: every place read on it is a place of the window."""
    x, y, w, h = box
    a = rgb(path)
    if a.shape[:2] != (h, w):
        S.die(f'{path.name} is not the box asked ({a.shape[1]}x{a.shape[0]} for {w}x{h})')
    out = np.zeros((H, W, 3), np.int32)
    out[y:y + h, x:x + w] = a
    return out


def lum(a):
    return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]


def main():
    if os.environ.get('DK_STEP') == 'asks':
        return asks()
    hz, rows = rows_of()
    strike, rest = run_steps(rows)
    MOM = moments(strike, rest)
    faults = {}
    ff = HERE / 'faults' / 'sweep.txt'
    if ff.exists():
        key = None
        for line in ff.read_text().split('\n'):
            if line.startswith('['):
                key = line.strip('[]')
                faults[key] = []
            elif line.strip() and key:
                faults[key].append(line)
    measures = {'main': MAIN, 'schedule': PARTS, 'strike_step': strike, 'rest_step': rest, 'hz': hz, 'moments': MOM, 'windows': {}}
    for win, says in WINDOWS:
        d = ROOT / STILLS / win
        facts = json.loads((d / 'facts.json').read_text())
        K = facts['paint']['picks']['sweep']
        P = json.loads((ROOT / PAGE / win / 'places.json').read_text())
        told = {s['file']: s for s in facts['stills']}
        W, H = facts['width'], facts['height']
        rest_box = P['words']['rest']
        size = rest_box['height']
        cx0, cy0, cw, ch = crop_of(win, rows, strike, rest)
        rgb = lambda path: placed(path, (cx0, cy0, cw, ch), W, H)   # noqa: E731 (every still of this sheet is the one box)
        # what a tile of the page shows: the words at rest and at their largest, and 0.3 of their size round them (the stills hold more: the words' fall)
        edge = int(0.3 * size)
        big = max(rows[(False, s)]['stage']['words']['scale'] for s in range(strike, rest + 1))
        tw, th = int(rest_box['width'] * big) + 2 * edge, int(size * big) + 2 * edge
        tx0, ty0 = int(rest_box['x'] + rest_box['width'] / 2 - tw / 2), int(rest_box['y'] + size / 2 - th / 2)
        if tx0 < cx0 or ty0 < cy0 or tx0 + tw > cx0 + cw or ty0 + th > cy0 + ch:
            S.die(f'{win}: the tile of the page ({tx0},{ty0},{tw}x{th}) leaves the box the stills were cut to ({cx0},{cy0},{cw}x{ch})')
        cut = lambda a: a[ty0:ty0 + th, tx0:tx0 + tw].astype(np.uint8)   # noqa: E731
        M = {'crop': [cx0, cy0, cw, ch], 'letters_size_px': size, 'steps': {}}
        lit_steps = []
        for step in range(strike - 1, rest + 2):
            on, off = rgb(d / f's{step:03d}-with.png'), rgb(d / f's{step:03d}-without.png')
            bare, nowords = rgb(d / f's{step:03d}-bare.png'), rgb(d / f's{step:03d}-nowords.png')
            diff = np.abs(on - off).max(axis=2)
            lit = diff > MOVED
            letters = np.abs(bare - nowords).max(axis=2) > 0          # the letters AS DRAWN, their soft edge with them
            # a letter's soft edge may leave the field as it was (its dark rim on the dark plate) and still let light through: such a pixel
            # touches the letters; a lit pixel FARTHER than one pixel from every letter pixel is light off the letters
            near = ndimage.binary_dilation(letters, structure=np.ones((3, 3), bool))
            m = {'share': None, 'lit_px': int(lit.sum()), 'lit_on_no_letter_pixel_px': int((lit & ~letters).sum()), 'lit_off_the_letters_px': int((lit & ~near).sum()), 'most_of_255': int(diff.max())}
            h = told[f's{step:03d}-with.png']['held']['sweep']
            if lit.any():
                lit_steps.append(step)
                if m['lit_off_the_letters_px']:
                    S.die(f'{win}, step {step}: {m["lit_off_the_letters_px"]} px of the sweep\'s light fall off the letters as drawn')
                w = told[f's{step:03d}-with.png']['frame']['words']
                box = w['box']
                mid_y = box['y'] + box['height'] / 2
                lean = math.tan(K['slant'])
                ys, xs = np.nonzero(letters)
                # the band's place: the letters' pixels set upright by the slant the drawer was told, then the light across it, a column a pixel
                xu = xs - (mid_y - ys) * lean
                x0 = int(math.floor(xu.min()))
                n = int(math.ceil(xu.max())) - x0 + 1
                bins = np.clip(np.rint(xu - x0).astype(int), 0, n - 1)
                # of each letter pixel: how far the sweep moved it toward the sweep's own colour (its glint), 0 to 1 (so the letters' own shading takes no part)
                pal = facts['paint']['glint']
                palest = np.array([(pal >> 16) & 255, (pal >> 8) & 255, pal & 255], np.float64)
                room = np.abs(palest[None, :] - off[ys, xs]).sum(axis=1)
                moved = np.abs(on[ys, xs] - off[ys, xs]).sum(axis=1)
                share_px = np.where(room > 24, moved / np.maximum(room, 1), np.nan)
                ok = ~np.isnan(share_px)
                tot = np.bincount(bins[ok], weights=share_px[ok], minlength=n)
                cnt = np.bincount(bins[ok], minlength=n)
                have = cnt >= 6
                prof = np.interp(np.arange(n), np.nonzero(have)[0], tot[have] / cnt[have])
                top = float(prof.max())
                band = prof > 0.08 * top
                centre = float((np.arange(n) * prof * band).sum() / (prof * band).sum()) + x0
                wanted = (h['box'][0] + h['box'][2]) / 2
                breadth = K['breadth'] * box['height']
                # the slant, read: the band's middle on the upper and on the lower half of the letters, with no slant taken out
                def mid_of(sel):
                    b2 = np.clip(np.rint(xs[sel] - x0).astype(int), 0, n + int(size))
                    t2 = np.bincount(b2[ok[sel]], weights=share_px[sel][ok[sel]], minlength=n + int(size) + 1)
                    c2 = np.bincount(b2[ok[sel]], minlength=n + int(size) + 1)
                    hv = c2 >= 4
                    pr = np.interp(np.arange(len(t2)), np.nonzero(hv)[0], t2[hv] / c2[hv])
                    bd = pr > 0.25 * pr.max()
                    if not (pr * bd).sum() > 0:
                        return None
                    return float((np.arange(len(pr)) * pr * bd).sum() / (pr * bd).sum()) + x0, float(ys[sel].mean())
                up, lo = ys < np.median(ys), ys >= np.median(ys)
                a_, b_ = mid_of(up), mid_of(lo)
                slant = math.atan2(a_[0] - b_[0], b_[1] - a_[1]) if a_ and b_ else None
                m.update({'share': round(rows[(False, step)]['stage']['words']['fall'], 4),
                          'strongest_share_toward_the_glint': round(top, 3), 'strength_told': round(h['strongest'], 3),
                          'middle_px': round(centre, 1), 'middle_wanted_px': round(wanted, 1), 'offset_px': round(centre - wanted, 1),
                          'breadth_px': int(band.sum()), 'breadth_wanted_px': round(breadth, 1),
                          'slant_rad': None if slant is None else round(slant, 3), 'slant_wanted_rad': K['slant'],
                          'brightest_letter_with_of_255': round(float(lum(on)[letters].max()), 1), 'brightest_letter_without_of_255': round(float(lum(off)[letters].max()), 1)})
                if step in MOM:
                    if abs(centre - wanted) > 0.1 * breadth:
                        S.die(f'{win}, step {step}: the band\'s middle is read at {centre:.1f} px and was told {wanted:.1f} (breadth {breadth:.1f})')
            elif step in MOM:
                S.die(f'{win}, step {step}: the still with the sweep equals the still without it')
            M['steps'][str(step)] = m
        M['lit_steps'] = lit_steps
        M['length_steps'] = len(lit_steps)
        M['length_s'] = round(len(lit_steps) / hz, 4)
        # the calm forms
        calm = {}
        for word in ('reduced', 'off'):
            pair = []
            for step in (REST, REST + 7):
                on, off = rgb(d / f'{word}-{step:03d}-with.png'), rgb(d / f'{word}-{step:03d}-without.png')
                pair.append(on - off)
            if not np.abs(pair[0]).any():
                S.die(f'{win}, Flashing {word}: no steady highlight is drawn at rest')
            # the rays turn behind the letters' soft edge, so the highlight laid over that edge may differ by a rounding: by more, it is no steady one
            wob = np.abs(pair[0] - pair[1]).max(axis=2)
            if wob.max() > 1:
                S.die(f'{win}, Flashing {word}: the steady highlight differs between step {REST} and step {REST + 7} by {int(wob.max())} of 255')
            run = []
            for step in MOM:
                on, off = rgb(d / f'{word}-{step:03d}-with.png'), rgb(d / f'{word}-{step:03d}-without.png')
                dd = np.abs(on - off).max(axis=2)
                ys, xs = np.nonzero(dd > MOVED)
                run.append({'step': step, 'lit_px': int(len(xs)), 'most_of_255': int(dd.max()), 'left_px': int(xs.min()) if len(xs) else None, 'right_px': int(xs.max()) if len(xs) else None})
            calm[word] = {'lit_px_at_rest': int((np.abs(pair[0]).max(axis=2) > MOVED).sum()), 'most_of_255_at_rest': int(np.abs(pair[0]).max()),
                          'px_that_differ_between_two_steps_at_rest': int((wob > 0).sum()), 'by_at_most_of_255': int(wob.max()), 'through_the_run': run}
        rm = []
        for step in (10, REST):
            on, off = rgb(d / f'calm-{step:03d}-with.png'), rgb(d / f'calm-{step:03d}-without.png')
            n = int(np.abs(on - off).any(axis=2).sum())
            if n:
                S.die(f'{win}, Reduce Motion, step {step}: {n} px of a sweep or a highlight are drawn')
            rm.append({'step': step, 'px_that_differ': n})
        calm['reduce_motion'] = rm
        M['calm'] = calm
        measures['windows'][win] = M

        # ---- the page ----
        def tile(name):
            return cut(rgb(d / name))

        def light(step):
            on, off = rgb(d / f's{step:03d}-with.png'), rgb(d / f's{step:03d}-without.png')
            return cut(np.clip((on - off) * 2, 0, 255))

        cols = [f'step {s} ({s / hz:.3f} s): {round(100 * (s - strike) / (rest - strike))} percent of the way from the strike to the rest' for s in MOM]
        grid = [('with the sweep', [tile(f's{s:03d}-with.png') for s in MOM]),
                ('without it (the same step)', [tile(f's{s:03d}-without.png') for s in MOM]),
                ('what the sweep changes, alone, twice as strong, on black (blue: the bone differs from the gold by its blue most)', [light(s) for s in MOM]),
                ('Flashing off: no sweep, the steady highlight (same steps)', [tile(f'off-{s:03d}-with.png') for s in MOM]),
                ('at rest: Flashing off with the highlight; without it; Reduce Motion', [tile(f'off-{REST:03d}-with.png'), tile(f'off-{REST:03d}-without.png'), tile(f'calm-{REST:03d}-with.png')])]
        if (ROOT / FIRST / win).is_dir():
            grid.append(('THE FIRST BUILD, faulted by me: the palest gold through a white cut of the letters (the same steps)', [cut(rgb(ROOT / FIRST / win / f's{s:03d}-with.png')) for s in MOM]))
        ms = M['steps']
        head = [S.LINE,
                f'THE SWEEP OF LIGHT OVER THE WORDS, {says}, at 100 percent. DRAWN BY THE GAME\'S OWN DRAWER (levelUpShow of src/app/level-up-show.ts, Pixi) on the dev page src/world/effects/dev/levelup.ts, over a still of the game '
                f'(main {MAIN}, the view at the data\'s field_zoom_start), each frame a step of the schedule\'s own shares (partsOf and stageOf at {PARTS}). The sweep\'s Container is masked by the words\' own picture, as the layer will mask it.',
                'MINE: the sweep, the rays, the sparks (and the ring and the pip\'s halo, off this crop). STAND-INS, not mine and not the game\'s: the words, the dark plate, the pill. The top strip is not on the page.',
                f'THE FOUR THINGS ASKED, as built (src/world/effects/levelup.ts, LEVEL_UP.sweep; my picks): BREADTH {K["breadth"]} of the letters\' size ({K["breadth"] * size:.0f} px at rest here), its light a soft ridge across it; '
                f'SLANT {K["slant"]} rad ({math.degrees(K["slant"]):.0f} degrees from upright, the top ahead); STRENGTH {K["light"]} of the way from a letter\'s own colour to the sweep\'s own colour at its ridge (times what the words\' picture lets through as a mask: its red, so the dark rim takes little), rising over the first {K["rise"]} of its run and going over the last {K["fall"]}; '
                f'LENGTH: from the strike (step {strike}, the words at their largest) to the rest (step {rest}): it begins and ends {K["outside"]} of a breadth outside the words, slow at both ends.',
                f'A FIFTH, FOUND ON THE FIRST BUILD (bottom row; MEASURED there: laid in the paint\'s ruled palest gold, which is the letters\' own gold, and through a white cut of the letters, the sweep changed the faces by next to nothing and lit the dark rim): '
                f'COLOUR. Now the sweep has a colour of its own, {K["glint"]} of the way from the kit\'s gold to the pennant\'s bone (LEVEL_UP.sweep.glint, #{facts["paint"]["glint"]:06x}; the palest of the rest of the paint stays the ruled {facts["paint"]["picks"]["palest"]}), '
                'and the mask on the page is the words\' own picture, as the apps builder lays it (his mail of 12:43 PM MT, STATED by him, not measured in the app).']
        ms = M['steps']
        foot = [f'MEASURED ON THE STILLS, {says} (with beside without, the same step; the letters read from the drawn picture). The stills differ on {M["length_steps"]} steps ({lit_steps[0]} to {lit_steps[-1]}: {M["length_s"]:.3f} s); on steps {strike - 1}, {strike} and from {lit_steps[-1] + 1} on they are one picture. '
                + f'Light farther than one pixel from a letter pixel: 0 px on every step (on a pixel of the letters\' soft edge that the letters left as the field was: {max(v["lit_on_no_letter_pixel_px"] for v in ms.values())} px at the most on a step). '
                + ' '.join(f'STEP {s}: {ms[str(s)]["lit_px"]} px lit; the band\'s middle at {ms[str(s)]["middle_px"]} px, told {ms[str(s)]["middle_wanted_px"]} (offset {ms[str(s)]["offset_px"]} px, 0 wanted); breadth {ms[str(s)]["breadth_px"]} px of {ms[str(s)]["breadth_wanted_px"]}; '
                           f'slant {ms[str(s)]["slant_rad"]} rad of {ms[str(s)]["slant_wanted_rad"]}; strongest {ms[str(s)]["strongest_share_toward_the_glint"]} of the way to the glint (told {ms[str(s)]["strength_told"]} times what the mask lets through); '
                           f'the brightest letter pixel {ms[str(s)]["brightest_letter_with_of_255"]} of 255 with it, {ms[str(s)]["brightest_letter_without_of_255"]} without.' for s in MOM),
                'The place is read as the middle of what the sweep changed on the letters; where the band stands partly off the heading (its first two and its last step, and its far side at the third moment) the read is short of the told on that side, and its breadth and slant read short.',
                f'FLASHING REDUCED AND OFF: no band crosses (through the run the lit pixels span the same columns on the three moments: '
                + '; '.join(f'{word}: ' + ', '.join(f'step {r["step"]} {r["left_px"]} to {r["right_px"]}' for r in calm[word]['through_the_run']) for word in ('reduced', 'off'))
                + f'); the steady highlight at rest lights {calm["off"]["lit_px_at_rest"]} px, the most {calm["off"]["most_of_255_at_rest"]} of 255, and is the same on steps {REST} and {REST + 7} but for {calm["off"]["px_that_differ_between_two_steps_at_rest"]} px that differ by {calm["off"]["by_at_most_of_255"]} of 255 (the rays turn behind the letters\' soft edge). '
                f'REDUCE MOTION (my pick: no sweep and no highlight; the ruling names the highlight for Flashing alone): 0 px differ with and without on steps 10 and {REST}.']
        im = RS.page(f'Dusk Knight: the sweep of light over the words LEVEL UP, three moments, {says}', head, cols, tw, grid, foot, faults.get(win, ['(the faults are written after looking)']) + faults.get('pick', []))
        if os.environ.get('DK_LOOK'):
            out = Path('/tmp/lu3/look')
            out.mkdir(parents=True, exist_ok=True)
            im.save(out / f'sweep-{win}.png')
            print('look:', out / f'sweep-{win}.png', im.size)
        else:
            name, size_b = S.save(im, f'Dusk Knight - Level Up, the sweep of light over the words, three moments, with beside without, {says} - main {MAIN}')
            M['file'], M['bytes'] = name, size_b
    if os.environ.get('DK_LOOK'):
        Path('/tmp/lu3/look/sweep-measures.json').write_text(json.dumps(measures, indent=1))
    else:
        (S.OUT / 'sweep-measures.json').write_text(json.dumps(measures, indent=1) + '\n')
        print('measures:', S.OUT / 'sweep-measures.json')


if __name__ == '__main__':
    main()
