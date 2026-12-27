"""Makes Mo out of Pip: long legs and arms, a small head, an orange shirt, no animations.
blender --background a5-s1.blend --python mo.py -- mo.glb"""

import sys

import bpy

LEGS, ARMS, HEAD = 1.55, 1.35, 0.8
HIP, NECK = 0.42, 0.82


def longer(at, head=False):
    """Where a point of Pip lies in Mo."""
    x, y, z = at
    grown = HIP * (LEGS - 1)
    if head or z >= NECK:  # The head keeps its shape.
        return x * HEAD, y * HEAD, NECK + grown + (z - NECK) * HEAD
    side = 1 if x > 0 else -1
    if abs(x) > 0.13 and z > HIP:
        x = side * (0.13 + (abs(x) - 0.13) * ARMS)
    return x, y, z * LEGS if z < HIP else z + grown


rig = bpy.data.objects["Armature"]
rig.animation_data_clear()
for action in list(bpy.data.actions):
    bpy.data.actions.remove(action)
for bone in rig.pose.bones:
    bone.matrix_basis.identity()
bpy.context.view_layer.update()
meshes = [o for o in rig.children if o.type == "MESH"]
places = {o: o.matrix_world.copy() for o in meshes}

bpy.context.view_layer.objects.active = rig
if bpy.context.object.mode != "OBJECT":
    bpy.ops.object.mode_set(mode="OBJECT")
bpy.ops.object.mode_set(mode="EDIT")
for bone in rig.data.edit_bones:
    bone.use_connect = False
ends = {b.name: (longer(b.head), longer(b.tail), b.roll) for b in rig.data.edit_bones}
for bone in rig.data.edit_bones:
    bone.head, bone.tail, bone.roll = ends[bone.name]
bpy.ops.object.mode_set(mode="OBJECT")
bpy.context.view_layer.update()

for thing in meshes:
    world = places[thing]
    for vertex in thing.data.vertices:
        vertex.co = world.inverted() @ type(vertex.co)(longer(world @ vertex.co, thing.name != "Pip"))
    thing.matrix_world = world
bpy.context.view_layer.update()

nodes = bpy.data.materials["Shirt"].node_tree.nodes
for picture in [n.image for n in nodes if n.type == "TEX_IMAGE"]:
    old = list(picture.pixels)  # The green shirt becomes orange.
    for at in range(0, len(old), 4):
        r, g, b = old[at : at + 3]
        old[at : at + 3] = min(1, g * 1.3), b * 0.75, r * 0.6
    picture.pixels = old
    picture.update()
    picture.pack()
bpy.ops.export_scene.gltf(
    filepath=sys.argv[-1], collection="Collection", export_apply=True, export_animations=False
)
