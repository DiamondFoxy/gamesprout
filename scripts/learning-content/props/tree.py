"""Makes the tree for the task about a picture instead of a model, with a camera and
lamps already in place.

  blender --background --factory-startup --python scripts/learning-content/props/tree.py
"""

import math
import os
import random

import bmesh
import bpy
from mathutils import Matrix, Vector

here = os.path.dirname(os.path.abspath(__file__))
for thing in list(bpy.data.objects):
    bpy.data.objects.remove(thing)
random.seed(4)
bm = bmesh.new()


def branch(a, b, thick, thin, sides=10):
    way = b - a
    turn = Matrix.Translation(a + way / 2) @ way.to_track_quat("Z", "Y").to_matrix().to_4x4()
    bmesh.ops.create_cone(
        bm, cap_ends=True, segments=sides, radius1=thick, radius2=thin, depth=way.length, matrix=turn
    )


top = Vector((0.05, 0, 2.2))
branch(Vector((0, 0, 0)), top, 0.16, 0.09)
wood = len(bm.faces)
places = [Vector((0, 0, 3.1))]
for i in range(7):
    a = i * math.tau / 7 + random.uniform(-0.3, 0.3)
    end = Vector((math.cos(a) * 0.95, math.sin(a) * 0.95, random.uniform(2.1, 2.9)))
    branch(Vector((0.03, 0, random.uniform(1.3, 1.9))), end, 0.06, 0.03, 8)
    places.append(end)
for face in bm.faces:
    face.material_index = 0
wood = set(bm.faces)
for place in places:
    turn = Matrix.Translation(place) @ Matrix.Diagonal((0.62, 0.62, 0.5, 1))
    new = bmesh.ops.create_icosphere(bm, subdivisions=4, radius=1, matrix=turn)["verts"]
    for vertex in new:
        out = vertex.co - place
        vertex.co = place + out * random.uniform(0.9, 1.12)
for face in bm.faces:
    if face not in wood:
        face.material_index = 1
mesh = bpy.data.meshes.new("Tree")
bm.to_mesh(mesh)
for name, color in (("Bark", (0.16, 0.08, 0.03)), ("Leaves", (0.08, 0.22, 0.04))):
    look = bpy.data.materials.new(name)
    look.diffuse_color = (*color, 1)
    shader = look.node_tree.nodes["Principled BSDF"].inputs
    shader["Base Color"].default_value = (*color, 1)
    shader["Roughness"].default_value = 0.9
    mesh.materials.append(look)
tree = bpy.data.objects.new("Tree", mesh)
scene = bpy.context.scene
bpy.data.collections["Collection"].objects.link(tree)
print("TREE", sum(len(p.vertices) - 2 for p in mesh.polygons))
stage = bpy.data.collections.new("Stage")
scene.collection.children.link(stage)
eye = bpy.data.cameras.new("Camera")
eye.type = "ORTHO"
eye.ortho_scale = 4
camera = bpy.data.objects.new("Camera", eye)
camera.location = (0, -10, 2)
camera.rotation_euler = (math.pi / 2, 0, 0)
stage.objects.link(camera)
scene.camera = camera
for name, turn, power in (("Sun", (0.8, 0.3, 0.6), 3.0), ("Sky", (0.3, -0.5, -2.4), 1.2)):
    lamp = bpy.data.lights.new(name, "SUN")
    lamp.energy = power
    light = bpy.data.objects.new(name, lamp)
    light.rotation_euler = turn
    stage.objects.link(light)
scene.view_settings.view_transform = "Standard"
scene.frame_end = 1
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type == "VIEW_3D":
            space = area.spaces.active
            space.region_3d.view_distance = 8
            space.region_3d.view_location = (0, 0, 1.8)
            space.shading.type = "MATERIAL"
            space.overlay.show_stats = True
bpy.context.view_layer.objects.active = tree
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(here, "tree.blend"), compress=True, copy=True)
bpy.ops.object.select_all(action="DESELECT")
tree.select_set(True)
bpy.ops.export_scene.gltf(filepath=os.path.join(here, "tree.glb"), use_selection=True)
