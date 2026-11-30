#!/usr/bin/env python3
"""AT173-2 #3 plate (by code, horse_builder_a; handed over by knight_builder_b): W4 Muster Line, the row and its mark, four states.
Scale 96.4 px per L on the LA8 floor (mark_paint.floor_source / prepare_floor), 2 x 2 cells of 1300 x 1300 px (2600 x 2600), read
left to right, top to bottom, after AT108-4_plate1. Each cell: the boss ring 12 L across with its wall, laid by
r6/tools/ground6.py lay --mark FX13-1 --scale 96.4 --squash 1 (top-down); the ring floor is the wall's inner opening; the
upright-phone box 1179 px wide (2556 px tall, same scale) dashed, its two sides drawn over the cell.
World: x east, y south, L about the ring centre (650, 650). March north to south (start wall north). Working picks (the author's):
  Hierarch (EN129-1 take 2 cut-out) ground point (0, -3.3), scaled so crown to boot (helm top to boots, not the standard) is 1.85 L
  (LR191 locks a boss's scale to the core body); centred in the aisle.
  knight (r4/refs/cut/KN1-1.png) at 1 L rump to muzzle (horse x 210 to 636 on the cut-out, read on a grid), its box centred on (0, 2.0)
  in the aisle (the rider's line of march).
  row back edge y0: state 1 -5.2 (at the wall behind the Hierarch), state 2 -4.9 (1.2 s, leaving the wall), state 3 -0.6 (mid-march),
  state 4 4.5 (at the far wall); 1.2 L deep: rows y0 <= y < y0 + 1.2 (pixel centres).
  aisle: |x| < 1.0 L (2 L, pixel centres).
  mark (Stampede band way B, FX6-5 look, r6/tools/lay6.py paint, palette default, dark 6 / pale 3): footprint = ring floor outside the
  aisle; state 1 the swept part y < -5.4 (5% of the 12 L) with the pale head bar there and the two edge markers
  (lay6 --shape edge-marker-danger, pointing south) on the start wall at headings 248 and 292 deg; state 2 swept to the far wall,
  markers kept; state 3 only ahead of the row (y >= y0 + 1.2), nothing behind it; state 4 no mark.
  row: pale wash #E8EEF6 at 0.38 (state 4 0.28, fading) over the row footprint (ring floor, outside the aisle).
  guards: pale see-through copies by code (0.55 x colour + 0.45 x #E8EEF6, alpha 0.75, state 4 0.50), no rim, at roster size
  (ENEMIES-rosters.md: Acolyte and Eye-Wheel 1x, Praetor 1.4x; BALANCE-feel.md line 154: 1x = 0.70 L drawn height): EN36-1 0.70 L,
  EN36-2 0.70 L, EN36-3 0.98 L; centres at x = +-(1 + 5/6), +-(1 + 2.5), +-(1 + 25/6) L (three even places on each side outside the
  aisle over the 12 L), inner to outer EN36-1, EN36-2, EN36-3; centred on the row's middle; a guard shows only if its box lies
  inside the ring floor (LR105: those beyond the wall do not show).
usage: python3 r6/code/AT173-2_plate.py   (run in the workspace)"""
import json, subprocess, sys, numpy as np
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, 'game/research/round6/tools'); from mark_paint import floor_source, prepare_floor
sys.path.insert(0, 'r6/tools'); import lay6
PPL = 96.4; S = 1300; C = 650; T = Path('r6/tmp/pc'); T.mkdir(parents=True, exist_ok=True); PIC = 'AT173-2_plate1_t1'
R6C = 'game/references/drafts/round-6/clean/'; R5C = 'game/references/drafts/round-5/clean/'
DANGER = ([0xCD, 0x24, 0x49], [0xE6, 0x39, 0x62]); PALE = np.array([0xE8, 0xEE, 0xF6], float)
def near_danger(rgb): m = np.zeros(rgb.shape[:2], bool); [m.__ior__(np.abs(rgb.astype(int) - np.array(c)).max(2) <= 8) for c in DANGER]; return m
src, srcname = floor_source(Path('game'), 'LA8'); Image.fromarray(prepare_floor(src, (S, S))).save(T / 'AT173-2_floor.png')
gj = subprocess.run(['python3', 'r6/tools/ground6.py', 'lay', str(T / 'AT173-2_floor.png'), '--mark', 'FX13-1', '--scale', '96.4', '--squash', '1', '--center', f'{C},{C}', '--out', str(T / 'AT173-2_wall.png'), '--json'], capture_output=True, text=True).stdout
subprocess.run(['python3', 'r6/tools/ground6.py', 'lay', str(T / 'AT173-2_floor.png'), '--mark', 'FX13-1', '--scale', '96.4', '--squash', '1', '--center', f'{C},{C}', '--mask-only', '--out', str(T / 'AT173-2_wall_mask.png')], capture_output=True)
wall = np.asarray(Image.open(T / 'AT173-2_wall_mask.png').convert('L')) > 127
YY, XX = np.mgrid[0:S, 0:S]; X = (XX + 0.5 - C) / PPL; Y = (YY + 0.5 - C) / PPL; Rr = np.hypot(X, Y)
inner_r = Rr[wall].min(); floor_in = (~wall) & (Rr < inner_r)          # the ring floor: the wall's inner opening
row_c = floor_in[C]; xs = np.nonzero(row_c)[0]; col_c = floor_in[:, C]; ys_ = np.nonzero(col_c)[0]
ring_px = dict(across_x=int(xs.max() - xs.min() + 1), across_y=int(ys_.max() - ys_.min() + 1))
base = np.asarray(Image.open(T / 'AT173-2_wall.png').convert('RGB')).copy()
aisle = np.abs(X) < 1.0; path = floor_in & ~aisle
def cut(p, crop_x=None):
    im = Image.open(p).convert('RGBA'); a = np.asarray(im)[..., 3] > 128; ys, xs = np.nonzero(a); return im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
# Hierarch: crown (helm top, columns 440..560 of the cut-out, left of the standard) to boot = 1.85 L
hi = Image.open(R6C + 'Rouge lite Game - Round 6 EN129-1 take 2 - Clean - 1024x1536.webp').convert('RGBA'); ha = np.asarray(hi)[..., 3] > 128
crown = int(np.nonzero(ha[:, 440:560].any(1))[0].min()); hys, hxs = np.nonzero(ha); boot = int(hys.max()); hs = 1.85 * PPL / (boot - crown + 1)
hier = hi.crop((hxs.min(), hys.min(), hxs.max() + 1, boot + 1)); hier = hier.resize((round(hier.width * hs), round(hier.height * hs)), Image.LANCZOS)
kn = Image.open('r4/refs/cut/KN1-1.png').convert('RGBA'); ks = PPL / (636 - 210); kn = cut('r4/refs/cut/KN1-1.png'); kn = kn.resize((round(kn.width * ks), round(kn.height * ks)), Image.LANCZOS)
GS = {'EN36-1': 0.70, 'EN36-2': 0.70, 'EN36-3': 0.98}; guards = {}
for g, h in GS.items():
    p = [str(q) for q in Path(R5C).glob(f'*Round 5 {g} - Clean*')][0]; im = cut(p); im = im.resize((round(im.width * h * PPL / im.height), round(h * PPL)), Image.LANCZOS)
    a = np.asarray(im).astype(float); a[..., :3] = 0.55 * a[..., :3] + 0.45 * PALE; guards[g] = a
GX = [(-(1 + 25 / 6), 'EN36-3'), (-(1 + 2.5), 'EN36-2'), (-(1 + 5 / 6), 'EN36-1'), (1 + 5 / 6, 'EN36-1'), (1 + 2.5, 'EN36-2'), (1 + 25 / 6, 'EN36-3')]
STATES = [dict(n=1, name='the tell starts, 0.0 s', y0=-5.2, head=-5.4, markers=True, wash=0.38, ga=0.75),
          dict(n=2, name='1.2 s: fill complete, the row leaves the wall', y0=-4.9, head=99, markers=True, wash=0.38, ga=0.75),
          dict(n=3, name='mid-march: mark cleared behind the row', y0=-0.6, head=99, markers=False, wash=0.38, ga=0.75),
          dict(n=4, name='the row fades at the far wall: no danger colour', y0=4.5, head=None, markers=False, wash=0.28, ga=0.50)]
def paste(img, sprite_rgba, x0, y0, alpha_mul=1.0, clip=None, layer=None):
    a = sprite_rgba if isinstance(sprite_rgba, np.ndarray) else np.asarray(sprite_rgba).astype(float)
    h, w = a.shape[:2]; sl = np.s_[y0:y0 + h, x0:x0 + w]; al = a[..., 3:] / 255 * alpha_mul
    if clip is not None: al = al * clip[sl][..., None]
    img[sl] = img[sl] * (1 - al) + a[..., :3] * al
    if layer is not None: layer[sl] = np.maximum(layer[sl], (al[..., 0] > 0.5))
    return al[..., 0]
cells = []; recs = []; F = ImageFont.truetype('DejaVuSans.ttf', 30); F2 = ImageFont.truetype('DejaVuSans.ttf', 22)
for st in STATES:
    img = base.astype(float); y0 = st['y0']; rowm = floor_in & ~aisle & (Y >= y0) & (Y < y0 + 1.2)
    mark = np.zeros((S, S), bool)
    if st['head'] is not None:
        mark = path & (Y >= y0 + 1.2) if st['n'] == 3 else path.copy()
        sw = (mark & (Y < st['head'])).astype(np.uint8); mot = np.zeros((S, S), np.uint8)
        if st['head'] < 6:
            hy = round(C + st['head'] * PPL); mot[hy - 1:hy + 2] = 1; mot &= mark
        out, outer, pale, overflow, _ = lay6.paint(np.uint8(np.rint(img)), mark, mot if mot.any() else None, 'default', 1.0 if st['head'] > 6 else 0.05, 6, 3, markings=sw)
        img = out.astype(float)
    else: overflow = 0
    if st['markers']:
        Image.fromarray(np.uint8(np.rint(img))).save(T / 'AT173-2_tmp.png')
        for hd in (248, 292):
            cx, cy = round(C + 6.2 * PPL * np.cos(np.radians(hd))), round(C + 6.2 * PPL * np.sin(np.radians(hd)))
            subprocess.run(['python3', 'r6/tools/lay6.py', 'lay', str(T / 'AT173-2_tmp.png'), '--shape', 'edge-marker-danger', '--center', f'{cx},{cy}', '--angle', '90', '--out', str(T / 'AT173-2_tmp.png')], capture_output=True, check=True)
        img = np.asarray(Image.open(T / 'AT173-2_tmp.png').convert('RGB')).astype(float)
    marked = img.copy()                                        # everything laid as mark, before the row and bodies
    img[rowm] = img[rowm] * (1 - st['wash']) + PALE * st['wash']
    body = np.zeros((S, S), bool); gl = []; guard_px = np.zeros((S, S), bool)
    ym = y0 + 0.6
    for gx, g in GX:
        a = guards[g]; h, w = a.shape[:2]; px0, py0 = round(C + gx * PPL - w / 2), round(C + ym * PPL - h / 2)
        box_in = bool(floor_in[py0, px0] and floor_in[py0, px0 + w - 1] and floor_in[py0 + h - 1, px0] and floor_in[py0 + h - 1, px0 + w - 1])
        if box_in:
            lay_ = np.zeros((S, S), bool); paste(img, a, px0, py0, st['ga'], floor_in.astype(float), lay_); guard_px |= lay_
            gl.append(dict(guard=g, centre_L=[round(gx, 3), ym], box=[px0, py0, px0 + w, py0 + h], h_L=round(h / PPL, 3), w_L=round(w / PPL, 3), px=int(lay_.sum()), in_aisle_px=int((lay_ & aisle).sum())))
        else: gl.append(dict(guard=g, centre_L=[round(gx, 3), ym], shown=False, why='its box crosses the wall (LR105: beyond the wall, not shown)'))
    hx0, hy0 = round(C - hier.width / 2), round(C - 3.3 * PPL - hier.height); lay_ = np.zeros((S, S), bool); paste(img, hier, hx0, hy0, 1.0, None, lay_); body |= lay_; hier_px = lay_.copy()
    kx0, ky0 = round(C - kn.width / 2), round(C + 2.0 * PPL - kn.height); lay_ = np.zeros((S, S), bool); paste(img, kn, kx0, ky0, 1.0, None, lay_); body |= lay_; kn_px = lay_.copy()
    im = Image.fromarray(np.uint8(np.rint(np.clip(img, 0, 255)))); d = ImageDraw.Draw(im)
    for x in (C - 1179 // 2 - 0.5, C + 1179 // 2 + 0.5):
        for yy in range(0, S, 36): d.line([(x, yy), (x, yy + 20)], fill='#b9cbdc', width=3)
    d.text((18, 14), f"{st['n']}", font=ImageFont.truetype('DejaVuSans.ttf', 54), fill='#f4f0df', stroke_width=3, stroke_fill='#1a1c1f')
    for k, line in enumerate(st['name'].split(': ')): d.text((18, 80 + 34 * k), line, font=F2, fill='#f4f0df', stroke_width=2, stroke_fill='#1a1c1f')
    if st['n'] == 1:
        d.text((S - 18, S - 40), 'phone box 1179 px wide (dashed)', font=F2, fill='#b9cbdc', anchor='ra', stroke_width=2, stroke_fill='#1a1c1f')
        x0b, yb = S - 18 - PPL, S - 64; d.line([(x0b, yb), (x0b + PPL, yb)], fill='white', width=3); d.text((x0b - 10, yb - 14), '1 L', font=F2, fill='white', anchor='ra')
    pic = np.asarray(im).astype(int); cells.append(im)
    # measures
    cols = [c for c in (round(C + 1.5 * PPL), round(C - 1.5 * PPL))]; depth = [int(rowm[:, c].sum()) for c in cols]
    mid_r = round(C + ym * PPL); seg = np.nonzero(rowm[mid_r])[0]; gaps = np.diff(seg); aisle_px = int(gaps.max() - 1) if len(seg) else None
    wall_n = np.zeros_like(wall); wall_n[1:] |= wall[:-1]; wall_n[:-1] |= wall[1:]; wall_n[:, 1:] |= wall[:, :-1]; wall_n[:, :-1] |= wall[:, 1:]
    touch = dict(west=bool((rowm & wall_n & (X < 0)).any()), east=bool((rowm & wall_n & (X > 0)).any()))
    mark_diff = np.any(np.rint(marked).astype(int) != base.astype(int), axis=2)
    behind = floor_in & (Y < y0)
    r = dict(state=st['n'], name=st['name'], row_y0_L=y0, row_depth_px_at_x_pm1p5L=depth, aisle_px_at_row_middle=aisle_px, ends_touch_wall=touch,
             mark_px=int(mark.sum()), mark_paint_overflow=int(overflow), mark_changed_px=int(mark_diff.sum()),
             guards_shown=sum(1 for g in gl if g.get('shown', True)), guards=gl,
             guards_in_aisle_px=int((guard_px & aisle).sum()), danger8_on_guards=int((near_danger(pic) & guard_px).sum()),
             danger8_on_bodies=int((near_danger(pic) & body).sum()), danger8_whole_cell=int(near_danger(pic).sum()),
             behind_row_mark_changed_px=int((mark_diff & behind).sum()), behind_row_danger8=int((near_danger(pic) & behind).sum()),
             hier_box=[hx0, hy0, hx0 + hier.width, hy0 + hier.height], hier_px_in_mark=int((hier_px & mark).sum()), knight_box=[kx0, ky0, kx0 + kn.width, ky0 + kn.height], knight_px_outside_aisle=int((kn_px & ~aisle).sum()))
    recs.append(r)
plate = Image.new('RGB', (2 * S, 2 * S))
for k, im in enumerate(cells): plate.paste(im, ((k % 2) * S, (k // 2) * S))
plate.save(f'r6/gen/{PIC}.png')
rec = dict(pic=PIC, ppl=PPL, floor=srcname, cell=[S, S], size=list(plate.size), ring_centre_px=[C, C], wall='ground6.py lay --mark FX13-1 --scale 96.4 --squash 1',
           ring_floor_across_px=ring_px, ring_inner_radius_px=round(float(inner_r * PPL), 2), phone_box_px=[1179, 2556],
           hierarch=dict(src='EN129-1 take 2 (better take with its fault)', crown_row=crown, boot_row=boot, scale=round(hs, 5), size=list(hier.size), crown_to_boot_L=1.85),
           knight=dict(src='r4/refs/cut/KN1-1.png', scale=round(ks, 5), size=list(kn.size), rump_to_muzzle_L=1.0),
           guard_sizes={g: list(a.shape[1::-1]) for g, a in guards.items()}, states=recs)
json.dump(rec, open(T / 'AT173-2_plate_record.json', 'w'), indent=1); print(json.dumps(rec, indent=1))
