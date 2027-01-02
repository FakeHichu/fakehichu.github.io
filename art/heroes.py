# The things a visitor picks up. They get a texture of their own, so they stay sharp in close-up, and each one stays a
# separate piece in the app, where it lifts and turns. Loaded by rooms.py.
import contextlib

HERO = None


@contextlib.contextmanager
def hero(name):
    """Everything made inside belongs to this piece."""
    global HERO
    HERO = name
    try:
        yield
    finally:
        HERO = None


def orb(at, size, m, n=24, **rot):
    """A smooth ellipsoid. `at` is its centre."""
    v, f = [], []
    r = n // 2
    for j in range(r + 1):
        a = math.pi * j / r
        for i in range(n):
            b = 2 * math.pi * i / n
            v.append(P(at[0] + size[0] / 2 * math.sin(a) * math.cos(b), at[1] + size[1] / 2 * math.cos(a), at[2] + size[2] / 2 * math.sin(a) * math.sin(b)))
    for j in range(r):
        for i in range(n):
            f.append((j * n + i, j * n + (i + 1) % n, (j + 1) * n + (i + 1) % n, (j + 1) * n + i))
    o = mesh("orb", v, f, m, "props", True)
    o.data.validate()
    with_normals(o)
    return turn(o, **rot) if rot else o


def ring(at, r, t, m, flat=1.0, n=40):
    """A torus lying flat."""
    return lathe((at[0], at[1] - t, at[2]), [(r + t * math.cos(a), t + t * flat * math.sin(a)) for a in [2 * math.pi * k / 10 for k in range(11)]], m, "props", n)


def tube(pts, r, m, n=8):
    """A smooth bent rod through the points."""
    out = []
    p = [Vector(k) for k in pts]
    fine = []
    for i in range(len(p) - 1):
        a, b, c, d = p[max(i - 1, 0)], p[i], p[i + 1], p[min(i + 2, len(p) - 1)]
        for k in range(6):
            t = k / 6
            fine.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t**3))
    fine.append(p[-1])
    for a, b in zip(fine, fine[1:]):
        out.append(rod(tuple(a), tuple(b + (b - a) * 0.12), r, m, "props", n))
    return out


def star(at, r, depth, m, points=5):
    """A raised star facing -Z."""
    v = [P(at[0], at[1], at[2] - depth)]
    for i in range(points * 2):
        a = math.pi * i / points
        k = r if i % 2 == 0 else r * 0.42
        v.append(P(at[0] + k * math.sin(a), at[1] + k * math.cos(a), at[2]))
    o = mesh("star", v, [(0, 1 + (i + 1) % (points * 2), 1 + i) for i in range(points * 2)], m, "props")
    with_normals(o)
    return o


GOLD = mat("#d9a548", "paint", 0.28, 0.7)
STEEL = mat("#b9bdc4", "paint", 0.3, 0.75)
INK = mat("#14151b", "paint", 0.35)
CREAM = mat("#f3ebda", "paint", 0.35)
RED = mat("#b93a2b", "paint", 0.45)


def lucky_cat(x, y, z):
    """Maneki-neko, facing -Z. The raised arm is its own piece, because it waves."""
    with hero("lucky"):
        lathe((x, y, z), [(0, 0), (0.078, 0), (0.084, 0.006), (0.084, 0.014), (0.076, 0.02), (0, 0.02)], RED, "props", 40)
        ring((x, y + 0.012, z), 0.083, 0.003, GOLD)
        orb((x, y + 0.078, z + 0.004), (0.128, 0.13, 0.112), CREAM, 32)
        for s in (-1, 1):
            orb((x + s * 0.043, y + 0.045, z - 0.014), (0.056, 0.064, 0.09), CREAM)
            orb((x + s * 0.034, y + 0.031, z - 0.058), (0.036, 0.024, 0.04), CREAM)
            for k in (-1, 0, 1):
                box((x + s * 0.034 + k * 0.008, y + 0.025, z - 0.0775), (0.0015, 0.01, 0.002), INK, "props", 0)
        orb((x, y + 0.178, z), (0.122, 0.1, 0.104), CREAM, 36)
        for s in (-1, 1):
            orb((x + s * 0.03, y + 0.163, z - 0.03), (0.05, 0.042, 0.046), CREAM)
            lathe((x + s * 0.038, y + 0.212, z + 0.004), [(0.024, 0), (0.016, 0.02), (0.003, 0.038), (0, 0.039)], CREAM, "props", 20)
            lathe((x + s * 0.038, y + 0.212, z - 0.006), [(0.016, 0), (0.01, 0.017), (0, 0.029)], RED, "props", 14)
            tube([(x + s * 0.041, y + 0.184, z - 0.0475), (x + s * 0.029, y + 0.1915, z - 0.0515), (x + s * 0.017, y + 0.184, z - 0.052)], 0.0019, INK)
            orb((x + s * 0.041, y + 0.164, z - 0.0475), (0.017, 0.01, 0.006), mat("#e9a08a", "paint", 0.6), 16)
            for k in (-1, 0, 1):
                rod((x + s * 0.046, y + 0.166 + k * 0.005, z - 0.045), (x + s * 0.078, y + 0.168 + k * 0.011, z - 0.036), 0.0007, INK, "props", 5)
            tube([(x, y + 0.165, z - 0.0545), (x + s * 0.008, y + 0.159, z - 0.0535), (x + s * 0.015, y + 0.1635, z - 0.0515)], 0.0012, INK)
        orb((x, y + 0.171, z - 0.054), (0.011, 0.007, 0.007), RED, 14)
        orb((x, y + 0.207, z - 0.032), (0.04, 0.03, 0.03), mat("#d98a35", "paint", 0.5), 18)
        ring((x, y + 0.13, z), 0.047, 0.0065, RED)
        orb((x, y + 0.118, z - 0.052), (0.022, 0.022, 0.022), GOLD, 20)
        box((x, y + 0.11, z - 0.0637), (0.012, 0.002, 0.002), INK, "props", 0)
        # The coin in the lowered paw.
        orb((x + 0.02, y + 0.07, z - 0.064), (0.046, 0.066, 0.012), GOLD, 28, roll=10)
        for k in range(3):
            box((x + 0.02, y + 0.052 + k * 0.014, z - 0.0712), (0.016 if k != 1 else 0.02, 0.0028, 0.002), mat("#7a4a1c"), "props", 0, roll=10)
        orb((x + 0.046, y + 0.078, z - 0.052), (0.032, 0.04, 0.034), CREAM)
        tube([(x + 0.03, y + 0.05, z + 0.05), (x + 0.055, y + 0.07, z + 0.066), (x + 0.04, y + 0.105, z + 0.066)], 0.011, CREAM, 12)
    with hero("paw"):
        orb((x - 0.062, y + 0.128, z - 0.012), (0.034, 0.07, 0.036), CREAM)
        orb((x - 0.064, y + 0.174, z - 0.02), (0.038, 0.044, 0.038), CREAM)
        orb((x - 0.064, y + 0.17, z - 0.0375), (0.016, 0.013, 0.006), mat("#e9a08a", "paint", 0.6), 14)
        for k in (-1, 0, 1):
            orb((x - 0.064 + k * 0.01, y + 0.184 - abs(k) * 0.003, z - 0.0365), (0.007, 0.008, 0.005), mat("#e9a08a", "paint", 0.6), 10)


def espresso(x, y, z):
    """Front faces -Z. The cup stands where the app pours."""
    shell, wood_ = mat("#c3c6cb", "paint", 0.28, 0.6), wood("#7d5641")
    with hero("coffee"):
        for a in (-1, 1):
            for b in (-1, 1):
                lathe((x + a * 0.14, y, z + 0.03 + b * 0.14), [(0.016, 0), (0.016, 0.012)], INK, "props", 14)
        box((x, y + 0.012, z + 0.03), (0.34, 0.036, 0.36), shell, "props", 0.012)
        box((x, y + 0.046, z - 0.045), (0.27, 0.004, 0.17), INK, "props", 0.002)
        for k in range(11):
            box((x - 0.115 + k * 0.023, y + 0.048, z - 0.045), (0.009, 0.004, 0.16), STEEL, "props", 0.001)
        box((x, y + 0.048, z + 0.13), (0.32, 0.22, 0.15), shell, "props", 0.012)
        box((x, y + 0.07, z + 0.053), (0.24, 0.16, 0.006), mat("#9a9fa8", "paint", 0.3, 0.6), "props", 0.002)
        box((x, y + 0.255, z + 0.03), (0.35, 0.115, 0.35), shell, "props", 0.03)
        for s in (-1, 1):
            box((x + s * 0.178, y + 0.27, z + 0.03), (0.012, 0.085, 0.3), wood_, "props", 0.005)
        # Front panel: a pressure gauge between two rows of controls.
        box((x, y + 0.274, z - 0.147), (0.29, 0.078, 0.006), mat("#23252d", "paint", 0.35), "props", 0.006)
        rod((x, y + 0.313, z - 0.146), (x, y + 0.313, z - 0.16), 0.033, STEEL, "props", 32)
        rod((x, y + 0.313, z - 0.16), (x, y + 0.313, z - 0.162), 0.028, CREAM, "props", 32)
        for k in range(9):
            a = math.radians(-120 + k * 30)
            box((x + 0.022 * math.sin(a), y + 0.3115 + 0.022 * math.cos(a), z - 0.1625), (0.0018, 0.003, 0.001), RED if k > 6 else INK, "props", 0)
        rod((x, y + 0.313, z - 0.163), (x + 0.014, y + 0.327, z - 0.163), 0.0012, RED, "props", 6)
        rod((x, y + 0.313, z - 0.161), (x, y + 0.313, z - 0.1655), 0.004, INK, "props", 12)
        for k, c in ((-0.11, "#ffb45e"), (-0.07, "#d8d5cb"), (0.07, "#d8d5cb"), (0.11, "#d8d5cb")):
            rod((x + k, y + 0.313, z - 0.146), (x + k, y + 0.313, z - 0.157), 0.0125, mat(c, "paint", 0.35, 0, 1.2 if k == -0.11 else 0), "props", 20)
            ring_ = rod((x + k, y + 0.313, z - 0.146), (x + k, y + 0.313, z - 0.1535), 0.016, STEEL, "props", 20)
        # Group head, portafilter and steam wand.
        rod((x, y + 0.262, z - 0.05), (x, y + 0.215, z - 0.05), 0.041, STEEL, "props", 28)
        rod((x, y + 0.217, z - 0.05), (x, y + 0.19, z - 0.05), 0.036, mat("#8f949d", "paint", 0.3, 0.7), "props", 28)
        rod((x, y + 0.203, z - 0.08), (x, y + 0.199, z - 0.12), 0.0085, STEEL, "props", 14)
        rod((x, y + 0.199, z - 0.118), (x, y + 0.19, z - 0.225), 0.0145, mat("#4a2f24", "paint", 0.4), "props", 18)
        orb((x, y + 0.1895, z - 0.226), (0.031, 0.031, 0.022), mat("#4a2f24", "paint", 0.4), 16)
        for s in (-1, 1):
            rod((x + s * 0.007, y + 0.193, z - 0.05), (x + s * 0.01, y + 0.172, z - 0.05), 0.0045, STEEL, "props", 10)
        tube([(x + 0.135, y + 0.27, z - 0.1), (x + 0.14, y + 0.23, z - 0.125), (x + 0.143, y + 0.16, z - 0.13), (x + 0.15, y + 0.1, z - 0.145)], 0.0045, STEEL)
        orb((x + 0.135, y + 0.266, z - 0.1), (0.022, 0.022, 0.022), INK, 14)
        # Cups warming behind a rail.
        for a, b in (((-0.15, -0.11), (0.15, -0.11)), ((0.15, -0.11), (0.15, 0.17)), ((-0.15, 0.17), (-0.15, -0.11))):
            rod((x + a[0], y + 0.398, z + a[1]), (x + b[0], y + 0.398, z + b[1]), 0.004, STEEL, "props", 10)
        for a, b in ((-0.15, -0.11), (0.15, -0.11), (0.15, 0.17), (-0.15, 0.17)):
            rod((x + a, y + 0.365, z + b), (x + a, y + 0.4, z + b), 0.004, STEEL, "props", 10)
        for a, b in ((-0.09, -0.03), (0, -0.03), (0.09, -0.03), (-0.045, 0.065), (0.05, 0.065)):
            lathe((x + a, y + 0.37, z + b), [(0, 0), (0.021, 0), (0.033, 0.014), (0.037, 0.05), (0.034, 0.05), (0.03, 0.016), (0, 0.01)], CREAM, "props", 26)
        cup(x, y + 0.052, z - 0.05)


def cup(x, y, z):
    glaze = mat("#c8743a", "paint", 0.35)
    lathe((x, y, z), [(0, 0), (0.024, 0), (0.034, 0.012), (0.039, 0.05), (0.0385, 0.062), (0.0355, 0.062), (0.0345, 0.05)], glaze, "props", 32)
    lathe((x, y + 0.05, z), [(0, 0), (0.0348, 0)], mat("#2b1308", "paint", 0.3), "props", 28)
    tube([(x - 0.036, y + 0.052, z), (x - 0.06, y + 0.046, z), (x - 0.06, y + 0.022, z), (x - 0.034, y + 0.016, z)], 0.0045, glaze)


def clock(x, y, z):
    """The time is drawn live in the app, just in front of the dark panel."""
    with hero("clock"):
        for s in (-1, 1):
            box((x + s * 0.085, y, z), (0.018, 0.01, 0.07), GOLD, "props", 0.003)
        box((x, y + 0.01, z), (0.25, 0.118, 0.1), wood("#8a5d43"), "props", 0.022)
        box((x, y + 0.02, z + 0.046), (0.212, 0.09, 0.006), GOLD, "props", 0.008)
        box((x, y + 0.0235, z + 0.0475), (0.203, 0.083, 0.006), INK, "props", 0.006)
        for k in (-0.05, 0, 0.05):
            box((x + k, y + 0.126, z), (0.034, 0.007, 0.022), GOLD if k == 0 else STEEL, "props", 0.003)


def phone(x, y, z, yaw):
    """Lies face up. The app draws the lock screen over the dark glass."""
    with hero("phone"):
        made = [box((x, y, z), (0.0765, 0.0088, 0.158), STEEL, "props", 0.0042), box((x, y + 0.0083, z), (0.0725, 0.0012, 0.154), INK, "props", 0.0005)]
        for dz, l in ((-0.03, 0.012), (-0.012, 0.022)):
            made.append(box((x - 0.0386, y + 0.003, z + dz), (0.0014, 0.0028, l), STEEL, "props", 0.0005))
        made.append(box((x + 0.0386, y + 0.003, z - 0.02), (0.0014, 0.0028, 0.018), GOLD, "props", 0.0005))
        for o in made:
            turn(o, yaw=yaw, pivot=(x, y, z))


def pass_card(x, y, z, yaw):
    """The same card as in the intro. Its face is drawn by the app."""
    strap = mat("#a5432f", "cloth")
    with hero("card"):
        made = [box((x, y, z), (0.108, 0.0032, 0.07), mat("#dfe4ea", "paint", 0.3), "props", 0.0012), box((x + 0.046, y + 0.002, z), (0.006, 0.0022, 0.016), INK, "props", 0)]
        made += [rod((x + 0.05, y + 0.004, z), (x + 0.066, y + 0.004, z), 0.0026, STEEL, "props", 10), box((x + 0.07, y, z), (0.014, 0.006, 0.012), STEEL, "props", 0.002)]
        for o in made:
            turn(o, yaw=yaw, pivot=(x, y, z))
    a = math.radians(yaw)
    e = (x + 0.077 * math.cos(a), z - 0.077 * math.sin(a))
    line = [(e[0], y + 0.003, e[1]), (e[0] + 0.05, y + 0.003, e[1] - 0.03), (e[0] + 0.06, y + 0.003, e[1] - 0.1), (e[0] - 0.01, y + 0.003, e[1] - 0.15), (e[0] - 0.1, y + 0.003, e[1] - 0.13), (e[0] - 0.11, y + 0.005, e[1] - 0.07), (e[0] - 0.03, y + 0.007, e[1] - 0.055), (e[0] + 0.05, y + 0.005, e[1] - 0.08)]
    for o in tube(line, 0.0036, strap):
        o.data.transform(Matrix.Translation((0, 0, y + 0.003)) @ Matrix.Scale(0.5, 4, (0, 0, 1)) @ Matrix.Translation((0, 0, -y - 0.003)))


def medal(x, y, z):
    """Hangs in an open case and faces -Z."""
    with hero("medal"):
        box((x, y, z + 0.01), (0.19, 0.018, 0.1), wood("#5d4133"), "props", 0.006)
        box((x, y + 0.018, z + 0.032), (0.17, 0.25, 0.016), wood("#5d4133"), "props", 0.006)
        box((x, y + 0.03, z + 0.0225), (0.146, 0.226, 0.004), mat("#1f2a45", "cloth"), "props", 0.002)
        for s in (-1, 1):
            box((x + s * 0.0765, y + 0.03, z + 0.021), (0.005, 0.226, 0.006), GOLD, "props", 0.001)
        for h in (0.028, 0.253):
            box((x, y + h, z + 0.021), (0.158, 0.005, 0.006), GOLD, "props", 0.001)
        # A ribbon folded to a point.
        for k, c in ((-0.016, "#2b4a8c"), (-0.0053, "#f0e9da"), (0.0053, "#b93a2b"), (0.016, "#2b4a8c")):
            for s in (-1, 1):
                v = [P(x + k - 0.0053 + s * 0.02, y + 0.246, z + 0.017 - 0.001 * s), P(x + k + 0.0053 + s * 0.02, y + 0.246, z + 0.017 - 0.001 * s), P(x + (k + 0.0053) * 0.5, y + 0.148, z + 0.014 - 0.001 * s), P(x + (k - 0.0053) * 0.5, y + 0.148, z + 0.014 - 0.001 * s)]
                mesh("ribbon", v, [(3, 2, 1, 0)], mat(c, "cloth"), "props")
        rod((x, y + 0.15, z + 0.0125), (x, y + 0.15, z + 0.0175), 0.009, GOLD, "props", 18)
        cy = y + 0.1
        rod((x, cy, z + 0.006), (x, cy, z + 0.018), 0.043, GOLD, "props", 48)
        rod((x, cy, z + 0.0035), (x, cy, z + 0.007), 0.0355, mat("#b9822f", "paint", 0.35, 0.7), "props", 48)
        for k in range(28):
            a = 2 * math.pi * k / 28
            orb((x + 0.0393 * math.cos(a), cy + 0.0393 * math.sin(a), z + 0.0062), (0.0046, 0.0046, 0.004), mat("#f0c878", "paint", 0.3, 0.7), 8)
        star((x, cy + 0.002, z + 0.0035), 0.024, 0.0055, mat("#f0c878", "paint", 0.28, 0.7))
        for s in (-1, 1):
            for k in range(6):
                a = math.radians(200 + k * 19) if s < 0 else math.radians(340 - k * 19)
                orb((x + 0.0305 * math.cos(a), cy + 0.0305 * math.sin(a), z + 0.003), (0.0085, 0.0042, 0.0025), GOLD, 10, roll=-math.degrees(a) - 90 + s * 24)


def journal(x, y, z, yaw):
    """A worn leather journal with a strap, a ribbon and a pen."""
    hide = mat("#7a4630", "cloth", 0.6)
    with hero("journal"):
        made = [
            box((x, y, z), (0.2, 0.005, 0.272), hide, "props", 0.0024),
            box((x + 0.004, y + 0.005, z), (0.186, 0.026, 0.258), mat("#eadcbc", "cloth", 0.9), "props", 0.002),
            box((x, y + 0.031, z), (0.2, 0.005, 0.272), hide, "props", 0.0024),
            box((x - 0.098, y + 0.001, z), (0.008, 0.034, 0.272), hide, "props", 0.0035),
            box((x + 0.066, y - 0.0002, z), (0.014, 0.0375, 0.2745), mat("#3a241b", "cloth"), "props", 0.002),
            box((x + 0.02, y + 0.01, z + 0.15), (0.01, 0.0015, 0.05), RED, "props", 0),
            rod((x + 0.104, y + 0.02, z - 0.075), (x + 0.104, y + 0.02, z + 0.05), 0.0052, INK, "props", 16),
            rod((x + 0.104, y + 0.02, z + 0.05), (x + 0.104, y + 0.02, z + 0.066), 0.0036, GOLD, "props", 14),
            rod((x + 0.104, y + 0.02, z - 0.005), (x + 0.104, y + 0.02, z - 0.001), 0.0056, GOLD, "props", 16),
        ]
        for k in range(9):
            made.append(box((x - 0.086, y + 0.0356, z - 0.118 + k * 0.0295), (0.0014, 0.0008, 0.014), mat("#c89a63"), "props", 0))
        # A moon pressed into the cover.
        made.append(lathe((x - 0.018, y + 0.0358, z - 0.03), [(0, 0.0006), (0.028, 0.0006), (0.029, 0)], mat("#c89a4e", "paint", 0.4, 0.5), "props", 32))
        made.append(lathe((x - 0.006, y + 0.0362, z - 0.036), [(0, 0.0006), (0.0235, 0.0006), (0.0245, 0)], hide, "props", 32))
        for o in made:
            turn(o, yaw=yaw, pivot=(x, y, z))


def cyberdeck(x, y, z, yaw):
    """Smoked shell, mechanical keys, an amber readout drawn by the app, and visible wiring."""
    shell, smoke, trim_ = mat("#4a5563", "paint", 0.3), mat("#232a38", "paint", 0.2), STEEL
    with hero("deck"):
        m = [
            box((x, y + 0.004, z), (0.372, 0.03, 0.212), shell, "props", 0.01),
            box((x, y, z), (0.34, 0.006, 0.18), INK, "props", 0.002),
            box((x, y + 0.033, z + 0.036), (0.34, 0.0035, 0.122), INK, "props", 0.003),
            box((x - 0.05, y + 0.032, z - 0.068), (0.216, 0.056, 0.052), shell, "props", 0.01),
            box((x - 0.05, y + 0.0385, z - 0.0405), (0.194, 0.043, 0.005), smoke, "props", 0.004),
            box((x - 0.05, y + 0.041, z - 0.0385), (0.184, 0.038, 0.0024), INK, "props", 0.001),
            box((x + 0.118, y + 0.033, z - 0.068), (0.1, 0.012, 0.05), smoke, "props", 0.005),
            rod((x + 0.14, y + 0.045, z - 0.074), (x + 0.14, y + 0.062, z - 0.074), 0.0155, trim_, "props", 28),
            rod((x + 0.14, y + 0.062, z - 0.074), (x + 0.14, y + 0.064, z - 0.074), 0.012, mat("#d98a35", "paint", 0.4), "props", 28),
            rod((x + 0.177, y + 0.03, z - 0.09), (x + 0.177, y + 0.05, z - 0.092), 0.0055, INK, "props", 14),
            rod((x + 0.177, y + 0.05, z - 0.092), (x + 0.196, y + 0.2, z - 0.104), 0.0022, trim_, "props", 8),
            orb((x + 0.196, y + 0.202, z - 0.104), (0.008, 0.008, 0.008), RED, 12),
        ]
        for s in (-1, 1):
            m.append(box((x + s * 0.18, y + 0.007, z + 0.01), (0.016, 0.032, 0.15), INK, "props", 0.005))
            for k in range(5):
                m.append(box((x + s * 0.1805, y + 0.0385, z - 0.04 + k * 0.024), (0.01, 0.0015, 0.01), trim_, "props", 0.0005))
        for a, b in ((-0.172, -0.096), (0.172, -0.096), (-0.172, 0.096), (0.172, 0.096)):
            m.append(rod((x + a, y + 0.033, z + b), (x + a, y + 0.0355, z + b), 0.0038, trim_, "props", 6))
        for k in range(7):
            m.append(box((x - 0.05 - 0.072 + k * 0.024, y + 0.0876, z - 0.068), (0.012, 0.0014, 0.03), INK, "props", 0))
        for k, c in enumerate(("#ff6a3d", "#ffc46b", "#8fe0b0")):
            m.append(rod((x + 0.083 + k * 0.013, y + 0.044, z - 0.055), (x + 0.083 + k * 0.013, y + 0.0475, z - 0.055), 0.0032, mat(c, "paint", 0.3, 0, 1.4), "props", 12))
        # Wiring under the smoked edge.
        for k in range(4):
            m.append(box((x + 0.118, y + 0.0448, z - 0.088 + k * 0.0045), (0.05 - k * 0.008, 0.0008, 0.0012), mat("#d9a548", "paint", 0.3), "props", 0))
        rows = ("1234567890-=", "qwertyuiop[]", "asdfghjkl;'#", "zxcvbnm,./  ")
        for j in range(4):
            for i in range(12):
                if j == 3 and 3 < i < 8:
                    if i == 4:
                        m.append(box((x - 0.1485 + 5.5 * 0.027, y + 0.0365, z - 0.006 + j * 0.028), (0.103, 0.0095, 0.0225), mat("#c9ccd0", "paint", 0.5), "props", 0.003))
                    continue
                c = "#e08b3a" if (i, j) in ((0, 0), (11, 2)) else "#b93a2b" if (i, j) == (11, 3) else "#7f93ab" if i in (0, 11) else "#d6d8db"
                m.append(box((x - 0.1485 + i * 0.027, y + 0.0365, z - 0.006 + j * 0.028), (0.0225, 0.0095, 0.0225), mat(c, "paint", 0.5), "props", 0.003))
                m.append(box((x - 0.1485 + i * 0.027, y + 0.046, z - 0.006 + j * 0.028), (0.0065, 0.0004, 0.0016), mat("#4a5563"), "props", 0))
        for o in m:
            turn(o, yaw=yaw, pivot=(x, y, z))


def drawer(x, y, z, out=0.25):
    """Made in its open position, so that light reaches what is inside. The app closes it."""
    timber, pale = wood("#a97b53"), wood("#c39a6d")
    x -= out
    made = [
        box((x, y - 0.01, z), (0.03, 0.255, 0.84), timber, "props", 0.006),
        rod((x - 0.032, y + 0.118, z - 0.08), (x - 0.032, y + 0.118, z + 0.08), 0.0065, GOLD, "props", 16),
        box((x + 0.19, y + 0.02, z), (0.37, 0.01, 0.78), pale, "props", 0),
        box((x + 0.37, y + 0.02, z), (0.012, 0.15, 0.78), pale, "props", 0.002),
    ]
    for s in (-1, 1):
        made.append(rod((x - 0.014, y + 0.118, z + s * 0.07), (x - 0.032, y + 0.118, z + s * 0.07), 0.005, GOLD, "props", 12))
        made.append(box((x + 0.19, y + 0.02, z + s * 0.39), (0.37, 0.15, 0.012), pale, "props", 0.002))
    fy = y + 0.03
    folder, paper = mat("#c79a55", "cloth"), mat("#f2ead8", "cloth")
    made += [
        box((x + 0.15, fy, z - 0.16), (0.235, 0.008, 0.32), folder, "props", 0.002, yaw=5),
        box((x + 0.146, fy + 0.008, z - 0.155), (0.21, 0.005, 0.297), paper, "props", 0.001, yaw=3),
        box((x + 0.146, fy + 0.0131, z - 0.255), (0.09, 0.0004, 0.012), INK, "props", 0, yaw=3),
        box((x + 0.15, fy, z + 0.2), (0.15, 0.03, 0.21), mat("#24304c", "cloth"), "props", 0.004, yaw=-8),
        box((x + 0.15, fy + 0.03, z + 0.2), (0.1, 0.0012, 0.05), mat("#e8dfc8"), "props", 0, yaw=-8),
        rod((x + 0.07, fy + 0.007, z + 0.05), (x + 0.22, fy + 0.007, z + 0.065), 0.0058, RED, "props", 12),
        rod((x + 0.07, fy + 0.006, z + 0.075), (x + 0.21, fy + 0.006, z + 0.055), 0.005, mat("#d9a548"), "props", 6),
    ]
    for k in range(9):
        made.append(box((x + 0.15, fy + 0.0132, z - 0.225 + k * 0.022), (0.16 - 0.04 * (k % 3 == 2), 0.0003, 0.0035), mat("#8d9094"), "props", 0, yaw=3))
    for k in range(2):
        made.append(lathe((x + 0.27, fy, z + 0.02 + k * 0.045), [(0, 0), (0.0125, 0), (0.0125, 0.04), (0.005, 0.041), (0.005, 0.047), (0, 0.047)], mat("#e0a93c" if k else "#3c7a55", "paint", 0.4), "props", 18))
    return made


# ---------- miniature cars ----------
CARS = {
    # Real metres, nose towards +X. `side` is the shoulder line, `cabin` the glasshouse, both read along the car.
    "supra": dict(w=0.905, low=0.17, wheel=0.33, axles=(-1.28, 1.27), belt=0.87, top=[(-2.24, 0.42), (-2.24, 0.66), (-2.16, 0.86), (-1.95, 0.93), (-1.5, 0.95), (-1.0, 0.94), (-0.3, 0.9), (0.4, 0.87), (0.9, 0.84), (1.3, 0.79), (1.7, 0.71), (2.0, 0.61), (2.19, 0.5), (2.26, 0.36)], cabin=[(-1.95, 0.0), (-1.45, 0.62), (-0.95, 0.96), (-0.45, 1.0), (-0.1, 0.96), (0.35, 0.58), (0.78, 0.0)], roof=1.265),
    "hilux": dict(w=0.9, low=0.42, wheel=0.41, axles=(-1.55, 1.5), belt=1.08, top=[(-2.6, 0.62), (-2.6, 1.02), (-2.52, 1.09), (-2.0, 1.1), (-1.4, 1.1), (-0.8, 1.1), (0.0, 1.1), (0.9, 1.1), (1.4, 1.08), (1.9, 1.03), (2.25, 0.98), (2.43, 0.9), (2.5, 0.76), (2.52, 0.55)], cabin=[(-0.84, 0.0), (-0.8, 0.9), (-0.68, 1.0), (-0.2, 1.01), (0.28, 0.98), (0.72, 0.5), (1.04, 0.0)], roof=1.77),
    "crown": dict(w=0.9, low=0.2, wheel=0.335, axles=(-1.42, 1.43), belt=0.96, top=[(-2.42, 0.44), (-2.42, 0.78), (-2.34, 0.94), (-2.15, 1.0), (-1.7, 1.02), (-1.1, 1.0), (-0.3, 0.98), (0.6, 0.97), (1.1, 0.95), (1.6, 0.91), (2.0, 0.85), (2.28, 0.76), (2.4, 0.62), (2.43, 0.42)], cabin=[(-1.82, 0.0), (-1.4, 0.68), (-1.02, 0.97), (-0.5, 1.0), (0.12, 0.96), (0.58, 0.5), (1.04, 0.0)], roof=1.455),
    "w124": dict(w=0.87, low=0.2, wheel=0.325, axles=(-1.4, 1.4), belt=0.95, top=[(-2.37, 0.42), (-2.37, 0.78), (-2.33, 0.93), (-2.2, 0.98), (-1.7, 0.99), (-1.1, 0.98), (-0.3, 0.96), (0.6, 0.95), (1.1, 0.93), (1.6, 0.9), (2.05, 0.86), (2.28, 0.82), (2.36, 0.72), (2.38, 0.42)], cabin=[(-1.54, 0.0), (-1.18, 0.78), (-0.98, 0.98), (-0.4, 1.01), (0.06, 0.98), (0.46, 0.52), (0.86, 0.0)], roof=1.435),
}


def little_car(at, yaw, colour, kind, k=1 / 13.5):
    """A shelf miniature without badges. The body and glasshouse are lofted through smooth sections."""
    c = CARS[kind]
    body_, glass, rubber, trim_ = mat(colour, "paint", 0.2), mat("#33435c", "paint", 0.08), mat("#17181c", "paint", 0.9), mat("#c6c9cf", "paint", 0.25, 0.75)
    made, w, lo = [], c["w"], c["low"]
    at3 = lambda x, y, z: P(at[0] + x * k, at[1] + y * k, at[2] + z * k)

    def loft_(rings, m, close=True):
        q = len(rings[0])
        v = [at3(*p) for r_ in rings for p in r_]
        f = [(a * q + i, a * q + i + 1, (a + 1) * q + i + 1, (a + 1) * q + i) for a in range(len(rings) - 1) for i in range(q - 1)]
        if close:
            f += [(a * q + q - 1, a * q, (a + 1) * q, (a + 1) * q + q - 1) for a in range(len(rings) - 1)]
            f += [tuple(range(q)), tuple((len(rings) - 1) * q + i for i in range(q))]
        o = mesh("car", v, f, m, "props", True)
        with_normals(o)
        made.append(o)
        return o

    def smooth(pts, n):
        """Evenly resamples a line of points through a gentle curve."""
        out = []
        for i in range(len(pts) - 1):
            a, b, c_, d = (Vector(pts[j]) for j in (max(i - 1, 0), i, i + 1, min(i + 2, len(pts) - 1)))
            for j in range(n):
                t = j / n
                p = 0.5 * (2 * b + (c_ - a) * t + (2 * a - 5 * b + 4 * c_ - d) * t * t + (3 * b - a - 3 * c_ + d) * t**3)
                out.append((min(max(p.x, min(b.x, c_.x)), max(b.x, c_.x)), p.y))
        return out + [pts[-1]]

    rings = []
    for x, y in smooth(c["top"], 3):
        end = 1 - 0.15 * max(0, abs(x) / 2.45 - 0.72) ** 1.5 / 0.148
        half = []
        for h, s in ((0, 0.86), (0.05, 0.94), (0.2, 0.985), (0.45, 1.0), (0.66, 0.995), (0.8, 0.97), (0.9, 0.925), (0.96, 0.86), (0.99, 0.72), (1.0, 0.4)):
            half.append((lo + (y - lo) * h, w * end * s))
        rings.append([(x, h, s) for h, s in half] + [(x, h, -s) for h, s in reversed(half)])
    loft_(rings, body_)
    # Glasshouse: dark glass below a painted roof, with pillars laid over the glass.
    belt, roof, run_ = c["belt"], c["roof"], smooth(c["cabin"], 4)
    section = lambda x, h: [(x, belt + (roof - belt) * h * g, w * s * (1 - 0.0 * h)) for g, s in ((0, 0.9), (0.25, 0.865), (0.55, 0.815), (0.8, 0.765), (0.92, 0.725), (0.98, 0.64), (1.0, 0.45))]
    shell = [section(x, max(h, 0.002)) for x, h in run_]
    loft_([r_ + [(x, y, -z) for x, y, z in reversed(r_)] for r_ in shell], glass)
    up_ = lambda p, e=0.014: (p[0], p[1] + e, p[2] * (1 + e * 0.9))
    flat = [(r_, h) for r_, (x, h) in zip(shell, run_) if h > 0.9]
    top_ = [[up_(p) for p in r_[4:]] for r_, h in flat]
    loft_([r_ + [(x, y, -z) for x, y, z in reversed(r_)] for r_ in top_], body_)

    def strip(pts, width, m, lift=0.016):
        """A ribbon over the glass, mirrored on both sides."""
        for s in (-1, 1):
            v, f = [], []
            for x, y, z in pts:
                v += [at3(x - width / 2, y + lift * 0.3, s * (z + lift)), at3(x + width / 2, y + lift * 0.3, s * (z + lift))]
            f = [(2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2) for i in range(len(pts) - 1)]
            o = mesh("strip", v, f, m, "props")
            modify(o, "SOLIDIFY", thickness=0.0007, offset=0)
            with_normals(o)
            made.append(o)

    pick = lambda x0: min(range(len(run_)), key=lambda i: abs(run_[i][0] - x0))
    edge = lambda i, j: [shell[a][b] for a, b in zip([round(i + (j - i) * t / 6) for t in range(7)], (0, 1, 2, 3, 4, 4, 5))]
    front_, back_ = pick(c["cabin"][-1][0]), pick(c["cabin"][0][0])
    f_top, b_top = pick(c["cabin"][4][0]), pick(c["cabin"][2][0])
    strip(edge(front_, f_top), 0.075, body_)
    strip(edge(back_, b_top), 0.15 if kind != "hilux" else 0.11, body_)
    mid_x = {"supra": -0.62, "hilux": -0.45, "crown": -0.28, "w124": -0.22}[kind]
    strip([shell[pick(mid_x)][b] for b in range(5)], 0.085, body_ if kind != "supra" else rubber)
    strip([shell[a][4] for a in range(min(f_top, b_top), max(f_top, b_top) + 1)], 0.05, body_)

    def bit(x, y, z, sx, sy, sz, m, b=0.0):
        made.append(box((at[0] + x * k, at[1] + y * k, at[2] + z * k), (sx * k, sy * k, sz * k), m, "props", b * k))

    lamp_, red_, amber_ = mat("#fff6df", "paint", 0.15, 0, 0.25), mat("#c22a1e", "paint", 0.2), mat("#e88a2c", "paint", 0.25)
    nose, tail = c["top"][-1][0], c["top"][0][0]
    chrome_ = kind in ("crown", "w124")
    line = {"supra": 0.5, "hilux": 0.74, "crown": 0.56, "w124": 0.58}[kind]
    for s in (-1, 1):
        # Lights, handles, mirrors, door gaps and a rubbing strip.
        if kind == "supra":
            for d_ in (0.62, 0.44):
                made.append(orb((at[0] + (nose - 0.14 - 0.05 * (d_ > 0.5)) * k, at[1] + 0.55 * k, at[2] + s * d_ * k), (0.16 * k, 0.12 * k, 0.15 * k), lamp_, 16))
            for j in range(3):
                made.append(rod(tuple(at[i] + v_ * k for i, v_ in enumerate((tail - 0.005, 0.7, s * (0.36 + j * 0.15)))), tuple(at[i] + v_ * k for i, v_ in enumerate((tail + 0.08, 0.7, s * (0.36 + j * 0.15)))), 0.058 * k, red_, "props", 16))
        else:
            h_ = {"hilux": 0.8, "crown": 0.6, "w124": 0.6}[kind]
            bit(nose - 0.035, h_, s * w * 0.67, 0.09, 0.17, 0.34, lamp_, 0.03)
            bit(nose - 0.07, h_, s * w * 0.91, 0.12, 0.16, 0.1, amber_, 0.03)
            bit(tail + 0.03, {"hilux": 0.72, "crown": 0.66, "w124": 0.64}[kind], s * w * (0.8 if kind == "hilux" else 0.66), 0.09, 0.28 if kind == "hilux" else 0.17, 0.16 if kind == "hilux" else 0.4, red_, 0.02)
        mx = c["cabin"][-1][0] - 0.26
        bit(mx, belt + 0.03, s * (w + 0.07), 0.1, 0.13, 0.17, body_, 0.04)
        bit(mx + 0.01, belt + 0.02, s * (w - 0.01), 0.05, 0.05, 0.1, rubber)
        for dx in ([mx - 0.06, mid_x] + ([mid_x - 0.95] if kind in ("crown", "w124") else [])):
            bit(dx, lo + 0.13, s * (w * 0.992), 0.014, belt - lo - 0.17, 0.02, rubber)
        for dx in ([mid_x + 0.14] + ([mid_x - 0.8] if kind in ("crown", "w124") else [])):
            bit(dx + 0.06, belt - 0.13, s * (w * 0.985), 0.15, 0.035, 0.03, trim_ if chrome_ else body_, 0.01)
        bit(0, line - 0.08, s * (w * 0.998), 2.0, 0.045, 0.014, trim_ if kind == "crown" else rubber)
        for ax in c["axles"]:
            r_ = c["wheel"]
            wx, wy, wz = at[0] + ax * k, at[1] + r_ * k, at[2] + s * (w - 0.1) * k
            out_ = lambda d_: wz + s * d_ * k
            disc = lambda r0, d0, d1, m, n=28: made.append(rod((wx, wy, out_(d0)), (wx, wy, out_(d1)), r0 * k, m, "props", n))
            made.append(rod((wx, wy + 0.025 * k, out_(-0.1)), (wx, wy + 0.025 * k, out_(0.101)), (r_ + 0.055) * k, rubber, "props", 32))
            disc(r_, -0.12, 0.118, mat("#202126", "paint", 0.9), 32)
            disc(r_ * 0.72, 0.1, 0.124, trim_)
            disc(r_ * 0.64, 0.11, 0.1255, rubber)
            spokes = {"supra": 5, "hilux": 6, "crown": 10, "w124": 15}[kind]
            for j in range(spokes):
                a = 2 * math.pi * j / spokes
                made.append(rod((wx, wy, out_(0.127)), (wx + r_ * 0.66 * k * math.cos(a), wy + r_ * 0.66 * k * math.sin(a), out_(0.127)), (0.03 if spokes < 7 else 0.014) * k, trim_, "props", 6))
            disc(r_ * 0.17, 0.11, 0.137, trim_, 16)
    # Bumpers, grille, plates and the parts that make each one itself.
    bump = body_ if kind == "supra" else rubber if kind == "w124" else trim_
    for x_, sgn in ((nose, 1), (tail, -1)):
        bit(x_ - sgn * 0.02, lo + 0.12 if kind != "hilux" else 0.5, 0, 0.16, 0.14, w * 1.86, bump, 0.04)
        bit(x_ + sgn * 0.066, lo + 0.15 if kind != "hilux" else 0.53, 0, 0.012, 0.09, 0.42, mat("#efe9d8"), 0)
    if kind == "supra":
        bit(nose - 0.02, 0.24, 0, 0.1, 0.13, 0.9, rubber, 0.02)
        pts = [(-2.0, 0.92), (-2.08, 1.1), (-2.16, 1.21)]
        for s in (-1, 1):
            for a, b in zip(pts, pts[1:]):
                made.append(rod((at[0] + a[0] * k, at[1] + a[1] * k, at[2] + s * 0.7 * k), (at[0] + b[0] * k, at[1] + b[1] * k, at[2] + s * 0.7 * k), 0.035 * k, body_, "props", 8))
        bit(-2.16, 1.2, 0, 0.27, 0.04, w * 1.7, body_, 0.015)
    else:
        gw, gh, gy = {"hilux": (0.95, 0.2, 0.78), "crown": (0.8, 0.2, 0.59), "w124": (0.52, 0.24, 0.56)}[kind]
        bit(nose - 0.02, gy, 0, 0.07, gh, gw, trim_, 0.015)
        for j in range(4):
            bit(nose + 0.017, gy + 0.025 + j * (gh - 0.05) / 4, 0, 0.006, (gh - 0.05) / 6, gw - 0.06, INK)
        if kind == "w124":
            bit(nose + 0.018, gy, 0, 0.012, gh, 0.03, trim_)
    if kind == "hilux":
        # An open load bed.
        bit(-1.72, 1.095, 0, 1.64, 0.012, w * 1.62, rubber)
        for s in (-1, 1):
            bit(-1.72, 1.09, s * w * 0.88, 1.72, 0.06, 0.1, body_, 0.02)
        bit(-2.54, 1.09, 0, 0.07, 0.06, w * 1.8, body_, 0.02)
        for j in range(7):
            bit(-1.72, 1.107, -0.6 + j * 0.2, 1.6, 0.01, 0.05, mat("#2b2d33"))
        for s in (-1, 1):
            made.append(rod((at[0] - 1.0 * k, at[1] + 1.1 * k, at[2] + s * 0.66 * k), (at[0] - 1.0 * k, at[1] + 1.72 * k, at[2] + s * 0.56 * k), 0.035 * k, trim_, "props", 10))
        made.append(rod((at[0] - 1.0 * k, at[1] + 1.72 * k, at[2] - 0.58 * k), (at[0] - 1.0 * k, at[1] + 1.72 * k, at[2] + 0.58 * k), 0.035 * k, trim_, "props", 10))
    for o in made:
        turn(o, yaw=yaw, pivot=at)
