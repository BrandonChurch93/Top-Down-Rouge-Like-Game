#!/usr/bin/env python3
"""
THE WILD HUNT'S MARK, A SHEET LAID BY HAND, NOTHING BUILT (the lead's word of Dec 9, 2026, 3:23 PM MT, step one:
"a SHEET laid by hand, nothing built: your thin pale violet ring under a marked foe, at true size on the darkest
floor and the palest paving, computer and upright phone, alone, in a crowd of marked and unmarked foes, and inside
a foes danger mark"; and of 3:57 PM: "the ring broken into four arcs ... its edge stays weaker than the edge of a
danger mark on the same floor, and the sheet lays one danger mark of a foe beside it").

  python3 assets-src/fx-hunt/hunt_mark_sheet.py <stills> --main 988badfc --head <sha> --out assets-src/fx-hunt/proof

THE MARK IS A STAND-IN OF THE DEV PAGE (src/world/effects/dev/dev.ts, withHuntMarks and paintHuntMark): the rules
hold which foe is marked and until when (the Wild Hunt's own state); the dev page lists a twin under each marked
foe and paints it. The game draws nothing of it. <stills> holds, a floor and a window a folder, what the still job
wrote (src/world/effects/dev/still.mjs --huntmark <ticks>): at each tick three whole pictures of the same step of
the same ride: -ring (the mark laid), -twin (the twin listed, nothing painted) and -bare (the twin, the foes'
danger marks not shown). The moments shown are named in hunt_mark_moments.json beside this file.

PROVES before the sheet is written, and breaks if a proof fails:
  1. every cell with the mark differs from its twin, and no two cells shown are equal pixel for pixel;
  2. THE MARK IS MEASURED ON THE STILL, never read from the state it was laid into: the pixels it lays (those of
     -ring that differ from -twin by more than SEEN on a channel) inside the ring's own band; a circle fitted to
     them gives the middle and the radius, against the foe's place and the ring's radius as the page says them
     (the offset, 0 wanted). A picture in which fewer pixels are laid than a third of the four arcs' own area is
     FAINT OR COVERED: it is not read for the place and is named with its raw offset; the script breaks when more
     than a tenth of a window's pictures are;
  3. THE RING IS BROKEN: no laid pixel of the band within GAP degrees of a diagonal, on every picture read;
  4. THE GUARD: the mark's edge against what lies under it (-ring against -twin, where it lays a pixel) is weaker
     than the edge of a foe's danger mark on the same floor (-twin against -bare, about the same foe): the 95th
     hundredth of the colour step (CIE76, of the pixels each lays) of the one under that of the other, on every
     still that holds a danger mark; and in the case named `mark` the foe stands inside a danger mark by the
     scene's own reading (in-mark.ts) and the still shows one beside it.
Every cell at the window's own pixels. The sheet is a JPG at the highest quality that stays under 3,000,000 B.
"""
import argparse
import hashlib
import json
import math
import os

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
PARTNER = 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.'
GUARD_LINE = 'A WORKING LOOK: no painted look is called finished before Brandon has approved the look sample (Borderland Keep level 1).'
GROUND = (16, 16, 20)
INK = (232, 228, 216)
DIM = (168, 164, 152)
WARN = (236, 190, 96)
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
LIMIT = 3_000_000
SEEN = 2        # PICK: a pixel is the mark's where a picture with the mark differs from -twin by more than this of 255 on a channel (the two are the same step, the mark alone between them)
MARK_SEEN = 12  # PICK: a pixel is a danger mark's where -twin differs from -bare by more than this
GAP = 8         # PICK: degrees about each diagonal that must hold no laid pixel
ABOUT = 3.0     # PICK: the danger mark is read within this many cell widths about the foe
CW, CH = 360, 300
CASES = ['alone', 'crowd', 'mark']
CASE_WORDS = {'alone': 'ALONE', 'crowd': 'IN A CROWD OF MARKED AND UNMARKED FOES', 'mark': "INSIDE A FOE'S DANGER MARK"}
WINDOWS = ['wide', 'phoneUpright']
WINDOW_WORDS = {'wide': 'the computer', 'phoneUpright': 'the upright phone'}
FLOORS = ['LA1.1', 'LA1.5']
FLOOR_WORDS = {'LA1.1': 'the darkest floor', 'LA1.5': 'the palest paving'}


def fit_text(draw, text, font_path, size, width):
    f = ImageFont.truetype(font_path, size)
    while size > 9 and draw.textlength(text, font=f) > width:
        size -= 1
        f = ImageFont.truetype(font_path, size)
    return f


def save_under(im, path):
    for q in range(95, 39, -1):
        im.save(path, 'JPEG', quality=q, subsampling=0 if q >= 80 else 1, optimize=True)
        if os.path.getsize(path) <= LIMIT - 40_000:
            return q
    raise SystemExit(f'hunt mark sheet: {path} does not come under {LIMIT} B at any quality kept')


def lab(rgb):
    """sRGB (0..255) to CIE L*a*b* (D65)."""
    c = rgb.astype(np.float64) / 255.0
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    m = np.array([[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.0721750], [0.0193339, 0.1191920, 0.9503041]])
    xyz = c @ m.T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 216 / 24389, np.cbrt(xyz), (24389 / 27 * xyz + 16) / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], axis=-1)


def step(a, b):
    """The colour step (CIE76) between two pictures, a pixel a number."""
    d = lab(a) - lab(b)
    return np.sqrt((d * d).sum(axis=-1))


def load(path):
    return np.asarray(Image.open(path).convert('RGB'))


def box_about(cx, cy, w, h, W, H):
    x0 = int(round(cx - w / 2))
    y0 = int(round(cy - h / 2))
    x0 = max(0, min(W - w, x0))
    y0 = max(0, min(H - h, y0))
    return x0, y0, x0 + w, y0 + h


def laid_by(ring, twin, m, arcs_area_px):
    """What the mark lays about one foe at one strength, read on the pictures."""
    H, W = ring.shape[:2]
    px, py, rr, edge = m['px'], m['py'], m['ringPx'], m['edgePx']
    reach = int(math.ceil(rr + 3 * edge + 6))
    x0, y0, x1, y1 = max(0, int(px) - reach), max(0, int(py) - reach), min(W, int(px) + reach + 1), min(H, int(py) + reach + 1)
    a, b = ring[y0:y1, x0:x1].astype(np.int16), twin[y0:y1, x0:x1].astype(np.int16)
    laid = np.abs(a - b).max(axis=-1) > SEEN
    ys, xs = np.nonzero(laid)
    xs = xs + x0 + 0.5
    ys = ys + y0 + 0.5
    d = np.hypot(xs - px, ys - py)
    band = np.abs(d - rr) <= edge / 2 + 2.0
    out = {'laidPx': int(laid.sum()), 'bandPx': int(band.sum()), 'strayPx': int((~band).sum()), 'wantPx': arcs_area_px}
    out['read'] = out['bandPx'] >= arcs_area_px / 3
    if out['bandPx'] >= 12:
        bx, by = xs[band], ys[band]
        # a circle through the laid pixels of the band (Kasa's fit)
        A = np.stack([bx, by, np.ones_like(bx)], axis=1)
        sol, *_ = np.linalg.lstsq(A, bx * bx + by * by, rcond=None)
        cx, cy = sol[0] / 2, sol[1] / 2
        out['dx'], out['dy'] = float(cx - px), float(cy - py)
        out['offsetPx'] = float(math.hypot(cx - px, cy - py))
        out['radiusPx'] = float(math.sqrt(max(0.0, sol[2] + cx * cx + cy * cy)))
        out['radiusOffPx'] = out['radiusPx'] - rr
        ang = np.degrees(np.arctan2(by - py, bx - px)) % 90.0
        out['inGapPx'] = int((np.abs(ang - 45.0) <= GAP).sum())
        st = step(ring[y0:y1, x0:x1], twin[y0:y1, x0:x1])[laid]
        out['step95'] = float(np.percentile(st, 95))
        out['stepMax'] = float(st.max())
    return out


def danger_about(twin, bare, m):
    """The danger marks about the foe: what -twin lays over -bare."""
    H, W = twin.shape[:2]
    px, py = m['px'], m['py']
    gx0, gy0, gx1, gy1 = box_about(px, py, min(W, int(CW * ABOUT)), min(H, int(CH * ABOUT)), W, H)
    t, n = twin[gy0:gy1, gx0:gx1], bare[gy0:gy1, gx0:gx1]
    marked = np.abs(t.astype(np.int16) - n.astype(np.int16)).max(axis=-1) > MARK_SEEN
    out = {'dangerPx': int(marked.sum())}
    if out['dangerPx'] >= 400:
        st = step(t, n)
        out['dangerStep95'] = float(np.percentile(st[marked], 95))
        out['dangerStepMax'] = float(st.max())
        # the nearest strong pixel of the danger mark's edge, for the cell to hold it
        sy, sx = np.nonzero(marked & (st >= out['dangerStep95']))
        dd = np.hypot(sx + gx0 + 0.5 - px, sy + gy0 + 0.5 - py)
        i = int(dd.argmin())
        out['dangerEdgeAt'] = [int(sx[i] + gx0), int(sy[i] + gy0)]
        out['dangerEdgeFarPx'] = float(dd[i])
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('stills')
    ap.add_argument('--main', required=True)
    ap.add_argument('--head', required=True)
    ap.add_argument('--out', required=True)
    ap.add_argument('--moments', default=os.path.join(HERE, 'hunt_mark_moments.json'))
    a = ap.parse_args()
    moments = json.load(open(a.moments))
    look = moments['mark']
    settings = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))
    cap = settings['weapon_ground_alpha_max']['value']
    in_mark = settings['effect_in_mark_alpha']['value']
    words = {'firm': f'FIRM ({look["firm"]:.2f}, a pick of this sheet)', 'cap': f'AT THE PLAN\'S CAP ({cap:.2f}, weapon_ground_alpha_max)', 'twin': 'NO MARK LAID (the twin)'}
    cells = {}
    hashes = {}
    measures = []
    faint = {w: 0 for w in WINDOWS}
    count = {w: 0 for w in WINDOWS}
    for mo in moments['moments']:
        floor, window, case, tick, foe = mo['floor'], mo['window'], mo['case'], mo['tick'], mo['foe']
        where = f'{floor} {window} t{tick}'
        folder = os.path.join(a.stills, mo['folder'])
        facts = json.load(open(os.path.join(folder, f'huntmark-{window}.json')))
        still = next((x for x in facts['stills'] if x['tick'] == tick), None)
        if still is None:
            raise SystemExit(f'hunt mark sheet: {folder} holds no still of tick {tick}')
        if still['unpainted']:
            raise SystemExit(f'hunt mark sheet: {where}: {still["unpainted"]} unpainted on the page')
        m = next((x for x in still['seen']['marked'] if x['id'] == foe), None)
        if m is None:
            raise SystemExit(f'hunt mark sheet: {where}: the rules hold no mark on foe {foe}')
        pics = {k: load(os.path.join(folder, os.path.basename(still[f]))) for k, f in (('firm', 'file'), ('cap', 'cap'), ('twin', 'twin'), ('bare', 'bare'))}
        H, W = pics['firm'].shape[:2]
        if (W, H) != (still['width'], still['height']):
            raise SystemExit(f'hunt mark sheet: {where}: the still is {W}x{H}, the window {still["width"]}x{still["height"]}')
        arcs_area = look['arcs'] * 2 * look['halfRad'] * m['ringPx'] * m['edgePx']
        got = {'floor': floor, 'window': window, 'case': case, 'tick': tick, 'foe': foe, 'body': m['body'], 'pxPerL': still['pxPerL'], 'place': [m['px'], m['py']], 'ringPx': m['ringPx'], 'edgePx': m['edgePx'], 'corePx': m['corePx'],
               'inMark': m['inMark'], 'near': m['near'], 'nearMarked': m['nearMarked'], 'markedInStill': len(still['seen']['marked']), 'foesInStill': still['seen']['foes'], 'left': m['until'] - tick, 'ride': facts['replay'], 'rideAs': facts['rideAs']}
        got.update(danger_about(pics['twin'], pics['bare'], m))
        for way in ('firm', 'cap'):
            g = laid_by(pics[way], pics['twin'], m, arcs_area)
            got[way] = g
            count[window] += 1
            if not g['read']:
                faint[window] += 1
            if 'step95' not in g:
                raise SystemExit(f'hunt mark sheet: {where} {way}: the mark lays next to nothing on the still ({g["bandPx"]} px in its band)')
            if g['inGapPx'] != 0:
                raise SystemExit(f'hunt mark sheet: {where} {way}: {g["inGapPx"]} laid pixels within {GAP} degrees of a diagonal: the ring is not broken')
            if g['strayPx'] > g['bandPx'] / 20:
                raise SystemExit(f'hunt mark sheet: {where} {way}: {g["strayPx"]} pixels laid outside the ring\'s band ({g["bandPx"]} inside)')
        # the cases, held to what they claim
        if case == 'alone' and m['near'] != 0:
            raise SystemExit(f'hunt mark sheet: {where}: named alone, but {m["near"]} foes stand within the near reach')
        if case == 'crowd' and not (m['near'] >= 4 and m['nearMarked'] >= 1 and m['near'] > m['nearMarked']):
            raise SystemExit(f'hunt mark sheet: {where}: named a crowd of marked and unmarked, but near {m["near"]}, marked among them {m["nearMarked"]}')
        if case == 'mark':
            if not m['inMark']:
                raise SystemExit(f'hunt mark sheet: {where}: named inside a danger mark, but the scene reads it outside')
            if 'dangerStep95' not in got:
                raise SystemExit(f'hunt mark sheet: {where}: named inside a danger mark, but the still lays none about the foe')
        # the cell: about the foe; in a danger mark moved so that the mark's nearest strong edge is held too
        cx, cy = m['px'], m['py']
        if case == 'mark':
            ex, ey = got['dangerEdgeAt']
            reach = m['ringPx'] + m['edgePx'] + 8
            mx = min(max((cx + ex) / 2, cx - (CW / 2 - reach)), cx + (CW / 2 - reach))
            my = min(max((cy + ey) / 2, cy - (CH / 2 - reach)), cy + (CH / 2 - reach))
            cx, cy = mx, my
        x0, y0, x1, y1 = box_about(cx, cy, CW, CH, W, H)
        if case == 'mark':
            ex, ey = got['dangerEdgeAt']
            if not (x0 <= ex < x1 and y0 <= ey < y1):
                raise SystemExit(f'hunt mark sheet: {where}: the danger mark\'s edge ({got["dangerEdgeFarPx"]:.0f} px from the foe) does not come into the cell beside the ring')
        got['box'] = [x0, y0, x1, y1]
        cut = {k: pics[k][y0:y1, x0:x1] for k in ('firm', 'cap', 'twin')}
        for k in ('firm', 'cap'):
            if np.array_equal(cut[k], cut['twin']):
                raise SystemExit(f'hunt mark sheet: {where}: the cell {k} equals its twin')
        for k, c in cut.items():
            h = hashlib.sha256(c.tobytes()).hexdigest()
            if h in hashes:
                raise SystemExit(f'hunt mark sheet: the cell {where} {case} {k} equals the cell {hashes[h]}')
            hashes[h] = f'{where} {case} {k}'
        cells[(floor, window, case)] = (cut, got)
        measures.append(got)
    for w in WINDOWS:
        if count[w] and faint[w] > count[w] / 10:
            names = [f'{m["floor"]} {m["case"]} {k}' for m in measures if m['window'] == w for k in ('firm', 'cap') if not m[k]['read']]
            raise SystemExit(f'hunt mark sheet: {w}: {faint[w]} of {count[w]} pictures are faint or covered, over a tenth: {names}')
    groups = [(f, w) for f in FLOORS for w in WINDOWS]
    edge_of = {}
    for f, w in groups:
        for c in CASES:
            if (f, w, c) not in cells:
                raise SystemExit(f'hunt mark sheet: no moment of {f} {w} {c}')
        # THE GUARD, a floor and a window at a time: every ring of it against the weakest danger edge read on it
        edges = [m['dangerStep95'] for m in measures if m['floor'] == f and m['window'] == w and 'dangerStep95' in m]
        edge_of[(f, w)] = min(edges)
        for m in measures:
            if m['floor'] == f and m['window'] == w:
                for k in ('firm', 'cap'):
                    m[k]['ofTheDangerEdge'] = m[k]['step95'] / edge_of[(f, w)]
                    if not m[k]['step95'] < edge_of[(f, w)]:
                        raise SystemExit(f'hunt mark sheet: {f} {w} {m["case"]} {k}: THE GUARD FAILS: the ring\'s step {m[k]["step95"]:.1f} is not under the danger mark\'s edge {edge_of[(f, w)]:.1f}')
    read = [(m, k) for m in measures for k in ('firm', 'cap') if m[k]['read']]
    worst_off = max(m[k]['offsetPx'] for m, k in read)
    worst_rad = max(abs(m[k]['radiusOffPx']) for m, k in read)
    nearest = {k: max(m[k]['ofTheDangerEdge'] for m in measures) for k in ('firm', 'cap')}
    weakest = {k: min(m[k]['step95'] for m in measures) for k in ('firm', 'cap')}
    # the sheet
    gap, pad, head_h, group_h, label_h, case_h, sep = 22, 16, 262, 60, 66, 30, 4
    GW = 3 * CW + 2 * sep
    Wt = pad * 2 + len(groups) * GW + (len(groups) - 1) * gap
    Ht = head_h + group_h + len(CASES) * (case_h + CH + label_h) + pad
    im = Image.new('RGB', (Wt, Ht), GROUND)
    dr = ImageDraw.Draw(im)
    title = "THE WILD HUNT'S MARK: A SHEET LAID BY HAND, NOTHING BUILT. A thin pale violet ring broken into four arcs under a marked foe, at two strengths."
    dr.text((pad, 12), title, font=fit_text(dr, title, BOLD, 34, Wt - 2 * pad), fill=INK)
    lines = [
        (f'Stills of the dev page on head {a.head[:8]} over main {a.main} (seed 20261202; each ride replayed in its own window), every cell at the window\'s own pixels. The rules hold which foe is marked and until when; the ring is a STAND-IN the dev page lays under him. The game draws nothing of it.', INK),
        (f'In each three: the mark FIRM, the mark AT THE PLAN\'S CAP for a ground effect, and the same step of the same ride with NO MARK laid (the twin). It lies on the ground, under the foes\' danger marks and under the bodies; inside a danger mark\'s paint the scene holds it down to {in_mark:.2f} of itself, as every listed look.', INK),
        (f'MEASURED on the stills ({len(measures) * 2} pictures of the mark, {len(read)} read): each cell with the mark differs from its twin and from the other strength, no two cells are equal; the ring\'s middle against the foe\'s place: worst offset {worst_off:.2f} px (0 wanted); its radius against the page\'s: worst {worst_rad:.2f} px off; broken: 0 laid pixels within {GAP} degrees of a diagonal.', INK),
        (f'THE GUARD, MEASURED a floor and a window at a time: the ring\'s colour step against what lies under it (95th hundredth, CIE76) stays under the edge of a danger mark on the same floor in every picture. At most: firm {nearest["firm"] * 100:.0f} of 100 of that edge, capped {nearest["cap"] * 100:.0f} of 100. Weakest ring: firm {weakest["firm"]:.1f}, capped {weakest["cap"]:.1f}.', INK),
        ('The bottom row lays a foe\'s danger mark beside the ring: its edge is in the cell. A step of 2.3 is about the least an eye tells.', INK),
        (GUARD_LINE, WARN),
        (PARTNER, DIM),
    ]
    for li, (t, ink) in enumerate(lines):
        dr.text((pad, 60 + li * 28), t, font=fit_text(dr, t, FONT, 20, Wt - 2 * pad), fill=ink)
    for gi, (f, w) in enumerate(groups):
        gx = pad + gi * (GW + gap)
        t = f'{FLOOR_WORDS[f]} ({f}), {WINDOW_WORDS[w]}; a danger mark\'s edge here: {edge_of[(f, w)]:.1f}'
        dr.text((gx, head_h + 2), t, font=fit_text(dr, t, BOLD, 21, GW), fill=INK)
        for ki, k in enumerate(('firm', 'cap', 'twin')):
            dr.text((gx + ki * (CW + sep), head_h + 32), words[k], font=fit_text(dr, words[k], FONT, 15, CW), fill=DIM)
        for ci, c in enumerate(CASES):
            y = head_h + group_h + ci * (case_h + CH + label_h)
            if gi == 0:
                dr.text((pad, y + 4), CASE_WORDS[c], font=fit_text(dr, CASE_WORDS[c], BOLD, 19, Wt - 2 * pad), fill=WARN)
            cut, m = cells[(f, w, c)]
            for ki, k in enumerate(('firm', 'cap', 'twin')):
                im.paste(Image.fromarray(cut[k]), (gx + ki * (CW + sep), y + case_h))
            ly = y + case_h + CH + 3
            body = m['body'].replace('enemy_la1_', '').replace('_', ' ')
            l1 = f'{body}, step {m["tick"]} ({m["left"]} ticks of the mark left): {m["near"]} foes near, {m["nearMarked"]} of them marked; the ring {2 * m["ringPx"]:.0f} px across, {m["edgePx"]:.1f} px wide'
            dr.text((gx, ly), l1, font=fit_text(dr, l1, FONT, 15, GW), fill=INK)
            for ki, k in enumerate(('firm', 'cap')):
                g = m[k]
                if g['read']:
                    t = f'{k.upper()}: offset {g["offsetPx"]:.2f} px (0 wanted), radius {g["radiusPx"]:.1f} of {m["ringPx"]:.1f} px, {g["bandPx"]} px laid of {g["wantPx"]:.0f}; step {g["step95"]:.1f} = {g["ofTheDangerEdge"] * 100:.0f} of 100 of the danger edge'
                else:
                    t = f'{k.upper()}: FAINT OR COVERED, not read for the place (raw offset {g["offsetPx"]:.2f} px), {g["bandPx"]} px laid of {g["wantPx"]:.0f}; step {g["step95"]:.1f} = {g["ofTheDangerEdge"] * 100:.0f} of 100 of the danger edge'
                dr.text((gx, ly + 20 + ki * 20), t, font=fit_text(dr, t, FONT, 15, GW), fill=INK if g['read'] else WARN)
    os.makedirs(a.out, exist_ok=True)
    name = f"Dusk Knight - The Wild Hunt's mark, a stand-in laid by hand, nothing built - main {a.main} - {Wt}x{Ht}.jpg"
    path = os.path.join(a.out, name)
    q = save_under(im, path)
    json.dump({'main': a.main, 'head': a.head, 'seen': SEEN, 'markSeen': MARK_SEEN, 'gapDegrees': GAP, 'mark': look, 'cap': cap, 'inMark': in_mark, 'sheet': name, 'quality': q, 'bytes': os.path.getsize(path),
               'worstOffsetPx': worst_off, 'worstRadiusOffPx': worst_rad, 'atMostOfTheDangerEdge': nearest, 'weakestStep': weakest, 'dangerEdge': {f'{f} {w}': v for (f, w), v in edge_of.items()},
               'faint': faint, 'pictures': count, 'measures': measures}, open(os.path.join(a.out, 'hunt-mark.measures.json'), 'w'), indent=1)
    print(f'hunt mark sheet: {name}: {os.path.getsize(path)} B at quality {q}')
    print(f'hunt mark sheet: {len(measures) * 2} pictures, {len(read)} read; worst offset {worst_off:.2f} px, worst radius {worst_rad:.2f} px; at most of the danger edge: firm {nearest["firm"] * 100:.0f}, cap {nearest["cap"] * 100:.0f} of 100')
    for m in measures:
        for k in ('firm', 'cap'):
            g = m[k]
            print(f'  {m["floor"]} {m["window"]:12s} {m["case"]:5s} t{m["tick"]} {k:4s} {m["body"]}: read {g["read"]} off {g["offsetPx"]:.2f} rad {g["radiusPx"]:.1f}/{m["ringPx"]:.1f} laid {g["bandPx"]}/{g["wantPx"]:.0f} stray {g["strayPx"]} step95 {g["step95"]:.1f} max {g["stepMax"]:.1f} danger95 {m.get("dangerStep95", -1):.1f} of edge {g["ofTheDangerEdge"]:.2f}')


if __name__ == '__main__':
    main()
