"""Cut the Scorched Wastes boundary from its approved land painting, at pack size."""
from pathlib import Path
from random import Random
import json
import numpy as np
from PIL import Image, ImageDraw, ImageOps, ImageFilter, ImageEnhance

root = Path(__file__).resolve().parent
source = 'original/scorched-wastes.png'
art = Image.open(root/source).convert('RGBA')
part = json.loads((root.parent/'walls-la2/part.json').read_text())
part.update(part='walls-la4',pack='la4')
part['size']['pick'] = 'assets-src/walls-la4/cut.py: native pack density'
pieces = {}


def trace(name, xy, scrub=False):
    mask = Image.new('L',art.size)
    ImageDraw.Draw(mask).polygon(xy,255)
    box = mask.getbbox()
    take = art.crop(box)
    alpha = mask.crop(box)
    if scrub:
        r,g,b,_ = np.asarray(take,dtype=float).transpose(2,0,1)
        alpha = Image.fromarray(np.minimum(np.asarray(alpha), np.clip(
            np.maximum(190-r,b-g+27)*9,0,255).astype('uint8')))
        alpha = alpha.filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MaxFilter(3))
    take.putalpha(alpha)
    pieces[name] = take


trace('ledge',[(1362,141),(1375,84),(1433,58),(1436,31),(1458,13),(1500,12),
    (1538,0),(1607,12),(1644,5),(1669,21),(1658,63),(1630,89),(1654,135),
    (1644,164),(1656,193),(1631,197),(1591,191),(1551,158),
    (1530,169),(1508,171),(1485,157),(1467,164),(1442,146),(1401,154)])
trace('rock',[(1556,137),(1572,115),(1614,106),(1644,91),(1665,99),(1660,122),
    (1671,135),(1666,154),(1669,173),(1656,187),(1664,211),
    (1645,224),(1630,200),(1608,193),(1583,188),(1561,169)])
trace('steps',[(45,687),(108,661),(180,650),(225,667),(236,699),(245,764),
    (260,777),(263,795),(327,804),(343,822),(341,844),(290,868),(252,889),
    (225,873),(181,851),(100,832),(82,801),(24,786)])
trace('spire',[(49,686),(83,666),(96,662),(111,533),(118,515),(141,506),
    (151,511),(158,529),(178,547),(193,659),(226,670),(236,699),(244,763),
    (260,781),(262,794),(128,833),(33,777)])
trace('drum',[(26,0),(140,0),(178,26),(188,46),(250,82),(267,83),(277,95),
    (322,113),(335,138),(330,164),(309,183),(271,187),(258,180),(243,163),
    (210,150),(186,145),(118,108),(83,92),(49,84),(18,50)])
trace('pier',[(62,207),(77,199),(106,204),(119,214),(124,273),(102,282),(62,263)])
trace('block',[(1528,247),(1573,233),(1614,217),(1648,224),(1643,255),
    (1614,268),(1588,285),(1568,278),(1559,268),(1526,272)])
trace('stones',[(1298,857),(1326,844),(1376,853),(1405,872),(1447,853),
    (1476,866),(1466,904),(1413,925),(1354,907),(1294,885)])
trace('slab',[(1580,847),(1594,819),(1621,815),(1651,829),(1669,856),(1658,882),
    (1638,902),(1598,899),(1568,889)])
trace('shard',[(825,888),(856,886),(896,858),(909,864),(919,887),(927,924),
    (896,934),(871,929),(843,936),(824,927)])
trace('skull',[(1176,873),(1198,836),(1211,820),(1220,804),(1250,798),
    (1276,784),(1308,784),(1324,799),(1295,808),(1314,833),(1294,828),
    (1272,843),(1241,852),(1220,869),(1196,872),(1187,880)])
trace('bones',[(1334,775),(1337,738),(1352,710),(1371,696),(1397,696),
    (1408,669),(1447,656),(1478,669),(1497,731),(1578,691),(1596,720),
    (1539,740),(1475,768),(1400,800)],True)
trace('violet',[(363,790),(370,738),(395,712),(412,727),(463,718),
    (450,755),(422,794),(387,800)],True)
trace('thorn',[(1390,267),(1423,220),(1466,228),(1486,188),(1552,204),
    (1516,249),(1465,272),(1415,283)],True)
trace('brush',[(185,39),(189,6),(255,0),(308,9),(272,62),(252,83),(225,70)],True)


def blank(w,h):
    return Image.new('RGBA',(w,h))


def tile(dest,name,x,y,width,flip=False,angle=0,depth=1):
    im = pieces[name]
    if flip:
        im = ImageOps.mirror(im)
    if angle:
        im = im.rotate(angle,Image.Resampling.BICUBIC,expand=True)
        im = im.crop(im.getbbox())
    im = im.resize((width,round(width*im.height/im.width)),Image.Resampling.LANCZOS)
    im = ImageEnhance.Brightness(im).enhance(depth)
    im = ImageOps.expand(im,3)
    ink = Image.new('RGBA',im.size,(21,12,19))
    ink.putalpha(im.getchannel('A').filter(ImageFilter.MaxFilter(
        3 if name in ('violet','thorn','brush','bones','rock','ledge','slab') else 5)))
    im = Image.alpha_composite(ink,im)
    dest.alpha_composite(im,(round(x-im.width/2),round(y-im.height/2)))


def shade(im,distance,span):
    pix = np.array(im)
    pix[:,:,:3] = pix[:,:,:3]*np.clip(.33+.68*distance/span,.33,1)[:,:,None]
    pix[:,:,3] = pix[:,:,3]*np.clip(distance/17,0,1)
    return Image.fromarray(pix)


def run(which,seed):
    rng = Random(seed)
    side = which in ('left','right')
    reverse = which in ('low','right')
    rim,foot = dict(top=(116,63),low=(105,121),left=(184,38),right=(192,68))[which]
    width,height = (rim+foot,2016) if side else (2016,rim+foot)
    scene = blank(width,height)
    def set_piece(name,pos,inset,size,flip=False,angle=0,depth=1):
        across = rim-inset if not reverse else foot+inset
        for p in [pos-2016,pos,pos+2016]:
            if not -size < p < 2016+size:
                continue
            tile(scene,name,across if side else p,p if side else across,size,flip,angle,depth)
    # Offset rows of overlapping sandstone. All layers wrap at the same seam.
    for i in range(14):
        set_piece('ledge',144*i,139 if side else 116,301,i%2,0,.71)
    for i in range(24):
        set_piece(rng.choice(['slab','rock']),84*i,rng.randint(64,78),
                  rng.randint(121,152),rng.randrange(2),rng.randint(-10,10),.83)
    stories = ['block','pier','thorn','shard','violet','stones','brush','slab']
    for i in range(36):
        name = rng.choice(stories)
        set_piece(name,56*i,rng.randint(13,38),rng.randint(58,94),rng.randrange(2),
                  rng.randint(-12,12),rng.uniform(.81,1.02))
    for i,name in enumerate(['drum','thorn','bones','spire','skull','steps','drum','violet']):
        size = dict(drum=187,thorn=126,bones=178,spire=105,skull=114,steps=170,violet=89)[name]
        set_piece(name,(i*252+seed*109)%2016,69 if side else 35,
                  min(113 if name=='drum' else 154,size) if side else size,i%2,
                  (-61 if side else 19) if name=='drum' else 0)
    for i in range(12):
        set_piece(rng.choice(['violet','thorn','stones','block']),168*i+35,
                  rng.randint(-12,8),rng.randint(43,78),rng.randrange(2))
    y,x = np.indices((height,width))
    d = x if side else y
    scene = shade(scene,(rim+foot-1-d if reverse else d),rim)
    cut = foot if reverse else rim
    a,b = (scene.crop((0,0,cut,height)),scene.crop((cut,0,width,height))) if side else (
        scene.crop((0,0,width,cut)),scene.crop((0,cut,width,height)))
    return (b,a) if reverse else (a,b)


def corner(which):
    low,right = which[0]=='l',which[1]=='r'
    im = blank(368,368)
    for x,y,size,name in [(90,50,257,'ledge'),(267,27,243,'ledge'),(37,166,206,'rock'),
                          (60,280,157,'rock'),(252,79,150,'block'),(313,60,77,'thorn'),
                          (65,260,122,'shard'),(126,135,177,'spire' if not low else 'steps'),
                          (152,174,88,'violet'),(90,277,76,'thorn'),(228,107,81,'brush')]:
        tile(im,name,x,368-y if low else y,size,right)
    y,x = np.indices((368,368))
    d = 367-y if low else y
    im = shade(im,np.minimum(np.minimum(x,d),np.minimum(367-x,367-d)),135)
    if low:
        im = ImageOps.flip(im)
    parts = [im.crop(box) for box in [(0,0,368,166),(0,166,166,368),(166,166,368,368)]]
    return [ImageOps.mirror(p) if right else p for p in
            (map(ImageOps.flip,parts) if low else parts)]


frames = {}
for i,edge in enumerate(['top','low','left','right']):
    key = 'run_'+edge
    frames[key],frames[key+'_foot'] = run(edge,i+1)
for edge in ['ul','ur','ll','lr']:
    key = 'corner_'+edge
    frames[key],frames[key+'_side'],frames[key+'_foot'] = corner(edge)
gate = blank(386,140)
tile(gate,'drum',191,73,286,False,24)
for x in [44,342]:
    tile(gate,'pier',x,71,95,x>190)
    tile(gate,'block',x,110,93,x>190)
    tile(gate,'violet',x-15,105,58)
tile(gate,'skull',191,77,93)
frames['gate'] = gate
for f in part['frames']:
    frame = frames[f['name']]
    assert frame.size == Image.open(root.parent/'walls-la2'/f['file']).size
    f.update(file='wastes/'+f['name']+'.png',**{'from':source})
    frame.save(root/f['file'])
(root/'part.json').write_text(json.dumps(part,indent=2)+'\n')
