#!/usr/bin/env python3
import csv,hashlib
from pathlib import Path
import numpy as np
from PIL import Image
from compare import WORK,OUT

def verify_table(file,standard):
    with file.open(newline='') as f: rows=list(csv.DictReader(f,delimiter='\t'))
    for r in rows:
        masks=[]
        n=r['still'];v=r.get('revision','d1')
        for kind,hk,pk in (('body_matte','body sha256','body px' if standard else 'body pixels'),('paint_fp','footprint sha256' if standard else 'paint sha256','footprint px' if standard else 'paint pixels'),('staying_cue','cue sha256','cue px' if standard else 'cue pixels')):
            path=file.parent/f'{n}_{kind}_{v}.png'
            if not path.exists():
                assert kind=='staying_cue' and r[hk] in ('n/a','not applicable')
                continue
            with Image.open(path) as im:
                a=np.array(im)
                assert (im.mode,im.height,im.width)==('L',941,int(r['native width']))
            assert set(np.unique(a))=={0,255}
            assert hashlib.sha256(path.read_bytes()).hexdigest()==r[hk]
            assert int((a==255).sum())==int(r[pk])
            assert path.stat().st_size<2_000_000
            masks.append(a==255)
        assert not (masks[0]&masks[1]).any()
        if len(masks)==3:assert not (masks[1]&masks[2]).any()
        sheet=WORK/'decided'/r['RAM evidence sheet' if standard else 'RAM sheet']
        assert sheet.stat().st_size==int(r['sheet bytes'])<3_000_000
    print(file.name,len(rows),'rows verified')

if __name__=='__main__':
    verify_table(OUT/'decided'/'DECIDED.tsv',True)
    verify_table(OUT/'decided'/'C1-DECIDED.tsv',False)
