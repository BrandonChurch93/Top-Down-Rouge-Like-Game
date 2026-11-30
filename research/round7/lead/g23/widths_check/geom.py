"""Lead's own checks for RULING-WIDTHS.md. Grid geometry, 0.01 L cells.

Rule being checked (LR458 as restated in WD1): a place counts as a way out when a
clear disk 1.16 L across fits there: its centre 1.05 L or more from every damage
shape (the card's shape, not the paint) and 0.58 L or more from every solid.
"In reach" = the rider's ground pivot can get to any point of such a disk.
"""
import numpy as np
from scipy.ndimage import distance_transform_edt as edt

RES = 0.01
HALF = 13.0
N = int(round(2 * HALF / RES)) + 1
ax = np.linspace(-HALF, HALF, N)
X, Y = np.meshgrid(ax, ax)          # X[i,j] = ax[j], Y[i,j] = ax[i]
R = np.hypot(X, Y)
TH = np.degrees(np.arctan2(Y, X))   # -180..180

D_DMG = 1.05     # disk centre to a damage shape
D_SOL = 0.58     # disk centre to a solid
R_DISK = 0.58
OUTSET = 0.47

def idx(x, y):
    return int(round((y + HALF) / RES)), int(round((x + HALF) / RES))

def dist_to(mask):
    """distance in L from every cell to the nearest True cell of mask"""
    if not mask.any():
        return np.full(mask.shape, 1e9)
    return edt(~mask) * RES

def line_mask(bearing_deg, width, length, origin=(0.0, 0.0), start=0.0):
    b = np.radians(bearing_deg)
    dx, dy = X - origin[0], Y - origin[1]
    along = dx * np.cos(b) + dy * np.sin(b)
    across = -dx * np.sin(b) + dy * np.cos(b)
    return (along >= start) & (along <= length) & (np.abs(across) <= width / 2)

def sector_mask(centre_deg, full_deg, r0, r1):
    d = (TH - centre_deg + 180) % 360 - 180
    return (np.abs(d) <= full_deg / 2) & (R >= r0) & (R <= r1)

def counted_floor(damage, solid=None, floor=None):
    """cells that belong to some counted disk"""
    ok = dist_to(damage) >= D_DMG - 1e-9
    if solid is not None:
        ok &= dist_to(solid) >= D_SOL - 1e-9
    if floor is not None:
        ok &= floor
    if not ok.any():
        return ok, ok
    return ok, (edt(~ok) * RES <= R_DISK + 1e-9)

def ride_to(counted, x, y):
    """straight ride from (x, y) to the nearest counted cell"""
    if not counted.any():
        return float('inf')
    d = edt(~counted) * RES
    i, j = idx(x, y)
    return float(d[i, j])
