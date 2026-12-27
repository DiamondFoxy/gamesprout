"""Makes the file with which the course Model and Texture Optimization begins: a village
well that looks fine and costs far too much. All of it is made here.

  blender --background --factory-startup --python scripts/learning-content/props/start.py
"""

import math
import os

import bmesh
import bpy
from mathutils import Matrix, Vector

here = os.path.dirname(os.path.abspath(__file__))
for thing in list(bpy.data.objects):
    bpy.data.objects.remove(thing)
COLORS = {
    "Stone": (0.33, 0.33, 0.36),
    "Wood": (0.28, 0.13, 0.05),
    "Roof": (0.5, 0.08, 0.04),
    "Metal": (0.16, 0.18, 0.22),
    "Rope": (0.55, 0.38, 0.16),
    "Water": (0.03, 0.2, 0.42),
}
names = list(COLORS)
bm = bmesh.new()


def patch(at, across, up, look):
    """Faces between the points at(i, j). Every face has its own corners."""
    for i in range(across):
        for j in range(up):
            corners = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]
            face = bm.faces.new([bm.verts.new(c) for c in corners])
            face.material_index = names.index(look)


def tube(radii, heights, sides, look, turn=Matrix()):
    """A turned shape through the points (radius, height)."""

    def at(i, j):
        a = math.tau * i / sides
        return turn @ Vector((radii[j] * math.cos(a), radii[j] * math.sin(a), heights[j]))

    patch(at, sides, len(radii) - 1, look)


def steps(a, b, n):
    return [a + (b - a) * i / n for i in range(n + 1)]


def box(low, high, cuts, look, turn=Matrix()):
    """A box whose sides are cut into cuts[0] by cuts[1] by cuts[2] parts."""
    low, size = Vector(low), Vector(high) - Vector(low)
    for axis in range(3):
        u, v = (axis + 1) % 3, (axis + 2) % 3
        for side in (0, 1):

            def at(i, j):
                place = [0, 0, 0]
                place[axis] = side
                place[u if side else v] = i / cuts[u if side else v]
                place[v if side else u] = j / cuts[v if side else u]
                return turn @ (low + Vector(p * s for p, s in zip(place, size)))

            a, b = (u, v) if side else (v, u)
            patch(at, cuts[a], cuts[b], look)


# The wall of stone, closed at the top, and going down into the ground.
tube([1.0] * 25, steps(-0.4, 0.8, 24), 128, "Stone")
tube(steps(1.0, 0.8, 4), [0.8] * 5, 128, "Stone")
tube([0.8] * 25, steps(0.8, -0.4, 24), 128, "Stone")
tube(steps(0.8, 0.02, 10), [-0.4] * 11, 128, "Stone")
tube(steps(0.8, 0.0001, 8), [0.55] * 9, 128, "Water")
for x in (-0.9, 0.9):
    box((x - 0.07, -0.07, -0.4), (x + 0.07, 0.07, 2.0), (4, 4, 40), "Wood")
along = Matrix.Rotation(math.pi / 2, 4, "Y")
tube([0.07] * 31, steps(-0.83, 0.83, 30), 64, "Wood", Matrix.Translation((0, 0, 1.6)) @ along)
tube([0.02] * 11, steps(0.97, 1.25, 10), 32, "Metal", Matrix.Translation((0, 0, 1.6)) @ along)
tube([0.085] * 13, steps(-0.12, 0.12, 12), 64, "Rope", Matrix.Translation((0, 0, 1.6)) @ along)
tube([0.018] * 11, steps(1.18, 1.56, 10), 32, "Rope", Matrix.Translation((0, -0.07, 0)))
bucket = Matrix.Translation((0, -0.07, 0))
tube(steps(0.13, 0.17, 12), steps(0.86, 1.12, 12), 96, "Metal", bucket)
tube(steps(0.155, 0.12, 12), steps(1.12, 0.88, 12), 96, "Metal", bucket)
tube([0.17, 0.155], [1.12, 1.12], 96, "Metal", bucket)
tube([0.12, 0.0001], [0.88, 0.88], 96, "Metal", bucket)
tube([0.0001, 0.13], [0.86, 0.86], 96, "Metal", bucket)
tube([0.155, 0.018], [1.18, 1.18], 32, "Metal", bucket)
for side in (-1, 1):
    lean = Matrix.Translation((0, 0, 2.35)) @ Matrix.Rotation(side * math.radians(35), 4, "X")
    low, high = ((0, 0.9) if side < 0 else (-0.9, 0))
    box((-1.2, low, -0.06), (1.2, high, 0), (40, 40, 2), "Roof", lean)

mesh = bpy.data.meshes.new("Well")
bm.normal_update()
bm.to_mesh(mesh)
for name, color in COLORS.items():
    look = bpy.data.materials.new(name)
    look.diffuse_color = (*color, 1)
    shader = look.node_tree.nodes["Principled BSDF"].inputs
    shader["Base Color"].default_value = (*color, 1)
    shader["Roughness"].default_value = 0.8
    mesh.materials.append(look)
well = bpy.data.objects.new("Well", mesh)
bpy.data.collections["Collection"].objects.link(well)
well.select_set(True)
bpy.context.view_layer.objects.active = well
print("WELL", len(mesh.vertices), len(mesh.polygons), sum(len(p.vertices) - 2 for p in mesh.polygons))
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type == "VIEW_3D":
            space = area.spaces.active
            space.region_3d.view_distance = 5.5
            space.region_3d.view_location = (0, 0, 1.05)
            space.shading.type = "MATERIAL"
bpy.context.scene.cycles.samples = 64  # Enough for baking colors, and quick.
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(here, "start.blend"), compress=True, copy=True)
