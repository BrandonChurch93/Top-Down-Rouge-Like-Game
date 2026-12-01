#!/usr/bin/env python3
"""Publish adjudicated rows and separate machine proposals; never promote an unrated patch."""
import csv
from PIL import Image,ImageDraw
from compare import WORK,OUT,parts,masks,src,read,outlines,is_tint
import numpy as np

def tsv(path):
    with path.open(newline='') as f: return list(csv.reader(f,delimiter='\t'))

def write(path,rows):
    with path.open('w',newline='') as f: csv.writer(f,delimiter='\t',lineterminator='\n').writerows(rows)

def choplane(n,images):
    # Conservative visible core. The geometrical strip is independently read
    # on the parent against plain witness tile; it excludes the soft halo and cap.
    x0,y0,x1,y1=800,493,1371,518
    ma=masks(n)
    assert not ma[2][y0:y1,x0:x1].any()
    a,w=images
    panels=[]
    for start in range(x0,x1,155):
        end=min(start+155,x1)
        sl=np.s_[y0-10:y1+10,max(0,start-12):end+12]
        z=outlines(a[sl],tuple(m[sl] for m in ma))
        img=Image.new('RGB',(z.shape[1]*6,z.shape[0]*2+18),(20,20,20))
        for i,b in enumerate((a[sl],w[sl],z)):
            pic=Image.fromarray(b).resize((2*b.shape[1],2*b.shape[0]),Image.Resampling.NEAREST)
            img.paste(pic,(i*pic.width,18))
        ImageDraw.Draw(img).text((3,2),f'B-core [{start},{y0},{end},{y1}) | parent; witness; outlines',fill='white')
        panels.append(img)
    return (x0,y0,x1,y1),panels

def pack(n,panels):
    target=WORK/'confirmed-and-cannot-tell';target.mkdir(exist_ok=True)
    batches=[]
    for panel in panels:
        if not batches or sum(p.height+5 for p in batches[-1])+panel.height+5>1800:
            batches.append([])
        batches[-1].append(panel)
    files=[]
    for idx,b in enumerate(batches,1):
        out=target/f'{n}-places-{idx:02d}.jpg'
        s=Image.new('RGB',(max(p.width for p in b),sum(p.height+5 for p in b)),(24,24,24))
        y=0
        for img in b:s.paste(img,(0,y));y+=img.height+5
        s.save(out,quality=94)
        assert out.stat().st_size<3_000_000
        files.append(out.name)
    return files

def publish():
    visual={(n,k):(d,w) for n,k,d,w in tsv(OUT/'VISUAL.tsv')[1:]}
    rows=[['still','bin','places decided','A against (px)','B against (px)','C against (px)','cannot tell (decided count)','thin/small D pixels (measured; eye sweep incomplete)','own pixels','maker body pixels','mandatory D candidates not adjudicated','other mandatory search candidates not adjudicated','completion']]
    pl=[['still','box (xyxy exclusive)','pixels','question','decision','observation','candidate','against maker']]
    remain=[['still','box (xyxy exclusive)','pixels','question','decision','candidate']]
    index=[['still','RAM sheet','bytes']]
    for n,parent,ws in src():
        work=WORK/n
        own,m,fp,cue=masks(n)
        candidates=tsv(work/'candidates.tsv')[1:]
        a_count=b_count=c_count=unknown=read_count=thin=pending_d=pending_other=0
        imgs=[]
        for _,k,box,count,thick,force in candidates:
            q=k[0]; count=int(count)
            if (n,k) not in visual:
                if q=='D':
                    if force=='1':pending_d+=1
                    else:thin+=count
                elif force=='1':pending_other+=1
                if force=='1':
                    remain.append([n,box,count,{'D':'body XOR (A/B)','A':'A','B':'B','C':'C'}[q],'not adjudicated',k])
                continue
            decision,note=visual.pop((n,k))
            read_count+=1
            assert len(note.split())<=12, (k,note)
            against=False
            if q=='A' and decision=='body': a_count+=count;against=True
            if q=='B' and (decision=='mark' or (decision=='floor or mark' and k in ('B64','B84','B398'))): b_count+=count;against=True
            if decision=='cannot tell':unknown+=1
            if q=='B' and decision=='floor or mark' and k=='B88':
                # This independent candidate led to the larger single lane-core decision.
                read_count-=1
                continue
            if against or decision=='cannot tell':
                with Image.open(work/f'{k}.jpg') as im:imgs.append(im.copy())
            pl.append([n,box,count,q,'floor or mark' if decision=='mark' else decision,note,k,'yes' if against else 'no'])
        if n.startswith('AT24'):
            box,extra=choplane(n,(read(parent),np.load(WORK/f'{n}-w0.npy')))
            x,y,x1,y1=box; count=(x1-x)*(y1-y)
            read_count+=1;b_count+=count;imgs+=extra
            pl.append([n,','.join(map(str,box)),count,'B','floor or mark','Straight pink lane and white centre persist over bare witness tile.','B-core','yes'])
        assert a_count+b_count+c_count>0
        rows.append([n,'fault',read_count,a_count,b_count,('UNKNOWN' if cue.any() else 'n/a'),unknown,thin,int(own.sum()),int(m.sum()),pending_d,pending_other,'partial; no paint'])
        for fn in pack(n,imgs):
            index.append([n,fn,(WORK/'confirmed-and-cannot-tell'/fn).stat().st_size])
    assert not visual,visual
    write(OUT/'PLACES.tsv',pl)
    write(OUT/'CANDIDATES.tsv',remain)
    write(OUT/'MATTE-READ.tsv',rows)
    write(OUT/'RAM-SHEETS.tsv',index)
    write(OUT/'REGISTER.tsv',tsv(WORK/'REGISTER.tsv'))

if __name__=='__main__':publish()
