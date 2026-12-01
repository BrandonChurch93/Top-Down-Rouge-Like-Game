#!/usr/bin/env python3
import re
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
from compare import WORK,OWN,OUT,bits,read,evidence
from batch_c1 import sources

def masks_c1(n):
    head=Path('r6/marks/inbox')
    version=lambda p:(int(re.search(r'_v(\d+)\.png$',p.name)[1]),p.stat().st_mtime_ns)
    options=[]
    for path in head.glob(f'*queue[Cc]*/**/{n}_body_matte_v*.png'):
        paired=path.with_name(path.name.replace('_body_matte_','_paint_fp_'))
        if paired.is_file(): options.append((path,paired))
    mm,pp=max(options,key=lambda pair:version(pair[0]))
    return bits(OWN/'c1'/f'{n}-own.png'),bits(mm),bits(pp),np.zeros((941,1672),bool),mm,pp

if __name__=='__main__':
    for n,p,ws in sources():
        own,m,fp,c,mm,pp=masks_c1(n)
        print(mm,pp,flush=True)
        paths=list(WORK.glob(f'{n}-w[0-9].npy'))
        evidence(n,read(p),[np.load(q) for q in sorted(paths)],(own,m,fp,c))
