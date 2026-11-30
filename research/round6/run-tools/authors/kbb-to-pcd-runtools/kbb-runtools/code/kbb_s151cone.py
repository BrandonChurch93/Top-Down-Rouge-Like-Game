"""knight_builder_b, Round 6 strips5: measure the AT151-1 rear cone back from its painted mask (r6/tmp/s151/<k>_cone_mask.png).
Ground coords: x / ppl, y / (ppl * squash), origin the locked stop.  Width and axis from mask pixels 0.5-1.5 L from the stop."""
import numpy as np, json
from PIL import Image
P, SQ, S = 382.7, 0.446, (1520, 561)
out = {}
for k in ("m2", "m3"):
    m = np.asarray(Image.open(f"r6/tmp/s151/{k}_cone_mask.png")) > 127
    ys, xs = np.nonzero(m); gx = (xs - S[0]) / P; gy = (ys - S[1]) / (P * SQ)
    r = np.hypot(gx, gy); a = np.mod(np.degrees(np.arctan2(gy, gx)), 360)[(r > 0.5) & (r < 1.5)]
    vx = int(xs.max()); vy = float(ys[xs == vx].mean())
    out[k] = dict(vertex_px=[vx, round(vy, 1)], vertex_to_stop_px=round(float(np.hypot(vx - S[0], vy - S[1])), 1),
                  radius_L=round(float(r.max()), 3), width_deg=round(float(a.max() - a.min()), 1),
                  axis_deg=round(float((a.max() + a.min()) / 2), 1), lane_heading_deg=0.0)
json.dump(out, open("r6/tests/boxes/AT151-1_cone_measure.json", "w"), indent=1)
print(json.dumps(out))
