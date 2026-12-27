# Takes the folders of this computer out of Blender files. The file browser of the
# workspace Shading and the sources of pictures and brushes remember them.
#
#   blender --background --factory-startup --python clean.py -- <file> …
import bpy, os, sys

for path in sys.argv[sys.argv.index("--") + 1 :]:
    bpy.ops.wm.open_mainfile(filepath=path, load_ui=True)
    for screen in bpy.data.screens:
        for area in screen.areas:
            for space in area.spaces:
                if space.type == "FILE_BROWSER" and space.params:
                    space.params.directory = b"//"
                    space.params.filename = ""
    for picture in bpy.data.images:
        if picture.packed_file:
            for packed in picture.packed_files:
                packed.filepath = "//" + os.path.basename(packed.filepath.replace("\\", "/"))
            picture.filepath_raw = "//" + os.path.basename(picture.filepath.replace("\\", "/"))
    for brush in list(bpy.data.brushes):
        if brush.library:
            bpy.data.brushes.remove(brush)
    # Node groups of Blender itself, such as Smooth by Angle, are packed into the file.
    packed = {g.library for g in bpy.data.node_groups if g.library and g.is_linked_packed}
    for library in list(bpy.data.libraries):
        if library in packed or library.name.startswith("geometry_nodes_essentials"):
            library.filepath = "//" + os.path.basename(library.filepath.replace("\\", "/"))
        else:
            bpy.data.libraries.remove(library)
    # The first material of a new file remembers the file of Blender that it came from.
    # A copy does not.
    for old in [m for m in bpy.data.materials if m.library_weak_reference]:
        name, new = old.name, old.copy()
        new.use_fake_user = old.use_fake_user
        old.user_remap(new)
        bpy.data.materials.remove(old)
        new.name = name
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=path, compress=True, check_existing=False)
    print("CLEAN", os.path.basename(path))
