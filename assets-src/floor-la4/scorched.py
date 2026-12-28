"""Scorched Wastes: deterministic flat field, the code fallback in kit/03-METHOD.md, Floors and props."""
from pathlib import Path
import json
import math
import random

import numpy as np
from PIL import Image, ImageDraw, ImageFilter


HERE = Path(__file__).resolve().parent
OUT = HERE / 'paint'
OUT.mkdir(exist_ok=True)
r = random.Random(16895)
noise = np.random.default_rng(16895)
frames = []


def save(name, image, **options):
    image.save(OUT / (name + '.png'))
    frames.append(dict(name=name, file=f'paint/{name}.png', **options))


def byte(a):
    return np.clip(np.rint(a), 0, 255).astype(np.uint8)


def wash(w, h, nx, ny):
    # Periodic brush grain. Interpolate across the wrap, not towards a flat edge.
    dots = noise.standard_normal((ny, nx)).astype('f')
    tile = Image.fromarray(np.pad(dots, 2, mode='wrap'))
    return np.asarray(tile.resize((w, h), Image.Resampling.BICUBIC, box=(2, 2, nx+2, ny+2)))


def playa(n):
    # Sparse, eroded crack lines where the two nearest clay cells meet.
    count = 28
    y, x = np.indices((n, n), dtype='f') * (count / n)
    for axis in (x, y):
        axis += wash(n, n, 52, 52) * .1 + wash(n, n, 181, 181) * .029
    u, v = np.floor(x).astype(int), np.floor(y).astype(int)
    points = noise.uniform(.12, .88, (2, count, count))
    first = second = np.full_like(x, 10.)
    for dy in (-1, 0, 1):
        for dx in (-1, 0, 1):
            i, j = u+dx, v+dy
            a, b = points[:, j % count, i % count]
            d = np.hypot(i + a - x, j + b - y)
            second = np.minimum(second, np.maximum(first, d))
            first = np.minimum(first, d)
    gap = (second-first) * (n/count)
    exposed = np.clip(.35 + wash(n, n, 7, 8)*.8 + wash(n, n, 32, 33)*.17, 0, 1)
    seam = np.exp(-gap**2/4)
    return exposed * (5 - 28*seam + 11*np.roll(seam, 2, axis=0))


def field(n):
    # LA4's rusty lower wash, pale drifting dust and dark flecks of grit.
    broad = wash(n,n,5,7) * 4 + wash(n,n,13,20) * 4
    dry = wash(n,n,45,78)*4 + wash(n,n,112,186)*4 + wash(n,n,293,357)*5
    grain = noise.standard_normal((n,n))*4
    light = broad + dry + grain + playa(n)
    sand = np.array([207,143,92]) + light[...,None]*[1,1,.83]
    sand += broad[...,None]*[-.25,0,.47]
    image = Image.fromarray(byte(sand))
    brush = ImageDraw.Draw(image, 'RGBA')
    for _ in range(n*3):
        x,y = r.randrange(4,n-6), r.randrange(4,n-6)
        a = r.randrange(1,5)
        brush.line((x,y,x+a,y-1), (99,49,31,r.randrange(19,63)))
        brush.line((x,y+1,x+a,y), (255,218,154,r.randrange(16,89)))
    return image


def drift():
    # Feathery ends: not a bounded ridge, stripe or danger tell.
    w,h = 424,196
    y,x = np.indices((h,w), dtype='f')
    u,v = (x-w/2)/(w/2), (y-h/2)/(h/2)
    warp = wash(w,h,6,3)*.036 + wash(w,h,15,7)*.007
    phase = r.uniform(0,math.tau)
    z = v + .43*u + .14*np.sin(u*6+phase) + warp
    amp = np.maximum(0,1-u*u)**2 * np.exp(-8*z*z) * np.maximum(0,1-v*v)
    lines = np.sin(z*(67+14*math.sin(phase)) + np.sin(z*27+u*3)*1.8 + u*3)
    light = 11*lines + np.clip(lines,0,1)**4*15 + 6*wash(w,h,23,41)
    color = [233,169,107] + (light + 7*noise.standard_normal((h,w)))[...,None]
    return Image.fromarray(byte(np.dstack((color, 207*amp**.62))))


def chips(draw, x, y, extent, count):
    for _ in range(count):
        a,b = x+r.gauss(0,extent), y+r.gauss(0,extent*.65)
        s = r.uniform(1,6)
        draw.polygon([(a-s,b),(a,b-s*.6),(a+s,b),(a+s*.4,b+s*.65),(a-s,b+s*.4)],(115,64,44,170))
        draw.polygon([(a-s,b),(a-s*.3,b-s*.8),(a+s,b-s*.34),(a+s*.3,b+s*.3)],r.choice(['#c38156','#ebb074','#a9664a','#e1a277']))
        draw.line([(a-s,b),(a-s*.3,b-s*.8),(a+s,b-s*.34)],(255,225,175,190))


def paving():
    # Broken sandstone flags. No vertical face or long prop shadow: all walkable.
    w,h = 368,244
    image = Image.new('RGBA',(w,h))
    draw = ImageDraw.Draw(image)
    for j in (-1,0,1):
        for i in range(-2,3):
            if (i or j) and r.random() < .13 + .13*abs(i) + .19*abs(j):
                continue
            x,y = w/2 + i*59 + (j%2)*12 + r.uniform(-2,2), h/2 + j*57 + r.uniform(-2,2)
            s,t = r.uniform(24,29),r.uniform(24,28)
            corners = [(-s,-t+r.uniform(3,19)),(-s+r.uniform(4,18),-t),(s-r.uniform(5,19),-t),
                       (s,-t+6),(s,t-r.uniform(4,18)),(s-r.uniform(4,14),t),(-s+8,t),(-s,t-10)]
            rim = []
            for (a,b),(c,d) in zip(corners,corners[1:]+corners[:1]):
                for k in np.arange(0,1,.2):
                    rim.append((x+a+(c-a)*k+r.uniform(-1.6,1.6),y+b+(d-b)*k+r.uniform(-1.6,1.6)))
            draw.polygon([(a+1,b+3) for a,b in rim],(116,71,57,202))
            draw.polygon(rim, '#f2bd86')
            face = [(a+(x-a)*.066,b+(y-b)*.066+1) for a,b in rim]
            draw.polygon(face,r.choice(['#ce926b','#d6a47f','#cc9370','#ce9063','#c88a63']))
            for k,(a,b) in enumerate(rim):
                if k%2 or r.random() < .48:
                    continue
                draw.polygon([(a,b),rim[k-1],(a+(x-a)*.24,b+(y-b)*.24)],
                             r.choice(['#b67a55','#e6b580','#efc18c']))
            if r.random() < .58:
                a,b = r.choice(rim)
                draw.line([(a,b),((a+x)/2+4,(b+y)/2),(x-1,y+4)],(136,87,66,188))
            chips(draw,x-s,y+t,7,6)
    pixels = np.array(image)
    mottling = wash(w,h,16,15)*6 + wash(w,h,58,47)*7 + wash(w,h,157,119)*5
    pixels[:,:,:3] = byte(pixels[:,:,:3] + (mottling + noise.standard_normal((h,w))*4)[...,None])
    y,x = np.indices((h,w))
    burial = 1.53 - ((x-w/2)/165)**2 - ((y-h/2)/102)**2 + .29*wash(w,h,12,12) + .12*wash(w,h,65,44)
    pixels[:,:,3] = byte(pixels[:,:,3]*np.clip(burial,0,1))
    return Image.fromarray(pixels)


def gravel(grass):
    im = Image.new('RGBA',(128,96))
    d = ImageDraw.Draw(im)
    d.ellipse((28,43,95,68),(104,51,41,86))
    im = im.filter(ImageFilter.GaussianBlur(6))
    d = ImageDraw.Draw(im)
    chips(d,64,53,r.uniform(9,16),r.randint(10,28))
    if grass:
        for _ in range(45):
            x,y = r.uniform(50,76),r.uniform(44,61)
            dx,dy = r.uniform(-26,26),r.uniform(-30,10)
            tip = (x+dx,y+dy)
            d.polygon([(x-2,y), (x+dx*.42,y+dy*.7),tip,(x+3,y)],r.choice(['#986648','#86593c','#ba824e']))
            d.line([(x,y),(x+dx*.42,y+dy*.7),tip],r.choice(['#d1a068','#fed495','#eeb97a']))
    return im


save('base',field(768),alone=True,opaque=True,repeat=True,lossy=90)
for k in range(3):
    save(f'wind_{k}',drift())
for k in range(5):
    save(f'flags_{k}',paving())
for k in range(6):
    save(f'grit_{k}',gravel(k>=3))
manifest = dict(part='floor-la4',pack='la4',made='code',alpha='asis',
                size=dict(px=98.534446,L=1,pick='public/assets/la4/pack.json:5, match native sheet density'),
                frames=frames)
(HERE/'part.json').write_text(json.dumps(manifest,indent=2)+'\n',encoding='utf-8')
