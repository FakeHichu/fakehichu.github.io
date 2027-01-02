# Bakes every light into one texture per group, plus a second one for the desk lamp so it can be switched. Loaded by build.py.
OUT = OUT if HALL or COURT else CACHE / "bake"
OUT.mkdir(exist_ok=True)
SIZES = SIZES if HALL or COURT else {"shell": 4096, "things": 4096, "props": 4096, "art": 2048, "drawer": 1024, "hero": 4096}
SAMPLES = int(args[1]) if len(args) > 1 else 192
if len(args) > 2:
    SIZES = {k: max(128, v // int(args[2])) for k, v in SIZES.items()}


PIECES = []
import time

T0 = time.time()


def join(name):
    parts = GROUPS[name]
    if name == "hero":
        # Every face remembers its piece, so they can share one texture and still come apart afterwards.
        PIECES.extend(dict.fromkeys(o["hero"] for o in parts))
        for o in parts:
            a = o.data.attributes.new("piece", "INT", "FACE")
            a.data.foreach_set("value", np.full(len(o.data.polygons), PIECES.index(o["hero"]), np.int32))
    for o in parts:
        o.hide_set(False)
    with bpy.context.temp_override(active_object=parts[0], object=parts[0], selected_objects=parts, selected_editable_objects=parts):
        bpy.ops.object.join()
    o = parts[0]
    o.name = o.data.name = name
    return o


def split(o):
    """One object per piece: hero-lucky, hero-clock and so on."""
    import bmesh

    out = []
    for i, piece in enumerate(PIECES):
        k = o.copy()
        k.data = o.data.copy()
        k.name = k.data.name = f"hero-{piece}"
        scene.collection.objects.link(k)
        b = bmesh.new()
        b.from_mesh(k.data)
        layer = b.faces.layers.int["piece"]
        bmesh.ops.delete(b, geom=[f for f in b.faces if f[layer] != i], context="FACES")
        b.to_mesh(k.data)
        b.free()
        out.append(k)
    bpy.data.objects.remove(o)
    return out


def trim(o):
    """Drops faces nobody inside the loft can see, so they take no texture space."""
    import bmesh

    b = bmesh.new()
    b.from_mesh(o.data)
    lim = (HW + 0.002, HD + 0.002, H + 0.002)
    gone = []
    for f in b.faces:
        c, n = f.calc_center_median(), f.normal
        away = (abs(c.x) > lim[0] - 0.004 and n.x * c.x > 0) or (c.y < -lim[1] + 0.004 and n.y < 0) or (c.y > HD + 0.15) or (c.z < 0.0005 and n.z < 0) or (c.z > lim[2] - 0.004 and n.z > 0) or c.z < -0.01 or abs(c.x) > lim[0] or c.y < -lim[1] or c.z > lim[2]
        if away:
            gone.append(f)
    bmesh.ops.delete(b, geom=gone, context="FACES")
    b.to_mesh(o.data)
    b.free()


def unwrap(o):
    uv = o.data.uv_layers
    uv["src"].active_render = True
    uv.new(name="bake")
    uv.active = uv["bake"]
    bpy.ops.object.select_all(action="DESELECT")
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=0.0006 if o.name not in ("drawer", "art", "leaf", "hall", "court", "ball") else 0.004, area_weight=0.0)
    bpy.ops.object.mode_set(mode="OBJECT")
    uv["src"].active_render = True


def bake(o, size, tag):
    img = bpy.data.images.new(f"{o.name}-{tag}", size, size, float_buffer=True, alpha=False)
    img.colorspace_settings.name = "Linear Rec.709"
    for m in {m for m in o.data.materials if m}:
        n = m.node_tree.nodes
        t = n.get("BAKE") or n.new("ShaderNodeTexImage")
        t.name, t.image = "BAKE", img
        for k in n:
            k.select = False
        t.select = True
        n.active = t
    bpy.ops.object.select_all(action="DESELECT")
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    o.data.uv_layers.active = o.data.uv_layers["bake"]
    b = scene.render.bake
    b.use_pass_direct = b.use_pass_indirect = b.use_pass_diffuse = b.use_pass_emit = True
    b.use_pass_glossy = b.use_pass_transmission = False
    bpy.ops.object.bake(type="COMBINED", margin=max(3, size // 512), margin_type="EXTEND", use_clear=True)
    return denoise(img, size)


def denoise(img, size):
    # An empty scene of its own, because only the compositor is needed and not a picture of the loft.
    s = bpy.data.scenes.get("denoise")
    if not s:
        s = bpy.data.scenes.new("denoise")
        cam = bpy.data.objects.new("bakecam", bpy.data.cameras.new("bakecam"))
        s.collection.objects.link(cam)
        s.camera = cam
    s.use_nodes = True
    t = s.node_tree
    t.nodes.clear()
    src, dn, comp = (t.nodes.new("CompositorNode" + k) for k in ("Image", "Denoise", "Composite"))
    src.image = img
    t.links.new(src.outputs["Image"], dn.inputs["Image"])
    t.links.new(dn.outputs["Image"], comp.inputs["Image"])
    r = s.render
    r.resolution_x = r.resolution_y = size
    r.resolution_percentage = 100
    r.image_settings.file_format = "OPEN_EXR"
    r.image_settings.color_depth = "32"
    r.filepath = str(OUT / f"{img.name}.exr")
    r.use_compositing = True
    bpy.ops.render.render(write_still=True, scene="denoise")
    clean = bpy.data.images.load(r.filepath)
    px = np.empty(size * size * 4, np.float32)
    clean.pixels.foreach_get(px)
    t.nodes.clear()
    bpy.data.images.remove(img)
    bpy.data.images.remove(clean)
    return px.reshape(size, size, 4)[..., :3]


def develop(x):
    """Linear light to the picture: a soft shoulder, a small lift towards blue in the shadows, then sRGB."""
    x = np.maximum(x, 0) * 1.25
    x = 1 - np.exp(-x * 1.15)
    l = x.mean(-1, keepdims=True)
    x = np.clip(l + (x - l) * 1.12, 0, 1) + (1 - l) ** 6 * np.array([0.004, 0.006, 0.014], np.float32)
    x = np.clip(x, 0, 1)
    return np.where(x <= 0.0031308, x * 12.92, 1.055 * x ** (1 / 2.4) - 0.055)


def write(a, name):
    h, w = a.shape[:2]
    img = bpy.data.images.new(name, w, h, alpha=False)
    img.colorspace_settings.name = "Non-Color"
    px = np.ones((h, w, 4), np.float32)
    px[..., :3] = a
    img.pixels.foreach_set(px.ravel())
    img.filepath_raw = str(OUT / f"{name}.png")
    img.file_format = "PNG"
    img.save()
    bpy.data.images.remove(img)


cycles(SAMPLES)
scene.cycles.use_denoising = False
done_ = {}
for g in SIZES:
    o = join(g)
    if g == "shell":
        trim(o)
    unwrap(o)
    done_[g] = o
base = {}
for o in LAMP:
    o.hide_render = True
for g, o in done_.items():
    base[g] = bake(o, SIZES[g], "base")
    write(develop(base[g]), f"{g}")
    print("BAKED", g, round(time.time() - T0), flush=True)
for o in scene.objects:
    if o.type == "LIGHT":
        o.hide_render = o not in LAMP
scene.world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0
for m in bpy.data.materials:
    if m.use_nodes and "Principled BSDF" in m.node_tree.nodes:
        m.node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 0
if HALL:
    # The open door is out of the way of the light it lets through.
    done_["leaf"].hide_render = True
for g, o in done_.items():
    if g == "leaf":
        continue
    half = max(64, SIZES[g] // 2)
    lit = bake(o, half, "lamp")
    b = base[g].reshape(half, 2, half, 2, 3).mean((1, 3))
    write(np.clip(develop(b + lit) - develop(b), 0, 1), f"{g}-lamp")
    print("BAKED", g, "lamp", round(time.time() - T0), flush=True)
bpy.ops.object.select_all(action="DESELECT")
for o in (split(done_.pop("hero")) if "hero" in done_ else []) + list(done_.values()):
    o.data.uv_layers.remove(o.data.uv_layers["src"])
    o.data.materials.clear()
    o.select_set(True)
bpy.ops.export_scene.gltf(filepath=str(OUT / ("hall.glb" if HALL else "court.glb" if COURT else "loft.glb")), use_selection=True, export_normals=False, export_materials="NONE", export_yup=True, export_attributes=False)
print("DONE")
