"""Dread bosses of the Blighted Mire. Pose coordinates use a 200-unit long edge."""

from math import cos, pi, radians, sin

from PIL import Image, ImageDraw


_INK = '#100d0c'
_GOLD = '#d8b472'
_BRASS = '#936135'
_GREEN = '#9feb65'
_S = 3


class _Brush:
    """Local joint coordinates, drawn at high resolution over the packed painting."""

    def __init__(self, layer, x=0, y=0, angle=0, scale=1):
        self.d = ImageDraw.Draw(layer)
        self.x, self.y = x, y
        self.a = cos(radians(angle)) * scale
        self.b = sin(radians(angle)) * scale
        self.scale = scale

    def point(self, x, y):
        return (round(_S * (self.x + x*self.a - y*self.b)),
                round(_S * (self.y + x*self.b + y*self.a)))

    def line(self, path, color, width):
        self.d.line([self.point(*p) for p in path], fill=color, joint='curve',
                    width=max(1, round(_S * width * self.scale)))

    def poly(self, path, fill, width=1.4):
        self.d.polygon([self.point(*p) for p in path], fill=fill)
        if width:
            self.line(path + [path[0]], _INK, width)

    def spot(self, x, y, r, fill):
        u, v = self.point(x, y)
        t = round(_S * r * self.scale)
        self.d.ellipse((u-t, v-t, u+t, v+t), fill)

    def bar(self, path, width=3):
        self.line(path, _INK, width+2)
        self.line(path, _BRASS, width)
        self.line([(x-.35, y-.5) for x, y in path], _GOLD, .8)


def _lantern(b):
    b.poly([(-7,-7), (-4,-11), (4,-11), (7,-7), (8,5), (5,10),
            (-5,10), (-8,5)], '#385033', 2.2)
    b.poly([(-6,-6), (4,-7), (6,5), (0,8), (-6,5)], '#76b547', 0)
    b.poly([(-3,5), (-4,-1), (-1,1), (2,-6), (5,1), (3,5)], '#e9ff9f', 0)
    b.spot(0, 3, 2, '#ffffdf')
    for side in (-1, 1):
        b.line([(4*side,-8), (5*side,1), (4*side,9)], '#271e12', 1.6)
    for y in (-8, 8):
        b.bar([(-8,y), (0,y+.8), (8,y)], 1.8)
    b.line([(-7,1), (7,1)], '#2c3015', 1.3)
    b.spot(0, -11, 2.7, _INK)
    b.spot(-.4, -11.5, 1.4, _GOLD)


def _colossus(layer, pose):
    # The split runs from the stem to the open bell lip, even when inverted.
    x, y, angle = ((140,91,-29), (128,49,-132), (131,145,-11), (141,133,-37))[pose]
    b = _Brush(layer, x, y, angle)
    fault = [(-3,-23), (-5,-13), (1,-8), (-4,-2), (4,6), (-1,12), (3,22)]
    b.line(fault, _INK, 7)
    b.line(fault, '#447634', 5)
    b.line(fault, '#abef65', 3)
    b.line(fault[2:6], '#f4ffc0', 1)
    for path in ([(-3,-2),(-11,2),(-13,8)], [(3,6),(9,4),(12,-3)]):
        b.line(path, _INK, 3)
        b.line(path, _GREEN, 1.5)
    b.poly([(-2,21), (-6,15), (-7,22), (-4,29), (2,32), (6,27),
            (8,19), (4,22), (3,15)], '#70b838')
    b.poly([(-3,22), (0,26), (3,20), (4,26), (1,30), (-2,28)], '#ebff93', 0)


def _hydra(image):
    # Follow the actual painted frills. Mouths stay dark pink and each exposed
    # yellow chin grows into the throat instead of a fixed screen-space decal.
    out = image.copy()
    pixels = out.load()
    for y in range(image.height):
        for x in range(image.width):
            r, g, b, a = pixels[x, y]
            lum = (3*r + 6*g + b) // 10
            if not a or lum < 24 or (r > g*1.3 and b > g*.84):
                continue
            if r > g*1.33 and r > b+36 and x > image.width*.27:
                v = min(255, 58 + lum*3//2)
                rgb = (v, v-7, v-26)
            elif g > b+34 and g > .78*r and r > 91 and x > image.width*.32:
                v = min(255, lum*3//2)
                rgb = (v, v*81//100, v//5)
            else:
                v = (lum*lum)//380
                rgb = (v+9, v+13, v+17)
            pixels[x, y] = (*rgb, a)
    return out


def _ferryman(layer, pose):
    x, y, angle, scale = ((40,45,10,1), (40,45,10,1), (45,48,9,1),
                          (42,147,-64,.83))[pose]
    b = _Brush(layer, x, y, angle, scale)
    b.poly([(-18,35), (-18,-29), (-13,-38), (0,-42), (13,-38),
            (18,-29), (18,35), (8,40), (-10,40)], '#27271d', 2.6)
    for row, y in enumerate((-30, -6, 17)):
        for x in (-8, 8):
            b.poly([(x-3,y), (x+3,y), (x+3,y+4), (x+6,y+7), (x+6,y+17),
                    (x+2,y+20), (x-6,y+18), (x-6,y+7), (x-3,y+4)], '#3e742d')
            b.bar([(x-4,y), (x+4,y)], 1.8)
            b.poly([(x-4,y+9), (x+4,y+7), (x+5,y+16), (x-3,y+17)],
                   '#a7d24f' if row != 1 else '#d1ed67', 0)
            b.line([(x-3,y+6), (x-3,y+12)], '#f3ffba', 1.6)
            b.spot(x+2, y+14, 1.4, '#f6ffb1')
    for x in (-17, 0, 17):
        b.bar([(x,36), (x,-31), (x*.65,-37), (0,-39)], 2)
    for y in (-31,-8,15,36):
        b.bar([(-20,y), (0,y+2), (20,y)], 2.7)
        for x in (-16,16):
            b.spot(x, y+1, 1.6, _INK)
            b.spot(x-.4, y+.4, .8, _GOLD)


def _queen(image, pose, behind):
    # Copy the veined membrane shapes behind the thorax, never replace the
    # original pair. The folded death key rests the new pair against the floor.
    left, right, belly = (
        ((99,54, 6,100), (143,55, 195,94), (64,68,20,9,-30)),
        ((98,59, 5,50), (133,60, 186,99), (56,70,21,9,-15)),
        ((98,61, 18,121), (133,73, 185,123), (49,28,19,9,19)),
        ((97,87, 21,121), (113,85, 45,52), (68,102,12,4,0)),
    )[pose]
    for x, y, tip_x, tip_y in (left, right):
        dx, dy = tip_x-x, tip_y-y
        length = (dx*dx+dy*dy)**.5
        def wing(t, w):
            return x+t*dx-w*dy/length, y+t*dy+w*dx/length
        edge = [(0,0), (.44,-7), (.75,-10), (.92,-8), (1,-3), (.87,-2),
                (.95,2), (.84,5), (.73,2), (.75,7), (.56,8), (.27,4)]
        b = _Brush(behind)
        b.poly([wing(*p) for p in edge], '#978b83', 2)
        b.poly([wing(*p) for p in ((.15,0),(.6,-5),(.92,-5),(.69,2),(.41,4))],
               '#cfc2b3', 0)
        b.line([wing(.03,0), wing(.53,-1), wing(.94,-4)], '#493930', 1.4)
        for t in (.35,.50,.65,.78):
            b.line([wing(t-.16,-1), wing(t,1), wing(t+.05,5)], '#5a493c', .95)
            b.line([wing(t-.11,-1), wing(t,-7)], '#6b5648', .85)
    cx, cy, rx, ry, angle = belly
    out = image.copy()
    pixels = out.load()
    scale = 200 / max(image.size)
    u, v = cos(radians(angle)), sin(radians(angle))
    for y in range(out.height):
        for x in range(out.width):
            dx, dy = x*scale-cx, y*scale-cy
            intensity = 1 - ((dx*u+dy*v)/rx)**2 - ((dy*u-dx*v)/ry)**2
            r, g, b, a = pixels[x,y]
            if intensity > 0 and a and r > 14:
                pixels[x,y] = (min(255, r+int(147*intensity)),
                               min(255, g+int(58*intensity)), b, a)
    return out


def _captain(image, layer, pose):
    # Move the existing lamp off the bare hand. All three cages hang on iron.
    old, root, lights = (
        ((129,43), (146,82), ((154,51),(130,81),(157,106))),
        ((125,61), (140,123), ((154,96),(127,121),(142,151))),
        ((122,86), (141,91), ((157,67),(133,103),(158,126))),
        ((129,154), (143,165), ((110,173),(134,186),(158,164))),
    )[pose]
    out = image.copy()
    scale = 200/max(out.size)
    pixels = out.load()
    for y in range(out.height):
        for x in range(out.width):
            dx, dy = x*scale-old[0], y*scale-old[1]
            if (dx/13)**2 + (dy/16)**2 < 1:
                r, g, b, a = pixels[x,y]
                if pose == 0 or (pose == 1 and dy > -5):
                    pixels[x,y] = (0,0,0,0)
                elif g > b and g > r*.7:
                    pixels[x,y] = (r//2, g//3, b//3, a)
    b = _Brush(layer)
    for x, y in lights:
        b.bar([root, (x-3,y-14), (x,y-11)], 2)
        _lantern(_Brush(layer, x, y, 0, .88 if pose == 3 else 1))
    return out


def _smuggler(layer, pose):
    x, y, angle, lx, ly = ((53,98,-10,139,61), (49,114,-5,135,75),
                          (47,80,12,143,56), (71,93,25,149,62))[pose]
    b = _Brush(layer, x, y, angle, .95)
    b.poly([(-29,-13), (-21,-23), (17,-24), (29,-16), (29,17), (-18,22),
            (-30,16)], '#513826', 2.5)
    b.poly([(-28,-14), (-20,-21), (17,-22), (27,-15), (-18,-9)], '#977047')
    for y0 in (-7, 3, 13):
        b.line([(-26,y0), (-16,y0+4), (26,y0-2)], '#241a14', 2.1)
        b.line([(-16,y0+5), (24,y0)], '#ae8254', .95)
    for x0 in (-16, 20):
        b.line([(x0,-10), (x0,16)], '#181b1a', 6)
        b.line([(x0-1,-10), (x0-1,16)], '#828779', 1.6)
    b.bar([(-29,-9), (-17,-4), (29,-10)], 2.5)
    b.poly([(-4,-8),(6,-9),(6,1),(1,5),(-4,2)], _GOLD)
    b.spot(1,-3,1.9,_INK)
    for j in range(12):
        xx, yy = -26+j*5, -13+13*sin(j*pi/11)
        b.line([(xx-3,yy), (xx+3,yy)], _INK, 5)
        b.line([(xx-2,yy-1), (xx+2,yy-1)], '#b2b29d', 1.6)
    for xx, yy, r in [(-23,6,4),(-18,11,3),(-22,14,2),(13,-18,4),
                      (19,-16,3),(22,10,4),(15,13,3),(8,12,2)]:
        b.spot(xx,yy,r+1,_INK)
        b.spot(xx,yy,r,'#bcab83')
        b.spot(xx-.8,yy-.8,r*.53,'#483624')
        b.spot(xx-1,yy-r+.4,.8,'#f6efd8')
    _Brush(layer).bar([(lx-11,ly+17),(lx-9,ly-12),(lx,ly-10)], 2)
    _lantern(_Brush(layer,lx,ly,0,.81))


def paint(enemy: str, pose: str, image: Image.Image) -> Image.Image:
    index = ('base', 'tell', 'strike', 'fall').index(pose)
    actor = enemy.removeprefix('enemy_la3_')
    if actor == 'fen_hydra_spawn':
        return _hydra(image)
    scale = 200*_S/max(image.size)
    layer = Image.new('RGBA', tuple(round(n*scale) for n in image.size))
    if actor == 'bloodfen_mosquito_queen':
        shell = _queen(image, index, layer)
        return Image.alpha_composite(layer.resize(image.size, Image.Resampling.LANCZOS), shell)
    if actor == 'drowned_bell_captain':
        image = _captain(image, layer, index)
    elif actor == 'marsh_gas_ferryman':
        _ferryman(layer, index)
    elif actor == 'drowned_colossus':
        _colossus(layer, index)
    elif actor == 'toadback_smuggler':
        _smuggler(layer, index)
    else:
        return image.copy()
    return Image.alpha_composite(image, layer.resize(image.size, Image.Resampling.LANCZOS))
