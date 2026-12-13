#!/usr/bin/env python3
"""Cuts the sheets the picture tool returned (original/, bytes untouched) into one file a key (keys/).

  python3 assets-src/body-la1-castellan-vane/cut-keys.py        from the repo's root

What it does, and nothing else:
  1. reads keys.json: which key stands where on each sheet, left to right ('yardstick' is figure 1, the passed-in
     figure asked unchanged; 'unused' a pose of a kept sheet that is no key);
  2. parts a sheet into its figures by the pieces of paint that hang together (a loose fleck goes to the figure
     nearest to it), so nothing is cut by eye;
  3. THE SCALE, one factor a sheet, so that he is the same man in every key of all three phases:
       the canvas over the approved picture   reference.heightPx over the rows of Phase I's body in the approved
                                              picture (reference.approvedBody), ONE number for the three phases,
                                              which stand on the approved picture at one scale;
       the approved picture over the sheet    one over (the row's factor, rows.py) over (how much larger the tool
                                              drew the yardstick than it was passed in). THE YARDSTICK'S SIZE: the
                                              passed-in figure, on flat grey, is laid over the take's figure 1 at every
                                              size from YARD_LOW to YARD_HIGH where the grey values agree best (the
                                              normalised cross-correlation of OpenCV's matchTemplate); a sheet whose
                                              yardstick agrees less than YARD_SEEN, or best at an edge of the sizes
                                              asked, stops the cut; a sheet keys.json names in `redrawn` (the tool
                                              drew its figure 1 afresh, stockier, with a larger blade: seen by eye) is
                                              found down to YARD_REDRAWN if the size lies within YARD_TALL of its
                                              box's height, and its keys say so in the index. The box's height and breadth over the passed-in
                                              figure's are written beside it and rule nothing: the tool moves a
                                              halberd's head or a banner's tail in a figure it was asked to leave, and
                                              the box moves with them (four sheets of the first cut parted by 4 to 8
                                              percent between tall and broad);
     A RETAKE OF A KEY whose own cut figure was passed in with its body asked unchanged (keys.json, `sizeOf`;
     rest-row.py, head-row.py) is cut by the size read on THAT figure, the same fit, so that the body under the new
     paint is the size it was; figure 1 must still be found, and both sizes are written. `sizeOf` names one key, or
     a list of keys of the sheet, each then cut by its own body. THE BODY ALONE is laid: the passed-in figure
     without the upper BODY_FROM share of its height, because the head there was asked anew and a head that
     differs pulls the fit (the thrust's tell: its second key read 0.995 with the head and 1.04 without, where a
     probe of the silhouettes below the collar read 1.035; the rest's take reads 1.025 either way);
  4. sets each key on one canvas with its lowest paint on the foot's line (or the row keys.json names in `ground`)
     and the middle of its stance on the foot's column: the stance is read on the body alone (the largest piece of
     paint), in the lowest FOOT share of its height; where a planted butt, a blade on the ground or a cloak's hem
     widens it, keys.json names the boots' own columns on the sheet (`stance`); a run of columns thinner than THIN of
     the body's height is taken for a planted butt and not counted;
  5. the three keys named in `approved` are the approved picture's own figures (original/approved-EN6.png, the
     approved picture byte for byte), made smaller by the canvas's factor alone: no take stands between the approved
     picture and the opening pose of a phase;
  6. A KEY keys.json NAMES IN `mirrored` is turned left for right about the foot's column once it is laid on its
     canvas (the lead's words of Dec 5, 2026, 2:04 PM and 2:23 PM MT on the halberd that changed sides in the
     Banner's clip: `MIRRORED by script in the clip, no take`; `the mirror is the lesser fault`). The foot's
     column must be the canvas's middle, or the cut stops: only then does a mirror move no ground point. The
     index says `mirrored` on such a key; its box and its stance are the mirrored ones, its `sheetBox` is the
     figure on the sheet as the tool drew it;
  7. writes keys/<name>.png and keys/index.json (the box of the paint, the factor, the sheet, its sha256, and the
     yardstick's measure);
  8. A KEY keys.json NAMES IN `bootsOf` (a retake that repainted the whole figure with the head; row O1649 of the
     list) is slid along the foot's line to where the columns of its lowest rows agree best with the columns of the
     key it was before the retake (boots-before.json, made by boots-before.py from the sha named). The index says
     how far (`bootsSlide`); its box and its stance are the slid ones. No slide is typed;
  9. A PLACE keys.json NAMES IN `takenOut` is cleared once the key is laid (row O1650 of the list: the black horn
     the open recovery's retake left right of his beard). The index says how many pixels went (`takenOutPx`).
 10. A SHEET keys.json NAMES `sizeBy: pole` (beside `sizeOf`) is cut by the LENGTH OF THE PLANTED HALBERD of that
     figure over its length in the figure passed in (rows O1670 and O1702: the Banner's strike asked anew drew his
     legs taller and his body no broader, so the fit of step 3 finds no one size; cut by the fit his halberd stood a
     thirtieth longer than it was). The halberd is read at the figure's right: the highest paint in its right POLE
     share down to its lowest paint. The index writes the fit beside it (`bodyFit`) and both lengths.
 11. A KEY keys.json NAMES IN `longer` has its HALBERD MADE LONGER once the key is laid (row O1690 of the list: through
     the tell of Phase I's sweep the tool drew the wood short, and the cut by the helm made head and wood smaller yet).
     keys.json names the halberd's two ends and two points on the bare wood by its head, the first the nearer to the
     head, all by its painter's eye on a grid of the key; and the two ends of the yardstick's halberd (the guard's).
     HOW FAR IS RECKONED, never typed: the yardstick's length over the factor the key is cut smaller by (`headOver`),
     less the key's own length. The weapon's head (every pixel that hangs together with the tip once the wood is
     parted at the first point: blade, collar, pennon) is moved that far along the line of the two points, its pixels
     untouched; the wood between the two points is drawn out to reach it, each new pixel read between four of the
     take's own. The cut stops if more than the wood joins the head to the body, or if no wood is found at a point.
     The index says `longer` (how far, the move, the wood's breadth, the pixels moved, how the box grew); its box is
     the laid figure's and the moved head's together, its stance is told from the new box.
No colour is changed, and nothing is painted in but the wood step 11 draws out.
"""
import hashlib, io, json, os, re, subprocess, sys
from PIL import Image, ImageOps
import numpy as np, cv2
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
ALPHA_MIN = 24      # paint is alpha over this
GAP_MIN = 6         # a fleck this near a figure belongs to it
SMALL = 0.08        # a piece under this share of the largest is no figure of its own
FOOT = 0.12         # the stance is read in this lowest share of the body's height
THIN = 0.05         # a run of columns in that share thinner than this share of the body's height is a pole's butt, no boot
YARD_LOW, YARD_HIGH, YARD_STEP, YARD_SEEN = 0.90, 1.25, 0.005, 0.6
POLE = 0.2          # `sizeBy: pole`: the planted halberd is read in the figure's right share of this breadth (tests/world/rider/vane-mirror.test.ts holds the same line)
LONGER_ACROSS = 14  # `longer`: the wood's breadth is looked for this many px to each side of a named point (PICK: a pole of this part is under 20 px broad)
LONGER_EDGE = 1     # `longer`: the drawn-out wood is laid this many px broader to each side than the breadth found (its soft edge)
LONGER_TIP = 12     # `longer`: the head's piece is the paint that hangs together with paint this near the named tip, px
LONGER_MOST = 0.5   # `longer`: a head's piece over this share of the key's paint is no head: the cut stops
BODY_FROM = 0.25    # `sizeOf`: the passed-in figure is laid without this upper share of its height (the head that was asked anew, and what stands above it)
YARD_REDRAWN, YARD_TALL = 0.45, 0.03    # a yardstick keys.json names as redrawn: found down to the first, if its size lies within the second of its box's height
FAMILY = 'assets-src/body-la1-siege-breaker-ogre/keys.json'     # the giants' painter's boss: the family's px a L
CLASS, FAMILY_CLASS = 'Lord', 'Boss'
APPROVED = 'approved-EN6.png'


def stop(why):
    print('cut-keys: ' + why, file=sys.stderr)
    sys.exit(1)


def blob(path):
    full = os.path.join(ROOT, path)
    if os.path.exists(full):
        return open(full, 'rb').read()
    return subprocess.run(['git', 'cat-file', 'blob', 'HEAD:' + path], cwd=ROOT, capture_output=True, check=True).stdout


def drawn_length(cls):
    lines = blob('game-plan/BALANCE-feel.md').decode('utf-8').split('\n')
    head = next(i for i, l in enumerate(lines) if l.startswith('| Enemy class |') and 'Drawn length (L)' in l)
    col = [c.strip() for c in lines[head].strip('|').split('|')].index('Drawn length (L)')
    for i in range(head + 2, len(lines)):
        if not lines[i].startswith('|'):
            break
        cells = [c.strip() for c in lines[i].strip('|').split('|')]
        if cells[0] == cls:
            return float(cells[col])
    stop('the plan gives no drawn length for ' + cls)


def figures(im, count):
    """The figures of a sheet, left to right: its `count` largest pieces of paint; every other piece goes to the
    figure nearest to it. Returns (box on the sheet, picture with the others' paint cleared)."""
    px = np.asarray(im)
    a = px[..., 3] > ALPHA_MIN
    lab, n = ndimage.label(ndimage.binary_dilation(a, iterations=GAP_MIN // 2))
    sizes = ndimage.sum(a, lab, range(1, n + 1))
    big = [i + 1 for i in range(n) if sizes[i] >= SMALL * sizes.max()]
    if len(big) > count:
        big = sorted(big, key=lambda i: -sizes[i - 1])[:count]
    cx = {i: float(np.where((lab == i).any(0))[0].mean()) for i in big}
    big.sort(key=lambda i: cx[i])
    owner = {i: i for i in big}
    for i in range(1, n + 1):
        if i not in owner:
            x = float(np.where((lab == i).any(0))[0].mean())
            owner[i] = min(big, key=lambda j: abs(cx[j] - x))
    out = []
    for i in big:
        m = np.isin(lab, [k for k, v in owner.items() if v == i]) & a
        ys, xs = np.where(m)
        box = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
        cut = px[box[1]:box[3], box[0]:box[2]].copy()
        cut[~m[box[1]:box[3], box[0]:box[2]]] = 0
        out.append((box, Image.fromarray(cut, 'RGBA')))
    return out


def grey(im):
    px = np.asarray(im.convert('RGBA')).astype(np.float32)
    a = px[..., 3:4] / 255
    return cv2.cvtColor((px[..., :3] * a + 128 * (1 - a)).astype(np.uint8), cv2.COLOR_RGB2GRAY)


def yard(passed, got):
    """How much larger the tool drew the yardstick than it was passed in: (size, how well it agrees)."""
    t0, pad = grey(passed), 40
    g = cv2.copyMakeBorder(grey(got), pad, pad, pad, pad, cv2.BORDER_CONSTANT, value=128)
    best = (-1.0, None)
    sizes = np.round(np.arange(YARD_LOW, YARD_HIGH + YARD_STEP / 2, YARD_STEP), 3)
    for s in sizes:
        t = cv2.resize(t0, None, fx=s, fy=s, interpolation=cv2.INTER_AREA if s < 1 else cv2.INTER_CUBIC)
        if t.shape[0] > g.shape[0] or t.shape[1] > g.shape[1]:
            continue
        c = float(cv2.minMaxLoc(cv2.matchTemplate(g, t, cv2.TM_CCOEFF_NORMED))[1])
        if c > best[0]:
            best = (c, float(s))
    return best[1], best[0], best[1] in (float(sizes[0]), float(sizes[-1]))


def pole_length(pic):
    """The length of the halberd planted upright at a figure's right side: from the highest paint in the figure's right POLE share down to its lowest paint."""
    a = np.asarray(pic.convert('RGBA'))[..., 3] > ALPHA_MIN
    rows = np.where(a.any(1))[0]
    right = np.where(a[:, round(a.shape[1] * (1 - POLE)):].any(1))[0]
    return int(rows[-1] - right[0] + 1) if len(right) else 0


def wood_at(alpha, p, n):
    """The run of paint across the wood at a named point: its breadth and its middle, or None where the point holds no paint."""
    on = [alpha[round(p[1] + n[1] * t), round(p[0] + n[0] * t)] > ALPHA_MIN for t in range(-LONGER_ACROSS, LONGER_ACROSS + 1)]
    if not on[LONGER_ACROSS]:
        return None
    lo = hi = LONGER_ACROSS
    while lo > 0 and on[lo - 1]: lo -= 1
    while hi < 2 * LONGER_ACROSS and on[hi + 1]: hi += 1
    return hi - lo + 1, (lo + hi) / 2 - LONGER_ACROSS


def longer(px, name, row, by):
    """Step 11. px: the laid key (RGBA). Returns it with the weapon's head moved `by` px along the line of the wood's two points and the wood drawn out, and what was done."""
    cut, back = row['wood']
    w = (cut[0] - back[0], cut[1] - back[1])
    L = float(np.hypot(*w))
    u, n = (w[0] / L, w[1] / L), (-w[1] / L, w[0] / L)
    found = [wood_at(px[..., 3], p, n) for p in (cut, back)]
    if None in found:
        stop(f'{name}: a point keys.json names on the wood (`longer`) holds no paint')
    if max(abs(f[1]) for f in found) > 1:
        stop(f'{name}: a point keys.json names on the wood (`longer`) is not on the middle of its breadth (off by {found[0][1]} and {found[1][1]} px)')
    breadth = max(f[0] for f in found)
    half = breadth / 2 + LONGER_EDGE
    H, W = px.shape[:2]
    yy, xx = np.mgrid[0:H, 0:W]
    s = (xx - cut[0]) * u[0] + (yy - cut[1]) * u[1]
    t = (xx - cut[0]) * n[0] + (yy - cut[1]) * n[1]
    paint = px[..., 3] > 0
    wall = (s >= -1.5) & (s < 0.5) & (np.abs(t) <= half + LONGER_ACROSS / 2)       # the wood parted at the first point
    pieces, _ = ndimage.label(paint & ~wall, structure=np.ones((3, 3)))
    near = np.argwhere((pieces > 0) & (np.hypot(xx - row['tip'][0], yy - row['tip'][1]) < LONGER_TIP))
    if not len(near):
        stop(f'{name}: no paint at the tip keys.json names (`longer`)')
    piece = pieces == pieces[near[0][0], near[0][1]]
    if piece[back[1], back[0]] or piece.sum() > LONGER_MOST * paint.sum():
        stop(f'{name}: more than the wood joins the head of the halberd to the body: the head is not parted from it at the first point')
    v = (round(by * u[0]), round(by * u[1]))
    ys, xs = np.nonzero(piece)
    if (ys + v[1]).min() < 0 or (xs + v[0]).min() < 0 or (ys + v[1]).max() >= H or (xs + v[0]).max() >= W:
        stop(f'{name}: the longer halberd leaves the canvas')
    out = px.copy()
    out[piece] = 0
    # the wood between the two points, drawn out to reach the moved head: each new pixel is read between four of the take's own
    gap = (s >= -L) & (s < by + 1.5) & (np.abs(t) <= half)
    src = -L + (s[gap] + L) * L / (L + by)
    fx, fy = cut[0] + src * u[0] + t[gap] * n[0], cut[1] + src * u[1] + t[gap] * n[1]
    x0, y0 = np.floor(fx).astype(int), np.floor(fy).astype(int)
    ax, ay = (fx - x0)[:, None], (fy - y0)[:, None]
    pre = px.astype(float)
    pre[..., :3] *= pre[..., 3:4] / 255
    got = pre[y0, x0] * (1 - ax) * (1 - ay) + pre[y0, x0 + 1] * ax * (1 - ay) + pre[y0 + 1, x0] * (1 - ax) * ay + pre[y0 + 1, x0 + 1] * ax * ay
    al = got[:, 3:4]
    got[:, :3] = np.where(al > 0, got[:, :3] * 255 / np.maximum(al, 1e-6), 0)
    out[gap] = got.round().clip(0, 255).astype(np.uint8)
    # the head, moved, its pixels as they were, over the wood
    moved = np.zeros_like(px)
    moved[ys + v[1], xs + v[0]] = px[ys, xs]
    a = moved[..., 3:4].astype(float) / 255
    rgb = moved[..., :3] * a + out[..., :3] * (1 - a)
    res = np.dstack([rgb.round().astype(np.uint8), np.maximum(moved[..., 3], out[..., 3])])
    return res, {'by': by, 'vector': list(v), 'breadth': breadth, 'movedPx': int(piece.sum())}, (int((xs + v[0]).min()), int((ys + v[1]).min()), int((xs + v[0]).max()) + 1, int((ys + v[1]).max()) + 1)


def stance_of(pic):
    """The middle column of the boots: the largest piece of paint, its lowest FOOT share."""
    pa = np.asarray(pic)[..., 3]
    lab, n = ndimage.label(pa > ALPHA_MIN)
    if n > 1:
        big = 1 + int(np.argmax(ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))))
        pa = np.where(lab == big, pa, 0)
    rows = np.where((pa > ALPHA_MIN).any(1))[0]
    top = int(rows[-1] + 1 - (rows[-1] + 1 - rows[0]) * FOOT)
    cols = (pa[top:rows[-1] + 1] > ALPHA_MIN).any(0)
    xs = np.where(cols)[0]
    # a planted butt is a thin run of columns beside the boots: runs thinner than THIN of the body's height are no boot
    runs, start = [], None
    for x in range(len(cols) + 1):
        on = x < len(cols) and cols[x]
        if on and start is None: start = x
        if not on and start is not None: runs.append((start, x)); start = None
    wide = [r for r in runs if r[1] - r[0] >= THIN * (rows[-1] + 1 - rows[0])]
    if wide:
        return (wide[0][0] + wide[-1][1]) / 2
    return (int(xs[0]) + int(xs[-1]) + 1) / 2


def main():
    spec = json.load(open(os.path.join(HERE, 'keys.json')))
    cv, ref = spec['canvas'], spec['reference']
    family = json.loads(blob(FAMILY))['reference']['heightPx']
    want = round(family * drawn_length(CLASS) / drawn_length(FAMILY_CLASS))
    if want != ref['heightPx']:
        stop(f"reference.heightPx is {ref['heightPx']}, the family's px a L gives {want}")
    body = ref['approvedBody']
    k = ref['heightPx'] / (body['bottom'] - body['top'])              # canvas px over one px of the approved picture
    os.makedirs(os.path.join(HERE, 'keys'), exist_ok=True)
    index, yards, bad = {}, {}, 0
    mirrored = spec.get('mirrored', {}).get('keys', [])
    taken = spec.get('takenOut', {}).get('keys', {})
    long_spec = spec.get('longer', {})
    overs = {}          # the factor each key is cut smaller by (`headOver`), told to step 11 by the loop below
    boots = json.load(open(os.path.join(HERE, spec['bootsOf']['record']))) if 'bootsOf' in spec else {'keys': {}}
    if 'bootsOf' in spec and {n: b['from'] for n, b in boots['keys'].items()} != spec['bootsOf']['keys']:
        stop(f"{spec['bootsOf']['record']} is not of the keys and shas keys.json names in `bootsOf`: run boots-before.py")
    if mirrored and cv['footX'] * 2 != cv['width']:
        stop('keys.json names mirrored keys, and the foot\'s column is not the canvas\'s middle: a mirror would move his ground point')

    def write(name, pic, x0, y0, factor, stance, ground, extra):
        nonlocal bad
        w, h = max(1, round(pic.width * factor)), max(1, round(pic.height * factor))
        pic = pic.resize((w, h), Image.LANCZOS)
        st = ((stance[0] + stance[1]) / 2 - x0) * factor if stance else stance_of(pic)
        ox = round(cv['footX'] - st)
        oy = cv['footY'] - h if ground is None else cv['footY'] - round((ground - y0) * factor)
        if ox < 0 or oy < 0 or ox + w > cv['width'] or oy + h > cv['height']:
            print(f'{name}: does not fit the canvas ({ox},{oy},{w},{h})', file=sys.stderr)
            bad += 1
            return
        canvas = Image.new('RGBA', (cv['width'], cv['height']), (0, 0, 0, 0))
        canvas.paste(pic, (ox, oy))
        turned = name in mirrored
        said = {}
        if name in boots['keys']:     # 8: slid along the foot's line to the boots it had before its head was retaken
            if turned or stance:
                stop(f'{name} is named in `bootsOf` and is mirrored or has a named stance: one rule sets where it stands')
            was = np.zeros(cv['width'], int)
            rec = boots['keys'][name]
            was[rec['first']:rec['first'] + len(rec['columns'])] = rec['columns']
            now = (np.asarray(canvas)[cv['footY'] - boots['rows']:cv['footY'], :, 3] > ALPHA_MIN).sum(0)
            best, least = 0, None
            for dx in range(-boots['reach'], boots['reach'] + 1):
                moved = np.zeros_like(now)
                if dx >= 0: moved[dx:] = now[:len(now) - dx]
                else: moved[:dx] = now[-dx:]
                cost = int(np.abs(was - moved).sum())
                if least is None or cost < least or (cost == least and abs(dx) < abs(best)):
                    best, least = dx, cost
            if abs(best) == boots['reach']:
                stop(f"{name}: its boots agree best with the boots it had at the farthest slide asked ({best} px): they are not found")
            if best:
                ox, st = ox + best, st - best
                canvas = Image.new('RGBA', (cv['width'], cv['height']), (0, 0, 0, 0))
                canvas.paste(pic, (ox, oy))
            said['bootsSlide'] = best
        if name in taken:             # 9: a place of the key cleared
            if turned:
                stop(f'{name} is named in `takenOut` and is mirrored')
            px = np.asarray(canvas).copy()
            place = taken[name]
            (ax, ay), (bx, by) = place['line']
            gone = 0
            for x in range(place['columns'][0], place['columns'][1] + 1):
                under = round(ay + (x - ax) * (by - ay) / (bx - ax))
                gone += int((px[place['top']:under, x, 3] > 0).sum())
                px[place['top']:under, x] = 0
            if not gone:
                stop(f'{name}: the place keys.json names in `takenOut` holds no paint')
            canvas = Image.fromarray(px, 'RGBA')
            said['takenOutPx'] = gone
        if name in long_spec.get('keys', {}):      # 11: the halberd made as long as the yardstick's
            if turned or name in boots['keys'] or name in taken:
                stop(f'{name} is named in `longer` and is mirrored, slid to old boots or has a place cleared: one rule a key')
            row, yardstick = long_spec['keys'][name], long_spec['yardstick']
            by = round(float(np.hypot(yardstick['tip'][0] - yardstick['butt'][0], yardstick['tip'][1] - yardstick['butt'][1])) / overs.get(name, 1.0)
                       - float(np.hypot(row['tip'][0] - row['butt'][0], row['tip'][1] - row['butt'][1])))
            if by <= 0:
                stop(f'{name} is named in `longer`, and its halberd is as long as the yardstick\'s already')
            px, did, (mx0, my0, mx1, my1) = longer(np.asarray(canvas).copy(), name, row, by)
            canvas = Image.fromarray(px, 'RGBA')
            nx0, ny0, nx1, ny1 = min(ox, mx0), min(oy, my0), max(ox + w, mx1), max(oy + h, my1)
            said['longer'] = {**did, 'grown': [ox - nx0, oy - ny0, nx1 - ox - w, ny1 - oy - h]}
            st, ox, oy, w, h = st + ox - nx0, nx0, ny0, nx1 - nx0, ny1 - ny0
        if turned:      # left for right about the foot's column, which is the canvas's middle
            canvas = ImageOps.mirror(canvas)
            ox, st = cv['width'] - ox - w, w - st
        canvas.save(os.path.join(HERE, 'keys', name + '.png'), optimize=True)
        index[name] = {**extra, 'factor': round(factor, 5), 'box': [ox, oy, w, h], 'stance': round(float(st), 1),
                       **({'stanceNamed': stance} if stance else {}), **({'groundNamed': ground} if ground is not None else {}),
                       **({'mirrored': True} if turned else {}), **said}

    rows, passed_in = {}, {}
    for sh in spec['sheets'].values():
        rows.setdefault(sh['row'], json.load(open(os.path.join(HERE, sh['row']))))
    # the approved picture's own figures: original/approved-EN6.png is the approved picture byte for byte (the blob of
    # HEAD under references/approved/), kept beside the takes so that every key's original lies in this folder
    held = open(os.path.join(HERE, 'original', APPROVED), 'rb').read()
    if held != blob(next(iter(rows.values()))['from']):
        stop(f'original/{APPROVED} is not the approved picture byte for byte')
    approved = Image.open(io.BytesIO(held)).convert('RGBA')
    boxes = {r['figure']: r['approvedBox'] for r in rows.values()}
    for name, which in spec.get('approved', {}).items():
        x0, y0, x1, y1 = boxes[which]
        write(name, approved.crop((x0, y0, x1, y1)), x0, y0, k, spec['stance'].get(name), spec['ground'].get(name),
              {'sheet': 'original/' + APPROVED, 'sheetSha256': hashlib.sha256(held).hexdigest(), 'sheetBox': [x0, y0, x1, y1]})

    for sheet, sh in spec['sheets'].items():
        path = os.path.join(HERE, 'original', sheet)
        raw = open(path, 'rb').read()
        figs = figures(Image.open(path).convert('RGBA'), len(sh['figures']))
        if len(figs) != len(sh['figures']):
            print(f"{sheet} holds {len(figs)} figures, keys.json names {len(sh['figures'])}", file=sys.stderr)
            bad += 1
            continue
        if sh['figures'][0] != 'yardstick':
            stop(f'{sheet}: its first figure is not named the yardstick')
        row = rows[sh['row']]
        (yx0, yy0, yx1, yy1), ypic = figs[0]
        px_, py_, pw, ph = row['boxes'][0]
        tall, broad = (yy1 - yy0) / ph, (yx1 - yx0) / pw
        passed = passed_in.setdefault(row['file'], Image.open(os.path.join(HERE, row['file'])).convert('RGBA')).crop((px_, py_, px_ + pw, py_ + ph))
        size, agrees, edge = yard(passed, ypic)
        yards[sheet] = {'size': size, 'agrees': round(agrees, 3), 'boxTall': round(tall, 4), 'boxBroad': round(broad, 4), 'row': sh['row']}
        redrawn = sheet in spec.get('redrawn', {})
        if redrawn:
            yards[sheet]['redrawn'] = True
        if edge or (agrees < YARD_SEEN and not (redrawn and agrees >= YARD_REDRAWN and abs(size - tall) <= YARD_TALL)):
            print(f'{sheet}: its yardstick is not found (best at {size}, agrees {agrees:.2f}); its box came {tall:.3f} as tall and {broad:.3f} as broad as passed in', file=sys.stderr)
            bad += 1
            continue
        own_size = {}
        if isinstance(sh.get('sizeOf'), list):      # a retake of SEVERAL keys whose own figures were passed in, their bodies asked unchanged: each by its own body
            for name in sh['sizeOf']:
                at = sh['figures'].index(name)
                ox_, oy_, ow, oh = row['boxes'][at]
                osize, oagrees, oedge = yard(passed_in[row['file']].crop((ox_, oy_ + round(oh * BODY_FROM), ox_ + ow, oy_ + oh)), figs[at][1])
                if oedge or oagrees < YARD_SEEN:
                    print(f'{sheet}: the body of {name} is not found (best at {osize}, agrees {oagrees:.2f})', file=sys.stderr)
                    bad += 1
                    continue
                own_size[name] = osize
                yards[sheet].setdefault('sizeOfEach', {})[name] = {'size': osize, 'agrees': round(oagrees, 3)}
            if len(own_size) != len(sh['sizeOf']):
                continue
        elif sh.get('sizeOf'):      # a retake of ONE key whose own figure was passed in, its body asked unchanged: the size is read on that body
            at = sh['figures'].index(sh['sizeOf'])
            ox_, oy_, ow, oh = row['boxes'][at]
            own = passed_in[row['file']].crop((ox_, oy_ + round(oh * BODY_FROM), ox_ + ow, oy_ + oh))
            osize, oagrees, oedge = yard(own, figs[at][1])
            if oedge or oagrees < YARD_SEEN:
                print(f'{sheet}: the body of {sh["sizeOf"]} is not found (best at {osize}, agrees {oagrees:.2f})', file=sys.stderr)
                bad += 1
                continue
            yards[sheet].update({'sizeOf': sh['sizeOf'], 'yardstickSize': size, 'yardstickAgrees': round(agrees, 3), 'size': osize, 'agrees': round(oagrees, 3)})
            size = osize
            if sh.get('sizeBy') == 'pole':      # 10: the tool drew the body taller and no broader, so no one size fits it: the planted halberd is the measure
                was, now = pole_length(passed_in[row['file']].crop((ox_, oy_, ox_ + ow, oy_ + oh))), pole_length(figs[at][1])
                if not was or not now:
                    stop(f'{sheet}: keys.json names it sized by its pole, and no pole is found at the right of the figure of {sh["sizeOf"]}')
                size = round(now / was, 4)
                yards[sheet].update({'sizeBy': 'pole', 'bodyFit': osize, 'polePassedIn': was, 'poleDrawn': now, 'size': size})
            elif sh.get('sizeBy'):
                stop(f"{sheet}: keys.json names `sizeBy` {sh['sizeBy']}, and the cut knows `pole` alone")
        over = spec.get('headOver', {}).get(sheet, {}).get('over', 1.0)     # a second measure where the yardstick was redrawn: heads.py
        if over != 1.0:
            yards[sheet]['headOver'] = over
        # `keys` under a sheet's headOver: a key of the sheet cut by its OWN measure where the sheet's keys stand too far
        # apart for one (the sweep's strike: its first key at the guard's helm, its second and its recovery a tenth under)
        over_of = spec.get('headOver', {}).get(sheet, {}).get('keys', {})
        for name in over_of:
            if name not in sh['figures']:
                stop(f'{sheet}: headOver names the key {name}, which is no figure of the sheet')
        if over_of:
            yards[sheet]['headOverOfKeys'] = over_of
        for name, ((x0, y0, x1, y1), pic) in zip(sh['figures'], figs):
            if name in ('yardstick', 'unused'):
                continue
            overs[name] = over_of.get(name, over)
            write(name, pic, x0, y0, k / (row['scale'] * own_size.get(name, size) * over_of.get(name, over)), spec['stance'].get(name), spec['ground'].get(name),
                  {'sheet': 'original/' + sheet, 'sheetSha256': hashlib.sha256(raw).hexdigest(), 'sheetBox': [x0, y0, x1, y1],
                   **({'yardstickRedrawn': True} if redrawn else {})})
    json.dump({'canvas': cv, 'canvasOverApproved': round(k, 5), 'yardsticks': yards, 'keys': index},
              open(os.path.join(HERE, 'keys', 'index.json'), 'w'), indent=1)
    for sheet, y in yards.items():
        what = f"the body of {y['sizeOf']}" if 'sizeOf' in y else 'yardstick'
        print(f"{sheet:22s} {what} {y['size']:.3f} of the passed-in size (agrees {y['agrees']:.2f}); its box {y['boxTall']:.3f} tall, {y['boxBroad']:.3f} broad")
    for name in long_spec.get('keys', {}):
        if name not in index or long_spec['yardstick']['key'] not in index or long_spec['yardstick']['key'] in long_spec['keys']:
            stop(f'keys.json names {name} in `longer`: it or its yardstick is no key of the cut, or the yardstick is itself made longer')
    for name in mirrored:
        if name not in index:
            stop(f'keys.json names {name} as mirrored, and the cut wrote no such key')
    print(f'{len(index)} keys written, {len(mirrored)} of them mirrored about the foot\'s column; the yardsticks came at {min(y["size"] for y in yards.values())} to {max(y["size"] for y in yards.values())} of the passed-in size')
    sys.exit(1 if bad else 0)


if __name__ == '__main__':
    main()
