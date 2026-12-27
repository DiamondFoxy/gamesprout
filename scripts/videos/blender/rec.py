# Works through the steps of a lesson in a real Blender window, with Blender's own
# simulated mouse and key events. The mouse of the computer is not used. See record.mjs.
import bpy, json, os, sys, time, traceback, math
from mathutils import Vector
from bpy_extras.view3d_utils import location_3d_to_region_2d

plan = json.load(open(sys.argv[sys.argv.index("--") + 1], encoding="utf8"))
out, trying = plan["out"], plan["trying"]
began = 0.0
seen = dict(times=[], moves=[], clicks=[], keys=[], rings=[], pictures=[])
spot = [960.0, 540.0]  # From the upper left corner, as in the video.
ready_at = 0.0
step = 0


def window():
    return bpy.context.window_manager.windows[0]


def now():
    return time.time() - began


NAMES = {
    **{str(i): n for i, n in enumerate("ZERO ONE TWO THREE FOUR FIVE SIX SEVEN EIGHT NINE".split())},
    ".": "PERIOD", ",": "COMMA", "-": "MINUS", "/": "SLASH", " ": "SPACE", "Enter": "RET", "Escape": "ESC", "Esc": "ESC",
    "Tab": "TAB", "Numpad .": "NUMPAD_PERIOD", "Numpad /": "NUMPAD_SLASH", "Right click": "RIGHTMOUSE", "Delete": "DEL", "Backspace": "BACK_SPACE", "Home": "HOME", "Space": "SPACE",
    "Down": "DOWN_ARROW", "Up": "UP_ARROW", "Left": "LEFT_ARROW", "Right": "RIGHT_ARROW", "`": "ACCENT_GRAVE",
}


def send(kind, value, **more):
    window().event_simulate(type=kind, value=value, x=int(spot[0]), y=int(1080 - spot[1]), **more)


def key(name, show=True):
    *held, last = name.split("+") if name != "+" else ["+"]
    more = {h.lower(): True for h in held}
    kind = NAMES.get(last, last.upper().replace("NUMPAD ", "NUMPAD_"))
    letter = last if len(last) == 1 and not held else None
    if show:
        seen["keys"].append([now(), name])
    for h in held:
        send({"Ctrl": "LEFT_CTRL", "Shift": "LEFT_SHIFT", "Alt": "LEFT_ALT"}[h], "PRESS", **more)
    send(kind, "PRESS", **more, **({"unicode": letter} if letter else {}))
    yield 0.05
    send(kind, "RELEASE", **more)
    for h in held:
        send({"Ctrl": "LEFT_CTRL", "Shift": "LEFT_SHIFT", "Alt": "LEFT_ALT"}[h], "RELEASE")
    yield 0.05


def text(words):
    seen["keys"].append([now(), words, "text"])
    for letter in words:
        kind = NAMES.get(letter, letter.upper())
        shift = {"shift": True} if letter.isupper() or letter == "_" else {}
        if letter == "_":
            kind = "MINUS"
        send(kind, "PRESS", unicode=letter, **shift)
        send(kind, "RELEASE", **shift)
        yield 0.07


def view():
    """The largest 3D view, its region and the view in it."""
    area = max((a for a in window().screen.areas if a.type == "VIEW_3D"), key=lambda a: a.width * a.height)
    return area, next(r for r in area.regions if r.type == "WINDOW"), area.spaces.active.region_3d


def picks(bone):
    """The place on the screen where a click chooses this bone. Asks Blender, and
    puts the selection back before anything is drawn."""
    rig = next(o for o in bpy.data.objects if o.type == "ARMATURE")
    area, region, space = view()
    bones = rig.pose.bones
    before, active = [b.name for b in bones if b.select], rig.data.bones.active
    ends = [
        location_3d_to_region_2d(region, space, rig.matrix_world @ at)
        for at in (bones[bone].head, bones[bone].tail)
    ]
    tried = [(part, 0) for part in (0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8)]
    tried += [(part, side) for side in (4, -4, 8, -8, 12, -12) for part in (0.5, 0.35, 0.65)]
    across = Vector((ends[1].y - ends[0].y, ends[0].x - ends[1].x))
    across = across.normalized() if across.length > 1 else Vector((1, 0))
    found = None

    def restore():
        for b in bones:
            b.select = b.name in before
        rig.data.bones.active = active

    with bpy.context.temp_override(window=window(), area=area, region=region):
        for part, side in tried:
            at = ends[0].lerp(ends[1], part) + across * side
            # What was chosen before matters, and also where the last click was.
            bpy.ops.view3d.select(location=(3, 3))
            restore()
            bpy.ops.view3d.select(location=(int(at.x), int(at.y)), deselect_all=True)
            if [b.name for b in bones if b.select] == [bone]:
                found = at
                break
        bpy.ops.view3d.select(location=(3, 3))
        restore()
    if found is None:
        raise Exception("No click reaches " + bone)
    return [region.x + found.x, 1080 - region.y - found.y]


def place(target):
    """The box [x, y, width, height] of a target in the video."""
    if isinstance(target, dict) and "node" in target:  # A place in a node, in its own units.
        area = next(a for a in window().screen.areas if a.type == "NODE_EDITOR")
        region = next(r for r in area.regions if r.type == "WINDOW")
        node = next(n for n in area.spaces.active.edit_tree.nodes if n.name == target["node"])
        big = bpy.context.preferences.system.ui_scale
        at = [(node.location.x + target["dx"]) * big, (node.location.y - target["dy"]) * big]
        x, y = region.view2d.view_to_region(*at, clip=False)
        return [region.x + x - 9, 1080 - region.y - y - 9, 18, 18]
    if isinstance(target, dict):  # A point of the scene, or of a bone in its pose.
        _, region, space = view()
        if "bone" in target:
            x, y = picks(target["bone"])
            return [x - 14, y - 14, 28, 28]
        at = location_3d_to_region_2d(region, space, Vector(target["co"]))
        if at is None:
            raise Exception("Behind the view: %s" % target)
        if not (0 < at.x < region.width and 0 < at.y < region.height):
            raise Exception("Outside of the view: %s" % target)
        x, y = region.x + at.x, 1080 - region.y - at.y
        x, y = x + target.get("dx", 0), y + target.get("dy", 0)
        return [x - 14, y - 14, 28, 28]
    if len(target) == 2:
        return [target[0] - 14, target[1] - 14, 28, 28]
    return target


def middle(box):
    return [box[0] + box[2] / 2, box[1] + box[3] / 2]


def go(to, seconds=None, **more):
    start, begin = list(spot), time.time()
    far = math.dist(start, to)
    long = seconds or min(0.9, max(0.25, far / 1500))
    seen["moves"].append([now(), long, start, list(to)])
    while True:
        part = min(1, (time.time() - begin) / long)
        much = (1 - math.cos(part * math.pi)) / 2
        spot[:] = [start[i] + (to[i] - start[i]) * much for i in (0, 1)]
        send("MOUSEMOVE", "NOTHING", **more)
        yield 0.016
        if part >= 1:
            return


def picture(box, label):
    if label:
        seen["pictures"].append(dict(step=step, label=label, t=round(now(), 2), box=[v / 1.5 for v in box]))


def shot(name):
    with bpy.context.temp_override(window=window()):
        bpy.ops.screen.screenshot(filepath="%s-%s.png" % (out, name))


def act(op):
    global ready_at, step
    what, *rest = op
    if what == "say":
        if len(rest) > 2:
            step = rest[2]
        yield max(0, ready_at - now())
        seen["times"].append(round(now(), 2))
        if not trying:
            ready_at = now() + max(3.4, len(rest[0].split(" ")) * 0.36)
            yield 0.8
    elif what == "wait":
        yield rest[0]
    elif what == "read":
        yield max(0, ready_at - now())
    elif what == "shot":
        shot(rest[0])
    elif what == "key":
        for name in rest:
            yield from key(name)
            yield 0.35
    elif what == "type":
        yield from text(rest[0])
        yield 0.3
    elif what == "move":
        yield from go(middle(place(rest[0])))
        yield 0.15
    elif what in ("click", "double"):
        # ["click", target, label or "", keys that are held, such as "shift"]
        target, label, *held = [*rest, ""][:3] if len(rest) == 1 else rest
        more = {h: True for h in held if h}
        box = place(target)
        yield from go(middle(box))
        yield 0.12
        picture(box, label)
        if len(target) == 4 and not isinstance(target, dict):
            seen["rings"].append([now(), box])
            yield 0.3
        for i in range(2 if what == "double" else 1):
            seen["clicks"].append([now(), *spot, " + ".join(h.capitalize() for h in ("shift", "ctrl", "alt") if h in more)])
            send("LEFTMOUSE", "PRESS", **more)
            yield 0.06
            send("LEFTMOUSE", "RELEASE", **more)
            yield 0.06
        yield 0.35
        if isinstance(target, dict) and "bone" in target:
            chosen = [b.name for b in bpy.context.selected_pose_bones or []]
            if target["bone"] not in chosen:
                raise Exception("Clicked %s, but chose %s" % (target["bone"], chosen))
    elif what == "drag":
        # ["drag", from, to, seconds, button or "LEFT", held]
        a, b, long, *other = [*rest, 0.8][:3] if len(rest) == 2 else rest
        kind = (other[0] if other else "LEFT") + "MOUSE"
        more = {h: True for h in other[1:]}
        yield from go(middle(place(a)))
        yield 0.15
        seen["clicks"].append([now(), *spot, "drag"])
        send(kind, "PRESS", **more)
        yield 0.05
        for to in b if isinstance(b, list) and isinstance(b[0], (list, dict)) else [b]:
            yield from go(middle(place(to)), long, **more)
        send(kind, "RELEASE", **more)
        yield 0.3
    elif what == "wheel":
        yield from go(middle(place(rest[0])))
        for _ in range(abs(rest[1])):
            send("WHEELUPMOUSE" if rest[1] > 0 else "WHEELDOWNMOUSE", "PRESS")
            yield 0.05
        yield 0.3
    elif what == "show":
        box = place(rest[0])
        yield from go([box[0] - 20, box[1] + box[3] / 2])
        picture(box, rest[1] if len(rest) > 1 else "")
        seen["rings"].append([now(), box, 1.4])
        yield 1.3
    elif what == "py":  # Checks, and prepares what is not a part of the lesson.
        exec(rest[0], {"bpy": bpy, "math": math, "Vector": Vector, "print": lambda *a: print("PY", *a)})
    else:
        raise Exception("Unknown step " + what)


def all_steps():
    global began, ready_at
    yield 0.6
    began = time.time()
    for op in plan["before"]:
        yield from act(op)
    for name in ("times", "moves", "clicks", "keys", "rings", "pictures"):
        seen[name].clear()
    yield 0.3
    began, ready_at = time.time(), 0
    for op in plan["steps"]:
        yield from act(op)
    yield max(1.2, ready_at - now())
    seconds = round(now(), 2)
    for check in plan["checks"]:
        exec(check, {"bpy": bpy, "math": math, "Vector": Vector, "print": lambda *a: print("PY", *a)})
    if plan["save"]:
        if bpy.context.mode != "OBJECT":
            with bpy.context.temp_override(window=window(), area=view()[0], region=view()[1]):
                bpy.ops.object.mode_set(mode="OBJECT")
        bpy.ops.wm.save_as_mainfile(filepath=plan["save"], compress=True, copy=True)
    json.dump(dict(seen, began=began, seconds=seconds), open(out + ".json", "w"))
    shot("last")


work = all_steps()


def private():
    """A file browser shows folders of this computer. Nothing of that may be filmed."""
    return any(a.type == "FILE_BROWSER" for w in bpy.context.window_manager.windows for a in w.screen.areas)


def tick():
    if private():
        print("REC FAIL: a file browser is open")
        sys.stdout.flush()
        os._exit(3)
    try:
        return max(0.001, next(work))
    except StopIteration:
        print("REC DONE")
    except BaseException:
        traceback.print_exc()
        print("REC FAIL")
        try:
            shot("fail")
        except Exception:
            pass
    sys.stdout.flush()
    os._exit(0 if os.path.exists(out + "-last.png") else 3)


bpy.app.timers.register(tick, first_interval=2.5, persistent=True)
