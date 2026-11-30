from PIL import Image, ImageDraw
def ruler(src, box, out, k=2, step=10, label=50):
    im=Image.open(src).convert('RGB')
    x0,y0,x1,y1=box
    c=im.crop(box).resize(((x1-x0)*k,(y1-y0)*k),Image.NEAREST)
    m=44
    s=Image.new('RGB',(c.width+m,c.height+m),'white'); s.paste(c,(m,m))
    d=ImageDraw.Draw(s)
    for x in range((x0//step)*step,x1+1,step):
        if x<x0: continue
        px=m+(x-x0)*k
        L=14 if x%label==0 else 6
        d.line([(px,m-L),(px,m)],fill='black')
        if x%label==0:
            d.text((px+2,2),str(x),fill='black')
            d.line([(px,m),(px,s.height)],fill=(255,0,255),width=1)
    for y in range((y0//step)*step,y1+1,step):
        if y<y0: continue
        py=m+(y-y0)*k
        L=14 if y%label==0 else 6
        d.line([(m-L,py),(m,py)],fill='black')
        if y%label==0:
            d.text((2,py+2),str(y),fill='black')
            d.line([(m,py),(s.width,py)],fill=(255,0,255),width=1)
    s.save(out,quality=92); print(out,'box',box,'k',k,s.size)
