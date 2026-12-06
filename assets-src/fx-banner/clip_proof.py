#!/usr/bin/env python3
"""THE BANNER'S OUTLINE UNFOLDING IN MOTION: A CLIP BY SCRIPT, ENDS LIFTED LEFT AND FLAT RIGHT (the lead's ruling
of Dec 5, 2026, 12:24 AM MT on FX 33's Q1: "a clip of two seconds by script at the games size, wide, the same
unfolding twice side by side, ends lifted left and flat right (AURA.raised nothing), at the games own speed and
once at a quarter speed").

    python3 assets-src/fx-banner/clip_proof.py <frames folder> <out folder> "<the tree of the frames, in words>"

<frames folder> is written by
    node src/world/effects/dev/still.mjs --windows wide --level 1.4 --clip <first tick>,<count> --out <frames folder>
(dev.ts, ralliesAs: the ride's own Banner outlines by the game's painter, `game`, and by the same painter handed
a look whose `raised` is nothing, `flat`; one ride, each tick drawn twice at its end).

THE CLIP IS NOT COMMITTED (no film in the repo): it is written to <out folder> and mailed. What is committed is
this script, the numbers (proof/clip-measured.json) and one strip of stills cut from the clip's own frames.

WHAT IT PROVES ON THE FRAMES BEFORE THE CLIP IS WRITTEN (a check that fails stops it):
  - the two sides are one ride: outside the reach about the bearer the two frames of a tick are equal pixel for pixel;
  - on the ticks the unfolding lifts an end the two sides DIFFER pixel for pixel (how many ticks, how many pixels);
    on every other tick of the tell they are EQUAL (flat once whole), and so are they where no outline stands;
  - the crop follows the bearer's drawn place as the page says it each tick (the camera rides with the knight).
The pictures are the game's size: one pixel of the window is one pixel of the clip. The speed: the rules step
`sim_step_hz` times a second (read by name), a tick a picture; the quarter speed shows each picture four times.
"""
import json, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
FRAMES, OUT, TREE = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2]), sys.argv[3]
WINDOW = 'wide'
SIDE = 480           # px: each side's cut, about the bearer
GAP = 16
BAND = 56            # px: the legend over the two sides
SLOW = 4             # the quarter speed: each picture shown this many times
SETTINGS = json.load(open(os.path.join(ROOT, 'src', 'data', 'settings.json')))
HZ = (SETTINGS['sim_step_hz'] if 'sim_step_hz' in SETTINGS else SETTINGS['settings']['sim_step_hz'])['value']
STATUS = 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.'


def font(size):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def main():
    facts = json.load(open(os.path.join(FRAMES, f'clip-{WINDOW}.json')))
    ticks = [f['tick'] for f in facts]
    assert ticks == list(range(ticks[0], ticks[0] + len(ticks))), 'the ticks are not one run'
    # the outline the clip follows: the first that begins inside the run
    ids = [o['id'] for f in facts for o in f['outlines']]
    assert ids, 'no outline of the Banner stands in these ticks'
    first = ids[0]
    track = {f['tick']: next((o for o in f['outlines'] if o['id'] == first), None) for f in facts}
    told = [t for t in ticks if track[t] is not None]
    assert told and told == list(range(told[0], told[-1] + 1))
    r_px = track[told[0]]['rPx']
    # the bearer's drawn place at every tick: the page's own while the outline stands; before and after, run on by the place's own drift over its nearest five ticks
    place = {t: (track[t]['px'], track[t]['py']) for t in told}
    def drift(a, b):
        n = max(1, b - a)
        return ((place[b][0] - place[a][0]) / n, (place[b][1] - place[a][1]) / n)
    d0, d1 = drift(told[0], min(told[0] + 5, told[-1])), drift(max(told[-1] - 5, told[0]), told[-1])
    for t in ticks:
        if t < told[0]:
            place[t] = (place[told[0]][0] - d0[0] * (told[0] - t), place[told[0]][1] - d0[1] * (told[0] - t))
        elif t > told[-1]:
            place[t] = (place[told[-1]][0] + d1[0] * (t - told[-1]), place[told[-1]][1] + d1[1] * (t - told[-1]))
    numbers = {'window': WINDOW, 'tree': TREE, 'firstTick': ticks[0], 'ticks': len(ticks), 'stepHz': HZ, 'outline': {'id': first, 'attack': track[told[0]]['attack'], 'body': track[told[0]]['body'], 'tellFrom': told[0], 'tellTo': told[-1], 'reachPx': r_px}, 'perTick': []}
    lifted_ticks, lifted_most, cuts = [], 0, []
    for t in ticks:
        g = Image.open(os.path.join(FRAMES, f'clip-{WINDOW}-t{t}-game.png')).convert('RGB')
        f = Image.open(os.path.join(FRAMES, f'clip-{WINDOW}-t{t}-flat.png')).convert('RGB')
        ga, fa = np.asarray(g), np.asarray(f)
        differ = (ga != fa).any(axis=2)
        n = int(differ.sum())
        if n:
            ys, xs = np.nonzero(differ)
            far = float(np.hypot(xs + 0.5 - place[t][0], ys + 0.5 - place[t][1]).max())
            # ONE RIDE: what differs lies within the reach about the bearer (a lifted end climbs the screen by its own height, no farther)
            assert track[t] is not None and far <= r_px + 4, ('the two sides differ away from the outline', t, n, far, r_px)
            lifted_ticks.append(t)
            lifted_most = max(lifted_most, n)
        numbers['perTick'].append({'tick': t, 'outline': track[t] is not None, 'share': track[t]['share'] if track[t] else None, 'unfolded': track[t]['unfolded'] if track[t] else None, 'sidesDifferPx': n, 'bearerPx': [round(place[t][0], 2), round(place[t][1], 2)]})
        x = int(round(min(max(place[t][0] - SIDE / 2, 0), g.width - SIDE)))
        y = int(round(min(max(place[t][1] - SIDE / 2, 0), g.height - SIDE)))
        cuts.append((t, g.crop((x, y, x + SIDE, y + SIDE)), f.crop((x, y, x + SIDE, y + SIDE))))
    assert lifted_ticks, 'the lifted side never differs from the flat side'
    assert lifted_ticks == list(range(lifted_ticks[0], lifted_ticks[-1] + 1)), ('the ticks on which the sides differ are not one run', lifted_ticks)
    numbers['sidesDiffer'] = {'ticks': len(lifted_ticks), 'from': lifted_ticks[0], 'to': lifted_ticks[-1], 'mostPx': lifted_most, 'equalTicksOfTheTell': len(told) - len(lifted_ticks), 'equalTicksOutsideTheTell': len(ticks) - len(told)}
    # the frames of the clip
    W, H = SIDE * 2 + GAP, SIDE + BAND
    os.makedirs(OUT, exist_ok=True)
    tmp = os.path.join(OUT, 'clip_frames')
    os.makedirs(tmp, exist_ok=True)
    for old in os.listdir(tmp):
        os.remove(os.path.join(tmp, old))
    f20, f15 = font(20), font(15)
    n = 0
    def frame(t, g, f, speed):
        im = Image.new('RGB', (W, H), (16, 16, 20))
        d = ImageDraw.Draw(im)
        d.text((8, 6), 'ENDS LIFTED WHILE IT UNFOLDS (AS BUILT)', fill=(255, 255, 255), font=f20)
        d.text((SIDE + GAP + 8, 6), 'ENDS FLAT (AURA.raised NOTHING)', fill=(255, 255, 255), font=f20)
        o = track[t]
        said = f'tick {t - told[0] + 1} of {len(told)} of the tell' if o else ('before the tell' if t < told[0] else 'after the tell: the rules hold no outline')
        d.text((8, 32), f'{speed}   {said}', fill=(200, 200, 200), font=f15)
        im.paste(g, (0, BAND))
        im.paste(f, (SIDE + GAP, BAND))
        return im
    for t, g, f in cuts:
        frame(t, g, f, f'THE GAME\'S SPEED, {HZ:g} PICTURES A SECOND').save(os.path.join(tmp, f'{n:05d}.png'))
        n += 1
    for t, g, f in cuts:
        im = frame(t, g, f, 'A QUARTER OF THE GAME\'S SPEED')
        for _ in range(SLOW):
            im.save(os.path.join(tmp, f'{n:05d}.png'))
            n += 1
    name = f'Dusk Knight - The War Banner outline unfolding in motion ends lifted left and flat right at the game speed then a quarter speed wide on main f66c178e - {W}x{H}.mp4'
    out = os.path.join(OUT, name)
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', f'{HZ:g}', '-i', os.path.join(tmp, '%05d.png'), '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], check=True)
    numbers['clip'] = {'file': name, 'bytes': os.path.getsize(out), 'pictures': n, 'seconds': round(n / HZ, 2), 'gameSpeedSeconds': round(len(cuts) / HZ, 2), 'quarterSpeedSeconds': round(len(cuts) * SLOW / HZ, 2), 'committed': False}
    # one strip of the clip's own frames, committed: every second tick of the unfolding, the two sides one over the other
    shown = [c for c in cuts if c[0] in lifted_ticks or c[0] in (lifted_ticks[0] - 1, lifted_ticks[-1] + 1, lifted_ticks[-1] + 2)]
    shown = shown[::2] if len(shown) > 8 else shown
    cell = 300
    strip = Image.new('RGB', (GAP + len(shown) * (cell + GAP), 150 + 2 * (cell + 26) + GAP), (16, 16, 20))
    d = ImageDraw.Draw(strip)
    head = (f'DUSK KNIGHT: THE WAR BANNER\'S OUTLINE UNFOLDING, STILLS OF THE CLIP\'S OWN FRAMES (the clip itself is mailed, not committed). Upper row: the ends lifted while it unfolds (as built). Lower row: the ends flat. '
            f'A real Warhorn Herald of land 1\'s level 4, wide 1920x1080, the tell\'s ticks {told[0]} to {told[-1]}. MEASURED on the frames: the two sides differ pixel for pixel on {len(lifted_ticks)} ticks ({lifted_ticks[0]} to {lifted_ticks[-1]}, at the most {lifted_most} px) '
            f'and are equal on the other {len(told) - len(lifted_ticks)} ticks of the tell and on all {len(ticks) - len(told)} ticks outside it; what differs lies within the reach about the bearer. THE TREE: {TREE}. {STATUS}')
    words, line, y = head.split(' '), '', 8
    for wd in words:
        if d.textlength(f'{line} {wd}', font=f15) > strip.width - 16:
            d.text((8, y), line, fill=(255, 255, 255), font=f15); y += 20; line = wd
        else:
            line = f'{line} {wd}'.strip()
    d.text((8, y), line, fill=(255, 255, 255), font=f15)
    for i, (t, g, f) in enumerate(shown):
        x = GAP + i * (cell + GAP)
        c = (SIDE - cell) // 2
        for j, im in enumerate((g, f)):
            y0 = 150 + j * (cell + 26)
            d.text((x, y0), f'TICK {t - told[0] + 1} OF {len(told)}, {"LIFTED" if j == 0 else "FLAT"}', fill=(255, 255, 255), font=f15)
            strip.paste(im.crop((c, c, c + cell, c + cell)), (x, y0 + 22))
    proof = os.path.join(HERE, 'proof')
    sname = f'Dusk Knight - The War Banner outline unfolding stills of the clip ends lifted over ends flat wide on main f66c178e - {strip.width}x{strip.height}.png'
    strip.save(os.path.join(proof, sname), optimize=True)
    numbers['strip'] = {'file': sname, 'bytes': os.path.getsize(os.path.join(proof, sname))}
    json.dump(numbers, open(os.path.join(proof, 'clip-measured.json'), 'w'), indent=1)
    for old in os.listdir(tmp):
        os.remove(os.path.join(tmp, old))
    os.rmdir(tmp)
    print(json.dumps({k: numbers[k] for k in ('outline', 'sidesDiffer', 'clip', 'strip')}, indent=1))


main()
