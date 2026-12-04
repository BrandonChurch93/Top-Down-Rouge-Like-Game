#!/usr/bin/env python3
"""One sheet of a still of the game: the whole window above a part of the same pixels enlarged (nearest pixel).

  python3 src/world/bodies/big/dev/family-sheet.py <still.png> <x> <y> <w> <h> <times> <out folder> "<what>"

The part's width times `times` must be the still's width. Writes `Dusk Knight - <what> - <W>x<H>.jpg` (JPEG, quality 92)
and says its size, bytes and sha256, and how many of the part's pixels differ from the ground's most common colour
(a part that is one colour shows nothing). The page's own tool for a proof; nothing of the game reads it.
"""
import hashlib, os, sys
from collections import Counter
from PIL import Image

still, x, y, w, h, times, out, what = sys.argv[1], *map(int, sys.argv[2:7]), sys.argv[7], sys.argv[8]
im = Image.open(still).convert('RGB')
if w * times != im.width:
    sys.exit(f'family-sheet: {w} x {times} is not the width of the still, {im.width}')
part = im.crop((x, y, x + w, y + h))
colours = Counter(part.tobytes()[i:i + 3] for i in range(0, w * h * 3, 3))
most, n = colours.most_common(1)[0]
if n == w * h:
    sys.exit('family-sheet: the part is one colour')
sheet = Image.new('RGB', (im.width, im.height + h * times))
sheet.paste(im, (0, 0))
sheet.paste(part.resize((w * times, h * times), Image.NEAREST), (0, im.height))
name = f'Dusk Knight - {what} - {sheet.width}x{sheet.height}.jpg'
os.makedirs(out, exist_ok=True)
path = os.path.join(out, name)
sheet.save(path, 'JPEG', quality=92)
data = open(path, 'rb').read()
print(f'family-sheet: {path}  {sheet.width}x{sheet.height}  {len(data)} bytes  sha256 {hashlib.sha256(data).hexdigest()}; the part {w}x{h} at {x},{y} holds {len(colours)} colours')
