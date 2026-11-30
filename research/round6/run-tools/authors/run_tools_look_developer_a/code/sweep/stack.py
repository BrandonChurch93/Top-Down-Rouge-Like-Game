import sys
from PIL import Image
outs=sys.argv[1]; ims=[Image.open(f) for f in sys.argv[2:]]
o=Image.new('RGB',(max(i.width for i in ims),sum(i.height for i in ims)+4*len(ims)),(255,0,255)); y=0
for i in ims: o.paste(i,(0,y)); y+=i.height+4
o.save(outs)
