"""Rebuild LA3's walkable peat and wet rim from the repository's existing art.

Run with NumPy and Pillow. The LA3 and SC3 paintings guide the colours;
the approved images themselves are neither loaded nor used as backdrops.
"""
from pathlib import Path
import json
import random

import numpy as np
from PIL import Image, ImageDraw, ImageFilter


floor = Path(__file__).resolve().parent
walls = floor.parent / 'walls-la3'
weald = floor.parent / 'walls-la2'
r = random.Random(308)
noise = np.random.default_rng(308)


def grain(w, h, nx, ny):
    # Interpolate through the far edge so that the peat bed can repeat.
    dots = noise.standard_normal((ny, nx)).astype('f')
    tile = Image.fromarray(np.pad(dots, 2, mode='wrap'))
    return np.asarray(tile.resize((w, h), Image.Resampling.BICUBIC, box=(2, 2, nx+2, ny+2)))


def byte(a):
    return np.clip(np.rint(a), 0, 255).astype(np.uint8)


def peat(n):
    # Ochre moss over a cooler, damp umber. Long grain under shorter brushwork.
    wet = grain(n,n,9,13)*4 + grain(n,n,26,47)*5
    soil = grain(n,n,85,137)*6 + grain(n,n,201,314)*7
    grit = noise.standard_normal((n,n))*5
    fleck = grain(n,n,299,403)
    moss = np.clip(grain(n,n,17,24)*.6 + grain(n,n,44,61)*.28 + fleck*.25, 0, 1)
    rgb = [82,70,62] + (soil+wet+grit)[...,None]
    rgb += moss[...,None] * [12,18,-12] + np.maximum(0,fleck-1)[...,None] * [19,17,13]
    im = Image.fromarray(byte(rgb))
    d = ImageDraw.Draw(im, 'RGBA')
    for _ in range(n*4):
        x,y = r.randrange(9,n-9),r.randrange(5,n-5)
        a,b = r.randrange(2,9),r.randrange(-3,3)
        d.line((x,y,x+a,y+b),(27,23,26,96))
        d.line((x,y-1,x+a,y+b-1),(200,164,111,r.randrange(24,83)))
    return im


def pool(w=368,h=212):
    y,x = np.indices((h,w))
    radius = ((x-w/2)/w)**2 + ((y-h/2)/h)**2
    edge = .119 - radius + grain(w,h,6,5)*.027 + grain(w,h,23,22)*.01 + grain(w,h,93,80)*.005
    sparkle = grain(w,h,24,114)
    value = grain(w,h,8,5)*4 + grain(w,h,6,48)*3 + sparkle*3
    value += np.maximum(0,sparkle-1.45)*37
    value += np.clip(edge*12,0,1)*19 - 14*np.exp(-((edge-.007)/.009)**2)
    value += np.exp(-((edge+.002)/.003)**2)*11
    rgb = [81,88,79] + value[...,None]
    alpha = np.clip(edge*55+.47,0,1) * np.clip((.24-radius)*12,0,1)
    return Image.fromarray(byte(np.dstack((rgb,alpha*234))))


def rushes(tall):
    im = Image.new('RGBA',(172,104))
    d = ImageDraw.Draw(im)
    d.ellipse((32,52,140,79),(32,24,20,145))
    im = im.filter(ImageFilter.GaussianBlur(8))
    d = ImageDraw.Draw(im)
    for _ in range(48):
        x,y = r.randint(56,116),r.randint(48,76)
        vx = r.randrange(-52,52) if tall else r.randrange(-48,12)
        vy = r.randrange(-46,-8) if tall else r.randrange(-14,21)
        blade = [(x,y),(x+vx*.32,y+vy*.63-8),(x+vx*.73,y+vy*.91-6),(x+vx,y+vy)]
        d.line(blade, (45,35,25,165), width=3)
        d.line([(a,b-1) for a,b in blade],r.choice(['#ab8950','#977f53','#d2ad73','#726a3b','#685438']))
        if tall and r.random()<.12:
            d.line((x,y,x+vx*.28,y-43),'#af945d',width=1)
            d.line((x+vx*.26,y-34,x+vx*.28,y-43),'#522a1c',width=3)
    return im


def planks(count,broken):
    # The grain and fasteners run across the direction of travel.
    w,h = 32*count,138
    im = Image.new('RGBA',(w,h))
    d = ImageDraw.Draw(im)
    for y in (26,102):
        d.rectangle((0,y,w,y+11),'#3d3126')
    for i in range(count):
        x = i*32
        if broken and i==2:
            continue
        y = r.randint(3,15)
        end = r.randrange(98,131) if broken else r.randrange(123,135)
        d.polygon([(x,y+5),(x+29,y+2),(x+31,end),(x,end+2)],'#302725')
        d.polygon([(x+1,y),(x+10,y+3),(x+11,y+12),(x+13,y),(x+29,y+1),
                   (x+29,end-4),(x+4,end-3)],r.choice(['#816956','#78645a','#917e69','#7e705d']))
        d.line((x+2,y+1,x+5,end-6),'#c1ac85',width=2)
        for _ in range(19):
            a,b = x+r.randint(5,27),r.randint(y,end-20)
            d.line((a,b,a+1,min(end-5,b+r.randint(9,54))),r.choice(['#675442','#554537','#a9987e']))
        for b in (31,105):
            d.ellipse((x+12,b-2,x+17,b+3),'#3a3630')
            d.line((x+13,b-2,x+15,b-2),'#d2bf99')
    a = np.array(im)
    a[:,:,:3] = byte(a[:,:,:3] + (grain(w,h,w,16)*7 + noise.standard_normal((h,w))*6)[...,None])
    if broken:
        y,x = np.indices((h,w))
        a[:,:,3] = byte(a[:,:,3]*np.clip(1.6-((x-w/2)/(w/2))**2-((y-h/2)/(h/2))**2+grain(w,h,18,12)*.32,0,1))
    return Image.fromarray(a)


def save_part(root, rows):
    for frame,im in rows:
        frame['file'] = 'paint/' + frame['name'] + '.png'
        (root/'paint').mkdir(parents=True,exist_ok=True)
        im.save(root/frame['file'])
    manifest = dict(part=root.name,pack='la3',alpha='asis',made='code',
                    size=dict(px=98.534446,L=1,pick='LA3 native density in public/assets/la3/pack.json'),
                    frames=[frame for frame,_ in rows])
    (root/'part.json').write_text(json.dumps(manifest,indent=2)+'\n',encoding='utf-8')


def marsh_rim():
    # Keep the original face and foot anchors, including transparent gutters.
    rows = []
    for f in json.loads((weald/'part.json').read_text())['frames']:
        a = np.array(Image.open(weald/f['file']).convert('RGBA'))
        rgb = a[:,:,:3].astype('f')
        red,green,blue = rgb.transpose(2,0,1)
        grey = rgb.mean(axis=2)
        # Exchange the Weald's violet flowers for dry marsh seed heads.
        heads = np.clip((np.minimum(red,blue)-green-6)/24,0,1)
        wet = rgb*[.78,.79,.65] + grey[...,None]*[.22,.24,.24] + [5,7,5]
        seed = grey[...,None]*[1.15,.91,.54]
        a[:,:,:3] = byte(wet*(1-heads[...,None])+seed*heads[...,None])
        im = Image.fromarray(a)
        if f['name'] in ('run_top_foot','run_low_foot','run_left_foot','run_right_foot'):
            along = f['repeat']=='x'
            for i in range(4):
                reed = rushes(True)
                reed.thumbnail((84,52))
                offset = int((i+r.uniform(.3,.7))*(im.width if along else im.height)/4)
                x,y = (offset,im.height//2) if along else (im.width//2,offset)
                im.alpha_composite(reed,(x-reed.width//2,y-reed.height//2))
        rows.append(({k:v for k,v in f.items() if k not in ('file','from')},im))
    return rows


if __name__ == '__main__':
    field = [(dict(name='base',alone=True,opaque=True,repeat=True,lossy=90),peat(768)),
             (dict(name='deck',alone=True,repeat='x'),planks(13,False))]
    for k in range(4):
        field.append((dict(name=f'pool_{k}'),pool()))
        field.append((dict(name=f'boards_{k}'),planks(7,True)))
    for k in range(8):
        field.append((dict(name=f'rush_{k}'),rushes(k>=4)))
    save_part(floor,field)
    save_part(walls,marsh_rim())
