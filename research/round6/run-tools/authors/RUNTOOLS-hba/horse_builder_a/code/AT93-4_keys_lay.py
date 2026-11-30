#!/usr/bin/env python3
"""AT93-4 m4a, m4b, m5a (R6 takes, drawn with a bare floor): the V2 lane laid by code as on m5 (root ruling: the drawing entry's
Keep names the lane). Same lane as PILOT_lay.py AT93-4: 1.0 x 3.5 L, start x 440 at the hand, centre y 452, heading 0,
170.24 px per L, --motion chevrons --chevron-gap 0 at progress 1 (the state of m5), lay6 revision 3.
Body mask: the take against the AT93-4 floor (median of the lane-free Round 5 m6-m12 with Vane's smear filled,
tmp/pc/AT93-4_floor_inpaint.png), registered by the floor; bodymask.py at T 45 in the box 0,100-1450,800; plus the zone where Vane
stands still (tmp/pc/AT93-4_smear.png), where every original pixel is kept (the lane goes under him); closed 2, small holes
(< 2500 px) filled, grown 3 px as margin. Every pixel in the mask is the take's own. The take has no old lane, so no floor copy.
Two runs, both kept: t1 = mask 'smear' (difference mask plus Vane's whole Round 5 still zone: the zone is Round 5's, the knight
of the Round 6 takes stands further right, so the lane was cut by the zone's edge at x 560 over grass: not delivered); t2 = mask
'grab' (OpenCV GrabCut seeded from the difference mask, code/grabbody.py, because the difference test against the filled floor
missed the grey knee plate; GrabCut kept grass pockets inside the lane beside the knight: not delivered); t3 = mask 'grabgrass'
(difference mask, plus the GrabCut pixels more than 3 px from it that are not grass-coloured (G > B + 25 and G >= R - 10 after a
1 px blur), opened 2: delivered). Before t1 was restored, one trial with the difference mask alone wrote t1; it painted the
knee plate and was replaced by this rerun of t1 before anything was sent.
usage: python3 r6/code/AT93-4_keys_lay.py smear|grab|grabgrass"""
import sys, json, subprocess, numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage
sys.path.insert(0, 'code'); from bodymask import body_mask
from grabbody import grab_body
from PILOT_lay import L, register, danger_px, core_bbox
TMP = 'tmp/pc'; ppl = 112 * 1672 / 1100; F = L(f'{TMP}/AT93-4_floor_inpaint.png').astype(float)
S = np.asarray(Image.open(f'{TMP}/AT93-4_smear.png').convert('L')) > 127
MODE = sys.argv[1]; N = {'smear': 1, 'grab': 2, 'grabgrass': 3}[MODE]; rec = []
for key in ('m4a', 'm4b', 'm5a'):
    pic = f'AT93-4_{key}'; src = f'gen/{pic}_t1.png'; O = L(src)
    keep = np.zeros(O.shape[:2], bool); keep[120:880, 560:1620] = True; keep[340:560, :] = False
    mad, dx, dy = register(O, F, keep); G = np.roll(F, (dy, dx), (0, 1)); Image.fromarray(G.astype(np.uint8)).save(f'{TMP}/{pic}_floorreg.png')
    Image.fromarray(O).save(f'{TMP}/{pic}_src.png')
    d = body_mask(f'{TMP}/{pic}_src.png', f'{TMP}/{pic}_floorreg.png', (0, 100, 1450, 800))
    if MODE == 'smear': bm = d | S
    else:
        bm = grab_body(src, f'{TMP}/{pic}_floorreg.png', (0, 100, 1450, 800))
        if MODE == 'grabgrass':
            B1 = np.asarray(Image.open(src).convert('RGB').filter(ImageFilter.BoxBlur(1))).astype(int); grass = (B1[..., 1] > B1[..., 2] + 25) & (B1[..., 1] >= B1[..., 0] - 10)
            bm = d | ndimage.binary_opening(bm & ~ndimage.binary_dilation(d, iterations=3) & ~grass, iterations=2)
    cl = ndimage.binary_closing(bm, iterations=2); hl = ndimage.binary_fill_holes(cl) & ~cl; lab, n = ndimage.label(hl)
    if n: cl |= np.isin(lab, 1 + np.nonzero(ndimage.sum(hl, lab, range(1, n + 1)) < 2500)[0])
    bmd = ndimage.binary_dilation(cl, iterations=3)
    geo = ['--shape', 'lane', '--length', '3.5', '--width', '1.0', '--angle', '0', '--center', f'{int(round(440 + 3.5 * ppl / 2))},452', '--scale', f'{ppl:.3f}']
    cmd = ['python3', 'r6/tools/lay6.py', 'lay', f'r6/{src}', *geo, '--motion', 'chevrons', '--progress', '1.0', '--chevron-gap', '0', '--palette', 'default', '--out', f'r6/{TMP}/{pic}_lay_t{N}.png', '--json']
    subprocess.run(cmd, check=True, capture_output=True, cwd='..')
    subprocess.run(['python3', 'r6/tools/lay6.py', 'lay', f'r6/{src}', *geo, '--mask-only', '--out', f'r6/{TMP}/{pic}_mask.png'], check=True, capture_output=True, cwd='..')
    Lay = L(f'{TMP}/{pic}_lay_t{N}.png'); M = np.asarray(Image.open(f'{TMP}/{pic}_mask.png').convert('L')) > 127
    Fin = np.where(bmd[..., None], O, Lay).astype(np.uint8); out = f'gen/{pic}_c_t{N}.png'; Image.fromarray(Fin).save(out)
    Image.fromarray((bmd * 255).astype(np.uint8)).save(f'{TMP}/{pic}_bodymask_t{N}.png')
    body_changed = int(np.any(Fin != O, -1)[bmd].sum())
    D = danger_px(Fin) & (np.abs(Fin.astype(int) - O.astype(int)).max(-1) > 10); X0, Y0, X1, Y1 = core_bbox(D)
    r = dict(pic=f'{pic}_c_t{N}', mode=MODE, src=src, command=' '.join(cmd), floor_shift=[dx, dy], floor_mad=round(float(mad), 2), danger_bbox=[X0, Y0, X1, Y1],
             bbox_w=X1 - X0 + 1, bbox_h=Y1 - Y0 + 1, length_L=round((X1 - X0 + 1) / ppl, 3), width_L=round((Y1 - Y0 + 1) / ppl, 3),
             body_px=int(bmd.sum()), body_changed_px=body_changed, overflow=int((np.any(Fin != O, -1) & ~M).sum()))
    rec.append(r); print(pic, r['danger_bbox'], 'L', r['length_L'], 'W', r['width_L'], 'body changed', body_changed, 'overflow', r['overflow'], 'floor MAD', r['floor_mad'])
json.dump(rec, open(f'{TMP}/AT93-4_keys_lay_record_t{N}.json', 'w'), indent=1)
