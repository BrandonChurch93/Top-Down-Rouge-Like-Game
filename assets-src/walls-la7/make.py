"""Cut Gloaming Glade's painted rim and its separate woven barrier."""
from pathlib import Path
import json
import numpy as np
from PIL import Image, ImageFilter, ImageOps

here = Path(__file__).resolve().parent
out = here / 'glade'
out.mkdir(exist_ok=True)
art = Image.open(here / 'original/la7.png').convert('RGB')
width = 2016
dark = np.array([6, 10, 15])


def ease(x):
    x = np.clip(x, 0, 1)
    return x*x*(3-2*x)


def rgba(rgb, alpha):
    a = np.clip(alpha * 255 + .5, 0, 255).astype('uint8')
    tint = np.clip(rgb + .5, 0, 255).astype('uint8')
    tint[a == 0] = 0
    return Image.fromarray(np.dstack([tint, a]))


def cut(box, size, flip=False):
    region = art.crop(box)
    if flip:
        region = ImageOps.mirror(region)
    return region.resize(size, Image.Resampling.LANCZOS)


def weave(depth, pieces, vertical=False):
    # Each band has 56 px of extra bark or foliage on each side. Overlap
    # on the circle, not a duplicated endpoint at the texture boundary.
    canvas = np.zeros((depth, width, 3))
    total = np.zeros((depth, width, 1))
    start = 0
    for box, length, flip in pieces:
        span = length + 112
        img = cut(box, (depth, span) if vertical else (span, depth), flip)
        paint = np.asarray(img)
        if vertical:
            paint = paint.transpose(1, 0, 2)
        y, x = np.mgrid[:depth, :span]
        wave = 12 * np.sin(y / 19) + 5 * np.sin(y / 6)
        weight = ease((np.minimum(x, span-1-x) - 24 + wave) / 57)[..., None]
        pos = (start + np.arange(span) - 56) % width
        canvas[:, pos] += paint * weight
        total[:, pos] += weight
        start += length
    assert start == width and total.min() > 0
    return canvas / total


def rim(name, depth, line, pieces, reverse=False, vertical=False):
    rgb = weave(depth, pieces, vertical)
    if reverse:
        rgb = rgb[::-1]
    # In local coordinates the distant dark side is always row zero.
    y, x = np.mgrid[:depth, :width]
    angle = x * np.pi * 2 / width
    ripple = (np.sin(angle * 11) + .51*np.sin(angle * 23 + 1.7)
              + .28*np.cos(angle * 53) + .17*np.cos(angle * 89))
    light = rgb.mean(axis=2)
    grain = light - np.asarray(Image.fromarray(light.astype('uint8')).filter(ImageFilter.GaussianBlur(5)))
    reach = depth - line
    foot = line + reach*(.49 + .19*ripple) + grain*.06
    inside = np.clip(foot, line+2, depth-2) - y
    # A fine dark contour and a steep fade behind the trunks. The floor
    # and the part above it share exactly the same cut before splitting.
    strength = ease(y / (line*.92)) * (.76 if not reverse else .70)
    # Keep foliage connected to its trunk. Derive the black keyline on
    # the wrapped strip so it does not outline the two ends of a run.
    mask = np.minimum.accumulate(ease(inside + .25), axis=0)
    edge = mask.sum(axis=0)
    edge = np.convolve(np.pad(edge, 4, mode='wrap'), [1,4,7,10,12,10,7,4,1], 'valid') / 56
    mask = ease(edge - y)
    padded = Image.fromarray((np.pad(mask, ((0,0),(3,3)), mode='wrap')*255).astype('uint8'))
    inner = np.asarray(padded.filter(ImageFilter.MinFilter(5)))[:,3:-3] / 255
    strength *= .13 + .87*inner
    rgb = dark + (rgb-dark) * strength[..., None]
    img = rgba(rgb, mask)
    if reverse:
        img = ImageOps.flip(img)
    split = depth-line if reverse else line
    a, b = img.crop((0, 0, width, split)), img.crop((0, split, width, depth))
    if reverse:
        a, b = b, a
    if vertical:
        a, b = a.transpose(Image.Transpose.TRANSPOSE), b.transpose(Image.Transpose.TRANSPOSE)
    a.save(out / ('run_' + name + '.png'))
    b.save(out / ('run_' + name + '_foot.png'))


# The arch starts beyond x=1200 and only occurs in the gate below.
rim('top', 179, 116, [
    ((0, 0, 584, 271), 430, False), ((460, 0, 1185, 236), 555, False),
    ((0, 0, 526, 234), 391, True), ((326, 0, 784, 215), 314, True),
    ((755, 0, 1180, 233), 326, True)])
rim('low', 226, 105, [
    ((0, 582, 736, 941), 420, False), ((1190, 624, 1672, 941), 288, True),
    ((0, 630, 638, 941), 355, True), ((1312, 555, 1672, 941), 234, False),
    ((0, 596, 530, 941), 318, False), ((1040, 606, 1672, 941), 401, False)], True)
rim('left', 222, 184, [
    ((0, 0, 270, 363), 264, False), ((1430, 252, 1672, 927), 512, True),
    ((0, 343, 218, 932), 416, False), ((0, 0, 280, 310), 205, False),
    ((1446, 515, 1672, 941), 279, True), ((0, 339, 216, 849), 340, False)], False, True)
rim('right', 260, 192, [
    ((1396, 240, 1672, 937), 573, False), ((0, 37, 335, 452), 258, True),
    ((0, 369, 288, 929), 425, True), ((1372, 263, 1672, 894), 474, False),
    ((0, 552, 289, 941), 286, True)], True, True)


def corner(label, box, flip):
    rgb = np.asarray(cut(box, (368, 368), flip), dtype=float)
    y, x = np.mgrid[:368, :368]
    u = x if label[1] == 'l' else 367-x
    v = y if label[0] == 'u' else 367-y
    fade = ease(np.minimum.reduce([u, v, 367-u, 367-v]) / 54)
    face = 145 - np.hypot(np.maximum(0, u-153), np.maximum(0, v-153))
    face += 10*np.sin(u/12) + 6*np.cos(v/8) + .15*(rgb.mean(axis=2)-90)
    strength = (.24 + .52*ease(np.minimum(u, v)/140)) * (.2 + .8*ease(face / 4))
    img = rgba(dark + (rgb-dark)*strength[..., None], fade*ease(face / 2))
    l, r, a, b = (0, 166, 166, 368) if label[1] == 'l' else (202, 368, 0, 202)
    t, d, c, e = (0, 166, 166, 368) if label[0] == 'u' else (202, 368, 0, 202)
    for suffix, bounds in [('', (0,t,368,d)), ('_side',(l,c,r,e)), ('_foot',(a,c,b,e))]:
        img.crop(bounds).save(out / ('corner_' + label + suffix + '.png'))


corner('ul', (0, 0, 421, 421), False)
corner('ur', (0, 0, 340, 340), True)
corner('ll', (0, 552, 388, 941), False)
corner('lr', (1280, 548, 1672, 941), False)


def gate():
    # Follow the crown of the painted arch and sample across the plait.
    # Straighten that wood into laced bars, retaining flower and leaf knots.
    arch = np.asarray(art.crop((1130, 0, 1570, 261)))
    path = np.array([(126,148),(130,111),(146,71),(177,44),(216,30),
                     (245,30),(282,41),(317,67),(341,104),(352,152)])
    dist = np.r_[0, np.cumsum(np.linalg.norm(np.diff(path, axis=0), axis=1))]
    u = np.linspace(0, dist[-1], 320)
    x, y = (np.interp(u, dist, c) for c in path.T)
    dx, dy = np.gradient(x), np.gradient(y)
    angle = np.arctan2(dy, dx)
    v = np.arange(-17, 18)[:,None]
    ix = np.rint(x - np.sin(angle)*v).astype(int)
    iy = np.rint(y + np.cos(angle)*v).astype(int)
    plait = arch[iy, ix].astype(float)
    plait *= (.08 + .92*ease((16-np.abs(v))/3))[...,None]
    strand = rgba(plait, np.broadcast_to(ease(17-np.abs(v)), ix.shape))
    img = Image.new('RGBA', (386,140))
    for j, cy in enumerate([36, 70, 104]):
        strip = ImageOps.mirror(strand) if j == 1 else strand
        img.alpha_composite(strip.resize((264,23), Image.Resampling.LANCZOS), (61,cy-11))
    for deg in (22, -22):
        bar = strand.resize((260,28),Image.Resampling.LANCZOS).rotate(deg, Image.Resampling.BICUBIC, expand=True)
        img.alpha_composite(bar, (193-bar.width//2,70-bar.height//2))
    for offset, flip in [(0,False), (290,True)]:
        rock = np.asarray(cut((715,0,894,229),(96,140),flip), dtype=float)
        y,x = np.mgrid[:140,:96]
        reach = np.minimum.reduce([x,95-x,y,139-y, 42 + .06*y - np.abs(x-48) - 16*ease((34-y)/34),
                                   136-y+3*np.sin(x/6)+2*np.sin(x/3)])
        img.alpha_composite(rgba(rock*(.09+.74*ease(reach/5))[...,None],ease(reach/2)),(offset,0))
    img.save(out/'gate.png')


gate()
template = here.parent/'walls-la2'/'part.json'
manifest = json.loads(template.read_text())
manifest.update(part='walls-la7', pack='la7')
manifest['size']['pick'] = 'pipeline/art/pack.mjs sharpest(): native pack density, cut at one sheet pixel per source pixel'
for frame in manifest['frames']:
    frame['file'] = 'glade/' + frame['name'] + '.png'
    frame['from'] = 'original/la7.png'
(here/'part.json').write_text(json.dumps(manifest, indent=2)+'\n')
