import sys, glob, os
from PIL import Image
for f in (sys.argv[1:] or sorted(glob.glob('crops/*.png'))):
    im=Image.open(f)
    if im.mode=='P': continue
    q=im.convert('RGB').quantize(colors=256, method=Image.MEDIANCUT, dither=Image.NONE)
    q.save(f, optimize=True)
