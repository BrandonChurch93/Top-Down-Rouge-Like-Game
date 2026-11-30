#!/usr/bin/env python3
"""BY CODE, UI67-3_m3_c_t1 from UI67-3_m3_t1 (794x1981): the generator drew the layout 1742 px tall (seal top y 171 to MAIN MENU frame y 1913) and the gear above it (y 65 to 160),
so no band of 1722 rows holds all of it. Crop rows 181 to 1903 (the seal loses 10 px of its top rim, the MAIN MENU frame 10 px of its bottom rim) and lay the gear,
cut from the same picture (x 636 to 750, y 60 to 165, with a feathered 6 px edge), into the top right of the crop at x 664, y 8."""
import os
import numpy as np
from PIL import Image, ImageFilter
W = "/home/user/workspace"; src = f"{W}/r6/gen/UI67-3_m3_t1.png"; out = f"{W}/r6/gen/UI67-3_m3_c_t1.png"
assert not os.path.exists(out)
im = Image.open(src).convert("RGB"); y0, y1 = 181, 1903
c = im.crop((0, y0, 794, y1)); g = im.crop((636, 60, 750, 165))
m = Image.new("L", g.size, 0); m.paste(255, (6, 6, g.size[0] - 6, g.size[1] - 6)); m = m.filter(ImageFilter.GaussianBlur(3))
c.paste(g, (664, 8), m); c.save(out); print(out, c.size, round(c.size[0] / c.size[1], 4))
open(f"{W}/r6/prompts/UI67-3_m3_c_t1.txt", "w").write("BY CODE\npython3 r6/code/UI67-3_m3_c.py\nscript: r6/code/UI67-3_m3_c.py\ninput: r6/gen/UI67-3_m3_t1.png (794x1981)\n" + __doc__ + "\n")
