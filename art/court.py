# The basketball corner between the desk and the car shelf: a bench with shoes, a ball, a poster and a jersey on its hanger.
# It has its own light picture and its own file, so changing it takes minutes. Loaded by build.py for the court- commands.
sys.path.insert(0, str(HERE))
from cloth import jersey_edges

GROUPS["court"], GROUPS["ball"] = [], []
WALL, MID = 5.985, -1.5
NAVY, CREAM_, ORANGE = "#1f3160", "#efe4cc", "#dd6d2c"
before = {g: len(v) for g, v in GROUPS.items()}

# Bench.
box((5.79, 0.27, MID), (0.34, 0.035, 1.12), wood("#a9744f"), "court", 0.008)
for z in (-0.5, 0.5):
    for x in (-0.13, 0.13):
        rod((5.79 + x, 0, MID + z + 0.02 * (1 if z > 0 else -1)), (5.79 + x * 0.9, 0.275, MID + z * 0.94), 0.011, steel(), "court", 12)
    rod((5.79 - 0.125, 0.09, MID + z * 0.99), (5.79 + 0.125, 0.09, MID + z * 0.99), 0.007, steel(), "court", 10)
TOP = 0.305

# Poster.
frame((WALL - 0.014, 1.86, -1.86), 0.54, 0.756, "art_court.png", -90, "court")

# Jersey. The front hangs in soft folds, and the back shows behind the neck.
JZ, JY = -1.2, 2.0


def cloth_(back):
    img = picture("art_jersey.png")
    for side in (-1, 1):
        v, f, uv = [], [], []
        rows, cols = 64, 18
        for j in range(rows + 1):
            down = 0.75 * j / rows
            neck, arm = jersey_edges(down)
            if back:
                neck = 0.085 * math.sqrt(max(0, 1 - (down / 0.05) ** 2)) if down < 0.05 else 0
            for i in range(cols + 1):
                u = side * (neck + (arm - neck) * i / cols)
                k = min(1, down / 0.3)
                fold = 0.010 * k * math.sin(u * 46 + 1.1 + down * 2) + 0.006 * k * math.sin(u * 83 - down * 5)
                round_ = 0.045 * math.sqrt(max(0, 1 - (abs(u) / 0.262) ** 2)) * (0.45 + 0.55 * k)
                sag = 0.035 * (abs(u) / 0.25) ** 1.6 * max(0, 1 - down / 0.4)
                x = WALL - 0.03 - (0 if back else round_ + fold) + (0.012 if back else 0)
                v.append(P(x, JY - down - sag, JZ + u))
                uv.append((0.5 + u / 0.56, 1 - down / 0.76))
        for j in range(rows):
            for i in range(cols):
                a = j * (cols + 1) + i
                face = (a, a + 1, a + cols + 2, a + cols + 1)
                # Both halves have to face the room, or the browser leaves one out.
                f.append(face if side < 0 else face[::-1])
        o = mesh("jersey", v, f, mat(NAVY, "cloth", 0.95) if back else img, "court", True)
        for loop in o.data.loops:
            o.data.uv_layers["src"].data[loop.index].uv = uv[loop.vertex_index]


cloth_(True)
cloth_(False)
hang = wood("#b98a5e")
for s in (-1, 1):
    for a, b in (((0, 0.045), (0.07, 0.022)), ((0.07, 0.022), (0.15, -0.02))):
        rod((WALL - 0.045, JY + a[1] - 0.012, JZ + s * a[0]), (WALL - 0.045, JY + b[1] - 0.012, JZ + s * b[0]), 0.0085, hang, "court", 12)
hook = [(WALL - 0.045, JY + 0.03 + y, JZ + z) for z, y in ((0, 0), (0, 0.035), (0.016, 0.05), (0.012, 0.072), (-0.008, 0.074), (-0.014, 0.058))]
for a, b in zip(hook, hook[1:]):
    rod(a, b, 0.0026, chrome(), "court", 8)
rod((WALL + 0.01, JY + 0.098, JZ), (WALL - 0.06, JY + 0.102, JZ), 0.0085, wood("#7d5641"), "court", 16)
lathe((WALL - 0.064, JY + 0.09, JZ), [(0, 0), (0.014, 0.003), (0.0165, 0.012), (0.014, 0.021), (0, 0.024)], wood("#7d5641"), "court", 20)


def shoe(at, yaw, left):
    """A high-top, heel at `at`, toe towards -X before turning. 0.3 m long."""
    made = []
    X = lambda s: at[0] - 0.3 * s
    lerp = lambda s, k: next(a[1] + (b[1] - a[1]) * (lambda t: t * t * (3 - 2 * t))((s - a[0]) / (b[0] - a[0])) for a, b in zip(k, k[1:]) if s <= b[0])
    wide = lambda s: lerp(s, ((0, 0.018), (0.08, 0.034), (0.3, 0.036), (0.5, 0.041), (0.74, 0.05), (0.92, 0.04), (1, 0.014)))
    # The toe closes in a round arc.
    half = lambda s: wide(s) if s < 0.84 else 0.0025 + wide(0.84) * math.sqrt(max(0, 1 - ((s - 0.84) / 0.162) ** 2))
    lean = lambda s: (1 if left else -1) * 0.008 * math.sin(math.pi * min(1, max(0, s - 0.3) / 0.7))

    def body(stations, low, high, m, grow=0.0, n=28, tuck=0.0):
        v, f = [], []
        for s in stations:
            w, a, b = half(s) + grow, low(s), high(s)
            for i in range(n):
                t = 2 * math.pi * i / n
                c, d = math.cos(t), math.sin(t)
                up = (abs(d) ** 0.7) * (1 if d > 0 else -1)
                y = (a + b) / 2 + (b - a) / 2 * up
                side = (abs(c) ** 0.55) * (1 if c > 0 else -1) * w * (1 - tuck * max(0, (y - 0.06) / 0.09))
                v.append(P(X(s), at[1] + y, at[2] + lean(s) + side))
        k = len(stations)
        for j in range(k - 1):
            for i in range(n):
                f.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i))
        f += [tuple(range(n)), tuple((k - 1) * n + i for i in range(n))]
        o = mesh("shoe", v, f, m, "court", True)
        with_normals(o)
        made.append(o)

    # Stations crowd towards the far end, where the shape turns fastest.
    line = lambda a, b, k: [a + (b - a) * (1 - (1 - i / k) ** 1.9) for i in range(k + 1)]
    white, navy, hot = mat("#f0eadc", "paint", 0.6), mat(NAVY, "cloth", 0.8), mat(ORANGE, "paint", 0.5)
    rise = lambda s: 0.01 * max(0, (s - 0.75) / 0.25) ** 2
    body(line(0, 1, 40), rise, lambda s: 0.014 + rise(s), hot, 0.0045)
    body(line(0, 1, 40), lambda s: 0.011 + rise(s), lambda s: 0.034 + rise(s) + 0.005 * (s < 0.3), white, 0.004)
    top = lambda s: lerp(s, ((0, 0.135), (0.06, 0.15), (0.3, 0.14), (0.4, 0.118), (0.6, 0.086), (0.78, 0.068), (0.92, 0.056), (1, 0.034)))
    body(line(0.012, 0.985, 46), lambda s: 0.026, top, navy, 0, tuck=0.28)
    # Toe cap, heel patch and a band across the side.
    body(line(0.74, 0.988, 22), lambda s: 0.027, lambda s: top(s) + 0.0016, white, 0.0016)
    body(line(0.006, 0.13, 6), lambda s: 0.03, lambda s: 0.1, hot, 0.0018, tuck=0.25)
    body(line(0.33, 0.42, 4), lambda s: 0.03, lambda s: 0.095, white, 0.0016, tuck=0.25)
    # Padded collar with a dark opening, then the tongue and the laces.
    cz = at[2]
    pts = [(X(0.19) + 0.05 * math.cos(t), at[1] + 0.141 + 0.008 * math.cos(t), cz + 0.0275 * math.sin(t)) for t in [2 * math.pi * k / 24 for k in range(49)]]
    for a, b in zip(pts, pts[1:]):
        made.append(rod(a, b, 0.0078, white, "court", 10))
    made.append(mesh("hole", [P(p[0], p[1] + 0.0035, p[2]) for p in pts[:-1]], [tuple(range(48))], mat("#0e1018", "cloth"), "court"))
    made.append(turn(box((X(0.385), at[1] + 0.112, cz), (0.014, 0.062, 0.042), white, "court", 0.006), roll=-24))
    for k in range(6):
        s = 0.42 + k * 0.052
        y, w = at[1] + top(s) + 0.0015, 0.021 + 0.001 * k
        made.append(rod((X(s), y - 0.004, cz + lean(s) - w), (X(s) - 0.004, y - 0.004, cz + lean(s) + w), 0.0032, white, "court", 8))
        made.append(rod((X(s), y + 0.001, cz + lean(s) - w * 0.75), (X(s + 0.03), y - 0.002, cz + lean(s) + w * 0.75), 0.003, white, "court", 8))
    for s_ in (-1, 1):
        loop = [(X(0.4) + 0.004, at[1] + 0.125, cz), (X(0.43), at[1] + 0.136, cz + s_ * 0.024), (X(0.47), at[1] + 0.118, cz + s_ * 0.04), (X(0.45), at[1] + 0.112, cz + s_ * 0.014)]
        # Rounded by cutting the corners three times.
        for _ in range(3):
            loop = loop[:1] + [tuple(p * (1 - t) + q * t for p, q in zip(a, b)) for a, b in zip(loop, loop[1:]) for t in (0.25, 0.75)] + loop[-1:]
        for a, b in zip(loop, loop[1:]):
            made.append(rod(a, b, 0.0028, white, "court", 8))
    for o in made:
        turn(o, yaw=yaw, pivot=at)


shoe((5.935, TOP, -1.94), 1, True)
shoe((5.935, TOP, -1.785), -6, False)

# Ball, resting in a shallow ring so it does not roll away.
BALL = (5.77, TOP + 0.126, -1.2)
lathe((BALL[0], TOP, BALL[2]), [(0.052, 0), (0.066, 0), (0.066, 0.012), (0.058, 0.016), (0.052, 0.012)], wood("#7d5641"), "court", 32)
n, r = 64, 0.12
v, f, uv = [], [], []
for j in range(n // 2 + 1):
    a = math.pi * j / (n // 2)
    for i in range(n + 1):
        b = 2 * math.pi * i / n
        v.append(P(BALL[0] + r * math.sin(a) * math.cos(b), BALL[1] + r * math.cos(a), BALL[2] + r * math.sin(a) * math.sin(b)))
        uv.append((i / n, 1 - j / (n // 2)))
for j in range(n // 2):
    for i in range(n):
        k = j * (n + 1) + i
        f.append((k, k + 1, k + n + 2, k + n + 1))
o = mesh("ball", v, f, picture("art_ball.png"), "ball", True)
for loop in o.data.loops:
    o.data.uv_layers["src"].data[loop.index].uv = uv[loop.vertex_index]
with_normals(o)
turn(o, yaw=35, tilt=24, roll=18)
# frame() files its picture with the other art. Here it belongs to the corner.
GROUPS["court"] += GROUPS["art"][before["art"] :]
del GROUPS["art"][before["art"] :]
OUT, SIZES = CACHE / "court", {"court": 2048, "ball": 1024}
VIEWS["court"] = ((4.35, 1.5, -1.5), (5.95, 1.2, -1.5), 66)
VIEWS["shoes"] = ((5.25, 0.72, -1.6), (5.8, 0.36, -1.78), 40)
