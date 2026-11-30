"""Body masks for by-code strip lays (protect the painted body from the mark; the body is never painted).
cv2.grabCut inside an author-marked rectangle on the Round 5 clean moment, 6 iterations, then largest component + holes filled.
usage: kbb_bodymask.py KEY SRC x0 y0 x1 y1 -> r6/tmp/lane/KEY_body.png"""
import sys, numpy as np, cv2
from PIL import Image
from scipy import ndimage as ndi
k, src = sys.argv[1], sys.argv[2]; x0, y0, x1, y1 = map(int, sys.argv[3:7])
img = cv2.cvtColor(np.asarray(Image.open(src).convert("RGB")), cv2.COLOR_RGB2BGR)
m = np.zeros(img.shape[:2], np.uint8); bg = np.zeros((1, 65), np.float64); fg = np.zeros((1, 65), np.float64)
cv2.grabCut(img, m, (x0, y0, x1 - x0, y1 - y0), bg, fg, 6, cv2.GC_INIT_WITH_RECT)
b = (m == 1) | (m == 3)
lab, n = ndi.label(b); 
if n: sizes = ndi.sum(b, lab, range(1, n + 1)); b = np.isin(lab, [i + 1 for i, s in enumerate(sizes) if s >= 0.05 * sizes.max()])
b = ndi.binary_fill_holes(b)
Image.fromarray((b * 255).astype(np.uint8)).save(f"/home/user/workspace/r6/tmp/lane/{k}_body.png"); print(k, int(b.sum()))
