"""AT93-3 by-code: the harmless root circle (FX15-1 design, lay6 rev 3 shape root-circle) laid by ground6.py at the R5 m5 ring
place on the R6 takes gen/AT93-3_m5..m8_t1.png (the desk passed them; drawn with a bare floor), then measured.
px per L 593: MEASURED on the R5 AT1-3 m1 clean original, Cone apex (695,565) to arc middle (1140,545) = 445 px for the card's
0.75 L Hook Cone. Check: the R5 m5 drawn ring is 533 px wide (x 757-1290), 0.90 L at 593 px/L = 534 px.
Squash 0.55: MEASURED on the R5 m5 ring, 293 px tall (y 376-669) over 533 px wide. Centre (1023, 522): the middle of those
extremes. Edges projected with the squash: --dark-px 20 --light-px 10 (lay6's 37 and 18 at 593 px/L times 0.55, rounded);
without that the four arcs are all dark edge (no amber face) after projection.
Test C: centre = centroid of the pixels the code changed (delivered vs take), within 5 px of m5 in m6-m8; colour of those pixels
outside the danger hue (lay6 danger pinks: R > 140, R - G > 60, B > G) and none exactly #CD2449 / #E63962."""
import subprocess, json, shutil, numpy as np
from PIL import Image
rec = {}
for k in (5, 6, 7, 8):
    src = f'gen/AT93-3_m{k}_t1.png'; lay = f'tmp/pc/AT93-3_m{k}_lay.png'; msk = f'tmp/pc/AT93-3_m{k}_mask.png'
    cmd = ['python3', 'tools/ground6.py', 'lay', src, '--shape', 'root-circle', '--radius', '0.45', '--scale', '593', '--squash', '0.55',
           '--center', '1023,522', '--dark-px', '20', '--light-px', '10', '--out', lay, '--mask-out', msk, '--json']
    g = json.loads(subprocess.run(cmd, check=True, capture_output=True, text=True).stdout)
    out = f'gen/AT93-3_m{k}_c_t1.png'; shutil.copyfile(lay, out)
    ms = json.loads(subprocess.run(['python3', 'tools/lay6.py', 'measure', out, src, msk, '--scale', '593', '--dark-px', '20', '--light-px', '10'],
                                   capture_output=True, text=True).stdout)
    A = np.asarray(Image.open(out).convert('RGB')).astype(int); B = np.asarray(Image.open(src).convert('RGB')).astype(int)
    ch = np.any(A != B, -1); ys, xs = np.nonzero(ch); r, gg, b = A[..., 0], A[..., 1], A[..., 2]
    dz = ch & (r > 140) & (r - gg > 60) & (b > gg); ex = ch & (((r == 0xCD) & (gg == 0x24) & (b == 0x49)) | ((r == 0xE6) & (gg == 0x39) & (b == 0x62)))
    rec[f'AT93-3_m{k}'] = dict(command=' '.join(cmd), changed_px=int(ch.sum()), centroid=[round(xs.mean(), 2), round(ys.mean(), 2)],
                               bbox=[int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())], danger_hue_px=int(dz.sum()), exact_danger_px=int(ex.sum()),
                               measure_rev3=ms, ground=g['ground'], projection=g['projection'], outside_mask_changed=int((ch & ~(np.asarray(Image.open(msk).convert('L')) > 127)).sum()))
c5 = np.array(rec['AT93-3_m5']['centroid'])
for k in (6, 7, 8): rec[f'AT93-3_m{k}']['centre_offset_from_m5_px'] = round(float(np.hypot(*(np.array(rec[f'AT93-3_m{k}']['centroid']) - c5))), 3)
json.dump(rec, open('tmp/pc/AT93-3_lay_record.json', 'w'), indent=1)
for p, v in rec.items(): print(p, v['changed_px'], v['centroid'], v['bbox'], 'danger', v['danger_hue_px'], v['exact_danger_px'], 'off', v.get('centre_offset_from_m5_px'), 'pass', v['measure_rev3']['passed'], 'outside', v['outside_mask_changed'])
