# Customising 02:17 AM

Run `npm run dev` in the project root. The selectors are case-sensitive and gated by Vite’s development flag. Production opens Corner with enamelArc. Progress and preferences belong to the origin, so the development presets share a history. Production preview on a different port has a different history.

| Layout | Enamel arc | Pleated ceramic |
| --- | --- | --- |
| Corner | [Open](http://localhost:5173/?layout=Corner&lamp=enamelArc) | [Open](http://localhost:5173/?layout=Corner&lamp=pleated) |
| Window | [Open](http://localhost:5173/?layout=Window&lamp=enamelArc) | [Open](http://localhost:5173/?layout=Window&lamp=pleated) |

In each, choose Settings → Replay story to begin dim. Select the lamp, switch it off and on, continue to the journal and open the monitor. To check persistence, leave after the journal and open a different combination in the same browser. Story mode should point to the monitor. Reset clears all preferences and discoveries.

## Development inspector

Open [Room inspection](http://localhost:5173/?inspect). Change layout, lamp, material palette and viewpoint. Choose a light before changing its colour or intensity. Exposure affects the scene. Expand Environment for weather options. Press **H** to hide or restore the interface from the room view. Restore defaults resets only the inspection settings. Copy JSON exports the current inspector choices, including effects and light values. The JSON excludes personal data and discoveries. Transfer desired defaults manually. There is no configuration importer. Production excludes the inspector.

## Measured furniture changes

`src/room/catalog.ts` stores native measurements and stable parent IDs. Edit `referenceOverrides` for a measured change. This example raises the shelf and changes the desk finish in both layouts.

```ts
export const referenceOverrides: Overrides = {
  shelf: { at: [-0.56, 1.94, -room.depth / 2 + 0.12] },
  desk: { material: 'oak', notes: 'Keep the existing edge profile' },
}
```

Register a replacement model in the builders table in `furniture.ts`. Set the corresponding variant on the record. Preserve its ID and pivot. The desk supports mounted objects and keyboard. The shelf carries its lamps, volumes, stacked books, ivy and fern. Each has a local transform. Dimensions scale the whole subtree against the native mesh. To change only a tabletop, edit its geometry and update anchors instead. Use parent-first records. Interactive items keep their behaviour, focus, bounds and lamp points in `objects.ts`. The assembler resolves transforms and batches opaque pieces per root. Registry overrides are applied at assembly time.

## Where changes go

- **Words and projects** live in `src/content/portfolio.ts`. Append a project with name, status and description. The monitor and HTML portfolio render the same list. The cloud motif marks 02:17 AM in the monitor art. The desktop texture arranges project shortcuts in columns. Extend its grid if adding more. The complete HTML list scrolls. No unconfigured external links are rendered.
- **Room and furniture positions** live in `src/room/layouts.ts`. One world unit is one metre. Y points up, positive X goes right, negative Z goes toward the window. The origin is floor centre. Furniture pivots sit at floor level. Pose yaw is in degrees about +Y. Local geometry rotations use radians. The desk's `center` anchor sits on the work surface. `left` and `front` use the actual tabletop width and depth. Offsets use parent axes before the object’s yaw. Changing desk dimensions also warrants checking the legs, drawer and keyboard in `furniture.ts`.
- **Move the desk** by editing the preset's desk pose. For example, Window moves it from [-0.46, 0, -1.36] to [0.63, 0, -1.07] and turns it −16°. Its chair moves to [1.12, 0, -0.13] at −48°. Desk props, light, hit volumes and inspection views inherit those transforms through `assemble.ts`. Tune the separate wide and portrait opening views. Check the drawer at full extension, the chair back, the sill and the bed on every approach. `src/experience/navigation.ts` owns the eased camera path, pointer threshold and nearest-hit picking. Use small safe offsets within the room.
- **Room shell** uses the inner dimensions in `layouts.ts`. Width, depth, height, thickness and skirting are metres. Set wall, floor, ceiling and trim to keys from `finishes.ts`. The window opens through the negative Z wall. The door opens through the positive Z wall. Each X coordinate is measured from the wall centre. Set window bottom above skirting and keep openings within the returns. `shell.ts` builds the cutouts, frame returns, door, electrical fittings, curtain rod and mounting points. `validateShell` checks spans and positive dimensions. Recheck clearances after resizing, particularly the desk, curtains, bed and authored camera positions.
- **Window view** uses seeded skyline and glass drawings from `art.ts`. Adjust the parallax layers in `exterior.ts`. The glass centre drives the frame, handle, sill plant, curtain, rain volume, reflection, moonlight and camera. After large moves inspect the wall-mounted shelf and prints.
- **Materials** use one opaque shader with linear lighting and sRGB output in `lighting.ts`. `finishes.ts` stores base colour, roughness, metallic response, texture scale, normal variation, emission and opacity. The geometry helpers accept finish names and per-part tints. Pass an empty colour for the finish base. The first eight entries retain the original numeric IDs. Append new entries to the end. Glass, contact shadows and display illustrations use separate transparent or textured surfaces.
- **Light and weather** defaults are in `settings.ts`. The lamp switch multiplies the source power separately from its configured intensity. The ceiling light starts off. Rain, droplets, reflections, skyline and indicator activity can be toggled independently. Reduced motion stops rain movement and indicator pulsing.
- **Replace the lamp** by adding a mount in `src/room/objects.ts` and a procedural renderer in `src/room/variants/lamps.ts`. Use the same base-centre pivot at local Y = 0. Supply local bulb and switchAt positions, target, full bounds dimensions, eye offset from target and optional aimOffset. The optional cue and hitCenter vectors override the target for the story marker and hit volume respectively. Use the bulb and switchAt points to build the socket and switch. Register the renderer in `variants/props.ts`, extend the lamp type and development selector, and choose the variant in bindings. Keep the earlier lamp registered. The shared controller takes care of power, light position, targeting and progress. A simple restyle can change just the lathe profile and enamel colour.
- **Reassign a chapter** in `objects.ts`. For a letter, register a letter variant and change the journal binding’s label, variant, parent, anchor and offsets as needed. Keep action `read` and discovery `introduction`. Alternatively move those two fields to a new prop and remove the old binding. A physical cover is optional. The HTML page in `src/ui/Pages.tsx` follows the action. Chapter order and storage use discovery IDs. Validation checks duplicate IDs, parent reachability, cycles, variants, anchors, actions and chapter coverage. Visual occlusion still needs a browser check.
- **State** in `src/experience/story.ts` saves only discovered chapters, quality, motion and time format under `0217-room-v1`. Camera, active page, lamp power and drawer travel are transient. The system reduced-motion setting takes precedence.

## Working from private references

1. Keep inputs outside public and version control. A local ignored references directory is available. Never ship inspiration boards. Separate silhouette, finish, colour, layout, lighting and mood. Follow stated priorities if images conflict. Preserve everything unspecified.
2. Infer scale from a supplied dimension or a familiar object. Record assumptions about depth, occluded surfaces and unseen hardware. Ask for another angle only when it would materially change the result. A single photo supports an approximation.
3. Edit a colour in the material, move furniture in layout data, or model a simple silhouette procedurally. Reserve Blender for complex shapes. Keep editable sources apart from approved optimised runtime files.
4. For an imported GLB, check metres, Y-up conversion, orientation, base pivot, texture dimensions, named attachment points, animations and materials. Preserve required nodes during optimisation. Validate the exported file. Bundle any required decoder locally and test its failure path. Record permission and licence details in the ledger. Keep prior variants.
5. Compare the same view, aspect and light state before and after. Verify contact, highlights, hit areas, approach paths, readability, saved progress, resource transfer and draw calls. Report matches and estimates separately.

For a request using only a brass stem and mushroom shade from A and the arrangement from B, edit the lamp geometry and desk pose. Preserve amber light, rain, notebook, chapter order and mobile controls.
