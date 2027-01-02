"""Downloads the CC0 Poly Haven models used by build.py into art/cache. Run: python3 art/fetch.py"""
import json, pathlib, urllib.request
from concurrent.futures import ThreadPoolExecutor

MODELS = """Camera_01 mid_century_lounge_chair modern_arm_chair_01 desk_lamp_arm_01
potted_plant_01 potted_plant_02 potted_plant_04 throw_pillows_01 boombox
cassette_player portable_cassette_player classic_laptop television_02 digital_wrist_watch vintage_electric_kettle
metal_stool_01 standing_picture_frame_01
vintage_suitcase wicker_basket_01
tea_set_01 rubber_duck_toy vintage_video_camera""".split()
ROOT = pathlib.Path(__file__).parent / "cache"


def get(url, tries=5):
    request = urllib.request.Request(url, headers={"User-Agent": "generic-client"})
    for left in reversed(range(tries)):
        try:
            return urllib.request.urlopen(request, timeout=20).read()
        except OSError:
            if not left:
                raise


def save(job):
    url, path = job
    if not path.exists():
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(get(url))


def jobs(name):
    entry = json.loads(get(f"https://api.polyhaven.com/files/{name}"))["gltf"]["1k"]["gltf"]
    base = (ROOT / name).resolve()
    yield entry["url"], base / f"{name}.gltf"
    for rel, item in entry["include"].items():
        path = (base / rel).resolve()
        assert path.is_relative_to(base), rel
        yield item["url"], path


with ThreadPoolExecutor(5) as pool:
    todo = [j for group in pool.map(lambda n: list(jobs(n)), MODELS) for j in group]
    list(pool.map(save, todo))
print(len(MODELS), "models,", len(todo), "files")
