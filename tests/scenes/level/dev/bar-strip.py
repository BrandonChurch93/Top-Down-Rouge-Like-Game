# THE BAR OVER A BODY, STEP BY STEP, AT TRUE SIZE, ON A STORED RIDE (the lead's order of Dec 6, 2026, 4:58 AM
# MT: "one strip of the Captain's bar step by step through one long pose and one short pose at true size, and
# the held body met on a real ride or said plainly not met").
# WHAT IT IS MADE OF, nothing drawn by this file but the labels:
#  - the pictures are the game's own, a step a picture: tools/view.mjs --replay <ride> --tick <t> --clock world
#    --clip <s> --keep-frames --no-still (the true door: the page's own canvas of a stored ride);
#  - where the body stands in each picture, the state of his card, whether the rules hold him and whether his
#    pose reaches the bar's rest are the measure's (BAR_SAY=1 npx vitest run tests/scenes/level/bar-eases.test.ts
#    -t "a measure": out/work/scene/bar/ride-poses.json, a run of one elite named here by its first tick);
#  - THE LIFT UNDER EACH CELL IS READ BACK FROM THE DRAWN PICTURE: the highest row of the bar's red fill over
#    the body's place, against the same row in the strip's first cell (a step before the pose), in px.
#  - WHICH PICTURE IS WHICH STEP: the page draws a state a whole step on (its share of a step is 1), the
#    measure lists it at the share 0, so the picture the view names tick T is the measure's step T + 1
#    (LEAD). Not taken on trust: before the strip is written the GROUND'S SHIFT from picture to picture
#    (numpy, a patch beside the body) is set against the step to step change of his place in the measure at
#    that lead, at one less and at one more; the strip stops where the lead named is not the best of the
#    three or its middle error is over a pixel and a half.
# PROVED before the strip is written, from the drawn pictures: with --lifted the bar is off its first cell's
# row in some picture, and from one step to the next it never moves more than the ease's share of its most
# lift (twice an eighth, up and down together) and a pixel of rounding; with --rests it is on that row in
# every picture (a pixel of rounding), while the measure says his pose reaches the bar's rest in some.
#
# SEEN ON THE STRIPS OF Dec 6, 2026 (main 06f459f6): a HOLD is not foreseen (a Freeze lands when the knight's
# weapon lands it), and the page draws the step's end, so the first picture of a hold shows two eighths of
# the lift at once (8 px of 30 on the land's elite boar raider) where a card's long pose, foreseen, begins
# with one; the proof above lets it through (twice an eighth) and the strip says the most change of a step.
# --wide: the cell's half width in the body's radii (narrower keeps a long strip under 3,000,000 B);
# --covered n: with --lifted, so many pictures may hide the bar under a figure or a spark (not read, a dot).
#
#   python3 tests/scenes/level/dev/bar-strip.py --ride la1-1-all-seed-0.json --run 5820 --frames <dir> --first <world tick of frame 0> --main <sha8> --lifted | --rests [--row 14] [--wide 1.8] [--covered 0]
import argparse
import hashlib
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '..')
OUT = os.path.join(ROOT, 'out', 'work', 'scene', 'bar')
WIDE = 2.6    # the cell's half width, in the body's radii
ROOM = 0.9    # the cell's room over the bar at its highest, in the body's radii
UNDER = 1.3   # and the cell's depth under his place
LEAD = 1      # the picture the view names tick T is the measure's step T + LEAD (proved below)
BAND = 8      # the band of the act under a cell, px
SHARE = 0.5   # the share of the body's own width a row of the bar's red must fill to be read as the bar (a figure or a spark may lie over the rest)
NOTE, PAD = 34, 12

ap = argparse.ArgumentParser()
ap.add_argument('--ride', required=True)
ap.add_argument('--run', type=int, required=True)
ap.add_argument('--frames', required=True)
ap.add_argument('--first', type=int, required=True)
ap.add_argument('--main', required=True)
ap.add_argument('--lifted', action='store_true')
ap.add_argument('--rests', action='store_true')
ap.add_argument('--row', type=int, default=14)
ap.add_argument('--before', type=int, default=6)
ap.add_argument('--after', type=int, default=6)
ap.add_argument('--covered', type=int, default=0)
ap.add_argument('--wide', type=float, default=WIDE)
a = ap.parse_args()


def stop(why):
    print('STOP: ' + why)
    sys.exit(1)


if a.lifted == a.rests:
    stop('one of --lifted and --rests')
poses = json.load(open(os.path.join(OUT, 'ride-poses.json')))
found = [(e, r) for e in poses['elites'] if e['ride'] == a.ride for r in e['runs'] if r['from'] == a.run and r.get('track')]
if len(found) != 1:
    stop(f"{len(found)} runs of {a.ride} begin at tick {a.run} with a track (the measure's)")
elite, run = found[0]
frame_of = lambda t: os.path.join(a.frames, 'frame-%05d.png' % (t['tick'] - LEAD - a.first))
cells = [t for t in run['track'] if run['from'] - a.before <= t['tick'] < run['from'] + run['steps'] + a.after and t['tick'] - LEAD >= a.first and os.path.exists(frame_of(t))]
if len(cells) < run['steps']:
    stop(f"{len(cells)} pictures of the run's {len(run['track'])} steps are in {a.frames}")
for p, q in zip(cells, cells[1:]):
    if q['tick'] != p['tick'] + 1:
        stop(f"the steps are not a tick apart at tick {p['tick']}")

# The body's radius in the picture's px (the measure's own px a L at the strip's first step), and the cell:
# his width about his middle, from over the bar at its highest (the measure's rest and most lift) to under him.
r = elite['radiusL'] * cells[0]['pxPerL']
over = int(round(cells[0]['restPx'] + max(t['liftPx'] for t in cells) + ROOM * r))
cw, ch = int(round(2 * a.wide * r)), over + int(round(UNDER * r))
half = int(round(r))
whole = [Image.open(frame_of(t)).convert('RGB') for t in cells]
for im in whole:
    if (im.width, im.height) != (elite['width'], elite['height']):
        stop(f"a picture of {im.width}x{im.height}, the measure's window is {elite['width']}x{elite['height']}")


def ground_shift(p, q, cx, cy, R=140, S=9):
    # How the ground moved from picture p to picture q about (cx, cy): the shift of the least middle difference.
    cx, cy = min(max(cx, R + S), p.shape[1] - R - S), min(max(cy, R + S), p.shape[0] - R - S)
    A, best = p[cy - R:cy + R, cx - R:cx + R], None
    for dy in range(-S, S + 1):
        for dx in range(-S, S + 1):
            D = np.abs(A - q[cy - R + dy:cy + R + dy, cx - R + dx:cx + R + dx])
            v = float(np.median(D)) + float(D.mean()) / 100
            if best is None or v < best[0]:
                best = (v, dx, dy)
    return best[1], best[2]


# THE LEAD, PROVED: the ground's shift between pictures against the measure's change of his place, at three leads.
by_tick = {t['tick']: t for t in run['track']}
grey = [np.asarray(im.convert('L'), dtype=np.int16) for im in whole]
shifts = [ground_shift(grey[i], grey[i + 1], int(cells[i]['px']) - int(4.5 * r), int(cells[i]['py']) - int(3 * r)) for i in range(len(cells) - 1)]
errs = {}
for lead in (-1, 0, 1):
    e = []
    for i, (dx, dy) in enumerate(shifts):
        p, q = by_tick.get(cells[i]['tick'] + lead), by_tick.get(cells[i + 1]['tick'] + lead)
        if p and q:
            e.append(max(abs(q['px'] - p['px'] - dx), abs(q['py'] - p['py'] - dy)))
    errs[lead] = float(np.median(e)) if e else None
moved = max(max(abs(dx), abs(dy)) for dx, dy in shifts)
if errs[0] is None or errs[0] > 1.5:
    stop(f"the lead is not proved: the ground's shift misses the measure's by {errs[0]} px in the middle (one less {errs[-1]}, one more {errs[1]})")
if moved >= 2 and any(v is not None and v < errs[0] for k, v in errs.items() if k != 0):
    stop(f"another lead fits the ground better: {errs}")


def cut(i):
    t = cells[i]
    x0, y0 = int(round(t['px'])) - cw // 2, int(round(t['py'])) - over
    return whole[i].crop((x0, y0, x0 + cw, y0 + ch))


def bar_top(cell):
    # The highest row over his place that is mostly the fill's saturated red across the body's own width.
    px = cell.load()
    for y in range(0, over - half):
        red = 0
        for x in range(cw // 2 - half, cw // 2 + half):
            c = px[x, y]
            if c[0] > 150 and c[1] < 60 and c[2] < 60:
                red += 1
        if red >= half * SHARE:
            return y
    return None


pictures = [cut(i) for i in range(len(cells))]
tops = [bar_top(c) for c in pictures]
if tops[0] is None:
    stop('the bar is not read in the first cell')
lifts = [None if v is None else tops[0] - v for v in tops]
read = [v for v in lifts if v is not None]
most = max(read)
steps = [abs(q - p) for p, q in zip(lifts, lifts[1:]) if p is not None and q is not None]
lifted = [t['tick'] for t, v in zip(cells, lifts) if v is not None and v > 1]
# The picture's lift against the measure's own, a pixel of rounding and one of his place's: said, not a stop.
apart = max(abs(v - t['liftPx']) for t, v in zip(cells, lifts) if v is not None)
allowed = most * 2 / poses['ease'] + 2
if a.lifted:
    if not lifted:
        stop('--lifted: the bar is off its first row in no picture')
    if len(read) < len(cells) - a.covered:
        stop(f"--lifted: the bar is read in {len(read)} of {len(cells)} pictures (--covered {a.covered}: so many may be hidden by a figure or a spark drawn over it)")
    if max(steps) > allowed:
        stop(f"--lifted: the bar moves {max(steps)} px in one step, over the ease's {allowed:.2f}")
if a.rests:
    if lifted:
        stop(f"--rests: the bar is off its first row in {len(lifted)} pictures (ticks {lifted[0]} to {lifted[-1]})")
    if not any(t.get('up') for t in cells):
        stop('--rests: the measure says his pose reaches the bar\'s rest in no step of the strip')

fonts = os.path.join(ROOT, 'public', 'assets', 'ui', 'fonts', 'Vollkorn-wght.ttf')
font, head = ImageFont.truetype(fonts, 13), ImageFont.truetype(fonts, 18)
rows_n = -(-len(cells) // a.row)
W = max(PAD * 2 + min(a.row, len(cells)) * (cw + 2), 1500)
kind = 'LIFTED AND EASED' if a.lifted else 'AT ITS REST'
body = elite['look'].replace('enemy_', '')
what = ('held by the rules, ' if run['held'] else '') + (f"\"{run['card']}\", {run['state']}" if run['card'] else 'no card')
title = f"{body} ({elite['form']}), {what}: the bar {kind}. The game's own pictures of {a.ride}, a step a cell, true size ({elite['window']} {elite['width']}x{elite['height']}, view {elite['view']}); ticks {cells[0]['tick']} to {cells[-1]['tick']}; main {a.main}."
note = f"Under each cell: the act's band (yellow tell, red strike, blue recovery, pale blue held, grey none), the measure's tick ('at the bar': his pose reaches the bar's rest; 'HIT': a hit landed on him; both the measure's), the bar's lift in px READ FROM THE PICTURE against the first cell. The pose: {run['steps']} steps; the most lift {most} px; the most change in one step {max(steps)} px."


def wrapped(text, f):
    # The words of a line laid within the sheet's width, a line a list entry.
    lines, line = [], ''
    for word in text.split(' '):
        if line and f.getlength(line + ' ' + word) > W - 2 * PAD:
            lines.append(line)
            line = word
        else:
            line = (line + ' ' + word) if line else word
    return lines + [line]


heads = [(l, head, 24, (235, 228, 210)) for l in wrapped(title, head)] + [(l, font, 17, (200, 196, 180)) for l in wrapped(note, font)]
top = 8 + sum(h for _, _, h, _ in heads) + 6
H = top + rows_n * (ch + BAND + NOTE) + PAD
sheet = Image.new('RGB', (W, H), (24, 20, 16))
d = ImageDraw.Draw(sheet)
y = 8
for l, f, h, colour in heads:
    d.text((PAD, y), l, font=f, fill=colour)
    y += h
BANDS = {'tell': (224, 192, 32), 'strike': (208, 32, 32), 'recover': (32, 96, 208)}
for i, (t, cell, v) in enumerate(zip(cells, pictures, lifts)):
    cx, cy = PAD + (i % a.row) * (cw + 2), top + (i // a.row) * (ch + BAND + NOTE)
    sheet.paste(cell, (cx, cy))
    d.rectangle((cx, cy + ch, cx + cw - 1, cy + ch + BAND - 1), fill=(120, 200, 230) if t['held'] else BANDS.get(t['state'], (80, 80, 80)))
    d.text((cx + 2, cy + ch + BAND + 1), str(t['tick']) + (' at the bar' if t.get('up') else '') + (' HIT' if t.get('hit') else ''), font=font, fill=(200, 196, 180))
    d.text((cx + 2, cy + ch + BAND + 16), '.' if v is None else (f"+{v} px" if v > 0 else f"{v} px"), font=font, fill=(240, 210, 140) if v else (150, 150, 150))
name = f"Dusk Knight - the bar step by step {body} {run['card'].split(',')[0] if run['card'] else 'no card'}{' held' if run['held'] else ''} {run['state'] or 'no act'} {'lifted and eased' if a.lifted else 'at its rest'} {elite['window']} true size - main {a.main} - {W}x{H}.png"
path = os.path.join(OUT, name)
sheet.save(path, optimize=True)
out = {'strip': name, 'bytes': os.path.getsize(path), 'sha256': hashlib.sha256(open(path, 'rb').read()).hexdigest(), 'ride': a.ride, 'body': elite['look'], 'id': elite['id'], 'card': run['card'], 'state': run['state'], 'held': run['held'], 'poseSteps': run['steps'], 'cells': len(cells), 'ticks': [cells[0]['tick'], cells[-1]['tick']], 'read': len(read), 'liftedPictures': len(lifted), 'liftedTicks': [lifted[0], lifted[-1]] if lifted else None, 'mostLiftPx': most, 'mostStepPx': max(steps) if steps else 0, 'easeAllowsPx': allowed, 'atTheBar': sum(1 for t in cells if t.get('up')), 'hits': sum(1 for t in cells if t.get('hit')), 'lead': LEAD, 'leadErrPx': {str(k): v for k, v in errs.items()}, 'groundMovedPx': moved, 'pictureFromMeasureMostPx': apart, 'lifts': [[t['tick'], t['state'], t['held'], v] for t, v in zip(cells, lifts)]}
json.dump(out, open(os.path.join(OUT, f"strip-{a.ride.replace('.json', '')}-{a.run}.json"), 'w'), indent=1)
print(json.dumps({k: v for k, v in out.items() if k != 'lifts'}))
