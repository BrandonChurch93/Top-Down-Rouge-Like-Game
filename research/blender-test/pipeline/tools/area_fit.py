"""Silhouette-area scale check: prints the factor that makes the Blender E gallop frames' mean opaque area equal the
painted knight's, given the height-matched display scale.   python3 tools/area_fit.py [frames/plain]"""
import sys, glob, os, numpy as np
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def st(p):
    a = np.asarray(Image.open(p).convert('RGBA'))[..., 3] > 10; ys, xs = np.nonzero(a)
    return ys.max() - ys.min() + 1, xs.max() - xs.min() + 1, a.sum()
P = [st(f) for f in sorted(glob.glob(os.path.join(R, 'kit/refs/knight_[0-5].png')))]
B = [st(f) for f in sorted(glob.glob(os.path.join(sys.argv[1] if len(sys.argv) > 1 else os.path.join(R, 'frames/plain'), 'E_0*.png')))]
ph, pw, pa = [np.mean([p[i] for p in P]) for i in range(3)]; bh, bw, ba = [np.mean([b[i] for b in B]) for i in range(3)]
s = 121.75 / ph; k = 121.75 / bh
print('painted on screen: h %.1f w %.1f area %.0f' % (ph * s, pw * s, pa * s * s))
print('blender at height match (scale %.4f): h %.1f w %.1f area %.0f' % (k, bh * k, bw * k, ba * k * k))
print('area-match factor %.3f' % ((pa * s * s) / (ba * k * k)) ** 0.5)
