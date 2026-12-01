#!/usr/bin/env python3
import csv,hashlib,sys
from pathlib import Path
import cv2 as cv
import numpy as np
from PIL import Image,ImageDraw
from independent_matte import read,fit,trace,contour,points

OUT=Path(__file__).parent
OWN=OUT/'own'/'at23-4'
RAM=Path('/dev/shm/pcd23')
BASE=Path('r5/clean')
N=lambda m:f'AT23-4_m{m}_t1'
P=lambda m:BASE/f'{N(m)}.webp'
BODY={
3: (280,150,'''7,57 22,62 15,53 35,57 58,41 79,39 93,39 75,36 110,38 142,54 129,39 163,61 179,59 169,51 188,56 206,52 203,44 222,52 239,50 265,56 281,66 274,55 301,73 303,62 317,75 336,81 330,72 360,81 347,63 315,39 358,50 407,65 366,20 418,40 449,65 477,97 494,118 524,130 536,136 539,145 526,161 510,161 486,154 475,145 463,151 452,166 436,172 423,158 419,174 407,167 402,176 389,173 378,179 352,168 373,179 393,178 408,186 412,203 406,210 397,204 390,211 380,206 375,211 363,206 354,210 345,202 325,198 302,180 269,166 257,153 274,151 287,135 307,121 295,127 286,125 273,139 260,135 244,123 237,107 230,122 230,143 220,158 197,168 171,177 190,192 210,198 232,210 240,224 238,241 228,238 222,243 214,235 207,242 195,234 182,228 170,216 151,193 140,190 140,182 151,176 172,168 185,157 164,151 147,142 135,132 126,123 119,122 112,128 108,140 101,147 100,156 114,160 121,171 113,172 107,168 102,172 92,169 82,174 76,168 86,151 95,138 103,121 104,114 114,105 123,107 146,115 166,111 171,96 182,83 164,86 157,80 133,85 105,96 110,80 91,94 80,95 61,108 70,90 51,108 33,107 18,99 7,85 27,91 42,86 53,76 28,76 13,69'''),
4: (920,150,'''14,72 28,82 43,84 58,77 83,62 99,55 131,56 114,48 144,56 169,72 151,53 177,77 193,83 198,99 211,104 229,99 244,79 254,72 278,69 295,62 311,68 334,74 344,77 325,64 310,51 346,55 395,74 373,53 344,32 378,38 413,55 441,83 461,110 475,134 488,151 484,162 470,175 459,174 441,162 433,156 425,159 423,166 438,176 441,188 431,191 423,185 418,191 410,186 399,190 391,182 382,173 376,162 365,157 361,166 349,177 327,175 339,189 356,193 367,202 378,221 371,224 365,217 359,226 352,220 346,224 338,219 329,220 320,211 313,200 298,185 284,172 270,157 261,145 276,133 286,124 272,128 261,121 265,134 271,145 267,159 255,169 238,177 221,184 239,198 253,198 271,202 281,211 285,219 278,224 270,219 264,229 252,223 247,228 232,220 225,210 201,195 182,200 180,194 169,194 162,188 155,180 148,175 149,168 162,158 174,150 179,143 179,136 182,124 164,121 146,124 128,131 116,135 123,122 116,124 97,129 106,114 80,127 62,128 48,125 34,117 28,109 45,113 59,108 72,103 50,102 34,94 24,88''')
}

def matte():
    OWN.mkdir(exist_ok=True)
    if (OWN/'SHA256SUMS').exists():raise RuntimeError('already frozen')
    for m,(x,y,shape) in BODY.items():
        a=read(P(m));width=Image.open(P(m)).width
        h=np.zeros(a.shape[:2],np.uint8)
        cv.fillPoly(h,[points(shape)+[x,y]],1)
        b=trace(a,h); b[:,width:]=0
        name=f'{N(m)}-own.png'
        Image.fromarray(255*b[:,:width]).save(OWN/name,optimize=True)
        edge=contour(b);v=a.copy();v[edge]=(120,250,146)
        Image.fromarray(v[y-8:y+252,x-6:x+575]).save(RAM/f'{N(m)}-own.jpg',quality=97)
    # Register independent candidates, including the two unlisted same-floor views m1/m2
    # for m3/m4 and the reciprocal target whenever its travelling effect is absent.
    rows=[]
    for m in BODY:
        for w in set(range(1,6))-{m}:
            a,dx,dy,z,c=fit(read(P(m)),read(P(w)),(230,110,1420,410))
            np.save(RAM/f'{m}-w{w}.npy',a)
            rows.append([m,w,Image.open(P(w)).width,dx,dy,z,c])
    write(OWN/'REGISTER.tsv',['moment','witness moment','width','dx','dy','zero cost','fit cost'],rows)

def write(p,h,rows):
    with p.open('w',newline='') as f:
        w=csv.writer(f,delimiter='\t',lineterminator='\n');w.writerow(h);w.writerows(rows)

IN=Path('r6/marks/inbox/x_ldb_AT23_4_v2/masks_only')
KINDS=('body_matte','paint_fp','staying_cue')

def loadmask(path,width):
    a=np.asarray(Image.open(path))
    assert a.shape==(941,width) and set(np.unique(a))<={0,255}
    return np.pad(a>0,((0,0),(0,1672-width)))

def load(m):
    a=read(P(m));width=Image.open(P(m)).width;n=N(m)
    o=loadmask(OWN/f'{n}-own.png',width)
    bs=[loadmask(IN/'masks'/f'{n}_{k}_v2.png',width) for k in KINDS]
    return a,width,o,*bs

def zoom(m,name,box,w=2):
    a,width,o,b,f,c=load(m)
    x,y,x1,y1=box; sl=np.s_[y:y1,x:x1]
    views=[('parent',a),('m2 registered',np.load(RAM/f'{m}-w2.npy'))]
    for label,mask,col in [('maker body',b,(255,160,40)),('maker paint',f,(236,68,186)),('maker cue',c,(78,220,248)),('own body',o,(120,250,146))]:
        rgb=a.copy(); rgb[mask]=(rgb[mask].astype(np.uint16)*3+np.array(col,dtype=np.uint16)*2)//5
        rgb[contour(mask.astype(np.uint8))]=col;views.append((label,rgb))
    sw,sh=(x1-x)*2,(y1-y)*2
    result=Image.new('RGB',(sw*w,(sh+32)*((len(views)+w-1)//w)),(28,28,30));d=ImageDraw.Draw(result)
    for i,(l,rgb) in enumerate(views):
        bx=(i%w)*sw;by=(i//w)*(sh+32)
        result.paste(Image.fromarray(rgb[sl]).resize((sw,sh),Image.Resampling.NEAREST),(bx,by+31))
        d.text((bx+3,by+1),f'{l} [{x},{y},{x1},{y1})',fill='white')
        for xx in range((x+9)//10*10,x1,10):
            d.text((bx+2*(xx-x),by+17),str(xx),fill='white')
        for yy in range((y+9)//10*10,y1,10):
            d.text((bx+1,by+31+2*(yy-y)),str(yy),fill='white',stroke_width=1,stroke_fill='black')
    p=RAM/f'{N(m)}-{name}.jpg';result.save(p,quality=95);assert p.stat().st_size<3_000_000

def inspect():
    for m in BODY:
        _,width,o,b,f,c=load(m)
        print(m,width,*(int(k.sum()) for k in (o,b,c,f)),int((b&f).sum()),int((c&f).sum()))
    zoom(3,'cue-right',(714,310,800,389))
    zoom(3,'muzzle',(735,260,850,325))
    zoom(3,'shadow',(560,308,715,377))
    zoom(4,'shadow',(1020,310,1395,380))
    zoom(4,'left-end',(350,277,510,361))

def finalize():
    sys.path.insert(0,str(OUT/'decided'))
    from build_decided import dilate_exact, fill, overlay
    result=[];records=[]
    for m in BODY:
        n=N(m);a,width,o,b,f,c=load(m)
        p=a.astype(np.int16);r,g,blue=p.transpose(2,0,1)
        y,x=np.ogrid[:941,:1672]
        if m==3:
            hit=(x>=770)&(x<785)&(y>=336)&(y<347)&(g-r>30)&(blue-r>24)&(g>145)&f
            q='C';ex='Cyan right-hand arc in paint between cue fragments above lane rim.'
            # Scoped parent-proved differences (feet, tail and shadow). The
            # final mixed antialias band is recorded separately below.
            cut='414,266 444,267 461,282 473,307 464,317 448,312 422,285 / 449,367 475,377 495,388 516,390 524,405 487,406 449,393 / 514,302 595,313 632,324 650,344 608,345 560,337 534,315 / 697,316 708,307 730,298 749,295 758,305 739,309 727,321 702,327 / 304,185 350,180 394,180 365,192 333,206 306,207'
            add='359,317 365,305 373,292 383,276 391,261 405,256 419,266 441,270 438,279 417,270 407,266 399,275 390,289 382,305 381,314 391,318 394,322 381,319 372,322 / 485,344 504,351 514,358 517,365 510,362 503,366 498,358 491,361 487,354 / 643,343 660,338 676,335 688,338 697,347 700,358 693,354 685,358 679,351 672,358 664,353 655,354'
            geom='555,284 1351,284 1383,357 564,357'
            cue_search='295,282 376,282 376,324 295,324 / 346,332 423,332 423,385 346,385 / 423,160 508,160 508,202 423,202 / 810,224 851,224 851,281 783,281 783,249 / 532,331 625,331 625,387 532,387 / 697,308 788,308 788,376 697,376'
            region=np.zeros_like(o)
            for path in cue_search.split(' / '):region|=fill(o.shape,path)
            w=np.load(RAM/'3-w1.npy').astype(np.int16)
            cue=dilate_exact(region&(g-r>18)&(blue-r>14)&(g>106)&(blue>80)&(blue-w[:,:,2]>11),2)
            clean=np.load(RAM/'3-w5.npy').astype(np.int16)
            hand=fill(o.shape,geom)
            # First part behind the stride is only accepted where visibly
            # lane-coloured relative to m5 (which is on the other end).
            mark=hand&((x>=715)|(cv.GaussianBlur((r-g-(clean[:,:,0]-clean[:,:,1])).astype(np.float32),(0,0),1.25)>18))
        else:
            hit=(x>=1233)&(x<1256)&(y>=352)&(y<356)&b&(r-g>10)
            q='B';ex='Visible crimson lower rim through cast shadow is held as body.'
            cut='1069,273 1091,277 1111,283 1098,291 1072,289 / 1075,325 1107,325 1122,333 1153,344 1151,366 1070,365 / 1154,358 1169,342 1183,341 1200,351 1198,371 1152,376 / 1197,319 1216,323 1232,337 1244,351 1248,364 1205,366 1211,350 1199,340 / 1287,354 1305,327 1319,322 1343,334 1355,340 1363,327 1381,337 1377,361'
            add='1160,337 1174,336 1187,333 1200,335 1206,341 1206,348 1200,344 1195,345 1189,346 1185,341 1179,344 / 1245,330 1260,328 1276,331 1290,337 1297,345 1296,353 1288,350 1286,355 1281,349 1275,356 1269,351 1262,352 1253,344 / 1303,308 1316,315 1326,323 1336,321 1348,324 1357,331 1360,337 1354,336 1351,340 1344,335 1338,341 1331,337 1329,330 1321,330 1311,321'
            geom='338,290 1353,288 1380,355 336,354'
            cue=np.zeros_like(o)
            mark=fill(o.shape,geom)
        assert hit.sum()>=20
        out=o.copy(); changed=np.zeros_like(o)
        for value,s in ((False,cut),(True,add)):
            for path in s.split(' / '):
                component=fill(o.shape,path)
                changed|=component&(out!=value)
                out[component]=value
        # A mixed boundary is not decided by dilation. Preserve that very
        # narrow collar only where geometry actually crosses the boundary.
        wide=dilate_exact(mark,8)
        margin=dilate_exact(out,1)&~cv.erode(out.astype(np.uint8),np.ones((3,3),np.uint8)).astype(bool)
        unsure=wide&margin&dilate_exact(changed,2)&~hit
        body=out&~(unsure|cue)
        paint=wide&~(body|cue|unsure)
        for arr in (paint,body,cue,unsure):arr[:,width:]=False
        assert not (paint&(body|cue|unsure)).any() and not (body&unsure).any()
        yy,xx=np.nonzero(hit)
        bbox=f'[{xx.min()},{yy.min()},{xx.max()+1},{yy.max()+1})'
        result.append([n,width,int(o.sum()),int(b.sum()),int(c.sum()),int(f.sum()),'fault',q,bbox,int(hit.sum()),ex,'Stopped at first confirmed maker fault; other differences UNKNOWN'])
        row=[n,width]
        for k,arr in zip(KINDS,(body,paint,cue)):
            path=OUT/'decided'/f'{n}_{k}_d1.png'
            assert not path.exists()
            Image.fromarray(arr[:,:width].astype(np.uint8)*255).save(path,optimize=True)
            assert path.stat().st_size<2_000_000
            row += [hashlib.sha256(path.read_bytes()).hexdigest(),int(arr.sum())]
        # All witnesses where independently viewed as useful are recorded;
        # vacancy under other bodies/effects is not assumed on this short read.
        sheet,size=overlay(n,a,body,paint,unsure,np.zeros_like(body),width)
        records.append([*row,int(mark.sum()),int(changed.sum()),int(unsure.sum()),sheet,size,'third hand pending; unwitnessed total UNKNOWN'])
    write(OUT/'AT23-4-v2-READ.tsv',['still','width','frozen own body px','maker body px','maker cue px','maker paint px','bin','type','box (xyxy exclusive)','confirmed px','observation','scope'],result)
    write(OUT/'decided'/'AT23-4-DECIDED.tsv',['still','native width','body sha256','body pixels','paint sha256','paint pixels','cue sha256','cue pixels','old mark px','body changed px','excluded mixed px','RAM sheet','sheet bytes','status'],records)

if __name__=='__main__': {'matte':matte,'inspect':inspect,'finalize':finalize}[sys.argv[1]]()
