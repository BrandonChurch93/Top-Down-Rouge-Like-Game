"""Level-six Citadel elites. Pose anchors use a common 280-unit cut width."""

from math import cos, pi, sin
from random import Random

from PIL import Image, ImageDraw, ImageFilter


_INK = "#0d0c10"
_BONE = "#fff1cf"
_IRON = "#414049"
_FIRE = "#ff750d"


def _materials(image, champion, key):
    """Retain the field cut's ink, eyes and orb colours under the new metalwork."""
    result = image.copy()
    px = result.load()
    inside = image.getchannel("A").filter(ImageFilter.MinFilter(5)).load()
    scale = 280 / image.width
    for row in range(image.height):
        y = row*scale
        for col in range(image.width):
            r, g, b, a = px[col, row]
            if a < 128 or max(r,g,b) < 36:
                continue
            x = col*scale
            value = (r+2*g+b)//4
            if champion:
                visor = ((156,39),(161,49),(179,43),(207,112))[key]
                if r > 172 and r-g > 65 and r-b > 90:
                    if abs(x-visor[0]) > 17 or abs(y-visor[1]) > 17:
                        px[col,row] = (255, min(255, g+141), min(245,b+138), a)
                    continue
                plume = b >= g-12 and value > 107
                trim = inside[col,row] < 98 and x < 94 and value > 52
                if plume or trim:
                    v = min(255, value+80)
                    px[col,row] = (v,v-5,v-17,a)
                    continue
            else:
                if r > 1.45*g and b > g:
                    continue
                crown = (129 < x < 158 and y < 53) if key != 3 else (162 < x < 219 and 116 < y < 155)
                mace = (x < 53 and y < 55) if key != 3 else (x < 84 and y > 177)
                if crown or mace:
                    v = min(255, int(value*1.45+15))
                    px[col,row] = (v,v-4,v-20,a) if crown else (v-9,v-5,v,a)
                    continue
                if r-b > 53 and value > 71:
                    continue
            # Retain sharp specular highlights on the mirror plate and jet cloth.
            v = min(245, int(value*.45 + max(0,value-100)*1.25))
            px[col,row] = (v, v, v+4, a)
    return result


def _halo(layer, fallen):
    draw = ImageDraw.Draw(layer)
    cx, cy = (180,138) if fallen else (144,44)

    def point(angle, radius):
        return round(3*(cx+radius*cos(angle))), round(3*(cy+radius*sin(angle)))

    for i in range(12):
        a = i*pi/6
        tip = point(a, 43 if i%2 == 0 else 38)
        left, right = point(a-.125,28), point(a+.125,28)
        draw.line([point(a,12),point(a,32)], _INK, 14)
        draw.line([point(a,12),point(a,32)], "#c58b56", 5)
        draw.polygon([left,tip,right], _IRON)
        draw.line([left,tip,right], _INK, 6)
        draw.line([left,tip], _BONE, 3)
    for radius, width, color in ((29,9,_INK),(29,6,"#73503b"),(31,1.5,"#dda963"),
                                  (28,2,_INK),(26,1,"#ffe1a3")):
        draw.ellipse([point(5*pi/4,radius*2**.5),point(pi/4,radius*2**.5)],
                     outline=color,width=round(3*width))
    for i in range(12):
        x,y = point(i*pi/6,28)
        draw.ellipse((x-6,y-6,x+6,y+6),_INK)
        draw.ellipse((x-4,y-5,x+3,y+2),_BONE)


def _chimneys(layer, key):
    # Bolt to the back, not the moving sword arms. The fallen pair leans with the plate.
    roots = (((80,67,-37),(109,55,-22)), ((87,64,-40),(115,56,-19)),
             ((93,61,-42),(120,53,-23)), ((97,83,-43),(128,86,-31)))[key]
    smoke = Image.new("RGBA",layer.size)
    haze = ImageDraw.Draw(smoke)
    draw = ImageDraw.Draw(layer)
    rng = Random(606+key)
    for j,(x,y,bend) in enumerate(roots):
        tip = 12+j*4 if key != 3 else 35+j*7

        def p(dx,t):
            return round(3*(x+dx+bend*(2*t-t*t))), round(3*(y+(tip-y)*t))

        for _ in range(28):
            u = rng.uniform(0,1)
            a = (x+bend-29*u+rng.uniform(-5,5))*3
            b = (tip-1-u*6+rng.uniform(-3,3))*3
            r = rng.uniform(5,15)
            haze.ellipse((a-r,b-r,a+r,b+r),(29,24,25,round(210-130*u)))
        path = [p(-12,0),p(-12,.38),p(-9,.72),p(-10,1),p(9,1),
                p(8,.72),p(10,.39),p(12,0)]
        draw.polygon(path, _IRON)
        draw.line(path+[path[0]],_INK,8,joint="curve")
        draw.line([p(-8,.09),p(-8,.4),p(-6,.71),p(-7,.97)],"#ad9380",5)
        draw.line([p(7,.1),p(5,.44),p(4,.92)],"#1c1619",12)
        for t in (.08,.72,.96):
            draw.line([p(-12,t),p(0,t-.04),p(12,t)],_INK,17)
            draw.line([p(-11,t),p(0,t-.04),p(11,t)],"#95603e",9)
            draw.line([p(-10,t+.02),p(-2,t-.01)],_BONE,3)
        for _ in range(60):
            u, t = rng.uniform(-7,7),rng.uniform(.13,.91)
            draw.line([p(u,t),p(u+1,t+.026)],rng.choice(("#836447","#1b1313","#090811")),3)
        side = 1 if j else -1
        fracture = [p(-1,.17),p(4*side,.33),p(-3*side,.42),p(3*side,.58),p(-2,.68)]
        draw.line(fracture,"#701703",15)
        draw.line(fracture,_FIRE,9)
        draw.line(fracture,"#ffda6f",3)
        draw.line([fracture[2],p(-7*side,.49),p(-6*side,.56)],_FIRE,4)
        draw.line([fracture[1],p(8*side,.29)],_FIRE,4)
        for t in (.09,.73):
            for u in (-8,8):
                a,b = p(u,t)
                draw.ellipse((a-6,b-6,a+6,b+6),_INK)
                draw.ellipse((a-4,b-5,a+2,b+1),_BONE)
        a,b = p(0,1)
        draw.ellipse((a-34,b-10,a+34,b+9),_INK)
        draw.ellipse((a-24,b-5,a+24,b+4),_FIRE)
    smoke = smoke.filter(ImageFilter.GaussianBlur(4))
    smoke.alpha_composite(layer)
    return smoke


def paint(enemy, pose, image):
    key = ("base","tell","strike","fall").index(pose)
    champion = enemy == "enemy_la6_dread_champion"
    if not champion and enemy != "enemy_la6_brimstone_warlock":
        raise ValueError(enemy)
    body = _materials(image, champion, key)
    layer = Image.new("RGBA",(840,round(840*image.height/image.width)))
    if champion:
        if key != 3:
            # The plume touches the frame ceiling. Settle the stance onto the same soles.
            height = int(image.height*.85)
            settled = Image.new("RGBA", image.size)
            settled.alpha_composite(body.resize((image.width,height),Image.Resampling.LANCZOS),
                                    (0,image.height-height))
            body = settled
        layer = _chimneys(layer,key)
        body.alpha_composite(layer.resize(image.size,Image.Resampling.LANCZOS))
        return body
    _halo(layer,key == 3)
    result = layer.resize(image.size,Image.Resampling.LANCZOS)
    result.alpha_composite(body)
    return result
