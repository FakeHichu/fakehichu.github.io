"""The outline of the jersey, shared by the painter and the modeller. Blender has no Pillow, so it cannot load paint.py."""
import math


def jersey_edges(down):
    """Half widths of the neck and of the cloth at a distance below the shoulder."""
    neck = 0.085 * math.sqrt(max(0, 1 - (down / 0.15) ** 2)) if down < 0.15 else 0
    t = min(1, down / 0.27)
    arm = 0.128 + 0.012 * t + 0.095 * t**4
    return neck, arm if down < 0.27 else 0.235 + 0.02 * (down - 0.27) / 0.48
