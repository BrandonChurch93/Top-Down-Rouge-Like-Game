import re,subprocess
from PIL import Image
out=open('SOURCES.txt','a')
for tag,pid in [('sio','com.dxx.firenow'),('vs','com.poncle.vampiresurvivors')]:
    page=f'https://play.google.com/store/apps/details?id={pid}&hl=en_US&gl=US'
    out.write(f'Google Play page: {page}\n')
    h=open('gp_'+pid+'.html').read()
    seen=[]
    for u in re.findall(r'<img[^>]*src="(https://play-lh\.googleusercontent\.com/[A-Za-z0-9_-]+)=[^"]*"[^>]*alt="Screenshot image"',h):
        if u not in seen: seen.append(u)
    for i,u in enumerate(seen,1):
        fn=f'{tag}_gp_{i:02d}.png'
        url=u+'=s0'
        subprocess.run(['curl','-s','-f','-o',fn,url])
        im=Image.open(fn)
        ext={'JPEG':'jpg','PNG':'png','WEBP':'webp'}[im.format]
        import os
        nfn=f'{tag}_gp_{i:02d}.{ext}'; os.rename(fn,nfn)
        print(nfn,im.size,im.format)
        out.write(f'{nfn}\t{im.size[0]}x{im.size[1]}\t{url}\n')
out.close()
