"""PILOT-CODE: lay6 rev 3 edge measure on the delivered AT93-2 / AT93-4 _c pictures, counting only the lane edge the body
does not cover. lay6's own `measure` on the delivered picture counts the edge samples under the kept body too (there the
picture is the body, so the ratio is 1) and counts kept body pixels outside the lane as overflow; both are the body put
back, not the mark. Here: edge = lay6's dark band of the lane mask minus the delivered body mask (tmp/pc/<pic>_bodymask.png);
pale band likewise; overflow = pixels outside the lane mask and outside the body mask that differ from the floor-copied base.
Uses lay6 rev 3 functions (edt2d, contrast, paired_reach) unchanged."""
import sys, json, numpy as np
from PIL import Image
sys.path.insert(0, 'tools'); import lay6
out = {}
for tile, ppl in (('AT93-2', 186.875), ('AT93-4', 112 * 1672 / 1100)):
    for k in range(1, 6):
        pic = f'{tile}_m{k}'
        O = np.array(Image.open(f'gen/{pic}_c_t1.png').convert('RGB')); B = np.array(Image.open(f'tmp/pc/{pic}_bg.png').convert('RGB'))
        M = np.asarray(Image.open(f'tmp/pc/{pic}_mask.png').convert('L')) > 127; BM = np.asarray(Image.open(f'tmp/pc/{pic}_bodymask.png').convert('L')) > 127
        dk = max(1, round(lay6.DARK_PX_DEFAULT * ppl / lay6.PPL_DEFAULT)); lt = max(1, round(lay6.LIGHT_PX_DEFAULT * ppl / lay6.PPL_DEFAULT))
        dt = lay6.edt2d(M); outer = M & (dt <= dk); pale = M & (dt > dk) & (dt <= dk + lt)
        ov = int(np.count_nonzero(np.any(O != B, -1) & ~M & ~BM))
        s = lay6.contrast(O, B, outer & ~BM, pale & ~BM, np.s_[:, :], ov, max_dist=lay6.paired_reach(dk, lt))
        s['edge_px_total'] = int(outer.sum()); s['edge_px_under_body'] = int((outer & BM).sum())
        s['under_body_share'] = round(s['edge_px_under_body'] / s['edge_px_total'], 4)
        out[pic] = s; print(pic, {a: (round(b, 3) if isinstance(b, float) else b) for a, b in s.items()})
json.dump(out, open('tmp/pc/PILOT_measure_rev3.json', 'w'), indent=1)
