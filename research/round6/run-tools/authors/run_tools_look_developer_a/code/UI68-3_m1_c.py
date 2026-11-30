#!/usr/bin/env python3
"""BY CODE, UI68-3_m1_c_t3 from UI68-3_m1_t1 (794x1981): the generator drew the layout 1738 px tall (coin plate and gear frame top y 80 to the STORE, STABLE, CODEX frames' bottom y 1818),
so no band of 1722 rows holds all of it. Take 1 (plain crop 86 to 1808) clips about 10 px of the bottom row's frames; take 2 (top bar moved 14 px down by a pasted patch) left visible sky seams. Both are kept, not shown.
Take 3: the whole picture is scaled by code to 0.9905 (794x1981 to 786x1962, Lanczos), rows 70 to 1792 of it are kept (the layout spans 79 to 1801 there),
and the 8 missing columns are filled with the picture's own mirrored edge, 4 px each side (painted sky and grass only). Every control shrinks by the same 0.9905."""
import os
from PIL import Image, ImageOps
W = "/home/user/workspace"; src = f"{W}/r6/gen/UI68-3_m1_t1.png"; out = f"{W}/r6/gen/UI68-3_m1_c_t3.png"
assert not os.path.exists(out)
im = Image.open(src).convert("RGB"); s = 0.9905
sm = im.resize((786, 1962), Image.LANCZOS).crop((0, 70, 786, 1792))
c = Image.new("RGB", (794, 1722)); c.paste(sm, (4, 0))
c.paste(ImageOps.mirror(sm.crop((0, 0, 4, 1722))), (0, 0)); c.paste(ImageOps.mirror(sm.crop((782, 0, 786, 1722))), (790, 0))
c.save(out); print(out, c.size, round(c.size[0] / c.size[1], 4))
open(f"{W}/r6/prompts/UI68-3_m1_c_t3.txt", "w").write("BY CODE\npython3 r6/code/UI68-3_m1_c.py\nscript: r6/code/UI68-3_m1_c.py\ninput: r6/gen/UI68-3_m1_t1.png (794x1981)\n" + __doc__ + "\n")
