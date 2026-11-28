"""Run inside Blender:  blender -b --factory-startup --python tools/preview.py -- --horse dummy --knight dummy --anim gallop --dirs E,SE,S --elev 20 --out out/test
--horse / --knight: 'dummy', 'none', or 'real' (bt/horse.py, bt/knight.py).  --opts JSON passed to both build() calls.  --mut faceplate,icecrown
--frames 0,4 limits frames.  --samples 16."""
import sys, os, json, argparse
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import bpy
from bt import common, look, render, dummy
ap = argparse.ArgumentParser()
ap.add_argument('--horse', default='dummy'); ap.add_argument('--knight', default='dummy'); ap.add_argument('--anim', default='gallop')
ap.add_argument('--dirs', default=','.join(common.DIRS)); ap.add_argument('--elev', type=float, default=common.ELEV_ACE)
ap.add_argument('--out', default='out/test'); ap.add_argument('--opts', default='{}'); ap.add_argument('--mut', default='')
ap.add_argument('--frames', default=''); ap.add_argument('--samples', type=int, default=16); ap.add_argument('--n', type=int, default=0)
ap.add_argument('--save', default='')
a = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else [])
opts = json.loads(a.opts); opts.setdefault('rider_stirrups', True); opts.setdefault('horse_stirrups', False)   # the rider owns the stirrup irons
for role, pair in opts.get('colours', {}).items(): look.OVERRIDE[role] = tuple(pair)
sc, root = render.new_scene()
H = K = None
if a.horse == 'dummy':
    H = dummy.build_horse(root, opts); hpose = dummy.pose_horse
elif a.horse == 'real':
    from bt import horse
    H = horse.build(root, opts); hpose = horse.pose
    for m in [m for m in a.mut.split(',') if m]: horse.add_mutation(H, m, opts)
if a.knight == 'dummy':
    K = dummy.build_knight(root, H, opts); kpose = dummy.pose_knight
elif a.knight == 'real':
    from bt import knight
    K = knight.build(root, H, opts); kpose = knight.pose
def set_pose(anim, t):
    if H: hpose(H, anim, t)
    if K: kpose(K, H, anim, t)
    if H and K and a.horse == 'real' and isinstance(K, dict) and K.get('rein_grip_world') is not None and hasattr(horse, 'follow_reins'):
        horse.follow_reins(H, K['rein_grip_world'])
n = a.n or (common.N_ATTACK if a.anim == 'attack' else common.N_GALLOP)
frames = [int(f) for f in a.frames.split(',')] if a.frames else None
if a.save:
    set_pose(a.anim, 0.0); bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(a.save))
render.render_set(sc, root, set_pose, a.out, anim=a.anim, n=n, dirs=a.dirs.split(','), elev=a.elev, samples=a.samples, frames=frames)
