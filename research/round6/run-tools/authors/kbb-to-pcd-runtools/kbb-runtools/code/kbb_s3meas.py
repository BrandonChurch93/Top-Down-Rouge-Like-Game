"""Round 6 strip sheet S3 measurements (knight_builder_b).
border: mean absolute difference (0-255) of an 8% border ring of picture A vs picture B, both resized to 1100 px wide.
de76: count pixels within dE76 20 of #CD2449 and of #E63962 (CIE Lab, skimage).
"""
import sys, numpy as np
from PIL import Image
from skimage.color import rgb2lab
def load(p, w=1100):
    im = Image.open(p).convert("RGB"); h = round(im.height * w / im.width); return np.asarray(im.resize((w, h), Image.LANCZOS)).astype(float)
def border(a, b, f=0.08):
    A, B = load(a), load(b); h = min(A.shape[0], B.shape[0]); A, B = A[:h], B[:h]
    m = np.zeros(A.shape[:2], bool); bw, bh = int(A.shape[1]*f), int(h*f); m[:bh] = m[-bh:] = True; m[:, :bw] = m[:, -bw:] = True
    return float(np.abs(A - B)[m].mean())
def de76(p):
    lab = rgb2lab(np.asarray(Image.open(p).convert("RGB")) / 255.0); out = {}
    for hx in ("CD2449", "E63962"):
        c = rgb2lab(np.array([[[int(hx[i:i+2], 16) / 255 for i in (0, 2, 4)]]]))[0, 0]
        d = np.sqrt(((lab - c) ** 2).sum(-1)); out[hx] = int((d <= 20).sum())
    return out
if __name__ == "__main__":
    if sys.argv[1] == "border": print(f"border MAD {border(sys.argv[2], sys.argv[3]):.2f}/255")
    else: print("dE76<=20 pixel counts", de76(sys.argv[2]))
def border_shift(a, b, f=0.08, r=24, step=2):
    """Smallest border MAD over integer shifts of A against B within +-r px (1100 px frame), and the shift."""
    A, B = load(a), load(b); h = min(A.shape[0], B.shape[0]); A, B = A[:h], B[:h]; best = (1e9, 0, 0)
    bw, bh = int(A.shape[1]*f), int(h*f)
    for dy in range(-r, r+1, step):
        for dx in range(-r, r+1, step):
            As = A[max(dy,0):h+min(dy,0), max(dx,0):A.shape[1]+min(dx,0)]; Bs = B[max(-dy,0):h+min(-dy,0), max(-dx,0):B.shape[1]+min(-dx,0)]
            m = np.zeros(As.shape[:2], bool); m[:bh] = m[-bh:] = True; m[:, :bw] = m[:, -bw:] = True
            v = float(np.abs(As - Bs)[m].mean()); best = min(best, (v, dx, dy))
    return best
