#!/usr/bin/env python3
"""A LOOK, nothing cut, nothing wired: the true wing at the flank of the Destrier (Holy stage 2, Wings of Light;
the lead's order of Dec 6, 2026, 11:19 PM MT: "one sheet: the destrier and knight at stage 2 with the small folded
wings as your mutation pictures hold them, and beside it the wings OPENING ONCE at the sweep (the fewest keys that
read as one beat: your pick, said), facing right and facing left, at the halt and at the gallop, on the palest and
the darkest floor of land 1, the computer at the closer start and the upright phone, at true size and at 300
percent; with your own list of faults").

  python3 assets-src/mount-destrier/wing-look.py

Reads the two takes (original/t1_wing.png: the near wing folded, opening, spread; original/t2_wing.png: the far
wing opening, spread, and the ring), the marks told by eye (wing-marks.json), the rig as the painter lays it
(assets-src/rider/rigdraw.py), the build's own LA1 floor and the contact shadow (assets-src/rider/contrast-pass.py),
the windows' px a L at the closer start (assets-src/rider/proof/closer-built.json) and the pictures of the health
mark out of the pack on this disk (public/assets/common/, read, never committed by this folder). Writes
proof/wing-look.json and four pages under proof/. The pieces are kept in a thrown-away folder only: no key, no
part.json, no rig and nothing of the game is changed.

Each page sets three states side by side (folded, opening, spread), facing right and facing left: the script
stops with NOT PROVEN unless every pair of stills of one row differs pixel for pixel, unless the still facing
left is the still facing right mirrored about his place and no other, and unless the wing changes no pixel of the
rider. It measures on the layers themselves how much of each wing lies behind the rider and whether any of it
reaches the health mark.
"""
import importlib.util, io, json, math, os, shutil, subprocess, sys, tempfile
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

MOST, QUALITY = 3_000_000, 92
STATUS = ("Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store "
          "or given a copyright line before Brandon's word in writing.")
marks = json.load(open(os.path.join(HERE, 'wing-marks.json')))
texts = json.load(open(os.path.join(HERE, 'wing-sheet.json')))
closer = json.load(open(os.path.join(RIDER, 'proof', 'closer-built.json')))
WINDOWS = [(closer['windows'][k]['name'], closer['windows'][k]['drawnPxPerL']) for k in marks['windows']]
STATES, TIMES, DIFFER = marks['states'], marks['times'], marks['differBy']
KEYS = [('halt-1', 'AT THE HALT'), ('gallop-1', 'AT THE GALLOP')]
SOLID = 128                                                  # a pixel is paint over this alpha (the takes leave a soft glow under it)

# ---- the takes: each piece cut out by its own box, its root mark kept
tmp = tempfile.mkdtemp(prefix='wing-look-')
NEAR_PX = marks['takes']['near']['pxPerL']
FAR_PX = NEAR_PX / marks['takes']['far']['shareOfNear']
PIECES, res_takes = {}, {}
for side, t in marks['takes'].items():
    take = Image.open(os.path.join(HERE, t['file'])).convert('RGBA')
    ta = np.array(take)
    lab, n = ndimage.label(ndimage.binary_dilation(ta[..., 3] > SOLID, iterations=4))
    boxes = sorted(((sl[1].start, sl[0].start, sl[1].stop, sl[0].stop) for sl in ndimage.find_objects(lab)
                    if (sl[1].stop - sl[1].start) * (sl[0].stop - sl[0].start) > 4000), key=lambda b: b[0])
    if len(boxes) != len(t['pieces']):
        sys.exit(f'NOT PROVEN: {t["file"]} holds {len(boxes)} pieces, the marks name {len(t["pieces"])}')
    res_takes[side] = dict(file=t['file'], model='gpt_image_2_6_flare', size=list(take.size), pieces={})
    for name, b in zip(t['pieces'], boxes):
        pad = marks['piecePadPx']
        box = (max(0, b[0] - pad), max(0, b[1] - pad), min(take.width, b[2] + pad), min(take.height, b[3] + pad))
        piece = take.crop(box)
        path = os.path.join(tmp, f'{side}-{name}.png')
        piece.save(path)
        solid = np.array(piece)[..., 3] > SOLID
        ys, xs = np.nonzero(solid)
        if name == 'ring':
            own = (xs.max() - xs.min() + 1) / marks['ringWideL']
            root = ((xs.min() + xs.max() + 1) / 2, (ys.min() + ys.max() + 1) / 2)
            turn = 0.0
        else:
            own = NEAR_PX if side == 'near' else FAR_PX
            root = (t['root'][name][0] - box[0], t['root'][name][1] - box[1])
            turn = math.radians(t['turnDeg'][name])
        PIECES[(side, name)] = dict(frame=f'mount-destrier/wing-look-{side}-{name}', root=root, turn=turn, own=own)
        rigdraw._frames[PIECES[(side, name)]['frame']] = (path, list(root), own)
        res_takes[side]['pieces'][name] = dict(box=list(box), paintBoxPx=[int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1)],
                                               paintBoxL=[round(float(xs.max() - xs.min() + 1) / own, 3), round(float(ys.max() - ys.min() + 1) / own, 3)],
                                               paintPixels=int(solid.sum()), softPixels=int(((np.array(piece)[..., 3] > 0) & ~solid).sum()),
                                               takePxPerL=round(own, 1), turnDeg=round(math.degrees(turn), 1))


def wings(key, state):
    """What a state adds to the rig of a key: (the far side's layers, the near side's layers), each (frame, at, turn)."""
    k = marks['keys'][key]
    ring = PIECES[('far', 'ring')]
    near = [(PIECES[('near', state)]['frame'], k['nearRoot'], PIECES[('near', state)]['turn']), (ring['frame'], k['ring'], 0.0)]
    far = [] if state == 'folded' else [(PIECES[('far', state)]['frame'], k['farRoot'], PIECES[('far', state)]['turn'])]
    return far, near


def lay(size, origin, px, key, state):
    """The rig as the painter lays it, with the far wing under all of it and the near wing and the ring over the
    mane and under the cape and the knight; `state` None lays the rig alone. Returns the picture and, for the
    layers alone, where each is paint: the rider (cape, knight, their edges), the mount, each wing, the ring."""
    canvas = Image.new('RGBA', size, (0, 0, 0, 0))
    plain = rigdraw.layer
    far, near = wings(key, state) if state else ([], [])
    where = {n: np.zeros((size[1], size[0]), bool) for n in ('rider', 'riderWhole', 'mount', 'far', 'near', 'ring')}

    def alone(n, a, r):
        im = Image.new('RGBA', size, (0, 0, 0, 0))
        plain(im, origin, px, n, a, r)
        return np.array(im)[..., 3]

    def put(cv, n, a, r, slot):
        plain(cv, origin, px, n, a, r)
        al = alone(n, a, r)
        where[slot] |= al > SOLID
        if slot == 'rider':
            where['riderWhole'] |= al == 255           # where a layer of the rider lets nothing through

    first = [True]

    def watched(cv, org, p, n, a, r=0.0):
        if first[0]:
            first[0] = False
            for f in far:
                put(cv, *f, 'far')
        put(cv, n, a, r, 'rider' if n.startswith('rider/') else 'mount')
        if n.startswith('mount-destrier/edge-mane'):
            put(cv, *near[0], 'near') if near else None
            put(cv, *near[1], 'ring') if near else None
    rigdraw.layer = watched
    try:
        rigdraw.rig(canvas, origin, px, key, edge=True, hang=key in rigdraw.RIG['halt'], cape_edge=not C.BARE)
    finally:
        rigdraw.layer = plain
    return np.array(canvas), where


def lin(rgb):
    c = rgb.astype(float) / 255
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return 0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2]


# ---- the health mark, as src/scenes/level/mount-bar.ts lays it: as long as his shadow is wide, its top on the
# shadow's lower edge, listed over the bodies; the pictures are the pack's own
pack_dir = os.path.join(ROOT, 'public', 'assets', 'common')
pack = json.load(open(os.path.join(pack_dir, 'pack.json')))
sheet0 = Image.open(os.path.join(pack_dir, pack['sheets'][0]['file'])).convert('RGBA')
BAR = {n: pack['frames'][f'ui-kit/health_{n}'] for n in ('track', 'fill', 'rim')}
BAR_SCALE = C.value('contact_shadow_w_L') / BAR['track']['wL']
BAR_MID = C.value('contact_shadow_h_L') / 2 + BAR['track']['hL'] * BAR['track']['ay'] * BAR_SCALE     # under his place, in L


def bar(size, origin, px):
    out = Image.new('RGBA', size, (0, 0, 0, 0))
    for n in ('track', 'fill', 'rim'):
        f = BAR[n]
        w, h = max(1, round(f['wL'] * BAR_SCALE * px)), max(1, round(f['hL'] * BAR_SCALE * px))
        im = sheet0.crop((f['x'], f['y'], f['x'] + f['w'], f['y'] + f['h'])).resize((w, h), Image.LANCZOS)
        left = origin[0] - (f['wL'] * BAR_SCALE * px / 2 if n == 'fill' else w * f['ax'])
        out.alpha_composite(im, (round(left), round(origin[1] + BAR_MID * px - h * f['ay'])))
    return np.array(out)


# ---- the stills
cut = marks['cutL']
res = {'note': 'MADE BY assets-src/mount-destrier/wing-look.py. A LOOK: nothing of it is cut into the keys, part.json, the rig or the game. '
               'Marks by eye (wing-marks.json) are STATED; what is counted on the layers and the stills is MEASURED by this script.',
       'status': STATUS, 'takes': res_takes, 'windows': {n: round(p, 3) for n, p in WINDOWS},
       'healthMark': dict(scale=round(BAR_SCALE, 4), middleUnderHisPlaceL=round(BAR_MID, 4), wideL=C.value('contact_shadow_w_L')),
       'layers': [], 'stills': [], 'floors': {}}
CELLS = {}
for wname, px in WINDOWS:
    floors = C.build_floors(px)
    w, h = floors[0][1].shape[1], floors[0][1].shape[0]
    origin = floors[0][2]
    if abs(origin[0] - w / 2) > 1e-9:
        sys.exit('NOT PROVEN: his place is not the middle of the patch, the mirror would move him')
    x0, x1 = int(round(origin[0] - cut['side'] * px)), int(round(origin[0] + cut['side'] * px))
    y0, y1 = int(round(origin[1] - cut['up'] * px)), int(round(origin[1] + cut['down'] * px))
    if x0 < 0 or y0 < 0 or x1 > w or y1 > h or (x0 + x1) != w:
        sys.exit('NOT PROVEN: the cut leaves the patch or is not even about his place')
    window = (slice(y0, y1), slice(x0, x1))
    # the palest and the darkest of the nine patches: the mean light of the cut itself
    light = sorted((float(lin(f[1][window]).mean()), f[0], f[1]) for f in floors)
    picked = (('the palest', light[-1]), ('the darkest', light[0]))
    res['floors'][wname] = {which: dict(patch=f[1], meanLight=round(f[0], 4)) for which, f in picked}
    mark = bar((w, h), origin, px)
    mark_at = mark[..., 3] > SOLID
    for key, _ in KEYS:
        off, off_where = lay((w, h), origin, px, key, None)
        laid = {}
        for state in STATES:
            on, where = lay((w, h), origin, px, key, state)
            laid[state] = on
            rider, mount = where['rider'], where['mount']
            if not np.array_equal(rider, off_where['rider']):
                sys.exit(f'NOT PROVEN: {wname}, {key}, {state}: the rider is not laid as without the wing')
            changed_on_rider = int(((on != off).any(-1) & where['riderWhole']).sum())
            if changed_on_rider:
                sys.exit(f'NOT PROVEN: {wname}, {key}, {state}: the wing changes {changed_on_rider} pixels of the rider')
            # the rider's rim is soft (a pixel of his edge lets some of what lies under it through): counted, not hidden
            row = dict(window=wname, pxPerL=round(px, 2), key=key, state=state, riderPixelsChangedByTheWing=changed_on_rider,
                       pixelsOfTheRidersSoftRimTheWingShowsThrough=int(((on != off).any(-1) & rider & ~where['riderWhole']).sum()))
            for side in ('near', 'far', 'ring'):
                m = where[side]
                if not m.any():
                    row[side] = None
                    continue
                ys, xs = np.nonzero(m)
                later = rider if side != 'far' else (rider | mount | where['near'] | where['ring'])
                row[side] = dict(pixels=int(m.sum()), behindTheRider=int((m & rider).sum()),
                                 sharebehindTheRiderPct=round(100 * float((m & rider).sum()) / float(m.sum()), 1),
                                 seen=int((m & ~later).sum()),
                                 boxFromHisPlaceL=[round((xs.min() - origin[0]) / px, 3), round((ys.min() - origin[1]) / px, 3),
                                                   round((xs.max() + 1 - origin[0]) / px, 3), round((ys.max() + 1 - origin[1]) / px, 3)],
                                 onTheHealthMark=int((m & mark_at).sum()))
            ys = np.nonzero(off[..., 3] > SOLID)[0]
            row['rigTopFromHisPlaceL'] = round((ys.min() - origin[1]) / px, 3)
            ys = np.nonzero(mark_at)[0]
            row['healthMarkTopFromHisPlaceL'] = round((ys.min() - origin[1]) / px, 3)
            res['layers'].append(row)
        for which, (lum, fname, floor) in picked:
            ground = C.shadow(floor.astype(float), origin, px)
            stills = {}
            for state in STATES:
                right = C.over(C.over(ground.astype(float), laid[state]).astype(float), mark)
                # facing left: the rig mirrored whole about his place (src/world/rider/index.ts), the floor, his shadow and the mark as they lie
                left = C.over(C.over(ground.astype(float), laid[state][:, ::-1]).astype(float), mark)
                stills[(state, 'right')], stills[(state, 'left')] = right[window], left[window]
            names = list(stills)
            for i, a in enumerate(names):
                for b in names[i + 1:]:
                    if np.array_equal(stills[a], stills[b]):
                        sys.exit(f'NOT PROVEN: {wname}, {fname}, {key}: the still {a} equals the still {b}')
            plain_right = C.over(C.over(ground.astype(float), off).astype(float), mark)[window]
            for (state, facing), s in stills.items():
                base = plain_right if facing == 'right' else C.over(C.over(ground.astype(float), off[:, ::-1]).astype(float), mark)[window]
                d = np.abs(s.astype(int) - base.astype(int)).max(-1) >= DIFFER
                if not d.any():
                    sys.exit(f'NOT PROVEN: {wname}, {fname}, {key}, {state}, {facing}: the still equals the rig without the wing')
                # the wing's paint against the floor about it: the middle light of what the wing changed over the floor's
                about = ndimage.binary_dilation(d, iterations=max(2, int(px * 0.2))) & ~ndimage.binary_dilation(d, iterations=2)
                res['stills'].append(dict(window=wname, floor=fname, which=which, key=key, state=state, facing=facing,
                                          pixelsTheWingChanged=int(d.sum()),
                                          wingRgb=[int(v) for v in np.median(s[d], axis=0)],
                                          wingOverFloorLight=round(float(np.median(lin(s[d]))) / float(np.median(lin(ground[window][about]))), 2)))
            CELLS[(wname, which, key)] = stills

# ---- the mutation pictures
MU = []
for m in marks['mu']['pictures']:
    blob = subprocess.run(['git', '-C', ROOT, 'show', 'HEAD:' + m['file']], capture_output=True)
    if blob.returncode != 0:
        sys.exit('NOT PROVEN: the mutation picture is not in this clone: ' + m['file'])
    MU.append((m, Image.open(io.BytesIO(blob.stdout)).convert('RGB').crop(tuple(m['box']))))
res['mu'] = [dict(name=m['name'], file=m['file'], wingBoxL=[round((m['wingBox'][2] - m['wingBox'][0]) / marks['mu']['pxPerL'], 3),
                                                             round((m['wingBox'][3] - m['wingBox'][1]) / marks['mu']['pxPerL'], 3)], stated='marks by eye') for m, _ in MU]

# ---- what it would cost to cut: the six pictures at the part's own cut, four bytes a pixel, no packer run
part_px = {'today': pack['pxPerL'], 'closer': pack['parts']['mount-destrier']['pxPerL']}
cost = {}
for cut_name, ppl in part_px.items():
    rows = {}
    for (side, name), p in PIECES.items():
        b = res_takes[side]['pieces'][name]['paintBoxL']
        wpx, hpx = math.ceil(b[0] * ppl) + 2, math.ceil(b[1] * ppl) + 2
        rows[f'{side} {name}'] = dict(px=[wpx, hpx], bytes=wpx * hpx * 4)
    cost[cut_name] = dict(pxPerL=round(ppl, 3), frames=rows, bytes=sum(r['bytes'] for r in rows.values()),
                          shareOfThePackPct=round(100 * sum(r['bytes'] for r in rows.values()) / pack['memoryBytes'], 2))
res['cost'] = dict(stated='the frames\' own boxes at the cut, 4 bytes a pixel, a pixel of room each side; no packer was run',
                   packMemoryBytes=pack['memoryBytes'], **cost)

# ---- the pages
INK, PAPER, GOLD, DIM = (236, 230, 214), (24, 22, 28), (232, 190, 96), (160, 156, 148)
PAD = 22


def font(size, bold=False):
    return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else ''), size)


F, FB, FT = font(17), font(18, True), font(27, True)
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


def worst(side, field):
    rows = [r[side] for r in res['layers'] if r[side]]
    return max(r[field] for r in rows)


BEAT = ['near opening', 'near spread', 'far opening', 'far spread']


def seen_share(state):
    rows = [100 * r['far']['seen'] / r['far']['pixels'] for r in res['layers'] if r['state'] == state]
    return f'{num(min(rows))} to {num(max(rows))}'


def bytes_of(cut_name, names):
    return sum(cost[cut_name]['frames'][n]['bytes'] for n in names)


FACTS = dict(
    keys=len(PIECES),
    nearBehind=num(worst('near', 'sharebehindTheRiderPct')), farBehind=num(worst('far', 'sharebehindTheRiderPct')),
    ringBehind=num(worst('ring', 'sharebehindTheRiderPct')),
    onMark=sum(r[s]['onTheHealthMark'] for r in res['layers'] for s in ('near', 'far', 'ring') if r[s]),
    riderChanged=sum(r['riderPixelsChangedByTheWing'] for r in res['layers']),
    lowestWing=num(-max(r[s]['boxFromHisPlaceL'][3] for r in res['layers'] for s in ('near', 'far') if r[s])),
    markTop=num(min(r['healthMarkTopFromHisPlaceL'] for r in res['layers'])),
    highestWing=num(-min(r[s]['boxFromHisPlaceL'][1] for r in res['layers'] for s in ('near', 'far') if r[s])),
    rigTop=num(-max(r['rigTopFromHisPlaceL'] for r in res['layers'])),
    bytesToday=f"{cost['today']['bytes']:,}", pctToday=num(cost['today']['shareOfThePackPct']), pxToday=num(cost['today']['pxPerL']),
    bytesCloser=f"{cost['closer']['bytes']:,}", pctCloser=num(cost['closer']['shareOfThePackPct']), pxCloser=num(cost['closer']['pxPerL']),
    foldedL=' by '.join(num(v) for v in res_takes['near']['pieces']['folded']['paintBoxL']),
    spreadL=' by '.join(num(v) for v in res_takes['near']['pieces']['spread']['paintBoxL']),
    mu5L=' by '.join(num(v) for v in res['mu'][0]['wingBoxL']), mu6L=' by '.join(num(v) for v in res['mu'][1]['wingBoxL']),
    farSeenOpening=seen_share('opening'), farSeenSpread=seen_share('spread'),
    restBytesToday=f"{bytes_of('today', ['near folded']):,}", beatBytesToday=f"{bytes_of('today', BEAT):,}", ringBytesToday=f"{bytes_of('today', ['far ring']):,}",
    restBytesCloser=f"{bytes_of('closer', ['near folded']):,}", beatBytesCloser=f"{bytes_of('closer', BEAT):,}", ringBytesCloser=f"{bytes_of('closer', ['far ring']):,}",
    fewerBytesToday=f"{bytes_of('today', ['near opening', 'far opening']):,}", fewerBytesCloser=f"{bytes_of('closer', ['near opening', 'far opening']):,}",
    wingKeys=len(PIECES) - 1, beatKeys=len(BEAT), horseKeys=sum(1 for f in rigdraw.PARTS['mount-destrier']['frames'] if f['name'].startswith('horse-')),
    markedKeys=len(marks['keys']), farShare=num(100 * marks['takes']['far']['shareOfNear']),
    lightPalest=num(min(s['wingOverFloorLight'] for s in res['stills'] if s['which'] == 'the palest')),
    lightDarkest=num(min(s['wingOverFloorLight'] for s in res['stills'] if s['which'] == 'the darkest')),
)
res['facts'] = FACTS


def page(wname, px, which):
    """One page of stills: a window on a floor; the words stand once, on the page of words."""
    fname = res['floors'][wname][which]['patch']
    sample = CELLS[(wname, which, KEYS[0][0])][(STATES[0], 'right')]
    sh, sw = sample.shape[:2]
    cell_w = sw + 10 + sw * TIMES
    width = PAD * 2 + 3 * cell_w + 2 * 26
    body = width - 2 * PAD
    title = fill(texts['title'], dict(window=wname, px=num(px), which=which, floor=fname))
    intro = [l for t in texts['pageIntro'] for l in wrap(fill(t, FACTS), F, body)]
    mu_h = max(im.height for _, im in MU) // 2
    row_h = 26 + sh * TIMES + 14
    height = PAD + 40 + len(intro) * 23 + 14 + 26 + mu_h + 20 + len(KEYS) * (34 + 2 * row_h) + 3 * 23 + PAD
    im = Image.new('RGB', (width, height), PAPER)
    d = ImageDraw.Draw(im)
    y = PAD
    d.text((PAD, y), title, font=FT, fill=GOLD); y += 40
    for l in intro:
        d.text((PAD, y), l, font=F, fill=INK); y += 23
    y += 14
    d.text((PAD, y), texts['muHead'], font=FB, fill=GOLD); y += 26
    x = PAD
    for m, pic in MU:
        small = pic.resize((pic.width // 2, pic.height // 2), Image.LANCZOS)
        im.paste(small, (x, y))
        d.text((x + small.width + 10, y), m['name'], font=FB, fill=INK)
        for i, l in enumerate(wrap(m['file'], F, 520)):
            d.text((x + small.width + 10, y + 26 + i * 22), l, font=F, fill=DIM)
        x += small.width + 10 + 540
    y += mu_h + 20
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
    return im, f'Dusk Knight - The true wing at the flank LOOK, {wname}, {which} floor of land 1 - {im.width}x{im.height}.jpg'


def words():
    """The page of words: the order, the picks, what was measured, the cost, the faults. No still on it."""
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
    return im, f'Dusk Knight - The true wing at the flank LOOK, the words, what was measured, the cost and the faults - {im.width}x{im.height}.png'


PROOF = os.path.join(HERE, 'proof')
for old in os.listdir(PROOF):
    if old.startswith('Dusk Knight - The true wing at the flank LOOK'):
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
json.dump(res, open(os.path.join(PROOF, 'wing-look.json'), 'w'), indent=1)
shutil.rmtree(tmp)
