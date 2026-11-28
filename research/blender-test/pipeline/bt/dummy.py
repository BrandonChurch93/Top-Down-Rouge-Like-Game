"""Box stand-ins that obey the contract, so each builder can test without the other's work.
dummy.build_horse(root) / dummy.pose_horse(H, anim, t)   dummy.build_knight(root, H) / dummy.pose_knight(K, H, anim, t)
Real modules: bt/horse.py and bt/knight.py expose build(...) and pose(...) with the same signatures (see CONTRACT.md)."""
import bpy, math
from mathutils import Vector, Matrix, Euler
from . import common, look

def box(name, size, loc, role, parent=None, bone=None):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.object; o.name = name; o.scale = size
    bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(look.mat(role))
    if parent is not None:
        attach(o, parent, bone)
    return o

def attach(o, rig, bone=None):
    """Parent object o to rig (optionally to one bone) keeping its current world position."""
    bpy.context.view_layer.update()
    mw = o.matrix_world.copy()
    o.parent = rig
    if bone:
        o.parent_type = 'BONE'; o.parent_bone = bone
    bpy.context.view_layer.update()
    o.matrix_world = mw

def make_rig(name, bones, root):
    """bones: list of (name, head, tail, parent or None). Returns armature object parented to root."""
    arm = bpy.data.armatures.new(name); rig = bpy.data.objects.new(name, arm)
    bpy.context.scene.collection.objects.link(rig)
    bpy.context.view_layer.objects.active = rig
    bpy.ops.object.mode_set(mode='EDIT')
    for n, h, t, p in bones:
        b = arm.edit_bones.new(n); b.head = h; b.tail = t
        if p: b.parent = arm.edit_bones[p]
    bpy.ops.object.mode_set(mode='OBJECT')
    for pb in rig.pose.bones: pb.rotation_mode = 'XYZ'
    rig.parent = root
    return rig

def build_horse(root, opts=None):
    sx, sy, sz = common.SADDLE
    rig = make_rig('HorseRig', [
        ('root', (0, 0, 0), (0, 0, 0.3), None),
        ('body', (-0.8, 0, 1.2), (0.6, 0, 1.25), 'root'),
        ('att_saddle', (sx, sy, sz), (sx, sy, sz + 0.2), 'body'),
        ('neck', (0.6, 0, 1.35), (1.2, 0, 1.9), 'body'),
        ('head', (1.2, 0, 1.9), (1.75, 0, 1.7), 'neck'),
        ('att_head', (1.45, 0, 1.85), (1.45, 0, 2.05), 'head'),
    ], root)
    box('H_body', (1.7, 2 * common.BARREL_HALF_WIDTH, 0.6), (-0.1, 0, 1.15), 'horse_coat', rig, 'body')
    box('H_neck', (0.8, 0.25, 0.35), (0.9, 0, 1.6), 'horse_coat', rig, 'neck')
    box('H_head', (0.6, 0.22, 0.28), (1.47, 0, 1.8), 'horse_coat', rig, 'head')
    for i, (x, y) in enumerate([(0.55, 0.2), (0.55, -0.2), (-0.75, 0.2), (-0.75, -0.2)]):
        box('H_leg%d' % i, (0.14, 0.14, 0.9), (x, y, 0.45), 'horse_dark', rig, 'body')
    return {'rig': rig, 'root': root}

def pose_horse(H, anim, t):
    pb = H['rig'].pose.bones
    a = 2 * math.pi * t
    pb['body'].location = (0, 0.10 * math.sin(a), 0)          # bone-local: this is a bob along the bone's Y... kept simple
    pb['body'].rotation_euler = (0, 0, 0.06 * math.sin(a + 1.0))
    pb['neck'].rotation_euler = (0, 0, 0.10 * math.sin(a + 2.0))

def saddle_matrix(H):
    """World matrix of the saddle attachment bone (after posing). Knight code uses this, nothing else, to sit."""
    bpy.context.view_layer.update()
    rig = H['rig']
    return rig.matrix_world @ rig.pose.bones['att_saddle'].matrix

def build_knight(root, H, opts=None):
    """The knight rig is bone-parented to HorseRig:att_saddle, so it follows the horse in every frame and direction."""
    sx, sy, sz = common.SADDLE
    rig = make_rig('KnightRig', [
        ('pelvis', (sx, 0, sz), (sx, 0, sz + 0.25), None),
        ('chest', (sx, 0, sz + 0.25), (sx + 0.05, 0, sz + 0.75), 'pelvis'),
        ('head', (sx + 0.05, 0, sz + 0.8), (sx + 0.05, 0, sz + 1.15), 'chest'),
        ('att_hand.R', (sx + 0.45, -0.38, sz + 0.35), (sx + 0.75, -0.38, sz + 0.40), 'chest'),
    ], root)
    attach(rig, H['rig'], 'att_saddle')
    box('K_torso', (0.42, 0.55, 0.75), (sx, 0, sz + 0.40), 'steel', rig, 'chest')
    box('K_head', (0.30, 0.30, 0.34), (sx + 0.05, 0, sz + 0.98), 'steel', rig, 'head')
    box('K_plume', (0.5, 0.08, 0.25), (sx - 0.2, 0, sz + 1.25), 'plume', rig, 'head')
    box('K_cloak', (1.5, 0.7, 0.06), (sx - 0.95, 0, sz + 0.55), 'cloak', rig, 'chest')
    for s in (1, -1):
        box('K_leg%d' % s, (0.2, 0.16, 0.75), (sx + 0.08, s * 0.40, sz - 0.33), 'steel_dark', rig, 'pelvis')
    box('K_lance', (3.4, 0.07, 0.07), (sx + 1.0, -0.38, sz + 0.40), 'lance_shaft', rig, 'att_hand.R')
    return {'rig': rig}

def pose_knight(K, H, anim, t):
    pb = K['rig'].pose.bones
    a = 2 * math.pi * t
    pb['chest'].rotation_euler = (0, 0, 0.05 * math.sin(a + 0.5))
