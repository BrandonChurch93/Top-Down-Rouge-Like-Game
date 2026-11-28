"""Shared constants for the Blender test. Do not change without telling /root."""
import math
DIRS = ['E', 'SE', 'S', 'SW', 'W', 'NW', 'N', 'NE']
# Model is built facing +X (screen right, "E"). Camera sits at -Y looking toward +Y, so -Y is "toward the viewer / down-screen" (S).
# To face a direction the ROOT empty is rotated about Z by this yaw (degrees). Camera and light never move.
YAW = {'E': 0, 'SE': -45, 'S': -90, 'SW': -135, 'W': 180, 'NW': 135, 'N': 90, 'NE': 45}
CANVAS = 704            # square frame, px
ORTHO = 6.16            # metres across the frame -> 114.29 px per metre
PX_PER_M = CANVAS / ORTHO
AIM_Z = 1.25            # camera aims at (0,0,AIM_Z)
ELEV_ACE = 25.0         # degrees above horizontal; silhouette fit vs art/ACE knight_0..5 is flat from 15 to 35 (tools/elev_fit.py); 25 chosen
ELEV_HIGH = 65.0
N_GALLOP = 8            # gallop loop frames, phase t = i / N_GALLOP
N_ATTACK = 8
LIGHT_DIR = (-0.45, -0.55, 0.70)   # world-space direction TO the key light (upper left, toward viewer)
# Saddle contract (rest pose, metres, model facing +X, Z up, ground z=0, origin = ground point under the saddle)
SADDLE = (0.0, 0.0, 1.45)          # top of the seat where the rider's pelvis rests
BARREL_HALF_WIDTH = 0.30           # horse half-width at the saddle (rider thighs straddle this)  [changed 8:20 PM]
STIRRUP = (0.10, 0.40, 0.87)       # rider foot (x, |y|, z) at rest  [changed 8:20 PM]

def anchor_px(elev_deg):
    """Pixel (x, y from top) of world origin (0,0,0) in every frame for this camera."""
    el = math.radians(elev_deg)
    return (CANVAS / 2.0, CANVAS / 2.0 + AIM_Z * math.cos(el) * PX_PER_M)
