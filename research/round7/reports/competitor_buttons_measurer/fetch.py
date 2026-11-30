import json,subprocess,re,os
from PIL import Image
out=open('SOURCES.txt','w')
out.write('Fetched '+subprocess.check_output('TZ=America/Boise date',shell=True).decode())
out.write('Lists: https://itunes.apple.com/lookup?id=1528941310&country=us ; https://itunes.apple.com/search?term=vampire+survivors&entity=software&country=us (id 6444525702 Vampire Survivors, Poncle Limited)\n')
sio=json.load(open('sio.json'))['results'][0]
vs=[r for r in json.load(open('vs_search.json'))['results'] if r['trackId']==6444525702][0]
for tag,d in [('sio',sio),('vs',vs)]:
    for k,kt,sizes in [('screenshotUrls','phone',['2778x2778bb','1242x2208bb']),('ipadScreenshotUrls','ipad',['2732x2732bb'])]:
        for i,u in enumerate(d.get(k,[]),1):
            ext=u.rsplit('.',1)[1]
            base=u.rsplit('/',1)[0]
            fn=f'{tag}_{kt}_{i}.{ext}'
            for s in sizes:
                url=f'{base}/{s}.{ext}'
                r=subprocess.run(['curl','-s','-f','-o',fn,url])
                if r.returncode==0 and os.path.getsize(fn)>5000:
                    im=Image.open(fn)
                    print(fn,im.size,url)
                    out.write(f'{fn}\t{im.size[0]}x{im.size[1]}\t{url}\t(listed as {u})\n')
                    break
            else: print('FAIL',u)
out.close()
