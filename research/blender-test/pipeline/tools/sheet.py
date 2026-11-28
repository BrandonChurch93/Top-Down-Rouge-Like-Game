"""System python + Pillow:  python3 tools/sheet.py out/test sheet.png [--scale 0.5] [--bg 110,122,96]
Contact sheet: one row per direction, one column per frame. Draws a small cross at the anchor (origin on the ground)."""
import sys, os, json, glob
from PIL import Image, ImageDraw
src, dst = sys.argv[1], sys.argv[2]
scale = float(sys.argv[sys.argv.index('--scale') + 1]) if '--scale' in sys.argv else 0.5
bg = tuple(int(v) for v in sys.argv[sys.argv.index('--bg') + 1].split(',')) if '--bg' in sys.argv else (110, 122, 96)
meta = json.load(open(os.path.join(src, 'meta.json')))
dirs = [d for d in meta['dirs'] if glob.glob(os.path.join(src, d + '_*.png'))]
cols = sorted({int(os.path.basename(p).split('_')[1][:2]) for p in glob.glob(os.path.join(src, '*_*.png'))})
c = int(meta['canvas'] * scale)
sheet = Image.new('RGB', (c * len(cols) + 40, c * len(dirs)), bg); dr = ImageDraw.Draw(sheet)
for r, d in enumerate(dirs):
    dr.text((6, r * c + 6), d, fill=(255, 255, 255))
    for k, f in enumerate(cols):
        p = os.path.join(src, '%s_%02d.png' % (d, f))
        if not os.path.exists(p): continue
        im = Image.open(p).convert('RGBA').resize((c, c), Image.LANCZOS)
        sheet.paste(im, (40 + k * c, r * c), im)
        ax, ay = meta['anchor_px']; x, y = 40 + k * c + ax * scale, r * c + ay * scale
        dr.line((x - 4, y, x + 4, y), fill=(255, 255, 0)); dr.line((x, y - 4, x, y + 4), fill=(255, 255, 0))
sheet.save(dst); print('wrote', dst, sheet.size)
