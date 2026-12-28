"""Turnback Lance and Solar Cross, anchored to the LA4 packed poses."""

from math import cos, pi, sin

from PIL import Image, ImageDraw


def paint(enemy, pose, image):
    frame = ("base", "tell", "strike", "fall").index(pose)
    guard = enemy == "enemy_la4_obsidian_scarab_guard"
    if not guard and enemy != "enemy_la4_sun_priestess":
        return image.copy()
    width, height = (320, 171) if guard else (252, 320)
    out = image.copy()
    pixels = out.load()
    for j in range(out.height):
        y = j * height / out.height
        for i in range(out.width):
            r, g, b, a = pixels[i, j]
            if not a or r < 15:
                continue
            x = i * width / out.width
            if guard:
                if b > r and b >= g:
                    pixels[i, j] = (r//2, g//2, int(.66*b), a)
                elif x > (185, 177, 209, 177)[frame] and r > 116 and r > b:
                    pixels[i, j] = (min(255,r+38), min(255,g+34), min(255,b+24), a)
            elif b > r and b > g:
                value = (r+g+b)//3
                pixels[i, j] = (value//2, value//2, int(.61*value), a)
            elif r > 135 and r > g > b and g > r*.62 and y > 118:
                pixels[i, j] = (min(255,r+24), min(250,g+44), min(228,b+69), a)

    detail = Image.new("RGBA", (width*3, height*3))
    draw = ImageDraw.Draw(detail)
    ink, slate, ivory, gold = "#0b0912", "#343546", "#fff4d4", "#edb850"

    def path(vertices, color, weight):
        draw.line([(round(x*3),round(y*3)) for x,y in vertices],
                  color, round(weight*3), joint="curve")

    def facet(vertices, color, border=0):
        draw.polygon([(round(x*3),round(y*3)) for x,y in vertices], color)
        if border:
            path(vertices+vertices[:1], ink, border)

    if guard:
        # The root seats behind the nearest shoulder, not on the moving legs.
        x,y = [(59,44),(57,39),(68,52),(78,81)][frame]
        tip = [(2,4),(2,14),(2,35),(18,33)][frame]
        a = (x-18,y+17)
        b = (x+14,y-11)
        facet([tip,(x-16,y-19),b,(x+13,y+8),a], slate, 3)
        facet([tip,(x-2,y+1),a], ink)
        facet([tip,(x-17,y-17),b,(x-2,y-4)], "#906032")
        path([tip,(x-19,y-16),(x+9,y-11)], gold, 2.4)
        path([(tip[0]+6,tip[1]+3),(x-5,y+1)], ivory, 2)
        for k in (0, 8, 16):
            ridge = [(x-30+k,y+6),(x-23+k,y-6),(x-14+k,y-13)]
            path(ridge, ink, 6)
            path(ridge, gold, 3.5)
            path(ridge, ivory, 1.3)
        # Incised temple eye and descending chevrons follow the shell.
        x,y = [(99,36),(98,34),(128,54),(106,68)][frame]
        for glyph in [[(-20,2),(-2,-11),(17,-6),(0,6),(-20,2)],
                      [(-12,10),(0,15),(17,3)], [(-3,-3),(1,0)]]:
            stroke = [(x+dx,y+dy) for dx,dy in glyph]
            path(stroke, ink, 5.5)
            path(stroke, ivory, 2.7)
    else:
        # Excise the old ring and its rays while retaining the streaming cloth.
        clear = ImageDraw.Draw(out)
        if frame == 3:
            polygon = [(183,258),(242,249),(252,320),(196,320),(198,302),(173,291)]
            x,y = 228,282
            shaft = [(166,287),(202,280),(x,y)]
        else:
            polygon = [(48,0),(190,0),(190,70),(140,86),(94,75),(48,73)]
            if frame == 2:
                polygon = [(38,0),(190,0),(190,88),(129,91),(86,82),(38,80)]
            x,y = [(115,25),(105,25),(96,31)][frame]
            shaft = [((103 if frame == 2 else 114),154),(x+2,85),(x,y)]
        clear.polygon([(round(u*out.width/width),round(v*out.height/height))
                       for u,v in polygon], (0,0,0,0))
        path(shaft, ink, 8)
        path(shaft, slate, 5)
        path([(u-1,v) for u,v in shaft], ivory, 1.6)
        if frame != 3:
            # A bound ferrule catches the cut ends of the trailing ribbons.
            y0 = (76,76,84)[frame]
            facet([(x-19,y0+4),(x-4,y0-9),(x+6,y0-8),(x+16,y0+8),
                   (x+2,y0+15)], slate, 2)
            for dy in (-6,0,6):
                path([(x-6,y0+dy),(x+2,y0+dy+2),(x+7,y0+dy)],gold,2)
        for n in range(4):
            angle = n*pi/2
            def point(u,v):
                return x+u*cos(angle)-v*sin(angle), y+u*sin(angle)+v*cos(angle)
            facet([point(0,-7),point(13,-5),point(21,0),point(13,5),
                   point(0,7)], slate, 2.5)
            facet([point(3,-4),point(13,-3),point(19,0),point(3,1)], ivory)
            path([point(10,3),point(15,1)],gold,1)
        for radius, color in [(9,ink),(7,gold),(5,"#a05923"),(3,ivory)]:
            draw.ellipse(((x-radius)*3,(y-radius)*3,(x+radius)*3,(y+radius)*3),color)
    out.alpha_composite(detail.resize(out.size, Image.Resampling.LANCZOS))
    return out
