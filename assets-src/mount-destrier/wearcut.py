"""Fit the painted MU sheets to the Destrier's moving sockets. Run with python3 -B."""
import hashlib
import json
import math
from pathlib import Path
from shutil import copyfile

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parent
HERE = 'assets-src/mount-destrier/'


def take(number):
    path, = (ROOT.parent / 'mutations/original').glob(f'* MU{number} - Clean -*')
    local = f'original/mu{number}.png'
    copyfile(path, ROOT / local)
    return local, Image.open(path).convert('RGBA')


def piece(image, polygon, offset=(0, 0)):
    """Mask a free-standing detail with its own painted edge, never the rider."""
    mask = Image.new('L', image.size)
    ImageDraw.Draw(mask).polygon([(x + offset[0], y + offset[1]) for x, y in polygon], fill=255)
    out = Image.new('RGBA', image.size)
    out.paste(image, mask=mask)
    return out


def aim(image, root, length, angle):
    """Rotate around the painted root, not around the middle of the whole sheet."""
    box = image.getbbox()
    factor = length / (root[0] - box[0])
    if factor > 1:
        raise ValueError('A hair key would be enlarged.')
    # Rotate and scale the untrimmed paint in premultiplied alpha. Trim only
    # afterwards, so each of the three keys keeps its precise root.
    side = math.ceil(length * 1.6)
    c, s = math.cos(angle) / factor, math.sin(angle) / factor
    transform = (c, s, root[0] - side * (c + s), -s, c, root[1] - side * (c - s))
    frame = image.convert('RGBa').transform((side * 2, side * 2), Image.Transform.AFFINE,
                                             transform, Image.Resampling.BICUBIC).convert('RGBA')
    bounds = frame.getbbox()
    return frame.crop(bounds), [side - bounds[0], side - bounds[1]]


def storm(add, keys):
    # MU7-4..6, coordinates local to the tail and crest regions of the source.
    tails = [
        [(145, 49), (442, 49), (474, 77), (447, 112), (419, 161), (400, 265), (145, 265)],
        [(115, 41), (410, 41), (461, 71), (432, 110), (405, 183), (390, 281), (115, 281)],
        [(46, 18), (280, 18), (338, 49), (360, 36), (452, 65), (421, 112), (405, 253), (323, 335), (46, 335)],
    ]
    crests = [
        [(42, 110), (83, 90), (65, 86), (115, 78), (155, 70), (178, 68), (199, 84),
         (190, 90), (194, 115), (168, 106), (191, 127), (158, 124), (116, 144),
         (102, 160), (60, 182), (75, 158), (43, 165), (69, 151), (27, 143), (57, 133)],
        [(37, 105), (67, 95), (44, 87), (86, 73), (127, 76), (158, 54),
         (184, 58), (193, 77), (181, 79), (197, 114), (174, 112), (199, 131),
         (167, 127), (122, 145), (89, 173), (48, 184), (61, 163), (29, 160),
         (63, 147), (26, 134), (59, 122)],
        [(25, 119), (66, 102), (29, 93), (69, 78), (48, 65), (88, 59),
         (115, 63), (147, 46), (181, 42), (198, 64), (189, 72), (201, 117),
         (170, 118), (147, 137), (102, 154), (69, 185), (42, 174),
         (61, 161), (27, 153), (55, 139)],
    ]
    for stage, (tail, crest) in enumerate(zip(tails, crests), 1):
        src, sheet = take(f'7-{stage+3}')
        for hair, mask, origin, root, span, pitch in [
            ('tail', tail, (0, 410), [(452, 504), (445, 496), (440, 490)][stage-1],
             [151, 165, 195][stage-1], .51),
            ('mane', crest, (782, 290), [(961, 389), (958, 385), (961, 376)][stage-1],
             [130, 139, 150][stage-1], .24),
        ]:
            paint = piece(sheet, mask, origin)
            for name, key in keys.items():
                if not name.startswith(hair + '-'):
                    continue
                alpha = np.asarray(Image.open(ROOT / key['file']).getchannel('A'), dtype=float)
                y, x = np.indices(alpha.shape)
                ax, ay = key['anchor']
                angle = math.atan2(np.average(y, weights=alpha) - ay, ax - np.average(x, weights=alpha))
                frame, anchor = aim(paint, root, span, pitch - angle)
                if hair == 'mane':
                    # The cut along the rider and the ear needs its own ink.
                    frame = ImageOps.expand(frame, 2)
                    edge = Image.new('RGBA', frame.size, (31, 20, 33))
                    edge.putalpha(frame.getchannel('A').filter(ImageFilter.MaxFilter(5)))
                    frame = Image.alpha_composite(edge, frame)
                    anchor = [v + 2 for v in anchor]
                add(f'storm-{stage}-{name}', frame, anchor, src)


# Sockets marked at 60% of key scale. Rump (star), chest (base of bib),
# neck, pitch of the barding, then the four hoof centres.
SOCKETS = {
    'gallop-1': ((44,44),(149,80),(144,26),0,[(61,153),(93,138),(114,111),(151,113)]),
    'gallop-2': ((44,46),(148,78),(145,27),0,[(44,167),(75,164),(108,109),(147,112)]),
    'gallop-3': ((92,45),(197,78),(195,27),0,[(13,117),(29,143),(232,130),(255,105)]),
    'gallop-4': ((78,48),(184,85),(180,29),0,[(13,126),(159,161),(192,162)]),
    'gallop-5': ((55,53),(161,102),(161,38),0,[(14,144),(33,135),(87,162),(145,173)]),
    'gallop-6': ((44,53),(148,95),(145,37),0,[(61,157),(84,138),(110,122),(146,132)]),
    'halt-1': ((44,76),(154,109),(147,43),0,[(21,198),(65,194),(120,200),(151,196)]),
    'halt-2': ((44,51),(155,90),(148,35),0,[(38,169),(65,174),(120,180),(152,176)]),
    'rear-1': ((36,150),(157,114),(122,52),27,[(39,255),(94,251),(134,173),(172,167)]),
    'rear-2': ((29,171),(124,104),(72,54),48,[(28,306),(80,299),(129,156),(157,105)]),
}


def stamp(dest, paint, root, socket, pitch=0, scale=.57):
    rad = math.radians(pitch)
    c, s = math.cos(rad)/scale, math.sin(rad)/scale
    x, y = (v/.6 for v in socket)
    matrix = (c,-s,root[0]-x*c+y*s,s,c,root[1]-x*s-y*c)
    dest.alpha_composite(paint.transform(dest.size, Image.Transform.AFFINE, matrix,
                                         Image.Resampling.BICUBIC).convert('RGBA'))


def body(add, keys):
    for stage in range(1,4):
        fire, sheet = take(f'5-{stage+3}')
        flame = sheet.crop((500,640,985,950))
        r,g,b,_ = np.asarray(flame, dtype=float).transpose(2,0,1)
        y,x = np.indices(r.shape)
        hx,hy = [(201,243),(238,237),(238,237)][stage-1]
        hot = (x > hx-58+(y-hy)*.45) & (x < hx+36+(y-hy)*.55) & (y > hy-65-stage*27)
        flame.putalpha(Image.fromarray((hot*np.clip((r-158)*4,0,255)*((g>b*1.25)|(r>235))).astype('uint8')))
        flame = flame.convert('RGBa')
        steel, sheet = take(f'5-{stage}')
        armor = sheet.crop((340,410,1080,790))
        bib = piece(armor, [(445,59),(465,57),(511,110),(551,130),(594,143),(590,208),
                            (561,239),(508,214),(451,159)] if stage<3 else
                           [(444,57),(470,56),(497,89),(554,136),(599,143),(600,226),
                            (565,286),(508,262),(482,244),(427,259),(393,211),(440,167),
                            (510,225),(453,153)]).convert('RGBa')
        rump = piece(armor, [(132,229),(126,149),(146,91),(185,58),(223,47),(195,114),
                             (185,177),(287,163),(295,219),(261,223),(235,253),(176,232)]
                            if stage<3 else [(125,264),(113,161),(132,104),(174,67),(223,45),
                            (185,176),(293,153),(302,224),(258,236),(222,279),(163,256)]).convert('RGBa')
        blight, sheet = take(f'7-{stage}')
        coat = sheet.crop((340,410,1080,790))
        flank = piece(coat, [(158,137),(208,107),(182,225),(271,200),(236,295),
                              (151,344),(139,277),(126,211)]).convert('RGBa')
        neck = piece(coat, [(458,118),(560,57),(568,133),(539,176),(486,176)]).convert('RGBa')
        for state,(star,chest,crest,angle,hooves) in SOCKETS.items():
            name = 'horse-'+state
            key = keys[name]
            horse = Image.open(ROOT/key['file']).convert('RGBA')
            def emit(line, layer, src):
                box = layer.getbbox()
                anchor = [v-d for v,d in zip(key['anchor'],box)]
                add(f'{line}-{stage}-{name}',layer.crop(box),anchor,src)

            sparks = Image.new('RGBA',horse.size)
            for foot in hooves:
                stamp(sparks,flame,(hx,hy),foot,0,.47)
            emit('fire',sparks,fire)
            plates = Image.new('RGBA',horse.size)
            stamp(plates,bib,(559,236 if stage<3 else 249),chest,angle)
            if stage>1:
                stamp(plates,rump,(246,105),star,angle)
            hide = horse.getchannel('A')
            plates.putalpha(Image.fromarray(np.minimum(np.asarray(plates.getchannel('A')),
                                                        np.asarray(hide.filter(ImageFilter.MaxFilter(9))))))
            emit('steel',plates,steel)
            veins = Image.new('RGBA',horse.size)
            stamp(veins,flank,(245,145),star,angle,.62)
            stamp(veins,neck,(511,122),crest,angle,.72)
            r,g,b,a = np.asarray(horse,dtype=float).transpose(2,0,1)
            # Keep the original tack, reins, contour and red/gold caparison.
            mask = (r < 2.9*g) & (g < 2.2*b) & (r > g) & (r>54) & (a>200)
            veins.putalpha(Image.fromarray((np.asarray(veins.getchannel('A'))*mask).astype('uint8')))
            emit('blight',veins,blight)


def cut():
    part = json.loads((ROOT / 'part.json').read_text())
    marks = json.loads((ROOT / 'marks.json').read_text())
    part['frames'] = [f for f in part['frames'] if not f['file'].startswith('wear/')]
    keys = {f['name']: f for f in part['frames'] if f['file'].startswith('keys/')}
    folder = ROOT / 'wear'
    folder.mkdir(exist_ok=True)
    index = {}

    def add(name, image, anchor, src):
        file = f'wear/{name}.png'
        image.save(ROOT / file)
        sha = hashlib.sha256((ROOT / src).read_bytes()).hexdigest()
        index[name] = dict(sheet=HERE + src, sheetSha256=sha)
        marks['files'][HERE + file] = dict(original=HERE + src, sha256=sha)
        part['frames'].append(dict(name=name, file=file, anchor=anchor, **{'from': src}))

    storm(add, keys)
    body(add, keys)
    (folder / 'index.json').write_text(json.dumps(dict(keys=index), indent=1))
    (ROOT / 'part.json').write_text(json.dumps(part, indent=2))
    (ROOT / 'marks.json').write_text(json.dumps(marks, indent=1))


if __name__ == '__main__':
    cut()
