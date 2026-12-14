#!/usr/bin/env python3
"""assets-src/floor-la1/proof.py: the floor's proof sheets, JPEG of quality 92, into assets-src/floor-la1/proof/.

  node tests/world/floors/dev/floor-still.mjs                        the stills of the real level (out/work/floors/stills/)
  python3 tests/world/floors/floor_pixels.py --out <renders>       the floor alone, drawn from the layouts
  python3 assets-src/floor-la1/proof.py --renders <renders>        then this

A sheet a window: the floor alone, the real level on it (the stand-in bodies of the scene), the approved LA1
and SC1, each fitted whole into a box of one size; under them a crop of each at 100% (one pixel of the
picture is one pixel of the sheet). A sheet over 3 MB is made again with smaller boxes, never at a lower quality.
"""
import glob, io, os, subprocess, sys
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
STILLS = os.path.join(ROOT, 'out', 'work', 'floors', 'stills')
RENDERS = sys.argv[sys.argv.index('--renders') + 1]
QUALITY, MOST = 92, 3_000_000
NAMES = {'wide': 'wide', 'ipad': 'iPad', 'phoneUpright': 'upright phone', 'phoneSideways': 'sideways phone'}

def approved(code):
    """The approved picture of that code: from the working tree, or from Git where the clone is a sparse one."""
    found = glob.glob(os.path.join(ROOT, 'references', 'approved', f'Dusk Knight - Approved - {code} - *'))
    if found: return Image.open(found[0]).convert('RGB')
    names = subprocess.check_output(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', '-C', ROOT, 'ls-tree', '-r', '--name-only', 'HEAD', '--', 'references/approved'], text=True).splitlines()
    path = next(n for n in names if f' - Approved - {code} - ' in n)
    return Image.open(io.BytesIO(subprocess.check_output(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', '-C', ROOT, 'show', 'HEAD:' + path]))).convert('RGB')

def font(size):
    for f in ('DejaVuSans.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'):
        try: return ImageFont.truetype(f, size)
        except OSError: pass
    return ImageFont.load_default()

def fit(im, w, h):
    k = min(w / im.width, h / im.height)
    out = Image.new('RGB', (w, h), '#101010')
    s = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    out.paste(s, ((w - s.width) // 2, (h - s.height) // 2))
    return out

def crop(im, size, fx, fy):
    x = max(0, min(im.width - size, round(im.width * fx - size / 2))); y = max(0, min(im.height - size, round(im.height * fy - size / 2)))
    return im.crop((x, y, x + size, y + size))

def sheet(window, box_w):
    alone = Image.open(os.path.join(RENDERS, f'{window}-far-high.png')).convert('RGB')
    level = Image.open(os.path.join(STILLS, f'floor-{window}-crowd-floor.png')).convert('RGB')
    la1, sc1 = approved('LA1'), approved('SC1')
    W, H = level.size
    box_h = round(box_w * H / W)
    pictures = [('the floor alone', alone, (0.5, 0.5)), ('the real level on it, second 30, my own ride', level, (0.5, 0.5)),
                ('approved LA1', la1, (0.56, 0.62)), ('approved SC1', sc1, (0.5, 0.5))]
    gap, cap = 8, 26
    out = Image.new('RGB', (4 * box_w + 3 * gap, cap + box_h + gap + cap + box_w), '#1c1c1c')
    d = ImageDraw.Draw(out); f = font(16)
    for i, (label, im, at) in enumerate(pictures):
        x = i * (box_w + gap)
        d.text((x + 4, 4), f'{label}, {im.width}x{im.height}, whole', font=f, fill='#f2ecde')
        out.paste(fit(im, box_w, box_h), (x, cap))
        d.text((x + 4, cap + box_h + gap + 4), f'{label}: crop at 100%', font=f, fill='#f2ecde')
        out.paste(crop(im, box_w, *at), (x, cap + box_h + gap + cap))
    return out, (W, H)

def main():
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    for old in glob.glob(os.path.join(HERE, 'proof', 'Dusk Knight - Floor LA1 in the * window beside LA1 and SC1 - *.jpg')): os.remove(old)
    for window in NAMES:
        box = 640
        while True:
            im, (W, H) = sheet(window, box)
            b = io.BytesIO(); im.save(b, 'JPEG', quality=QUALITY, subsampling=0)
            if b.tell() <= MOST: break
            box -= 40
        name = f'Dusk Knight - Floor LA1 in the {NAMES[window]} window beside LA1 and SC1 - {im.width}x{im.height}.jpg'
        open(os.path.join(HERE, 'proof', name), 'wb').write(b.getvalue())
        print(name, b.tell(), 'bytes; box', box)

if __name__ == '__main__':
    main()
