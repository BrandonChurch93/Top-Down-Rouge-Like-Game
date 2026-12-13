#!/usr/bin/env python3
"""
WILDFIRE VOLLEY'S BURST IN MOTION: THE FILMS (the lead's word of Dec 10, 2026, 10:57 PM MT, fx94: "its film at true speed
... a few seconds, the computer window, the burst alone and in a real fight, then the same at a quarter speed").
NO TAKE. No film is committed: the films go by mail, their measures into proof/hatchet-burst-film-<commit>.measures.json.

  node src/world/effects/dev/still.mjs --starter cinder_hatchets --burstfilm <T>:<N> --lays <i>:hatchetBurst,<j>:hatchetBurstWide
       --windows wide --packed public/assets --out out/work/<folder>            and the same with --bare      (the part `alone`)
  node src/world/effects/dev/still.mjs --starter cinder_hatchets --meet <M> --burstfilm <T>:<N> --fight 1 ...   and with --bare   (the part `fight`)
  python3 assets-src/fx-hatchet/burst_film.py part   --folder out/work/<folder> --part alone|fight
  python3 assets-src/fx-hatchet/burst_film.py film   --folder out/work/<folder> --part alone|fight --order true:3,quarter:1 --main <sha> --what "<words>"
  python3 assets-src/fx-hatchet/burst_film.py record --folder out/work/<folder> --main <sha>

THE STAND-IN IS THE PAGE'S (src/world/effects/dev/dev.ts): no ride of the dev page carries the evolved form. `alone`: the
rules' circle of one tick laid at the nearest living body (flashHere). `fight`: the page follows the ride's own hatchets
and lays that circle where each ended hatchet's last hit stood, as the evolved row's rule does (burstsRide); the volley is
the base row's of the first rank, not the evolved row's. The SCENE lists the circle on by its own code and the GAME'S
painter draws it. Everything below is read back from the DRAWN pictures against their twins with nothing laid.

`part` STOPS, and nothing is kept, unless on the pictures themselves: src/ of the tree is the commit that last moved it and
the pictures are younger than it; every picture on which the scene lists no circle is EQUAL PIXEL FOR PIXEL to its twin;
every picture on which it lists one differs from its twin; no pixel differs farther than FAR of a listed circle's radius
from that circle's middle (so the twins differ by the bursts and by nothing else: nobody is hurt, the ride is one); every
circle is listed on the tick it was laid and the scene's kept ticks after it (SHAPE_KEPT_S of src/scenes/level/kinds.ts
over the data's ticks a second), no more and no fewer; on the tick a burst that stands alone is laid, the middle of its
paint's box lies within ALLOW_PX of the place listed (the offset is said, 0 wanted). It then keeps the pictures WITH the
bursts as one film without loss (<folder>/<part>.mkv) and the pictures' own pixels about each burst (<part>.boxes.npz), so
that the pictures themselves can be removed (they would fill the disk).

`film` makes one film of a part at the data's ticks a second, the whole window at its own size, in the order asked (true:
each picture once; quarter: each picture four times), half a second of black between two showings; it STOPS if the film is
over CAP_B. It then reads the made film back and says how far its pixels about each burst stand from the pictures' own.

No number of the game is typed here: the ticks a second are the data's by name, the kept time the scene's file's.
"""
import argparse
import json
import math
import re
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE.parent / 'fx-stone'))
sys.path.insert(0, str(HERE.parent / 'fx-pyre'))   # last, so `sheet` is fx-pyre's
import sheet as S  # noqa: E402
import stone_reads_sheet as R  # noqa: E402

WINDOW = 'wide'
SEEN = 9          # a pixel is the paint's where a channel of it is this far from the twin's (of 255): burst_sheet.py's own
ALLOW_PX = 2.0    # burst_sheet.py's own allowance for the middle of the paint's box
FAR = 1.5         # no pixel may differ farther than this share of a listed circle's radius from its middle (the leaf's reach is 1.03 and 1.00)
ALONE = 3.5       # a burst stands alone on a picture where no other listed circle's middle lies nearer than this share of the two radii's sum
SLOW = 4          # a quarter of the speed: each picture four times
GAP_S = 0.5       # black between two showings
CAP_B = 3_000_000
MAIL = Path('/tmp/gs/mail')


def facts(folder, part, bare):
    return json.loads((ROOT / folder / f'burstfilm-{part}-{WINDOW}{"-bare" if bare else ""}.json').read_text())


def kept_ticks(hz):
    src = (ROOT / 'src/scenes/level/kinds.ts').read_text()
    m = re.search(r'export const SHAPE_KEPT_S\s*=\s*([0-9.]+)', src)
    if not m:
        S.die('SHAPE_KEPT_S is not found in src/scenes/level/kinds.ts')
    return round(float(m.group(1)) * hz)


def tree():
    commit = R.git('log', '-1', '--format=%H', '--', 'src').stdout.strip()
    if R.git('diff', '--quiet', commit, '--', 'src').returncode != 0:
        S.die('src/ of the tree is not the commit that last moved it: commit first, then the pictures')
    return commit, int(R.git('show', '-s', '--format=%ct', commit).stdout.strip())


def part(a):
    commit, born = tree()
    jw, jb = facts(a.folder, a.part, False), facts(a.folder, a.part, True)
    if jw['bare'] or not jb['bare'] or len(jw['stills']) != len(jb['stills']) or jw['from'] != jb['from']:
        S.die('the two rides are not a pair')
    hz, W, H = jw['hz'], jw['width'], jw['height']
    kept = kept_ticks(hz)
    out = ROOT / a.folder / f'{a.part}.mkv'
    enc = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(hz), '-i', '-',
                            '-c:v', 'libx264rgb', '-preset', 'veryfast', '-qp', '0', '-pix_fmt', 'rgb24', str(out)], stdin=subprocess.PIPE)
    yy, xx = np.mgrid[0:H, 0:W]
    boxes, said, births, by_birth = {}, [], {}, {}
    differing, equal, offsets, reach, alone_seen = 0, 0, [], [], 0
    for sw, sb in zip(jw['stills'], jb['stills']):
        if sw['tick'] != sb['tick']:
            S.die('the two rides are not on one tick')
        pw, pb = ROOT / sw['file'], ROOT / sb['file']
        if pw.stat().st_mtime < born or pb.stat().st_mtime < born:
            S.die(f'{sw["file"]} is older than the commit that last moved src/')
        w = np.asarray(Image.open(pw).convert('RGB'))
        b = np.asarray(Image.open(pb).convert('RGB'))
        if w.shape != (H, W, 3) or b.shape != w.shape:
            S.die(f'{sw["file"]}: not {W}x{H}')
        enc.stdin.write(w.tobytes())
        d = np.abs(w.astype(np.int16) - b.astype(np.int16)).max(axis=2)
        px = int((d > 0).sum())
        k = sw['rider']['pxPerL']
        circles = [{'x': c['px'], 'y': c['py'], 'r': c['sizeL'] * k, 'age': sw['tick'] - c['endAt'] if 'endAt' in c else 0} for c in sw['circles']]
        if sb['circles']:
            S.die(f'the twin lists a circle at tick {sb["tick"]}')
        if not circles:
            if px:
                S.die(f'tick {sw["tick"]}: no circle is listed and {px} px differ from the twin')
            equal += 1
            continue
        if not px:
            S.die(f'tick {sw["tick"]}: a circle is listed and the picture is equal to its twin')
        differing += 1
        near = np.zeros((H, W), bool)
        for c in circles:
            near |= (xx - c['x']) ** 2 + (yy - c['y']) ** 2 <= (FAR * c['r']) ** 2
        stray = int(((d > 0) & ~near).sum())
        if stray:
            S.die(f'tick {sw["tick"]}: {stray} px differ farther than {FAR} radii from every listed circle')
        for c in circles:
            birth = sw['tick'] - c['age']
            by_birth.setdefault(birth, {}).setdefault(c['age'], 0)
            by_birth[birth][c['age']] += 1
            lone = all(o is c or math.hypot(o['x'] - c['x'], o['y'] - c['y']) >= ALONE * (o['r'] + c['r']) / 2 for o in circles)
            if not lone:
                continue
            x0, y0 = max(0, int(c['x'] - FAR * c['r'])), max(0, int(c['y'] - FAR * c['r']))
            x1, y1 = min(W, int(c['x'] + FAR * c['r']) + 1), min(H, int(c['y'] + FAR * c['r']) + 1)
            m = d[y0:y1, x0:x1] >= SEEN
            if m.any():
                ys, xs = np.nonzero(m)
                reach.append(float(np.hypot(xs + x0 + 0.5 - c['x'], ys + y0 + 0.5 - c['y']).max() / c['r']))
                if c['age'] == 0:
                    alone_seen += 1
                    ox, oy = (xs.min() + xs.max() + 1) / 2 + x0 - c['x'], (ys.min() + ys.max() + 1) / 2 + y0 - c['y']
                    if abs(ox) > ALLOW_PX or abs(oy) > ALLOW_PX:
                        S.die(f'tick {sw["tick"]}: the middle of the paint lies {ox:.1f}, {oy:.1f} px from the place listed')
                    offsets.append((round(float(ox), 2), round(float(oy), 2)))
            boxes[f'{sw["i"]}_{len([q for q in boxes if q.startswith(str(sw["i"]) + "_")])}'] = np.concatenate([np.array([x0, y0, x1, y1], np.int32), w[y0:y1, x0:x1].astype(np.int32).ravel()])
    enc.stdin.close()
    if enc.wait() != 0:
        out.unlink(missing_ok=True)
        S.die('ffmpeg (the film without loss) failed')
    first, last = jw['stills'][0]['tick'], jw['stills'][-1]['tick']
    whole = 0
    for birth, ages in sorted(by_birth.items()):
        if birth < first or birth + kept + 1 > last:
            continue   # a burst the film does not hold whole
        n = ages.get(0, 0)
        if any(ages.get(age, 0) != n for age in range(kept + 1)) or ages.get(kept + 1, 0):
            S.die(f'the bursts laid at tick {birth} are not listed on that tick and the {kept} after it alone: {ages}')
        whole += n
    laid = sum(ages.get(0, 0) for ages in by_birth.values())
    measures = {'part': a.part, 'window': WINDOW, 'width': W, 'height': H, 'commit': commit, 'made': R.made_when(commit), 'seed': jw['seed'], 'by': jw['by'],
                'ticks': [first, last], 'pictures': len(jw['stills']), 'ticksASecond': hz,
                'picturesWithACircleListedThatDifferFromTheTwin': differing, 'picturesWithNoneListedEqualPixelForPixel': equal,
                'pxDifferingFartherThanFarRadiiFromEveryCircle': 0, 'far': FAR,
                'burstsLaidInTheFilm': laid, 'burstsHeldWhole': whole, 'ticksEachIsListed': kept + 1,
                'burstsReadAlone': alone_seen, 'offsetsPxOfThePaintsMiddleOnTheTickLaid_0Wanted': offsets,
                'farthestPaintOverTheCirclesRadius': [round(min(reach), 3), round(max(reach), 3)] if reach else None,
                'lays': [{'tick': x['tick'], 'what': x['what']} for x in jw['lays']],
                'fight': None if not jw['fight'] else {'area': jw['fight']['area'], 'hitsOfHatchetsThrownAndEndedOnOneStepNotFollowed': jw['fight']['missed'],
                                                       'burstsThePageLaid': len(jw['fight']['laid']), 'ofThemOnAHitOfThatStep': sum(1 for x in jw['fight']['laid'] if x['onItsLastHit']),
                                                       'ofThemWholeInTheView': sum(1 for x in jw['fight']['laid'] if x['inView']), 'ticks': [x['tick'] for x in jw['fight']['laid']]},
                'bodiesListedLeastAndMost': [min(s['bodies'] for s in jw['stills']), max(s['bodies'] for s in jw['stills'])]}
    (ROOT / a.folder / f'{a.part}.measures.json').write_text(json.dumps(measures, indent=1) + '\n')
    np.savez_compressed(ROOT / a.folder / f'{a.part}.boxes.npz', **boxes)
    print(json.dumps({k: v for k, v in measures.items() if k not in ('by', 'offsetsPxOfThePaintsMiddleOnTheTickLaid_0Wanted')}), flush=True)
    print('offsets', offsets[:12], f'kept without loss: {out} {out.stat().st_size} B', flush=True)


def film(a):
    m = json.loads((ROOT / a.folder / f'{a.part}.measures.json').read_text())
    commit, _ = tree()
    if m['commit'] != commit:
        S.die('the part is of another commit')
    W, H, hz, n = m['width'], m['height'], m['ticksASecond'], m['pictures']
    raw = ROOT / a.folder / f'{a.part}.mkv'
    order = [(w.split(':')[0], int(w.split(':')[1])) for w in a.order.split(',')]
    gap = round(GAP_S * hz)
    shows = [(speed, 1 if speed == 'true' else SLOW) for speed, times in order for _ in range(times)]
    total = sum(n * rep for _, rep in shows) + gap * (len(shows) - 1)
    seconds = total / hz

    def feed(to):
        black = bytes(W * H * 3)
        for no, (_, rep) in enumerate(shows):
            if no:
                for _ in range(gap):
                    to.write(black)
            dec = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-i', str(raw), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
            for _ in range(n):
                buf = dec.stdout.read(W * H * 3)
                if len(buf) < W * H * 3:
                    S.die('the film without loss is shorter than its part')
                for _ in range(rep):
                    to.write(buf)
            dec.stdout.close()
            dec.wait()

    words = ', then '.join(f'{"true speed" if speed == "true" else "a quarter of the speed"}{"" if times == 1 else f" {times} times"}' for speed, times in order)
    MAIL.mkdir(parents=True, exist_ok=True)
    out = MAIL / f'Dusk Knight - Wildfire Volley\'s burst {a.what}, {words}, a stand-in on the dev page, the computer, {commit[:8]} - main {a.main[:8]} - {W}x{H}.mp4'
    rate = int((CAP_B - 120_000) * 8 / seconds / 1000)
    common = ['-c:v', 'libx264', '-preset', 'veryslow', '-b:v', f'{rate}k', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
              '-vf', 'scale=out_color_matrix=bt709', '-movflags', '+faststart', '-an',
              # one strength for every picture (kick_built_film.py's finding: by the encoder's own leaning the pictures said four times took most of the bytes)
              '-x264-params', 'qcomp=1.0']
    for no in ('1', '2'):
        enc = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(hz), '-i', '-', *common,
                                '-pass', no, '-passlogfile', f'/tmp/gs/bf_pass_{a.part}', *(['-f', 'null', '/dev/null'] if no == '1' else [str(out)])], stdin=subprocess.PIPE)
        feed(enc.stdin)
        enc.stdin.close()
        if enc.wait() != 0:
            S.die(f'ffmpeg pass {no} failed')
    size = out.stat().st_size
    if size > CAP_B:
        out.unlink()
        S.die(f'the film is {size} B, over {CAP_B}')
    # THE FILM READ BACK: its pixels about each burst that stands alone against the pictures' own (mean of the three colours, of 255), by speed
    boxes = np.load(ROOT / a.folder / f'{a.part}.boxes.npz')
    by_i = {}
    for key in boxes.files:
        by_i.setdefault(int(key.split('_')[0]), []).append(boxes[key])
    want, at = {}, 0
    for no, (speed, rep) in enumerate(shows):
        if no:
            at += gap
        for i in by_i:
            want[at + i * rep + rep - 1] = (speed, i)
        at += n * rep
    dec = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-i', str(out), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    soft, read = {}, 0
    while True:
        buf = dec.stdout.read(W * H * 3)
        if len(buf) < W * H * 3:
            break
        if read in want:
            speed, i = want[read]
            fr = np.frombuffer(buf, np.uint8).reshape(H, W, 3)
            for box in by_i[i]:
                x0, y0, x1, y1 = (int(v) for v in box[:4])
                soft.setdefault(speed, []).append(float(np.abs(fr[y0:y1, x0:x1].astype(np.int32) - box[4:].reshape(y1 - y0, x1 - x0, 3)).mean()))
        read += 1
    dec.stdout.close()
    dec.wait()
    if read != total:
        out.unlink()
        S.die(f'the film read back holds {read} pictures, {total} were made')
    said = {'name': out.name, 'bytes': size, 'seconds': round(seconds, 2), 'pictures': total, 'picturesASecond': hz, 'kbitASecondAsked': rate, 'part': a.part,
            'order': words, 'blackBetweenTwoShowingsS': GAP_S,
            'itsPxAboutEachBurstAloneAgainstThePicturesOwn_meanOf255': {speed: {'boxes': len(v), 'mean': round(sum(v) / len(v), 2), 'worst': round(max(v), 2)} for speed, v in soft.items()}}
    (ROOT / a.folder / f'film-{a.part}-{"-".join(f"{s}{t}" for s, t in order)}.json').write_text(json.dumps(said, indent=1) + '\n')
    print(json.dumps(said), flush=True)


def strip(a):
    """Eight ticks in a row, cut at the window's own pixels from the part WITHOUT LOSS (not from the film), four in a line.
    PROVEN before it is written: no two tiles are equal pixel for pixel; every tile of a tick with a circle listed holds
    pixels of the paint (the part's own boxes), every other tile holds none."""
    m = json.loads((ROOT / a.folder / f'{a.part}.measures.json').read_text())
    commit, _ = tree()
    if m['commit'] != commit:
        S.die('the part is of another commit')
    W, H, n = m['width'], m['height'], m['pictures']
    first, count = int(a.first), 8
    x, y, w, h = (int(v) for v in a.cut.split(','))
    if first < 0 or first + count > n or x < 0 or y < 0 or x + w > W or y + h > H:
        S.die('the strip lies outside the part')
    boxes = np.load(ROOT / a.folder / f'{a.part}.boxes.npz')
    listed = {}
    for key in boxes.files:
        i = int(key.split('_')[0])
        x0, y0, x1, y1 = (int(v) for v in boxes[key][:4])
        if x0 < x + w and x1 > x and y0 < y + h and y1 > y:
            listed[i] = listed.get(i, 0) + 1
    dec = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-i', str(ROOT / a.folder / f'{a.part}.mkv'), '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    tiles = []
    for i in range(first + count):
        buf = dec.stdout.read(W * H * 3)
        if len(buf) < W * H * 3:
            S.die('the film without loss is shorter than its part')
        if i >= first:
            tiles.append(np.frombuffer(buf, np.uint8).reshape(H, W, 3)[y:y + h, x:x + w].copy())
    dec.kill()
    dec.wait()
    differ = []
    for i in range(count):
        for j in range(i + 1, count):
            px = int(np.any(tiles[i] != tiles[j], axis=2).sum())
            if px == 0:
                S.die(f'tiles {first + i} and {first + j} are equal pixel for pixel')
            if j == i + 1:
                differ.append(px)
    gap = 4
    sheet = Image.new('RGB', (4 * w + 3 * gap, 2 * h + gap), (40, 40, 40))
    for i, t in enumerate(tiles):
        sheet.paste(Image.fromarray(t), ((i % 4) * (w + gap), (i // 4) * (h + gap)))
    ticks = [m['ticks'][0] + first, m['ticks'][0] + first + count - 1]
    name = f'Dusk Knight - Wildfire Volley\'s burst {a.what}, eight ticks in a row from the left above, a stand-in on the dev page, the computer, {commit[:8]} - main {a.main[:8]} - {sheet.width}x{sheet.height}.png'
    out = HERE / 'proof' / name
    if out.exists():
        S.die(f'{out.name} stands: a sheet already made is not made again')
    sheet.save(out, optimize=True)
    size = out.stat().st_size
    if size > CAP_B:
        out.unlink()
        S.die(f'the strip is {size} B, over {CAP_B}')
    said = {'name': name, 'bytes': size, 'part': a.part, 'ticks': ticks, 'cutOfTheWindow_xywh': [x, y, w, h], 'ownPixels': True, 'from': 'the part without loss, not the film',
            'tilesWithACircleListedInTheCut': [m['ticks'][0] + i for i in range(first, first + count) if i in listed],
            'noTwoTilesEqualPixelForPixel': True, 'pxDifferingBetweenATileAndTheNext': differ}
    (ROOT / a.folder / f'strip-{a.part}-{ticks[0]}.json').write_text(json.dumps(said, indent=1) + '\n')
    print(json.dumps(said), flush=True)


def record(a):
    commit, _ = tree()
    out = HERE / 'proof' / f'hatchet-burst-film-{commit[:8]}.measures.json'
    if out.exists():
        S.die(f'{out.name} stands: a record is never written over')
    parts = [json.loads(p.read_text()) for p in sorted((ROOT / a.folder).glob('*.measures.json'))]
    films = [json.loads(p.read_text()) for p in sorted((ROOT / a.folder).glob('film-*.json'))]
    if any(p['commit'] != commit for p in parts) or not parts or not films:
        S.die('the parts are not of this commit, or none is made')
    strips = [json.loads(p.read_text()) for p in sorted((ROOT / a.folder).glob('strip-*.json'))]
    out.write_text(json.dumps({'main': a.main, 'commit': commit, 'made': R.made_when(commit), 'seenFrom': SEEN, 'allowPx': ALLOW_PX,
                               'filmsNotCommitted': films, 'strips': strips, 'parts': parts}, indent=1) + '\n')
    print(out, flush=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('stage', choices=('part', 'film', 'strip', 'record'))
    ap.add_argument('--first')
    ap.add_argument('--cut')
    ap.add_argument('--folder', required=True)
    ap.add_argument('--part')
    ap.add_argument('--order', default='true:1')
    ap.add_argument('--main')
    ap.add_argument('--what', default='')
    a = ap.parse_args()
    {'part': part, 'film': film, 'strip': strip, 'record': record}[a.stage](a)


if __name__ == '__main__':
    main()
