#!/usr/bin/env python3
"""THE GAME BESIDE THE PLAN'S PICTURES: THE THUNDER BELL BESIDE APPROVED FX5-1, THE RUNE STONES BESIDE WE3-4
(Dec 10, 2026; the lead's fx73: "the leaves beside approved FX5-1 and WE3-4").

WHAT THE TWO PICTURES ARE: FX5-1 is approved (references/approved/). WE3-4 is NOT approved: it is the fourth
quarter of a draft sheet of round 3 (references/drafts/round-3/clean/), the plan's picture of the weapon; the
leaf says so. Each is read from main by its path, one file, and named by its sha256.

  python3 assets-src/fx-stone/beside_sheets.py bell|stones --of <folder of motion_strips.py stills> --main <sha>
      --picture <the file read from main> [--look] [--faults ...]

The game's side is the strips' own stills (motion_strips.py: one head, each tick drawn as the game draws it and
once more with the weapon's shape painted by nothing). PROVED before a leaf is written (the script stops where
one fails):
  1. the plan's picture is the file main holds (its git blob's name, reckoned here, is the one main's tree
     names for that path); every still is the file its facts name;
  2. no picture is drawn larger than its file: the game's window is drawn smaller, to the approved picture's
     size (the bell: frame beside frame, both 16 to 9), or cut at its own pixels; the plan's picture stands at its
     own size; the closes are cuts at their own pixels;
  3. THE BELL: at the tick shown the still is NOT equal to its control pixel for pixel, every pixel that differs
     lies inside the close's cut, and the bolt's top row lies where it is laid over the upper strike (the pack's
     own frame; the offset said, 0 wanted);
  4. THE STONES: in each cut of the game the still is NOT equal to its control pixel for pixel; the stone named
     lies in the cut, the foremost pixel the painter lit along its way lies the drawn stone's radius ahead of its
     middle as laid (the offset said, 0 wanted) and the farthest lit pixel behind it within the trace's reach as
     laid.
No size of the plan's pictures is measured or claimed: how near they are drawn is said by eye and so marked.
"""
import argparse
import hashlib
import json
import math
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE))
sys.path.insert(0, str(HERE.parent / 'fx-pyre'))
import sheet as S  # noqa: E402
import motion_strips as M  # noqa: E402
R = M.R

# The sheets' own frames, nothing of the game.
BELL = {
    'path': 'references/approved/Dusk Knight - Approved - FX5-1 - Storm attack - 1672x941.png',
    'tick': 329,                       # the peal's third tick: the bolt whole, mirrored
    'close': (760, 0, 1320, 660),      # the cut of FX5-1 at its own pixels: one struck foe and the bolt over it
}
STONES = {
    'path': 'references/drafts/round-3/clean/Rouge lite Game - Round 3 WE3 - Clean - 1672x941.png',
    'flight': 1269,                    # the stone of the cast's row twelve ticks out, the tick before it turns
    'strike': 1237,                    # the stone of the end's row a tick before the rules let it go, at the foes
}
GAP = 8


def blob_name(data):
    return hashlib.sha1(b'blob %d\0' % len(data) + data).hexdigest()


def plan_picture(a, path):
    data = Path(a.picture).read_bytes()
    want = R.git('rev-parse', f'{a.main}:{path}').stdout.strip()
    if len(want) != 40 or blob_name(data) != want:
        S.die(f'{a.picture} is not the file main {a.main[:8]} holds at {path}')
    import io
    return Image.open(io.BytesIO(data)), hashlib.sha256(data).hexdigest()


def cut_in(pic, cx, cy, w, h):
    H, W = pic.shape[:2]
    x0, y0 = min(max(round(cx - w / 2), 0), W - w), min(max(round(cy - h / 2), 0), H - h)
    return pic[y0:y0 + h, x0:x0 + w], (x0, y0, x0 + w, y0 + h)


def finish(a, sub, title, texts, panes, stem, rec, record_name):
    """panes: rows of (image, caption); every image pasted as it is."""
    font, bold, small, title_font = S.label_font(15), S.label_font(15, True), S.label_font(13), S.label_font(22, True)
    W = max(sum(im.width for im, _ in row) + GAP * (len(row) - 1) for row in panes) + 32
    lines, head_h = M.text_block([(title_font, S.INK, title)] + [(font, ink, tx) for ink, tx in texts], W - 32)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    rows = []
    for row in panes:
        caps = [S.wrap(probe, c, small, im.width) for im, c in row]
        rows.append((row, caps, max(len(c) for c in caps) * (small.size + 5) + 12))
    total = head_h + sum(max(im.height for im, _ in row) + ch for row, _, ch in rows)
    sheet = Image.new('RGB', (W, total + 16), S.BG)
    d = ImageDraw.Draw(sheet)
    y = M.draw_block(d, lines, 14)
    for row, caps, ch in rows:
        x = 16
        for (im, _), cap in zip(row, caps):
            sheet.paste(im.convert('RGB'), (x, y))
            for j, l in enumerate(cap):
                d.text((x, y + max(i.height for i, _ in row) + 4 + j * (small.size + 5)), l, font=small, fill=S.DIM_INK)
            x += im.width + GAP
        y += max(im.height for im, _ in row) + ch
    S.OUT = ROOT / 'out/work' / a.of / 'leaves' if a.look else sub['folder'] / 'proof'
    S.OUT.mkdir(parents=True, exist_ok=True)
    name, size = S.save(sheet, stem)
    rec['leaf'] = {'file': name, 'bytes': size}
    if not a.look:
        (S.OUT / record_name).write_text(json.dumps(rec, indent=1) + '\n')
    print(json.dumps({k: v for k, v in rec.items() if k in ('measures', 'leaf')}))


def tail(a):
    return [((236, 196, 110), 'WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md; no number): ' + a.faults), ((236, 196, 110), S.LINE), ((236, 196, 110), M.GUARD)]


def bell(a):
    a.subject = 'bell'
    sub, head, ts, F, pics = M.load(a)
    plan, sha = plan_picture(a, BELL['path'])
    plan = plan.convert('RGB')
    t = BELL['tick']
    still = pics['with', t].astype(np.uint8)
    H, Wd = still.shape[:2]
    if Wd * plan.height != H * plan.width and abs(Wd / H - plan.width / plan.height) > 0.001:
        S.die('the window and the approved picture are not of one shape')
    if plan.width > Wd:
        S.die('the window would be drawn larger than its file')
    d = M.differ(pics, t)
    if not d.any():
        S.die(f'tick {t}: the still is equal to its control pixel for pixel')
    ys, xs = np.nonzero(d)
    cw, ch = BELL['close'][2] - BELL['close'][0], BELL['close'][3] - BELL['close'][1]
    close, box = cut_in(still, (xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2, cw, ch)
    if xs.min() < box[0] or xs.max() >= box[2] or ys.min() < box[1] or ys.max() >= box[3]:
        S.die(f'tick {t}: pixels differ from the control outside the close\'s cut {box}')
    per = F[t]['pxPerL']
    frames = json.load(open(ROOT / 'public/assets/common/pack.json'))['frames']
    bolt = frames[f'{M.BELL_PART}/bolt']
    part = json.load(open(sub['folder'] / 'part.json'))
    strikes = sorted((s for s in F[t]['shapes'] if s['look'] == sub['look']), key=lambda s: s['py'])
    k = strikes[0]['sizeL'] / S.setting(part['size']['setting']) * per
    up = bolt['ay'] * bolt['hL'] * k
    top_off = float(ys.min()) - (strikes[0]['py'] - up)
    if abs(top_off) > M.ROOM + M.STEP_ROOM:
        S.die(f'tick {t}: the bolt\'s top lies {top_off:.2f} px from its place as laid')
    small_game = Image.fromarray(still).resize(plan.size, Image.LANCZOS)
    measures = {'tick': t, 'pxThatDifferFromTheControl': int(d.sum()), 'boxOfWhatDiffers': [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1], 'theClosesCut': list(box),
                'boltsTopOffsetPx': round(top_off, 2), 'boltAsLaidTallPx': round(up, 2), 'theWindowDrawnAt': round(plan.width / Wd, 4), 'strikes': len(strikes)}
    texts = [
        (S.INK, f'WHAT IT IS: LEFT, the approved picture FX5-1 (Storm attack; {BELL["path"]}, sha256 {sha[:12]}, read from main {a.main[:8]}), at its own size, {plan.width}x{plan.height}. RIGHT, the game: the dev page\'s own first ride of Borderland Keep level 1 with the '
                f'Thunder Bell as the starter, tick {t} (the third tick of a peal of {len(strikes)} strikes), head {head["commit"][:8]} (made {head["made"]}) over main {a.main[:8]}, the computer\'s window {Wd}x{H} drawn at {plan.width / Wd:.3f} of its size, frame beside frame (both 16 to 9). '
                f'UNDER THEM, at their own pixels, each pixel once: a cut of FX5-1 about one struck foe, and the same size of the game\'s window about the peal.'),
        (S.DIM_INK, f'MEASURED on the game\'s still, against its control (the same tick of the same ride with the Bell painted by nothing): {int(d.sum())} px differ, every one inside the close\'s cut; the bolt\'s top row lies {top_off:+.1f} px from its place as laid over the upper strike '
                    f'(0 wanted; the bolt as laid is {up:.0f} px tall in the window, {up * plan.width / Wd:.0f} px on the frame above). NOT MEASURED: any size of the approved picture. BY EYE: the approved picture is drawn much nearer than the game\'s window shows the field (its knight and its foes '
                    f'are several times the game\'s on frames of one size): the camera is the build team\'s, not this painter\'s.'),
        *tail(a),
    ]
    panes = [[(plan, 'APPROVED FX5-1, its own size'), (small_game, f'THE GAME, tick {t}, the whole window at {plan.width / Wd:.3f} of its size')],
             [(plan.crop(BELL['close']), f'FX5-1 at its own pixels: the cut {BELL["close"]}'), (Image.fromarray(close), f'THE GAME at its own pixels: the cut {box} of the window, tick {t}')]]
    finish(a, sub, 'DUSK KNIGHT. THE THUNDER BELL IN THE GAME BESIDE THE APPROVED PICTURE FX5-1, a working look', texts, panes,
           f'Dusk Knight - The Thunder Bell in the game beside approved FX5-1, level 1 tick {t}, the computer, {head["commit"][:8]} - main {a.main[:8]}',
           {'window': M.WINDOW, 'main': a.main, 'head': head, 'picture': {'path': BELL['path'], 'sha256': sha, 'approved': True}, 'measures': measures, 'faults': a.faults}, 'bell-beside-fx5-1.measures.json')


def stones(a):
    a.subject = 'stones'
    sub, head, ts, F, pics = M.load(a)
    sheet, sha = plan_picture(a, STONES['path'])
    quarter = sheet.convert('RGBA').crop((sheet.width // 2, sheet.height // 2, sheet.width, sheet.height))
    plan = Image.fromarray(S.on_grey(quarter))
    per = F[ts[0]]['pxPerL']
    P = R.picks(head['commit'])
    radius_l = S.setting('w_runestones_radius_L')
    reach, _ = R.laid(P, radius_l, per)
    lift = S.setting('shot_flight_height_L') * P['low'] * per
    step_px = S.setting('w_runestones_speed_L_s')[0] / S.setting('sim_step_hz') * per
    drawn_r = radius_l * P['share'] * per
    H, Wd = pics['with', ts[0]].shape[:2]
    yy, xx = np.mgrid[0:H, 0:Wd]
    knight = lambda t: [s for s in F[t]['shapes'] if s['look'] == M.VIEW][0]
    def followed(t, pick):
        """The stone of tick t the leaf names, its way by the facts' step since the tick before (the window's move taken out), and what the painter lit about it."""
        v0, v1 = M.view(F[t - 1]), M.view(F[t])
        best = None
        for s in (s for s in F[t]['shapes'] if s['look'] == sub['look'] and 'endAt' not in s):
            for o in (o for o in F[t - 1]['shapes'] if o['look'] == sub['look'] and 'endAt' not in o):
                st = (s['px'] - v1[0] - (o['px'] - v0[0]), s['py'] - v1[1] - (o['py'] - v0[1]))
                if abs(math.hypot(*st) - step_px) <= R.STEP_ROOM and (best is None or pick(s) < pick(best[0])):
                    best = (s, st)
        if best is None:
            S.die(f'tick {t}: no stone flies one straight step of the data\'s speed')
        s, st = best
        far = math.hypot(*st)
        way = (st[0] / far, st[1] / far)
        mx, my = s['px'], s['py'] - lift
        about = (xx - mx) ** 2 + (yy - my) ** 2 <= (reach + M.ROOM) ** 2
        l = M.lit(pics, t) & about
        if not l.any():
            S.die(f'tick {t}: nothing is lit about the stone named')
        along = (xx - mx) * way[0] + (yy - my) * way[1]
        front, back = float(along[l].max()), float(-along[l].min())
        if abs(front - drawn_r) > M.ROOM + M.STEP_ROOM:
            S.die(f'tick {t}: the stone\'s front lies {front:.1f} px ahead of its middle as laid, its radius as drawn is {drawn_r:.1f}')
        if back > reach + M.ROOM:
            S.die(f'tick {t}: a lit pixel lies {back:.1f} px behind the stone, the trace as laid ends at {reach:.1f}')
        return s, (mx, my), {'tick': t, 'drawnMiddlePx': [round(mx, 2), round(my, 2)], 'frontAheadOfTheMiddlePx': round(front, 2), 'frontsOffsetPx': round(front - drawn_r, 2), 'lastLitBehindTheMiddlePx': round(back, 2)}
    panes_game, measures = [], []
    for word, t, pick in (('IN FLIGHT', STONES['flight'], lambda s: math.hypot(s['px'] - knight(STONES['flight'])['px'], s['py'] - knight(STONES['flight'])['py'])),
                          ('AT THE FOES', STONES['strike'], lambda s: -math.hypot(s['px'] - knight(STONES['strike'])['px'], s['py'] - knight(STONES['strike'])['py']) if s['px'] < knight(STONES['strike'])['px'] else 0)):
        s, (mx, my), m = followed(t, pick)
        kn = knight(t)
        cx, cy = ((mx + kn['px']) / 2, (my + kn['py']) / 2) if word == 'IN FLIGHT' else (mx, my)
        cut, box = cut_in(pics['with', t].astype(np.uint8), cx, cy, plan.width, plan.height)
        if not (box[0] + drawn_r <= mx < box[2] - drawn_r and box[1] + drawn_r <= my < box[3] - drawn_r):
            S.die(f'tick {t}: the stone named does not lie in the cut')
        d = M.differ(pics, t)[box[1]:box[3], box[0]:box[2]]
        if not d.any():
            S.die(f'tick {t}: the cut is equal to its control pixel for pixel')
        m.update({'cut': list(box), 'pxThatDifferFromTheControlInTheCut': int(d.sum()), 'theStoneInTheCutPx': [round(mx - box[0], 1), round(my - box[1], 1)]})
        measures.append(m)
        panes_game.append((Image.fromarray(cut), f'THE GAME {word}, tick {t}, at its own pixels: the cut {box} of the window; the stone named at {mx - box[0]:.0f}, {my - box[1]:.0f} of it; '
                                                 f'its front {m["frontsOffsetPx"]:+.1f} px from as laid (0 wanted); lit to {m["lastLitBehindTheMiddlePx"]:.0f} px behind it'))
    texts = [
        (S.INK, f'WHAT IT IS: LEFT, the plan\'s picture WE3-4: the fourth quarter of a DRAFT sheet of round 3 ({STONES["path"]}, sha256 {sha[:12]}, read from main {a.main[:8]}); it is NOT an approved picture (the approved set holds none of the Rune Stones in flight); '
                f'its own size, {plan.width}x{plan.height}, on the sheet\'s grey where the file is clear. MIDDLE and RIGHT, the game: the dev page\'s own first ride of Borderland Keep level 1 with the Rune Stones as the starter, head {head["commit"][:8]} (made {head["made"]}) '
                f'over main {a.main[:8]}, the computer\'s window, two cuts of the same size at their own pixels, each pixel once.'),
        (S.DIM_INK, f'MEASURED on the game\'s stills, against their controls (the same tick of the same ride with the stones painted by nothing): in each cut the still differs from its control ({measures[0]["pxThatDifferFromTheControlInTheCut"]} and '
                    f'{measures[1]["pxThatDifferFromTheControlInTheCut"]} px); the stone named lies in the cut where the caption says; the foremost pixel the painter lit along its way lies {measures[0]["frontsOffsetPx"]:+.1f} and {measures[1]["frontsOffsetPx"]:+.1f} px from the drawn stone\'s '
                    f'edge as laid (0 wanted; the radius as drawn {drawn_r:.1f} px), the farthest lit pixel behind it within the trace\'s reach as laid ({reach:.0f} px). NOT MEASURED: any size of the plan\'s picture. BY EYE: the plan\'s picture is drawn nearer than the game\'s window shows '
                    f'the field (its knight is larger than the game\'s at their own pixels): the camera is the build team\'s, not this painter\'s.'),
        *tail(a),
    ]
    panes = [[(plan, 'THE PLAN\'S PICTURE WE3-4 (a draft of round 3, not approved), its own size')] + panes_game]
    finish(a, sub, 'DUSK KNIGHT. THE RUNE STONES IN THE GAME BESIDE THE PLAN\'S PICTURE WE3-4 (a draft, not approved), a working look', texts, panes,
           f'Dusk Knight - The Rune Stones in the game beside the plan\'s draft WE3-4, level 1 ticks {STONES["strike"]} and {STONES["flight"]}, the computer, {head["commit"][:8]} - main {a.main[:8]}',
           {'window': M.WINDOW, 'main': a.main, 'head': head, 'picture': {'path': STONES['path'], 'sha256': sha, 'approved': False, 'quarter': 'the fourth: the right half of the lower half'}, 'measures': measures, 'faults': a.faults},
           'stones-beside-we3-4.measures.json')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('subject', choices=['bell', 'stones'])
    ap.add_argument('--of', required=True)
    ap.add_argument('--main', required=True)
    ap.add_argument('--picture', required=True)
    ap.add_argument('--faults', default='NOT YET LOOKED AT: a first leaf into scratch.')
    ap.add_argument('--look', action='store_true')
    a = ap.parse_args()
    (bell if a.subject == 'bell' else stones)(a)


if __name__ == '__main__':
    main()
