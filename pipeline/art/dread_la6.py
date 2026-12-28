"""Ashen Citadel Dread fittings. Layouts use a common 280-unit field-cut width."""

from math import cos, hypot, radians, sin
from random import Random

from PIL import Image, ImageChops, ImageDraw


_INK = "#100b0e"
_BRASS = "#b76b30"
_GOLD = "#ffcd79"
_FIRE = "#ff6906"
_CORE = "#fff6bb"


class _Forge:
    def __init__(self, image):
        self.base = image.copy()
        self.layer = Image.new("RGBA", (840, round(840*image.height/image.width)))
        self.draw = ImageDraw.Draw(self.layer)

    def at(self, x, y, angle=0, size=1):
        self.x, self.y = x, y
        self.c = cos(radians(angle))*size
        self.s = sin(radians(angle))*size

    def xy(self, u, v):
        return round(3*(self.x+u*self.c-v*self.s)), round(3*(self.y+v*self.c+u*self.s))

    def line(self, color, path, width=1):
        self.draw.line([self.xy(*p) for p in path], color, max(1, round(width*3)), joint="curve")

    def plate(self, color, path, edge=0):
        self.draw.polygon([self.xy(*p) for p in path], color)
        if edge:
            self.line(_INK, path+path[:1], edge)

    def disc(self, x, y, r, color):
        a, b = self.xy(x, y)
        d = round(3*r*hypot(self.c, self.s))
        self.draw.ellipse((a-d, b-d, a+d, b+d), color)

    def spike(self, x, y, lean, length, hot=False):
        tip = (x+lean, y-length)
        self.plate("#57261c" if hot else "#302934",
                   [(x-5, y), tip, (x+5, y), (x, y+3)], 2)
        self.line(_FIRE if hot else "#a49b99", [(x-3, y-1), tip, (x, y)], 1.4)
        self.line(_GOLD if hot else _BRASS, [(x-3, y), (x, y+2), (x+3, y)], 1.3)

    def chain(self, start, end, sag):
        self.at(0, 0)
        x, y = start
        n = max(4, round(hypot(end[0]-x, end[1]-y)/5))
        for j in range(n):
            t = (j+1)/n
            a = start[0]+(end[0]-start[0])*t
            b = start[1]+(end[1]-start[1])*t+4*sag*t*(1-t)
            self.line(_INK, [(x, y), (a, b)], 5)
            self.line("#805437", [(x, y), (a, b)], 3 if j % 2 else 1.5)
            self.line(_GOLD, [(x-1, y-1), ((x+a)/2-1, (y+b)/2-1)], .85)
            x, y = a, b

    def fire(self, radius):
        for factor, color in ((1, _INK), (.85, "#881c05"), (.72, _FIRE), (.53, _GOLD), (.38, _CORE)):
            self.disc(0, 0, radius*factor, color)

    def grate(self, opened=False):
        self.plate("#4a3731", [(-18,-10), (-9,-16), (11,-14), (17,-8),
                              (16,11), (1,16), (-16,11)], 2.3)
        self.line("#c28b56", [(-16,-8), (-9,-14), (10,-12), (14,-8)], 2)
        self.fire(14)
        if opened:
            for side in (-1, 1):
                for x in (11, 14, 17):
                    self.line(_INK, [(x*side,-10), ((x+3)*side,10)], 3)
                    self.line(_BRASS, [(x*side,-9), ((x+3)*side,8)])
            self.line(_CORE, [(-6,4), (-5,-8), (0,0), (5,-10), (6,3)], 3)
        else:
            for x in (-10,-5,0,5,10):
                self.line(_INK, [(x,-12), (x,12)], 3.3)
                self.line("#92654c", [(x-1,-11), (x-1,8)], .8)
        for x in (-14,14):
            self.disc(x, 8, 1.3, _GOLD)

    def breaker(self, k):
        crown, near, far = (
            ((145,40,9), (72,65,-11), (196,76,22)),
            ((168,55,20), (77,78,-8), (205,83,21)),
            ((157,68,28), (100,57,-11), (203,85,26)),
            ((223,184,72), (87,165,-26), (139,146,23)),
        )[k]
        self.at(*crown)
        for x, length in ((-18,18), (-9,25), (1,34), (11,21), (19,14)):
            self.spike(x, 2, x*.44, length)
        for j, (x,y,a) in enumerate((near, far)):
            self.at(x, y, a, .88 if j else 1.2)
            self.grate()
            self.chain((x-18,y-5), (x+20,y+3), 17)

    def marksman(self, k):
        box, prod = (((166,59,6), (223,82,4)), ((163,38,5), (218,57,4)),
                     ((144,50,-6), (203,55,-11)), ((161,164,13), (210,189,13)))[k]
        self.at(*box)
        for y in (0,-17):
            self.plate("#85421a", [(-23,y-8), (-14,y-13), (22,y-10), (23,y+8),
                                   (-17,y+9), (-23,y+5)], 2)
            self.line(_GOLD, [(-21,y-7), (20,y-8), (20,y+6)], 1.6)
            self.line("#311a16", [(-20,y-3), (19,y-3), (19,y+4), (-20,y+4)], 3)
            for x in range(-14,18,6):
                self.line(_FIRE, [(x,y-4), (x,y+3)], 3)
                self.line(_GOLD, [(x,y-4), (x,y)], 1.5)
            for x in (-18,17):
                self.disc(x, y+5, 1.6, _GOLD)
        self.at(*prod)
        for side in (-1,1):
            for h in (17,28):
                self.plate("#762118", [(-7,h*side), (21,(h+9)*side),
                                      (6,(h-6)*side), (-5,(h-8)*side)], 2)
                self.line(_FIRE, [(-4,h*side), (19,(h+8)*side), (4,(h-5)*side)], 2)
                self.line(_GOLD, [(6,(h+3)*side), (19,(h+8)*side)], 1)

    def bomber(self, k):
        for x,y,a in (((96,107,11), (168,76,6)) if k != 3 else ((79,153,32), (168,119,63))):
            self.at(x,y,a,.94)
            self.grate(True)
        self.at(*((260,63,-4), (237,31,-32), (206,31,-21), (251,164,5))[k])
        y = -36 if k == 0 else 37 if k != 3 else -38
        self.plate("#493231", [(-39,0), (-42,y), (-28,y), (-23,0)], 2)
        self.line(_BRASS, [(-34,0), (-35,y)], 3)
        self.disc(-33,y/2,2.2,_GOLD)
        barrels = ((-13,-9),(5,-9),(-13,9),(5,9))
        for x,v in barrels:
            self.line(_INK, [(x-25,y+v+4), (x,y+v)], 19)
            self.line("#714329", [(x-25,y+v+4), (x,y+v)], 15)
            self.line("#c69765", [(x-25,y+v), (x,y+v-4)], 2)
        for u in (-33,-26):
            self.line(_INK, [(u,y-12),(u+3,y+16)],5)
            self.line(_BRASS, [(u-1,y-12),(u+2,y+16)],2)
        for x,v in barrels:
            for radius, color in ((10,_INK),(8.7,_BRASS),(7,_GOLD),(6,_INK)):
                self.disc(x,y+v,radius,color)
            self.line(_FIRE, [(x-4,y+v+3), (x,y+v+5), (x+4,y+v+2)], 1.3)

    def swooper(self, k):
        wings, collar, ball = (
            (((101,12,29,62),(234,19,251,51)), (175,62), (184,123)),
            (((98,46,36,91),(175,10,196,41)), (180,82), (205,145)),
            (((119,19,44,55),(204,53,219,75)), (183,84), (212,139)),
            (((90,94,29,143),(137,87,160,108)), (209,123), (204,167)),
        )[k]
        self.at(0,0)
        for x,y,u,v in wings:
            for offset in (0,26):
                path = []
                for j, zig in enumerate((0,5,-1,7,-2,4,0)):
                    t = j/6
                    path.append((x+(u+offset-x)*t+zig, y+(v-y)*t+zig*.4))
                for width, color in ((6,"#791508"),(4,_FIRE),(1.8,_CORE)):
                    self.line(color, path, width)
        self.layer.putalpha(ImageChops.multiply(self.layer.getchannel("A"),
                                                self.base.getchannel("A").resize(self.layer.size)))
        self.chain(collar, (ball[0], ball[1]-12), 3)
        self.at(*ball, -16)
        self.fire(16)
        for x in (-10,0,10):
            self.line(_INK, [(0,-17),(x,-7),(x,6),(0,17)], 2.5)
        for y in (-10,10):
            self.line(_INK, [(-12,y),(12,y)], 4)
            self.line(_BRASS, [(-12,y-1),(12,y-1)], 1.4)

    def marshal(self, k):
        self.at(*( (147,137,3) if k != 3 else (146,276,64) ))
        for x in (-13,13,0):
            self.spike(x,0,x*.4,47 if not x else 34,True)
        if k != 3:
            # Open the old skirt around the pole, leaving the eight-ray device above.
            mask = Image.new("L", self.layer.size, 255)
            d = ImageDraw.Draw(mask)
            for path in ([(226,134),(228,184),(206,173)], [(234,134),(269,226),(235,174)]):
                d.polygon([(x*3,y*3) for x,y in path],0)
            self.base.putalpha(ImageChops.multiply(self.base.getchannel("A"),mask.resize(self.base.size)))
        self.at(*( (230,134,0) if k != 3 else (213,299,38) ), .72 if k == 3 else 1)
        for side in (-1,1):
            x = side*25
            path = [(side*4,0),(x,-6),(x+side*8,36),(x+side*6,85),
                    (x-side*2,62),(x-side*6,71),(x-side*9,36)]
            self.plate("#722414",path,3)
            self.line(_FIRE,path[1:6],3)
            self.line(_GOLD,path[2:4],1.3)
            self.line("#381719",[(side*12,4),(x,38),(x+side*3,65)],4)
            self.line("#bc4220",[(side*16,2),(x+side*4,35),(x+side*5,61)],2)
            for h in (18,44,65):
                self.line(_FIRE,[(x+side*6,h),(x+side*11,h-7),(x+side*8,h-15)],2)

    def runner(self, k):
        brow, chest = (((247,105,14),(93,101,10)), ((247,105,14),(77,103,-17)),
                       ((239,87,6),(84,102,21)), ((239,163,16),(84,162,-16)))[k]
        self.at(*chest)
        for x in (-16,12):
            self.spike(x,-12,0,12)
            self.line(_INK, [(x,-13),(x,19)],7)
            self.line(_BRASS, [(x,-13),(x,19)],4)
            self.line(_GOLD, [(x-1,-13),(x-1,15)],1.4)
            self.disc(x,9,2,_GOLD)
        self.at(*brow)
        self.plate("#33292a",[(-7,0),(-8,-10),(-21,-23),(20,-23),(7,-11),(7,0)],2)
        self.line("#b17a47",[(-17,-20),(0,-13),(16,-20)],2)
        for x,h in ((-11,19),(9,24),(0,34)):
            self.plate(_FIRE, [(x-7,-22),(x-5,-33),(x+3,-22-h),(x+4,-34),(x+7,-22)],1.4)
            self.line(_CORE,[(x-3,-23),(x,-28),(x+1,-16-h)],3)
        self.line(_INK,[(-21,-23),(21,-23)],5)
        self.line(_GOLD,[(-19,-24),(19,-24)],1.5)


def paint(enemy, pose, image):
    forge = _Forge(image)
    fitting = {"basalt_behemoth": forge.breaker, "ruin_arbalester": forge.marksman,
               "twin_forge_wardens": forge.bomber, "ember_wyrm": forge.swooper,
               "marshal_of_ruin": forge.marshal, "ashen_tithe_rider": forge.runner}
    fitting[enemy.removeprefix("enemy_la6_")](("base","tell","strike","fall").index(pose))
    # Break up the large flat metal faces at the same scale as the field-cut stipple.
    layer = forge.layer.resize(image.size, Image.Resampling.LANCZOS)
    rng = Random(601)
    pixels = layer.load()
    for y in range(layer.height):
        for x in range(layer.width):
            r,g,b,a = pixels[x,y]
            if a > 180 and 40 < r < 245:
                wear = rng.choice((-36,-16,-8,0,6,14,32))
                pixels[x,y] = (r+wear, max(0,g+wear), max(0,b+wear), a)
    forge.base.alpha_composite(layer)
    return forge.base
