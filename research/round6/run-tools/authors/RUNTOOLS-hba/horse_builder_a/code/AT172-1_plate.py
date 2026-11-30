#!/usr/bin/env python3
"""AT172-1 #1 plate (by code, horse_builder_a; handed over by knight_builder_b): Gold-Seam Titan, stronger, B4 Twin Charge.
80.0 px per L (the entry) on the LA8 floor (mark_paint.floor_source / prepare_floor). Two cells of 1100 x 1100 px side by side
(2200 x 1100): 1, the first tell; 2, the second tell (the first run over, the Titan planted where it stopped). Each cell: the
ring wall at 6.0 L (r6/tools/ground6.py lay --mark FX13-1 --scale 80 --squash 1, top-down), the ring floor its inner opening.
World: x east, y south, L about the ring centre (550, 550); headings clockwise from east.
Body: the EN128-1 take 1 cut-out (game/references/drafts/round-6/clean, 'Rouge lite Game - Round 6 EN128-1 - Clean - 1199x1312.webp')
scaled to 1.85 L tall (its opaque box, 148 px), its box centred on the ground point (working pick: on a top-down plate the body sits over the lane start it charges from). Pasted, no body pixel drawn.
Lanes (Card B1/B4: Charge lane as wide as the body, 1.6 L, 8 L long or to the ring wall if nearer; FX6-2 look: lay6 paint, palette
default, dark 6 / pale 3, translucent tell core, two chevrons by r6/code/kbb_arena.py ticks_layer 'chevrons' at half way):
  exact pixel-centre masks: 0 <= t < length along, -w/2 <= s < w/2 across, then the ring floor.
  lane 1 (working pick): from the Titan's ground point (-4.5, 0) east, 8.0 L to (3.5, 0); it ends 2.5 L short of the wall, so the
    second run is not cancelled (Card B4: a first run that reaches the wall cancels the second).
  lane 2: from where the first run ends, (3.5, 0) (working pick: the Titan stops with its ground point on lane 1's end), aimed at the
    rider then, at (2.5, -2.2) (working pick: stepped out of lane 1 north, toward the wall, as the card says to keep it short);
    nominal 8.0 L, cut by the 6.0 L ring wall.
  rider: a pale marker by code (ring of the rider hurt radius 0.32 L, BALANCE-feel.md), labelled; not a body.
usage: python3 r6/code/AT172-1_plate.py   (run in the workspace)"""
import json, math, subprocess, sys, numpy as np
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, 'game/research/round6/tools'); from mark_paint import floor_source, prepare_floor
sys.path.insert(0, 'r6/tools'); import lay6
sys.path.insert(0, 'r6/code'); import kbb_arena as kb
PPL = 80.0; S = 1100; C = 550; T = Path('r6/tmp/pc'); T.mkdir(parents=True, exist_ok=True); PIC = 'AT172-1_plate1_t1'
kb.PPL, kb.PW, kb.PH, kb.CX, kb.CY = PPL, S, S, C, C
DANGER = ([0xCD, 0x24, 0x49], [0xE6, 0x39, 0x62])
def near_danger(rgb):
    m = np.zeros(rgb.shape[:2], bool)
    for c in DANGER: m |= np.abs(rgb.astype(int) - np.array(c)).max(2) <= 8
    return m
src, srcname = floor_source(Path('game'), 'LA8'); Image.fromarray(prepare_floor(src, (S, S))).save(T / 'AT172-1_floor.png')
for extra, out in (([], 'AT172-1_wall.png'), (['--mask-only'], 'AT172-1_wall_mask.png')):
    subprocess.run(['python3', 'r6/tools/ground6.py', 'lay', str(T / 'AT172-1_floor.png'), '--mark', 'FX13-1', '--scale', '80', '--squash', '1', '--center', f'{C},{C}', *extra, '--out', str(T / out)], capture_output=True, check=True)
wall = np.asarray(Image.open(T / 'AT172-1_wall_mask.png').convert('L')) > 127
YY, XX = np.mgrid[0:S, 0:S]; X = (XX + 0.5 - C) / PPL; Y = (YY + 0.5 - C) / PPL; Rr = np.hypot(X, Y)
inner_r = float(Rr[wall].min()); floor_in = (~wall) & (Rr < inner_r)
base = np.asarray(Image.open(T / 'AT172-1_wall.png').convert('RGB'))
ti = Image.open('game/references/drafts/round-6/clean/Rouge lite Game - Round 6 EN128-1 - Clean - 1199x1312.webp').convert('RGBA')
ta = np.asarray(ti)[..., 3] > 128; tys, txs = np.nonzero(ta); ti = ti.crop((txs.min(), tys.min(), txs.max() + 1, tys.max() + 1))
th = round(1.85 * PPL); titan = ti.resize((round(ti.width * th / ti.height), th), Image.LANCZOS)
W_L, NOM = 1.6, 8.0
def lane_mask(a, heading):
    u = np.array([math.cos(math.radians(heading)), math.sin(math.radians(heading))]); t = (X - a[0]) * u[0] + (Y - a[1]) * u[1]; s = (X - a[0]) * -u[1] + (Y - a[1]) * u[0]
    full = (t >= 0) & (t < NOM) & (s >= -W_L / 2) & (s < W_L / 2); return full, full & floor_in, t, s, u
def to_wall(a, u):
    b = a @ u; c = a @ a - inner_r ** 2; return -b + math.sqrt(b * b - c)
a1 = np.array([-4.5, 0.0]); a2 = np.array([3.5, 0.0]); rider = np.array([2.5, -2.2]); h1 = 0.0; h2 = math.degrees(math.atan2(*(rider - a2)[::-1]))
PANELS = [dict(n=1, name='first tell, 0 to 1.1 s', a=a1, h=h1, titan=a1), dict(n=2, name='second tell (first run over), 1.1 s', a=a2, h=h2, titan=a2)]
F = ImageFont.truetype('DejaVuSans.ttf', 24); FB = ImageFont.truetype('DejaVuSans.ttf', 44)
cells, recs = [], []
for P in PANELS:
    full, m, t, s, u = lane_mask(P['a'], P['h']); vis_len = min(NOM, to_wall(P['a'], u))
    b = P['a'] + u * vis_len; cue = ('chevrons', tuple(P['a']), tuple(b), W_L, 0.5)
    tick = kb.ticks_layer(cue, None)
    out, outer, pale, overflow, _ = lay6.paint(base, m, tick, 'default', 0.5, 6, 3)
    img = out.astype(float); markpx = np.any(out != base, axis=2)
    gx, gy = C + P['titan'][0] * PPL, C + P['titan'][1] * PPL; tx0, ty0 = round(gx - titan.width / 2), round(gy - titan.height / 2)
    tarr = np.asarray(titan).astype(float); al = tarr[..., 3:] / 255; sl = np.s_[ty0:ty0 + titan.height, tx0:tx0 + titan.width]
    img[sl] = img[sl] * (1 - al) + tarr[..., :3] * al; body = np.zeros((S, S), bool); body[sl] = al[..., 0] > 0.5
    im = Image.fromarray(np.uint8(np.rint(img))); d = ImageDraw.Draw(im)
    if P['n'] == 2:
        rx, ry = C + rider[0] * PPL, C + rider[1] * PPL; rr = 0.32 * PPL
        d.ellipse((rx - rr, ry - rr, rx + rr, ry + rr), outline='#9fd3ff', width=4); d.text((rx + rr + 8, ry - 14), 'rider', font=F, fill='#9fd3ff', stroke_width=2, stroke_fill='#1a1c1f')
    d.text((16, 10), str(P['n']), font=FB, fill='#f4f0df', stroke_width=3, stroke_fill='#1a1c1f'); d.text((16, 62), P['name'], font=F, fill='#f4f0df', stroke_width=2, stroke_fill='#1a1c1f')
    if P['n'] == 1:
        x0b, yb = 16, S - 30; d.line([(x0b, yb), (x0b + PPL, yb)], fill='white', width=3); d.text((x0b + PPL + 10, yb - 14), '1 L = 80 px', font=F, fill='white', stroke_width=2, stroke_fill='#1a1c1f')
    cells.append(im); pic = np.asarray(im)
    # measures on the mask: width across (pixel-centre span + 1 px per 1 px slab along), length along, clip
    ys, xs = np.nonzero(m); tt, ss = t[ys, xs], s[ys, xs]; slab = np.floor(tt * PPL).astype(int)
    widths = [(ss[slab == k].max() - ss[slab == k].min()) * PPL + 1 for k in np.unique(slab) if (slab == k).sum() > 5]
    wl = np.zeros_like(wall); wl[1:] |= wall[:-1]; wl[:-1] |= wall[1:]; wl[:, 1:] |= wall[:, :-1]; wl[:, :-1] |= wall[:, 1:]
    far = m & (t > vis_len - 2 / PPL)
    recs.append(dict(panel=P['n'], name=P['name'], start_L=[round(float(v), 3) for v in P['a']], heading_deg=round(P['h'], 2),
        to_wall_L=round(to_wall(P['a'], u), 3), clipped_by_wall=bool(to_wall(P['a'], u) < NOM),
        length_px=round(float((tt.max() - tt.min()) * PPL + 1), 1), length_L=round(float((tt.max() - tt.min()) + 1 / PPL), 3),
        width_px_median=round(float(np.median(widths)), 2), width_px_min=round(float(min(widths)), 2), width_px_max=round(float(max(widths)), 2), area_over_length_px=round(float(m.sum() / ((tt.max() - tt.min()) * PPL + 1)), 2),
        lane_px=int(m.sum()), cut_off_by_wall_px=int((full & ~floor_in).sum()), lane_on_wall_px=int((m & wall).sum()), paint_outside_lane_px=int(overflow),
        far_end_touches_wall=bool((far & wl).any()) if to_wall(P['a'], u) < NOM else None,
        far_end_inside_by_L=round(float(to_wall(P['a'], u) - NOM), 3) if to_wall(P['a'], u) >= NOM else None,
        danger8_on_body=int((near_danger(pic) & body).sum()), body_box=[tx0, ty0, tx0 + titan.width, ty0 + titan.height], body_h_L=round(titan.height / PPL, 3), body_w_L=round(titan.width / PPL, 3)))
plate = Image.new('RGB', (2 * S, S)); [plate.paste(im, (k * S, 0)) for k, im in enumerate(cells)]; plate.save(f'r6/gen/{PIC}.png')
rec = dict(pic=PIC, ppl=PPL, floor=srcname, cell=[S, S], size=list(plate.size), ring_inner_radius_L=round(inner_r, 3), ring_floor_across_px=int(floor_in[C].sum()),
           wall='ground6.py lay --mark FX13-1 --scale 80 --squash 1', titan=dict(src='EN128-1 take 1', size=list(titan.size)), lane_w_L=W_L, lane_nominal_L=NOM, lanes=recs)
json.dump(rec, open(T / 'AT172-1_plate_record.json', 'w'), indent=1); print(json.dumps(rec, indent=1))
