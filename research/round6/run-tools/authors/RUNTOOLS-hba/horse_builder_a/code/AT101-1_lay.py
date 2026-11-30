#!/usr/bin/env python3
"""AT101-1 overlay lays (horse_builder_a; a copy of PILOT_lay.py with job AT101-1: the lane is laid with ground6.py --squash, and
--nocopy: no floor copy, the old drawn lane stays under the new, wider lane, which covers it).
PILOT-CODE lays (horse_builder_a). One line per lay; re-run once when lay6 revision 2 lands (only --motion none is used now).
For each moment: (a) optional floor copy: the old drawn lane's pink pixels outside the new lane, dilated 4 px, are replaced by the
floor of a lane-free moment of the same strip, registered to this moment by the floor (integer shift with least floor MAD in
+-12 px), feathered 3 px on floor only; (b) lay6.py lays the card's lane (--motion none, --kind danger) at the strip's px per L;
(c) every body pixel (bodymask.py against a body-free floor moment, dilated 3 px as margin) is put back from the clean original, so
the mark goes under the body and no body pixel changes; (d) measures: lay6 measure on the delivered picture, the danger-colour bbox
on the delivered picture, old-lane pink px left outside the new lane, changed px inside the body mask (must be 0).
usage: python3 r6/code/PILOT_lay.py AT93-2|AT93-4"""
import sys, json, subprocess, numpy as np
from pathlib import Path
from PIL import Image, ImageFilter
from scipy import ndimage
sys.path.insert(0, 'code'); from bodymask import body_mask
R = Path('refs/r5c'); TMP = Path('tmp/pc'); TMP.mkdir(parents=True, exist_ok=True)
JOBS = {
 # AT93-2 on AT1-2 m1-m5. px per L from the drawn ends: start-edge centre x 100, far end x 1595 -> 1495 px = 8 L -> 186.9 px/L.
 # floor: m9_t2 left of x 800 + m9 from x 800 (both lane-free, the Ogre outside the old lane in each).
 'AT93-2': dict(pics=[(f'AT93-2_m{k}', R / f'AT1-2/m{k}.jpg', (0, 120, 760, 800) if k < 5 else (60, 150, 1400, 800)) for k in range(1, 6)],
               floor='tmp/pc/AT1-2_floor.png', old_box=(70, 525, 1640, 665),
               lane=dict(x=100, y=593, heading=0, width_L=1.6, length_L=8.0, ppl=1495 / 8),
               # card B1: the fill sweeps feet to far end in 1.1 s (FX6-3 way B) with two chevrons (FX6-2) riding it; the tool lays one
               # motion per mark, so the sweep is laid and the chevrons are flagged cue-not-in-tool. Progress: Round 5 working pick
               # W1-W4 = 1/4, 1/2, 3/4, full; m5 (S1, the run) is laid at the release state, progress 1.
               motion='sweep', progress={1: 0.25, 2: 0.5, 3: 0.75, 4: 1.0, 5: 1.0}, extra=[],
               # m5 author boxes: behind the trailing boot (x < 440) there is no body, only grass the floor copy does not match and
               # the kicked dust; the dust (Keep: dust) is laid back over the lane by its brightness over the blurred floor copy
               rider='chevrons', nobody={'AT93-2_m5': [(100, 443, 440, 742)]}, dust={'AT93-2_m5': [(320, 555, 600, 630)]}),
 # AT93-4 on AT1-4 m1-m5. px per L STATED by the entry: 112 at 1100 px -> 170.2 at 1672. Lane start = the drawn lane's start edge at the
 # hand of the tell pose (x 440, centre y 452.5), heading 0. floor: per-pixel median of lane-free m6-m12 (Vane stays left of x 520).
 'AT93-4': dict(pics=[(f'AT93-4_m{k}', R / f'AT1-4/m{k}.jpg', (0, 100, 1100, 800) if k < 5 else (0, 100, 1450, 800)) for k in range(1, 6)],
               floor='tmp/pc/AT1-4_med.png', old_box=(400, 390, 1540, 515), cross=True,
               lane=dict(x=440, y=452, heading=0, width_L=1.0, length_L=3.5, ppl=112 * 1672 / 1100),
               # card V2: one chevron runs from hand to lane end over the 1.05 s tell. The tool's chevrons are a pair 0.24 L apart;
               # --chevron-gap 0 lays the pair on one place, so one chevron shows. m1-m4 = the four wind-up keys at 1/4, 1/2, 3/4, full;
               # m5 (strike) at the release state, progress 1.
               motion='chevrons', progress={1: 0.25, 2: 0.5, 3: 0.75, 4: 1.0, 5: 1.0}, extra=['--chevron-gap', '0'], keep={'AT93-4_m5': [(1218, 440, 1252, 404, 6)]}),
 # AT101-1 on AT9-1 m1-m5 (m3 = AT101-1_m3_t1, the take the desk passed). Entry: same centre line and ends as the drawn lane (x 299-1040
 # at 1100 px = 454-1581 at 1672, centre y 555 measured on m1-m5; the start is laid at x 453, 1 px left, because the
 # drawn lane's rim reaches x 452 in m4), 1.90 L wide at 155 px per L at 1100 (235.6 at 1672), squashed by 0.57.
 # floor for the body masks: m7 left of x 1000 (no lane, no body) + m1 from x 1000. No floor copy (nocopy): the old lane lies inside.
 'AT101-1': dict(pics=[(f'AT101-1_m{k}', (Path('gen/AT101-1_m3_t1.png') if k == 3 else R / f'AT9-1/m{k}.jpg'), (0, 150, 800, 800) if k < 5 else (420, 150, 1350, 800)) for k in range(1, 6)],
               floor='tmp/pc/AT9-1_floor.png', old_box=(440, 480, 1600, 632), nocopy=True, squash=0.57,
               lane=dict(x=453, y=555, heading=0, width_L=1.90, length_L=4.78, ppl=155 * 1672 / 1100),
               # card FX6-3 sweep from the lead foot to the far rim over the 1.00 s tell; moments at the middle of their spans
               # (W1 0-0.33, W2 0.33-0.67 'band halfway', W3 0.67-1.00); S1 and S2 at the release state, progress 1.
               motion='sweep', progress={1: 0.17, 2: 0.5, 3: 0.83, 4: 1.0, 5: 1.0}, extra=[],
               # author boxes, m5: the kicked dust trail behind the trailing boot (Keep: floor) is laid back over the lane by its
               # brightness (the 'dust' rule of AT93-2) after its loose islands are taken out of the body mask ('nobody', x < 630, left
               # of the trailing boot); m4: the dust at the planted front boot. Dust boxes stay off the old lane's bright rims (rows 494-502 and
               # 608-618), whose warm pale pixels the brightness rule would lay back. Capsules ('keep'): body parts the floor-difference mask
               # misses because they sit on the old lane's pink: the red loincloth tatters and the far boot of m5.
               nobody={'AT101-1_m5': [(380, 480, 630, 640)]}, dust={'AT101-1_m5': [(380, 480, 600, 600), (600, 503, 720, 600)], 'AT101-1_m4': [(440, 619, 640, 665)]},
               keep={'AT101-1_m5': [(740, 442, 825, 468, 12), (800, 470, 860, 500, 14), (850, 485, 820, 540, 11), (985, 532, 1060, 560, 18)]},
               # the ground shadow under the body ('shadow'): a pixel of the body mask inside the box whose colour is the registered
               # floor darkened evenly (ratio O / G per channel: mean 0.15-0.85, spread under 0.08) is shadow, not body: it is laid
               # as the new lane darkened by the same ratio, so the shadow falls on the lane
               shadow={'AT101-1_m5': [(700, 548, 1110, 606)], 'AT101-1_m4': [(440, 585, 640, 665)], 'AT101-1_m3': [(440, 585, 640, 665)], 'AT101-1_m2': [(440, 585, 640, 665)], 'AT101-1_m1': [(440, 585, 640, 665)]}),
}
def L(p):
    im = Image.open(p).convert('RGB')
    if im.size != (1672, 941): im = im.resize((1672, 941), Image.LANCZOS)
    return np.asarray(im)
def pinkm(A):
    A = A.astype(int); r, g, b = A[..., 0], A[..., 1], A[..., 2]; return (r > 150) & (r - g > 55) & (r - b > 15) & (b > 50)
def danger_px(A):
    A = A.astype(int); r, g, b = A[..., 0], A[..., 1], A[..., 2]
    hue = (r > 140) & (r - g > 60) & (b > g)                                        # danger pinks (#E63962, #CD2449 and tints with B > G)
    dark = (np.abs(A - np.array([0x24, 0x08, 0x12])).max(-1) <= 6)                  # the dark outer edge #240812
    pale = (np.abs(A - np.array([0xFF, 0x9E, 0xB5])).max(-1) <= 10)                 # the pale inner edge #FF9EB5
    return hue | dark | pale
def bbox_of(m):
    m = ndimage.binary_opening(m, iterations=1); lab, n = ndimage.label(m); s = ndimage.sum(m, lab, range(1, n + 1))
    k = 1 + np.argmax(s); ys, xs = np.nonzero(lab == k); return int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())
def core_bbox(m):
    """bbox of the danger-colour mask over the rows and columns that hold at least 10% of the peak row / column count,
    so a pink flower of the floor that touches the mark's edge does not stretch the box."""
    rows, cols = m.sum(1), m.sum(0); ry = np.nonzero(rows >= 0.1 * rows.max())[0]; cx = np.nonzero(cols >= 0.1 * cols.max())[0]
    return int(cx.min()), int(ry.min()), int(cx.max()), int(ry.max())
def lane_like(O, G, fitmask):
    best = None
    for al in np.arange(0.2, 0.95, 0.05):
        P = ((O[fitmask] - G[fitmask] * (1 - al)) / al).mean(0)
        res = np.abs(O[fitmask] - (G[fitmask] * (1 - al) + P * al)).mean()
        if best is None or res < best[0]: best = (res, al, P)
    _, al0, P = best; res = np.full(O.shape[:2], 1e9)
    for al in np.arange(0.0, 1.01, 0.05):
        res = np.minimum(res, np.abs(O - (G * (1 - al) + P * al)).mean(-1))
    print('  lane fit: alpha', round(al0, 2), 'P', P.round(), 'fit residual', round(best[0], 1))
    return res < 16
def register(O, F, keep):
    best = None
    for dy in range(-12, 13, 2):
        for dx in range(-12, 13, 2):
            G = np.roll(F, (dy, dx), (0, 1)); d = np.abs(O.astype(float) - G)[keep].mean()
            if best is None or d < best[0]: best = (d, dx, dy)
    d0, dx0, dy0 = best
    for dy in range(dy0 - 1, dy0 + 2):
        for dx in range(dx0 - 1, dx0 + 2):
            G = np.roll(F, (dy, dx), (0, 1)); d = np.abs(O.astype(float) - G)[keep].mean()
            if d < best[0]: best = (d, dx, dy)
    return best
def run(tile):
    J = JOBS[tile]; ln = J['lane']; rec = []; F = L(J['floor']).astype(float); S = None
    if J.get('cross'):
        # AT1-4: the knight stands still in every moment, so the median floor (m6-m12) holds a smear of him at the left
        # (x < 560). That zone S (non-grass pixels of the median, x < 560, y 330-570, closed and grown by 6) is filled in the
        # floor with the median floor's grass from 240 px to the right, and in the delivered picture every original pixel in S is kept
        # unless it is old lane paint (pink to crimson: R - G > 45 and B >= G - 5, or the old cue colours).
        import cv2
        Fi = F.astype(int); fr, fg, fb = Fi[..., 0], Fi[..., 1], Fi[..., 2]; S = ~((fg > fb + 20) & (fg >= fr - 15))
        Z = np.zeros_like(S); Z[330:570, :560] = True; S &= Z
        S = ndimage.binary_dilation(ndimage.binary_opening(ndimage.binary_closing(S, iterations=3), iterations=2), iterations=6) & Z
        # the floor in S is filled with the median floor's own grass 240 px to the right (same rows), feathered over 8 px
        Fs = np.roll(F, -240, 1); a = np.clip(ndimage.distance_transform_edt(S) / 8.0, 0, 1)[..., None]; F = F * (1 - a) + Fs * a
        Image.fromarray(F.astype(np.uint8)).save(TMP / f'{tile}_floor_inpaint.png'); Image.fromarray((S * 255).astype(np.uint8)).save(TMP / f'{tile}_smear.png')
    Ob = {pic: np.asarray(Image.fromarray(L(src)).filter(ImageFilter.BoxBlur(2))).astype(float) for pic, src, _ in J['pics']}
    BM0 = {pic: body_mask(str(src), J['floor'], bbox) for pic, src, bbox in J['pics']}
    for pic, src, bbox in J['pics']:
        O = L(src); x0, y0, x1, y1 = J['old_box']
        keep = np.zeros(O.shape[:2], bool); keep[120:880, 560:1620] = True; keep[y0 - 20:y1 + 20, :] = False
        mad, dx, dy = register(O, F, keep); G = np.roll(F, (dy, dx), (0, 1))
        Image.fromarray(G.astype(np.uint8)).save(TMP / f'{pic}_floorreg.png')
        bm = body_mask(str(src), str(TMP / f'{pic}_floorreg.png'), bbox)
        # the old drawn lane's own cues are not body: pale pink-white chevrons and sweep ticks, and the lane tint in shadow (R - G > 35, B >= G)
        Oi = O.astype(int); r, g, b = Oi[..., 0], Oi[..., 1], Oi[..., 2]; ob = np.zeros_like(bm); ob[y0:y1, x0:x1] = True
        bm_raw = bm.copy(); core = ndimage.binary_erosion(bm_raw, iterations=3)   # the body's core: never taken for old-lane paint
        oldcue = ob & (((r > 200) & (g > 150) & (((b >= g - 10) & (r - g > 25)) | ((b > g) & (r - g > 10)))) | ((r - g > 35) & (b >= g)) | ((r > 80) & (r - g > 70) & (b > g)))
        # lane-like: the pixel is the registered floor G tinted toward the old lane's fill P by some alpha (residual < 16 on the
        # channel mean for the best alpha in 0.05 steps); P and the typical alpha are fitted on the old lane box away from the body.
        if J.get('cross'):
            # cross-moment test inside the old lane box (the lane is drawn at the same place in every moment and the body moves):
            # lane-like = the pixel matches (< 18 on the blurred channel mean) the same pixel of another moment where it is not body;
            # unique  = the pixel differs (> 45) from that pixel in every other moment, so it is body (the halberd tip of m5).
            others = [q for q, _, _ in J['pics'] if q != pic]
            dif = np.stack([np.abs(Ob[pic] - Ob[q]).mean(-1) for q in others])
            nb = np.stack([~ndimage.binary_dilation(BM0[q], iterations=2) for q in others])
            lanelike = ob & np.any((dif < 18) & nb, 0) & ~core
            unique = ob & np.all(dif > 45, 0) & ~oldcue
        else:
            lanelike = np.zeros_like(bm); unique = np.zeros_like(bm)
        oldcue &= ~core
        bm = ndimage.binary_opening(bm & ~oldcue & ~lanelike, iterations=2)
        bm = ndimage.binary_fill_holes(ndimage.binary_closing(bm, iterations=2)) & ~lanelike & ~oldcue
        u = ndimage.binary_opening(unique & ~lanelike, iterations=1); lab, n = ndimage.label(u)
        if n: u = np.isin(lab, 1 + np.nonzero(ndimage.sum(u, lab, range(1, n + 1)) >= 30)[0])
        bm |= u
        if not J.get('cross'):   # AT1-2 only; the AT1-4 masks come from the cross-moment test
            # outside the old lane box there is no lane tint, so a lower floor-difference threshold (20) finds the body parts that
            # look like the dirt floor (the ram's wood); closed by 4 and hole-filled; the old box keeps the stricter mask above
            lo = body_mask(str(src), str(TMP / f'{pic}_floorreg.png'), bbox, T=20) & ~ob
            cl = ndimage.binary_closing(bm | lo, iterations=4); hl = ndimage.binary_fill_holes(cl) & ~cl; lab, n = ndimage.label(hl)
            small = np.isin(lab, 1 + np.nonzero(ndimage.sum(hl, lab, range(1, n + 1)) < 2500)[0]) if n else hl   # only small holes are filled
            bm = (cl | small) & ~((lanelike | oldcue) & ~core)
            lab, n = ndimage.label(bm)   # loose floor islands are not body: keep components of 20000 px and more
            if n:
                big = np.isin(lab, 1 + np.nonzero(ndimage.sum(bm, lab, range(1, n + 1)) >= 20000)[0])
                # Keep: dust. A smaller part is kept when it is dust, not grass: mean R - G > 8, mean R > 120, mean G - B > 10
                # (the kicked-up tan dust; the loose floor islands are grass or dark dirt)
                for i in range(1, n + 1):
                    c = lab == i
                    if big[c].any() or c.sum() < 60: continue
                    mr, mg, mb = Oi[c].mean(0)
                    if mr - mg > 8 and mr > 120 and mg - mb > 10: big |= c
                bm = big | (u & bm)
            # the old lane's white chevrons and sweep ticks: pale components of the mask that lie inside the old box and do not
            # touch the mask outside it (mean of the smallest channel > 170)
            lab, n = ndimage.label(bm)
            for i in range(1, n + 1):
                c = lab == i
                if not (c & ~ob).any() and Oi[c].min(-1).mean() > 170: bm &= ~c
        cap = np.zeros_like(bm)
        for (ax, ay, bx, by, rad) in J.get('keep', {}).get(pic, []):
            # author-marked thin body part the masks miss (the halberd's glowing blade tip on AT1-4 m5): a capsule of radius rad
            # around the segment (ax, ay)-(bx, by); every original pixel in it is kept
            yy, xx = np.mgrid[0:bm.shape[0], 0:bm.shape[1]]; vx, vy = bx - ax, by - ay
            t = np.clip(((xx - ax) * vx + (yy - ay) * vy) / (vx * vx + vy * vy), 0, 1)
            cap |= (xx - ax - t * vx) ** 2 + (yy - ay - t * vy) ** 2 <= rad * rad
        bm |= cap
        bmd = ndimage.binary_dilation(bm, iterations=3) & ~((lanelike | oldcue) & ~ndimage.binary_dilation(bm, iterations=1))
        if J.get('cross'):
            # AT1-4: the knight carries no pink or crimson (steel, gold, wood, blue); inside the old box a pink-to-crimson pixel
            # (R - G > 45 and B >= G - 5) is old lane paint (outline, chevron, halo), unless it is in the author-marked capsule
            pr = ob & (r - g > 45) & (b >= g - 5) & ~cap
            pr = ndimage.binary_dilation(pr, iterations=1) & ob & ~cap
            bmd &= ~pr
            lab, n = ndimage.label(bmd)   # crumbs left by that cut (under 40 px) go too
            if n: bmd = np.isin(lab, 1 + np.nonzero(ndimage.sum(bmd, lab, range(1, n + 1)) >= 40)[0]) | cap
        C = np.zeros_like(bmd)
        if not J.get('nocopy'): C[y0:y1, x0:x1] = True
        C &= ~bmd
        a = np.clip(ndimage.distance_transform_edt(C) / 3.0, 0, 1)[..., None]
        B2 = (O * (1 - a) + G * a).round().astype(np.uint8); bg = TMP / f'{pic}_bg.png'; Image.fromarray(B2).save(bg)
        k = int(pic.split('_m')[1]); cx = int(round(ln['x'] + ln['length_L'] * ln['ppl'] / 2)); cy = int(round(ln['y']))
        tool = 'r6/tools/ground6.py' if J.get('squash') else 'r6/tools/lay6.py'; sq = ['--squash', str(J['squash'])] if J.get('squash') else []
        geo = sq + ['--shape', 'lane', '--length', str(ln['length_L']), '--width', str(ln['width_L']), '--angle', str(ln['heading']),
               '--center', f'{cx},{cy}', '--scale', f"{ln['ppl']:.3f}"]
        cmd = ['python3', tool, 'lay', f'r6/{bg}', *geo, '--motion', J['motion'], '--progress', str(J['progress'][k]),
               *J['extra'], '--palette', 'default', '--out', f'r6/{TMP}/{pic}_lay.png', '--json']
        lj = json.loads(subprocess.run(cmd, check=True, capture_output=True, text=True, cwd='..').stdout)
        subprocess.run(['python3', tool, 'lay', f'r6/{bg}', *geo, '--mask-only', '--out', f'r6/{TMP}/{pic}_mask.png'], check=True, capture_output=True, cwd='..')
        Lay = L(TMP / f'{pic}_lay.png'); M = np.asarray(Image.open(TMP / f'{pic}_mask.png').convert('L')) > 127
        rider_cmds = []
        if J.get('rider'):
            # card B1: two chevrons (FX6-2) ride the sweep. lay6 lays one motion per call, so the same lane is laid twice more on
            # the same base at the same progress, --motion chevrons and --motion none; the pixels where those two differ are the
            # tool's chevron paint, and they are put over the sweep lay. No colour or shape is drawn by this script.
            for mo in (J['rider'], 'none'):
                c2 = ['python3', 'r6/tools/lay6.py', 'lay', f'r6/{bg}', *geo, '--motion', mo, '--progress', str(J['progress'][k]),
                      '--palette', 'default', '--out', f'r6/{TMP}/{pic}_lay_{mo}.png']
                subprocess.run(c2, check=True, capture_output=True, cwd='..'); rider_cmds.append(' '.join(c2))
            Ch = L(TMP / f"{pic}_lay_{J['rider']}.png"); Nn = L(TMP / f'{pic}_lay_none.png'); cv = np.any(Ch != Nn, -1)
            Lay = Lay.copy(); Lay[cv] = Ch[cv]
        Fin = np.where(bmd[..., None], O, Lay).astype(np.uint8)
        for (a0, b0, a1, b1) in J.get('nobody', {}).get(pic, []):
            nb_ = np.zeros_like(bmd); nb_[b0:b1, a0:a1] = True; nb_ &= M
            Fin[nb_] = Lay[nb_]; bmd &= ~nb_
        for (a0, b0, a1, b1) in J.get('dust', {}).get(pic, []):
            # alpha = (brightness over the floor copy blurred by 6, minus 5) / 35, clipped 0-1, on warm pixels (R - B > 40),
            # inside the box feathered by a Gaussian of 4 px
            Of = O.astype(float); Gl = np.asarray(Image.fromarray(G.astype(np.uint8)).filter(ImageFilter.GaussianBlur(6))).astype(float).mean(-1)
            al = np.clip((Of.mean(-1) - Gl - 5) / 35, 0, 1) * ((Of[..., 0] - Of[..., 2]) > 40)
            Zb = np.zeros(al.shape); Zb[b0:b1, a0:a1] = 1; al *= ndimage.gaussian_filter(Zb, 4); al[bmd] = 0
            Fin = (Fin * (1 - al[..., None]) + Of * al[..., None]).round().astype(np.uint8)
        shadow_px = 0
        for (a0, b0, a1, b1) in J.get('shadow', {}).get(pic, []):
            Z = np.zeros_like(bmd); Z[b0:b1, a0:a1] = True; Z &= bmd & M & ~cap
            k_ = O.astype(float) / np.maximum(G, 1); km, ks = k_.mean(-1), k_.std(-1); sh = Z & (km > 0.15) & (km < 0.85) & (ks < 0.08)
            sh = ndimage.binary_opening(sh, iterations=1) & Z
            Fin[sh] = np.clip(Lay[sh].astype(float) * km[sh][:, None], 0, 255).round().astype(np.uint8); bmd = bmd & ~sh; shadow_px += int(sh.sum())
        if S is not None:
            # plus the old lane's tinted floor inside the old box: R - G > 30, B >= G - 25, R > 110 (the gold trim has B far under G)
            oldpaint = ((r - g > 45) & (b >= g - 5)) | oldcue | pinkm(O) | (ob & (r - g > 30) & (b >= g - 25) & (r > 110))
            oldpaint = ndimage.binary_dilation(oldpaint, iterations=1)
            ks = S & ~oldpaint & ~cap; Fin[ks] = O[ks]; bmd = bmd | ks
        out = Path('gen') / f'{pic}_c_t1.png'; Image.fromarray(Fin).save(out)
        Image.fromarray((bmd * 255).astype(np.uint8)).save(TMP / f'{pic}_bodymask.png')
        body_changed = int(np.any(Fin != O, -1)[bmd].sum()); core_changed = int(np.any(Fin != O, -1)[core].sum())
        raw_changed = int(np.any(Fin != O, -1)[bm_raw].sum())
        ms = subprocess.run(['python3', 'r6/tools/lay6.py', 'measure', f'r6/{out}', f'r6/{bg}', f'r6/{TMP}/{pic}_mask.png',
                             '--scale', f"{ln['ppl']:.3f}"], capture_output=True, text=True, cwd='..').stdout
        D = danger_px(Fin); raw = bbox_of(D)
        # the Test's bbox: danger-coloured pixels of the delivered picture that the code changed (differ from the clean original by
        # more than 10 on some channel), so the body's own dark or red pixels and pink floor flowers are left out; then core_bbox
        Dc = D & (np.abs(Fin.astype(int) - O.astype(int)).max(-1) > 10); X0, Y0, X1, Y1 = core_bbox(Dc); w, h = X1 - X0 + 1, Y1 - Y0 + 1
        old_left = int((pinkm(Fin) & ~M & ~bmd)[y0:y1, x0:x1].sum())
        r = dict(pic=f'{pic}_c', src=str(src), command=' '.join(cmd), rider_commands=rider_cmds, floor=J['floor'], floor_shift=[dx, dy], floor_mad=round(mad, 2),
                 lay=lj, measure_delivered=json.loads(ms), motion=J['motion'], progress=J['progress'][k], danger_bbox_raw_largest_part=list(raw), raw_ratio=round((raw[3]-raw[1]+1)/(raw[2]-raw[0]+1),4), danger_bbox=[X0, Y0, X1, Y1], bbox_w=w, bbox_h=h, ratio=round(h / w, 4),
                 width_L=round(h / ln['ppl'], 3), length_L=round(w / ln['ppl'], 3), body_px=int(bmd.sum()), body_changed_px=body_changed, core_body_changed_px=core_changed, raw_floor_diff_mask_changed_px=raw_changed,
                 old_pink_px_left_in_old_box=old_left, shadow_px=shadow_px)
        rec.append(r); print(pic, 'raw', raw, 'shift', (dx, dy), 'floorMAD', round(mad, 1), 'bbox', (X0, Y0, X1, Y1), 'ratio', r['ratio'], 'W', r['width_L'], 'L', r['length_L'], 'body changed', body_changed, 'core', core_changed, 'raw', raw_changed, 'old pink left', old_left)
    json.dump(rec, open(TMP / f'{tile}_lay_record.json', 'w'), indent=1)
if __name__ == "__main__": run(sys.argv[1])
