#!/usr/bin/env python3
"""BY CODE, UI67-3_m3_c_t2 from UI67-3_m3_t1 (794x1981): the generator drew the layout 1742 px tall (seal top y 171 to MAIN MENU frame y 1913) and the gear above it (y 65 to 160),
so no band of 1722 rows holds all of it. Crop rows 181 to 1903 (the seal loses 10 px of its top rim, the MAIN MENU frame 10 px of its bottom rim) and lay the gear,
cut from the same picture (x 636 to 750, y 60 to 165, with a feathered 6 px edge), into the top right of the crop, enlarged by code to 1.12x (128 by 118 px) at x 657, y 4, so its frame clears the 97 px touch floor at 794 px wide. Take 2 of this by-code picture: take 1 (same crop, gear moved unscaled, frame 100 by 91 px = 49.5 by 45.0 pt) failed its own touch measure before delivery and is kept."""
import os
import numpy as np
from PIL import Image, ImageFilter
W = "/home/user/workspace"; src = f"{W}/r6/gen/UI67-3_m3_t1.png"; out = f"{W}/r6/gen/UI67-3_m3_c_t2.png"
assert not os.path.exists(out)
im = Image.open(src).convert("RGB"); y0, y1 = 181, 1903
c = im.crop((0, y0, 794, y1)); g = im.crop((636, 60, 750, 165))
m = Image.new("L", g.size, 0); m.paste(255, (6, 6, g.size[0] - 6, g.size[1] - 6)); m = m.filter(ImageFilter.GaussianBlur(3))
g = g.resize((128, 118), Image.LANCZOS); m = m.resize((128, 118), Image.LANCZOS); c.paste(g, (657, 4), m); c.save(out); print(out, c.size, round(c.size[0] / c.size[1], 4))
open(f"{W}/r6/prompts/UI67-3_m3_c_t2.txt", "w").write("BY CODE\npython3 r6/code/UI67-3_m3_c.py\nscript: r6/code/UI67-3_m3_c.py\ninput: r6/gen/UI67-3_m3_t1.png (794x1981)\n" + __doc__ + "\n")
