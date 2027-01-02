# Building the loft's look

The site only loads the finished files in `public/loft`. This folder makes them. You need Python 3 with Pillow, Node and a copy of Blender 4.5, which does not have to be installed.

1. `python3 art/fetch.py` downloads the free models.
2. `python3 art/paint.py` paints the night city and the wall art.
3. `node art/layout.mjs` passes the floor plan in `src/loft/layout.ts` to Blender. Run it after moving anything.
4. `blender -b -P art/build.py -- preview OUTDIR door lounge` renders quick views. Leave the names out for all of them. The close-ups (`lucky`, `deck`, `supra` and so on) are for the things a visitor can pick up.
5. `blender -b -P art/build.py -- bake` works out the light. `-- bake 12 4` is a two-minute trial at a quarter of the size. Then `python3 art/pack.py` writes the web files.

The hallway in the intro is separate: `-- hall-preview OUTDIR`, `-- hall-bake`, then `python3 art/pack.py hall`. It lives in `hall.py`.

The basketball corner is separate too, so changing it takes minutes: `-- court-preview OUTDIR court shoes`, `-- court-bake`, then `python3 art/pack.py court`. It lives in `court.py`, and `python3 art/paint.py court` paints only its jersey, ball and poster. The name and number are in `court()`.

`rooms.py` places everything, zone by zone. `heroes.py` models what can be picked up. Those pieces share a picture of their own and stay separate in the app, where `src/loft/hands.ts` lifts and turns them. `build.py` holds the tools and the camera views. `bake.py` turns the light into pictures, with the desk lamp kept apart so it can be switched. Downloads pass through a brush-stroke filter so they match the handmade pieces. Everything temporary lives in the git-ignored `art/cache`.

Models are CC0 from [Poly Haven](https://polyhaven.com/license). The city, the pictures and all other furniture are original.
