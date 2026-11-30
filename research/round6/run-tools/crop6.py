#!/usr/bin/env python3
"""Round 6: crop rows (and columns) off one picture by code and write the _c picture.
usage: python3 r6/tools/crop6.py <SRC picture> <PIC_c_tN> Y0 Y1 [X0 X1]      (run from /home/user/workspace)
Writes r6/gen/<PIC_c_tN>.png and r6/prompts/<PIC_c_tN>.txt (the BY CODE record). Prints the new shape and how plain the cut bands are
(standard deviation of luminance; a band that holds layout is not plain). Then run python3 r6/tools/clean6.py."""
import sys, os
import numpy as np
from PIL import Image
if len(sys.argv) not in (5,7) or "--help" in sys.argv:
    sys.exit("Usage: crop6.py SRC PIC_c_tN Y0 Y1 [X0 X1]")
W = os.environ.get("R6_ROOT", os.getcwd())
src, name, y0, y1 = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
for path in ("r6/gen", "r6/prompts"):
    os.makedirs(f"{W}/{path}", exist_ok=True)
assert name.rsplit("_t", 1)[0].endswith("_c"), "a crop is a _c picture: <PIC>_c_t<N>"
im = Image.open(src if os.path.isabs(src) else f"{W}/{src}"); w, h = im.size
x0, x1 = (int(sys.argv[5]), int(sys.argv[6])) if len(sys.argv) > 6 else (0, w)
out = f"{W}/r6/gen/{name}.png"; assert not os.path.exists(out) and not os.path.exists(f"{W}/r6/clean/{name}.webp"), "exists; a take is never overwritten"
g = np.asarray(im.convert("L")).astype(float)
bands = {"top": g[:y0], "bottom": g[y1:]}
im.crop((x0, y0, x1, y1)).save(out)
open(f"{W}/r6/prompts/{name}.txt", "w").write(f"BY CODE\npython3 r6/tools/crop6.py {src} {name} {y0} {y1}" + (f" {x0} {x1}" if len(sys.argv) > 6 else "") + f"\nscript: r6/tools/crop6.py\ninput: {src} ({w}x{h})\n")
print(out, f"{x1 - x0}x{y1 - y0}", "ratio", round((x1 - x0) / (y1 - y0), 4), {k: (round(float(v.std()), 1) if v.size else None) for k, v in bands.items()})
