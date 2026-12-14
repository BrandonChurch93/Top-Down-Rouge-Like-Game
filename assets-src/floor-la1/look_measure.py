"""assets-src/floor-la1/look_measure.py: the floor read beside the approved LA1, by the pixel (floor pass 5).

    python3 assets-src/floor-la1/look_measure.py <picture at the wide window's pixels a L> ...

Prints one row for the approved LA1's meadow and one for each picture named: a reading, no test. A picture
named is a still or a render of the floor at the wide window (80 pixels a L: tests/world/floors/floor_pixels.py
--out writes them). LA1 is read from the commit (git show HEAD:references/approved/...), its meadow box
scaled to the same pixels a L, so that a blur of so many pixels means the same on both.

What a pixel is, by its hue, its saturation and its value (HSV, hue in degrees):
    earth   hue under EARTH_HUE and saturation over EARTH_SAT (the warm brown and tan of worn ground)
    stone   saturation under STONE_SAT and value over STONE_VALUE (the grey-tan of slabs and pebbles)
    grass   the rest
    dense   where more than DENSE of the pixels round a place are earth (a Gaussian blur of DENSE_PX
            pixels): the bare cores of the wear, as against wear the grass shows through
The picks below are readings of a picture, not sizes of the game. No clock, no random number.
"""
import io, os, subprocess, sys
import numpy as np, cv2
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
LA1 = 'references/approved/Dusk Knight - Approved - LA1 - Land 1 Borderland Keep - 1672x941.png'
# PICK: LA1's meadow, in its own pixels: right of its round tower and under its upper wall, read by eye on
# the picture. And LA1's pixels a L (references/drafts/round-6/extra/ground/pair/NOTE.md, line 8: a slab of
# 40 px is 0.27 L, which is 148; the lead's ruler says 150).
LA1_BOX = (500, 200, 1350, 880)
LA1_PX_PER_L = 150.0
WIDE_PX_PER_L = 80.0
# PICK, by eye on both pictures with each class painted in a flat colour over it: the lines between earth,
# stone and grass.
EARTH_HUE, EARTH_SAT = 48.0, 0.45
STONE_SAT, STONE_VALUE = 0.45, 0.35
DENSE, DENSE_PX = 0.7, 6.0
HUE_BINS = [(20, 30), (30, 40), (40, 50), (50, 60)]

def la1():
    """The approved LA1's meadow at the wide window's pixels a L (uint8 RGB), read from the commit."""
    b = subprocess.run(['git', '-c', 'gc.auto=0', '-c', 'maintenance.auto=false', '-C', ROOT, 'show', 'HEAD:' + LA1], check=True, capture_output=True).stdout
    im = Image.open(io.BytesIO(b)).convert('RGB').crop(LA1_BOX)
    f = WIDE_PX_PER_L / LA1_PX_PER_L
    return np.asarray(im.resize((round(im.width * f), round(im.height * f)), Image.LANCZOS))

def classes(rgb):
    """earth, stone, grass (bool, one a pixel) and the hue in degrees."""
    hsv = cv2.cvtColor(np.ascontiguousarray(rgb, dtype=np.float32) / 255.0, cv2.COLOR_RGB2HSV)
    hue, sat, val = hsv[..., 0], hsv[..., 1], hsv[..., 2]
    stone = (sat < STONE_SAT) & (val > STONE_VALUE)
    earth = (hue < EARTH_HUE) & (sat > EARTH_SAT) & ~stone
    return earth, stone, ~earth & ~stone, hue

def read(rgb):
    a = np.asarray(rgb)[..., :3]
    earth, stone, grass, hue = classes(a)
    near = cv2.GaussianBlur(earth.astype(np.float32), (0, 0), DENSE_PX)
    mean = lambda m: [int(round(v)) for v in a[m].mean(0)] if m.any() else None
    lum = a.astype(np.float32) @ np.array([0.299, 0.587, 0.114], dtype=np.float32)
    return {
        'earth': round(float(earth.mean()), 3), 'dense': round(float((near > DENSE).mean()), 3),
        'earth rgb': mean(earth), 'dense rgb': mean(near > DENSE),
        'stone': round(float(stone.mean()), 3), 'stone rgb': mean(stone),
        'stone p10 p90': [[int(round(v)) for v in np.percentile(a[stone], p, axis=0)] for p in (10, 90)] if stone.any() else None,
        'grass rgb': mean(grass), 'grass sd': round(float(lum[grass].std()), 1),
        'hue': {f'{lo}-{hi}': round(float(((hue >= lo) & (hue < hi)).mean()), 3) for lo, hi in HUE_BINS},
    }

def main():
    print('LA1 meadow', read(la1()))
    for p in sys.argv[1:]:
        print(os.path.basename(p), read(np.asarray(Image.open(p).convert('RGB'))))

if __name__ == '__main__':
    main()
