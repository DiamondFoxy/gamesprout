# Makes the file with which the course Character Modeling in Blender begins: an empty
# scene with the concept sheet behind it. Run it from the folder of the app:
#
#   blender --background --factory-startup --python scripts/learning-content/characters/start.py
import bpy, os

here = os.path.dirname(os.path.abspath(__file__))
for thing in list(bpy.data.objects):
    bpy.data.objects.remove(thing)
sheet = bpy.data.objects.new("Concept", None)
own = bpy.data.collections.new("Concept")
bpy.context.scene.collection.children.link(own)
own.objects.link(sheet)
picture = bpy.data.images.load(os.path.join(here, "concept.png"))
picture.pack()
picture.filepath = "//concept.png"
sheet.empty_display_type = "IMAGE"
sheet.data = picture
sheet.empty_display_size = 1.3
sheet.empty_image_depth = "BACK"
sheet.empty_image_side = "FRONT"
sheet.use_empty_image_alpha = True
sheet.color[3] = 0.6
sheet.rotation_euler[0] = 1.5707963
sheet.location = (0, 0.6, 0.6)
sheet.hide_select = True  # So that a click never picks it.
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type == "VIEW_3D":
            space = area.spaces.active
            space.region_3d.view_distance = 1.75
            space.region_3d.view_location = (0, 0, 0.6)
            space.overlay.show_stats = True
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(here, "start.blend"), compress=True)
for old in ("start.blend1",):
    if os.path.exists(os.path.join(here, old)):
        os.remove(os.path.join(here, old))
