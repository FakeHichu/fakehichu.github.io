"""Turns the bake into web files: WebP pictures in two sizes, and a compressed model. Run: python3 art/pack.py"""
import pathlib, subprocess, sys
from PIL import Image

HERE = pathlib.Path(__file__).parent
SRC, OUT = HERE / "cache" / "bake", HERE.parent / "public" / "loft"
OUT.mkdir(parents=True, exist_ok=True)
def pack(src, names, model):
    for name in names:
        for part, quality in (("", 84), ("-lamp", 70)):
            if not (src / f"{name}{part}.png").exists():
                continue
            img = Image.open(src / f"{name}{part}.png").convert("RGB")
            img.save(OUT / f"{name}{part}.webp", quality=quality, method=6)
            img.resize((max(64, img.width // 2), max(64, img.height // 2)), Image.LANCZOS).save(OUT / f"{name}{part}-s.webp", quality=quality, method=6)
    subprocess.run(["npx", "--yes", "@gltf-transform/cli@4", "meshopt", str(src / model), str(OUT / model), "--level", "medium"], check=True)


# Only what has been baked is packed: python3 art/pack.py [hall]
if "hall" in sys.argv:
    pack(SRC.parent / "hall", ("hall", "leaf"), "hall.glb")
elif "court" in sys.argv:
    pack(SRC.parent / "court", ("court", "ball"), "court.glb")
else:
    pack(SRC, ("shell", "things", "props", "art", "drawer", "hero"), "loft.glb")
for f in sorted(OUT.iterdir()):
    print(f"{f.stat().st_size / 1024:8.0f} kB  {f.name}")
