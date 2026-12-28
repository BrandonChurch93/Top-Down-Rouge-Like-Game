"""Ashen Citadel held openings. Cut the supplied standing art, including its Dread fittings."""

from math import cos, radians, sin

from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter


class _Pose:
    """Coordinates in the same 280-wide field space as dread_la6."""

    def __init__(self, image):
        self.src = image.convert("RGBA").resize((560, round(560*image.height/image.width)), Image.Resampling.LANCZOS)
        self.out = Image.new("RGBA", self.src.size)

    def lay(self, polygon, pivot=(0, 0), target=(0, 0), angle=0, sx=1, sy=1, dim=1):
        mask = Image.new("L", self.src.size)
        ImageDraw.Draw(mask).polygon([(2*x, 2*y) for x, y in polygon], 255)
        layer = self.src.copy()
        layer.putalpha(ImageChops.multiply(mask, layer.getchannel("A")))
        if dim != 1:
            layer = ImageEnhance.Brightness(layer).enhance(dim)
        x, y = pivot
        u, v = target
        c, s = cos(radians(angle)), sin(radians(angle))
        inverse = (c/sx, s/sx, 2*(x-(c*u+s*v)/sx), -s/sy, c/sy, 2*(y+(s*u-c*v)/sy))
        part = layer.transform(self.src.size, Image.Transform.AFFINE, inverse, Image.Resampling.BICUBIC)
        edge = Image.new("RGBA", self.src.size, "#0d090b")
        edge.putalpha(part.getchannel("A").filter(ImageFilter.MaxFilter(5)))
        self.out.alpha_composite(edge)
        self.out.alpha_composite(part)

    def smoke(self, x, y, dark=False):
        ash = Image.new("RGBA", self.src.size)
        d = ImageDraw.Draw(ash)
        for i, (dx, dy, r) in enumerate([(0,0,3),(-3,-5,5),(-2,-10,4),(4,-15,5),(8,-20,6),(3,-26,3)]):
            u, v = 2*(x+dx), 2*(y+dy)
            color = (33,26,29) if dark else (204,188,166)
            d.ellipse((u-r, v-r, u+r, v+r), (*color, 205-i*22))
        self.out.alpha_composite(ash.filter(ImageFilter.GaussianBlur(2)))

    def breaker(self):
        # Fold the thigh behind the grounded shin. Turn the actual fluted shaft upright.
        self.lay([(125,233),(146,169),(173,174),(205,191),(223,288),(129,287)])
        self.lay([(4,302),(12,225),(65,169),(106,175),(82,233),(63,302)], (36,291),(36,283),25,1,.86)
        self.lay([(40,186),(82,119),(140,134),(179,168),(123,265),(95,228)], (110,157),(113,209),8,1,.77)
        self.lay([(28,96),(40,55),(66,39),(111,54),(129,1),(182,0),(244,63),
                  (221,119),(181,127),(118,100),(87,129)], (128,86),(127,150),17,1,.98)
        self.lay([(108,98),(176,123),(212,132),(239,135),(280,165),(254,209),(206,181),(108,130)],
                 (252,178),(211,266),66,.86,1)
        self.lay([(3,29),(22,1),(41,0),(50,15),(36,69),(0,72)],(28,38),(217,142),102,.91,.84)
        self.lay([(12,130),(26,81),(74,96),(97,78),(121,95),(119,124),(58,157)],
                 (45,112),(91,154),9,1.67,1.06)
        self.lay([(33,85),(36,53),(79,35),(105,61),(87,88),(63,100)],(67,72),(66,124),7,1.08,1)
        self.smoke(72,103)
        self.smoke(183,117)

    def marksman(self):
        self.lay([(6,237),(20,130),(76,97),(127,103),(160,140),(201,236)])
        self.lay([(18,55),(70,16),(95,0),(140,0),(140,73),(87,91),(54,71),(33,87)],
                 (89,63),(93,87),19)
        # Rail, box, hot tines and supporting hand drop as one rigid assembly.
        self.lay([(0,94),(21,88),(43,89),(113,69),(138,64),(143,25),(199,27),
                  (199,46),(280,41),(280,126),(204,122),(199,106),(107,112),(70,103),(0,113)],
                 (96,89),(98,137),14,.94,1)
        self.lay([(17,56),(45,45),(54,64),(50,79),(57,97),(50,108),(31,106),(22,79)],
                 (32,64),(47,82),-91,1,1.6)
        self.lay([(28,89),(45,81),(56,91),(52,107),(33,107)],(43,95),(104,69),-80,1.19,1.19)
        self.smoke(164,95)

    def twins(self):
        # Rear warden buckles under both barrel banks; keep the chimney above the shoulder.
        self.lay([(142,197),(149,94),(199,103),(243,198)])
        self.lay([(124,26),(131,0),(187,0),(212,43),(201,105),(137,125),(133,60)],
                 (160,81),(164,108),21)
        self.lay([(23,77),(15,60),(37,40),(65,33),(73,56),(56,79)],(46,59),(149,64),-12,.81,.85)
        self.lay([(175,79),(209,58),(211,14),(279,0),(280,89),(224,107),(187,112)],
                 (190,85),(183,113),71,.93,.94)
        self.smoke(187,38,True)
        self.lay([(0,218),(0,153),(50,145),(86,155),(159,167),(146,212),(69,206)],
                 (72,207),(73,207),0,1,.8)
        self.lay([(5,121),(7,45),(65,16),(134,24),(137,53),(156,82),(139,129),(49,132)],
                 (87,117),(85,166),16)
        # Swap the cross-body grip for a planted hammer under the hands.
        self.lay([(0,129),(43,125),(72,136),(133,136),(146,119),(190,113),(185,196),
                  (132,191),(132,163),(4,150)], (162,151),(145,177),84,.61,.86)
        self.lay([(12,110),(27,88),(60,107),(80,136),(71,153),(41,147)],
                 (31,110),(40,130),-44,1.28,1)
        self.smoke(112,118,True)

    def wyrm(self):
        # Let both spars fall outward. The collar and its hanging furnace meet the floor.
        self.lay([(142,67),(181,30),(267,1),(280,2),(280,102),(213,75),(178,88)],
                 (164,64),(150,107),19,.99,.83)
        self.lay([(0,123),(66,90),(139,86),(185,95),(162,133),(126,126),(128,188),(0,186)],
                 (110,109),(113,139),-8,1,.6)
        self.lay([(76,102),(121,82),(159,68),(181,60),(201,77),(203,93),(219,114),(219,139),(185,139),
                  (165,163),(98,167)], (147,94),(145,130),20,1,.85)
        self.lay([(153,74),(169,45),(200,36),(215,54),(211,65),(231,72),(234,99),(197,99)],
                 (168,74),(166,126),35,1,.94)
        self.lay([(0,4),(125,0),(153,66),(136,95),(110,76),(24,101),(0,81)],
                 (140,68),(142,111),-20,.96,.72)
        self.smoke(212,161)

    def marshal(self):
        # Douse only the hanging standard, including both tails on the split banner.
        self.lay([(171,0),(280,0),(280,221),(241,211),(246,318),(227,310),(222,231),
                  (180,217),(180,100)], (230,205),(212,237),-8,.94,.92,.51)
        self.smoke(179,94,True)
        self.smoke(216,125,True)
        self.lay([(0,420),(0,262),(55,236),(39,289),(107,298),(156,243),(208,294),(223,407),(138,398),
                  (129,418),(57,420)], (100,400),(104,402),0,1,.69)
        self.lay([(10,324),(51,267),(66,276),(63,321),(14,356)],(51,295),(61,289),15,1.27,1.4)
        self.lay([(36,244),(89,140),(112,97),(166,83),(174,172),(209,219),
                  (176,273),(105,260),(91,218),(52,227)], (131,226),(126,285),12,1,.97)
        self.lay([(98,274),(112,263),(204,287),(280,318),(280,353),(193,328),(103,297)],
                 (100,282),(76,335),-16,.97,1)
        self.lay([(52,263),(76,260),(84,268),(73,284),(46,275)], (71,270),(65,335),-17)
        self.lay([(172,210),(225,179),(244,189),(244,222),(190,244)],
                 (226,204),(211,249),11)
        self.lay([(49,208),(81,193),(96,226),(102,256),(92,283),(70,266)],
                 (75,215),(111,259),-73,1,1.57)

    def rider(self):
        # Skidding hindquarters, planted foreclaws and an over-the-shoulder turn.
        self.lay([(0,111),(74,89),(170,83),(175,190),(0,231)], (111,151),(109,149),-5)
        self.lay([(143,114),(201,90),(236,178),(280,231),(253,239),(193,239),(160,202)],
                 (191,211),(196,212),-16,1,.9)
        self.lay([(147,77),(211,87),(220,48),(279,37),(280,166),(236,177),(190,153)],
                 (180,114),(177,143),10)
        self.lay([(34,69),(38,45),(125,0),(195,0),(211,73),(171,94),(149,124),(116,77)],
                 (137,79),(142,101),-14,-.96,1)
        self.lay([(51,84),(83,67),(134,85),(123,128),(94,161),(55,153)],
                 (94,111),(88,115),-24)
        d = ImageDraw.Draw(self.out)
        for x,y in [(58,89),(49,96),(41,104),(45,120),(31,129),(25,155),(34,171)]:
            d.ellipse((2*x-8,2*y-6,2*x+8,2*y+6), "#d89332", "#170d0a", 2)
            d.line((2*x-3,2*y-2,2*x+3,2*y-2), "#ffdf92", 2)
        self.smoke(258,154)


def paint(enemy, image):
    pose = _Pose(image)
    actions = {"basalt_behemoth": pose.breaker, "ruin_arbalester": pose.marksman,
               "twin_forge_wardens": pose.twins, "ember_wyrm": pose.wyrm,
               "marshal_of_ruin": pose.marshal, "ashen_tithe_rider": pose.rider}
    actions[enemy.removeprefix("enemy_la6_")]()
    return pose.out.resize(image.size, Image.Resampling.LANCZOS)
