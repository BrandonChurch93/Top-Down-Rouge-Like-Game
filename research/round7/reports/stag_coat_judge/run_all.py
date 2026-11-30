from paths import *
import subprocess, sys
from PIL import Image, ImageDraw
ARGS={
 'EN13-5 (R3, white)':['--len_px','101','--near','90,0,5'],
 'EN95-1 (R6 fawn)':['--len_px','101','--want','64,9,30'],
 'EN45-2 (R5 Hart)':['--len_px','178','--near','90,0,5'],
 'EN107-1 (R6 Hart)':['--len_px','178','--want','64,9,30','--ref',P['EN95-1 (R6 fawn)']],
 'EN65-3 (R5 Hart stronger)':['--len_px','178','--near','90,0,5'],
 'EN118-2 (R6 Hart stronger)':['--len_px','178','--want','64,9,30','--ref',P['EN107-1 (R6 Hart)']],
 'EN79-5 (R5 tougher)':['--len_px','101','--want','65,0,-8','--ref',P['EN95-1 (R6 fawn)']],
 'EN131-3 (R6 tougher)':['--len_px','101','--want','65,0,-8','--ref',P['EN95-1 (R6 fawn)']],
}
out=[]
for k,a in ARGS.items():
    tag=k.split()[0]
    cmd=['python3','stag_coat_v2.py','measure',P[k],FLOOR,P['MO15-1 (White Hart)']]+a+['--show',f'show_{tag}.png']
    r=subprocess.run(cmd,capture_output=True,text=True)
    out.append(f'### {k}\n$ '+' '.join(repr(c) if ' ' in c else c for c in cmd)+'\n'+r.stdout+r.stderr)
    if k=='EN118-2 (R6 Hart stronger)':
        cmd=cmd[:6]+['--len_px','178','--ref',P['EN95-1 (R6 fawn)']]
        r=subprocess.run(cmd,capture_output=True,text=True); out.append('(EN118-2 against EN95-1)\n'+'\n'.join(l for l in r.stdout.splitlines() if 'reference' in l))
open('out_v2.txt','w').write('\n'.join(out)); print('\n'.join(out))
W,H=520,400
sheet=Image.new('RGB',(W*4,H*2),(60,60,60))
for i,k in enumerate(ARGS):
    im=Image.open(f'show_{k.split()[0]}.png'); im.thumbnail((W-10,H-30))
    sheet.paste(im,((i%4)*W+5,(i//4)*H+25),im); ImageDraw.Draw(sheet).text(((i%4)*W+8,(i//4)*H+6),k,fill=(255,255,255))
sheet.save('masks_shown.jpg',quality=85)
