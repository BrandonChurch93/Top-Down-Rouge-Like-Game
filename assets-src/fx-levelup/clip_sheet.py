#!/usr/bin/env python3
"""The sheet of the Level Up clip: eight frames of each window's clip, the numbers of clip.py, and MY PICK of one thing drawn beside the clip's own
frames: THE WORDS FALL AND ARE STRUCK ON THEIR LINE (no light added). It PROVES every pair it sets side by side differs and reads the words'
place back from the DRAWN frames before it saves.

  DK_STILLS=<folder of clip_stills.mjs> DK_MAIN=<short sha> python3 -u assets-src/fx-levelup/clip_sheet.py <folder of clip.py's output> <the two films' paths>
"""
import io
import json
import math
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
import sheet as sh  # noqa: E402

SRC = Path(sys.argv[1])
FILMS = [Path(p) for p in sys.argv[2:]]
HZ = sh.SETTINGS['sim_step_hz']['value']
# ---- THE PICK'S LOOK (PICKS of this sheet; none is a number of the game) ------------------------------------------
PICK = {
    'fade_share': 0.15,     # the words stand whole after this share of their time (they come from above the window, not out of the air)
    'squash': 0.07,         # on the strike they sink this share of their size under their line and come back
    'pick_s': (0.15, 0.22, 0.28, 0.32, 0.35, 0.40),   # the six moments shown, seconds after the level
}


def fall_of(g):
    """How far above their line the words begin, in sizes of the letters: their foot at the window's top edge at their first size."""
    return (g.cy + 0.5 * g.size * sh.S['level_up_heading_scales'][0]) / g.size


def struck(whole, g):
    hf, hs, k = sh.S['level_up_heading_from_s'], sh.S['level_up_heading_s'], sh.LOOK['peak_share']
    a, b, c = sh.S['level_up_heading_scales']

    def moment(phase, t, form):
        m = whole(phase, t, form)
        if phase != 'in' or form != 'full' or t <= hf:
            return m
        hu = sh.clamp((t - hf) / hs)
        if hu < 1:
            m['head'] = sh.clamp(hu / PICK['fade_share'])
            if hu < k:
                f = (hu / k) ** 2                                     # it falls faster and faster: no slowing before the line
                m['scale'], m['drop'], m['rays'] = a + (b - a) * f, -fall_of(g) * (1 - f), 0.0
            else:
                v = (hu - k) / (1 - k)
                m['scale'] = b + (c - b) * sh.smooth(v)
                m['drop'] = PICK['squash'] * math.sin(math.pi * v) * (1 - v)
                m['rays'] = sh.smooth(v)                              # the rays open from the strike, not before it
        return m
    return moment


def ink_row(g, t):
    """The words as DRAWN at time t: the middle row of their ink and how much of it there is, read from the frame with the words against the
    frame without them (nothing of the state)."""
    a, _ = sh.compose(g, 'in', t, 'full')
    b, _ = sh.compose(g, 'in', t, 'full', letters=False)
    d = np.any(np.abs(a.astype(np.int16) - b.astype(np.int16)) > sh.MOVED, axis=2)
    ys = np.nonzero(d.any(axis=1))[0]
    return (None, 0, a) if not len(ys) else (float((ys[0] + ys[-1]) / 2), int(d.sum()), a)


def main():
    meas = {w: json.loads((SRC / f'{w}-clip-measures.json').read_text()) for w in ('wide', 'phoneUpright')}
    rows = []
    for w, per, size in (('wide', 4, (640, 360)), ('phoneUpright', 8, (295, 639))):
        m = meas[w]
        pics = []
        for n in range(8):
            k = m['keys'][str(n)]
            im = Image.open(SRC / f'{w}-keys' / f'{n}.png').convert('RGB').resize(size, Image.LANCZOS)
            pics.append((f"{k['at_s']:+.2f} s ({ {'before': 'the ride', 'in': 'the entrance', 'out': 'the choice', 'after': 'the ride goes on'}[k['part']] })", np.asarray(im)))
        sh.differ(pics, w)
        for i in range(0, 8, per):
            rows.append((f"{sh.SAYS[w].upper()}, the clip's whole window {m['clip'][0]}x{m['clip'][1]}, here at {size[0]}x{size[1]}: frames {i + 1} to {i + per} of eight"
                         f" (seconds after the level is earned)", pics[i:i + per]))
    # ---- the pick, on the computer's ground, at the clip's scale --------------------------------------------------
    g = sh.Ground('wide', meas['wide']['L'])
    whole = sh.moment
    x0, x1 = int(g.cx - 1.05 * g.rx), int(g.cx + 1.05 * g.rx)
    y1 = int(g.cy + 1.6 * g.size)
    cw = 420
    def cut(a):
        c = Image.fromarray(a[0:y1, x0:x1])
        return np.asarray(c.resize((cw, round(c.height * cw / c.width)), Image.LANCZOS))
    built, pick, travel = [], [], {}
    for name, into in (('built', built), ('pick', pick)):
        sh.moment = whole if name == 'built' else struck(whole, g)
        ys = []
        for k in range(1, round((sh.S['level_up_heading_from_s'] + sh.S['level_up_heading_s']) * HZ) + 4):
            y, n, _ = ink_row(g, k / HZ)
            if y is not None:
                ys.append((k, y, n))
        rest = ys[-1][1]
        steps = [abs(ys[i + 1][1] - ys[i][1]) for i in range(len(ys) - 1)]
        travel[name] = {'first_step': ys[0][0], 'first_row': ys[0][1], 'rest_row': rest, 'travel_px': round(abs(rest - ys[0][1]), 1), 'most_in_one_step_px': round(max(steps), 1),
                        'the_step_of_the_most': ys[steps.index(max(steps)) + 1][0], 'row_off_the_layout_px': round(rest - g.cy, 1)}
        for t in PICK['pick_s']:
            a, _ = sh.compose(g, 'in', round(t * HZ) / HZ, 'full')
            into.append((f'{round(t * HZ) / HZ:+.3f} s', cut(a)))
    sh.moment = whole
    least = min(sh.differ([b, p], 'the pick') for b, p in zip(built, pick))
    rows.append(('AS THE CLIP DRAWS IT (the computer, the heading\'s place, at the clip\'s scale): the words grow and fade in on their line', built))
    rows.append(('MY PICK OF ONE THING, DRAWN, no light added: the words FALL from above the window and are STRUCK on their line; the rays open from the strike', pick))
    films = []
    for p in FILMS:
        pr = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=codec_name,pix_fmt,width,height,r_frame_rate,nb_frames', '-of', 'json', str(p)],
                                       capture_output=True, text=True, check=True).stdout)['streams'][0]
        films.append({'file': p.name, 'bytes': p.stat().st_size, **pr})
        if p.stat().st_size >= sh.CAP_B:
            sh.die(f'{p.name} is {p.stat().st_size} B')
    mw, mp = meas['wide'], meas['phoneUpright']
    head = [
        f'Stills of the built page of main {sh.MAIN} (interface on), seed {sh.SEED}, the ride of la1-1 at the closer view; the paint and the stand-ins laid by sheet.py; every step of the '
        f"game's clock a frame ({HZ} a second, `sim_step_hz`). A clip: {mw['counts']['before']} steps of the ride, {mw['counts']['in']} of the entrance and the hand at rest, "
        f"{mw['counts']['out']} of the choice (`level_up_choice_s`), {mw['counts']['after']} of the ride going on = {mw['frames']} frames; then the same at a quarter of the speed, each frame shown four times.",
        'THE FILMS (MEASURED by ffprobe): ' + '; '.join(f"{f['file']}: {f['width']}x{f['height']}, {f['codec_name']}, {f['pix_fmt']}, {f['r_frame_rate']} a second, {f['nb_frames']} frames, {f['bytes']:,} B" for f in films) + '.',
        f"STAND-INS in the clip, none the game's: the three cards, their pips, the four tools, the pill; the words are the script's, in the game's typeface; no icon flies to its slot; the level's figure does not roll. "
        f"The field under the moment is the still of the step BEFORE the level (the built page draws today's Level Up screen on the level's own step, for {mw['held_steps_of_the_built_page']} steps of this ride, and that still is left out).",
        f"MEASURED on the frames: every pair of frames set side by side here differs (the least of the pick's pairs: {least:,} px). How much of the picture changes from one frame to the next (mean of 255): "
        f"the ride {mw['ride_moved_mean'][1]} computer, {mp['ride_moved_mean'][1]} phone; the first frame of the entrance {mw['seams']['in']['moved_mean']} and {mp['seams']['in']['moved_mean']}; "
        f"the first frame of the ride going on {mw['seams']['after']['moved_mean']} and {mp['seams']['after']['moved_mean']}. Sparks alive at most: {mw['sparks_most_alive']} and {mp['sparks_most_alive']} "
        f"(`level_up_sparks_most` {int(sh.S['level_up_sparks_most'])}).",
        f"THE WORDS' PLACE, read back from the DRAWN frames (computer, {g.W}x{g.H}): as the clip draws them they move {travel['built']['travel_px']} px in all, {travel['built']['most_in_one_step_px']} px at most in one step; "
        f"with the pick {travel['pick']['travel_px']} px in all, {travel['pick']['most_in_one_step_px']} px in the step before the strike (step {travel['pick']['the_step_of_the_most']}); "
        f"at rest the two stand on one row ({travel['built']['rest_row']} and {travel['pick']['rest_row']}: {abs(travel['built']['rest_row'] - travel['pick']['rest_row'])} px apart, 0 wanted); "
        f"the ink's middle is {abs(travel['built']['row_off_the_layout_px'])} px above the middle of the layout's letter box (capitals have no tail: the type's own).",
        sh.LINE,
    ]
    faults = (Path(__file__).resolve().parent / 'faults' / 'clip.txt')
    im = sh.build_sheet(f'Dusk Knight - the Level Up moment in motion: eight frames of each clip, and my pick of one thing drawn - main {sh.MAIN}', head, rows, faults.read_text().strip().split('\n') if faults.exists() else ['(faults not written yet)'])
    stem = f'Dusk Knight - Level Up clip eight frames a window and the pick drawn - main {sh.MAIN}'
    b = io.BytesIO()
    im.save(b, 'PNG', optimize=True)
    ext, data = 'png', b.getvalue()
    if len(data) > sh.CAP_B:                     # photographs of the field: over the cap as PNG, so a JPEG of high quality
        b = io.BytesIO()
        im.save(b, 'JPEG', quality=90, subsampling=0)
        ext, data = 'jpg', b.getvalue()
    if len(data) > sh.CAP_B:
        sh.die(f'the sheet is {len(data)} B')
    sh.OUT.mkdir(parents=True, exist_ok=True)
    path = sh.OUT / f'{stem} - {im.width}x{im.height}.{ext}'
    path.write_bytes(data)
    (sh.OUT / 'level-up-clip-measures.json').write_text(json.dumps({'main': sh.MAIN, 'films': films, 'words': travel, 'pick_pairs_least_px': least,
                                                                    'clips': {w: {k: v for k, v in m.items() if k != 'rows'} for w, m in meas.items()}}, indent=1) + '\n')
    print(path.name, len(data), 'B')
    print(json.dumps(travel))


if __name__ == '__main__':
    main()
