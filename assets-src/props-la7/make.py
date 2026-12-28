"""Gloaming Glade. Run from repo root; use Git for painted props outside sparse checkout."""
from pathlib import Path
import io, json, subprocess, math
import numpy as np
from PIL import Image, ImageOps, ImageFilter, ImageDraw

DIR = Path(__file__).resolve().parent
ROOT = DIR.parents[1]

PX = 98.53444594169613
land = Image.open(next((ROOT/'references/approved').glob('* - LA7 - *'))).convert('RGBA')
original = DIR/'original'
original.mkdir(exist_ok=True)
frames = []
ref = Image.new('RGBA', (930, 540))
ref.paste(land.crop((149,205,253,286)),(0,0))
ref.paste(land.crop((490,0,1020,239)),(104,0))
ref.paste(land.crop((311,259,376,303)),(0,81))
ref.paste(land.crop((1228,42,1266,85)),(0,125))
LZ = Image.Resampling.LANCZOS


def cut(path, dx=0):
    pts = [(int(x)+dx,int(y)) for x,y in (p.split(',') for p in path.split())]
    x0,y0,x1,y1 = (
        min(x for x,y in pts),min(y for x,y in pts),max(x for x,y in pts)+1,max(y for x,y in pts)+1)
    obj = land.crop((x0,y0,x1,y1))
    mask = Image.new('L',(obj.width*4,obj.height*4))
    ImageDraw.Draw(mask).polygon([((x-x0)*4,(y-y0)*4) for x,y in pts],255)
    obj.putalpha(mask.resize(obj.size,Image.Resampling.BOX))
    return obj


def cluster(*layers):
    art = Image.new('RGBA',(480,320))
    for obj,x,y,w in layers:
        art.alpha_composite(obj.resize((w,round(w*obj.height/obj.width)),LZ),(x,y))
    return art.crop(art.getbbox())


def tops(alpha):
    # Same packed-box convention as floor-la1/stand.py, alpha as-is.
    ys,xs = np.nonzero(alpha)
    a = alpha[ys.min():ys.max()+1,xs.min():xs.max()+1] >= 200
    h,w = a.shape
    for col in a.T:
        idx = np.flatnonzero(col)
        for start,end in zip(idx,idx[1:]):
            if 1 < end-start <= 4:
                col[start:end] = True
    k = math.ceil(w/8)
    result = []
    for i in range(k):
        strip = a[:,i*w//k:math.ceil((i+1)*w/k)].all(axis=1)
        changes = np.flatnonzero(np.diff(np.r_[False,strip,False]))
        _,top = max(((end-begin,begin) for begin,end in changes.reshape(-1,2)),default=(0,h))
        result.append(math.ceil(top/h*1000)/1000)
    return result


def frame(name,src,width,contact,height=None,flat=False):
    width = round(PX*width)
    height = round(height*PX) if height else round(src.height*width/src.width)
    # Closed black contour, not a drop shadow. Never bake the ground into the contact.
    tmp = src.crop(src.getbbox()).resize((2*width-6,2*height-6),LZ)
    tmp = ImageOps.expand(tmp,border=5)
    stroke = Image.new('RGBA',tmp.size)
    stroke.putalpha(tmp.getchannel('A').filter(ImageFilter.MaxFilter(7)))
    stroke.alpha_composite(tmp)
    paint = np.array(stroke.resize((width+2,height+2),LZ))
    paint[paint[:,:,3]<12] = 0
    im = Image.fromarray(paint)
    im = im.crop(im.getbbox()).resize((width,height),LZ)
    im = ImageOps.expand(im,2)
    im.save(DIR/(name+'.png'),optimize=True)
    row = dict(name=name,file=name+'.png',anchor=[im.width/2,round(2+height*contact,2)],
               lies='flat' if flat else 'stands')
    if not flat:
        row['top'] = tops(np.asarray(im)[:,:,3])
    frames.append(row)


# Each mask follows a hand-traced silhouette in the approved LA7 painting.
pillar = cut('241,172 246,143 243,133 247,117 244,105 253,91 251,78 260,37 268,27 274,26 278,18 293,10 313,2 326,1 346,9 350,35 357,42 354,50 362,74 362,97 368,115 373,165 365,187 346,194 329,190 315,198 286,195 272,190 254,190',490)
short = cut('133,199 138,180 148,137 157,111 163,97 174,88 193,85 206,91 211,115 216,130 222,180 218,200 203,206 184,208 174,204 155,210 144,207',490)
pair = cut('396,168 400,136 407,115 412,79 417,67 429,63 445,65 463,77 472,100 476,120 480,143 484,181 469,187 448,184 439,189 428,186 418,188 402,179',490)
stone = cut('455,207 463,195 492,185 513,188 522,209 513,215 499,216 490,212 483,219 468,215',490)
rock = cut('312,295 313,278 318,268 329,269 337,262 348,265 363,270 371,283 363,297 343,298 332,293 323,297')
shroom = cut('176,231 180,221 191,213 204,210 218,213 233,224 237,236 235,242 221,243 211,239 209,250 201,268 192,274 188,269 197,244 197,236 184,236')
bud = cut('152,251 159,241 166,237 178,239 188,248 188,252 182,256 173,255 178,270 173,274 169,269 166,256 157,257')
flower = cut('1234,72 1241,65 1231,58 1232,54 1240,54 1246,61 1247,50 1252,47 1254,52 1251,61 1260,57 1264,60 1261,65 1253,67 1259,73 1258,79 1252,77 1247,70 1245,78 1238,82 1237,77 1241,70')

frame('small',cluster((shroom,32,0,80),(bud,7,50,51),(rock,41,69,75),(flower,26,84,22)),1.1,.79)
frame('medium',cluster((pair,109,30,110),(short,12,6,126),(rock,0,148,72),
                       (stone,145,148,81),(bud,113,140,44),(flower,74,168,25)),2,.83)
frame('long',cluster((pillar.transpose(Image.Transpose.ROTATE_90),19,4,260),
                     (rock,0,93,98),(stone,200,111,101),(flower,71,112,25),
                     (bud,169,98,59)),2.6,.61,1)
frame('pillar',cluster((pillar,0,0,137),(flower,102,165,26)),1.1,.865)

# Use the original game's recognisable food and wood silhouettes. Tint timber
# to chestnut and iron to blued silver; the white Glade blossom marks intact lids.
for i,name in enumerate(('crate','food_barrel','crate_break_0','crate_break_1','food_barrel_break_0','food_barrel_break_1')):
    wood = Image.open(io.BytesIO(subprocess.check_output(
        ['git','show',f'HEAD:assets-src/props-la1/{name}.png'],cwd=ROOT))).convert('RGBA')
    wood.thumbnail((144,180),LZ)
    ref.alpha_composite(wood,(640+(i%2)*145, (i//2)*180))
    c = np.array(wood)
    rgb = c[:,:,:3].astype(float)
    cool = np.clip(1-(rgb[:,:,0]-rgb[:,:,2])/82,0,1)[:,:,None]
    c[:,:,:3] = np.clip(rgb*[.90,.94,1.05]+[0,2,12]+cool*[-7,2,17],0,255)
    art = Image.fromarray(c)
    if i<2:
        pos = (76,39) if i==0 else (17,80)
        art.alpha_composite(flower.resize((23,23),LZ),pos)
    frame(name,art,1.1092,[.83,.883,.76,.5,.82,.5][i],flat=i>=2)

ref.save(original/'glade-wood.png',optimize=True)
part = dict(part='props-la7',pack='la7',alpha='asis',
            size=dict(px=PX,L=1,pick='Native field density; public/assets/la7/pack.json line 5.'),
            **{'from':'original/glade-wood.png'},frames=frames)
(DIR/'part.json').write_text(json.dumps(part,indent=2)+'\n')
