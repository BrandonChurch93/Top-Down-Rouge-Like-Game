"""Gloaming Glade recovery keys. Coordinates use the 200-unit standing cuts.

Each joint carries the current cut's paint, including its Dread equipment.
Only the small newly exposed surfaces are drawn over the repositioned pieces.
"""
from math import cos, radians, sin

from PIL import Image, ImageChops, ImageDraw, ImageFilter


_INK = '#090910'
_BONE = '#d4c59e'


class _Pose:
    def __init__(self, image):
        self.size = image.size
        self.foot = image.getchannel('A').getbbox()[3]
        self.k = 2 * max(image.size) / 200
        size = tuple(2 * n for n in image.size)
        self.source = image.convert('RGBa').resize(size, Image.Resampling.LANCZOS).convert('RGBA')
        self.page = Image.new('RGBA', size)
        self.draw = ImageDraw.Draw(self.page)

    def pts(self, points):
        return [(round(x*self.k), round(y*self.k)) for x, y in points]

    def line(self, pts, col, width, edge=0):
        if edge:
            self.line(pts, _INK, width + 2*edge)
        self.draw.line(self.pts(pts), col, max(1, round(width*self.k)), joint='curve')

    def dot(self, x, y, r, col):
        self.draw.ellipse(self.pts([(x-r, y-r), (x+r, y+r)]), col)

    def piece(self, path, pivot=(0, 0), target=None, angle=0, sx=1, sy=1):
        """Inverse map round a joint. A negative x scale turns just the head."""
        mask = Image.new('L', self.source.size)
        ImageDraw.Draw(mask).polygon(self.pts(path), 255)
        cut = self.source.copy()
        cut.putalpha(ImageChops.darker(mask, cut.getchannel('A')))
        if target is not None:
            x, y = self.pts([pivot])[0]
            u, v = self.pts([target])[0]
            c, s = cos(radians(angle)), sin(radians(angle))
            matrix = (c/sx, s/sx, x-(u*c+v*s)/sx, -s/sy, c/sy, y+(u*s-v*c)/sy)
            cut = cut.convert('RGBa').transform(cut.size, Image.Transform.AFFINE, matrix,
                                                Image.Resampling.BICUBIC).convert('RGBA')
        self.page.alpha_composite(cut)

    def finish(self):
        rim = Image.new('RGBA', self.page.size, _INK)
        rim.putalpha(self.page.getchannel('A').filter(ImageFilter.MaxFilter(5)))
        rim.alpha_composite(self.page)
        out = rim.convert('RGBa').resize(self.size, Image.Resampling.LANCZOS).convert('RGBA')
        # Do not let a tilted part or its ink change the ground contact.
        foot = self.foot
        out.paste((0, 0, 0, 0), (0, foot, self.size[0], self.size[1]))
        return out


def _boggart(p):
    # Keep both feet anchored. Cover the former chain socket with the
    # hauling hand before planting the Dread weight at its new angle.
    slab = p.source.getpixel(p.pts([(179,63)])[0])[3]
    p.piece([(44,103),(59,81),(126,91),(152,126),(141,161),(147,190),(0,190),(0,150),(35,142)])
    if not slab:
        p.piece([(5,74),(40,65),(44,107),(41,131),(30,145),(10,136)],
                (27,116),(95,148),-20,1.3,.98)
    p.piece([(0,0),(150,0),(153,90),(132,114),(81,133),(36,106),(0,74)],
            (71,95),(79,111),21,.97,.95)
    p.piece([(0,54),(44,51),(40,104),(57,137),(0,151)],
            (26,78),(62,102),-49,1.07,1.23)
    # The Dread cut has no tall slab. Plant the outer chain stone instead.
    if slab:
        p.piece([(154,0),(200,0),(200,114),(170,114),(149,94),(154,74)],
                (162,109),(139,113),161,.92,.89)
    else:
        p.piece([(78,142),(96,131),(117,139),(118,161),(99,177),(76,162)],
                (97,154),(136,154),-16,.94,1.3)
    p.piece([(123,105),(148,105),(159,113),(175,115),(169,147),(141,144)],
            (159,129),(160,126),26)
    p.piece([(140,111),(173,112),(167,144),(142,146)],
            (157,127),(119,132),-28,-1,1)


def _courtier(p):
    # Knees disappear into the feathered train. Both masks tip together,
    # and both strings on the Dread bow sag down with the bow hand.
    p.piece([(0,96),(62,85),(120,133),(120,181),(74,181),(42,190),(0,190)],
            (54,184),(56,194),0,1.07,.65)
    p.piece([(0,0),(121,0),(121,111),(77,119),(25,139),(0,135)],
            (51,99),(47,150),12,.79,.91)
    # Growing quills and the little wisp cupped beside their heads.
    for x, y in [(85,164),(92,171),(97,176)]:
        p.line([(x-16,187),(x,y)],'#af8243',1.6,.85)
        p.line([(x-5,y+2),(x,y),(x-1,y+5)],'#edc577',1.5,.8)
    p.line([(63,118),(70,139),(81,153),(88,150)],'#523635',5,1.6)
    p.line([(74,146),(80,153),(89,150)],_BONE,1.8)
    p.line([(87,148),(83,144),(86,139),(86,134)],'#679e95',5,1.3)
    p.dot(85,145,3,'#e1f7b9')


def _duchess(p):
    # Cap bowed toward the glove; sit into the outspread gills. Include the
    # tall second cap as one piece rather than clipping it at the lower brim.
    p.piece([(0,108),(74,80),(126,105),(166,119),(166,200),(0,200)],
            (79,197),(79,197),0,1.04,.57)
    p.piece([(31,0),(127,0),(117,58),(101,66),(101,96),(54,117),(22,132),(21,83)],
            (83,93),(80,143),9,.98,.93)
    p.piece([(97,68),(117,70),(128,62),(135,54),(141,60),(130,97),(100,87)],
            (103,76),(101,128),-42,.84,.84)
    # A spread glove in front of the face.
    p.line([(126,124),(116,109),(105,99)],'#593639',6,1.3)
    for i in range(4):
        p.line([(107,101),(96+4*i,92-i)],'#905049',2,1)


def _moth(p):
    # Land on the tucked legs. Swing each forewing independently, leaving
    # the two real hindwing spots visible between the stripes.
    p.piece([(42,43),(115,53),(135,84),(99,119),(81,118),(56,104),(42,93)],
            (100,76),(99,97),0,1.08,1.07)
    p.piece([(0,0),(115,14),(124,49),(94,58),(61,43)],
            (119,53),(119,74),-7,.94,.92)
    p.piece([(20,145),(58,99),(102,73),(139,72),(117,91),(88,94),(58,115)],
            (125,76),(122,98),10,1.12,.91)
    p.piece([(87,55),(120,43),(132,18),(200,22),(200,139),(128,129),(114,91)],
            (122,68),(119,89),14,.99,.91)


def _herald(p):
    # Keep the two stilt tips exactly where they stood. Tilt the armour
    # toward the slack standard, with a bend at each ferrule.
    for root, knee, tip in [((23,148),(12,168),(21,198)),((36,145),(49,161),(58,183))]:
        ankle = ((tip[0]+knee[0])*.5,(tip[1]+knee[1])*.5)
        p.line([root,knee,ankle],'#5f4741',3,1.4)
        p.line([ankle,tip],_BONE,1.6,1)
        p.line([knee,ankle],_BONE,1)
        p.dot(*knee,4,_INK)
        p.dot(*knee,2.5,'#bc9659')
    p.piece([(0,0),(92,0),(92,111),(51,112),(47,138),(24,129),(0,137),
             (0,60),(29,60),(31,32),(0,31)],
            (27,126),(24,152),9,.89,.94)
    p.piece([(0,31),(29,31),(34,64),(27,81),(0,80)],
            (20,62),(35,97),42,.94,.94)
    p.line([(39,158),(44,125),(47,93),(47,73)],'#805341',2,1)
    p.line([(44,124),(47,93),(47,73)],_BONE,.85)


def _horse(p):
    # Brace on the original legs. Leave the tail, both coffers and the
    # hanging chain untouched while rolling the horse's neck forward.
    p.piece([(0,0),(85,0),(85,26),(110,29),(130,63),(155,92),(181,133),(177,181),(0,181)])
    p.piece([(77,0),(116,0),(117,22),(100,28),(79,24)],
            (99,20),(94,29),-11,-1,1)
    p.piece([(115,43),(119,0),(200,0),(200,98),(162,113),(133,86)],
            (134,55),(131,76),37,.96,.97)
    for x, y in [(154,131),(162,134),(169,124)]:
        p.line([(156,123),(x,y),(x+2,y+5)],'#76a4a5',1.7,.9)
        p.dot(x+2,y+7,1.2,'#c4e1c9')


def paint(enemy, image):
    """Paint a standard or Dread opening without modifying the standing cut."""
    pose = _Pose(image)
    artist = {
        'enemy_la7_briar_boggart': _boggart,
        'enemy_la7_lantern_courtier': _courtier,
        'enemy_la7_spore_duchess': _duchess,
        'enemy_la7_deaths_head_moth': _moth,
        'enemy_la7_hollow_herald': _herald,
        'enemy_la7_hob_horse_thief': _horse,
    }[enemy]
    artist(pose)
    return pose.finish()
