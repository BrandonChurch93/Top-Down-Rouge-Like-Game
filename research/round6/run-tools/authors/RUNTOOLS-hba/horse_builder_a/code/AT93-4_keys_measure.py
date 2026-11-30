"""AT93-4 m4a/m4b/m5a t3: lay6 rev 3 edge measure on the delivered pictures over the visible edge only (as PILOT_measure.py),
base = the R6 take itself (no floor copy), plus Test C's length and width from the danger-colour bbox on the delivered picture."""
import sys, json, numpy as np
from PIL import Image
sys.path.insert(0, 'tools'); import lay6
ppl = 112 * 1672 / 1100; out = {}
rec = {r['pic']: r for r in json.load(open('tmp/pc/AT93-4_keys_lay_record_t3.json'))}
for k in ('m4a', 'm4b', 'm5a'):
    pic = f'AT93-4_{k}'
    O = np.array(Image.open(f'gen/{pic}_c_t3.png').convert('RGB')); B = np.array(Image.open(f'gen/{pic}_t1.png').convert('RGB'))
    M = np.asarray(Image.open(f'tmp/pc/{pic}_mask.png').convert('L')) > 127; BM = np.asarray(Image.open(f'tmp/pc/{pic}_bodymask_t3.png').convert('L')) > 127
    dk = max(1, round(lay6.DARK_PX_DEFAULT * ppl / lay6.PPL_DEFAULT)); lt = max(1, round(lay6.LIGHT_PX_DEFAULT * ppl / lay6.PPL_DEFAULT))
    dt = lay6.edt2d(M); outer = M & (dt <= dk); pale = M & (dt > dk) & (dt <= dk + lt)
    ov = int(np.count_nonzero(np.any(O != B, -1) & ~M & ~BM))
    s = lay6.contrast(O, B, outer & ~BM, pale & ~BM, np.s_[:, :], ov, max_dist=lay6.paired_reach(dk, lt))
    s['edge_px_total'] = int(outer.sum()); s['edge_px_under_body'] = int((outer & BM).sum()); s['dark_px'] = dk; s['light_px'] = lt
    r = rec[f'{pic}_c_t3']; s.update(danger_bbox=r['danger_bbox'], length_L=r['length_L'], width_L=r['width_L'], body_changed_px=r['body_changed_px'], floor_mad=r['floor_mad'])
    out[pic] = s; print(pic, {x: (round(v, 3) if isinstance(v, float) else v) for x, v in s.items()})
json.dump(out, open('tmp/pc/AT93-4_keys_measure.json', 'w'), indent=1)
