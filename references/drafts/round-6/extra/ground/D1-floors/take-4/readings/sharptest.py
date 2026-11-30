"""sharptest.py - T5 sharpness against LA1 at the same slab scale (40 px slab side; LA1's horizontal scale is untilted).
Measure: S = rms(L - Gx1) / rms(Gx1 - Gx4) on CIE L*, Gaussian blurs along x only (sigma 1 px and 4 px), so LA1's vertical squash
does not enter. S is the fine-detail energy (period of about 2 to 6 px) over the mid-detail energy (about 6 to 25 px), so overall contrast cancels.
Pass: S_take >= (1 - TOL5) * S_LA1, TOL5 = 0.15. 'Reads sharper' (take 4 over take 1): S4 > S1 by more than the half-to-half spread of each."""
import sys, json, cv2, numpy as np
TOL5 = 0.15
LA1_BOXES = [(640, 620, 980, 830), (320, 180, 600, 360), (1150, 340, 1450, 520), (1050, 140, 1300, 240)]
def L_of(bgr): return cv2.cvtColor(bgr.astype(np.float32) / 255, cv2.COLOR_BGR2Lab)[..., 0]
def gx(L, s): return cv2.GaussianBlur(L, (0, 1), sigmaX=s, sigmaY=1e-6) if False else cv2.sepFilter2D(L, -1, cv2.getGaussianKernel(int(8*s)|1, s), np.array([[1.0]]))
def S(L):
    g1, g4 = gx(L, 1.0), gx(L, 4.0); c = 12
    hi = (L - g1)[:, c:-c]; mid = (g1 - g4)[:, c:-c]
    return float(np.sqrt((hi ** 2).mean()) / np.sqrt((mid ** 2).mean()))
def S_la1(img):
    L = L_of(img); return [S(L[y0:y1, x0:x1]) for x0, y0, x1, y1 in LA1_BOXES]
def S_take(img):
    L = L_of(img); h = L.shape[0] // 2
    return dict(whole=S(L), top_half=S(L[:h]), bottom_half=S(L[h:]))
if __name__ == '__main__':
    la1 = cv2.imread(sys.argv[1]); ref = float(np.mean(S_la1(la1)))
    out = dict(S_LA1_boxes=[round(v, 4) for v in S_la1(la1)], S_LA1=round(ref, 4), TOL5=TOL5, floor=round((1 - TOL5) * ref, 4))
    for p in sys.argv[2:]:
        r = S_take(cv2.imread(p)); r = {k: round(v, 4) for k, v in r.items()}; r['ratio_to_LA1'] = round(r['whole'] / ref, 4); r['pass_'] = bool(r['whole'] >= (1 - TOL5) * ref)
        out[p] = r
    print(json.dumps(out, indent=1))
