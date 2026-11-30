#!/usr/bin/env python3
"""Root only. Lists files written while the disk was full and tests the ones that can be tested."""
import os, sys, json, time, calendar, collections
from PIL import Image
lo=calendar.timegm(time.strptime(sys.argv[1],'%Y-%m-%dT%H:%M:%S')); hi=calendar.timegm(time.strptime(sys.argv[2],'%Y-%m-%dT%H:%M:%S'))
W='/home/user/workspace'; skip={'node_modules','ms-playwright','.git','__pycache__'}
hits=[]; 
for root,dirs,files in os.walk(W):
    dirs[:]=[d for d in dirs if d not in skip]
    for f in files:
        p=os.path.join(root,f)
        try: st=os.lstat(p)
        except OSError: continue
        if lo<=st.st_mtime<=hi: hits.append((p,st.st_size,st.st_mtime))
by=collections.Counter('/'.join(p[len(W)+1:].split('/')[:2]) for p,_,_ in hits)
print('files written in the window:',len(hits)); print('  '+'; '.join(f'{k} {v}' for k,v in by.most_common(14)))
bad=[]
for p,s,m in hits:
    e=os.path.splitext(p)[1].lower(); why=None
    if s==0 and e not in ('.log','.lock','.ok','.done',''): why='empty'
    elif e=='.json':
        try: json.load(open(p,encoding='utf-8'))
        except Exception as ex: why='json: '+str(ex)[:50]
    elif e in ('.png','.jpg','.jpeg','.webp'):
        try:
            im=Image.open(p); im.load()
        except Exception as ex: why='image: '+str(ex)[:50]
    elif e in ('.js','.md','.py','.html','.txt','.mjs','.csv'):
        try:
            b=open(p,'rb').read()
            if b and b.count(b'\0'): why='nul bytes'
        except Exception as ex: why=str(ex)[:50]
    if why: bad.append((time.strftime('%H:%M:%S',time.gmtime(m-7*3600)),p[len(W)+1:],s,why))
print('failed a test:',len(bad))
for t,p,s,why in sorted(bad)[:40]: print(f'  {t} MT {s:9d} B  {p}  [{why}]')
