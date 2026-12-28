"""Highdawn Terrace. Run beside part.json with Pillow and NumPy.

Art: the approved LA8 1672×941 painting. Rectify the sloping balustrade and pool,
separate the birch, posts and column, then lay four continuous courses. Each
course is cut at the playable line. Only the free-standing gate has a grille.
"""
from pathlib import Path
from hashlib import sha256
import random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps, ImageChops

ROOT = Path(__file__).resolve().parent
assert ROOT == Path.cwd().resolve() and not (ROOT / 'highdawn').is_symlink()
source = ROOT / 'original/highdawn.png'
assert sha256(source.read_bytes()).hexdigest() == '3af5f5324a16895f1cddb837baab813c7f822004a6b82e2b273b6ab72bd81f59'
art = Image.open(source).convert('RGBA')
rng = random.Random(8149)
N = 2016
out = {}


def empty(w, h):
    return Image.new('RGBA', (w, h))


def scale(im, w, h=None):
    return im.resize((w, h or round(im.height*w/im.width)), Image.Resampling.LANCZOS)


def polygon(im, pts):
    mask = Image.new('L', (3*im.width, 3*im.height))
    ImageDraw.Draw(mask).polygon([(3*x, 3*y) for x,y in pts], fill=255)
    pic = im.copy()
    pic.putalpha(mask.resize(im.size, Image.Resampling.LANCZOS))
    return pic


def shadows(im, radius=3, opacity=195, offset=(1, 3), colour=(8, 10, 19)):
    shade = Image.new('RGBA', im.size, colour)
    shade.putalpha(im.getchannel('A').filter(ImageFilter.GaussianBlur(radius)).point(lambda a: a*opacity/255))
    base = empty(*im.size)
    base.alpha_composite(shade, offset)
    base.alpha_composite(im)
    return base


def slant(x, y, w, h, slope):
    return art.transform((w,h), Image.Transform.AFFINE, (1,0,x,slope,1,y), Image.Resampling.BICUBIC)


def ribbon(tile, width, height):
    # A mirrored second bay returns to the same vein of marble at both ends.
    piece = scale(tile, width//2, height)
    row = empty(width, height)
    row.alpha_composite(piece)
    row.alpha_composite(ImageOps.mirror(piece), (width//2,0))
    return row


def wrap(dst, src, x, y):
    for shift in (-N,0,N):
        dst.alpha_composite(src, (x+shift, y))


def course(dst, tile, y):
    for x in range(0, N, tile.width):
        dst.alpha_composite(tile, (x,y))


# Lower-right parapet, foreground post, left arcade, pool on the far rim.
rail = [slant(1265,779,86,77,-.386), slant(1398,725,84,77,-.453)]
post = polygon(art.crop((1178,752,1267,888)), [
    (2,25),(43,3),(85,19),(85,28),(79,33),(79,42),(86,45),(86,55),
    (81,58),(81,113),(88,115),(88,124),(49,135),(5,120),(5,110),(10,107),
    (10,51),(4,48),(4,41),(10,37),(10,32),(2,31)])
pillar = polygon(art.crop((250,38,354,268)), [
    (7,4),(40,14),(77,1),(87,6),(84,18),(73,23),(70,49),(70,156),
    (76,163),(75,170),(99,181),(99,210),(54,227),(5,213),(5,185),
    (14,178),(9,173),(10,165),(17,155),(17,50),(12,45),(11,25),(4,15)])
pool = slant(1216,50,311,65,.361)
coping = slant(1228,137,278,17,.362)
star = polygon(art.crop((455,409,531,474)),[
    (0,33),(29,27),(37,0),(44,26),(75,33),(45,38),(37,64),(30,39)])
tree = art.crop((1395,354,1660,653))


def gilded(pic):
    r,g,b,_ = np.asarray(pic).astype(float).transpose(2,0,1)
    mask = np.clip((r-b-9)/28,0,1)*np.clip((r-82)/44,0,1)
    a = Image.fromarray((mask*255).astype('uint8'))
    # Catch the white sun on the blade of each golden leaf.
    a = a.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(3))
    result = pic.copy()
    result.putalpha(a)
    return result


leaf = gilded(tree.crop((202,16,249,52)))
crown = gilded(tree.crop((0,0,265,194)))
cut = polygon(crown, [(1,160),(18,117),(65,108),(90,97),(62,83),(40,72),(54,29),
    (80,37),(95,26),(99,4),(150,4),(175,12),(198,47),(205,19),(239,17),(242,44),
    (264,58),(264,119),(260,157),(198,147),(176,124),(120,128),(107,161),(72,191),(45,189),(46,154)])
crown.putalpha(ImageChops.multiply(crown.getchannel('A'),cut.getchannel('A')))
birch = polygon(tree, [(121,233),(134,207),(132,186),(110,151),(90,125),
    (117,142),(132,155),(128,82),(150,86),(138,136),(157,107),(166,113),
    (155,144),(190,109),(164,155),(153,184),(158,233)])
birch.alpha_composite(crown)
planter = polygon(art.crop((74,378,216,482)),[(3,37),(11,23),(34,13),(71,7),
    (110,13),(137,28),(141,51),(135,74),(114,91),(77,99),(38,95),(11,84),(3,65)])
base = empty(265,317)
base.alpha_composite(planter,(70,189))
base.alpha_composite(birch)
birch = base


def fade_border(im, outside, length):
    pic = np.asarray(im).astype(float)
    step = np.arange(im.height) if outside == 'top' else np.arange(im.height)[::-1]
    t = np.clip(step/length,0,1)[:,None,None]
    pic[:,:,:3] *= (.72+.12*t)*t*(2-t)
    pic[:,:,3:4] = np.maximum(pic[:,:,3:4],255*(1-t))
    pic[pic[:,:,3]==0,:3] = 0
    return Image.fromarray(pic.astype('uint8'))


def strip(name, wall, foot):
    side = name in ('left','right')
    reverse = name in ('low','right')
    full = wall+foot
    f = foot if reverse else wall
    canvas = empty(N, full)
    # The field side gets a swept shadow, not a slab of opaque floor.
    ink = ImageDraw.Draw(canvas)
    for i in range(foot):
        y = f-i-1 if reverse else f+i
        ink.line((0,y,N-1,y),fill=(21,26,43,round(161*(1-i/foot)**3)))
    rim = empty(N,full)
    body_h = 62 if side else 71
    y0 = f-7 if reverse else f-body_h+7
    pond = ribbon(pool, 672, wall-body_h+22)
    course(rim, pond, y0+body_h-5 if reverse else 0)
    edge = ribbon(coping, 504, 15)
    course(rim, edge, y0+body_h-6 if reverse else y0-8)
    bays = 12 if side else 16
    span = N//bays
    for i in range(bays):
        piece = rail[(i+(name in ('top','right')))%2]
        if i%3 == 1:
            piece = ImageOps.mirror(piece)
        course_x = i*span
        if side:
            # The side coping is seen from above; keep the balusters upright on the front only.
            face = ribbon(coping,168,body_h-12)
            wrap(rim,face,course_x,y0+5)
            wrap(rim,edge.crop((0,0,168,15)),course_x,y0+body_h-15)
            wrap(rim,edge.crop((0,0,168,15)),course_x,y0)
            wrap(rim,scale(star,42,42),course_x+63,y0+10)
        else:
            wrap(rim, scale(piece,span,body_h),course_x,y0)
    # A thin marble lip on the field face, with a gold stringcourse.
    course(rim, edge, y0-4 if reverse else y0+body_h-10)
    for i in range(bays):
        x = i*span
        cap = scale(post, 64, 94)
        if side:
            cap = cap.rotate(-90,expand=True)
        wrap(rim,cap,x-cap.width//2,y0+body_h//2-cap.height//2)
    canvas.alpha_composite(shadows(rim))
    for i in range(39):
        x = rng.randrange(N)
        d = int(rng.random()**2 * min(foot-4,32))
        sprig = scale(leaf, rng.randint(10,22)).rotate(rng.randint(-40,40),expand=True)
        wrap(canvas,sprig,x,f-d-sprig.height if reverse else f+d)
    if side:
        canvas = canvas.transpose(Image.Transpose.ROTATE_90)
        # Upright colonnade. Shade pools and branches lie behind the marble posts.
        for i in range(6):
            y = (i*336+126+(134 if reverse else 0))%N
            p = scale(pillar,61)
            x = foot+56 if reverse else wall-118
            for shift in (-N,0,N):
                branch = scale(crown, 125 if i%3 else 153)
                canvas.alpha_composite(branch,(x-35,y+shift-34))
                canvas.alpha_composite(p,(x,y+shift))
                canvas.alpha_composite(scale(leaf,38),(x+32,y+shift+90))
        canvas = canvas.transpose(Image.Transpose.ROTATE_270)
    else:
        for x in (0,504,882,1386,1890):
            branch = scale(crown, rng.randint(78,127))
            wrap(canvas,branch,x-branch.width//2,full-branch.height+19 if reverse else -23)
    canvas = fade_border(canvas,'bottom' if reverse else 'top',52 if side else 35)
    a,b = canvas.crop((0,0,N,f)),canvas.crop((0,f,N,full))
    if side:
        a,b = [im.transpose(Image.Transpose.ROTATE_90) for im in (a,b)]
    out['run_'+name], out['run_'+name+'_foot'] = (b,a) if reverse else (a,b)


for args in [('top',116,63),('low',105,121),('left',184,38),('right',192,68)]:
    strip(*args)


def corner(vert,horiz):
    tile = empty(368,368)
    left,up = horiz=='l',vert=='u'
    x,y = 166 if left else 202,166 if up else 202
    px,py = x+(-26 if left else 26),y+(-32 if up else 30)
    treepic = scale(birch, 183 if up else 157)
    if not left:
        treepic = ImageOps.mirror(treepic)
    # A shaded continuation of the reflecting pool fills the outside elbow.
    backing = scale(pool,166,166)
    v = np.arange(166)/165
    level = np.minimum(v[:,None],v[None,:])
    backing = Image.fromarray((np.asarray(backing)[:,:,:3]*(np.minimum(1,level*2.4)*.68)[:,:,None]).astype('uint8')).convert('RGBA')
    if not left:
        backing = ImageOps.mirror(backing)
    if not up:
        backing = ImageOps.flip(backing)
    tile.alpha_composite(backing,(0 if left else x,0 if up else y))
    tile.alpha_composite(treepic,(px-treepic.width//2,py-122 if up else py-76))
    for sign in (-1,1):
        tuft = scale(leaf,46)
        tile.alpha_composite(tuft,(px+sign*56-21,py+54))
    tile = shadows(tile,6,225,(2,6))
    alpha = tile.getchannel('A')
    tile = fade_border(tile,'top' if up else 'bottom',33)
    tile.putalpha(alpha)
    stem = 'corner_'+vert+horiz
    outer,inner = ((0,y),(y,368)) if up else ((y,368),(0,y))
    wall,walk = ((0,x),(x,368)) if left else ((x,368),(0,x))
    out[stem] = tile.crop((0,outer[0],368,outer[1]))
    out[stem+'_side'] = tile.crop((wall[0],inner[0],wall[1],inner[1]))
    out[stem+'_foot'] = tile.crop((walk[0],inner[0],walk[1],inner[1]))


for label in ['ul','ur','ll','lr']:
    corner(*label)


def sun_gate():
    # Gilded, barred double leaf. The gold compass in the centre is the floor's own.
    im = empty(386,140)
    filigree = empty(386*3,140*3)
    draw = ImageDraw.Draw(filigree)
    def bar(pts,w):
        for thick,dy,c in [(w+3,1,'#171622'),(w+1,0,'#713a0f'),(w-1,0,'#de9622'),(1,-1,'#fff2a4')]:
            draw.line([(3*x,3*(y+dy)) for x,y in pts],fill=c,width=3*thick,joint='curve')
    for x in range(83,304,22):
        rise = round(28-16*(1-abs(x-193)/110)**2)
        bar([(x,119),(x,rise+8)],6)
        bar([(x,rise+11),(x-5,rise+5),(x,rise-4),(x+5,rise+5),(x,rise+11)],4)
    for y in (39,103,116):
        bar([(60,y),(326,y)],7)
    for x in (83,127,171,215,259):
        bar([(x,72),(x+22,41),(x+44,72),(x+22,102),(x,72)],4)
    im.alpha_composite(scale(filigree,386))
    for x in (42,344):
        im.alpha_composite(scale(post,84,132),(x-42,3))
        im.alpha_composite(scale(leaf,41),(x-35,89))
    im.alpha_composite(scale(star,84,83),(151,30))
    return shadows(im,2,205,(0,2))


out['gate'] = sun_gate()
for name, picture in out.items():
    path = ROOT / 'highdawn' / (name+'.png')
    assert not path.is_symlink()
    picture.save(path)
