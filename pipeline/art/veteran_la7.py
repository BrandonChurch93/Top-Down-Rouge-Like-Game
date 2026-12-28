"""Gloaming Glade veteran equipment, fitted to the four packed field poses."""
from math import atan2, cos, hypot, pi, sin

from PIL import Image, ImageDraw


_INK = '#0b0913'
_IVORY = '#fff2cb'
_STEEL = '#a39c94'


def _materials(src, hunter, f, scale):
    # Sample in the cut's own coordinates before fitting the extra hoop.
    out = src.copy()
    pixels = out.load()
    horns = ((78,0,164,36),(95,63,189,116),(157,106,213,155),(150,153,207,195))
    spear = ((140,155,226,209),(0,0,42,96),(0,172,66,216),(139,211,228,240))
    def within(rect,x,y):
        return rect[0] <= x < rect[2] and rect[1] <= y < rect[3]
    for j in range(out.height):
        y = j / scale
        for k in range(out.width):
            r,g,b,a = pixels[k,j]
            if not a or max(r,g,b) < 23:
                continue
            x = k / scale
            l = (3*r+6*g+b)//10
            if hunter:
                if within(horns[f],x,y) and r > b+10:
                    shade = min(255, round(l*1.66+43))
                    color = (shade,round(.94*shade),round(.8*shade))
                elif within(spear[f],x,y) and r > b+10:
                    shade = min(245,round(1.55*l+20))
                    color = (shade-6,shade,shade+8)
                elif r-b < 29:
                    color = (l*4//7,l*3//5,min(255,l*4//5+4))
                else:
                    continue
            elif r-b > 18 and g>b+3 and l>68:
                shade = min(255,round(1.25*l+24))
                color = (shade,round(.97*shade),round(.88*shade))
            elif r>g and l<117:
                color = (l*3//5,l*3//5,min(255,l*9//10+5))
            else:
                continue
            pixels[k,j] = (*color,a)
    return out


def _loop(draw, scale, start, bend, end, size):
    """Nested iron loops. The far links turn edge-on around the return curve."""
    def point(t):
        return tuple((1-t)**2*a + 2*t*(1-t)*b + t*t*c
                     for a,b,c in zip(start,bend,end))

    path = [point(i/120) for i in range(121)]
    distance = 0
    for (x0,y0),(x,y) in zip(path,path[1:]):
        distance += hypot(x-x0,y-y0)
        if distance < 6.1*size:
            continue
        distance = 0
        angle = atan2(y-y0,x-x0)
        def arc(first,last,offset=0):
            result = []
            for n in range(first,last+1):
                u = size*4.95*cos(n*pi/12)
                v = size*2.95*sin(n*pi/12)
                result.append((scale*(x+u*cos(angle)-v*sin(angle)),
                               scale*(y+u*sin(angle)+v*cos(angle)+offset)))
            return result
        for a,b,c,w,z in ((0,24,_INK,4.2,0),(0,24,'#66564c',2.05,0),
                          (9,22,_STEEL,1.45,-.45),(13,18,_IVORY,.86,-.7)):
            draw.line(arc(a,b,z),c,max(1,round(scale*w*size)),joint='curve')


def _coils(draw,scale,f):
    # Hip hooks, outer bights and belt returns, in 240px display units.
    pairs = (
        (((112,108),(-6,268),(64,119)),((111,106),(253,263),(154,113))),
        (((132,166),(-30,275),(72,161)),((121,168),(275,254),(165,153))),
        (((150,186),(16,113),(105,198)),((155,188),(260,243),(183,164))),
        (((106,184),(-42,263),(67,178)),((128,192),(275,246),(146,174))),
    )
    for hook,bight,end in pairs[f]:
        inner = (.6*bight[0]+.4*hook[0],.84*bight[1]+.16*hook[1])
        _loop(draw,scale,hook,inner,end,.83)
        _loop(draw,scale,hook,bight,end,1)
        for x,y in (hook,end):
            draw.ellipse(tuple(round(t*scale) for t in (x-4,y-4,x+4,y+4)),
                         '#c29852',_INK,width=round(1.5*scale))
            draw.ellipse(tuple(round(t*scale) for t in (x-1.6,y-1.6,x+1.6,y+1.6)),_INK)


def _fit(src, f, scale):
    # The raised sphere and the dropped sphere need clearance above/below
    # respectively. Only displace their corner, keeping the planted hem still.
    w,h = src.size
    mesh = []
    def uv(x,y):
        if f == 0:
            return x+min(1,max(0,(x/scale-92)/39))*max(0,min(1,(154-y/scale)/40))*17*scale,y
        if f == 1:
            blend = max(0,1-y/(119*scale))*min(1,x/(110*scale))
            return x+blend*36*scale, y-blend*26*scale
        if f == 2:
            return x+min(1,max(0,(x/scale-75)/40))*min(1,max(0,(y/scale-75)/55))*23*scale,y
        blend = max(0,min(1,(x/scale-86)/39))*max(0,min(1,(y/scale-144)/47))
        return x+blend*29*scale,y+blend*23*scale
    for y in range(0,h,12):
        for x in range(0,w,12):
            u,v = min(w,x+12),min(h,y+12)
            mesh.append(((x,y,u,v),uv(x,y)+uv(x,v)+uv(u,v)+uv(u,y)))
    return src.transform(src.size,Image.Transform.MESH,mesh,Image.Resampling.BICUBIC)


def _echo(draw,scale,f):
    # The outer rim follows the foreshortening of the original sphere.
    x,y,rx,ry,angle = ((134,61,37,38,.12),(130,49,43,42,-.18),
                       (129,154,42,62,-.1),(137,194,34,32,.36))[f]
    def point(t,r=1):
        u,v = rx*r*cos(t),ry*r*sin(t)
        return (scale*(x+u*cos(angle)-v*sin(angle)),scale*(y+u*sin(angle)+v*cos(angle)))
    def line(points,color,width):
        draw.line(points,color,max(1,round(scale*width)),joint='curve')
    for j in range(4):
        t = pi*(j+.25)/2
        spoke = [point(t,.66),point(t,1)]
        line(spoke,_INK,4)
        line(spoke,'#afa07f',1.6)
    ring = [point(j*pi/64) for j in range(129)]
    line(ring,_INK,7.4)
    line(ring,'#655d5f',4.3)
    line([point(j*pi/64,.971) for j in range(129)],_IVORY,1.85)
    for j in range(16):
        t = pi*j/8
        if j%4:
            line([point(t,.91),point(t,1.025)],'#d5b77e',1.45)
        else:
            gem = [point(t,.85),point(t-.122),point(t,1.09),point(t+.122)]
            draw.polygon(gem,'#be945e')
            line(gem+[gem[0]],_INK,1.7)
            line([point(t,.93),point(t,1.02)],_IVORY,2.4)


def paint(enemy, pose, image):
    """Add the chain-snap coils or the echo hoop to a packed RGBA pose."""
    hunter = enemy == 'enemy_la7_huntsman_of_the_glade'
    if not hunter and enemy != 'enemy_la7_armillary_countess':
        return image.copy()
    f = ('base','tell','strike','fall').index(pose)
    scale = image.height/240
    base = _materials(image,hunter,f,scale)
    if not hunter:
        base = _fit(base,f,scale)
    layer = Image.new('RGBA',(image.width*3,image.height*3))
    (_coils if hunter else _echo)(ImageDraw.Draw(layer),3*scale,f)
    return Image.alpha_composite(base,layer.resize(image.size,Image.Resampling.LANCZOS))
