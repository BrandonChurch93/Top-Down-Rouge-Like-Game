# The look at 400 percent of a pair of stills (painted.mjs): the place where the two differ most, cut from
# both and laid side by side, the stand-in left, the painted right. A proof sheet: JPEG of quality 92.
#   python3 src/world/sheets/dev/pair.py <stand-in.png> <painted.png> <out dir> <what> [x,y,x2,y2] [words]
# With a box named, that box is cut (the floor painted, every pixel differs: the box of the bodies' own pair is named).
# `words` names the two in the file's name where they are not a stand-in and its painting (side.mjs); `-` for the box: the place that differs most.
import sys
import numpy as np
from PIL import Image

a_path, b_path, out, what = sys.argv[1:5]
a = Image.open(a_path).convert('RGB')
b = Image.open(b_path).convert('RGB')
TIMES = 4
cw, ch = a.width // TIMES // 2, a.height // TIMES
diff = (np.abs(np.asarray(a, dtype=np.int16) - np.asarray(b, dtype=np.int16)).sum(axis=2) > 24).astype(np.float64)
# the window of cw by ch with the most changed pixels, by the summed table
s = np.pad(diff.cumsum(0).cumsum(1), ((1, 0), (1, 0)))
win = s[ch:, cw:] - s[:-ch, cw:] - s[ch:, :-cw] + s[:-ch, :-cw]
y, x = np.unravel_index(int(win.argmax()), win.shape)
box = (int(x), int(y), int(x) + cw, int(y) + ch)
words = sys.argv[6] if len(sys.argv) > 6 else 'stand-in and painted'
if len(sys.argv) > 5 and sys.argv[5] != '-':
    box = tuple(int(v) for v in sys.argv[5].split(','))
    assert len(box) == 4 and box[2] - box[0] == cw and box[3] - box[1] == ch, f'the box is {cw} by {ch}'
gap = 8
sheet = Image.new('RGB', (cw * TIMES * 2 + gap, ch * TIMES), (0, 0, 0))
sheet.paste(a.crop(box).resize((cw * TIMES, ch * TIMES), Image.NEAREST), (0, 0))
sheet.paste(b.crop(box).resize((cw * TIMES, ch * TIMES), Image.NEAREST), (cw * TIMES + gap, 0))
name = f'{out}/Dusk Knight - {what} {words} at 400 percent - {sheet.width}x{sheet.height}.jpg'
sheet.save(name, 'JPEG', quality=92)
print(f'pair: {name}  the box {box} of the window, {TIMES} times; left and right: {words}')
