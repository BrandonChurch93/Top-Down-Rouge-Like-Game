"""Individual EN26 wardens from the packed plate. Coordinates are in dread_la6's 280-wide space."""

from math import cos, radians, sin

from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter


# The rear warden has no visible left greave or pauldron in the shared illustration.
# Borrow the matching plate from the foreground suit, never its helm or weapon.
_LEGS = [(0,216),(0,164),(31,148),(61,139),(121,152),(137,157),(138,191),(153,199),(151,215)]
_CHEST = [(44,119),(55,77),(78,70),(130,73),(143,93),(119,128),(112,140),(65,136)]
_SHOULDER = [(6,92),(17,59),(31,44),(61,32),(77,43),(85,73),(55,88),(40,112),(15,113)]
_HORNS = [(67,38),(73,19),(81,30),(101,33),(123,30),(132,20),(138,42),(131,56),
          (148,75),(126,86),(112,98),(79,83)]
_ARM = [(8,88),(32,77),(58,85),(66,121),(79,131),(76,150),(50,154),(25,130),(9,114)]
_ELBOW = [(119,105),(134,87),(151,87),(162,107),(157,117),(144,123),(139,129),(119,124)]
_HAMMER = [(2,125),(33,131),(44,120),(63,120),(79,134),(114,138),(135,128),
           (144,130),(148,117),(171,112),(190,131),(183,185),(158,191),
           (136,178),(138,157),(123,161),(112,151),(71,149),(68,157),(47,154),(41,148),(2,146)]
_STACK = [(107,30),(130,16),(141,16),(142,0),(174,0),(175,15),(193,19),
          (210,46),(188,56),(167,59),(151,58),(133,41)]
_CANNON = [(164,95),(178,91),(189,61),(207,51),(221,49),(215,8),(279,0),
           (280,86),(241,94),(225,111),(199,116),(172,108)]


class _Suit:
    def __init__(self, image):
        self.src = image.convert("RGBA").resize((560,432), Image.Resampling.LANCZOS)
        self.out = Image.new("RGBA", self.src.size)

    def lay(self, path, pivot, at, angle=0, sx=1, sy=1, light=1):
        mask = Image.new("L", self.src.size)
        ImageDraw.Draw(mask).polygon([(2*x,2*y) for x,y in path],255)
        part = self.src.copy()
        part.putalpha(ImageChops.multiply(mask, self.src.getchannel("A")))
        if light != 1:
            part = ImageEnhance.Brightness(part).enhance(light)
        c,s = cos(radians(angle)),sin(radians(angle))
        x,y = pivot
        u,v = at
        matrix = (c/sx,s/sx,2*(x-(c*u+s*v)/sx),-s/sy,c/sy,2*(y+(s*u-c*v)/sy))
        part = part.transform(self.src.size, Image.Transform.AFFINE, matrix, Image.Resampling.BICUBIC)
        ink = Image.new("RGBA", self.src.size, "#0b080a")
        ink.putalpha(part.getchannel("A").filter(ImageFilter.MaxFilter(5)))
        self.out.alpha_composite(ink)
        self.out.alpha_composite(part)

    def body(self, hammer, pose):
        # The stance stays registered to the same point even during the shared bar's fall.
        low = pose == "open"
        down = pose == "fall"
        tilt,drop = {"base":(0,0),"tell":(-11,1),"strike":(13,9),"open":(23,42),"fall":(68,56)}[pose]
        self.lay(_LEGS,(75,212),(133,209),0,1,.49 if down else .76 if low else 1)
        self.lay([(45,111),(77,119),(100,121),(123,114),(119,140),(65,134)],
                 (88,127),(141,145+drop*.55),0,1.24,1.62)
        self.lay(_CHEST,(96,110),(149,110+drop),tilt,1.17,1)
        self.lay(_SHOULDER,(50,68),(107,73+drop),tilt)
        if hammer:
            self.lay(_ELBOW,(141,106),(196,104+drop),tilt)
            self.lay(_HORNS,(105,68),(158+tilt*.54,68+drop),tilt,light=.72 if low else 1)
        else:
            # Carry the gorget with the tipped chimney, across the rear suit's occluded neck.
            self.lay([(74,77),(91,78),(121,81),(125,91),(98,97),(72,89)],
                     (98,87),(153+tilt*.33,79+drop),tilt,1.33,2)
            self.lay(_STACK,(163,50),(157+tilt*.42,68+drop),tilt)

    def hammer(self, pose):
        # Pivot the steel bar and both gripping hands together; plant the block on its side.
        x,y,angle,sx,sy = {
            "base":(119,137,0,1,1), "tell":(113,114,-31,1,.94),
            "strike":(137,127,18,1,1),"open":(184,131,84,.62,.9),
            "fall":(142,183,-8,.88,.72),
        }[pose]
        if pose == "open":
            self.lay(_ARM,(40,106),(131,138),-66,1,1.44)
        else:
            self.lay(_ARM,(56,135),(x,y),angle*.45)
        self.lay(_HAMMER,(58,137),(x,y),angle,sx,sy)

    def cannon(self, pose):
        # The rear drum on the Dread gun belongs to the barrel group, not the chimney.
        x,y,angle = {
            "base":(175,121,0),"tell":(166,133,-32),"strike":(156,124,-5),
            "open":(166,140,59),"fall":(147,179,19),
        }[pose]
        self.lay(_ARM,(40,106),(101,109+{"open":39,"fall":57}.get(pose,0)),-20)
        self.lay(_CANNON,(183,99),(x,y),angle,.94,.8 if pose == "open" else .96)
        if pose == "open":
            ash = Image.new("RGBA", self.out.size)
            d = ImageDraw.Draw(ash)
            for u,v,r in [(201,69,4),(197,64,6),(199,56,7),(207,49,8),(203,40,5)]:
                d.ellipse((2*(u-r),2*(v-r),2*(u+r),2*(v+r)),(35,29,31,190))
            self.out.alpha_composite(ash.filter(ImageFilter.GaussianBlur(4)))


def paint(enemy, role, pose, image):
    if enemy != "enemy_la6_twin_forge_wardens" or role not in ("hammer","cannon"):
        raise ValueError((enemy,role))
    suit = _Suit(image)
    suit.body(role == "hammer", pose)
    (suit.hammer if role == "hammer" else suit.cannon)(pose)
    return suit.out.resize(image.size, Image.Resampling.LANCZOS)
