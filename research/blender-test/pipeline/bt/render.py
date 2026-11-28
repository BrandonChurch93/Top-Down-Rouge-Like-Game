"""Render driver. Fixed camera and light; the ROOT empty turns to face each direction."""
import bpy, math, os, json, time
from . import common, look

def new_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    root = bpy.data.objects.new('ROOT', None); sc.collection.objects.link(root)
    return sc, root

def camera(sc, elev_deg):
    cam = bpy.data.cameras.new('Cam'); cam.type = 'ORTHO'; cam.ortho_scale = common.ORTHO
    cam.clip_start = 0.1; cam.clip_end = 100
    co = bpy.data.objects.new('Cam', cam); sc.collection.objects.link(co); sc.camera = co
    el = math.radians(elev_deg); d = 30.0
    co.location = (0, -d * math.cos(el), common.AIM_Z + d * math.sin(el))
    co.rotation_euler = (math.pi / 2 - el, 0, 0)
    sc.render.resolution_x = sc.render.resolution_y = common.CANVAS; sc.render.resolution_percentage = 100
    return co

def render_set(sc, root, set_pose, out_dir, anim='gallop', n=None, dirs=None, elev=None, samples=16, frames=None):
    """set_pose(anim, t) poses everything for loop phase t in [0,1). Writes <out_dir>/<DIR>_<ff>.png and meta.json."""
    n = n or common.N_GALLOP; dirs = dirs or common.DIRS; elev = common.ELEV_ACE if elev is None else elev
    os.makedirs(out_dir, exist_ok=True)
    if sc.camera is None: camera(sc, elev)
    look.setup_render(sc, samples)
    times = []
    for d in dirs:
        root.rotation_euler = (0, 0, math.radians(common.YAW[d]))
        for i in (frames if frames is not None else range(n)):
            set_pose(anim, i / float(n))
            bpy.context.view_layer.update()
            sc.render.filepath = os.path.join(out_dir, '%s_%02d.png' % (d, i))
            t0 = time.time(); bpy.ops.render.render(write_still=True); times.append(time.time() - t0)
    ax, ay = common.anchor_px(elev)
    meta = {'anim': anim, 'frames': n, 'dirs': dirs, 'elev': elev, 'canvas': common.CANVAS, 'px_per_m': common.PX_PER_M,
            'anchor_px': [ax, ay], 'render_seconds_per_frame': round(sum(times) / max(1, len(times)), 3), 'samples': samples}
    json.dump(meta, open(os.path.join(out_dir, 'meta.json'), 'w'), indent=1)
    print('RENDERED', len(times), 'frames, mean s/frame', meta['render_seconds_per_frame'])
    return meta
