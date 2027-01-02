"""Paints the night city and the wall art. Original work, no outside images. Run: python3 art/paint.py"""
import math, pathlib, random, sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from cloth import jersey_edges

HERE = pathlib.Path(__file__).parent
CACHE = HERE / "cache"
OUT = HERE.parent / "public" / "loft"
FONTS = ["/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc", "/usr/share/fonts/noto-cjk/NotoSansCJK-Bold.ttc"]
FONT = next((f for f in FONTS if pathlib.Path(f).exists()), None)


def mix(a, b, t):
    return tuple(round(x + (y - x) * t) for x, y in zip(a, b))


def gradient(w, h, stops):
    col = Image.new("RGB", (1, h))
    for y in range(h):
        t = y / (h - 1)
        for (t0, c0), (t1, c1) in zip(stops, stops[1:]):
            if t0 <= t <= t1:
                col.putpixel((0, y), mix(c0, c1, (t - t0) / (t1 - t0)))
                break
    return col.resize((w, h))


def glow(img, draw, blur):
    """Adds blurred light drawn by draw(d) on top of img."""
    layer = Image.new("RGB", img.size)
    draw(ImageDraw.Draw(layer))
    from PIL import ImageChops

    return ImageChops.screen(img, layer.filter(ImageFilter.GaussianBlur(blur)))


def city():
    W, H = 4096, 1536
    r = random.Random(217)
    img = gradient(W, H, [(0, (9, 15, 36)), (0.45, (24, 36, 72)), (0.72, (62, 72, 116)), (0.85, (112, 101, 130)), (1, (60, 56, 86))])
    d = ImageDraw.Draw(img)
    for _ in range(420):
        x, y = r.random() * W, r.random() ** 1.5 * H * 0.6
        s = r.choice([1, 1, 1, 2])
        d.ellipse([x, y, x + s, y + s], fill=mix((60, 78, 120), (230, 235, 250), r.random()))
    mx, my, mr = 1330, 330, 74
    img = glow(img, lambda g: g.ellipse([mx - 190, my - 190, mx + 190, my + 190], fill=(50, 62, 92)), 110)
    d = ImageDraw.Draw(img)
    d.ellipse([mx - mr, my - mr, mx + mr, my + mr], fill=(240, 236, 218))
    for dx, dy, s in [(-24, -18, 20), (18, 10, 26), (-10, 32, 13), (30, -30, 10)]:
        d.ellipse([mx + dx - s, my + dy - s, mx + dx + s, my + dy + s], fill=(222, 218, 206))
    # Distant mountain and haze.
    base = H * 0.80
    d.polygon([(2300, base), (2860, 790), (2950, 768), (3050, 792), (3700, base)], fill=(70, 78, 118))
    d.polygon([(2790, 838), (2860, 790), (2950, 768), (3050, 792), (3120, 838), (3050, 824), (2990, 856), (2930, 822), (2860, 852)], fill=(148, 156, 188))
    lights = []

    def block(x, w, top, tone, lit, cell, warm):
        d.rectangle([x, top, x + w, H], fill=tone)
        d.rectangle([x, top, x + max(3, w // 12), H], fill=mix(tone, (130, 150, 200), 0.16))
        kind = r.random()
        if kind < 0.3:
            tw = w * 0.22
            tx = x + w * r.uniform(0.2, 0.6)
            d.rectangle([tx, top - 30, tx + tw, top - 8], fill=mix(tone, (0, 0, 0), 0.15))
            d.line([tx + 3, top, tx + 3, top - 10], fill=tone, width=3)
            d.line([tx + tw - 3, top, tx + tw - 3, top - 10], fill=tone, width=3)
        elif kind < 0.5:
            ax = x + w * r.uniform(0.25, 0.75)
            d.line([ax, top, ax, top - r.randint(40, 110)], fill=tone, width=3)
        cw, ch = cell
        rows = range(int(top + ch), int(min(H, top + 800)), int(ch * 1.7))
        for yy in rows:
            floor_on = r.random() < 0.15
            for xx in range(int(x + cw * 0.8), int(x + w - cw), int(cw * 1.6)):
                on = r.random() < (0.6 if floor_on else lit)
                c = r.choice(warm) if on else mix(tone, (120, 140, 190), 0.1)
                box = [xx, yy, xx + cw, yy + ch]
                d.rectangle(box, fill=c)
                if on:
                    lights.append((box, c))

    warm = [(255, 199, 120), (246, 170, 92), (255, 224, 168), (190, 214, 240)]
    dim = [mix(c, (60, 66, 104), 0.45) for c in warm]
    x = -20
    while x < W:
        w = r.randint(70, 190)
        block(x, w, r.randint(int(H * 0.60), int(H * 0.76)), (52, 58, 96), 0.13, (6, 8), dim)
        x += w - 4
    # A lattice tower, far enough away to stay quiet.
    tx, tb, tt = 560, int(H * 0.79), 560
    for s in (-1, 1):
        pts = [(tx + s * (92 * (1 - t) ** 2.1 + 4), tb + (tt - tb) * t) for t in [i / 24 for i in range(25)]]
        d.line(pts, fill=(196, 96, 72), width=7)
    for i in range(17):
        t = i / 17
        half = 92 * (1 - t) ** 2.1 + 4
        y = tb + (tt - tb) * t
        d.line([tx - half, y, tx + half, y], fill=(168, 84, 70), width=3)
        h2 = 92 * (1 - (i + 1) / 17) ** 2.1 + 4
        y2 = tb + (tt - tb) * (i + 1) / 17
        d.line([tx - half, y, tx + h2, y2], fill=(140, 72, 70), width=2)
        d.line([tx + half, y, tx - h2, y2], fill=(140, 72, 70), width=2)
    d.rectangle([tx - 30, 920, tx + 30, 942], fill=(230, 150, 100))
    d.line([tx, tt, tx, tt - 70], fill=(200, 120, 96), width=4)
    lights.append(([tx - 30, 920, tx + 30, 942], (240, 150, 96)))
    x = -60
    while x < W:
        w = r.randint(120, 300)
        block(x, w, r.randint(int(H * 0.66), int(H * 0.86)), (30, 36, 68), 0.17, (11, 14), warm)
        x += w + r.randint(-6, 22)
    # Vertical signs: coffee, books, electric, night.
    for sx, sy, text, c in [(930, 1010, "珈琲", (250, 176, 96)), (1960, 1060, "本", (232, 232, 214)), (2560, 1020, "電気", (150, 200, 230)), (3560, 1040, "深夜", (236, 120, 96))]:
        h = 78 * len(text) + 16
        d.rectangle([sx, sy, sx + 82, sy + h], fill=mix(c, (20, 24, 48), 0.72), outline=c, width=4)
        if FONT:
            f = ImageFont.truetype(FONT, 62)
            for i, ch in enumerate(text):
                d.text((sx + 41, sy + 46 + i * 78), ch, font=f, fill=c, anchor="mm")
        lights.append(([sx, sy, sx + 82, sy + h], mix(c, (0, 0, 0), 0.45)))
    # Near tiled roofs, poles and wires.
    x = -80
    while x < W:
        w = r.randint(330, 560)
        top = r.randint(int(H * 0.89), int(H * 0.94))
        tone = (17, 21, 42)
        d.polygon([(x - 26, top + 74), (x + w * 0.16, top), (x + w * 0.84, top), (x + w + 26, top + 74)], fill=(27, 33, 60))
        d.line([(x + w * 0.16, top), (x + w * 0.84, top)], fill=(74, 88, 130), width=6)
        for i in range(int(w / 20)):
            t = i / (w / 20)
            d.line([x + w * (0.16 + 0.68 * t), top + 4, x - 26 + (w + 52) * t, top + 72], fill=(20, 25, 48), width=3)
        d.rectangle([x, top + 74, x + w, H], fill=tone)
        for k in range(r.randint(1, 3)):
            bx = x + 40 + k * 130
            if bx + 70 < x + w and top + 130 < H:
                c = r.choice(warm[:3])
                d.rectangle([bx, top + 92, bx + 66, top + 140], fill=c)
                d.line([bx + 33, top + 92, bx + 33, top + 140], fill=tone, width=4)
                lights.append(([bx, top + 92, bx + 66, top + 140], c))
        x += w + 36
    poles = [(420, 1090), (1640, 1060), (2780, 1095), (3900, 1070)]
    for px, py in poles:
        d.rectangle([px - 7, py, px + 7, H], fill=(13, 16, 32))
        for k in (26, 62):
            d.rectangle([px - 62, py + k, px + 62, py + k + 7], fill=(13, 16, 32))
        d.rectangle([px + 10, py + 92, px + 44, py + 150], fill=(16, 20, 38))
    for (ax, ay), (bx, by) in zip([(-700, 1080)] + poles, poles + [(4900, 1080)]):
        for off in (26, 62):
            for s in (-54, 54):
                pts = [(ax + s + (bx - ax) * t, ay + off + (by - ay) * t + 64 * 4 * t * (1 - t)) for t in [i / 30 for i in range(31)]]
                d.line(pts, fill=(13, 16, 32), width=3)

    def halo(g):
        for box, c in lights:
            g.rectangle(box, fill=mix(c, (0, 0, 0), 0.25))

    img = glow(img, halo, 9)
    OUT.mkdir(parents=True, exist_ok=True)
    img.filter(ImageFilter.MedianFilter(3)).save(OUT / "city.webp", quality=82, method=6)
    img.save(CACHE / "city.png")


S = 2


def sheet(w, h, bg):
    img = Image.new("RGB", (w * S, h * S), bg)
    return img, ImageDraw.Draw(img)


def done(img, name):
    w, h = img.size
    img.resize((w // S, h // S), Image.LANCZOS).save(CACHE / name)


def posters():
    def s(*v):
        return [x * S for x in v]

    # Night train.
    img, d = sheet(600, 840, (24, 36, 60))
    d.ellipse(s(330, 90, 510, 270), fill=(236, 214, 170))
    d.polygon(s(0, 520, 180, 330, 300, 450, 420, 360, 600, 520, 600, 840, 0, 840), fill=(44, 60, 92))
    d.polygon(s(0, 840, 0, 640, 600, 560, 600, 840), fill=(17, 25, 44))
    d.polygon(s(0, 560, 600, 480, 600, 590, 0, 690), fill=(139, 150, 128))
    d.polygon(s(0, 620, 600, 535, 600, 552, 0, 640), fill=(217, 154, 82))
    for i in range(7):
        x = 24 + i * 84
        y = 580 - i * 11.3
        d.polygon(s(x, y, x + 58, y - 8, x + 58, y + 30, x, y + 38), fill=(250, 214, 140))
    done(img, "art_train.png")
    # Cat and moon.
    img, d = sheet(600, 840, (217, 154, 82))
    d.ellipse(s(90, 120, 510, 540), fill=(246, 226, 186))
    ink = (22, 22, 30)
    d.ellipse(s(205, 430, 395, 740), fill=ink)
    d.ellipse(s(228, 330, 372, 470), fill=ink)
    d.polygon(s(232, 392, 236, 288, 300, 346), fill=ink)
    d.polygon(s(368, 392, 364, 288, 300, 346), fill=ink)
    d.arc(s(330, 560, 540, 760), -60, 150, fill=ink, width=26 * S)
    for x in (262, 318):
        d.ellipse(s(x, 384, x + 22, 410), fill=(232, 176, 84))
        d.ellipse(s(x + 8, 386, x + 14, 408), fill=ink)
    d.rectangle(s(0, 728, 600, 840), fill=(89, 64, 52))
    done(img, "art_cat.png")
    # Saloon in profile under a sun. A boxy eighties silhouette without badges.
    img, d = sheet(900, 600, (226, 211, 184))
    d.ellipse(s(300, 90, 600, 390), fill=(198, 92, 60))
    for k in range(5):
        d.rectangle(s(290, 240 + k * 28, 610, 246 + k * 32), fill=(226, 211, 184))
    body = (38, 46, 62)
    d.polygon(s(120, 400, 132, 340, 300, 322, 372, 250, 580, 250, 660, 322, 772, 336, 786, 400), fill=body)
    d.polygon(s(322, 322, 382, 264, 462, 264, 462, 322), fill=(150, 170, 190))
    d.polygon(s(476, 322, 476, 264, 572, 264, 634, 322), fill=(150, 170, 190))
    d.rectangle(s(122, 372, 786, 378), fill=(163, 173, 185))
    for x in (236, 664):
        d.ellipse(s(x - 50, 352, x + 50, 452), fill=(22, 24, 32))
        d.ellipse(s(x - 28, 374, x + 28, 430), fill=(163, 173, 185))
    d.rectangle(s(0, 448, 900, 454), fill=body)
    done(img, "art_saloon.png")
    # A staircase to a door in the sky.
    img, d = sheet(600, 840, (74, 92, 128))
    d.rectangle(s(0, 560, 600, 840), fill=(139, 150, 128))
    for i in range(9):
        d.polygon(s(120 + i * 32, 690 - i * 42, 330 + i * 22, 690 - i * 42, 330 + i * 22, 840, 120 + i * 32, 840), fill=mix((232, 220, 198), (150, 140, 134), i / 9))
    d.rectangle(s(400, 120, 510, 354), fill=(246, 222, 168))
    d.rectangle(s(400, 120, 510, 354), outline=(60, 50, 52), width=6 * S)
    d.polygon(s(510, 120, 556, 150, 556, 376, 510, 354), fill=(89, 64, 52))
    for x, y, q in [(90, 160, 70), (210, 260, 50), (40, 380, 44)]:
        d.rounded_rectangle(s(x, y, x + q * 2.4, y + q * 0.5), radius=q * S // 4, fill=(190, 200, 214))
    done(img, "art_stairs.png")
    # Dot matrix clock face.
    img, d = sheet(600, 600, (20, 20, 24))
    glyph = {"0": "0110 1001 1001 1001 0110", "2": "1110 0001 0110 1000 1111", "1": "0010 0110 0010 0010 0111", "7": "1111 0001 0010 0100 0100"}
    for n, ch in enumerate("0217"):
        for j, row in enumerate(glyph[ch].split()):
            for i, b in enumerate(row):
                x, y = 84 + (n % 2) * 230 + i * 48, 60 + (n // 2) * 260 + j * 48
                c = (236, 236, 230) if b == "1" else (48, 48, 54)
                d.ellipse(s(x, y, x + 32, y + 32), fill=c)
    d.ellipse(s(522, 530, 548, 556), fill=(214, 60, 48))
    done(img, "art_clock.png")
    # Eight-ball rug seen from above.
    img, d = sheet(900, 900, (18, 18, 24))
    d.ellipse(s(8, 8, 892, 892), fill=(24, 25, 33))
    d.ellipse(s(250, 250, 650, 650), fill=(236, 228, 210))
    for box, hole in ((s(385, 320, 515, 450), s(422, 357, 478, 413)), (s(368, 436, 532, 592), s(412, 478, 488, 552))):
        d.ellipse(box, fill=(24, 25, 33))
        d.ellipse(hole, fill=(236, 228, 210))
    done(img, "rug.png")
    # The plate on the front door.
    img, d = sheet(600, 220, (22, 22, 27))
    for n, ch in enumerate("0217"):
        for j, row in enumerate(glyph[ch].split()):
            for i, b in enumerate(row):
                x, y = 66 + n * 122 + i * 24, 50 + j * 25
                d.ellipse(s(x, y, x + 18, y + 18), fill=(255, 190, 112) if b == "1" else (44, 44, 50))
    done(img, "art_plate.png")



# Measurements of the jersey in metres from its middle line and its shoulder, shared with court.py.
def court():
    def s(*v):
        return [x * S for x in v]

    font = lambda size: ImageFont.truetype(FONT, size * S)
    navy, cream, orange, ink = (28, 44, 84), (244, 232, 206), (226, 112, 44), (18, 22, 36)
    # The jersey, painted flat: 0.56 m wide and 0.76 m tall.
    w, h = 560, 760
    img, d = sheet(w, h, navy)
    for y in range(h * S):
        neck, arm = jersey_edges(y / S / 1000)
        for side in (-1, 1):
            for at, way in ((neck, 1), (arm, -1)) if neck else ((arm, -1),):
                for a, b, c in ((0, 15, orange), (15, 20, cream)):
                    x0, x1 = sorted((280 + side * (at * 1000 + way * a), 280 + side * (at * 1000 + way * b)))
                    d.line([x0 * S, y, x1 * S, y], fill=c)
    d.ellipse(s(195 - 20, -170, 365 + 20, 170), outline=cream, width=5 * S)
    d.ellipse(s(195 - 15, -165, 365 + 15, 165), outline=orange, width=15 * S)
    d.rectangle(s(0, 722, 560, 740), fill=orange)
    d.rectangle(s(0, 715, 560, 721), fill=cream)
    for text, size, y in (("HICHU", 74, 265), ("1", 265, 450)):
        d.text((280 * S, y * S), text, font=font(size), fill=cream, anchor="mm", stroke_width=(4 if size < 100 else 9) * S, stroke_fill=orange)
    done(img, "art_jersey.png")
    # The ball, unrolled around its axis.
    w, h = 1024, 512
    img, d = sheet(w, h, (0, 0, 0))
    q = random.Random(17)
    px = img.load()
    for j in range(h * S):
        a = math.pi * (j + 0.5) / (h * S)
        for i in range(w * S):
            b = 2 * math.pi * i / (w * S)
            x, y, z = math.sin(a) * math.cos(b), math.cos(a), math.sin(a) * math.sin(b)
            # Two straight seams and a pair that bow away from each other.
            seam = min(abs(x), abs(y), abs(abs(x) - 0.47 - 0.3 * y * y) * 0.9)
            k = 0.94 + 0.1 * q.random()
            c = tuple(int(v * k) for v in (214, 98, 38))
            px[i, j] = ink if seam < 0.014 else mix(c, (150, 62, 26), 0.6) if seam < 0.024 else c
    done(img, "art_ball.png")
    # Poster: one more shot at the moon.
    img = gradient(600 * S, 840 * S, ((0, (20, 28, 56)), (0.55, (58, 52, 92)), (0.8, (196, 98, 66)), (1, (232, 150, 84))))
    d = ImageDraw.Draw(img)
    for _ in range(60):
        x, y = q.random() * 600, q.random() * 380
        d.ellipse(s(x, y, x + 2.4, y + 2.4), fill=(226, 224, 236))
    # The ball is the moon.
    d.ellipse(s(96, 90, 336, 330), fill=(238, 142, 62))
    d.ellipse(s(96, 90, 336, 330), outline=ink, width=7 * S)
    d.line(s(216, 92, 216, 328), fill=ink, width=7 * S)
    d.line(s(98, 210, 334, 210), fill=ink, width=7 * S)
    # The bowed seams are drawn on a copy, and only the part inside the ball is kept.
    seams, inside = img.copy(), Image.new("L", img.size, 0)
    e = ImageDraw.Draw(seams)
    e.arc(s(-44, 100, 156, 320), -80, 80, fill=ink, width=7 * S)
    e.arc(s(276, 100, 476, 320), 100, 260, fill=ink, width=7 * S)
    ImageDraw.Draw(inside).ellipse(s(99, 93, 333, 327), fill=255)
    img.paste(seams, (0, 0), inside)
    # A hoop on its pole, seen from below.
    d.rectangle(s(520, 330, 536, 840), fill=ink)
    d.polygon(s(456, 236, 590, 212, 590, 372, 456, 372), fill=cream)
    d.polygon(s(456, 236, 590, 212, 590, 372, 456, 372), outline=ink, width=8 * S)
    d.polygon(s(478, 290, 536, 282, 536, 348, 478, 348), outline=orange, width=6 * S)
    d.ellipse(s(352, 352, 470, 384), outline=orange, width=9 * S)
    for k in range(7):
        x = 360 + k * 17
        d.line(s(x, 374, 381 + k * 10, 446), fill=cream, width=3 * S)
        d.line(s(x, 374, 381 + min(6, k + 1) * 10, 446), fill=cream, width=2 * S)
        d.line(s(x, 374, 381 + max(0, k - 1) * 10, 446), fill=cream, width=2 * S)
    # Rooftops, and somebody in the air.
    for x, top, wide in ((0, 700, 110), (100, 736, 90), (186, 716, 130), (310, 742, 110), (414, 712, 190)):
        d.rectangle(s(x, top, x + wide, 840), fill=ink)
        for _ in range(7):
            a, b = x + 10 + q.random() * (wide - 24), top + 12 + q.random() * 80
            d.rectangle(s(a, b, a + 7, b + 9), fill=(250, 206, 122))
    limb = lambda pts, t: [d.line(s(*pts), fill=ink, width=t * S, joint="curve")] + [d.ellipse(s(x - t / 2, y - t / 2, x + t / 2, y + t / 2), fill=ink) for x, y in zip(pts[::2], pts[1::2])]
    limb((236, 478, 226, 560), 46)
    limb((250, 462, 292, 420, 306, 350), 18)
    limb((220, 466, 176, 500, 190, 544), 17)
    limb((234, 570, 282, 604, 262, 668), 25)
    limb((218, 572, 184, 630, 130, 664), 25)
    limb((262, 668, 284, 674), 17)
    limb((130, 664, 120, 684), 17)
    d.ellipse(s(222, 402, 268, 452), fill=ink)
    d.ellipse(s(290, 292, 336, 338), fill=(238, 142, 62), outline=ink, width=4 * S)
    d.text((300 * S, 56 * S), "ONE MORE SHOT", font=font(50), fill=cream, anchor="mm")
    done(img, "art_court.png")


if __name__ == "__main__":
    CACHE.mkdir(exist_ok=True)
    if "court" not in sys.argv:
        city()
        posters()
    court()
