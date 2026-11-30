"""One authorized Twin Charge border join; no scaling or synthesized body pixels."""
from hashlib import sha256
import json
from pathlib import Path
import sys

import cv2
import numpy as np
from PIL import Image, ImageDraw

S = Path(__file__).resolve().parents[1]
R = S.parent
sys.path.insert(0, str(R / "game/research/round6/tools"))
import danger_check as danger

old = S / "gen/AT170-1_m1_t1.png"
raw = S / "gen/AT170-1_m2a_t2.png"
stem = "AT170-1_m2a_c_t1"
review = (780, 520)
feather = 12


def rgb(p):
    return np.asarray(Image.open(p).convert("RGB"))


def same_or_save(p, pic, **kwargs):
    if p.exists():
        assert np.array_equal(rgb(p), pic), f"Immutable image already exists: {p}"
    else:
        Image.fromarray(pic).save(p, **kwargs)


def rgb_mad(a, b):
    return float(np.abs(a.astype("int16") - b.astype("int16")).mean())


def strip_border(img1, img2):
    def strip(a):
        return np.asarray(Image.fromarray(a).resize((1100, 619), Image.Resampling.LANCZOS))

    m = np.ones((619, 1100), bool)
    m[16:-16, 16:-16] = False
    return rgb_mad(strip(img1)[m], strip(img2)[m])


a, b = rgb(old), rgb(raw)
assert a.shape == b.shape == (1024, 1536, 3), (a.shape, b.shape)
H, W = a.shape[:2]

# Hand-traced support, at the labelled review size: old m1 body, both heads,
# chain and shadow, then new body, both heads, chain and hanging shadow.
# Neither source has a painted mark. The support is conservatively outside
# the visible extremities. Dilation adds a full native feather before blending.
supports = [
    [(21,247),(33,239),(95,233),(140,237),(161,253),(181,261),
     (196,257),(207,231),(232,211),(247,198),(275,176),(312,159),
     (339,157),(364,172),(392,196),(407,278),(411,309),(396,318),
     (307,322),(217,320),(153,315),(105,321),(45,318),(20,311)],
    [(250,336),(272,307),(303,266),(309,239),(315,211),(336,188),
     (371,172),(421,172),(469,173),(509,187),(544,182),(573,169),
     (605,142),(645,125),(676,121),(686,135),(684,158),(708,160),
     (731,163),(736,187),(724,201),(692,218),(649,232),(593,243),
     (550,248),(555,274),(536,301),(526,342),(479,353),(416,350),
     (360,360),(319,367),(275,368),(251,354)],
]
mat = Image.new("L", (W, H))
d = ImageDraw.Draw(mat)
for shape in supports:
    d.polygon([(round(x * W / review[0]), round(y * H / review[1])) for x, y in shape], fill=1)
s = np.asarray(mat) == 1
# Euclidean distance around the complete support. Weight is one throughout
# the support, transitions only inside the grown mask, and zero outside.
dist = cv2.distanceTransform((~s).astype("uint8"), cv2.DIST_L2, cv2.DIST_MASK_PRECISE)
m = dist < feather + 1
t = np.clip((feather + 1 - dist[m]) / feather, 0, 1)
weight = (t * t * (3 - 2 * t))[:, None]
o = a.copy()
o[m] = np.rint(a[m] * (1 - weight) + b[m] * weight).astype("uint8")
outer = np.ones((H, W), bool)
outer[8:-8, 8:-8] = False
assert not m[outer].any()
assert np.array_equal(o[s], b[s])
ex = [int(np.all(o == c, axis=2).sum()) for c in ((205, 36, 73), (230, 57, 98))]
outside, outer8, strip = rgb_mad(a[~m], o[~m]), rgb_mad(a[outer], o[outer]), strip_border(a, o)
assert (outside, outer8, strip, *ex) == (0, 0, 0, 0, 0), (outside, outer8, strip, ex)

png = S / f"gen/{stem}.png"
webp = S / f"clean/{stem}.webp"
same_or_save(png, o)
same_or_save(webp, o, lossless=True, method=6, exact=True)
delta = int(np.any(rgb(webp) != o, axis=2).sum())
assert delta == 0, delta
body, hit, pct, *_ = danger.measure(danger.load(str(png)), [])
assert pct <= 0.10, (body, hit, pct)
Image.fromarray(m.astype("uint8") * 255).save(S / f"tmp/{stem}_join_mask.png")
raw_border = strip_border(a, b)
clean_m1 = rgb(S / "clean/AT170-1_m1_t1.webp")
info = dict(
    sources={p.name: sha256(p.read_bytes()).hexdigest() for p in (old, raw)},
    source_size_px=[W, H], registration="No shifts, scales, cloning or retouching",
    footprint_support_px=int(s.sum()), mask_px=int(m.sum()), mask_share_pct=round(100 * m.mean(), 3),
    feather_px=feather, untouched_outer_8px=True, outside_mask_mad=outside, outer8_mad=outer8,
    generator_own_border_native=round(raw_border, 3), joined_border_vs_native_m1=strip,
    joined_border_vs_q92_m1=round(strip_border(clean_m1, o), 3),
    exact_reserved_RGB=ex, danger_check=[body, hit, pct], decoded_RGB_diff_px=delta,
    flags=["join-by-code", "lossless-join"],
)
stmt = f"Border 0.00 by join: the floor outside the mask is the accepted Round 6 m1's own pixels; the generator's own border measured {raw_border:.3f} of 255. The mask covers {info['mask_share_pct']:.3f}% of the frame."
cmd = "python3 r6/code/AT170-1_m2a_join_knight.py"
(S / f"prompts/{stem}.txt").write_text(f"BY CODE: {cmd}\nInputs r6/gen/{old.name} and r6/gen/{raw.name}.\n{stmt}\nClean file is lossless, and outside the mask it is the accepted Round 6 m1 picture pixel for pixel.\n")


def load(path):
    return json.loads(path.read_text())


def save(path, value):
    path.write_text(json.dumps(value, indent=2, ensure_ascii=False) + "\n")


notes = S / "notes/AT170.json"
n = load(notes)
tile = n["tiles"]["AT170-1"]
tile["m2aJoin"] = dict(note=stmt, detail=info, review="Desk to tick no rim seam/ghost at 200%, whole body/attached shadow, patch does not read at game size. Do not select before acceptance.")
save(notes, n)
tests = S / "tests/AT170-1.json"
e = load(tests)
q = e["entries"][1]
q["pics"] = list(dict.fromkeys(q["pics"] + [stem]))
what = "M2a native 8px rim and outside-mask join gates"
q["code"] = [r for r in q["code"] if r["what"] != what]
q["code"].append(dict(what=what, tool="Native RGB, strip border, danger_check", command=cmd,
                     value="MEASURED " + json.dumps(info),
                     limit="Outer 8 px and outside mask MAD 0, native normalized border ≤9, reserved exact 0/0, danger window ≤0.10%, WebP decodes exactly", **{"pass": True}))
q["reviewer"] = list(dict.fromkeys(q["reviewer"] + ["Join at 200%: no seam at rim, no ghost of m1, new body whole, shadow attached, patch does not read as a patch at game size."]))
save(tests, e)
print(json.dumps(info, indent=2))
