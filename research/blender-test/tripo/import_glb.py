"""Headless Blender: normalize an imported GLB/FBX without baking its rig/actions.

blender -b --factory-startup --python import_glb.py -- horse.glb normalized.blend \
  --source-forward=+x --height-m 1.65 --anchor-xy 0.03 0.0

--height-m is the desired full rest mesh height (not height at withers).
--anchor-xy is the point under the saddle in imported Blender world XY.
--sole-z optionally overrides the automatic lowest rest mesh point when loose
bits lie below the hooves. Without --anchor-xy this is an inspection-only run.
Source facing is the orientation after Blender's format conversion, not the
axis written in glTF/FBX. Determine it and the saddle XY before the final run.
"""
import argparse
import json
import math
from pathlib import Path
import sys

import bpy
from mathutils import Matrix, Vector


YAW = {"+x": 0, "+y": -90, "-x": 180, "-y": 90}


def stats(meshes, transform):
    mins, maxs = [math.inf] * 3, [-math.inf] * 3
    for mesh in meshes:
        to_world = transform @ mesh.matrix_world
        for vertex in mesh.data.vertices:
            world = to_world @ vertex.co
            for axis, value in enumerate(world):
                mins[axis] = min(mins[axis], value)
                maxs[axis] = max(maxs[axis], value)
    if not math.isfinite(maxs[2] - mins[2]) or maxs[2] <= mins[2]:
        raise ValueError("No mesh vertices with a nonzero height.")
    return {"min": mins, "max": maxs, "size": [b - a for a, b in zip(mins, maxs)]}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("output", type=Path, nargs="?")
    parser.add_argument("--source-forward", choices=YAW)
    parser.add_argument("--height-m", type=float)
    parser.add_argument("--anchor-xy", nargs=2, type=float)
    parser.add_argument("--sole-z", type=float)
    args = parser.parse_args(sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else [])
    if args.output and (not args.source_forward or args.height_m is None
                        or args.anchor_xy is None or args.output.suffix.lower() != ".blend"):
        parser.error("Saving requires .blend output, --source-forward, --height-m, and --anchor-xy.")
    values = [v for v in [args.height_m, args.sole_z, *(args.anchor_xy or [])] if v is not None]
    if not all(map(math.isfinite, values)) or (args.height_m is not None and args.height_m <= 0):
        parser.error("Inputs must be finite and --height-m positive.")
    bpy.ops.wm.read_factory_settings(use_empty=True)
    path = str(args.source.resolve())
    ext = args.source.suffix.lower()
    if ext in (".glb", ".gltf"):
        bpy.ops.import_scene.gltf(filepath=path)
    elif ext == ".fbx":
        bpy.ops.import_scene.fbx(filepath=path)
    else:
        parser.error("Expected GLB, GLTF or FBX.")
    scene = bpy.context.scene
    scene.unit_settings.system = "METRIC"
    scene.unit_settings.length_unit = "METERS"
    scene.unit_settings.scale_length = 1.0
    objects = list(scene.objects)
    meshes = [o for o in objects if o.type == "MESH"]
    rigs = [o for o in objects if o.type == "ARMATURE"]
    bpy.context.view_layer.update()
    before = stats(meshes, Matrix.Identity(4))
    for o in meshes:
        o.data.calc_loop_triangles()
    report = {
        "mesh_objects": len(meshes),
        "triangles": sum(len(o.data.loop_triangles) for o in meshes),
        "armatures": {o.name: [bone.name for bone in o.data.bones] for o in rigs},
        "bone_count": sum(len(o.data.bones) for o in rigs),
        "animations": [{"name": action.name, "frames": list(action.frame_range)}
                       for action in bpy.data.actions],
        "bounds_basis": "Imported undeformed mesh vertices; verify animated foot contact separately.",
        "imported_bounds": before,
    }
    if args.output:
        yaw = Matrix.Rotation(math.radians(YAW[args.source_forward]), 4, "Z")
        scale = Matrix.Scale(args.height_m / before["size"][2], 4)
        z = before["min"][2] if args.sole_z is None else args.sole_z
        move = Matrix.Translation(-Vector((*args.anchor_xy, z)))
        transform = scale @ yaw @ move
        report["normalized_bounds_m"] = stats(meshes, transform)
        report["ground_anchor_source"] = [*args.anchor_xy, z]
        root = bpy.data.objects.new("Mount_Origin", None)
        scene.collection.objects.link(root)
        for o in objects:
            if o.parent is None:
                former_world = o.matrix_world.copy()
                o.parent = root
                o.matrix_world = former_world
        root.matrix_world = transform

        # A second untransformed parent gives the mount an actual (0, 0, 0)
        # project-space pivot; the child stores import-normalization offsets.
        pivot = bpy.data.objects.new("Gameplay_Origin_At_Saddle_Projection", None)
        scene.collection.objects.link(pivot)
        root.parent = pivot
        bpy.context.view_layer.update()
        args.output.parent.mkdir(parents=True, exist_ok=True)
        bpy.ops.wm.save_as_mainfile(filepath=str(args.output.resolve()))
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
