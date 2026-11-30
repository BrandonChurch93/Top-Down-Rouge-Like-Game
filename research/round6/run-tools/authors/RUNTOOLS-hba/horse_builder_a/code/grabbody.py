#!/usr/bin/env python3
"""Body mask by OpenCV GrabCut seeded from bodymask.py (horse_builder_a). Seeds: the difference mask eroded 3 px = sure body; the
difference mask grown 25 px = probable body; the rest of the window = probable floor, and the window's 10 px rim = sure floor.
5 iterations. Then closed 2, holes filled, parts under 400 px dropped. Used where the floor picture is a fill and the difference
test misses grey armour on grass.
usage: python3 r6/code/grabbody.py PIC FLOOR x0,y0,x1,y1 OUT.png"""
import sys, numpy as np, cv2
from PIL import Image
from scipy import ndimage
sys.path.insert(0, 'code'); from bodymask import body_mask
def grab_body(pic, floor, box, T=45):
    d = body_mask(pic, floor, box, T); x0, y0, x1, y1 = box
    img = cv2.cvtColor(np.asarray(Image.open(pic).convert('RGB')), cv2.COLOR_RGB2BGR)
    m = np.full(d.shape, cv2.GC_BGD, np.uint8); w = m[y0:y1, x0:x1]; w[:] = cv2.GC_PR_BGD; w[:10] = w[-10:] = cv2.GC_BGD; w[:, :10] = w[:, -10:] = cv2.GC_BGD
    pr = ndimage.binary_dilation(d, iterations=25); m[pr & (m == cv2.GC_PR_BGD)] = cv2.GC_PR_FGD
    m[ndimage.binary_erosion(d, iterations=3)] = cv2.GC_FGD
    bg, fg = np.zeros((1, 65), float), np.zeros((1, 65), float)
    cv2.grabCut(img, m, None, bg, fg, 5, cv2.GC_INIT_WITH_MASK)
    k = (m == cv2.GC_FGD) | (m == cv2.GC_PR_FGD)
    k = ndimage.binary_fill_holes(ndimage.binary_closing(k, iterations=2))
    lab, n = ndimage.label(k); s = ndimage.sum(k, lab, range(1, n + 1)); return np.isin(lab, 1 + np.nonzero(s >= 400)[0])
if __name__ == '__main__':
    m = grab_body(sys.argv[1], sys.argv[2], tuple(map(int, sys.argv[3].split(','))))
    Image.fromarray((m * 255).astype(np.uint8)).save(sys.argv[4]); print('body px', int(m.sum()))
