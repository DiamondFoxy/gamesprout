# Makes the file with which the course Animation begins: the finished Pip with his
# bones, without the concept sheet and the sculpture, and an Action Editor below.
#
#   blender --background scripts/learning-content/characters/9-s1.blend --python scripts/learning-content/characters/start-animation.py
import bpy, os

here = os.path.dirname(os.path.abspath(__file__))
for name in ("HairHigh", "Concept"):
    bpy.data.objects.remove(bpy.data.objects[name])
for name in ("Source", "Concept"):
    bpy.data.collections.remove(bpy.data.collections[name])
bpy.data.images.remove(bpy.data.images["concept.png"])
bones = bpy.data.objects["Armature"]
bones.data.display_type = "STICK"
bones.show_in_front = True
for thing in bpy.data.objects:
    thing.select_set(thing == bones)
bpy.context.view_layer.objects.active = bones
bpy.ops.object.mode_set(mode="POSE")
bpy.ops.pose.select_all(action="DESELECT")
# A floor in a collection of its own, so that sinking feet can be seen.
stage = bpy.data.collections.new("Stage")
bpy.context.scene.collection.children.link(stage)
mesh = bpy.data.meshes.new("Floor")
mesh.from_pydata([(-1.5, -1.5, 0), (1.5, -1.5, 0), (1.5, 1.5, 0), (-1.5, 1.5, 0)], [], [(0, 1, 2, 3)])
grass = bpy.data.materials.new("Grass")
grass.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (0.1, 0.23, 0.07, 1)
mesh.materials.append(grass)
floor = bpy.data.objects.new("Floor", mesh)
floor.hide_select = True
stage.objects.link(floor)
for screen in bpy.data.screens:
    for area in screen.areas:
        if screen.name == "Layout" and area.type == "DOPESHEET_EDITOR":
            area.ui_type = "DOPESHEET"
            area.spaces.active.mode = "ACTION"
        if area.type == "VIEW_3D":
            area.spaces.active.overlay.show_stats = False
bpy.context.scene.frame_end = 48
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(here, "a-start.blend"), compress=True, copy=True)
