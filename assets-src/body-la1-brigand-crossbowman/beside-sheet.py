#!/usr/bin/env python3
"""THE BRIGAND CROSSBOWMAN AND THE WARHORN HERALD DRAWN BY THE GAME BESIDE A BOAR RAIDER, at 100 percent, in the four
windows, on the palest and the darkest floor the rules stand them on (the lead's order of Dec 5, 2026, 2:05 AM MT;
2:15 AM: `the Boar Raider beside them at the same px and each window's zoom said in the cell`). After beside.sh.

  beside-sheet.py pick
      reads the floor alone (the game's own page, the interface off, the last step before a body comes into the
      window) and, for every moment of beside-ride.mjs, the mean lightness (Rec. 709 luma of the picture's own 0 to
      255) of the floor under the pair; names the palest and the darkest moment of each body in each window
      (out/work/bodies-q4/beside/picks.json). A moment is taken only where the view stands as on the floor's still
      (so the still of the moment lies on the floor's still pixel for pixel), the pair's piece lies whole in the
      window and clear of the knight, and the two stand side by side (SIDE_BY_L); the moments with no other body within the ride's CROWD_L of the pair and the
      knight at least RIDER_L away are taken before the others.
  beside-sheet.py sheet "<short name of the main>" "<words of the tree>"
      PROVES, on the stills themselves, then lays the sheet: every still is its window's own size and of the ride
      and the step its pick names; no two stills of a window and a body are equal pixel for pixel, and none equals
      the floor alone; and each of the two bodies of a cell is DRAWN where the rules say it stands: in its box about
      its ground point (the rules' place laid on the still by the rules' view) at least DRAWN_L2 square L of pixels
      differ from the floor alone by more than DIFFER of a channel. It measures there, and says in the cell, how
      tall the drawn body is (the run of rows of its middle columns that differ, about its ground point). Where one does not hold it stops with
      NOT PROVEN and writes nothing.

The words a fresh eye would fault are beside-sheet.json's (written after the stills were looked at). The named
values below are the sheet's own picks, no number of the game.
"""
import glob, io, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont


def _removes_nothing(path, *args, **kwargs):
    """THIS SCRIPT REMOVES NO FILE AND NO FOLDER (the prober's word of Dec 12, 2026, 9:46 PM MT; the lead's knp10 (2) of
    10:11 PM MT): where it removed one before, it now stops and names it. A COARSE STOP, set by one turning over all the
    painter's scripts and not yet read for this script alone: it is turned finer when this script is next needed."""
    import os as _os
    if _os.path.lexists(path):
        raise SystemExit(f'this script removes nothing: {path} lies there, in its way; it is moved by hand, on its owner\'s word, and never by this script')


HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(ROOT, 'out/work/bodies-q4/beside')
PROOF = os.path.join(HERE, 'proof')
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
MOST = 3_000_000                       # no proof over 3,000,000 B a file
QUALITY = 92                           # the JPEG's quality
WINDOWS = (('wide', 'wide window', (1920, 1080)), ('ipad', 'iPad', (2048, 1536)),
           ('phoneUpright', 'upright phone', (1179, 2556)), ('phoneSideways', 'sideways phone', (2556, 1179)))
BODIES = (('crossbowman', 'Brigand Crossbowman', 'LA1.2'), ('herald', 'Warhorn Herald', 'LA1.4'))
FLOORS = ('palest', 'darkest')
PIECE_L = (0.6, 1.3, 0.3)              # the pair's piece of floor: L beside the outer ground points, L above the upper, L below the lower
KNIGHT_L = (1.6, 2.4, 0.9)             # the knight's box on the floor's still: L beside his ground point, L above it, L below it
RIDER_L = 1.5                          # a moment with the knight at least this far from both is taken first
SIDE_BY_L = (0.9, 0.45)                # side by side: their ground points at least this many L apart across, at most this many L apart up and down
GAP_PX = 2                             # a body's rows are one run where no more than this many rows between them hold nothing of it
BOX_L = (0.8, 1.9, 0.4)                # a body's box about its ground point: L either side, L above, L below
MID_L = 0.3                            # its middle columns: L either side of its ground point
DIFFER = 30                            # a pixel differs from the floor alone by more than this of a channel (of 255)
DRAWN_L2 = 0.12                        # a body is drawn where at least this many square L of its box differ
ROW_PX = 3                             # a row of the middle columns holds the body where at least this many of its pixels differ
CELL = (460, 340)                      # a cell's cut at 100 percent, px
LIFT_L = 0.5                           # the cut's middle lies this many L above the pair's ground points' middle
STATUS = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.')


def stop(why):
    print('NOT PROVEN: ' + why)
    sys.exit(1)


def still(folder):
    files = glob.glob(os.path.join(OUT, folder, '*.png'))
    if len(files) != 1: stop(f'{folder}: {len(files)} stills, one is asked')
    rec = json.load(open(os.path.join(OUT, folder, 'view.json')))['files'][0]
    return Image.open(files[0]).convert('RGB'), rec


def facts_of(b, w):
    return json.load(open(os.path.join(OUT, f'{b}-{w}.facts.json')))


def luma_of(im):
    px = np.asarray(im).astype(float)
    return 0.2126 * px[..., 0] + 0.7152 * px[..., 1] + 0.0722 * px[..., 2]


def px_of(p, v, size):
    """a place of the rules on a still, by the rules' view of that step: the rectangle shown is the window"""
    return (p['x'] - (v['x'] - v['w'] / 2)) / v['w'] * size[0], (p['y'] - (v['y'] - v['h'] / 2)) / v['h'] * size[1]


def same_view(a, b):
    return all(a[k] == b[k] for k in ('x', 'y', 'w', 'h', 'zoom'))


def floor_of(b, w, size):
    f = facts_of(b, w)
    if f.get('floor') is None: stop(f'{b}, {w}: the ride names no step of the floor alone')
    if not f.get('secondRideEqual'): stop(f'{b}, {w}: the ride was not made twice')
    if 'hudOver' not in f['view']: stop(f'{b}, {w}: the ride handed the rules a view with no part over the field: not the app\'s view')
    im, rec = still(f'floor-{b}-{w}')
    if im.size != size: stop(f'{b}, {w}: the floor\'s still is {im.size}, the window is {size}')
    if rec['replaySha256'] != f['replaySha256'] or rec['step'] != f['floor']['step'] or rec['interface'] is not False:
        stop(f'{b}, {w}: the floor\'s still is not of the ride\'s step {f["floor"]["step"]} without the interface')
    return f, im


def pick():
    picks = {}
    for w, _, size in WINDOWS:
        picks[w] = {}
        for b, name, level in BODIES:
            f, im = floor_of(b, w, size)
            luma = luma_of(im)
            fv, L = f['floor']['view'], size[0] / f['floor']['view']['w']
            kx, ky = px_of(f['floor']['rider'], fv, size)
            knight = (kx - KNIGHT_L[0] * L, ky - KNIGHT_L[1] * L, kx + KNIGHT_L[0] * L, ky + KNIGHT_L[2] * L)
            rows, moved = [], 0
            for m in f['moments']:
                if m['which'] != b: continue
                if not same_view(m['view'], fv): moved += 1; continue
                if abs(m['body']['x'] - m['boar']['x']) < SIDE_BY_L[0] or abs(m['body']['y'] - m['boar']['y']) > SIDE_BY_L[1]: continue
                (ex, ey), (bx, by) = px_of(m['body'], fv, size), px_of(m['boar'], fv, size)
                x0, x1 = round(min(ex, bx) - PIECE_L[0] * L), round(max(ex, bx) + PIECE_L[0] * L)
                y0, y1 = round(min(ey, by) - PIECE_L[1] * L), round(max(ey, by) + PIECE_L[2] * L)
                if x0 < 0 or y0 < 0 or x1 > size[0] or y1 > size[1]: continue
                if x0 < knight[2] and x1 > knight[0] and y0 < knight[3] and y1 > knight[1]: continue
                rows.append((float(luma[y0:y1, x0:x1].mean()), m, [x0, y0, x1, y1]))
            if not rows: stop(f'{name}, {w}: no moment beside a Boar Raider with the view as on the floor\'s still ({moved} with the view moved)')
            best = [r for r in rows if r[1]['crowd'] == 0 and r[1]['riderL'] >= RIDER_L]
            kind = 'no other body by the pair, the knight away'
            if len(best) < 2: best, kind = [r for r in rows if r[1]['crowd'] <= 1], 'at most one other body by the pair'
            if len(best) < 2: best, kind = rows, 'every moment'
            best.sort(key=lambda r: r[0])
            picks[w][b] = dict(level=level, floorStep=f['floor']['step'], pxPerL=L, moments=len(rows), taken=len(best), takenAs=kind, viewMoved=moved,
                               span=[round(rows and min(r[0] for r in rows), 1), round(max(r[0] for r in rows), 1)],
                               palest=dict(best[-1][1], luma=round(best[-1][0], 1), piece=best[-1][2]),
                               darkest=dict(best[0][1], luma=round(best[0][0], 1), piece=best[0][2]))
            print(f"{name}, {w}: {len(rows)} moments, {len(best)} taken ({kind}); darkest {best[0][0]:.1f} on step {best[0][1]['step']}, palest {best[-1][0]:.1f} on step {best[-1][1]['step']}")
    json.dump(picks, open(os.path.join(OUT, 'picks.json'), 'w'), indent=1)


def drawn(px, floor_px, at, L, name):
    """how a body is drawn in its box about its ground point: the pixels that differ from the floor alone"""
    h, w = px.shape[:2]
    gx, gy = at
    x0, x1 = max(0, round(gx - BOX_L[0] * L)), min(w, round(gx + BOX_L[0] * L))
    y0, y1 = max(0, round(gy - BOX_L[1] * L)), min(h, round(gy + BOX_L[2] * L))
    diff = np.abs(px[y0:y1, x0:x1].astype(int) - floor_px[y0:y1, x0:x1].astype(int)).max(axis=2) > DIFFER
    if diff.sum() < DRAWN_L2 * L * L: stop(f'{name}: {int(diff.sum())} px of its box differ from the floor alone: it is not drawn where the rules say it stands')
    m0, m1 = max(0, round(gx - MID_L * L) - x0), round(gx + MID_L * L) - x0
    rows = np.where(diff[:, m0:m1].sum(axis=1) >= ROW_PX)[0]
    if len(rows) == 0: stop(f'{name}: no row of its middle columns differs from the floor alone')
    # the body's own run of rows: the run that holds the row nearest its ground point (rows no more than GAP_PX apart are one run)
    near = int(np.argmin(np.abs(rows + y0 - gy)))
    lo = hi = near
    while lo > 0 and rows[lo] - rows[lo - 1] <= GAP_PX + 1: lo -= 1
    while hi < len(rows) - 1 and rows[hi + 1] - rows[hi] <= GAP_PX + 1: hi += 1
    rows = rows[lo:hi + 1]
    return dict(differPx=int(diff.sum()), topPx=int(rows.min() + y0), lowPx=int(rows.max() + y0), tallPx=int(rows.max() - rows.min() + 1), tallL=round(float(rows.max() - rows.min() + 1) / L, 2),
                groundPx=[round(gx, 1), round(gy, 1)])


def jpeg(im, path):
    q = QUALITY
    while True:
        buf = io.BytesIO()
        im.save(buf, 'JPEG', quality=q, subsampling=0)
        if buf.tell() <= MOST: break
        q -= 2
    open(path, 'wb').write(buf.getvalue())
    return buf.tell(), q


def wrap(draw, text, font, width):
    out, line = [], ''
    for word in text.split():
        t = (line + ' ' + word).strip()
        if draw.textlength(t, font=font) > width and line:
            out.append(line); line = word
        else: line = t
    return out + [line]


STATE = {'move': 'walking', 'tell': 'in its tell', 'strike': 'in its strike', 'recover': 'recovering', None: 'state not said'}


def sheet(short, tree):
    picks = json.load(open(os.path.join(OUT, 'picks.json')))
    words = json.load(open(os.path.join(HERE, 'beside-sheet.json')))
    f15, f17, fb = ImageFont.truetype(FONT, 15), ImageFont.truetype(FONT, 17), ImageFont.truetype(FONT, 22)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    pad, lh, mark_h = 16, 20, 22
    cells, record = [], dict(main=short, tree=tree, windows={})
    for w, wname, size in WINDOWS:
        record['windows'][w] = {}
        for b, name, level in BODIES:
            f, floor_im = floor_of(b, w, size)
            floor_px = np.asarray(floor_im)
            p = picks[w][b]
            L = size[0] / f['floor']['view']['w']
            got = {}
            for fl in FLOORS:
                m = p[fl]
                im, rec = still(f'{fl}-{b}-{w}')
                if im.size != size: stop(f'{name}, {w}, {fl}: the still is {im.size}, the window is {size}')
                if rec['replaySha256'] != f['replaySha256'] or rec['step'] != m['step'] or rec['interface'] is not True or rec['run']['tick'] != m['tick']:
                    stop(f'{name}, {w}, {fl}: the still is not of the ride\'s step {m["step"]} (tick {m["tick"]}) with the interface')
                px = np.asarray(im)
                if np.array_equal(px, floor_px): stop(f'{name}, {w}, {fl}: the still equals the floor alone')
                got[fl] = (im, px, m, rec)
            if np.array_equal(got['palest'][1], got['darkest'][1]): stop(f'{name}, {w}: the two stills are equal pixel for pixel')
            for fl in FLOORS:
                im, px, m, rec = got[fl]
                v = m['view']
                e_at, b_at = px_of(m['body'], v, size), px_of(m['boar'], v, size)
                e_d, b_d = drawn(px, floor_px, e_at, L, f'{name}, {w}, {fl}'), drawn(px, floor_px, b_at, L, f'the Boar Raider beside the {name}, {w}, {fl}')
                cx, cy = (e_at[0] + b_at[0]) / 2, (e_at[1] + b_at[1]) / 2 - LIFT_L * L
                x0 = int(min(max(0, round(cx - CELL[0] / 2)), size[0] - CELL[0])); y0 = int(min(max(0, round(cy - CELL[1] / 2)), size[1] - CELL[1]))
                cut = im.crop((x0, y0, x0 + CELL[0], y0 + CELL[1]))
                # under the cut, not on it: a caret under each of the two ground points, with its name
                strip = Image.new('RGB', (CELL[0], mark_h), (24, 24, 28))
                ds = ImageDraw.Draw(strip)
                for at, label in ((e_at, name.split()[-1]), (b_at, 'Boar Raider')):
                    x = at[0] - x0
                    ds.polygon([(x, 1), (x - 5, 9), (x + 5, 9)], fill=(240, 236, 220))
                    tw = ds.textlength(label, font=f15)
                    left = x + 8 if at[0] >= (e_at[0] + b_at[0]) / 2 else x - 8 - tw
                    ds.text((min(max(0, left), CELL[0] - tw), 3), label, font=f15, fill=(240, 236, 220))
                text = [f"{wname} {size[0]}x{size[1]}: {L:.2f} px a L, zoom {v['zoom']:g}. {name.upper()} ON THE {fl.upper()} FLOOR, lightness {m['luma']:.1f} of 255.",
                        f"{level}, step {m['step']} (tick {m['tick']}). The {name.split()[-1]} {STATE.get(m['body']['st'], m['body']['st'])}; "
                        f"the Boar Raider {STATE.get(m['boar']['st'], m['boar']['st'])}, {m['apartL']:.2f} L from it."]
                cells.append((text, cut, strip))
                record['windows'][w].setdefault(b, {})[fl] = dict(level=level, step=m['step'], tick=m['tick'], pxPerL=round(L, 3), zoom=v['zoom'], luma=m['luma'], piece=m['piece'], apartL=round(m['apartL'], 3),
                    crowd=m['crowd'], riderL=round(m['riderL'], 2), body=dict(m['body'], drawn=e_d), boar=dict(m['boar'], drawn=b_d), cutAt=[x0, y0], stillSha256=rec.get('sha256'), replaySha256=rec['replaySha256'],
                    floorStep=p['floorStep'], moments=p['moments'], taken=p['taken'], takenAs=p['takenAs'], span=p['span'])
    per_row = 4
    W = pad * (per_row + 1) + CELL[0] * per_row
    lines = [[l for t in text for l in wrap(probe, t, f15, CELL[0])] for text, _, _ in cells]
    cap = max(len(l) for l in lines) * lh + 6
    head = wrap(probe, words['title'] + ' ' + tree, fb, W - 2 * pad)
    how = wrap(probe, words['how'], f17, W - 2 * pad)
    foot = [l for t in words['faults'] for l in wrap(probe, t, f17, W - 2 * pad)] + wrap(probe, STATUS, f17, W - 2 * pad)
    top = pad + len(head) * 28 + 6 + len(how) * 22 + 10
    n = (len(cells) + per_row - 1) // per_row
    rh = cap + CELL[1] + mark_h + pad
    H = top + n * rh + len(foot) * 22 + pad
    im = Image.new('RGB', (W, H), (24, 24, 28))
    dr = ImageDraw.Draw(im)
    ink = (240, 236, 220)
    for i, line in enumerate(head): dr.text((pad, pad + i * 28), line, font=fb, fill=ink)
    for i, line in enumerate(how): dr.text((pad, pad + len(head) * 28 + 6 + i * 22), line, font=f17, fill=ink)
    for i, (_, cut, strip) in enumerate(cells):
        x, y = pad + (i % per_row) * (CELL[0] + pad), top + (i // per_row) * rh
        for j, line in enumerate(lines[i]): dr.text((x, y + j * lh), line, font=f15, fill=ink)
        im.paste(cut, (x, y + cap)); im.paste(strip, (x, y + cap + CELL[1]))
    y = top + n * rh
    for i, line in enumerate(foot): dr.text((pad, y + i * 22), line, font=f17, fill=ink)
    os.makedirs(PROOF, exist_ok=True)
    lead = f'Dusk Knight - {words["name"]}'
    for old in os.listdir(PROOF):
        if old.startswith(lead): _removes_nothing(os.path.join(PROOF, old))
    path = os.path.join(PROOF, f'{lead} on main {short} - {W}x{H}.jpg')
    size_b, q = jpeg(im, path)
    record['sheet'] = dict(file=os.path.basename(path), bytes=size_b, quality=q)
    record['picks'] = dict(sideByL=SIDE_BY_L, gapPx=GAP_PX, pieceL=PIECE_L, knightL=KNIGHT_L, riderL=RIDER_L, boxL=BOX_L, midL=MID_L, differ=DIFFER, drawnL2=DRAWN_L2, rowPx=ROW_PX, cell=CELL, liftL=LIFT_L)
    json.dump(record, open(os.path.join(PROOF, 'beside-sheet-record.json'), 'w'), indent=1)
    print(os.path.basename(path), size_b, q)


if __name__ == '__main__':
    if len(sys.argv) == 2 and sys.argv[1] == 'pick': pick()
    elif len(sys.argv) == 4 and sys.argv[1] == 'sheet': sheet(sys.argv[2], sys.argv[3])
    else: sys.exit('beside-sheet.py pick | sheet "<short name of the main>" "<words of the tree>"')
