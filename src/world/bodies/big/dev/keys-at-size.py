#!/usr/bin/env python3
"""Cut keys of prepared giants laid side by side at the size a window draws them, on the strips' flat ground.

  python3 src/world/bodies/big/dev/keys-at-size.py <px a L> <out folder> "<what>" <folder>:<key> [<folder>:<key> ...]

Each key is its file under keys/ with its outline frame under edge/ laid over it (the two the painter lays for a
body, in that order), brought to `px a L` by the part's own size (part.json: `size.px` is `size.L`), feet on one
line. The row stands once at 100 percent and once at 300 percent (nearest pixel). LAID BY SCRIPT, not by the game's
painter: no shadow, no squash, and the reduction is Pillow's (Lanczos), not the pack's. It refuses two cells that
are the same picture. Writes `Dusk Knight - <what> - <W>x<H>.jpg` (JPEG, quality 92). No number of the game is typed.
"""
import hashlib, json, os, sys
from PIL import Image

GROUND = (0x62, 0x6e, 0x24)   # the strips' flat ground (still.mjs)
PAD, ZOOM = 24, 3
px_l, out, what, cells = float(sys.argv[1]), sys.argv[2], sys.argv[3], sys.argv[4:]
figs, seen = [], set()
for cell in cells:
    folder, key = cell.rsplit(':', 1)
    part = json.load(open(os.path.join(folder, 'part.json'), encoding='utf8'))
    im = Image.open(os.path.join(folder, 'keys', key + '.png')).convert('RGBA')
    im.alpha_composite(Image.open(os.path.join(folder, 'edge', key + '.png')).convert('RGBA'))
    f = px_l * part['size']['L'] / part['size']['px']
    box = im.getbbox()
    foot = part['anchor'][1]
    fig = im.crop((box[0], box[1], box[2], foot))
    fig = fig.resize((max(1, round(fig.width * f)), max(1, round(fig.height * f))), Image.LANCZOS)
    sha = hashlib.sha256(fig.tobytes()).hexdigest()
    if sha in seen:
        sys.exit(f'keys-at-size: {cell} is the same picture as a cell before it')
    seen.add(sha)
    figs.append(fig)
    print(f"keys-at-size: {cell}: {part['size']['px']} px is {part['size']['L']} L; drawn {fig.width}x{fig.height} px at {px_l} px a L")
w = sum(f.width for f in figs) + PAD * (len(figs) + 1)
h = max(f.height for f in figs) + 2 * PAD
row = Image.new('RGB', (w, h), GROUND)
x = PAD
for f in figs:
    row.paste(f, (x, h - PAD - f.height), f)
    x += f.width + PAD
sheet = Image.new('RGB', (w * ZOOM, h + h * ZOOM), GROUND)
sheet.paste(row, (0, 0))
sheet.paste(row.resize((w * ZOOM, h * ZOOM), Image.NEAREST), (0, h))
os.makedirs(out, exist_ok=True)
path = os.path.join(out, f'Dusk Knight - {what} - {sheet.width}x{sheet.height}.jpg')
sheet.save(path, 'JPEG', quality=92)
data = open(path, 'rb').read()
print(f'keys-at-size: {path}  {len(data)} bytes  sha256 {hashlib.sha256(data).hexdigest()}')
