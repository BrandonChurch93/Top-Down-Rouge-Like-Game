"""Game-size comparison (system python3 + Pillow).
    python3 tools/compare.py out/x/E_00.png out/cmp_x [--ref refs/knight_0.png] [--more out/y/SE_00.png ...]
Writes <prefix>_1x.png (1280x720 on the painted ground, both figures 128 px tall), <prefix>_phone.png (693x390),
<prefix>_zoom3.png (3x nearest-neighbour strip of both figures from the 1x picture)."""
import sys, os
from PIL import Image
K = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
args = sys.argv[1:]
def opt(k, d):
    return args[args.index(k) + 1] if k in args else d
frame, prefix = args[0], args[1]
ref = opt('--ref', os.path.join(K, 'refs', 'knight_0.png'))
more = args[args.index('--more') + 1:] if '--more' in args else []
H = 128

def fit(path, h=H):
    im = Image.open(path).convert('RGBA'); bb = im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()
    im = im.crop(bb); s = h / im.height
    return im.resize((max(1, round(im.width * s)), h), Image.LANCZOS)

g = Image.open(os.path.join(K, 'refs', 'ground_bright.jpg')).convert('RGBA')
x0, y0 = (g.width - 1280) // 2, (g.height - 720) // 2
bg = g.crop((x0, y0, x0 + 1280, y0 + 720))
figs = [fit(ref), fit(frame)] + [fit(m) for m in more]
xs = []; x = 380; y = 300
for f in figs:
    bg.alpha_composite(f, (x, y)); xs.append((x, f.width)); x += f.width + 40
bg = bg.convert('RGB'); bg.save(prefix + '_1x.png')
bg.resize((693, 390), Image.LANCZOS).save(prefix + '_phone.png')
x1 = xs[0][0] - 10; x2 = xs[-1][0] + xs[-1][1] + 10
strip = bg.crop((x1, y - 10, x2, y + H + 10))
strip.resize((strip.width * 3, strip.height * 3), Image.NEAREST).save(prefix + '_zoom3.png')
print('wrote', prefix + '_{1x,phone,zoom3}.png')
