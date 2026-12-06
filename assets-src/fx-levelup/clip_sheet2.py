#!/usr/bin/env python3
"""The sheet of the SECOND pair of Level Up films (the stronger moment, strong.py) beside the first pair: the same eight frames of each window's
film, the ring's first steps and the strike at the films' own size, and the numbers. Every picture on it is decoded from the FILMS themselves
(what is sent), not from the frames they were cut from. It PROVES the frames set side by side differ (and says which of the eight do not, and
why), and reads the ring's place and width and the words' place back from the DRAWN pictures before it saves.

  DK_STILLS=<folder of clip_stills.mjs> DK_MAIN=<short sha> python3 -u assets-src/fx-levelup/clip_sheet2.py <first clip.py output> <second clip.py output> \
      <first film, computer> <first film, phone> <second film, computer> <second film, phone>
"""
import io
import json
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parent))
import sheet as sh  # noqa: E402
import strong as strong_look  # noqa: E402

SRC = {'first': Path(sys.argv[1]), 'second': Path(sys.argv[2])}
FILMS = {'first': {'wide': Path(sys.argv[3]), 'phoneUpright': Path(sys.argv[4])}, 'second': {'wide': Path(sys.argv[5]), 'phoneUpright': Path(sys.argv[6])}}
HZ = sh.SETTINGS['sim_step_hz']['value']
FILM_MOVED = 24      # a pixel of a FILM counts as different where a channel differs by more than this of 255 (the films are H.264: under it is the coder's grain)
SAME_MOST = 0.002    # two film frames count as one picture where less than this share of their pixels differs so
NAMES = {'first': 'THE FIRST PAIR (12:49 AM)', 'second': 'THE SECOND PAIR, the stronger moment'}


def frames(film, idxs):
    """Frames of a film by their numbers (0 the first), decoded by ffmpeg, as arrays."""
    idxs = sorted(set(idxs))
    with tempfile.TemporaryDirectory() as d:
        sel = '+'.join(f'eq(n\\,{i})' for i in idxs)
        subprocess.run(['ffmpeg', '-v', 'error', '-i', str(film), '-vf', f"select='{sel}'", '-vsync', '0', '-frames:v', str(len(idxs)), f'{d}/%03d.png'], check=True)
        return {i: np.asarray(Image.open(f'{d}/{n + 1:03d}.png').convert('RGB')) for n, i in enumerate(idxs)}


def lum(a):
    return a[..., 0] * 0.2126 + a[..., 1] * 0.7152 + a[..., 2] * 0.0722


def differing(a, b, rows):
    return float(np.any(np.abs(a[:rows].astype(np.int16) - b[:rows].astype(np.int16)) > FILM_MOVED, axis=2).mean())


def ring_read(fr, before, kx, ky, reach):
    """The ring as DRAWN on a film frame: the mean lift of the light over the frame before the level, ring by ring round the knight; its crest's
    radius, its whole width at half of its crest (over the level the far rings stand at), and the light on the crest itself."""
    h, w = fr.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    r = np.hypot(xx + 0.5 - kx, yy + 0.5 - ky)
    d = lum(fr.astype(np.float32)) - lum(before.astype(np.float32))
    n = int(reach)
    idx = np.clip(r.astype(int), 0, n)
    s = np.bincount(idx.ravel(), d.ravel(), n + 1)[:n] / np.maximum(1, np.bincount(idx.ravel(), None, n + 1)[:n])
    base = float(np.median(s[int(n * 0.8):]))
    s = s - base
    p = int(np.argmax(s))
    half = s[p] / 2
    lo = p
    while lo > 0 and s[lo - 1] > half:
        lo -= 1
    hi = p
    while hi < n - 1 and s[hi + 1] > half:
        hi += 1
    on = (idx == p)
    return {'radius_px': p, 'width_px': hi - lo + 1, 'lift': round(float(s[p]), 1), 'crest_light': round(float(np.median(lum(fr.astype(np.float32))[on])), 1),
            'light_added': round(float(s[lo:hi + 1].sum()), 0)}


def ink_row(g, t):
    a, _ = sh.compose(g, 'in', t, 'full')
    b, _ = sh.compose(g, 'in', t, 'full', letters=False)
    d = np.any(np.abs(a.astype(np.int16) - b.astype(np.int16)) > sh.MOVED, axis=2)
    ys = np.nonzero(d.any(axis=1))[0]
    return (None, 0) if not len(ys) else (float((ys[0] + ys[-1]) / 2), int(d.sum()))


def words(g):
    ys = []
    for k in range(1, round((sh.S['level_up_heading_from_s'] + sh.S['level_up_heading_s']) * HZ) + 4):
        y, n = ink_row(g, k / HZ)
        if y is not None:
            ys.append((k, y, n))
    rest = ys[-1][1]
    steps = [abs(ys[i + 1][1] - ys[i][1]) for i in range(len(ys) - 1)]
    return {'first_step': ys[0][0], 'first_row': ys[0][1], 'rest_row': rest, 'travel_px': round(abs(rest - ys[0][1]), 1), 'most_in_one_step_px': round(max(steps), 1),
            'the_step_of_the_most': ys[steps.index(max(steps)) + 1][0]}


def main():
    meas = {p: {w: json.loads((SRC[p] / f'{w}-clip-measures.json').read_text()) for w in ('wide', 'phoneUpright')} for p in SRC}
    strike = strong_look.strike_s(sh)
    first_in = meas['second']['wide']['counts']['before'] - 1          # the film's frame of the level's own step (0 s)
    ring_frames = [first_in + k for k in range(0, 7)]
    k0 = int(np.ceil(strike * HZ - 1e-9))                               # the first step at or after the strike: the sparks' own
    strike_frames = [first_in + k0 + d for d in (-2, -1, 0, 1, 3, 6)]
    rows, out = [], {'main': sh.MAIN, 'film_moved_over': FILM_MOVED, 'strike_s': strike, 'strike_step': k0, 'windows': {}}
    got = {}
    for w, per, size in (('wide', 4, (640, 360)), ('phoneUpright', 8, (295, 639))):
        m = meas['second'][w]
        keys = [m['keys'][str(n)] for n in range(8)]
        if [k['frame'] for k in keys] != [meas['first'][w]['keys'][str(n)]['frame'] for n in range(8)]:
            sh.die(f'{w}: the eight frames of the two pairs are not the same eight')
        want = [k['frame'] for k in keys] + ring_frames + strike_frames
        got[w] = {p: frames(FILMS[p][w], want) for p in FILMS}
        rowsof = got[w]['second'][keys[0]['frame']].shape[0] - m['caption_px'] * 2      # the picture above the caption line (the captions differ by their words)
        pics = {p: [] for p in FILMS}
        same, share = [], []
        for n, k in enumerate(keys):
            # the proof is made on the frames the films were cut from (PNG, nothing lost), above the caption line; the films' own grain would hide it
            a, b = (np.asarray(Image.open(SRC[p] / f'{w}-keys' / f'{n}.png').convert('RGB')) for p in ('first', 'second'))
            sdiff = int(np.any(a[:rowsof] != b[:rowsof], axis=2).sum())
            share.append(sdiff)
            if sdiff == 0:
                same.append(n + 1)
            sdiff = 0.0 if sdiff == 0 else 1.0
            for p in FILMS:
                im = Image.fromarray(got[w][p][k['frame']]).resize(size, Image.LANCZOS)
                pics[p].append((f"{n + 1}: {k['at_s']:+.2f} s ({ {'before': 'the ride', 'in': 'the entrance', 'out': 'the choice', 'after': 'the ride goes on'}[k['part']] })"
                                + (' THE SAME PICTURE in both' if sdiff < SAME_MOST else ''), np.asarray(im)))
        out['windows'][w] = {'pixels_differing_frame_by_frame_before_the_coder': share, 'the_same_in_both': same}
        if not [n for n in range(1, 9) if n not in same]:
            sh.die(f'{w}: no frame of the second film differs from the first')
        for i in range(0, 8, per):
            for p in ('first', 'second'):
                sh.differ(pics[p][i:i + per], w)
                rows.append((f"{NAMES[p]}, {sh.SAYS[w]}, the film's whole window {m['clip'][0]}x{m['clip'][1]}, here at {size[0]}x{size[1]}: frames {i + 1} to {i + per} of eight", pics[p][i:i + per]))
    # ---- the ring's first steps and the strike, at the films' own size (the computer) -----------------------------
    g = sh.Ground('wide', meas['second']['wide']['L'])
    cw, ch = meas['second']['wide']['clip']
    f = cw / g.W
    kx, ky = g.knight[0] * f, g.knight[1] * f
    box = 150
    x0, y0 = int(min(max(kx - box, 0), cw - 2 * box)), int(min(max(ky - box, 0), ch - 2 * box))
    rings = {}
    for p in FILMS:
        fr = got['wide'][p]
        rings[p] = [ring_read(fr[i], fr[first_in], kx, ky, min(cw, ch) * 0.45) for i in ring_frames[1:6]]
        rows.append((f"{NAMES[p]}: THE RING'S FIRST STEPS at the knight, the computer's film at its own size (the step of the level, then steps 1 to 6)",
                     [(f'step {k}', fr[i][y0:y0 + 2 * box, x0:x0 + 2 * box]) for k, i in enumerate(ring_frames)]))
    hx0, hx1 = int((g.cx - 1.05 * g.rx) * f), int((g.cx + 1.05 * g.rx) * f)
    hy1 = int((g.cy + 1.9 * g.size) * f)
    for p in FILMS:
        fr = got['wide'][p]
        rows.append((f"{NAMES[p]}: THE STRIKE at the words' place, the computer's film at its own size (steps {', '.join(str(i - first_in) for i in strike_frames)} after the level; the strike falls at {strike:.2f} s and step {k0} is the first to show it)",
                     [(f'step {i - first_in}', fr[i][0:hy1, hx0:hx1]) for i in strike_frames]))
    for k in range(len(ring_frames)):
        a, b = got['wide']['first'][ring_frames[k]], got['wide']['second'][ring_frames[k]]
        if k and differing(a[y0:y0 + 2 * box, x0:x0 + 2 * box], b[y0:y0 + 2 * box, x0:x0 + 2 * box], 2 * box) < SAME_MOST:
            sh.die(f'the ring of step {k} is the same picture in both films')
    for i in strike_frames[2:]:
        a, b = got['wide']['first'][i][0:hy1, hx0:hx1], got['wide']['second'][i][0:hy1, hx0:hx1]
        if differing(a, b, hy1) < SAME_MOST:
            sh.die(f'the strike of frame {i} is the same picture in both films')
    # the brightest thing of the window on the first steps: the light on the ring's crest against the brightest of the rest of the frame
    fr = got['wide']['second']
    bright = []
    for n, i in enumerate(ring_frames[1:6]):
        L = lum(fr[i].astype(np.float32))[:ch - meas['second']['wide']['caption_px'] * 2]
        yy, xx = np.mgrid[0:L.shape[0], 0:L.shape[1]]
        far = np.hypot(xx + 0.5 - kx, yy + 0.5 - ky) > rings['second'][n]['radius_px'] + 3 * rings['second'][n]['width_px']
        field = far & (yy > 0.09 * ch)                                  # under the top strip of the interface
        bright.append({'step': n + 1, 'ring_crest': rings['second'][n]['crest_light'], 'first_pair_crest': rings['first'][n]['crest_light'], 'field_mean': round(float(L[field].mean()), 1), 'field_p999': round(float(np.percentile(L[field], 99.9)), 1),
                       'interface_strip_p999': round(float(np.percentile(L[far & (yy <= 0.09 * ch)], 99.9)), 1)})
    # the words' place, read from the drawn frames of the window itself (letters on against letters off)
    travel = {'first': words(g)}
    handle = strong_look.apply(sh, HZ)
    handle.g = g
    g.sparks = sh.deal_sparks(g)
    travel['second'] = words(g)
    handle.undo()
    apart = abs(travel['first']['rest_row'] - travel['second']['rest_row'])
    films = []
    for p in FILMS:
        for w in FILMS[p]:
            path = FILMS[p][w]
            pr = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=codec_name,pix_fmt,width,height,r_frame_rate,nb_frames', '-of', 'json', str(path)],
                                           capture_output=True, text=True, check=True).stdout)['streams'][0]
            films.append({'pair': p, 'file': path.name, 'bytes': path.stat().st_size, **pr})
            if path.stat().st_size >= sh.CAP_B:
                sh.die(f'{path.name} is {path.stat().st_size} B')
    mw, mp = meas['second']['wide'], meas['second']['phoneUpright']
    r1, r2 = rings['first'], rings['second']
    sw, sp = out['windows']['wide'], out['windows']['phoneUpright']
    head = [
        f"Every picture here is decoded from the four FILMS themselves. Stills of the built page of main {sh.MAIN} (interface on), seed {sh.SEED}, the ride of la1-1 at the closer view; the paint and the "
        f"stand-ins laid by sheet.py, the stronger moment by strong.py over it; every step of the game's clock a frame ({HZ} a second, `sim_step_hz`); {mw['frames']} frames at true speed, then the same at a quarter.",
        'THE SECOND FILMS (MEASURED by ffprobe): ' + '; '.join(f"{x['file']}: {x['width']}x{x['height']}, {x['codec_name']}, {x['pix_fmt']}, {x['r_frame_rate']} a second, {x['nb_frames']} frames, {x['bytes']:,} B" for x in films if x['pair'] == 'second') + '.',
        "WHAT IS STRONGER, inside addendum 037 (its sizes and times stand; one soft gold pulse; never the whole screen, never white): (1) the words FALL from above the window and are STRUCK on their line "
        f"at {strike:.2f} s, by the plan's three sizes; the rays open from the strike; the one sweep runs across the letters from the strike. (2) The ring is born at the knight as a broad gold band and thins as "
        "it runs out; the field darkens slowly at first and is at its dark on the setting's own time. (3) The sparks are all struck at the strike, on the letters' foot, fly up and out as streaks and fall, in front of the words.",
        "STAND-INS in the films, none the game's: the three cards, their pips, the four tools, the pill; the words are the script's, in the game's typeface; no icon flies to its slot; the level's figure does "
        f"not roll. The field under the moment is the still of the step BEFORE the level (the built page draws today's Level Up screen on the level's own step, for {mw['held_steps_of_the_built_page']} steps of this ride; left out).",
        f"MEASURED on the eight frames as they went to the coder (PNG, pixel for pixel, above the caption line): the second film differs from the first in frames "
        f"{', '.join(str(n) for n in range(1, 9) if n not in sw['the_same_in_both'])} on the computer and {', '.join(str(n) for n in range(1, 9) if n not in sp['the_same_in_both'])} on the phone; frames "
        f"{', '.join(str(n) for n in sw['the_same_in_both'])} (computer) and {', '.join(str(n) for n in sp['the_same_in_both'])} (phone) are one picture in both above the caption, as they should be: the ride, the hand at rest and the choice are not touched.",
        f"THE RING, read back from the computer's film (its crest's radius and its whole width at half of its crest, px of the {cw}x{ch} film), steps 1 to 5: first pair "
        + ', '.join(f"{a['radius_px']} r / {a['width_px']} wide" for a in r1) + '; second pair ' + ', '.join(f"{a['radius_px']} r / {a['width_px']} wide" for a in r2)
        + f". The light it adds across its width (its lift over the frame before, summed over the band) is {min(b['light_added'] / max(1, a['light_added']) for a, b in zip(r1, r2)):.1f} to "
        f"{max(b['light_added'] / max(1, a['light_added']) for a, b in zip(r1, r2)):.1f} times the first pair's on those steps. The light on its crest (of 255) against the field outside it, second pair: "
        + '; '.join(f"step {b['step']}: ring {b['ring_crest']} (first pair {b['first_pair_crest']}), the field's mean {b['field_mean']}, its brightest thousandth {b['field_p999']}, the top strip's {b['interface_strip_p999']}" for b in bright)
        + ". The paint goes no paler than the pennant's bone colour (never white), so the field's palest stones and the interface's white figures stay brighter than the ring: it is the brightest PAINTED thing, not the brightest pixel.",
        f"THE WORDS' PLACE, read back from the DRAWN frames (computer, {g.W}x{g.H}, letters on against letters off): first pair they move {travel['first']['travel_px']} px in all, "
        f"{travel['first']['most_in_one_step_px']} px at most in one step; second pair {travel['second']['travel_px']} px in all, {travel['second']['most_in_one_step_px']} px in the step before the strike "
        f"(step {travel['second']['the_step_of_the_most']}); at rest the two stand {apart} px apart (0 wanted). Sparks alive at most: {mw['sparks_most_alive']} and {mp['sparks_most_alive']} "
        f"(`level_up_sparks_most` {int(sh.S['level_up_sparks_most'])}).",
        "THE STROKE CAUGHT ON THE STEP OF THE LEVEL (it hangs behind the cards on the phone): not the paint's. The rules stop on that step and the scene (src/scenes/level/model.ts) goes on drawing the "
        "rules' short show of the stroke, which the stopped clock never ends. MY PICK: the scene builder lets such a show run out on the scene's own clock while the hand is open.",
        sh.LINE,
    ]
    faults = (Path(__file__).resolve().parent / 'faults' / 'clip2.txt')
    im = sh.build_sheet(f'Dusk Knight - the Level Up moment, the stronger second pair of films beside the first: the same eight frames, the ring and the strike - main {sh.MAIN}', head, rows,
                        faults.read_text().strip().split('\n') if faults.exists() else ['(faults not written yet)'])
    stem = f'Dusk Knight - Level Up clip the stronger second pair beside the first, eight frames a window - main {sh.MAIN}'
    data, ext = None, None
    for q in (90, 84, 78, 72):
        b = io.BytesIO()
        im.save(b, 'JPEG', quality=q, subsampling=0)
        ext, data = 'jpg', b.getvalue()
        if len(data) <= sh.CAP_B:
            break
    if len(data) > sh.CAP_B:
        sh.die(f'the sheet is {len(data)} B')
    sh.OUT.mkdir(parents=True, exist_ok=True)
    path = sh.OUT / f'{stem} - {im.width}x{im.height}.{ext}'
    path.write_bytes(data)
    out.update({'films': films, 'ring': rings, 'bright': bright, 'words': travel, 'words_apart_at_rest_px': apart,
                'clips': {w: {k: v for k, v in m.items() if k != 'rows'} for w, m in meas['second'].items()}})
    (sh.OUT / 'level-up-clip2-measures.json').write_text(json.dumps(out, indent=1) + '\n')
    print(path.name, len(data), 'B')
    print(json.dumps({'ring': rings, 'bright': bright, 'words': travel, 'apart': apart, 'windows': out['windows']}))


if __name__ == '__main__':
    main()
