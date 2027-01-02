# The contents of the loft, zone by zone. Loaded by build.py. Positions follow src/loft/layout.ts.
HW, HD = W / 2, D / 2
wall, plank = mat("#b3a48f", "plaster", 0.95), mat("#7c5a42", "planks", 0.6)

# ---------- shell ----------
box((0, -0.2, 0), (W, 0.2, D), plank, "shell", 0, "floor")
box((0, H, 0), (W, 0.2, D), mat("#6b5b55", "plaster", 0.95), "shell", 0, "ceiling")
box((0, 0, HD + 0.1), (W, H, 0.2), wall, "shell", 0, "south")
box((-HW - 0.1, 0, 0), (0.2, H, D + 0.4), wall, "shell", 0, "west")
box((HW + 0.1, 0, 0), (0.2, H, D + 0.4), wall, "shell", 0, "east")
NZ = -HD - 0.1
box((0, 0, NZ), (W, 0.3, 0.2), wall, "shell", 0)
box((0, H - 0.35, NZ), (W, 0.35, 0.2), wall, "shell", 0)
box((0, 0.3, -HD + 0.03), (W, 0.035, 0.3), wood(), "shell", 0.006)
for i in range(8):
    box((-HW + i * W / 7, 0.33, NZ + 0.04), (0.07, H - 0.68, 0.09), steel(), "shell", 0)
for i in range(7):
    box((-HW + (i + 0.5) * W / 7, 0.33, NZ + 0.03), (0.025, H - 0.68, 0.04), steel(), "shell", 0)
for y in (1.25, 2.2, 3.15, 4.1):
    box((0, y, NZ + 0.03), (W, 0.025 if y != 3.15 else 0.07, 0.05), steel(), "shell", 0)
for x in (-4, -1.33, 1.33, 4):
    box((x, H - 0.3, 0), (0.2, 0.3, D), wood("#5d4133"), "shell", 0.012)
box((0, H - 0.5, -1.4), (W, 0.2, 0.16), wood("#5d4133"), "shell", 0.012)
# Mezzanine with joists and a steel edge.
deep = HD - EDGE
box((0, UP - 0.05, EDGE + deep / 2), (W, 0.05, deep), plank, "shell", 0)
box((0, UP - 0.1, EDGE + deep / 2), (W, 0.05, deep), wood("#9a6c4c"), "shell", 0)
for i in range(12):
    box((-HW + 0.5 + i * 1, UP - SLAB + 0.02, EDGE + deep / 2), (0.09, SLAB - 0.12, deep), wood("#7c553e"), "shell", 0)
box((0, UP - SLAB, EDGE - 0.015), (W, SLAB, 0.05), steel(), "shell", 0.004)
for x in (-1.6, 2.7):
    box((x, 0, 1.12), (0.12, UP - SLAB, 0.12), steel(), "shell", 0.006)
S = LAYOUT["stairs"]
n, run, wide = S["steps"], (S["z1"] - S["z0"]) / S["steps"], S["x1"] - S["x0"]
mx = S["x0"] + wide / 2
for i in range(n):
    top = (i + 1) * UP / n
    z = S["z0"] + run * (i + 0.5)
    box((mx, top - 0.05, z), (wide - 0.06, 0.05, run + 0.03), wood("#8b6046"), "shell", 0.006)
    box((S["x1"] + 0.0, top - 0.02, z + 0.02), (0.02, 1.0, 0.02), steel(), "shell", 0)
    if i % 3 == 1 and i > 3:
        # Storage under the climb keeps the space solid, as the collision does.
        box((mx, 0, z), (wide - 0.14, top - 0.14, run * 3 - 0.03), wood("#5d4133" if i % 2 else "#6b4a39"), "shell", 0.01)
        box((S["x1"] - 0.065, top * 0.45, z), (0.02, 0.02, 0.14), chrome(), "shell", 0)
rod((S["x1"], UP / n + 0.95, S["z0"]), (S["x1"], UP + 1.0, S["z1"]), 0.022, steel(), "shell")
for x in (S["x0"] + 0.05, S["x1"] - 0.03):
    o = box((x, -0.13, 0), (0.035, 0.2, math.hypot(UP, S["z1"] - S["z0"])), steel(), "shell", 0)
    o.data.transform(Matrix.Rotation(-math.atan2(UP, S["z1"] - S["z0"]), 4, "X"))
    o.data.transform(Matrix.Translation(P(0, UP / 2, (S["z0"] + S["z1"]) / 2)))
# Mezzanine railing.
x0 = S["x1"]
rod((x0, UP + 1, EDGE), (HW, UP + 1, EDGE), 0.022, wood("#8b6046"), "shell")
for y in (0.2, 0.4, 0.6, 0.8):
    rod((x0, UP + y, EDGE), (HW, UP + y, EDGE), 0.007, steel(), "shell", 6)
for i in range(13):
    box((x0 + i * (HW - x0) / 12, UP, EDGE), (0.03, 1, 0.03), steel(), "shell", 0)
# Skirting, door and entrance.
for at, size in (((0, 0, HD - 0.01), (W, 0.12, 0.02)), ((HW - 0.01, 0, 0), (0.02, 0.12, D)), ((-HW + 0.01, 0, 2.5), (0.02, 0.12, 3)), ((0, UP, HD - 0.01), (W, 0.12, 0.02))):
    box(at, size, wood("#5d4133"), "shell", 0)
box((-0.6, 0, HD - 0.03), (1.15, 2.2, 0.06), steel(), "shell", 0.005)
box((-0.6, 0.02, HD - 0.06), (0.95, 2.1, 0.06), wood("#6d4a38"), "things", 0.008)
for k in range(5):
    box((-0.95 + k * 0.175, 0.15, HD - 0.095), (0.15, 1.8, 0.012), wood("#7d5641"), "things", 0.004)
rod((-0.27, 0.98, HD - 0.13), (-0.27, 1.25, HD - 0.13), 0.011, chrome(), "things")
box((-0.6, 0, 3.35), (1.1, 0.012, 0.65), cloth("#3b4434"), "things", 0.004)

exec((HERE / "heroes.py").read_text())

# ---------- lounge ----------
def round_rug(x, z, r, name):
    n = 64
    v = [P(x, 0.014, z)] + [P(x + r * math.cos(2 * math.pi * i / n), 0.012, z + r * math.sin(2 * math.pi * i / n)) for i in range(n)]
    o = mesh("rug", v, [(0, 1 + (i + 1) % n, 1 + i) for i in range(n)], picture(name), "art")
    for loop in o.data.loops:
        p = o.data.vertices[loop.vertex_index].co - P(x, 0, z)
        o.data.uv_layers["src"].data[loop.index].uv = (0.5 - p.x / r * 0.49, 0.5 - p.y / r * 0.49)
    with_normals(o)


round_rug(0, -1.3, 1.55, "rug.png")
# A low modular sofa facing the windows, with its back to the door.
SOFA = "#66705f"
box((0, 0.06, 0), (2.34, 0.14, 0.9), wood(), bevel=0.02)
for x in (-1, 1):
    for z in (-0.35, 0.35):
        box((x, 0, z), (0.06, 0.07, 0.06), steel())
for i, x in enumerate((-0.51, 0.51)):
    cushion((x, 0.2, -0.1), (1.03, 0.25, 0.74), cloth(SOFA), puff=0.3, seed=i)
    cushion((x, 0.38, 0.27), (1.02, 0.44, 0.25), cloth(SOFA), puff=0.34, seed=i + 5, tilt=-9)
    # Piping along the front edge of each seat.
    rod((x - 0.49, 0.43, -0.455), (x + 0.49, 0.43, -0.455), 0.007, cloth("#4d5647"), "things", 6)
# The shell behind the cushions closes the back of the sofa.
box((0, 0.2, 0.42), (2.16, 0.5, 0.07), cloth("#5b6555"), bevel=0.03)
for x in (-1.11, 1.11):
    cushion((x, 0.18, 0), (0.21, 0.42, 0.92), cloth("#5b6555"), puff=0.35, seed=9)
cushion((-0.78, 0.42, 0.06), (0.44, 0.42, 0.16), cloth("#c77f3f"), puff=0.75, seed=3, tilt=-24, yaw=14)
cushion((-0.42, 0.42, 0.1), (0.38, 0.36, 0.14), cloth("#24304c"), puff=0.75, seed=4, tilt=-22, yaw=-10)
cushion((0.82, 0.42, 0.08), (0.4, 0.38, 0.15), cloth("#d9c9a8"), puff=0.75, seed=6, tilt=-24, yaw=-12)


def throw(x, z):
    fold = 0.012 * math.sin(x * 38) + 0.008 * math.sin(x * 23 + z * 9)
    if z < -0.47:
        return 0.44 - (-0.47 - z) * 3.4 + fold
    if z < 0.16:
        return 0.468 + fold
    if z < 0.3:
        return 0.47 + (z - 0.16) * 2.6 + fold
    return 0.845 + fold - max(0, z - 0.42) * 4.2


sheet(0.22, 0.66, -0.53, 0.53, throw, cloth("#a5432f"), nx=26, nz=44, thick=0.014)
# A low walnut table with a rack for magazines.
box((0, 0.345, -1.5), (1.2, 0.04, 0.7), wood("#8a5d43"), bevel=0.018)
box((0, 0.13, -1.5), (1.02, 0.018, 0.52), wood("#6d4a38"), bevel=0.006)
for x in (-0.52, 0.52):
    for z in (-1.77, -1.23):
        rod((x * 1.04, 0, z * 1.0 - (0.02 if z < -1.5 else -0.02)), (x, 0.35, z), 0.014, chrome(), "things", 14)
for i, (x, c, a) in enumerate(((-0.3, "#24304c", 6), (-0.29, "#d9c9a8", -4), (0.2, "#a5432f", 10), (0.22, "#8b9680", 2))):
    box((x, 0.148 + (i % 2) * 0.012, -1.48), (0.21, 0.012, 0.28), mat(c), "props", 0.002, yaw=a)
TABLE = 0.385
mushroom((-0.36, TABLE, -1.62), 1.15, 7)
model("tea_set_01", (0.46, TABLE, -1.34), yaw=-60, only=["teapot_01"], group="props", scale=0.85, ratio=0.5)
model("tea_set_01", (0.08, TABLE, -1.7), yaw=30, only=["cup_small_01"], group="props", ratio=0.6)
# Magazines left open, and the phone beside them.
box((-0.05, TABLE, -1.32), (0.21, 0.012, 0.28), mat("#a5432f"), "props", 0.002, yaw=18)
box((-0.04, TABLE + 0.012, -1.33), (0.2, 0.008, 0.27), mat("#d9cdb4"), "props", 0.002, yaw=4)
cover = mesh("art", [P(-0.04 + a * 0.095, TABLE + 0.0208, -1.33 - b * 0.13) for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1))], [(0, 1, 2, 3)], picture("art_train.png"), "art")
for loop, uv in zip(cover.data.uv_layers["src"].data, ((0, 0), (1, 0), (1, 1), (0, 1))):
    loop.uv = uv
turn(cover, yaw=4, pivot=(-0.04, TABLE, -1.33))
px, py, pz = SPOT["phone"]["at"]
phone(px, TABLE, pz, 12)
# The big paper lantern.
ly, ribs = 3.7, 15
prof = [(0.12, 0)]
for i in range(1, ribs * 2):
    t = i / (ribs * 2)
    prof.append((0.46 * math.sin(math.pi * (0.08 + 0.84 * t)) ** 0.8 * (1 if i % 2 else 0.972), 0.78 * t))
prof.append((0.12, 0.78))
lathe((0, ly, -1.3), prof, mat("#ff6f20", "paint", 0.9, 0, 1.1), "things", 32)
for y in (ly - 0.02, ly + 0.77):
    lathe((0, y, -1.3), [(0.125, 0), (0.125, 0.035)], steel(), "things", 20)
rod((0, ly + 0.8, -1.3), (0, H - 0.3, -1.3), 0.006, steel(), "things", 6)
light("POINT", (0, ly - 0.25, -1.3), "#ffa552", 95, 0.4)
light("POINT", (0, ly + 1.1, -1.3), "#ffa552", 14, 0.3)
light("SPOT", (0, 2.55, 1.5), AMBER, 55, 0.2, aim=(0, 0.3, 0.6), spot_size=2.2, spot_blend=1)
# Plants by the glass.
box((-2.6, 0, -3.4), (0.34, 0.5, 0.34), wood("#5d4133"), bevel=0.01)
model("potted_plant_02", (-2.6, 0.5, -3.4), yaw=40, scale=1.25, ratio=0.22)
model("potted_plant_01", (1.9, 0.33, -3.86), yaw=10, fit=(0.3, 0.6, 0.3), ratio=0.12)
model("potted_plant_04", (-0.1, 0.335, -3.88), scale=1.0, group="props", ratio=0.5)

# Thingy's corner: a round bed, a bowl, a scratching post and a ball of yarn.
TX, TZ = -1.75, -3.3
lathe((TX, 0, TZ), [(0.24, 0), (0.29, 0.03), (0.3, 0.08), (0.27, 0.12), (0.22, 0.11), (0.19, 0.06), (0.0, 0.05)], cloth("#b98a5a"), "things", 26)
lathe((-2.25, 0, -3.72), [(0.06, 0), (0.07, 0.01), (0.062, 0.04), (0.055, 0.04), (0.04, 0.015)], mat("#a5432f", "paint", 0.3), "props", 18)
box((-3.15, 0, -3.62), (0.36, 0.03, 0.36), cloth("#6b7363"), bevel=0.006)
rod((-3.15, 0.03, -3.62), (-3.15, 0.62, -3.62), 0.045, cloth("#c2a477"), "things", 14)
box((-3.15, 0.62, -3.62), (0.26, 0.03, 0.26), cloth("#6b7363"), bevel=0.006)
cushion((-1.35, 0, -2.8), (0.075, 0.075, 0.075), cloth("#a5432f"), "props", puff=1.0, seed=66)
cable([(-1.33, 0.006, -2.8), (-1.2, 0.006, -2.72), (-1.12, 0.006, -2.82), (-1.0, 0.006, -2.76)], 0.003, "#a5432f")
# Headphones on the table, and a second magazine under the lamp.
for s_ in (-1, 1):
    orb((0.33 + s_ * 0.075, TABLE + 0.036, -1.72), (0.03, 0.072, 0.066), mat("#23252d", "paint", 0.4), 20)
    orb((0.33 + s_ * 0.06, TABLE + 0.036, -1.72), (0.026, 0.064, 0.058), mat("#3a3d47", "cloth"), 18)
tube([(0.33 + 0.082 * math.cos(t), TABLE + 0.045 + 0.088 * math.sin(t), -1.72) for t in [math.pi * i / 8 for i in range(9)]], 0.0055, mat("#23252d", "paint", 0.4), 10)
tube([(0.33 + 0.076 * math.cos(t), TABLE + 0.045 + 0.08 * math.sin(t), -1.72) for t in [math.pi * i / 8 for i in range(2, 7)]], 0.0085, mat("#3a3d47", "cloth"), 10)

# ---------- studio ----------
DX, DZ, DY = 4, -3.4, 0.77
box((DX, DY - 0.045, DZ), (2.2, 0.045, 0.8), wood("#8a5d43"), bevel=0.008)
for x in (-1, 1):
    for z in (-0.33, 0.33):
        rod((DX + x * 0.98, 0, DZ + z), (DX + x * 0.98, DY - 0.04, DZ + z), 0.02, steel())
    rod((DX + x * 0.98, 0.1, DZ - 0.33), (DX + x * 0.98, 0.1, DZ + 0.33), 0.014, steel())
box((DX + 0.7, 0.28, DZ - 0.02), (0.42, 0.44, 0.6), mat("#8b9680", "paint", 0.5), bevel=0.01)
for k in range(3):
    box((DX + 0.7, 0.3 + k * 0.14, DZ + 0.285), (0.39, 0.125, 0.015), mat("#98a38c", "paint", 0.5), bevel=0.003)
    box((DX + 0.7, 0.36 + k * 0.14, DZ + 0.3), (0.1, 0.012, 0.012), steel(), bevel=0)
model("desk_lamp_arm_01", (3.12, DY, -3.55), yaw=-30, fit=(None, 0.62, None), group="props", ratio=0.45)
LAMP_AT = (3.3, DY + 0.42, -3.4)
light("SPOT", LAMP_AT, "#ffc07a", 60, 0.05, aim=(3.55, DY, -3.2), lamp=True, spot_size=2.3, spot_blend=0.8)
light("POINT", (3.3, DY + 0.34, -3.38), "#ffb061", 5, 0.05, lamp=True)
# Monitor. The picture is drawn live in the app, so the panel stays dark here and only its light is baked.
mx_, my_, mz_ = SPOT["monitor"]["at"]
box((mx_, DY, mz_), (0.26, 0.012, 0.18), steel(), "props", 0.004)
box((mx_, DY + 0.01, mz_ - 0.03), (0.05, 0.2, 0.03), steel(), "props", 0.004)
box((mx_, DY + 0.1, mz_), (0.8, 0.46, 0.03), mat("#17181d", "paint", 0.4), "props", 0.008)
light("AREA", (mx_, DY + 0.33, mz_ + 0.05), "#8fc0ff", 7, (0.74, 0.4), aim=(mx_, DY + 0.1, mz_ + 1))
box((4, DY, -3.22), (0.44, 0.022, 0.14), mat("#d8d5cb", "paint", 0.5), "props", 0.006, yaw=-2)
for j in range(4):
    for i in range(14):
        c = "#c77f3f" if (i, j) == (0, 0) else "#8b9680" if i in (0, 13) else "#f0ece0"
        box((3.805 + i * 0.03, DY + 0.022, -3.268 + j * 0.032), (0.025, 0.009, 0.026), mat(c, "paint", 0.5), "props", 0.002)
cushion((4.34, DY, -3.2), (0.062, 0.034, 0.105), mat("#d8d5cb", "paint", 0.4), "props", puff=0.6)
box((4.12, DY, -3.2), (0.84, 0.003, 0.34), mat("#2c3140", "cloth"), "props", 0)
ix, iy, iz = SPOT["id-card"]["at"]
pass_card(ix, DY, iz, 14)
cx, cy, cz = SPOT["clock"]["at"]
clock(cx, DY, cz)
KX, KZ = 4.74, -3.2
cyberdeck(KX, DY, KZ, -12)
cable([(KX - 0.17 - 0.09 * math.sin(t * 1.5), DY + 0.008, KZ - 0.1 - 0.22 * t) for t in [k / 12 for k in range(13)]] + [(KX - 0.25, DY - 0.02, KZ - 0.62), (KX - 0.25, DY - 0.2, KZ - 0.63)], 0.004, "#d98a35")
# A rubber duck to explain the bugs to.
model("rubber_duck_toy", (4.33, DY, -3.47), yaw=-25, group="props", scale=0.3, ratio=0.6)
mug((3.72, DY, -3.28), "#24262e", yaw=-60)
box((3.62, DY, -3.52), (0.15, 0.02, 0.21), mat("#24304c"), "props", 0.003, yaw=-8)
box((3.63, DY + 0.02, -3.52), (0.14, 0.016, 0.2), mat("#d9c9a8"), "props", 0.003, yaw=10)
rod((3.55, DY + 0.042, -3.5), (3.69, DY + 0.042, -3.46), 0.004, mat("#c77f3f"), "props", 6)
cable([(4.0, DY - 0.05, -3.78), (4.2, 0.45, -3.8), (4.6, 0.16, -3.78), (5.2, 0.06, -3.8)], 0.007, group="things")
cable([(3.5, DY - 0.05, -3.78), (3.55, 0.35, -3.8), (4.1, 0.1, -3.74), (5.2, 0.05, -3.76)], 0.006, group="things")
model("mid_century_lounge_chair", (4.1, 0, -2.2), yaw=158, fit=(0.78, 1.0, 0.78), ratio=0.6)
box((4, 0, -2.55), (2.5, 0.01, 1.5), cloth("#3d4a63"), bevel=0.003)
for z in (-3.2, -1.9):
    box((4, 0.0105, z), (2.3, 0.001, 0.05), cloth("#c9b48f"), bevel=0)
# Sage pegboard on the side wall.
box((5.97, 1.05, -3), (0.03, 1.1, 1.5), mat("#8b9680", "paint", 0.8), bevel=0.004)
for j in range(9):
    for i in range(13):
        box((5.953, 1.16 + j * 0.11, -3.66 + i * 0.11), (0.004, 0.014, 0.014), mat("#4e5748"), "props", 0)
box((5.87, 1.34, -3.3), (0.16, 0.02, 0.6), wood("#a97b53"), bevel=0.003)
model("portable_cassette_player", (5.87, 1.36, -3.42), yaw=-78, scale=1.25, group="props", ratio=0.6)
model("potted_plant_04", (5.87, 1.36, -3.1), group="props", scale=0.8, ratio=0.4)
box((5.87, 1.72, -2.65), (0.16, 0.02, 0.6), wood("#a97b53"), bevel=0.003)
model("Camera_01", (5.87, 1.74, -2.62), yaw=-80, group="props", scale=1.0, ratio=0.4)
for z, c in ((-3.5, "#a5432f"), (-3.35, "#d9c9a8"), (-3.2, "#24262e")):
    cable([(5.95, 2.0, z), (5.9, 1.98, z), (5.9, 1.8, z - 0.03), (5.9, 1.74, z), (5.9, 1.8, z + 0.03), (5.9, 1.97, z + 0.01)], 0.006, c)
frame((5.985, 2.6, -3.35), 0.5, 0.5, "art_clock.png", -90)

# ---------- gallery ----------
GAL = [0.1, 0.56, 1.0, 1.42, 1.9]
rack((5.74, 0, 0), (1.7, 1.92, 0.42), GAL, chrome(), wood("#8a5d43"), 2, "z")


def plinth(z, y, w=0.44):
    box((5.72, y, z), (0.2, 0.03, w), mat("#1f2027", "paint", 0.3), "props", 0.004)


SHELF = {}


def on(k, z):
    return (5.72, SHELF_Y[k], z)


SHELF_Y = GAL
for k, z, c, kind in ((3, -0.43, "#f2efe8", "supra"), (3, 0.43, "#22242a", "hilux"), (2, -0.43, "#274078", "crown"), (2, 0.43, "#1e2026", "w124")):
    with hero(kind):
        plinth(z, GAL[k])
        little_car((5.72, GAL[k] + 0.03, z), 90 + 14, c, kind)
model("boombox", (5.72, GAL[1], -0.44), yaw=-84, fit=(0.5, 0.4, 0.3), group="props", ratio=0.7)
model("cassette_player", (5.74, GAL[1], 0.2), yaw=-70, group="props", scale=1.1)
model("digital_wrist_watch", (5.7, GAL[1], 0.55), yaw=-60, group="props", scale=1.2, ratio=0.6)
model("vintage_video_camera", (5.7, GAL[4], -0.2), yaw=-70, group="props", scale=1.5, ratio=0.4)
model("television_02", (5.72, GAL[0], 0.44), yaw=-88, fit=(0.5, 0.42, 0.42), group="props")
books(-0.8, -0.15, GAL[0], 5.74, 0.22, "z", seed=8, tall=0.3)
model("potted_plant_04", (5.72, GAL[4], -0.62), group="props", scale=1.0, ratio=0.5)
box((5.72, GAL[4], 0.35), (0.24, 0.06, 0.4), wood("#a97b53"), "props", 0.005)
frame((5.985, 2.42, 0.02), 0.84, 0.56, "art_saloon.png", -90)
light("AREA", (5.1, 2.5, 0), AMBER, 42, (0.1, 1.5), aim=(5.8, 1, 0))
rod((5.12, 2.56, -0.75), (5.12, 2.56, 0.75), 0.016, steel(), "things")
for z in (-0.7, 0.7):
    rod((5.12, 2.56, z), (5.98, 2.72, z), 0.01, steel(), "things")

# ---------- library ----------
LIB = [0.08, 0.5, 0.9, 1.3, 1.7, 2.14]
rack((-4.1, 0, 3.79), (3.2, 2.16, 0.34), LIB, steel(), wood("#8a5d43"), 4)
for k, rows in enumerate((((-5.66, -4.95), (-4.88, -4.2), (-3.3, -2.58)), ((-5.66, -5.0), (-4.08, -3.38), (-3.28, -2.56)), ((-5.66, -4.94), (-4.86, -4.45), (-3.27, -2.7)), ((-5.64, -5.1), (-4.06, -3.4), (-3.26, -2.56)), ((-5.66, -4.93), (-4.84, -4.2), (-4.0, -3.5)))):
    for a_, b_ in rows:
        books(a_, b_, LIB[k], 3.78, 0.2, seed=int(k * 31 - a_ * 7), tall=0.29)
model("Camera_01", (-3.68, LIB[2], 3.72), yaw=170, group="props", ratio=0.4)
model("potted_plant_04", (-4.5, LIB[1], 3.74), group="props", ratio=0.5)
mushroom((-4.5, LIB[3], 3.76), 0.75, 3)
model("portable_cassette_player", (-3.0, LIB[4], 3.74), yaw=190, group="props", scale=1.2, ratio=0.6)
mushroom((-3.0, 2.14, 3.78), 0.9, 4)
model("potted_plant_02", (-4.6, 2.14, 3.78), scale=0.75, ratio=0.08, yaw=100)
books(-3.95, -3.15, 2.14, 3.8, 0.2, seed=51, gaps=0.3)
model("modern_arm_chair_01", (-2.9, 0, 2.0), yaw=-142, fit=(0.8, 0.9, 0.85))
model("throw_pillows_01", (-2.95, 0.42, 2.05), yaw=-142, fit=(0.44, None, None), ratio=0.4, tint="#c9b9a0")
cushion((-2.15, 0, 2.55), (0.5, 0.3, 0.5), cloth("#a5432f"), puff=0.7, seed=12)
box((-3.75, 0, 2.15), (0.4, 0.42, 0.4), wood("#8a5d43"), bevel=0.01)
mushroom((-3.78, 0.42, 2.12), 1.2, 9)
box((-3.66, 0.42, 2.24), (0.14, 0.03, 0.2), mat("#24304c"), "props", 0.003, yaw=24)
box((-3.66, 0.45, 2.24), (0.13, 0.025, 0.19), mat("#c77f3f"), "props", 0.003, yaw=8)
for i in range(7):
    box((-2.55 - 0.02 * (i % 3), 0.0 + i * 0.032, 3.2), (0.2, 0.03, 0.26), mat(["#8b9680", "#d9c9a8", "#24304c", "#a5432f", "#5d3a33"][i % 5]), "props", 0.003, yaw=[4, -12, 8, 20, -5, 0, 14][i])
box((-3.6, 0, 2.5), (2.6, 0.012, 1.6), cloth("#7b3d2e"), bevel=0.004)
box((-3.6, 0.0125, 2.5), (2.36, 0.001, 1.36), cloth("#8f4b36"), bevel=0)
box((-3.6, 0.0137, 2.5), (1.9, 0.0006, 0.92), cloth("#c9a779"), bevel=0)
box((-3.6, 0.0145, 2.5), (1.78, 0.0006, 0.8), cloth("#7b3d2e"), bevel=0)
frame((-5.985, 1.55, 2.5), 0.6, 0.84, "art_stairs.png", 90)
light("AREA", (-4.1, 2.55, 2.9), AMBER, 34, (2.8, 0.1), aim=(-4.1, 1, 3.8))

# ---------- coffee bar ----------
BX, BZ = 1.9, 3.66
box((BX, 0.08, BZ), (1.96, 0.82, 0.54), mat("#3f4a41", "paint", 0.7), bevel=0.006)
box((BX, 0, BZ + 0.03), (1.9, 0.08, 0.46), steel(), bevel=0)
box((BX, 0.9, BZ), (2.04, 0.045, 0.62), wood("#9a6c4c"), bevel=0.006)
for k in range(4):
    box((BX - 0.73 + k * 0.487, 0.12, BZ - 0.275), (0.465, 0.74, 0.014), mat("#4b574c", "paint", 0.7), bevel=0.004)
    box((BX - 0.73 + k * 0.487 + 0.17 * (1 if k % 2 == 0 else -1), 0.55, BZ - 0.29), (0.012, 0.16, 0.014), mat("#c9a062", "paint", 0.3, 0.6), bevel=0)
BY = 0.945
# A small brushed espresso machine.
ex = 1.35
espresso(ex, BY, BZ)
model("vintage_electric_kettle", (1.85, BY, BZ + 0.06), yaw=150, fit=(None, 0.3, None), group="props", ratio=0.5)
for i, (x, c) in enumerate(((2.2, "#3a2418"), (2.34, "#6b4226"), (2.47, "#d9c9a8"))):
    lathe((x, BY, BZ + 0.12), [(0.052, 0), (0.055, 0.01), (0.055, 0.14), (0.045, 0.15)], mat(c, "paint", 0.5), "props", 18)
    lathe((x, BY + 0.15, BZ + 0.12), [(0.048, 0), (0.048, 0.025)], wood("#a97b53"), "props", 18)
box((2.4, BY, BZ - 0.12), (0.34, 0.014, 0.22), wood("#6d4a38"), "props", 0.005)
mug((2.33, BY + 0.014, BZ - 0.12), "#8b9680", yaw=200)
mug((2.47, BY + 0.014, BZ - 0.1), "#e8e0cf", yaw=320)
box((BX, 1.55, HD - 0.11), (1.9, 0.035, 0.22), wood("#9a6c4c"), bevel=0.004)
for k, c in enumerate(("#e8e0cf", "#a5432f", "#8b9680", "#24304c", "#c77f3f")):
    mug((1.2 + k * 0.13, 1.585, HD - 0.11), c, yaw=-90 + k * 15)
model("potted_plant_04", (2.05, 1.585, HD - 0.11), group="props", scale=0.9, ratio=0.5)
books(2.25, 2.75, 1.585, HD - 0.11, 0.16, seed=21, tall=0.22)
# A lucky cat keeps the till, and a short noren hangs from the shelf.
lucky_cat(2.72, BY, BZ + 0.06)
rod((0.98, 1.5, HD - 0.2), (2.82, 1.5, HD - 0.2), 0.008, wood("#5d4133"), "things")
for i in range(5):
    a0 = 1.02 + i * 0.36
    sheet_ = mesh("noren", [P(a0 + 0.34 * u / 8, 1.5 - 0.24 * v / 5, HD - 0.2 + 0.008 * math.sin(u * 1.3 + i) * v / 5) for v in range(6) for u in range(9)], [(v * 9 + u, v * 9 + u + 1, v * 9 + u + 10, v * 9 + u + 9) for v in range(5) for u in range(8)], cloth("#2a3a5e"), "things", True)
    modify(sheet_, "SOLIDIFY", thickness=0.004, offset=0)
    rod((a0 + 0.17, 1.38, HD - 0.214), (a0 + 0.17, 1.38, HD - 0.211), 0.055, cloth("#e6ddca"), "props", 20)
for x in (1.35, 2.45):
    rod((x, UP - SLAB, 3.3), (x, 2.05, 3.3), 0.005, steel(), "things", 6)
    lathe((x, 1.85, 3.3), [(0.15, 0), (0.145, 0.02), (0.06, 0.13), (0.03, 0.2)], mat("#8b9680", "paint", 0.5), "things", 24)
    lathe((x, 1.815, 3.3), [(0.05, 0), (0.05, 0.05)], mat("#ffd9a0", "paint", 0.5, 0, 8), "things", 14)
    light("SPOT", (x, 1.8, 3.3), AMBER, 60, 0.05, aim=(x, 0, 3.35), spot_size=2.4, spot_blend=0.9)

# ---------- fashion ----------
FX, FZ = 4.7, 3.7
for x in (-0.88, 0.88):
    rod((FX + x, 0.03, FZ), (FX + x, 1.7, FZ), 0.016, steel())
    rod((FX + x, 0.03, FZ - 0.24), (FX + x, 0.03, FZ + 0.24), 0.016, steel())
rod((FX - 0.88, 1.7, FZ), (FX + 0.88, 1.7, FZ), 0.016, steel())
box((FX, 0.14, FZ), (1.76, 0.025, 0.42), wood("#9a6c4c"), bevel=0.004)


def garment(x, colour, drop, seed, width=0.46, collar=None, plaid=None):
    """A hanging piece seen side-on: shoulders slope from the hanger and the body falls in folds."""
    q = random.Random(seed)
    nu, nv = 18, 16
    v, f = [], []
    for side in (-1, 1):
        for j in range(nv + 1):
            t = j / nv
            half = width / 2 * (0.32 + 0.68 * min(1, t * 5) ** 0.7) * (1 - 0.05 * t)
            for i in range(nu + 1):
                u = i / nu * 2 - 1
                fold = 0.014 * math.sin(u * 9 + seed) * (0.3 + t) + 0.008 * math.sin(u * 17 + seed * 2 + t * 3)
                th = (0.042 - 0.016 * abs(u) ** 3) * (0.7 + 0.5 * t)
                v.append(P(FX + x + side * th + fold, 1.62 - 0.1 * abs(u) * min(1, t * 6) - drop * t, FZ + u * half))
    row = nu + 1
    off = (nv + 1) * row
    for s_ in (0, off):
        for j in range(nv):
            for i in range(nu):
                a = s_ + j * row + i
                f.append((a, a + 1, a + row + 1, a + row))
    for j in range(nv):
        for i in (0, nu):
            f.append((j * row + i, (j + 1) * row + i, off + (j + 1) * row + i, off + j * row + i))
    for i in range(nu):
        for j in (0, nv):
            f.append((j * row + i, j * row + i + 1, off + j * row + i + 1, off + j * row + i))
    o = mesh("garment", v, f, cloth(colour), "things", True)
    if plaid:
        o.data.materials.append(cloth(plaid))
        for p in o.data.polygons:
            k = p.index % (nv * nu)
            if p.index < 2 * nv * nu and ((k // nu) % 4 == 1 or (k % nu) % 5 == 2):
                p.material_index = 1
    with_normals(o)
    for s_ in (-1, 1):
        cushion((FX + x, 1.0 + (0.8 - drop) * 0.2, FZ + s_ * (width / 2 + 0.015)), (0.09, 0.56, 0.11), cloth(colour), puff=0.5, seed=seed, tilt=s_ * 5)
    rod((FX + x, 1.6, FZ), (FX + x, 1.72, FZ), 0.004, chrome(), "things", 6)


for i, (c, d_, p_) in enumerate((("#9c2f26", 0.72, None), ("#23242b", 0.74, None), ("#8c3a2e", 0.78, "#1f2c48"), ("#33538c", 0.7, None), ("#1d1e24", 0.76, None), ("#8d9094", 0.74, None), ("#4f6585", 0.7, None))):
    garment(-0.68 + i * 0.21, c, d_, i + 1, plaid=p_)


def sneaker(x, z, colour, y=0.165, yaw=0):
    a = (x, y, z)
    o = [cushion((x, y, z), (0.095, 0.03, 0.28), mat("#e8e0cf", "paint", 0.7), "props", puff=0.3), cushion((x, y + 0.026, z + 0.015), (0.085, 0.05, 0.25), mat(colour, "cloth", 0.8), "props", puff=0.55), cushion((x, y + 0.045, z + 0.07), (0.08, 0.06, 0.13), mat(colour, "cloth", 0.8), "props", puff=0.5)]
    for k in o:
        turn(k, yaw=yaw, pivot=a)


for i, c in enumerate(("#e0d8c6", "#a5432f", "#24304c", "#8b9680")):
    for s_ in (-0.055, 0.055):
        sneaker(FX - 0.66 + i * 0.4 + s_, FZ - 0.02, c, yaw=4 * s_ / 0.055)
# Mirror on the side wall, and a pegboard of accessories.
box((5.97, 0.12, 2.3), (0.04, 1.9, 0.82), steel(), bevel=0.01)
box((5.945, 0.16, 2.3), (0.01, 1.82, 0.74), mat("#6f86ab", "paint", 0.2), bevel=0)
model("wicker_basket_01", (5.66, 0, 1.55), yaw=90, fit=(0.5, 0.3, 0.36), ratio=0.3)
cushion((5.66, 0.12, 1.55), (0.3, 0.2, 0.4), cloth("#8d9094"), puff=0.8, seed=31)
light("SPOT", (4.7, 2.6, 2.6), AMBER, 110, 0.12, aim=(4.7, 0.9, 3.75), spot_size=1.7, spot_blend=0.9)
light("SPOT", (5.0, 2.6, 2.4), AMBER, 18, 0.12, aim=(5.9, 1.0, 2.2), spot_size=1.3, spot_blend=0.9)

# A valet tray on a narrow ledge beside the mirror.
VY = 0.98
box((5.84, VY - 0.03, 3.1), (0.28, 0.03, 0.62), wood("#8a5d43"), bevel=0.005)
box((5.84, VY, 3.16), (0.2, 0.012, 0.32), mat("#5d3a2b", "cloth"), "props", 0.004)
for z, c in ((3.07, CHROME), (3.16, "#c9a062")):
    rod((5.84, VY + 0.014, z), (5.84, VY + 0.03, z), 0.02, mat(c, "paint", 0.3, 0.7), "props", 18)
    rod((5.84, VY + 0.0305, z), (5.84, VY + 0.0315, z), 0.016, mat("#15171c", "paint", 0.3), "props", 18)
    for s_ in (-1, 1):
        box((5.84 + s_ * 0.045, VY + 0.013, z), (0.06, 0.005, 0.018), mat("#2b2320", "cloth"), "props", 0.002)
for i, (x, z) in enumerate(((5.8, 3.24), (5.83, 3.26), (5.87, 3.24))):
    lathe((x, VY + 0.012, z), [(0.011, 0), (0.012, 0.003), (0.011, 0.006), (0.008, 0.006), (0.008, 0)], mat(CHROME if i % 2 else "#c9a062", "paint", 0.3, 0.7), "props", 14)
for i, (z, c, h) in enumerate(((2.86, "#c98d4b", 0.1), (2.93, "#33415c", 0.085), (2.99, "#8b9680", 0.12))):
    box((5.87, VY, z), (0.045, h, 0.045), mat(c, "paint", 0.2), "props", 0.006)
    box((5.87, VY + h, z), (0.024, 0.022, 0.024), mat("#15171c" if i else "#c9a062", "paint", 0.3), "props", 0.003)
for s_ in (-1, 1):
    rod((5.76, VY + 0.02, 2.92 + s_ * 0.03), (5.765, VY + 0.022, 2.92 + s_ * 0.03), 0.022, mat("#15171c", "paint", 0.2), "props", 16)
    rod((5.77, VY + 0.03, 2.92 + s_ * 0.05), (5.87, VY + 0.004, 2.92 + s_ * 0.045), 0.002, mat("#c9a062", "paint", 0.3), "props", 5)
# A bag and a cap on hooks above it.
for z, c in ((2.9, "#33302f"), (3.25, "#24304c")):
    rod((5.99, 1.72, z), (5.92, 1.73, z), 0.008, chrome(), "props")
cushion((5.9, 1.27, 2.9), (0.11, 0.28, 0.3), cloth("#4a3a30"), puff=0.35, seed=61)
cable([(5.92, 1.52, 2.78), (5.93, 1.73, 2.88), (5.93, 1.73, 2.92), (5.92, 1.52, 3.02)], 0.008, "#33251e")
cushion((5.9, 1.6, 3.25), (0.13, 0.12, 0.18), cloth("#24304c"), puff=0.8, seed=62)
box((5.83, 1.62, 3.25), (0.1, 0.01, 0.15), cloth("#24304c"), "props", 0.004, roll=14)

# ---------- bedroom ----------
bx, bz = 0.4, 3.1
box((bx, UP + 0.04, bz), (2.12, 0.2, 1.68), wood("#6d4a38"), bevel=0.02)
box((bx - 1.03, UP, bz), (0.07, 0.95, 1.72), wood("#6d4a38"), bevel=0.02)
cushion((bx, UP + 0.2, bz), (2.02, 0.26, 1.6), cloth("#cfc6b4"), puff=0.22, seed=2)
for s_ in (-0.38, 0.38):
    cushion((bx - 0.74, UP + 0.42, bz + s_), (0.42, 0.17, 0.66), cloth("#d8d0bf" if s_ < 0 else "#24304c"), puff=0.75, seed=int(40 + s_ * 10), yaw=6 * s_, roll=-12)


def duvet(x, z):
    u, w_ = (x - bx), (z - bz)
    side = max(0, abs(w_) - 0.76)
    foot = max(0, u - 0.97)
    wrinkle = 0.022 * math.sin(u * 9 + w_ * 5) + 0.016 * math.sin(w_ * 13 - u * 6) + 0.01 * math.sin(u * 21 + w_ * 17)
    turned = 0.05 * math.exp(-(((u + 0.36) / 0.09) ** 2))
    return UP + 0.5 + wrinkle + turned - side * 2.9 - foot * 3.0


sheet(bx - 0.42, bx + 1.07, bz - 0.88, bz + 0.86, duvet, cloth("#2b3752"), nx=44, nz=44, thick=0.035)
sheet(bx + 0.45, bx + 0.9, bz - 0.9, bz + 0.88, lambda x, z: duvet(x, z) + 0.035, cloth("#a5432f"), nx=18, nz=44, thick=0.018)
box((1.8, UP, 3.7), (0.44, 0.48, 0.42), wood("#8a5d43"), bevel=0.01)
mushroom((1.8, UP + 0.48, 3.72), 1.3, 11)
box((1.68, UP + 0.48, 3.58), (0.13, 0.03, 0.19), mat("#8b9680"), "props", 0.003, yaw=-14)
model("modern_arm_chair_01", (-1.5, UP, 3.45), yaw=150, fit=(0.64, 0.85, 0.7))


def hoodie(x, z):
    u, w_ = x + 1.5, z - 3.45
    f_ = 0.014 * math.sin(u * 26) + 0.012 * math.sin(w_ * 21 + u * 8)
    return UP + 0.46 + f_ - max(0, abs(u) - 0.22) * 2.2 + max(0, w_ - 0.1) * 1.9


sheet(-1.82, -1.2, 3.2, 3.68, hoodie, cloth("#7c8290"), nx=24, nz=22, thick=0.03)
frame((0.4, UP + 1.55, HD - 0.015), 0.6, 0.84, "art_cat.png", 180)
frame((-0.45, UP + 1.5, HD - 0.015), 0.42, 0.588, "art_train.png", 180)
box((0.9, UP, 1.85), (2.5, 0.01, 0.55), cloth("#6b7363"), bevel=0.003)

# ---------- archive ----------
AX, AZ, AY = 4.5, 3.62, UP + 0.77
box((AX, AY - 0.045, AZ), (1.8, 0.045, 0.7), wood("#8a5d43"), bevel=0.008)
for x in (-0.84, 0.84):
    box((AX + x, UP, AZ), (0.05, 0.73, 0.62), wood("#6d4a38"), bevel=0.006)
box((AX, UP + 0.45, AZ + 0.3), (1.65, 0.28, 0.02), wood("#6d4a38"), bevel=0.003)
jx, jy, jz = SPOT["journal"]["at"]
journal(jx, AY, jz, 8)
qx, qy, qz = SPOT["medal"]["at"]
medal(qx, AY, qz)
mushroom((3.82, AY, 3.74), 1.1, 8)
model("standing_picture_frame_01", (4.75, AY, 3.8), yaw=172, fit=(None, 0.24, None), group="props")
books(5.0 - 0.45, 4.72, AY, 3.82, 0.16, seed=77, tall=0.22)
model("metal_stool_01", (4.5, UP, 3.0), fit=(0.4, 0.5, 0.4), ratio=0.4)
kx, kz = 5.74, 2.2
box((kx, UP + 0.05, kz), (0.5, 0.9, 0.9), wood("#6d4a38"), bevel=0.01)
for k in range(3):
    y = UP + 0.1 + k * 0.28
    if abs(y - SPOT["drawer"]["at"][1]) > 0.1:
        box((kx - 0.257, y, kz), (0.02, 0.255, 0.84), wood("#8a5d43"), bevel=0.005)
        box((kx - 0.275, y + 0.12, kz), (0.02, 0.014, 0.16), chrome(), "props", 0)
model("classic_laptop", (5.7, UP + 0.95, 2.42), yaw=-82, fit=(0.32, None, None), group="props", ratio=0.5)
model("portable_cassette_player", (5.72, UP + 0.95, 1.95), yaw=-60, group="props", scale=1.2, ratio=0.6)
model("vintage_suitcase", (5.6, UP, 1.45), yaw=80, fit=(0.6, 0.42, 0.42), ratio=0.4)
frame((5.985, UP + 1.6, 2.2), 0.5, 0.7, "art_train.png", -90)
frame((4.5, UP + 1.55, HD - 0.015), 0.84, 0.56, "art_saloon.png", 180)
light("POINT", (4.6, UP + 2.1, 2.5), AMBER, 42, 0.25)
light("POINT", (0.6, UP + 2.2, 2.2), AMBER, 30, 0.3)
light("POINT", (-3.4, UP + 1.45, 2.4), AMBER, 40, 0.2)
# A paper globe lights the head of the stairs.
lathe((-3.4, UP + 1.55, 2.4), [(0.03, 0)] + [(0.17 * math.sin(math.pi * (0.06 + 0.88 * i / 14)) * (1 if i % 2 else 0.97), 0.34 * i / 14) for i in range(1, 14)] + [(0.03, 0.34)], mat("#ffd9a8", "paint", 0.9, 0, 1.9), "things", 24)
rod((-3.4, UP + 1.89, 2.4), (-3.4, H, 2.4), 0.005, steel(), "things", 6)
# Pictures climb the stairs with you.
for i, (nm, w_, h_) in enumerate((("art_cat.png", 0.45, 0.63), ("art_clock.png", 0.42, 0.42), ("art_stairs.png", 0.45, 0.63), ("art_saloon.png", 0.66, 0.44))):
    frame((-5.985, 1.9 + i * 0.58, -2.2 + i * 0.92), w_, h_, nm, 90)

# The drawer front slides in the app, so it stays a separate piece.
gx, gy, gz = SPOT["drawer"]["at"]
DRAWER = drawer(gx, gy, gz)
for o in DRAWER:
    GROUPS["props"].remove(o)
# The dark inside of the cabinet, hidden while the drawer is shut.
box((gx + 0.018, gy - 0.005, gz), (0.004, 0.235, 0.81), mat("#1c120e"), "things", 0)
GROUPS["drawer"] = DRAWER

# ---------- night ----------
light("SUN", (-3, 9, -12), "#9db9ee", 1.9, 0.02, aim=(0.4, 0, 0.6))
light("AREA", (0, 3.0, -4.5), "#5f7fc0", 130, (11.6, 5.2), aim=(0, 2.4, 0))
world = bpy.data.worlds.new("night")
world.use_nodes = True
world.node_tree.nodes["Background"].inputs["Color"].default_value = rgb("#33456f")
world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.25
scene.world = world
