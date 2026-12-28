"""Cut the Ashen Citadel piers, masonry, fractured basalt and pennants from the approved LA6 painting."""
from pathlib import Path
from random import Random

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageOps

root = Path(__file__).parent
art = Image.open(root / 'original/citadel.png').convert('RGBA')
scale = art.width / 1429
out = root / 'citadel'
out.mkdir(exist_ok=True)
rng = Random(6)


def crop(box):
    return art.crop(tuple(round(n * scale) for n in box))


def size(im, w, h):
    return im.resize((w, h), Image.Resampling.LANCZOS)


def cut(box, path):
    im = crop(box)
    mask = Image.new('L', im.size)
    ImageDraw.Draw(mask).polygon([(round(x*scale), round(y*scale)) for x, y in path], 255)
    im.putalpha(mask)
    return im


def ink(im, width=2):
    pad = ImageOps.expand(im, width)
    back = Image.new('RGBA', pad.size, (11, 8, 12))
    back.putalpha(pad.getchannel('A').filter(ImageFilter.MaxFilter(width*2+1)))
    back.alpha_composite(pad)
    return back


def place(canvas, im, x, y, w, h, flip=False):
    piece = size(ImageOps.mirror(im) if flip else im, w, h)
    canvas.alpha_composite(ink(piece), (x-2, y-2))


pillar = cut((1099,54,1167,188), [(8,9),(30,1),(56,7),(57,23),(65,26),(65,43),(61,46),
    (62,101),(66,103),(67,117),(30,133),(9,125),(8,101),(4,99),(6,47),(1,44),(1,27),(8,24)])
ring = cut((1292,367,1374,523), [(10,14),(40,1),(71,10),(72,23),(80,26),(80,38),(76,40),
    (76,123),(79,125),(79,133),(38,155),(24,149),(23,60),(9,59),(9,42),(1,37),(1,27),(10,24)])
flag = cut((928,5,1007,164), [(3,30),(74,1),(78,7),(61,15),(62,141),(51,108),(46,135),
    (41,118),(36,157),(28,106),(19,139),(20,32),(5,38)])
basalt = cut((97,142,292,278), [(1,100),(9,70),(24,64),(31,54),(58,58),(63,14),(92,1),
    (123,10),(128,32),(142,34),(155,56),(172,53),(193,82),(156,91),(140,105),(92,111),
    (77,121),(59,130),(7,135)])
rocks = cut((650,119,794,193), [(1,46),(15,34),(24,18),(56,13),(72,24),(90,23),(92,10),
    (118,1),(130,14),(129,23),(141,27),(135,47),(118,49),(99,62),(80,59),(55,72),(34,61)])
slag = cut((0,51,136,187), [(0,54),(26,6),(59,0),(81,13),(89,35),(108,38),(127,70),
    (134,94),(109,107),(84,117),(57,119),(26,135),(0,130)])
# Level the perspective of a stretch of the bridge crenellation, retaining its painted faces.
wall = art.transform((112,101), Image.Transform.AFFINE,
    (1,0,1140*scale,-.405,1,449*scale), Image.Resampling.BICUBIC)
wall = wall.crop((0,13,112,94))


def loop_texture(tile, width, height, n):
    strip = Image.new('RGBA',(width,height))
    for i in range(n):
        a, b = round(width*i/n), round(width*(i+1)/n)
        strip.paste(size(tile if i % 2 == 0 else ImageOps.mirror(tile), b-a, height), (a,0))
    return strip


def run(name, depth, toe):
    vertical = name in ('left', 'right')
    band = loop_texture(crop((7,6,200,89)),2016,depth,10)
    band = ImageEnhance.Brightness(band).enhance(.68)
    if vertical:
        band = band.transpose(Image.Transpose.ROTATE_90)
        for j in range(16):
            im = [basalt, slag, basalt, rocks][j % 4]
            w = rng.randint(depth-45,depth-9)
            place(band, im, depth-w-1, j*126-6, w, rng.randint(122,158), j%3==0)
        for y in (75, 456, 964, 1600):
            place(band, ring if y%2 else pillar, depth-100, y, 86, 152)
        # Join the last few rows to the first across the repeat.
        for y in (-61,1955):
            place(band, basalt, 4, y, depth-7, 138)
        band.paste(band.crop((0,0,depth,1)),(0,2015))
    else:
        base = loop_texture(wall,2016,depth-25,18)
        band.alpha_composite(base,(0,25))
        for x in (-67,1949):
            place(band, basalt, x, 7, 134, depth-11)
        for j in range(1,18):
            x = 112*j
            if j in (2,6,11,16):
                place(band, pillar if j%2 else ring, x-32, 2, 69, depth-5, j==6)
            elif j in ((4,8,9,13,15) if name == 'top' else (1,3,5,9,12,14,17)):
                place(band, basalt, x-89, 7, rng.randint(135,184), depth-11, j%2==0)
            else:
                place(band, rocks, x-40, rng.randint(3,16), 87, 45, j%2==0)
        band.paste(band.crop((0,0,1,depth)),(2015,0))
    foot = Image.new('RGBA',(2016,toe))
    for x in range(0,2016,63):
        w, h = rng.randint(70,121), rng.randint(30,57)
        for xx in (x-41,x+1975):
            place(foot,rocks,xx,-19,w,min(h,toe+16),x%2)
    foot.paste(foot.crop((0,0,1,toe)),(2015,0))
    if vertical:
        foot = foot.transpose(Image.Transpose.ROTATE_90)
    if name == 'right':
        foot, band = map(ImageOps.mirror,(foot,band))
    if name == 'low':
        foot = ImageOps.flip(foot)
    draw = ImageDraw.Draw(band)
    if vertical:
        x = depth-3 if name=='left' else 0
        draw.rectangle((x,0,x+2,2015),fill=(13,9,13))
    else:
        y = depth-3 if name=='top' else 0
        draw.rectangle((0,y,2015,y+2),fill=(13,9,13))
    band.save(out/f'run_{name}.png')
    foot.save(out/f'run_{name}_foot.png')


for args in [('top',116,63),('low',105,121),('left',184,38),('right',192,68)]:
    run(*args)

for corner in ('ul','ur','ll','lr'):
    lower, right = corner[0]=='l', corner[1]=='r'
    block = Image.new('RGBA',(368,368))
    place(block, basalt, 4, 4, 211, 151)
    place(block, basalt, 164, 42, 195, 113, True)
    place(block, slag, 5, 136, 137, 220)
    place(block, ring if not lower else pillar, 55, 15, 108, 200)
    place(block, flag, 92, 66, 63, 132)
    place(block, rocks, 46, 192, 126, 61)
    if lower:
        # Keep banners and piers upright along the lower edge.
        block = Image.new('RGBA',(368,368))
        place(block, slag, 4, 5, 149, 222)
        place(block, basalt, 5, 203, 222, 156)
        place(block, basalt, 157, 227, 199, 126, True)
        place(block, pillar, 53, 137, 107, 213)
        place(block, flag, 93, 177, 65, 132)
        place(block, rocks, 64, 300, 135, 57)
    if right:
        block = ImageOps.mirror(block)
    y = 202 if lower else 0
    x = 202 if right else 0
    block.crop((0,y,368,y+166)).save(out/f'corner_{corner}.png')
    side_y = 0 if lower else 166
    block.crop((x,side_y,x+166,side_y+202)).save(out/f'corner_{corner}_side.png')
    foot = Image.new('RGBA',(202,202))
    place(foot,rocks,-16,-15,94,53)
    if right:
        foot = ImageOps.mirror(foot)
    if lower:
        foot = ImageOps.flip(foot)
    foot.save(out/f'corner_{corner}_foot.png')

# The gate alone carries the twin sun standards and closed ironwork.
gate = Image.new('RGBA',(386,140))
arch = crop((687,0,994,143))
mask = Image.new('L',arch.size,255)
ImageDraw.Draw(mask).polygon([(round(x*scale),round(y*scale)) for x,y in
    [(115,143),(117,60),(124,37),(135,22),(150,12),(165,10),(184,18),(196,34),(201,55),(201,143)]],0)
arch.putalpha(mask)
place(gate,arch,40,3,306,131)
for x in (3,317):
    place(gate,ring,x,3,66,132,x==3)
bar = crop((1184,184,1193,226))
for x in range(147,244,14):
    y = 14 + round((x-194)**2 / 55)
    place(gate,bar,x,y,8,132-y)
for y in (76,112):
    place(gate,bar.transpose(Image.Transpose.ROTATE_90),139,y,113,8)
gate.save(out/'gate.png')
