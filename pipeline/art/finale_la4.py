"""Pharaoh of Dust, K1–K6. Coordinates use the EN phase III field cut."""

from math import cos, pi, sin
from pathlib import Path
from random import Random

from PIL import Image, ImageDraw, ImageFilter


_CUT = (Path(__file__).resolve().parents[2] / "assets-src" / "field-la4" /
        "chiefs" / "enemy_la4_pharaoh_of_dust_phase3.png")
_SAND = ("#29191b", "#522f21", "#8f5129", "#bf783b", "#e4a552", "#ffda91", "#fff1ca")


def _edge(layer, radius=2):
    ink = Image.new("RGBA", layer.size, "#130f17")
    ink.putalpha(layer.getchannel("A").filter(ImageFilter.MaxFilter(2*radius+1)))
    ink.alpha_composite(layer)
    return ink


def _place(canvas, part, x, y, angle):
    tile = part.rotate(angle, Image.Resampling.BICUBIC, expand=True)
    canvas.alpha_composite(tile, (x-tile.width//2, y-tile.height//2))


def _drift(canvas, rng, x, y, width, depth):
    """Flattened, scalloped sand shelf over the sunken ends."""
    draw = ImageDraw.Draw(canvas)
    for row in range(depth):
        t = row/depth
        span = width * (1-(2*t-1)**2)**.5
        shade = 2 if t < .25 else 4 if t < .62 else 3 if t < .86 else 0
        for u in range(int(-span), int(span)+1):
            tone = max(0, min(6, shade+rng.choice((-1, 0, 0, 0, 1))))
            v = int(y-depth+row + 2*sin(u/15) + 1.4*cos(u/7))
            draw.point((x+u, v), _SAND[tone])
    for _ in range(width):
        u = x+rng.randint(-width, width)
        v = y-rng.randrange(depth)
        draw.ellipse((u-2,v-1,u+3,v+2), rng.choice(_SAND[:4]))
        draw.line((u-1,v-1,u+2,v-1), rng.choice(_SAND[4:]))


def _curtain(canvas, rng, direction, low):
    dust = Image.new("RGBA", canvas.size)
    draw = ImageDraw.Draw(dust)
    for _ in range(340):
        lane = rng.uniform(-1, 1)
        shade = int(3 + 1.6*sin(11*lane) + lane)
        start = rng.uniform(.05,.42) if low else rng.uniform(0,.25)
        finish = rng.uniform(.82,1.06)
        previous = None
        for step in range(76):
            t = start+(finish-start)*step/75
            x = 242+direction*(113-249*t+21*sin(6*t)) + lane*(34+24*t)
            y = 455-(1-t)*(142 if low else 341) + 15*sin(lane*4 + t*6)
            point = (int(x), int(y))
            tone = max(0, min(6, shade+rng.randrange(-1,3)))
            if previous and rng.random() > (.49 if low else .13):
                draw.line((previous, point), _SAND[tone], rng.randrange(2,5))
            if rng.random() < .045:
                u = x+rng.gauss(0,33)
                v = y+rng.gauss(0,16)
                if 5 < u < 451 and v < 496:
                    draw.ellipse((u-2,v-2,u+2,v+2), _SAND[tone])
            previous = point
    canvas.alpha_composite(_edge(dust, 1))


def _print(canvas, rng):
    # Wind cuts through the dune: a dark basin, lit bevel and hollow tines.
    draw = ImageDraw.Draw(canvas)
    shape = [(-96,-40),(-49,-16),(-60,-59),(-20,-29),(0,-79),
             (20,-29),(60,-59),(49,-16),(96,-40),(66,26),
             (42,34),(-42,34),(-66,26)]
    for scale, dy, color in ((1.06,4,5),(1.03,0,0),(.92,2,1),(.77,5,3),(.71,8,4)):
        draw.polygon([(239+x*scale,444+y*scale*.79+dy) for x,y in shape], _SAND[color])
    draw.arc((177,447,301,476), 9,171, _SAND[0], width=6)
    draw.arc((177,452,301,481), 9,171, _SAND[5], width=3)
    for _ in range(2400):
        x, y = rng.randrange(133,343), rng.randrange(384,486)
        shade = canvas.getpixel((x,y))
        if shade[3]:
            light = rng.uniform(.66,1.25)
            draw.line((x,y,x+rng.randrange(4),y),
                      tuple(min(255,int(c*light)) for c in shade[:3]))


def paint(i: int) -> Image.Image:
    rng = Random(4493+i)
    with Image.open(_CUT) as source:
        body = source.convert("RGBA")
    canvas = Image.new("RGBA", body.size)
    left = body.crop((42,51,183,101))
    right = body.crop((303,53,424,98))
    brush = ImageDraw.Draw(body)
    brush.polygon([(0,30),(185,30),(185,91),(159,118),(0,118)], 0)
    brush.polygon([(301,33),(456,33),(456,116),(317,116),(301,85)], 0)
    if i == 5:
        _drift(canvas, rng, 236, 508, 183, 132)
        _print(canvas, rng)
        return canvas

    if i >= 1:
        _drift(canvas, rng, 225, 503, 193, 32+8*i)
    if i < 3:
        if i == 2:
            crown = body.crop((193,0,298,98))
            ImageDraw.Draw(crown).polygon([(0,57),(67,98),(0,98)], 0)
            brush.polygon([(191,0),(301,0),(299,58),(272,95),(192,56)], 0)
            _place(body, _edge(crown), 291, 83, -54)
            body = body.rotate(-8, Image.Resampling.BICUBIC, center=(246,225))
        canvas.alpha_composite(body, (0,(0,53,111)[i]))
    else:
        _curtain(canvas, rng, 1, i == 4)
        _curtain(canvas, rng, -1, i == 4)
        if i == 3:
            crown = body.crop((195,0,295,91))
            _place(canvas, crown, 233, 175, -83)
        else:
            _drift(canvas, rng, 240, 489, 138, 55)

    _place(canvas, left, 79, (257,408,422,431,443)[i],
           (-14,54,48,39,29)[i])
    _place(canvas, right, (385,383,385,388,380)[i], (211,262,302,350,440)[i],
           (9,16,24,27,-14)[i])
    if i:
        _drift(canvas, rng, 86, 493, 75, 37)
        _drift(canvas, rng, 243, 507, 104, 19+5*i)
    if i == 4:
        _drift(canvas, rng, 379, 488, 68, 35)
    return canvas
