"""Scorched Wastes opening keys. Joint positions use the Dread painter's 200-unit grid."""
from PIL import Image, ImageDraw, ImageFilter


def _curve(x, keys):
    for (a, lo), (b, hi) in zip(keys, keys[1:]):
        if x <= b:
            return lo + (hi - lo) * max(0, (x - a) / (b - a))
    return keys[-1][1]


def _bend(source, joints):
    # Inverse map the costume with its joints, not a separate recoloured overlay.
    # Share the corner samples so there are no cracks at a mesh boundary.
    def corner(i, j):
        x, y = i * 4, j * 4
        dx, dy = joints(x, y)
        return (2 * (x - dx), 2 * (y - dy))

    pts = [[corner(i, j) for i in range(51)] for j in range(51)]
    cells = []
    for j in range(50):
        for i in range(50):
            quad = pts[j][i] + pts[j+1][i] + pts[j+1][i+1] + pts[j][i+1]
            cells.append(((8*i, 8*j, 8*i+8, 8*j+8), quad))
    return source.transform(source.size, Image.Transform.MESH, cells, Image.Resampling.BICUBIC)


def paint(enemy, image):
    kind = enemy.removeprefix("enemy_la4_")
    body = image.convert("RGBA").resize((400, 400), Image.Resampling.LANCZOS)
    ink = "#130e15"
    detail = Image.new("RGBA", body.size)
    draw = ImageDraw.Draw(detail)

    def stroke(path, colour, width):
        coords = [(round(x*2), round(y*2)) for x, y in path]
        draw.line(coords, ink, round(2*width)+4, joint="curve")
        draw.line(coords, colour, round(2*width), joint="curve")

    if kind == "giant_dune_scorpion":
        # Peel the raised stinger off behind the watchtower. Fold it back along
        # the sand behind the splayed legs, leaving the Dread brazier upright.
        mask = Image.new("L", body.size)
        cut = [(0,0),(127,0),(127,74),(86,74),(76,46),(50,39),
               (39,49),(38,64),(35,83),(26,100),(0,101)]
        ImageDraw.Draw(mask).polygon([(x*2, y*2) for x, y in cut], 255)
        tail = Image.new("RGBA", body.size)
        tail.paste(body, mask=mask)
        body.paste((0,0,0,0), mask=mask)
        tail = tail.crop((0,0,254,202)).transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        tail = tail.resize((204,160), Image.Resampling.BICUBIC)
        back = Image.new("RGBA", body.size)
        back.alpha_composite(tail, (-17, 249))

        def slump(x, y):
            spread = _curve(x, [(0,12),(65,15),(100,-6),(150,-3),(200,0)])
            weight = _curve(x, [(0,27),(70,33),(115,24),(155,34),(200,30)])
            return spread, weight * _curve(y, [(137,1),(167,.65),(200,0)])

        back.alpha_composite(_bend(body, slump))
        body = back
    elif kind == "jackal_sun_archer":
        # The bow lowers as a unit, planting its lower horn. The rear knee
        # folds to the sand, with the other foot still braced in front.
        def kneel(x, y):
            bow = _curve(x, [(141,0),(151,1)])
            fall = _curve(x, [(0,29),(66,41),(99,47),(134,65),(165,75)])
            fold = _curve(y, [(135,1),(168,.70),(183,.24),(200,0)])
            hip = _curve(x, [(0,0),(37,17),(52,17),(90,0),(125,3),(155,0)])
            bend = hip * _curve(y, [(108,0),(169,1)])
            return bend, fall * ((1-bow)*fold + bow*_curve(y, [(142,1),(200,.74)]))

        body = _bend(body, kneel)
        # Fresh fire arrows drawn down across the quiver hand.
        for d in (0, 6):
            stroke([(60,77+d),(81,100+d),(113,122+d)], "#ab7947", 1.5)
            stroke([(60,77+d),(65,82+d)], "#e19739", 3)
    elif kind == "cinder_dung_roller":
        # The Dread basalt shield reaches almost to the ground already.
        shield = body.getpixel((40,330))[3] > 100
        def settle(x, y):
            ball = _curve(x, [(60,1),(104,0)])
            abdomen = _curve(x, [(70,31),(118,38),(140,23),(182,33)])
            fall = (13 if shield else 53)*ball + abdomen*(1-ball)
            fold = _curve(y, [(140,1),(170,.74),(200,0)])
            return -10 * (1-ball) * fold, fall * fold

        body = _bend(body, settle)
        # A few broken curls from the open vents; not the bright attack fuse.
        for x, y in ((116, 99 if shield else 72), (129, 101 if shield else 75)):
            stroke([(x,y),(x+3,y-9),(x-4,y-18),(x-2,y-24)], "#695044", 3)
            stroke([(x-2,y-24),(x+1,y-29)], "#90796a", 1.5)
    elif kind == "great_roc":
        # Wing tips drag below the elbows, on both sides of the dipped head.
        # Keep the talons and their broken column at the original anchor.
        def mantle(x, y):
            droop = _curve(x, [(0,128),(36,112),(62,77),(88,39),
                               (112,26),(158,39),(184,58),(200,80)])
            support = _curve(x, [(30,0),(73,1),(116,1),(161,0)])
            feet = _curve(y, [(114,0),(152,.78),(181,1)])
            return 0, min(droop * (1-support*feet), (200-y)*2)

        body = _bend(body, mantle)
    elif kind == "sand_khan_of_the_jackals":
        # Lean into the fixed standard. The curved sword drops point first
        # across the shins while the rear paw and forward heel stay planted.
        def lean(x, y):
            staff = _curve(x, [(127,0),(154,1)])
            bow = _curve(x, [(0,12),(64,21),(108,32),(132,41),(150,33)])
            foot = _curve(y, [(124,1),(153,.83),(177,.25),(190,0)])
            sword = _curve(x, [(60,0),(99,1),(119,1),(144,0)]) * _curve(y, [(130,0),(180,1)])
            planted = _curve(y, [(180,1),(196,0)])
            return (1-staff) * foot * 9, (1-staff) * bow * foot + (staff * 17 + sword * 26)*planted

        body = _bend(body, lean)
    elif kind == "gold_thief_on_a_sand_strider":
        # The towed Dread chest occupies the rear quarter. Settle the saddle
        # and frill together without dragging that chest through the ground.
        chest = body.getpixel((40,330))[3] > 100
        def skid(x, y):
            front = _curve(x, [(106,0),(156,1)])
            lean = _curve(y, [(0,-18),(53,-12),(98,0),(161,14)])
            contact = _curve(y, [(140,1),(173,.67),(200,0)])
            load = _curve(x, [(40,0),(82,1)]) if chest else 1
            neck = _curve(y, [(0,1),(81,1),(130,.76),(166,.88),(200,0)])
            return lean*contact*load, ((24 if chest else 31)*(1-front)+54*front)*neck*load

        body = _bend(body, skid)
        mouth = 136 if chest else 128
        stroke([(190,mouth),(194,mouth+6),(192,mouth+12),(187,mouth+14)], "#c47669", 2)
    else:
        return image.convert("RGBA")

    body.alpha_composite(detail)
    outline = Image.new("RGBA", body.size, ink)
    outline.putalpha(body.getchannel("A").filter(ImageFilter.MaxFilter(3)))
    outline.alpha_composite(body)
    return outline.resize(image.size, Image.Resampling.LANCZOS)
