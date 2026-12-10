import subprocess, glob, json, numpy as np, hashlib, os
from PIL import Image
res=[]
for f in sorted(glob.glob('out/work/films/*lone pop twice*')):
    s='w' if 'computer' in f else 'p'; win='wide' if s=='w' else 'phoneUpright'; fl='dark' if 'darkest' in f else 'pale'
    pr=subprocess.check_output(['ffprobe','-v','error','-select_streams','v:0','-count_frames','-show_entries','stream=width,height,nb_read_frames,r_frame_rate','-of','csv=p=0',f]).decode().strip()
    rows=[]
    for idx,(i,ago) in {26:(0,6),33:(0,13),20+27+40+6:(1,6),144+4*26+1:(0,6),144+4*(87+13)+2:(1,13)}.items():
        p=f'/tmp/lvl/ff/{s}_{fl}_{idx}.png'
        subprocess.check_call(['ffmpeg','-y','-loglevel','error','-i',f,'-vf',f'select=eq(n\\,{idx})','-vframes','1',p])
        a=np.asarray(Image.open(p).convert('RGB')).astype(float)
        st=np.asarray(Image.open(f'out/work/fl_{s}_{fl}{i}/lone-{win}-t40-p0-a{ago}.png').convert('RGB')).astype(float)
        bare=np.asarray(Image.open(f'out/work/fl_{s}_{fl}{i}/lone-{win}-t40-bare.png').convert('RGB')).astype(float)
        a=a[:,:st.shape[1]]
        j=json.load(open(f'out/work/fl_{s}_{fl}{i}/lone-{win}.json'))['places'][0]['stills'][ago]['laid']
        cx,cy,r=int(j['px']),int(j['py']),int(j['rPx'])
        box=np.s_[max(0,cy-r):cy+r, cx-r:cx+r]
        rows.append({'filmFrame':idx,'popId':i,'tick':ago,'meanOffTheStill':round(float(np.abs(a[box]-st[box]).mean()),2),'meanOffTheBare':round(float(np.abs(a[box]-bare[box]).mean()),2),'theStillOffTheBare':round(float(np.abs(st[box]-bare[box]).mean()),2)})
    res.append({'film':os.path.basename(f),'bytes':os.path.getsize(f),'sha256':hashlib.sha256(open(f,'rb').read()).hexdigest(),'probe':pr,'rows':rows})
    print(s,fl,pr,[(r['filmFrame'],r['meanOffTheStill'],r['meanOffTheBare'],r['theStillOffTheBare']) for r in rows])
json.dump(res,open('/tmp/film_proof.json','w'),indent=1)
