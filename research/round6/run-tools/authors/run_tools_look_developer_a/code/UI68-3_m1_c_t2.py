#!/usr/bin/env python3
"""BY CODE, UI68-3_m1_c_t2 from UI68-3_m1_t1 (794x1981): the generator drew the layout 1738 px tall (coin plate and gear top y 80 to the STORE, STABLE, CODEX frames' bottom y 1818),
so no band of 1722 rows holds all of it (take 1, the plain crop 86 to 1808, clips about 10 px of the bottom row's frames and is kept, not shown).
Crop rows 96 to 1818. Before the crop, the top bar (coin plate and gear, x 428 to 757, y 78 to 154) is moved 14 px down and 12 px right, cut from the same picture with a feathered 3 px edge,
after the 14 px strip it leaves at x 428 to 440 is covered with the sky beside it (x 414 to 428, same rows). The move keeps the plate's lower left corner clear of the crimson seal (rim at x 442 from y 171). Nothing is scaled."""
import os
from PIL import Image, ImageFilter
W = "/home/user/workspace"; src = f"{W}/r6/gen/UI68-3_m1_t1.png"; out = f"{W}/r6/gen/UI68-3_m1_c_t2.png"
assert not os.path.exists(out)
im = Image.open(src).convert("RGB"); base = im.copy()
bar = im.crop((428, 78, 757, 154))
sky = im.crop((414, 78, 428, 154)); base.paste(sky, (428, 78))
m = Image.new("L", bar.size, 0); m.paste(255, (3, 3, bar.size[0] - 3, bar.size[1] - 3)); m = m.filter(ImageFilter.GaussianBlur(1.5))
base.paste(bar, (440, 92), m)
c = base.crop((0, 96, 794, 1818)); c.save(out); print(out, c.size, round(c.size[0] / c.size[1], 4))
open(f"{W}/r6/prompts/UI68-3_m1_c_t2.txt", "w").write("BY CODE\npython3 r6/code/UI68-3_m1_c.py\nscript: r6/code/UI68-3_m1_c.py\ninput: r6/gen/UI68-3_m1_t1.png (794x1981)\n" + __doc__ + "\n")
