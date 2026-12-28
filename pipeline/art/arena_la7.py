"""Upright fairy-ring pieces for the Gloaming Glade."""
from math import cos, pi, sin, sqrt
from random import Random

from PIL import Image, ImageDraw, ImageFilter


def paint(i: int) -> Image.Image:
    if not 0 <= i <= 10:
        raise ValueError(i)
    broken = i >= 8
    w, h = (40, 22) if broken else (48, 64)
    scale = 5
    rng = Random(7621 + i)
    lights = []
    ink = '#07151b'
    im = Image.new('RGBA', (w * scale, h * scale))
    d = ImageDraw.Draw(im)

    def pts(p):
        return [(round(x * scale), round(y * scale)) for x, y in p]

    def stroke(p, color, width):
        d.line(pts(p), color, max(1, round(width * scale)), joint='curve')

    def shape(p, color, edge=ink, width=.85):
        d.polygon(pts(p), color)
        if edge:
            stroke(p + p[:1], edge, width)

    def dot(x, y, rx, ry, color):
        d.ellipse(pts([(x-rx, y-ry), (x+rx, y+ry)]), color)

    def bend(a, b, c):
        return [tuple(x*(1-t)**2 + 2*y*t*(1-t) + z*t*t
                      for x, y, z in zip(a, b, c)) for t in (k/14 for k in range(15))]

    def blade(x, y, dx, dy, width):
        tip = x+dx, y-dy
        mid = x+dx*.28, y-dy*1.21
        spine = bend((x, y), mid, tip)
        left = bend((x-1, y), (mid[0]-width, mid[1]+1), tip)
        right = bend((x+1, y), (mid[0]+width, mid[1]-1), tip)
        shape(left + right[::-1], '#123b34', ink, .65)
        shape(spine + right[::-1], rng.choice(('#388159', '#506f35', '#2c7456')), None)
        stroke(spine, rng.choice(('#babc57', '#85b86a', '#6e9850')), .45)

    def bell(x, y, side, white):
        # A three-lobed skirt hung from the end of a bent pedicel.
        def place(p):
            return [(x+side*(a+b*.19), y+b) for a,b in p]
        dark, mid, light = (('#686d86','#c9d3dd','#fffce4') if white else
                            ('#192572','#3356c0','#8dcaff'))
        outer = [(-5,8),(-3.8,6),(-3.2,2),(-2,.3),(0,-.7),(2,.2),
                 (3,2),(3.5,5),(5,7.4),(3.7,8.3),(2.2,7.7),(.5,10),
                 (-.9,9.6),(-2.1,7.9),(-3.5,8.7)]
        shape(place(outer), dark, ink, 1.05)
        shape(place([(-4.2,7.7),(-2.7,2),(-1,.2),(1,.4),(1.8,6),
                     (.2,9.1),(-1.5,7),(-2.5,6.4)]), mid, None)
        stroke(place([(-3.9,7.5),(-2.5,6),(-1.9,2.2),(-.6,.6)]), light, .95)
        stroke(place([(0,2),(.2,6),(.8,8.4),(1.9,7),(3.7,7.7)]), light, .66)
        dot(x-.5,y,.95,.6,'#c9dc75')

    def flowers(x, side, top):
        for j in range(3):
            u = side if j != 1 else -side
            bx = max(7, min(w-8, x+u*(6+j*.75)))
            by = top+j*10+rng.uniform(0,2)
            twig = bend((x,h-6), (x-u*3,by-13), (bx,by))
            stroke(twig, ink, 2.6)
            stroke(twig, '#69823b', 1.35)
            stroke([(a-.35,b) for a,b in twig], '#d4d579', .45)
            bell(bx, by, u, (j+i)%5 == 2)

    def cap(x, y, radius, foot, lean, warm):
        # The glow is inside the skirt; the outside of the dome stays inked.
        r = radius
        if foot > y+2:
            lights.append((x, y, r))
            stem = bend((x+lean, foot), (x-lean*.5, (foot+y)/2), (x,y))
            stroke(stem, ink, r*.56+1.6)
            stroke(stem, '#906032', r*.56)
            stroke(stem, '#edb54e', r*.34)
            stroke([(a-.5,b) for a,b in stem[3:]], '#fff7ba', r*.18)
            dot(x+lean,foot,r*.33,1.1,'#c79439')
        def at(u,v):
            return x+u*r, y+r*(v+lean*.035*u)
        dome = [at(k/16,-.71*sqrt(1-(k/16)**2)) for k in range(-16,17)]
        lip = [at(k/16,.21*(1-(k/16)**2)) for k in range(-16,17)]
        shape(dome+lip[::-1], '#744426', ink, 1.35)
        colors = (('#124046','#175e66','#288287','#5daf99','#e9bc55') if warm else
                  ('#142e47','#194c65','#27778b','#6baeb6','#dcaf5e'))
        for j,c in enumerate(colors):
            t = j*.16
            curve = [at(k/16,-.71*sqrt(1-(k/16)**2)*(1-t)) for k in range(-15,16)]
            shape(curve+lip[-2:0:-1], c, None)
        for _ in range(round(r*1.4)):
            u = rng.uniform(-.88,.88)
            a,b = at(u, -rng.uniform(.12,.60)*sqrt(1-u*u))
            dot(a,b,rng.uniform(.22,.67),.41,rng.choice(('#ffec9e','#edfff8','#87c6be')))
        stroke(dome[4:14], '#94d9ce', .57)
        shape([at(-.95,0),at(-.45,-.06),at(.5,-.06),at(.95,0)]+lip[-2:0:-1],
              '#ffcb57', None)
        for k in range(-4,5):
            stroke([at(k*.07,.17),at(k*.2,-.02)],'#ffffca', .65)
        stroke(lip[3:-3], '#fff8b4', .8)
        dot(x-.6,y+.55,r*.29,.8,'#fffde4')

    # A mounded foot runs the full pitch, with taller leaves behind the flowers.
    dot(w/2,h-4,w/2-1,3.45,ink)
    for _ in range(62):
        x = rng.uniform(2,w-2)
        y = h-4+rng.uniform(-2.4,1.8)*(1-abs(x-w/2)/w)
        dot(x,y,rng.uniform(.6,2.4),rng.uniform(.55,1.6),
            rng.choice(('#173329','#2a4a2b','#456231','#678940','#172a26')))
    for k in range(13):
        x = rng.uniform(6,w-6)
        dx = rng.uniform(max(1-x,-12),min(w-1-x,12))
        blade(x,h-4,dx,rng.uniform(3,8 if broken else 21),rng.uniform(1.2,3.2))
    if broken:
        for x in (10,21,29):
            y = rng.uniform(6,12)
            stalk = [(x,h-5),(x-2,y+2),(x-1,y),(x+1,y+2),(x+2,y-1),(x+3,h-5)]
            shape(stalk,'#af7c40')
            stroke(stalk[1:5],'#edcf78',.85)
        cap((12,26,16)[i-8],14,8,14,(-6,6,3)[i-8],i%2)
        bell(28 if i!=9 else 8,10,-1,i==10)
    else:
        mirror = i%2
        flowers(14, -1, (7,14,8,18,10,6,16,11)[i])
        flowers(34, 1, (18,6,13,7,15,16,8,9)[i])
        x = (23,22,27,21,24,26,20,25)[i]
        y = (24,30,22,26,20,28,25,32)[i]
        cap(x,y,(12,10,11,13,10,12,11,12)[i],h-6,(3,-4,4,-2,3,-4,-3,2)[i],mirror)
        cap(10, (43,39,45,42,37,46,44,40)[i], 7+i%3,h-5,2,not mirror)
        cap(38, (39,47,41,45,43,38,44,46)[i], 8-i%2,h-6,-3,mirror)
        if i in (1,3,4,7):
            cap(20 if i%2 else 28,51,5,h-4,1,True)
    for k in range(11):
        x = rng.uniform(4,w-4)
        blade(x,h-2,rng.uniform(max(-7,1-x),min(7,w-1-x)),rng.uniform(2.5,6 if broken else 10),1.8)
    for _ in range(16):
        dot(rng.uniform(3,w-3),rng.uniform(h-5,h-2),.64,.45,'#a3ab4e')
    if lights:
        # Only spill light on the underside; leave the blue dome in shadow.
        light = Image.new('L', im.size)
        pen = ImageDraw.Draw(light)
        for x,y,r in lights:
            pen.ellipse(pts([(x-r*.77,y),(x+r*.77,y+r*.67)]),fill=104)
        amber = Image.new('RGBA', im.size, '#ffcb55')
        amber.putalpha(light.filter(ImageFilter.GaussianBlur(2.7*scale)))
        im.alpha_composite(amber)
    if i%2:
        im=im.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    result=im.resize((w,h),Image.Resampling.LANCZOS)
    alpha=result.getchannel('A')
    edge=alpha.filter(ImageFilter.MaxFilter(3)).point(lambda v: v//3)
    key=Image.new('RGBA',(w,h),ink)
    key.putalpha(edge)
    key.alpha_composite(result)
    return key
