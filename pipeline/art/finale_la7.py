"""The Gloaming Queen, AT89-2 K1–K6. Source art: EN35-3 field cut."""
from math import sin
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter


_QUEEN = (Path(__file__).resolve().parents[2] / 'assets-src' / 'field-la7'
          / 'chiefs' / 'enemy_la7_the_gloaming_queen_phase3.png')
_INK = '#06111b'


def _mask(size, path):
    m = Image.new('L', size)
    ImageDraw.Draw(m).polygon(path, 255)
    return m


def _part(src, path):
    p = src.copy()
    p.putalpha(ImageChops.darker(p.getchannel('A'), _mask(src.size, path)))
    return p


def _ink(src, amount=255):
    p = Image.new('RGBA', src.size, _INK)
    rim = src.getchannel('A').filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(.6))
    p.putalpha(rim.point(lambda v: v*amount//255))
    p.alpha_composite(src)
    return p


def _lay(dst, part, pivot, target, angle, size=1):
    # Rotate only the detached limb, allowing room for its outer end to swing.
    side = max(part.size)*2
    field = Image.new('RGBA', (side, side))
    center = side//2
    field.alpha_composite(part, (center-pivot[0], center-pivot[1]))
    field = field.convert('RGBa').rotate(angle, Image.Resampling.BICUBIC)
    if size != 1:
        side = 2*round(center*size)
        center = side//2
        field = field.resize((side, side), Image.Resampling.LANCZOS)
    dst.alpha_composite(field.convert('RGBA'), (target[0]-center, target[1]-center))


def _veil(dst, x, y, length, rise, phase, width):
    layer = Image.new('RGBA', dst.size)
    d = ImageDraw.Draw(layer)
    def curve(k):
        points = []
        for j in range(91):
            t = j/90
            ribbon = sin(t*3.14159)*width
            points.append((x+length*t, y-rise*t + ribbon*(k + .75*sin(9*t+phase))))
        return points
    d.polygon(curve(-.5)+curve(.5)[::-1], (54, 84, 98, 107))
    for offset, shade, weight in [
        (-.48,(178, 216, 201, 166),2), (-.31,(87, 150, 150, 125),4),
        (.1,(11, 22, 45, 127),6), (.45,(117, 149, 148, 119),2),
    ]:
        d.line(curve(offset), shade, weight)
    dst.alpha_composite(layer.filter(ImageFilter.GaussianBlur(.7)))


def _bluebell(dst):
    # The last bell bends right at the exact point where the train pooled.
    d = ImageDraw.Draw(dst)
    for s, x, y in [(-1,121,452),(1,211,465),(-1,105,478),(1,197,474),(-1,138,447)]:
        leaf = [(164,503),(159+s*11,y+12),(x,y),(x-s*15,y-2),(166+s*5,463),(171,506)]
        d.polygon(leaf,'#256043')
        d.line(leaf+[leaf[0]],_INK,4)
        d.line([(165,501),(166+s*11,y+10),(x,y)],'#94ad51',3)
    stalk = [(165,505),(164,474),(171,448),(184,425),(201,413),
             (216,414),(227,421),(234,432),(234,442)]
    d.line(stalk,_INK,10,joint='curve')
    d.line(stalk,'#85a04c',5,joint='curve')
    d.line([(x-1,y) for x,y in stalk],'#f4da74',2)
    bell = [(203,469),(211,463),(218,443),(225,434),(237,432),(246,438),
            (252,456),(261,466),(269,466),(260,476),(251,476),(246,471),
            (241,481),(234,483),(225,472),(216,478),(207,476)]
    d.polygon(bell,'#24287c')
    d.line(bell+[bell[0]],_INK,5,joint='curve')
    d.polygon([(208,470),(219,457),(224,441),(234,435),(242,438),(245,460),
               (240,476),(228,464),(218,472)],'#466de3')
    d.line([(212,470),(220,462),(225,445),(231,438)],'#9de9ff',4)
    d.line([(234,442),(232,465),(239,476),(244,468)],'#85bfff',3)
    d.line([(247,452),(253,468),(261,470)],'#c3d7ff',3)


def paint(i: int) -> Image.Image:
    if not 0 <= i <= 5:
        raise ValueError(i)
    with Image.open(_QUEEN) as source:
        src = source.convert('RGBA')
    dst = Image.new('RGBA', src.size)
    if i == 5:
        _bluebell(dst)
        return dst

    shaft = [(125,41),(167,42),(163,103),(171,169),(165,170),(150,113),(127,96)]
    tip = [(170,190),(178,189),(193,253),(202,265),(188,260)]
    wand = _part(src,shaft)
    wand.alpha_composite(_part(src,tip))
    ImageDraw.Draw(wand).line([(166,164),(174,194)],'#b48a51',5)
    # Restore the folds beneath the lower end of the slipping wand.
    src.putalpha(ImageChops.subtract(src.getchannel('A'),_mask(src.size,shaft)))
    src.paste(src.crop((0,0,321,510)),(8,0),_mask(src.size,tip).crop((8,0,329,510)))
    head = [(170,0),(249,0),(246,159),(207,147),(176,140),(182,112),(160,70)]
    sleeve = [(73,239),(183,158),(222,149),(204,211),(173,286),(86,342)]
    mirror = [(246,178),(294,90),(316,147),(292,337),(269,292),(248,231)]
    if i == 0:
        dst.alpha_composite(src)
        _lay(dst,_ink(wand),(167,170),(106,287),24,.91)
        return dst

    if i == 1:
        for n in range(4):
            _veil(dst,204,120+47*n,-196,56-27*n,n*2,46)
            _veil(dst,245,125+35*n,76,49-21*n,n,31)
        dst.alpha_composite(src)
        _veil(dst,205,156,-188,8,1.6,37)
        _lay(dst,_ink(wand),(167,170),(111,470),73,.88)
        return dst

    train = _part(src,[(0,280),(133,284),(214,151),(244,150),(253,255),
                       (315,375),(328,315),(328,509),(0,509)])
    left = _ink(_part(src,sleeve))
    right = _ink(_part(src,mirror))
    crown = _ink(_part(src,head))
    if i in (2,3):
        # K3 inclines the headdress at the throat. K4 rolls it back to expose
        # the silver edge of the glass, while the two long sleeves settle.
        _lay(dst,right,(252,197),(248,229+26*(i-2)),-38 if i==2 else -52,.88)
        dst.alpha_composite(train)
        _lay(dst,left,(208,164),(215,181+25*(i-2)),15 if i==2 else 28,.97)
        if i == 2:
            _lay(dst,crown,(226,146),(229,175),-46,.94)
        else:
            glass = [(211,82),(228,83),(234,119),(225,132),(214,108)]
            draw = ImageDraw.Draw(crown)
            draw.polygon(glass,'#0c1621')
            draw.line(glass+[glass[0]],'#d4c5a9',3)
            draw.line([(214,98),(230,87)],'#afc9ca',3)
            _lay(dst,crown,(226,146),(223,176),29,.95)
        _lay(dst,_ink(wand),(167,170),(117,474),83,.88)
        return dst

    # K5: no body, face or hands remain. Empty sleeves float out in two arcs
    # above the translucent ribs of the collapsing hem.
    left = _part(src,[(77,235),(158,182),(179,208),(204,190),(165,287),(86,342)])
    right = _part(src,[(246,201),(266,194),(295,238),(292,329),(270,281)])
    for j in range(4):
        _veil(dst,181,354+j*27,(-1 if j%2 else 1)*137,186-j*18,j+1,50)
    for part,x,y,angle,ratio in [(train,165,505,0,.93),(left,161,342,-107,.99),
                                 (right,186,355,120,1.24)]:
        alpha = part.getchannel('A')
        mist = Image.blend(part,Image.new('RGBA',part.size,'#9fc5c4'),.38)
        mist.putalpha(alpha.point(lambda v: v*(.5 if part is train else .89)))
        pivot = (165,508) if part is train else (160,205) if part is left else (260,213)
        _lay(dst,_ink(mist,110),pivot,(x,y),angle,ratio)
    return dst
