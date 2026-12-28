"""Dread equipment for the six Gloaming Glade bosses.

Fittings are measured on the packed cuts at 200 px on their long side,
from the upper left. The transparent margins belong to the pose.
"""
from math import cos, hypot, pi, sin

from PIL import Image, ImageDraw


_INK = '#100e18'
_SILVER = '#e2e1c9'
_GOLD = '#e09d41'


class _Brush:
    def __init__(self, image):
        self.source = image
        self.scale = max(image.size) / 200
        self.paper = Image.new('RGBA', tuple(n * 2 for n in image.size))
        self.d = ImageDraw.Draw(self.paper)
        self.k = 2 * self.scale

    def points(self, pts):
        return [(round(x*self.k), round(y*self.k)) for x, y in pts]

    def line(self, pts, color, width=1):
        self.d.line(self.points(pts), color, max(1, round(width*self.k)), joint='curve')

    def poly(self, pts, color, width=1.4):
        self.d.polygon(self.points(pts), color)
        if width:
            self.line(pts + pts[:1], _INK, width)

    def oval(self, x, y, a, b, color, width=0):
        self.d.ellipse(self.points([(x-a,y-b),(x+a,y+b)]), color,
                       outline=_INK if width else None, width=round(self.k*width))

    def paste(self, image, x=0, y=0):
        self.paper.alpha_composite(image, self.points([(x,y)])[0])

    def chain(self, a, b, sag):
        count = max(5, round((hypot(b[0]-a[0],b[1]-a[1])+sag)/5))
        for j in range(count+1):
            t = j/count
            x = a[0]+(b[0]-a[0])*t
            y = a[1]+(b[1]-a[1])*t+4*sag*t*(1-t)
            rx, ry = (4,2.8) if j%2 else (2.6,4)
            self.oval(x,y,rx,ry,'#827567',1.25)
            self.oval(x,y,rx-1.95,ry-1.95,_INK)
            self.line([(x-rx*.6,y-ry*.5),(x,y-ry*.7)],_SILVER,.85)


def _stone(p, x, y, angle, size):
    def at(u,v):
        return (x+size*(u*cos(angle)-v*sin(angle)), y+size*(v*cos(angle)+u*sin(angle)))

    rim = [(-14,13),(-14,-7),(-10,-16),(-2,-21),(9,-19),(14,-8),
           (13,11),(7,18),(-6,20)]
    p.poly([at(*q) for q in rim],'#514638',2)
    p.poly([at(u*.84-1,v*.84-1) for u,v in rim],'#958666',.7)
    p.line([at(*q) for q in rim[1:5]],'#dad5ab',1.9)
    for j in range(26):
        u,v = (j*13%23)-11, (j*9%29)-14
        p.oval(*at(u,v),.8,.6,'#685540' if j%2 else '#cdc194')
    spiral = [(j*.16*cos(j*.19), j*.18*sin(j*.19)) for j in range(66)]
    p.line([at(u,v+1.7) for u,v in spiral],'#d8c9a0',2.6)
    p.line([at(u,v) for u,v in spiral],_INK,2.1)
    p.line([at(-6,13),at(0,15),at(11,11)],'#435432',2)


def _boggart(p, f):
    image = p.source.copy()
    if f == 0:
        # Drop the original high slab. Keep the grounded rear knuckle and
        # the gripping fingers; close the exposed edge in ink.
        alpha = image.getchannel('A')
        d = ImageDraw.Draw(alpha)
        q = [(153,0),(153,81),(149,93),(161,110),(174,114),(200,118),(200,0)]
        d.polygon([(round(x*p.scale),round(y*p.scale)) for x,y in q],0)
        image.putalpha(alpha)
    crowns = ((69,0,151,43),(65,15,147,55),(69,43,119,81),(126,123,165,154))
    x0,y0,x1,y1 = crowns[f]
    pixels = image.load()
    for j in range(round(y0*p.scale),round(y1*p.scale)):
        for i in range(round(x0*p.scale),round(x1*p.scale)):
            r,g,b,a = pixels[i,j]
            if r > g*1.19 and r > 77 and r > b*1.4:
                pixels[i,j] = (round(.81*r),g//2+14,min(255,r+8),a)
    p.paste(image.resize(p.paper.size, Image.Resampling.LANCZOS))
    grip, first, second = (
        ((156,127),(58,147),(96,155)), ((149,27),(164,105),(178,153)),
        ((113,164),(56,139),(24,108)), ((156,166),(146,172),(93,168))
    )[f]
    p.chain(grip,second,(20,14,9,7)[f])
    p.chain(second,first,(13,10,12,9)[f])
    if f != 3:
        _stone(p,*first,-.72,.93)
    _stone(p,*second,.73,1.06)


def _courtier(p, f):
    x,y,angle = ((42,23,.15),(59,32,.28),(48,26,.12),(95,144,-1.06))[f]
    def face(points):
        return [(x+u*cos(angle)-v*sin(angle),y+u*sin(angle)+v*cos(angle)) for u,v in points]
    p.poly(face([(4,-9),(-4,-13),(-11,-9),(-12,-3),(-16,3),(-13,4),
                 (-11,10),(-6,14),(1,8),(3,1)]),'#b89483',1.8)
    p.poly(face([(-2,-10),(-10,-8),(-11,-2),(-14,3),(-10,3),(-8,9),
                 (-5,11),(-1,3)]),'#fff1ce',0)
    p.line(face([(-12,-4),(-8,-2),(-4,-4)]),_INK,2)
    p.line(face([(-11,6),(-7,6)]),'#522d39',1.1)
    p.line(face([(1,6),(-1,-1),(1,-7)]),_GOLD,1.2)
    a,b,c = (((116,24),(72,71),(28,133)),((115,44),(94,98),(41,162)),
             ((112,36),(93,91),(44,143)),((107,175),(73,174),(29,185)))[f]
    for off in (0,-10):
        string = [a,(b[0]+off,b[1]+off),c]
        p.line(string,_INK,2.25)
        p.line(string,'#eddfb4',1.05)
    for x,y in (a,c):
        p.oval(x,y,2.5,2.5,_GOLD,1)


def _duchess(p,f):
    # Crown the original cap with a taller fluted bell. Set the existing
    # dress down on its haunches where the tall cap needs headroom.
    if f < 3:
        h = p.paper.height
        inset = round((34,30,16)[f]*p.k)
        p.paste(p.source.resize((p.paper.width,h-inset),Image.Resampling.LANCZOS),0,inset/p.k)
    x,y,angle = ((78,44,-.11),(76,43,.23),(48,41,-.26),(123,137,.59))[f]
    def cap(points):
        return [(x+u*cos(angle)-v*sin(angle),y+u*sin(angle)+v*cos(angle)) for u,v in points]
    p.poly(cap([(-29,1),(-23,-7),(-15,-23),(-4,-34),(3,-35),(15,-26),
                (22,-11),(27,1),(17,8),(-9,10),(-24,7)]),'#743127',2.1)
    p.poly(cap([(-25,1),(-14,-21),(-4,-32),(3,-33),(13,-23),(21,-4),
                (12,-7),(3,-4),(-7,-6)]),'#b54720',0)
    p.line(cap([(-26,2),(-8,-5),(7,-6),(23,0)]),'#ffad37',2.7)
    for u in range(-21,23,4):
        p.line(cap([(u,1-abs(u)//7),(u*.32,7)]),'#f7bb68',1.3)
    for u in (-20,-9,2,14):
        fissure=cap([(u*.28,-31),(u*.49+2,-23),(u*.57,-20),(u*.78+2,-12),(u,-5)])
        p.line(fissure,'#61231b',3.7)
        p.line(fissure,'#ffd230',2.3)
        p.line(fissure,'#fff7a3',.85)
    for u,v in [(-14,-14),(-9,-24),(8,-17),(15,-11),(0,-26)]:
        p.oval(*cap([(u,v)])[0],1.4,1,'#ffcb70')


def _moth(p,f):
    eyes = (((63,53),(96,106)),((60,73),(91,120)),
            ((59,57),(95,117)),((61,101),(94,130)))[f]
    for x,y in eyes:
        p.oval(x,y,16,11,'#5b3524',2)
        p.oval(x,y,14,9,'#fae2a3',1.3)
        p.oval(x,y,10,8,'#9a571c',1.4)
        p.oval(x,y,7.9,7,'#ffbe36')
        for n in range(14):
            a = n*pi/7
            p.line([(x+4*cos(a),y+4*sin(a)),(x+7*cos(a),y+6*sin(a))],'#fff2a3',.92)
        p.poly([(x,y-8),(x+2.9,y),(x,y+8),(x-2.9,y)],_INK,.9)
        p.oval(x-3,y-3,1.6,1.7,'#fffdf0')
        p.line([(x-14,y-3),(x-8,y-9),(x+4,y-10),(x+13,y-4)],_SILVER,1.9)


def _herald(p,f):
    x,y,hx,hy = ((40,27,19,45),(60,35,38,48),(69,38,31,56),(59,167,20,173))[f]
    for side in (-1,1):
        k = min(1, ((x-2) if side<0 else (89-x))/37)
        def wing(points):
            return [(x+side*u*k,y+v*(.68 if f==3 else 1)) for u,v in points]
        p.poly(wing([(0,0),(12,-9),(34,-19),(37,-13),(34,4),(25,11),
                     (31,17),(25,29),(16,35),(6,21)]),'#71281e',1.8)
        for j in (0,1,2):
            p.line(wing([(2,4),(17,-3+j*4),(33,-15+j*8)]),'#d65a23',3.4)
            p.line(wing([(2,3),(16,-4+j*4),(33,-16+j*8)]),'#ffce77',.86)
        p.line(wing([(7,13),(17,26),(26,17)]),'#cf6836',3)
        p.oval(*wing([(20,16)])[0],5*k,4,'#e5b974',1)
        p.oval(*wing([(20,16)])[0],2.8*k,2.6,_INK)
    ring=[(hx+15*cos(j*pi/16),hy+5*sin(j*pi/16)) for j in range(33)]
    p.line(ring,_INK,5)
    p.line(ring,'#d29855',2)
    for j in range(7):
        a = j*pi/6
        x,y = hx+14*cos(a),hy-5*sin(a)
        p.poly([(x-2,y),(x+3*cos(a),y-8),(x+2,y)],'#ffe5af',1.15)


def _horse(p,f):
    a,(x,y),sag = (((67,48),(24,153),16),((79,82),(37,156),21),
                   ((72,91),(29,117),27),((112,130),(61,160),16))[f]
    p.chain(a,(x,y-11),sag)
    p.poly([(x-18,y-3),(x-15,y-12),(x-6,y-16),(x+11,y-14),
            (x+18,y-8),(x+18,y+11),(x-14,y+14)],'#647183',2)
    p.poly([(x-16,y-3),(x-9,y-12),(x+10,y-13),(x+15,y-7),
             (x-4,y-5)],'#b8bcc0',.9)
    p.poly([(x-15,y),(x+8,y-3),(x+9,y+10),(x-13,y+12)],'#999ca1',1)
    for u in (-12,6,14):
        p.line([(x+u-2,y-10),(x+u,y+10)],_INK,4)
        p.line([(x+u-2,y-10),(x+u,y+10)],_SILVER,1.6)
    p.line([(x-15,y+1),(x+12,y-2),(x+17,y-6)],_INK,2)
    p.oval(x-4,y+2,4,5,_GOLD,1.3)
    p.line([(x-4,y+1),(x-4,y+4)],_INK,1.6)


def paint(enemy, pose, image):
    """Return the Dread version of a straight-alpha field frame."""
    p = _Brush(image)
    f = ('base','tell','strike','fall').index(pose)
    artist = {
        'enemy_la7_briar_boggart': _boggart,
        'enemy_la7_lantern_courtier': _courtier,
        'enemy_la7_spore_duchess': _duchess,
        'enemy_la7_deaths_head_moth': _moth,
        'enemy_la7_hollow_herald': _herald,
        'enemy_la7_hob_horse_thief': _horse,
    }[enemy]
    artist(p,f)
    layer = p.paper.resize(image.size, Image.Resampling.LANCZOS)
    if artist == _boggart or (artist == _duchess and f < 3):
        return layer
    return Image.alpha_composite(image,layer)
