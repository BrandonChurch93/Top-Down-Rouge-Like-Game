"""Dread equipment, in a 200-unit local grid per Scorched Wastes boss."""

from math import cos, pi, sin
from random import Random

from PIL import Image, ImageDraw


def paint(enemy, pose, image):
    index = ("base", "tell", "strike", "fall").index(pose)
    fallen = index == 3
    kind = enemy.removeprefix("enemy_la4_")
    size = image.size
    rng = Random(4200 + index)
    body = image.resize((400, 400), Image.Resampling.LANCZOS)
    gear = Image.new("RGBA", body.size)
    draw = ImageDraw.Draw(gear)
    ink, bronze, gold, light = "#130e15", "#87431a", "#eda52c", "#fff0a1"

    def points(vertices):
        return [(round(x*2), round(y*2)) for x, y in vertices]

    def line(vertices, color, weight=1):
        draw.line(points(vertices), color, round(2*weight), joint="curve")

    def plate(vertices, color, edge=ink, weight=1.5):
        draw.polygon(points(vertices), color)
        line(vertices + vertices[:1], edge, weight)

    def oval(x, y, rx, ry, color):
        draw.ellipse(points([(x-rx, y-ry), (x+rx, y+ry)]), color)

    def disc(x, y, radius, lit=True):
        for n in range(10):
            a = n*pi/5
            ray = [(x+cos(a+t)*radius*d, y+sin(a+t)*radius*d*1.17)
                   for t, d in ((-.26,.71), (0,1.32), (.26,.71))]
            plate(ray, gold, weight=1)
        for r, c in ((1,ink),(.89,bronze),(.79,light),(.70,gold),(.58,bronze),
                     (.45,"#ffc128" if lit else "#c37920"),(.24,light if lit else gold)):
            oval(x,y,r*radius,1.18*r*radius,c)
        for n in range(10):
            a = n*pi/5
            oval(x+.65*radius*cos(a),y+.76*radius*sin(a),.65,.8,light)

    def fire(x, y, width, height):
        for k,c in ((1,ink),(.87,"#d74a0c"),(.63,"#ff9c0c"),(.37,light)):
            draw.polygon(points([(x+width*u*k,y-height*v*k) for u,v in
                         [(-.76,0),(-1,.47),(-.46,.35),(-.15,1),(.24,.52),
                          (.68,.72),(.94,.26),(.62,0)]]),c)

    if kind == "giant_dune_scorpion":
        pix = body.load()
        for y in range(400):
            for x in range(400):
                r,g,b,a = pix[x,y]
                if not a or (r > g*2 and b > g):
                    continue
                if r > 182 and g > 120 and r > b*1.4:
                    pix[x,y] = (255, min(235,g+24),85,a)
                else:
                    pix[x,y] = (int(.53*r),int(.63*g),int(.81*b),a)
        x,y = [(60,70),(60,70),(60,84),(65,78)][index]
        fire(x,y-2,14,29 if not fallen else 12)
        plate([(x-20,y-5),(x+20,y-5),(x+12,y+7),(x+4,y+10),
               (x+3,y+17),(x-4,y+17),(x-6,y+10),(x-13,y+7)],"#373440")
        line([(x-17,y-2),(x+17,y-2)],gold,2)
        for dx in (-10,-4,3,10):
            line([(x+dx,y),(x+dx*.64,y+6)],"#aea89a",1.5)
    elif kind == "jackal_sun_archer":
        x,y = [(171,63),(167,95),(180,74),(132,169)][index]
        for sign in (-1,1):
            horn = [(0,0),(11,16),(14,31),(-5,48),(-11,60),
                    (-13,48),(6,29),(5,18)]
            def bow(u,v):
                if fallen:
                    return x+sign*v*.81,y-u*1.35
                return x+u-sign*(6 if index==1 else 0), y+sign*v
            plate([bow(u,v) for u,v in horn],bronze)
            line([bow(u,v) for u,v in [(4,8),(11,29),(-8,47),(-11,54)]],gold,2)
            line([bow(10,26),bow(10,32),bow(-5,46)],light)
        disc(x,y,12)
    elif kind == "great_roc":
        x,y = [(143,83),(145,83),(147,96),(135,132)][index]
        for n in range(9):
            angle = -2.96+n*.245
            length = (36+13*sin(n*pi/8))*(.8 if fallen else 1)
            blade = [(x+cos(angle+t)*length*d,y+sin(angle+t)*length*d*1.35)
                     for t,d in ((0,0),(-.14,.58),(0,1),(.128,.67))]
            plate(blade, "#ef8c16")
            line([blade[0],blade[2]],light,1.5)
            line([blade[0],blade[-1]],bronze)
        disc(x,y,5)
        pix = body.load()
        for x,y in [(76,163),(132 if index==2 else 114,155)] if not fallen else [(88,169),(121,160)]:
            for j in range(2*y-33,2*y+34):
                for k in range(2*x-24,2*x+25):
                    r,g,b,a = pix[k,j]
                    if r > b*1.85 and r > 62:
                        pix[k,j] = (min(255,r+98),max(24,int(g*.58)),b//2,a)
    elif kind == "sand_khan_of_the_jackals":
        x,y = [(172,25),(157,25),(168,34),(162,174)][index]
        for shift in (-4,4):
            bar = [(x-24,y+shift+8),(x,y+shift),(x+23,y+shift+8)]
            line(bar,ink,5)
            line(bar,gold,2)
        for side in (-1,1):
            disc(x+side*21,y+9,8,False)
        disc(x,y,13)
        x,y = [(111,52),(111,52),(122,61),(137,126)][index]
        plate([(x-11,y-11),(x+2,y+1),(x+18,y+7),(x+4,y+12),(x-7,y+6)],bronze)
        line([(x-9,y-8),(x+1,y+5),(x+14,y+8)],light,2)
        line([(x-7,y+2),(x+4,y+10)],gold,2)
    elif kind == "gold_thief_on_a_sand_strider":
        # Bring the rider forward to leave floor beneath the low tow chain.
        rider = body.resize((302,354),Image.Resampling.LANCZOS)
        body = Image.new("RGBA", gear.size)
        body.alpha_composite(rider,(98,46))
        x,y = [(101,78),(105,94),(106,94),(113,129)][index]
        plate([(x-9,y-9),(x+9,y-5),(x+6,y+14),(x-8,y+11)],"#205455")
        line([(x-9,y-7),(x+7,y-3),(x+4,y+11)],gold,2)
        disc(x,y+2,5,False)
        y = (184,184,181,186)[index]
        for path in ([(36,y-6),(61,y-10),(84,y-29)],[(7,y),(40,y),(48,y-6)]):
            line(path,ink,6)
            line(path,bronze,3.5)
            line(path,light,1)
        plate([(5,y-4),(5,y-35),(11,y-45),(32,y-45),(40,y-36),(40,y-4)],bronze)
        for v in (-38,-30,-25,-9):
            line([(6,y+v),(39,y+v)],ink,5)
            line([(6,y+v),(39,y+v)],gold,3)
            line([(7,y+v-1),(37,y+v-1)],light)
        for u in (10,33):
            line([(u,y-40),(u,y-6)],ink,6)
            line([(u,y-40),(u,y-6)],gold,3)
        disc(22,y-22,7)
    elif kind == "cinder_dung_roller":
        # Carry over granular basalt from the sphere, not the round rim.
        cx,cy = [(45,47),(52,44),(53,60),(38,136)][index]
        stone = body.crop((2*cx-48,2*cy-55,2*cx+48,2*cy+55))
        # Remove the old sphere on its seam with the beetle's folded legs.
        outline = [[(0,128),(31,85),(55,75),(73,43),(103,23)],
                   [(0,129),(38,93),(61,73),(95,53),(105,24)],
                   [(0,116),(37,82),(66,68),(99,35),(98,0)],
                   [(0,198),(62,196),(46,160),(64,131),(54,74)]][index]
        ImageDraw.Draw(body).polygon(points([(0,0)]+outline+[(outline[-1][0],0)]),0)
        beetle = body.resize((275,334),Image.Resampling.LANCZOS)
        px = beetle.load()
        for j in range(334):
            for k in range(275):
                r,g,b,a = px[k,j]
                if r > 202 and g > 122 and b < 145:
                    px[k,j] = (255,min(255,g+37),min(255,b+69),a)
        body = Image.new("RGBA", gear.size)
        x,y = (53,106) if not fallen else (52,112)
        for u,v in [(-30,-59),(4,-67),(32,-53)]:
            fire(x+u,y+v,10,30)
        wall = [(-50,-40),(-32,-65),(9,-77),(39,-58),(50,-28),
                (33,22),(13,60),(-6,73),(-32,59),(-50,32)]
        ring = [(x+u,y+v) for u,v in wall]
        plate(ring,"#472834",weight=4)
        cracks = []
        for n,p in enumerate(ring):
            q = ring[(n+1)%len(ring)]
            mid = (x+rng.randint(-19,19),y+rng.randint(-31,31))
            plate([p,q,mid],rng.choice(["#312332","#563331","#261c26","#482f31"]))
            vein = [p,((p[0]+mid[0])/2+6,(p[1]+mid[1])/2-7),mid]
            cracks.append(vein)
        texture = stone.resize((208,310),Image.Resampling.BICUBIC)
        mask = Image.new("L",gear.size)
        ImageDraw.Draw(mask).polygon(points(ring),150)
        gear.paste(texture,(2*x-104,2*y-155),mask.crop((2*x-104,2*y-155,2*x+104,2*y+155)))
        for vein in cracks:
            line(vein,"#bc3910",5)
            line(vein,"#ff8912",3)
            line(vein,light)
        for _ in range(360):
            u,v = rng.uniform(-41,41),rng.uniform(-58,58)
            if (u/47)**2+(v/69)**2 < 1:
                line([(x+u,y+v),(x+u+1,y+v-2)],rng.choice([ink,bronze,"#78605c"]),.5)
        gear.alpha_composite(beetle,(125,66))
    else:
        return image.copy()

    body.alpha_composite(gear)
    return body.resize(size, Image.Resampling.LANCZOS)
