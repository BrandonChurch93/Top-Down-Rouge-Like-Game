#!/usr/bin/env python3
"""THE CINDER HATCHETS, ONE MORE COLUMN BESIDE THE DRAFT MAILED (the lead's order of Dec 6, 2026, 3:50 AM MT:
"bring with the look ONE more column, by script, no take: the head 1.3 times as large within the hit radius you
measured (never past it), and the fan born at the saddle; then I rule A or that").

  DK_MAIN=<main's first eight> python3 -u assets-src/fx-hatchet/sheet_column.py
  DK_LOOK=1 ...   the rows alone to /tmp/lvl/hatc_look (to be looked at before the faults are written)

A   is the draft as mailed at 3:49 AM (sheet.py): the icon's hatchet whole, turned about the middle of its length,
    the disc it sweeps laid to the hit circle; the fan born at the knight's place on the ground (the rules' point).
THE OTHER is the same hatchet 1.3 times as large. It cannot be whole and stay within the hit circle (it is already
    as long as the circle is wide), so THIS SCRIPT TAKES A PIECE OUT OF THE WRAPPED HAFT and slides the butt up to
    the cut, until the smallest circle about the whole picture, at 1.3 times A's scale, lies within the hit circle
    less a rim. The head is not touched. It is turned about that circle's middle. NO TAKE. The fan is born at the
    knight's seat (src/world/rider/rig.json) and eased down to its lane over the first of its flight.

Both are laid BY THIS SCRIPT on the same bare stills, not by the game's painter. THE SCRIPT PROVES BEFORE IT
WRITES: every picture differs from the bare still; every two of a row differ; each size and place the sheet
claims is MEASURED on the drawn picture (the pixels that differ from the bare still).
"""
import importlib.util
import json
import math
import os
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / 'fx-pyre'))
import sheet as S  # noqa: E402  the Pyre's helpers: the sheet's frame, the cap, the line every sheet carries

_spec = importlib.util.spec_from_file_location('hatchet_sheet', HERE / 'sheet.py')
H = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(H)   # the mailed draft's own lay, its picks and its windows; it sets S.OUT to proof/

ROOT, WORK = S.ROOT, S.WORK
# THE COLUMN'S PICKS (looks, none a number of the game)
LARGER = 1.3        # the lead's word: "the head 1.3 times as large"
RIM = 0.04          # the smallest circle about the picture is laid to the hit circle less this share: its soft rim stays within
CUT_TOP = 290       # px along the haft from the butt: the cut's upper end, just under the gold band (looked at on the cut)
SOFT = 4            # px along the haft over which the two parts of the haft cross-fade at the cut
EASE_L = 1.0        # MY PICK: a hatchet born at the saddle is on its lane (its lift, its shadow whole) after this many L of flight
WINDOWS2 = [H.WINDOWS4[0], H.WINDOWS4[2]]


def shortened(hatchet, index, sweep_len):
    """The hatchet with a piece of its wrapped haft taken out: the least piece that brings the smallest circle about
    the picture, at LARGER times the scale of A, within the hit circle less RIM. Returns the picture (the same
    frame), the circle's middle and radius (px of the picture), the px taken out, the head's mask."""
    a = np.asarray(hatchet).astype(np.float64)
    butt, ends = index['buttPx'], index['endsPx']
    top = ends[1] if ends[0] == butt else ends[0]
    long = math.hypot(top[0] - butt[0], top[1] - butt[1])
    ux, uy = (top[0] - butt[0]) / long, (top[1] - butt[1]) / long
    yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
    t = (xx + 0.5 - butt[0]) * ux + (yy + 0.5 - butt[1]) * uy
    # THE HAFT'S OWN LINE: the line from end to end runs to the head's top, not along the haft, so the butt slid along it
    # would stand beside the cut; the haft's line is the long axis of its solid paint between the butt's cap and the cut
    hy, hx = np.nonzero((a[:, :, 3] >= 128) & (t > CUT_TOP * 0.3) & (t < CUT_TOP))
    pts = np.stack([hx - hx.mean(), hy - hy.mean()], axis=1)
    w_, v_ = np.linalg.eigh(pts.T @ pts)
    sx_, sy_ = v_[:, np.argmax(w_)]
    if sx_ * ux + sy_ * uy < 0:
        sx_, sy_ = -sx_, -sy_
    allowed = sweep_len / LARGER * (1 - RIM)
    for d in range(0, CUT_TOP):
        # whole px, so the butt is slid with no resampling
        dx, dy = round(d * sx_), round(d * sy_)
        d_true = dx * ux + dy * uy   # what the slide takes off the length from end to end
        low = np.zeros_like(a)
        src = a * np.clip((CUT_TOP - d_true + SOFT / 2 - t) / SOFT, 0, 1)[:, :, None].repeat(4, axis=2) ** np.array([0, 0, 0, 1.0])
        h, w = a.shape[:2]
        y0, y1, x0, x1 = max(dy, 0), min(h + dy, h), max(dx, 0), min(w + dx, w)
        low[y0:y1, x0:x1] = src[y0 - dy:y1 - dy, x0 - dx:x1 - dx]
        up = a * np.clip((t - CUT_TOP + SOFT / 2) / SOFT, 0, 1)[:, :, None].repeat(4, axis=2) ** np.array([0, 0, 0, 1.0])
        al_u, al_l = up[:, :, 3:4] / 255, low[:, :, 3:4] / 255
        al = al_u + al_l * (1 - al_u)
        rgb = np.where(al > 0, (up[:, :, :3] * al_u + low[:, :, :3] * al_l * (1 - al_u)) / np.maximum(al, 1e-9), 0)
        out = np.concatenate([rgb, al * 255], axis=2)
        ys, xs = np.nonzero(out[:, :, 3] >= 128)
        (cx, cy), r = cv2.minEnclosingCircle(np.stack([xs + 0.5, ys + 0.5], axis=1).astype(np.float32))
        # the farthest solid paint from that middle, counted here (never taken from the library's word alone)
        r = float(np.hypot(xs + 0.5 - cx, ys + 0.5 - cy).max())
        if r <= allowed:
            head = t >= (index['heelPx'][0] + 0.5 - butt[0]) * ux + (index['heelPx'][1] + 0.5 - butt[1]) * uy
            return Image.fromarray(np.clip(np.round(out), 0, 255).astype(np.uint8), 'RGBA'), (float(cx), float(cy)), r, d_true, long, head
    S.die('no piece of the haft under the gold band is long enough to bring the larger hatchet within the hit circle')


def main():
    if not S.MAIN:
        S.die('DK_MAIN names the main the branch that made the stills holds (its first eight letters)')
    hz = S.setting('sim_step_hz')
    radius = S.setting('w_hatchets_radius_L')
    speed = S.setting('w_hatchets_speed_L_s')
    reach = S.setting('w_hatchets_range_L')
    counts = S.setting('w_hatchets_count') + [S.setting('w_hatchets_count_evolved')]
    fans = S.setting('w_hatchets_fan_deg') + [S.setting('w_hatchets_fan_deg_evolved')]
    lift_l = S.setting('shot_flight_height_L') * H.LIFT
    sh_w, sh_h, sh_a, sh_f = (S.setting(n) for n in ('shot_shadow_w_share', 'shot_shadow_h_share', 'shot_shadow_alpha', 'shot_shadow_feather_L'))
    hexc = S.setting('contact_shadow_rgb')
    sh_rgb = tuple(int(hexc[i:i + 2], 16) for i in (1, 3, 5))
    area_cap = S.setting('area_mult_cap')
    zooms = S.setting('field_zoom_start_choices')
    life = round(reach / speed * hz)
    ease_ticks = EASE_L / speed * hz
    rig = json.loads((ROOT / 'src/world/rider/rig.json').read_text())
    seat = rig['states'][rig['gallop'][0]]['seat']
    seats_y = [rig['states'][n]['seat'][1] for n in rig['gallop'] + rig['halt']]

    index = json.loads((HERE / 'pieces/index.json').read_text())
    hatchet = Image.open(HERE / 'pieces/hatchet.png').convert('RGBA')
    butt, heel, ends = index['buttPx'], index['heelPx'], index['endsPx']
    mid_len = ((ends[0][0] + ends[1][0]) / 2, (ends[0][1] + ends[1][1]) / 2)
    ys, xs = np.nonzero(np.asarray(hatchet)[:, :, 3] >= 128)
    sweep_len = float(np.hypot(xs + 0.5 - mid_len[0], ys + 0.5 - mid_len[1]).max())
    own = math.atan2(ends[1][1] - ends[0][1], ends[1][0] - ends[0][0]) if ends[0] == butt else math.atan2(ends[0][1] - ends[1][1], ends[0][0] - ends[1][0])
    short, short_mid, short_r, taken, long, head_mask = shortened(hatchet, index, sweep_len)
    head_a = Image.fromarray(np.asarray(hatchet) * head_mask[:, :, None].astype(np.uint8), 'RGBA')
    ball = Image.open(ROOT / 'assets-src/fx-fireball/pieces/ball.png').convert('RGBA')
    ball = ball.crop(ball.getbbox())
    ba = np.asarray(ball).astype(np.float64)
    light = ba[:, :, :3].sum(axis=2) * (ba[:, :, 3] > 128)
    cy_, cx_ = np.nonzero(light > light.max() * 0.92)
    ball_core = (float(cx_.mean() + 0.5), float(cy_.mean() + 0.5))
    # the two columns: the picture, the point it is turned about, its scale as a share of the hit radius's px, where it is born
    COL = {'A': (hatchet, mid_len, 1 / sweep_len, False), 'N': (short, short_mid, LARGER / sweep_len, True)}
    NAME = {'A': 'A, AS MAILED', 'N': 'THE OTHER'}

    def turned(pt, pivot, s, rot, flip):
        dx, dy = (pt[0] - pivot[0]) * s, (pt[1] - pivot[1]) * s * (-1 if flip else 1)
        return dx * math.cos(rot) - dy * math.sin(rot), dx * math.sin(rot) + dy * math.cos(rot)

    def one(f, col, k, r, way, age, n=0, parts=('shadow', 'tongue', 'sparks')):
        """One hatchet of column `col`, `age` ticks after its throw from the rider `r` of the still, flying `way`."""
        pic, pivot, share, saddle = COL[col]
        s = radius * k * share
        left = math.cos(way) < 0
        side = -1 if r['facing'] < 0 else 1
        step = speed / hz * k

        def place(a):
            gx, gy = r['px'] + math.cos(way) * step * a, r['py'] + math.sin(way) * step * a
            if not saddle:
                return gx, gy, gx, gy - lift_l * k, 1.0
            e = min(max(a / ease_ticks, 0.0), 1.0)
            e = e * e * (3 - 2 * e)
            # born at his seat, eased to the lane: the place on the ground is the rules' all the while
            bx, by = r['px'] + seat[0] * side * k + math.cos(way) * step * a, r['py'] + seat[1] * k + math.sin(way) * step * a
            return gx, gy, bx + (gx - bx) * e, by + (gy - lift_l * k - by) * e, e

        gx, gy, x, y, on = place(age)
        if 'shadow' in parts and on > 0:
            each = 1 - (1 - sh_a * on) ** (1 / H.FEATHER_DISCS)
            for i in range(H.FEATHER_DISCS):
                g = sh_f * k * (0.5 - i / (H.FEATHER_DISCS - 1))
                H.ellipse(f, gx, gy, radius * k * sh_w + g, radius * k * sh_h + g, sh_rgb, each)

        def rot_at(a):
            turn = 2 * math.pi * (H.SPIN * a / hz + H.APART * n)
            return (way - own + turn) if not left else (way + own - turn)
        rot = rot_at(age)
        ts = H.TONGUE * radius * k / ball.width
        if 'sparks' in parts:
            for i in range(H.SPARKS):
                born = (age // H.SPARK_EVERY - i) * H.SPARK_EVERY
                old = age - born
                if born < 1 or old >= H.SPARKS * H.SPARK_EVERY:
                    continue
                hx_, hy_ = turned(heel, pivot, s, rot_at(born), left)
                _, _, bx, by, _ = place(born)
                fall = (old / (H.SPARKS * H.SPARK_EVERY)) ** 2 * lift_l * k
                H.lay(f, ball, ball_core, bx + hx_, by + hy_ + fall, ball.width * ts * H.SPARK_L, ball.height * ts * H.SPARK_L, way, 1 - old / (H.SPARKS * H.SPARK_EVERY))
        if 'tongue' in parts:
            hx_, hy_ = turned(heel, pivot, s, rot, left)
            H.lay(f, ball, ball_core, x + hx_, y + hy_, ball.width * ts, ball.height * ts, way)
        H.lay(f, pic, pivot, x, y, pic.width * s, pic.height * s, rot, flip=left)
        return gx, gy, x, y

    def fan(n, deg, facing):
        return [facing + math.radians(-deg / 2 + i * deg / (n - 1)) for i in range(n)] if n > 1 else [facing]

    def throw(a, s, col, row, t, **kw):
        r = s['rider']
        f = a.astype(np.float64)
        at = [one(f, col, r['pxPerL'], r, way, t, n=n, **kw) for n, way in enumerate(fan(counts[row], fans[row], math.pi if r['facing'] < 0 else 0.0)) if t <= life]
        return np.clip(np.round(f), 0, 255).astype(np.uint8), at

    def piece(img, cx, cy, hw, hh, big=1):
        x0, y0 = int(max(min(cx - hw, img.shape[1] - 2 * hw), 0)), int(max(min(cy - hh, img.shape[0] - 2 * hh), 0))
        c = img[y0:y0 + 2 * hh, x0:x0 + 2 * hw]
        return c if big == 1 else np.asarray(Image.fromarray(c).resize((c.shape[1] * big, c.shape[0] * big), Image.NEAREST))

    def drawn(a, pic, pivot, s, px, py):
        """The picture alone laid on the bare still, as its file holds it: what differs, MEASURED."""
        f = a.astype(np.float64)
        H.lay(f, pic, pivot, px, py, pic.width * s, pic.height * s)
        c = np.clip(np.round(f), 0, 255).astype(np.uint8)
        body = np.abs(c.astype(int) - a.astype(int)).sum(axis=2) > H.CLEAR
        ys, xs = np.nonzero(body)
        if not len(xs):
            S.die('a picture laid changes no pixel')
        py_, px_ = np.nonzero(np.asarray(pic)[:, :, 3] >= 128)
        # where the middle of its box should stand, from the file's own solid paint, against where it stands
        want = (px + ((px_.min() + px_.max() + 1) / 2 - pivot[0]) * s, py + ((py_.min() + py_.max() + 1) / 2 - pivot[1]) * s)
        return c, {'boxPx': [int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1)], 'paintPx': int(body.sum()),
                   'farthestPx': round(float(np.hypot(xs + 0.5 - px, ys + 0.5 - py).max()), 1),
                   'offPx': [round((xs.max() + xs.min() + 1) / 2 - want[0], 2), round((ys.max() + ys.min() + 1) / 2 - want[1], 2)]}

    measures, rows, said = [], {}, {}
    for window, name, folder in WINDOWS2:
        s, a, ride = H.bare_of(window, folder)
        k, r = s['rider']['pxPerL'], s['rider']
        side = -1 if r['facing'] < 0 else 1
        mine = rows[window] = []
        hit = radius * k
        # 1. THE TWO HATCHETS ALONE, lifted clear of the knight, with the hit circle as the sheet's own line
        px, py = r['px'], r['py'] - 3 * k
        got, alone = {}, []
        for col in 'AN':
            pic, pivot, share, _ = COL[col]
            c, m = drawn(a, pic, pivot, hit * share, px, py)
            hpic = head_a if col == 'A' else Image.fromarray(np.asarray(short) * head_mask[:, :, None].astype(np.uint8), 'RGBA')
            _, hm = drawn(a, hpic, pivot, hit * share, px, py)
            m.update({'window': window, 'column': col, 'hitRadiusPx': round(hit, 1), 'headBoxPx': hm['boxPx'], 'headPaintPx': hm['paintPx'],
                      'largestPx': [round(v * hit * share * (zooms[1] / min(zooms)) * area_cap, 1) for v in (pic.width, pic.height)]})
            if max(abs(v) for v in m['offPx']) > 1:
                S.die(f'{window} {col}: the hatchet as drawn is not at the place asked: {m}')
            if m['largestPx'][0] > pic.width or m['largestPx'][1] > pic.height:
                S.die(f'{window} {col}: the hatchet at its largest is drawn larger than its file: {m}')
            got[col] = m
            measures.append(m)
            alone.append((c, m))
        if got['N']['farthestPx'] > hit:
            S.die(f'{window}: the larger hatchet\'s paint stands past the hit radius: {got["N"]}')
        ratio_box = (got['N']['headBoxPx'][0] / got['A']['headBoxPx'][0] + got['N']['headBoxPx'][1] / got['A']['headBoxPx'][1]) / 2
        ratio_paint = math.sqrt(got['N']['headPaintPx'] / got['A']['headPaintPx'])
        if abs(ratio_paint - LARGER) > 0.08:
            S.die(f'{window}: the head as drawn is {ratio_paint:.2f} times A\'s, not {LARGER}')
        measures.append({'window': window, 'headTimesByBox': round(ratio_box, 3), 'headTimesByPaint': round(ratio_paint, 3)})
        said[window] = (f'{name}: A {got["A"]["boxPx"][0]}x{got["A"]["boxPx"][1]} px, its farthest paint {got["A"]["farthestPx"]} px of the hit radius {hit:.1f}, its head {got["A"]["headBoxPx"][0]}x{got["A"]["headBoxPx"][1]} px; '
                        f'the other {got["N"]["boxPx"][0]}x{got["N"]["boxPx"][1]} px, its farthest paint {got["N"]["farthestPx"]} px (never past {hit:.1f}), its head {got["N"]["headBoxPx"][0]}x{got["N"]["headBoxPx"][1]} px: '
                        f'{ratio_paint:.2f} times A\'s by the root of its paint\'s count, {ratio_box:.2f} by its box ({LARGER} asked)')
        pair = []
        for col, (c, m) in zip('AN', alone):
            img = H.ring(c, px, py, hit)
            pair.append((f'{NAME[col]}: {m["boxPx"][0]}x{m["boxPx"][1]} px, farthest paint {m["farthestPx"]} px from the point it turns about; the head (from the heel up) {m["headBoxPx"][0]}x{m["headBoxPx"][1]} px. The thin line is the SHEET\'S: the hit circle, {hit:.1f} px.', piece(img, px, py, 50, 50, 5)))
        S.differ(pair, window)
        if window == WINDOWS2[0][0]:
            pair = [(f'THE CUT, its own size {hatchet.width}x{hatchet.height} px, {long:.0f} px from end to end.', S.on_grey(hatchet)),
                    (f'THE SAME WITH {taken:.0f} px OF ITS WRAPPED HAFT TAKEN OUT under the gold band and the butt slid up to the cut (this script; no take): {long - taken:.0f} px from end to end. The head is not touched.', S.on_grey(short))] + pair
        mine.append((f'{name.upper()}: THE TWO HATCHETS ALONE as the file holds them, each pixel 5 by 5. MEASURED on the drawn picture. {said[window]}.', pair))

        # 2. THE TURN of the two, 8 eighths, 3 by 3
        for col in 'AN':
            pic, pivot, share, _ = COL[col]
            turns = []
            for i in range(8):
                f = a[int(py) - 50:int(py) + 50, int(px) - 50:int(px) + 50].astype(np.float64)
                H.lay(f, pic, pivot, 50, 50, pic.width * hit * share, pic.height * hit * share, math.pi + own - i * math.pi / 4, flip=True)
                turns.append((f'{i * 45} deg', np.asarray(Image.fromarray(np.clip(np.round(f), 0, 255).astype(np.uint8)).resize((300, 300), Image.NEAREST))))
            S.differ(turns, f'{window} turns {col}')
            mine.append((f'{name.upper()}: {NAME[col]}, ITS TURN flying left, an eighth a picture, 3 by 3', turns))

        # 3. THE BIRTH: the first ticks of rank 1's throw, the two side by side
        sx, sy = r['px'] + seat[0] * side * k, r['py'] + seat[1] * k
        # MEASURED: where the larger hatchet stands at its birth (laid alone at the place the lane's ease begins)
        _, mb = drawn(a, short, short_mid, hit * COL['N'][2], sx, sy)
        if max(abs(v) for v in mb['offPx']) > 1:
            S.die(f'{window}: the hatchet at its birth is not at the seat: {mb}')
        measures.append({'window': window, 'birthAskedPx': [round(sx, 1), round(sy, 1)], 'birthOffPx': mb['offPx'], 'riderPx': [round(r['px'], 1), round(r['py'], 1)],
                         'seatAboveTheGroundPx': round(-seat[1] * k, 1), 'easeTicks': ease_ticks})
        for ticks in ((0, 2), (4, 6)):
            birth = []
            for t in ticks:
                for col in 'AN':
                    img, at = throw(a, s, col, 0, t)
                    moved = int(np.any(img != a, axis=2).sum())
                    if moved == 0:
                        S.die(f'{window} {col} tick {t}: the draft changes no pixel')
                    measures.append({'window': window, 'column': col, 'tick': t, 'movedPx': moved})
                    mid = at[len(at) // 2]
                    birth.append((f'{NAME[col]}, {t} ticks after the throw' + ('' if col == 'A' else f': the middle hatchet stands {mid[1] - mid[3]:.0f} px over its place on the ground') + '.', piece(img, r['px'] + side * 0.6 * k, r['py'] - 0.45 * k, 150, 110, 2)))
            S.differ(birth, f'{window} birth')
            mine.append((f'{name.upper()}: THE BIRTH of rank 1\'s fan, ticks {ticks[0]} and {ticks[1]}, 2 by 2. A is born at the knight\'s place on the ground (the rules\' point); the other at his seat ({-seat[1]} L over it, {-seat[1] * k:.0f} px here) and is on its lane after {EASE_L} L ({ease_ticks:.0f} ticks), its shadow growing with it.', birth))

        # 4. IN FLIGHT at 100 percent: 18 ticks, the two; then the three fans at 3 L
        t = 18
        flight, near = [], []
        for col in 'AN':
            img, at = throw(a, s, col, 0, t)
            mx = sum(p[0] for p in at) / len(at)
            flight.append((f'{NAME[col]}, {t} ticks after the throw ({speed * t / hz:.0f} L).', piece(img, (mx + r['px']) / 2, r['py'] - 20, 330 if window == 'wide' else 280, 190)))
            mid = at[len(at) // 2]
            near.append((f'{NAME[col]}: the middle hatchet, 3 by 3.', piece(img, mid[0] + 22, mid[1] - lift_l * k * 0.6, 70, 55, 3)))
        S.differ(flight, window)
        S.differ(near, window)
        mine.append((f'{name.upper()}: IN FLIGHT, rank 1 ({counts[0]} in {fans[0]} deg), 100 percent', flight + near if window == 'wide' else flight))
        if window != 'wide':
            mine.append((f'{name.upper()}: the same, the middle hatchet 3 by 3', near))
        t3 = round(3 / speed * hz)
        wide_fans = []
        for row, label in ((0, 'RANK 1'), (4, 'RANK 5'), (5, 'EVOLVED')):
            for col in 'AN':
                img, at = throw(a, s, col, row, t3)
                apart = math.hypot(at[0][0] - at[1][0], at[0][1] - at[1][1])
                mx = sum(p[0] for p in at) / len(at)
                wide_fans.append((f'{label}, {NAME[col]}: {len(at)} in {fans[row]} deg at 3 L; neighbours {apart:.0f} px apart, the hatchet {got[col]["boxPx"][0]} px.', piece(img, mx + (30 if side < 0 else -30), r['py'] - 20, 150 if window == 'wide' else 95, 190)))
        S.differ(wide_fans, window)
        mine.append((f'{name.upper()}: THE THREE FANS AT 3 L, the two side by side, 100 percent', wide_fans))

    if S.LOOK:
        out = Path('/tmp/lvl/hatc_look')
        out.mkdir(parents=True, exist_ok=True)
        for window in rows:
            for i, (title, pics) in enumerate(rows[window]):
                print(title[:400])
                for j, (c, p) in enumerate(pics):
                    Image.fromarray(p).save(out / f'{window}-row{i}-{j}.png')
                    print(f'  {window}-row{i}-{j} {p.shape[1]}x{p.shape[0]}: {c[:200]}')
        print(json.dumps(measures)[:4000])
        return
    faults_file = HERE / 'faults' / 'column.txt'
    if not faults_file.exists():
        S.die('faults/column.txt is not written: look at the rows first (DK_LOOK=1)')
    faults = [l for l in faults_file.read_text().split('\n') if l.strip()]
    label = dict((w, nm) for w, nm, _ in H.WINDOWS4)
    sheets = []
    for window in rows:
        other = ', '.join(label[w] for w in rows if w != window)
        head = [S.LINE,
                'THE LEAD, Dec 6, 2026, 3:50 AM MT: "bring with the look ONE more column, by script, no take: the head 1.3 times as large within the hit radius you measured (never past it), and the fan born at the saddle; then I rule A or that".',
                f'Made by assets-src/fx-hatchet/sheet_column.py on the bare stills of the sheets mailed at 3:49 AM (the dev page of agent/world-effects, the main it holds: {S.MAIN}; {H.LAND}; the knight faces left). BOTH COLUMNS ARE LAID BY THE SCRIPT, NOT BY THE GAME\'S PAINTER; nothing is built. NO TAKE. '
                f'A is the draft as mailed. THE OTHER: the hatchet is already as long as the hit circle is wide, so a hatchet 1.3 times as large cannot be whole within it; the script takes {taken:.0f} of the {long:.0f} px of its length out of the wrapped haft (the head untouched), lays it {LARGER} times A\'s scale and turns it about the middle of the smallest circle about it '
                f'({short_r:.1f} px of the picture; laid to the hit circle less {RIM} of it for its soft rim). Its fan is born at the knight\'s seat, STATED from src/world/rider/rig.json (the seat of {rig["gallop"][0]}: {seat[0]} L ahead, {-seat[1]} L up; the keys\' seats lie between {-max(seats_y)} and {-min(seats_y)} L up, and which key the still holds is NOT READ), '
                f'and eased to its lane ({lift_l} L over the ground) over the first {EASE_L} L of its flight (MY PICK), its place on the ground the rules\' all the while.',
                'On the upright phone\'s still the knight stands in the step of a hit: the pale line about him is the hurt\'s, ruled as built (addendum 027; the lead, 3:50 AM MT), and no part of the hatchets.',
                'MEASURED by this script before the sheet was written: every picture differs from the bare still; every two of a row differ pixel for pixel; each hatchet alone stands at the place asked within 1 px ('
                + ', '.join(f'{NAME[m["column"]]} {m["offPx"][0]:+} and {m["offPx"][1]:+} px on the {label[m["window"]]}' for m in measures if 'farthestPx' in m) + '; 0 wanted), the larger one at its birth too ('
                + ', '.join(f'{m["birthOffPx"][0]:+} and {m["birthOffPx"][1]:+} px on the {label[m["window"]]}' for m in measures if 'birthOffPx' in m) + '). ' + '. '.join(said[w] for w in rows)
                + f'. The largest the game can ask of the other (the closest start view {min(zooms)} and Area at its cap {area_cap}, arithmetic): '
                + ', '.join(f'{m["largestPx"][0]:.0f}x{m["largestPx"][1]:.0f} px on the {label[m["window"]]}' for m in measures if m.get('column') == 'N' and 'largestPx' in m) + f' of its file\'s {short.width}x{short.height}. All numbers: proof/hatchet-column-measures.json.']
        im = S.build_sheet(f'DUSK KNIGHT. CINDER HATCHETS: A AS MAILED BESIDE THE HEAD 1.3 TIMES AS LARGE AND THE FAN BORN AT THE SADDLE. THE {label[window].upper()} (the {other}: its own sheet)', head, rows[window], faults)
        fname, size = S.save(im, f'Dusk Knight - Cinder Hatchets A as mailed beside the head 1.3 times as large and the fan born at the saddle, laid by script, {label[window]} at the closer view - main {S.MAIN}')
        sheets.append({'sheet': fname, 'bytes': size})
    (S.OUT / 'hatchet-column-measures.json').write_text(json.dumps({'sheets': sheets, 'main': S.MAIN, 'takenOutPx': taken, 'lengthPx': long, 'circlePx': [short_mid, short_r], 'measures': measures}, indent=1) + '\n')


if __name__ == '__main__':
    main()
