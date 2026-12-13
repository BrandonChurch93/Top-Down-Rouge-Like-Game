#!/usr/bin/env python3
"""A LOOK, the second sheet of the true wing at the flank (Holy stage 2, Wings of Light): the wings with the rig's
dark edge and a shade, and one film of the beat at the gallop (the lead's ruling of Dec 6, 2026, 11:45 PM MT:
"THEN for the wing: the sheet with the dark edge and a shade (folded, opening, spread, both ways, true size and 300
percent, palest and darkest floor), with the near wing drawn clear of the horses jaw at the gallop by its root
marks, and one film of the beat at the gallop at true speed. I rule the cut on that sheet and film.").
Nothing is cut and nothing is wired: no key, no part.json, no rig and nothing of the game is changed.

  python3 assets-src/mount-destrier/wing-edge-look.py sheet          four pages of stills, a page of words, proof/wing-edge-look.json
  python3 assets-src/mount-destrier/wing-edge-look.py film <out.mp4>  the beat at the gallop at true speed (a film is never committed)
  python3 assets-src/mount-destrier/wing-edge-look.py grid <out.png>  the working grid the root marks were told on (scratch)

Reads the two takes of the first sheet and their marks (wing-marks.json), the marks of this sheet
(wing-edge-marks.json: every value a PICK of the painter for the look alone), the rig as the painter lays it
(assets-src/rider/rigdraw.py, src/world/rider/rig.json), the floor, the contact shadow and the plan's line widths
by name (assets-src/rider/contrast-pass.py), the windows' px a L at the closer start
(assets-src/rider/proof/closer-built.json), the health mark's pictures out of the pack on this disk (read, never
committed by this folder), and for the film the plan's own words: the sweep's period and length out of
game-plan/SOUND.md (row X023) and the gallop's rate out of src/data/plan-tables/ENEMIES-behaviours.json, as
src/world/rider/index.ts reads it.

WHAT IS LAID ON A WING (each a PICK): the take's soft glow cut away at its paint; a shade of its own form, darker
toward its lower feathers; the rig's dark line round it, of the plan's colour and width (`edge_dark_rgb`,
`edge_dark_L`, `edge_dark_inside_L`); under the near wing a soft shade of its shape on the horse alone; the far
wing dimmed whole, as a thing on the far side. A wing rides the horse's withers of rig.json on every key
(`fromWithersL`), so one mark serves the six keys of the gallop; a key may carry its own nudge.

The sheet sets states side by side: the script stops with NOT PROVEN unless every pair of stills of one row
differs, unless facing left is facing right mirrored about his place, unless the wing changes no pixel of the
rider, and unless on every key of the gallop no paint of the near wing lies on the horse's head (the horse's own
paint about the line from its poll to its muzzle).
"""
import importlib.util, json, math, os, re, shutil, subprocess, sys, tempfile
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage


def _removes_nothing(path, *args, **kwargs):
    """THIS SCRIPT REMOVES NO FILE AND NO FOLDER (the prober's word of Dec 12, 2026, 9:46 PM MT; the lead's knp10 (2) of
    10:11 PM MT): where it removed one before, it now stops and names it. A COARSE STOP, set by one turning over all the
    painter's scripts and not yet read for this script alone: it is turned finer when this script is next needed."""
    import os as _os
    if _os.path.lexists(path):
        raise SystemExit(f'this script removes nothing: {path} lies there, in its way; it is moved by hand, on its owner\'s word, and never by this script')


HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
RIDER = os.path.join(ROOT, 'assets-src', 'rider')
sys.path.insert(0, RIDER)
import rigdraw  # noqa: E402
spec = importlib.util.spec_from_file_location('contrast_pass', os.path.join(RIDER, 'contrast-pass.py'))
C = importlib.util.module_from_spec(spec)
spec.loader.exec_module(C)

MODE = sys.argv[1] if len(sys.argv) > 1 else ''
if MODE not in ('sheet', 'film', 'grid') or (MODE != 'sheet' and len(sys.argv) < 3):
    sys.exit(__doc__)
MOST, QUALITY = 3_000_000, 92
STATUS = ("Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store "
          "or given a copyright line before Brandon's word in writing.")
first = json.load(open(os.path.join(HERE, 'wing-marks.json')))
marks = json.load(open(os.path.join(HERE, 'wing-edge-marks.json')))
closer = json.load(open(os.path.join(RIDER, 'proof', 'closer-built.json')))
WINDOWS = [(closer['windows'][k]['name'], closer['windows'][k]['drawnPxPerL']) for k in first['windows']]
STATES, TIMES, DIFFER = first['states'], first['times'], first['differBy']
RIG = rigdraw.RIG
GALLOP = RIG['gallop']
KEYS = [('halt-1', 'AT THE HALT'), ('gallop-1', 'AT THE GALLOP')]
SOLID = 128
DARK = C.value('edge_dark_rgb')
EDGE_L, EDGE_IN_L = C.value('edge_dark_L'), C.value('edge_dark_inside_L')
SHADE = marks['shade']
tmp = tempfile.mkdtemp(prefix='wing-edge-look-')


def hexrgb(text):
    return tuple(int(text[i:i + 2], 16) for i in (1, 3, 5))


# ---- the takes: each piece cut out by its own box as the first sheet cuts it, then given its shade and its edge
NEAR_PX = first['takes']['near']['pxPerL']
FAR_PX = NEAR_PX / first['takes']['far']['shareOfNear']
PIECES, res_takes = {}, {}
for side, t in first['takes'].items():
    take = Image.open(os.path.join(HERE, t['file'])).convert('RGBA')
    ta = np.array(take)
    lab, n = ndimage.label(ndimage.binary_dilation(ta[..., 3] > SOLID, iterations=4))
    boxes = sorted(((sl[1].start, sl[0].start, sl[1].stop, sl[0].stop) for sl in ndimage.find_objects(lab)
                    if (sl[1].stop - sl[1].start) * (sl[0].stop - sl[0].start) > 4000), key=lambda b: b[0])
    if len(boxes) != len(t['pieces']):
        sys.exit(f'NOT PROVEN: {t["file"]} holds {len(boxes)} pieces, the marks name {len(t["pieces"])}')
    res_takes[side] = dict(file=t['file'], pieces={})
    for name, b in zip(t['pieces'], boxes):
        pad = marks['piecePadPx']
        box = (max(0, b[0] - pad), max(0, b[1] - pad), min(take.width, b[2] + pad), min(take.height, b[3] + pad))
        piece = np.array(take.crop(box)).astype(np.float64)
        solid = piece[..., 3] > SOLID
        ys, xs = np.nonzero(solid)
        frame = f'mount-destrier/wing-edge-look-{side}-{name}'
        if name == 'ring':
            own = (xs.max() - xs.min() + 1) / first['ringWideL']
            root = ((xs.min() + xs.max() + 1) / 2, (ys.min() + ys.max() + 1) / 2)
            path = os.path.join(tmp, f'{side}-{name}.png')
            Image.fromarray(np.uint8(piece), 'RGBA').save(path)
            rigdraw._frames[frame] = (path, list(root), own)
            PIECES[(side, name)] = dict(frame=frame, turn=0.0, own=own)
            continue
        # the stage's share: the spread of stage 2 is drawn smaller than the take, which is kept whole for stage 3
        share = marks['stage2Share'].get(name, 1)
        own = (NEAR_PX if side == 'near' else FAR_PX) / share
        root = (t['root'][name][0] - box[0], t['root'][name][1] - box[1])
        out_px, in_px = (EDGE_L - EDGE_IN_L) * own, EDGE_IN_L * own
        if out_px + 2 > pad:
            sys.exit('NOT PROVEN: the piece is cut with less room than its dark edge is wide')
        d_out, d_in = ndimage.distance_transform_edt(~solid), ndimage.distance_transform_edt(solid)
        # the take's soft glow is cut away at its paint: a dark line with a glow outside it is two edges
        piece[..., 3] = np.where(solid, piece[..., 3], piece[..., 3] * np.clip(1.5 - d_out, 0, 1))
        # the wing's own form: darker toward its lower feathers (down its own box), toward `formRgb`
        ramp = np.clip((np.arange(piece.shape[0]) - ys.min()) / max(1, ys.max() - ys.min()), 0, 1) ** SHADE['formCurve']
        tone = 1 - (1 - np.array(SHADE['formRgb'])) * (ramp[:, None, None] * SHADE['form'])
        piece[..., :3] *= tone
        if side == 'far':
            piece[..., :3] *= np.array(SHADE['farRgb'])
        # the rig's dark line: `edge_dark_L` wide, `edge_dark_inside_L` of it inside his contour
        band = np.where(solid, np.clip(in_px - d_in + 0.5, 0, 1), np.clip(out_px - d_out + 0.5, 0, 1))
        edge = np.zeros_like(piece)
        edge[..., :3] = hexrgb(DARK)
        edge[..., 3] = band * 255
        # the shade it casts: its own shape, soft, in the dark line's colour at a share
        cast = np.zeros_like(piece)
        cast[..., :3] = hexrgb(DARK)
        cast[..., 3] = ndimage.gaussian_filter(solid.astype(np.float64), SHADE['softL'] * own) * 255 * SHADE['share']
        for kind, a in (('', piece), ('-edge', edge), ('-cast', cast)):
            path = os.path.join(tmp, f'{side}-{name}{kind}.png')
            Image.fromarray(np.uint8(np.clip(np.round(a), 0, 255)), 'RGBA').save(path)
            rigdraw._frames[frame + kind] = (path, list(root), own)
        PIECES[(side, name)] = dict(frame=frame, turn=math.radians(marks[side]['turnDeg'][name]), own=own)
        res_takes[side]['pieces'][name] = dict(paintBoxL=[round(float(xs.max() - xs.min() + 1) / own, 3), round(float(ys.max() - ys.min() + 1) / own, 3)],
                                               drawnPxPerLOfTheTake=round(own, 1), shareOfTheTake=share, turnDeg=marks[side]['turnDeg'][name],
                                               darkLinePxOfTheTake=[round(out_px, 1), round(in_px, 1)])


def place(key, what):
    """Where a wing's root (or the ring's middle) stands on a key, in L from his place: the key's withers of
    rig.json, the mark's own offset for the gait, and the key's own nudge if it has one."""
    gait = 'halt' if key in RIG['halt'] else 'gallop'
    w, off = RIG['states'][key]['withers'], marks[what]['fromWithersL'][gait]
    nudge = marks[what].get('nudgeL', {}).get(key, [0, 0])
    return (w[0] + off[0] + nudge[0], w[1] + off[1] + nudge[1])


def turned(key, side, state):
    gait = 'halt' if key in RIG['halt'] else 'gallop'
    return PIECES[(side, state)]['turn'] + math.radians(marks[side].get('gaitTurnDeg', {}).get(gait, 0))


def lay(size, origin, px, key, state, mane=0, tail=0, cape=0):
    """The rig as the painter lays it, with the far wing under all of it and the near wing's shade, the near wing
    and the ring over the mane and under the cape and the knight; `state` None lays the rig alone. Returns the
    picture and where each layer alone is paint."""
    canvas = Image.new('RGBA', size, (0, 0, 0, 0))
    plain = rigdraw.layer
    where = {n: np.zeros((size[1], size[0]), bool) for n in ('rider', 'riderWhole', 'mount', 'horse', 'far', 'near', 'ring')}

    def alone(n, a, r):
        im = Image.new('RGBA', size, (0, 0, 0, 0))
        plain(im, origin, px, n, a, r)
        return np.array(im)

    def put(cv, n, a, r, slot):
        plain(cv, origin, px, n, a, r)
        al = alone(n, a, r)[..., 3]
        where[slot] |= al > SOLID
        if slot == 'rider':
            where['riderWhole'] |= al == 255
        if n.startswith('mount-destrier/horse-'):
            where['horse'] |= al > SOLID

    def wing(cv, side):
        p = PIECES[(side, state)]
        at, turn = place(key, side), turned(key, side, state)
        if side == 'near':
            # the shade lies on the horse alone: where nothing of him is laid yet it is not laid either
            under = (at[0] + SHADE['underL'][0], at[1] + SHADE['underL'][1])
            cast = alone(p['frame'] + '-cast', under, turn).astype(np.float64)
            cast[..., 3] *= np.array(cv)[..., 3] / 255
            cv.alpha_composite(Image.fromarray(np.uint8(np.round(cast)), 'RGBA'))
        put(cv, p['frame'], at, turn, side)
        plain(cv, origin, px, p['frame'] + '-edge', at, turn)

    begun = [False]

    def watched(cv, org, p, n, a, r=0.0):
        if not begun[0]:
            begun[0] = True
            if state and state != 'folded':
                wing(cv, 'far')
        put(cv, n, a, r, 'rider' if n.startswith('rider/') else 'mount')
        if state and n.startswith('mount-destrier/edge-mane'):
            wing(cv, 'near')
            put(cv, PIECES[('far', 'ring')]['frame'], place(key, 'ring'), 0.0, 'ring')
    rigdraw.layer = watched
    try:
        rigdraw.rig(canvas, origin, px, key, mane=mane, tail=tail, cape=cape, edge=True, hang=key in RIG['halt'], cape_edge=not C.BARE)
    finally:
        rigdraw.layer = plain
    return np.array(canvas), where


def head_of(size, origin, px, key, horse):
    """The horse's head on a key: its own paint within `head.halfWideL` of the line from its poll to its muzzle."""
    st = RIG['states'][key]
    (x1, y1), (x2, y2) = st['poll'], st['muzzle']
    yy, xx = np.mgrid[0:size[1], 0:size[0]]
    lx, ly = (xx - origin[0]) / px, (yy - origin[1]) / px
    t = np.clip(((lx - x1) * (x2 - x1) + (ly - y1) * (y2 - y1)) / ((x2 - x1) ** 2 + (y2 - y1) ** 2), 0, 1)
    return horse & (np.hypot(lx - (x1 + t * (x2 - x1)), ly - (y1 + t * (y2 - y1))) <= marks['head']['halfWideL'])


def lin(rgb):
    c = rgb.astype(float) / 255
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return 0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2]


# ---- the health mark, as the first sheet lays it (src/scenes/level/mount-bar.ts)
pack_dir = os.path.join(ROOT, 'public', 'assets', 'common')
pack = json.load(open(os.path.join(pack_dir, 'pack.json')))
sheet0 = Image.open(os.path.join(pack_dir, pack['sheets'][0]['file'])).convert('RGBA')
BAR = {n: pack['frames'][f'ui-kit/health_{n}'] for n in ('track', 'fill', 'rim')}
BAR_SCALE = C.value('contact_shadow_w_L') / BAR['track']['wL']
BAR_MID = C.value('contact_shadow_h_L') / 2 + BAR['track']['hL'] * BAR['track']['ay'] * BAR_SCALE


def bar(size, origin, px):
    out = Image.new('RGBA', size, (0, 0, 0, 0))
    for n in ('track', 'fill', 'rim'):
        f = BAR[n]
        w, h = max(1, round(f['wL'] * BAR_SCALE * px)), max(1, round(f['hL'] * BAR_SCALE * px))
        im = sheet0.crop((f['x'], f['y'], f['x'] + f['w'], f['y'] + f['h'])).resize((w, h), Image.LANCZOS)
        left = origin[0] - (f['wL'] * BAR_SCALE * px / 2 if n == 'fill' else w * f['ax'])
        out.alpha_composite(im, (round(left), round(origin[1] + BAR_MID * px - h * f['ay'])))
    return np.array(out)


def patch(px):
    """A window's floors, his place, the cut about him, the palest and the darkest patch of the cut."""
    cut = first['cutL']
    floors = C.build_floors(px)
    w, h = floors[0][1].shape[1], floors[0][1].shape[0]
    origin = floors[0][2]
    x0, x1 = int(round(origin[0] - cut['side'] * px)), int(round(origin[0] + cut['side'] * px))
    y0, y1 = int(round(origin[1] - cut['up'] * px)), int(round(origin[1] + cut['down'] * px))
    if abs(origin[0] - w / 2) > 1e-9 or x0 < 0 or y0 < 0 or x1 > w or y1 > h or (x0 + x1) != w:
        sys.exit('NOT PROVEN: the cut leaves the patch or is not even about his place')
    window = (slice(y0, y1), slice(x0, x1))
    light = sorted((float(lin(f[1][window]).mean()), f[0], f[1]) for f in floors)
    return (w, h), origin, window, (('the palest', light[-1]), ('the darkest', light[0]))


def font(size, bold=False):
    return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else ''), size)


F, FB, FT = font(17), font(18, True), font(27, True)
INK, PAPER, GOLD, DIM = (236, 230, 214), (24, 22, 28), (232, 190, 96), (160, 156, 148)
PAD = 22
probe = ImageDraw.Draw(Image.new('RGB', (4, 4)))


def wrap(text, f, width):
    out, line = [], ''
    for word in text.split(' '):
        t = (line + ' ' + word).strip()
        if probe.textlength(t, font=f) <= width:
            line = t
        else:
            out.append(line); line = word
    return out + [line]


def num(v):
    return ('%.2f' % v).rstrip('0').rstrip('.')


def fill(text, facts):
    for k, v in facts.items():
        text = text.replace('{' + k + '}', str(v))
    if '{' in text:
        sys.exit('NOT PROVEN: a word of the sheet is not filled: ' + text)
    return text


# ================================================================ the working grid (scratch, for the painter's eye)
if MODE == 'grid':
    px = 300.0
    size, origin = (int(2.6 * px), int(1.9 * px)), (1.25 * px, 1.45 * px)
    keys = ['halt-1'] + GALLOP
    out = Image.new('RGB', (size[0] * len(STATES), size[1] * len(keys)), (110, 120, 96))
    for j, key in enumerate(keys):
        for i, state in enumerate(STATES):
            got, where = lay(size, origin, px, key, state)
            head = head_of(size, origin, px, key, where['horse'])
            cell = C.over(np.full((size[1], size[0], 3), (110, 120, 96), float), got)
            cell[head & where['near']] = (255, 0, 255)
            im = Image.fromarray(cell)
            d = ImageDraw.Draw(im)
            st = RIG['states'][key]
            for name, colour in (('withers', (0, 255, 255)), ('poll', (255, 255, 0)), ('muzzle', (255, 128, 0))):
                x, y = origin[0] + st[name][0] * px, origin[1] + st[name][1] * px
                d.ellipse((x - 4, y - 4, x + 4, y + 4), outline=colour, width=2)
            x, y = origin[0] + place(key, 'near')[0] * px, origin[1] + place(key, 'near')[1] * px
            d.line((x - 7, y, x + 7, y), fill=(255, 0, 0), width=2); d.line((x, y - 7, x, y + 7), fill=(255, 0, 0), width=2)
            d.text((8, 6), f'{key} {state}  on the head: {int((head & where["near"]).sum())} px', font=F, fill=(255, 255, 255))
            out.paste(im, (i * size[0], j * size[1]))
    out.save(sys.argv[2])
    shutil.rmtree(tmp)
    sys.exit(0)


# ================================================================ the film: the beat at the gallop at true speed
if MODE == 'film':
    sound = [l for l in open(os.path.join(ROOT, 'game-plan', 'SOUND.md'), encoding='utf8').read().split('\n') if l.startswith('| X023 |')]
    m = re.search(r'\| Every ([\d.]+) s: a sweep on each flank .*\| ([\d.]+) \| one-shot \|', sound[0]) if len(sound) == 1 else None
    if not m:
        sys.exit('NOT PROVEN: the row X023 of game-plan/SOUND.md no longer names the sweep\'s period and length')
    EVERY, LENGTH = float(m.group(1)), float(m.group(2))
    table = json.dumps(json.load(open(os.path.join(ROOT, 'src', 'data', 'plan-tables', 'ENEMIES-behaviours.json'))))
    m = re.search(r'`regular_move_pose_rate_per_s` \d+ frames/s Slow, \d+ Walk, \d+ Run, (\d+) Sprint', table)
    if not m:
        sys.exit('NOT PROVEN: the plan\'s table no longer names the pose rates of the gaits')
    RATE = float(m.group(1))                                    # the gallop's keys a second (index.ts, `gallopRate`)
    film = marks['film']
    FPS, SECONDS, BEGINS = film['framesASecond'], EVERY, film['beatBeginsAtS']
    shares = film['beatShares']                                 # opening, spread, opening: shares of the beat's length
    if abs(sum(shares) - 1) > 1e-9:
        sys.exit('NOT PROVEN: the shares of the beat do not make it whole')

    def ping(step, keys):
        lap = (keys - 1) * 2
        at = int(math.floor(step)) % lap
        return at if at < keys else lap - at

    def wing_at(t):
        b = (t - BEGINS) / LENGTH
        if b < 0 or b >= 1:
            return 'folded'
        return 'opening' if b < shares[0] or b >= shares[0] + shares[1] else 'spread'

    wname, px = WINDOWS[0]
    size, origin, window, picked = patch(px)
    mark = bar(size, origin, px)
    grounds = [(which, f[1], C.shadow(f[2].astype(float), origin, px)) for which, f in picked]
    sh, sw = window[0].stop - window[0].start, window[1].stop - window[1].start
    head_h, gap = 64, 10
    fw = PAD * 2 + sw + gap + sw * TIMES
    fh = PAD + head_h + len(grounds) * (26 + sh * TIMES + 12) + 30
    fw, fh = fw + fw % 2, fh + fh % 2
    frames_dir = os.path.join(tmp, 'frames')
    os.makedirs(frames_dir)
    made, counted = {}, {}
    total = int(round(SECONDS * FPS))
    for i in range(total):
        t = i / FPS
        step = t * RATE
        pose = (GALLOP[int(math.floor(step)) % len(GALLOP)], ping(step, len(RIG['mane'])), ping(step + 1, len(RIG['tail'])), ping(step / 2, len(RIG['cape'])), wing_at(t))
        if pose not in made:
            got, where = lay(size, origin, px, pose[0], pose[4], mane=pose[1], tail=pose[2], cape=pose[3])
            on_head = int((head_of(size, origin, px, pose[0], where['horse']) & where['near']).sum())
            if on_head:
                sys.exit(f'NOT PROVEN: {pose}: {on_head} pixels of the near wing lie on the horse\'s head')
            made[pose] = [C.over(C.over(g.astype(float), got).astype(float), mark)[window] for _, _, g in grounds]
        counted[pose[4]] = counted.get(pose[4], 0) + 1
        im = Image.new('RGB', (fw, fh), PAPER)
        d = ImageDraw.Draw(im)
        d.text((PAD, PAD), 'The true wing\'s beat at the gallop, a LOOK: true speed, wide screen', font=FB, fill=GOLD)
        d.text((PAD, PAD + 28), f't {t:5.2f} s   key {pose[0]}   wing {pose[4]}', font=F, fill=INK)
        y = PAD + head_h
        for (which, fname, _), s in zip(grounds, made[pose]):
            d.text((PAD, y), f'{which} floor ({fname}): true size, and 300 percent', font=F, fill=DIM)
            im.paste(Image.fromarray(s), (PAD, y + 26 + sh * TIMES - sh))
            im.paste(Image.fromarray(s).resize((sw * TIMES, sh * TIMES), Image.NEAREST), (PAD + sw + gap, y + 26))
            y += 26 + sh * TIMES + 12
        d.text((PAD, fh - 28), 'Nothing wired. Laid by a script, not by the game. The floor does not run under him.', font=F, fill=DIM)
        im.save(os.path.join(frames_dir, f'{i:05d}.png'))
    out = sys.argv[2]
    run = subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-framerate', str(FPS), '-i', os.path.join(frames_dir, '%05d.png'),
                          '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', str(film['crf']), '-movflags', '+faststart', out])
    if run.returncode != 0:
        sys.exit('NOT PROVEN: the film was not written')
    facts = dict(file=os.path.basename(out), bytes=os.path.getsize(out), size=[fw, fh], framesASecond=FPS, frames=total, seconds=SECONDS,
                 sweepEveryS=EVERY, beatLengthS=LENGTH, beatBeginsAtS=BEGINS, beatShares=shares, gallopKeysASecond=RATE,
                 framesOfEachWing=counted, posesLaid=len(made), window=wname, pxPerL=round(px, 3),
                 stated='laid by the script after the order of src/world/rider/index.ts (the key, the mane, the tail and the cape of each tick), not drawn by the game; '
                        'the floor does not run under him; the beat\'s shares are a pick, no line of the plan times the picture')
    json.dump(facts, open(os.path.join(HERE, 'proof', 'wing-edge-film.json'), 'w'), indent=1)
    print(json.dumps(facts))
    shutil.rmtree(tmp)
    sys.exit(0)


# ================================================================ the sheet
texts = json.load(open(os.path.join(HERE, 'wing-edge-sheet.json')))
res = {'note': 'MADE BY assets-src/mount-destrier/wing-edge-look.py. A LOOK: nothing of it is cut into the keys, part.json, the rig or the game. '
               'Marks by eye (wing-marks.json, wing-edge-marks.json) are STATED; what is counted on the layers and the stills is MEASURED by this script.',
       'status': STATUS, 'takes': res_takes, 'windows': {n: round(p, 3) for n, p in WINDOWS},
       'darkLine': dict(colour=DARK, wideL=EDGE_L, insideL=EDGE_IN_L), 'shade': SHADE,
       'layers': [], 'gallop': [], 'stills': [], 'floors': {}}
CELLS = {}
for wname, px in WINDOWS:
    size, origin, window, picked = patch(px)
    w, h = size
    res['floors'][wname] = {which: dict(patch=f[1], meanLight=round(f[0], 4)) for which, f in picked}
    mark = bar(size, origin, px)
    mark_at = mark[..., 3] > SOLID
    # the six keys of the gallop: no paint of the near wing on the horse's head, and how near it comes
    for key in GALLOP:
        for state in STATES:
            got, where = lay(size, origin, px, key, state)
            head = head_of(size, origin, px, key, where['horse'])
            on_head = int((head & where['near']).sum())
            if on_head:
                sys.exit(f'NOT PROVEN: {wname}, {key}, {state}: {on_head} pixels of the near wing lie on the horse\'s head')
            gap = float(ndimage.distance_transform_edt(~head)[where['near']].min()) / px
            res['gallop'].append(dict(window=wname, key=key, state=state, nearWingOnTheHead=on_head, leastGapL=round(gap, 3), headPixels=int(head.sum()),
                                      nearRootL=[round(v, 4) for v in place(key, 'near')]))
    for key, _ in KEYS:
        off, off_where = lay(size, origin, px, key, None)
        laid = {}
        for state in STATES:
            on, where = lay(size, origin, px, key, state)
            laid[state] = on
            rider, mount = where['rider'], where['mount']
            if not np.array_equal(rider, off_where['rider']):
                sys.exit(f'NOT PROVEN: {wname}, {key}, {state}: the rider is not laid as without the wing')
            changed_on_rider = int(((on != off).any(-1) & where['riderWhole']).sum())
            if changed_on_rider:
                sys.exit(f'NOT PROVEN: {wname}, {key}, {state}: the wing changes {changed_on_rider} pixels of the rider')
            row = dict(window=wname, pxPerL=round(px, 2), key=key, state=state, riderPixelsChangedByTheWing=changed_on_rider)
            for side in ('near', 'far', 'ring'):
                m = where[side]
                if not m.any():
                    row[side] = None
                    continue
                ys, xs = np.nonzero(m)
                later = rider if side != 'far' else (rider | mount | where['near'] | where['ring'])
                row[side] = dict(pixels=int(m.sum()), sharebehindTheRiderPct=round(100 * float((m & rider).sum()) / float(m.sum()), 1),
                                 seen=int((m & ~later).sum()),
                                 boxFromHisPlaceL=[round((xs.min() - origin[0]) / px, 3), round((ys.min() - origin[1]) / px, 3),
                                                   round((xs.max() + 1 - origin[0]) / px, 3), round((ys.max() + 1 - origin[1]) / px, 3)],
                                 onTheHealthMark=int((m & mark_at).sum()))
            # the far wing and the lance's gold head: how far before the lance's point its paint ends
            if row['far']:
                row['farWingEndsBeforeTheLancePointL'] = round(RIG['lance'][0] - row['far']['boxFromHisPlaceL'][2], 3)
            res['layers'].append(row)
        for which, (lum, fname, floor) in picked:
            ground = C.shadow(floor.astype(float), origin, px)
            stills = {}
            for state in STATES:
                right = C.over(C.over(ground.astype(float), laid[state]).astype(float), mark)
                left = C.over(C.over(ground.astype(float), laid[state][:, ::-1]).astype(float), mark)
                stills[(state, 'right')], stills[(state, 'left')] = right[window], left[window]
            names = list(stills)
            for i, a in enumerate(names):
                for b in names[i + 1:]:
                    if np.array_equal(stills[a], stills[b]):
                        sys.exit(f'NOT PROVEN: {wname}, {fname}, {key}: the still {a} equals the still {b}')
            for (state, facing), s in stills.items():
                bare = off if facing == 'right' else off[:, ::-1]
                base = C.over(C.over(ground.astype(float), bare).astype(float), mark)[window]
                d = np.abs(s.astype(int) - base.astype(int)).max(-1) >= DIFFER
                if not d.any():
                    sys.exit(f'NOT PROVEN: {wname}, {fname}, {key}, {state}, {facing}: the still equals the rig without the wing')
                about = ndimage.binary_dilation(d, iterations=max(2, int(px * 0.2))) & ~ndimage.binary_dilation(d, iterations=2)
                res['stills'].append(dict(window=wname, floor=fname, which=which, key=key, state=state, facing=facing, pixelsTheWingChanged=int(d.sum()),
                                          wingOverFloorLight=round(float(np.median(lin(s[d]))) / float(np.median(lin(ground[window][about]))), 2)))
            CELLS[(wname, which, key)] = stills


def worst(side, field):
    return max(r[side][field] for r in res['layers'] if r[side])


def area(state):
    rows = [r['near']['pixels'] / r['pxPerL'] ** 2 for r in res['layers'] if r['state'] == state]
    return sum(rows) / len(rows)


film_json = os.path.join(HERE, 'proof', 'wing-edge-film.json')
film = json.load(open(film_json)) if os.path.exists(film_json) else None
if film is None:
    sys.exit('NOT PROVEN: the film\'s facts are not written yet: run `film` first')
FACTS = dict(
    dark=DARK, edgeL=num(EDGE_L * 1000) + ' thousandths of an L', edgePxWide=num(EDGE_L * WINDOWS[0][1]), edgePxPhone=num(EDGE_L * WINDOWS[1][1]),
    castShare=num(100 * SHADE['share']), castDownL=num(SHADE['underL'][1]), form=num(100 * SHADE['form']), far=num(100 * (1 - min(SHADE['farRgb']))),
    spreadShare=num(100 * marks['stage2Share']['spread']),
    riderChanged=sum(r['riderPixelsChangedByTheWing'] for r in res['layers']),
    onMark=sum(r[s]['onTheHealthMark'] for r in res['layers'] for s in ('near', 'far', 'ring') if r[s]),
    nearBehind=num(worst('near', 'sharebehindTheRiderPct')), farBehind=num(worst('far', 'sharebehindTheRiderPct')),
    gallopKeys=len(GALLOP), onHead=sum(r['nearWingOnTheHead'] for r in res['gallop']),
    headGapLeast=num(min(r['leastGapL'] for r in res['gallop'])), headGapMost=num(max(r['leastGapL'] for r in res['gallop'])),
    headHalf=num(marks['head']['halfWideL']),
    lanceGapLeast=num(min(r['farWingEndsBeforeTheLancePointL'] for r in res['layers'] if r['far'])),
    foldedArea=num(area('folded')), openingArea=num(area('opening')), spreadArea=num(area('spread')),
    lightPalest=num(min(s['wingOverFloorLight'] for s in res['stills'] if s['which'] == 'the palest')),
    lightDarkest=num(min(s['wingOverFloorLight'] for s in res['stills'] if s['which'] == 'the darkest')),
    markedKeys=1 + len(GALLOP), horseKeys=sum(1 for f in rigdraw.PARTS['mount-destrier']['frames'] if f['name'].startswith('horse-')),
    filmSeconds=num(film['seconds']), filmFps=film['framesASecond'], filmEvery=num(film['sweepEveryS']), filmBeat=num(film['beatLengthS']),
    filmRate=num(film['gallopKeysASecond']), filmBegins=num(film['beatBeginsAtS']),
    filmOpening=film['framesOfEachWing'].get('opening', 0), filmSpread=film['framesOfEachWing'].get('spread', 0), filmFolded=film['framesOfEachWing'].get('folded', 0),
    filmSize=' by '.join(str(v) for v in film['size']), filmBytes=f"{film['bytes']:,}", filmPoses=film['posesLaid'],
)
res['facts'], res['film'] = FACTS, film


def page(wname, px, which):
    fname = res['floors'][wname][which]['patch']
    sample = CELLS[(wname, which, KEYS[0][0])][(STATES[0], 'right')]
    sh, sw = sample.shape[:2]
    cell_w = sw + 10 + sw * TIMES
    width = PAD * 2 + 3 * cell_w + 2 * 26
    body = width - 2 * PAD
    title = fill(texts['title'], dict(window=wname, px=num(px), which=which, floor=fname))
    intro = [l for t in texts['pageIntro'] for l in wrap(fill(t, FACTS), F, body)]
    row_h = 26 + sh * TIMES + 14
    height = PAD + 40 + len(intro) * 23 + 14 + len(KEYS) * (34 + 2 * row_h) + 3 * 23 + PAD
    im = Image.new('RGB', (width, height), PAPER)
    d = ImageDraw.Draw(im)
    y = PAD
    d.text((PAD, y), title, font=FT, fill=GOLD); y += 40
    for l in intro:
        d.text((PAD, y), l, font=F, fill=INK); y += 23
    y += 14
    for key, head in KEYS:
        d.text((PAD, y), f'{head} (the key {key})', font=FT, fill=GOLD); y += 34
        for facing in ('right', 'left'):
            x = PAD
            for state in STATES:
                s = CELLS[(wname, which, key)][(state, facing)]
                d.text((x, y), f'facing {facing}: {texts["states"][state]}', font=FB, fill=INK)
                d.text((x, y + 26 + sh * TIMES - sh - 22), 'true size', font=F, fill=DIM)
                im.paste(Image.fromarray(s), (x, y + 26 + sh * TIMES - sh))
                im.paste(Image.fromarray(s).resize((sw * TIMES, sh * TIMES), Image.NEAREST), (x + sw + 10, y + 26))
                x += cell_w + 26
            y += row_h
    y += 6
    for l in wrap(STATUS, F, body):
        d.text((PAD, y), l, font=F, fill=DIM); y += 23
    im = im.crop((0, 0, width, min(height, y + PAD)))
    return im, f'Dusk Knight - The true wing with the dark edge and a shade, LOOK 2, {wname}, {which} floor of land 1 - {im.width}x{im.height}.jpg'


def words():
    width = 1900
    body = width - 2 * PAD
    lines = [(FT, GOLD, texts['wordsTitle'], 40)]
    for t in texts['intro']:
        for l in wrap(fill(t, FACTS), F, body):
            lines.append((F, INK, l, 23))
        lines.append((F, INK, '', 8))
    for head, rows in texts['foot']:
        lines.append((F, INK, '', 9))
        for l in wrap(head, FB, body):
            lines.append((FB, GOLD, l, 25))
        for t in rows:
            for i, l in enumerate(wrap(fill(t, FACTS), F, body - 24)):
                lines.append((F, INK, ('- ' if i == 0 else '  ') + l, 23))
    lines.append((F, INK, '', 12))
    for l in wrap(STATUS, F, body):
        lines.append((F, DIM, l, 23))
    height = 2 * PAD + sum(l[3] for l in lines)
    im = Image.new('RGB', (width, height), PAPER)
    d = ImageDraw.Draw(im)
    y = PAD
    for f, colour, text, step in lines:
        d.text((PAD, y), text, font=f, fill=colour); y += step
    return im, f'Dusk Knight - The true wing with the dark edge and a shade, LOOK 2, the words, what was measured and the faults - {im.width}x{im.height}.png'


PROOF = os.path.join(HERE, 'proof')
for old in os.listdir(PROOF):
    if old.startswith('Dusk Knight - The true wing with the dark edge and a shade, LOOK 2'):
        _removes_nothing(os.path.join(PROOF, old))
res['pages'] = []
made = [page(wname, px, which) for wname, px in WINDOWS for which in ('the palest', 'the darkest')] + [words()]
for im, name in made:
    path = os.path.join(tmp, 'page' + os.path.splitext(name)[1])
    im.save(path, quality=QUALITY) if name.endswith('.jpg') else im.save(path, optimize=True)
    size = os.path.getsize(path)
    if size >= MOST:
        sys.exit(f'NOT PROVEN: {name} is {size} bytes')
    shutil.move(path, os.path.join(PROOF, name))
    res['pages'].append(dict(file='proof/' + name, bytes=size))
    print(size, name)
json.dump(res, open(os.path.join(PROOF, 'wing-edge-look.json'), 'w'), indent=1)
shutil.rmtree(tmp)
