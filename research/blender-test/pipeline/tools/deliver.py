"""Compose the delivered pictures from site screenshots and frame sets (system python3 + Pillow).
    python3 tools/deliver.py crops  <shot.png> <out.png> "<label A>" x0,y0,x1,y1 "<label B>" x0,y0,x1,y1 [zoom]
    python3 tools/deliver.py pair   <a.png> <b.png> <out.png> "<label A>" "<label B>"      (two same-size pictures side by side)
    python3 tools/deliver.py strip  <out.png> <zoom> "<label>" <frame.png> ["<label>" <frame.png> ...]   (frames on the painted ground at game size)
"""
import sys, os, json
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE)
F = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def lab(im, t, size=22):
    d = ImageDraw.Draw(im); f = ImageFont.truetype(F, size); w = d.textlength(t, font=f)
    d.rectangle((8, 8, 24 + w, 16 + size + 8), fill=(20, 20, 20)); d.text((16, 12), t, font=f, fill=(255, 255, 255)); return im
def crops(a):
    src = Image.open(a[0]).convert('RGB'); out = a[1]; z = int(a[6]) if len(a) > 6 else 3
    parts = []
    for i in (2, 4):
        b = tuple(int(v) for v in a[i + 1].split(','))
        c = src.crop(b); parts.append(lab(c.resize((c.width * z, c.height * z), Image.LANCZOS), a[i]))
    S = Image.new('RGB', (parts[0].width + parts[1].width, max(p.height for p in parts)))
    S.paste(parts[0], (0, 0)); S.paste(parts[1], (parts[0].width, 0)); S.save(out); print(out, S.size)
def pair(a):
    A = Image.open(a[0]).convert('RGB'); B = Image.open(a[1]).convert('RGB')
    S = Image.new('RGB', (A.width + B.width + 8, max(A.height, B.height)), (20, 20, 20))
    S.paste(lab(A, a[3]), (0, 0)); S.paste(lab(B, a[4]), (A.width + 8, 0)); S.save(a[2]); print(a[2], S.size)
def strip(a):
    out, z = a[0], int(a[1]); items = [(a[i], a[i + 1]) for i in range(2, len(a), 2)]
    k = float(os.environ.get('K', json.load(open(os.path.join(ROOT, 'site', 'assets', 'BL', 'index.json'))).get('plainScale', 0.3432)))   # logical px per source px
    g = Image.open(os.path.join(ROOT, 'kit', 'refs', 'ground_bright.jpg')).convert('RGB')
    W, Hh = 250, 190
    S = Image.new('RGB', (W * len(items) * z, Hh * z))
    for n, (t, p) in enumerate(items):
        bg = g.crop((300 + 260 * n, 300, 300 + 260 * n + W, 300 + Hh)).copy()
        im = Image.open(p).convert('RGBA')
        if 'refs/knight' in p:
            s = 128.0 / 337.0; im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS); pos = ((W - im.width) // 2, (Hh - im.height) // 2 + 10)
        else:
            im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS); pos = ((W - im.width) // 2, (Hh - im.height) // 2 - 10)
        bg.paste(im, pos, im)
        S.paste(lab(bg.resize((W * z, Hh * z), Image.LANCZOS), t, 18), (W * z * n, 0))
    S.save(out); print(out, S.size)
{'crops': crops, 'pair': pair, 'strip': strip}[sys.argv[1]](sys.argv[2:])
