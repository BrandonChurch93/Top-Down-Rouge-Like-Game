import sys
from PIL import Image, ImageDraw, ImageFont
# overview: python3 ov.py shape sheet moment  -> scratch/ov_<shape>_<sheet>_<moment>.jpg  (planning aid only, not a measure)
f=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',11)
def path(shape,sheet,mom):
    for l in open(f'scratch/{shape}.tsv'):
        a=l.rstrip('\n').split('\t')
        if a[0]==sheet and a[1]==mom: return a[3]
    raise SystemExit('no '+sheet+mom)
if __name__=='__main__':
    shape,sheet,mom=sys.argv[1:4]
    im=Image.open(path(shape,sheet,mom)).convert('RGB'); W,H=im.size
    box=[int(v) for v in sys.argv[4:8]] if len(sys.argv)>4 else [0,0,W,H]
    c=im.crop(box); s=min(1.0,(1050000/(c.size[0]*c.size[1]))**0.5); M=28
    c=c.resize((int(c.size[0]*s),int(c.size[1]*s)),Image.LANCZOS)
    S=Image.new('RGB',(c.size[0]+M,c.size[1]+M),(0,0,0)); S.paste(c,(M,M)); d=ImageDraw.Draw(S,'RGBA')
    for x in range((box[0]//50+1)*50,box[2],50):
        px=M+(x-box[0])*s; mj=x%100==0
        d.line([(px,M),(px,S.size[1])],fill=(255,0,255,110 if mj else 45))
        if mj: d.text((px-10,8),str(x),fill=(255,255,255),font=f)
    for y in range((box[1]//50+1)*50,box[3],50):
        py=M+(y-box[1])*s; mj=y%100==0
        d.line([(M,py),(S.size[0],py)],fill=(255,0,255,110 if mj else 45))
        if mj: d.text((1,py-6),str(y),fill=(255,255,255),font=f)
    tag='' if len(sys.argv)<=4 else '_'+'_'.join(sys.argv[4:8])
    o=f'scratch/ov_{shape}_{sheet}_{mom}{tag}.jpg'; S.save(o,quality=88); print(o,S.size,im.size,f'scale {s:.3f}')
