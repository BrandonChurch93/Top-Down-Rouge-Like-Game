"""Veteran Mire elites. Joint placements use a 200-unit long canvas edge."""

from math import cos, radians, sin

from PIL import Image, ImageDraw


_S = 3
_INK = '#100e0c'
_IVORY = '#f7edd4'
_SILVER = '#c7bdb2'
_IRON = '#443a34'


def _line(d, pts, fill, width):
    d.line([(round(x*_S), round(y*_S)) for x, y in pts], fill, round(width*_S), joint='curve')


def _shape(d, pts, fill, edge=0):
    d.polygon([(round(x*_S), round(y*_S)) for x, y in pts], fill)
    if edge:
        _line(d, pts + pts[:1], _INK, edge)


def _oval(d, x, y, rx, ry, fill):
    d.ellipse(tuple(round(n*_S) for n in (x-rx, y-ry, x+rx, y+ry)), fill)


def _barnacle(d, x, y, r, lean):
    """Limestone cups, with a flared foot, radial plates and a dark slit."""
    lip = x + lean*r
    _shape(d, [(x-r, y+.3*r), (lip-.58*r, y-r), (lip+.56*r, y-r),
               (x+r, y+.38*r), (x+.35*r, y+.91*r), (x-.57*r, y+.74*r)],
           '#8e7e68', 1.6)
    _shape(d, [(x-.92*r, y+.25*r), (lip-.55*r, y-r), (lip+.15*r, y-.8*r),
               (x+.18*r, y+.63*r), (x-.45*r, y+.6*r)], '#d0bc9c')
    for u in (-.58, -.16, .33, .65):
        _line(d, [(lip+u*.64*r, y-.76*r), (x+u*r, y+.54*r)],
              _IVORY if u < 0 else '#635341', .96)
    _oval(d, lip, y-.82*r, .71*r, .48*r, _INK)
    _oval(d, lip, y-.84*r, .61*r, .39*r, _IVORY)
    _oval(d, lip+.04*r, y-.8*r, .39*r, .25*r, '#413227')
    _line(d, [(lip-.26*r, y-.75*r), (lip+.16*r, y-.92*r)], _INK, .9)


def _colony(d, x, y, scale, side):
    for dx, dy, r, tilt in ((-15,3,6,-.6), (-10,-6,8,-.45), (1,-9,9,.12),
                           (13,-2,7,.46), (13,9,5,.44), (-5,3,10,-.2),
                           (6,5,8,.28), (-14,12,4,-.4), (-4,14,5,.16),
                           (7,16,3,.3)):
        _barnacle(d, x+dx*scale*side, y+dy*scale, r*scale, tilt*side)


def _troll(image, index, layer):
    # The far shoulder is partly hidden by the jaw, so keep its colony compact.
    near, far = (
        ((78, 39), (155, 70)),
        ((84, 48), (165, 90)),
        ((95, 49), (171, 96)),
        ((109, 101), (156, 109)),
    )[index]
    out = image.copy()
    px = out.load()
    unit = 200 / max(image.size)
    for y in range(out.height):
        for x in range(out.width):
            r, g, b, a = px[x, y]
            if not a or max(r, g, b) < 30:
                continue
            if g > b*1.55 and g >= r*.91:
                # Retain the acid sac and brighten the dangling drool.
                px[x, y] = (min(255, r+16), min(255, g+26), b, a)
            elif r > g*1.4 and g > b*1.25:
                continue  # leave rivets and rusty belt hardware alone
            else:
                v = (r*3 + g*6 + b)//10
                shade = 9 + v*v//355
                if x*unit > 110 and y*unit < 70 and index != 3:
                    shade = (shade+v)//2
                px[x, y] = (shade+3, shade+2, shade, a)
    d = ImageDraw.Draw(layer)
    _colony(d, *far, .64, -1)
    _colony(d, *near, 1.18, 1)
    return out


def _bell(d, x, y, angle):
    c, s = cos(radians(angle)), sin(radians(angle))

    def path(*points):
        return [(x+dx*c-dy*s, y+dy*c+dx*s) for dx, dy in points]

    _line(d, path((0,-15), (0,10)), _INK, 3.8)
    _line(d, path((0,-15), (0,-7)), '#b09868', 1.4)
    _oval(d, *path((0,11))[0], 2.4, 2.7, _INK)
    _oval(d, *path((0,10))[0], 1.6, 1.6, '#c6a15c')
    _shape(d, path((-11,8), (-8,2), (-6,-7), (-3,-10), (3,-10),
                   (6,-7), (8,2), (11,8), (1,10)), _IRON, 1.8)
    _shape(d, path((-9,6), (-6,1), (-5,-6), (-2,-9), (3,-8),
                   (4,-2), (7,5)), '#968980')
    _shape(d, path((-7,5), (-4,-6), (-2,-8), (1,-7), (0,5)), _SILVER)
    _line(d, path((-6,3), (-3,-6), (0,-8)), _IVORY, 1.3)
    for h, span in ((-4,6), (5,9)):
        _line(d, path((-span,h), (0,h-1), (span,h)), _INK, 2.2)
        _line(d, path((-span,h-.6), (0,h-1.6), (span,h-.6)), _SILVER, 1)
    _line(d, path((-9,8), (0,7), (9,8)), '#201a18', 2)
    _line(d, path((-8,8), (-2,7)), _IVORY, .75)


def _witch(image, index, layer):
    # The original swinging bell is the outside one. After the fall the beam
    # lands diagonally beside the raft, with the bells lying on their sides.
    beam, bells, original = (
        ([(86,12), (111,9), (142,11), (154,15)], ((92,33,-9), (120,30,5)), (155,40)),
        ([(89,12), (121,8), (144,11), (153,15)], ((96,35,-3), (123,32,-8)), (151,41)),
        ([(79,10), (112,6), (139,9), (149,14)], ((84,29,12), (111,26,9)), (154,35)),
        ([(124,111), (139,135), (151,161), (150,175)], ((143,108,76), (157,136,62)), (140,182)),
    )[index]
    out = image.copy()
    px = out.load()
    unit = 200/max(image.size)
    for row in range(out.height):
        for col in range(out.width):
            r, g, b, a = px[col, row]
            if not a:
                continue
            x, y = col*unit, row*unit
            v = (3*r + 6*g + b)//10
            if v < 24:
                continue
            if ((x-original[0])/18)**2 + ((y-original[1])/20)**2 < 1:
                silver = min(237, v*3//2)
                px[col, row] = (silver+8, silver, silver-7, a)
            elif ((index != 3 and x < 114 and 58 < y < 172) or
                  (index == 3 and y < 154 and x < 113)):
                if g > b*1.36 and r > b*1.55 and g > 67:
                    bone = min(237, v*3//2)
                    px[col, row] = (bone+12, bone+6, bone-14, a)
                elif b >= r*.78 and b > g*.73:
                    shade = 8 + v*v//410
                    px[col, row] = (shade, shade+2, shade+5, a)
    d = ImageDraw.Draw(layer)
    _line(d, beam, _INK, 6)
    _line(d, beam, '#694a30', 3.5)
    _line(d, [(x,y-1) for x,y in beam], '#c8a574', .9)
    for x, y in beam[1:3]:
        for shift in (-2, 0, 2):
            _line(d, [(x+shift-1,y-3), (x+shift+1,y+3)], _INK, 1.9)
            _line(d, [(x+shift-1,y-3), (x+shift+1,y+2)], '#b59965', .85)
    for j, (x, y, angle) in enumerate(bells):
        s, c = sin(radians(angle)), cos(radians(angle))
        hook = (x+14*s, y-14*c)
        join = beam[j] if index == 3 else (hook[0], beam[j][1])
        _line(d, [join, hook, (x+9*s, y-9*c)], _INK, 3.8)
        _line(d, [join, hook], '#c8a574', 1.1)
        _bell(d, x, y, angle)
    return out


def paint(enemy: str, pose: str, image: Image.Image) -> Image.Image:
    index = ('base', 'tell', 'strike', 'fall').index(pose)
    scale = 200*_S/max(image.size)
    layer = Image.new('RGBA', tuple(round(n*scale) for n in image.size))
    if enemy == 'enemy_la3_bile_belly_troll':
        out = _troll(image, index, layer)
    elif enemy == 'enemy_la3_coven_mire_witch':
        out = _witch(image, index, layer)
    else:
        return image.copy()
    return Image.alpha_composite(out, layer.resize(image.size, Image.Resampling.LANCZOS))
