#!/usr/bin/env python3
import sys
import numpy as np
from PIL import Image

im = Image.open(sys.argv[1]).convert("RGBA")
a = np.asarray(im)[...,3] > 127
y,x = np.where(a)
print("size", im.size, "foreground px within 6, L/R/T/B", [int(b.sum()) for b in (a[:,:6],a[:,-6:],a[:6,:],a[-6:,:])],
      "nearest edge distances, L/R/T/B", (int(x.min()), a.shape[1]-1-int(x.max()), int(y.min()), a.shape[0]-1-int(y.max())))
