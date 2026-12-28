"""Blighted Mire openings, cut from each variant's own standing painting."""

from math import cos, radians, sin

from PIL import Image, ImageDraw, ImageFilter


def _cut(image, path):
    mask = Image.new('L', image.size)
    ImageDraw.Draw(mask).polygon(path, 255)
    return Image.composite(image, Image.new('RGBA', image.size), mask)


def _without(image, *paths):
    out = image.copy()
    for path in paths:
        ImageDraw.Draw(out).polygon(path, (0, 0, 0, 0))
    return out


def _over(base, *layers):
    for layer in layers:
        base.alpha_composite(layer)
    return base


def _ink(image):
    border = Image.new('RGBA', image.size, '#100d0c')
    border.putalpha(image.getchannel('A').filter(ImageFilter.MaxFilter(3)))
    return _over(border, image)


def _move(image, joint, target, angle=0, sx=1, sy=1):
    """Rotate about a painted joint, scaling in local coordinates."""
    c, s = cos(radians(angle)), sin(radians(angle))
    x, y = target
    transform = (c/sx, s/sx, joint[0] - (x*c+y*s)/sx,
                 -s/sy, c/sy, joint[1] + (x*s-y*c)/sy)
    return image.transform(image.size, Image.Transform.AFFINE, transform,
                           Image.Resampling.BICUBIC)


def _colossus(im):
    legs = _cut(im, [(0,238),(63,206),(106,135),(176,165),(195,204),
                     (202,242),(276,292),(273,320),(0,320)])
    bell = [(180,98),(200,88),(281,110),(281,250),(210,245),(199,163)]
    arm = [(0,45),(111,45),(115,63),(97,88),(83,155),(83,209),(0,213)]
    trunk = _cut(im, [(78,0),(217,0),(198,94),(178,112),(185,171),
                      (147,194),(83,159),(88,88)])
    # Roll the bell mouth into the mud and brace the other wrist on the knee.
    return _over(legs, _move(_ink(_cut(im, bell)), (199,121),(202,196),9,1,1.02),
                 _move(trunk,(138,140),(144,195),12,1,.92),
                 _move(_ink(_cut(im, arm)),(94,50),(119,106),-10,1,.85))


def _hydra(im):
    coil = _cut(im, [(0,78),(84,77),(130,104),(181,139),(229,149),
                     (229,206),(0,206)])
    bed = _move(coil,(0,189),(0,192),0,1.15,.57)
    # Let the necks cross, high frills behind low jaws. Each mouth keeps
    # its painted gape and the Dread's pale throat follows the same cut.
    heads = [
        ([(84,8),(165,5),(166,62),(137,71),(175,99),(128,123),(78,66)],
         (119,62),(82,120),16),
        ([(183,0),(258,0),(256,61),(205,63),(220,129),(185,122),(164,64)],
         (192,59),(151,110),19),
        ([(203,81),(225,55),(320,44),(320,107),(268,109),(235,86)],
         (238,78),(221,123),11),
        ([(159,166),(213,127),(234,101),(311,103),(311,161),(261,143),(229,161)],
         (224,143),(214,159),7),
        ([(172,179),(214,155),(243,143),(296,169),(295,206),(219,205)],
         (234,171),(231,180),-6),
        ([(102,119),(136,91),(182,83),(201,107),(190,164),(147,184),(106,163)],
         (141,137),(127,152),10),
    ]
    for path, joint, target, angle in heads:
        bed.alpha_composite(_move(_ink(_cut(im, path)), joint, target, angle, 1, .86))
    return bed


def _ferryman(im):
    boots = _cut(im, [(0,232),(111,203),(196,277),(196,320),(0,320)])
    upper = _cut(im, [(0,0),(157,0),(161,113),(176,128),(169,145),
                      (154,153),(155,182),(146,196),(133,200),(114,230),
                      (82,249),(53,242),(0,267)])
    # Bow the knees under the loaded rack while the pole's foot stays put.
    coat = _move(upper,(98,183),(93,220),7,.94,.91)
    # Only keep the two grips on the lowered sleeves. Stretch the clean
    # wood above the upper hand to replace its old position on the pole.
    lower = _cut(im, [(139,212),(146,212),(107,320),(90,320)])
    upper = _cut(im, [(182,56),(195,65),(176,118),(162,118)])
    pole = _over(lower, _move(upper,(189,68),(189,68),0,3,3))
    pole = _cut(pole, [(184,59),(195,64),(105,320),(91,320)])
    return _over(boots, coat, pole)


def _queen(im):
    legs = [(95,130),(157,77),(191,76),(240,111),(237,206),(89,206)]
    beak = [(208,70),(227,70),(320,106),(320,121),(222,88),(208,86)]
    wings = _without(im, legs, beak)
    out = Image.new('RGBA', im.size)
    ImageDraw.Draw(out).ellipse((66,159,260,195), (18,12,11,125))
    # Splay the near and far tarsi away from the abdomen. Reuse the
    # segmented front leg; a straight stroke would lose its joint rings.
    foot = _cut(im, [(180,87),(191,87),(205,127),(154,206),(142,206),
                     (146,184),(187,125)])
    for x, y, angle, reach in [(166,128,-23,.67),(177,128,-37,.82),(190,126,-49,.96)]:
        out.alpha_composite(_move(foot,(185,88),(x,y),angle,-.82,reach))
    return _over(out, _move(_cut(im,legs),(176,83),(173,130),0,1.35,.59),
                 _move(wings,(176,76),(173,124),5,.95,.86),
                 _move(_cut(im,beak),(212,77),(206,128),17,1,.98))


def _captain(im):
    hook = [(76,158),(186,136),(224,117),(224,48),(295,48),
            (295,191),(177,191),(170,150),(77,172)]
    lamp = [(163,51),(177,0),(226,0),(224,99),(181,114),(160,90)]
    body = _without(im, lamp)
    boots = _cut(body, [(0,213),(56,188),(161,191),(218,270),(218,320),(0,320)])
    chest = _cut(body, [(16,0),(162,0),(159,105),(146,132),(140,158),
                        (122,174),(104,211),(58,227),(16,205)])
    # Plant the crook, not the old horizontal shaft. Dread cages are
    # mounted on the crook, the ordinary lantern hangs from the free hand.
    cage = [(191,44),(223,40),(223,95),(188,95)]
    arm = _without(_cut(im, lamp), cage)
    trailing = _move(arm,(169,61),(172,124),119)
    if im.getpixel((207,70))[3]:
        trailing.alpha_composite(_move(_cut(im,cage),(207,48),(199,175),-12))
    # Fill the old shaft's path with the coat just below it.
    seam = [(78,157),(146,142),(146,157),(78,174)]
    lining = _cut(_move(chest,(90,180),(90,163)),seam)
    chest = _over(_without(chest,seam), lining)
    return _over(boots, trailing, _move(chest,(63,164),(78,189),21,1,.93),
                 _move(_cut(im,hook),(76,165),(91,193),42,.86,.83))


def _smuggler(im):
    hood = [(84,0),(224,0),(231,71),(176,67),(162,84),(109,106),(72,99)]
    frog = _without(im, hood)
    # Fan the toes out at touchdown, but keep the rear cargo on the saddle.
    toes = _cut(im, [(0,179),(121,212),(165,202),(320,200),(320,292),(0,292)])
    body = _move(frog,(158,210),(158,218),0,.98,.90)
    rider = _move(_ink(_cut(im,hood)),(139,91),(138,113),29)
    box = _cut(body, [(189,93),(244,94),(244,126),(195,146)])
    return _over(_move(toes,(161,281),(159,281),0,1,.88), body, rider, box)


_POSES = {
    'drowned_colossus': _colossus,
    'fen_hydra_spawn': _hydra,
    'marsh_gas_ferryman': _ferryman,
    'bloodfen_mosquito_queen': _queen,
    'drowned_bell_captain': _captain,
    'toadback_smuggler': _smuggler,
}


def paint(enemy: str, image: Image.Image) -> Image.Image:
    pose = _POSES.get(enemy.removeprefix('enemy_la3_'))
    source = image.convert('RGBA')
    if pose is None:
        return source
    scale = 320 / max(source.size)
    size = tuple(round(d * scale) for d in source.size)
    canvas = source.resize(size, Image.Resampling.LANCZOS)
    return _ink(pose(canvas)).resize(source.size, Image.Resampling.LANCZOS)
