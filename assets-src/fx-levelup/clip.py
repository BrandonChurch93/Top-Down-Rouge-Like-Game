#!/usr/bin/env python3
"""THE CLIP OF THE LEVEL UP MOMENT (the lead's order of Dec 6, 2026, 12:33 AM MT): the built page as sheet.py draws it, every step of the
game's clock a frame: half a second of the ride before the level is earned, the entrance to the hand at rest, a choice taken, the ride going on.
Once at true speed and once at a quarter (each frame shown four times: the frames the game would draw, no others). The full form only.

  DK_STILLS=<folder of clip_stills.mjs> DK_MAIN=<short sha of the stills' main> python3 -u assets-src/fx-levelup/clip.py <wide|phoneUpright> <W> <H> <out folder>

It writes <out>/<window>/true/%04d.png and quarter/%04d.png (the frames at the clip's size, the caption on them), <out>/<window>-clip-measures.json
and <out>/<window>-keys/<n>.png (eight frames for the sheet). The film itself is made by ffmpeg (RECIPE.md) and is committed nowhere.
Nothing here is a number of the game: the times are the addendum's settings by name (sheet.py, S), the step rate `sim_step_hz` of src/data.
"""
import json
import math
import os
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
import sheet as sh  # noqa: E402

WINDOW, CW, CH, OUTDIR = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), Path(sys.argv[4])
HZ = sh.SETTINGS['sim_step_hz']['value']
CLIP = json.loads((sh.STILLS / f'{WINDOW}-clip.json').read_text())
L = CLIP['L']
# PICKS of the clip (the lead's "about 2.5 s" and "about 1 s"): the choice is taken this long after the level is earned; what is left of the
# second after the choice's own time (level_up_choice_s) is the ride going on.
CHOICE_AT_S = 2.5 - CLIP['pre'] / HZ
STAND_INS = ('STAND-INS, none the game\'s: the three cards, their pips, the four tools, the pill; the words are the script\'s, in the game\'s typeface; '
             'no icon flies to its slot yet; the field is the built page of main %s.' % sh.MAIN)
FORM = os.environ.get('DK_FORM', '')          # '' the first pair of films; 'strong' the second (strong.py)
SPEEDS = {'true': ('THE STRONGER MOMENT. ' if FORM == 'strong' else '') + 'TRUE SPEED.', 'quarter': ('THE STRONGER MOMENT. ' if FORM == 'strong' else '') + 'A QUARTER OF THE SPEED.'}
EXT = os.environ.get('DK_FRAMES', 'png')      # jpg: a tenth of the disk (the film is cut from them; the eight keys stay PNG)
KEYS_S = (-0.25, 0.05, 0.20, 0.40, 0.64, 1.40, CHOICE_AT_S + 0.10, CHOICE_AT_S + 0.70)   # the eight frames of the sheet, in seconds after the level


def still(step):
    return np.asarray(Image.open(sh.STILLS / f'{WINDOW}-{step}.png').convert('RGB'))


def caption(im, speed):
    d = ImageDraw.Draw(im, 'RGBA')
    f = sh.label_font(12 if CW >= 1000 else 10)
    lines = sh.wrap(d, STAND_INS + ' ' + SPEEDS[speed], f, CW - 16)
    h = 15 * len(lines) + 6
    d.rectangle([0, CH - h, CW, CH], fill=(0, 0, 0, 190))
    for k, l in enumerate(lines):
        d.text((8, CH - h + 3 + 15 * k), l, font=f, fill=(232, 226, 210, 255))
    return h


def main():
    strong = None
    if FORM == 'strong':
        import strong as strong_look
        strong = strong_look.apply(sh, HZ)
    g = sh.Ground(WINDOW, L)
    if strong:
        strong.g = g
    whole = sh.moment

    def held(phase, t, form):
        """The choice taken at CHOICE_AT_S and not at the step the gate opens: the rays keep their turn and the pip its breath's place."""
        m = whole(phase, t, form)
        if phase == 'out':
            m['ray_t'] = CHOICE_AT_S + t
            m['pip'] = 0.5 - 0.5 * math.cos(2 * math.pi * CHOICE_AT_S / sh.LOOK['pip_period_s'])
        return m
    sh.moment = held
    n_in, n_out = round(CHOICE_AT_S * HZ), round(sh.S['level_up_choice_s'] * HZ)
    plan = [('before', f['step'], (f['step'] - L) / HZ) for f in CLIP['frames'] if f['part'] == 'before']
    plan += [('in', k, k / HZ) for k in range(1, n_in + 1)]
    plan += [('out', k, CHOICE_AT_S + k / HZ) for k in range(1, n_out + 1)]
    # The step after L is the step the level is earned on: there the built page of today draws ITS OWN Level Up screen (the one the addendum
    # replaces) and holds the clock; that still is left out, and the moment is laid on the still of L, one step of the field earlier.
    earned = next(f['tick'] for f in CLIP['frames'] if f['step'] == L) + 1
    after = [f for f in CLIP['frames'] if f['part'] == 'after' and f['tick'] > earned]
    plan += [('after', f['step'], CHOICE_AT_S + sh.S['level_up_choice_s'] + (i + 1) / HZ) for i, f in enumerate(after)]
    for s in SPEEDS:
        (OUTDIR / WINDOW / s).mkdir(parents=True, exist_ok=True)
    (OUTDIR / f'{WINDOW}-keys').mkdir(parents=True, exist_ok=True)
    keys = {min(range(len(plan)), key=lambda i: abs(plan[i][2] - s)): n for n, s in enumerate(KEYS_S)}
    said, last, cap_h = [], None, 0
    for i, (part, k, at) in enumerate(plan):
        if part in ('before', 'after'):
            full, m = still(k), None
        else:
            full, m = sh.compose(g, part, k / HZ, 'full')
        lum = full.astype(np.float32) @ np.array([0.2126, 0.7152, 0.0722], dtype=np.float32)
        row = {'frame': i, 'part': part, 'at_s': round(at, 4), 'step_or_k': k, 'mean_light': round(float(lum.mean()), 3)}
        if last is not None:
            dl = np.abs(lum - last)
            row['moved_mean'] = round(float(dl.mean()), 3)                       # how much the whole picture changed from the frame before
            row['moved_px'] = int((dl > sh.MOVED).sum())
        if m is not None:
            row['light'] = round(m['light'], 4)
            row['scale'] = round(m['scale'], 4) if m.get('head', 0) > 0 else None
            if part == 'in':
                row['sparks_alive'] = len(sh.sparks_alive(g, k / HZ))
                row['ring_u'] = None if m['ring'] is None else round(m['ring'], 4)
        last = lum
        said.append(row)
        small = Image.fromarray(full).resize((CW, CH), Image.LANCZOS)
        if i in keys:
            small.save(OUTDIR / f'{WINDOW}-keys' / f'{keys[i]}.png')
        for s in SPEEDS:
            im = small.copy()
            cap_h = caption(im, s)
            if EXT == 'jpg':
                im.save(OUTDIR / WINDOW / s / f'{i:04d}.jpg', quality=96, subsampling=0)
            else:
                im.save(OUTDIR / WINDOW / s / f'{i:04d}.png', compress_level=1)
        if i % 30 == 0:
            print(f'{WINDOW}: frame {i} of {len(plan)} ({part}, {at:+.3f} s)', flush=True)
    seam = {p: next(r for r in said if r['part'] == p) for p in ('in', 'out', 'after')}
    ride = [r['moved_mean'] for r in said if r['part'] in ('before', 'after') and 'moved_mean' in r and r is not seam['after']]
    out = {'window': WINDOW, 'form': FORM or 'first', 'clip': [CW, CH], 'main': sh.MAIN, 'hz': HZ, 'L': L, 'choice_at_s': CHOICE_AT_S, 'frames': len(plan),
           'counts': {p: sum(1 for r in said if r['part'] == p) for p in ('before', 'in', 'out', 'after')}, 'caption_px': cap_h,
           'keys': {str(n): {'frame': i, 'at_s': said[i]['at_s'], 'part': said[i]['part']} for i, n in keys.items()},
           'ride_moved_mean': [round(min(ride), 3), round(float(np.median(ride)), 3), round(max(ride), 3)],
           'seams': {p: {'frame': r['frame'], 'moved_mean': r.get('moved_mean'), 'moved_px': r.get('moved_px')} for p, r in seam.items()},
           'most_moved_in_the_moment': max((r for r in said if r['part'] in ('in', 'out')), key=lambda r: r['moved_mean']),
           'sparks_most_alive': max(r.get('sparks_alive', 0) for r in said), 'held_steps_of_the_built_page': len(CLIP['heldSteps']),
           'held_as': sorted({str(h['held']) for h in CLIP['heldSteps']}), 'rows': said}
    (OUTDIR / f'{WINDOW}-clip-measures.json').write_text(json.dumps(out, indent=1) + '\n')
    print(json.dumps({k: v for k, v in out.items() if k != 'rows'}))


if __name__ == '__main__':
    main()
