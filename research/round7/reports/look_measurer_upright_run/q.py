import sys, os
from PIL import Image
for f in sys.argv[1:]:
    im=Image.open(f)
    if im.mode=='P': continue
    im.convert('RGB').quantize(160, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).save(f, optimize=True)
