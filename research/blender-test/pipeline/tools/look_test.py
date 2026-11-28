"""Look-dev test figure (inside Blender). Smooth stand-in shapes using the real material roles, rendered through
bt.render.render_set so the pass/ink pipeline is exercised.
  bash tools/bl.sh tools/look_test.py -- --out out/lt --dirs E,SE --frames 0 --elev 20
"""
import sys, os, math, argparse
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
import bpy, bmesh
from mathutils import Vector, Matrix
from bt import common, look, render

ap = argparse.ArgumentParser()
ap.add_argument('--out', default='out/lt'); ap.add_argument('--dirs', default='E')
ap.add_argument('--frames', default='0'); ap.add_argument('--elev', type=float, default=common.ELEV_ACE)
ap.add_argument('--samples', type=int, default=16); ap.add_argument('--knight', default='test'); ap.add_argument('--n', type=int, default=8)
a = ap.parse_args(sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else [])

sc, root = render.new_scene()

def fin(o, role, parent=root, smooth=True, sub=0):
    o.data.materials.append(look.mat(role))
    if smooth:
        for p in o.data.polygons: p.use_smooth = True
    if sub:
        m = o.modifiers.new('sub', 'SUBSURF'); m.levels = m.render_levels = sub
    o.parent = parent
    return o

def ell(name, loc, scale, role, rot=(0, 0, 0), sub=1, seg=24):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=seg // 2, location=loc, rotation=rot)
    o = bpy.context.object; o.name = name; o.scale = scale; bpy.ops.object.transform_apply(scale=True)
    return fin(o, role, sub=sub)

def cyl(name, p0, p1, r, role, seg=16, r1=None):
    p0, p1 = Vector(p0), Vector(p1); d = p1 - p0
    bpy.ops.mesh.primitive_cone_add(vertices=seg, radius1=r, radius2=r if r1 is None else r1, depth=d.length,
                                    location=(p0 + p1) / 2)
    o = bpy.context.object; o.name = name
    o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler()
    return fin(o, role)

def torus(name, loc, R, r, role, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, location=loc, rotation=rot, major_segments=32, minor_segments=8)
    o = bpy.context.object; o.name = name
    return fin(o, role)

def cloth(name, verts_fn, nu, nv, role, thick=0.03, panel=None):
    """Grid sheet with real thickness, UVMap where panel=(u0,u1,v0,v1) of the grid maps to the 0..1 emblem square."""
    bm = bmesh.new(); vs = [[bm.verts.new(verts_fn(i / nu, j / nv)) for j in range(nv + 1)] for i in range(nu + 1)]
    uvl = bm.loops.layers.uv.new('UVMap')
    for i in range(nu):
        for j in range(nv):
            f = bm.faces.new((vs[i][j], vs[i + 1][j], vs[i + 1][j + 1], vs[i][j + 1]))
            for lp, (di, dj) in zip(f.loops, ((0, 0), (1, 0), (1, 1), (0, 1))):
                u, v = (i + di) / nu, (j + dj) / nv
                if panel:
                    u0, u1, v0, v1 = panel; u, v = (u - u0) / (u1 - u0), (v - v0) / (v1 - v0)
                lp[uvl].uv = (u, v)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o)
    s = o.modifiers.new('thick', 'SOLIDIFY'); s.thickness = thick; s.offset = 0
    return fin(o, role, sub=1)

# ---- horse (smooth blobs)
ell('H_body', (-0.12, 0, 1.18), (1.0, 0.33, 0.40), 'horse_coat', rot=(0, 0.06, 0), sub=1)
ell('H_chest', (0.55, 0, 1.25), (0.36, 0.30, 0.42), 'horse_coat')
ell('H_rump', (-0.75, 0, 1.25), (0.38, 0.32, 0.38), 'horse_coat')
ell('H_neck', (0.95, 0, 1.65), (0.42, 0.20, 0.25), 'horse_coat', rot=(0, -0.75, 0))
bpy.ops.mesh.primitive_monkey_add(location=(1.45, 0, 1.85), rotation=(0, 0.6, math.pi / 2)); o = bpy.context.object
o.name = 'H_head'; o.scale = (0.24, 0.42, 0.24); bpy.ops.object.transform_apply(scale=True); fin(o, 'horse_coat', sub=1)
ell('H_mane', (0.85, 0, 1.85), (0.40, 0.10, 0.12), 'horse_dark', rot=(0, -0.75, 0))
ell('H_tail', (-1.35, 0, 1.15), (0.45, 0.10, 0.12), 'horse_dark', rot=(0, 0.7, 0))
for i, (x, y, k) in enumerate([(0.6, -0.18, 0.5), (0.5, 0.18, -0.3), (-0.75, -0.18, -0.4), (-0.85, 0.18, 0.4)]):
    top = Vector((x, y, 1.0)); knee = top + Vector((0.18 * k, 0, -0.45)); foot = knee + Vector((-0.1 * k, 0, -0.45))
    cyl('H_leg%da' % i, top, knee, 0.085, 'horse_coat'); cyl('H_leg%db' % i, knee, foot + Vector((0, 0, 0.1)), 0.06, 'horse_dark')
    cyl('H_hoof%d' % i, foot + Vector((0, 0, 0.1)), foot, 0.075, 'hoof', r1=0.085)
# caparison: draped sheet each side
for s in (-1, 1):
    cloth('H_caparison%s' % ('R' if s < 0 else 'L'),
          lambda u, v, s=s: Vector((-0.75 + 1.4 * u, s * (0.36 + 0.05 * math.sin(v * 3)), 1.45 - 0.62 * v + 0.05 * math.sin(u * 9) * v)),
          16, 8, 'caparison', thick=0.025, panel=(0.15, 0.55, 0.1, 0.85))
torus('H_trim', (-0.05, 0, 1.0), 0.6, 0.025, 'trim', rot=(0, 0, 0))
ell('H_saddle', (0.0, 0, 1.45), (0.32, 0.30, 0.07), 'leather')
# ---- knight
if a.knight == 'real':
    from bt import dummy, knight
    H = dummy.build_horse(root)
    for o in [o for o in sc.objects if o.name.startswith('H_') and o.type == 'MESH' and o.parent == H['rig']]:
        bpy.data.objects.remove(o)
    K = knight.build(root, H, {})
    knight.pose(K, H, 'gallop', 0.0)
sx, sy, sz = common.SADDLE
if a.knight != 'real':
    ell('K_breastplate', (sx + 0.02, 0, sz + 0.45), (0.21, 0.25, 0.32), 'steel', sub=1)
    torus('K_belt', (sx + 0.02, 0, sz + 0.2), 0.22, 0.03, 'gold', rot=(0, 0.0, 0))
    ell('K_helmet', (sx + 0.06, 0, sz + 0.98), (0.15, 0.14, 0.18), 'steel')
    cyl('K_visor', (sx + 0.17, -0.05, sz + 0.97), (sx + 0.17, 0.05, sz + 0.97), 0.035, 'gold')
    ell('K_plume', (sx - 0.22, 0, sz + 1.2), (0.35, 0.06, 0.10), 'plume', rot=(0, 0.35, 0))
    for s in (-1, 1):
        ell('K_pauldron%d' % s, (sx, s * 0.27, sz + 0.68), (0.14, 0.13, 0.11), 'steel')
        torus('K_pauldron_trim%d' % s, (sx, s * 0.27, sz + 0.64), 0.12, 0.018, 'gold')
        cyl('K_thigh%d' % s, (sx + 0.0, s * 0.36, sz + 0.05), (sx + 0.32, s * 0.40, sz - 0.18), 0.085, 'steel')
        cyl('K_shin%d' % s, (sx + 0.32, s * 0.41, sz - 0.18), (sx + 0.12, s * 0.42, sz - 0.62), 0.07, 'steel_dark')
        ell('K_knee%d' % s, (sx + 0.33, s * 0.42, sz - 0.18), (0.08, 0.07, 0.08), 'steel')
    cyl('K_arm', (sx, -0.30, sz + 0.62), (sx + 0.25, -0.36, sz + 0.40), 0.07, 'steel')
    cyl('K_fore', (sx + 0.25, -0.36, sz + 0.40), (sx + 0.48, -0.38, sz + 0.38), 0.06, 'steel')
    cyl('K_lance', (sx - 0.6, -0.38, sz + 0.32), (sx + 2.4, -0.38, sz + 0.55), 0.045, 'lance_shaft', r1=0.03)
    cyl('K_lance_tip', (sx + 2.4, -0.38, sz + 0.55), (sx + 2.75, -0.38, sz + 0.58), 0.05, 'lance_tip', r1=0.0)
    cloth('K_cloak', lambda u, v: Vector((sx - 0.15 - 1.9 * u, (v - 0.5) * (0.5 + 0.5 * u) + 0.06 * math.sin(u * 7),
                                           sz + 0.70 - 0.45 * u + 0.15 * math.sin(u * 6 + v * 3) - 0.25 * v * u)),
          14, 6, 'cloak', thick=0.03, panel=(0.3, 0.75, 0.0, 1.0))
bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.12, location=(1.62, 0, 2.08)); o = bpy.context.object
o.name = 'M_icecrown'; o.scale = (1, 1, 0.8); fin(o, 'ice', smooth=False)

def set_pose(anim, t):
    pass
frames = [int(f) for f in a.frames.split(',')]
render.render_set(sc, root, set_pose, a.out, n=a.n, dirs=a.dirs.split(','), elev=a.elev, samples=a.samples, frames=frames)
