# The hallway outside the loft, for the opening. The door is at z = 0 and the visitor stands at +z. Loaded by build.py.
# `hall` is the corridor and `leaf` is the door, hinged on its left edge. The second light is the loft spilling out.
SIZES = {"hall": 3072, "leaf": 1024}
OUT = CACHE / "hall"
GROUPS.clear()
GROUPS.update({"hall": [], "leaf": [], "art": []})
# The visitor walks the whole length, so the lanterns are spaced to match the stops in src/loft/hallway.ts.
HX, HY, HZ = 1.35, 2.75, 13.6
wall, dark = mat("#6b6470", "paint", 0.9), mat("#3a3a4c", "paint", 0.85)
for i in range(14):
    box((-HX - 0.1 + 0.11 + i * 0.208, -0.04, HZ / 2), (0.204, 0.04, HZ), mat("#5f4436" if i % 3 else "#543b30", "wood-y", 0.5), "hall", 0.003)
# Walls, with a doorway cut out of the end one, and a dark lower panel.
for s_ in (-1, 1):
    box((s_ * (HX + 0.05), 0, HZ / 2), (0.1, HY, HZ), wall, "hall", 0)
    box((s_ * (HX - 0.012), 0, HZ / 2), (0.024, 1.0, HZ), dark, "hall", 0.003)
    box((s_ * (HX - 0.02), 1.0, HZ / 2), (0.04, 0.035, HZ), wood("#5d4133"), "hall", 0.004)
    box((s_ * (0.525 + (HX - 0.525) / 2), 0, -0.05), (HX - 0.525, HY, 0.1), wall, "hall", 0)
    box((s_ * (0.6 + (HX - 0.6) / 2), 0, 0.012), (HX - 0.6, 1.0, 0.024), dark, "hall", 0.003)
    box((s_ * 0.56, 0, 0.01), (0.09, 2.2, 0.16), wood("#4a3329"), "hall", 0.006)
box((0, 2.14, -0.05), (1.05, HY - 2.14, 0.1), wall, "hall", 0)
box((0, 2.12, 0.01), (1.21, 0.09, 0.16), wood("#4a3329"), "hall", 0.006)
box((0, HY, HZ / 2), (HX * 2 + 0.2, 0.08, HZ), mat("#453c44", "paint", 0.9), "hall", 0)
for z in [0.9 + 1.5 * k for k in range(9)]:
    box((0, HY - 0.14, z), (HX * 2, 0.14, 0.1), wood("#4a3329"), "hall", 0.006)
box((0, 0, HZ + 0.05), (HX * 2, HY, 0.1), wall, "hall", 0)
# The door.
box((0, 0.01, -0.025), (1.02, 2.1, 0.05), wood("#6d4a38"), "leaf", 0.006)
for k in range(5):
    box((-0.4 + k * 0.2, 0.1, 0.006), (0.18, 1.92, 0.014), wood("#7d5641" if k % 2 else "#74503c"), "leaf", 0.004)
rod((0.37, 0.95, 0.05), (0.37, 1.25, 0.05), 0.012, chrome(), "leaf")
for y in (0.97, 1.23):
    rod((0.37, y, 0), (0.37, y, 0.05), 0.008, chrome(), "leaf")
q = frame((0, 1.72, 0.026), 0.3, 0.11, "art_plate.png", 0, "leaf")
# Card reader, lantern and the small things by the door.
box((0.8, 1.06, 0.03), (0.12, 0.2, 0.035), mat("#1d1f27", "paint", 0.4), "hall", 0.01)
box((0.8, 1.09, 0.049), (0.07, 0.07, 0.003), mat("#39404f", "paint", 0.3), "hall", 0.001)
LX = -0.9
box((LX, 1.84, 0.05), (0.05, 0.16, 0.1), steel(), "hall", 0.004)
lathe((LX, 1.6, 0.16), [(0.05, 0), (0.085, 0.03), (0.1, 0.13), (0.085, 0.24), (0.05, 0.27)], mat("#ff9a45", "paint", 0.9, 0, 2.0), "hall", 18)
light("POINT", (LX, 1.72, 0.34), AMBER, 16, 0.09)
box((0, 0, 0.62), (1.0, 0.014, 0.6), cloth("#3b4434"), "hall", 0.004)
# A long runner, with a border, leads to the door.
box((0, 0, 7.1), (1.1, 0.01, 11.6), cloth("#5e2b25"), "hall", 0.003)
for s_ in (-1, 1):
    box((s_ * 0.49, 0.0101, 7.1), (0.045, 0.001, 11.4), cloth("#c9a779"), "hall", 0)
for k in range(12):
    box((0, 0.0101, 1.9 + k * 0.95), (0.2, 0.001, 0.2), cloth("#b9683f"), "hall", 0, yaw=45)
# Paper lanterns take turns along the walls.
for k, z in enumerate((3.1, 5.3, 7.7, 10.1)):
    s_ = 1 if k % 2 else -1
    box((s_ * 1.3, 1.93, z), (0.1, 0.05, 0.05), steel(), "hall", 0.004)
    rod((s_ * 1.14, 1.93, z), (s_ * 1.14, 1.98, z), 0.005, steel(), "hall", 6)
    lathe((s_ * 1.14, 1.62, z), [(0.05, 0), (0.09, 0.03)] + [((0.11 if i % 2 else 0.104), 0.05 + i * 0.022) for i in range(10)] + [(0.09, 0.27), (0.05, 0.3)], mat("#ff9a45", "paint", 0.9, 0, 2.0), "hall", 24)
    light("POINT", (s_ * 0.9, 1.74, z), AMBER, 15, 0.1)
lathe((-1.05, 0, 0.42), [(0.12, 0), (0.15, 0.02), (0.16, 0.42), (0.14, 0.42), (0.12, 0.06)], mat("#33415c", "paint", 0.4), "hall", 20)
for k, (a, b, c) in enumerate(((0.05, 0.1, "#a5432f"), (-0.04, 0.02, "#1f2430"))):
    rod((-1.05 + a * 0.4, 0.06, 0.42 + b * 0.3), (-1.05 + a * 1.6, 0.86, 0.42 + b), 0.022, cloth(c), "hall", 10)
    rod((-1.05 + a * 1.6, 0.86, 0.42 + b), (-1.05 + a * 1.8, 0.98, 0.42 + b * 1.1), 0.009, wood("#8a5d43"), "hall", 8)
for s_ in (-1, 1):
    shoe = cushion((0.96 + s_ * 0.06, 0, 0.5 + s_ * 0.02), (0.085, 0.09, 0.25), mat("#d8d2c4", "cloth", 0.8), "hall", puff=0.6, seed=80 + s_)
    box((0.96 + s_ * 0.06, 0, 0.5 + s_ * 0.02), (0.09, 0.022, 0.265), mat("#ece8de", "paint", 0.6), "hall", 0.008)
# The same pictures as in the loft, hung where the last lantern still reaches them.
for z, side, w_, h_, nm in ((1.7, 1, 0.46, 0.644, "art_cat.png"), (2.3, -1, 0.72, 0.48, "art_saloon.png"), (4.2, 1, 0.5, 0.5, "art_clock.png"), (6.5, -1, 0.46, 0.644, "art_stairs.png"), (8.9, 1, 0.46, 0.644, "art_train.png"), (11.3, -1, 0.72, 0.48, "art_saloon.png")):
    frame((side * (HX - 0.006), 1.68 if h_ > 0.5 else 1.72, z), w_, h_, nm, -90 * side, "hall")
# A low bench with books, and a plant, so the middle of the hall is lived in.
box((-1.16, 0.36, 8.9), (0.3, 0.04, 1.1), wood("#8a5d43"), "hall", 0.008)
for z in (8.45, 9.35):
    box((-1.16, 0, z), (0.26, 0.36, 0.04), wood("#6d4a38"), "hall", 0.005)
for k, c in enumerate(("#24304c", "#d9c9a8", "#a5432f")):
    box((-1.16, 0.4 + k * 0.03, 8.7), (0.2, 0.028, 0.27), mat(c), "hall", 0.003, yaw=k * 9 - 8)
model("potted_plant_04", (-1.16, 0.4, 9.2), group="hall", scale=1.0, ratio=0.5)
model("potted_plant_02", (1.08, 0, 6.5), yaw=70, group="hall", scale=1.0, ratio=0.15)
scene.world = bpy.data.worlds.new("night")
scene.world.use_nodes = True
scene.world.node_tree.nodes["Background"].inputs["Color"].default_value = rgb("#2a3a6e")
scene.world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.0
# Moonlight through an unseen window behind the visitor, broken by its bars.
for x in (-0.35, 0.0, 0.35):
    o = box((x + 0.3, 1.2, HZ - 0.35), (0.05, 1.6, 0.03), steel(), "hall", 0)
    o.visible_camera = False
    GROUPS["hall"].remove(o)
light("SPOT", (0.9, 2.5, HZ - 0.05), "#8fb0ff", 620, 0.03, aim=(-0.1, 0, HZ - 4), spot_size=math.radians(44), spot_blend=0.2)
light("AREA", (0, HY - 0.2, HZ / 2), "#6f86c8", 15, (2, HZ - 2), aim=(0, 0, HZ / 2))
light("AREA", (0, 1.05, -0.3), AMBER, 9, (1.0, 2.1), aim=(0, 1.05, 3))
# The loft pouring out once the door is open.
light("AREA", (0, 1.15, -0.25), AMBER, 60, (0.9, 2.0), aim=(0, 0.9, 3), lamp=True)
GROUPS["hall"] += [o for o in GROUPS["art"] if o is not q]
GROUPS["leaf"].append(q)
del GROUPS["art"]
VIEWS = {"hall": ((0, 1.5, 12.4), (0, 1.2, 4), 56), "floor": ((0.0, 1.0, 12.4), (0.0, 0.25, 10.6), 50), "mid": ((0, 1.5, 7.6), (0, 1.4, 0), 56)}
