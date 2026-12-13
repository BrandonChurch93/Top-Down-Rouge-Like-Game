#!/usr/bin/env python3
"""THE FILM `the sweep's beat at Holy stage 3, AS BUILT beside ONE OFFER` and its sheet, of the game's own pictures
(holy-sweep-film.mjs, out/work/rider/sweep-film/cuts/; the lead's row of Dec 7, 2026, 8:09 AM MT).

THE FILM (scratch, NEVER COMMITTED, it goes with the mail): every picture at TRUE SIZE in the film's window, nothing
enlarged or smoothed; a row a gait and a floor, AS BUILT at the left and THE OFFER at the right; first at the game's
own ticks a second, then every picture held `slowTimes` ticks (holy-sweep-film.json).
THE SHEET (proof/, JPEG): a row a gait and a floor: the wing at rest, AS BUILT where the beat is whole, THE OFFER
where the beat is whole, of one tick of the film each.
It stops unless: the pictures of every tick are there and of one size; on the sheet, in every row, the three stills
differ from each other by more than `leastPx` pixels (so the sheet sets side by side what does differ); the film is
under `most` bytes and the sheet under the proof's limit.
  python3 assets-src/mount-destrier/holy-sweep-film.py
"""
import json, os, subprocess, sys, tempfile, shutil
from PIL import Image, ImageChops, ImageDraw, ImageFont


def _removes_nothing(path, *args, **kwargs):
    """THIS SCRIPT REMOVES NO FILE AND NO FOLDER (the prober's word of Dec 12, 2026, 9:46 PM MT; the lead's knp10 (2) of
    10:11 PM MT): where it removed one before, it now stops and names it. A COARSE STOP, set by one turning over all the
    painter's scripts and not yet read for this script alone: it is turned finer when this script is next needed."""
    import os as _os
    if _os.path.lexists(path):
        raise SystemExit(f'this script removes nothing: {path} lies there, in its way; it is moved by hand, on its owner\'s word, and never by this script')


ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
HERE = os.path.join(ROOT, 'assets-src/mount-destrier')
CUTS = os.path.join(ROOT, 'out/work/rider/sweep-film/cuts')
FILM = os.path.join(ROOT, 'out/work/rider/sweep-film')
pick = json.load(open(os.path.join(HERE, 'holy-sweep-film.json')))
fact = json.load(open(os.path.join(CUTS, 'film.json')))
STATUS = json.load(open(os.path.join(HERE, 'proof/holy-game.json')))['status']
PAPER = tuple(int(pick['paper'][i:i + 2], 16) for i in (0, 2, 4))
INK, DIM, GOLD = (236, 230, 216), (150, 144, 134), (232, 190, 96)
PROOF_MOST = 3_000_000   # `no proof over 3 MB` (the lead's rule of the proofs)
LEAST_PX = 200           # the sheet's own: how many pixels two stills set side by side must differ by at least

def font(size, bold=False):
    return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else ''), size)

def wrap(draw, text, f, width):
    lines, line = [], ''
    for word in text.split(' '):
        if draw.textlength((line + ' ' + word).strip(), font=f) <= width: line = (line + ' ' + word).strip()
        else: lines.append(line); line = word
    return lines + [line]

ticks = fact['ticks']
rows = [(g, f) for g in fact['gaits'] for f in fact['floors']]
FLOOR = {0: 'the palest floor', 1: 'the darkest floor'}
def cut(k, gait, floor, pane): return Image.open(os.path.join(CUTS, f'{k:04d}-{gait}-{floor}-{pane}.png')).convert('RGB')
sizes = {cut(t['k'], g, f, p).size for t in (ticks[0], ticks[-1]) for g, f in rows for p in ('built', 'offer')}
if len(sizes) != 1: sys.exit(f'the pictures are of {len(sizes)} sizes: {sorted(sizes)}')
CW, CH = sizes.pop()
M, GAP, HEAD, LABEL = 14, 10, 96, 20
W = M * 2 + CW * 2 + GAP
W += W % 2
offer = pick['offer']
def said(o):
    if o == [0, 0, 0]: return 'not moved'
    moved = [f"{abs(o[0]):g} L {'back' if o[0] < 0 else 'forward'}" if o[0] else '', f"{abs(o[1]):g} L {'down' if o[1] > 0 else 'up'}" if o[1] else '']
    return f"{o[2]:+g} degrees" + (' and moved ' + ' and '.join(m for m in moved if m) if any(moved) else '')
OFFER_WORDS = (f"THE OFFER (a page's hand, not built): GALLOP the near wing {said(offer['near']['gallop'])}, the far wing {said(offer['far']['gallop'])}; "
               f"HALT the near wing {said(offer['near']['halt'])}, the far wing {said(offer['far']['halt'])} (+: the wing rises about its root; -: it turns down and out; he looks right).")
probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
foot_lines = wrap(probe, OFFER_WORDS, font(11), W - 2 * M) + wrap(probe, STATUS, font(10), W - 2 * M)
FOOT = 8 + 14 * len(foot_lines) + 6
H = HEAD + len(rows) * (LABEL + CH + GAP) + FOOT
H += H % 2

def frame(t, speed):
    im = Image.new('RGB', (W, H), PAPER)
    d = ImageDraw.Draw(im)
    d.text((M, 8), "DUSK KNIGHT - Holy stage 3, the sweep's beat", font=font(15, True), fill=INK)
    d.text((M, 29), f"DRAWN BY THE GAME, {fact['window']} at TRUE SIZE - {speed}", font=font(12, True), fill=GOLD)
    age = t['age']
    whole = age is not None and fact['opened'] <= age < fact['closing']
    word = 'the wing at rest' if age is None else f"tick {age} of {fact['over']} after the sweep" + (' - WHOLE' if whole else (' - opening' if age < fact['opened'] else ' - closing'))
    d.text((M, 47), word, font=font(12), fill=INK if age is not None else DIM)
    # the beat as a bar: the tick's place in it
    x0, x1, y = M, W - M, 66
    d.rectangle([x0, y, x1, y + 5], fill=(60, 56, 64))
    if age is not None:
        d.rectangle([x0 + (x1 - x0) * fact['opened'] / fact['over'], y, x0 + (x1 - x0) * fact['closing'] / fact['over'], y + 5], fill=(110, 96, 62))
        d.rectangle([x0, y, x0 + (x1 - x0) * (age + 1) / fact['over'], y + 2], fill=GOLD)
    d.text((M, 77), 'AS BUILT (the rig of 65e24079)', font=font(12, True), fill=INK)
    d.text((M + CW + GAP, 77), 'THE OFFER', font=font(12, True), fill=GOLD)
    y = HEAD
    for g, f in rows:
        d.text((M, y + 3), f"{g.upper()}, {FLOOR[f]} - the horse's key {t['keys'][g]}", font=font(11), fill=DIM)
        im.paste(cut(t['k'], g, f, 'built'), (M, y + LABEL))
        im.paste(cut(t['k'], g, f, 'offer'), (M + CW + GAP, y + LABEL))
        y += LABEL + CH + GAP
    y += 4
    for i, line in enumerate(foot_lines):
        d.text((M, y), line, font=font(11 if i < len(foot_lines) - len(wrap(probe, STATUS, font(10), W - 2 * M)) else 10), fill=DIM)
        y += 14
    return im

tmp = tempfile.mkdtemp(prefix='holy-sweep-film-')
try:
    hz, slow = fact['hz'], pick['slowTimes']
    for sub, speed in (('a', 'TRUE SPEED'), ('b', f'A QUARTER OF THE SPEED' if slow == 4 else f'{slow} TIMES SLOWER')):
        os.makedirs(os.path.join(tmp, sub))
        for n, t in enumerate(ticks): frame(t, speed).save(os.path.join(tmp, sub, f'{n:05d}.png'))
    name = f"Dusk Knight - Holy stage 3, the sweep's beat AS BUILT beside ONE OFFER, drawn by the game at true size, upright phone - {W}x{H}.mp4"
    out = os.path.join(FILM, name)
    run = subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(hz), '-i', os.path.join(tmp, 'a', '%05d.png'), '-framerate', f'{hz}/{slow}', '-i', os.path.join(tmp, 'b', '%05d.png'),
                          '-filter_complex', f'[1:v]fps={hz}[b];[0:v][b]concat=n=2:v=1[v]', '-map', '[v]', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', str(pick['crf']), '-movflags', '+faststart', out], capture_output=True, text=True)
    if run.returncode != 0: sys.exit(f'ffmpeg: {run.stderr}')
    size = os.path.getsize(out)
    if size >= pick['most']: sys.exit(f'the film is {size} bytes')
finally:
    shutil.rmtree(tmp, ignore_errors=True)

# THE SHEET: one tick with the wing at rest, one tick with the beat whole (the middle of the whole share)
rest = next(t for t in ticks if t['age'] is None)
mid = (fact['opened'] + fact['closing']) // 2
whole = next(t for t in ticks if t['age'] == mid)
COLS = [('THE WING AT REST', rest, 'built'), (f"AS BUILT, the beat whole (tick {mid} after the sweep)", whole, 'built'), (f"THE OFFER, the beat whole (tick {mid})", whole, 'offer')]
def differ(a, b): return a.width * a.height - ImageChops.difference(a, b).convert('L').histogram()[0]
SW = M * 2 + CW * 3 + GAP * 2
sprobe_lines = wrap(probe, OFFER_WORDS, font(11), SW - 2 * M) + wrap(probe, STATUS, font(10), SW - 2 * M)
SHEAD = 58
SH = SHEAD + len(rows) * (LABEL + CH + GAP) + 8 + 14 * len(sprobe_lines) + 6
sheet = Image.new('RGB', (SW, SH), PAPER)
d = ImageDraw.Draw(sheet)
d.text((M, 8), f"DUSK KNIGHT - Holy stage 3, the sweep's beat AS BUILT beside ONE OFFER - drawn by the game, {fact['window']}, TRUE SIZE", font=font(14, True), fill=INK)
for c, (head, _, _) in enumerate(COLS): d.text((M + c * (CW + GAP), 36), head, font=font(12, True), fill=GOLD if c == 2 else INK)
proven, y = [], SHEAD
for g, f in rows:
    stills = [cut(t['k'], g, f, pane) for _, t, pane in COLS]
    d.text((M, y + 3), f"{g.upper()}, {FLOOR[f]}", font=font(11), fill=DIM)
    for c, im in enumerate(stills): sheet.paste(im, (M + c * (CW + GAP), y + LABEL))
    px = {'restAndBuilt': differ(stills[0], stills[1]), 'restAndOffer': differ(stills[0], stills[2]), 'builtAndOffer': differ(stills[1], stills[2])}
    if min(px.values()) <= LEAST_PX: sys.exit(f'{g}, floor {f}: stills set side by side differ by {px} pixels')
    proven.append({'gait': g, 'floor': FLOOR[f], 'keyAtRest': rest['keys'][g], 'keyWhole': whole['keys'][g], 'pixelsThatDiffer': px})
    y += LABEL + CH + GAP
y += 4
for line in sprobe_lines: d.text((M, y), line, font=font(11), fill=DIM); y += 14
sname = f"Dusk Knight - Holy stage 3, the sweep's beat AS BUILT beside ONE OFFER, at rest and whole, upright phone - {SW}x{SH}.jpg"
for old in os.listdir(os.path.join(HERE, 'proof')):
    if old.startswith("Dusk Knight - Holy stage 3, the sweep's beat AS BUILT beside ONE OFFER"): _removes_nothing(os.path.join(HERE, 'proof', old))
sheet.save(os.path.join(HERE, 'proof', sname), quality=92)
sbytes = os.path.getsize(os.path.join(HERE, 'proof', sname))
if sbytes >= PROOF_MOST: sys.exit(f'the sheet is {sbytes} bytes')
record = {'note': 'MADE BY assets-src/mount-destrier/holy-sweep-film.py of the pictures of holy-sweep-film.mjs. THE FILM IS NOT COMMITTED (scratch under out/work/rider/sweep-film/; it goes with the mail). THE OFFER IS NOT BUILT: a proof page\'s hand (src/world/rider/dev/level.ts, `beat`); the rig is as it was.',
          'status': STATUS, 'window': fact['window'], 'width': fact['width'], 'height': fact['height'], 'pxPerL': fact['pxPerL'], 'replay': fact['replay'], 'step': fact['step'], 'foesOnTheField': fact['foes'], 'stage': fact['stage'], 'treeData': fact['treeData'], 'sameData': fact['sameData'],
          'boxL': fact['boxL'], 'places': fact['places'], 'offer': offer, 'theBeat': {'cueTicks': fact['cueTicks'], 'wholeFromTick': fact['opened'], 'closingFromTick': fact['closing'], 'overAtTick': fact['over']},
          'film': {'file': name, 'bytes': size, 'size': [W, H], 'ticks': len(ticks), 'ticksASecond': hz, 'secondsAtTrueSpeed': round(len(ticks) / hz, 3), 'thenTimesSlower': slow, 'seconds': round(len(ticks) / hz * (1 + slow), 3),
                   'keysSeen': fact['keysSeen'], 'pairsOfPicturesThatDiffer': fact['picturesThatDiffer'], 'proven': ['on every tick with the wing at rest the offer\'s picture is the built one, byte for byte', 'on every tick the beat is whole the two differ', 'the horse changed keys at the gallop while the film ran', 'the page said no error']},
          'sheet': {'file': sname, 'bytes': sbytes, 'size': [SW, SH], 'leastPx': LEAST_PX, 'rows': proven}}
json.dump(record, open(os.path.join(HERE, 'proof/holy-sweep-film.json'), 'w'), indent=1)
open(os.path.join(HERE, 'proof/holy-sweep-film.json'), 'a').write('\n')
print(f'film: {out}: {size} bytes, {W}x{H}, {len(ticks)} ticks then {slow} times slower')
print(f'sheet: proof/{sname}: {sbytes} bytes')
for r in proven: print(' ', r['gait'], r['floor'], r['pixelsThatDiffer'])
