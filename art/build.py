"""Builds, lights and bakes the loft in Blender. See art/README.md.

blender -b -P art/build.py -- preview OUTDIR [view ...]   quick renders
blender -b -P art/build.py -- bake                        writes art/cache/bake
Put "hall-" before either word to do the same for the hallway in the opening.
"""
import bpy, json, math, os, pathlib, random, sys
import numpy as np
from mathutils import Matrix, Vector

HERE = pathlib.Path(__file__).resolve().parent
CACHE = HERE / "cache"
LAYOUT = json.loads((CACHE / "layout.json").read_text())
args = sys.argv[sys.argv.index("--") + 1 :]
rnd = random.Random(217)
UP = LAYOUT["mezzanine"]["y"]
EDGE = LAYOUT["mezzanine"]["z"]
W, D, H, SLAB = (LAYOUT["loft"][k] for k in ("width", "depth", "height", "slab"))
SPOT = {p["id"]: p for p in LAYOUT["placements"]}

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
GROUPS = {"shell": [], "things": [], "props": [], "art": [], "hero": []}


def P(x, y, z):
    """Loft coordinates (Y up, -Z to the windows) to Blender (Z up)."""
    return Vector((x, -z, y))


def rgb(h):
    v = [int(h[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    return [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in v] + [1]


# ---------- materials ----------
_mats = {}


def mat(colour, kind="paint", rough=0.8, metal=0.0, glow=0.0):
    """Painted surfaces: a base colour broken into soft brush patches, with grain for wood."""
    key = (colour, kind, rough, metal, glow)
    if key in _mats:
        return _mats[key]
    m = bpy.data.materials.new(f"{kind}{colour}")
    m["colour"] = colour
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    bsdf = n["Principled BSDF"]
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    if glow:
        bsdf.inputs["Emission Color"].default_value = rgb(colour)
        bsdf.inputs["Emission Strength"].default_value = glow
    geo = n.new("ShaderNodeNewGeometry")
    scale = n.new("ShaderNodeMapping")
    l.new(geo.outputs["Position"], scale.inputs["Vector"])
    a = n.new("ShaderNodeTexNoise")
    a.inputs["Detail"].default_value = 3
    a.inputs["Distortion"].default_value = 1.2
    l.new(scale.outputs["Vector"], a.inputs["Vector"])
    a.inputs["Scale"].default_value = 3.2
    ramp = n.new("ShaderNodeValToRGB")
    base = rgb(colour)
    strength = {"paint": 0.2, "plaster": 0.13, "wood": 0.34, "planks": 0.36, "cloth": 0.26}[kind.split("-")[0]]
    dark = [c * (1 - strength) for c in base[:3]]
    light = [min(1, c * (1 + strength)) for c in base[:3]]
    # Shadows lean cool and lights lean warm, the way a painter would mix them.
    dark[2] *= 1.12
    light[0] = min(1, light[0] * 1.05)
    ramp.color_ramp.elements[0].position, ramp.color_ramp.elements[1].position = 0.36, 0.64
    ramp.color_ramp.elements[0].color = dark + [1]
    ramp.color_ramp.elements[1].color = light + [1]
    l.new(a.outputs["Fac"], ramp.inputs["Fac"])
    out = ramp.outputs["Color"]
    if kind.startswith("wood"):
        # Grain runs along the named Blender axis.
        scale.inputs["Scale"].default_value = [1.1 if a == kind[-1] else 9 for a in "xyz"]
    if kind == "plaster":
        scale.inputs["Scale"].default_value = (0.5, 0.5, 0.8)
    if kind == "planks":
        scale.inputs["Scale"].default_value = (7, 0.7, 7)
        brick = n.new("ShaderNodeTexBrick")
        turn = n.new("ShaderNodeMapping")
        turn.inputs["Rotation"].default_value = (0, 0, math.pi / 2)
        l.new(geo.outputs["Position"], turn.inputs["Vector"])
        l.new(turn.outputs["Vector"], brick.inputs["Vector"])
        for k, v in (("Scale", 1), ("Brick Width", 1.9), ("Row Height", 0.17), ("Mortar Size", 0.004), ("Bias", 0)):
            brick.inputs[k].default_value = v
        brick.inputs["Color1"].default_value = (0.62, 0.6, 0.62, 1)
        brick.inputs["Color2"].default_value = (1.2, 1.15, 1.1, 1)
        brick.inputs["Mortar"].default_value = (0.2, 0.18, 0.2, 1)
        mixn = n.new("ShaderNodeMixRGB")
        mixn.blend_type = "MULTIPLY"
        mixn.inputs["Fac"].default_value = 1
        l.new(out, mixn.inputs["Color1"])
        l.new(brick.outputs["Color"], mixn.inputs["Color2"])
        out = mixn.outputs["Color"]
    l.new(out, bsdf.inputs["Base Color"])
    _mats[key] = m
    return m


def picture(name, glow=0.0):
    key = ("img", name, glow)
    if key in _mats:
        return _mats[key]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    t = n.new("ShaderNodeTexImage")
    t.image = bpy.data.images.load(str(CACHE / name), check_existing=True)
    b = n["Principled BSDF"]
    b.inputs["Roughness"].default_value = 0.9
    l.new(t.outputs["Color"], b.inputs["Base Color"])
    if glow:
        l.new(t.outputs["Color"], b.inputs["Emission Color"])
        b.inputs["Emission Strength"].default_value = glow
    _mats[key] = m
    return m


WALNUT, OAK, BLACK, CHROME = "#7a5240", "#a97b53", "#1f2027", "#aab4c0"
wood = lambda c=WALNUT: mat(c, "wood-x", 0.55)
steel = lambda: mat(BLACK, "paint", 0.45, 0.3)
chrome = lambda: mat(CHROME, "paint", 0.25, 0.85)
cloth = lambda c: mat(c, "cloth", 0.95)


# ---------- geometry ----------
def register(o, group):
    # While a hero piece is being made, everything belongs to it.
    name = globals().get("HERO")
    if name:
        o["hero"] = name
        group = "hero"
    GROUPS[group].append(o)
    return o


def mesh(name, verts, faces, m, group, smooth=False):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v) for v in verts], [], faces)
    me.update()
    o = bpy.data.objects.new(name, me)
    scene.collection.objects.link(o)
    me.materials.append(m)
    me.uv_layers.new(name="src")
    if smooth:
        me.shade_smooth()
    return register(o, group)


def modify(o, kind, **kw):
    mod = o.modifiers.new(kind, kind)
    for k, v in kw.items():
        setattr(mod, k, v)
    bpy.context.view_layer.objects.active = o
    with bpy.context.temp_override(object=o, active_object=o, selected_objects=[o]):
        bpy.ops.object.modifier_apply(modifier=mod.name)
    return o


def turn(o, yaw=0, tilt=0, roll=0, pivot=None):
    """Rotates in place about a loft-space pivot. Angles are degrees, yaw is about the vertical."""
    c = P(*pivot) if pivot else sum((Vector(v) for v in o.bound_box), Vector()) / 8
    r = Matrix.Rotation(math.radians(yaw), 4, "Z") @ Matrix.Rotation(math.radians(tilt), 4, "X") @ Matrix.Rotation(math.radians(roll), 4, "Y")
    o.data.transform(Matrix.Translation(c) @ r @ Matrix.Translation(-c))
    return o


def box(at, size, m, group="things", bevel=0.008, name="box", **rot):
    """`at` is the centre of the base in loft coordinates, as in layout.ts."""
    x, y, z = at
    if m.name.startswith("wood-x"):
        # Timber is cut along its longest side.
        m = mat(m["colour"], "wood-" + "xzy"[max(range(3), key=lambda i: size[i])], 0.55)
    w, h, d = (s / 2 for s in size)
    v = [P(x + i * w, y + h + j * h, z + k * d) for i in (-1, 1) for j in (-1, 1) for k in (-1, 1)]
    f = [(0, 1, 3, 2), (4, 6, 7, 5), (0, 4, 5, 1), (2, 3, 7, 6), (0, 2, 6, 4), (1, 5, 7, 3)]
    o = mesh(name, v, f, m, group)
    with_normals(o)
    if bevel:
        modify(o, "BEVEL", width=min(bevel, w * 0.9, h * 0.9, d * 0.9), segments=2 if bevel > 0.02 else 1)
    return turn(o, **rot) if rot else o


def with_normals(o):
    import bmesh

    b = bmesh.new()
    b.from_mesh(o.data)
    bmesh.ops.recalc_face_normals(b, faces=b.faces)
    b.to_mesh(o.data)
    b.free()


def lathe(at, profile, m, group="things", n=20, name="lathe", smooth=True):
    """Spins (radius, height) pairs about the vertical."""
    x, y, z = at
    v, f = [], []
    for r, h in profile:
        for i in range(n):
            a = 2 * math.pi * i / n
            v.append(P(x + r * math.cos(a), y + h, z + r * math.sin(a)))
    for j in range(len(profile) - 1):
        for i in range(n):
            k = (i + 1) % n
            f.append((j * n + i, j * n + k, (j + 1) * n + k, (j + 1) * n + i))
    f.append(tuple(range(n)))
    f.append(tuple((len(profile) - 1) * n + i for i in range(n)))
    o = mesh(name, v, f, m, group, smooth)
    with_normals(o)
    return o


def rod(a, b, r, m, group="things", n=8):
    a, b = P(*a), P(*b)
    q = (b - a).to_track_quat("Z", "Y").to_matrix()
    v = [p + q @ Vector((r * math.cos(t), r * math.sin(t), 0)) for p in (a, b) for t in [2 * math.pi * i / n for i in range(n)]]
    f = [(i, (i + 1) % n, n + (i + 1) % n, n + i) for i in range(n)] + [tuple(range(n)), tuple(range(n, 2 * n))]
    o = mesh("rod", v, f, m, group, True)
    with_normals(o)
    return o


def cushion(at, size, m, group="things", puff=0.5, seed=1, **rot):
    """A soft, slightly lumpy block. Flat shading at this density gives the faceted painted look."""
    o = box(at, size, m, group, 0, "cushion")
    modify(o, "SUBSURF", levels=3, subdivision_type="SIMPLE")
    c = P(at[0], at[1] + size[1] / 2, at[2])
    half = Vector((size[0] / 2, size[2] / 2, size[1] / 2))
    q = random.Random(seed)
    off = [q.random() * 6 for _ in range(3)]
    for v in o.data.vertices:
        p = v.co - c
        t = Vector([p[i] / half[i] for i in range(3)])
        ball = t.normalized() * max(abs(k) for k in t) if t.length else t
        t = t.lerp(ball, puff * 0.55)
        lump = 0.016 * math.sin(5 * t.x + off[0]) * math.sin(4 * t.y + off[1]) + 0.01 * math.sin(7 * t.z + off[2])
        v.co = c + Vector([t[i] * half[i] * (1 + lump) for i in range(3)])
    o.data.shade_smooth()
    return turn(o, **rot) if rot else o


def sheet(x0, x1, z0, z1, height, m, group="things", nx=28, nz=24, thick=0.03):
    """Draped cloth from a height function of (x, z)."""
    v = [P(x0 + (x1 - x0) * i / nx, height(x0 + (x1 - x0) * i / nx, z0 + (z1 - z0) * j / nz), z0 + (z1 - z0) * j / nz) for j in range(nz + 1) for i in range(nx + 1)]
    f = [(j * (nx + 1) + i, j * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i + 1, (j + 1) * (nx + 1) + i) for j in range(nz) for i in range(nx)]
    o = mesh("sheet", v, f, m, group, True)
    with_normals(o)
    return modify(o, "SOLIDIFY", thickness=thick, offset=0)


def frame(at, w, h, name, facing, group="props", glow=0.0):
    """A framed picture. `facing` is the yaw it looks towards: 0 is +Z, 90 is +X."""
    x, y, z = at
    a = math.radians(facing)
    right, out = Vector((math.cos(a), 0, -math.sin(a))), Vector((math.sin(a), 0, math.cos(a)))
    at_ = lambda u, v, o: P(*(Vector((x, y, z)) + right * u + Vector((0, v, 0)) + out * o))
    o = box((x, y - h / 2 - 0.02, z), (w + 0.04, h + 0.04, 0.025), steel(), group, 0.004)
    turn(o, yaw=facing)
    q = mesh("art", [at_(-w / 2, -h / 2, 0.016), at_(w / 2, -h / 2, 0.016), at_(w / 2, h / 2, 0.016), at_(-w / 2, h / 2, 0.016)], [(0, 1, 2, 3)], picture(name, glow), "art")
    for loop, uv in zip(q.data.uv_layers["src"].data, ((0, 0), (1, 0), (1, 1), (0, 1))):
        loop.uv = uv
    return q


# ---------- downloaded models ----------
def painterly(img, radius=4):
    """Kuwahara filter: each pixel takes the calmest of its four neighbourhoods, which reads as brush strokes."""
    if img.get("painted") or not img.size[0]:
        return
    w, h = img.size
    px = np.empty(w * h * 4, np.float32)
    img.pixels.foreach_get(px)
    a = px.reshape(h, w, 4)
    c = a[..., :3].astype(np.float64)
    r = radius
    p = np.pad(c, ((2 * r, 2 * r), (2 * r, 2 * r), (0, 0)), "edge")

    def mean(x):
        s = np.pad(x.cumsum(0).cumsum(1), ((1, 0), (1, 0), (0, 0)))
        k = r + 1
        return (s[k:, k:] - s[:-k, k:] - s[k:, :-k] + s[:-k, :-k]) / (k * k)

    m, v = mean(p), mean(p * p)
    v = (v - m * m).sum(-1)
    best, out = np.full((h, w), np.inf), np.empty_like(c)
    for dy in (r, 2 * r):
        for dx in (r, 2 * r):
            vv, mm = v[dy : dy + h, dx : dx + w], m[dy : dy + h, dx : dx + w]
            hit = vv < best
            best[hit] = vv[hit]
            out[hit] = mm[hit]
    a[..., :3] = out
    img.pixels.foreach_set(a.ravel())
    img["painted"] = True
    img.pack()


_loaded = {}


def load(name):
    if name in _loaded:
        return _loaded[name]
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=str(CACHE / name / f"{name}.gltf"))
    new = [o for o in bpy.data.objects if o not in before]
    parts = []
    for o in new:
        if o.type == "MESH":
            me = o.data.copy()
            me.transform(o.matrix_world)
            if me.uv_layers:
                me.uv_layers[0].name = "src"
                for extra in list(me.uv_layers)[1:]:
                    me.uv_layers.remove(extra)
            else:
                me.uv_layers.new(name="src")
            parts.append((o.name, me))
            for m in me.materials:
                n, links = m.node_tree.nodes, m.node_tree.links
                b = next(k for k in n if k.type == "BSDF_PRINCIPLED")
                for k in ("Normal", "Metallic", "Roughness"):
                    for link in list(b.inputs[k].links):
                        links.remove(link)
                b.inputs["Roughness"].default_value = 0.6
                b.inputs["Metallic"].default_value = 0
                for link in b.inputs["Base Color"].links:
                    if link.from_node.type == "TEX_IMAGE":
                        painterly(link.from_node.image)
    for o in new:
        bpy.data.objects.remove(o)
    _loaded[name] = parts
    return parts


def model(name, at, yaw=0, fit=None, scale=1.0, tilt=0, roll=0, group="things", ratio=1.0, only=None, tint=None):
    """Places a downloaded model with its base centred on `at`. `fit` limits it to a (w, h, d) box before turning."""
    parts = [(n, me) for n, me in load(name) if not only or any(k in n for k in only)]
    assert parts, (name, only, [n for n, _ in load(name)])
    pts = [v.co for _, me in parts for v in me.vertices]
    lo, hi = (Vector([f(p[i] for p in pts) for i in range(3)]) for f in (min, max))
    size = hi - lo
    if fit:
        scale = min(f / max(s, 1e-6) for f, s in zip((fit[0], fit[2], fit[1]), size) if f)
    mid = Vector(((lo.x + hi.x) / 2, (lo.y + hi.y) / 2, lo.z))
    r = Matrix.Rotation(math.radians(yaw), 4, "Z") @ Matrix.Rotation(math.radians(tilt), 4, "X") @ Matrix.Rotation(math.radians(roll), 4, "Y")
    out = []
    for n, me in parts:
        me = me.copy()
        me.transform(Matrix.Translation(P(*at)) @ r @ Matrix.Scale(scale, 4) @ Matrix.Translation(-mid))
        o = bpy.data.objects.new(name, me)
        scene.collection.objects.link(o)
        register(o, group)
        if ratio < 1:
            modify(o, "DECIMATE", ratio=ratio)
        if tint:
            for i, old in enumerate(me.materials):
                o.data.materials[i] = tinted(old, tint)
        out.append(o)
    return out


def tinted(m, colour):
    key = ("tint", m.name, colour)
    if key not in _mats:
        c = m.copy()
        n, l = c.node_tree.nodes, c.node_tree.links
        b = next(k for k in n if k.type == "BSDF_PRINCIPLED")
        x = n.new("ShaderNodeMixRGB")
        x.blend_type = "MULTIPLY"
        x.inputs["Fac"].default_value = 1
        x.inputs["Color2"].default_value = rgb(colour)
        src = b.inputs["Base Color"].links[0].from_socket
        l.new(src, x.inputs["Color1"])
        l.new(x.outputs["Color"], b.inputs["Base Color"])
        _mats[key] = c
    return _mats[key]


# ---------- lights ----------
LAMP = []


def light(kind, at, colour, power, size=0.1, aim=None, lamp=False, **kw):
    d = bpy.data.lights.new(kind, kind)
    d.color = rgb(colour)[:3]
    d.energy = power
    if kind == "SUN":
        d.angle = size
    elif kind == "AREA":
        d.shape = "RECTANGLE"
        d.size, d.size_y = size
    else:
        d.shadow_soft_size = size
    for k, v in kw.items():
        setattr(d, k, v)
    o = bpy.data.objects.new(kind, d)
    o.location = P(*at)
    if aim:
        o.rotation_euler = (P(*aim) - P(*at)).to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(o)
    if lamp:
        LAMP.append(o)
    return o


AMBER = "#ffb061"


def mushroom(at, s=1.0, power=9, group="props"):
    shade = mat("#ffad5c", "paint", 0.5, 0, 1.5)
    lathe(at, [(0.075 * s, 0), (0.08 * s, 0.012 * s), (0.03 * s, 0.03 * s), (0.022 * s, 0.17 * s), (0.03 * s, 0.2 * s)], mat("#e9d9bd", "paint", 0.4), group)
    x, y, z = at
    lathe((x, y + 0.17 * s, z), [(0.145 * s, 0), (0.15 * s, 0.018 * s), (0.135 * s, 0.065 * s), (0.095 * s, 0.108 * s), (0.04 * s, 0.13 * s), (0.005, 0.135 * s)], shade, group)
    light("POINT", (x, y + 0.13 * s, z), AMBER, power, 0.06)
    light("POINT", (x, y + 0.42 * s, z), AMBER, power * 0.7, 0.12)


def books(x0, x1, y, z, depth=0.17, axis="x", group="props", seed=3, tall=0.27, gaps=0.15):
    """Fills a shelf with varied spines. `axis` is the direction the row runs."""
    q = random.Random(seed)
    tones = ["#8b9680", "#a14b35", "#d9c7a4", "#2c3a55", "#5d3a33", "#c98d4b", "#3d5b55", "#e6ddca", "#23252d", "#7c86a0"]
    x = x0
    while x < x1 - 0.05:
        if q.random() < gaps * 0.5 and x < x1 - 0.3:
            h = 0
            for _ in range(q.randint(2, 4)):
                t = q.uniform(0.022, 0.04)
                w, d = q.uniform(0.19, 0.25), depth * q.uniform(0.85, 1)
                at, size = ((x + 0.13, y + h, z), (w, t, d)) if axis == "x" else ((z, y + h, x + 0.13), (d, t, w))
                box(at, size, mat(q.choice(tones), "paint", 0.85), group, 0.003, yaw=q.uniform(-7, 7))
                h += t
            x += 0.28
            continue
        t = q.uniform(0.02, 0.05)
        h = tall * q.uniform(0.68, 1)
        d = depth * q.uniform(0.82, 1)
        at, size = ((x + t / 2, y, z), (t, h, d)) if axis == "x" else ((z, y, x + t / 2), (d, h, t))
        box(at, size, mat(q.choice(tones), "paint", 0.85), group, 0.003)
        x += t + 0.0015
        if q.random() < gaps * 0.35:
            x += q.uniform(0.05, 0.16)


def rack(at, size, levels, posts, board, bays=1, axis="x", group="things"):
    """Open shelving. `axis` is the direction it runs; each level is the top of a board."""
    x, y, z = at
    w, h, d = size
    put = lambda u, v, s_, m, b=0.003: box((x + u, y + v[0], z + v[1]) if axis == "x" else (x + v[1], y + v[0], z + u), s_ if axis == "x" else (s_[2], s_[1], s_[0]), m, group, b)
    for i in range(bays + 1):
        u = -w / 2 + 0.015 + i * (w - 0.03) / bays
        for s_ in (-1, 1):
            put(u, (0, s_ * (d / 2 - 0.015)), (0.03, h, 0.03), posts)
        put(u, (h - 0.03, 0), (0.02, 0.02, d - 0.04), posts)
    for t in levels:
        put(0, (t - 0.03, 0), (w - 0.01, 0.03, d - 0.01), board)
    put(0, (h * 0.55, d / 2 - 0.012), (w, 0.012, 0.01), posts, 0)


def mug(at, colour, group="props", yaw=0):
    x, y, z = at
    lathe(at, [(0.033, 0), (0.038, 0.01), (0.038, 0.085), (0.034, 0.085), (0.033, 0.07)], mat(colour, "paint", 0.4), group, 16)
    lathe((x, y + 0.068, z), [(0.0335, 0), (0.0335, 0.002)], mat("#2b1812", "paint", 0.3), group, 16)
    a = math.radians(yaw)
    pts = [(x + math.cos(a) * r, y + h, z + math.sin(a) * r) for r, h in ((0.037, 0.07), (0.062, 0.066), (0.066, 0.045), (0.056, 0.024), (0.037, 0.02))]
    for p, q in zip(pts, pts[1:]):
        rod(p, q, 0.0055, mat(colour, "paint", 0.4), group, 6)


def cable(pts, r=0.004, colour=BLACK, group="props"):
    for p, q in zip(pts, pts[1:]):
        rod(p, q, r, mat(colour, "paint", 0.7), group, 5)


HALL = args[0].startswith("hall-")
COURT = args[0].startswith("court-")
args[0] = args[0].removeprefix("hall-").removeprefix("court-")
if COURT:
    # Only what stands close enough to matter to the light there.
    _model = model
    model = lambda name, at, *a, **k: _model(name, at, *a, **k) if math.dist(at, (5.6, 0.8, -1.5)) < 2 else None
if not HALL:
    exec((HERE / "rooms.py").read_text())

# ---------- output ----------
VIEWS = {
    "door": ((-0.6, 1.6, 2.9), (-0.5, 1.75, -2), 66),
    "lounge": ((-3.4, 1.6, -1.9), (1.6, 1.0, 0.6), 62),
    "studio": ((2.2, 1.6, -1.2), (4.3, 1.0, -3.5), 60),
    "back": ((0.3, 1.6, -3.5), (0, 1.8, 2), 74),
    "gallery": ((2.9, 1.6, -0.6), (5.7, 1.0, 0.2), 60),
    "library": ((-1.8, 1.6, 0.9), (-4.3, 1.1, 3.6), 62),
    "coffee": ((0.9, 1.6, 1.4), (3.2, 0.9, 3.8), 66),
    "mezz": ((-3.6, 4.5, 1.5), (3, 3.5, 3), 66),
    "archive": ((2.8, 4.5, 1.6), (5.6, 3.5, 3.2), 62),
    "over": ((2.2, 4.5, 1.35), (-1.2, 1.3, -3), 70),
    "cars": ((5.0, 1.45, 0), (5.72, 1.25, 0), 62),
    "deck": ((4.6, 1.25, -2.85), (4.72, 0.8, -3.25), 46),
    "valet": ((5.25, 1.3, 2.95), (5.85, 1.0, 3.1), 50),
    "lucky": ((2.62, 1.11, 3.1), (2.72, 1.06, 3.72), 45),
    "machine": ((1.47, 1.4, 2.71), (1.35, 1.12, 3.66), 45),
    "desk": ((4.45, 1.35, -2.65), (4.7, 0.8, -3.3), 50),
    "small": ((3.45, 1.15, -2.9), (3.45, 0.78, -3.17), 45),
    "table": ((0.3, 1.0, -1.15), (0.2, 0.38, -1.5), 50),
    "medal": ((5.08, UP + 1.0, 3.05), (5.1, UP + 0.9, 3.7), 45),
    "journal": ((4.3, UP + 1.35, 3.1), (4.3, UP + 0.78, 3.5), 45),
    "drawer": ((4.62, UP + 1.22, 2.2), (5.4, UP + 0.72, 2.2), 45),
    "supra": ((5.05, 1.56, -0.5), (5.68, 1.46, -0.43), 30),
    "hilux": ((5.05, 1.56, 0.35), (5.68, 1.49, 0.43), 30),
    "crown": ((5.05, 1.14, -0.5), (5.68, 1.05, -0.43), 30),
    "w124": ((5.05, 1.14, 0.35), (5.68, 1.05, 0.43), 30),
    "duck": ((4.3, 1.2, -2.9), (4.45, 0.85, -3.5), 45),
    "top": ((5.0, 2.1, -0.2), (5.7, 1.98, -0.2), 45),
    "bar": ((1.9, 1.5, 2.75), (1.9, 1.2, 3.8), 60),
}

if HALL:
    exec((HERE / "hall.py").read_text())
if COURT:
    exec((HERE / "court.py").read_text())


def cycles(samples):
    scene.render.engine = "CYCLES"
    p = bpy.context.preferences.addons["cycles"].preferences
    for kind in ("OPTIX", "CUDA"):
        try:
            p.compute_device_type = kind
            p.get_devices()
            if any(d.type == kind for d in p.devices):
                break
        except TypeError:
            continue
    for d in p.devices:
        d.use = d.type != "CPU"
    c = scene.cycles
    c.device = "GPU"
    c.samples = samples
    c.use_denoising = True
    c.max_bounces = 6
    c.diffuse_bounces = 4
    c.caustics_reflective = c.caustics_refractive = False
    c.sample_clamp_indirect = 4


def triangles():
    return {g: sum(len(f.vertices) - 2 for o in os_ for f in o.data.polygons) for g, os_ in GROUPS.items()}


print("TRIANGLES", triangles())
if args[0] == "preview":
    GROUPS.setdefault("props", [])
    cycles(20)
    c = scene.cycles
    sky = bpy.data.images.load(str(CACHE / "city.png"))
    m = bpy.data.materials.new("city")
    m.use_nodes = True
    n, l = m.node_tree.nodes, m.node_tree.links
    t = n.new("ShaderNodeTexImage")
    t.image = sky
    e = n.new("ShaderNodeEmission")
    l.new(t.outputs["Color"], e.inputs["Color"])
    l.new(e.outputs["Emission"], n["Material Output"].inputs["Surface"])
    q = mesh("city", [P(-32, -7, -22), P(32, -7, -22), P(32, 17, -22), P(-32, 17, -22)], [(0, 1, 2, 3)], m, "props")
    for loop, uv in zip(q.data.uv_layers["src"].data, ((0, 0), (1, 0), (1, 1), (0, 1))):
        loop.uv = uv
    q.visible_diffuse = q.visible_shadow = q.visible_glossy = False
    cam = bpy.data.objects.new("cam", bpy.data.cameras.new("cam"))
    scene.collection.objects.link(cam)
    scene.camera = cam
    scene.render.resolution_x, scene.render.resolution_y = 960, 600
    scene.view_settings.view_transform = "Standard"
    scene.view_settings.exposure = 0
    for v in args[2:] or VIEWS:
        eye, aim, fov = VIEWS[v]
        cam.location = P(*eye)
        cam.rotation_euler = (P(*aim) - P(*eye)).to_track_quat("-Z", "Y").to_euler()
        cam.data.sensor_fit = "VERTICAL"
        cam.data.angle = math.radians(fov)
        scene.render.filepath = f"{args[1]}/{v}.png"
        bpy.ops.render.render(write_still=True)
if args[0] == "bake":
    exec((HERE / "bake.py").read_text())
