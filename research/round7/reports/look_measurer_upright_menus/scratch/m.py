"""m.py key x0 y0 x1 y1 name  -> crops/<key>_<name>.png via the lead's ruler.py (zoom chosen so the long edge stays under 1560 px and the area under 1,000,000)"""
import sys, subprocess; sys.path.insert(0,'scratch')
from refs import R
from PIL import Image
key,x0,y0,x1,y1,name=sys.argv[1],*[int(v) for v in sys.argv[2:6]],sys.argv[6]
im=Image.open(R[key]); W,H=im.size; x0=max(0,x0);y0=max(0,y0);x1=min(W,x1);y1=min(H,y1)
w,h=x1-x0,y1-y0; z=12
while z>1 and ((w*z+92)*(h*z+92)>1000000 or max(w*z+92,h*z+92)>2000): z-=1
mx=(w*z+92)*(h*z+92)+1
out=f'crops/{key}_{name}.png'
subprocess.run(['python3','/home/user/workspace/dk_decisions/round7/lead/g2/look/ruler.py',R[key],str(x0),str(y0),str(x1),str(y1),out,'--ptw','393','--max',str(mx)])
subprocess.run(['python3','scratch/shrink.py',out])
