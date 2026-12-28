"""Cut the approved native LA4 alpha plates. Run with Pillow, NumPy and OpenCV."""
from pathlib import Path
import json
import re
import cv2 as cv
import numpy as np
from PIL import Image

here = Path(__file__).resolve().parent
root = here.parents[3]
data = root / 'src/data'
roster = json.loads((data / 'rosters.json').read_text())['lands'][3]['bodies'][:10]
catalogue = (data / 'catalogue.json').read_text()

def plate(code):
    return Image.open(next((root/'references/approved').glob(f'* - {code} - *'))).convert('RGBA')

def isolate(img):
    a = img[:,:,3]
    n, labels, stats, centers = cv.connectedComponentsWithStats((a >= 10).astype('uint8'))
    for j in sorted(range(1,n), key=lambda i: (centers[i,1]>505,centers[i,0])):
        x,y,w,h,area = stats[j]
        if area < 20000:
            continue
        keep = cv.dilate((labels==j).astype('uint8'),np.ones((3,3),'uint8'))
        kept = img.copy()
        kept[:,:,3] *= keep
        yield kept

def wyrm(img):
    # Trace the emerging chest and individual talons separately from the dune.
    edge = [(96,278),(99,284),(96,292),(100,301),(105,298),(112,292),(120,290),(125,282),
        (138,277),(138,288),(146,301),(160,312),(178,323),(182,334),
        (181,348),(186,361),(193,369),(191,351),(196,339),(199,341),
        (201,352),(204,346),(204,335),(210,334),(216,350),(216,371),
        (223,362),(224,348),(219,331),(229,332),(238,341),(240,355),
        (246,344),(245,333),(237,318),(228,313),(214,314),(200,305),
        (194,297),(198,290),(212,295),(222,294),(228,289),(237,289),
        (240,280),(249,277),(251,270),(261,266),(269,271),(281,281),
        (293,285),(302,292),(311,295),(317,291),(325,276)]
    path = np.array(edge)+[644,500]
    outside = np.array([(342,280),(345,317),(365,322),(378,326),(388,327),
                        (407,335),(480,337),(480,433),(0,433),(0,253),(82,253)])+[644,500]
    cv.fillPoly(img,[np.vstack((path,outside))],(0,0,0,0))
    cv.polylines(img,[path],False,(26,19,17,255),3,cv.LINE_AA)
    a = img[:,:,3]
    labels, stat = cv.connectedComponentsWithStats((a>100).astype('uint8'))[1:3]
    solid = labels == 1+np.argmax(stat[1:,4])
    a[cv.dilate(solid.astype('uint8'),np.ones((3,3),'uint8')) == 0] = 0
    a[500+306:,644+335:644+360] = 0
    a[500+248:500+268,644:644+40+51] = 0

def ink(img):
    body = img[:,:,3]
    rim = cv.dilate(np.clip((body.astype(float)-110)*2.3,0,255).astype('uint8'),
                    cv.getStructuringElement(cv.MORPH_ELLIPSE,(5,5)))
    plate = Image.new('RGBA',(img.shape[1],img.shape[0]),(18,13,15,0))
    plate.putalpha(Image.fromarray(rim))
    plate.alpha_composite(Image.fromarray(img))
    plate = plate.crop(plate.getbbox())
    plate.thumbnail((512,512),Image.Resampling.LANCZOS)
    return plate.crop(plate.getbbox())

land = plate('LA4').crop((390,285,1290,645))
for page in range(2):
    sheet = f'EN{16+page}'
    sprites = list(isolate(np.array(plate(sheet))))
    assert len(sprites)==5
    for idx, img in enumerate(sprites):
        body = roster[page*5+idx]
        assert f'{sheet}-{idx+1}' in body['lines']['Look']['note']
        key = 'enemy_la4_'+re.sub('[^a-z]+','_',body['name'].lower())
        assert f'"{key}":' in catalogue
        if key.endswith('wyrmling'):
            wyrm(img)
        pic = ink(img)
        file = here.parent / (key+'.png')
        pic.save(file,optimize=True)
        sprite = Image.open(file)
        assert 256<=max(sprite.size)<=512 and sprite.mode=='RGBA'
        print(key,sprite.size)
        # 48 pixels per L, tallest drawn length for this body radius.
        h = round(48*(1.05 if body['fields']['Size']['times']==1.4 else .78))
        w = round(h*sprite.width/sprite.height)
        land.alpha_composite(sprite.resize((w,h),Image.Resampling.LANCZOS),
                             (88+idx*179-w//2,118+page*161-h))
land.convert('RGB').save(here/'scorched-wastes.jpg',quality=94,subsampling=0)
